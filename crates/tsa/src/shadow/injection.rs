use std::collections::HashMap;

use oxc_allocator::{Address, GetAddress, Vec as ArenaVec};
use oxc_ast::{
    ast::{
        ArrowFunctionExpression, BindingPattern, BlockStatement, CatchClause, Class, ClassBody,
        ClassElement, Expression, ForInStatement, ForOfStatement, ForStatement, ForStatementInit,
        ForStatementLeft, FormalParameters, Function, MethodDefinitionKind, PrivateIdentifier,
        PropertyKey, Statement, StaticBlock, SwitchCase, TSAccessibility, TSTupleElement, TSType,
        VariableDeclaration,
    },
    builder::AstBuilder,
};
use oxc_ast_visit::{VisitMut, walk_mut};
use oxc_semantic::ScopeFlags;
use oxc_span::SPAN;

use crate::build::Build;

pub(super) struct Injection<'s, 'a> {
    pub(super) b: &'s AstBuilder<'a>,
    pub(super) reach: &'s mut HashMap<Address, bool>,
}

pub(super) enum Used {
    Value(String),
    Type(String),
}

fn bound(pattern: &BindingPattern<'_>, typed: bool) -> Vec<Used> {
    if !typed && matches!(pattern, BindingPattern::BindingIdentifier(_)) {
        return Vec::new();
    }
    pattern
        .get_binding_identifiers()
        .into_iter()
        .map(|identifier| Used::Value(identifier.name.to_string()))
        .collect()
}

fn variables(declaration: &VariableDeclaration<'_>) -> Vec<Used> {
    declaration
        .declarations
        .iter()
        .flat_map(|declarator| bound(&declarator.id, declarator.type_annotation.is_some()))
        .collect()
}

fn declared(statement: &Statement<'_>) -> Vec<Used> {
    let name = || {
        let declaration = statement.as_declaration()?;
        Some(declaration.id()?.name.to_string())
    };
    match statement {
        Statement::VariableDeclaration(declaration) => variables(declaration),
        Statement::FunctionDeclaration(_)
        | Statement::ClassDeclaration(_)
        | Statement::TSEnumDeclaration(_) => name().map(Used::Value).into_iter().collect(),
        Statement::TSTypeAliasDeclaration(_) | Statement::TSInterfaceDeclaration(_) => {
            name().map(Used::Type).into_iter().collect()
        }
        _ => Vec::new(),
    }
}

fn parameters(parameters: &FormalParameters<'_>) -> Vec<Used> {
    let items = parameters.items.iter().flat_map(|parameter| {
        let typed = parameter.type_annotation.is_some() || parameter.initializer.is_some();
        bound(&parameter.pattern, typed)
    });
    let rest = parameters
        .rest
        .iter()
        .flat_map(|rest| bound(&rest.rest.argument, rest.type_annotation.is_some()));
    items.chain(rest).collect()
}

impl<'a> Injection<'_, 'a> {
    pub(super) fn used(
        &mut self,
        statements: &[Statement<'a>],
        mut names: Vec<Used>,
    ) -> Option<Statement<'a>> {
        names.extend(statements.iter().flat_map(declared));
        if names.is_empty() {
            return None;
        }
        let elements = names.iter().map(|name| {
            TSTupleElement::from(match name {
                Used::Value(name) => self
                    .b
                    .type_query(self.b.type_name(self.b.ident(name)), None),
                Used::Type(name) => self.b.named_type(self.b.ident(name), Vec::new()),
            })
        });
        let tuple =
            TSType::new_ts_tuple_type(SPAN, ArenaVec::from_iter_in(elements, self.b), self.b);
        let statement = self.b.statement(self.b.null_cast(tuple));
        self.reach.insert(statement.address(), false);
        Some(statement)
    }

    fn append(&mut self, statements: &mut ArenaVec<'a, Statement<'a>>, names: Vec<Used>) {
        let used = self.used(statements, names);
        statements.extend(used);
    }

    fn body(&mut self, body: &mut Statement<'a>, names: Vec<Used>) {
        if names.is_empty() {
            return;
        }
        if let Statement::BlockStatement(block) = body {
            self.append(&mut block.body, names);
            return;
        }
        let inner = std::mem::replace(body, Statement::new_empty_statement(SPAN, self.b));
        let mut statements = ArenaVec::new_in(self.b);
        statements.push(inner);
        self.append(&mut statements, names);
        let block = Statement::new_block_statement(SPAN, statements, self.b);
        self.reach.insert(block.address(), false);
        *body = block;
    }

    fn members(&mut self, body: &ClassBody<'a>) -> Vec<Statement<'a>> {
        body.body
            .iter()
            .filter_map(|element| {
                let (key, r#static, accessibility) = match element {
                    ClassElement::MethodDefinition(method)
                        if method.kind != MethodDefinitionKind::Constructor =>
                    {
                        (&method.key, method.r#static, method.accessibility)
                    }
                    ClassElement::PropertyDefinition(property) => {
                        (&property.key, property.r#static, property.accessibility)
                    }
                    ClassElement::AccessorProperty(property) => {
                        (&property.key, property.r#static, property.accessibility)
                    }
                    _ => return None,
                };
                let holder = Expression::new_this_expression(SPAN, self.b);
                let object = if r#static {
                    holder
                } else {
                    self.b.prototype(holder)
                };
                let access = match key {
                    PropertyKey::PrivateIdentifier(identifier) => {
                        Expression::new_private_field_expression(
                            SPAN,
                            object,
                            PrivateIdentifier::new(SPAN, identifier.name, self.b),
                            false,
                            self.b,
                        )
                    }
                    PropertyKey::StaticIdentifier(identifier)
                        if accessibility == Some(TSAccessibility::Private) =>
                    {
                        self.b.static_member(object, identifier.name, SPAN)
                    }
                    _ => return None,
                };
                let statement = self.b.statement(access);
                self.reach.insert(statement.address(), false);
                Some(statement)
            })
            .collect()
    }
}

impl<'a> VisitMut<'a> for Injection<'_, 'a> {
    fn visit_block_statement(&mut self, block: &mut BlockStatement<'a>) {
        walk_mut::walk_block_statement(self, block);
        self.append(&mut block.body, Vec::new());
    }

    fn visit_static_block(&mut self, block: &mut StaticBlock<'a>) {
        walk_mut::walk_static_block(self, block);
        self.append(&mut block.body, Vec::new());
    }

    fn visit_switch_case(&mut self, case: &mut SwitchCase<'a>) {
        walk_mut::walk_switch_case(self, case);
        self.append(&mut case.consequent, Vec::new());
    }

    fn visit_function(&mut self, function: &mut Function<'a>, flags: ScopeFlags) {
        walk_mut::walk_function(self, function, flags);
        let names = parameters(&function.params);
        if let Some(body) = &mut function.body {
            self.append(&mut body.statements, names);
        }
    }

    fn visit_arrow_function_expression(&mut self, arrow: &mut ArrowFunctionExpression<'a>) {
        walk_mut::walk_arrow_function_expression(self, arrow);
        let names = parameters(&arrow.params);
        if names.is_empty() {
            return;
        }
        let statements = self.b.block_body(&mut arrow.body);
        self.append(statements, names);
    }

    fn visit_catch_clause(&mut self, clause: &mut CatchClause<'a>) {
        walk_mut::walk_catch_clause(self, clause);
        let names = clause
            .param
            .iter()
            .flat_map(|parameter| bound(&parameter.pattern, parameter.type_annotation.is_some()))
            .collect();
        self.append(&mut clause.body.body, names);
    }

    fn visit_for_statement(&mut self, statement: &mut ForStatement<'a>) {
        walk_mut::walk_for_statement(self, statement);
        let names = match &statement.init {
            Some(ForStatementInit::VariableDeclaration(declaration)) => variables(declaration),
            _ => Vec::new(),
        };
        self.body(&mut statement.body, names);
    }

    fn visit_for_in_statement(&mut self, statement: &mut ForInStatement<'a>) {
        walk_mut::walk_for_in_statement(self, statement);
        let names = for_left_names(&statement.left);
        self.body(&mut statement.body, names);
    }

    fn visit_for_of_statement(&mut self, statement: &mut ForOfStatement<'a>) {
        walk_mut::walk_for_of_statement(self, statement);
        let names = for_left_names(&statement.left);
        self.body(&mut statement.body, names);
    }

    fn visit_class(&mut self, class: &mut Class<'a>) {
        walk_mut::walk_class(self, class);
        if class.declare {
            return;
        }
        let statements = self.members(&class.body);
        if !statements.is_empty() {
            class.body.body.push(ClassElement::new_static_block(
                SPAN,
                ArenaVec::from_iter_in(statements, self.b),
                self.b,
            ));
        }
    }
}

fn for_left_names(left: &ForStatementLeft<'_>) -> Vec<Used> {
    match left {
        ForStatementLeft::VariableDeclaration(declaration) => variables(declaration),
        _ => Vec::new(),
    }
}
