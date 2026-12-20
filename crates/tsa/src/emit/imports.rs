use std::collections::{HashMap, HashSet};

use oxc_allocator::Vec as ArenaVec;
use oxc_ast::{
    ast::{
        Class, Decorator, ImportDeclarationSpecifier, ImportOrExportKind, Program, Statement,
        TSType, TSTypeName, TSTypeReference,
    },
    builder::AstBuilder,
};
use oxc_ast_visit::{VisitMut, walk_mut};
use oxc_semantic::SemanticBuilder;
use oxc_span::{SPAN, Span};

use super::push_copy;
use crate::{build::Build, derive, shadow::Checks};

pub(super) struct Spelling<'s, 'a> {
    b: &'s AstBuilder<'a>,
    types: &'s str,
    locals: HashMap<String, String>,
    taken: HashSet<String>,
    spellings: HashMap<String, Option<String>>,
    imported: Vec<String>,
}

impl<'s, 'a> Spelling<'s, 'a> {
    pub(super) fn new(
        b: &'s AstBuilder<'a>,
        program: &Program<'a>,
        vocabulary: Vec<(String, String)>,
        types: &'s str,
    ) -> Self {
        let scoping = SemanticBuilder::new()
            .build(program)
            .semantic
            .into_scoping();
        let mut counts: HashMap<&str, usize> = HashMap::new();
        for name in scoping.symbol_names() {
            *counts.entry(name).or_default() += 1;
        }
        let locals = vocabulary
            .into_iter()
            .filter(|(_, local)| counts.get(local.as_str()) == Some(&1))
            .collect();
        let taken = counts
            .keys()
            .map(|&name| name.to_owned())
            .chain(
                scoping
                    .root_unresolved_references()
                    .keys()
                    .map(|name| name.as_str().to_owned()),
            )
            .collect();
        Self {
            b,
            types,
            locals,
            taken,
            spellings: HashMap::new(),
            imported: Vec::new(),
        }
    }

    fn spelled(&mut self, target: &str) -> Option<String> {
        if let Some(found) = self.spellings.get(target) {
            return found.clone();
        }
        let found = if let Some(local) = self.locals.get(target) {
            Some(local.clone())
        } else if self.taken.contains(target) {
            None
        } else {
            self.imported.push(target.to_owned());
            Some(target.to_owned())
        };
        self.spellings.insert(target.to_owned(), found.clone());
        found
    }

    fn specifiers(&self) -> impl Iterator<Item = ImportDeclarationSpecifier<'a>> {
        let b = self.b;
        self.imported
            .iter()
            .map(move |name| b.named_specifier(name, name))
    }

    pub(super) fn import(&self, program: &mut Program<'a>, at: usize) {
        if self.imported.is_empty() {
            return;
        }
        let existing = program
            .body
            .iter_mut()
            .find_map(|statement| match statement {
                Statement::ImportDeclaration(import)
                    if import.import_kind == ImportOrExportKind::Type
                        && derive::from_runtime(import) =>
                {
                    import.specifiers.as_mut().filter(|specifiers| {
                        !specifiers.is_empty()
                            && specifiers.iter().all(|specifier| {
                                matches!(specifier, ImportDeclarationSpecifier::ImportSpecifier(_))
                            })
                    })
                }
                _ => None,
            });
        if let Some(specifiers) = existing {
            specifiers.extend(self.specifiers());
            return;
        }
        let import = self
            .b
            .import(self.specifiers(), derive::RUNTIME, ImportOrExportKind::Type);
        program.body.insert(at, import);
    }
}

impl<'a> VisitMut<'a> for Spelling<'_, 'a> {
    fn visit_ts_type_reference(&mut self, reference: &mut TSTypeReference<'a>) {
        if let TSTypeName::QualifiedName(name) = &reference.type_name
            && let TSTypeName::IdentifierReference(namespace) = &name.left
            && namespace.name.as_str() == self.types
            && let Some(spelled) = self.spelled(name.right.name.as_str())
        {
            let span = name.span;
            reference.type_name =
                TSTypeName::new_identifier_reference(span, self.b.ident(&spelled), self.b);
        }
        walk_mut::walk_ts_type_reference(self, reference);
    }
}

pub(super) fn drop_types_namespace(program: &mut Program<'_>, types: &str, used: &HashSet<String>) {
    program.body.retain(|statement| match statement {
        Statement::ImportDeclaration(import) if derive::from_runtime(import) => !matches!(
            import.specifiers.as_deref().map(|specifiers| &specifiers[..]),
            Some([ImportDeclarationSpecifier::ImportNamespaceSpecifier(namespace)])
                if namespace.local.name.as_str() == types
                    && !used.contains(types)
        ),
        _ => true,
    });
}

struct Undeclared<'p> {
    decorators: &'p [Span],
}

impl Undeclared<'_> {
    fn retain(&self, decorators: &mut ArenaVec<'_, Decorator<'_>>) {
        decorators.retain(|decorator| !self.decorators.contains(&decorator.span));
    }
}

impl<'a> VisitMut<'a> for Undeclared<'_> {
    fn visit_class(&mut self, class: &mut Class<'a>) {
        self.retain(&mut class.decorators);
        for element in class.body.body.iter_mut() {
            if let Some(decorators) = derive::element_decorators_mut(element) {
                self.retain(decorators);
            }
        }
        walk_mut::walk_class(self, class);
    }
}

fn prune_imports(
    program: &mut Program<'_>,
    mut keep: impl FnMut(ImportOrExportKind, &ImportDeclarationSpecifier<'_>) -> bool,
) {
    program.body.retain_mut(|statement| {
        let Statement::ImportDeclaration(import) = statement else {
            return true;
        };
        let kind = import.import_kind;
        let Some(specifiers) = &mut import.specifiers else {
            return true;
        };
        let length = specifiers.len();
        specifiers.retain(|specifier| keep(kind, specifier));
        if specifiers.len() == length || !specifiers.is_empty() {
            return true;
        }
        if kind == ImportOrExportKind::Type {
            return false;
        }
        import.specifiers = None;
        true
    });
}

pub(super) fn undeclared(program: &mut Program<'_>, plan: &derive::Plan) {
    let decorators: Vec<Span> = plan
        .declares
        .iter()
        .map(|declare| declare.decorator)
        .collect();
    Undeclared {
        decorators: &decorators,
    }
    .visit_program(program);
    prune_imports(program, |_, specifier| {
        !specifier
            .local()
            .symbol_id
            .get()
            .is_some_and(|symbol| plan.removable_imports.contains(&symbol))
    });
}

fn type_only(declaration: ImportOrExportKind, specifier: &ImportDeclarationSpecifier<'_>) -> bool {
    declaration == ImportOrExportKind::Type
        || matches!(
            specifier,
            ImportDeclarationSpecifier::ImportSpecifier(specifier)
                if specifier.import_kind == ImportOrExportKind::Type
        )
}

pub(super) fn referenced_types(program: &Program<'_>) -> HashSet<String> {
    let scoping = SemanticBuilder::new()
        .build(program)
        .semantic
        .into_scoping();
    let mut names = HashSet::new();
    for statement in &program.body {
        let Statement::ImportDeclaration(import) = statement else {
            continue;
        };
        for specifier in import.specifiers.iter().flatten() {
            let local = specifier.local();
            if type_only(import.import_kind, specifier)
                && local
                    .symbol_id
                    .get()
                    .is_some_and(|symbol| !scoping.symbol_is_unused(symbol))
            {
                names.insert(local.name.to_string());
            }
        }
    }
    names
}

pub(super) fn orphaned_types(
    remaining: &HashSet<String>,
    referenced: &HashSet<String>,
) -> Vec<String> {
    let mut names: Vec<String> = referenced.difference(remaining).cloned().collect();
    names.sort();
    names
}

pub(super) fn settle_orphans<'a>(
    program: &mut Program<'a>,
    b: &AstBuilder<'a>,
    checks: &mut Checks,
    check: bool,
    orphans: &[String],
) {
    if !check {
        prune_imports(program, |kind, specifier| {
            !(type_only(kind, specifier)
                && orphans
                    .iter()
                    .any(|name| name.as_str() == specifier.local().name.as_str()))
        });
        return;
    }
    if orphans.is_empty() {
        return;
    }
    let types = orphans
        .iter()
        .map(|name| b.named_type(b.ident(name), Vec::new()));
    let union = TSType::new_ts_union_type(SPAN, ArenaVec::from_iter_in(types, b), b);
    let name = b.binding_identifier(b.ident(&checks.names.fresh()));
    let statement = b.type_alias(name, None, union);
    push_copy(program, checks, statement);
}
