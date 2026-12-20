use oxc_parser::tsa::TsaOutput;
use oxc_span::Span;

use super::mapping::{Printed, overlaps, subtract};

pub(super) fn reported(statements: &[(Span, bool)]) -> Vec<Span> {
    statements
        .iter()
        .filter(|(_, reached)| *reached)
        .flat_map(|&(outer, _)| {
            let inner = statements
                .iter()
                .filter(|&&(span, reached)| {
                    !reached && span != outer && outer.contains_inclusive(span)
                })
                .map(|&(span, _)| span)
                .collect();
            subtract(outer, inner)
        })
        .collect()
}

pub(super) fn ignored_ranges(
    printed: &Printed,
    regions: &[(Span, Region)],
    kept: &[Span],
) -> Vec<Span> {
    let in_copy = |span: Span| {
        printed
            .copies
            .iter()
            .any(|&copy| copy.contains_inclusive(span))
    };
    let outside = printed.copies.iter().copied().filter(|&copy| {
        !printed
            .guards
            .iter()
            .any(|&guard| guard.contains_inclusive(copy))
    });
    printed
        .guards
        .iter()
        .flat_map(|&guard| {
            let cuts = printed
                .mappings
                .iter()
                .filter(|mapping| {
                    guard.contains_inclusive(mapping.generated)
                        && !in_copy(mapping.generated)
                        && !quoted(regions, mapping.source)
                        && !is_hole(regions, mapping.source)
                })
                .map(|mapping| mapping.generated)
                .chain(kept.iter().copied().filter(|&range| overlaps(range, guard)))
                .collect();
            subtract(guard, cuts)
        })
        .chain(outside)
        .chain(printed.keywords.iter().copied().filter(|&keyword| {
            !printed
                .guards
                .iter()
                .chain(&printed.copies)
                .any(|&outer| outer.contains_inclusive(keyword))
        }))
        .collect()
}

pub(super) fn widened<'s>(
    mut ignored: Vec<Span>,
    spans: impl Iterator<Item = &'s Span>,
    directed: &[Span],
) -> Vec<Span> {
    let mut added: Vec<Span> = Vec::new();
    for &span in spans {
        if !ignored
            .iter()
            .chain(directed)
            .chain(&added)
            .any(|&range| overlaps(range, span))
        {
            added.push(span);
        }
    }
    ignored.extend(added);
    ignored.sort_by_key(|range| range.start);
    ignored.dedup();
    ignored
}

#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) enum Region {
    Quote,
    Hole,
}

pub(super) fn regions_of(tsa: &TsaOutput<'_>) -> Vec<(Span, Region)> {
    tsa.constructs
        .iter()
        .map(|construct| (construct.span, Region::Quote))
        .chain(tsa.holes.iter().map(|hole| (hole.span, Region::Hole)))
        .collect()
}

fn is_hole(regions: &[(Span, Region)], span: Span) -> bool {
    regions.contains(&(span, Region::Hole))
}

pub(super) fn quoted(regions: &[(Span, Region)], span: Span) -> bool {
    regions
        .iter()
        .filter(|(region, _)| region.contains_inclusive(span))
        .min_by_key(|(region, _)| region.size())
        .is_some_and(|&(_, region)| region == Region::Quote)
}
