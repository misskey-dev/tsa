use std::collections::HashSet;

use oxc_allocator::Vec as ArenaVec;
use oxc_ast::ast::{
    Class, ClassElement, Decorator, ExportDefaultDeclarationKind, Expression, ImportDeclaration,
    ImportDeclarationSpecifier, ImportOrExportKind, ImportSpecifier, Program, Statement,
};
use oxc_ast_visit::{Visit, utf8_to_utf16::Utf8ToUtf16, walk::walk_class};
use oxc_estree::{ESTree, Serializer, StructSerializer};
use oxc_parser::{
    ParserReturn,
    tsa::{TsaBody, TsaOutput},
};
use oxc_semantic::{ReferenceId, Scoping, SemanticBuilder, SymbolId};
use oxc_span::{GetSpan, Span};

use crate::{
    host::misplaced_quotes,
    serialize::{Failure, FailureNode, Offsets},
    shadow::{declaration_of, declared_names},
};

pub(crate) const RUNTIME: &str = "@misskey-dev/tsa-runtime";

const DECLARE: &str = "declare";

pub(crate) fn element_decorators<'b, 'a>(
    element: &'b ClassElement<'a>,
) -> Option<&'b ArenaVec<'a, Decorator<'a>>> {
    match element {
        ClassElement::MethodDefinition(method) => Some(&method.decorators),
        ClassElement::PropertyDefinition(property) => Some(&property.decorators),
        ClassElement::AccessorProperty(accessor) => Some(&accessor.decorators),
        ClassElement::StaticBlock(_) | ClassElement::TSIndexSignature(_) => None,
    }
}

pub(crate) fn element_decorators_mut<'b, 'a>(
    element: &'b mut ClassElement<'a>,
) -> Option<&'b mut ArenaVec<'a, Decorator<'a>>> {
    match element {
        ClassElement::MethodDefinition(method) => Some(&mut method.decorators),
        ClassElement::PropertyDefinition(property) => Some(&mut property.decorators),
        ClassElement::AccessorProperty(accessor) => Some(&mut accessor.decorators),
        ClassElement::StaticBlock(_) | ClassElement::TSIndexSignature(_) => None,
    }
}

pub(crate) fn member_region(element: &ClassElement<'_>) -> Option<Span> {
    match element {
        ClassElement::MethodDefinition(method) => method.value.body.as_ref().map(|body| body.span),
        ClassElement::PropertyDefinition(property) => property.value.as_ref().map(GetSpan::span),
        ClassElement::AccessorProperty(accessor) => accessor.value.as_ref().map(GetSpan::span),
        ClassElement::StaticBlock(block) => Some(block.span),
        ClassElement::TSIndexSignature(_) => None,
    }
}

#[derive(Clone, Copy)]
pub(crate) struct Declare {
    pub(crate) decorator: Span,
    pub(crate) construct: usize,
    pub(crate) scope: Span,
}

struct Applied {
    span: Span,
    scope: Span,
    reference: ReferenceId,
    callee: SymbolId,
    argument: Span,
}

struct Members<'s> {
    scoping: &'s Scoping,
    members: Vec<Span>,
    decorators: Vec<Applied>,
}

fn applied(scoping: &Scoping, decorator: &Decorator<'_>, scope: Span) -> Option<Applied> {
    let Expression::CallExpression(call) = &decorator.expression else {
        return None;
    };
    let (Expression::Identifier(callee), [argument], false) =
        (&call.callee, call.arguments.as_slice(), call.optional)
    else {
        return None;
    };
    let Some(Expression::Identifier(placeholder)) = argument.as_expression() else {
        return None;
    };
    let reference = callee.reference_id.get()?;
    Some(Applied {
        span: decorator.span,
        scope,
        reference,
        callee: scoping.get_reference(reference).symbol_id()?,
        argument: placeholder.span,
    })
}

impl Members<'_> {
    fn decorated(&mut self, decorators: &[Decorator<'_>], scope: Span) {
        let scoping = self.scoping;
        self.decorators.extend(
            decorators
                .iter()
                .filter_map(|decorator| applied(scoping, decorator, scope)),
        );
    }
}

impl<'a> Visit<'a> for Members<'_> {
    fn visit_class(&mut self, class: &Class<'a>) {
        self.decorated(&class.decorators, class.span);
        for element in &class.body.body {
            self.members.extend(member_region(element));
            if let Some(decorators) = element_decorators(element) {
                self.decorated(decorators, element.span());
            }
        }
        walk_class(self, class);
    }
}

pub(crate) fn from_runtime(import: &ImportDeclaration<'_>) -> bool {
    import.source.value.as_str() == Some(RUNTIME)
}

fn runtime_specifiers<'p, 'a>(
    program: &'p Program<'a>,
) -> impl Iterator<Item = (&'p ImportDeclaration<'a>, &'p ImportSpecifier<'a>)> {
    program
        .body
        .iter()
        .filter_map(|statement| match statement {
            Statement::ImportDeclaration(import) if from_runtime(import) => Some(&**import),
            _ => None,
        })
        .flat_map(|import| {
            import
                .specifiers
                .iter()
                .flatten()
                .filter_map(move |specifier| match specifier {
                    ImportDeclarationSpecifier::ImportSpecifier(specifier) => {
                        Some((import, &**specifier))
                    }
                    _ => None,
                })
        })
}

fn declare_imports(program: &Program<'_>) -> Vec<SymbolId> {
    runtime_specifiers(program)
        .filter(|(import, specifier)| {
            import.import_kind == ImportOrExportKind::Value
                && specifier.import_kind == ImportOrExportKind::Value
                && specifier.imported.name().as_str() == DECLARE
        })
        .filter_map(|(_, specifier)| specifier.local.symbol_id.get())
        .collect()
}

pub(crate) fn vocabulary(program: &Program<'_>) -> Vec<(String, String)> {
    runtime_specifiers(program)
        .filter(|(import, specifier)| {
            import.import_kind == ImportOrExportKind::Type
                || specifier.import_kind == ImportOrExportKind::Type
        })
        .map(|(_, specifier)| {
            (
                specifier.imported.name().to_string(),
                specifier.local.name.to_string(),
            )
        })
        .collect()
}

pub(crate) fn push_unique<T: PartialEq>(items: &mut Vec<T>, item: T) {
    if !items.contains(&item) {
        items.push(item);
    }
}

#[derive(Default)]
pub(crate) struct Plan {
    pub(crate) sites: Vec<Span>,
    pub(crate) outside: Vec<usize>,
    pub(crate) declares: Vec<Declare>,
    pub(crate) removable_imports: Vec<SymbolId>,
    pub(crate) prefix: String,
}

pub(crate) fn prefix(sources: &[&str]) -> String {
    let taken: HashSet<&str> = sources.iter().flat_map(|source| words(source)).collect();
    unique("$tsa", |name| {
        taken.iter().any(|word| word.starts_with(name))
    })
}

struct Analysis {
    plan: Plan,
    failures: Vec<Span>,
    names: Vec<String>,
}

fn analysis(source: &str, parsed: &ParserReturn<'_>) -> Analysis {
    if parsed.diagnostics.has_errors() || parsed.fatal_error {
        return Analysis {
            plan: Plan {
                prefix: prefix(&[source]),
                ..Plan::default()
            },
            failures: Vec::new(),
            names: Vec::new(),
        };
    }
    let plan = analyze_program(source, &parsed.program, &parsed.tsa);
    Analysis {
        failures: outside_members(&parsed.program, &parsed.tsa, &plan.outside),
        names: top_level_names(&parsed.program),
        plan,
    }
}

fn outside_members(program: &Program<'_>, tsa: &TsaOutput<'_>, outside: &[usize]) -> Vec<Span> {
    let misplaced = misplaced_quotes(program, tsa);
    outside
        .iter()
        .filter(|index| !misplaced.contains(index))
        .map(|&index| &tsa.constructs[index])
        .filter(|construct| {
            !tsa.constructs.iter().any(|other| {
                other.span != construct.span && other.span.contains_inclusive(construct.span)
            })
        })
        .map(|construct| construct.span)
        .collect()
}

fn words(source: &str) -> HashSet<&str> {
    source
        .split(|character: char| {
            !(character.is_alphanumeric()
                || matches!(character, '$' | '_')
                || matches!(u32::from(character), 0x200C | 0x200D))
        })
        .filter(|word| !word.is_empty())
        .collect()
}

fn unique(base: &str, taken: impl Fn(&str) -> bool) -> String {
    let mut name = base.to_owned();
    let mut index = 0;
    while taken(&name) {
        name = format!("{base}{index}");
        index += 1;
    }
    name
}

fn top_level_names(program: &Program<'_>) -> Vec<String> {
    let mut names = Vec::new();
    for statement in &program.body {
        match statement {
            Statement::ImportDeclaration(import) => {
                for specifier in import.specifiers.iter().flatten() {
                    push_unique(&mut names, specifier.local().name.to_string());
                }
            }
            Statement::ExportDefaultDeclaration(export) => {
                let id = match &export.declaration {
                    ExportDefaultDeclarationKind::FunctionDeclaration(function) => {
                        function.id.as_ref()
                    }
                    ExportDefaultDeclarationKind::ClassDeclaration(class) => class.id.as_ref(),
                    ExportDefaultDeclarationKind::TSInterfaceDeclaration(interface) => {
                        Some(&interface.id)
                    }
                    _ => None,
                };
                if let Some(id) = id {
                    push_unique(&mut names, id.name.to_string());
                }
            }
            statement => {
                for name in declaration_of(statement)
                    .into_iter()
                    .flat_map(declared_names)
                {
                    push_unique(&mut names, name.to_owned());
                }
            }
        }
    }
    names
}

pub(crate) fn analyze_program(source: &str, program: &Program<'_>, tsa: &TsaOutput<'_>) -> Plan {
    let scoping = SemanticBuilder::new()
        .build(program)
        .semantic
        .into_scoping();
    let mut members = Members {
        scoping: &scoping,
        members: Vec::new(),
        decorators: Vec::new(),
    };
    members.visit_program(program);
    let imported = declare_imports(program);
    let mut declares = Vec::new();
    let mut callees = HashSet::new();
    for applied in &members.decorators {
        if !imported.contains(&applied.callee) {
            continue;
        }
        let Some(construct) = tsa.constructs.iter().position(|construct| {
            construct.span == applied.argument
                && construct.subject.is_none()
                && construct.inferred.as_ref().is_some_and(|inferred| {
                    matches!(inferred.body, TsaBody::Statement(_) | TsaBody::Program(_))
                })
        }) else {
            continue;
        };
        callees.insert(applied.reference);
        declares.push(Declare {
            decorator: applied.span,
            construct,
            scope: applied.scope,
        });
    }
    let removable_imports = imported
        .into_iter()
        .filter(|&symbol| {
            let references = scoping.get_resolved_reference_ids(symbol);
            !references.is_empty()
                && references
                    .iter()
                    .all(|reference| callees.contains(reference))
        })
        .collect();
    let mut sites = Vec::new();
    let mut outside = Vec::new();
    for (index, construct) in tsa.constructs.iter().enumerate() {
        let span = construct.span;
        if declares.iter().any(|declare| {
            tsa.constructs[declare.construct]
                .span
                .contains_inclusive(span)
        }) {
            continue;
        }
        if members
            .members
            .iter()
            .any(|&member| member.contains_inclusive(span))
        {
            sites.push(span);
        } else {
            outside.push(index);
        }
    }
    Plan {
        sites,
        outside,
        declares,
        removable_imports,
        prefix: prefix(&[source]),
    }
}

pub(crate) fn planned(source: &str, parsed: &ParserReturn<'_>) -> Planned {
    let Analysis {
        plan,
        failures,
        names,
    } = analysis(source, parsed);
    let table = Utf8ToUtf16::new(source);
    let mut offsets = Offsets(table.converter());
    Planned {
        sites: plan.sites.iter().map(|&site| offsets.span(site)).collect(),
        failures: failures
            .iter()
            .map(|&span| Failure::QuoteOutsideMember(span).node(&mut offsets))
            .collect(),
        prefix: plan.prefix,
        names,
    }
}

pub(crate) struct Planned {
    sites: Vec<Span>,
    failures: Vec<FailureNode>,
    prefix: String,
    names: Vec<String>,
}

impl ESTree for Planned {
    fn serialize<S: Serializer>(&self, serializer: S) {
        let mut state = serializer.serialize_struct();
        state.serialize_field("sites", &self.sites.as_slice());
        state.serialize_field("failures", &self.failures.as_slice());
        state.serialize_field("prefix", &self.prefix);
        state.serialize_field("names", &self.names.as_slice());
        state.end();
    }
}

#[cfg(test)]
mod tests {
    use oxc_allocator::Allocator;
    use oxc_parser::Parser;

    use super::{Analysis, analysis};
    use crate::SOURCE_TYPE;

    fn analyze(source: &str) -> Analysis {
        let allocator = Allocator::default();
        analysis(
            source,
            &crate::infer::parse(&allocator, source, SOURCE_TYPE),
        )
    }

    const REMOVE_UNREF: &str = "import { type Program, Tsa } from '@misskey-dev/tsa-runtime';
class RemoveUnrefI18n extends Tsa {
	readonly name = 'RemoveUnrefI18n';
	readonly i18nSymbolName: string;
	constructor({ i18nSymbolName = 'i18n' }: { i18nSymbolName?: string } = {}) {
		super();
		this.i18nSymbolName = i18nSymbolName;
	}
	removeUnrefI18n(ast: Program) {
		return this.walk(ast, (node) => {
			if (node #= #<CallExpression>{ unref(#(const argument)) } && argument #= #<Argument>{ #<IdentifierReference>(this.i18nSymbolName) }) return argument;
		});
	}
	readonly renderChunk = {
		handler: (ast: Program) => this.removeUnrefI18n(ast),
	};
}
export const outside = #<Expression>{ 1 };
";

    #[test]
    fn plans_the_quotes_in_class_members() {
        let analysis = analyze(REMOVE_UNREF);
        assert_eq!(
            analysis
                .plan
                .sites
                .iter()
                .map(|site| &REMOVE_UNREF[site.start as usize..site.end as usize])
                .collect::<Vec<_>>(),
            [
                "node #= #<CallExpression>{ unref(#(const argument)) }",
                "argument #= #<Argument>{ #<IdentifierReference>(this.i18nSymbolName) }",
            ]
        );
        assert_eq!(
            analysis
                .failures
                .iter()
                .map(|failure| failure.source_text(REMOVE_UNREF))
                .collect::<Vec<_>>(),
            ["#<Expression>{ 1 }"]
        );
    }

    #[test]
    fn recognizes_declare_decorators_through_their_import() {
        let source = "import { Tsa, declare as d } from '@misskey-dev/tsa-runtime';
@d(#{ declare const x: number; })
class A extends Tsa {
	@d(#{ let y: number; })
	m() { return #<Expression>{ x + y }; }
}
";
        let Analysis { plan, failures, .. } = analyze(source);
        assert_eq!(
            plan.declares
                .iter()
                .map(|declare| (
                    declare.decorator.source_text(source),
                    &declare.scope.source_text(source)[..9]
                ))
                .collect::<Vec<_>>(),
            [
                ("@d(#{ declare const x: number; })", "@d(#{ dec"),
                ("@d(#{ let y: number; })", "@d(#{ let"),
            ]
        );
        assert!(
            plan.declares[0]
                .scope
                .source_text(source)
                .ends_with("}; }\n}")
        );
        assert!(
            plan.declares[1]
                .scope
                .source_text(source)
                .ends_with("x + y }; }")
        );
        assert_eq!(plan.removable_imports.len(), 1);
        assert_eq!(
            plan.sites
                .iter()
                .map(|site| site.source_text(source))
                .collect::<Vec<_>>(),
            ["#<Expression>{ x + y }"]
        );
        assert!(failures.is_empty());
    }

    #[test]
    fn leaves_other_decorators_as_they_are() {
        for source in [
            "import { Tsa } from '@misskey-dev/tsa-runtime';\n@declare(#{ let x: number; })\nclass A extends Tsa {}\n",
            "import { Tsa } from '@misskey-dev/tsa-runtime';\nimport type { declare } from '@misskey-dev/tsa-runtime';\n@declare(#{ let x: number; })\nclass A extends Tsa {}\n",
            "import { Tsa } from '@misskey-dev/tsa-runtime';\nimport { declare } from 'elsewhere';\n@declare(#{ let x: number; })\nclass A extends Tsa {}\n",
            "import { Tsa, declare } from '@misskey-dev/tsa-runtime';\n@declare(#<Expression>{ x })\nclass A extends Tsa {}\n",
            "import { Tsa, declare } from '@misskey-dev/tsa-runtime';\nclass A extends Tsa {\n\tm(@declare(#{ let x: number; }) p: number) {}\n}\n",
        ] {
            let Analysis { plan, failures, .. } = analyze(source);
            assert!(plan.declares.is_empty(), "{source}");
            assert!(plan.removable_imports.is_empty(), "{source}");
            assert_eq!(failures.len(), 1, "{source}");
        }
    }

    #[test]
    fn keeps_imports_used_elsewhere() {
        let Analysis { plan, .. } = analyze(
            "import { Tsa, declare } from '@misskey-dev/tsa-runtime';\n@declare(#{ let x: number; })\nclass A extends Tsa {}\nexport { declare };\n",
        );
        assert_eq!(plan.declares.len(), 1);
        assert!(plan.removable_imports.is_empty());
    }
}
