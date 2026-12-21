use std::collections::{HashMap, HashSet};

use oxc_ast::{
    AstKind, AstType,
    ast::{Expression, ObjectProperty, Program},
};
use oxc_ast_visit::{
    Visit,
    walk::{walk_expression, walk_object_property},
};
use oxc_parser::tsa::{TsaHoleContent, TsaOutput};
use oxc_span::{GetSpan, Span};

use crate::goals::visit_body;

fn visit_host<'a>(
    visitor: &mut impl Visit<'a>,
    program: &Program<'a>,
    tsa: &TsaOutput<'a>,
    bodies: bool,
) {
    visitor.visit_program(program);
    for construct in &tsa.constructs {
        if let Some(subject) = &construct.subject {
            visitor.visit_expression(subject);
        }
        if bodies && let Some(inferred) = &construct.inferred {
            visit_body(visitor, &inferred.body);
        }
    }
    for hole in &tsa.holes {
        if let TsaHoleContent::Expression(expression) | TsaHoleContent::Spread(expression) =
            &hole.content
        {
            visitor.visit_expression(expression);
        }
    }
}

struct HoleNodes(HashMap<Span, Vec<AstType>>);

impl<'a> Visit<'a> for HoleNodes {
    fn enter_node(&mut self, kind: AstKind<'a>) {
        if let Some(nodes) = self.0.get_mut(&kind.span()) {
            nodes.push(kind.ty());
        }
    }
}

pub(crate) fn hole_nodes<'a>(program: &Program<'a>, tsa: &TsaOutput<'a>) -> Vec<Vec<AstType>> {
    let mut visitor = HoleNodes(
        tsa.holes
            .iter()
            .map(|hole| (hole.span, Vec::new()))
            .collect(),
    );
    visit_host(&mut visitor, program, tsa, true);
    tsa.holes
        .iter()
        .map(|hole| visitor.0.remove(&hole.span).unwrap_or_default())
        .collect()
}

struct HostQuotes {
    quotes: HashSet<Span>,
    seen: HashSet<Span>,
    expressions: HashSet<Span>,
    shorthand: bool,
}

impl<'a> Visit<'a> for HostQuotes {
    fn enter_node(&mut self, kind: AstKind<'a>) {
        let span = kind.span();
        if self.quotes.contains(&span) {
            self.seen.insert(span);
        }
    }

    fn visit_expression(&mut self, expression: &Expression<'a>) {
        if let Expression::Identifier(identifier) = expression
            && !self.shorthand
            && self.quotes.contains(&identifier.span)
        {
            self.expressions.insert(identifier.span);
        }
        walk_expression(self, expression);
    }

    fn visit_object_property(&mut self, property: &ObjectProperty<'a>) {
        let shorthand = std::mem::replace(&mut self.shorthand, property.shorthand);
        walk_object_property(self, property);
        self.shorthand = shorthand;
    }
}

pub(crate) fn misplaced_quotes<'a>(program: &Program<'a>, tsa: &TsaOutput<'a>) -> Vec<usize> {
    let quotes = tsa
        .constructs
        .iter()
        .map(|construct| construct.span)
        .collect();
    let mut visitor = HostQuotes {
        quotes,
        seen: HashSet::new(),
        expressions: HashSet::new(),
        shorthand: false,
    };
    visit_host(&mut visitor, program, tsa, false);
    tsa.constructs
        .iter()
        .enumerate()
        .filter(|(_, construct)| {
            visitor.seen.contains(&construct.span) && !visitor.expressions.contains(&construct.span)
        })
        .map(|(index, _)| index)
        .collect()
}

#[cfg(test)]
mod tests {
    use oxc_allocator::Allocator;
    use oxc_ast::AstType;
    use oxc_parser::Parser;

    use super::{hole_nodes, misplaced_quotes};
    use crate::SOURCE_TYPE;

    fn nodes(source: &str) -> Vec<Vec<AstType>> {
        let allocator = Allocator::default();
        let parsed = crate::infer::parse(&allocator, source, SOURCE_TYPE);
        assert_eq!(parsed.diagnostics.errors().count(), 0, "{source}");
        hole_nodes(&parsed.program, &parsed.tsa)
    }

    fn misplaced(source: &str) -> Vec<&str> {
        let allocator = Allocator::default();
        let parsed = crate::infer::parse(&allocator, source, SOURCE_TYPE);
        assert_eq!(parsed.diagnostics.errors().count(), 0, "{source}");
        misplaced_quotes(&parsed.program, &parsed.tsa)
            .into_iter()
            .map(|index| parsed.tsa.constructs[index].atom.source_text(source))
            .collect()
    }

    #[test]
    fn quotes_outside_expressions() {
        for source in [
            "export const t: #<Expression>{ 1 } = 1;",
            "type T = typeof #<Expression>{ 1 };",
            "const #<Expression>{ 1 } = 1;",
            "const o = { #<Expression>{ 1 }: 1 };",
            "const s = { #<Expression>{ 1 } };",
            "const m = a.#<Expression>{ 1 };",
            "export { #<Expression>{ 1 } };",
            "#<Expression>{ 1 }: for (;;) {}",
            "x #= #<Expression>{ 1 } = 1;",
            "x #= #<Expression>{ 1 } += 1;",
            "const f = (x #= #<Expression>{ 1 }) => 1;",
            "[x #= #<Expression>{ 1 }] = o;",
            "({ a: x #= #<Expression>{ 1 } } = o);",
            "for (x #= #<Expression>{ 1 } of xs) {}",
        ] {
            assert_eq!(misplaced(source), vec!["#<Expression>{ 1 }"], "{source}");
        }
        for source in [
            "const g = #<Statement>{ #<Expression>{ 1 }; };",
            "export default #<Expression>{ 1 };",
            "const n = new #<Expression>{ 1 }();",
            "const c = f(#<Expression>{ 1 }, ...[#<Expression>{ 2 }]);",
            "const h = #<Expression>{ f(#(xs.map(x => #<Expression>{ #(x) }))) };",
            "if (n #= #<Expression>{ #(#<Expression>{ 1 }) }) {}",
            "const b = x #= #<Expression>{ 1 };",
        ] {
            assert!(misplaced(source).is_empty(), "{source}");
        }
    }

    #[test]
    fn identifier_positions() {
        assert_eq!(
            nodes("const s = #<Statement>{ export type #<BindingIdentifier>(a) = B<#(c)>; };"),
            vec![
                vec![AstType::BindingIdentifier],
                vec![AstType::TSTypeReference, AstType::IdentifierReference],
            ]
        );
        assert_eq!(
            nodes("const e = #<Expression>{ #(a).#<IdentifierName>(b) };"),
            vec![
                vec![AstType::IdentifierReference],
                vec![AstType::IdentifierName]
            ]
        );
    }

    #[test]
    fn statement_positions() {
        assert_eq!(
            nodes("const s = #<Statement[]>{ #(a); #(...b) };"),
            vec![
                vec![AstType::IdentifierReference],
                vec![AstType::ExpressionStatement, AstType::IdentifierReference],
            ]
        );
    }

    #[test]
    fn string_positions() {
        assert_eq!(
            nodes(
                "const s = #<Statement>{ type A = B[#<StringLiteral>(c)] & { #<StringLiteral>(d): 1 }; };"
            ),
            vec![
                vec![AstType::TSLiteralType, AstType::StringLiteral],
                vec![AstType::StringLiteral],
            ]
        );
    }

    #[test]
    fn string_positions_without_type() {
        let source = "const s = #<Statement[]>{ import a from #(b); type C = import(#(d)).E; import f = require(#(g)); export { h } from #(i); };";
        let allocator = Allocator::default();
        let parsed = crate::infer::parse(&allocator, source, SOURCE_TYPE);
        assert_eq!(parsed.diagnostics.errors().count(), 0);
        assert!(parsed.tsa.holes.iter().all(|hole| hole.string));
        assert_eq!(
            hole_nodes(&parsed.program, &parsed.tsa),
            vec![vec![AstType::StringLiteral]; 4]
        );
    }
}
