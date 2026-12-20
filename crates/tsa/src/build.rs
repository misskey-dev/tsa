use oxc_allocator::{Box as ArenaBox, TakeIn, Vec as ArenaVec};
use oxc_ast::ast::{
    Argument, ArrayExpressionElement, ArrowFunctionBody, AssignmentOperator, AssignmentTarget,
    BindingIdentifier, BindingPattern, BindingRestElement, ClassBody, ClassElement,
    ExportSpecifier, Expression, FormalParameter, FormalParameterKind, FormalParameterRest,
    FormalParameters, Function, FunctionBody, FunctionType, IdentifierName, IdentifierReference,
    ImportDeclarationSpecifier, ImportOrExportKind, MethodDefinitionKind, MethodDefinitionType,
    ModuleDeclaration, ModuleExportName, ObjectPropertyKind, PrivateFieldExpression,
    PrivateIdentifier, PropertyDefinitionType, PropertyKey, Statement, StringLiteral,
    TSAccessibility, TSImportEqualsDeclaration, TSLiteral, TSModuleBlock, TSModuleReference,
    TSNamespaceDeclaration, TSNamespaceDeclarationBody, TSNamespaceDeclarationKind, TSSignature,
    TSType, TSTypeAnnotation, TSTypeName, TSTypeParameter, TSTypeParameterDeclaration,
    TSTypeParameterInstantiation, TSTypeQueryExprName, UnaryOperator, VariableDeclaration,
    VariableDeclarationKind, VariableDeclarator,
};
use oxc_ast::builder::GetAstBuilder;
use oxc_span::{SPAN, Span};
use oxc_str::{Ident, JSStr};

pub(crate) trait Build<'a>: GetAstBuilder<'a> + Sized {
    fn ident(&self, name: &str) -> Ident<'a> {
        Ident::from_str_in(name, self.builder())
    }

    fn binding_identifier(&self, name: Ident<'a>) -> BindingIdentifier<'a> {
        BindingIdentifier::new(SPAN, name, self)
    }

    fn binding(&self, name: Ident<'a>) -> BindingPattern<'a> {
        BindingPattern::new_binding_identifier(SPAN, name, self)
    }

    fn pattern(&self, binding: BindingIdentifier<'a>) -> BindingPattern<'a> {
        BindingPattern::BindingIdentifier(ArenaBox::new_in(binding, self.builder()))
    }

    fn import_equals(
        &self,
        local: BindingIdentifier<'a>,
        entity: TSTypeName<'a>,
    ) -> ArenaBox<'a, TSImportEqualsDeclaration<'a>> {
        let reference = match entity {
            TSTypeName::IdentifierReference(name) => TSModuleReference::IdentifierReference(name),
            TSTypeName::QualifiedName(name) => TSModuleReference::QualifiedName(name),
            TSTypeName::ThisExpression(_) => unreachable!(),
        };
        TSImportEqualsDeclaration::boxed(SPAN, local, reference, ImportOrExportKind::Value, self)
    }

    fn namespace(
        &self,
        name: BindingIdentifier<'a>,
        body: impl IntoIterator<Item = Statement<'a>>,
    ) -> ArenaBox<'a, TSNamespaceDeclaration<'a>> {
        TSNamespaceDeclaration::boxed(
            SPAN,
            name,
            TSNamespaceDeclarationBody::TSModuleBlock(TSModuleBlock::boxed(
                SPAN,
                ArenaVec::new_in(self.builder()),
                ArenaVec::from_iter_in(body, self.builder()),
                self,
            )),
            TSNamespaceDeclarationKind::Namespace,
            false,
            self,
        )
    }

    fn variable(
        &self,
        kind: VariableDeclarationKind,
        pattern: BindingPattern<'a>,
        annotation: Option<TSType<'a>>,
        init: Option<Expression<'a>>,
    ) -> ArenaBox<'a, VariableDeclaration<'a>> {
        let declarator = VariableDeclarator::new(
            SPAN,
            pattern,
            annotation.map(|annotation| self.annotation(annotation)),
            init,
            false,
            self,
        );
        VariableDeclaration::boxed(
            SPAN,
            kind,
            ArenaVec::from_array_in([declarator], self.builder()),
            false,
            self,
        )
    }

    fn lets(&self, names: impl IntoIterator<Item = Ident<'a>>) -> Statement<'a> {
        let declarators = names
            .into_iter()
            .map(|name| VariableDeclarator::new(SPAN, self.binding(name), None, None, false, self));
        Statement::new_variable_declaration(
            SPAN,
            VariableDeclarationKind::Let,
            ArenaVec::from_iter_in(declarators, self.builder()),
            false,
            self,
        )
    }

    fn declared(
        &self,
        key: PropertyKey<'a>,
        r#type: PropertyDefinitionType,
        annotation: Option<ArenaBox<'a, TSTypeAnnotation<'a>>>,
        optional: bool,
        readonly: bool,
        accessibility: Option<TSAccessibility>,
    ) -> ClassElement<'a> {
        let declare = r#type == PropertyDefinitionType::PropertyDefinition;
        ClassElement::new_property_definition(
            SPAN,
            r#type,
            ArenaVec::new_in(self.builder()),
            key,
            annotation,
            None,
            false,
            declare,
            false,
            optional,
            false,
            readonly,
            accessibility,
            self,
        )
    }

    fn type_alias(
        &self,
        name: BindingIdentifier<'a>,
        parameters: Option<ArenaBox<'a, TSTypeParameterDeclaration<'a>>>,
        annotation: TSType<'a>,
    ) -> Statement<'a> {
        Statement::new_ts_type_alias_declaration(SPAN, name, parameters, annotation, false, self)
    }

    fn type_name(&self, name: Ident<'a>) -> TSTypeName<'a> {
        TSTypeName::new_identifier_reference(SPAN, name, self)
    }

    fn qualified(&self, names: &[impl AsRef<str>], last: Span) -> TSTypeName<'a> {
        let span = |index: usize| if index + 1 == names.len() { last } else { SPAN };
        let mut name =
            TSTypeName::new_identifier_reference(span(0), self.ident(names[0].as_ref()), self);
        for (index, right) in names.iter().enumerate().skip(1) {
            name = TSTypeName::new_qualified_name(
                SPAN,
                name,
                IdentifierName::new(span(index), self.ident(right.as_ref()), self),
                self,
            );
        }
        name
    }

    fn instantiation(
        &self,
        arguments: impl IntoIterator<Item = TSType<'a>>,
    ) -> ArenaBox<'a, TSTypeParameterInstantiation<'a>> {
        TSTypeParameterInstantiation::boxed(
            SPAN,
            ArenaVec::from_iter_in(arguments, self.builder()),
            self,
        )
    }

    fn type_reference(
        &self,
        name: TSTypeName<'a>,
        arguments: Option<ArenaBox<'a, TSTypeParameterInstantiation<'a>>>,
    ) -> TSType<'a> {
        TSType::new_ts_type_reference(SPAN, name, arguments, self)
    }

    fn named_type(&self, name: Ident<'a>, arguments: Vec<TSType<'a>>) -> TSType<'a> {
        let arguments = (!arguments.is_empty()).then(|| self.instantiation(arguments));
        self.type_reference(self.type_name(name), arguments)
    }

    fn type_query(
        &self,
        name: TSTypeName<'a>,
        arguments: Option<ArenaBox<'a, TSTypeParameterInstantiation<'a>>>,
    ) -> TSType<'a> {
        TSType::new_ts_type_query(SPAN, TSTypeQueryExprName::from(name), arguments, self)
    }

    fn any_type(&self) -> TSType<'a> {
        TSType::new_ts_any_keyword(SPAN, self)
    }

    fn string_type(&self, value: &str, span: Span) -> TSType<'a> {
        self.js_string_type(JSStr::from_str_in(value, self.builder()), span)
    }

    fn js_string_type(&self, value: JSStr<'a>, span: Span) -> TSType<'a> {
        TSType::new_ts_literal_type(
            SPAN,
            TSLiteral::new_string_literal(span, value, None, self),
            self,
        )
    }

    fn annotation(&self, annotation: TSType<'a>) -> ArenaBox<'a, TSTypeAnnotation<'a>> {
        TSTypeAnnotation::boxed(SPAN, annotation, self)
    }

    fn unknown_cast(&self, expression: Expression<'a>, annotation: TSType<'a>) -> Expression<'a> {
        let unknown = Expression::new_ts_as_expression(
            SPAN,
            expression,
            TSType::new_ts_unknown_keyword(SPAN, self),
            self,
        );
        Expression::new_ts_as_expression(SPAN, unknown, annotation, self)
    }

    fn null_cast(&self, annotation: TSType<'a>) -> Expression<'a> {
        self.unknown_cast(Expression::new_null_literal(SPAN, self), annotation)
    }

    fn static_member(&self, object: Expression<'a>, name: Ident<'a>, span: Span) -> Expression<'a> {
        let property = IdentifierName::new(span, name, self);
        Expression::new_static_member_expression(SPAN, object, property, false, self)
    }

    fn prototype(&self, object: Expression<'a>) -> Expression<'a> {
        self.static_member(object, self.ident("prototype"), SPAN)
    }

    fn parenthesized(&self, expression: Expression<'a>) -> Expression<'a> {
        Expression::new_parenthesized_expression(SPAN, expression, self)
    }

    fn function_body(
        &self,
        statements: impl IntoIterator<Item = Statement<'a>>,
    ) -> ArenaBox<'a, FunctionBody<'a>> {
        FunctionBody::boxed(
            SPAN,
            ArenaVec::new_in(self.builder()),
            ArenaVec::from_iter_in(statements, self.builder()),
            self,
        )
    }

    fn returned(&self, expression: Expression<'a>) -> Statement<'a> {
        Statement::new_return_statement(SPAN, Some(expression), self)
    }

    fn block_body<'b>(
        &self,
        body: &'b mut ArrowFunctionBody<'a>,
    ) -> &'b mut ArenaVec<'a, Statement<'a>> {
        if let Some(expression) = body.as_expression_mut() {
            let returned = self.returned(expression.take_in(self.builder()));
            *body = ArrowFunctionBody::FunctionBody(self.function_body([returned]));
        }
        let ArrowFunctionBody::FunctionBody(body) = body else {
            unreachable!()
        };
        &mut body.statements
    }

    fn arrow(
        &self,
        parameters: ArenaVec<'a, FormalParameter<'a>>,
        body: ArrowFunctionBody<'a>,
        r#async: bool,
    ) -> Expression<'a> {
        Expression::new_arrow_function_expression(
            SPAN,
            r#async,
            None,
            FormalParameters::boxed(
                SPAN,
                FormalParameterKind::ArrowFormalParameters,
                parameters,
                None,
                self,
            ),
            None,
            body,
            self,
        )
    }

    fn named_specifier(&self, imported: &str, local: &str) -> ImportDeclarationSpecifier<'a> {
        ImportDeclarationSpecifier::new_import_specifier(
            SPAN,
            ModuleExportName::IdentifierName(IdentifierName::new(SPAN, self.ident(imported), self)),
            BindingIdentifier::new(SPAN, self.ident(local), self),
            ImportOrExportKind::Value,
            self,
        )
    }

    fn namespace_specifier(&self, local: &str) -> ImportDeclarationSpecifier<'a> {
        let local = BindingIdentifier::new(SPAN, self.ident(local), self);
        ImportDeclarationSpecifier::new_import_namespace_specifier(SPAN, local, self)
    }

    fn import(
        &self,
        specifiers: impl IntoIterator<Item = ImportDeclarationSpecifier<'a>>,
        source: &str,
        kind: ImportOrExportKind,
    ) -> Statement<'a> {
        Statement::from(ModuleDeclaration::new_import_declaration(
            SPAN,
            Some(ArenaVec::from_iter_in(specifiers, self.builder())),
            StringLiteral::new(SPAN, JSStr::from_str_in(source, self.builder()), None, self),
            None,
            None,
            kind,
            self,
        ))
    }

    fn parameter(&self, name: Ident<'a>, span: Span) -> FormalParameter<'a> {
        FormalParameter::new(
            SPAN,
            ArenaVec::new_in(self.builder()),
            BindingPattern::new_binding_identifier(span, name, self),
            None,
            None,
            false,
            None,
            false,
            false,
            self,
        )
    }

    fn called(
        &self,
        callee: Expression<'a>,
        arguments: impl IntoIterator<Item = Argument<'a>>,
    ) -> Expression<'a> {
        Expression::new_call_expression(
            SPAN,
            callee,
            None,
            ArenaVec::from_iter_in(arguments, self.builder()),
            false,
            self,
        )
    }

    fn invoked(
        &self,
        statements: impl IntoIterator<Item = Statement<'a>>,
        r#async: bool,
    ) -> Expression<'a> {
        let function = self.arrow(
            ArenaVec::new_in(self.builder()),
            ArrowFunctionBody::FunctionBody(self.function_body(statements)),
            r#async,
        );
        self.called(self.parenthesized(function), [])
    }

    fn applied(
        &self,
        parameter: FormalParameter<'a>,
        body: Expression<'a>,
        argument: Expression<'a>,
    ) -> Expression<'a> {
        let parameters = ArenaVec::from_array_in([parameter], self.builder());
        let function = self.arrow(parameters, ArrowFunctionBody::from(body), false);
        self.called(self.parenthesized(function), [Argument::from(argument)])
    }

    fn reference(&self, name: &str) -> Expression<'a> {
        Expression::new_identifier(SPAN, self.ident(name), self)
    }

    fn string(&self, value: &str) -> Expression<'a> {
        Expression::new_string_literal(SPAN, JSStr::from_str_in(value, self.builder()), None, self)
    }

    fn zero(&self) -> Expression<'a> {
        Expression::new_numeric_literal(SPAN, 0.0, None, self)
    }

    fn boolean(&self, value: bool) -> Expression<'a> {
        Expression::new_boolean_literal(SPAN, value, self)
    }

    fn undefined(&self) -> Expression<'a> {
        Expression::new_unary_expression(SPAN, UnaryOperator::Void, self.zero(), self)
    }

    fn this(&self) -> Expression<'a> {
        Expression::new_this_expression(SPAN, self)
    }

    fn array(&self, items: impl IntoIterator<Item = Expression<'a>>) -> Expression<'a> {
        let items = items.into_iter().map(ArrayExpressionElement::from);
        Expression::new_array_expression(SPAN, ArenaVec::from_iter_in(items, self.builder()), self)
    }

    fn call(
        &self,
        callee: Expression<'a>,
        arguments: impl IntoIterator<Item = Expression<'a>>,
    ) -> Expression<'a> {
        self.called(callee, arguments.into_iter().map(Argument::from))
    }

    fn call_with_this(
        &self,
        function: Expression<'a>,
        arguments: impl IntoIterator<Item = Expression<'a>>,
    ) -> Expression<'a> {
        let arguments = std::iter::once(self.this()).chain(arguments);
        self.call(self.property(function, "call"), arguments)
    }

    fn property(&self, object: Expression<'a>, name: &str) -> Expression<'a> {
        self.static_member(object, self.ident(name), SPAN)
    }

    fn index(&self, object: Expression<'a>, key: Expression<'a>) -> Expression<'a> {
        Expression::new_computed_member_expression(SPAN, object, key, false, self)
    }

    fn assign(&self, name: &str, value: Expression<'a>) -> Expression<'a> {
        let target = IdentifierReference::boxed(SPAN, self.ident(name), self);
        Expression::new_assignment_expression(
            SPAN,
            AssignmentOperator::Assign,
            AssignmentTarget::AssignmentTargetIdentifier(target),
            value,
            self,
        )
    }

    fn sequence(&self, mut items: Vec<Expression<'a>>) -> Expression<'a> {
        if items.len() == 1 {
            return items.remove(0);
        }
        let sequence = Expression::new_sequence_expression(
            SPAN,
            ArenaVec::from_iter_in(items, self.builder()),
            self,
        );
        self.parenthesized(sequence)
    }

    fn statement(&self, expression: Expression<'a>) -> Statement<'a> {
        Statement::new_expression_statement(SPAN, expression, self)
    }

    fn object(
        &self,
        properties: impl IntoIterator<Item = (PropertyKey<'a>, Expression<'a>)>,
    ) -> Expression<'a> {
        let properties = properties.into_iter().map(|(key, value)| {
            ObjectPropertyKind::new_object_property(SPAN, key, value, false, self)
        });
        Expression::new_object_expression(
            SPAN,
            ArenaVec::from_iter_in(properties, self.builder()),
            self,
        )
    }

    fn name_key(&self, name: &str) -> PropertyKey<'a> {
        PropertyKey::new_static_identifier(SPAN, self.ident(name), self)
    }

    fn private(&self, name: &str) -> PrivateIdentifier<'a> {
        PrivateIdentifier::new(SPAN, self.ident(name), self)
    }

    fn private_key(&self, name: &str) -> PropertyKey<'a> {
        PropertyKey::new_private_identifier(SPAN, self.ident(name), self)
    }

    fn private_get(&self, object: Expression<'a>, name: &str) -> Expression<'a> {
        Expression::new_private_field_expression(SPAN, object, self.private(name), false, self)
    }

    fn private_set(
        &self,
        object: Expression<'a>,
        name: &str,
        value: Expression<'a>,
    ) -> Expression<'a> {
        let target = PrivateFieldExpression::boxed(SPAN, object, self.private(name), false, self);
        Expression::new_assignment_expression(
            SPAN,
            AssignmentOperator::Assign,
            AssignmentTarget::PrivateFieldExpression(target),
            value,
            self,
        )
    }

    fn formals(&self, names: &[&str]) -> ArenaVec<'a, FormalParameter<'a>> {
        let parameters = names
            .iter()
            .map(|name| self.parameter(self.ident(name), SPAN));
        ArenaVec::from_iter_in(parameters, self.builder())
    }

    fn function(
        &self,
        names: &[&str],
        statements: impl IntoIterator<Item = Statement<'a>>,
    ) -> ArenaBox<'a, Function<'a>> {
        self.function_value(
            FormalParameters::boxed(
                SPAN,
                FormalParameterKind::UniqueFormalParameters,
                self.formals(names),
                None,
                self,
            ),
            None,
            self.function_body(statements),
        )
    }

    fn function_value(
        &self,
        parameters: ArenaBox<'a, FormalParameters<'a>>,
        return_type: Option<ArenaBox<'a, TSTypeAnnotation<'a>>>,
        body: ArenaBox<'a, FunctionBody<'a>>,
    ) -> ArenaBox<'a, Function<'a>> {
        Function::boxed(
            SPAN,
            FunctionType::FunctionExpression,
            None,
            false,
            false,
            false,
            None,
            None,
            parameters,
            return_type,
            Some(body),
            self,
        )
    }

    fn rest(
        &self,
        name: Ident<'a>,
        annotation: TSType<'a>,
    ) -> ArenaBox<'a, FormalParameterRest<'a>> {
        FormalParameterRest::boxed(
            SPAN,
            ArenaVec::new_in(self.builder()),
            BindingRestElement::new(SPAN, self.binding(name), self),
            Some(self.annotation(annotation)),
            self,
        )
    }

    fn thrown(&self) -> ArenaBox<'a, FunctionBody<'a>> {
        self.function_body([Statement::new_throw_statement(
            SPAN,
            Expression::new_null_literal(SPAN, self),
            self,
        )])
    }

    fn type_parameter(&self, name: Ident<'a>, default: Option<TSType<'a>>) -> TSTypeParameter<'a> {
        TSTypeParameter::new(
            SPAN,
            self.binding_identifier(name),
            None,
            default,
            false,
            false,
            false,
            self,
        )
    }

    fn readonly_signature(
        &self,
        key: &str,
        optional: bool,
        annotation: TSType<'a>,
    ) -> TSSignature<'a> {
        TSSignature::new_ts_property_signature(
            SPAN,
            optional,
            true,
            PropertyKey::new_static_identifier(SPAN, self.ident(key), self),
            Some(self.annotation(annotation)),
            self,
        )
    }

    fn class_body(
        &self,
        elements: impl IntoIterator<Item = ClassElement<'a>>,
    ) -> ArenaBox<'a, ClassBody<'a>> {
        ClassBody::boxed(SPAN, ArenaVec::from_iter_in(elements, self.builder()), self)
    }

    fn method(
        &self,
        kind: MethodDefinitionKind,
        key: PropertyKey<'a>,
        r#static: bool,
        names: &[&str],
        statements: impl IntoIterator<Item = Statement<'a>>,
    ) -> ClassElement<'a> {
        ClassElement::new_method_definition(
            SPAN,
            MethodDefinitionType::MethodDefinition,
            ArenaVec::new_in(self.builder()),
            key,
            self.function(names, statements),
            kind,
            r#static,
            false,
            false,
            None,
            self,
        )
    }

    fn empty_static_method(&self, key: PropertyKey<'a>) -> ClassElement<'a> {
        self.method(MethodDefinitionKind::Method, key, true, &[], [])
    }

    fn getter(
        &self,
        key: PropertyKey<'a>,
        r#static: bool,
        value: Expression<'a>,
    ) -> ClassElement<'a> {
        self.method(
            MethodDefinitionKind::Get,
            key,
            r#static,
            &[],
            [self.returned(value)],
        )
    }

    fn setter(
        &self,
        key: PropertyKey<'a>,
        r#static: bool,
        effect: impl FnOnce(Expression<'a>) -> Expression<'a>,
    ) -> ClassElement<'a> {
        let effect = self.statement(effect(self.reference("v")));
        self.method(MethodDefinitionKind::Set, key, r#static, &["v"], [effect])
    }

    fn field(
        &self,
        key: PropertyKey<'a>,
        value: Option<Expression<'a>>,
        r#static: bool,
    ) -> ClassElement<'a> {
        ClassElement::new_property_definition(
            SPAN,
            PropertyDefinitionType::PropertyDefinition,
            ArenaVec::new_in(self.builder()),
            key,
            None,
            value,
            r#static,
            false,
            false,
            false,
            false,
            false,
            None,
            self,
        )
    }

    fn static_block(
        &self,
        statements: impl IntoIterator<Item = Statement<'a>>,
    ) -> ClassElement<'a> {
        ClassElement::new_static_block(
            SPAN,
            ArenaVec::from_iter_in(statements, self.builder()),
            self,
        )
    }

    fn exports<'n>(&self, names: impl IntoIterator<Item = (&'n str, &'n str)>) -> Statement<'a> {
        let specifiers = names.into_iter().map(|(local, exported)| {
            ExportSpecifier::new(
                SPAN,
                ModuleExportName::IdentifierReference(IdentifierReference::new(
                    SPAN,
                    self.ident(local),
                    self,
                )),
                ModuleExportName::IdentifierName(IdentifierName::new(
                    SPAN,
                    self.ident(exported),
                    self,
                )),
                ImportOrExportKind::Value,
                self,
            )
        });
        Statement::new_export_named_declaration(
            SPAN,
            ArenaVec::from_iter_in(specifiers, self.builder()),
            ImportOrExportKind::Value,
            self,
        )
    }
}

impl<'a, T: GetAstBuilder<'a>> Build<'a> for T {}
