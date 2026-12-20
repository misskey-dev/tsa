use std::collections::{HashMap, HashSet};

use oxc_allocator::{Address, GetAddress, UnstableAddress};
use oxc_ast::ast::{
    Argument, ArrowFunctionExpression, BindingIdentifier, BindingPattern, CallExpression,
    CatchParameter, ClassBody, ClassElement, ExportFromDeclaration, Expression, FormalParameter,
    FormalParameterRest, Function, IdentifierReference, ImportDeclaration, ImportExpression,
    ImportOrExportKind, LabeledStatement, NewExpression, PrivateFieldExpression, PrivateIdentifier,
    PrivateInExpression, PropertyDefinition, PropertyKey, Statement, StaticMemberExpression, Super,
    SwitchCase, TSImportEqualsDeclaration, TSImportType, TSTypeParameter, TSTypeQuery,
    TSTypeQueryExprName, UnaryExpression, UnaryOperator, VariableDeclarator, WithStatement,
};
use oxc_ast_visit::{Visit, walk};
use oxc_semantic::{ScopeFlags, ScopeId, Scoping, SymbolFlags, SymbolId};
use oxc_span::Span;

use super::{modules::external, quote::Hole, symbol_of, transform::Transform, written::Segments};

#[derive(Clone, Copy)]
enum Use {
    Given,
    Symbol(SymbolId),
}

struct Entry {
    address: Address,
    parent: Option<usize>,
    uses: Vec<Use>,
    declared: Vec<SymbolId>,
}

struct Reach<'s> {
    scoping: &'s Scoping,
    segments: &'s Segments<'s>,
    kept: &'s HashSet<SymbolId>,
    depths: &'s HashMap<ScopeId, usize>,
    linked: &'s dyn Fn(Hole<'_>) -> bool,
    entries: Vec<Entry>,
    open: Vec<usize>,
}

impl Reach<'_> {
    fn given(&self, symbol: SymbolId) -> bool {
        self.kept.contains(&symbol)
            || (self
                .depths
                .contains_key(&self.scoping.symbol_scope_id(symbol))
                && !self
                    .scoping
                    .symbol_flags(symbol)
                    .intersects(SymbolFlags::Import | SymbolFlags::TypeImport))
    }

    fn found(&mut self, found: Use) {
        if let Some(&index) = self.open.last() {
            self.entries[index].uses.push(found);
        }
    }

    fn sourced(&mut self, source: Span, kind: ImportOrExportKind) {
        if self
            .segments
            .hole_at(source)
            .is_some_and(|hole| kind.is_value() || (self.linked)(hole))
        {
            self.found(Use::Given);
        }
    }

    fn direct(entry: &Entry, tainted: &HashSet<SymbolId>) -> bool {
        entry.uses.iter().any(|found| match found {
            Use::Given => true,
            Use::Symbol(symbol) => tainted.contains(symbol),
        })
    }

    fn reached(&self) -> (Vec<bool>, HashSet<SymbolId>) {
        let mut tainted = HashSet::new();
        loop {
            let mut hit: Vec<bool> = self
                .entries
                .iter()
                .map(|entry| Self::direct(entry, &tainted))
                .collect();
            for index in (0..self.entries.len()).rev() {
                if hit[index]
                    && let Some(parent) = self.entries[index].parent
                {
                    hit[parent] = true;
                }
            }
            let before = tainted.len();
            for (entry, hit) in self.entries.iter().zip(hit) {
                if hit {
                    tainted.extend(entry.declared.iter().copied());
                }
            }
            if tainted.len() == before {
                let reached = self
                    .entries
                    .iter()
                    .map(|entry| Self::direct(entry, &tainted))
                    .collect();
                return (reached, tainted);
            }
        }
    }
}

impl<'a> Visit<'a> for Reach<'_> {
    fn visit_statement(&mut self, statement: &Statement<'a>) {
        let index = self.entries.len();
        self.entries.push(Entry {
            address: statement.address(),
            parent: self.open.last().copied(),
            uses: Vec::new(),
            declared: Vec::new(),
        });
        self.open.push(index);
        walk::walk_statement(self, statement);
        self.open.pop();
    }

    fn visit_import_declaration(&mut self, import: &ImportDeclaration<'a>) {
        self.sourced(import.source.span, import.import_kind);
        walk::walk_import_declaration(self, import);
    }

    fn visit_ts_import_equals_declaration(&mut self, import: &TSImportEqualsDeclaration<'a>) {
        if let Some(source) = external(import) {
            self.sourced(source, import.import_kind);
        }
        walk::walk_ts_import_equals_declaration(self, import);
    }

    fn visit_export_from_declaration(&mut self, export: &ExportFromDeclaration<'a>) {
        self.sourced(export.source.span, export.export_kind);
        walk::walk_export_from_declaration(self, export);
    }

    fn visit_import_expression(&mut self, import: &ImportExpression<'a>) {
        if let Expression::StringLiteral(literal) = &import.source {
            self.sourced(literal.span, ImportOrExportKind::Value);
        }
        walk::walk_import_expression(self, import);
    }

    fn visit_ts_type_query(&mut self, query: &TSTypeQuery<'a>) {
        if let TSTypeQueryExprName::TSImportType(import) = &query.expr_name {
            self.sourced(import.source.span, ImportOrExportKind::Value);
        }
        walk::walk_ts_type_query(self, query);
    }

    fn visit_ts_import_type(&mut self, import: &TSImportType<'a>) {
        self.sourced(import.source.span, ImportOrExportKind::Type);
        walk::walk_ts_import_type(self, import);
    }

    fn visit_identifier_reference(&mut self, identifier: &IdentifierReference<'a>) {
        match symbol_of(self.scoping, identifier) {
            Some(symbol) if self.given(symbol) => self.found(Use::Given),
            Some(symbol) => self.found(Use::Symbol(symbol)),
            None => {}
        }
    }

    fn visit_binding_identifier(&mut self, identifier: &BindingIdentifier<'a>) {
        if let (Some(&index), Some(symbol)) = (self.open.last(), identifier.symbol_id.get()) {
            self.entries[index].declared.push(symbol);
        }
    }
}

struct Uses<'s> {
    scoping: &'s Scoping,
    given: &'s dyn Fn(SymbolId) -> bool,
    found: bool,
}

impl<'a> Visit<'a> for Uses<'_> {
    fn visit_identifier_reference(&mut self, identifier: &IdentifierReference<'a>) {
        if symbol_of(self.scoping, identifier).is_some_and(|symbol| (self.given)(symbol)) {
            self.found = true;
        }
    }
}

struct Unmapped<'s, 'a> {
    scoping: &'s Scoping,
    given: &'s dyn Fn(SymbolId) -> bool,
    privates: Vec<HashSet<&'a str>>,
    members: HashSet<&'a str>,
    contextual: HashSet<Address>,
    functions: Vec<bool>,
    ignored: Vec<Address>,
    heads: Vec<Address>,
}

struct Members<'a>(HashSet<&'a str>);

impl<'a> Visit<'a> for Members<'a> {
    fn visit_class_element(&mut self, element: &ClassElement<'a>) {
        if let Some(PropertyKey::StaticIdentifier(key)) = element.property_key() {
            self.0.insert(key.name.as_str());
        }
        walk::walk_class_element(self, element);
    }

    fn visit_formal_parameter(&mut self, parameter: &FormalParameter<'a>) {
        if parameter.has_modifier()
            && let BindingPattern::BindingIdentifier(identifier) = &parameter.pattern
        {
            self.0.insert(identifier.name.as_str());
        }
        walk::walk_formal_parameter(self, parameter);
    }
}

impl<'a> Unmapped<'_, 'a> {
    fn uses(&self, expression: &Expression<'a>) -> bool {
        let mut uses = Uses {
            scoping: self.scoping,
            given: self.given,
            found: false,
        };
        uses.visit_expression(expression);
        uses.found
    }

    fn arguments(&mut self, callee: &Expression<'a>, arguments: &[Argument<'a>]) {
        if !self.uses(callee) {
            return;
        }
        for argument in arguments {
            match argument {
                Argument::ArrowFunctionExpression(arrow) => {
                    self.contextual.insert(arrow.unstable_address());
                }
                Argument::FunctionExpression(function) => {
                    self.contextual.insert(function.unstable_address());
                }
                _ => {}
            }
        }
    }

    fn ignore_bindings(&mut self, pattern: &BindingPattern<'a>) {
        match pattern {
            BindingPattern::BindingIdentifier(identifier) => {
                self.ignored.push(identifier.unstable_address());
            }
            pattern if !self.functions.last().copied().unwrap_or(false) => {
                for identifier in pattern.get_binding_identifiers() {
                    self.ignored.push(identifier.unstable_address());
                }
            }
            _ => {}
        }
    }

    fn private(&mut self, identifier: &PrivateIdentifier<'a>) {
        if !self
            .privates
            .iter()
            .any(|names| names.contains(identifier.name.as_str()))
        {
            self.ignored.push(identifier.unstable_address());
        }
    }
}

impl<'a> Visit<'a> for Unmapped<'_, 'a> {
    fn visit_with_statement(&mut self, statement: &WithStatement<'a>) {
        self.heads.push(statement.unstable_address());
        walk::walk_with_statement(self, statement);
    }

    fn visit_switch_case(&mut self, case: &SwitchCase<'a>) {
        self.heads.push(case.unstable_address());
        walk::walk_switch_case(self, case);
    }

    fn visit_labeled_statement(&mut self, statement: &LabeledStatement<'a>) {
        self.ignored.push(statement.label.unstable_address());
        walk::walk_labeled_statement(self, statement);
    }

    fn visit_super(&mut self, it: &Super) {
        self.ignored.push(it.unstable_address());
    }

    fn visit_unary_expression(&mut self, expression: &UnaryExpression<'a>) {
        if expression.operator == UnaryOperator::Delete
            && let Expression::Identifier(identifier) = &expression.argument
        {
            self.ignored.push(identifier.unstable_address());
        }
        walk::walk_unary_expression(self, expression);
    }

    fn visit_class_body(&mut self, body: &ClassBody<'a>) {
        let names = body
            .body
            .iter()
            .filter_map(|element| match element.property_key()? {
                PropertyKey::PrivateIdentifier(identifier) => Some(identifier.name.as_str()),
                _ => None,
            })
            .collect();
        self.privates.push(names);
        walk::walk_class_body(self, body);
        self.privates.pop();
    }

    fn visit_static_member_expression(&mut self, expression: &StaticMemberExpression<'a>) {
        if matches!(expression.object, Expression::ThisExpression(_))
            && !self.members.contains(expression.property.name.as_str())
        {
            self.ignored.push(expression.property.unstable_address());
        }
        walk::walk_static_member_expression(self, expression);
    }

    fn visit_private_field_expression(&mut self, expression: &PrivateFieldExpression<'a>) {
        self.private(&expression.field);
        walk::walk_private_field_expression(self, expression);
    }

    fn visit_private_in_expression(&mut self, expression: &PrivateInExpression<'a>) {
        self.private(&expression.left);
        walk::walk_private_in_expression(self, expression);
    }

    fn visit_call_expression(&mut self, call: &CallExpression<'a>) {
        self.arguments(&call.callee, &call.arguments);
        walk::walk_call_expression(self, call);
    }

    fn visit_new_expression(&mut self, call: &NewExpression<'a>) {
        self.arguments(&call.callee, &call.arguments);
        walk::walk_new_expression(self, call);
    }

    fn visit_function(&mut self, function: &Function<'a>, flags: ScopeFlags) {
        self.functions
            .push(self.contextual.contains(&function.unstable_address()));
        walk::walk_function(self, function, flags);
        self.functions.pop();
    }

    fn visit_arrow_function_expression(&mut self, arrow: &ArrowFunctionExpression<'a>) {
        self.functions
            .push(self.contextual.contains(&arrow.unstable_address()));
        walk::walk_arrow_function_expression(self, arrow);
        self.functions.pop();
    }

    fn visit_formal_parameter(&mut self, parameter: &FormalParameter<'a>) {
        if parameter.type_annotation.is_none() && parameter.initializer.is_none() {
            self.ignore_bindings(&parameter.pattern);
        }
        walk::walk_formal_parameter(self, parameter);
    }

    fn visit_formal_parameter_rest(&mut self, rest: &FormalParameterRest<'a>) {
        if rest.type_annotation.is_none() {
            self.ignore_bindings(&rest.rest.argument);
        }
        walk::walk_formal_parameter_rest(self, rest);
    }

    fn visit_catch_parameter(&mut self, parameter: &CatchParameter<'a>) {
        if parameter.type_annotation.is_none()
            && let BindingPattern::BindingIdentifier(identifier) = &parameter.pattern
        {
            self.ignored.push(identifier.unstable_address());
        }
        walk::walk_catch_parameter(self, parameter);
    }

    fn visit_variable_declarator(&mut self, declarator: &VariableDeclarator<'a>) {
        if declarator.type_annotation.is_none()
            && let BindingPattern::BindingIdentifier(identifier) = &declarator.id
        {
            self.ignored.push(identifier.unstable_address());
        }
        walk::walk_variable_declarator(self, declarator);
    }

    fn visit_ts_type_parameter(&mut self, parameter: &TSTypeParameter<'a>) {
        self.ignored.push(parameter.name.unstable_address());
        walk::walk_ts_type_parameter(self, parameter);
    }

    fn visit_property_definition(&mut self, property: &PropertyDefinition<'a>) {
        if property.type_annotation.is_none() && property.value.is_none() {
            self.ignored.push(property.key.address());
        }
        walk::walk_property_definition(self, property);
    }
}

pub(super) struct Reached {
    pub(super) nested: HashMap<Address, bool>,
    pub(super) tops: Vec<bool>,
    pub(super) ignored: Vec<Address>,
    pub(super) heads: Vec<Address>,
}

pub(super) fn reachability(
    transform: &Transform<'_, '_, '_>,
    container: &[Statement<'_>],
) -> Reached {
    let linked = |hole: Hole<'_>| hole.string && transform.link_of(hole).is_some();
    let mut reach = Reach {
        scoping: transform.scoping,
        segments: transform.segments,
        kept: &transform.bindings.kept,
        depths: &transform.bindings.depths,
        linked: &linked,
        entries: Vec::new(),
        open: Vec::new(),
    };
    for statement in container {
        reach.visit_statement(statement);
    }
    let mut nested = HashMap::new();
    let mut tops = Vec::new();
    let (reached, tainted) = reach.reached();
    for (entry, reached) in reach.entries.iter().zip(reached) {
        if entry.parent.is_some() {
            nested.insert(entry.address, reached);
        } else {
            tops.push(reached);
        }
    }
    let given = |symbol: SymbolId| reach.given(symbol) || tainted.contains(&symbol);
    let mut members = Members(HashSet::new());
    for statement in container {
        members.visit_statement(statement);
    }
    let mut unmapped = Unmapped {
        scoping: transform.scoping,
        given: &given,
        privates: Vec::new(),
        members: members.0,
        contextual: HashSet::new(),
        functions: Vec::new(),
        ignored: Vec::new(),
        heads: Vec::new(),
    };
    for statement in container {
        unmapped.visit_statement(statement);
    }
    Reached {
        nested,
        tops,
        ignored: unmapped.ignored,
        heads: unmapped.heads,
    }
}
