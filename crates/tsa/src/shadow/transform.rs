use std::collections::{BTreeSet, HashMap, HashSet};

use oxc_allocator::{Box as ArenaBox, GetAddress, TakeIn, UnstableAddress, Vec as ArenaVec};
use oxc_ast::{
    ast::{
        Argument, ArrayExpressionElement, AssignmentTarget, AssignmentTargetMaybeDefault,
        AssignmentTargetProperty, CallExpression, Class, ClassBody, ClassElement, ClassType,
        ExportDefaultDeclarationKind, Expression, FunctionType, IdentifierName,
        IdentifierReference, NewExpression, ObjectProperty, ObjectPropertyKind, PropertyKey,
        Statement, StaticMemberExpression, TSClassImplements, TSIndexSignature,
        TSIndexSignatureName, TSInterfaceHeritage, TSQualifiedName, TSSignature, TSType,
        TSTypeName, TSTypeParameterDeclaration, TSTypeParameterInstantiation, TSTypeQueryExprName,
        TSTypeReference, VariableDeclarationKind,
    },
    builder::AstBuilder,
};
use oxc_ast_visit::{Visit, VisitMut, walk, walk_mut};
use oxc_parser::tsa::TsaHoleContent;
use oxc_semantic::{ReferenceId, ScopeId, Scoping, SymbolFlags, SymbolId};
use oxc_span::{SPAN, Span};
use oxc_str::Ident;

use super::{
    checks::{Checks, Mark},
    modules::{Anonymous, Failure, Modules},
    quote::Identities,
    written::Segments,
};
use crate::{
    build::Build,
    names::{GLOBAL, reserved},
};

#[derive(Default)]
pub(super) struct References<'a> {
    found: Vec<(Span, Ident<'a>, ReferenceId)>,
    arities: HashMap<String, usize>,
}

impl<'a> References<'a> {
    fn arity(
        &mut self,
        name: &TSTypeName<'a>,
        arguments: Option<&TSTypeParameterInstantiation<'a>>,
    ) {
        if let TSTypeName::IdentifierReference(identifier) = name {
            let count = arguments.map_or(0, |arguments| arguments.params.len());
            let arity = self.arities.entry(identifier.name.to_string()).or_default();
            *arity = (*arity).max(count);
        }
    }
}

impl<'a> Visit<'a> for References<'a> {
    fn visit_identifier_reference(&mut self, identifier: &IdentifierReference<'a>) {
        if let Some(reference) = identifier.reference_id.get() {
            self.found
                .push((identifier.span, identifier.name, reference));
        }
    }

    fn visit_ts_type_reference(&mut self, reference: &TSTypeReference<'a>) {
        self.arity(&reference.type_name, reference.type_arguments.as_deref());
        walk::walk_ts_type_reference(self, reference);
    }

    fn visit_ts_class_implements(&mut self, implements: &TSClassImplements<'a>) {
        self.arity(&implements.expression, implements.type_arguments.as_deref());
        walk::walk_ts_class_implements(self, implements);
    }

    fn visit_ts_interface_heritage(&mut self, heritage: &TSInterfaceHeritage<'a>) {
        self.arity(&heritage.type_name, heritage.type_arguments.as_deref());
        walk::walk_ts_interface_heritage(self, heritage);
    }
}

fn overriding_nothing(body: &mut ClassBody<'_>) {
    for element in &mut body.body {
        match element {
            ClassElement::MethodDefinition(method) => {
                method.r#override = false;
                for parameter in &mut method.value.params.items {
                    parameter.r#override = false;
                }
            }
            ClassElement::PropertyDefinition(property) => property.r#override = false,
            ClassElement::AccessorProperty(property) => property.r#override = false,
            _ => {}
        }
    }
}

fn chained(expression: &Expression<'_>) -> bool {
    match expression {
        Expression::CallExpression(call) => call.optional || chained(&call.callee),
        Expression::TSNonNullExpression(expression) => chained(&expression.expression),
        expression => expression
            .as_member_expression()
            .is_some_and(|member| member.optional() || chained(member.object())),
    }
}

pub(super) struct Free {
    name: String,
    typed: bool,
}

#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) enum Batch {
    Unchecked,
    Checked,
    Subject,
}

#[derive(Default)]
pub(super) struct Bindings {
    pub(super) depths: HashMap<ScopeId, usize>,
    pub(super) kept: HashSet<SymbolId>,
    pub(super) unknown: HashSet<SymbolId>,
    pub(super) opaque: HashSet<ReferenceId>,
    pub(super) free: HashMap<ReferenceId, Free>,
    pub(super) locals: BTreeSet<String>,
    pub(super) values: Vec<BTreeSet<String>>,
    pub(super) types: Vec<BTreeSet<String>>,
}

impl Bindings {
    fn free(&self, identifier: &IdentifierReference<'_>) -> Option<&Free> {
        self.free.get(&identifier.reference_id.get()?)
    }

    fn typed_free(&self, identifier: &IdentifierReference<'_>) -> bool {
        self.free(identifier).is_some_and(|free| free.typed)
    }
}

pub(super) struct Transform<'l, 'b, 'a> {
    pub(super) b: &'b AstBuilder<'a>,
    pub(super) scoping: &'b Scoping,
    pub(super) segments: &'b Segments<'b>,
    pub(super) identities: &'b Identities,
    pub(super) checks: &'b mut Checks,
    pub(super) batch: Batch,
    pub(super) modules: Modules<'l, 'a>,
    pub(super) bindings: Bindings,
    pub(super) parameters: Vec<(String, Span)>,
    pub(super) aliases: Vec<Statement<'a>>,
}

impl<'l, 'b, 'a> Transform<'l, 'b, 'a> {
    pub(super) fn subject(&self) -> bool {
        self.batch == Batch::Subject
    }

    fn checked(&self) -> bool {
        self.batch != Batch::Unchecked
    }

    pub(super) fn fail(&mut self, failure: Failure) {
        if self.checked() && !self.checks.failures.contains(&failure) {
            self.checks.failures.push(failure);
        }
    }

    fn spread(&self, span: Span) -> bool {
        self.segments
            .hole_at(span)
            .is_some_and(|hole| matches!(hole.content, TsaHoleContent::Spread(_)))
    }

    fn spreads(&self, arguments: &[Argument<'a>]) -> bool {
        arguments.iter().any(|argument| {
            matches!(argument, Argument::Identifier(identifier) if self.spread(identifier.span))
        })
    }

    fn as_any(&self, callee: &mut Expression<'a>) {
        let inner = std::mem::replace(callee, Expression::new_null_literal(SPAN, self.b));
        *callee = Expression::new_ts_as_expression(SPAN, inner, self.b.any_type(), self.b);
    }

    fn spread_operand(
        &self,
        identifier: &IdentifierReference<'a>,
    ) -> Option<(Span, Expression<'a>)> {
        let span = identifier.span;
        self.spread(span).then(|| {
            (
                span,
                Expression::new_identifier(span, identifier.name, self.b),
            )
        })
    }

    fn spread_index(&self, key: &PropertyKey<'a>) -> Option<ArenaBox<'a, TSIndexSignature<'a>>> {
        let PropertyKey::StaticIdentifier(key) = key else {
            return None;
        };
        if !self.spread(key.span) {
            return None;
        }
        let string = self
            .b
            .annotation(TSType::new_ts_string_keyword(SPAN, self.b));
        let parameter = TSIndexSignatureName::new(key.span, key.name, string, self.b);
        let any = self.b.annotation(self.b.any_type());
        Some(TSIndexSignature::boxed(
            key.span, parameter, any, false, false, self.b,
        ))
    }

    pub(super) fn statement(&mut self, statement: Statement<'a>) -> Vec<Statement<'a>> {
        let b = self.b;
        let address = statement.address();
        match statement {
            Statement::ImportDeclaration(import) => self.imports(import.unbox()),
            Statement::TSImportEqualsDeclaration(import) => self.import_equals(import.unbox()),
            Statement::ExportFromDeclaration(export) => self.export_from(export.unbox()),
            Statement::TSExternalModuleDeclaration(declaration)
                if let Some(&link) = self.modules.converted.get(&address) =>
            {
                vec![self.convert(declaration.unbox(), link)]
            }
            Statement::ExportNamedDeclaration(_)
            | Statement::ExportAllDeclaration(_)
            | Statement::TSNamespaceExportDeclaration(_) => Vec::new(),
            Statement::TSNamespaceDeclaration(_)
            | Statement::TSExternalModuleDeclaration(_)
            | Statement::TSGlobalDeclaration(_)
                if self.subject() =>
            {
                Vec::new()
            }
            Statement::TSGlobalDeclaration(_) if !self.checked() => Vec::new(),
            Statement::ExportDeclaration(export) => {
                self.statement(Statement::from(export.unbox().declaration))
            }
            Statement::ExportDefaultDeclaration(export) => vec![match export.unbox().declaration {
                ExportDefaultDeclarationKind::FunctionDeclaration(mut function) => {
                    if function.id.is_some() {
                        Statement::FunctionDeclaration(function)
                    } else {
                        function.r#type = FunctionType::FunctionExpression;
                        b.statement(Expression::FunctionExpression(function))
                    }
                }
                ExportDefaultDeclarationKind::ClassDeclaration(mut class) => {
                    if class.id.is_some() {
                        Statement::ClassDeclaration(class)
                    } else {
                        class.r#type = ClassType::ClassExpression;
                        b.statement(Expression::ClassExpression(class))
                    }
                }
                ExportDefaultDeclarationKind::TSInterfaceDeclaration(interface) => {
                    Statement::TSInterfaceDeclaration(interface)
                }
                declaration => b.statement(declaration.into_expression()),
            }],
            Statement::TSExportAssignment(assignment) => {
                vec![b.statement(assignment.unbox().expression)]
            }
            statement => vec![statement],
        }
    }

    pub(super) fn classify(&mut self, references: &References<'a>, removed: &HashSet<SymbolId>) {
        let shell = self.bindings.values.len() - 1;
        for &(span, name, id) in &references.found {
            let reference = self.scoping.get_reference(id);
            if let Some(symbol) = reference.symbol_id() {
                if let Some(&link) = self.modules.namespaces.get(&symbol) {
                    self.modules.references.insert(id, link);
                    continue;
                }
                let depth = self
                    .bindings
                    .depths
                    .get(&self.scoping.symbol_scope_id(symbol))
                    .copied()
                    .unwrap_or(shell);
                if self.bindings.unknown.contains(&symbol) {
                    self.bindings.opaque.insert(id);
                    if reference.flags().is_type() {
                        self.bindings.types[depth].insert(name.to_string());
                    }
                    continue;
                }
                if self.bindings.kept.contains(&symbol) {
                    continue;
                }
                let flags = self.scoping.symbol_flags(symbol);
                if removed.contains(&symbol)
                    || flags.intersects(SymbolFlags::Import | SymbolFlags::TypeImport)
                {
                    self.bindings.opaque.insert(id);
                    self.bindings.types[depth].insert(name.to_string());
                    if !flags.contains(SymbolFlags::TypeImport) {
                        self.bindings.values[depth].insert(name.to_string());
                    }
                }
                continue;
            }
            if reserved(name.as_str())
                || self
                    .scoping
                    .find_binding(reference.scope_id(), name)
                    .is_some()
            {
                continue;
            }
            let flags = reference.flags();
            let Some(depth) = self.segments.hole_depth(span) else {
                let typed = !flags.is_value() && !flags.is_value_as_type();
                self.bindings.free.insert(
                    id,
                    Free {
                        name: name.to_string(),
                        typed,
                    },
                );
                continue;
            };
            if flags.is_value() || flags.is_value_as_type() {
                self.bindings.values[depth].insert(name.to_string());
            } else if flags.is_namespace() {
                self.bindings.opaque.insert(id);
            } else if flags.is_type() {
                self.bindings.types[depth].insert(name.to_string());
            }
        }
    }

    pub(super) fn placeholders(
        &mut self,
        depth: usize,
        references: &References<'a>,
    ) -> Vec<Statement<'a>> {
        let b = self.b;
        let mut declarations = Vec::new();
        for name in std::mem::take(&mut self.bindings.values[depth]) {
            declarations.push(Statement::VariableDeclaration(b.variable(
                VariableDeclarationKind::Var,
                b.binding(b.ident(&name)),
                Some(b.any_type()),
                None,
            )));
        }
        for name in std::mem::take(&mut self.bindings.types[depth]) {
            let arity = references.arities.get(&name).copied().unwrap_or_default();
            let parameters = (arity > 0).then(|| {
                let mut parameters = ArenaVec::new_in(b);
                for _ in 0..arity {
                    let name = b.ident(&self.checks.names.fresh());
                    parameters.push(b.type_parameter(name, Some(b.any_type())));
                }
                TSTypeParameterDeclaration::boxed(SPAN, parameters, b)
            });
            let name = b.binding_identifier(b.ident(&name));
            declarations.push(b.type_alias(name, parameters, b.any_type()));
        }
        declarations
    }

    fn unresolved(&mut self, identifier: &IdentifierReference<'a>) -> Option<Ident<'a>> {
        let free = self.bindings.free(identifier)?;
        if self.checked() {
            self.bindings.locals.insert(free.name.clone());
            return None;
        }
        let marker = self.checks.names.free(&free.name);
        Some(self.b.ident(&marker))
    }

    fn global(&self) -> Ident<'a> {
        self.b.ident(GLOBAL)
    }
}

impl<'a> VisitMut<'a> for Transform<'_, '_, 'a> {
    fn visit_class(&mut self, class: &mut Class<'a>) {
        walk_mut::walk_class(self, class);
        if self.subject() && class.heritage.is_none() {
            overriding_nothing(&mut class.body);
        }
    }
    fn visit_call_expression(&mut self, call: &mut CallExpression<'a>) {
        if !call.optional
            && !matches!(call.callee, Expression::Super(_))
            && !chained(&call.callee)
            && self.spreads(&call.arguments)
        {
            self.as_any(&mut call.callee);
        }
        walk_mut::walk_call_expression(self, call);
    }

    fn visit_new_expression(&mut self, new: &mut NewExpression<'a>) {
        if self.spreads(&new.arguments) {
            self.as_any(&mut new.callee);
        }
        walk_mut::walk_new_expression(self, new);
    }

    fn visit_arguments(&mut self, arguments: &mut ArenaVec<'a, Argument<'a>>) {
        for argument in arguments.iter_mut() {
            if let Argument::Identifier(identifier) = argument
                && let Some((span, operand)) = self.spread_operand(identifier)
            {
                *argument = Argument::new_spread_element(span, operand, self.b);
            }
        }
        walk_mut::walk_arguments(self, arguments);
    }

    fn visit_array_expression_elements(
        &mut self,
        elements: &mut ArenaVec<'a, ArrayExpressionElement<'a>>,
    ) {
        for element in elements.iter_mut() {
            if let ArrayExpressionElement::Identifier(identifier) = element
                && let Some((span, operand)) = self.spread_operand(identifier)
            {
                *element = ArrayExpressionElement::new_spread_element(span, operand, self.b);
            }
        }
        walk_mut::walk_array_expression_elements(self, elements);
    }

    fn visit_object_property_kind(&mut self, kind: &mut ObjectPropertyKind<'a>) {
        if let ObjectPropertyKind::ObjectProperty(property) = kind
            && property.shorthand
            && let Expression::Identifier(identifier) = &property.value
            && let Some((span, operand)) = self.spread_operand(identifier)
        {
            *kind = ObjectPropertyKind::new_spread_property(span, operand, self.b);
        }
        walk_mut::walk_object_property_kind(self, kind);
    }

    fn visit_ts_signature(&mut self, signature: &mut TSSignature<'a>) {
        if let TSSignature::TSPropertySignature(property) = signature
            && property.type_annotation.is_none()
            && let Some(index) = self.spread_index(&property.key)
        {
            *signature = TSSignature::TSIndexSignature(index);
            return;
        }
        walk_mut::walk_ts_signature(self, signature);
    }

    fn visit_class_element(&mut self, element: &mut ClassElement<'a>) {
        if let ClassElement::PropertyDefinition(property) = element
            && property.value.is_none()
            && property.type_annotation.is_none()
            && let Some(index) = self.spread_index(&property.key)
        {
            *element = ClassElement::TSIndexSignature(index);
            return;
        }
        walk_mut::walk_class_element(self, element);
    }

    fn visit_ts_type(&mut self, annotation: &mut TSType<'a>) {
        if let TSType::TSTypeReference(reference) = annotation
            && let TSTypeName::QualifiedName(name) = &reference.type_name
            && name
                .left
                .get_identifier_reference()
                .and_then(|head| head.reference_id.get())
                .is_some_and(|id| self.bindings.opaque.contains(&id))
        {
            *annotation = self.b.any_type();
            return;
        }
        if let TSType::TSTypeQuery(query) = annotation
            && let TSTypeQueryExprName::IdentifierReference(identifier) = &query.expr_name
            && let Some(link) = self.spelled_namespace(identifier)
        {
            *annotation = self.namespace_of(link);
            return;
        }
        if let TSType::TSTypeQuery(query) = annotation
            && let TSTypeQueryExprName::TSImportType(import) = &mut query.expr_name
        {
            let replaced = self.import_query(import);
            *annotation = replaced;
            return;
        }
        if let TSType::TSImportType(import) = annotation {
            let replaced = self.import_reference(import);
            *annotation = replaced;
            return;
        }
        walk_mut::walk_ts_type(self, annotation);
    }

    fn visit_ts_type_name(&mut self, name: &mut TSTypeName<'a>) {
        if let TSTypeName::QualifiedName(qualified) = name
            && let TSTypeName::IdentifierReference(identifier) = &qualified.left
            && let Some(link) = self.modules.namespace_at(identifier)
            && let Some(spelling) = self.modules.exports[link.exports]
                .spellings
                .get(qualified.right.name.as_str())
        {
            let path = [link.module.name.as_str(), spelling, spelling];
            *name = self.b.qualified(&path, qualified.right.span);
            return;
        }
        if let TSTypeName::IdentifierReference(identifier) = name
            && self.bindings.typed_free(identifier)
        {
            let span = identifier.span;
            let qualified = TSQualifiedName::boxed(
                span,
                self.b.type_name(self.global()),
                IdentifierName::new(span, identifier.name, self.b),
                self.b,
            );
            self.checks
                .mark(qualified.right.unstable_address(), Mark::Ignored);
            *name = TSTypeName::QualifiedName(qualified);
            return;
        }
        if let TSTypeName::QualifiedName(qualified) = name
            && qualified.right.name == "default"
            && let TSTypeName::IdentifierReference(identifier) = &qualified.left
            && let Some(link) = self.modules.namespace_at(identifier)
            && matches!(
                self.modules.exports[link.exports].anonymous,
                Some(Anonymous::Class(_))
            )
        {
            let span = identifier.span;
            qualified.left =
                TSTypeName::new_identifier_reference(span, self.b.ident(&link.module.name), self.b);
            return;
        }
        walk_mut::walk_ts_type_name(self, name);
    }

    fn visit_expression(&mut self, expression: &mut Expression<'a>) {
        if let Expression::Identifier(identifier) = expression
            && let Some(link) = self.spelled_namespace(identifier)
        {
            let surface = self.namespace_of(link);
            let value = expression.take_in(self.b);
            *expression = self.b.parenthesized(self.b.unknown_cast(value, surface));
            return;
        }
        if let Expression::Identifier(identifier) = expression
            && self.bindings.typed_free(identifier)
        {
            let span = identifier.span;
            let member = StaticMemberExpression::boxed(
                span,
                Expression::new_identifier(SPAN, self.global(), self.b),
                IdentifierName::new(span, identifier.name, self.b),
                false,
                self.b,
            );
            self.checks
                .mark(member.property.unstable_address(), Mark::Ignored);
            *expression = Expression::StaticMemberExpression(member);
            return;
        }
        if let Expression::ImportExpression(import) = expression
            && let Expression::StringLiteral(literal) = &import.source
        {
            let exports = self.module_type(self.module_source(literal.span));
            let arguments = Some(self.b.instantiation([exports]));
            let promise = self
                .b
                .type_reference(self.b.qualified(&["Promise"], SPAN), arguments);
            *expression = self.b.parenthesized(self.b.null_cast(promise));
            return;
        }
        walk_mut::walk_expression(self, expression);
    }

    fn visit_identifier_reference(&mut self, identifier: &mut IdentifierReference<'a>) {
        if let Some(name) = self.unresolved(identifier) {
            identifier.name = name;
        }
    }

    fn visit_object_property(&mut self, property: &mut ObjectProperty<'a>) {
        if property.shorthand
            && let Expression::Identifier(identifier) = &property.value
            && (self.spelled_namespace(identifier).is_some()
                || !self.checked() && self.bindings.free(identifier).is_some())
        {
            property.shorthand = false;
        }
        walk_mut::walk_object_property(self, property);
    }

    fn visit_assignment_target_property(&mut self, target: &mut AssignmentTargetProperty<'a>) {
        if let AssignmentTargetProperty::AssignmentTargetPropertyIdentifier(property) = target
            && let Some(name) = self.unresolved(&property.binding)
        {
            let span = property.binding.span;
            let key = PropertyKey::StaticIdentifier(IdentifierName::boxed(
                span,
                property.binding.name,
                self.b,
            ));
            let mut init = property.init.take();
            if let Some(init) = &mut init {
                self.visit_expression(init);
            }
            let binding = match init {
                Some(init) => AssignmentTargetMaybeDefault::new_assignment_target_with_default(
                    SPAN,
                    AssignmentTarget::new_assignment_target_identifier(span, name, self.b),
                    init,
                    self.b,
                ),
                None => AssignmentTargetMaybeDefault::new_assignment_target_identifier(
                    span, name, self.b,
                ),
            };
            *target = AssignmentTargetProperty::new_assignment_target_property_property(
                SPAN, key, binding, self.b,
            );
            return;
        }
        walk_mut::walk_assignment_target_property(self, target);
    }
}
