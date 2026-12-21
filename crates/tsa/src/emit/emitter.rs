use std::{cmp::Reverse, collections::HashMap};

use oxc_allocator::{Allocator, CloneIn, GetAllocator, TakeIn, Vec as ArenaVec};
use oxc_ast::{
    ast::{
        ArrayExpressionElement, ArrowFunctionBody, AssignmentOperator, AssignmentTarget,
        BigIntLiteral, BindingIdentifier, BindingPattern, BlockStatement, BooleanLiteral,
        ClassElement, Expression, FunctionBody, IdentifierName, IdentifierReference,
        LabelIdentifier, LogicalOperator, MethodDefinitionKind, NullLiteral, NumericLiteral,
        ObjectProperty, PrivateIdentifier, Program, PropertyKey, RegExpLiteral,
        SimpleAssignmentTarget, SpreadElement, Statement, StaticBlock, StringLiteral, Super,
        TSSatisfiesExpression, TSType, TemplateElement, ThisExpression, VariableDeclarationKind,
    },
    builder::AstBuilder,
};
use oxc_ast_visit::{VisitMut, walk_mut};
use oxc_parser::tsa::{TsaHole, TsaHoleContent, TsaOutput};
use oxc_semantic::{ReferenceId, SemanticBuilder};
use oxc_span::{GetSpan, SPAN, Span};
use oxc_str::Ident;

use super::PLACEHOLDER;
use crate::{
    build::Build,
    derive,
    json::{Id, Json},
    lower::{Lower, Lowerer},
    serialize::Failure,
    shadow::{self, Checks, Identities, Level},
};

#[derive(Clone, Copy)]
enum Holder {
    Instance,
    Class,
    Constructed,
}

enum Slot<'s, 'a> {
    Statements(&'s mut ArenaVec<'a, Statement<'a>>),
    Value(&'s mut Option<Expression<'a>>),
}

fn runtime_slot<'s, 'a>(element: &'s mut ClassElement<'a>) -> Option<(Holder, Slot<'s, 'a>)> {
    let holder = |r#static: bool| {
        if r#static {
            Holder::Class
        } else {
            Holder::Instance
        }
    };
    Some(match element {
        ClassElement::MethodDefinition(method) => {
            let holder = match method.kind {
                MethodDefinitionKind::Constructor => Holder::Constructed,
                _ => holder(method.r#static),
            };
            let body = method.value.body.as_mut()?;
            (holder, Slot::Statements(&mut body.statements))
        }
        ClassElement::StaticBlock(block) => (Holder::Class, Slot::Statements(&mut block.body)),
        ClassElement::PropertyDefinition(property) => {
            (holder(property.r#static), Slot::Value(&mut property.value))
        }
        ClassElement::AccessorProperty(accessor) => {
            (holder(accessor.r#static), Slot::Value(&mut accessor.value))
        }
        ClassElement::TSIndexSignature(_) => return None,
    })
}

pub(super) struct MemberFrame {
    body: Span,
    used: Option<Span>,
}

pub(super) struct Capture<'a> {
    name: Ident<'a>,
    annotation: TSType<'a>,
    span: Span,
    read: Option<String>,
}

pub(super) struct Readable<'a> {
    name: Ident<'a>,
    span: Span,
    read: String,
}

type CaptureResponse<'a> = (Ident<'a>, TSType<'a>, Option<String>);

enum Value<'a> {
    Plain(Expression<'a>),
    Spread(Expression<'a>),
}

enum Temp<'a> {
    Declared(Ident<'a>),
    Parameter(Ident<'a>),
}

impl<'a> Temp<'a> {
    fn name(&self) -> Ident<'a> {
        match *self {
            Self::Declared(name) | Self::Parameter(name) => name,
        }
    }
}

#[derive(Default)]
struct Holes<'a, 't> {
    values: Vec<Value<'a>>,
    arguments: shadow::Arguments<'a>,
    bindings: Vec<(&'t str, Span)>,
}

pub(super) struct Emitter<'a, 'j, 't> {
    pub(super) b: &'t AstBuilder<'a>,
    pub(super) json: &'j Json,
    pub(super) levels: &'t [Level<'t>],
    pub(super) identities: &'t Identities,
    pub(super) checks: Checks,
    pub(super) check: bool,
    pub(super) tsa: &'t TsaOutput<'a>,
    pub(super) constructs: HashMap<Span, usize>,
    pub(super) owned: &'t [Vec<usize>],
    pub(super) prefix: &'t str,
    pub(super) temps: Vec<Ident<'a>>,
    pub(super) counts: Vec<usize>,
    pub(super) responses: HashMap<Span, Id>,
    pub(super) operations: Ident<'a>,
    pub(super) key: Ident<'a>,
    pub(super) key_used: bool,
    pub(super) types: Ident<'a>,
    pub(super) members: Vec<MemberFrame>,
    pub(super) captures: Vec<Vec<Capture<'a>>>,
    pub(super) readable: Vec<Readable<'a>>,
    pub(super) failures: Vec<Failure>,
    pub(super) unreadable: bool,
}

pub(super) fn owned_holes(tsa: &TsaOutput<'_>) -> Vec<Vec<usize>> {
    let mut owned = vec![Vec::new(); tsa.constructs.len()];
    for (index, hole) in tsa.holes.iter().enumerate() {
        let owner = tsa
            .constructs
            .iter()
            .enumerate()
            .filter(|(_, construct)| construct.atom.contains_inclusive(hole.span))
            .min_by_key(|(_, construct)| construct.atom.size());
        if let Some((construct, _)) = owner {
            owned[construct].push(index);
        }
    }
    for holes in &mut owned {
        holes.sort_by_key(|&hole| tsa.holes[hole].span.start);
    }
    owned
}

struct Spans<'b> {
    span: Span,
    bindings: &'b [(&'b str, Span)],
}

impl Spans<'_> {
    fn leaf(&self, span: &mut Span) {
        if *span == SPAN {
            *span = self.span;
        }
    }

    fn binding(&self, name: &str) -> Option<Span> {
        self.bindings
            .iter()
            .find(|&&(known, _)| known == name)
            .map(|&(_, span)| span)
    }
}

macro_rules! leaf_spans {
    ($($visit:ident: $node:ty),* $(,)?) => {
        $(
            fn $visit(&mut self, node: &mut $node) {
                if let Some(spans) = &self.spans {
                    spans.leaf(&mut node.span);
                }
            }
        )*
    };
}

enum Reserved {
    Hole(usize),
    Subject,
    Runtime,
    Types,
}

struct Substitute<'a, 'b> {
    allocator: &'a Allocator,
    checks: &'b mut Checks,
    prefix: &'b str,
    types: Ident<'a>,
    values: &'b [Expression<'a>],
    subject: Option<Expression<'a>>,
    operations: Option<Expression<'a>>,
    operations_used: bool,
    spans: Option<Spans<'b>>,
}

impl Substitute<'_, '_> {
    fn reserved(&self, name: &str) -> Option<Reserved> {
        match name.strip_prefix(self.prefix)? {
            "subject" => Some(Reserved::Subject),
            "runtime" => Some(Reserved::Runtime),
            "types" => Some(Reserved::Types),
            suffix => suffix.parse().ok().map(Reserved::Hole),
        }
    }
}

impl<'a> VisitMut<'a> for Substitute<'a, '_> {
    leaf_spans! {
        visit_binding_identifier: BindingIdentifier<'a>,
        visit_identifier_name: IdentifierName<'a>,
        visit_label_identifier: LabelIdentifier<'a>,
        visit_private_identifier: PrivateIdentifier<'a>,
        visit_string_literal: StringLiteral<'a>,
        visit_big_int_literal: BigIntLiteral<'a>,
        visit_template_element: TemplateElement<'a>,
        visit_reg_exp_literal: RegExpLiteral<'a>,
        visit_numeric_literal: NumericLiteral,
        visit_this_expression: ThisExpression,
        visit_super: Super,
        visit_boolean_literal: BooleanLiteral,
        visit_null_literal: NullLiteral,
    }

    fn visit_simple_assignment_target(&mut self, target: &mut SimpleAssignmentTarget<'a>) {
        if let SimpleAssignmentTarget::AssignmentTargetIdentifier(identifier) = target
            && identifier.span == SPAN
            && let Some(span) = self
                .spans
                .as_ref()
                .and_then(|spans| spans.binding(&identifier.name))
        {
            identifier.span = span;
        }
        walk_mut::walk_simple_assignment_target(self, target);
    }

    fn visit_object_property(&mut self, property: &mut ObjectProperty<'a>) {
        let value = match &property.value {
            Expression::TSSatisfiesExpression(satisfies) => &satisfies.expression,
            value => value,
        };
        let hole = match value {
            Expression::Identifier(identifier) if !property.shorthand => {
                match self.reserved(&identifier.name) {
                    Some(Reserved::Hole(index)) => self.values.get(index).map(GetSpan::span),
                    _ => None,
                }
            }
            _ => None,
        };
        walk_mut::walk_object_property(self, property);
        if let Some(span) = hole
            && let PropertyKey::StaticIdentifier(key) = &mut property.key
        {
            key.span = span;
        }
    }

    fn visit_identifier_reference(&mut self, identifier: &mut IdentifierReference<'a>) {
        if let Some(spans) = &self.spans {
            spans.leaf(&mut identifier.span);
        }
        if let Some(Reserved::Types) = self.reserved(&identifier.name) {
            identifier.name = self.types;
        }
    }

    fn visit_ts_satisfies_expression(&mut self, expression: &mut TSSatisfiesExpression<'a>) {
        walk_mut::walk_ts_satisfies_expression(self, expression);
        let span = expression.expression.span();
        if span != SPAN {
            expression.span = span;
        } else if let Some(spans) = &self.spans {
            spans.leaf(&mut expression.span);
        }
    }

    fn visit_expression(&mut self, expression: &mut Expression<'a>) {
        if let Expression::Identifier(identifier) = expression
            && let Some(reserved) = self.reserved(&identifier.name)
        {
            let value = match reserved {
                Reserved::Hole(index) => self.values.get(index),
                Reserved::Subject => self.subject.as_ref(),
                Reserved::Runtime => {
                    self.operations_used |= self.operations.is_some();
                    self.operations.as_ref()
                }
                Reserved::Types => None,
            };
            if let Some(value) = value {
                *expression = self.checks.duplicate(value, self.allocator);
                return;
            }
        }
        walk_mut::walk_expression(self, expression);
    }
}

impl<'a> Value<'a> {
    fn expression(self) -> Expression<'a> {
        match self {
            Self::Plain(expression) | Self::Spread(expression) => expression,
        }
    }
}

impl<'a, 't> Emitter<'a, '_, 't> {
    fn transformed(&mut self, expression: &Expression<'a>) -> Expression<'a> {
        let mut copy = expression.clone_in(self.b.allocator());
        self.visit_expression(&mut copy);
        copy
    }

    fn lowered<T: Lower<'a>>(&mut self, id: Id) -> Option<T> {
        let lowered = T::lower(&Lowerer::new(self.b.allocator(), self.json), id);
        self.unreadable |= lowered.is_none();
        lowered
    }

    fn register(&mut self, capture: Capture<'a>) -> bool {
        let Some(frame) = self.captures.last_mut() else {
            return true;
        };
        if frame.iter().any(|known| known.name == capture.name) {
            return false;
        }
        frame.push(capture);
        true
    }

    fn holes(&mut self, index: usize) -> Holes<'a, 't> {
        let tsa = self.tsa;
        let owned = self.owned;
        let mut holes = Holes::default();
        for &hole in &owned[index] {
            let hole = &tsa.holes[hole];
            let label = hole
                .label
                .as_ref()
                .map(|label| Expression::new_identifier(label.span, label.name, self.b));
            match &hole.content {
                TsaHoleContent::Expression(expression) => {
                    let value = self.transformed(expression);
                    if hole.string {
                        let copy = self.checks.duplicate(&value, self.b.allocator());
                        holes.arguments.specifiers.insert(hole.span, copy);
                    }
                    if let Some(label) = label {
                        holes.arguments.labels.insert(hole.span, label);
                    }
                    holes.values.push(Value::Plain(value));
                }
                TsaHoleContent::Spread(expression) => {
                    holes
                        .values
                        .push(Value::Spread(self.transformed(expression)));
                }
                TsaHoleContent::Capture(_, binding) | TsaHoleContent::SpreadCapture(_, binding) => {
                    let name = binding.name.as_str();
                    if holes.bindings.iter().any(|&(known, _)| known == name) {
                        self.failures.push(Failure::DuplicateCapture(binding.span));
                    } else {
                        holes.bindings.push((name, binding.span));
                    }
                }
                TsaHoleContent::Wildcard => holes.values.extend(label.map(Value::Plain)),
                TsaHoleContent::Rest => {}
            }
        }
        holes
    }

    fn untranslated(
        &mut self,
        subject: Option<Expression<'a>>,
        holes: Holes<'a, '_>,
        condition: bool,
    ) -> Expression<'a> {
        if condition {
            for &(name, span) in &holes.bindings {
                let annotation = self.b.any_type();
                let name = self.b.ident(name);
                self.register(Capture {
                    name,
                    annotation,
                    span,
                    read: None,
                });
            }
        }
        let b = self.b;
        let elements = subject.map(ArrayExpressionElement::from).into_iter().chain(
            holes.values.into_iter().map(|value| match value {
                Value::Plain(value) => ArrayExpressionElement::from(value),
                Value::Spread(value) => {
                    ArrayExpressionElement::SpreadElement(SpreadElement::boxed(SPAN, value, b))
                }
            }),
        );
        Expression::new_array_expression(SPAN, ArenaVec::from_iter_in(elements, b), b)
    }

    fn temp(&mut self) -> Temp<'a> {
        let Some(count) = self.counts.last_mut() else {
            return Temp::Parameter(self.temp_name(0));
        };
        *count += 1;
        let index = *count - 1;
        Temp::Declared(self.temp_name(index))
    }

    fn temp_name(&mut self, index: usize) -> Ident<'a> {
        while self.temps.len() <= index {
            let name = self.checks.names.fresh();
            self.temps.push(self.b.ident(&name));
        }
        self.temps[index]
    }

    fn scoped(&mut self, walk: impl FnOnce(&mut Self)) -> Option<Statement<'a>> {
        self.counts.push(0);
        walk(self);
        let count = self.counts.pop().filter(|&count| count > 0)?;
        Some(self.b.lets(self.temps[..count].iter().copied()))
    }

    fn bind_subject(
        &self,
        span: Span,
        temp: Temp<'a>,
        code: Expression<'a>,
        subject: Expression<'a>,
    ) -> Expression<'a> {
        let b = self.b;
        match temp {
            Temp::Parameter(name) => b.applied(b.parameter(name, span), code, subject),
            Temp::Declared(name) => {
                let target = AssignmentTarget::AssignmentTargetIdentifier(
                    IdentifierReference::boxed(span, name, b),
                );
                let assignment = Expression::new_assignment_expression(
                    SPAN,
                    AssignmentOperator::Assign,
                    target,
                    subject,
                    b,
                );
                b.sequence(vec![assignment, code])
            }
        }
    }

    fn response(&mut self, response: Id) -> Option<(Expression<'a>, Vec<CaptureResponse<'a>>)> {
        let json = self.json;
        let code = self.lowered::<Expression>(json.field(response, "code")?)?;
        let captures = json
            .items(json.field(response, "captures")?)?
            .iter()
            .map(|&capture| {
                Some((
                    self.b.ident(json.string_field(capture, "name")?),
                    self.lowered::<TSType>(json.field(capture, "type")?)?,
                    json.string_field(capture, "read").map(str::to_owned),
                ))
            })
            .collect::<Option<_>>()?;
        Some((code, captures))
    }

    fn site(&mut self, index: usize, condition: bool) -> Option<Expression<'a>> {
        let construct = &self.tsa.constructs[index];
        let span = construct.span;
        let mut holes = self.holes(index);
        let subject = construct
            .subject
            .as_ref()
            .map(|subject| self.transformed(subject));
        let Some(&response) = self.responses.get(&span) else {
            return Some(self.untranslated(subject, holes, condition));
        };
        let Some((mut code, captures)) = self.response(response) else {
            self.unreadable = true;
            return None;
        };
        let subject = subject.map(|value| (self.temp(), value));
        let values: Vec<Expression<'a>> = holes.values.into_iter().map(Value::expression).collect();
        let reference = subject
            .as_ref()
            .map(|(temp, _)| Expression::new_identifier(span, temp.name(), self.b));
        let operations = self.operations_reference(span);
        let spans = Spans {
            span,
            bindings: &holes.bindings,
        };
        let mut substitute = self.substitute(&values, reference, operations, Some(spans));
        substitute.visit_expression(&mut code);
        if substitute.operations_used {
            self.use_operations(span);
        }
        if !captures.is_empty() && !condition {
            self.failures.push(Failure::CapturePlacement(span));
        }
        if captures.iter().any(|(_, _, read)| read.is_some()) {
            self.use_operations(span);
        }
        for (name, mut annotation, read) in captures {
            self.substitute(&[], None, None, None)
                .visit_ts_type(&mut annotation);
            let binding = holes
                .bindings
                .iter()
                .find(|&&(known, _)| known == name.as_str())
                .map_or(span, |&(_, binding)| binding);
            let registered = self.register(Capture {
                name,
                annotation,
                span: binding,
                read,
            });
            if !registered {
                self.failures.push(Failure::DuplicateCapture(binding));
            }
        }
        Some(match subject {
            Some((temp, value)) => self.bind_subject(span, temp, code, value),
            None => self.guarded(index, code, &mut holes.arguments),
        })
    }

    fn subject_of(&self, index: usize) -> Option<shadow::Quote<'t>> {
        let tsa = self.tsa;
        let holes: Vec<&TsaHole<'t>> = self.owned[index]
            .iter()
            .map(|&hole| &tsa.holes[hole])
            .collect();
        shadow::quote(tsa, index, &holes)
    }

    fn guarded(
        &mut self,
        index: usize,
        code: Expression<'a>,
        arguments: &mut shadow::Arguments<'a>,
    ) -> Expression<'a> {
        if !self.check {
            return code;
        }
        let tsa = self.tsa;
        let span = tsa.constructs[index].span;
        let mut outer: Vec<usize> = (0..tsa.constructs.len())
            .filter(|&other| {
                let quote = &tsa.constructs[other];
                other != index
                    && quote.subject.is_none()
                    && self.responses.contains_key(&quote.span)
                    && self.owned[other]
                        .iter()
                        .any(|&hole| tsa.holes[hole].span.contains_inclusive(span))
            })
            .collect();
        outer.sort_by_key(|&other| Reverse(tsa.constructs[other].span.size()));
        let outers: Vec<shadow::Quote<'_>> = outer
            .into_iter()
            .map(|other| self.subject_of(other))
            .collect::<Option<_>>()
            .unwrap_or_default();
        let Some(subject) = self.subject_of(index) else {
            return code;
        };
        let levels = shadow::enclosing_levels(self.levels, span, None);
        let guard = shadow::guard(
            self.b.allocator(),
            self.tsa,
            shadow::Around {
                levels: &levels,
                outers: &outers,
            },
            &subject,
            self.identities,
            &mut self.checks,
            arguments,
        );
        match guard {
            Some(guard) => {
                Expression::new_logical_expression(SPAN, guard, LogicalOperator::Or, code, self.b)
            }
            None => code,
        }
    }

    fn substitute<'s>(
        &'s mut self,
        values: &'s [Expression<'a>],
        subject: Option<Expression<'a>>,
        operations: Option<Expression<'a>>,
        spans: Option<Spans<'s>>,
    ) -> Substitute<'a, 's> {
        Substitute {
            allocator: self.b.allocator(),
            types: self.types,
            prefix: self.prefix,
            values,
            subject,
            operations,
            operations_used: false,
            checks: &mut self.checks,
            spans,
        }
    }

    fn keyed(&self, object: Expression<'a>) -> Expression<'a> {
        let key = Expression::new_identifier(SPAN, self.key, self.b);
        Expression::new_computed_member_expression(SPAN, object, key, false, self.b)
    }

    fn frame(&self, span: Span) -> Option<usize> {
        self.members
            .iter()
            .rposition(|frame| frame.body.contains_inclusive(span))
    }

    fn operations_reference(&self, span: Span) -> Option<Expression<'a>> {
        self.frame(span)?;
        Some(Expression::new_identifier(span, self.operations, self.b))
    }

    fn use_operations(&mut self, span: Span) {
        if let Some(index) = self.frame(span) {
            let frame = &mut self.members[index];
            frame.used =
                Some(frame.used.map_or(
                    span,
                    |used| {
                        if span.start < used.start { span } else { used }
                    },
                ));
            self.key_used = true;
        }
    }

    fn holder(&self, holder: Holder, used: Span) -> Expression<'a> {
        let b = self.b;
        match holder {
            Holder::Instance => Expression::new_this_expression(used, b),
            Holder::Class => b.prototype(Expression::new_this_expression(used, b)),
            Holder::Constructed => b.prototype(Expression::new_new_target(used, b)),
        }
    }

    fn operations_declaration(&self, holder: Holder, used: Span) -> Statement<'a> {
        Statement::VariableDeclaration(self.b.variable(
            VariableDeclarationKind::Const,
            self.b.binding(self.operations),
            None,
            Some(self.keyed(self.holder(holder, used))),
        ))
    }

    fn operations_bound(
        &self,
        value: Expression<'a>,
        holder: Holder,
        used: Span,
    ) -> Expression<'a> {
        let parameter = self.b.parameter(self.operations, SPAN);
        self.b
            .applied(parameter, value, self.keyed(self.holder(holder, used)))
    }

    fn construct_at(&self, expression: &Expression<'a>) -> Option<usize> {
        match expression {
            Expression::Identifier(identifier) if identifier.name.as_str() == PLACEHOLDER => {
                self.constructs.get(&identifier.span).copied()
            }
            _ => None,
        }
    }

    fn replace_construct(&mut self, expression: &mut Expression<'a>, condition: bool) -> bool {
        let Some(index) = self.construct_at(expression) else {
            return false;
        };
        if let Some(site) = self.site(index, condition) {
            *expression = site;
        }
        true
    }

    fn visit_condition(&mut self, expression: &mut Expression<'a>) {
        match expression {
            Expression::ParenthesizedExpression(inner) => {
                self.visit_condition(&mut inner.expression);
            }
            Expression::LogicalExpression(logical) if logical.operator == LogicalOperator::And => {
                self.visit_condition(&mut logical.left);
                self.visit_condition(&mut logical.right);
            }
            _ => {
                if !self.replace_construct(expression, true) {
                    self.visit_expression(expression);
                }
            }
        }
    }
}

impl<'a> VisitMut<'a> for Emitter<'a, '_, '_> {
    fn visit_expression(&mut self, expression: &mut Expression<'a>) {
        if self.replace_construct(expression, false) {
            return;
        }
        walk_mut::walk_expression(self, expression);
    }

    fn visit_class_element(&mut self, element: &mut ClassElement<'a>) {
        let Some(body) = derive::member_region(element) else {
            walk_mut::walk_class_element(self, element);
            return;
        };
        self.members.push(MemberFrame { body, used: None });
        walk_mut::walk_class_element(self, element);
        let Some(used) = self.members.pop().and_then(|frame| frame.used) else {
            return;
        };
        match runtime_slot(element) {
            Some((holder, Slot::Statements(statements))) => {
                statements.insert(0, self.operations_declaration(holder, used));
            }
            Some((holder, Slot::Value(value))) => {
                *value = value
                    .take()
                    .map(|value| self.operations_bound(value, holder, used));
            }
            None => {}
        }
    }

    fn visit_function_body(&mut self, body: &mut FunctionBody<'a>) {
        if let Some(declaration) =
            self.scoped(|emitter| walk_mut::walk_function_body(emitter, body))
        {
            body.statements.insert(0, declaration);
        }
    }

    fn visit_block_statement(&mut self, block: &mut BlockStatement<'a>) {
        if let Some(declaration) =
            self.scoped(|emitter| walk_mut::walk_block_statement(emitter, block))
        {
            block.body.insert(0, declaration);
        }
    }

    fn visit_static_block(&mut self, block: &mut StaticBlock<'a>) {
        if let Some(declaration) =
            self.scoped(|emitter| walk_mut::walk_static_block(emitter, block))
        {
            block.body.insert(0, declaration);
        }
    }

    fn visit_arrow_function_body(&mut self, body: &mut ArrowFunctionBody<'a>) {
        if matches!(body, ArrowFunctionBody::FunctionBody(_)) {
            walk_mut::walk_arrow_function_body(self, body);
            return;
        }
        if let Some(declaration) =
            self.scoped(|emitter| walk_mut::walk_arrow_function_body(emitter, body))
        {
            self.b.block_body(body).insert(0, declaration);
        }
    }

    fn visit_statement(&mut self, statement: &mut Statement<'a>) {
        let Statement::IfStatement(branch) = statement else {
            walk_mut::walk_statement(self, statement);
            return;
        };
        self.captures.push(Vec::new());
        self.visit_condition(&mut branch.test);
        self.visit_statement(&mut branch.consequent);
        if let Some(alternate) = &mut branch.alternate {
            self.visit_statement(alternate);
        }
        let Some(captures) = self.captures.pop().filter(|captures| !captures.is_empty()) else {
            return;
        };
        for capture in &captures {
            if let Some(read) = &capture.read {
                self.readable.push(Readable {
                    name: capture.name,
                    span: capture.span,
                    read: read.clone(),
                });
            }
        }
        let b = self.b;
        let declarations = captures.into_iter().map(|capture| {
            let pattern = BindingPattern::new_binding_identifier(capture.span, capture.name, b);
            let mut declaration = b.variable(
                VariableDeclarationKind::Let,
                pattern,
                Some(capture.annotation),
                None,
            );
            declaration.declarations[0].definite = true;
            Statement::VariableDeclaration(declaration)
        });
        let mut statements = ArenaVec::from_iter_in(declarations, b);
        statements.push(statement.take_in(b));
        *statement = Statement::new_block_statement(SPAN, statements, b);
    }
}

pub(super) struct Field {
    code: Id,
    next: Option<String>,
}

#[derive(Default)]
pub(super) struct Fields(HashMap<String, HashMap<String, Field>>);

impl Fields {
    pub(super) fn parse(json: &Json, root: Id) -> Option<Self> {
        let Some(table) = json.field(root, "reads") else {
            return Some(Self::default());
        };
        let mut kinds = HashMap::new();
        for (key, fields) in json.fields(table)? {
            let mut entries = HashMap::new();
            for (field, entry) in json.fields(*fields)? {
                let next = json.field(*entry, "next")?;
                let next = if json.is_null(next) {
                    None
                } else {
                    Some(json.string(next)?.to_owned())
                };
                entries.insert(
                    field.clone(),
                    Field {
                        code: json.field(*entry, "code")?,
                        next,
                    },
                );
            }
            kinds.insert(key.clone(), entries);
        }
        Some(Self(kinds))
    }

    fn field(&self, key: &str, field: &str) -> Option<&Field> {
        self.0.get(key)?.get(field)
    }
}

struct Reads<'e, 'a, 'j, 't> {
    emitter: &'e mut Emitter<'a, 'j, 't>,
    fields: &'e Fields,
    references: HashMap<ReferenceId, String>,
}

impl<'a> Reads<'_, 'a, '_, '_> {
    fn key(&self, expression: &Expression<'a>) -> Option<String> {
        match expression {
            Expression::Identifier(identifier) => self
                .references
                .get(&identifier.reference_id.get()?)
                .cloned(),
            Expression::StaticMemberExpression(member) if !member.optional => {
                let key = self.key(&member.object)?;
                self.fields
                    .field(&key, member.property.name.as_str())?
                    .next
                    .clone()
            }
            Expression::ParenthesizedExpression(parenthesized) => {
                self.key(&parenthesized.expression)
            }
            _ => None,
        }
    }
}

impl<'a> VisitMut<'a> for Reads<'_, 'a, '_, '_> {
    fn visit_expression(&mut self, expression: &mut Expression<'a>) {
        let Expression::StaticMemberExpression(member) = expression else {
            walk_mut::walk_expression(self, expression);
            return;
        };
        let code = if member.optional {
            None
        } else {
            self.key(&member.object).and_then(|key| {
                self.fields
                    .field(&key, member.property.name.as_str())
                    .map(|field| field.code)
            })
        };
        let Some(code) = code else {
            walk_mut::walk_expression(self, expression);
            return;
        };
        self.visit_expression(&mut member.object);
        let span = member.span;
        let object = member.object.take_in(self.emitter.b);
        if let Some(read) = self.emitter.read(code, object, span) {
            *expression = read;
        }
    }
}

impl<'a> Emitter<'a, '_, '_> {
    fn read(&mut self, code: Id, object: Expression<'a>, span: Span) -> Option<Expression<'a>> {
        let mut code = self.lowered::<Expression>(code)?;
        let operations = Expression::new_identifier(SPAN, self.operations, self.b);
        let mut substitute = self.substitute(&[], Some(object), Some(operations), None);
        substitute.visit_expression(&mut code);
        match &mut code {
            Expression::CallExpression(call) => call.span = span,
            Expression::TSAsExpression(cast) => cast.span = span,
            _ => {}
        }
        Some(code)
    }

    pub(super) fn read_fields(&mut self, program: &mut Program<'a>, fields: &Fields) {
        if self.readable.is_empty() {
            return;
        }
        let scoping = SemanticBuilder::new()
            .build(program)
            .semantic
            .into_scoping();
        let mut references = HashMap::new();
        for symbol in scoping.symbol_ids() {
            let span = scoping.symbol_span(symbol);
            let name = scoping.symbol_name(symbol);
            let Some(readable) = self
                .readable
                .iter()
                .find(|readable| readable.span == span && readable.name.as_str() == name)
            else {
                continue;
            };
            for &reference in scoping.get_resolved_reference_ids(symbol) {
                references.insert(reference, readable.read.clone());
            }
        }
        Reads {
            emitter: self,
            fields,
            references,
        }
        .visit_program(program);
    }
}
