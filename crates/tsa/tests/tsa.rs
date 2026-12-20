use oxc_allocator::Allocator;
use oxc_ast::ast::{Expression, ObjectPropertyKind, PropertyKey, Statement, TSLiteral, TSType};
use oxc_parser::{Parser, ParserReturn, tsa::TsaBody};
use oxc_span::{SourceType, Span};

fn parse<'a>(allocator: &'a Allocator, source: &'a str) -> ParserReturn<'a> {
    Parser::new(allocator, source, SourceType::ts()).parse()
}

fn text(source: &str, span: Span) -> &str {
    &source[span.start as usize..span.end as usize]
}

#[derive(Debug, PartialEq)]
struct Summary<'s> {
    diagnostics: usize,
    errors: Vec<(&'static str, &'s str)>,
    constructs: Vec<(&'static str, bool, &'s str)>,
    holes: Vec<(&'static str, &'s str)>,
}

fn summarize(source: &str) -> Summary<'_> {
    let allocator = Allocator::default();
    let parsed = parse(&allocator, source);
    let tsa = &parsed.tsa;
    Summary {
        diagnostics: parsed.diagnostics.errors().count(),
        errors: tsa
            .errors
            .iter()
            .map(|error| (error.kind.name(), text(source, error.span)))
            .collect(),
        constructs: tsa
            .constructs
            .iter()
            .map(|construct| {
                (
                    construct.body.goal().name(),
                    construct.list,
                    text(source, construct.span),
                )
            })
            .collect(),
        holes: tsa
            .holes
            .iter()
            .map(|hole| (hole.content.name(), text(source, hole.span)))
            .collect(),
    }
}

#[test]
fn quote_after_function_expression_division() {
    let source = "const f = function () {} / 2;\nconst q = #<Expression>{ a / #(b) / c };";
    assert_eq!(
        summarize(source),
        Summary {
            diagnostics: 0,
            errors: vec![],
            constructs: vec![("Expression", false, "#<Expression>{ a / #(b) / c }")],
            holes: vec![("Expression", "#(b)")],
        }
    );
}

#[test]
fn hole_as_mapped_type_key() {
    let source = "const t = #<TSType>{ { [#(k) in X]: Y } };";
    let allocator = Allocator::default();
    let parsed = parse(&allocator, source);
    assert_eq!(parsed.diagnostics.errors().count(), 0);
    let [construct] = parsed.tsa.constructs.as_slice() else {
        panic!()
    };
    let TsaBody::TSType(types) = &construct.body else {
        panic!()
    };
    assert!(matches!(types.as_slice(), [TSType::TSMappedType(_)]));
    let [hole] = parsed.tsa.holes.as_slice() else {
        panic!()
    };
    assert_eq!(text(source, hole.span), "#(k)");
}

#[test]
fn hole_as_binding_and_spread_statement() {
    let source = "const s = #<Statement[]>{ let #(x) = 1; #(...rest) };";
    let allocator = Allocator::default();
    let parsed = parse(&allocator, source);
    assert_eq!(parsed.diagnostics.errors().count(), 0);
    let [construct] = parsed.tsa.constructs.as_slice() else {
        panic!()
    };
    let TsaBody::Statement(statements) = &construct.body else {
        panic!()
    };
    assert!(matches!(
        statements.as_slice(),
        [
            Statement::VariableDeclaration(_),
            Statement::ExpressionStatement(_)
        ]
    ));
    assert_eq!(
        summarize(source).holes,
        vec![("Expression", "#(x)"), ("Spread", "#(...rest)")]
    );
}

#[test]
fn pattern_operand_positions() {
    let cases = [
        ("a #= #<Expression>{ 1 };", "a #= #<Expression>{ 1 }"),
        ("a\n#= #<Expression>{ 1 };", "a\n#= #<Expression>{ 1 }"),
        ("if (a #= #<Expression>{ 1 }) {}", "a #= #<Expression>{ 1 }"),
        ("f(a #= #<Expression>{ 1 });", "a #= #<Expression>{ 1 }"),
        (
            "const r = (a #= #<Expression>{ 1 });",
            "a #= #<Expression>{ 1 }",
        ),
        ("g<T> #= #<Expression>{ x };", "g<T> #= #<Expression>{ x }"),
        (
            "a + b #= #<Expression>{ c } && d;",
            "a + b #= #<Expression>{ c }",
        ),
    ];
    for (source, pattern) in cases {
        assert_eq!(
            summarize(source),
            Summary {
                diagnostics: 0,
                errors: vec![],
                constructs: vec![("Expression", false, pattern)],
                holes: vec![],
            },
            "{source}"
        );
    }
}

#[test]
fn pattern_holes() {
    assert_eq!(
        summarize("const r = (a #= #<Expression>{ #(const b) + #(void) });").holes,
        vec![("Capture", "#(const b)"), ("Wildcard", "#(void)")]
    );
    assert_eq!(
        summarize("a #= #<Statement[]>{ #(let s); #(...) };").holes,
        vec![("Capture", "#(let s)"), ("Rest", "#(...)")]
    );
    assert_eq!(
        summarize("a #= #<Expression[]>{ #(...const xs), #(void) };").holes,
        vec![("SpreadCapture", "#(...const xs)"), ("Wildcard", "#(void)")]
    );
}

#[test]
fn quote_inside_hole() {
    let source = "const n = #<Statement[]>{ import { #(...names.map(name => #<ImportSpecifier>{ #<IdentifierName>(name) })) } from #<StringLiteral>(path); };";
    assert_eq!(
        summarize(source),
        Summary {
            diagnostics: 0,
            errors: vec![],
            constructs: vec![
                (
                    "ImportSpecifier",
                    false,
                    "#<ImportSpecifier>{ #<IdentifierName>(name) }"
                ),
                ("Statement", true, &source[10..source.len() - 1]),
            ],
            holes: vec![
                ("Expression", "#<IdentifierName>(name)"),
                (
                    "Spread",
                    "#(...names.map(name => #<ImportSpecifier>{ #<IdentifierName>(name) }))"
                ),
                ("Expression", "#<StringLiteral>(path)"),
            ],
        }
    );
}

#[test]
fn holes_as_import_attribute_keys() {
    let source =
        "const s = #<Statement>{ import x from \"y\" with { #(a): \"1\", #(b): \"2\" }; };";
    let summary = summarize(source);
    assert_eq!(summary.diagnostics, 0);
    assert_eq!(
        summary.holes,
        vec![("Expression", "#(a)"), ("Expression", "#(b)")]
    );
}

#[test]
fn placeholders_are_json_safe() {
    let source = "const q = #<Expression>{\n\t\"\\\"\" + #(é)\n};";
    let allocator = Allocator::default();
    let parsed = parse(&allocator, source);
    assert_eq!(parsed.diagnostics.errors().count(), 0);
    let [Statement::VariableDeclaration(declaration)] = parsed.program.body.as_slice() else {
        panic!()
    };
    let Some(Expression::Identifier(quote)) = &declaration.declarations[0].init else {
        panic!()
    };
    assert_eq!(quote.name, "#");
    let [construct] = parsed.tsa.constructs.as_slice() else {
        panic!()
    };
    let TsaBody::Expression(expressions) = &construct.body else {
        panic!()
    };
    let [Expression::BinaryExpression(binary)] = expressions.as_slice() else {
        panic!()
    };
    let Expression::Identifier(hole) = &binary.right else {
        panic!()
    };
    assert_eq!(hole.name, "#");
}

#[test]
fn misuse() {
    let cases = [
        ("const e = #(x);", ("HoleOutsideBody", "#(x)")),
        (
            "const g = #<Statement>{ #<Expression>{ 1 }; };",
            ("QuoteInsideBody", "#<Expression>{ 1 }"),
        ),
        (
            "const q = #<Expression>{ #(const v) };",
            ("PatternHoleInQuote", "#(const v)"),
        ),
        (
            "const w = #<Expression>{ #(void) };",
            ("PatternHoleInQuote", "#(void)"),
        ),
        (
            "const r = #<Expression[]>{ #(...) };",
            ("PatternHoleInQuote", "#(...)"),
        ),
        (
            "a #= #<Expression>{ #(...xs) };",
            ("QuoteHoleInPattern", "#(...xs)"),
        ),
        (
            "const c = #<Statement>{ a; b; };",
            ("ElementCount", "{ a; b; }"),
        ),
        ("let u: #(x) = 1;", ("HoleOutsideBody", "#(x)")),
        (
            "const t = x #= #<Expression>(y);",
            ("HoleOutsideBody", "#<Expression>(y)"),
        ),
    ];
    for (source, error) in cases {
        let summary = summarize(source);
        assert_eq!(summary.diagnostics, 0, "{source}");
        assert_eq!(summary.errors, vec![error], "{source}");
    }
}

#[test]
fn labels_precede_a_value_or_void() {
    let source = "const q = #<Expression>{ #(l: e) + #(l: void) + #(c ? a : b) + #(void 0) };";
    let allocator = Allocator::default();
    let parsed = parse(&allocator, source);
    assert_eq!(parsed.diagnostics.errors().count(), 0);
    assert!(parsed.tsa.errors.is_empty());
    assert_eq!(
        parsed
            .tsa
            .holes
            .iter()
            .map(|hole| (
                hole.label.as_ref().map(|label| label.name.as_str()),
                hole.content.name(),
                text(source, hole.span),
            ))
            .collect::<Vec<_>>(),
        vec![
            (Some("l"), "Expression", "#(l: e)"),
            (Some("l"), "Wildcard", "#(l: void)"),
            (None, "Expression", "#(c ? a : b)"),
            (None, "Expression", "#(void 0)"),
        ]
    );
}

#[test]
fn labels_take_no_spread_or_capture() {
    for source in [
        "const q = #<Expression[]>{ #(l: ...xs) };",
        "a #= #<Expression>{ #(l: const x) };",
    ] {
        let summary = summarize(source);
        assert!(summary.diagnostics > 0, "{source}");
    }
}

#[test]
fn untyped_quotes_read_in_decorators() {
    let allocator = Allocator::default();
    let source = "@declare(#{ let a: number; #(b); }) class A extends Tsa {}";
    let parsed = parse(&allocator, source);
    assert_eq!(parsed.diagnostics.errors().count(), 0);
    assert!(parsed.tsa.errors.is_empty());
    assert_eq!(
        parsed
            .tsa
            .constructs
            .iter()
            .map(|construct| (
                construct.body.goal().name(),
                construct.list,
                construct.type_annotation.is_none(),
                text(source, construct.span),
            ))
            .collect::<Vec<_>>(),
        vec![("Statement", true, true, "#{ let a: number; #(b); }")]
    );
}

#[test]
fn untyped_quotes_elsewhere_are_syntax_errors() {
    for source in [
        "const q = #{ a };",
        "const q = #<Statement[]>{ return #(#{ a }); };",
        "@declare(#<Statement[]>{ return #(#{ a }); }) class A extends Tsa {}",
    ] {
        let summary = summarize(source);
        assert!(summary.constructs.is_empty(), "{source}");
        assert!(summary.diagnostics > 0, "{source}");
    }
}

#[test]
fn unknown_goal() {
    let summary = summarize("const u = #<Nope>{ 1 };");
    assert_eq!(summary.diagnostics, 0);
    assert_eq!(summary.errors, vec![("UnknownGoal", "Nope")]);
    assert_eq!(
        summary
            .constructs
            .iter()
            .map(|&(_, _, span)| span)
            .collect::<Vec<_>>(),
        vec!["#<Nope>{ 1 }"]
    );
}

#[test]
fn misskey_js_generator() {
    let summary = summarize(include_str!("../../../test/cases/misskey-js-generator.tsa"));
    assert_eq!(summary.diagnostics, 0);
    assert!(summary.errors.is_empty());
    assert_eq!(
        summary
            .constructs
            .iter()
            .map(|&(goal, list, _)| (goal, list))
            .collect::<Vec<_>>(),
        vec![
            ("Statement", true),
            ("Statement", false),
            ("Statement", true),
            ("Statement", false),
            ("Statement", false),
            ("Statement", true),
            ("Statement", true),
            ("ImportSpecifier", false),
            ("TSSignature", false),
            ("ObjectPropertyKind", false),
            ("TSType", false),
            ("Statement", true),
        ]
    );
    assert_eq!(summary.holes.len(), 26);
}

#[test]
fn string_holes_read_as_string_literals() {
    let source = "const s = #<Statement[]>{ type A = B[#<StringLiteral>(c)]; const d = { #<StringLiteral>(e): 1 }; import f from #<StringLiteral>(g); function h() { #<StringLiteral>(i); } };";
    let allocator = Allocator::default();
    let parsed = parse(&allocator, source);
    assert_eq!(parsed.diagnostics.errors().count(), 0);
    assert!(parsed.tsa.errors.is_empty());
    let [construct] = parsed.tsa.constructs.as_slice() else {
        panic!()
    };
    let TsaBody::Statement(statements) = &construct.body else {
        panic!()
    };
    let [
        Statement::TSTypeAliasDeclaration(alias),
        Statement::VariableDeclaration(declaration),
        Statement::ImportDeclaration(import),
        Statement::FunctionDeclaration(function),
    ] = statements.as_slice()
    else {
        panic!()
    };
    let TSType::TSIndexedAccessType(indexed) = &alias.type_annotation else {
        panic!()
    };
    let TSType::TSLiteralType(literal) = &indexed.index_type else {
        panic!()
    };
    assert!(matches!(literal.literal, TSLiteral::StringLiteral(_)));
    let Some(Expression::ObjectExpression(object)) = &declaration.declarations[0].init else {
        panic!()
    };
    let [ObjectPropertyKind::ObjectProperty(property)] = object.properties.as_slice() else {
        panic!()
    };
    assert!(matches!(property.key, PropertyKey::StaticStringLiteral(_)));
    assert_eq!(text(source, import.source.span), "#<StringLiteral>(g)");
    let body = function.body.as_ref().unwrap();
    assert!(body.directives.is_empty());
    assert!(matches!(
        body.statements.as_slice(),
        [Statement::ExpressionStatement(_)]
    ));
    assert_eq!(parsed.tsa.holes.len(), 4);
}

#[test]
fn string_hole_is_not_a_binding() {
    let summary = summarize("const s = #<Statement>{ let #<StringLiteral>(a) = 1; };");
    assert_ne!(summary.diagnostics, 0);
}

#[test]
fn attributes_are_syntax_errors() {
    for source in [
        "#[derive(oxc)]\nclass A {}",
        "class A extends Tsa {\n\t#[declare = #{ let a: number; }]\n\tm() {}\n}",
    ] {
        let summary = summarize(source);
        assert!(summary.diagnostics > 0, "{source}");
    }
}
