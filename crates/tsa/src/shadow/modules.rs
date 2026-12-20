use std::collections::{BTreeMap, HashMap, HashSet};

use oxc_allocator::{
    Address, Allocator, Box as ArenaBox, CloneIn, GetAddress, GetAllocator, Vec as ArenaVec,
};
use oxc_ast::{
    ast::{
        BindingIdentifier, BindingPattern, BindingProperty, Declaration,
        ExportDefaultDeclarationKind, ExportFromDeclaration, Expression, IdentifierName,
        IdentifierReference, ImportDeclaration, ImportDeclarationSpecifier, ModuleExportName,
        PropertyKey, Statement, TSExternalModuleDeclaration, TSImportEqualsDeclaration,
        TSImportType, TSImportTypeQualifier, TSModuleReference, TSNamespaceDeclarationBody, TSType,
        TSTypeName, TSTypeOperatorOperator, TSTypeParameterDeclaration,
        TSTypeParameterInstantiation, VariableDeclarationKind,
    },
    builder::AstBuilder,
};
use oxc_ast_visit::{VisitMut, walk_mut};
use oxc_semantic::{ReferenceId, ScopeId, Scoping, SymbolId};
use oxc_span::{GetSpan, SPAN, Span};

use super::{
    checks::Mark,
    declared_in,
    quote::{Hole, Module, Naming},
    transform::Transform,
};
use crate::{
    build::Build,
    derive::push_unique,
    names::{Names, writable},
};

#[derive(Clone, PartialEq, Eq)]
pub(crate) enum Failure {
    ValueHoleInDeclare(Span),
    NoExportedMember { name: Span, module: Span },
    NoDefaultExport { name: Span, module: Span },
}

pub(super) enum Anonymous<'a> {
    Function,
    Class(Option<ArenaBox<'a, TSTypeParameterDeclaration<'a>>>),
}

#[derive(Clone, Copy, Default, PartialEq, Eq, PartialOrd, Ord)]
enum Presence {
    #[default]
    Missing,
    Unknown,
    Aliasable,
}

impl Presence {
    fn of(aliasable: bool) -> Self {
        if aliasable {
            Self::Aliasable
        } else {
            Self::Unknown
        }
    }
}

#[derive(Clone, Copy)]
enum Member<'n> {
    Namespace,
    Default,
    Named(&'n str),
}

impl<'n> Member<'n> {
    fn of(name: &'n str) -> Self {
        if name == "default" {
            Self::Default
        } else {
            Self::Named(name)
        }
    }
}

#[derive(Default)]
pub(super) struct Exports<'a> {
    members: BTreeMap<String, Presence>,
    specified: HashMap<String, String>,
    outer: BTreeMap<String, String>,
    pub(super) spellings: BTreeMap<String, String>,
    default: Presence,
    pub(super) anonymous: Option<Anonymous<'a>>,
    equals: Presence,
    merged: HashSet<String>,
    open: bool,
    scope: Option<ScopeId>,
}

pub(crate) fn declaration_of<'s, 'a>(statement: &'s Statement<'a>) -> Option<&'s Declaration<'a>> {
    match statement {
        Statement::ExportDeclaration(export) => Some(&export.declaration),
        statement => statement.as_declaration(),
    }
}

fn merged(body: &[Statement<'_>], target: &str) -> HashSet<String> {
    let mut names = HashSet::new();
    for declaration in body.iter().filter_map(declaration_of) {
        match declaration {
            Declaration::TSNamespaceDeclaration(namespace) if namespace.id.name == target => {
                match &namespace.body {
                    TSNamespaceDeclarationBody::TSNamespaceDeclaration(inner) => {
                        names.insert(inner.id.name.to_string());
                    }
                    TSNamespaceDeclarationBody::TSModuleBlock(block) => {
                        for inner in block.body.iter().filter_map(declaration_of) {
                            names.extend(declared_names(inner).into_iter().map(str::to_owned));
                        }
                    }
                }
            }
            Declaration::TSEnumDeclaration(declaration) if declaration.id.name == target => {
                names.extend(
                    declaration
                        .body
                        .members
                        .iter()
                        .filter_map(|member| member.id.static_name().as_str().map(str::to_owned)),
                );
            }
            _ => {}
        }
    }
    names
}

fn aliasable(expression: &Expression<'_>) -> bool {
    member_path(expression).is_some()
}

fn member_path<'s, 'a>(
    expression: &'s Expression<'a>,
) -> Option<(&'s IdentifierReference<'a>, Vec<&'s str>)> {
    match expression {
        Expression::Identifier(identifier) => Some((identifier, vec![identifier.name.as_str()])),
        Expression::StaticMemberExpression(member) => {
            let (head, mut names) = member_path(&member.object)?;
            names.push(member.property.name.as_str());
            Some((head, names))
        }
        _ => None,
    }
}

pub(crate) fn declared_names<'a>(declaration: &Declaration<'a>) -> Vec<&'a str> {
    match declaration {
        Declaration::VariableDeclaration(variables) => variables
            .declarations
            .iter()
            .flat_map(|declarator| declarator.id.get_binding_identifiers())
            .map(|identifier| identifier.name.as_str())
            .collect(),
        declaration => declaration
            .id()
            .map(|identifier| identifier.name.as_str())
            .into_iter()
            .collect(),
    }
}

fn explicit_export(statement: &Statement<'_>) -> bool {
    match statement {
        Statement::ExportNamedDeclaration(_)
        | Statement::ExportFromDeclaration(_)
        | Statement::ExportAllDeclaration(_)
        | Statement::TSExportAssignment(_) => true,
        Statement::ExportDefaultDeclaration(export) => export.declaration.as_expression().is_some(),
        _ => false,
    }
}

impl<'a> Exports<'a> {
    pub(super) fn of(
        body: &[Statement<'a>],
        allocator: &'a Allocator,
        scoping: &Scoping,
        scope: Option<ScopeId>,
    ) -> Self {
        let explicit = body.iter().any(explicit_export);
        let mut found = Self {
            scope,
            ..Self::default()
        };
        for statement in body {
            match statement {
                Statement::ExportDefaultDeclaration(export) => {
                    let present = export.declaration.as_expression().is_none_or(aliasable);
                    found.name("default", Presence::of(present));
                    if let Some(expression) = export.declaration.as_expression() {
                        found.outside(scoping, expression, scope);
                    }
                    found.anonymous = match &export.declaration {
                        ExportDefaultDeclarationKind::FunctionDeclaration(function)
                            if function.id.is_none() =>
                        {
                            Some(Anonymous::Function)
                        }
                        ExportDefaultDeclarationKind::ClassDeclaration(class)
                            if class.id.is_none() =>
                        {
                            Some(Anonymous::Class(class.type_parameters.as_ref().map(
                                |parameters| parameters.clone_in_with_semantic_ids(allocator),
                            )))
                        }
                        _ => None,
                    };
                }
                Statement::ExportNamedDeclaration(export) => {
                    for specifier in &export.specifiers {
                        let Some((name, _)) = export_name(&specifier.exported) else {
                            continue;
                        };
                        let ModuleExportName::IdentifierReference(local) = &specifier.local else {
                            found.name(name, Presence::Unknown);
                            continue;
                        };
                        found.name(name, Presence::Aliasable);
                        found
                            .specified
                            .insert(name.to_owned(), local.name.to_string());
                        if !declared_in(scoping, local, scope) {
                            found.outer.entry(local.name.to_string()).or_default();
                        }
                    }
                }
                Statement::ExportFromDeclaration(export) => {
                    for specifier in &export.specifiers {
                        if let Some((name, _)) = export_name(&specifier.exported) {
                            found.name(name, Presence::Unknown);
                        }
                    }
                }
                Statement::ExportAllDeclaration(export) => match &export.exported {
                    Some(exported) => {
                        if let Some((name, _)) = export_name(exported) {
                            found.name(name, Presence::Unknown);
                        }
                    }
                    None => found.open = true,
                },
                Statement::TSExportAssignment(assignment) => {
                    found.equals = Presence::of(aliasable(&assignment.expression));
                    found.outside(scoping, &assignment.expression, scope);
                    if let Expression::Identifier(target) = &assignment.expression {
                        found.merged = merged(body, &target.name);
                    }
                }
                Statement::TSImportEqualsDeclaration(_)
                | Statement::TSExternalModuleDeclaration(_)
                | Statement::TSGlobalDeclaration(_) => {}
                statement => {
                    if let Some(declaration) = declaration_of(statement)
                        && (!explicit || matches!(statement, Statement::ExportDeclaration(_)))
                    {
                        for name in declared_names(declaration) {
                            found.name(name, Presence::Aliasable);
                        }
                    }
                }
            }
        }
        found
    }

    fn outside(&mut self, scoping: &Scoping, expression: &Expression<'_>, scope: Option<ScopeId>) {
        if let Some((head, _)) = member_path(expression)
            && !declared_in(scoping, head, scope)
        {
            self.outer.entry(head.name.to_string()).or_default();
        }
    }

    pub(super) fn spell(&mut self, names: &mut Names) {
        for alias in self.outer.values_mut() {
            *alias = names.fresh();
        }
        if self.equals != Presence::Missing {
            return;
        }
        for (name, presence) in &self.members {
            if *presence == Presence::Aliasable && !writable(name) {
                self.spellings.insert(name.clone(), names.fresh());
            }
        }
    }

    fn name(&mut self, name: &str, presence: Presence) {
        let slot = match Member::of(name) {
            Member::Default => &mut self.default,
            _ => self.members.entry(name.to_owned()).or_default(),
        };
        *slot = (*slot).max(presence);
    }
}

#[derive(Clone, Copy)]
pub(super) struct Linked<'l> {
    pub(super) module: &'l Module,
    pub(super) exports: usize,
}

#[derive(Clone, Copy)]
pub(super) enum ModuleSource<'t, 'l> {
    Linked(Hole<'t>, Linked<'l>),
    Value(Hole<'t>),
}

fn qualifiers<'a>(qualifier: Option<&TSImportTypeQualifier<'a>>, found: &mut Vec<(&'a str, Span)>) {
    match qualifier {
        None => {}
        Some(TSImportTypeQualifier::Identifier(name)) => {
            found.push((name.name.as_str(), name.span))
        }
        Some(TSImportTypeQualifier::QualifiedName(name)) => {
            qualifiers(Some(&name.left), found);
            found.push((name.right.name.as_str(), name.right.span));
        }
    }
}

pub(super) fn external(import: &TSImportEqualsDeclaration<'_>) -> Option<Span> {
    match &import.module_reference {
        TSModuleReference::ExternalModuleReference(reference) => Some(reference.expression.span),
        _ => None,
    }
}

fn imported<'a>(specifier: &ImportDeclarationSpecifier<'a>) -> Option<(Member<'a>, Span, Span)> {
    Some(match specifier {
        ImportDeclarationSpecifier::ImportDefaultSpecifier(specifier) => {
            (Member::Default, specifier.local.span, SPAN)
        }
        ImportDeclarationSpecifier::ImportNamespaceSpecifier(specifier) => {
            (Member::Namespace, specifier.local.span, SPAN)
        }
        ImportDeclarationSpecifier::ImportSpecifier(specifier) => {
            let (name, origin) = export_name(&specifier.imported)?;
            (
                Member::of(name),
                specifier.imported.span(),
                origin.unwrap_or(SPAN),
            )
        }
    })
}

fn into_local<'a>(specifier: ImportDeclarationSpecifier<'a>) -> BindingIdentifier<'a> {
    match specifier {
        ImportDeclarationSpecifier::ImportDefaultSpecifier(specifier) => specifier.unbox().local,
        ImportDeclarationSpecifier::ImportNamespaceSpecifier(specifier) => specifier.unbox().local,
        ImportDeclarationSpecifier::ImportSpecifier(specifier) => specifier.unbox().local,
    }
}

fn export_name<'a>(name: &ModuleExportName<'a>) -> Option<(&'a str, Option<Span>)> {
    Some(match name {
        ModuleExportName::IdentifierName(name) => (name.name.as_str(), Some(name.span)),
        ModuleExportName::IdentifierReference(name) => (name.name.as_str(), Some(name.span)),
        ModuleExportName::StringLiteral(literal) => (literal.value.as_str()?, None),
    })
}

pub(super) struct Modules<'l, 'a> {
    pub(super) linked: HashMap<Naming, Linked<'l>>,
    pub(super) exports: Vec<Exports<'a>>,
    pub(super) converted: HashMap<Address, Linked<'l>>,
    pub(super) namespaces: HashMap<SymbolId, Linked<'l>>,
    pub(super) references: HashMap<ReferenceId, Linked<'l>>,
}

impl<'l> Modules<'l, '_> {
    fn export_assigned(&self, link: Linked<'l>) -> bool {
        self.exports[link.exports].equals != Presence::Missing
    }

    fn path(&self, link: Linked<'l>, member: Member<'_>) -> Vec<String> {
        let mut path = vec![link.module.name.clone()];
        let equals = self.export_assigned(link);
        if equals {
            path.push(link.module.equals_alias.clone());
        }
        match member {
            Member::Namespace => {}
            Member::Default if equals => {}
            Member::Default => path.push(match self.exports[link.exports].anonymous {
                Some(_) => "default".to_owned(),
                None => link.module.default_alias.clone(),
            }),
            Member::Named(member) if equals => path.push(member.to_owned()),
            Member::Named(member) => {
                let exports = &self.exports[link.exports];
                let local = exports.specified.get(member).map_or(member, String::as_str);
                path.push(
                    exports
                        .outer
                        .get(local)
                        .map_or(local, String::as_str)
                        .to_owned(),
                );
            }
        }
        path
    }

    fn spelled(&self, link: Linked<'l>) -> bool {
        !self.exports[link.exports].spellings.is_empty()
    }

    fn presence(&self, link: Linked<'l>, member: Member<'_>) -> Presence {
        let exports = &self.exports[link.exports];
        if exports.equals != Presence::Missing {
            return exports.equals;
        }
        let found = match member {
            Member::Namespace => Presence::Aliasable,
            Member::Default => exports.default,
            Member::Named(name) => exports.members.get(name).copied().unwrap_or_default(),
        };
        let open = if exports.open {
            Presence::Unknown
        } else {
            Presence::Missing
        };
        found.max(open)
    }

    pub(super) fn namespace_at(&self, identifier: &IdentifierReference<'_>) -> Option<Linked<'l>> {
        self.references
            .get(&identifier.reference_id.get()?)
            .copied()
    }
}

impl<'l, 'b, 'a> Transform<'l, 'b, 'a> {
    pub(super) fn module_source(&self, literal: Span) -> Option<ModuleSource<'b, 'l>> {
        let hole = self.segments.hole_at(literal).filter(|hole| hole.string)?;
        Some(match self.link_of(hole) {
            Some(link) => ModuleSource::Linked(hole, link),
            None => ModuleSource::Value(hole),
        })
    }

    pub(super) fn module_type(&mut self, source: Option<ModuleSource<'b, 'l>>) -> TSType<'a> {
        match source {
            Some(ModuleSource::Linked(_, link)) => self.namespace_of(link),
            Some(ModuleSource::Value(hole)) => self.exports_of(hole),
            None => self.b.any_type(),
        }
    }

    pub(super) fn link_of(&self, hole: Hole<'_>) -> Option<Linked<'l>> {
        self.identities
            .namings(hole.span)
            .find_map(|naming| self.modules.linked.get(&naming).copied())
    }

    fn reject_value_hole(&mut self, hole: Hole<'_>) -> bool {
        if !self.subject() {
            self.fail(Failure::ValueHoleInDeclare(hole.span));
        }
        !self.subject()
    }

    fn exports_of(&mut self, hole: Hole<'_>) -> TSType<'a> {
        if self.reject_value_hole(hole) {
            return self.b.any_type();
        }
        let parameter = match self.parameters.iter().find(|(_, span)| *span == hole.span) {
            Some((name, _)) => name.clone(),
            None => {
                let name = self.checks.names.fresh();
                self.parameters.push((name.clone(), hole.span));
                name
            }
        };
        self.checks.used = true;
        let runtime = self.checks.runtime.as_str();
        let query = self
            .b
            .type_query(self.b.qualified(&[&parameter], SPAN), None);
        let arguments = Some(self.b.instantiation([query]));
        self.b
            .type_reference(self.b.qualified(&[runtime, "ExportsOf"], SPAN), arguments)
    }

    pub(super) fn namespace_of(&mut self, link: Linked<'l>) -> TSType<'a> {
        let path = self.modules.path(link, Member::Namespace);
        if self.modules.export_assigned(link) {
            return self.b.type_query(self.b.qualified(&path, SPAN), None);
        }
        let module = link.module.name.as_str();
        let members = self.surface(&[module, link.module.members_alias.as_str()], None);
        let spellings = &self.modules.exports[link.exports].spellings;
        if spellings.is_empty() {
            return members;
        }
        let mut surfaces = vec![members];
        for (name, spelling) in spellings.clone() {
            surfaces.push(self.surface(&[module, spelling.as_str()], Some(&name)));
        }
        TSType::new_ts_intersection_type(SPAN, ArenaVec::from_iter_in(surfaces, self.b), self.b)
    }

    fn surface(&mut self, namespace: &[&str], name: Option<&str>) -> TSType<'a> {
        let key = self.checks.names.fresh();
        let constraint = TSType::new_ts_type_operator_type(
            SPAN,
            TSTypeOperatorOperator::Keyof,
            self.b.type_query(self.b.qualified(namespace, SPAN), None),
            self.b,
        );
        let member = TSType::new_ts_indexed_access_type(
            SPAN,
            self.b.type_query(self.b.qualified(namespace, SPAN), None),
            self.b.type_reference(self.b.qualified(&[&key], SPAN), None),
            self.b,
        );
        TSType::new_ts_mapped_type(
            SPAN,
            self.b.binding_identifier(self.b.ident(&key)),
            constraint,
            name.map(|name| self.b.string_type(name, SPAN)),
            Some(member),
            None,
            None,
            self.b,
        )
    }

    pub(super) fn spelled_namespace(
        &self,
        identifier: &IdentifierReference<'_>,
    ) -> Option<Linked<'l>> {
        self.modules
            .namespace_at(identifier)
            .filter(|&link| self.modules.spelled(link))
    }

    fn source_of(&self, span: Span) -> Option<Span> {
        self.segments.origin(span).map(|_| span)
    }

    fn link(
        &mut self,
        (hole, link): (Hole<'_>, Linked<'l>),
        member: Member<'_>,
        name: Span,
        symbol: Option<SymbolId>,
    ) {
        match self.modules.presence(link, member) {
            Presence::Aliasable => {
                if let Some(symbol) = symbol {
                    self.bindings.kept.insert(symbol);
                    if matches!(member, Member::Namespace) && !self.modules.export_assigned(link) {
                        self.modules.namespaces.insert(symbol, link);
                    }
                }
            }
            Presence::Unknown => {}
            Presence::Missing => {
                let Some(name) = self.source_of(name) else {
                    return;
                };
                let module = hole.span;
                self.fail(match member {
                    Member::Default => Failure::NoDefaultExport { name, module },
                    _ => Failure::NoExportedMember { name, module },
                });
            }
        }
    }

    pub(super) fn import(&mut self, statement: &Statement<'a>) {
        match statement {
            Statement::ImportDeclaration(import) => {
                let Some(specifiers) = &import.specifiers else {
                    return;
                };
                match self.module_source(import.source.span) {
                    Some(ModuleSource::Linked(hole, link)) => {
                        for specifier in specifiers {
                            let Some((member, name, _)) = imported(specifier) else {
                                continue;
                            };
                            let symbol = specifier.local().symbol_id.get();
                            self.link((hole, link), member, name, symbol);
                        }
                    }
                    Some(ModuleSource::Value(hole)) => {
                        if self.reject_value_hole(hole) || import.import_kind.is_type() {
                            return;
                        }
                        for specifier in specifiers {
                            let kept = match specifier {
                                ImportDeclarationSpecifier::ImportSpecifier(specifier)
                                    if specifier.import_kind.is_type() =>
                                {
                                    None
                                }
                                specifier => specifier.local().symbol_id.get(),
                            };
                            self.bindings.kept.extend(kept);
                            self.bindings.unknown.extend(kept);
                        }
                    }
                    None => {}
                }
            }
            Statement::TSImportEqualsDeclaration(import) => self.import_equals_symbol(import),
            Statement::ExportDeclaration(export) => {
                if let Declaration::TSImportEqualsDeclaration(import) = &export.declaration {
                    self.import_equals_symbol(import);
                }
            }
            Statement::ExportFromDeclaration(export) => {
                match self.module_source(export.source.span) {
                    Some(ModuleSource::Linked(hole, link)) => {
                        for specifier in &export.specifiers {
                            if let Some((name, _)) = export_name(&specifier.local) {
                                let local = specifier.local.span();
                                self.link((hole, link), Member::of(name), local, None);
                            }
                        }
                    }
                    Some(ModuleSource::Value(hole)) => {
                        self.reject_value_hole(hole);
                    }
                    None => {}
                }
            }
            _ => {}
        }
    }

    fn import_equals_symbol(&mut self, import: &TSImportEqualsDeclaration<'a>) {
        match external(import).and_then(|source| self.module_source(source)) {
            Some(ModuleSource::Linked(hole, link)) => {
                let symbol = import.id.symbol_id.get();
                self.link((hole, link), Member::Namespace, import.id.span, symbol);
            }
            Some(ModuleSource::Value(hole)) => {
                if !self.reject_value_hole(hole)
                    && !import.import_kind.is_type()
                    && let Some(symbol) = import.id.symbol_id.get()
                {
                    self.bindings.kept.insert(symbol);
                    self.bindings.unknown.insert(symbol);
                }
            }
            None => {}
        }
    }

    fn constant(&self, pattern: BindingPattern<'a>, annotation: TSType<'a>) -> Statement<'a> {
        Statement::VariableDeclaration(self.b.variable(
            VariableDeclarationKind::Const,
            pattern,
            None,
            Some(self.b.null_cast(annotation)),
        ))
    }

    fn alias_statement(
        &self,
        local: BindingIdentifier<'a>,
        path: &[String],
        last: Span,
    ) -> Statement<'a> {
        let entity = self.b.qualified(path, last);
        Statement::TSImportEqualsDeclaration(self.b.import_equals(local, entity))
    }

    fn placed(&mut self, aliases: Vec<Statement<'a>>) -> Vec<Statement<'a>> {
        if self.subject() {
            self.aliases.extend(aliases);
            return Vec::new();
        }
        aliases
    }

    fn bound_alias(
        &self,
        link: Linked<'l>,
        member: Member<'_>,
        local: &BindingIdentifier<'a>,
    ) -> Option<Vec<String>> {
        let symbol = local.symbol_id.get()?;
        let aliased = self.modules.presence(link, member) == Presence::Aliasable;
        (self.bindings.kept.contains(&symbol) && aliased).then(|| self.modules.path(link, member))
    }

    fn bound_statements(
        &mut self,
        link: Linked<'l>,
        member: Member<'_>,
        local: BindingIdentifier<'a>,
        path: &[String],
        last: Span,
    ) -> Vec<Statement<'a>> {
        let exports = &self.modules.exports[link.exports];
        match (self.modules.export_assigned(link), member) {
            (false, Member::Namespace) => return vec![self.namespace_statement(link, local)],
            (false, Member::Default) if exports.anonymous.is_some() => {
                return self.default_statements(link, local);
            }
            (true, Member::Named(name)) if !writable(name) || !exports.merged.contains(name) => {
                let annotation = if writable(name) {
                    self.b.type_query(self.b.qualified(path, last), None)
                } else {
                    let namespace = self.modules.path(link, Member::Namespace);
                    TSType::new_ts_indexed_access_type(
                        SPAN,
                        self.b.type_query(self.b.qualified(&namespace, SPAN), None),
                        self.b.string_type(name, last),
                        self.b,
                    )
                };
                let statement = self.constant(self.b.pattern(local), annotation);
                self.checks.reach.insert(statement.address(), true);
                return vec![statement];
            }
            _ => {}
        }
        vec![self.alias_statement(local, path, last)]
    }

    fn member_aliases(&mut self, link: Linked<'l>) -> Vec<Statement<'a>> {
        let module = link.module;
        let exports = &self.modules.exports[link.exports];
        let mut found: Vec<Statement<'a>> = exports
            .members
            .iter()
            .filter(|&(member, presence)| {
                *presence == Presence::Aliasable && !exports.spellings.contains_key(member)
            })
            .map(|(member, _)| {
                let path = self.modules.path(link, Member::Named(member));
                self.alias(member, self.b.qualified(&path, SPAN))
            })
            .collect();
        if exports.default == Presence::Aliasable {
            let local = self.checks.names.fresh();
            let path = [module.name.clone(), module.default_alias.clone()];
            let binding = self.b.binding_identifier(self.b.ident(&local));
            found.push(self.alias_statement(binding, &path, SPAN));
            found.push(self.b.exports([(local.as_str(), "default")]));
        }
        found
    }

    fn spelled_namespaces(&self, link: Linked<'l>) -> Vec<Statement<'a>> {
        self.modules.exports[link.exports]
            .spellings
            .iter()
            .map(|(name, spelling)| {
                let path = self.modules.path(link, Member::Named(name));
                let alias = self.alias(spelling, self.b.qualified(&path, SPAN));
                let id = self.b.binding_identifier(self.b.ident(spelling));
                self.exported(Declaration::TSNamespaceDeclaration(
                    self.b.namespace(id, [alias]),
                ))
            })
            .collect()
    }

    fn namespace_statement(
        &mut self,
        link: Linked<'l>,
        local: BindingIdentifier<'a>,
    ) -> Statement<'a> {
        let body = self.member_aliases(link);
        let statement = Statement::TSNamespaceDeclaration(self.b.namespace(local, body));
        self.checks.mark(statement.address(), Mark::Copied);
        statement
    }

    fn module_default(&self, module: &Module) -> TSTypeName<'a> {
        self.b.qualified(&[&module.name, "default"], SPAN)
    }

    fn typed_default(&self, module: &Module) -> TSType<'a> {
        self.b.type_query(self.module_default(module), None)
    }

    fn default_statements(
        &mut self,
        link: Linked<'l>,
        local: BindingIdentifier<'a>,
    ) -> Vec<Statement<'a>> {
        let module = link.module;
        let mut declaration = self.b.variable(
            VariableDeclarationKind::Const,
            BindingPattern::new_binding_identifier(local.span, local.name, self.b),
            Some(self.typed_default(module)),
            None,
        );
        declaration.declare = true;
        let mut found = vec![Statement::VariableDeclaration(declaration)];
        let exports = &self.modules.exports[link.exports];
        if let Some(Anonymous::Class(parameters)) = &exports.anonymous {
            let mut parameters = parameters
                .as_ref()
                .map(|parameters| parameters.clone_in_with_semantic_ids(self.b.allocator()));
            if let Some(parameters) = &mut parameters {
                Qualify {
                    b: self.b,
                    scoping: self.scoping,
                    scope: exports.scope,
                    module: &module.name,
                }
                .visit_ts_type_parameter_declaration(parameters);
            }
            let arguments = parameters.as_ref().map(|parameters| {
                self.b.instantiation(
                    parameters
                        .params
                        .iter()
                        .map(|parameter| self.b.named_type(parameter.name.name, Vec::new())),
                )
            });
            let annotation = self
                .b
                .type_reference(self.module_default(module), arguments);
            found.push(self.b.type_alias(local, parameters, annotation));
        }
        for statement in &found {
            self.checks.mark(statement.address(), Mark::Copied);
        }
        found
    }

    pub(super) fn imports(&mut self, import: ImportDeclaration<'a>) -> Vec<Statement<'a>> {
        let Some(specifiers) = import.specifiers else {
            return Vec::new();
        };
        let hole = match self.module_source(import.source.span) {
            Some(ModuleSource::Linked(_, link)) => {
                let mut aliases = Vec::new();
                for specifier in specifiers {
                    let Some((member, _, last)) = imported(&specifier) else {
                        continue;
                    };
                    let local = into_local(specifier);
                    if let Some(path) = self.bound_alias(link, member, &local) {
                        aliases.extend(self.bound_statements(link, member, local, &path, last));
                    }
                }
                return self.placed(aliases);
            }
            Some(ModuleSource::Value(hole)) => hole,
            None => return Vec::new(),
        };
        if !self.subject() || import.import_kind.is_type() {
            return Vec::new();
        }
        let mut properties = ArenaVec::new_in(self.b);
        let mut namespace = None;
        for specifier in specifiers {
            match specifier {
                ImportDeclarationSpecifier::ImportDefaultSpecifier(specifier) => {
                    let local = specifier.unbox().local;
                    let key = PropertyKey::StaticIdentifier(IdentifierName::boxed(
                        local.span,
                        self.b.ident("default"),
                        self.b,
                    ));
                    properties.push(BindingProperty::new(
                        SPAN,
                        key,
                        BindingPattern::BindingIdentifier(ArenaBox::new_in(local, self.b)),
                        false,
                        self.b,
                    ));
                }
                ImportDeclarationSpecifier::ImportNamespaceSpecifier(specifier) => {
                    namespace = Some(specifier.unbox().local);
                }
                ImportDeclarationSpecifier::ImportSpecifier(specifier) => {
                    if specifier.import_kind.is_type() {
                        continue;
                    }
                    let specifier = specifier.unbox();
                    let shorthand = export_name(&specifier.imported)
                        .is_some_and(|(name, _)| name == specifier.local.name.as_str());
                    let key = match specifier.imported {
                        ModuleExportName::StringLiteral(literal) => {
                            PropertyKey::StringLiteral(ArenaBox::new_in(literal, self.b))
                        }
                        ModuleExportName::IdentifierName(name) => {
                            PropertyKey::StaticIdentifier(ArenaBox::new_in(name, self.b))
                        }
                        ModuleExportName::IdentifierReference(name) => {
                            PropertyKey::StaticIdentifier(IdentifierName::boxed(
                                name.span, name.name, self.b,
                            ))
                        }
                    };
                    properties.push(BindingProperty::new(
                        SPAN,
                        key,
                        BindingPattern::BindingIdentifier(ArenaBox::new_in(
                            specifier.local,
                            self.b,
                        )),
                        shorthand,
                        self.b,
                    ));
                }
            }
        }
        let mut found = Vec::new();
        if !properties.is_empty() {
            let pattern = BindingPattern::new_object_pattern(SPAN, properties, None, self.b);
            let exports = self.exports_of(hole);
            found.push(self.constant(pattern, exports));
        }
        if let Some(local) = namespace {
            let exports = self.exports_of(hole);
            found.push(self.constant(self.b.pattern(local), exports));
        }
        found
    }

    pub(super) fn import_equals(
        &mut self,
        import: TSImportEqualsDeclaration<'a>,
    ) -> Vec<Statement<'a>> {
        let hole = match external(&import).and_then(|source| self.module_source(source)) {
            Some(ModuleSource::Linked(_, link)) => {
                let Some(path) = self.bound_alias(link, Member::Namespace, &import.id) else {
                    return Vec::new();
                };
                let aliases =
                    self.bound_statements(link, Member::Namespace, import.id, &path, SPAN);
                return self.placed(aliases);
            }
            Some(ModuleSource::Value(hole)) => hole,
            None => return Vec::new(),
        };
        if !self.subject() || import.import_kind.is_type() {
            return Vec::new();
        }
        let exports = self.exports_of(hole);
        vec![self.constant(self.b.pattern(import.id), exports)]
    }

    pub(super) fn export_from(&mut self, export: ExportFromDeclaration<'a>) -> Vec<Statement<'a>> {
        let Some(ModuleSource::Value(hole)) = self.module_source(export.source.span) else {
            return Vec::new();
        };
        if !self.subject() || export.export_kind.is_type() {
            return Vec::new();
        }
        let mut found = Vec::new();
        for specifier in export.specifiers {
            if specifier.export_kind.is_type() {
                continue;
            }
            let exports = self.exports_of(hole);
            let object = self.b.parenthesized(self.b.null_cast(exports));
            let access = match specifier.local {
                ModuleExportName::StringLiteral(literal) => {
                    Expression::new_computed_member_expression(
                        SPAN,
                        object,
                        Expression::StringLiteral(ArenaBox::new_in(literal, self.b)),
                        false,
                        self.b,
                    )
                }
                ModuleExportName::IdentifierName(IdentifierName { span, name, .. })
                | ModuleExportName::IdentifierReference(IdentifierReference {
                    span, name, ..
                }) => self.b.static_member(object, name, span),
            };
            found.push(self.b.statement(access));
        }
        found
    }

    fn alias_of(&self, expression: &Expression<'a>, link: Linked<'l>) -> Option<TSTypeName<'a>> {
        let (_, names) = member_path(expression)?;
        Some(self.aliased(&names, link))
    }

    fn aliased(&self, names: &[&str], link: Linked<'l>) -> TSTypeName<'a> {
        let outer = &self.modules.exports[link.exports].outer;
        let head = names
            .first()
            .map(|&head| outer.get(head).map_or(head, String::as_str));
        let path: Vec<&str> = [link.module.name.as_str()]
            .into_iter()
            .chain(head)
            .chain(names.iter().skip(1).copied())
            .collect();
        self.b.qualified(&path, SPAN)
    }

    fn exported(&self, declaration: Declaration<'a>) -> Statement<'a> {
        Statement::new_export_declaration(SPAN, declaration, self.b)
    }

    fn alias(&self, name: &str, entity: TSTypeName<'a>) -> Statement<'a> {
        let local = self.b.binding_identifier(self.b.ident(name));
        self.exported(Declaration::TSImportEqualsDeclaration(
            self.b.import_equals(local, entity),
        ))
    }

    fn named_default(&self, module: &Module, name: &str) -> Statement<'a> {
        self.alias(
            &module.default_alias,
            self.b.qualified(&[&module.name, name], SPAN),
        )
    }

    fn member(&mut self, statement: Statement<'a>, link: Linked<'l>) -> Vec<Statement<'a>> {
        let module = link.module;
        match statement {
            Statement::TSExportAssignment(assignment) => {
                match self.alias_of(&assignment.expression, link) {
                    Some(entity) => vec![self.alias(&module.equals_alias, entity)],
                    None => vec![Statement::TSExportAssignment(assignment)],
                }
            }
            Statement::ExportDefaultDeclaration(export) => {
                if let Some(expression) = export.declaration.as_expression() {
                    return match self.alias_of(expression, link) {
                        Some(entity) => vec![self.alias(&module.default_alias, entity)],
                        None => vec![Statement::ExportDefaultDeclaration(export)],
                    };
                }
                let (name, inner) = match &export.declaration {
                    ExportDefaultDeclarationKind::FunctionDeclaration(function) => {
                        (function.id.as_ref().map(|id| id.name), function.address())
                    }
                    ExportDefaultDeclarationKind::ClassDeclaration(class) => {
                        (class.id.as_ref().map(|id| id.name), class.address())
                    }
                    ExportDefaultDeclarationKind::TSInterfaceDeclaration(interface) => {
                        (Some(interface.id.name), interface.address())
                    }
                    _ => return Vec::new(),
                };
                if let Some(name) = name {
                    let mut found = vec![self.named_default(module, &name)];
                    found.extend(self.statement(Statement::ExportDefaultDeclaration(export)));
                    return found;
                }
                let mut export = export;
                export.span = SPAN;
                let wrapper = Statement::ExportDefaultDeclaration(export);
                self.checks.wrappers.insert(wrapper.address(), inner);
                let value = self.exported(Declaration::VariableDeclaration(self.b.variable(
                    VariableDeclarationKind::Const,
                    self.b.binding(self.b.ident(&module.default_alias)),
                    Some(self.typed_default(module)),
                    None,
                )));
                self.checks.mark(value.address(), Mark::Copied);
                vec![wrapper, value]
            }
            Statement::ExportNamedDeclaration(export) => export
                .unbox()
                .specifiers
                .into_iter()
                .filter_map(|specifier| {
                    let ModuleExportName::IdentifierReference(local) = &specifier.local else {
                        return None;
                    };
                    let (name, _) = export_name(&specifier.exported)?;
                    matches!(Member::of(name), Member::Default).then(|| {
                        let entity = self.aliased(&[local.name.as_str()], link);
                        self.alias(&module.default_alias, entity)
                    })
                })
                .collect(),
            statement => self.statement(statement),
        }
    }

    pub(super) fn convert(
        &mut self,
        declaration: TSExternalModuleDeclaration<'a>,
        link: Linked<'l>,
    ) -> Statement<'a> {
        let module = link.module;
        let body = declaration
            .body
            .map_or_else(|| ArenaVec::new_in(self.b), |body| body.unbox().body);
        let mut members = ArenaVec::new_in(self.b);
        for statement in body {
            members.extend(self.member(statement, link));
        }
        let mut exported = HashSet::new();
        let mut locals: Vec<&str> = Vec::new();
        for statement in &members {
            match statement {
                Statement::ExportDeclaration(export) => {
                    exported.extend(declared_names(&export.declaration));
                }
                statement => {
                    for name in statement
                        .as_declaration()
                        .into_iter()
                        .flat_map(declared_names)
                    {
                        push_unique(&mut locals, name);
                    }
                }
            }
        }
        let locals: Vec<&str> = locals
            .into_iter()
            .filter(|name| !exported.contains(name))
            .collect();
        let mut generated = Vec::new();
        if !locals.is_empty() {
            generated.push(self.b.exports(locals.into_iter().map(|name| (name, name))));
        }
        let outer = &self.modules.exports[link.exports].outer;
        if !outer.is_empty() {
            let pairs = outer
                .iter()
                .map(|(name, alias)| (name.as_str(), alias.as_str()));
            generated.push(self.b.exports(pairs));
        }
        if !self.modules.export_assigned(link) {
            let aliases = self.member_aliases(link);
            let name = self
                .b
                .binding_identifier(self.b.ident(&module.members_alias));
            generated.push(self.exported(Declaration::TSNamespaceDeclaration(
                self.b.namespace(name, aliases),
            )));
            generated.extend(self.spelled_namespaces(link));
        }
        for statement in &generated {
            self.checks.mark(statement.address(), Mark::Copied);
        }
        members.extend(generated);
        let name = self.b.binding_identifier(self.b.ident(&module.name));
        Statement::TSNamespaceDeclaration(self.b.namespace(name, members))
    }

    fn linked_entity(
        &mut self,
        link: Linked<'l>,
        import: &mut TSImportType<'a>,
        found: &[(&'a str, Span)],
    ) -> (
        TSTypeName<'a>,
        Option<ArenaBox<'a, TSTypeParameterInstantiation<'a>>>,
    ) {
        let member = found
            .first()
            .map_or(Member::Namespace, |&(name, _)| Member::of(name));
        let mut names = self.modules.path(link, member);
        names.extend(found.iter().skip(1).map(|&(name, _)| name.to_owned()));
        let last = found.last().map_or(SPAN, |&(_, span)| span);
        let mut arguments = import.type_arguments.take();
        if let Some(arguments) = &mut arguments {
            self.visit_ts_type_parameter_instantiation(arguments);
        }
        (self.b.qualified(&names, last), arguments)
    }

    pub(super) fn import_query(&mut self, import: &mut TSImportType<'a>) -> TSType<'a> {
        let source = self.module_source(import.source.span);
        let mut found = Vec::new();
        qualifiers(import.qualifier.as_ref(), &mut found);
        if found.is_empty() {
            return self.module_type(source);
        }
        match source {
            Some(ModuleSource::Linked(_, link)) => {
                let (entity, arguments) = self.linked_entity(link, import, &found);
                self.b.type_query(entity, arguments)
            }
            Some(ModuleSource::Value(hole)) => {
                let mut annotation = self.exports_of(hole);
                for (name, span) in found {
                    let index = self.b.string_type(name, span);
                    annotation =
                        TSType::new_ts_indexed_access_type(SPAN, annotation, index, self.b);
                }
                annotation
            }
            None => self.b.any_type(),
        }
    }

    pub(super) fn import_reference(&mut self, import: &mut TSImportType<'a>) -> TSType<'a> {
        let Some(ModuleSource::Linked(_, link)) = self.module_source(import.source.span) else {
            return self.b.any_type();
        };
        let mut found = Vec::new();
        qualifiers(import.qualifier.as_ref(), &mut found);
        let (entity, arguments) = self.linked_entity(link, import, &found);
        self.b.type_reference(entity, arguments)
    }
}

struct Qualify<'s, 'a> {
    b: &'s AstBuilder<'a>,
    scoping: &'s Scoping,
    scope: Option<ScopeId>,
    module: &'s str,
}

impl<'a> VisitMut<'a> for Qualify<'_, 'a> {
    fn visit_ts_type_name(&mut self, name: &mut TSTypeName<'a>) {
        if let TSTypeName::IdentifierReference(identifier) = name
            && declared_in(self.scoping, identifier, self.scope)
        {
            *name = self
                .b
                .qualified(&[self.module, identifier.name.as_str()], identifier.span);
            return;
        }
        walk_mut::walk_ts_type_name(self, name);
    }
}
