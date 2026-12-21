use oxc_allocator::{Allocator, Box as ArenaBox, TakeIn};
use oxc_ast::{
    ast::{
        Declaration, Decorator, Expression, ImportAttributeKey, ModuleExportName, ObjectProperty,
        PropertyKey, StringLiteral, TSEnumMemberName, TSLiteral, TSNamespaceDeclarationBody,
        TSNamespaceDeclarationKind, TSType, TSTypeName,
    },
    builder::AstBuilder,
};
use oxc_ast_visit::{Visit, VisitMut, walk_mut};
use oxc_diagnostics::Diagnostics;
use oxc_parser::{
    Parser, ParserReturn,
    tsa::{
        PLACEHOLDER, TsaAttempt, TsaBody, TsaConstruct, TsaError, TsaErrorKind, TsaGoal, TsaHole,
        TsaInferred, TsaOutput, TsaReading,
    },
};
use oxc_span::{GetSpan, SourceType, Span};
use oxc_str::Ident;

use crate::goals::visit_body_mut;

struct Decorated(Vec<Span>);

impl<'a> Visit<'a> for Decorated {
    fn visit_decorator(&mut self, decorator: &Decorator<'a>) {
        self.0.push(decorator.expression.span());
    }
}

struct Goal<'a> {
    name: Ident<'a>,
    named: Option<Span>,
    list: bool,
}

fn written<'a>(annotation: &TSType<'a>) -> Option<Goal<'a>> {
    let (element, list) = match annotation {
        TSType::TSArrayType(array) => (&array.element_type, true),
        _ => (annotation, false),
    };
    let TSType::TSTypeReference(reference) = element else {
        return None;
    };
    if reference.type_arguments.is_some() {
        return None;
    }
    let TSTypeName::IdentifierReference(name) = &reference.type_name else {
        return None;
    };
    Some(Goal {
        name: name.name,
        named: Some(name.span),
        list,
    })
}

#[derive(Clone, Copy)]
enum Literal {
    String,
    Number,
}

struct Literals<'a, 'b> {
    b: AstBuilder<'a>,
    holes: &'b mut [TsaHole<'a>],
}

impl Literals<'_, '_> {
    fn literal(&self, span: Span) -> Option<(usize, Literal)> {
        let index = self.holes.iter().position(|hole| hole.span == span)?;
        let goal = written(self.holes[index].type_annotation.as_ref()?)?;
        match &*goal.name {
            "StringLiteral" => Some((index, Literal::String)),
            "NumericLiteral" => Some((index, Literal::Number)),
            _ => None,
        }
    }

    fn string(&mut self, span: Span) -> bool {
        let Some((index, Literal::String)) = self.literal(span) else {
            return false;
        };
        self.holes[index].string = true;
        true
    }

    fn read(&mut self, span: Span) -> Option<Literal> {
        let (index, literal) = self.literal(span)?;
        self.holes[index].string = matches!(literal, Literal::String);
        Some(literal)
    }
}

impl<'a> VisitMut<'a> for Literals<'a, '_> {
    fn visit_declaration(&mut self, it: &mut Declaration<'a>) {
        if let Declaration::TSNamespaceDeclaration(namespace) = it
            && namespace.kind == TSNamespaceDeclarationKind::Module
            && let span = namespace.id.span
            && let declare = namespace.declare
            && let whole = namespace.span
            && let TSNamespaceDeclarationBody::TSModuleBlock(block) = &mut namespace.body
            && self.string(span)
        {
            let id = StringLiteral::new(span, PLACEHOLDER, None, &self.b);
            let body = ArenaBox::new_in(block.take_in(&self.b), &self.b);
            *it = Declaration::new_ts_external_module_declaration(
                whole,
                id,
                None,
                Some(body),
                declare,
                &self.b,
            );
        }
        walk_mut::walk_declaration(self, it);
    }

    fn visit_expression(&mut self, it: &mut Expression<'a>) {
        if let Expression::Identifier(name) = it
            && let span = name.span
            && let Some(literal) = self.read(span)
        {
            *it = match literal {
                Literal::String => Expression::new_string_literal(span, PLACEHOLDER, None, &self.b),
                Literal::Number => Expression::new_numeric_literal(span, 0.0, None, &self.b),
            };
            return;
        }
        walk_mut::walk_expression(self, it);
    }

    fn visit_object_property(&mut self, it: &mut ObjectProperty<'a>) {
        if !it.shorthand {
            walk_mut::walk_object_property(self, it);
        }
    }

    fn visit_property_key(&mut self, it: &mut PropertyKey<'a>) {
        if let PropertyKey::StaticIdentifier(name) = it
            && let span = name.span
            && let Some(literal) = self.read(span)
        {
            *it = match literal {
                Literal::String => {
                    PropertyKey::new_static_string_literal(span, PLACEHOLDER, None, &self.b)
                }
                Literal::Number => {
                    PropertyKey::new_static_numeric_literal(span, 0.0, None, &self.b)
                }
            };
            return;
        }
        walk_mut::walk_property_key(self, it);
    }

    fn visit_ts_type(&mut self, it: &mut TSType<'a>) {
        if let TSType::TSTypeReference(reference) = it
            && reference.type_arguments.is_none()
            && let TSTypeName::IdentifierReference(name) = &reference.type_name
            && let span = name.span
            && span == reference.span
            && let Some(literal) = self.read(span)
        {
            let literal = match literal {
                Literal::String => TSLiteral::new_string_literal(span, PLACEHOLDER, None, &self.b),
                Literal::Number => TSLiteral::new_numeric_literal(span, 0.0, None, &self.b),
            };
            *it = TSType::new_ts_literal_type(span, literal, &self.b);
            return;
        }
        walk_mut::walk_ts_type(self, it);
    }

    fn visit_module_export_name(&mut self, it: &mut ModuleExportName<'a>) {
        let span = match it {
            ModuleExportName::IdentifierName(name) => name.span,
            ModuleExportName::IdentifierReference(name) => name.span,
            ModuleExportName::StringLiteral(_) => return,
        };
        if self.string(span) {
            *it = ModuleExportName::new_string_literal(span, PLACEHOLDER, None, &self.b);
        }
    }

    fn visit_import_attribute_key(&mut self, it: &mut ImportAttributeKey<'a>) {
        if let ImportAttributeKey::Identifier(name) = it
            && let span = name.span
            && self.string(span)
        {
            *it = ImportAttributeKey::new_string_literal(span, PLACEHOLDER, None, &self.b);
        }
    }

    fn visit_ts_enum_member_name(&mut self, it: &mut TSEnumMemberName<'a>) {
        if let TSEnumMemberName::Identifier(name) = it
            && let span = name.span
            && self.string(span)
        {
            *it = TSEnumMemberName::new_string(span, PLACEHOLDER, None, &self.b);
        }
    }
}

fn enclosed(constructs: &[TsaConstruct<'_>], index: usize, span: Span) -> bool {
    constructs
        .iter()
        .enumerate()
        .any(|(other, construct)| other != index && construct.span.contains_inclusive(span))
}

fn install<'a>(
    mut attempt: TsaAttempt<'a>,
    tsa: &mut TsaOutput<'a>,
    diagnostics: &mut Diagnostics,
) {
    diagnostics.extend(attempt.diagnostics());
    let TsaOutput {
        constructs,
        holes,
        errors,
    } = attempt.output;
    tsa.constructs.extend(constructs);
    tsa.holes.extend(holes);
    tsa.errors.extend(errors);
}

pub(crate) fn infer<'a>(allocator: &'a Allocator, parsed: &mut ParserReturn<'a>) {
    let mut decorated = Decorated(Vec::new());
    decorated.visit_program(&parsed.program);
    let ParserReturn {
        tsa, diagnostics, ..
    } = parsed;
    let mut index = 0;
    while index < tsa.constructs.len() {
        let current = index;
        index += 1;
        let construct = &tsa.constructs[current];
        if construct.inferred.is_some() {
            continue;
        }
        let declared = construct.type_annotation.as_ref().or_else(|| {
            construct
                .lone
                .as_ref()?
                .output
                .holes
                .first()?
                .type_annotation
                .as_ref()
        });
        let goal = match declared {
            Some(annotation) => {
                let Some(goal) = written(annotation) else {
                    tsa.errors.push(TsaError {
                        kind: TsaErrorKind::UnknownGoal,
                        span: annotation.span(),
                        name: None,
                    });
                    continue;
                };
                goal
            }
            None if decorated
                .0
                .iter()
                .any(|span| span.contains_inclusive(construct.span))
                && !enclosed(&tsa.constructs, current, construct.span) =>
            {
                Goal {
                    name: Ident::from_str_in(TsaGoal::Statement.name(), &allocator),
                    named: None,
                    list: true,
                }
            }
            None => {
                tsa.errors.push(TsaError {
                    kind: TsaErrorKind::UninferredGoal,
                    span: construct.atom,
                    name: None,
                });
                continue;
            }
        };
        let name = goal.named.map(|span| (span, goal.name));
        let Some(parsed_goal) = TsaGoal::from_name(&goal.name) else {
            tsa.errors.push(TsaError {
                kind: TsaErrorKind::UnknownGoal,
                span: declared.map_or(construct.atom, GetSpan::span),
                name,
            });
            continue;
        };
        let construct = &mut tsa.constructs[current];
        let inner = construct.inner;
        let found = construct
            .readings
            .iter()
            .position(|reading| reading.body.goal() == parsed_goal && reading.list == goal.list);
        let read = match (found, construct.lone.take()) {
            (Some(found), _) => {
                let TsaReading { body, attempt, .. } = construct.readings.swap_remove(found);
                Some((body, attempt))
            }
            (None, Some(mut lone)) => lone
                .output
                .holes
                .first_mut()
                .map(|hole| {
                    hole.string = false;
                    TsaBody::placeholder(parsed_goal, hole.span, allocator)
                })
                .map(|body| (body, lone)),
            (None, None) => None,
        };
        let Some((body, attempt)) = read else {
            let failed = construct
                .failures
                .iter()
                .position(|failure| failure.goal == parsed_goal && failure.list == goal.list);
            if let Some(failed) = failed {
                let attempt = construct.failures.swap_remove(failed).attempt;
                install(attempt, tsa, diagnostics);
            }
            continue;
        };
        install(attempt, tsa, diagnostics);
        if !goal.list && body.len() != 1 {
            tsa.errors.push(TsaError {
                kind: TsaErrorKind::ElementCount,
                span: Span::new(inner.start - 1, inner.end + 1),
                name,
            });
        }
        tsa.constructs[current].inferred = Some(TsaInferred {
            name: goal.name,
            list: goal.list,
            body,
        });
    }
    let mut literals = Literals {
        b: AstBuilder::new(allocator),
        holes: &mut tsa.holes,
    };
    for construct in &mut tsa.constructs {
        if let Some(inferred) = &mut construct.inferred {
            visit_body_mut(&mut literals, &mut inferred.body);
        }
    }
    tsa.constructs.retain(|construct| !construct.unread());
    tsa.constructs.sort_by_key(|construct| construct.atom.end);
    tsa.holes.sort_by_key(|hole| hole.span.end);
}

pub(crate) fn parse<'a>(
    allocator: &'a Allocator,
    source: &'a str,
    source_type: SourceType,
) -> ParserReturn<'a> {
    let mut parsed = Parser::new(allocator, source, source_type).parse();
    infer(allocator, &mut parsed);
    parsed
}
