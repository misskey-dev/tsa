use std::collections::HashSet;

use oxc_allocator::Vec as ArenaVec;
use oxc_ast::{Comment, CommentKind};
use oxc_span::Span;

use super::mapping::Mapping;

pub(super) fn is_line_break(character: char) -> bool {
    matches!(character, '\n' | '\r' | '\u{2028}' | '\u{2029}')
}

fn is_space(character: char) -> bool {
    character.is_whitespace() || character == '\u{feff}'
}

fn line_starts(source: &str) -> Vec<u32> {
    let mut starts = vec![0];
    let mut characters = source.char_indices().peekable();
    while let Some((index, character)) = characters.next() {
        if character == '\r' && characters.peek().is_some_and(|&(_, next)| next == '\n') {
            continue;
        }
        if is_line_break(character) {
            starts.push((index + character.len_utf8()) as u32);
        }
    }
    starts
}

#[derive(Clone, Copy, PartialEq, Eq)]
pub(super) enum DirectiveKind {
    ExpectError,
    Ignore,
}

fn directive_kind_of(text: &str) -> Option<DirectiveKind> {
    let text = text.trim_start_matches(is_space);
    if text.starts_with("@ts-expect-error") {
        Some(DirectiveKind::ExpectError)
    } else if text.starts_with("@ts-ignore") {
        Some(DirectiveKind::Ignore)
    } else {
        None
    }
}

fn directive_kind(source: &str, comment: &Comment) -> Option<DirectiveKind> {
    let text = comment.span.source_text(source);
    match comment.kind {
        CommentKind::Line => {
            let rest = text.strip_prefix("//")?;
            directive_kind_of(rest.strip_prefix('/').unwrap_or(rest))
        }
        CommentKind::SingleLineBlock | CommentKind::MultiLineBlock => directive_kind_of(
            text.rsplit(is_line_break)
                .next()?
                .trim_start_matches(['/', '*']),
        ),
        CommentKind::HtmlOpen | CommentKind::HtmlClose => None,
    }
}

pub(super) struct Directive {
    pub(super) comment: Span,
    pub(super) kind: DirectiveKind,
    pub(super) lines: Span,
}

pub(super) fn take_directives(
    source: &str,
    comments: &mut ArenaVec<'_, Comment>,
) -> Vec<Directive> {
    let starts = line_starts(source);
    let length = source.len() as u32;
    let line_of = |position: u32| starts.partition_point(|&start| start <= position) - 1;
    let end_of = |line: usize| starts.get(line + 1).copied().unwrap_or(length);
    let mut found: Vec<(Span, DirectiveKind, usize)> = Vec::new();
    comments.retain(|comment| {
        let Some(kind) = directive_kind(source, comment) else {
            return true;
        };
        found.push((comment.span, kind, line_of(comment.span.end)));
        false
    });
    let marked: HashSet<usize> = found.iter().map(|&(_, _, line)| line).collect();
    let code = |line: usize| {
        let line = source[starts[line] as usize..end_of(line) as usize].trim_matches(is_space);
        !line.is_empty() && !line.starts_with("//")
    };
    found
        .iter()
        .enumerate()
        .filter(|&(index, &(_, _, line))| found.get(index + 1).is_none_or(|next| next.2 != line))
        .map(|(_, &(comment, kind, line))| {
            let first = line + 1;
            let lines = match starts.get(first) {
                Some(&start) => {
                    let last = (first..starts.len())
                        .find(|&next| marked.contains(&next) || code(next))
                        .unwrap_or(starts.len() - 1);
                    Span::new(start, end_of(last))
                }
                None => Span::new(length, length),
            };
            Directive {
                comment,
                kind,
                lines,
            }
        })
        .collect()
}

struct Run {
    range: Span,
    primary: bool,
}

pub(super) fn covered(mappings: &[Mapping], copies: &[Span], lines: Span) -> Vec<Span> {
    let mut copied = HashSet::new();
    let mut ranges = Vec::new();
    let mut run: Option<Run> = None;
    for mapping in mappings {
        let copy = copies
            .iter()
            .any(|&copy| copy.contains_inclusive(mapping.generated));
        let first =
            !copy && mapping.verbatim && copied.insert((mapping.source.start, mapping.source.end));
        if !copy && lines.start <= mapping.source.start && mapping.source.start < lines.end {
            run = Some(match run {
                Some(Run { range, primary }) => Run {
                    range: Span::new(range.start, mapping.generated.end),
                    primary: primary || first,
                },
                None => Run {
                    range: mapping.generated,
                    primary: first,
                },
            });
        } else if let Some(Run {
            range,
            primary: true,
        }) = run.take()
        {
            ranges.push(range);
        }
    }
    if let Some(Run {
        range,
        primary: true,
    }) = run
    {
        ranges.push(range);
    }
    ranges
}
