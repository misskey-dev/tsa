use std::collections::HashMap;

use oxc_allocator::{Box as ArenaBox, Vec as ArenaVec};
use oxc_ast::{
    ast::{
        BigIntLiteral, BindingIdentifier, BooleanLiteral, Directive, Expression,
        FormalParameterKind, FormalParameters, Function, FunctionBody, FunctionType,
        IdentifierName, IdentifierReference, LabelIdentifier, NullLiteral, NumericLiteral,
        PrivateIdentifier, Program, RegExpLiteral, Statement, StringLiteral, Super,
        TSThisParameter, TemplateElement, ThisExpression,
    },
    builder::{AstBuilder, GetAstBuilder},
};
use oxc_ast_visit::VisitMut;
use oxc_parser::tsa::TsaOutput;
use oxc_span::{SPAN, Span};
use oxc_str::{Ident, JSStr};

use super::{
    checks::Checks,
    quote::{Hole, Identities, Level, Quote},
};
use crate::{
    SOURCE_TYPE,
    build::Build,
    emit::PLACEHOLDER,
    hosted::{Hosted, hostable, hosted},
    names::UNRESOLVABLE,
};

#[derive(Default)]
pub(super) struct Segments<'t> {
    texts: Vec<(Span, usize)>,
    holes: HashMap<Span, (Hole<'t>, usize)>,
}

impl<'t> Segments<'t> {
    pub(super) fn hole_at(&self, span: Span) -> Option<Hole<'t>> {
        self.holes.get(&span).map(|&(hole, _)| hole)
    }

    pub(super) fn hole_depth(&self, span: Span) -> Option<usize> {
        self.holes.get(&span).map(|&(_, depth)| depth)
    }

    pub(super) fn origin(&self, span: Span) -> Option<(usize, bool)> {
        if let Some(depth) = self.hole_depth(span) {
            return Some((depth, false));
        }
        self.texts
            .iter()
            .find(|(text, _)| text.contains_inclusive(span))
            .map(|&(_, depth)| (depth, true))
    }

    fn text(&mut self, span: Span, depth: usize) {
        if !span.is_empty() {
            self.texts.push((span, depth));
        }
    }
}

struct Shadow<'s, 'b, 'a> {
    b: &'b AstBuilder<'a>,
    tsa: &'s TsaOutput<'s>,
    identities: &'s Identities,
    segments: Segments<'s>,
    placeholders: HashMap<Span, String>,
    names: HashMap<Span, String>,
}

impl<'s, 'a> Shadow<'s, '_, 'a> {
    fn quote(
        &mut self,
        quote: &Quote<'s>,
        depth: usize,
        names: (&str, &str),
        checks: &mut Checks,
    ) -> Option<Hosted<'a>> {
        let identities = self.identities;
        let mut reached = quote.body.start;
        for hole in &quote.holes {
            self.segments
                .text(Span::new(reached, hole.span.start), depth);
            let name = if let Some(label) = &hole.label {
                let name = match identities.labels.get(&hole.span) {
                    Some(&symbol) => checks
                        .labels
                        .entry(symbol)
                        .or_insert_with(|| checks.names.fresh())
                        .clone(),
                    None => self
                        .placeholders
                        .entry(hole.span)
                        .or_insert_with(|| checks.names.fresh())
                        .clone(),
                };
                checks.names.prefer(&name, &label.name);
                name
            } else {
                self.placeholders
                    .entry(
                        identities
                            .same
                            .get(&hole.span)
                            .copied()
                            .unwrap_or(hole.span),
                    )
                    .or_insert_with(|| checks.names.fresh())
                    .clone()
            };
            let name = if hole.string {
                format!("{UNRESOLVABLE}{name}")
            } else {
                name
            };
            self.names.insert(hole.span, name);
            self.segments.holes.insert(hole.span, (hole, depth));
            reached = hole.span.end;
        }
        self.segments
            .text(Span::new(reached, quote.body.end), depth);
        let construct = self.tsa.constructs.get(quote.construct)?;
        let inferred = construct.inferred.as_ref()?;
        hosted(self.b, &inferred.body, inferred.list, names)
    }
}

struct Renamed<'n, 'b, 'a> {
    b: &'b AstBuilder<'a>,
    names: &'n HashMap<Span, String>,
}

impl<'a> Renamed<'_, '_, 'a> {
    fn renamed(&self, name: &str, span: Span) -> Option<Ident<'a>> {
        if name != PLACEHOLDER {
            return None;
        }
        self.names.get(&span).map(|name| self.b.ident(name))
    }
}

macro_rules! renamed {
    ($($visit:ident: $node:ty),* $(,)?) => {
        $(
            fn $visit(&mut self, node: &mut $node) {
                if let Some(name) = self.renamed(node.name.as_str(), node.span) {
                    node.name = name;
                }
            }
        )*
    };
}

impl<'a> VisitMut<'a> for Renamed<'_, '_, 'a> {
    renamed! {
        visit_identifier_reference: IdentifierReference<'a>,
        visit_binding_identifier: BindingIdentifier<'a>,
        visit_identifier_name: IdentifierName<'a>,
        visit_label_identifier: LabelIdentifier<'a>,
    }

    fn visit_string_literal(&mut self, literal: &mut StringLiteral<'a>) {
        if literal.value.as_str() == Some(PLACEHOLDER)
            && let Some(value) = self.names.get(&literal.span)
        {
            literal.value = JSStr::from_str_in(value, self.b.builder());
        }
    }
}

pub(super) struct Origins<'s> {
    pub(super) segments: &'s Segments<'s>,
    pub(super) checked: Option<usize>,
    pub(super) written: bool,
}

impl Origins<'_> {
    fn origin(&mut self, span: Span) -> Span {
        let Some((depth, text)) = self.segments.origin(span) else {
            return SPAN;
        };
        if self.checked == Some(depth) && text {
            self.written = true;
        }
        span
    }
}

macro_rules! origins {
    ($($visit:ident: $node:ty),* $(,)?) => {
        $(
            fn $visit(&mut self, node: &mut $node) {
                node.span = self.origin(node.span);
            }
        )*
    };
}

impl<'a> VisitMut<'a> for Origins<'_> {
    origins! {
        visit_identifier_reference: IdentifierReference<'a>,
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

    fn visit_span(&mut self, span: &mut Span) {
        if !matches!(self.segments.origin(*span), Some((_, true))) {
            *span = SPAN;
        }
    }
}

#[derive(Clone, Copy)]
pub(crate) struct Around<'s> {
    pub(crate) levels: &'s [&'s Level<'s>],
    pub(crate) outers: &'s [Quote<'s>],
}

fn directive_statement<'a>(b: &AstBuilder<'a>, directive: Directive<'a>) -> Statement<'a> {
    let literal = Expression::StringLiteral(ArenaBox::new_in(directive.expression, b));
    Statement::new_expression_statement(directive.span, literal, b)
}

pub(super) fn scaffold<'a>(
    b: &AstBuilder<'a>,
    function_type: FunctionType,
    id: Option<&str>,
    this: bool,
    body: ArenaBox<'a, FunctionBody<'a>>,
) -> ArenaBox<'a, Function<'a>> {
    let this =
        this.then(|| TSThisParameter::boxed(SPAN, SPAN, Some(b.annotation(b.any_type())), b));
    Function::boxed(
        SPAN,
        function_type,
        id.map(|id| b.binding_identifier(b.ident(id))),
        true,
        true,
        false,
        None,
        this,
        FormalParameters::boxed(
            SPAN,
            FormalParameterKind::FormalParameter,
            ArenaVec::new_in(b),
            None,
            b,
        ),
        None,
        Some(body),
        b,
    )
}

fn function_declaration<'a>(
    b: &AstBuilder<'a>,
    name: &str,
    this: bool,
    body: ArenaBox<'a, FunctionBody<'a>>,
) -> Statement<'a> {
    Statement::FunctionDeclaration(scaffold(
        b,
        FunctionType::FunctionDeclaration,
        Some(name),
        this,
        body,
    ))
}

fn enclosing<'a>(
    b: &AstBuilder<'a>,
    name: &str,
    quotes: Vec<Hosted<'a>>,
    inner: Option<Statement<'a>>,
) -> Statement<'a> {
    let mut statements = Vec::new();
    for hosted in quotes {
        statements.extend(
            hosted
                .directives
                .into_iter()
                .map(|directive| directive_statement(b, directive)),
        );
        statements.extend(hosted.statements);
    }
    statements.extend(inner);
    function_declaration(b, name, false, b.function_body(statements))
}

fn shell<'a>(b: &AstBuilder<'a>, name: &str, hosted: Hosted<'a>) -> Statement<'a> {
    let mut statements: Vec<Statement<'a>> = hosted
        .directives
        .into_iter()
        .map(|directive| directive_statement(b, directive))
        .collect();
    statements.extend(hosted.statements);
    let block = Statement::new_block_statement(SPAN, ArenaVec::from_iter_in(statements, b), b);
    function_declaration(b, name, true, b.function_body([block]))
}

pub(super) fn written<'s, 'a>(
    b: &AstBuilder<'a>,
    tsa: &'s TsaOutput<'s>,
    Around { levels, outers }: Around<'s>,
    subject: Option<&'s Quote<'s>>,
    identities: &'s Identities,
    checks: &mut Checks,
) -> Option<(Program<'a>, Segments<'s>)> {
    let hostable = |quote: &Quote<'_>| {
        tsa.constructs
            .get(quote.construct)
            .and_then(|construct| construct.inferred.as_ref())
            .is_some_and(|inferred| hostable(inferred.body.goal()))
    };
    if subject.is_some_and(|subject| !hostable(subject)) {
        return None;
    }
    let frame = checks.names.fresh();
    let value = checks.names.fresh();
    let shell_name = checks.names.fresh();
    let mut shadow = Shadow {
        b,
        tsa,
        identities,
        segments: Segments::default(),
        placeholders: HashMap::new(),
        names: HashMap::new(),
    };
    let mut enclosings = Vec::new();
    for (depth, level) in levels.iter().enumerate() {
        let mut quotes = Vec::new();
        for quote in &level.quotes {
            quotes.push(shadow.quote(quote, depth, ("", ""), checks)?);
        }
        enclosings.push((level.name.clone(), quotes));
    }
    for (offset, outer) in outers.iter().enumerate() {
        if !hostable(outer) {
            return None;
        }
        let frame = checks.names.fresh();
        let value = checks.names.fresh();
        let name = checks.names.fresh();
        let depth = levels.len() + offset;
        let quote = shadow.quote(outer, depth, (&frame, &value), checks)?;
        enclosings.push((name, vec![quote]));
    }
    let total = levels.len() + outers.len();
    let mut inner = match subject {
        Some(subject) => {
            let quote = shadow.quote(subject, total, (&frame, &value), checks)?;
            Some(shell(b, &shell_name, quote))
        }
        None => None,
    };
    for (name, quotes) in enclosings.into_iter().rev() {
        inner = Some(enclosing(b, &name, quotes, inner));
    }
    let mut program = Program::new(
        SPAN,
        SOURCE_TYPE,
        "",
        ArenaVec::new_in(b),
        None,
        ArenaVec::new_in(b),
        ArenaVec::from_iter_in(inner, b),
        b,
    );
    Renamed {
        b,
        names: &shadow.names,
    }
    .visit_program(&mut program);
    Some((program, shadow.segments))
}
