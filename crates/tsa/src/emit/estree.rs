use oxc_ast_visit::utf8_to_utf16::Utf8ToUtf16;
use oxc_estree::{ESTree, Serializer, StructSerializer};
use oxc_span::Span;

use super::{Emitted, directives::DirectiveKind, ignored::quoted, mapping::overlaps};
use crate::serialize::{FailureNode, Offsets};

pub(super) struct EmittedNode<'b> {
    pub(super) source: &'b str,
    pub(super) emitted: &'b Emitted,
}

impl ESTree for EmittedNode<'_> {
    fn serialize<S: Serializer>(&self, serializer: S) {
        let emitted = self.emitted;
        let source_table = Utf8ToUtf16::new(self.source);
        let code_table = Utf8ToUtf16::new(&emitted.code);
        let mut source = Offsets(source_table.converter());
        let mut code = Offsets(code_table.converter());
        let mappings: Vec<MappingNode> = emitted
            .mappings
            .iter()
            .map(|mapping| MappingNode {
                source: source.span(mapping.source),
                generated: code.span(mapping.generated),
                verbatim: mapping.verbatim,
                checked: !emitted
                    .unchecked
                    .iter()
                    .any(|&span| overlaps(span, mapping.source)),
                quoted: quoted(&emitted.regions, mapping.source),
            })
            .collect();
        let directives: Vec<DirectiveNode> = emitted
            .directives
            .iter()
            .map(|(directive, ranges)| DirectiveNode {
                comment: source.span(directive.comment),
                expect: directive.kind == DirectiveKind::ExpectError,
                ranges: ranges.iter().map(|&range| code.span(range)).collect(),
            })
            .collect();
        let ignored: Vec<Span> = emitted
            .ignored
            .iter()
            .map(|&range| code.span(range))
            .collect();
        let failures: Vec<FailureNode> = emitted
            .failures
            .iter()
            .map(|failure| failure.node(&mut source))
            .collect();
        let mut state = serializer.serialize_struct();
        state.serialize_field("code", emitted.code.as_str());
        state.serialize_field("mappings", &mappings.as_slice());
        state.serialize_field("directives", &directives.as_slice());
        state.serialize_field("ignored", &ignored.as_slice());
        state.serialize_field("failures", &failures.as_slice());
        state.end();
    }
}

struct DirectiveNode {
    comment: Span,
    expect: bool,
    ranges: Vec<Span>,
}

impl ESTree for DirectiveNode {
    fn serialize<S: Serializer>(&self, serializer: S) {
        let mut state = serializer.serialize_struct();
        state.serialize_span(self.comment);
        state.serialize_field("expect", &self.expect);
        state.serialize_field("ranges", &self.ranges.as_slice());
        state.end();
    }
}

struct MappingNode {
    source: Span,
    generated: Span,
    verbatim: bool,
    checked: bool,
    quoted: bool,
}

impl ESTree for MappingNode {
    fn serialize<S: Serializer>(&self, serializer: S) {
        let mut state = serializer.serialize_struct();
        state.serialize_field("source", &self.source.start);
        state.serialize_field("sourceLength", &self.source.size());
        state.serialize_field("generated", &self.generated.start);
        state.serialize_field("generatedLength", &self.generated.size());
        state.serialize_field("verbatim", &self.verbatim);
        state.serialize_field("checked", &self.checked);
        state.serialize_field("quoted", &self.quoted);
        state.end();
    }
}
