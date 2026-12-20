use std::collections::HashMap;

use oxc_allocator::{Address, Allocator, Box as ArenaBox, GetAddress, TakeIn, Vec as ArenaVec};
use oxc_ast::{
    ast::{
        AccessorProperty, AccessorPropertyType, ArrowFunctionBody, ArrowFunctionExpression,
        AssignmentExpression, AssignmentOperator, AssignmentPattern, AssignmentTarget,
        AssignmentTargetWithDefault, AwaitExpression, BindingPattern, Class, ClassBody,
        ClassElement, ClassHeritage, ClassType, Declaration, Decorator, ExportDefaultDeclaration,
        ExportDefaultDeclarationKind, Expression, FormalParameter, Function, MethodDefinition,
        MethodDefinitionKind, MethodDefinitionType, ObjectProperty, Program, PropertyDefinition,
        PropertyDefinitionType, PropertyKey, Statement, StaticBlock, UnaryOperator,
        VariableDeclarator, YieldExpression,
    },
    builder::{AstBuilder, GetAstBuilder},
};
use oxc_ast_visit::{Visit, VisitMut, walk, walk_mut};
use oxc_semantic::ScopeFlags;
use oxc_span::SPAN;
use oxc_str::JSStr;

use crate::{build::Build, derive::element_decorators, names::Names};

enum Naming {
    Text(String),
    Computed(String),
}

enum Binding {
    Declared(String),
    Named(Naming),
}

enum Outcome {
    Kept,
    Variable(String),
}

struct Lowered<'a> {
    temps: Vec<String>,
    declared: Option<String>,
    statements: Vec<Statement<'a>>,
    outcome: Outcome,
}

enum Shape {
    Kept,
    Reassigned {
        variable: String,
        replaced: String,
    },
    Wrapped {
        variable: String,
        replaced: String,
        original: String,
    },
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum Need {
    Nothing,
    Accessors,
    Decorators,
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum Kind {
    Method,
    Getter,
    Setter,
    Field,
    Accessor,
}

impl Kind {
    fn text(self) -> &'static str {
        match self {
            Self::Method => "method",
            Self::Getter => "getter",
            Self::Setter => "setter",
            Self::Field => "field",
            Self::Accessor => "accessor",
        }
    }
}

#[derive(Clone, Copy)]
enum Entry {
    Identity,
    Classes,
    Extract,
    Extras,
    Field,
    Finish,
    Hidden,
    Inherit,
    Initialize,
    Instances,
    Key,
    Member,
    Start,
    Statics,
    Symbol,
}

impl Entry {
    fn name(self) -> &'static str {
        match self {
            Self::Identity => "Identity",
            Self::Classes => "classes",
            Self::Extract => "extract",
            Self::Extras => "extras",
            Self::Field => "field",
            Self::Finish => "finish",
            Self::Hidden => "hidden",
            Self::Inherit => "inherit",
            Self::Initialize => "initialize",
            Self::Instances => "instances",
            Self::Key => "key",
            Self::Member => "member",
            Self::Start => "start",
            Self::Statics => "statics",
            Self::Symbol => "symbol",
        }
    }
}

#[derive(Clone, Copy, PartialEq, Eq)]
enum Placement {
    Instance,
    Static,
    Moved,
}

#[derive(Default)]
struct Groups<'a> {
    static_members: Vec<Statement<'a>>,
    instance_members: Vec<Statement<'a>>,
    static_fields: Vec<Statement<'a>>,
    instance_fields: Vec<Statement<'a>>,
}

impl<'a> Groups<'a> {
    fn members(&mut self, r#static: bool) -> &mut Vec<Statement<'a>> {
        if r#static {
            &mut self.static_members
        } else {
            &mut self.instance_members
        }
    }

    fn fields(&mut self, r#static: bool) -> &mut Vec<Statement<'a>> {
        if r#static {
            &mut self.static_fields
        } else {
            &mut self.instance_fields
        }
    }

    fn into_statements(self) -> impl Iterator<Item = Statement<'a>> {
        self.static_members
            .into_iter()
            .chain(self.instance_members)
            .chain(self.static_fields)
            .chain(self.instance_fields)
    }
}

struct Assembly<'a> {
    state: String,
    wrap: bool,
    temps: Vec<String>,
    pending: Vec<Expression<'a>>,
    body: Vec<ClassElement<'a>>,
    moved: Vec<ClassElement<'a>>,
    groups: Groups<'a>,
    statics: bool,
    instances: bool,
}

impl<'a> Assembly<'a> {
    fn new(state: String, wrap: bool) -> Self {
        Self {
            temps: vec![state.clone()],
            state,
            wrap,
            pending: Vec::new(),
            body: Vec::new(),
            moved: Vec::new(),
            groups: Groups::default(),
            statics: false,
            instances: false,
        }
    }

    fn placement(&self, r#static: bool) -> Placement {
        match (r#static, self.wrap) {
            (false, _) => Placement::Instance,
            (true, false) => Placement::Static,
            (true, true) => Placement::Moved,
        }
    }

    fn place(&mut self, placement: Placement, element: ClassElement<'a>) {
        if placement == Placement::Moved {
            self.moved.push(element);
        } else {
            self.body.push(element);
        }
    }
}

pub(crate) struct Lowering<'a, 'n> {
    b: AstBuilder<'a>,
    names: &'n mut Names,
    runtime: Option<String>,
    namings: HashMap<Address, Naming>,
    hoisted: Vec<Vec<String>>,
}

struct Present(bool);

impl<'a> Visit<'a> for Present {
    fn visit_decorator(&mut self, _: &Decorator<'a>) {
        self.0 = true;
    }

    fn visit_accessor_property(&mut self, _: &AccessorProperty<'a>) {
        self.0 = true;
    }
}

pub(crate) fn present(program: &Program<'_>) -> bool {
    let mut present = Present(false);
    present.visit_program(program);
    present.0
}

pub(crate) fn lower<'a>(
    allocator: &'a Allocator,
    program: &mut Program<'a>,
    names: &mut Names,
) -> Option<String> {
    let mut lowering = Lowering {
        b: AstBuilder::new(allocator),
        names,
        runtime: None,
        namings: HashMap::new(),
        hoisted: Vec::new(),
    };
    lowering.visit_program(program);
    lowering.runtime
}

#[derive(Default)]
struct Suspends {
    awaits: bool,
    yields: bool,
}

impl<'a> Visit<'a> for Suspends {
    fn visit_await_expression(&mut self, expression: &AwaitExpression<'a>) {
        self.awaits = true;
        walk::walk_await_expression(self, expression);
    }

    fn visit_yield_expression(&mut self, expression: &YieldExpression<'a>) {
        self.yields = true;
        walk::walk_yield_expression(self, expression);
    }

    fn visit_function(&mut self, _: &Function<'a>, _: ScopeFlags) {}

    fn visit_arrow_function_expression(&mut self, _: &ArrowFunctionExpression<'a>) {}

    fn visit_class_body(&mut self, body: &ClassBody<'a>) {
        for element in &body.body {
            if let Some(decorators) = element_decorators(element) {
                self.visit_decorators(decorators);
            }
            if let Some(key) = element.property_key() {
                self.visit_property_key(key);
            }
        }
    }
}

fn at_runtime(element: &ClassElement<'_>) -> bool {
    match element {
        ClassElement::MethodDefinition(method) => {
            method.r#type == MethodDefinitionType::MethodDefinition && method.value.body.is_some()
        }
        ClassElement::PropertyDefinition(property) => {
            property.r#type == PropertyDefinitionType::PropertyDefinition && !property.declare
        }
        ClassElement::AccessorProperty(property) => runtime_accessor(property),
        ClassElement::StaticBlock(_) => true,
        ClassElement::TSIndexSignature(_) => false,
    }
}

fn runtime_accessor(property: &AccessorProperty<'_>) -> bool {
    property.r#type == AccessorPropertyType::AccessorProperty
}

fn need(class: &Class<'_>) -> Need {
    if class.declare {
        return Need::Nothing;
    }
    let elements = &class.body.body;
    if !class.decorators.is_empty()
        || elements
            .iter()
            .any(|element| at_runtime(element) && element.has_decorator())
    {
        return Need::Decorators;
    }
    let accessor = |element: &ClassElement<'_>| matches!(element, ClassElement::AccessorProperty(property) if runtime_accessor(property));
    if elements.iter().any(accessor) {
        Need::Accessors
    } else {
        Need::Nothing
    }
}

fn moves_to_wrapper(element: &ClassElement<'_>) -> bool {
    at_runtime(element)
        && (element.is_static_block() || element.is_property() && element.r#static())
}

fn anonymous_function(expression: &Expression<'_>) -> bool {
    expression
        .get_inner_expression()
        .is_anonymous_function_definition()
}

fn named_anonymous_class(expression: &Expression<'_>) -> bool {
    match expression.get_inner_expression() {
        Expression::ClassExpression(class) => class.id.is_none() && need(class) != Need::Nothing,
        _ => false,
    }
}

fn private_text(name: &str) -> String {
    format!("#{name}")
}

fn literal_naming(key: &PropertyKey<'_>) -> Option<Naming> {
    let text = match key {
        PropertyKey::PrivateIdentifier(private) => private_text(&private.name),
        PropertyKey::StaticIdentifier(identifier) => identifier.name.to_string(),
        PropertyKey::StaticStringLiteral(literal) => literal.value.as_str()?.to_owned(),
        _ => return None,
    };
    Some(Naming::Text(text))
}

fn key_expression(key: PropertyKey<'_>) -> Expression<'_> {
    match key {
        PropertyKey::StaticStringLiteral(literal) => Expression::StringLiteral(literal),
        PropertyKey::StaticNumericLiteral(literal) => Expression::NumericLiteral(literal),
        PropertyKey::StaticBigIntLiteral(literal) => Expression::BigIntLiteral(literal),
        key => key.into_expression(),
    }
}

fn binding_of(class: &Class<'_>, fallback: Naming) -> Binding {
    match &class.id {
        Some(id) => Binding::Declared(id.name.to_string()),
        None => Binding::Named(fallback),
    }
}

impl<'a> GetAstBuilder<'a> for Lowering<'a, '_> {
    type Builder = AstBuilder<'a>;

    fn builder(&self) -> &AstBuilder<'a> {
        &self.b
    }
}

impl<'a> Lowering<'a, '_> {
    fn entry(&mut self, entry: Entry) -> Expression<'a> {
        let runtime = self
            .runtime
            .get_or_insert_with(|| self.names.fresh())
            .clone();
        self.property(self.reference(&runtime), entry.name())
    }

    fn run(&mut self, entry: Entry, arguments: Vec<Expression<'a>>) -> Expression<'a> {
        let callee = self.entry(entry);
        self.call(callee, arguments)
    }

    fn let_names(&self, names: &[String]) -> Statement<'a> {
        self.lets(names.iter().map(|name| self.ident(name)))
    }

    fn named(&self, value: Expression<'a>, naming: &Naming) -> Expression<'a> {
        let key = match naming {
            Naming::Text(text) => {
                let text = JSStr::from_str_in(text, &self.b);
                PropertyKey::new_static_string_literal(SPAN, text, None, &self.b)
            }
            Naming::Computed(key) => PropertyKey::from(self.reference(key)),
        };
        let object = self.parenthesized(self.object([(key, value)]));
        self.index(object, self.naming_text(naming))
    }

    fn function_named(&self, value: Expression<'a>, naming: &Naming) -> Expression<'a> {
        if anonymous_function(&value) {
            self.named(value, naming)
        } else {
            value
        }
    }

    fn naming_text(&self, naming: &Naming) -> Expression<'a> {
        match naming {
            Naming::Text(text) => self.string(text),
            Naming::Computed(key) => self.reference(key),
        }
    }

    fn fresh(&mut self) -> String {
        self.names.fresh()
    }

    fn temp(&mut self, assembly: &mut Assembly<'a>) -> String {
        let name = self.fresh();
        assembly.temps.push(name.clone());
        name
    }

    fn hidden_field(&mut self, value: Expression<'a>) -> ClassElement<'a> {
        let name = self.fresh();
        self.field(self.private_key(&name), Some(value), false)
    }

    fn converted_key(&mut self, key: PropertyKey<'a>, name: &str) -> Expression<'a> {
        let converted = self.run(Entry::Key, vec![key_expression(key)]);
        self.assign(name, converted)
    }

    fn with_pending(&self, assembly: &mut Assembly<'a>, key: Expression<'a>) -> Expression<'a> {
        if assembly.pending.is_empty() {
            return key;
        }
        let mut items = std::mem::take(&mut assembly.pending);
        items.push(key);
        self.sequence(items)
    }

    fn pending_key(&self, assembly: &mut Assembly<'a>, key: PropertyKey<'a>) -> PropertyKey<'a> {
        PropertyKey::from(self.with_pending(assembly, key_expression(key)))
    }

    fn hosted_key(
        &mut self,
        assembly: &mut Assembly<'a>,
        key: PropertyKey<'a>,
    ) -> (String, PropertyKey<'a>) {
        let name = self.temp(assembly);
        let assigned = self.converted_key(key, &name);
        let key = PropertyKey::from(self.with_pending(assembly, assigned));
        (name, key)
    }

    fn symbol_key(&mut self, assembly: &mut Assembly<'a>) -> (String, PropertyKey<'a>) {
        let name = self.temp(assembly);
        let symbol = self.run(Entry::Symbol, vec![]);
        let assigned = self.assign(&name, symbol);
        let key = PropertyKey::from(self.with_pending(assembly, assigned));
        (name, key)
    }

    fn hoisted_naming(&mut self, key: &mut PropertyKey<'a>) -> Naming {
        if let Some(naming) = literal_naming(key) {
            return naming;
        }
        let name = self.hoist();
        let converted = self.converted_key(key.take_in(&self.b), &name);
        *key = PropertyKey::from(self.parenthesized(converted));
        Naming::Computed(name)
    }

    fn hoist(&mut self) -> String {
        let name = self.fresh();
        let Some(frame) = self.hoisted.last_mut() else {
            unreachable!()
        };
        frame.push(name.clone());
        name
    }

    fn receiver(
        &mut self,
        expression: &mut Expression<'a>,
        assembly: &mut Assembly<'a>,
    ) -> Expression<'a> {
        let object = match expression.get_inner_expression_mut() {
            Expression::StaticMemberExpression(member) => &mut member.object,
            Expression::ComputedMemberExpression(member) => &mut member.object,
            Expression::PrivateFieldExpression(member) => &mut member.object,
            _ => return self.undefined(),
        };
        if matches!(object, Expression::Super(_)) {
            return self.this();
        }
        let name = self.temp(assembly);
        let value = object.take_in(&self.b);
        *object = self.parenthesized(self.assign(&name, value));
        self.reference(&name)
    }

    fn evaluated_decorators(
        &mut self,
        decorators: ArenaVec<'a, Decorator<'a>>,
        assembly: &mut Assembly<'a>,
    ) -> Option<(String, Expression<'a>)> {
        if decorators.is_empty() {
            return None;
        }
        let name = self.temp(assembly);
        let mut items = Vec::new();
        for decorator in decorators {
            let mut expression = decorator.expression;
            let receiver = self.receiver(&mut expression, assembly);
            items.push(expression);
            items.push(receiver);
        }
        let evaluation = self.assign(&name, self.array(items));
        Some((name, evaluation))
    }

    fn pending_decorators(
        &mut self,
        decorators: ArenaVec<'a, Decorator<'a>>,
        assembly: &mut Assembly<'a>,
    ) -> Option<String> {
        let (name, evaluation) = self.evaluated_decorators(decorators, assembly)?;
        assembly.pending.push(evaluation);
        Some(name)
    }

    fn home(&self, r#static: bool) -> Expression<'a> {
        if r#static {
            self.this()
        } else {
            self.prototype(self.this())
        }
    }

    fn access(&self, kind: Kind, name: &str) -> Expression<'a> {
        let mut properties = Vec::new();
        if kind != Kind::Setter {
            let get = self.arrow(
                self.formals(&["o"]),
                ArrowFunctionBody::from(self.private_get(self.reference("o"), name)),
                false,
            );
            properties.push((self.name_key("get"), get));
        }
        if matches!(kind, Kind::Setter | Kind::Field | Kind::Accessor) {
            let set = self.private_set(self.reference("o"), name, self.reference("v"));
            let set = self.arrow(
                self.formals(&["o", "v"]),
                ArrowFunctionBody::FunctionBody(self.function_body([self.statement(set)])),
                false,
            );
            properties.push((self.name_key("set"), set));
        }
        let has = Expression::new_private_in_expression(
            SPAN,
            self.private(name),
            self.reference("o"),
            &self.b,
        );
        let has = self.arrow(self.formals(&["o"]), ArrowFunctionBody::from(has), false);
        properties.push((self.name_key("has"), has));
        self.object(properties)
    }

    fn member_call(
        &mut self,
        assembly: &Assembly<'a>,
        r#static: bool,
        kind: Kind,
        name: Expression<'a>,
        decorators: &str,
    ) -> Expression<'a> {
        let arguments = vec![
            self.reference(&assembly.state),
            self.home(r#static),
            self.string(kind.text()),
            name,
            self.boolean(r#static),
            self.reference(decorators),
        ];
        self.run(Entry::Member, arguments)
    }

    fn hidden_call(
        &mut self,
        assembly: &Assembly<'a>,
        r#static: bool,
        kind: Kind,
        name: &str,
        decorators: &str,
        extraction: &str,
    ) -> Expression<'a> {
        let text = private_text(name);
        let extracted = self.run(
            Entry::Extract,
            vec![
                self.home(r#static),
                self.reference(extraction),
                self.string(kind.text()),
                self.string(&text),
            ],
        );
        self.run(
            Entry::Hidden,
            vec![
                self.reference(&assembly.state),
                self.string(kind.text()),
                self.string(&text),
                self.boolean(r#static),
                self.reference(decorators),
                extracted,
                self.access(kind, name),
            ],
        )
    }

    fn initialized(&mut self, slot: &str, value: Option<Expression<'a>>) -> Expression<'a> {
        let value = value.unwrap_or_else(|| self.undefined());
        self.run(
            Entry::Initialize,
            vec![self.this(), self.reference(slot), value],
        )
    }

    fn extras(&mut self, slot: &str, placement: Placement, assembly: &mut Assembly<'a>) {
        let call = self.run(Entry::Extras, vec![self.this(), self.reference(slot)]);
        if placement == Placement::Static {
            let block = self.static_block([self.statement(call)]);
            assembly.body.push(block);
            return;
        }
        let field = self.hidden_field(call);
        assembly.place(placement, field);
    }

    fn method_element(
        &mut self,
        mut method: ArenaBox<'a, MethodDefinition<'a>>,
        assembly: &mut Assembly<'a>,
    ) {
        let decorators = method.decorators.take_in(&self.b);
        let r#static = method.r#static;
        let kind = match method.kind {
            MethodDefinitionKind::Get => Kind::Getter,
            MethodDefinitionKind::Set => Kind::Setter,
            _ => Kind::Method,
        };
        let evaluated = self.pending_decorators(decorators, assembly);
        let key = method.key.take_in(&self.b);
        let naming = literal_naming(&key);
        let Some(decorators) = evaluated else {
            method.key = match naming {
                Some(_) => key,
                None => self.pending_key(assembly, key),
            };
            assembly.body.push(ClassElement::MethodDefinition(method));
            return;
        };
        if r#static {
            assembly.statics = true;
        } else {
            assembly.instances = true;
        }
        let name = match (key, naming) {
            (PropertyKey::PrivateIdentifier(private), _) => {
                let name = private.name.to_string();
                let (slot, key) = self.symbol_key(assembly);
                let value = self.temp(assembly);
                method.key = key;
                assembly.body.push(ClassElement::MethodDefinition(method));
                let key = self.private_key(&name);
                let delegate = match kind {
                    Kind::Getter => {
                        let call = self.call_with_this(self.reference(&value), []);
                        self.getter(key, r#static, call)
                    }
                    Kind::Setter => self.setter(key, r#static, |parameter| {
                        self.call_with_this(self.reference(&value), [parameter])
                    }),
                    _ => self.getter(key, r#static, self.reference(&value)),
                };
                assembly.body.push(delegate);
                let hidden = self.hidden_call(assembly, r#static, kind, &name, &decorators, &slot);
                let statement = self.statement(self.assign(&value, hidden));
                assembly.groups.members(r#static).push(statement);
                return;
            }
            (key, Some(naming)) => {
                method.key = key;
                self.naming_text(&naming)
            }
            (key, None) => {
                let (slot, key) = self.hosted_key(assembly, key);
                method.key = key;
                self.reference(&slot)
            }
        };
        assembly.body.push(ClassElement::MethodDefinition(method));
        let call = self.member_call(assembly, r#static, kind, name, &decorators);
        assembly.groups.members(r#static).push(self.statement(call));
    }

    fn field_element(
        &mut self,
        mut property: ArenaBox<'a, PropertyDefinition<'a>>,
        assembly: &mut Assembly<'a>,
    ) {
        let decorators = property.decorators.take_in(&self.b);
        let r#static = property.r#static;
        let placement = assembly.placement(r#static);
        let evaluated = self.pending_decorators(decorators, assembly);
        let key = property.key.take_in(&self.b);
        let naming = match literal_naming(&key) {
            Some(naming) => {
                property.key = key;
                naming
            }
            None if placement == Placement::Moved => {
                let slot = self.temp(assembly);
                let assigned = self.converted_key(key, &slot);
                assembly.pending.push(assigned);
                property.key = PropertyKey::from(self.reference(&slot));
                Naming::Computed(slot)
            }
            None if evaluated.is_some() => {
                let (slot, key) = self.hosted_key(assembly, key);
                property.key = key;
                Naming::Computed(slot)
            }
            None => {
                property.key = self.pending_key(assembly, key);
                assembly
                    .body
                    .push(ClassElement::PropertyDefinition(property));
                return;
            }
        };
        let slot = evaluated.map(|decorators| {
            let slot = self.temp(assembly);
            let value = property
                .value
                .take()
                .map(|value| self.function_named(value, &naming));
            property.value = Some(self.initialized(&slot, value));
            let mut arguments = vec![
                self.reference(&assembly.state),
                self.naming_text(&naming),
                self.boolean(r#static),
                self.reference(&decorators),
            ];
            if let Some(private) = property.key.private_name() {
                arguments.push(self.access(Kind::Field, &private));
            }
            let call = self.run(Entry::Field, arguments);
            let statement = self.statement(self.assign(&slot, call));
            assembly.groups.fields(r#static).push(statement);
            slot
        });
        property.r#static = placement == Placement::Static;
        assembly.place(placement, ClassElement::PropertyDefinition(property));
        if let Some(slot) = slot {
            self.extras(&slot, placement, assembly);
        }
    }

    fn storage_methods(
        &self,
        get_key: PropertyKey<'a>,
        set_key: PropertyKey<'a>,
        r#static: bool,
        storage: &str,
    ) -> [ClassElement<'a>; 2] {
        [
            self.getter(get_key, r#static, self.private_get(self.this(), storage)),
            self.setter(set_key, r#static, |value| {
                self.private_set(self.this(), storage, value)
            }),
        ]
    }

    fn accessor_element(
        &mut self,
        mut property: ArenaBox<'a, AccessorProperty<'a>>,
        assembly: &mut Assembly<'a>,
    ) {
        let decorators = property.decorators.take_in(&self.b);
        let r#static = property.r#static;
        let placement = assembly.placement(r#static);
        let storage = self.fresh();
        let evaluated = self.pending_decorators(decorators, assembly);
        let mut key = property.key.take_in(&self.b);
        let decorated = evaluated.map(|decorators| (decorators, self.temp(assembly)));
        let naming = match literal_naming(&key) {
            Some(naming) => naming,
            None => {
                let (name, hosted) = self.hosted_key(assembly, key);
                key = hosted;
                Naming::Computed(name)
            }
        };
        match (&decorated, &key) {
            (Some((decorators, slot)), PropertyKey::PrivateIdentifier(private)) => {
                let name = private.name.to_string();
                let (extraction, get_key) = self.symbol_key(assembly);
                let set_key = PropertyKey::from(self.reference(&extraction));
                assembly
                    .body
                    .extend(self.storage_methods(get_key, set_key, r#static, &storage));
                let get = self.call_with_this(self.property(self.reference(slot), "get"), []);
                assembly
                    .body
                    .push(self.getter(self.private_key(&name), r#static, get));
                assembly
                    .body
                    .push(self.setter(self.private_key(&name), r#static, |value| {
                        let set = self.property(self.reference(slot), "set");
                        self.call_with_this(set, [value])
                    }));
                let kind = Kind::Accessor;
                let hidden =
                    self.hidden_call(assembly, r#static, kind, &name, decorators, &extraction);
                let statement = self.statement(self.assign(slot, hidden));
                assembly.groups.members(r#static).push(statement);
            }
            _ => {
                let set_key = self.twin_key(&key, &naming);
                assembly
                    .body
                    .extend(self.storage_methods(key, set_key, r#static, &storage));
                if let Some((decorators, slot)) = &decorated {
                    let name = self.naming_text(&naming);
                    let call =
                        self.member_call(assembly, r#static, Kind::Accessor, name, decorators);
                    let statement = self.statement(self.assign(slot, call));
                    assembly.groups.members(r#static).push(statement);
                }
            }
        }
        let value = property
            .value
            .take()
            .map(|value| self.function_named(value, &naming));
        let value = match &decorated {
            Some((_, slot)) => Some(self.initialized(slot, value)),
            None => value,
        };
        let field = self.field(
            self.private_key(&storage),
            value,
            placement == Placement::Static,
        );
        assembly.place(placement, field);
        if let Some((_, slot)) = &decorated {
            self.extras(slot, placement, assembly);
        }
    }

    fn twin_key(&self, key: &PropertyKey<'a>, naming: &Naming) -> PropertyKey<'a> {
        match key {
            PropertyKey::StaticIdentifier(identifier) => self.name_key(&identifier.name),
            PropertyKey::StaticStringLiteral(literal) => {
                PropertyKey::new_static_string_literal(SPAN, literal.value, None, &self.b)
            }
            PropertyKey::PrivateIdentifier(private) => self.private_key(&private.name),
            _ => PropertyKey::from(self.naming_text(naming)),
        }
    }

    fn static_block_element(
        &mut self,
        mut block: ArenaBox<'a, StaticBlock<'a>>,
        assembly: &mut Assembly<'a>,
    ) {
        if !assembly.wrap {
            assembly.body.push(ClassElement::StaticBlock(block));
            return;
        }
        let call = self.invoked(block.body.take_in(&self.b), false);
        let field = self.hidden_field(call);
        assembly.moved.push(field);
    }

    fn element(&mut self, element: ClassElement<'a>, assembly: &mut Assembly<'a>) {
        if !at_runtime(&element) {
            assembly.body.push(element);
            return;
        }
        match element {
            ClassElement::MethodDefinition(method)
                if method.kind == MethodDefinitionKind::Constructor =>
            {
                assembly.body.push(ClassElement::MethodDefinition(method));
            }
            ClassElement::MethodDefinition(method) => self.method_element(method, assembly),
            ClassElement::PropertyDefinition(property) => self.field_element(property, assembly),
            ClassElement::AccessorProperty(property) => self.accessor_element(property, assembly),
            ClassElement::StaticBlock(block) => self.static_block_element(block, assembly),
            element @ ClassElement::TSIndexSignature(_) => assembly.body.push(element),
        }
    }

    fn lower_accessors(&mut self, class: &mut Class<'a>) {
        let elements = class.body.body.take_in(&self.b);
        let mut body = ArenaVec::new_in(&self.b);
        for element in elements {
            let ClassElement::AccessorProperty(mut property) = element else {
                body.push(element);
                continue;
            };
            if !runtime_accessor(&property) {
                body.push(ClassElement::AccessorProperty(property));
                continue;
            }
            let r#static = property.r#static;
            let storage = self.fresh();
            let mut key = property.key.take_in(&self.b);
            let naming = self.hoisted_naming(&mut key);
            let set_key = self.twin_key(&key, &naming);
            body.extend(self.storage_methods(key, set_key, r#static, &storage));
            let value = property
                .value
                .take()
                .map(|value| self.function_named(value, &naming));
            body.push(self.field(self.private_key(&storage), value, r#static));
        }
        class.body.body = body;
    }

    fn lower_undecorated(&mut self, class: &mut Class<'a>) -> bool {
        match need(class) {
            Need::Nothing => true,
            Need::Accessors => {
                self.lower_accessors(class);
                true
            }
            Need::Decorators => false,
        }
    }

    fn class_name(&self, binding: &Binding) -> Expression<'a> {
        match binding {
            Binding::Declared(name) => self.string(name),
            Binding::Named(naming) => self.naming_text(naming),
        }
    }

    fn apply_block(
        &mut self,
        assembly: &mut Assembly<'a>,
        binding: &Binding,
        class_decorators: Option<&str>,
    ) -> (Vec<Statement<'a>>, Shape) {
        let mut apply = Vec::new();
        if !assembly.pending.is_empty() {
            let (holder, key) = self.symbol_key(assembly);
            assembly.body.push(self.empty_static_method(key));
            apply.push(self.statement(Expression::new_unary_expression(
                SPAN,
                UnaryOperator::Delete,
                self.index(self.this(), self.reference(&holder)),
                &self.b,
            )));
        }
        let start = self.run(Entry::Start, vec![self.this()]);
        apply.push(self.statement(self.assign(&assembly.state, start)));
        let original = assembly.wrap.then(|| {
            let name = self.temp(assembly);
            apply.push(self.statement(self.assign(&name, self.this())));
            name
        });
        apply.extend(std::mem::take(&mut assembly.groups).into_statements());
        let decorators = match class_decorators {
            Some(decorators) => self.reference(decorators),
            None => self.array([]),
        };
        let arguments = vec![
            self.reference(&assembly.state),
            self.this(),
            decorators,
            self.class_name(binding),
        ];
        let finish = self.run(Entry::Finish, arguments);
        let shape = if class_decorators.is_some() {
            let variable = match binding {
                Binding::Declared(name) => name.clone(),
                Binding::Named(_) => self.temp(assembly),
            };
            let replaced = self.temp(assembly);
            apply.push(self.statement(self.assign(&replaced, finish)));
            if let Binding::Declared(name) = binding {
                apply.push(self.statement(self.assign(name, self.reference(&replaced))));
            }
            match original {
                Some(original) => Shape::Wrapped {
                    variable,
                    replaced,
                    original,
                },
                None => Shape::Reassigned { variable, replaced },
            }
        } else {
            apply.push(self.statement(finish));
            Shape::Kept
        };
        let receiver = |this: &Self| match &shape {
            Shape::Kept => this.this(),
            Shape::Reassigned { replaced, .. } | Shape::Wrapped { replaced, .. } => {
                this.reference(replaced)
            }
        };
        if assembly.statics {
            let call = self.run(
                Entry::Statics,
                vec![receiver(self), self.reference(&assembly.state)],
            );
            apply.push(self.statement(call));
        }
        if matches!(shape, Shape::Reassigned { .. }) {
            let call = self.run(
                Entry::Classes,
                vec![receiver(self), self.reference(&assembly.state)],
            );
            apply.push(self.statement(call));
        }
        (apply, shape)
    }

    fn class_value(&self, mut class: ArenaBox<'a, Class<'a>>, binding: &Binding) -> Expression<'a> {
        class.id = None;
        class.r#type = ClassType::ClassExpression;
        let expression = Expression::ClassExpression(class);
        match binding {
            Binding::Declared(_) => expression,
            Binding::Named(naming) => self.named(expression, naming),
        }
    }

    fn identity_wrapper(
        &mut self,
        assembly: &mut Assembly<'a>,
        class: Expression<'a>,
        variable: &str,
        replaced: &str,
        original: &str,
    ) -> Expression<'a> {
        let key = self.sequence(vec![
            self.assign(variable, class),
            self.assign(variable, self.reference(replaced)),
            self.zero(),
        ]);
        let mut body = ArenaVec::new_in(&self.b);
        body.push(self.empty_static_method(PropertyKey::from(key)));
        body.extend(std::mem::take(&mut assembly.moved));
        let inherit = self.run(
            Entry::Inherit,
            vec![
                self.prototype(Expression::new_new_target(SPAN, &self.b)),
                self.reference(original),
            ],
        );
        let construct = self.call(
            Expression::new_super(SPAN, &self.b),
            [self.reference(replaced)],
        );
        let classes = self.run(
            Entry::Classes,
            vec![self.reference(replaced), self.reference(&assembly.state)],
        );
        body.push(self.method(
            MethodDefinitionKind::Constructor,
            self.name_key("constructor"),
            false,
            &[],
            [
                self.statement(inherit),
                self.statement(construct),
                self.statement(classes),
            ],
        ));
        let identity = self.entry(Entry::Identity);
        let wrapper = Expression::new_class_expression(
            SPAN,
            ClassType::ClassExpression,
            ArenaVec::new_in(&self.b),
            None,
            None,
            Some(ClassHeritage::new(identity, None, &self.b)),
            ArenaVec::new_in(&self.b),
            self.class_body(body),
            false,
            false,
            &self.b,
        );
        Expression::new_new_expression(
            SPAN,
            self.parenthesized(wrapper),
            None,
            ArenaVec::new_in(&self.b),
            &self.b,
        )
    }

    fn lower_decorated(
        &mut self,
        class: &mut ArenaBox<'a, Class<'a>>,
        binding: Binding,
    ) -> Lowered<'a> {
        let class_decorators = class.decorators.take_in(&self.b);
        let elements = class.body.body.take_in(&self.b);
        let wrap = !class_decorators.is_empty() && elements.iter().any(moves_to_wrapper);
        let mut assembly = Assembly::new(self.fresh(), wrap);
        let mut statements = Vec::new();
        let class_decorators = self
            .evaluated_decorators(class_decorators, &mut assembly)
            .map(|(name, evaluation)| {
                statements.push(self.statement(evaluation));
                name
            });
        for element in elements {
            self.element(element, &mut assembly);
        }
        let (apply, shape) = self.apply_block(&mut assembly, &binding, class_decorators.as_deref());
        let mut body = ArenaVec::new_in(&self.b);
        body.push(self.static_block(apply));
        if assembly.instances {
            let call = self.run(
                Entry::Instances,
                vec![self.this(), self.reference(&assembly.state)],
            );
            body.push(self.hidden_field(call));
        }
        body.extend(std::mem::take(&mut assembly.body));
        class.body.body = body;
        let outcome = match shape {
            Shape::Kept => Outcome::Kept,
            Shape::Reassigned { variable, replaced } => {
                let class = self.class_value(class.take_in_box(&self.b), &binding);
                statements.push(self.statement(self.assign(&variable, class)));
                statements.push(self.statement(self.assign(&variable, self.reference(&replaced))));
                Outcome::Variable(variable)
            }
            Shape::Wrapped {
                variable,
                replaced,
                original,
            } => {
                let class = self.class_value(class.take_in_box(&self.b), &binding);
                let wrapper =
                    self.identity_wrapper(&mut assembly, class, &variable, &replaced, &original);
                statements.push(self.statement(self.assign(&variable, wrapper)));
                Outcome::Variable(variable)
            }
        };
        let declared = match (binding, &outcome) {
            (Binding::Declared(name), Outcome::Variable(_)) => Some(name),
            _ => None,
        };
        Lowered {
            temps: assembly.temps,
            declared,
            statements,
            outcome,
        }
    }

    fn lowered(
        &mut self,
        class: &mut ArenaBox<'a, Class<'a>>,
        fallback: Naming,
        merged: bool,
    ) -> Option<(Vec<Statement<'a>>, Outcome)> {
        if self.lower_undecorated(class) {
            return None;
        }
        let binding = binding_of(class, fallback);
        let lowered = self.lower_decorated(class, binding);
        let mut statements = Vec::new();
        if merged {
            let mut temps = lowered.temps;
            temps.extend(lowered.declared);
            statements.push(self.let_names(&temps));
        } else {
            statements.push(self.let_names(&lowered.temps));
            if let Some(name) = &lowered.declared {
                statements.push(self.let_names(std::slice::from_ref(name)));
            }
        }
        statements.extend(lowered.statements);
        Some((statements, lowered.outcome))
    }

    fn class_expression(
        &mut self,
        class: &mut ArenaBox<'a, Class<'a>>,
        naming: Option<Naming>,
    ) -> Option<Expression<'a>> {
        let mut suspends = Suspends::default();
        suspends.visit_class(class);
        let fallback = naming.unwrap_or_else(|| Naming::Text(String::new()));
        let (mut statements, outcome) = self.lowered(class, fallback, true)?;
        let value = match outcome {
            Outcome::Kept => Expression::ClassExpression(class.take_in_box(&self.b)),
            Outcome::Variable(name) => self.reference(&name),
        };
        statements.push(self.returned(value));
        if suspends.yields {
            let mut function = self.function(&[], statements);
            function.generator = true;
            function.r#async = suspends.awaits;
            let function = Expression::FunctionExpression(function);
            let apply = self.call(
                self.property(self.parenthesized(function), "apply"),
                [self.this(), self.reference("arguments")],
            );
            return Some(Expression::new_yield_expression(
                SPAN,
                true,
                Some(apply),
                &self.b,
            ));
        }
        let call = self.invoked(statements, suspends.awaits);
        if suspends.awaits {
            return Some(Expression::new_await_expression(SPAN, call, &self.b));
        }
        Some(call)
    }

    fn lower_statement(&mut self, statement: Statement<'a>) -> Vec<Statement<'a>> {
        match statement {
            Statement::ClassDeclaration(mut class) => {
                let Some((mut statements, outcome)) =
                    self.lowered(&mut class, Naming::Text(String::new()), false)
                else {
                    return vec![Statement::ClassDeclaration(class)];
                };
                if let Outcome::Kept = outcome {
                    statements.push(Statement::ClassDeclaration(class));
                }
                statements
            }
            Statement::ExportDeclaration(mut export) => {
                let lowered = match &mut export.declaration {
                    Declaration::ClassDeclaration(class) => {
                        self.lowered(class, Naming::Text(String::new()), false)
                    }
                    _ => None,
                };
                let Some((mut statements, outcome)) = lowered else {
                    return vec![Statement::ExportDeclaration(export)];
                };
                match outcome {
                    Outcome::Kept => statements.push(Statement::ExportDeclaration(export)),
                    Outcome::Variable(name) => statements.push(self.exports([(&*name, &*name)])),
                }
                statements
            }
            Statement::ExportDefaultDeclaration(mut export) => {
                let lowered = match &mut export.declaration {
                    ExportDefaultDeclarationKind::ClassDeclaration(class) => {
                        self.lowered(class, Naming::Text(String::from("default")), true)
                    }
                    _ => None,
                };
                let Some((mut statements, outcome)) = lowered else {
                    return vec![Statement::ExportDefaultDeclaration(export)];
                };
                match outcome {
                    Outcome::Kept => statements.push(Statement::ExportDefaultDeclaration(export)),
                    Outcome::Variable(name) => statements.push(self.exports([(&*name, "default")])),
                }
                statements
            }
            statement => vec![statement],
        }
    }

    fn register_naming(&mut self, value: &Expression<'a>, naming: Naming) {
        if named_anonymous_class(value) {
            self.namings
                .insert(value.get_inner_expression().address(), naming);
        }
    }
}

impl<'a> VisitMut<'a> for Lowering<'a, '_> {
    fn visit_statements(&mut self, statements: &mut ArenaVec<'a, Statement<'a>>) {
        let old = statements.take_in(&self.b);
        let mut new = ArenaVec::new_in(&self.b);
        for mut statement in old {
            self.hoisted.push(Vec::new());
            self.visit_statement(&mut statement);
            let lowered = self.lower_statement(statement);
            let Some(hoisted) = self.hoisted.pop() else {
                unreachable!()
            };
            if !hoisted.is_empty() {
                new.push(self.let_names(&hoisted));
            }
            new.extend(lowered);
        }
        *statements = new;
    }

    fn visit_expression(&mut self, expression: &mut Expression<'a>) {
        let naming = self.namings.remove(&expression.address());
        walk_mut::walk_expression(self, expression);
        if let Expression::ClassExpression(class) = expression
            && let Some(lowered) = self.class_expression(class, naming)
        {
            *expression = lowered;
        }
    }

    fn visit_variable_declarator(&mut self, declarator: &mut VariableDeclarator<'a>) {
        if let (BindingPattern::BindingIdentifier(id), Some(init)) =
            (&declarator.id, &declarator.init)
        {
            self.register_naming(init, Naming::Text(id.name.to_string()));
        }
        walk_mut::walk_variable_declarator(self, declarator);
    }

    fn visit_assignment_expression(&mut self, expression: &mut AssignmentExpression<'a>) {
        let names = matches!(
            expression.operator,
            AssignmentOperator::Assign
                | AssignmentOperator::LogicalAnd
                | AssignmentOperator::LogicalOr
                | AssignmentOperator::LogicalNullish
        );
        if let (true, AssignmentTarget::AssignmentTargetIdentifier(id)) = (names, &expression.left)
        {
            self.register_naming(&expression.right, Naming::Text(id.name.to_string()));
        }
        walk_mut::walk_assignment_expression(self, expression);
    }

    fn visit_assignment_target_with_default(
        &mut self,
        target: &mut AssignmentTargetWithDefault<'a>,
    ) {
        if let AssignmentTarget::AssignmentTargetIdentifier(id) = &target.binding {
            self.register_naming(&target.init, Naming::Text(id.name.to_string()));
        }
        walk_mut::walk_assignment_target_with_default(self, target);
    }

    fn visit_assignment_pattern(&mut self, pattern: &mut AssignmentPattern<'a>) {
        if let BindingPattern::BindingIdentifier(id) = &pattern.left {
            self.register_naming(&pattern.right, Naming::Text(id.name.to_string()));
        }
        walk_mut::walk_assignment_pattern(self, pattern);
    }

    fn visit_formal_parameter(&mut self, parameter: &mut FormalParameter<'a>) {
        if let (BindingPattern::BindingIdentifier(id), Some(initializer)) =
            (&parameter.pattern, &parameter.initializer)
        {
            self.register_naming(initializer, Naming::Text(id.name.to_string()));
        }
        walk_mut::walk_formal_parameter(self, parameter);
    }

    fn visit_object_property(&mut self, property: &mut ObjectProperty<'a>) {
        if !property.shorthand
            && !property.key.is_specific_literal_name("__proto__")
            && named_anonymous_class(&property.value)
        {
            let naming = self.hoisted_naming(&mut property.key);
            self.register_naming(&property.value, naming);
        }
        walk_mut::walk_object_property(self, property);
    }

    fn visit_property_definition(&mut self, property: &mut PropertyDefinition<'a>) {
        if let Some(value) = &property.value
            && named_anonymous_class(value)
        {
            let naming = self.hoisted_naming(&mut property.key);
            self.register_naming(value, naming);
        }
        walk_mut::walk_property_definition(self, property);
    }

    fn visit_export_default_declaration(&mut self, declaration: &mut ExportDefaultDeclaration<'a>) {
        if let Some(expression) = declaration.declaration.as_expression() {
            self.register_naming(expression, Naming::Text(String::from("default")));
        }
        walk_mut::walk_export_default_declaration(self, declaration);
    }
}
