use oxc_allocator::{Box as ArenaBox, CloneIn, GetAllocator, Vec as ArenaVec};
use oxc_ast::{
    ast::{
        ArrayAssignmentTargetElement, ArrayExpressionElement, ArrayPatternElement,
        AssignmentOperator, AssignmentTarget, AssignmentTargetMaybeDefault, AssignmentTargetRest,
        BindingIdentifier, BindingPattern, BindingRestElement, BlockStatement, ClassElement,
        ClassHeritage, ClassType, Decorator, Directive, ExportSpecifier, Expression,
        FormalParameter, FormalParameterKind, FormalParameters, Function, FunctionBody,
        FunctionType, IdentifierName, ImportDeclarationSpecifier, ImportOrExportKind,
        LabelIdentifier, MethodDefinitionKind, MethodDefinitionType, PropertyDefinitionType,
        PropertyKey, Statement, StringLiteral, TSEnumBody, TSEnumMember, TSInterfaceBody,
        TSInterfaceHeritage, TSNamespaceDeclarationBody, TSNamespaceDeclarationKind, TSSignature,
        TSThisParameter, TSTupleElement, TSType, TSTypeAnnotation, TSTypeName,
        TSTypeParameterDeclaration, V8IntrinsicExpression, VariableDeclarationKind,
        VariableDeclarator, WithClause, WithClauseKeyword,
    },
    builder::{AstBuilder, GetAstBuilder},
};
use oxc_ast_visit::Visit;
use oxc_parser::tsa::{TsaBody, TsaGoal};
use oxc_span::{GetSpan, SPAN};
use oxc_str::JSStr;

use crate::{build::Build, names::UNRESOLVABLE};

pub(crate) struct Hosted<'a> {
    pub(crate) directives: Vec<Directive<'a>>,
    pub(crate) statements: Vec<Statement<'a>>,
}

pub(crate) fn hostable(goal: TsaGoal) -> bool {
    !goal.jsx() && goal != TsaGoal::TemplateElement
}

fn single<T>(items: impl IntoIterator<Item = T>) -> Option<T> {
    let mut items = items.into_iter();
    let first = items.next()?;
    items.next().is_none().then_some(first)
}

struct Host<'b, 'a> {
    b: &'b AstBuilder<'a>,
    frame: &'b str,
    value: &'b str,
}

impl<'a> Host<'_, 'a> {
    fn vec<T>(&self, items: impl IntoIterator<Item = T>) -> ArenaVec<'a, T> {
        ArenaVec::from_iter_in(items, self.b.builder())
    }

    fn boxed<T>(&self, value: T) -> ArenaBox<'a, T> {
        ArenaBox::new_in(value, self.b)
    }

    fn name(&self) -> BindingIdentifier<'a> {
        self.b.binding_identifier(self.b.ident(self.frame))
    }

    fn key(&self, name: &str) -> PropertyKey<'a> {
        PropertyKey::StaticIdentifier(IdentifierName::boxed(SPAN, self.b.ident(name), self.b))
    }

    fn value(&self) -> Expression<'a> {
        self.b.reference(self.value)
    }

    fn source(&self) -> StringLiteral<'a> {
        let value = format!("{UNRESOLVABLE}{}", self.frame);
        StringLiteral::new(
            SPAN,
            JSStr::from_str_in(&value, self.b.builder()),
            None,
            self.b,
        )
    }

    fn expression(&self, expression: Expression<'a>) -> Statement<'a> {
        self.b.statement(expression)
    }

    fn parenthesized(&self, expression: Expression<'a>) -> Statement<'a> {
        self.b.statement(self.b.parenthesized(expression))
    }

    fn alias(&self, annotation: TSType<'a>) -> Statement<'a> {
        Statement::new_ts_type_alias_declaration(SPAN, self.name(), None, annotation, false, self.b)
    }

    fn tuple(&self, elements: impl IntoIterator<Item = TSTupleElement<'a>>) -> Statement<'a> {
        self.alias(TSType::new_ts_tuple_type(SPAN, self.vec(elements), self.b))
    }

    fn body(&self, directives: ArenaVec<'a, Directive<'a>>) -> ArenaBox<'a, FunctionBody<'a>> {
        FunctionBody::boxed(SPAN, directives, ArenaVec::new_in(self.b), self.b)
    }

    fn empty(&self) -> ArenaBox<'a, FunctionBody<'a>> {
        self.body(ArenaVec::new_in(self.b))
    }

    fn parameters(
        &self,
        kind: FormalParameterKind,
        items: impl IntoIterator<Item = FormalParameter<'a>>,
    ) -> ArenaBox<'a, FormalParameters<'a>> {
        FormalParameters::boxed(SPAN, kind, self.vec(items), None, self.b)
    }

    fn function(
        &self,
        type_parameters: Option<ArenaBox<'a, TSTypeParameterDeclaration<'a>>>,
        this_param: Option<ArenaBox<'a, TSThisParameter<'a>>>,
        items: impl IntoIterator<Item = FormalParameter<'a>>,
        return_type: Option<ArenaBox<'a, TSTypeAnnotation<'a>>>,
        body: ArenaBox<'a, FunctionBody<'a>>,
    ) -> Statement<'a> {
        Statement::new_function_declaration(
            SPAN,
            FunctionType::FunctionDeclaration,
            Some(self.name()),
            false,
            false,
            false,
            type_parameters,
            this_param,
            self.parameters(FormalParameterKind::FormalParameter, items),
            return_type,
            Some(body),
            self.b,
        )
    }

    fn method(
        &self,
        decorators: ArenaVec<'a, Decorator<'a>>,
        (key, kind): (PropertyKey<'a>, MethodDefinitionKind),
        value: ArenaBox<'a, Function<'a>>,
    ) -> ClassElement<'a> {
        ClassElement::new_method_definition(
            SPAN,
            MethodDefinitionType::MethodDefinition,
            decorators,
            key,
            value,
            kind,
            false,
            false,
            false,
            None,
            self.b,
        )
    }

    fn method_value(
        &self,
        parameters: ArenaBox<'a, FormalParameters<'a>>,
        return_type: Option<ArenaBox<'a, TSTypeAnnotation<'a>>>,
        statements: impl IntoIterator<Item = Statement<'a>>,
    ) -> ArenaBox<'a, Function<'a>> {
        self.b
            .function_value(parameters, return_type, self.b.function_body(statements))
    }

    fn empty_method(&self, kind: FormalParameterKind) -> ArenaBox<'a, Function<'a>> {
        self.method_value(self.parameters(kind, []), None, [])
    }

    fn class(
        &self,
        r#abstract: bool,
        heritage: Option<ClassHeritage<'a>>,
        implements: ArenaVec<'a, oxc_ast::ast::TSClassImplements<'a>>,
        body: ArenaBox<'a, oxc_ast::ast::ClassBody<'a>>,
    ) -> Statement<'a> {
        Statement::new_class_declaration(
            SPAN,
            ClassType::ClassDeclaration,
            ArenaVec::new_in(self.b),
            Some(self.name()),
            None,
            heritage,
            implements,
            body,
            r#abstract,
            false,
            self.b,
        )
    }

    fn interface(
        &self,
        extends: ArenaVec<'a, TSInterfaceHeritage<'a>>,
        body: ArenaBox<'a, TSInterfaceBody<'a>>,
    ) -> Statement<'a> {
        Statement::new_ts_interface_declaration(
            SPAN,
            self.name(),
            None,
            extends,
            body,
            false,
            self.b,
        )
    }

    fn signatures(
        &self,
        signatures: impl IntoIterator<Item = TSSignature<'a>>,
    ) -> ArenaBox<'a, TSInterfaceBody<'a>> {
        TSInterfaceBody::boxed(SPAN, self.vec(signatures), self.b)
    }

    fn enumeration(&self, body: TSEnumBody<'a>) -> Statement<'a> {
        Statement::new_ts_enum_declaration(SPAN, self.name(), body, false, false, self.b)
    }

    fn import(
        &self,
        specifiers: Option<ArenaVec<'a, ImportDeclarationSpecifier<'a>>>,
        with_clause: Option<ArenaBox<'a, WithClause<'a>>>,
    ) -> Statement<'a> {
        Statement::new_import_declaration(
            SPAN,
            specifiers,
            self.source(),
            None,
            with_clause,
            ImportOrExportKind::Value,
            self.b,
        )
    }

    fn declaration(
        &self,
        kind: VariableDeclarationKind,
        declarators: impl IntoIterator<Item = VariableDeclarator<'a>>,
    ) -> Statement<'a> {
        Statement::new_variable_declaration(SPAN, kind, self.vec(declarators), false, self.b)
    }

    fn destructured(&self, pattern: BindingPattern<'a>) -> Statement<'a> {
        let declarator =
            VariableDeclarator::new(SPAN, pattern, None, Some(self.value()), false, self.b);
        self.declaration(VariableDeclarationKind::Const, [declarator])
    }

    fn array_destructured(
        &self,
        elements: ArenaVec<'a, ArrayPatternElement<'a>>,
        rest: Option<ArenaBox<'a, BindingRestElement<'a>>>,
    ) -> Statement<'a> {
        self.destructured(BindingPattern::new_array_pattern(
            SPAN, elements, rest, self.b,
        ))
    }

    fn imported<T>(
        &self,
        specifiers: ArenaVec<'a, T>,
        specifier: fn(ArenaBox<'a, T>) -> ImportDeclarationSpecifier<'a>,
    ) -> Statement<'a> {
        let specifiers = specifiers
            .into_iter()
            .map(|item| specifier(self.boxed(item)));
        self.import(Some(self.vec(specifiers)), None)
    }

    fn assigned(&self, target: AssignmentTarget<'a>, parenthesized: bool) -> Statement<'a> {
        let assignment = Expression::new_assignment_expression(
            SPAN,
            AssignmentOperator::Assign,
            target,
            self.value(),
            self.b,
        );
        if parenthesized {
            self.parenthesized(assignment)
        } else {
            self.expression(assignment)
        }
    }

    fn array_assigned(
        &self,
        elements: impl IntoIterator<Item = ArrayAssignmentTargetElement<'a>>,
        rest: Option<ArenaBox<'a, AssignmentTargetRest<'a>>>,
    ) -> Statement<'a> {
        let target =
            AssignmentTarget::new_array_assignment_target(SPAN, self.vec(elements), rest, self.b);
        self.assigned(target, false)
    }

    fn parameter(&self, pattern: BindingPattern<'a>) -> FormalParameter<'a> {
        let (span, pattern, initializer) = match pattern {
            BindingPattern::AssignmentPattern(assignment) => {
                let assignment = assignment.unbox();
                (
                    assignment.span,
                    assignment.left,
                    Some(self.boxed(assignment.right)),
                )
            }
            pattern => (pattern.span(), pattern, None),
        };
        FormalParameter::new(
            span,
            ArenaVec::new_in(self.b),
            pattern,
            None,
            initializer,
            false,
            None,
            false,
            false,
            self.b,
        )
    }

    fn named(&self, name: TSTypeName<'a>) -> TSType<'a> {
        match name {
            TSTypeName::ThisExpression(this) => TSType::new_ts_this_type(this.span, self.b),
            name => TSType::new_ts_type_reference(name.span(), name, None, self.b),
        }
    }

    fn statements(&self, body: &TsaBody<'_>, list: bool) -> Option<Hosted<'a>> {
        let b = self.b;
        let a = b.allocator();
        let mut directives = Vec::new();
        let statements = match body {
            TsaBody::Program(programs) => {
                let program = single(programs.clone_in(a))?;
                directives.extend(program.directives);
                program.body.into_iter().collect()
            }
            TsaBody::Statement(statements) => statements.clone_in(a).into_iter().collect(),
            TsaBody::Expression(expressions) => {
                let expressions = expressions.clone_in(a);
                vec![if list {
                    let elements = expressions.into_iter().map(ArrayExpressionElement::from);
                    self.expression(Expression::new_array_expression(
                        SPAN,
                        self.vec(elements),
                        b,
                    ))
                } else {
                    self.parenthesized(single(expressions)?)
                }]
            }
            TsaBody::TSType(types) => {
                vec![self.tuple(types.clone_in(a).into_iter().map(TSTupleElement::from))]
            }
            TsaBody::TSTupleElement(elements) => vec![self.tuple(elements.clone_in(a))],
            TsaBody::TSTypeName(names) => {
                let elements = names
                    .clone_in(a)
                    .into_iter()
                    .map(|name| TSTupleElement::from(self.named(name)));
                vec![self.tuple(elements)]
            }
            TsaBody::ObjectPropertyKind(properties) => {
                vec![self.parenthesized(Expression::new_object_expression(
                    SPAN,
                    properties.clone_in(a),
                    b,
                ))]
            }
            TsaBody::TSSignature(signatures) => {
                vec![self.interface(ArenaVec::new_in(b), self.signatures(signatures.clone_in(a)))]
            }
            TsaBody::ClassElement(elements) => {
                vec![self.class(
                    true,
                    None,
                    ArenaVec::new_in(b),
                    self.b.class_body(elements.clone_in(a)),
                )]
            }
            TsaBody::ImportSpecifier(specifiers) => vec![self.imported(
                specifiers.clone_in(a),
                ImportDeclarationSpecifier::ImportSpecifier,
            )],
            TsaBody::ImportDefaultSpecifier(specifiers) => vec![self.imported(
                specifiers.clone_in(a),
                ImportDeclarationSpecifier::ImportDefaultSpecifier,
            )],
            TsaBody::ImportNamespaceSpecifier(specifiers) => vec![self.imported(
                specifiers.clone_in(a),
                ImportDeclarationSpecifier::ImportNamespaceSpecifier,
            )],
            TsaBody::ImportDeclarationSpecifier(specifiers) => {
                vec![self.import(Some(specifiers.clone_in(a)), None)]
            }
            TsaBody::ExportSpecifier(specifiers) => vec![Statement::new_export_named_declaration(
                SPAN,
                specifiers.clone_in(a),
                ImportOrExportKind::Value,
                b,
            )],
            TsaBody::SwitchCase(cases) => {
                vec![Statement::new_switch_statement(
                    SPAN,
                    self.value(),
                    cases.clone_in(a),
                    b,
                )]
            }
            TsaBody::TSEnumMember(members) => {
                vec![self.enumeration(TSEnumBody::new(SPAN, members.clone_in(a), b))]
            }
            TsaBody::TSEnumMemberName(names) => {
                let members = names
                    .clone_in(a)
                    .into_iter()
                    .map(|name| TSEnumMember::new(name.span(), name, None, b));
                vec![self.enumeration(TSEnumBody::new(SPAN, self.vec(members), b))]
            }
            TsaBody::Argument(arguments) => vec![self.expression(Expression::new_call_expression(
                SPAN,
                self.value(),
                None,
                arguments.clone_in(a),
                false,
                b,
            ))],
            TsaBody::ArrayExpressionElement(elements) => {
                vec![self.expression(Expression::new_array_expression(
                    SPAN,
                    elements.clone_in(a),
                    b,
                ))]
            }
            TsaBody::Decorator(decorators) => {
                let method = self.method(
                    decorators.clone_in(a),
                    (self.key(self.frame), MethodDefinitionKind::Method),
                    self.empty_method(FormalParameterKind::UniqueFormalParameters),
                );
                vec![self.class(true, None, ArenaVec::new_in(b), self.b.class_body([method]))]
            }
            TsaBody::BindingProperty(properties) => vec![self.destructured(
                BindingPattern::new_object_pattern(SPAN, properties.clone_in(a), None, b),
            )],
            TsaBody::ImportAttribute(attributes) => {
                let clause =
                    WithClause::boxed(SPAN, WithClauseKeyword::With, attributes.clone_in(a), b);
                vec![self.import(None, Some(clause))]
            }
            TsaBody::TSTypeParameter(parameters) => {
                let declaration =
                    TSTypeParameterDeclaration::boxed(SPAN, parameters.clone_in(a), b);
                vec![self.function(Some(declaration), None, [], None, self.empty())]
            }
            TsaBody::PropertyKey(keys) => {
                let properties = keys.clone_in(a).into_iter().map(|key| {
                    ClassElement::new_property_definition(
                        key.span(),
                        PropertyDefinitionType::PropertyDefinition,
                        ArenaVec::new_in(b),
                        key,
                        None,
                        None,
                        false,
                        false,
                        false,
                        false,
                        false,
                        false,
                        None,
                        b,
                    )
                });
                vec![self.class(
                    true,
                    None,
                    ArenaVec::new_in(b),
                    self.b.class_body(properties),
                )]
            }
            TsaBody::BindingPattern(patterns) => {
                let parameters = patterns
                    .clone_in(a)
                    .into_iter()
                    .map(|pattern| self.parameter(pattern));
                vec![self.function(
                    None,
                    None,
                    parameters.collect::<Vec<_>>(),
                    None,
                    self.empty(),
                )]
            }
            TsaBody::TSThisParameter(parameters) => {
                let parameter = self.boxed(single(parameters.clone_in(a))?);
                vec![self.function(None, Some(parameter), [], None, self.empty())]
            }
            TsaBody::ArrayPatternElement(elements) => {
                vec![self.array_destructured(elements.clone_in(a), None)]
            }
            TsaBody::BindingRestElement(rests) => {
                let rest = self.boxed(single(rests.clone_in(a))?);
                vec![self.array_destructured(ArenaVec::new_in(b), Some(rest))]
            }
            TsaBody::ParamPattern(parameters) => {
                let constructor = self.method(
                    ArenaVec::new_in(b),
                    (self.key("constructor"), MethodDefinitionKind::Constructor),
                    self.method_value(parameters.clone_in(a), None, []),
                );
                vec![self.class(
                    true,
                    None,
                    ArenaVec::new_in(b),
                    self.b.class_body([constructor]),
                )]
            }
            TsaBody::ModuleExportName(names) => {
                let specifiers = names.clone_in(a).into_iter().map(|name| {
                    ExportSpecifier::new(
                        name.span(),
                        name.clone_in(a),
                        name,
                        ImportOrExportKind::Value,
                        b,
                    )
                });
                vec![Statement::new_export_from_declaration(
                    SPAN,
                    self.vec(specifiers),
                    self.source(),
                    ImportOrExportKind::Value,
                    None,
                    b,
                )]
            }
            TsaBody::TSModuleReference(references) => {
                vec![Statement::new_ts_import_equals_declaration(
                    SPAN,
                    self.name(),
                    single(references.clone_in(a))?,
                    ImportOrExportKind::Value,
                    b,
                )]
            }
            TsaBody::TSTypePredicateName(names) => {
                let predicate =
                    TSType::new_ts_type_predicate(SPAN, single(names.clone_in(a))?, true, None, b);
                vec![self.function(None, None, [], Some(b.annotation(predicate)), self.empty())]
            }
            TsaBody::TSTypeQueryExprName(names) => {
                vec![self.alias(TSType::new_ts_type_query(
                    SPAN,
                    single(names.clone_in(a))?,
                    None,
                    b,
                ))]
            }
            TsaBody::TSImportTypeQualifier(qualifiers) => {
                vec![self.alias(TSType::new_ts_import_type(
                    SPAN,
                    self.source(),
                    None,
                    Some(single(qualifiers.clone_in(a))?),
                    None,
                    b,
                ))]
            }
            TsaBody::AssignmentTarget(targets) => {
                let elements = targets.clone_in(a).into_iter().map(|target| {
                    ArrayAssignmentTargetElement::from(AssignmentTargetMaybeDefault::from(target))
                });
                vec![self.array_assigned(elements, None)]
            }
            TsaBody::AssignmentTargetMaybeDefault(targets) => {
                let elements = targets
                    .clone_in(a)
                    .into_iter()
                    .map(ArrayAssignmentTargetElement::from);
                vec![self.array_assigned(elements, None)]
            }
            TsaBody::ArrayAssignmentTargetElement(elements) => {
                vec![self.array_assigned(elements.clone_in(a), None)]
            }
            TsaBody::AssignmentTargetRest(rests) => {
                let rest = self.boxed(single(rests.clone_in(a))?);
                vec![self.array_assigned([], Some(rest))]
            }
            TsaBody::AssignmentTargetProperty(properties) => vec![self.assigned(
                AssignmentTarget::new_object_assignment_target(
                    SPAN,
                    properties.clone_in(a),
                    None,
                    b,
                ),
                true,
            )],
            TsaBody::ForStatementInit(inits) => vec![Statement::new_for_statement(
                SPAN,
                Some(single(inits.clone_in(a))?),
                None,
                None,
                Statement::new_empty_statement(SPAN, b),
                b,
            )],
            TsaBody::ForStatementLeft(lefts) => vec![Statement::new_for_of_statement(
                SPAN,
                false,
                single(lefts.clone_in(a))?,
                self.value(),
                Statement::new_empty_statement(SPAN, b),
                b,
            )],
            TsaBody::ExportDefaultDeclarationKind(kinds) => {
                vec![Statement::new_export_default_declaration(
                    SPAN,
                    single(kinds.clone_in(a))?,
                    b,
                )]
            }
            TsaBody::Directive(found) => {
                vec![self.function(None, None, [], None, self.body(found.clone_in(a)))]
            }
            TsaBody::LabelIdentifier(labels) => {
                let jump =
                    Statement::new_break_statement(SPAN, Some(single(labels.clone_in(a))?), b);
                vec![Statement::new_labeled_statement(
                    SPAN,
                    LabelIdentifier::new(SPAN, b.ident(self.frame), b),
                    Statement::new_block_statement(SPAN, self.vec([jump]), b),
                    b,
                )]
            }
            TsaBody::Super(supers) => {
                let callee = Expression::Super(self.boxed(single(supers.clone_in(a))?));
                let call = self.expression(Expression::new_call_expression(
                    SPAN,
                    callee,
                    None,
                    ArenaVec::new_in(b),
                    false,
                    b,
                ));
                let constructor = self.method(
                    ArenaVec::new_in(b),
                    (self.key("constructor"), MethodDefinitionKind::Constructor),
                    self.method_value(
                        self.parameters(FormalParameterKind::UniqueFormalParameters, []),
                        None,
                        [call],
                    ),
                );
                let heritage = ClassHeritage {
                    expression: self.value(),
                    type_arguments: None,
                };
                vec![self.class(
                    false,
                    Some(heritage),
                    ArenaVec::new_in(b),
                    self.b.class_body([constructor]),
                )]
            }
            TsaBody::CatchClause(clauses) => vec![Statement::new_try_statement(
                SPAN,
                BlockStatement::boxed(SPAN, ArenaVec::new_in(b), b),
                Some(self.boxed(single(clauses.clone_in(a))?)),
                None,
                b,
            )],
            TsaBody::FunctionBody(bodies) => {
                let body = self.boxed(single(bodies.clone_in(a))?);
                vec![self.function(None, None, [], None, body)]
            }
            TsaBody::TSTypeParameterDeclaration(declarations) => {
                let declaration = self.boxed(single(declarations.clone_in(a))?);
                vec![self.function(Some(declaration), None, [], None, self.empty())]
            }
            TsaBody::ClassBody(bodies) => {
                let body = self.boxed(single(bodies.clone_in(a))?);
                vec![self.class(false, None, ArenaVec::new_in(b), body)]
            }
            TsaBody::TSInterfaceBody(bodies) => {
                let body = self.boxed(single(bodies.clone_in(a))?);
                vec![self.interface(ArenaVec::new_in(b), body)]
            }
            TsaBody::TSEnumBody(bodies) => vec![self.enumeration(single(bodies.clone_in(a))?)],
            TsaBody::TSModuleBlock(blocks) => vec![Statement::new_ts_namespace_declaration(
                SPAN,
                self.name(),
                TSNamespaceDeclarationBody::TSModuleBlock(self.boxed(single(blocks.clone_in(a))?)),
                TSNamespaceDeclarationKind::Namespace,
                true,
                b,
            )],
            TsaBody::TSTypeAnnotation(annotations) => {
                let annotation = self.boxed(single(annotations.clone_in(a))?);
                let declarator = VariableDeclarator::new(
                    SPAN,
                    self.b.pattern(self.name()),
                    Some(annotation),
                    None,
                    false,
                    b,
                );
                vec![self.declaration(VariableDeclarationKind::Let, [declarator])]
            }
            TsaBody::TSTypeParameterInstantiation(instantiations) => {
                let arguments = self.boxed(single(instantiations.clone_in(a))?);
                vec![self.expression(Expression::new_call_expression(
                    SPAN,
                    self.value(),
                    Some(arguments),
                    ArenaVec::new_in(b),
                    false,
                    b,
                ))]
            }
            TsaBody::TSClassImplements(implements) => {
                vec![self.class(false, None, implements.clone_in(a), self.b.class_body([]))]
            }
            TsaBody::TSInterfaceHeritage(extends) => {
                vec![self.interface(extends.clone_in(a), self.signatures([]))]
            }
            TsaBody::TSIndexSignatureName(names) => {
                let value = b.named_type(b.ident(self.value), Vec::new());
                let signature = TSSignature::new_ts_index_signature(
                    SPAN,
                    single(names.clone_in(a))?,
                    b.annotation(value),
                    false,
                    false,
                    b,
                );
                vec![self.interface(ArenaVec::new_in(b), self.signatures([signature]))]
            }
            TsaBody::TSTypePredicate(types) => {
                let annotation = b.annotation(single(types.clone_in(a))?);
                vec![self.function(None, None, [], Some(annotation), self.empty())]
            }
            TsaBody::TSIntrinsicKeyword(types) => vec![self.alias(single(types.clone_in(a))?)],
            TsaBody::VariableDeclarator(declarators) => {
                vec![self.declaration(VariableDeclarationKind::Let, declarators.clone_in(a))]
            }
            TsaBody::Hashbang(_) => Vec::new(),
            TsaBody::TSEmptyBodyFunctionExpression(functions) => {
                let overload = self.method(
                    ArenaVec::new_in(b),
                    (self.key(self.frame), MethodDefinitionKind::Method),
                    self.boxed(single(functions.clone_in(a))?),
                );
                let implementation = self.method(
                    ArenaVec::new_in(b),
                    (self.key(self.frame), MethodDefinitionKind::Method),
                    self.method_value(
                        self.parameters(FormalParameterKind::UniqueFormalParameters, []),
                        Some(b.annotation(b.any_type())),
                        [],
                    ),
                );
                vec![self.class(
                    false,
                    None,
                    ArenaVec::new_in(b),
                    self.b.class_body([overload, implementation]),
                )]
            }
            _ => return None,
        };
        Some(Hosted {
            directives,
            statements,
        })
    }
}

#[derive(Default)]
struct Intrinsic(bool);

impl<'a> Visit<'a> for Intrinsic {
    fn visit_v8_intrinsic_expression(&mut self, _: &V8IntrinsicExpression<'a>) {
        self.0 = true;
    }
}

pub(crate) fn hosted<'a>(
    b: &AstBuilder<'a>,
    body: &TsaBody<'_>,
    list: bool,
    (frame, value): (&str, &str),
) -> Option<Hosted<'a>> {
    let hosted = Host { b, frame, value }.statements(body, list)?;
    let mut intrinsic = Intrinsic::default();
    for statement in &hosted.statements {
        intrinsic.visit_statement(statement);
    }
    (!intrinsic.0).then_some(hosted)
}
