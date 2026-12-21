use std::collections::HashMap;

use oxc_allocator::{Allocator, GetAddress, GetAllocator, Vec as ArenaVec};
use oxc_ast::{
    ast::{
        BindingIdentifier, Expression, IdentifierName, IdentifierReference, ImportOrExportKind,
        LabelIdentifier, Program, Statement, VariableDeclarationKind,
    },
    builder::AstBuilder,
};
use oxc_ast_visit::VisitMut;
use oxc_codegen::Codegen;
use oxc_estree::{CompactSerializer, ESTree};
use oxc_parser::{Parser, ParserReturn, tsa::TsaOutput};
use oxc_semantic::{SemanticBuilder, SymbolFlags};
use oxc_span::{SPAN, Span};
use oxc_str::Ident;

use self::{
    directives::{Directive, covered, is_line_break, take_directives},
    emitter::{Emitter, Fields, owned_holes},
    estree::EmittedNode,
    ignored::{Region, ignored_ranges, regions_of, reported, widened},
    imports::{
        Spelling, drop_types_namespace, orphaned_types, referenced_types, settle_orphans,
        undeclared,
    },
    mapping::{Mapping, blank, overlaps, printed},
};
use crate::{
    SOURCE_TYPE,
    build::Build,
    companion, decorators, derive,
    host::misplaced_quotes,
    json::{Id, Json},
    lower::{Lower, Lowerer},
    names::{self, Names},
    serialize::{Failure, label_spans},
    shadow::{self, Checks, Identities, Mark},
};

mod directives;
mod emitter;
mod estree;
mod ignored;
mod imports;
mod mapping;
#[cfg(test)]
mod tests;

pub(crate) const PLACEHOLDER: &str = "#";

const MODULE: &str = "export {};\n";

fn push_copy<'a>(program: &mut Program<'a>, checks: &mut Checks, statement: Statement<'a>) {
    checks.mark(statement.address(), Mark::Copied);
    program.body.push(statement);
}

fn globals<'a>(program: &mut Program<'a>, b: &AstBuilder<'a>, checks: &mut Checks) {
    let aliases = std::mem::take(&mut checks.local_types);
    if aliases.is_empty() {
        return;
    }
    let scoping = SemanticBuilder::new()
        .build(program)
        .semantic
        .into_scoping();
    let root = scoping.root_scope_id();
    let values = SymbolFlags::Value | SymbolFlags::Import | SymbolFlags::TypeImport;
    for (name, alias) in aliases {
        let shadowed = scoping
            .find_binding(root, Ident::from(name.as_str()))
            .is_some_and(|symbol| scoping.symbol_flags(symbol).intersects(values));
        let path: &[&str] = if shadowed {
            &[names::GLOBAL, &name]
        } else {
            &[&name]
        };
        let queried = b.type_query(b.qualified(path, SPAN), None);
        let statement = b.type_alias(b.binding_identifier(b.ident(&alias)), None, queried);
        push_copy(program, checks, statement);
    }
}

fn module_syntax(program: &Program<'_>) -> bool {
    program.body.iter().any(|statement| {
        matches!(
            statement,
            Statement::ImportDeclaration(_)
                | Statement::ExportAllDeclaration(_)
                | Statement::ExportDefaultDeclaration(_)
                | Statement::ExportDeclaration(_)
                | Statement::ExportNamedDeclaration(_)
                | Statement::ExportFromDeclaration(_)
                | Statement::TSExportAssignment(_)
        )
    })
}

#[derive(Default)]
struct Emitted {
    code: String,
    mappings: Vec<Mapping>,
    unchecked: Vec<Span>,
    ignored: Vec<Span>,
    regions: Vec<(Span, Region)>,
    directives: Vec<(Directive, Vec<Span>)>,
    failures: Vec<Failure>,
}

struct Unreplaced<'a> {
    name: Ident<'a>,
}

macro_rules! unreplaced {
    ($($visit:ident: $node:ty),* $(,)?) => {
        $(
            fn $visit(&mut self, identifier: &mut $node) {
                if identifier.name.as_str() == PLACEHOLDER {
                    identifier.name = self.name;
                }
            }
        )*
    };
}

impl<'a> VisitMut<'a> for Unreplaced<'a> {
    unreplaced! {
        visit_identifier_reference: IdentifierReference<'a>,
        visit_binding_identifier: BindingIdentifier<'a>,
        visit_identifier_name: IdentifierName<'a>,
        visit_label_identifier: LabelIdentifier<'a>,
    }
}

fn unparsable(source: &str, labels: &[Span], tsa: &TsaOutput<'_>) -> Emitted {
    let quotes: Vec<Span> = tsa
        .constructs
        .iter()
        .map(|construct| construct.span)
        .filter(|&span| {
            !labels.iter().any(|&label| {
                overlaps(span, Span::new(label.start, label.end.max(label.start + 1)))
            })
        })
        .collect();
    let (code, mappings) = blank(source, &quotes);
    Emitted {
        code,
        mappings,
        unchecked: vec![Span::new(0, source.len() as u32)],
        regions: regions_of(tsa),
        ..Emitted::default()
    }
}

fn passthrough(source: &str, module: bool, tsa: &TsaOutput<'_>) -> Emitted {
    let (mut code, mappings) = blank(source, &[]);
    if !module {
        if !code.is_empty() && !code.ends_with(is_line_break) {
            code.push('\n');
        }
        code.push_str(MODULE);
    }
    Emitted {
        code,
        mappings,
        regions: regions_of(tsa),
        ..Emitted::default()
    }
}

fn responses(json: &Json, root: Id, plan: &derive::Plan) -> Option<HashMap<Span, Id>> {
    let sites = json.items(json.field(root, "sites")?)?;
    if sites.len() != plan.sites.len() || json.string_field(root, "prefix")? != plan.prefix {
        return None;
    }
    Some(
        plan.sites
            .iter()
            .copied()
            .zip(sites.iter().copied())
            .filter(|&(_, response)| !json.is_null(response))
            .collect(),
    )
}

fn modules<'a>(b: &AstBuilder<'a>, json: &Json, root: Id) -> Option<Vec<Statement<'a>>> {
    let l = Lowerer::new(b.allocator(), json);
    json.items(json.field(root, "modules")?)?
        .iter()
        .map(|&module| {
            let name = json.string_field(module, "name")?;
            let initializer = Expression::lower(&l, json.field(module, "value")?)?;
            Some(Statement::VariableDeclaration(b.variable(
                VariableDeclarationKind::Const,
                b.binding(b.ident(name)),
                None,
                Some(initializer),
            )))
        })
        .collect()
}

fn header_statements<'a>(
    b: &AstBuilder<'a>,
    checks: &Checks,
    key: Option<Ident<'a>>,
    types: Ident<'a>,
    connection: Option<&str>,
    modules: Vec<Statement<'a>>,
) -> Vec<Statement<'a>> {
    let import = |specifier, kind| b.import([specifier], derive::RUNTIME, kind);
    let key = key.map(|key| {
        let specifier = b.named_specifier("runtime", key.as_str());
        import(specifier, ImportOrExportKind::Value)
    });
    let types = import(
        b.namespace_specifier(types.as_str()),
        ImportOrExportKind::Type,
    );
    let connection = connection.map(|connection| {
        let specifier = b.named_specifier("connection", connection);
        import(specifier, ImportOrExportKind::Type)
    });
    let runtime = checks
        .runtime()
        .map(|runtime| import(b.namespace_specifier(runtime), ImportOrExportKind::Type));
    key.into_iter()
        .chain([types])
        .chain(connection)
        .chain(modules)
        .chain(runtime)
        .collect()
}

fn assemble<'a>(
    program: &mut Program<'a>,
    b: &AstBuilder<'a>,
    header: Vec<Statement<'a>>,
    declarations: Vec<Statement<'a>>,
) -> usize {
    let body = std::mem::replace(&mut program.body, ArenaVec::new_in(b));
    let (imports, rest): (Vec<_>, Vec<_>) = body
        .into_iter()
        .partition(|statement| matches!(statement, Statement::ImportDeclaration(_)));
    let imported = imports.len();
    program.body.extend(imports);
    program.body.extend(header);
    program.body.extend(rest);
    program.body.extend(declarations);
    imported
}

fn finished<'a>(
    source: &str,
    allocator: &'a Allocator,
    mut program: Program<'a>,
    checks: &Checks,
    tsa: &TsaOutput<'a>,
    failures: Vec<Failure>,
    unchecked: Vec<Span>,
) -> Option<Emitted> {
    let directives = take_directives(source, &mut program.comments);
    let free = names::restore(allocator, &mut program, &checks.names);
    let delimited = checks.delimited();
    names::spell(allocator, &mut program, &checks.names, &delimited);
    let built = Codegen::new().with_ranges().build(&program);
    let printed = printed(source, &program, &built, checks, &free)?;
    let mut code = built.code;
    let directives: Vec<(Directive, Vec<Span>)> = directives
        .into_iter()
        .map(|directive| {
            let ranges = covered(&printed.mappings, &printed.copies, directive.lines);
            (directive, ranges)
        })
        .collect();
    let regions = regions_of(tsa);
    let directed: Vec<Span> = directives
        .iter()
        .flat_map(|(_, ranges)| ranges.iter().copied())
        .collect();
    let kept: Vec<Span> = directed
        .iter()
        .copied()
        .chain(reported(&printed.statements))
        .collect();
    let ignored = widened(
        ignored_ranges(&printed, &regions, &kept),
        printed.names.iter().chain(&printed.ignored),
        &directed,
    );
    if !module_syntax(&program) {
        code.push_str(MODULE);
    }
    Some(Emitted {
        code,
        mappings: printed.mappings,
        unchecked,
        ignored,
        regions,
        directives,
        failures,
    })
}

fn emitted(source: &str, responses_json: &str) -> Option<Emitted> {
    let (json, root) = Json::parse(responses_json)?;
    let allocator = Allocator::default();
    let ParserReturn {
        mut program,
        tsa,
        diagnostics,
        fatal_error,
        ..
    } = Parser::new(&allocator, source, SOURCE_TYPE).parse();
    if diagnostics.has_errors() || fatal_error {
        let labels: Vec<Span> = diagnostics.errors().flat_map(label_spans).collect();
        return Some(unparsable(source, &labels, &tsa));
    }
    let unchecked: Vec<Span> = tsa
        .errors
        .iter()
        .map(|error| error.span)
        .chain(
            misplaced_quotes(&program, &tsa)
                .into_iter()
                .map(|index| tsa.constructs[index].atom),
        )
        .collect();
    let plan = derive::analyze_program(source, &program, &tsa);
    let check = json.bool(json.field(root, "check")?)?;
    if tsa.constructs.is_empty()
        && unchecked.is_empty()
        && !decorators::present(&program)
        && !(check && companion::present(&program))
    {
        return Some(passthrough(source, module_syntax(&program), &tsa));
    }
    let responses = responses(&json, root, &plan)?;
    let b = AstBuilder::new(&allocator);
    let modules = modules(&b, &json, root)?;
    let fields = Fields::parse(&json, root)?;
    let mut names = Names::new(&plan.prefix);
    let owned = owned_holes(&tsa);
    let levels = if check {
        shadow::levels(&tsa, &owned, &plan.declares, &mut names)
    } else {
        Vec::new()
    };
    let runtime = names.fresh();
    let invalid = names.fresh();
    let operations = b.ident(&names.fresh());
    let key = b.ident(&names.fresh());
    let types = b.ident(&names.fresh());
    let identities = if check {
        shadow::identities(&program, &tsa, &owned, &plan.declares, &levels)
    } else {
        Identities::default()
    };
    undeclared(&mut program, &plan);
    let referenced = referenced_types(&program);
    let vocabulary = derive::vocabulary(&program);
    let mut emitter = Emitter {
        b: &b,
        json: &json,
        levels: &levels,
        identities: &identities,
        checks: Checks::new(runtime, names),
        check,
        tsa: &tsa,
        constructs: tsa
            .constructs
            .iter()
            .enumerate()
            .map(|(index, construct)| (construct.span, index))
            .collect(),
        owned: &owned,
        prefix: &plan.prefix,
        temps: Vec::new(),
        counts: Vec::new(),
        responses,
        operations,
        key,
        key_used: false,
        types,
        members: Vec::new(),
        captures: Vec::new(),
        readable: Vec::new(),
        failures: Vec::new(),
        unreadable: false,
    };
    let connection = emitter.checks.names.fresh();
    emitter.checks.names.prefer(&connection, "connection");
    let connected = check && {
        let generated = companion::generate(
            &b,
            types,
            &connection,
            &mut emitter.checks.names,
            &mut program,
        );
        for address in generated.copies {
            emitter.checks.mark(address, Mark::Copied);
        }
        generated.used
    };
    for statement in program.body.iter_mut() {
        emitter.visit_statement(statement);
    }
    emitter.read_fields(&mut program, &fields);
    if emitter.unreadable {
        return None;
    }
    let Emitter {
        mut checks,
        mut failures,
        key_used,
        ..
    } = emitter;
    let declarations = shadow::declarations(&allocator, &tsa, &levels, &identities, &mut checks);
    failures.extend(checks.failures.drain(..).map(Failure::Shadow));
    let header = header_statements(
        &b,
        &checks,
        key_used.then_some(key),
        types,
        connected.then_some(connection.as_str()),
        modules,
    );
    let imported = assemble(&mut program, &b, header, declarations);
    if !check && let Some(helper) = decorators::lower(&allocator, &mut program, &mut checks.names) {
        let specifier = b.named_specifier("decorators", &helper);
        let import = b.import([specifier], derive::RUNTIME, ImportOrExportKind::Value);
        program.body.insert(imported, import);
    }
    Unreplaced {
        name: b.ident(&invalid),
    }
    .visit_program(&mut program);
    let mut spelling = Spelling::new(&b, &program, vocabulary, &types);
    spelling.visit_program(&mut program);
    spelling.import(&mut program, imported);
    let remaining = referenced_types(&program);
    drop_types_namespace(&mut program, &types, &remaining);
    let orphans = orphaned_types(&remaining, &referenced);
    settle_orphans(&mut program, &b, &mut checks, check, &orphans);
    globals(&mut program, &b, &mut checks);
    finished(
        source, &allocator, program, &checks, &tsa, failures, unchecked,
    )
}

pub fn emit(source: &str, responses: &str) -> Option<String> {
    let emitted = emitted(source, responses)?;
    let mut serializer = CompactSerializer::new(false, false);
    EmittedNode {
        source,
        emitted: &emitted,
    }
    .serialize(&mut serializer);
    Some(serializer.into_string())
}
