use std::{cmp::Reverse, collections::HashSet};

use oxc_allocator::{Address, GetAddress};
use oxc_ast::{AstKind, ast::Program};
use oxc_ast_visit::Visit;
use oxc_codegen::CodegenReturn;
use oxc_span::{GetSpan, SPAN, Span};

use super::directives::is_line_break;
use crate::shadow::{Checks, Mark};

struct Node {
    origin: Span,
    span: Span,
    head_end: u32,
    infix: Option<Span>,
    address: Address,
}

impl Node {
    fn head(&self) -> Span {
        Span::new(self.span.start, self.head_end.max(self.span.start))
    }
}

struct Nodes<'r, 'a> {
    printed: &'r CodegenReturn<'a>,
    nodes: Vec<Node>,
    open: Vec<usize>,
    complete: bool,
}

impl Nodes<'_, '_> {
    fn range(&mut self, address: Address) -> Span {
        if let Some(&span) = self.printed.ranges.get(&address) {
            return span;
        }
        self.complete = false;
        SPAN
    }

    fn outer(&mut self, address: Address) -> Span {
        match self.printed.parenthesized.get(&address) {
            Some(&span) => span,
            None => self.range(address),
        }
    }
}

fn transparent(kind: &AstKind<'_>) -> bool {
    match kind {
        AstKind::ParenthesizedExpression(_)
        | AstKind::TSParenthesizedType(_)
        | AstKind::LogicalExpression(_)
        | AstKind::SequenceExpression(_) => true,
        AstKind::TSUnionType(union) => union.types.len() == 1,
        AstKind::TSIntersectionType(intersection) => intersection.types.len() == 1,
        _ => false,
    }
}

impl<'a> Visit<'a> for Nodes<'_, '_> {
    fn enter_node(&mut self, kind: AstKind<'a>) {
        if transparent(&kind) {
            return;
        }
        let span = self.range(kind.address());
        if let Some(&parent) = self.open.last() {
            let head_end = &mut self.nodes[parent].head_end;
            *head_end = (*head_end).min(span.start);
        }
        let infix = match &kind {
            AstKind::TSSatisfiesExpression(expression) => Some(Span::new(
                self.outer(expression.expression.address()).end,
                self.outer(expression.type_annotation.address()).start,
            )),
            _ => None,
        };
        self.open.push(self.nodes.len());
        self.nodes.push(Node {
            origin: kind.span(),
            span,
            head_end: span.end,
            infix,
            address: kind.address(),
        });
    }

    fn leave_node(&mut self, kind: AstKind<'a>) {
        if !transparent(&kind) {
            self.open.pop();
        }
    }
}

pub(super) fn overlaps(a: Span, b: Span) -> bool {
    a.start < b.end && b.start < a.end
}

fn slice(source: &str, span: Span) -> Option<&str> {
    source.get(span.start as usize..span.end as usize)
}

pub(super) struct Mapping {
    pub(super) source: Span,
    pub(super) generated: Span,
    pub(super) verbatim: bool,
}

fn head_mapping(source: &str, code: &str, node: &Node) -> Option<Mapping> {
    let origin = node.origin;
    let head = node.head();
    if head.is_empty() {
        return None;
    }
    let printed_head = slice(code, head);
    if head.end == node.span.end {
        return Some(Mapping {
            source: origin,
            generated: node.span,
            verbatim: slice(source, origin) == printed_head,
        });
    }
    let prefix = Span::sized(origin.start, head.size());
    if prefix.end <= origin.end && slice(source, prefix) == printed_head {
        return Some(Mapping {
            source: prefix,
            generated: head,
            verbatim: true,
        });
    }
    Some(Mapping {
        source: origin,
        generated: head,
        verbatim: false,
    })
}

fn token_mapping(code: &str, origin: Span, gap: Span) -> Option<Mapping> {
    let gap_text = slice(code, gap)?;
    let leading = (gap_text.len() - gap_text.trim_start().len()) as u32;
    let trailing = (gap_text.len() - gap_text.trim_end().len()) as u32;
    let generated = Span::new(gap.start + leading, gap.end - trailing);
    (!generated.is_empty()).then_some(Mapping {
        source: origin,
        generated,
        verbatim: false,
    })
}

#[derive(Default)]
pub(super) struct Printed {
    pub(super) mappings: Vec<Mapping>,
    pub(super) guards: Vec<Span>,
    pub(super) copies: Vec<Span>,
    pub(super) statements: Vec<(Span, bool)>,
    pub(super) names: Vec<Span>,
    pub(super) ignored: Vec<Span>,
    pub(super) keywords: Vec<Span>,
}

pub(super) fn printed(
    source: &str,
    program: &Program<'_>,
    printed: &CodegenReturn<'_>,
    checks: &Checks,
    unresolved: &HashSet<Address>,
) -> Option<Printed> {
    let code = printed.code.as_str();
    let mut nodes = Nodes {
        printed,
        nodes: Vec::new(),
        open: Vec::new(),
        complete: true,
    };
    nodes.visit_program(program);
    if !nodes.complete {
        return None;
    }
    let mut result = Printed::default();
    let mut found = Vec::new();
    for node in nodes.nodes {
        let address = node.address;
        let generated = node.span;
        if checks.marked(address, Mark::Guard) {
            result.guards.push(generated);
        }
        if checks.marked(address, Mark::Copied) {
            result.copies.push(generated);
        }
        if let Some(&reached) = checks.reach.get(&address) {
            result.statements.push((generated, reached));
        }
        if unresolved.contains(&address) {
            result.names.push(generated);
        }
        if checks.marked(address, Mark::Ignored) {
            result.ignored.push(generated);
        }
        if checks.marked(address, Mark::Head) {
            result.ignored.push(node.head());
        }
        if node.origin != SPAN {
            found.extend(head_mapping(source, code, &node));
            found.extend(
                node.infix
                    .and_then(|infix| token_mapping(code, node.origin, infix)),
            );
        }
    }
    result.mappings = outermost(found);
    result.keywords = checks
        .wrappers
        .iter()
        .filter_map(|(outer, inner)| {
            Some(subtract(
                *printed.ranges.get(outer)?,
                vec![*printed.ranges.get(inner)?],
            ))
        })
        .flatten()
        .collect();
    Some(result)
}

fn outermost(mut mappings: Vec<Mapping>) -> Vec<Mapping> {
    mappings.sort_by_key(|mapping| (mapping.generated.start, Reverse(mapping.generated.size())));
    let mut reached = 0;
    mappings.retain(|mapping| {
        let outside = mapping.generated.start >= reached;
        if outside {
            reached = mapping.generated.end;
        }
        outside
    });
    mappings
}

pub(super) fn subtract(outer: Span, mut cuts: Vec<Span>) -> Vec<Span> {
    cuts.sort_by_key(|cut| cut.start);
    let mut ranges = Vec::new();
    let mut start = outer.start;
    for cut in cuts {
        if start < cut.start {
            ranges.push(Span::new(start, cut.start));
        }
        start = start.max(cut.end);
    }
    if start < outer.end {
        ranges.push(Span::new(start, outer.end));
    }
    ranges
}

fn copy_verbatim(source: &str, code: &mut String, mappings: &mut Vec<Mapping>, range: Span) {
    if range.is_empty() {
        return;
    }
    let generated = code.len() as u32;
    code.push_str(range.source_text(source));
    mappings.push(Mapping {
        source: range,
        generated: Span::new(generated, code.len() as u32),
        verbatim: true,
    });
}

pub(super) fn blank(source: &str, quotes: &[Span]) -> (String, Vec<Mapping>) {
    let mut spans = quotes.to_vec();
    spans.sort_by_key(|span| span.start);
    let mut code = String::with_capacity(source.len());
    let mut mappings = Vec::new();
    let mut reached = 0;
    for span in spans {
        if span.start < reached {
            continue;
        }
        copy_verbatim(
            source,
            &mut code,
            &mut mappings,
            Span::new(reached, span.start),
        );
        let generated = code.len() as u32;
        let mut value = true;
        for character in span.source_text(source).chars() {
            if is_line_break(character) {
                code.push(character);
            } else if value {
                code.push('0');
                code.push_str(&" ".repeat(character.len_utf16() - 1));
                value = false;
            } else {
                code.push_str(&" ".repeat(character.len_utf16()));
            }
        }
        mappings.push(Mapping {
            source: span,
            generated: Span::new(generated, code.len() as u32),
            verbatim: false,
        });
        reached = span.end;
    }
    copy_verbatim(
        source,
        &mut code,
        &mut mappings,
        Span::new(reached, source.len() as u32),
    );
    (code, mappings)
}
