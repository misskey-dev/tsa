use std::{
    cell::Cell,
    collections::{BTreeSet, HashMap, HashSet},
};

use oxc_allocator::{Allocator, Box as ArenaBox, CloneIn, GetAllocator, Vec as ArenaVec};
use oxc_ast::{
    AstKind,
    ast::{
        AccessorProperty, ArrayExpressionElement, Declaration, ExportDefaultDeclarationKind,
        Expression, IdentifierReference, Program, PropertyDefinition, Statement,
    },
    builder::AstBuilder,
};
use oxc_ast_visit::{Visit, VisitMut, walk_mut};
use oxc_parser::tsa::{TsaHole, TsaHoleContent, TsaOutput};
use oxc_semantic::{ScopeFlags, ScopeId, Scoping, SemanticBuilder, SymbolId};
use oxc_span::{ContentEq, GetSpan, SPAN, Span};
use oxc_str::Ident;

use super::symbol_of;
use crate::{SOURCE_TYPE, derive::Declare, emit::PLACEHOLDER, names::Names};

pub(super) type Hole<'t> = &'t TsaHole<'t>;

pub(crate) struct Quote<'t> {
    pub(super) construct: usize,
    pub(super) body: Span,
    pub(super) holes: Vec<Hole<'t>>,
}

pub(super) struct Module {
    pub(super) name: String,
    pub(super) default_alias: String,
    pub(super) equals_alias: String,
    pub(super) members_alias: String,
}

pub(crate) struct Level<'t> {
    pub(super) name: String,
    pub(super) scope: Span,
    pub(super) quotes: Vec<Quote<'t>>,
    pub(super) modules: HashMap<Span, Module>,
}

#[derive(Default)]
pub(crate) struct Identities {
    values: HashMap<Span, SymbolId>,
    pub(super) labels: HashMap<Span, SymbolId>,
    pub(super) same: HashMap<Span, Span>,
}

pub(crate) fn quote<'t>(
    tsa: &TsaOutput<'_>,
    index: usize,
    holes: &[Hole<'t>],
) -> Option<Quote<'t>> {
    let body = tsa.constructs.get(index)?.inner;
    let mut found = holes
        .iter()
        .map(|&hole| {
            let quoted = match hole.content {
                TsaHoleContent::Expression(_) | TsaHoleContent::Spread(_) => true,
                TsaHoleContent::Wildcard => hole.label.is_some(),
                TsaHoleContent::Capture(..)
                | TsaHoleContent::SpreadCapture(..)
                | TsaHoleContent::Rest => false,
            };
            (body.contains_inclusive(hole.span) && quoted).then_some(hole)
        })
        .collect::<Option<Vec<_>>>()?;
    found.sort_by_key(|hole| hole.span.start);
    Some(Quote {
        construct: index,
        body,
        holes: found,
    })
}

pub(crate) fn levels<'t>(
    tsa: &'t TsaOutput<'t>,
    owned: &[Vec<usize>],
    declares: &[Declare],
    names: &mut Names,
) -> Vec<Level<'t>> {
    let mut ordered = declares.to_vec();
    ordered.sort_by_key(|declare| declare.decorator.start);
    let mut levels: Vec<Level<'t>> = Vec::new();
    for declare in ordered {
        let Some(holes) = owned.get(declare.construct) else {
            continue;
        };
        let holes: Vec<Hole<'t>> = holes.iter().map(|&hole| &tsa.holes[hole]).collect();
        let Some(quote) = quote(tsa, declare.construct, &holes) else {
            continue;
        };
        let position = match levels.iter().position(|level| level.scope == declare.scope) {
            Some(position) => position,
            None => {
                levels.push(Level {
                    name: names.fresh(),
                    scope: declare.scope,
                    quotes: Vec::new(),
                    modules: HashMap::new(),
                });
                levels.len() - 1
            }
        };
        let level = &mut levels[position];
        for hole in quote.holes.iter().filter(|hole| hole.string) {
            level.modules.insert(
                hole.span,
                Module {
                    name: names.fresh(),
                    default_alias: names.fresh(),
                    equals_alias: names.fresh(),
                    members_alias: names.fresh(),
                },
            );
        }
        level.quotes.push(quote);
    }
    levels
}

struct Placing<'s, 'o, 'a> {
    b: AstBuilder<'a>,
    tsa: &'s TsaOutput<'o>,
    owned: &'s [Vec<usize>],
    constructs: &'s HashMap<Span, usize>,
    placed: HashSet<usize>,
}

impl<'a> Placing<'_, '_, 'a> {
    fn placed(&self, index: usize) -> Expression<'a> {
        let b = &self.b;
        let construct = &self.tsa.constructs[index];
        let mut elements = ArenaVec::new_in(b);
        for &hole in &self.owned[index] {
            let hole = &self.tsa.holes[hole];
            if let Some(label) = &hole.label {
                let label = ArenaBox::new_in(label.clone_in(b.allocator()), b);
                elements.push(ArrayExpressionElement::from(Expression::Identifier(label)));
            }
            if let TsaHoleContent::Expression(content) | TsaHoleContent::Spread(content) =
                &hole.content
            {
                elements.push(ArrayExpressionElement::from(
                    content.clone_in(b.allocator()),
                ));
            }
        }
        let array = Expression::new_array_expression(construct.atom, elements, b);
        match &construct.subject {
            Some(subject) => {
                let mut expressions = ArenaVec::new_in(b);
                expressions.push(subject.clone_in(b.allocator()));
                expressions.push(array);
                Expression::new_sequence_expression(construct.span, expressions, b)
            }
            None => array,
        }
    }
}

impl<'a> VisitMut<'a> for Placing<'_, '_, 'a> {
    fn visit_expression(&mut self, expression: &mut Expression<'a>) {
        if let Expression::Identifier(identifier) = expression
            && identifier.name.as_str() == PLACEHOLDER
            && let Some(&index) = self.constructs.get(&identifier.span)
        {
            *expression = self.placed(index);
            self.placed.extend(&self.owned[index]);
        }
        walk_mut::walk_expression(self, expression);
    }
}

struct ReferenceSymbols<'s> {
    scoping: &'s Scoping,
    found: HashMap<Span, SymbolId>,
}

impl<'a> Visit<'a> for ReferenceSymbols<'_> {
    fn visit_identifier_reference(&mut self, identifier: &IdentifierReference<'a>) {
        if let Some(symbol) = symbol_of(self.scoping, identifier) {
            self.found.insert(identifier.span, symbol);
        }
    }
}

#[derive(Clone, Copy, PartialEq)]
enum Bound {
    Name(Option<SymbolId>),
    This(Option<ScopeId>),
}

struct Occurrence<'a> {
    span: Span,
    name: Option<&'a str>,
    bound: Bound,
    origin: Option<Span>,
}

struct Occurrences<'s, 'a> {
    scoping: &'s Scoping,
    classes: Vec<Option<ScopeId>>,
    contexts: Vec<(Option<ScopeId>, Span)>,
    found: Vec<Occurrence<'a>>,
}

impl<'s> Occurrences<'s, '_> {
    fn new(scoping: &'s Scoping) -> Self {
        Self {
            scoping,
            classes: Vec::new(),
            contexts: Vec::new(),
            found: Vec::new(),
        }
    }

    fn context(&mut self, span: Span) {
        let (scope, origin) = self
            .contexts
            .last()
            .map_or((None, None), |&(scope, origin)| (scope, Some(origin)));
        self.found.push(Occurrence {
            span,
            name: None,
            bound: Bound::This(scope),
            origin,
        });
    }

    fn initializer<'a>(&mut self, span: Span, value: Option<&Expression<'a>>)
    where
        Self: Visit<'a>,
    {
        let class = self.classes.last().copied().flatten();
        self.contexts.push((class, span));
        if let Some(value) = value {
            self.visit_expression(value);
        }
        self.contexts.pop();
    }
}

impl<'a> Visit<'a> for Occurrences<'_, 'a> {
    fn enter_node(&mut self, kind: AstKind<'a>) {
        match kind {
            AstKind::Class(class) => self.classes.push(class.scope_id.get()),
            AstKind::Function(function) => {
                self.contexts.push((function.scope_id.get(), function.span));
            }
            AstKind::StaticBlock(block) => self.contexts.push((block.scope_id.get(), block.span)),
            AstKind::ThisExpression(this) => self.context(this.span),
            AstKind::Super(this) => self.context(this.span),
            AstKind::NewTarget(this) => self.context(this.span),
            _ => {}
        }
    }

    fn leave_node(&mut self, kind: AstKind<'a>) {
        match kind {
            AstKind::Class(_) => {
                self.classes.pop();
            }
            AstKind::Function(_) | AstKind::StaticBlock(_) => {
                self.contexts.pop();
            }
            _ => {}
        }
    }

    fn visit_property_definition(&mut self, property: &PropertyDefinition<'a>) {
        self.visit_decorators(&property.decorators);
        self.visit_property_key(&property.key);
        if let Some(annotation) = &property.type_annotation {
            self.visit_ts_type_annotation(annotation);
        }
        self.initializer(property.span, property.value.as_ref());
    }

    fn visit_accessor_property(&mut self, property: &AccessorProperty<'a>) {
        self.visit_decorators(&property.decorators);
        self.visit_property_key(&property.key);
        if let Some(annotation) = &property.type_annotation {
            self.visit_ts_type_annotation(annotation);
        }
        self.initializer(property.span, property.value.as_ref());
    }

    fn visit_identifier_reference(&mut self, identifier: &IdentifierReference<'a>) {
        let symbol = symbol_of(self.scoping, identifier);
        if symbol.is_none() && identifier.name.as_str() == "arguments" {
            self.context(identifier.span);
            return;
        }
        self.found.push(Occurrence {
            span: identifier.span,
            name: Some(identifier.name.as_str()),
            bound: Bound::Name(symbol),
            origin: symbol.map(|symbol| self.scoping.symbol_span(symbol)),
        });
    }
}

fn encloses(outer: Span, inner: Span) -> bool {
    outer.start <= inner.start && inner.end <= outer.end
}

fn free(span: Span, found: &[Occurrence<'_>]) -> Vec<Bound> {
    found
        .iter()
        .filter(|found| {
            encloses(span, found.span) && !found.origin.is_some_and(|origin| encloses(span, origin))
        })
        .map(|found| found.bound)
        .collect()
}

fn pairwise<'t, T: ContentEq + 't>(
    this: impl Iterator<Item = &'t T>,
    that: impl Iterator<Item = &'t T>,
) -> bool {
    let (this, that): (Vec<_>, Vec<_>) = (this.collect(), that.collect());
    this.len() == that.len()
        && this
            .iter()
            .zip(&that)
            .all(|(this, that)| this.content_eq(that))
}

fn alike(tsa: &TsaOutput<'_>, this: &TsaHole<'_>, that: &TsaHole<'_>) -> bool {
    let inside = |outer: Span| move |span: Span| span != outer && encloses(outer, span);
    held(this)
        .zip(held(that))
        .is_some_and(|(this, that)| this.content_eq(that))
        && pairwise(
            tsa.constructs
                .iter()
                .filter(|construct| inside(this.span)(construct.span)),
            tsa.constructs
                .iter()
                .filter(|construct| inside(that.span)(construct.span)),
        )
        && pairwise(
            tsa.holes.iter().filter(|hole| inside(this.span)(hole.span)),
            tsa.holes.iter().filter(|hole| inside(that.span)(hole.span)),
        )
}

fn twins(tsa: &TsaOutput<'_>) -> Vec<(usize, usize)> {
    let candidates: Vec<usize> = tsa
        .holes
        .iter()
        .enumerate()
        .filter(|(_, hole)| hole.label.is_none() && held(hole).is_some())
        .map(|(index, _)| index)
        .collect();
    let mut twins = Vec::new();
    for (position, &later) in candidates.iter().enumerate() {
        for &earlier in &candidates[..position] {
            if alike(tsa, &tsa.holes[earlier], &tsa.holes[later]) {
                twins.push((later, earlier));
            }
        }
    }
    twins
}

struct TargetScope {
    target: Span,
    scopes: Vec<Option<ScopeId>>,
    found: Option<ScopeId>,
}

impl<'a> Visit<'a> for TargetScope {
    fn enter_scope(&mut self, _: ScopeFlags, scope_id: &Cell<Option<ScopeId>>) {
        self.scopes.push(scope_id.get());
    }

    fn leave_scope(&mut self) {
        self.scopes.pop();
    }

    fn enter_node(&mut self, kind: AstKind<'a>) {
        if self.found.is_some() || kind.span() != self.target {
            return;
        }
        let declared = |declaration: &Declaration<'a>| match declaration {
            Declaration::FunctionDeclaration(function) => function.scope_id.get(),
            Declaration::ClassDeclaration(class) => class.scope_id.get(),
            _ => None,
        };
        let own = match kind {
            AstKind::Function(function) => function.scope_id.get(),
            AstKind::ArrowFunctionExpression(arrow) => arrow.scope_id.get(),
            AstKind::Class(class) => class.scope_id.get(),
            AstKind::MethodDefinition(method) => method.value.scope_id.get(),
            AstKind::BlockStatement(block) => block.scope_id.get(),
            AstKind::ForStatement(statement) => statement.scope_id.get(),
            AstKind::ForInStatement(statement) => statement.scope_id.get(),
            AstKind::ForOfStatement(statement) => statement.scope_id.get(),
            AstKind::SwitchStatement(statement) => statement.scope_id.get(),
            AstKind::CatchClause(clause) => clause.scope_id.get(),
            AstKind::ExportDeclaration(export) => declared(&export.declaration),
            AstKind::ExportDefaultDeclaration(export) => match &export.declaration {
                ExportDefaultDeclarationKind::FunctionDeclaration(function) => {
                    function.scope_id.get()
                }
                ExportDefaultDeclarationKind::ClassDeclaration(class) => class.scope_id.get(),
                _ => None,
            },
            _ => None,
        };
        self.found = own.or_else(|| self.scopes.last().copied().flatten());
    }
}

pub(crate) fn identities(
    program: &Program<'_>,
    tsa: &TsaOutput<'_>,
    owned: &[Vec<usize>],
    declares: &[Declare],
    levels: &[Level],
) -> Identities {
    let labelled = |level: &Level| {
        level
            .quotes
            .iter()
            .any(|quote| quote.holes.iter().any(|hole| hole.label.is_some()))
    };
    let twins = twins(tsa);
    if levels.iter().all(|level| level.modules.is_empty())
        && tsa.holes.iter().all(|hole| hole.label.is_none())
        && twins.is_empty()
    {
        return Identities::default();
    }
    let allocator = Allocator::default();
    let declared: HashSet<usize> = declares.iter().map(|declare| declare.construct).collect();
    let constructs: HashMap<Span, usize> = tsa
        .constructs
        .iter()
        .enumerate()
        .filter(|(index, _)| !declared.contains(index))
        .map(|(index, construct)| (construct.span, index))
        .collect();
    let mut placing = Placing {
        b: AstBuilder::new(&allocator),
        tsa,
        owned,
        constructs: &constructs,
        placed: HashSet::new(),
    };
    let mut program = program.clone_in(&allocator);
    placing.visit_program(&mut program);
    let placed = placing.placed;
    let scoping = SemanticBuilder::new()
        .build(&program)
        .semantic
        .into_scoping();
    let scoping = &scoping;
    let mut resolved = ReferenceSymbols {
        scoping,
        found: HashMap::new(),
    };
    resolved.visit_program(&program);
    let mut found = HashMap::new();
    let mut labels = HashMap::new();
    for hole in &tsa.holes {
        if let TsaHoleContent::Expression(Expression::Identifier(identifier)) = &hole.content
            && let Some(&symbol) = resolved.found.get(&identifier.span)
        {
            found.insert(hole.span, symbol);
        }
        if let Some(label) = &hole.label
            && let Some(&symbol) = resolved.found.get(&label.span)
        {
            labels.insert(hole.span, symbol);
        }
    }
    let involved: BTreeSet<usize> = twins
        .iter()
        .flat_map(|&(later, earlier)| [later, earlier])
        .collect();
    let spans: HashSet<Span> = involved
        .iter()
        .map(|&index| tsa.holes[index].span)
        .collect();
    let mut scopes: HashMap<Span, ScopeId> = HashMap::new();
    for level in levels.iter().filter(|level| {
        !level.modules.is_empty()
            || labelled(level)
            || level
                .quotes
                .iter()
                .any(|quote| quote.holes.iter().any(|hole| spans.contains(&hole.span)))
    }) {
        let mut target = TargetScope {
            target: level.scope,
            scopes: Vec::new(),
            found: None,
        };
        target.visit_program(&program);
        let Some(scope) = target.found else {
            continue;
        };
        scopes.extend(
            level
                .quotes
                .iter()
                .flat_map(|quote| &quote.holes)
                .map(|hole| (hole.span, scope)),
        );
        let binding = |name: Ident<'_>| scoping.find_binding(scope, name);
        for hole in level.quotes.iter().flat_map(|quote| &quote.holes) {
            if hole.string
                && let TsaHoleContent::Expression(Expression::Identifier(identifier)) =
                    &hole.content
                && let Some(symbol) = binding(identifier.name)
            {
                found.insert(hole.span, symbol);
            }
            if let Some(symbol) = hole.label.as_ref().and_then(|label| binding(label.name)) {
                labels.insert(hole.span, symbol);
            }
        }
    }
    let mut uses = Occurrences::new(scoping);
    uses.visit_program(&program);
    let level = |expression: &Expression<'_>, scope: ScopeId| {
        let allocator = Allocator::default();
        let b = AstBuilder::new(&allocator);
        let statement =
            Statement::new_expression_statement(SPAN, expression.clone_in(&allocator), &b);
        let mut program = Program::new(
            SPAN,
            SOURCE_TYPE,
            "",
            ArenaVec::new_in(&b),
            None,
            ArenaVec::new_in(&b),
            ArenaVec::from_iter_in([statement], &b),
            &b,
        );
        Placing {
            b,
            tsa,
            owned,
            constructs: &constructs,
            placed: HashSet::new(),
        }
        .visit_program(&mut program);
        let inner = SemanticBuilder::new()
            .build(&program)
            .semantic
            .into_scoping();
        let mut uses = Occurrences::new(&inner);
        uses.visit_program(&program);
        uses.found
            .iter()
            .filter_map(|found| match found.bound {
                Bound::Name(None) => Some(Bound::Name(
                    found
                        .name
                        .and_then(|name| scoping.find_binding(scope, name.into())),
                )),
                Bound::This(_) if found.origin.is_none() => Some(Bound::This(Some(scope))),
                Bound::Name(Some(_)) | Bound::This(_) => None,
            })
            .collect::<Vec<_>>()
    };
    let frees: HashMap<usize, Vec<Bound>> = involved
        .into_iter()
        .filter_map(|index| {
            let hole = &tsa.holes[index];
            let free = if placed.contains(&index) {
                free(hole.span, &uses.found)
            } else {
                level(held(hole)?, *scopes.get(&hole.span)?)
            };
            Some((index, free))
        })
        .collect();
    let mut same = HashMap::new();
    for (later, earlier) in twins {
        let span = tsa.holes[later].span;
        if !same.contains_key(&span)
            && let (Some(this), Some(that)) = (frees.get(&earlier), frees.get(&later))
            && this == that
        {
            same.insert(span, tsa.holes[earlier].span);
        }
    }
    Identities {
        values: found,
        labels,
        same,
    }
}

pub(crate) fn enclosing_levels<'l>(
    levels: &'l [Level<'l>],
    range: Span,
    except: Option<usize>,
) -> Vec<&'l Level<'l>> {
    let mut found: Vec<&Level<'_>> = levels
        .iter()
        .enumerate()
        .filter(|&(index, level)| Some(index) != except && level.scope.contains_inclusive(range))
        .map(|(_, level)| level)
        .collect();
    found.sort_by_key(|level| std::cmp::Reverse(level.scope.size()));
    found
}

#[derive(Clone, Copy, PartialEq, Eq, Hash)]
pub(super) enum Naming {
    Value(SymbolId),
    Label(SymbolId),
}

impl Identities {
    pub(super) fn namings(&self, hole: Span) -> impl Iterator<Item = Naming> {
        let label = self.labels.get(&hole).copied().map(Naming::Label);
        let value = self.values.get(&hole).copied().map(Naming::Value);
        label.into_iter().chain(value)
    }
}

fn held<'h, 'a>(hole: &'h TsaHole<'a>) -> Option<&'h Expression<'a>> {
    match &hole.content {
        TsaHoleContent::Expression(expression) | TsaHoleContent::Spread(expression) => {
            Some(expression)
        }
        TsaHoleContent::Wildcard
        | TsaHoleContent::Capture(..)
        | TsaHoleContent::SpreadCapture(..)
        | TsaHoleContent::Rest => None,
    }
}
