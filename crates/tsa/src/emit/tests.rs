use oxc_allocator::Allocator;
use oxc_ast::ast::{Expression, Statement};
use oxc_estree::{CompactSerializer, ESTree};
use oxc_parser::Parser;
use oxc_span::SourceType;

use super::{directives::DirectiveKind, emitted};
use crate::serialize::Offsets;

fn statement<'a>(allocator: &'a Allocator, text: &'a str) -> Statement<'a> {
    let mut parsed = crate::infer::parse(allocator, text, SourceType::ts());
    assert!(!parsed.diagnostics.has_errors(), "{text}");
    parsed.program.body.remove(0)
}

fn serialized(node: &impl ESTree) -> String {
    let mut serializer = CompactSerializer::new(true, false);
    node.serialize(&mut serializer);
    serializer.into_string()
}

fn expression(text: &str) -> String {
    let allocator = Allocator::default();
    let source = format!("({text});");
    let Statement::ExpressionStatement(statement) = statement(&allocator, &source) else {
        unreachable!();
    };
    let Expression::ParenthesizedExpression(inner) = &statement.expression else {
        unreachable!();
    };
    serialized(&inner.expression)
}

fn annotation(text: &str) -> String {
    let allocator = Allocator::default();
    let source = format!("type T = {text};");
    let Statement::TSTypeAliasDeclaration(alias) = statement(&allocator, &source) else {
        unreachable!();
    };
    serialized(&alias.type_annotation)
}

const RULE: &str = "import { type Program, Tsa } from '@misskey-dev/tsa-runtime';
class Rule extends Tsa {
	readonly name = 'rule';
	check(ast: Program) {
		return this.walk(ast, (node) => {
			if (node #= #<Expression>{ f(#(const x)) }) return #<Expression>{ g(#(x)) };
		});
	}
}
";

fn site(code: &str, captures: &[(&str, &str)]) -> String {
    let captures: Vec<String> = captures
        .iter()
        .map(|(name, annotation)| format!(r#"{{"name":"{name}","type":{annotation}}}"#))
        .collect();
    format!(r#"{{"code":{code},"captures":[{}]}}"#, captures.join(","))
}

fn responses(check: bool, modules: &[(&str, &str)], sites: &[String]) -> String {
    let modules: Vec<String> = modules
        .iter()
        .map(|(name, value)| format!(r#"{{"name":"{name}","value":{value}}}"#))
        .collect();
    format!(
        r#"{{"check":{check},"prefix":"$tsa","modules":[{}],"sites":[{}]}}"#,
        modules.join(","),
        sites.join(",")
    )
}

fn runtime_sites(names: &[&str]) -> Vec<String> {
    names
        .iter()
        .map(|name| site(&expression(&format!("$tsaruntime.{name}")), &[]))
        .collect()
}

fn rule_responses() -> String {
    let matched = expression(
        "$tsasubject?.type === \"CallExpression\" && $tsasubject.arguments.length === 1 && (x = $tsasubject.arguments[0]!, true)",
    );
    let captured = annotation("$tsatypes.Expression");
    let built = expression(
        "({ type: \"CallExpression\", callee: { type: \"Identifier\", name: \"g\" }, arguments: [$tsa0] }) satisfies $tsatypes.Expression",
    );
    responses(
        true,
        &[],
        &[site(&matched, &[("x", &captured)]), site(&built, &[])],
    )
}

fn mapped<'s>(emitted: &'s super::Emitted, source: &'s str) -> Vec<(&'s str, &'s str)> {
    emitted
        .mappings
        .iter()
        .map(|mapping| {
            (
                &emitted.code[mapping.generated.start as usize..mapping.generated.end as usize],
                &source[mapping.source.start as usize..mapping.source.end as usize],
            )
        })
        .collect()
}

#[test]
fn maps_the_satisfies_keyword_to_the_value_it_checks() {
    let source = "import { Tsa } from \"@misskey-dev/tsa-runtime\";
class Rule extends Tsa {
	build(t: TSType) {
		return #<Expression>{ #(t) };
	}
}
";
    let responses = site_responses(true, &expression("$tsa0 satisfies $tsatypes.Expression"));
    let emitted = emitted(source, &responses).expect("emitted");
    assert!(mapped(&emitted, source).contains(&("satisfies", "t")));
}

#[test]
fn spells_the_vocabulary_by_name() {
    let source = "import { type Expression as E, Tsa } from \"@misskey-dev/tsa-runtime\";
class Rule extends Tsa {
	build(t: E) {
		const Statement = 0;
		return #<E>{ #(t) };
	}
}
";
    let responses = site_responses(
        true,
        &expression("$tsa0 satisfies $tsatypes.Expression | $tsatypes.Statement | $tsatypes.Node"),
    );
    let emitted = emitted(source, &responses).expect("emitted");
    assert!(emitted.failures.is_empty());
    assert_eq!(
        emitted.code,
        "import { type Expression as E, Tsa } from \"@misskey-dev/tsa-runtime\";
import type * as s from \"@misskey-dev/tsa-runtime\";
import type { connection as r, Instance, Chain, Concrete, Returned, Member, Node } from \"@misskey-dev/tsa-runtime\";
const e = Tsa;
abstract class a extends e {}
interface i extends s.Lambda {
	readonly instance: Instance<this[\"self\"], o<this[\"library\"], this[\"self\"]> & Chain<typeof a, this[\"library\"], typeof e>>;
	readonly concrete?: true;
}
abstract class o<
	n,
	c
> {
	build(t: Concrete<E, n>): Concrete<Returned<Member<c, \"build\">>, n> {
		throw null;
	}
}
class Rule extends e {
	build(t: E) {
		const Statement = 0;
		return t satisfies E | s.Statement | Node;
	}
	declare readonly [r]?: i;
}
"
    );
}

#[test]
fn maps_the_string_literals_that_the_printer_writes_in_place() {
    let answers = responses(true, &[], &[]);
    for declaration in [
        "declare module \"m\" {}",
        "export * from \"./m\";",
        "export { a } from \"./m\";",
        "export type T = import(\"./m\").T;",
        "export enum E { \"a\" = 1 }",
        "export enum E { [\"a\"] = 1 }",
        "export enum E { [`a`] = 1 }",
        "import m = require(\"./m\");",
    ] {
        let source = format!("{declaration}\nexport class Rule {{}}\n");
        assert!(emitted(&source, &answers).is_some(), "{source}");
    }
}

#[test]
fn emits_nothing_when_the_code_to_insert_cannot_be_read() {
    let source = "import { type Expression, Tsa } from \"@misskey-dev/tsa-runtime\";
class Rule extends Tsa {
	build(t: Expression) {
		return #<Expression>{ #(t) };
	}
}
";
    let answers = |code: &str, module: &str| responses(true, &[("m", module)], &[site(code, &[])]);
    let readable = expression("$tsa0");
    let unreadable = r#"{"type":"Unknown"}"#;
    assert!(emitted(source, &answers(&readable, &readable)).is_some());
    assert!(emitted(source, &answers(unreadable, &readable)).is_none());
    assert!(emitted(source, &answers(&readable, unreadable)).is_none());
    let without_captures = format!(
        r#"{{"check":true,"prefix":"$tsa","modules":[{{"name":"m","value":{readable}}}],"sites":[{{"code":{readable}}}]}}"#
    );
    assert!(emitted(source, &without_captures).is_none());
}

#[test]
fn leaves_walk_as_a_call_on_the_instance() {
    let emitted = emitted(RULE, &rule_responses()).expect("emitted");
    assert!(emitted.failures.is_empty());
    assert_eq!(
        emitted.code,
        "import { type Program, Tsa } from \"@misskey-dev/tsa-runtime\";
import type * as s from \"@misskey-dev/tsa-runtime\";
import type { connection as n, Instance, Chain, Concrete, Member, Returned, Expression } from \"@misskey-dev/tsa-runtime\";
const t = Tsa;
abstract class a extends t {}
interface o extends s.Lambda {
	readonly instance: Instance<this[\"self\"], i<this[\"library\"], this[\"self\"]> & Chain<typeof a, this[\"library\"], typeof t>>;
	readonly concrete?: true;
}
abstract class i<
	e,
	r
> {
	declare readonly name: Concrete<Member<r, \"name\">, e>;
	check(ast: Concrete<Program, e>): Concrete<Returned<Member<r, \"check\">>, e> {
		throw null;
	}
}
class Rule extends t {
	readonly name = \"rule\";
	check(ast: Program) {
		return this.walk(ast, (node) => {
			let e;
			{
				let x!: Expression;
				if (e = node, e?.type === \"CallExpression\" && e.arguments.length === 1 && (x = e.arguments[0]!, true)) return false && (() => async function* (this: any) {
					var r: any;
					{
						let g!: l;
						g(r);
					}
				})() || {
					type: \"CallExpression\",
					callee: {
						type: \"Identifier\",
						name: \"g\"
					},
					arguments: [x]
				} satisfies Expression;
			}
		});
	}
	declare readonly [n]?: o;
}
type l = typeof g;
"
    );
    assert!(!ignored_at(&emitted, "ast: Program", 0));
    let mapped = mapped(&emitted, RULE);
    for pair in [
        ("check", "check"),
        ("Program", "Program"),
        ("walk", "walk"),
        ("x", "x"),
        ("e", "node #= #<Expression>{ f(#(const x)) }"),
        ("node", "node"),
        ("\"g\"", "#<Expression>{ g(#(x)) }"),
        ("g", "g"),
        ("r", "#(x)"),
    ] {
        assert!(mapped.contains(&pair), "{pair:?}");
    }
    assert_eq!(
        mapped.iter().filter(|&&pair| pair == ("x", "x")).count(),
        3,
        "the declaration, the assignment and the use"
    );
}

#[test]
fn covers_the_next_line_of_each_directive() {
    let source = "import { Tsa } from \"@misskey-dev/tsa-runtime\";
export class Rule extends Tsa {
	// @ts-expect-error
	readonly label: number = \"rule\";
	check() {
		// @ts-ignore

		// note
		return this.label;
	}
	build() {
		return #<Expression>{ 0 };
	}
}
";
    let emitted = emitted(source, &build_responses(true)).expect("emitted");
    assert!(!emitted.code.contains("@ts-"));
    let covered: Vec<_> = emitted
        .directives
        .iter()
        .map(|(directive, ranges)| {
            (
                &source[directive.comment.start as usize..directive.comment.end as usize],
                directive.kind == DirectiveKind::ExpectError,
                ranges
                    .iter()
                    .map(|range| &emitted.code[range.start as usize..range.end as usize])
                    .collect::<Vec<_>>(),
            )
        })
        .collect();
    assert_eq!(
        covered,
        [
            (
                "// @ts-expect-error",
                true,
                vec!["readonly label: number = \"rule\""]
            ),
            ("// @ts-ignore", false, vec!["return this.label"]),
        ]
    );
}

#[test]
fn reports_captures_outside_an_if_condition() {
    let source = "import { Tsa } from \"@misskey-dev/tsa-runtime\";
class Rule extends Tsa {
	check(node: unknown) {
		return node #= #<Expression>{ f(#(const x)) };
	}
}
";
    let matched = expression("(x = $tsasubject, true)");
    let captured = annotation("unknown");
    let answers = responses(true, &[], &[site(&matched, &[("x", &captured)])]);
    let emitted = emitted(source, &answers).expect("emitted");
    assert_eq!(
        failures(&emitted, source),
        [(
            "CapturePlacement",
            "node #= #<Expression>{ f(#(const x)) }",
            None
        )]
    );
}

#[test]
fn keeps_hole_values_where_no_connection_answers() {
    let source = "export const items = #<Expression[]>{ #(first), #(...rest) };\n";
    let emitted = emitted(source, &responses(true, &[], &[])).expect("emitted");
    assert_eq!(emitted.code, "export const items = [first, ...rest];\n");
    assert!(mapped(&emitted, source).contains(&("rest", "rest")));
}

#[test]
fn passes_files_without_derives_through() {
    let source = "const x = 1;";
    let emitted = emitted(source, &responses(true, &[], &[])).expect("emitted");
    assert_eq!(emitted.code, "const x = 1;\nexport {};\n");
    assert!(emitted.unchecked.is_empty());
    assert_eq!(mapped(&emitted, source), [("const x = 1;", "const x = 1;")]);
    assert_eq!(
        emitted
            .mappings
            .iter()
            .map(|mapping| mapping.verbatim)
            .collect::<Vec<_>>(),
        [true]
    );
}

#[test]
fn passes_unparsable_files_through_unchecked() {
    let source = "const x = ;";
    let emitted = emitted(source, &responses(true, &[], &[])).expect("emitted");
    assert_eq!(emitted.code, source);
    assert!(!emitted.unchecked.is_empty());
}

#[test]
fn blanks_the_quotes_an_unparsable_file_still_reads() {
    let source = "if (n #= #<Expression>{ x }) {}\nconst q = #<Expression>{\n\t1\n};\nconst r = #<Expression>{ 1 ;\n";
    let emitted = emitted(source, &responses(true, &[], &[])).expect("emitted");
    assert_eq!(
        emitted.code,
        "if (0                      ) {}\nconst q = 0             \n  \n ;\nconst r = #<Expression>{ 1 ;\n"
    );
    assert!(!emitted.unchecked.is_empty());
}

#[test]
fn checks_built_quotes_against_declared_names() {
    let source = "import { Tsa, declare } from '@misskey-dev/tsa-runtime';
@declare(#{
	namespace ts { export interface Node { kind: number } }
	type Shape = { size: number };
	let count: number;
	import { readFileSync } from \"node:fs\";
})
class Rule extends Tsa {
	@declare(#{ let shape: Shape; })
	build(extra: number) {
		return #<Statement[]>{
			count = shape.size + #(extra) + undefined;
			let node: ts.Node;
			let read: typeof readFileSync;
			let entries: Record<string, Missing>;
		};
	}
}
";
    let responses = site_responses(true, &expression("[$tsa0]"));
    let emitted = emitted(source, &responses).expect("emitted");
    assert!(emitted.failures.is_empty());
    assert_eq!(
        emitted.code,
        "import { Tsa } from \"@misskey-dev/tsa-runtime\";
import type * as n from \"@misskey-dev/tsa-runtime\";
import type { connection as t, Instance, Chain, Concrete, Returned, Member } from \"@misskey-dev/tsa-runtime\";
const e = Tsa;
abstract class a extends e {}
interface r extends n.Lambda {
	readonly instance: Instance<this[\"self\"], s<this[\"library\"], this[\"self\"]> & Chain<typeof a, this[\"library\"], typeof e>>;
	readonly concrete?: true;
}
abstract class s<
	i,
	c
> {
	build(extra: number): Concrete<Returned<Member<c, \"build\">>, i> {
		throw null;
	}
}
class Rule extends e {
	build(extra: number) {
		return false && (() => {
			declare var readFileSync: any;
			type readFileSync = any;
			declare namespace ts {
				export interface Node {
					kind: number;
				}
			}
			type Shape = {
				size: number;
			};
			declare let count: number;
			return () => {
				declare let shape: Shape;
				return async function* (this: any) {
					var i: any;
					{
						count = shape.size + i + undefined;
						let node: ts.Node;
						let read: typeof readFileSync;
						let entries: globalThis.Record<string, globalThis.Missing>;
						(null as unknown) as [typeof node, typeof read, typeof entries];
					}
				};
			};
		})() || [extra];
	}
	declare readonly [t]?: r;
}
declare namespace l {
	namespace ts {
		export interface Node {
			kind: number;
		}
	}
	type Shape = {
		size: number;
	};
	let count: number;
}
declare namespace o {
	namespace ts {
		export interface Node {
			kind: number;
		}
	}
	type Shape = {
		size: number;
	};
	let count: number;
	namespace i {
		let shape: Shape;
	}
}
"
    );
    let mapped = mapped(&emitted, source);
    for pair in [
        ("count", "count"),
        ("shape", "shape"),
        ("i", "#(extra)"),
        ("Node", "Node"),
        ("Missing", "Missing"),
        ("kind", "kind"),
        ("Shape", "Shape"),
    ] {
        assert!(mapped.contains(&pair), "{pair:?}");
    }
}

#[test]
fn links_imports_to_declared_modules() {
    let source = "import { Tsa, declare } from '@misskey-dev/tsa-runtime';
class Rule extends Tsa {
	@declare(#{
		declare module #<StringLiteral>(path) {
			export interface Shape { size: number }
			const version: string;
			export default version;
		}
	})
	build(path: string, other: string) {
		return #<Statement[]>{
			import current, { Shape, missing } from #<StringLiteral>(path);
			import * as all from #<StringLiteral>(other);
			const shape: Shape = { size: current.length + all.size };
		};
	}
}
";
    let responses = site_responses(true, &expression("[$tsa0, $tsa1]"));
    let emitted = emitted(source, &responses).expect("emitted");
    assert_eq!(
        failures(&emitted, source),
        [(
            "NoExportedMember",
            "missing",
            Some("#<StringLiteral>(path)")
        )]
    );
    assert_eq!(
        emitted.code,
        "import { Tsa } from \"@misskey-dev/tsa-runtime\";
import type * as s from \"@misskey-dev/tsa-runtime\";
import type { connection as a, Instance, Chain, Concrete, Returned, Member } from \"@misskey-dev/tsa-runtime\";
import type * as n from \"@misskey-dev/tsa-runtime\";
const r = Tsa;
abstract class o extends r {}
interface i extends s.Lambda {
	readonly instance: Instance<this[\"self\"], p<this[\"library\"], this[\"self\"]> & Chain<typeof o, this[\"library\"], typeof r>>;
	readonly concrete?: true;
}
abstract class p<
	e,
	c
> {
	build(path: string, other: string): Concrete<Returned<Member<c, \"build\">>, e> {
		throw null;
	}
}
class Rule extends r {
	build(path: string, other: string) {
		return false && ((c) => {
			declare namespace e {
				interface Shape {
					size: number;
				}
				const version: string;
				export import t = e.version;
				export { Shape, version };
				export namespace m {
					export import Shape = e.Shape;
					import l = e.t;
					export { l as default };
				}
			}
			return async function* (this: any) {
				import current = e.t;
				import Shape = e.Shape;
				{
					const all = (null as unknown) as n.ExportsOf<typeof c>;
					const shape: Shape = { size: current.length + all.size };
					(null as unknown) as [typeof shape];
				}
			};
		})(other) || [path, other];
	}
	declare readonly [a]?: i;
}
declare namespace h {
	namespace e {
		interface Shape {
			size: number;
		}
		const version: string;
		export import t = e.version;
		export { Shape, version };
		export namespace m {
			export import Shape = e.Shape;
			import c = e.t;
			export { c as default };
		}
	}
}
"
    );
    let mapped = mapped(&emitted, source);
    for pair in [
        ("all", "all"),
        ("current", "current"),
        ("Shape", "Shape"),
        ("version", "version"),
    ] {
        assert!(mapped.contains(&pair), "{pair:?}");
    }
}

#[test]
fn reports_value_holes_in_declare() {
    let source = "import { Tsa, declare } from '@misskey-dev/tsa-runtime';
@declare(#{ import { shape } from #<StringLiteral>(path); let size: number; })
class Rule extends Tsa {
	build() {
		return #<Expression>{ size };
	}
}
";
    let responses = build_responses(true);
    let emitted = emitted(source, &responses).expect("emitted");
    assert_eq!(
        failures(&emitted, source),
        [("ValueHoleInDeclare", "#<StringLiteral>(path)", None)]
    );
}

#[test]
fn spells_generated_names_around_the_names_in_use() {
    let source = "import { Tsa, declare } from '@misskey-dev/tsa-runtime';
@declare(#{ let size: number; })
class Rule extends Tsa {
	build(_a: number) {
		return #<Expression>{ size };
	}
}
";
    let responses = build_responses(true);
    let emitted = emitted(source, &responses).expect("emitted");
    assert!(
        emitted
            .code
            .ends_with("declare namespace c {\n\tlet size: number;\n}\n")
    );
}

#[test]
fn leaves_undeclared_names_to_the_environment() {
    let source = "import { Tsa, declare } from '@misskey-dev/tsa-runtime';
@declare(#{ let plain: number; })
class Rule extends Tsa {
	build(count: number) {
		return #<Statement[]>{
			const r: Record<string, string> = { a: plain };
			f(plain, count);
		};
	}
}
";
    let responses = build_responses(true);
    let emitted = emitted(source, &responses).expect("emitted");
    let code = &emitted.code;
    assert!(code.contains("let count!: "));
    assert!(code.contains("let f!: "));
    assert!(code.contains("const r: globalThis.Record<string, string> = { a: plain };"));
    assert!(code.contains("f(plain, count);"));
    assert!(code.contains("= typeof count;"));
    assert!(code.contains("= typeof f;"));
    assert!(!code.contains("type Record"));
    let ignored = |text: &str| ignored_at(&emitted, text, 0);
    assert!(ignored("Record<"));
    assert!(!ignored("globalThis.Record"));
    assert!(ignored("let count!"));
    assert!(ignored("let f!"));
    assert!(ignored("= typeof count;"));
    assert!(ignored("declare let plain"));
    assert!(!ignored("f(plain"));
    assert!(!ignored("count);"));
    assert!(!ignored("a: plain"));
}

#[test]
fn reads_names_the_module_binds_through_global_this() {
    let source = "import { Tsa, declare } from '@misskey-dev/tsa-runtime';
const describe = 1;
@declare(#{ let plain: number; })
class Rule extends Tsa {
	build() {
		return #<Statement[]>{
			describe(plain);
			interface Named extends Base {
				plain: typeof plain;
			}
		};
	}
}
";
    let responses = build_responses(true);
    let emitted = emitted(source, &responses).expect("emitted");
    let code = &emitted.code;
    assert!(code.contains("let describe!: "));
    assert!(code.contains("= typeof globalThis.describe;"));
    assert!(code.contains("interface Named extends globalThis.Base {"));
    let ignored = |text: &str| ignored_at(&emitted, text, 0);
    assert!(ignored("Base {"));
    assert!(!ignored("globalThis.Base"));
    assert!(!ignored("describe(plain)"));
}

#[test]
fn maps_declarations_that_keep_initializers() {
    let source = "import { Tsa, declare } from '@misskey-dev/tsa-runtime';
@declare(#{ let size: number = 1; })
class Rule extends Tsa {
	build() {
		return #<Expression>{ size };
	}
}
";
    let responses = build_responses(true);
    let emitted = emitted(source, &responses).expect("emitted");
    assert!(
        emitted
            .code
            .ends_with("declare namespace c {\n\tlet size: number = 1;\n}\n")
    );
    assert!(mapped(&emitted, source).contains(&("1", "1")));
}

fn site_responses(check: bool, code: &str) -> String {
    responses(check, &[], &[site(code, &[])])
}

fn build_responses(check: bool) -> String {
    site_responses(check, &expression("null"))
}

fn failures<'s>(
    emitted: &super::Emitted,
    source: &'s str,
) -> Vec<(&'static str, &'s str, Option<&'s str>)> {
    emitted
        .failures
        .iter()
        .map(|failure| {
            let node = failure.node(&mut Offsets(None));
            (
                node.kind,
                node.span.source_text(source),
                node.module.map(|module| module.source_text(source)),
            )
        })
        .collect()
}

fn ignored_at(emitted: &super::Emitted, text: &str, nth: usize) -> bool {
    let at = emitted
        .code
        .match_indices(text)
        .nth(nth)
        .map(|(at, _)| at)
        .expect("found");
    emitted
        .ignored
        .iter()
        .any(|range| range.start as usize <= at && at < range.end as usize)
}

#[test]
fn spells_labels_with_the_names_written() {
    let source = "import { Tsa, declare } from '@misskey-dev/tsa-runtime';
class Rule extends Tsa {
	@declare(#{ interface Point { x: number } let #(p: void): Point; })
	build(p: symbol, e: unknown) {
		return #<Expression>{ #(p: e).x };
	}
}
";
    let emitted = emitted(source, &build_responses(true)).expect("emitted");
    assert!(emitted.failures.is_empty());
    assert_eq!(
        emitted.code,
        "import { Tsa } from \"@misskey-dev/tsa-runtime\";
import type * as t from \"@misskey-dev/tsa-runtime\";
import type { connection as s, Instance, Chain, Concrete, Returned, Member } from \"@misskey-dev/tsa-runtime\";
const n = Tsa;
abstract class r extends n {}
interface a extends t.Lambda {
	readonly instance: Instance<this[\"self\"], i<this[\"library\"], this[\"self\"]> & Chain<typeof r, this[\"library\"], typeof n>>;
	readonly concrete?: true;
}
abstract class i<
	o,
	l
> {
	build(p: symbol, e: unknown): Concrete<Returned<Member<l, \"build\">>, o> {
		throw null;
	}
}
class Rule extends n {
	build(p: symbol, e: unknown) {
		return false && ((o) => {
			interface Point {
				x: number;
			}
			declare let p: Point;
			return async function* (this: any) {
				{
					p.x;
				}
			};
		})(p satisfies symbol) || null;
	}
	declare readonly [s]?: a;
}
declare namespace c {
	interface Point {
		x: number;
	}
	let p: Point;
}
"
    );
}

#[test]
fn spells_labels_apart_from_names_in_the_quote() {
    let source = "import { Tsa } from \"@misskey-dev/tsa-runtime\";
class Rule extends Tsa {
	build(q: symbol) {
		return #<Statement[]>{ const q = 1; const #(q: void) = q; };
	}
}
";
    let emitted = emitted(source, &build_responses(true)).expect("emitted");
    assert!(emitted.code.contains("const q = 1;\n\t\t\t\tconst i = q;"));
}

#[test]
fn links_declared_modules_through_labels() {
    let source = "import { Tsa, declare } from '@misskey-dev/tsa-runtime';
const types: symbol = Symbol();
@declare(#{
	declare module #<StringLiteral>(types: void) {
		const size: number;
	}
})
class Rule extends Tsa {
	build(path: string) {
		return #<Statement[]>{
			import { size, absent } from #<StringLiteral>(types: path);
			f(size, absent);
		};
	}
}
";
    let emitted = emitted(source, &build_responses(true)).expect("emitted");
    assert_eq!(
        failures(&emitted, source),
        [(
            "NoExportedMember",
            "absent",
            Some("#<StringLiteral>(types: path)")
        )]
    );
    assert!(emitted.code.contains("import size = e.size;"));
}

#[test]
fn reports_imports_missing_from_declared_modules() {
    let source = "import { Tsa, declare } from '@misskey-dev/tsa-runtime';
class Rule extends Tsa {
	@declare(#{
		declare module #<StringLiteral>(path) {
			const size: number;
		}
		declare module #<StringLiteral>(open) {
			export * from \"elsewhere\";
		}
	})
	build(path: string, open: string) {
		return #<Statement[]>{
			import fallback, { size, absent } from #<StringLiteral>(path);
			import { anything } from #<StringLiteral>(open);
			f(fallback, size, absent, anything);
		};
	}
}
";
    let emitted = emitted(source, &build_responses(true)).expect("emitted");
    assert_eq!(
        failures(&emitted, source),
        [
            (
                "NoDefaultExport",
                "fallback",
                Some("#<StringLiteral>(path)")
            ),
            ("NoExportedMember", "absent", Some("#<StringLiteral>(path)")),
        ]
    );
    let code = &emitted.code;
    assert!(code.contains("import size = e.size;"));
    assert!(code.contains("var absent: any;"));
    assert!(code.contains("var anything: any;"));
    assert!(code.contains("var fallback: any;"));
}

#[test]
fn leaves_checks_out_of_the_code_to_run() {
    let source = "import { Tsa, declare } from '@misskey-dev/tsa-runtime';
class Rule extends Tsa {
	@declare(#{ declare module #<StringLiteral>(path) { const size: number; } })
	build(path: string) {
		return #<Statement[]>{
			import { absent } from #<StringLiteral>(path);
			f(absent);
		};
	}
}
";
    let emitted = emitted(source, &build_responses(false)).expect("emitted");
    assert!(emitted.failures.is_empty());
    assert!(emitted.ignored.is_empty());
    assert_eq!(
        emitted.code,
        "import { Tsa } from \"@misskey-dev/tsa-runtime\";
class Rule extends Tsa {
	build(path: string) {
		return null;
	}
}
"
    );
}

#[test]
fn ignores_the_copies_of_declarations() {
    let source = "import { Tsa, declare } from '@misskey-dev/tsa-runtime';
@declare(#{ let count: number; })
class Rule extends Tsa {
	@declare(#{ let shape: string; })
	build() {
		return #<Expression>{ count + shape.length };
	}
}
";
    let emitted = emitted(source, &build_responses(true)).expect("emitted");
    assert_eq!(
        emitted.code,
        "import { Tsa } from \"@misskey-dev/tsa-runtime\";
import type * as t from \"@misskey-dev/tsa-runtime\";
import type { connection as n, Instance, Chain, Concrete, Returned, Member } from \"@misskey-dev/tsa-runtime\";
const e = Tsa;
abstract class s extends e {}
interface a extends t.Lambda {
	readonly instance: Instance<this[\"self\"], r<this[\"library\"], this[\"self\"]> & Chain<typeof s, this[\"library\"], typeof e>>;
	readonly concrete?: true;
}
abstract class r<
	c,
	l
> {
	build(): Concrete<Returned<Member<l, \"build\">>, c> {
		throw null;
	}
}
class Rule extends e {
	build() {
		return false && (() => {
			declare let count: number;
			return () => {
				declare let shape: string;
				return async function* (this: any) {
					{
						count + shape.length;
					}
				};
			};
		})() || null;
	}
	declare readonly [n]?: a;
}
declare namespace i {
	let count: number;
}
declare namespace o {
	let count: number;
	namespace c {
		let shape: string;
	}
}
"
    );
    assert!(ignored_at(&emitted, "let count", 0));
    assert!(ignored_at(&emitted, "let shape", 0));
    assert!(!ignored_at(&emitted, "count + shape", 0));
    assert!(!ignored_at(&emitted, "let count", 1));
    assert!(ignored_at(&emitted, "let count", 2));
    assert!(!ignored_at(&emitted, "let shape", 1));
    let mapped = mapped(&emitted, source);
    assert_eq!(
        mapped
            .iter()
            .filter(|&&pair| pair == ("count", "count"))
            .count(),
        4
    );
}

#[test]
fn binds_namespace_imports_to_namespaces_of_their_names() {
    let source = "import { Tsa, declare } from '@misskey-dev/tsa-runtime';
class Rule extends Tsa {
	@declare(#{
		type Need<T extends string> = T;
		declare module #<StringLiteral>(path) {
			export enum E { A }
			export type V = Need<E>;
			export class K<T> { t: T }
			export default function (): { x: number };
		}
	})
	build(path: string) {
		return #<Statement[]>{
			import * as ns from #<StringLiteral>(path);
			import { E } from #<StringLiteral>(path);
			ns.E.A;
		};
	}
}
";
    let emitted = emitted(source, &build_responses(true)).expect("emitted");
    assert!(emitted.failures.is_empty());
    assert_eq!(
        emitted.code,
        "import { Tsa } from \"@misskey-dev/tsa-runtime\";
import type * as s from \"@misskey-dev/tsa-runtime\";
import type { connection as a, Instance, Chain, Concrete, Returned, Member } from \"@misskey-dev/tsa-runtime\";
const t = Tsa;
abstract class n extends t {}
interface o extends s.Lambda {
	readonly instance: Instance<this[\"self\"], p<this[\"library\"], this[\"self\"]> & Chain<typeof n, this[\"library\"], typeof t>>;
	readonly concrete?: true;
}
abstract class p<
	e,
	i
> {
	build(path: string): Concrete<Returned<Member<i, \"build\">>, e> {
		throw null;
	}
}
class Rule extends t {
	build(path: string) {
		return false && (() => {
			type Need<T extends string> = T;
			declare namespace e {
				enum E {
					A
				}
				type V = Need<E>;
				class K<T> {
					t: T;
				}
				export default function(): {
					x: number;
				};
				export const r: typeof e.default;
				export { E, V, K };
				export namespace i {
					export import E = e.E;
					export import K = e.K;
					export import V = e.V;
					import m = e.r;
					export { m as default };
				}
			}
			return async function* (this: any) {
				namespace ns {
					export import E = e.E;
					export import K = e.K;
					export import V = e.V;
					import i = e.r;
					export { i as default };
				}
				import E = e.E;
				{
					ns.E.A;
				}
			};
		})() || null;
	}
	declare readonly [a]?: o;
}
declare namespace c {
	type Need<T extends string> = T;
	namespace e {
		enum E {
			A
		}
		type V = Need<E>;
		class K<T> {
			t: T;
		}
		export default function(): {
			x: number;
		};
		export const r: typeof e.default;
		export { E, V, K };
		export namespace i {
			export import E = e.E;
			export import K = e.K;
			export import V = e.V;
			import m = e.r;
			export { m as default };
		}
	}
}
"
    );
    assert!(!ignored_at(&emitted, "ns.E.A", 0));
    assert!(!ignored_at(&emitted, "type V = Need<E>;", 1));
    assert!(!ignored_at(&emitted, "function(): {", 1));
    assert!(ignored_at(&emitted, "export default ", 1));
    assert!(ignored_at(&emitted, "export const r", 1));
    assert!(ignored_at(&emitted, "export { E, V, K };", 1));
    assert!(ignored_at(&emitted, "export namespace i", 1));
    let mapped = mapped(&emitted, source);
    assert!(mapped.contains(&("ns", "ns")));
    assert!(mapped.contains(&("V", "V")));
}

#[test]
fn types_default_imports_of_anonymous_classes() {
    let source = "import { Tsa, declare } from '@misskey-dev/tsa-runtime';
class Rule extends Tsa {
	@declare(#{
		declare module #<StringLiteral>(path) {
			export interface Shape { size: number }
			export default class<T extends Shape> { t: T }
		}
	})
	build(path: string) {
		return #<Statement[]>{
			import D from #<StringLiteral>(path);
			new D();
		};
	}
}
";
    let emitted = emitted(source, &build_responses(true)).expect("emitted");
    assert!(emitted.failures.is_empty());
    assert_eq!(
        emitted.code,
        "import { Tsa } from \"@misskey-dev/tsa-runtime\";
import type * as r from \"@misskey-dev/tsa-runtime\";
import type { connection as s, Instance, Chain, Concrete, Returned, Member } from \"@misskey-dev/tsa-runtime\";
const t = Tsa;
abstract class n extends t {}
interface p extends r.Lambda {
	readonly instance: Instance<this[\"self\"], o<this[\"library\"], this[\"self\"]> & Chain<typeof n, this[\"library\"], typeof t>>;
	readonly concrete?: true;
}
abstract class o<
	e,
	i
> {
	build(path: string): Concrete<Returned<Member<i, \"build\">>, e> {
		throw null;
	}
}
class Rule extends t {
	build(path: string) {
		return false && (() => {
			declare namespace e {
				interface Shape {
					size: number;
				}
				export default class<T extends Shape> {
					t: T;
				}
				export const a: typeof e.default;
				export { Shape };
				export namespace i {
					export import Shape = e.Shape;
					import c = e.a;
					export { c as default };
				}
			}
			return async function* (this: any) {
				declare const D: typeof e.default;
				type D<T extends e.Shape> = e.default<T>;
				{
					new D();
				}
			};
		})() || null;
	}
	declare readonly [s]?: p;
}
declare namespace l {
	namespace e {
		interface Shape {
			size: number;
		}
		export default class<T extends Shape> {
			t: T;
		}
		export const a: typeof e.default;
		export { Shape };
		export namespace i {
			export import Shape = e.Shape;
			import c = e.a;
			export { c as default };
		}
	}
}
"
    );
    assert!(ignored_at(&emitted, "export default ", 1));
    assert!(!ignored_at(&emitted, "class<T extends Shape>", 1));
    assert!(!ignored_at(&emitted, "new D()", 0));
    let mapped = mapped(&emitted, source);
    assert!(mapped.contains(&("D", "D")));
}

#[test]
fn checks_the_statements_that_a_module_type_reaches() {
    let source = "import { Tsa, declare } from '@misskey-dev/tsa-runtime';
class Rule extends Tsa {
	@declare(#{ declare module #<StringLiteral>(path) { export interface Shape { size: number } } })
	build(path: string, other: string) {
		return #<Statement[]>{
			function typed(shape: import(#<StringLiteral>(path)).Shape) { shape.size; }
			import type { Shape } from #<StringLiteral>(path);
			function named(shape: Shape) { shape.size; }
			function queried(all: typeof import(#<StringLiteral>(other))) { all.size; }
			function loose(shape: import(#<StringLiteral>(other)).Shape) { shape.size; }
		};
	}
}
";
    let emitted = emitted(source, &build_responses(true)).expect("emitted");
    assert!(emitted.failures.is_empty());
    assert!(!ignored_at(&emitted, "shape.size", 0));
    assert!(!ignored_at(&emitted, "shape.size", 1));
    assert!(!ignored_at(&emitted, "all.size", 0));
    assert!(ignored_at(&emitted, "shape.size", 2));
}

#[test]
fn binds_named_imports_of_assigned_exports() {
    let source = "import { Tsa, declare } from '@misskey-dev/tsa-runtime';
class Rule extends Tsa {
	@declare(#{
		declare module #<StringLiteral>(q) { interface Options { a: number } const options: Options; export = options; }
		declare module #<StringLiteral>(c) { enum C { E } namespace C { const n: number; } export = C; }
	})
	build(q: string, c: string) {
		return #<Statement[]>{
			import { a, b } from #<StringLiteral>(q);
			import { n, E, m } from #<StringLiteral>(c);
			f(a, b, n, E, m);
		};
	}
}
";
    let emitted = emitted(source, &build_responses(true)).expect("emitted");
    assert!(emitted.failures.is_empty());
    let code = &emitted.code;
    assert!(code.contains("const a = (null as unknown) as typeof t.r.a;"));
    assert!(code.contains("const b = (null as unknown) as typeof t.r.b;"));
    assert!(code.contains("import n = e.s.n;"));
    assert!(code.contains("import E = e.s.E;"));
    assert!(code.contains("const m = (null as unknown) as typeof e.s.m;"));
    assert!(!ignored_at(&emitted, "b;", 0));
    assert!(!ignored_at(&emitted, "m;", 0));
    assert!(ignored_at(&emitted, "import n", 0));
    let mapped = mapped(&emitted, source);
    assert!(mapped.contains(&("b", "b")));
    assert!(mapped.contains(&("m", "m")));
}

#[test]
fn ignores_the_copies_in_quotes_given_as_values() {
    let source = "import { Tsa, declare } from '@misskey-dev/tsa-runtime';
@declare(#{ let size: number; })
class Rule extends Tsa {
	build(names: string[]) {
		return #<Expression[]>{ #(...names.map((name) => #<Expression>{ size + name })) };
	}
}
";
    let outer = expression("[...$tsa0]");
    let inner = expression("null");
    let answers = responses(true, &[], &[site(&inner, &[]), site(&outer, &[])]);
    let emitted = emitted(source, &answers).expect("emitted");
    assert_eq!(emitted.code.matches("declare let size").count(), 1);
    assert!(ignored_at(&emitted, "declare let size", 0));
    assert!(!ignored_at(&emitted, "size + ", 0));
}

const MEMBERS: &str = "import { type Expression, Tsa } from \"@misskey-dev/tsa-runtime\";
class Rule extends Tsa {
	readonly visitor = {
		CallExpression(node: Expression) {
			return #<Expression>{ g(#(node)) };
		},
	};
	static build(t: Expression) {
		return #<Expression>{ h(#(t)) };
	}
	check(t: Expression) {
		return () => #<Expression>{ g() };
	}
}
";

fn members_responses(check: bool) -> String {
    let sites = [
        "$tsaruntime.template([\"g(\", [$tsa0, \")\"]]) satisfies $tsatypes.Expression",
        "$tsaruntime.template([\"h(\", [$tsa0, \")\"]]) satisfies $tsatypes.Expression",
        "$tsaruntime.template([\"g()\"]) satisfies $tsatypes.Expression",
    ]
    .map(|code| site(&expression(code), &[]));
    responses(check, &[], &sites)
}

#[test]
fn binds_the_runtime_in_every_kind_of_member() {
    let source = "import { Tsa } from \"@misskey-dev/tsa-runtime\";
class Base extends Tsa {}
class Rule extends Base {
	constructor() {
		super(#<Expression>{ a });
	}
	get g() {
		return #<Expression>{ b };
	}
	set s(v: unknown) {
		v = #<Expression>{ c };
	}
	accessor x = #<Expression>{ d };
	static y = #<Expression>{ e };
	static {
		#<Expression>{ f };
	}
}
";
    let sites = runtime_sites(&["a", "b", "c", "d", "e", "f"]);
    let emitted = emitted(source, &responses(false, &[], &sites)).expect("emitted");
    assert!(emitted.failures.is_empty());
    assert_eq!(
        emitted.code,
        "import { Tsa } from \"@misskey-dev/tsa-runtime\";
import { runtime as s } from \"@misskey-dev/tsa-runtime\";
class Base extends Tsa {}
class Rule extends Base {
	constructor() {
		const t = new.target.prototype[s];
		super(t.a);
	}
	get g() {
		const t = this[s];
		return t.b;
	}
	set s(v: unknown) {
		const t = this[s];
		v = t.c;
	}
	get x() {
		return this.#r;
	}
	set x(v) {
		this.#r = v;
	}
	#r = ((t) => t.d)(this[s]);
	static y = ((t) => t.e)(this.prototype[s]);
	static {
		const t = this.prototype[s];
		t.f;
	}
}
"
    );
}

#[test]
fn binds_the_runtime_in_the_member_whose_body_holds_the_quote() {
    let source = "import { Tsa } from \"@misskey-dev/tsa-runtime\";
class Rule extends Tsa {
	build() {
		return class extends Tsa {
			[#<Expression>{ a } as never]() {}
			m(p = #<Expression>{ b }) {
				return p;
			}
		};
	}
}
";
    let sites = runtime_sites(&["a", "b"]);
    let emitted = emitted(source, &responses(false, &[], &sites)).expect("emitted");
    assert!(emitted.failures.is_empty());
    assert_eq!(
        emitted.code,
        "import { Tsa } from \"@misskey-dev/tsa-runtime\";
import { runtime as e } from \"@misskey-dev/tsa-runtime\";
class Rule extends Tsa {
	build() {
		const s = this[e];
		return class extends Tsa {
			[s.a as never]() {}
			m(p = s.b) {
				return p;
			}
		};
	}
}
"
    );
}

#[test]
fn binds_the_runtime_at_the_start_of_each_member() {
    let emitted = emitted(MEMBERS, &members_responses(true)).expect("emitted");
    assert!(emitted.failures.is_empty());
    assert_eq!(
        emitted.code,
        "import { type Expression, Tsa } from \"@misskey-dev/tsa-runtime\";
import { runtime as s } from \"@misskey-dev/tsa-runtime\";
import type * as a from \"@misskey-dev/tsa-runtime\";
import type { connection as o, Instance, Chain, Concrete, Member, Returned } from \"@misskey-dev/tsa-runtime\";
const n = Tsa;
abstract class c extends n {}
interface l extends a.Lambda {
	readonly instance: Instance<this[\"self\"], y<this[\"library\"], this[\"self\"]> & Chain<typeof c, this[\"library\"], typeof n>>;
	readonly concrete?: true;
}
abstract class y<
	e,
	r
> {
	declare readonly visitor: Concrete<Member<r, \"visitor\">, e>;
	check(t: Concrete<Expression, e>): Concrete<Returned<Member<r, \"check\">>, e> {
		throw null;
	}
}
class Rule extends n {
	readonly visitor = ((e) => ({ CallExpression(node: Expression) {
		return false && (() => async function* (this: any) {
			var t: any;
			{
				let g!: i;
				g(t);
			}
		})() || e.template([\"g(\", [node, \")\"]]) satisfies Expression;
	} }))(this[s]);
	static build(t: Expression) {
		const e = this.prototype[s];
		return false && (() => async function* (this: any) {
			var r: any;
			{
				let h!: p;
				h(r);
			}
		})() || e.template([\"h(\", [t, \")\"]]) satisfies Expression;
	}
	check(t: Expression) {
		const e = this[s];
		return () => false && (() => async function* (this: any) {
			{
				let g!: i;
				g();
			}
		})() || e.template([\"g()\"]) satisfies Expression;
	}
	declare readonly [o]?: l;
}
type i = typeof g;
type p = typeof h;
"
    );
}

#[test]
fn binds_the_runtime_in_the_code_to_run() {
    let emitted = emitted(MEMBERS, &members_responses(false)).expect("emitted");
    assert!(emitted.failures.is_empty());
    assert_eq!(
        emitted.code,
        "import { type Expression, Tsa } from \"@misskey-dev/tsa-runtime\";
import { runtime as e } from \"@misskey-dev/tsa-runtime\";
class Rule extends Tsa {
	readonly visitor = ((s) => ({ CallExpression(node: Expression) {
		return s.template([\"g(\", [node, \")\"]]) satisfies Expression;
	} }))(this[e]);
	static build(t: Expression) {
		const s = this.prototype[e];
		return s.template([\"h(\", [t, \")\"]]) satisfies Expression;
	}
	check(t: Expression) {
		const s = this[e];
		return () => s.template([\"g()\"]) satisfies Expression;
	}
}
"
    );
}
