use oxc_allocator::{Allocator, ArenaVec};
use oxc_ast::{
    AstType,
    ast::{Comment, Program},
};
use oxc_ast_visit::{
    VisitMut,
    utf8_to_utf16::{Utf8ToUtf16, Utf8ToUtf16Converter},
};
use oxc_diagnostics::OxcDiagnostic;
use oxc_estree::{
    CompactSerializer, ESTree, FlatStructSerializer, JsonSafeString, SequenceSerializer,
    Serializer, StructSerializer,
};
use oxc_parser::{
    ParseOptions, Parser, ParserReturn,
    tsa::{
        TsaBodyOptions, TsaConstruct, TsaError, TsaErrorKind, TsaGoal, TsaHole, TsaHoleContent,
        TsaOutput,
    },
};
use oxc_span::{SourceType, Span};

use crate::{
    SOURCE_TYPE,
    derive::{Planned, planned, prefix},
    goals::{serialize_body, visit_body_mut},
    host::{hole_nodes, misplaced_quotes},
    json::Json,
    shadow,
};

pub(crate) struct Sequence<'b, T, F>(pub(crate) &'b [T], pub(crate) F);

impl<'b, T, R: ESTree, F: Fn(&'b T) -> R> ESTree for Sequence<'b, T, F> {
    fn serialize<S: Serializer>(&self, serializer: S) {
        let mut sequence = serializer.serialize_sequence();
        for element in self.0 {
            sequence.serialize_element(&(self.1)(element));
        }
        sequence.end();
    }
}

pub(crate) struct Offsets<'t>(pub(crate) Option<Utf8ToUtf16Converter<'t>>);

impl Offsets<'_> {
    pub(crate) fn span(&mut self, mut span: Span) -> Span {
        if let Some(converter) = &mut self.0 {
            converter.convert_span(&mut span);
        }
        span
    }

    fn convert_tsa(&mut self, tsa: &mut TsaOutput<'_>) {
        let Some(converter) = &mut self.0 else {
            return;
        };
        for construct in &mut tsa.constructs {
            converter.convert_span(&mut construct.span);
            converter.convert_span(&mut construct.atom);
            if let Some(subject) = &mut construct.subject {
                converter.visit_expression(subject);
            }
            if let Some(type_annotation) = &mut construct.type_annotation {
                converter.visit_ts_type(type_annotation);
            }
            if let Some(inferred) = &mut construct.inferred {
                visit_body_mut(converter, &mut inferred.body);
            }
        }
        for hole in &mut tsa.holes {
            converter.convert_span(&mut hole.span);
            if let Some(type_annotation) = &mut hole.type_annotation {
                converter.visit_ts_type(type_annotation);
            }
            if let Some(label) = &mut hole.label {
                converter.visit_identifier_reference(label);
            }
            match &mut hole.content {
                TsaHoleContent::Expression(expression) | TsaHoleContent::Spread(expression) => {
                    converter.visit_expression(expression);
                }
                TsaHoleContent::Capture(_, binding) | TsaHoleContent::SpreadCapture(_, binding) => {
                    converter.visit_binding_identifier(binding);
                }
                TsaHoleContent::Wildcard | TsaHoleContent::Rest => {}
            }
        }
        for error in &mut tsa.errors {
            converter.convert_span(&mut error.span);
            if let Some((name, _)) = &mut error.name {
                converter.convert_span(name);
            }
        }
    }
}

pub(crate) fn label_spans(error: &OxcDiagnostic) -> impl Iterator<Item = Span> + '_ {
    error
        .labels
        .iter()
        .map(|label| Span::sized(label.offset(), label.len()))
}

pub(crate) enum Failure {
    CapturePlacement(Span),
    DuplicateCapture(Span),
    QuoteOutsideMember(Span),
    Shadow(shadow::Failure),
}

impl Failure {
    pub(crate) fn node(&self, offsets: &mut Offsets<'_>) -> FailureNode {
        let (kind, span, module) = match *self {
            Self::CapturePlacement(span) => ("CapturePlacement", span, None),
            Self::DuplicateCapture(span) => ("DuplicateCapture", span, None),
            Self::QuoteOutsideMember(span) => ("QuoteOutsideMember", span, None),
            Self::Shadow(shadow::Failure::ValueHoleInDeclare(span)) => {
                ("ValueHoleInDeclare", span, None)
            }
            Self::Shadow(shadow::Failure::NoExportedMember { name, module }) => {
                ("NoExportedMember", name, Some(module))
            }
            Self::Shadow(shadow::Failure::NoDefaultExport { name, module }) => {
                ("NoDefaultExport", name, Some(module))
            }
        };
        FailureNode {
            kind,
            span: offsets.span(span),
            module: module.map(|module| offsets.span(module)),
        }
    }
}

pub(crate) struct FailureNode {
    pub(crate) kind: &'static str,
    pub(crate) span: Span,
    pub(crate) module: Option<Span>,
}

impl ESTree for FailureNode {
    fn serialize<S: Serializer>(&self, serializer: S) {
        let mut state = serializer.serialize_struct();
        state.serialize_field("kind", &JsonSafeString(self.kind));
        state.serialize_span(self.span);
        if let Some(module) = &self.module {
            state.serialize_field("module", module);
        }
        state.end();
    }
}

pub(crate) fn parse_output(source: &str) -> String {
    let allocator = Allocator::default();
    serialized(
        source,
        crate::infer::parse(&allocator, source, SOURCE_TYPE),
        false,
    )
}

pub(crate) fn analyze_output(source: &str) -> String {
    let allocator = Allocator::default();
    serialized(
        source,
        crate::infer::parse(&allocator, source, SOURCE_TYPE),
        true,
    )
}

pub(crate) fn readings_output(request: &str) -> Option<String> {
    let (json, root) = Json::parse(request)?;
    let pattern = json.string_field(root, "pattern")?;
    let source_type = match json.string_field(root, "lang")? {
        "ts" => SOURCE_TYPE,
        "tsx" => SOURCE_TYPE.with_jsx(true),
        _ => return None,
    };
    let replacement = json.field(root, "replacement")?;
    let replacement = if json.is_null(replacement) {
        None
    } else {
        Some(json.string(replacement)?)
    };
    let allocator = Allocator::default();
    let patterns = readings(&allocator, pattern, true, source_type);
    let replacements =
        replacement.map(|replacement| readings(&allocator, replacement, false, source_type));
    let mut serializer = CompactSerializer::new(true, false);
    let mut state = serializer.serialize_struct();
    state.serialize_field("prefix", &prefix(&[pattern, replacement.unwrap_or_default()]));
    state.serialize_field("pattern", &Sequence(&patterns, ReadingNode));
    state.serialize_field(
        "replacement",
        &replacements
            .as_ref()
            .map(|replacements| Sequence(replacements, ReadingNode)),
    );
    state.end();
    Some(serializer.into_string())
}

fn readings<'a>(
    allocator: &'a Allocator,
    source: &'a str,
    pattern: bool,
    source_type: SourceType,
) -> Vec<Reading<'a>> {
    let table = Utf8ToUtf16::new(source);
    let mut readings = Vec::new();
    for &goal in TsaGoal::ALL {
        let mut parsed = Parser::new(allocator, source, source_type)
            .with_options(ParseOptions {
                tsa_body: Some(TsaBodyOptions { goal, list: false, pattern }),
                ..ParseOptions::default()
            })
            .parse();
        crate::infer::infer(allocator, &mut parsed);
        if parsed.fatal_error
            || parsed.diagnostics.errors().next().is_some()
            || !parsed.tsa.errors.is_empty()
        {
            continue;
        }
        let nodes = hole_nodes(&parsed.program, &parsed.tsa);
        let mut tsa = parsed.tsa;
        Offsets(table.converter()).convert_tsa(&mut tsa);
        table.convert_program_and_comments(&mut parsed.program);
        readings.push(Reading { comments: parsed.program.comments, tsa, nodes });
    }
    readings
}

struct Reading<'a> {
    comments: ArenaVec<'a, Comment>,
    tsa: TsaOutput<'a>,
    nodes: Vec<Vec<AstType>>,
}

struct ReadingNode<'a, 'b>(&'b Reading<'a>);

impl ESTree for ReadingNode<'_, '_> {
    fn serialize<S: Serializer>(&self, serializer: S) {
        let Reading { comments, tsa, nodes } = self.0;
        let holes: Vec<HoleNode> = tsa
            .holes
            .iter()
            .zip(nodes)
            .map(|(hole, nodes)| HoleNode(hole, nodes))
            .collect();
        let mut state = serializer.serialize_struct();
        state.serialize_field("comments", &Sequence(comments, CommentNode));
        state.serialize_field("constructs", &Sequence(&tsa.constructs, ConstructNode));
        state.serialize_field("holes", &holes.as_slice());
        state.end();
    }
}

fn serialized(source: &str, mut parsed: ParserReturn<'_>, analyzed: bool) -> String {
    let plan = analyzed.then(|| planned(source, &parsed));
    let nodes = hole_nodes(&parsed.program, &parsed.tsa);
    let table = Utf8ToUtf16::new(source);
    let mut offsets = Offsets(table.converter());
    let diagnostics = diagnostics(parsed.diagnostics.errors(), &mut offsets);
    let mut tsa = parsed.tsa;
    let misplaced = misplaced_quotes(&parsed.program, &tsa);
    tsa.errors
        .extend(misplaced.into_iter().map(|index| TsaError {
            kind: TsaErrorKind::QuoteOutsideExpression,
            span: tsa.constructs[index].atom,
            name: None,
        }));
    offsets.convert_tsa(&mut tsa);
    table.convert_program_and_comments(&mut parsed.program);
    let holes: Vec<HoleNode> = tsa
        .holes
        .iter()
        .zip(&nodes)
        .map(|(hole, nodes)| HoleNode(hole, nodes))
        .collect();
    let mut serializer = CompactSerializer::new(true, false);
    Output {
        program: &parsed.program,
        diagnostics: &diagnostics,
        tsa: &tsa,
        holes: &holes,
        plan: plan.as_ref(),
    }
    .serialize(&mut serializer);
    serializer.into_string()
}

pub(crate) fn diagnostics<'b>(
    errors: impl Iterator<Item = &'b OxcDiagnostic>,
    offsets: &mut Offsets<'_>,
) -> Vec<Diagnostic<'b>> {
    errors
        .map(|error| Diagnostic {
            error,
            labels: label_spans(error)
                .map(|label| offsets.span(label))
                .collect(),
        })
        .collect()
}

struct Output<'a, 'b> {
    program: &'b Program<'a>,
    diagnostics: &'b [Diagnostic<'b>],
    tsa: &'b TsaOutput<'a>,
    holes: &'b [HoleNode<'a, 'b>],
    plan: Option<&'b Planned>,
}

impl ESTree for Output<'_, '_> {
    fn serialize<S: Serializer>(&self, serializer: S) {
        let mut state = serializer.serialize_struct();
        state.serialize_field("program", self.program);
        Extras {
            comments: &self.program.comments,
            diagnostics: self.diagnostics,
        }
        .serialize(FlatStructSerializer(&mut state));
        state.serialize_field("constructs", &Sequence(&self.tsa.constructs, ConstructNode));
        state.serialize_field("holes", &self.holes);
        state.serialize_field("errors", &Sequence(&self.tsa.errors, ErrorNode));
        if let Some(plan) = self.plan {
            state.serialize_field("plan", plan);
        }
        state.end();
    }
}

pub(crate) struct Extras<'b> {
    pub(crate) comments: &'b [Comment],
    pub(crate) diagnostics: &'b [Diagnostic<'b>],
}

impl ESTree for Extras<'_> {
    fn serialize<S: Serializer>(&self, serializer: S) {
        let mut state = serializer.serialize_struct();
        state.serialize_field("comments", &Sequence(self.comments, CommentNode));
        state.serialize_field("diagnostics", &self.diagnostics);
        state.end();
    }
}

struct TypeName(AstType);

impl ESTree for TypeName {
    fn serialize<S: Serializer>(&self, serializer: S) {
        JsonSafeString(&format!("{:?}", self.0)).serialize(serializer);
    }
}

struct CommentNode<'b>(&'b Comment);

impl ESTree for CommentNode<'_> {
    fn serialize<S: Serializer>(&self, serializer: S) {
        let mut state = serializer.serialize_struct();
        state.serialize_field(
            "type",
            &JsonSafeString(if self.0.is_line() { "Line" } else { "Block" }),
        );
        state.serialize_span(self.0.span);
        state.end();
    }
}

pub(crate) struct Diagnostic<'b> {
    error: &'b OxcDiagnostic,
    labels: Vec<Span>,
}

impl ESTree for Diagnostic<'_> {
    fn serialize<S: Serializer>(&self, serializer: S) {
        let mut state = serializer.serialize_struct();
        state.serialize_field("message", self.error.message.as_ref());
        state.serialize_field("labels", &self.labels.as_slice());
        state.end();
    }
}

struct NameNode<'b>(Span, &'b str);

impl ESTree for NameNode<'_> {
    fn serialize<S: Serializer>(&self, serializer: S) {
        let mut state = serializer.serialize_struct();
        state.serialize_field("name", self.1);
        state.serialize_span(self.0);
        state.end();
    }
}

struct ErrorNode<'a, 'b>(&'b TsaError<'a>);

impl ESTree for ErrorNode<'_, '_> {
    fn serialize<S: Serializer>(&self, serializer: S) {
        let error = self.0;
        let name = error
            .name
            .as_ref()
            .map(|(span, name)| NameNode(*span, name.as_str()));
        let mut state = serializer.serialize_struct();
        state.serialize_field("kind", &JsonSafeString(error.kind.name()));
        state.serialize_field("name", &name);
        state.serialize_span(error.span);
        state.end();
    }
}

struct ConstructNode<'a, 'b>(&'b TsaConstruct<'a>);

impl ESTree for ConstructNode<'_, '_> {
    fn serialize<S: Serializer>(&self, serializer: S) {
        let construct = self.0;
        let mut state = serializer.serialize_struct();
        state.serialize_span(construct.span);
        state.serialize_field("atom", &construct.atom);
        state.serialize_field("string", &construct.string);
        state.serialize_field("subject", &construct.subject);
        state.serialize_field("typeAnnotation", &construct.type_annotation);
        let inferred = construct.inferred.as_ref();
        state.serialize_field(
            "goal",
            &inferred.map(|inferred| JsonSafeString(inferred.body.goal().name())),
        );
        state.serialize_field(
            "nodeType",
            &inferred.map(|inferred| JsonSafeString(inferred.name.as_str())),
        );
        state.serialize_field("list", &inferred.is_some_and(|inferred| inferred.list));
        match inferred {
            Some(inferred) => serialize_body(&mut state, &inferred.body),
            None => state.serialize_field("body", &(&[] as &[bool])),
        }
        state.end();
    }
}

struct HoleNode<'a, 'b>(&'b TsaHole<'a>, &'b [AstType]);

impl ESTree for HoleNode<'_, '_> {
    fn serialize<S: Serializer>(&self, serializer: S) {
        let HoleNode(hole, nodes) = *self;
        let mut state = serializer.serialize_struct();
        state.serialize_span(hole.span);
        state.serialize_field("string", &hole.string);
        state.serialize_field("typeAnnotation", &hole.type_annotation);
        state.serialize_field("label", &hole.label);
        state.serialize_field("kind", &JsonSafeString(hole.content.name()));
        state.serialize_field("nodes", &Sequence(nodes, |ty: &AstType| TypeName(*ty)));
        match &hole.content {
            TsaHoleContent::Expression(expression) | TsaHoleContent::Spread(expression) => {
                state.serialize_field("expression", expression);
            }
            TsaHoleContent::Capture(kind, binding)
            | TsaHoleContent::SpreadCapture(kind, binding) => {
                state.serialize_field("declaration", kind);
                state.serialize_field("binding", binding);
            }
            TsaHoleContent::Wildcard | TsaHoleContent::Rest => {}
        }
        state.end();
    }
}
