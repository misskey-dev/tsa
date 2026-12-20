use std::marker::PhantomData;

use oxc_allocator::{Box as ArenaBox, Vec as ArenaVec};
use oxc_ast::ast::*;
use oxc_span::SPAN;

use super::{Added, Constant, Inverse, Lower, LowerFlat, LowerKey, Lowerer};
use crate::json::{Id, Value};

fn present(l: &Lowerer<'_, '_>, value: Option<Id>, expected: impl Fn(&Value) -> bool) -> bool {
    value.is_some_and(|value| expected(l.value(value)))
}

macro_rules! constants {
    ($($name:ident => $expected:pat $(if $guard:expr)?),* $(,)?) => {
        $(
            pub struct $name;

            impl Constant for $name {
                fn matches(l: &Lowerer<'_, '_>, value: Option<Id>) -> bool {
                    present(l, value, |value| matches!(value, $expected $(if $guard)?))
                }
            }
        )*
    };
}

constants! {
    True => Value::Bool(true),
    False => Value::Bool(false),
    Null => Value::Null,
    EmptyArray => Value::Array(items) if items.is_empty(),
    Computed => Value::Bool(_),
}

pub type TsFalse = False;
pub type TsNull = Null;
pub type TsTypeAnnotationOrNull = Null;
pub type ExpressionStatementDirective = Null;
pub type TsEmptyArray = EmptyArray;
pub type PropertyKeyComputed = Computed;
pub type AssignmentTargetPropertyPropertyComputed = Computed;
pub type TSEnumMemberComputed = Computed;

pub struct OrAbsent<C>(PhantomData<C>);

impl<C: Constant> Constant for OrAbsent<C> {
    fn matches(l: &Lowerer<'_, '_>, value: Option<Id>) -> bool {
        value.is_none() || C::matches(l, value)
    }
}

pub type JsFalse = OrAbsent<False>;
pub type JsEmptyArray = OrAbsent<EmptyArray>;

macro_rules! strings {
    ($($name:ident => $expected:literal),* $(,)?) => {
        $(
            pub struct $name;

            impl Constant for $name {
                fn matches(l: &Lowerer<'_, '_>, value: Option<Id>) -> bool {
                    value.and_then(|value| l.string(value)) == Some($expected)
                }
            }
        )*
    };
}

strings! {
    Init => "init",
    In => "in",
    This => "this",
    Global => "global",
    TsValue => "value",
}

macro_rules! names {
    ($($name:ident => $expected:literal),* $(,)?) => {
        $(
            pub struct $name;

            impl Constant for $name {
                fn matches(l: &Lowerer<'_, '_>, value: Option<Id>) -> bool {
                    value
                        .and_then(|value| IdentifierName::lower(l, value))
                        .is_some_and(|ident| ident.name == $expected)
                }
            }
        )*
    };
}

names! {
    ImportMetaMeta => "import",
    ImportMetaProperty => "meta",
    NewTargetMeta => "new",
    NewTargetProperty => "target",
    TSGlobalDeclarationId => "global",
}

pub struct Derived;

impl Constant for Derived {
    fn matches(_: &Lowerer<'_, '_>, _: Option<Id>) -> bool {
        true
    }
}

pub type ArrowFunctionExpressionExpression = Derived;
pub type BigIntLiteralBigint = Derived;
pub type BooleanLiteralRaw = Derived;
pub type ClassSuperClass = Derived;
pub type ClassSuperTypeArguments = Derived;
pub type ExportDeclarationExportKind = Derived;
pub type JSXOpeningElementSelfClosing = Derived;
pub type NullLiteralRaw = Derived;
pub type RegExpLiteralValue = Derived;

pub struct ObjectMethodPropertyMethod;

impl Added for ObjectMethodPropertyMethod {
    fn check(l: &Lowerer<'_, '_>, owner: Id, key: &str) -> bool {
        let Some(method) = l.field(owner, key).and_then(|value| l.bool(value)) else {
            return false;
        };
        l.string_field(owner, "kind")
            .is_some_and(|kind| method == (kind == "init"))
    }
}

fn computed(l: &Lowerer<'_, '_>, owner: Id) -> Option<bool> {
    l.bool(l.field(owner, "computed")?)
}

impl<'a> LowerKey<'a> for PropertyKey<'a> {
    fn lower_key(l: &Lowerer<'a, '_>, owner: Id, id: Id) -> Option<Self> {
        if computed(l, owner)? {
            return Expression::lower(l, id).map(Self::from);
        }
        if let Some(value) = ArenaBox::<IdentifierName>::lower(l, id) {
            return Some(Self::StaticIdentifier(value));
        }
        if let Some(value) = ArenaBox::<StringLiteral>::lower(l, id) {
            return Some(Self::StaticStringLiteral(value));
        }
        if let Some(value) = ArenaBox::<NumericLiteral>::lower(l, id) {
            return Some(Self::StaticNumericLiteral(value));
        }
        if let Some(value) = ArenaBox::<BigIntLiteral>::lower(l, id) {
            return Some(Self::StaticBigIntLiteral(value));
        }
        ArenaBox::<PrivateIdentifier>::lower(l, id).map(Self::PrivateIdentifier)
    }
}

impl<'a> LowerKey<'a> for TSEnumMemberName<'a> {
    fn lower_key(l: &Lowerer<'a, '_>, owner: Id, id: Id) -> Option<Self> {
        if computed(l, owner)? {
            if let Some(value) = ArenaBox::<StringLiteral>::lower(l, id) {
                return Some(Self::ComputedString(value));
            }
            return ArenaBox::<TemplateLiteral>::lower(l, id).map(Self::ComputedTemplateString);
        }
        if let Some(value) = ArenaBox::<IdentifierName>::lower(l, id) {
            return Some(Self::Identifier(value));
        }
        ArenaBox::<StringLiteral>::lower(l, id).map(Self::String)
    }
}

impl<'a> Inverse<'a, Elision> for Null {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Elision> {
        l.is_null(id).then(|| Elision::new(SPAN, l))
    }
}

pub struct BigIntLiteralValue;

impl<'a> Inverse<'a, Str<'a>> for BigIntLiteralValue {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Str<'a>> {
        l.lower_field(id, "bigint")
    }
}

pub struct RegExpFlagsConverter;

impl<'a> Inverse<'a, RegExpFlags> for RegExpFlagsConverter {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<RegExpFlags> {
        let mut flags = RegExpFlags::empty();
        for flag in l.string(id)?.chars() {
            let flag = RegExpFlags::try_from(flag).ok()?;
            if flags.contains(flag) {
                return None;
            }
            flags |= flag;
        }
        Some(flags)
    }
}

pub struct TemplateElementConverter;

impl<'a> Inverse<'a, TemplateElement<'a>> for TemplateElementConverter {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<TemplateElement<'a>> {
        l.expect_node(id, "TemplateElement", &["value", "tail"])?;
        Some(TemplateElement::new(
            SPAN,
            l.lower_field(id, "value")?,
            l.lower_field(id, "tail")?,
            l,
        ))
    }
}

pub struct ParenthesizedExpressionConverter;

impl<'a> Inverse<'a, ParenthesizedExpression<'a>> for ParenthesizedExpressionConverter {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<ParenthesizedExpression<'a>> {
        l.expect_node(id, "ParenthesizedExpression", &["expression"])?;
        Some(ParenthesizedExpression::new(
            SPAN,
            l.lower_field(id, "expression")?,
            l,
        ))
    }
}

pub struct TSParenthesizedTypeConverter;

impl<'a> Inverse<'a, TSParenthesizedType<'a>> for TSParenthesizedTypeConverter {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<TSParenthesizedType<'a>> {
        l.expect_node(id, "TSParenthesizedType", &["typeAnnotation"])?;
        Some(TSParenthesizedType::new(
            SPAN,
            l.lower_field(id, "typeAnnotation")?,
            l,
        ))
    }
}

pub struct ProgramConverter;

impl<'a> Inverse<'a, Program<'a>> for ProgramConverter {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Program<'a>> {
        l.expect_node(id, "Program", &["body", "sourceType", "hashbang"])?;
        l.string(l.field(id, "sourceType")?)?;
        let mut items = l.items(l.field(id, "body")?)?;
        let directives: ArenaVec<'a, Directive<'a>> = l.take_front(&mut items);
        let body: ArenaVec<'a, Statement<'a>> = l.lower_items(items)?;
        Some(Program::new(
            SPAN,
            crate::SOURCE_TYPE,
            "",
            ArenaVec::new_in(l),
            l.lower_field(id, "hashbang")?,
            directives,
            body,
            l,
        ))
    }
}

fn pattern_and_annotation<'a>(
    l: &Lowerer<'a, '_>,
    id: Id,
) -> Option<(
    BindingPattern<'a>,
    Option<ArenaBox<'a, TSTypeAnnotation<'a>>>,
)> {
    let pattern = l.absorbing(id, |l| BindingPattern::lower(l, id))?;
    Some((pattern, l.lower_field(id, "typeAnnotation")?))
}

fn no_decorators_or_optional(l: &Lowerer<'_, '_>, id: Id) -> Option<()> {
    l.added::<EmptyArray>(id, "decorators")?;
    l.added::<False>(id, "optional")
}

fn assignment_pattern(l: &Lowerer<'_, '_>, id: Id) -> Option<Option<(Id, Id)>> {
    if !l.is_type(id, "AssignmentPattern") {
        return Some(None);
    }
    l.expect_node(
        id,
        "AssignmentPattern",
        &["decorators", "left", "right", "optional", "typeAnnotation"],
    )?;
    l.added::<Null>(id, "typeAnnotation")?;
    Some(Some((l.field(id, "left")?, l.field(id, "right")?)))
}

pub struct VariableDeclaratorId;

impl<'a> Inverse<'a, BindingPattern<'a>> for VariableDeclaratorId {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<BindingPattern<'a>> {
        let target = l.field(id, "id")?;
        no_decorators_or_optional(l, target)?;
        l.absorbing(target, |l| BindingPattern::lower(l, target))
    }
}

pub struct VariableDeclaratorTypeAnnotation;

impl<'a> Inverse<'a, Option<ArenaBox<'a, TSTypeAnnotation<'a>>>>
    for VariableDeclaratorTypeAnnotation
{
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Option<ArenaBox<'a, TSTypeAnnotation<'a>>>> {
        l.lower_field(l.field(id, "id")?, "typeAnnotation")
    }
}

pub struct CatchParameterConverter;

impl<'a> Inverse<'a, CatchParameter<'a>> for CatchParameterConverter {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<CatchParameter<'a>> {
        no_decorators_or_optional(l, id)?;
        let (pattern, type_annotation) = pattern_and_annotation(l, id)?;
        Some(CatchParameter::new(SPAN, pattern, type_annotation, l))
    }
}

struct Binding<'a> {
    pattern: BindingPattern<'a>,
    type_annotation: Option<ArenaBox<'a, TSTypeAnnotation<'a>>>,
    initializer: Option<ArenaBox<'a, Expression<'a>>>,
    optional: bool,
}

fn binding<'a>(l: &Lowerer<'a, '_>, id: Id) -> Option<Binding<'a>> {
    let (left, initializer) = match assignment_pattern(l, id)? {
        Some((left, right)) => {
            no_decorators_or_optional(l, left)?;
            (left, Some(ArenaBox::<Expression>::lower(l, right)?))
        }
        None => (id, None),
    };
    let (pattern, type_annotation) = pattern_and_annotation(l, left)?;
    Some(Binding {
        pattern,
        type_annotation,
        initializer,
        optional: l.lower_field(id, "optional")?,
    })
}

pub struct FormalParameterConverter;

impl<'a> Inverse<'a, FormalParameter<'a>> for FormalParameterConverter {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<FormalParameter<'a>> {
        let property = l.is_type(id, "TSParameterProperty");
        let (target, accessibility, readonly, r#override) = if property {
            l.expect_node(
                id,
                "TSParameterProperty",
                &[
                    "accessibility",
                    "decorators",
                    "override",
                    "parameter",
                    "readonly",
                    "static",
                ],
            )?;
            l.added::<False>(id, "static")?;
            let target = l.field(id, "parameter")?;
            if l.is_type(target, "AssignmentPattern") {
                no_decorators_or_optional(l, target)?;
            } else {
                l.added::<EmptyArray>(target, "decorators")?;
            }
            (
                target,
                l.lower_field(id, "accessibility")?,
                l.lower_field(id, "readonly")?,
                l.lower_field(id, "override")?,
            )
        } else {
            (id, None, false, false)
        };
        let binding = binding(l, target)?;
        Some(FormalParameter::new(
            SPAN,
            l.lower_field::<ArenaVec<'a, Decorator<'a>>>(id, "decorators")?,
            binding.pattern,
            binding.type_annotation,
            binding.initializer,
            binding.optional,
            accessibility,
            readonly,
            r#override,
            l,
        ))
    }
}

fn formal_parameters<'a>(l: &Lowerer<'a, '_>, items: &[Id]) -> Option<FormalParameters<'a>> {
    let (rest, items) = match items.split_last() {
        Some((&last, init)) if l.is_type(last, "RestElement") => {
            l.expect_node(
                last,
                "RestElement",
                &[
                    "decorators",
                    "argument",
                    "optional",
                    "typeAnnotation",
                    "value",
                ],
            )?;
            l.added::<False>(last, "optional")?;
            l.added::<Null>(last, "value")?;
            let rest = FormalParameterRest::new(
                SPAN,
                l.lower_field::<ArenaVec<'a, Decorator<'a>>>(last, "decorators")?,
                BindingRestElement::new(SPAN, l.lower_field(last, "argument")?, l),
                l.lower_field(last, "typeAnnotation")?,
                l,
            );
            (Some(l.boxed(rest)), init)
        }
        _ => (None, items),
    };
    let items: ArenaVec<'a, FormalParameter<'a>> = l.lower_items(items)?;
    Some(FormalParameters::new(
        SPAN,
        FormalParameterKind::FormalParameter,
        items,
        rest,
        l,
    ))
}

pub struct FormalParametersConverter;

impl<'a> Inverse<'a, FormalParameters<'a>> for FormalParametersConverter {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<FormalParameters<'a>> {
        formal_parameters(l, l.items(id)?)
    }
}

fn this_parameter<'a>(
    l: &Lowerer<'a, '_>,
    items: &[Id],
) -> Option<ArenaBox<'a, TSThisParameter<'a>>> {
    let &first = items.first()?;
    ArenaBox::<TSThisParameter>::lower(l, first)
}

pub struct ParamsAfterThis;

impl<'a> Inverse<'a, ArenaBox<'a, FormalParameters<'a>>> for ParamsAfterThis {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<ArenaBox<'a, FormalParameters<'a>>> {
        let items = l.items(l.field(id, "params")?)?;
        let skip = usize::from(this_parameter(l, items).is_some());
        formal_parameters(l, &items[skip..]).map(|params| l.boxed(params))
    }
}

pub struct ThisInParams;

impl<'a> Inverse<'a, Option<ArenaBox<'a, TSThisParameter<'a>>>> for ThisInParams {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Option<ArenaBox<'a, TSThisParameter<'a>>>> {
        Some(this_parameter(l, l.items(l.field(id, "params")?)?))
    }
}

pub type FunctionParams = ParamsAfterThis;
pub type FunctionThisParam = ThisInParams;
pub type TSCallSignatureDeclarationParams = ParamsAfterThis;
pub type TSCallSignatureDeclarationThisParam = ThisInParams;
pub type TSMethodSignatureParams = ParamsAfterThis;
pub type TSMethodSignatureThisParam = ThisInParams;
pub type TSFunctionTypeParams = ParamsAfterThis;
pub type TSFunctionTypeThisParam = ThisInParams;

pub struct ClassHeritage;

impl<'a> Inverse<'a, Option<oxc_ast::ast::ClassHeritage<'a>>> for ClassHeritage {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Option<oxc_ast::ast::ClassHeritage<'a>>> {
        let expression = l.field(id, "superClass")?;
        if l.is_null(expression) {
            l.added::<Null>(id, "superTypeArguments")?;
            return Some(None);
        }
        Some(Some(oxc_ast::ast::ClassHeritage {
            expression: Expression::lower(l, expression)?,
            type_arguments: l.lower_field(id, "superTypeArguments")?,
        }))
    }
}

fn type_name<'a>(l: &Lowerer<'a, '_>, id: Id) -> Option<TSTypeName<'a>> {
    if let Some(value) = ArenaBox::<IdentifierReference>::lower(l, id) {
        return Some(TSTypeName::IdentifierReference(value));
    }
    if let Some(value) = ArenaBox::<ThisExpression>::lower(l, id) {
        return Some(TSTypeName::ThisExpression(value));
    }
    l.expect_node(
        id,
        "MemberExpression",
        &["object", "property", "optional", "computed"],
    )?;
    l.added::<False>(id, "optional")?;
    l.added::<False>(id, "computed")?;
    let left = type_name(l, l.field(id, "object")?)?;
    let name = TSQualifiedName::new(SPAN, left, l.lower_field(id, "property")?, l);
    Some(TSTypeName::QualifiedName(l.boxed(name)))
}

pub struct HeritageExpression;

impl<'a> Inverse<'a, TSTypeName<'a>> for HeritageExpression {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<TSTypeName<'a>> {
        type_name(l, l.field(id, "expression")?)
    }
}

pub type TSClassImplementsExpression = HeritageExpression;
pub type TSInterfaceHeritageExpression = HeritageExpression;

pub struct TSIndexSignatureParameters;

impl<'a> Inverse<'a, TSIndexSignatureName<'a>> for TSIndexSignatureParameters {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<TSIndexSignatureName<'a>> {
        let &[parameter] = l.items(l.field(id, "parameters")?)? else {
            return None;
        };
        TSIndexSignatureName::lower(l, parameter)
    }
}

pub struct TSMappedTypeOptional;

impl<'a> Inverse<'a, Option<TSMappedTypeModifierOperator>> for TSMappedTypeOptional {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Option<TSMappedTypeModifierOperator>> {
        let optional = l.field(id, "optional")?;
        if l.bool(optional) == Some(false) {
            return Some(None);
        }
        TSMappedTypeModifierOperator::lower(l, optional).map(Some)
    }
}

fn with_clause<'a>(l: &Lowerer<'a, '_>, id: Id) -> Option<Option<ArenaBox<'a, WithClause<'a>>>> {
    let clause = WithClause::lower_flat(l, id)?;
    Some((!clause.with_entries.is_empty()).then(|| l.boxed(clause)))
}

pub struct AttributesWithClause;

impl<'a> Inverse<'a, Option<ArenaBox<'a, WithClause<'a>>>> for AttributesWithClause {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Option<ArenaBox<'a, WithClause<'a>>>> {
        with_clause(l, id)
    }
}

pub type ImportDeclarationWithClause = AttributesWithClause;
pub type ExportFromDeclarationWithClause = AttributesWithClause;
pub type ExportAllDeclarationWithClause = AttributesWithClause;

pub struct ImportDeclarationSpecifiers;

impl<'a> Inverse<'a, Option<ArenaVec<'a, ImportDeclarationSpecifier<'a>>>>
    for ImportDeclarationSpecifiers
{
    fn lower(
        l: &Lowerer<'a, '_>,
        id: Id,
    ) -> Option<Option<ArenaVec<'a, ImportDeclarationSpecifier<'a>>>> {
        let specifiers: ArenaVec<'a, ImportDeclarationSpecifier<'a>> =
            l.lower_field(id, "specifiers")?;
        let typed = l.string_field(id, "importKind")? == "type";
        Some((typed || !specifiers.is_empty()).then_some(specifiers))
    }
}

pub struct AssignmentTargetPropertyIdentifierInit;

impl<'a> Inverse<'a, Option<Expression<'a>>> for AssignmentTargetPropertyIdentifierInit {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Option<Expression<'a>>> {
        let name = l.string_field(l.field(id, "key")?, "name")?;
        let value = l.field(id, "value")?;
        let Some((left, right)) = assignment_pattern(l, value)? else {
            let binding = IdentifierReference::lower(l, value)?;
            return (binding.name == name).then_some(None);
        };
        no_decorators_or_optional(l, value)?;
        let binding = IdentifierReference::lower(l, left)?;
        (binding.name == name).then_some(())?;
        Some(Some(Expression::lower(l, right)?))
    }
}

pub struct JSXElementOpeningElement;

impl<'a> Inverse<'a, ArenaBox<'a, JSXOpeningElement<'a>>> for JSXElementOpeningElement {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<ArenaBox<'a, JSXOpeningElement<'a>>> {
        l.lower_field(id, "openingElement")
    }
}

fn jsx_identifier<'a>(l: &Lowerer<'a, '_>, id: Id) -> Option<Ident<'a>> {
    l.expect_node(id, "JSXIdentifier", &["name"])?;
    l.lower_field(id, "name")
}

pub struct JSXElementIdentifierReference;

impl<'a> Inverse<'a, ArenaBox<'a, IdentifierReference<'a>>> for JSXElementIdentifierReference {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<ArenaBox<'a, IdentifierReference<'a>>> {
        let name = jsx_identifier(l, id)?;
        (name != "this").then(|| l.boxed(IdentifierReference::new(SPAN, name, l)))
    }
}

pub struct JSXElementThisExpression;

impl<'a> Inverse<'a, ArenaBox<'a, ThisExpression>> for JSXElementThisExpression {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<ArenaBox<'a, ThisExpression>> {
        (jsx_identifier(l, id)? == "this").then(|| l.boxed(ThisExpression::new(SPAN, l)))
    }
}

pub struct TSExternalModuleDeclarationConverter;

impl<'a> Inverse<'a, TSExternalModuleDeclaration<'a>> for TSExternalModuleDeclarationConverter {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<TSExternalModuleDeclaration<'a>> {
        l.expect_node(
            id,
            "TSModuleDeclaration",
            &["id", "attributes", "body", "kind", "declare", "global"],
        )?;
        (l.string_field(id, "kind")? == "module").then_some(())?;
        l.added::<False>(id, "global")?;
        let attributes = if l.field(id, "attributes").is_some() {
            with_clause(l, id)?
        } else {
            None
        };
        Some(TSExternalModuleDeclaration::new(
            SPAN,
            l.lower_field(id, "id")?,
            attributes,
            l.lower_field(id, "body")?,
            l.lower_field(id, "declare")?,
            l,
        ))
    }
}

fn namespace_parts<'a>(
    l: &Lowerer<'a, '_>,
    id: Id,
    parts: &mut Vec<BindingIdentifier<'a>>,
) -> Option<()> {
    if l.is_type(id, "TSQualifiedName") {
        l.expect_node(id, "TSQualifiedName", &["left", "right"])?;
        namespace_parts(l, l.field(id, "left")?, parts)?;
        parts.push(l.lower_field(id, "right")?);
        return Some(());
    }
    parts.push(BindingIdentifier::lower(l, id)?);
    Some(())
}

pub struct TSNamespaceDeclarationConverter;

impl<'a> Inverse<'a, TSNamespaceDeclaration<'a>> for TSNamespaceDeclarationConverter {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<TSNamespaceDeclaration<'a>> {
        l.expect_node(
            id,
            "TSModuleDeclaration",
            &["id", "body", "kind", "declare", "global"],
        )?;
        l.added::<False>(id, "global")?;
        let kind: TSNamespaceDeclarationKind = l.lower_field(id, "kind")?;
        let mut parts = Vec::new();
        namespace_parts(l, l.field(id, "id")?, &mut parts)?;
        let mut body = TSNamespaceDeclarationBody::TSModuleBlock(l.lower_field(id, "body")?);
        let outer = parts.remove(0);
        for part in parts.into_iter().rev() {
            let inner = TSNamespaceDeclaration::new(SPAN, part, body, kind, false, l);
            body = TSNamespaceDeclarationBody::TSNamespaceDeclaration(l.boxed(inner));
        }
        Some(TSNamespaceDeclaration::new(
            SPAN,
            outer,
            body,
            kind,
            l.lower_field(id, "declare")?,
            l,
        ))
    }
}
