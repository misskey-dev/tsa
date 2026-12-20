use std::collections::{BTreeSet, HashMap, HashSet};

use oxc_allocator::{Address, Allocator, GetAddress, GetAllocator, Vec as ArenaVec};
use oxc_ast::{
    ast::{
        Argument, ArrowFunctionBody, Declaration, Expression, FunctionType, IdentifierReference,
        LogicalOperator, Statement, TSType, VariableDeclarationKind,
    },
    builder::AstBuilder,
};
use oxc_ast_visit::{Visit, VisitMut};
use oxc_parser::tsa::{TsaHoleContent, TsaOutput};
use oxc_semantic::{ScopeId, Scoping, SemanticBuilder, SymbolId};
use oxc_span::{GetSpan, SPAN, Span};

use crate::build::Build;

mod checks;
mod injection;
mod modules;
mod quote;
mod reach;
mod transform;
mod written;

pub(crate) use self::{
    checks::{Checks, Mark},
    modules::{Failure, declaration_of, declared_names},
    quote::{Identities, Level, Quote, enclosing_levels, identities, levels, quote},
    written::Around,
};
use self::{
    injection::Injection,
    modules::{Exports, Linked, Modules},
    quote::Naming,
    reach::{Reached, reachability},
    transform::{Batch, Bindings, References, Transform},
    written::{Origins, Segments, scaffold, written},
};

fn symbol_of(scoping: &Scoping, identifier: &IdentifierReference<'_>) -> Option<SymbolId> {
    scoping
        .get_reference(identifier.reference_id.get()?)
        .symbol_id()
}

fn declared_in(
    scoping: &Scoping,
    identifier: &IdentifierReference<'_>,
    scope: Option<ScopeId>,
) -> bool {
    symbol_of(scoping, identifier)
        .is_some_and(|symbol| Some(scoping.symbol_scope_id(symbol)) == scope)
}

fn namespace_symbol(statement: &Statement<'_>) -> Option<SymbolId> {
    match declaration_of(statement)? {
        Declaration::TSNamespaceDeclaration(namespace) => namespace.id.symbol_id.get(),
        _ => None,
    }
}

struct Checked<'a> {
    copies: Vec<Vec<Statement<'a>>>,
    locals: Vec<String>,
    subject: Option<SubjectCheck<'a>>,
}

struct SubjectCheck<'a> {
    aliases: Vec<Statement<'a>>,
    declarations: Vec<Statement<'a>>,
    statements: Vec<Statement<'a>>,
    parameters: Vec<(String, Span)>,
    labels: Vec<(String, Span)>,
}

fn ambient(statement: &mut Statement<'_>, declare: bool) {
    match statement {
        Statement::VariableDeclaration(it) => it.declare = declare,
        Statement::FunctionDeclaration(it) => it.declare = declare,
        Statement::ClassDeclaration(it) => it.declare = declare,
        Statement::TSEnumDeclaration(it) => it.declare = declare,
        Statement::TSNamespaceDeclaration(it) => it.declare = declare,
        Statement::TSTypeAliasDeclaration(it) => it.declare &= declare,
        Statement::TSInterfaceDeclaration(it) => it.declare &= declare,
        _ => {}
    }
}

fn copied(checks: &mut Checks, copy: &mut [Statement<'_>], declare: bool) {
    for statement in copy {
        ambient(statement, declare);
        checks.mark(statement.address(), Mark::Copied);
    }
}

type Batches<'a> = Vec<ArenaVec<'a, Statement<'a>>>;

struct Unwrapped<'l, 'a> {
    batches: Batches<'a>,
    container: ArenaVec<'a, Statement<'a>>,
    depths: HashMap<ScopeId, usize>,
    linked: HashMap<Naming, Linked<'l>>,
    converted: HashMap<Address, Linked<'l>>,
    exports: Vec<Exports<'a>>,
}

fn unwrapped<'l, 'a>(
    b: &AstBuilder<'a>,
    body: ArenaVec<'a, Statement<'a>>,
    (levels, total, subject): (&[&'l Level<'l>], usize, bool),
    segments: &Segments<'_>,
    scoping: &Scoping,
    identities: &Identities,
) -> Option<Unwrapped<'l, 'a>> {
    let mut depths = HashMap::new();
    let mut linked = HashMap::new();
    let mut converted = HashMap::new();
    let mut exports = Vec::new();
    let mut current = body;
    let mut batches = Vec::new();
    for position in 0..total {
        let Some(Statement::FunctionDeclaration(mut function)) = current.pop() else {
            return None;
        };
        depths.insert(function.scope_id.get()?, position);
        if position > 0 {
            batches.push(current);
        }
        current = std::mem::replace(&mut function.body.as_mut()?.statements, ArenaVec::new_in(b));
        let Some(level) = levels.get(position) else {
            continue;
        };
        for statement in &current {
            let Statement::TSExternalModuleDeclaration(declaration) = statement else {
                continue;
            };
            let Some(hole) = segments.hole_at(declaration.id.span) else {
                continue;
            };
            let Some(module) = level.modules.get(&hole.span) else {
                continue;
            };
            let body = declaration
                .body
                .as_ref()
                .map_or(&[][..], |body| body.body.as_slice());
            let scope = declaration.scope_id.get();
            exports.push(Exports::of(body, b.allocator(), scoping, scope));
            let link = Linked {
                module,
                exports: exports.len() - 1,
            };
            converted.insert(statement.address(), link);
            for naming in identities.namings(hole.span) {
                linked.insert(naming, link);
            }
        }
    }
    let container = if subject {
        let Some(Statement::FunctionDeclaration(mut function)) = current.pop() else {
            return None;
        };
        if total > 0 {
            batches.push(current);
        }
        let Some(Statement::BlockStatement(mut block)) = function.body.as_mut()?.statements.pop()
        else {
            return None;
        };
        std::mem::replace(&mut block.body, ArenaVec::new_in(b))
    } else {
        batches.push(current);
        ArenaVec::new_in(b)
    };
    Some(Unwrapped {
        batches,
        container,
        depths,
        linked,
        converted,
        exports,
    })
}

fn check<'s, 'a>(
    allocator: &'a Allocator,
    tsa: &'s TsaOutput<'s>,
    around: Around<'s>,
    subject: Option<&'s Quote<'s>>,
    identities: &'s Identities,
    checks: &mut Checks,
) -> Option<Checked<'a>> {
    let Around { levels, outers } = around;
    let b = AstBuilder::new(allocator);
    if subject.is_none() && outers.is_empty() && levels.iter().all(|level| level.quotes.is_empty())
    {
        return None;
    }
    let (program, segments) = written(&b, tsa, around, subject, identities, checks)?;
    let total = levels.len() + outers.len();
    let scoping = SemanticBuilder::new()
        .build(&program)
        .semantic
        .into_scoping();

    let Unwrapped {
        batches,
        container,
        depths,
        linked,
        converted,
        mut exports,
    } = unwrapped(
        &b,
        program.body,
        (levels, total, subject.is_some()),
        &segments,
        &scoping,
        identities,
    )?;
    for found in &mut exports {
        found.spell(&mut checks.names);
    }
    let checked = match subject {
        Some(_) => Some(total),
        None => levels.len().checked_sub(1),
    };
    let batch_at = |depth: usize| {
        if checked == Some(depth) {
            Batch::Checked
        } else {
            Batch::Unchecked
        }
    };

    let removed: HashSet<SymbolId> = container.iter().filter_map(namespace_symbol).collect();
    let mut references = References::default();
    for statement in batches.iter().flatten().chain(&container) {
        references.visit_statement(statement);
    }
    let mut transform = Transform {
        b: &b,
        scoping: &scoping,
        segments: &segments,
        identities,
        checks,
        batch: Batch::Unchecked,
        modules: Modules {
            linked,
            exports,
            converted,
            namespaces: HashMap::new(),
            references: HashMap::new(),
        },
        bindings: Bindings {
            depths,
            values: vec![BTreeSet::new(); total + 1],
            types: vec![BTreeSet::new(); total + 1],
            ..Bindings::default()
        },
        parameters: Vec::new(),
        aliases: Vec::new(),
    };
    for (depth, batch) in batches.iter().enumerate() {
        transform.batch = batch_at(depth);
        for statement in batch {
            transform.import(statement);
        }
    }
    transform.batch = Batch::Subject;
    for statement in &container {
        transform.import(statement);
    }
    transform.classify(&references, &removed);
    let Reached {
        mut nested,
        tops,
        ignored,
        heads,
    } = reachability(&transform, &container);
    for address in ignored {
        transform.checks.mark(address, Mark::Ignored);
    }
    for address in heads {
        transform.checks.mark(address, Mark::Head);
    }
    let mut copies = Vec::new();
    for (depth, batch) in batches.into_iter().enumerate() {
        transform.batch = batch_at(depth);
        let mut produced = Vec::new();
        for statement in batch {
            produced.extend(transform.statement(statement));
        }
        for statement in &mut produced {
            transform.visit_statement(statement);
        }
        copies.push(produced);
    }
    transform.batch = Batch::Subject;
    let mut statements = Vec::new();
    for (statement, reached) in container.into_iter().zip(tops) {
        for produced in transform.statement(statement) {
            nested.insert(produced.address(), reached);
            statements.push(produced);
        }
    }
    for statement in &mut statements {
        transform.visit_statement(statement);
    }
    let mut injection = Injection {
        b: &b,
        reach: &mut nested,
    };
    for statement in &mut statements {
        injection.visit_statement(statement);
    }
    let used = injection.used(&statements, Vec::new());
    statements.extend(used);
    let mut aliases = std::mem::take(&mut transform.aliases);
    let mut origins = Origins {
        segments: &segments,
        checked,
        written: false,
    };
    for statement in copies
        .iter_mut()
        .flatten()
        .chain(&mut statements)
        .chain(&mut aliases)
    {
        origins.visit_statement(statement);
    }
    let mut seen = HashSet::new();
    let labels: Vec<(String, Span)> = subject
        .iter()
        .flat_map(|subject| &subject.holes)
        .filter_map(|hole| {
            let (TsaHoleContent::Expression(_) | TsaHoleContent::Spread(_), Some(label)) =
                (&hole.content, &hole.label)
            else {
                return None;
            };
            seen.insert(label.name.as_str()).then_some(hole.span)
        })
        .map(|hole| (transform.checks.names.fresh(), hole))
        .collect();
    if !origins.written && labels.is_empty() {
        return None;
    }
    for (depth, copy) in copies.iter_mut().enumerate() {
        let placeholders = transform.placeholders(depth, &references);
        copy.splice(0..0, placeholders);
    }
    let declarations = transform.placeholders(total, &references);
    transform.checks.reach.extend(nested);
    Some(Checked {
        copies,
        locals: transform.bindings.locals.into_iter().collect(),
        subject: subject.map(|_| SubjectCheck {
            aliases,
            declarations,
            statements,
            parameters: transform.parameters,
            labels,
        }),
    })
}

#[derive(Default)]
pub(crate) struct Arguments<'a> {
    pub(crate) specifiers: HashMap<Span, Expression<'a>>,
    pub(crate) labels: HashMap<Span, Expression<'a>>,
}

fn returning<'a>(
    b: &AstBuilder<'a>,
    statements: Vec<Statement<'a>>,
    returned: Expression<'a>,
) -> ArrowFunctionBody<'a> {
    let mut body = statements;
    body.push(b.returned(returned));
    ArrowFunctionBody::FunctionBody(b.function_body(body))
}

fn local<'a>(b: &AstBuilder<'a>, checks: &mut Checks, name: &str, definite: bool) -> Statement<'a> {
    let alias = checks.local_type(name);
    let mut declaration = b.variable(
        VariableDeclarationKind::Let,
        b.binding(b.ident(name)),
        Some(b.named_type(b.ident(&alias), Vec::new())),
        None,
    );
    declaration.declarations[0].definite = definite;
    Statement::VariableDeclaration(declaration)
}

pub(crate) fn guard<'a>(
    allocator: &'a Allocator,
    tsa: &TsaOutput<'_>,
    around: Around<'_>,
    subject: &Quote<'_>,
    identities: &Identities,
    checks: &mut Checks,
    values: &mut Arguments<'a>,
) -> Option<Expression<'a>> {
    let Checked {
        mut copies,
        locals,
        subject: Some(checked),
    } = check(allocator, tsa, around, Some(subject), identities, checks)?
    else {
        return None;
    };
    let b = AstBuilder::new(allocator);
    let mut parameters = ArenaVec::new_in(&b);
    let mut arguments = ArenaVec::new_in(&b);
    let mut parameter = |name: &str| parameters.push(b.parameter(b.ident(name), SPAN));
    for (name, hole) in &checked.parameters {
        parameter(name);
        arguments.push(Argument::from(values.specifiers.remove(hole)?));
    }
    for (name, hole) in &checked.labels {
        parameter(name);
        let symbol = TSType::new_ts_symbol_keyword(SPAN, &b);
        let label = values.labels.remove(hole)?;
        arguments.push(Argument::from(Expression::new_ts_satisfies_expression(
            label.span(),
            label,
            symbol,
            &b,
        )));
    }

    let mut body = ArenaVec::new_in(&b);
    body.extend(checked.aliases);
    body.extend(checked.declarations);
    let mut block = ArenaVec::new_in(&b);
    for name in &locals {
        block.push(local(&b, checks, name, true));
    }
    block.extend(checked.statements);
    body.push(Statement::new_block_statement(SPAN, block, &b));
    let mut inner = Expression::FunctionExpression(scaffold(
        &b,
        FunctionType::FunctionExpression,
        None,
        true,
        b.function_body(body),
    ));
    for copy in &mut copies {
        copied(checks, copy, true);
    }
    let mut copies = copies.into_iter();
    let first = copies.next();
    for copy in copies.rev() {
        inner = b.arrow(ArenaVec::new_in(&b), returning(&b, copy, inner), false);
    }
    let checker = match first {
        Some(copy) => b.arrow(parameters, returning(&b, copy, inner), false),
        None => b.arrow(parameters, ArrowFunctionBody::from(inner), false),
    };
    checks.mark(checker.address(), Mark::Guard);
    let call = b.called(b.parenthesized(checker), arguments);
    let guarded = Expression::new_logical_expression(
        SPAN,
        Expression::new_boolean_literal(SPAN, false, &b),
        LogicalOperator::And,
        call,
        &b,
    );
    Some(b.parenthesized(guarded))
}

pub(crate) fn declarations<'a>(
    allocator: &'a Allocator,
    tsa: &TsaOutput<'_>,
    levels: &[Level<'_>],
    identities: &Identities,
    checks: &mut Checks,
) -> Vec<Statement<'a>> {
    let b = AstBuilder::new(allocator);
    let mut found = Vec::new();
    for (index, level) in levels.iter().enumerate() {
        let mut chain = enclosing_levels(levels, level.scope, Some(index));
        chain.push(level);
        let Some(checked) = check(
            allocator,
            tsa,
            Around {
                levels: &chain,
                outers: &[],
            },
            None,
            identities,
            checks,
        ) else {
            continue;
        };
        let mut copies = checked.copies;
        let Some(written) = copies.pop() else {
            continue;
        };
        let mut body = Vec::new();
        for name in &checked.locals {
            let local = local(&b, checks, name, false);
            checks.mark(local.address(), Mark::Copied);
            body.push(local);
        }
        for mut statement in written {
            ambient(&mut statement, false);
            body.push(statement);
        }
        for mut copy in copies.into_iter().rev() {
            copied(checks, &mut copy, false);
            let name = b.binding_identifier(b.ident(&checks.names.fresh()));
            copy.push(Statement::TSNamespaceDeclaration(b.namespace(name, body)));
            body = copy;
        }
        let mut declared = b.namespace(b.binding_identifier(b.ident(&checks.names.fresh())), body);
        declared.declare = true;
        let declared = Statement::TSNamespaceDeclaration(declared);
        checks.mark(declared.address(), Mark::Region);
        found.push(declared);
    }
    found
}
