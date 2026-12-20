use std::collections::HashSet;

use oxc_allocator::{
    Address, Box as ArenaBox, CloneIn, GetAddress, GetAllocator, TakeIn, Vec as ArenaVec,
};
use oxc_ast::{
    ast::{
        AccessorProperty, AccessorPropertyType, ArrayPatternElement, ArrowFunctionExpression,
        BindingIdentifier, BindingPattern, Class, ClassElement, ClassHeritage, ClassType,
        Declaration, DoWhileStatement, ExportDefaultDeclarationKind, Expression, ForInStatement,
        ForOfStatement, ForStatement, FormalParameter, FormalParameterKind, FormalParameters,
        IdentifierName, IdentifierReference, IfStatement, MethodDefinition, MethodDefinitionKind,
        MethodDefinitionType, Program, PropertyDefinition, PropertyDefinitionType, PropertyKey,
        Statement, TSAccessibility, TSExternalModuleDeclaration, TSGlobalDeclaration,
        TSInterfaceBody, TSInterfaceHeritage, TSLiteral, TSNamespaceDeclaration, TSSignature,
        TSThisParameter, TSTupleElement, TSType, TSTypeAnnotation, TSTypeName,
        TSTypeParameterDeclaration, TSTypeParameterInstantiation, VariableDeclarationKind,
        WhileStatement, WithStatement,
    },
    builder::AstBuilder,
};
use oxc_ast_visit::{Visit, VisitMut, walk, walk_mut};
use oxc_span::{ContentEq, SPAN, Span};
use oxc_str::Ident;

use crate::build::Build;
use crate::names::Names;

pub(crate) struct Generated {
    pub(crate) used: bool,
    pub(crate) copies: Vec<Address>,
}

pub(crate) fn generate<'a>(
    b: &AstBuilder<'a>,
    types: Ident<'a>,
    key: &str,
    names: &mut Names,
    program: &mut Program<'a>,
) -> Generated {
    Scopes { b }.visit_program(program);
    let mut generator = Generator {
        b,
        types,
        key: b.ident(key),
        names,
        ambient: false,
        used: false,
        copies: Vec::new(),
    };
    generator.visit_program(program);
    Generated {
        used: generator.used,
        copies: generator.copies,
    }
}

pub(crate) fn present(program: &Program<'_>) -> bool {
    let mut declared = Declared {
        ambient: false,
        found: false,
    };
    declared.visit_program(program);
    declared.found
}

struct Declared {
    ambient: bool,
    found: bool,
}

macro_rules! ambient_scopes {
    ($walk:ident $(, $mut:tt)?) => {
        fn visit_ts_namespace_declaration(
            &mut self,
            declaration: &$($mut)? TSNamespaceDeclaration<'a>,
        ) {
            let ambient = self.ambient;
            self.ambient |= declaration.declare;
            $walk::walk_ts_namespace_declaration(self, declaration);
            self.ambient = ambient;
        }

        fn visit_ts_external_module_declaration(
            &mut self,
            declaration: &$($mut)? TSExternalModuleDeclaration<'a>,
        ) {
            let ambient = std::mem::replace(&mut self.ambient, true);
            $walk::walk_ts_external_module_declaration(self, declaration);
            self.ambient = ambient;
        }

        fn visit_ts_global_declaration(
            &mut self,
            declaration: &$($mut)? TSGlobalDeclaration<'a>,
        ) {
            let ambient = std::mem::replace(&mut self.ambient, true);
            $walk::walk_ts_global_declaration(self, declaration);
            self.ambient = ambient;
        }
    };
}

impl<'a> Visit<'a> for Declared {
    ambient_scopes!(walk);

    fn visit_class(&mut self, class: &Class<'a>) {
        self.found |= !class.declare && !self.ambient;
        walk::walk_class(self, class);
    }
}

struct Base<'a> {
    value: Ident<'a>,
    inner: Ident<'a>,
    name: Option<Ident<'a>>,
    arguments: Option<ArenaBox<'a, TSTypeParameterInstantiation<'a>>>,
    generic: bool,
}

struct Owner<'a> {
    own: Ident<'a>,
    library: Ident<'a>,
    parameters: Vec<Ident<'a>>,
    plain: HashSet<String>,
}

struct Generator<'g, 'a> {
    b: &'g AstBuilder<'a>,
    types: Ident<'a>,
    key: Ident<'a>,
    names: &'g mut Names,
    ambient: bool,
    used: bool,
    copies: Vec<Address>,
}

impl<'a> VisitMut<'a> for Generator<'_, 'a> {
    ambient_scopes!(walk_mut, mut);

    fn visit_statements(&mut self, statements: &mut ArenaVec<'a, Statement<'a>>) {
        walk_mut::walk_statements(self, statements);
        if self.ambient {
            return;
        }
        for mut statement in std::mem::replace(statements, ArenaVec::new_in(self.b)) {
            let mut before = Vec::new();
            Expressions {
                generator: self,
                before: &mut before,
            }
            .visit_statement(&mut statement);
            if let Some(class) = class_of(&mut statement) {
                self.attach(class, &mut before);
            }
            statements.extend(before);
            statements.push(statement);
        }
    }
}

struct Expressions<'e, 'g, 'a> {
    generator: &'e mut Generator<'g, 'a>,
    before: &'e mut Vec<Statement<'a>>,
}

impl<'a> VisitMut<'a> for Expressions<'_, '_, 'a> {
    fn visit_statements(&mut self, _: &mut ArenaVec<'a, Statement<'a>>) {}

    fn visit_class(&mut self, class: &mut Class<'a>) {
        walk_mut::walk_class(self, class);
        if class.r#type == ClassType::ClassExpression {
            self.generator.attach(class, self.before);
        }
    }
}

impl<'a> Generator<'_, 'a> {
    fn fresh(&mut self) -> Ident<'a> {
        let name = self.names.fresh();
        self.b.ident(&name)
    }

    fn record<T: GetAddress>(&mut self, node: T) -> T {
        self.copies.push(node.address());
        node
    }

    fn attach(&mut self, class: &mut Class<'a>, before: &mut Vec<Statement<'a>>) {
        let own = parameter_set(class.type_parameters.as_deref());
        if class.declare
            || class.heritage.as_ref().is_some_and(|heritage| {
                mentions(&own, |mentions| {
                    mentions.visit_expression(&heritage.expression)
                })
            })
        {
            return;
        }
        let parameters = &class.type_parameters;
        let base = class
            .heritage
            .as_mut()
            .map(|heritage| self.base(heritage, parameters, &own, before));
        let lambda = self.fresh();
        let companion = self.fresh();
        let owner = Owner {
            own: self.fresh(),
            library: self.fresh(),
            parameters: parameter_names(class.type_parameters.as_deref()),
            plain: plain_parameters(class.type_parameters.as_deref()),
        };
        let lambda_statement = self.lambda(class, &owner, lambda, companion, base.as_ref());
        let companion_statement = self.companion(class, &owner, companion);
        for mut statement in [lambda_statement, companion_statement] {
            Unspanned.visit_statement(&mut statement);
            before.push(self.record(statement));
        }
        let marker = self.b.declared(
            PropertyKey::new_identifier(SPAN, self.key, self.b),
            PropertyDefinitionType::PropertyDefinition,
            Some(
                self.b
                    .annotation(self.b.named_type(lambda, self.arguments(&owner))),
            ),
            true,
            true,
            None,
        );
        class.body.body.push(marker);
        self.used = true;
        if let Some(base) = base {
            self.inherit(class, &owner, base);
        }
    }

    fn base(
        &mut self,
        heritage: &mut ClassHeritage<'a>,
        parameters: &Option<ArenaBox<'a, TSTypeParameterDeclaration<'a>>>,
        own: &HashSet<String>,
        before: &mut Vec<Statement<'a>>,
    ) -> Base<'a> {
        let b = self.b;
        let generic = heritage.type_arguments.as_ref().is_some_and(|arguments| {
            mentions(own, |mentions| {
                mentions.visit_ts_type_parameter_instantiation(arguments);
            })
        });
        let name = match &heritage.expression {
            Expression::Identifier(identifier) => Some(identifier.name),
            Expression::StaticMemberExpression(member) => Some(member.property.name),
            _ => None,
        };
        let value = self.fresh();
        let inner = self.fresh();
        let expression = std::mem::replace(
            &mut heritage.expression,
            Expression::new_identifier(SPAN, value, b),
        );
        let arguments = heritage.type_arguments.take();
        let mut copy = arguments.clone_in(b.allocator());
        if let Some(copy) = &mut copy {
            Unspanned.visit_ts_type_parameter_instantiation(copy);
        }
        before.push(Statement::VariableDeclaration(b.variable(
            VariableDeclarationKind::Const,
            b.binding(value),
            None,
            Some(expression),
        )));
        before.push(self.abstract_class(
            inner,
            if generic {
                parameters.clone_in(b.allocator())
            } else {
                None
            },
            Some(ClassHeritage::new(
                Expression::new_identifier(SPAN, value, b),
                arguments,
                b,
            )),
            Vec::new(),
        ));
        Base {
            value,
            inner,
            name,
            arguments: copy,
            generic,
        }
    }

    fn inherit(&mut self, class: &mut Class<'a>, owner: &Owner<'a>, base: Base<'a>) {
        match self.library_of(class) {
            Some(library) => self.connect(class, owner, &base, &library),
            None => {
                let arguments = base.arguments.map(|arguments| self.record(arguments));
                if let Some(heritage) = &mut class.heritage {
                    heritage.type_arguments = arguments;
                }
            }
        }
    }

    fn library_of(&self, class: &Class<'a>) -> Option<TSType<'a>> {
        let b = self.b;
        let mut decorators: Vec<TSType<'a>> = class
            .decorators
            .iter()
            .filter_map(|decorator| {
                let callee = match &decorator.expression {
                    Expression::CallExpression(call) => &call.callee,
                    expression => expression,
                };
                Some(b.type_query(entity_name(callee, b)?, None))
            })
            .collect();
        match decorators.len() {
            0 => None,
            1 => decorators.pop(),
            _ => Some(TSType::new_ts_union_type(
                SPAN,
                ArenaVec::from_iter_in(decorators, b),
                b,
            )),
        }
    }

    fn connect(
        &mut self,
        class: &mut Class<'a>,
        owner: &Owner<'a>,
        base: &Base<'a>,
        library: &TSType<'a>,
    ) {
        let b = self.b;
        let arguments = self.base_arguments(base, owner);
        let annotation = match &arguments {
            Some(arguments) => {
                let rest = self.fresh();
                self.generic(
                    self.connected(base, library, None),
                    self.connected(base, library, Some(arguments.clone_in(b.allocator()))),
                    class.type_parameters.clone_in(b.allocator()),
                    rest,
                )
            }
            None => self.connected(base, library, None),
        };
        let cast = b.parenthesized(
            b.unknown_cast(Expression::new_identifier(SPAN, base.inner, b), annotation),
        );
        let expression = match base.name {
            Some(name) if !collides(name, &cast, class.type_parameters.as_deref()) => self
                .named_base(
                    name,
                    cast,
                    class.type_parameters.clone_in(b.allocator()),
                    arguments.clone_in(b.allocator()),
                ),
            _ => cast,
        };
        if let Some(heritage) = &mut class.heritage {
            heritage.expression = expression;
            heritage.type_arguments = arguments;
        }
    }

    fn connected(
        &self,
        base: &Base<'a>,
        library: &TSType<'a>,
        arguments: Option<ArenaBox<'a, TSTypeParameterInstantiation<'a>>>,
    ) -> TSType<'a> {
        let library = library.clone_in(self.b.allocator());
        self.library("Connected", self.around_base(base, library, arguments))
    }

    fn around_base(
        &self,
        base: &Base<'a>,
        middle: TSType<'a>,
        arguments: Option<ArenaBox<'a, TSTypeParameterInstantiation<'a>>>,
    ) -> Vec<TSType<'a>> {
        let b = self.b;
        vec![
            b.type_query(b.type_name(base.inner), arguments),
            middle,
            b.type_query(b.type_name(base.value), None),
        ]
    }

    fn base_arguments(
        &self,
        base: &Base<'a>,
        owner: &Owner<'a>,
    ) -> Option<ArenaBox<'a, TSTypeParameterInstantiation<'a>>> {
        base.generic
            .then(|| self.b.instantiation(self.arguments(owner)))
    }

    fn generic(
        &self,
        connected: TSType<'a>,
        instantiated: TSType<'a>,
        parameters: Option<ArenaBox<'a, TSTypeParameterDeclaration<'a>>>,
        rest: Ident<'a>,
    ) -> TSType<'a> {
        let b = self.b;
        let signature = TSType::new_ts_constructor_type(
            SPAN,
            true,
            parameters,
            FormalParameters::boxed(
                SPAN,
                FormalParameterKind::Signature,
                ArenaVec::new_in(b),
                Some(self.b.rest(
                    rest,
                    b.named_type(
                        b.ident("ConstructorParameters"),
                        vec![instantiated.clone_in(b.allocator())],
                    ),
                )),
                b,
            ),
            b.annotation(b.named_type(b.ident("InstanceType"), vec![instantiated])),
            b,
        );
        TSType::new_ts_intersection_type(
            SPAN,
            ArenaVec::from_array_in(
                [
                    connected,
                    TSType::new_ts_parenthesized_type(SPAN, signature, b),
                ],
                b,
            ),
            b,
        )
    }

    fn named_base(
        &self,
        name: Ident<'a>,
        base: Expression<'a>,
        parameters: Option<ArenaBox<'a, TSTypeParameterDeclaration<'a>>>,
        arguments: Option<ArenaBox<'a, TSTypeParameterInstantiation<'a>>>,
    ) -> Expression<'a> {
        let b = self.b;
        let class = self.abstract_class(
            name,
            parameters,
            Some(ClassHeritage::new(base, arguments, b)),
            Vec::new(),
        );
        let returned = b.returned(Expression::new_identifier(SPAN, name, b));
        b.invoked([class, returned], false)
    }

    fn lambda(
        &self,
        class: &Class<'a>,
        owner: &Owner<'a>,
        lambda: Ident<'a>,
        companion: Ident<'a>,
        base: Option<&Base<'a>>,
    ) -> Statement<'a> {
        let b = self.b;
        let mut arguments = vec![self.this_member("library"), self.this_member("self")];
        arguments.extend(self.arguments(owner));
        let mut instance = b.named_type(companion, arguments);
        if let Some(base) = base {
            let instantiation = self.base_arguments(base, owner);
            let chain = self.library(
                "Chain",
                self.around_base(base, self.this_member("library"), instantiation),
            );
            instance = TSType::new_ts_intersection_type(
                SPAN,
                ArenaVec::from_array_in([instance, chain], b),
                b,
            );
        }
        let mut members = vec![self.b.readonly_signature(
            "instance",
            false,
            self.library("Instance", vec![self.this_member("self"), instance]),
        )];
        if !class.r#abstract {
            members.push(self.b.readonly_signature(
                "concrete",
                true,
                TSType::new_ts_literal_type(SPAN, TSLiteral::new_boolean_literal(SPAN, true, b), b),
            ));
        }
        Statement::new_ts_interface_declaration(
            SPAN,
            b.binding_identifier(lambda),
            class.type_parameters.clone_in(b.allocator()),
            ArenaVec::from_array_in(
                [TSInterfaceHeritage::new(
                    SPAN,
                    self.library_name("Lambda"),
                    None,
                    b,
                )],
                b,
            ),
            TSInterfaceBody::boxed(SPAN, ArenaVec::from_iter_in(members, b), b),
            false,
            b,
        )
    }

    fn companion(&self, class: &Class<'a>, owner: &Owner<'a>, name: Ident<'a>) -> Statement<'a> {
        let b = self.b;
        let mut parameters = vec![
            self.b.type_parameter(owner.library, None),
            self.b.type_parameter(owner.own, None),
        ];
        parameters.extend(
            class
                .type_parameters
                .iter()
                .flat_map(|declaration| &declaration.params)
                .map(|parameter| parameter.clone_in(b.allocator())),
        );
        self.abstract_class(
            name,
            Some(TSTypeParameterDeclaration::boxed(
                SPAN,
                ArenaVec::from_iter_in(parameters, b),
                b,
            )),
            None,
            self.members(class, owner),
        )
    }

    fn members(&self, class: &Class<'a>, owner: &Owner<'a>) -> Vec<ClassElement<'a>> {
        let b = self.b;
        let elements = &class.body.body;
        let mut members = Vec::new();
        let mut hidden: Vec<&PropertyKey<'a>> = Vec::new();
        for element in elements {
            match element {
                ClassElement::MethodDefinition(method)
                    if method.kind == MethodDefinitionKind::Constructor =>
                {
                    for parameter in &method.value.params.items {
                        if parameter.accessibility.is_none() && !parameter.readonly {
                            continue;
                        }
                        let BindingPattern::BindingIdentifier(binding) = &parameter.pattern else {
                            continue;
                        };
                        let key = PropertyKey::new_static_identifier(SPAN, binding.name, b);
                        if parameter.accessibility == Some(TSAccessibility::Private) {
                            members.push(self.hidden(key, parameter.optional));
                            continue;
                        }
                        let annotation = self.member_annotation(
                            &key,
                            parameter.type_annotation.as_deref(),
                            owner,
                        );
                        members.push(self.b.declared(
                            key,
                            PropertyDefinitionType::PropertyDefinition,
                            annotation,
                            parameter.optional,
                            parameter.readonly,
                            parameter.accessibility,
                        ));
                    }
                }
                ClassElement::MethodDefinition(method)
                    if !method.r#static && !method.key.is_private_identifier() =>
                {
                    members.extend(self.member(
                        &mut hidden,
                        &method.key,
                        method.accessibility,
                        method.optional,
                        || self.copied_method(method, elements, owner),
                    ));
                }
                ClassElement::PropertyDefinition(property)
                    if !property.r#static && !property.key.is_private_identifier() =>
                {
                    members.extend(self.member(
                        &mut hidden,
                        &property.key,
                        property.accessibility,
                        property.optional,
                        || {
                            self.b.declared(
                                property.key.clone_in(b.allocator()),
                                property.r#type,
                                self.member_annotation(
                                    &property.key,
                                    property.type_annotation.as_deref(),
                                    owner,
                                ),
                                property.optional,
                                property.readonly,
                                property.accessibility,
                            )
                        },
                    ));
                }
                ClassElement::AccessorProperty(accessor)
                    if !accessor.r#static && !accessor.key.is_private_identifier() =>
                {
                    members.extend(self.member(
                        &mut hidden,
                        &accessor.key,
                        accessor.accessibility,
                        false,
                        || self.accessor(accessor, owner),
                    ));
                }
                ClassElement::TSIndexSignature(index) if !index.r#static => {
                    let mut copy = index.clone_in(b.allocator());
                    self.wrap_annotation(Some(&mut copy.type_annotation), owner, &owner.plain);
                    members.push(ClassElement::TSIndexSignature(copy));
                }
                _ => {}
            }
        }
        members
    }

    fn member<'e>(
        &self,
        hidden: &mut Vec<&'e PropertyKey<'a>>,
        key: &'e PropertyKey<'a>,
        accessibility: Option<TSAccessibility>,
        optional: bool,
        visible: impl FnOnce() -> ClassElement<'a>,
    ) -> Option<ClassElement<'a>> {
        if accessibility != Some(TSAccessibility::Private) {
            return Some(visible());
        }
        if hidden.iter().any(|seen| Self::same_key(seen, key)) {
            return None;
        }
        hidden.push(key);
        Some(self.hidden(key.clone_in(self.b.allocator()), optional))
    }

    fn same_key(left: &PropertyKey<'_>, right: &PropertyKey<'_>) -> bool {
        match (left.static_name(), right.static_name()) {
            (Some(left), Some(right)) => left.as_js_str() == right.as_js_str(),
            (None, None) => left.content_eq(right),
            _ => false,
        }
    }

    fn overloaded(&self, elements: &[ClassElement<'a>], key: &PropertyKey<'a>) -> bool {
        elements.iter().any(|element| match element {
            ClassElement::MethodDefinition(method) => {
                method.value.body.is_none() && !method.r#static && Self::same_key(&method.key, key)
            }
            _ => false,
        })
    }

    fn copied_method(
        &self,
        method: &MethodDefinition<'a>,
        elements: &[ClassElement<'a>],
        owner: &Owner<'a>,
    ) -> ClassElement<'a> {
        let b = self.b;
        if method.value.body.is_some() && self.overloaded(elements, &method.key) {
            return self.implementation(method);
        }
        let mut copy = method.clone_in(b.allocator());
        copy.decorators.clear();
        copy.r#override = false;
        let indexed = self.indexed(&copy.key, owner);
        let function = &mut *copy.value;
        function.body = match (method.r#type, &method.value.body, copy.kind) {
            (MethodDefinitionType::TSAbstractMethodDefinition, _, _) | (_, None, _) => None,
            (_, Some(_), MethodDefinitionKind::Set) => Some(b.function_body([])),
            (_, Some(_), _) => Some(self.b.thrown()),
        };
        function.r#async = false;
        function.generator = false;
        function.declare = false;
        self.wrap_callable(
            function.type_parameters.as_deref_mut(),
            function.this_param.as_deref_mut(),
            &mut function.params,
            function.return_type.as_deref_mut(),
            owner,
            &owner.plain,
        );
        for (index, parameter) in function.params.items.iter_mut().enumerate() {
            let initialized = parameter.initializer.take().is_some();
            if initialized {
                parameter.optional = true;
            }
            if parameter.type_annotation.is_none()
                && let Some(indexed) = &indexed
            {
                let accessed = indexed.clone_in(b.allocator());
                parameter.type_annotation = match copy.kind {
                    MethodDefinitionKind::Set => Some(self.derived(accessed, owner)),
                    _ if initialized => Some(self.derived(
                        self.library(
                            "Parameter",
                            vec![accessed, b.string_type(&index.to_string(), SPAN)],
                        ),
                        owner,
                    )),
                    _ => None,
                };
            }
        }
        if function.return_type.is_none()
            && let Some(indexed) = indexed
        {
            function.return_type = match copy.kind {
                MethodDefinitionKind::Get => Some(self.derived(indexed, owner)),
                MethodDefinitionKind::Method => {
                    Some(self.derived(self.library("Returned", vec![indexed]), owner))
                }
                _ => None,
            };
        }
        ClassElement::MethodDefinition(ArenaBox::new_in(copy, b))
    }

    fn implementation(&self, method: &MethodDefinition<'a>) -> ClassElement<'a> {
        let b = self.b;
        let rest = b.rest(
            b.ident("args"),
            TSType::new_ts_array_type(SPAN, TSType::new_ts_unknown_keyword(SPAN, b), b),
        );
        ClassElement::new_method_definition(
            SPAN,
            MethodDefinitionType::MethodDefinition,
            ArenaVec::new_in(b),
            method.key.clone_in(b.allocator()),
            b.function_value(
                FormalParameters::boxed(
                    SPAN,
                    FormalParameterKind::UniqueFormalParameters,
                    ArenaVec::new_in(b),
                    Some(rest),
                    b,
                ),
                Some(b.annotation(TSType::new_ts_unknown_keyword(SPAN, b))),
                b.thrown(),
            ),
            method.kind,
            false,
            false,
            method.optional,
            method.accessibility,
            b,
        )
    }

    fn accessor(&self, accessor: &AccessorProperty<'a>, owner: &Owner<'a>) -> ClassElement<'a> {
        let b = self.b;
        ClassElement::new_accessor_property(
            SPAN,
            accessor.r#type,
            ArenaVec::new_in(b),
            accessor.key.clone_in(b.allocator()),
            self.member_annotation(&accessor.key, accessor.type_annotation.as_deref(), owner),
            None,
            false,
            false,
            accessor.r#type == AccessorPropertyType::AccessorProperty,
            accessor.accessibility,
            b,
        )
    }

    fn hidden(&self, key: PropertyKey<'a>, optional: bool) -> ClassElement<'a> {
        self.b.declared(
            key,
            PropertyDefinitionType::PropertyDefinition,
            Some(
                self.b
                    .annotation(TSType::new_ts_unknown_keyword(SPAN, self.b)),
            ),
            optional,
            false,
            Some(TSAccessibility::Private),
        )
    }

    fn member_annotation(
        &self,
        key: &PropertyKey<'a>,
        annotation: Option<&TSTypeAnnotation<'a>>,
        owner: &Owner<'a>,
    ) -> Option<ArenaBox<'a, TSTypeAnnotation<'a>>> {
        let b = self.b;
        match annotation {
            Some(annotation) => {
                let mut copy = annotation.clone_in(b.allocator());
                self.wrap_annotation(Some(&mut copy), owner, &owner.plain);
                Some(ArenaBox::new_in(copy, b))
            }
            None => self
                .indexed(key, owner)
                .map(|indexed| self.derived(indexed, owner)),
        }
    }

    fn indexed(&self, key: &PropertyKey<'a>, owner: &Owner<'a>) -> Option<TSType<'a>> {
        let b = self.b;
        let index = match key.static_name() {
            Some(name) => b.js_string_type(name.into_js_str_in(b), SPAN),
            None => b.type_query(entity_name(key.as_expression()?, b)?, None),
        };
        Some(self.library("Member", vec![b.named_type(owner.own, Vec::new()), index]))
    }

    fn derived(&self, inner: TSType<'a>, owner: &Owner<'a>) -> ArenaBox<'a, TSTypeAnnotation<'a>> {
        self.b.annotation(self.concrete(inner, owner))
    }

    fn concrete(&self, annotation: TSType<'a>, owner: &Owner<'a>) -> TSType<'a> {
        self.library(
            "Concrete",
            vec![annotation, self.b.named_type(owner.library, Vec::new())],
        )
    }

    fn wrap(&self, annotation: &mut TSType<'a>, owner: &Owner<'a>, local: &HashSet<String>) {
        match annotation {
            TSType::TSUnionType(union) => {
                for member in union.types.iter_mut() {
                    self.wrap(member, owner, local);
                }
            }
            TSType::TSIntersectionType(intersection) => {
                for member in intersection.types.iter_mut() {
                    self.wrap(member, owner, local);
                }
            }
            TSType::TSParenthesizedType(parenthesized) => {
                self.wrap(&mut parenthesized.type_annotation, owner, local);
            }
            TSType::TSArrayType(array) => self.wrap(&mut array.element_type, owner, local),
            TSType::TSTupleType(tuple) => {
                for element in tuple.element_types.iter_mut() {
                    self.wrap_element(element, owner, local);
                }
            }
            TSType::TSNamedTupleMember(member) => {
                self.wrap_element(&mut member.element_type, owner, local);
            }
            TSType::TSTypeOperatorType(operator) => {
                self.wrap(&mut operator.type_annotation, owner, local);
            }
            TSType::TSFunctionType(function) => {
                let function = &mut **function;
                self.wrap_callable(
                    function.type_parameters.as_deref_mut(),
                    function.this_param.as_deref_mut(),
                    &mut function.params,
                    Some(&mut function.return_type),
                    owner,
                    local,
                );
            }
            TSType::TSConstructorType(constructor) => {
                let constructor = &mut **constructor;
                self.wrap_callable(
                    constructor.type_parameters.as_deref_mut(),
                    None,
                    &mut constructor.params,
                    Some(&mut constructor.return_type),
                    owner,
                    local,
                );
            }
            TSType::TSTypeLiteral(literal) => {
                for member in literal.members.iter_mut() {
                    self.wrap_signature(member, owner, local);
                }
            }
            TSType::TSTypePredicate(predicate) => {
                self.wrap_annotation(predicate.type_annotation.as_deref_mut(), owner, local);
            }
            TSType::TSTypeReference(reference) => {
                if let Some(arguments) = &mut reference.type_arguments {
                    for argument in arguments.params.iter_mut() {
                        self.wrap(argument, owner, local);
                    }
                }
                self.wrap_unless_local(annotation, owner, local);
            }
            TSType::TSAnyKeyword(_)
            | TSType::TSBigIntKeyword(_)
            | TSType::TSBooleanKeyword(_)
            | TSType::TSIntrinsicKeyword(_)
            | TSType::TSNeverKeyword(_)
            | TSType::TSNullKeyword(_)
            | TSType::TSNumberKeyword(_)
            | TSType::TSObjectKeyword(_)
            | TSType::TSStringKeyword(_)
            | TSType::TSSymbolKeyword(_)
            | TSType::TSUndefinedKeyword(_)
            | TSType::TSUnknownKeyword(_)
            | TSType::TSVoidKeyword(_)
            | TSType::TSLiteralType(_)
            | TSType::TSThisType(_)
            | TSType::TSTemplateLiteralType(_) => {}
            _ => self.wrap_unless_local(annotation, owner, local),
        }
    }

    fn wrap_unless_local(
        &self,
        annotation: &mut TSType<'a>,
        owner: &Owner<'a>,
        local: &HashSet<String>,
    ) {
        if !mentions(local, |mentions| mentions.visit_ts_type(annotation)) {
            *annotation = self.concrete(annotation.take_in(self.b), owner);
        }
    }

    fn wrap_element(
        &self,
        element: &mut TSTupleElement<'a>,
        owner: &Owner<'a>,
        local: &HashSet<String>,
    ) {
        match element {
            TSTupleElement::TSOptionalType(optional) => {
                self.wrap(&mut optional.type_annotation, owner, local);
            }
            TSTupleElement::TSRestType(rest) => self.wrap(&mut rest.type_annotation, owner, local),
            element => {
                if let Some(annotation) = element.as_ts_type_mut() {
                    self.wrap(annotation, owner, local);
                }
            }
        }
    }

    fn wrap_annotation(
        &self,
        annotation: Option<&mut TSTypeAnnotation<'a>>,
        owner: &Owner<'a>,
        local: &HashSet<String>,
    ) {
        if let Some(annotation) = annotation {
            self.wrap(&mut annotation.type_annotation, owner, local);
        }
    }

    fn wrap_formal(
        &self,
        parameters: &mut FormalParameters<'a>,
        owner: &Owner<'a>,
        local: &HashSet<String>,
    ) {
        for parameter in parameters.items.iter_mut() {
            parameter.decorators.clear();
            self.wrap_annotation(parameter.type_annotation.as_deref_mut(), owner, local);
        }
        if let Some(rest) = &mut parameters.rest {
            rest.decorators.clear();
            self.wrap_annotation(rest.type_annotation.as_deref_mut(), owner, local);
        }
    }

    fn wrap_callable(
        &self,
        parameters: Option<&mut TSTypeParameterDeclaration<'a>>,
        this: Option<&mut TSThisParameter<'a>>,
        formal: &mut FormalParameters<'a>,
        returned: Option<&mut TSTypeAnnotation<'a>>,
        owner: &Owner<'a>,
        local: &HashSet<String>,
    ) {
        let local = self.extended(local, parameters.as_deref());
        self.wrap_parameters_of(parameters, owner, &local);
        if let Some(this) = this {
            self.wrap_annotation(this.type_annotation.as_deref_mut(), owner, &local);
        }
        self.wrap_formal(formal, owner, &local);
        self.wrap_annotation(returned, owner, &local);
    }

    fn extended(
        &self,
        local: &HashSet<String>,
        declaration: Option<&TSTypeParameterDeclaration<'a>>,
    ) -> HashSet<String> {
        let mut extended = local.clone();
        extended.extend(parameter_set(declaration));
        extended
    }

    fn wrap_parameters_of(
        &self,
        declaration: Option<&mut TSTypeParameterDeclaration<'a>>,
        owner: &Owner<'a>,
        local: &HashSet<String>,
    ) {
        let Some(declaration) = declaration else {
            return;
        };
        for parameter in declaration.params.iter_mut() {
            if let Some(constraint) = &mut parameter.constraint {
                self.wrap(constraint, owner, local);
            }
            if let Some(default) = &mut parameter.default {
                self.wrap(default, owner, local);
            }
        }
    }

    fn wrap_signature(
        &self,
        signature: &mut TSSignature<'a>,
        owner: &Owner<'a>,
        local: &HashSet<String>,
    ) {
        match signature {
            TSSignature::TSIndexSignature(index) => {
                self.wrap_annotation(Some(&mut index.type_annotation), owner, local);
            }
            TSSignature::TSPropertySignature(property) => {
                self.wrap_annotation(property.type_annotation.as_deref_mut(), owner, local);
            }
            TSSignature::TSCallSignatureDeclaration(call) => {
                let call = &mut **call;
                self.wrap_callable(
                    call.type_parameters.as_deref_mut(),
                    call.this_param.as_deref_mut(),
                    &mut call.params,
                    call.return_type.as_deref_mut(),
                    owner,
                    local,
                );
            }
            TSSignature::TSConstructSignatureDeclaration(construct) => {
                let construct = &mut **construct;
                self.wrap_callable(
                    construct.type_parameters.as_deref_mut(),
                    None,
                    &mut construct.params,
                    construct.return_type.as_deref_mut(),
                    owner,
                    local,
                );
            }
            TSSignature::TSMethodSignature(method) => {
                let method = &mut **method;
                self.wrap_callable(
                    method.type_parameters.as_deref_mut(),
                    method.this_param.as_deref_mut(),
                    &mut method.params,
                    method.return_type.as_deref_mut(),
                    owner,
                    local,
                );
            }
        }
    }

    fn abstract_class(
        &self,
        name: Ident<'a>,
        parameters: Option<ArenaBox<'a, TSTypeParameterDeclaration<'a>>>,
        heritage: Option<ClassHeritage<'a>>,
        members: Vec<ClassElement<'a>>,
    ) -> Statement<'a> {
        let b = self.b;
        Statement::new_class_declaration(
            SPAN,
            ClassType::ClassDeclaration,
            ArenaVec::new_in(b),
            Some(b.binding_identifier(name)),
            parameters,
            heritage,
            ArenaVec::new_in(b),
            b.class_body(members),
            true,
            false,
            b,
        )
    }

    fn arguments(&self, owner: &Owner<'a>) -> Vec<TSType<'a>> {
        owner
            .parameters
            .iter()
            .map(|&parameter| self.b.named_type(parameter, Vec::new()))
            .collect()
    }

    fn library_name(&self, name: &str) -> TSTypeName<'a> {
        self.b.qualified(&[self.types.as_str(), name], SPAN)
    }

    fn library(&self, name: &str, arguments: Vec<TSType<'a>>) -> TSType<'a> {
        self.b.type_reference(
            self.library_name(name),
            Some(self.b.instantiation(arguments)),
        )
    }

    fn this_member(&self, name: &str) -> TSType<'a> {
        TSType::new_ts_indexed_access_type(
            SPAN,
            TSType::new_ts_this_type(SPAN, self.b),
            self.b.string_type(name, SPAN),
            self.b,
        )
    }
}

struct Scopes<'s, 'a> {
    b: &'s AstBuilder<'a>,
}

impl<'a> Scopes<'_, 'a> {
    fn enclose_expression(&self, expression: &mut Expression<'a>) {
        if holds_class(|contains| contains.visit_expression(expression)) {
            let returned = self.b.returned(expression.take_in(self.b));
            *expression = self.b.invoked([returned], false);
        }
    }

    fn enclose_statement(&self, statement: &mut Statement<'a>) {
        if !matches!(statement, Statement::BlockStatement(_))
            && holds_class(|contains| contains.visit_statement(statement))
        {
            let inner = statement.take_in(self.b);
            *statement = Statement::new_block_statement(
                SPAN,
                ArenaVec::from_array_in([inner], self.b),
                self.b,
            );
        }
    }

    fn defaults(&self, pattern: &mut BindingPattern<'a>) {
        match pattern {
            BindingPattern::AssignmentPattern(assignment) => {
                self.enclose_expression(&mut assignment.right);
                self.defaults(&mut assignment.left);
            }
            BindingPattern::ObjectPattern(object) => {
                for property in object.properties.iter_mut() {
                    self.defaults(&mut property.value);
                }
                if let Some(rest) = &mut object.rest {
                    self.defaults(&mut rest.argument);
                }
            }
            BindingPattern::ArrayPattern(array) => {
                for element in array
                    .elements
                    .iter_mut()
                    .filter_map(ArrayPatternElement::as_binding_pattern_mut)
                {
                    self.defaults(element);
                }
                if let Some(rest) = &mut array.rest {
                    self.defaults(&mut rest.argument);
                }
            }
            BindingPattern::BindingIdentifier(_) => {}
        }
    }
}

impl<'a> VisitMut<'a> for Scopes<'_, 'a> {
    fn visit_arrow_function_expression(&mut self, arrow: &mut ArrowFunctionExpression<'a>) {
        walk_mut::walk_arrow_function_expression(self, arrow);
        if let Some(expression) = arrow.body.as_expression_mut()
            && holds_class(|contains| contains.visit_expression(expression))
        {
            self.b.block_body(&mut arrow.body);
        }
    }

    fn visit_if_statement(&mut self, statement: &mut IfStatement<'a>) {
        walk_mut::walk_if_statement(self, statement);
        self.enclose_statement(&mut statement.consequent);
        if let Some(alternate) = &mut statement.alternate {
            self.enclose_statement(alternate);
        }
    }

    fn visit_for_statement(&mut self, statement: &mut ForStatement<'a>) {
        walk_mut::walk_for_statement(self, statement);
        self.enclose_statement(&mut statement.body);
    }

    fn visit_for_in_statement(&mut self, statement: &mut ForInStatement<'a>) {
        walk_mut::walk_for_in_statement(self, statement);
        self.enclose_statement(&mut statement.body);
    }

    fn visit_for_of_statement(&mut self, statement: &mut ForOfStatement<'a>) {
        walk_mut::walk_for_of_statement(self, statement);
        self.enclose_statement(&mut statement.body);
    }

    fn visit_while_statement(&mut self, statement: &mut WhileStatement<'a>) {
        walk_mut::walk_while_statement(self, statement);
        self.enclose_statement(&mut statement.body);
    }

    fn visit_do_while_statement(&mut self, statement: &mut DoWhileStatement<'a>) {
        walk_mut::walk_do_while_statement(self, statement);
        self.enclose_statement(&mut statement.body);
    }

    fn visit_with_statement(&mut self, statement: &mut WithStatement<'a>) {
        walk_mut::walk_with_statement(self, statement);
        self.enclose_statement(&mut statement.body);
    }

    fn visit_property_definition(&mut self, property: &mut PropertyDefinition<'a>) {
        walk_mut::walk_property_definition(self, property);
        if let Some(value) = &mut property.value {
            self.enclose_expression(value);
        }
    }

    fn visit_accessor_property(&mut self, accessor: &mut AccessorProperty<'a>) {
        walk_mut::walk_accessor_property(self, accessor);
        if let Some(value) = &mut accessor.value {
            self.enclose_expression(value);
        }
    }

    fn visit_formal_parameter(&mut self, parameter: &mut FormalParameter<'a>) {
        walk_mut::walk_formal_parameter(self, parameter);
        if let Some(initializer) = &mut parameter.initializer {
            self.enclose_expression(initializer);
        }
        self.defaults(&mut parameter.pattern);
    }
}

fn class_of<'s, 'a>(statement: &'s mut Statement<'a>) -> Option<&'s mut Class<'a>> {
    match statement {
        Statement::ClassDeclaration(class) => Some(class),
        Statement::ExportDeclaration(export) => match &mut export.declaration {
            Declaration::ClassDeclaration(class) => Some(class),
            _ => None,
        },
        Statement::ExportDefaultDeclaration(export) => match &mut export.declaration {
            ExportDefaultDeclarationKind::ClassDeclaration(class) => Some(class),
            _ => None,
        },
        _ => None,
    }
}

fn parameter_names<'a>(declaration: Option<&TSTypeParameterDeclaration<'a>>) -> Vec<Ident<'a>> {
    declaration
        .iter()
        .flat_map(|declaration| &declaration.params)
        .map(|parameter| parameter.name.name)
        .collect()
}

fn parameter_set(declaration: Option<&TSTypeParameterDeclaration<'_>>) -> HashSet<String> {
    parameter_names(declaration)
        .iter()
        .map(ToString::to_string)
        .collect()
}

fn plain_parameters(declaration: Option<&TSTypeParameterDeclaration<'_>>) -> HashSet<String> {
    declaration
        .iter()
        .flat_map(|declaration| &declaration.params)
        .filter(|parameter| parameter.constraint.as_ref().is_some_and(primitive))
        .map(|parameter| parameter.name.name.to_string())
        .collect()
}

fn primitive(annotation: &TSType<'_>) -> bool {
    match annotation {
        TSType::TSUnionType(union) => union.types.iter().all(primitive),
        TSType::TSIntersectionType(intersection) => intersection.types.iter().all(primitive),
        TSType::TSParenthesizedType(parenthesized) => primitive(&parenthesized.type_annotation),
        TSType::TSBigIntKeyword(_)
        | TSType::TSBooleanKeyword(_)
        | TSType::TSNeverKeyword(_)
        | TSType::TSNullKeyword(_)
        | TSType::TSNumberKeyword(_)
        | TSType::TSStringKeyword(_)
        | TSType::TSSymbolKeyword(_)
        | TSType::TSUndefinedKeyword(_)
        | TSType::TSVoidKeyword(_)
        | TSType::TSLiteralType(_)
        | TSType::TSTemplateLiteralType(_) => true,
        _ => false,
    }
}

fn entity_name<'a>(expression: &Expression<'a>, b: &AstBuilder<'a>) -> Option<TSTypeName<'a>> {
    match expression {
        Expression::Identifier(identifier) => Some(b.type_name(identifier.name)),
        Expression::StaticMemberExpression(member) if !member.optional => {
            Some(TSTypeName::new_qualified_name(
                SPAN,
                entity_name(&member.object, b)?,
                IdentifierName::new(SPAN, member.property.name, b),
                b,
            ))
        }
        _ => None,
    }
}

struct Mentions<'s> {
    names: &'s HashSet<String>,
    found: bool,
}

impl<'a> Visit<'a> for Mentions<'_> {
    fn visit_ts_type_name(&mut self, name: &TSTypeName<'a>) {
        if let TSTypeName::IdentifierReference(reference) = name
            && self.names.contains(reference.name.as_str())
        {
            self.found = true;
        }
        walk::walk_ts_type_name(self, name);
    }
}

fn mentions(names: &HashSet<String>, visit: impl FnOnce(&mut Mentions<'_>)) -> bool {
    if names.is_empty() {
        return false;
    }
    let mut mentions = Mentions {
        names,
        found: false,
    };
    visit(&mut mentions);
    mentions.found
}

struct Contains {
    found: bool,
}

impl<'a> Visit<'a> for Contains {
    fn visit_statements(&mut self, _: &ArenaVec<'a, Statement<'a>>) {}

    fn visit_class(&mut self, class: &Class<'a>) {
        self.found |= class.r#type == ClassType::ClassExpression;
        walk::walk_class(self, class);
    }
}

fn holds_class(visit: impl FnOnce(&mut Contains)) -> bool {
    let mut contains = Contains { found: false };
    visit(&mut contains);
    contains.found
}

fn collides<'a>(
    name: Ident<'a>,
    expression: &Expression<'a>,
    parameters: Option<&TSTypeParameterDeclaration<'a>>,
) -> bool {
    let mut referenced = Referenced { name, found: false };
    referenced.visit_expression(expression);
    if let Some(parameters) = parameters {
        referenced.visit_ts_type_parameter_declaration(parameters);
    }
    referenced.found
}

struct Referenced<'a> {
    name: Ident<'a>,
    found: bool,
}

impl<'a> Visit<'a> for Referenced<'a> {
    fn visit_identifier_reference(&mut self, identifier: &IdentifierReference<'a>) {
        self.found |= identifier.name == self.name;
    }

    fn visit_binding_identifier(&mut self, identifier: &BindingIdentifier<'a>) {
        self.found |= identifier.name == self.name;
    }
}

struct Unspanned;

impl VisitMut<'_> for Unspanned {
    fn visit_span(&mut self, span: &mut Span) {
        *span = SPAN;
    }
}
