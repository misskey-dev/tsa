// Auto-generated code, DO NOT EDIT DIRECTLY!
// To edit this generated file you have to edit `tasks/ast_tools/src/generators/lower_estree.rs`.

#![allow(clippy::all, clippy::pedantic, unused_imports, unused_variables)]

use std::cell::Cell;

use oxc_allocator::{Box as ArenaBox, Vec as ArenaVec};
use oxc_ast::ast::*;
use oxc_semantic::{LabelId, NodeId, ReferenceId, ScopeId, SymbolId};
use oxc_str::JSStr;

use crate::{
    json::Id,
    lower::{Added, Inverse, Lower, LowerFlat, Lowerer, Skipped, inverse},
};

impl<'a> Lower<'a> for Program<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        <inverse::ProgramConverter as Inverse<'a, Self>>::lower(l, id)
    }
}

impl<'a> Lower<'a> for Expression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, BooleanLiteral> as Lower<'a>>::lower(l, id) {
            return Some(Self::BooleanLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, NullLiteral> as Lower<'a>>::lower(l, id) {
            return Some(Self::NullLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, NumericLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::NumericLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, BigIntLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BigIntLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, RegExpLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::RegExpLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, StringLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StringLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, TemplateLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TemplateLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, IdentifierReference<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Identifier(value));
        }
        if let Some(value) = <ArenaBox<'a, Super> as Lower<'a>>::lower(l, id) {
            return Some(Self::Super(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrayExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ArrayExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrowFunctionExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ArrowFunctionExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, AssignmentExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AssignmentExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, AwaitExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AwaitExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, BinaryExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BinaryExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, CallExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::CallExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ChainExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ChainExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, Class<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ClassExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ConditionalExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ConditionalExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, Function<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::FunctionExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ImportExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ImportExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, LogicalExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::LogicalExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, NewExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::NewExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ObjectExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ObjectExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ParenthesizedExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ParenthesizedExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, SequenceExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::SequenceExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TaggedTemplateExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TaggedTemplateExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ThisExpression> as Lower<'a>>::lower(l, id) {
            return Some(Self::ThisExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, UnaryExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::UnaryExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, UpdateExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::UpdateExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, YieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::YieldExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateInExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateInExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ImportMeta> as Lower<'a>>::lower(l, id) {
            return Some(Self::ImportMeta(value));
        }
        if let Some(value) = <ArenaBox<'a, NewTarget> as Lower<'a>>::lower(l, id) {
            return Some(Self::NewTarget(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXElement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSXElement(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXFragment<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSXFragment(value));
        }
        if let Some(value) = <ArenaBox<'a, TSAsExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSAsExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSSatisfiesExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSSatisfiesExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeAssertion<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeAssertion(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNonNullExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNonNullExpression(value));
        }
        if let Some(value) =
            <ArenaBox<'a, TSInstantiationExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TSInstantiationExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, V8IntrinsicExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::V8IntrinsicExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ComputedMemberExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ComputedMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, StaticMemberExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StaticMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateFieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateFieldExpression(value));
        }
        None
    }
}

impl<'a> Lower<'a> for IdentifierName<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "Identifier",
            &["name", "decorators", "optional", "typeAnnotation"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for IdentifierName<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::TsEmptyArray>(id, "decorators")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        l.added::<inverse::TsNull>(id, "typeAnnotation")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Ident<'a>>(id, "name")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for IdentifierReference<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "Identifier",
            &["name", "decorators", "optional", "typeAnnotation"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for IdentifierReference<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::TsEmptyArray>(id, "decorators")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        l.added::<inverse::TsNull>(id, "typeAnnotation")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Ident<'a>>(id, "name")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for BindingIdentifier<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "Identifier",
            &["name", "decorators", "optional", "typeAnnotation"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for BindingIdentifier<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::TsEmptyArray>(id, "decorators")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        l.added::<inverse::TsTypeAnnotationOrNull>(id, "typeAnnotation")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Ident<'a>>(id, "name")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for LabelIdentifier<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "Identifier",
            &["name", "decorators", "optional", "typeAnnotation"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for LabelIdentifier<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::TsEmptyArray>(id, "decorators")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        l.added::<inverse::TsNull>(id, "typeAnnotation")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Ident<'a>>(id, "name")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ThisExpression {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ThisExpression", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ThisExpression {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for ArrayExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ArrayExpression", &["elements"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ArrayExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, ArrayExpressionElement<'a>>>(id, "elements")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ArrayExpressionElement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, SpreadElement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::SpreadElement(value));
        }
        if let Some(value) = <ArenaBox<'a, Elision> as Lower<'a>>::lower(l, id) {
            return Some(Self::Elision(value));
        }
        if let Some(value) = <ArenaBox<'a, BooleanLiteral> as Lower<'a>>::lower(l, id) {
            return Some(Self::BooleanLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, NullLiteral> as Lower<'a>>::lower(l, id) {
            return Some(Self::NullLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, NumericLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::NumericLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, BigIntLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BigIntLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, RegExpLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::RegExpLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, StringLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StringLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, TemplateLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TemplateLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, IdentifierReference<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Identifier(value));
        }
        if let Some(value) = <ArenaBox<'a, Super> as Lower<'a>>::lower(l, id) {
            return Some(Self::Super(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrayExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ArrayExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrowFunctionExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ArrowFunctionExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, AssignmentExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AssignmentExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, AwaitExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AwaitExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, BinaryExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BinaryExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, CallExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::CallExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ChainExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ChainExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, Class<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ClassExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ConditionalExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ConditionalExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, Function<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::FunctionExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ImportExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ImportExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, LogicalExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::LogicalExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, NewExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::NewExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ObjectExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ObjectExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ParenthesizedExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ParenthesizedExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, SequenceExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::SequenceExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TaggedTemplateExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TaggedTemplateExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ThisExpression> as Lower<'a>>::lower(l, id) {
            return Some(Self::ThisExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, UnaryExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::UnaryExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, UpdateExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::UpdateExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, YieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::YieldExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateInExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateInExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ImportMeta> as Lower<'a>>::lower(l, id) {
            return Some(Self::ImportMeta(value));
        }
        if let Some(value) = <ArenaBox<'a, NewTarget> as Lower<'a>>::lower(l, id) {
            return Some(Self::NewTarget(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXElement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSXElement(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXFragment<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSXFragment(value));
        }
        if let Some(value) = <ArenaBox<'a, TSAsExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSAsExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSSatisfiesExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSSatisfiesExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeAssertion<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeAssertion(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNonNullExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNonNullExpression(value));
        }
        if let Some(value) =
            <ArenaBox<'a, TSInstantiationExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TSInstantiationExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, V8IntrinsicExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::V8IntrinsicExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ComputedMemberExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ComputedMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, StaticMemberExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StaticMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateFieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateFieldExpression(value));
        }
        None
    }
}

impl<'a> Lower<'a> for Elision {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        <inverse::Null as Inverse<'a, Self>>::lower(l, id)
    }
}

impl<'a> Lower<'a> for ObjectExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ObjectExpression", &["properties"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ObjectExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, ObjectPropertyKind<'a>>>(id, "properties")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ObjectPropertyKind<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, ObjectProperty<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ObjectProperty(value));
        }
        if let Some(value) = <ArenaBox<'a, ObjectMethodProperty<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::MethodProperty(value));
        }
        if let Some(value) = <ArenaBox<'a, SpreadElement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::SpreadProperty(value));
        }
        None
    }
}

impl<'a> Lower<'a> for ObjectProperty<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "Property",
            &[
                "key",
                "value",
                "shorthand",
                "kind",
                "method",
                "computed",
                "optional",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ObjectProperty<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::Init>(id, "kind")?;
        l.added::<inverse::False>(id, "method")?;
        l.added::<inverse::PropertyKeyComputed>(id, "computed")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_key::<PropertyKey<'a>>(id, "key")?,
            l.lower_field::<Expression<'a>>(id, "value")?,
            l.lower_field::<bool>(id, "shorthand")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ObjectMethodProperty<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "Property",
            &[
                "kind",
                "key",
                "value",
                "method",
                "shorthand",
                "computed",
                "optional",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ObjectMethodProperty<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::ObjectMethodPropertyMethod>(id, "method")?;
        l.added::<inverse::False>(id, "shorthand")?;
        l.added::<inverse::PropertyKeyComputed>(id, "computed")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ObjectMethodKind>(id, "kind")?,
            l.lower_key::<PropertyKey<'a>>(id, "key")?,
            l.lower_field::<ArenaBox<'a, Function<'a>>>(id, "value")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ObjectMethodKind {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "init" => Some(Self::Method),
            "get" => Some(Self::Get),
            "set" => Some(Self::Set),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for TemplateLiteral<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TemplateLiteral", &["quasis", "expressions"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TemplateLiteral<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, TemplateElement<'a>>>(id, "quasis")?,
            l.lower_field::<ArenaVec<'a, Expression<'a>>>(id, "expressions")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TaggedTemplateExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TaggedTemplateExpression",
            &["tag", "typeArguments", "quasi"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TaggedTemplateExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "tag")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterInstantiation<'a>>>>(
                id,
                "typeArguments",
            )?,
            l.lower_field::<TemplateLiteral<'a>>(id, "quasi")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TemplateElement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        <inverse::TemplateElementConverter as Inverse<'a, Self>>::lower(l, id)
    }
}

impl<'a> Lower<'a> for TemplateElementValue<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_keys(id, &["raw", "cooked"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TemplateElementValue<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self {
            raw: l.lower_field::<Str<'a>>(id, "raw")?,
            cooked: l.lower_field::<Option<JSStr<'a>>>(id, "cooked")?,
        })
    }
}

impl<'a> Lower<'a> for ComputedMemberExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "MemberExpression",
            &["object", "property", "optional", "computed"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ComputedMemberExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::True>(id, "computed")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "object")?,
            l.lower_field::<Expression<'a>>(id, "property")?,
            l.lower_field::<bool>(id, "optional")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for StaticMemberExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "MemberExpression",
            &["object", "property", "optional", "computed"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for StaticMemberExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::False>(id, "computed")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "object")?,
            l.lower_field::<IdentifierName<'a>>(id, "property")?,
            l.lower_field::<bool>(id, "optional")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for PrivateFieldExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "MemberExpression",
            &["object", "property", "optional", "computed"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for PrivateFieldExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::False>(id, "computed")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "object")?,
            l.lower_field::<PrivateIdentifier<'a>>(id, "property")?,
            l.lower_field::<bool>(id, "optional")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for CallExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "CallExpression",
            &["callee", "typeArguments", "arguments", "optional"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for CallExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "callee")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterInstantiation<'a>>>>(
                id,
                "typeArguments",
            )?,
            l.lower_field::<ArenaVec<'a, Argument<'a>>>(id, "arguments")?,
            l.lower_field::<bool>(id, "optional")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for NewExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "NewExpression",
            &["callee", "typeArguments", "arguments"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for NewExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "callee")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterInstantiation<'a>>>>(
                id,
                "typeArguments",
            )?,
            l.lower_field::<ArenaVec<'a, Argument<'a>>>(id, "arguments")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ImportMeta {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "MetaProperty", &["meta", "property"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ImportMeta {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::ImportMetaMeta>(id, "meta")?;
        l.added::<inverse::ImportMetaProperty>(id, "property")?;
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for NewTarget {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "MetaProperty", &["meta", "property"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for NewTarget {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::NewTargetMeta>(id, "meta")?;
        l.added::<inverse::NewTargetProperty>(id, "property")?;
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for SpreadElement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "SpreadElement", &["argument"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for SpreadElement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "argument")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for Argument<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, SpreadElement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::SpreadElement(value));
        }
        if let Some(value) = <ArenaBox<'a, BooleanLiteral> as Lower<'a>>::lower(l, id) {
            return Some(Self::BooleanLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, NullLiteral> as Lower<'a>>::lower(l, id) {
            return Some(Self::NullLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, NumericLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::NumericLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, BigIntLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BigIntLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, RegExpLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::RegExpLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, StringLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StringLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, TemplateLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TemplateLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, IdentifierReference<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Identifier(value));
        }
        if let Some(value) = <ArenaBox<'a, Super> as Lower<'a>>::lower(l, id) {
            return Some(Self::Super(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrayExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ArrayExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrowFunctionExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ArrowFunctionExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, AssignmentExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AssignmentExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, AwaitExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AwaitExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, BinaryExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BinaryExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, CallExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::CallExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ChainExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ChainExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, Class<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ClassExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ConditionalExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ConditionalExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, Function<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::FunctionExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ImportExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ImportExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, LogicalExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::LogicalExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, NewExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::NewExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ObjectExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ObjectExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ParenthesizedExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ParenthesizedExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, SequenceExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::SequenceExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TaggedTemplateExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TaggedTemplateExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ThisExpression> as Lower<'a>>::lower(l, id) {
            return Some(Self::ThisExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, UnaryExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::UnaryExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, UpdateExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::UpdateExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, YieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::YieldExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateInExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateInExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ImportMeta> as Lower<'a>>::lower(l, id) {
            return Some(Self::ImportMeta(value));
        }
        if let Some(value) = <ArenaBox<'a, NewTarget> as Lower<'a>>::lower(l, id) {
            return Some(Self::NewTarget(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXElement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSXElement(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXFragment<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSXFragment(value));
        }
        if let Some(value) = <ArenaBox<'a, TSAsExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSAsExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSSatisfiesExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSSatisfiesExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeAssertion<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeAssertion(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNonNullExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNonNullExpression(value));
        }
        if let Some(value) =
            <ArenaBox<'a, TSInstantiationExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TSInstantiationExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, V8IntrinsicExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::V8IntrinsicExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ComputedMemberExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ComputedMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, StaticMemberExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StaticMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateFieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateFieldExpression(value));
        }
        None
    }
}

impl<'a> Lower<'a> for UpdateExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "UpdateExpression", &["operator", "prefix", "argument"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for UpdateExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<UpdateOperator>(id, "operator")?,
            l.lower_field::<bool>(id, "prefix")?,
            l.lower_field::<SimpleAssignmentTarget<'a>>(id, "argument")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for UnaryExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "UnaryExpression", &["operator", "argument", "prefix"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for UnaryExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::True>(id, "prefix")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<UnaryOperator>(id, "operator")?,
            l.lower_field::<Expression<'a>>(id, "argument")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for BinaryExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "BinaryExpression", &["left", "operator", "right"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for BinaryExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "left")?,
            l.lower_field::<BinaryOperator>(id, "operator")?,
            l.lower_field::<Expression<'a>>(id, "right")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for PrivateInExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "BinaryExpression", &["left", "right", "operator"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for PrivateInExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::In>(id, "operator")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<PrivateIdentifier<'a>>(id, "left")?,
            l.lower_field::<Expression<'a>>(id, "right")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for LogicalExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "LogicalExpression", &["left", "operator", "right"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for LogicalExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "left")?,
            l.lower_field::<LogicalOperator>(id, "operator")?,
            l.lower_field::<Expression<'a>>(id, "right")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ConditionalExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "ConditionalExpression",
            &["test", "consequent", "alternate"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ConditionalExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "test")?,
            l.lower_field::<Expression<'a>>(id, "consequent")?,
            l.lower_field::<Expression<'a>>(id, "alternate")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for AssignmentExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "AssignmentExpression", &["operator", "left", "right"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for AssignmentExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<AssignmentOperator>(id, "operator")?,
            l.lower_field::<AssignmentTarget<'a>>(id, "left")?,
            l.lower_field::<Expression<'a>>(id, "right")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for AssignmentTarget<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, IdentifierReference<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AssignmentTargetIdentifier(value));
        }
        if let Some(value) = <ArenaBox<'a, TSAsExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSAsExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSSatisfiesExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSSatisfiesExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNonNullExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNonNullExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeAssertion<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeAssertion(value));
        }
        if let Some(value) = <ArenaBox<'a, ComputedMemberExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ComputedMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, StaticMemberExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StaticMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateFieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateFieldExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrayAssignmentTarget<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ArrayAssignmentTarget(value));
        }
        if let Some(value) = <ArenaBox<'a, ObjectAssignmentTarget<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ObjectAssignmentTarget(value));
        }
        None
    }
}

impl<'a> Lower<'a> for SimpleAssignmentTarget<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, IdentifierReference<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AssignmentTargetIdentifier(value));
        }
        if let Some(value) = <ArenaBox<'a, TSAsExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSAsExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSSatisfiesExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSSatisfiesExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNonNullExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNonNullExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeAssertion<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeAssertion(value));
        }
        if let Some(value) = <ArenaBox<'a, ComputedMemberExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ComputedMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, StaticMemberExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StaticMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateFieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateFieldExpression(value));
        }
        None
    }
}

impl<'a> Lower<'a> for ArrayAssignmentTarget<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "ArrayPattern",
            &["elements", "decorators", "optional", "typeAnnotation"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ArrayAssignmentTarget<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::TsEmptyArray>(id, "decorators")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        l.added::<inverse::TsNull>(id, "typeAnnotation")?;
        let mut elements_items = l.items(l.field(id, "elements")?)?;
        let rest_value: Option<ArenaBox<'a, AssignmentTargetRest<'a>>> =
            l.take_back(&mut elements_items);
        let elements_value: ArenaVec<'a, ArrayAssignmentTargetElement<'a>> =
            l.lower_items(elements_items)?;
        Some(Self::new(Skipped::skipped(), elements_value, rest_value, l))
    }
}

impl<'a> Lower<'a> for ObjectAssignmentTarget<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "ObjectPattern",
            &["properties", "decorators", "optional", "typeAnnotation"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ObjectAssignmentTarget<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::TsEmptyArray>(id, "decorators")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        l.added::<inverse::TsNull>(id, "typeAnnotation")?;
        let mut properties_items = l.items(l.field(id, "properties")?)?;
        let rest_value: Option<ArenaBox<'a, AssignmentTargetRest<'a>>> =
            l.take_back(&mut properties_items);
        let properties_value: ArenaVec<'a, AssignmentTargetProperty<'a>> =
            l.lower_items(properties_items)?;
        Some(Self::new(
            Skipped::skipped(),
            properties_value,
            rest_value,
            l,
        ))
    }
}

impl<'a> Lower<'a> for AssignmentTargetRest<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "RestElement",
            &[
                "argument",
                "decorators",
                "optional",
                "typeAnnotation",
                "value",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for AssignmentTargetRest<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::TsEmptyArray>(id, "decorators")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        l.added::<inverse::TsNull>(id, "typeAnnotation")?;
        l.added::<inverse::TsNull>(id, "value")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<AssignmentTarget<'a>>(id, "argument")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ArrayAssignmentTargetElement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, Elision> as Lower<'a>>::lower(l, id) {
            return Some(Self::Elision(value));
        }
        if let Some(value) =
            <ArenaBox<'a, AssignmentTargetWithDefault<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::AssignmentTargetWithDefault(value));
        }
        if let Some(value) = <ArenaBox<'a, IdentifierReference<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AssignmentTargetIdentifier(value));
        }
        if let Some(value) = <ArenaBox<'a, TSAsExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSAsExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSSatisfiesExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSSatisfiesExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNonNullExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNonNullExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeAssertion<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeAssertion(value));
        }
        if let Some(value) = <ArenaBox<'a, ComputedMemberExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ComputedMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, StaticMemberExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StaticMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateFieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateFieldExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrayAssignmentTarget<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ArrayAssignmentTarget(value));
        }
        if let Some(value) = <ArenaBox<'a, ObjectAssignmentTarget<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ObjectAssignmentTarget(value));
        }
        None
    }
}

impl<'a> Lower<'a> for AssignmentTargetMaybeDefault<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) =
            <ArenaBox<'a, AssignmentTargetWithDefault<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::AssignmentTargetWithDefault(value));
        }
        if let Some(value) = <ArenaBox<'a, IdentifierReference<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AssignmentTargetIdentifier(value));
        }
        if let Some(value) = <ArenaBox<'a, TSAsExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSAsExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSSatisfiesExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSSatisfiesExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNonNullExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNonNullExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeAssertion<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeAssertion(value));
        }
        if let Some(value) = <ArenaBox<'a, ComputedMemberExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ComputedMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, StaticMemberExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StaticMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateFieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateFieldExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrayAssignmentTarget<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ArrayAssignmentTarget(value));
        }
        if let Some(value) = <ArenaBox<'a, ObjectAssignmentTarget<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ObjectAssignmentTarget(value));
        }
        None
    }
}

impl<'a> Lower<'a> for AssignmentTargetWithDefault<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "AssignmentPattern",
            &["left", "right", "decorators", "optional", "typeAnnotation"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for AssignmentTargetWithDefault<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::TsEmptyArray>(id, "decorators")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        l.added::<inverse::TsNull>(id, "typeAnnotation")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<AssignmentTarget<'a>>(id, "left")?,
            l.lower_field::<Expression<'a>>(id, "right")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for AssignmentTargetProperty<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) =
            <ArenaBox<'a, AssignmentTargetPropertyIdentifier<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::AssignmentTargetPropertyIdentifier(value));
        }
        if let Some(value) =
            <ArenaBox<'a, AssignmentTargetPropertyProperty<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::AssignmentTargetPropertyProperty(value));
        }
        None
    }
}

impl<'a> Lower<'a> for AssignmentTargetPropertyIdentifier<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "Property",
            &[
                "key",
                "value",
                "kind",
                "method",
                "shorthand",
                "computed",
                "optional",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for AssignmentTargetPropertyIdentifier<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::Init>(id, "kind")?;
        l.added::<inverse::False>(id, "method")?;
        l.added::<inverse::True>(id, "shorthand")?;
        l.added::<inverse::False>(id, "computed")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<IdentifierReference<'a>>(id, "key")?,
            <inverse::AssignmentTargetPropertyIdentifierInit as Inverse<
                'a,
                Option<Expression<'a>>,
            >>::lower(l, id)?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for AssignmentTargetPropertyProperty<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "Property",
            &[
                "key",
                "value",
                "kind",
                "method",
                "shorthand",
                "computed",
                "optional",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for AssignmentTargetPropertyProperty<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::Init>(id, "kind")?;
        l.added::<inverse::False>(id, "method")?;
        l.added::<inverse::False>(id, "shorthand")?;
        l.added::<inverse::AssignmentTargetPropertyPropertyComputed>(id, "computed")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_key::<PropertyKey<'a>>(id, "key")?,
            l.lower_field::<AssignmentTargetMaybeDefault<'a>>(id, "value")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for SequenceExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "SequenceExpression", &["expressions"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for SequenceExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, Expression<'a>>>(id, "expressions")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for Super {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "Super", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for Super {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for AwaitExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "AwaitExpression", &["argument"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for AwaitExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "argument")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ChainExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ChainExpression", &["expression"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ChainExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ChainElement<'a>>(id, "expression")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ChainElement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, CallExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::CallExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNonNullExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNonNullExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ComputedMemberExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ComputedMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, StaticMemberExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StaticMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateFieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateFieldExpression(value));
        }
        None
    }
}

impl<'a> Lower<'a> for ParenthesizedExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        <inverse::ParenthesizedExpressionConverter as Inverse<'a, Self>>::lower(l, id)
    }
}

impl<'a> Lower<'a> for Statement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, BlockStatement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BlockStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, BreakStatement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BreakStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, ContinueStatement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ContinueStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, DebuggerStatement> as Lower<'a>>::lower(l, id) {
            return Some(Self::DebuggerStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, DoWhileStatement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::DoWhileStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, EmptyStatement> as Lower<'a>>::lower(l, id) {
            return Some(Self::EmptyStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, ExpressionStatement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ExpressionStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, ForInStatement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ForInStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, ForOfStatement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ForOfStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, ForStatement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ForStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, IfStatement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::IfStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, LabeledStatement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::LabeledStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, ReturnStatement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ReturnStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, SwitchStatement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::SwitchStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, ThrowStatement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ThrowStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, TryStatement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TryStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, WhileStatement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::WhileStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, WithStatement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::WithStatement(value));
        }
        if let Some(value) = <ArenaBox<'a, VariableDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::VariableDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, Function<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::FunctionDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, Class<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ClassDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeAliasDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeAliasDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, TSInterfaceDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSInterfaceDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, TSEnumDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSEnumDeclaration(value));
        }
        if let Some(value) =
            <ArenaBox<'a, TSExternalModuleDeclaration<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TSExternalModuleDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNamespaceDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNamespaceDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, TSGlobalDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSGlobalDeclaration(value));
        }
        if let Some(value) =
            <ArenaBox<'a, TSImportEqualsDeclaration<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TSImportEqualsDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, ImportDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ImportDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, ExportAllDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ExportAllDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, ExportDefaultDeclaration<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ExportDefaultDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, ExportDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ExportDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, ExportNamedDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ExportNamedDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, ExportFromDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ExportFromDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, TSExportAssignment<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSExportAssignment(value));
        }
        if let Some(value) =
            <ArenaBox<'a, TSNamespaceExportDeclaration<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TSNamespaceExportDeclaration(value));
        }
        None
    }
}

impl<'a> Lower<'a> for Directive<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ExpressionStatement", &["expression", "directive"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for Directive<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<StringLiteral<'a>>(id, "expression")?,
            l.lower_field::<Str<'a>>(id, "directive")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for Hashbang<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "Hashbang", &["value"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for Hashbang<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Str<'a>>(id, "value")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for BlockStatement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "BlockStatement", &["body"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for BlockStatement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, Statement<'a>>>(id, "body")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for Declaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, VariableDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::VariableDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, Function<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::FunctionDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, Class<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ClassDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeAliasDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeAliasDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, TSInterfaceDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSInterfaceDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, TSEnumDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSEnumDeclaration(value));
        }
        if let Some(value) =
            <ArenaBox<'a, TSExternalModuleDeclaration<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TSExternalModuleDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNamespaceDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNamespaceDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, TSGlobalDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSGlobalDeclaration(value));
        }
        if let Some(value) =
            <ArenaBox<'a, TSImportEqualsDeclaration<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TSImportEqualsDeclaration(value));
        }
        None
    }
}

impl<'a> Lower<'a> for VariableDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "VariableDeclaration",
            &["kind", "declarations", "declare"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for VariableDeclaration<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<VariableDeclarationKind>(id, "kind")?,
            l.lower_field::<ArenaVec<'a, VariableDeclarator<'a>>>(id, "declarations")?,
            l.lower_field::<bool>(id, "declare")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for VariableDeclarationKind {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "var" => Some(Self::Var),
            "let" => Some(Self::Let),
            "const" => Some(Self::Const),
            "using" => Some(Self::Using),
            "await using" => Some(Self::AwaitUsing),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for VariableDeclarator<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "VariableDeclarator", &["id", "init", "definite"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for VariableDeclarator<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            <inverse::VariableDeclaratorId as Inverse<'a, BindingPattern<'a>>>::lower(l, id)?,
            <inverse::VariableDeclaratorTypeAnnotation as Inverse<
                'a,
                Option<ArenaBox<'a, TSTypeAnnotation<'a>>>,
            >>::lower(l, id)?,
            l.lower_field::<Option<Expression<'a>>>(id, "init")?,
            l.lower_field::<bool>(id, "definite")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for EmptyStatement {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "EmptyStatement", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for EmptyStatement {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for ExpressionStatement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ExpressionStatement", &["expression", "directive"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ExpressionStatement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::ExpressionStatementDirective>(id, "directive")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "expression")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for IfStatement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "IfStatement", &["test", "consequent", "alternate"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for IfStatement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "test")?,
            l.lower_field::<Statement<'a>>(id, "consequent")?,
            l.lower_field::<Option<Statement<'a>>>(id, "alternate")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for DoWhileStatement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "DoWhileStatement", &["body", "test"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for DoWhileStatement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Statement<'a>>(id, "body")?,
            l.lower_field::<Expression<'a>>(id, "test")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for WhileStatement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "WhileStatement", &["test", "body"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for WhileStatement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "test")?,
            l.lower_field::<Statement<'a>>(id, "body")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ForStatement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ForStatement", &["init", "test", "update", "body"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ForStatement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Option<ForStatementInit<'a>>>(id, "init")?,
            l.lower_field::<Option<Expression<'a>>>(id, "test")?,
            l.lower_field::<Option<Expression<'a>>>(id, "update")?,
            l.lower_field::<Statement<'a>>(id, "body")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ForStatementInit<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, VariableDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::VariableDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, BooleanLiteral> as Lower<'a>>::lower(l, id) {
            return Some(Self::BooleanLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, NullLiteral> as Lower<'a>>::lower(l, id) {
            return Some(Self::NullLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, NumericLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::NumericLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, BigIntLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BigIntLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, RegExpLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::RegExpLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, StringLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StringLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, TemplateLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TemplateLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, IdentifierReference<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Identifier(value));
        }
        if let Some(value) = <ArenaBox<'a, Super> as Lower<'a>>::lower(l, id) {
            return Some(Self::Super(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrayExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ArrayExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrowFunctionExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ArrowFunctionExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, AssignmentExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AssignmentExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, AwaitExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AwaitExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, BinaryExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BinaryExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, CallExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::CallExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ChainExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ChainExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, Class<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ClassExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ConditionalExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ConditionalExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, Function<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::FunctionExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ImportExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ImportExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, LogicalExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::LogicalExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, NewExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::NewExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ObjectExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ObjectExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ParenthesizedExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ParenthesizedExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, SequenceExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::SequenceExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TaggedTemplateExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TaggedTemplateExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ThisExpression> as Lower<'a>>::lower(l, id) {
            return Some(Self::ThisExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, UnaryExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::UnaryExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, UpdateExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::UpdateExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, YieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::YieldExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateInExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateInExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ImportMeta> as Lower<'a>>::lower(l, id) {
            return Some(Self::ImportMeta(value));
        }
        if let Some(value) = <ArenaBox<'a, NewTarget> as Lower<'a>>::lower(l, id) {
            return Some(Self::NewTarget(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXElement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSXElement(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXFragment<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSXFragment(value));
        }
        if let Some(value) = <ArenaBox<'a, TSAsExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSAsExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSSatisfiesExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSSatisfiesExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeAssertion<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeAssertion(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNonNullExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNonNullExpression(value));
        }
        if let Some(value) =
            <ArenaBox<'a, TSInstantiationExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TSInstantiationExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, V8IntrinsicExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::V8IntrinsicExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ComputedMemberExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ComputedMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, StaticMemberExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StaticMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateFieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateFieldExpression(value));
        }
        None
    }
}

impl<'a> Lower<'a> for ForInStatement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ForInStatement", &["left", "right", "body"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ForInStatement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ForStatementLeft<'a>>(id, "left")?,
            l.lower_field::<Expression<'a>>(id, "right")?,
            l.lower_field::<Statement<'a>>(id, "body")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ForStatementLeft<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, VariableDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::VariableDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, IdentifierReference<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AssignmentTargetIdentifier(value));
        }
        if let Some(value) = <ArenaBox<'a, TSAsExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSAsExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSSatisfiesExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSSatisfiesExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNonNullExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNonNullExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeAssertion<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeAssertion(value));
        }
        if let Some(value) = <ArenaBox<'a, ComputedMemberExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ComputedMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, StaticMemberExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StaticMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateFieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateFieldExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrayAssignmentTarget<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ArrayAssignmentTarget(value));
        }
        if let Some(value) = <ArenaBox<'a, ObjectAssignmentTarget<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ObjectAssignmentTarget(value));
        }
        None
    }
}

impl<'a> Lower<'a> for ForOfStatement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ForOfStatement", &["await", "left", "right", "body"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ForOfStatement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<bool>(id, "await")?,
            l.lower_field::<ForStatementLeft<'a>>(id, "left")?,
            l.lower_field::<Expression<'a>>(id, "right")?,
            l.lower_field::<Statement<'a>>(id, "body")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ContinueStatement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ContinueStatement", &["label"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ContinueStatement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Option<LabelIdentifier<'a>>>(id, "label")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for BreakStatement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "BreakStatement", &["label"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for BreakStatement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Option<LabelIdentifier<'a>>>(id, "label")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ReturnStatement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ReturnStatement", &["argument"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ReturnStatement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Option<Expression<'a>>>(id, "argument")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for WithStatement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "WithStatement", &["object", "body"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for WithStatement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "object")?,
            l.lower_field::<Statement<'a>>(id, "body")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for SwitchStatement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "SwitchStatement", &["discriminant", "cases"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for SwitchStatement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "discriminant")?,
            l.lower_field::<ArenaVec<'a, SwitchCase<'a>>>(id, "cases")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for SwitchCase<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "SwitchCase", &["test", "consequent"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for SwitchCase<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Option<Expression<'a>>>(id, "test")?,
            l.lower_field::<ArenaVec<'a, Statement<'a>>>(id, "consequent")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for LabeledStatement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "LabeledStatement", &["label", "body"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for LabeledStatement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<LabelIdentifier<'a>>(id, "label")?,
            l.lower_field::<Statement<'a>>(id, "body")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ThrowStatement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ThrowStatement", &["argument"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ThrowStatement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "argument")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TryStatement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TryStatement", &["block", "handler", "finalizer"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TryStatement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaBox<'a, BlockStatement<'a>>>(id, "block")?,
            l.lower_field::<Option<ArenaBox<'a, CatchClause<'a>>>>(id, "handler")?,
            l.lower_field::<Option<ArenaBox<'a, BlockStatement<'a>>>>(id, "finalizer")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for CatchClause<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "CatchClause", &["param", "body"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for CatchClause<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Option<CatchParameter<'a>>>(id, "param")?,
            l.lower_field::<ArenaBox<'a, BlockStatement<'a>>>(id, "body")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for CatchParameter<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        <inverse::CatchParameterConverter as Inverse<'a, Self>>::lower(l, id)
    }
}

impl<'a> Lower<'a> for DebuggerStatement {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "DebuggerStatement", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for DebuggerStatement {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for BindingPattern<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, BindingIdentifier<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BindingIdentifier(value));
        }
        if let Some(value) = <ArenaBox<'a, ObjectPattern<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ObjectPattern(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrayPattern<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ArrayPattern(value));
        }
        if let Some(value) = <ArenaBox<'a, AssignmentPattern<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AssignmentPattern(value));
        }
        None
    }
}

impl<'a> Lower<'a> for AssignmentPattern<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "AssignmentPattern",
            &["left", "right", "decorators", "optional", "typeAnnotation"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for AssignmentPattern<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::TsEmptyArray>(id, "decorators")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        l.added::<inverse::TsNull>(id, "typeAnnotation")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<BindingPattern<'a>>(id, "left")?,
            l.lower_field::<Expression<'a>>(id, "right")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ObjectPattern<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "ObjectPattern",
            &["properties", "decorators", "optional", "typeAnnotation"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ObjectPattern<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::TsEmptyArray>(id, "decorators")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        l.added::<inverse::TsTypeAnnotationOrNull>(id, "typeAnnotation")?;
        let mut properties_items = l.items(l.field(id, "properties")?)?;
        let rest_value: Option<ArenaBox<'a, BindingRestElement<'a>>> =
            l.take_back(&mut properties_items);
        let properties_value: ArenaVec<'a, BindingProperty<'a>> =
            l.lower_items(properties_items)?;
        Some(Self::new(
            Skipped::skipped(),
            properties_value,
            rest_value,
            l,
        ))
    }
}

impl<'a> Lower<'a> for BindingProperty<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "Property",
            &[
                "key",
                "value",
                "shorthand",
                "kind",
                "method",
                "computed",
                "optional",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for BindingProperty<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::Init>(id, "kind")?;
        l.added::<inverse::False>(id, "method")?;
        l.added::<inverse::PropertyKeyComputed>(id, "computed")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_key::<PropertyKey<'a>>(id, "key")?,
            l.lower_field::<BindingPattern<'a>>(id, "value")?,
            l.lower_field::<bool>(id, "shorthand")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ArrayPattern<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "ArrayPattern",
            &["elements", "decorators", "optional", "typeAnnotation"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ArrayPattern<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::TsEmptyArray>(id, "decorators")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        l.added::<inverse::TsTypeAnnotationOrNull>(id, "typeAnnotation")?;
        let mut elements_items = l.items(l.field(id, "elements")?)?;
        let rest_value: Option<ArenaBox<'a, BindingRestElement<'a>>> =
            l.take_back(&mut elements_items);
        let elements_value: ArenaVec<'a, ArrayPatternElement<'a>> =
            l.lower_items(elements_items)?;
        Some(Self::new(Skipped::skipped(), elements_value, rest_value, l))
    }
}

impl<'a> Lower<'a> for ArrayPatternElement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, Elision> as Lower<'a>>::lower(l, id) {
            return Some(Self::Elision(value));
        }
        if let Some(value) = <ArenaBox<'a, BindingIdentifier<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BindingIdentifier(value));
        }
        if let Some(value) = <ArenaBox<'a, ObjectPattern<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ObjectPattern(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrayPattern<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ArrayPattern(value));
        }
        if let Some(value) = <ArenaBox<'a, AssignmentPattern<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AssignmentPattern(value));
        }
        None
    }
}

impl<'a> Lower<'a> for BindingRestElement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "RestElement",
            &[
                "argument",
                "decorators",
                "optional",
                "typeAnnotation",
                "value",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for BindingRestElement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::TsEmptyArray>(id, "decorators")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        l.added::<inverse::TsTypeAnnotationOrNull>(id, "typeAnnotation")?;
        l.added::<inverse::TsNull>(id, "value")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<BindingPattern<'a>>(id, "argument")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for Function<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_keys(
            id,
            &[
                "start",
                "end",
                "type",
                "id",
                "generator",
                "async",
                "declare",
                "typeParameters",
                "params",
                "returnType",
                "body",
                "expression",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for Function<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::False>(id, "expression")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<FunctionType>(id, "type")?,
            l.lower_field::<Option<BindingIdentifier<'a>>>(id, "id")?,
            l.lower_field::<bool>(id, "generator")?,
            l.lower_field::<bool>(id, "async")?,
            l.lower_field::<bool>(id, "declare")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterDeclaration<'a>>>>(
                id,
                "typeParameters",
            )?,
            <inverse::FunctionThisParam as Inverse<
                'a,
                Option<ArenaBox<'a, TSThisParameter<'a>>>,
            >>::lower(l, id)?,
            <inverse::FunctionParams as Inverse<'a, ArenaBox<'a, FormalParameters<'a>>>>::lower(
                l, id,
            )?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeAnnotation<'a>>>>(id, "returnType")?,
            l.lower_field::<Option<ArenaBox<'a, FunctionBody<'a>>>>(id, "body")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for FunctionType {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "FunctionDeclaration" => Some(Self::FunctionDeclaration),
            "FunctionExpression" => Some(Self::FunctionExpression),
            "TSDeclareFunction" => Some(Self::TSDeclareFunction),
            "TSEmptyBodyFunctionExpression" => Some(Self::TSEmptyBodyFunctionExpression),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for FormalParameters<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        <inverse::FormalParametersConverter as Inverse<'a, Self>>::lower(l, id)
    }
}

impl<'a> Lower<'a> for FormalParameter<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        <inverse::FormalParameterConverter as Inverse<'a, Self>>::lower(l, id)
    }
}

impl<'a> Lower<'a> for FormalParameterKind {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "FormalParameter" => Some(Self::FormalParameter),
            "UniqueFormalParameters" => Some(Self::UniqueFormalParameters),
            "ArrowFormalParameters" => Some(Self::ArrowFormalParameters),
            "Signature" => Some(Self::Signature),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for FunctionBody<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "BlockStatement", &["body"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for FunctionBody<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        let mut statements_items = l.items(l.field(id, "body")?)?;
        let directives_value: ArenaVec<'a, Directive<'a>> = l.take_front(&mut statements_items);
        let statements_value: ArenaVec<'a, Statement<'a>> = l.lower_items(statements_items)?;
        Some(Self::new(
            Skipped::skipped(),
            directives_value,
            statements_value,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ArrowFunctionBody<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, FunctionBody<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::FunctionBody(value));
        }
        if let Some(value) = <ArenaBox<'a, BooleanLiteral> as Lower<'a>>::lower(l, id) {
            return Some(Self::BooleanLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, NullLiteral> as Lower<'a>>::lower(l, id) {
            return Some(Self::NullLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, NumericLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::NumericLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, BigIntLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BigIntLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, RegExpLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::RegExpLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, StringLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StringLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, TemplateLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TemplateLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, IdentifierReference<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Identifier(value));
        }
        if let Some(value) = <ArenaBox<'a, Super> as Lower<'a>>::lower(l, id) {
            return Some(Self::Super(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrayExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ArrayExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrowFunctionExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ArrowFunctionExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, AssignmentExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AssignmentExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, AwaitExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AwaitExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, BinaryExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BinaryExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, CallExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::CallExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ChainExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ChainExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, Class<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ClassExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ConditionalExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ConditionalExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, Function<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::FunctionExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ImportExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ImportExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, LogicalExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::LogicalExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, NewExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::NewExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ObjectExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ObjectExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ParenthesizedExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ParenthesizedExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, SequenceExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::SequenceExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TaggedTemplateExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TaggedTemplateExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ThisExpression> as Lower<'a>>::lower(l, id) {
            return Some(Self::ThisExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, UnaryExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::UnaryExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, UpdateExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::UpdateExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, YieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::YieldExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateInExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateInExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ImportMeta> as Lower<'a>>::lower(l, id) {
            return Some(Self::ImportMeta(value));
        }
        if let Some(value) = <ArenaBox<'a, NewTarget> as Lower<'a>>::lower(l, id) {
            return Some(Self::NewTarget(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXElement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSXElement(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXFragment<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSXFragment(value));
        }
        if let Some(value) = <ArenaBox<'a, TSAsExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSAsExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSSatisfiesExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSSatisfiesExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeAssertion<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeAssertion(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNonNullExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNonNullExpression(value));
        }
        if let Some(value) =
            <ArenaBox<'a, TSInstantiationExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TSInstantiationExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, V8IntrinsicExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::V8IntrinsicExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ComputedMemberExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ComputedMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, StaticMemberExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StaticMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateFieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateFieldExpression(value));
        }
        None
    }
}

impl<'a> Lower<'a> for ArrowFunctionExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "ArrowFunctionExpression",
            &[
                "async",
                "typeParameters",
                "params",
                "returnType",
                "body",
                "expression",
                "id",
                "generator",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ArrowFunctionExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::ArrowFunctionExpressionExpression>(id, "expression")?;
        l.added::<inverse::Null>(id, "id")?;
        l.added::<inverse::False>(id, "generator")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<bool>(id, "async")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterDeclaration<'a>>>>(
                id,
                "typeParameters",
            )?,
            l.lower_field::<ArenaBox<'a, FormalParameters<'a>>>(id, "params")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeAnnotation<'a>>>>(id, "returnType")?,
            l.lower_field::<ArrowFunctionBody<'a>>(id, "body")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for YieldExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "YieldExpression", &["delegate", "argument"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for YieldExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<bool>(id, "delegate")?,
            l.lower_field::<Option<Expression<'a>>>(id, "argument")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for Class<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_keys(
            id,
            &[
                "start",
                "end",
                "type",
                "decorators",
                "id",
                "typeParameters",
                "implements",
                "body",
                "abstract",
                "declare",
                "superClass",
                "superTypeArguments",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for Class<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::ClassSuperClass>(id, "superClass")?;
        l.added::<inverse::ClassSuperTypeArguments>(id, "superTypeArguments")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ClassType>(id, "type")?,
            l.lower_field::<ArenaVec<'a, Decorator<'a>>>(id, "decorators")?,
            l.lower_field::<Option<BindingIdentifier<'a>>>(id, "id")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterDeclaration<'a>>>>(
                id,
                "typeParameters",
            )?,
            <inverse::ClassHeritage as Inverse<'a, Option<ClassHeritage<'a>>>>::lower(l, id)?,
            l.lower_field::<ArenaVec<'a, TSClassImplements<'a>>>(id, "implements")?,
            l.lower_field::<ArenaBox<'a, ClassBody<'a>>>(id, "body")?,
            l.lower_field::<bool>(id, "abstract")?,
            l.lower_field::<bool>(id, "declare")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ClassType {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "ClassDeclaration" => Some(Self::ClassDeclaration),
            "ClassExpression" => Some(Self::ClassExpression),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for ClassBody<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ClassBody", &["body"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ClassBody<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, ClassElement<'a>>>(id, "body")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ClassElement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, StaticBlock<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StaticBlock(value));
        }
        if let Some(value) = <ArenaBox<'a, MethodDefinition<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::MethodDefinition(value));
        }
        if let Some(value) = <ArenaBox<'a, PropertyDefinition<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PropertyDefinition(value));
        }
        if let Some(value) = <ArenaBox<'a, AccessorProperty<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AccessorProperty(value));
        }
        if let Some(value) = <ArenaBox<'a, TSIndexSignature<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSIndexSignature(value));
        }
        None
    }
}

impl<'a> Lower<'a> for MethodDefinition<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_keys(
            id,
            &[
                "start",
                "end",
                "type",
                "decorators",
                "key",
                "value",
                "kind",
                "static",
                "override",
                "optional",
                "accessibility",
                "computed",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for MethodDefinition<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::PropertyKeyComputed>(id, "computed")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<MethodDefinitionType>(id, "type")?,
            l.lower_field::<ArenaVec<'a, Decorator<'a>>>(id, "decorators")?,
            l.lower_key::<PropertyKey<'a>>(id, "key")?,
            l.lower_field::<ArenaBox<'a, Function<'a>>>(id, "value")?,
            l.lower_field::<MethodDefinitionKind>(id, "kind")?,
            l.lower_field::<bool>(id, "static")?,
            l.lower_field::<bool>(id, "override")?,
            l.lower_field::<bool>(id, "optional")?,
            l.lower_field::<Option<TSAccessibility>>(id, "accessibility")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for MethodDefinitionType {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "MethodDefinition" => Some(Self::MethodDefinition),
            "TSAbstractMethodDefinition" => Some(Self::TSAbstractMethodDefinition),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for PropertyDefinition<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_keys(
            id,
            &[
                "start",
                "end",
                "type",
                "decorators",
                "key",
                "typeAnnotation",
                "value",
                "static",
                "declare",
                "override",
                "optional",
                "definite",
                "readonly",
                "accessibility",
                "computed",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for PropertyDefinition<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::PropertyKeyComputed>(id, "computed")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<PropertyDefinitionType>(id, "type")?,
            l.lower_field::<ArenaVec<'a, Decorator<'a>>>(id, "decorators")?,
            l.lower_key::<PropertyKey<'a>>(id, "key")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeAnnotation<'a>>>>(id, "typeAnnotation")?,
            l.lower_field::<Option<Expression<'a>>>(id, "value")?,
            l.lower_field::<bool>(id, "static")?,
            l.lower_field::<bool>(id, "declare")?,
            l.lower_field::<bool>(id, "override")?,
            l.lower_field::<bool>(id, "optional")?,
            l.lower_field::<bool>(id, "definite")?,
            l.lower_field::<bool>(id, "readonly")?,
            l.lower_field::<Option<TSAccessibility>>(id, "accessibility")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for PropertyDefinitionType {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "PropertyDefinition" => Some(Self::PropertyDefinition),
            "TSAbstractPropertyDefinition" => Some(Self::TSAbstractPropertyDefinition),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for MethodDefinitionKind {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "constructor" => Some(Self::Constructor),
            "method" => Some(Self::Method),
            "get" => Some(Self::Get),
            "set" => Some(Self::Set),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for PrivateIdentifier<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "PrivateIdentifier", &["name"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for PrivateIdentifier<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Ident<'a>>(id, "name")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for StaticBlock<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "StaticBlock", &["body"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for StaticBlock<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, Statement<'a>>>(id, "body")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for AccessorPropertyType {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "AccessorProperty" => Some(Self::AccessorProperty),
            "TSAbstractAccessorProperty" => Some(Self::TSAbstractAccessorProperty),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for AccessorProperty<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_keys(
            id,
            &[
                "start",
                "end",
                "type",
                "decorators",
                "key",
                "typeAnnotation",
                "value",
                "static",
                "override",
                "definite",
                "accessibility",
                "computed",
                "declare",
                "optional",
                "readonly",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for AccessorProperty<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::PropertyKeyComputed>(id, "computed")?;
        l.added::<inverse::TsFalse>(id, "declare")?;
        l.added::<inverse::TsFalse>(id, "optional")?;
        l.added::<inverse::TsFalse>(id, "readonly")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<AccessorPropertyType>(id, "type")?,
            l.lower_field::<ArenaVec<'a, Decorator<'a>>>(id, "decorators")?,
            l.lower_key::<PropertyKey<'a>>(id, "key")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeAnnotation<'a>>>>(id, "typeAnnotation")?,
            l.lower_field::<Option<Expression<'a>>>(id, "value")?,
            l.lower_field::<bool>(id, "static")?,
            l.lower_field::<bool>(id, "override")?,
            l.lower_field::<bool>(id, "definite")?,
            l.lower_field::<Option<TSAccessibility>>(id, "accessibility")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ImportExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ImportExpression", &["source", "options", "phase"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ImportExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "source")?,
            l.lower_field::<Option<Expression<'a>>>(id, "options")?,
            l.lower_field::<Option<ImportPhase>>(id, "phase")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ImportDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "ImportDeclaration",
            &["specifiers", "source", "phase", "attributes", "importKind"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ImportDeclaration<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            <inverse::ImportDeclarationSpecifiers as Inverse<
                'a,
                Option<ArenaVec<'a, ImportDeclarationSpecifier<'a>>>,
            >>::lower(l, id)?,
            l.lower_field::<StringLiteral<'a>>(id, "source")?,
            l.lower_field::<Option<ImportPhase>>(id, "phase")?,
            <inverse::ImportDeclarationWithClause as Inverse<
                'a,
                Option<ArenaBox<'a, WithClause<'a>>>,
            >>::lower(l, id)?,
            l.lower_field::<ImportOrExportKind>(id, "importKind")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ImportPhase {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "source" => Some(Self::Source),
            "defer" => Some(Self::Defer),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for ImportDeclarationSpecifier<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, ImportSpecifier<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ImportSpecifier(value));
        }
        if let Some(value) = <ArenaBox<'a, ImportDefaultSpecifier<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ImportDefaultSpecifier(value));
        }
        if let Some(value) = <ArenaBox<'a, ImportNamespaceSpecifier<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ImportNamespaceSpecifier(value));
        }
        None
    }
}

impl<'a> Lower<'a> for ImportSpecifier<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ImportSpecifier", &["imported", "local", "importKind"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ImportSpecifier<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ModuleExportName<'a>>(id, "imported")?,
            l.lower_field::<BindingIdentifier<'a>>(id, "local")?,
            l.lower_field::<ImportOrExportKind>(id, "importKind")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ImportDefaultSpecifier<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ImportDefaultSpecifier", &["local"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ImportDefaultSpecifier<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<BindingIdentifier<'a>>(id, "local")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ImportNamespaceSpecifier<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ImportNamespaceSpecifier", &["local"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ImportNamespaceSpecifier<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<BindingIdentifier<'a>>(id, "local")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for WithClause<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_keys(id, &["attributes"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for WithClause<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, ImportAttribute<'a>>>(id, "attributes")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ImportAttribute<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ImportAttribute", &["key", "value"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ImportAttribute<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ImportAttributeKey<'a>>(id, "key")?,
            l.lower_field::<StringLiteral<'a>>(id, "value")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ImportAttributeKey<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <IdentifierName<'a> as Lower<'a>>::lower(l, id) {
            return Some(Self::Identifier(value));
        }
        if let Some(value) = <StringLiteral<'a> as Lower<'a>>::lower(l, id) {
            return Some(Self::StringLiteral(value));
        }
        None
    }
}

impl<'a> Lower<'a> for ExportDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "ExportNamedDeclaration",
            &[
                "declaration",
                "specifiers",
                "source",
                "exportKind",
                "attributes",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ExportDeclaration<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::EmptyArray>(id, "specifiers")?;
        l.added::<inverse::Null>(id, "source")?;
        l.added::<inverse::ExportDeclarationExportKind>(id, "exportKind")?;
        l.added::<inverse::EmptyArray>(id, "attributes")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Declaration<'a>>(id, "declaration")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ExportNamedDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "ExportNamedDeclaration",
            &[
                "specifiers",
                "exportKind",
                "declaration",
                "source",
                "attributes",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ExportNamedDeclaration<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::Null>(id, "declaration")?;
        l.added::<inverse::Null>(id, "source")?;
        l.added::<inverse::EmptyArray>(id, "attributes")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, ExportSpecifier<'a>>>(id, "specifiers")?,
            l.lower_field::<ImportOrExportKind>(id, "exportKind")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ExportFromDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "ExportNamedDeclaration",
            &[
                "specifiers",
                "source",
                "exportKind",
                "attributes",
                "declaration",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ExportFromDeclaration<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::Null>(id, "declaration")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, ExportSpecifier<'a>>>(id, "specifiers")?,
            l.lower_field::<StringLiteral<'a>>(id, "source")?,
            l.lower_field::<ImportOrExportKind>(id, "exportKind")?,
            <inverse::ExportFromDeclarationWithClause as Inverse<
                'a,
                Option<ArenaBox<'a, WithClause<'a>>>,
            >>::lower(l, id)?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ExportDefaultDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "ExportDefaultDeclaration",
            &["declaration", "exportKind"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ExportDefaultDeclaration<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::TsValue>(id, "exportKind")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ExportDefaultDeclarationKind<'a>>(id, "declaration")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ExportAllDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "ExportAllDeclaration",
            &["exported", "source", "attributes", "exportKind"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ExportAllDeclaration<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Option<ModuleExportName<'a>>>(id, "exported")?,
            l.lower_field::<StringLiteral<'a>>(id, "source")?,
            <inverse::ExportAllDeclarationWithClause as Inverse<
                'a,
                Option<ArenaBox<'a, WithClause<'a>>>,
            >>::lower(l, id)?,
            l.lower_field::<ImportOrExportKind>(id, "exportKind")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ExportSpecifier<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "ExportSpecifier", &["local", "exported", "exportKind"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for ExportSpecifier<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ModuleExportName<'a>>(id, "local")?,
            l.lower_field::<ModuleExportName<'a>>(id, "exported")?,
            l.lower_field::<ImportOrExportKind>(id, "exportKind")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ExportDefaultDeclarationKind<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, Function<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::FunctionDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, Class<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ClassDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, TSInterfaceDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSInterfaceDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, BooleanLiteral> as Lower<'a>>::lower(l, id) {
            return Some(Self::BooleanLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, NullLiteral> as Lower<'a>>::lower(l, id) {
            return Some(Self::NullLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, NumericLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::NumericLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, BigIntLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BigIntLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, RegExpLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::RegExpLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, StringLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StringLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, TemplateLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TemplateLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, IdentifierReference<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Identifier(value));
        }
        if let Some(value) = <ArenaBox<'a, Super> as Lower<'a>>::lower(l, id) {
            return Some(Self::Super(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrayExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ArrayExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrowFunctionExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ArrowFunctionExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, AssignmentExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AssignmentExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, AwaitExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AwaitExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, BinaryExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BinaryExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, CallExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::CallExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ChainExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ChainExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, Class<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ClassExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ConditionalExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ConditionalExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, Function<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::FunctionExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ImportExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ImportExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, LogicalExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::LogicalExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, NewExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::NewExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ObjectExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ObjectExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ParenthesizedExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ParenthesizedExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, SequenceExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::SequenceExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TaggedTemplateExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TaggedTemplateExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ThisExpression> as Lower<'a>>::lower(l, id) {
            return Some(Self::ThisExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, UnaryExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::UnaryExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, UpdateExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::UpdateExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, YieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::YieldExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateInExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateInExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ImportMeta> as Lower<'a>>::lower(l, id) {
            return Some(Self::ImportMeta(value));
        }
        if let Some(value) = <ArenaBox<'a, NewTarget> as Lower<'a>>::lower(l, id) {
            return Some(Self::NewTarget(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXElement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSXElement(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXFragment<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSXFragment(value));
        }
        if let Some(value) = <ArenaBox<'a, TSAsExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSAsExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSSatisfiesExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSSatisfiesExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeAssertion<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeAssertion(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNonNullExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNonNullExpression(value));
        }
        if let Some(value) =
            <ArenaBox<'a, TSInstantiationExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TSInstantiationExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, V8IntrinsicExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::V8IntrinsicExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ComputedMemberExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ComputedMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, StaticMemberExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StaticMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateFieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateFieldExpression(value));
        }
        None
    }
}

impl<'a> Lower<'a> for ModuleExportName<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <IdentifierName<'a> as Lower<'a>>::lower(l, id) {
            return Some(Self::IdentifierName(value));
        }
        if let Some(value) = <IdentifierReference<'a> as Lower<'a>>::lower(l, id) {
            return Some(Self::IdentifierReference(value));
        }
        if let Some(value) = <StringLiteral<'a> as Lower<'a>>::lower(l, id) {
            return Some(Self::StringLiteral(value));
        }
        None
    }
}

impl<'a> Lower<'a> for V8IntrinsicExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "V8IntrinsicExpression", &["name", "arguments"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for V8IntrinsicExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<IdentifierName<'a>>(id, "name")?,
            l.lower_field::<ArenaVec<'a, Argument<'a>>>(id, "arguments")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for BooleanLiteral {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "Literal", &["value", "raw"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for BooleanLiteral {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::BooleanLiteralRaw>(id, "raw")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<bool>(id, "value")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for NullLiteral {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "Literal", &["value", "raw"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for NullLiteral {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::Null>(id, "value")?;
        l.added::<inverse::NullLiteralRaw>(id, "raw")?;
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for NumericLiteral<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "Literal", &["value", "raw"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for NumericLiteral<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<f64>(id, "value")?,
            l.lower_field::<Option<Str<'a>>>(id, "raw")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for StringLiteral<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "Literal", &["value", "raw"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for StringLiteral<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<JSStr<'a>>(id, "value")?,
            l.lower_field::<Option<Str<'a>>>(id, "raw")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for BigIntLiteral<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "Literal", &["value", "raw", "bigint"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for BigIntLiteral<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::BigIntLiteralBigint>(id, "bigint")?;
        Some(Self::new(
            Skipped::skipped(),
            <inverse::BigIntLiteralValue as Inverse<'a, Str<'a>>>::lower(l, id)?,
            l.lower_field::<Option<Str<'a>>>(id, "raw")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for RegExpLiteral<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "Literal", &["regex", "raw", "value"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for RegExpLiteral<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::RegExpLiteralValue>(id, "value")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<RegExp<'a>>(id, "regex")?,
            l.lower_field::<Option<Str<'a>>>(id, "raw")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for RegExp<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_keys(id, &["pattern", "flags"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for RegExp<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self {
            pattern: <RegExpPattern<'a> as LowerFlat<'a>>::lower_flat(l, id)?,
            flags: l.lower_field::<RegExpFlags>(id, "flags")?,
        })
    }
}

impl<'a> Lower<'a> for RegExpPattern<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_keys(id, &["pattern"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for RegExpPattern<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self {
            text: l.lower_field::<Str<'a>>(id, "pattern")?,
            pattern: None,
        })
    }
}

impl<'a> Lower<'a> for RegExpFlags {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        <inverse::RegExpFlagsConverter as Inverse<'a, Self>>::lower(l, id)
    }
}

impl<'a> Lower<'a> for JSXElement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "JSXElement",
            &["openingElement", "children", "closingElement"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSXElement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            <inverse::JSXElementOpeningElement as Inverse<
                'a,
                ArenaBox<'a, JSXOpeningElement<'a>>,
            >>::lower(l, id)?,
            l.lower_field::<ArenaVec<'a, JSXChild<'a>>>(id, "children")?,
            l.lower_field::<Option<ArenaBox<'a, JSXClosingElement<'a>>>>(id, "closingElement")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for JSXOpeningElement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "JSXOpeningElement",
            &["name", "typeArguments", "attributes", "selfClosing"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSXOpeningElement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::JSXOpeningElementSelfClosing>(id, "selfClosing")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<JSXElementName<'a>>(id, "name")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterInstantiation<'a>>>>(
                id,
                "typeArguments",
            )?,
            l.lower_field::<ArenaVec<'a, JSXAttributeItem<'a>>>(id, "attributes")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for JSXClosingElement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "JSXClosingElement", &["name"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSXClosingElement<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<JSXElementName<'a>>(id, "name")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for JSXFragment<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "JSXFragment",
            &["openingFragment", "children", "closingFragment"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSXFragment<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<JSXOpeningFragment>(id, "openingFragment")?,
            l.lower_field::<ArenaVec<'a, JSXChild<'a>>>(id, "children")?,
            l.lower_field::<JSXClosingFragment>(id, "closingFragment")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for JSXOpeningFragment {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "JSXOpeningFragment", &["attributes", "selfClosing"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSXOpeningFragment {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::JsEmptyArray>(id, "attributes")?;
        l.added::<inverse::JsFalse>(id, "selfClosing")?;
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for JSXClosingFragment {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "JSXClosingFragment", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSXClosingFragment {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for JSXElementName<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, JSXIdentifier<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Identifier(value));
        }
        if let Some(value) = <inverse::JSXElementIdentifierReference as Inverse<
            'a,
            ArenaBox<'a, IdentifierReference<'a>>,
        >>::lower(l, id)
        {
            return Some(Self::IdentifierReference(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXNamespacedName<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::NamespacedName(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXMemberExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::MemberExpression(value));
        }
        if let Some(value) = <inverse::JSXElementThisExpression as Inverse<
            'a,
            ArenaBox<'a, ThisExpression>,
        >>::lower(l, id)
        {
            return Some(Self::ThisExpression(value));
        }
        None
    }
}

impl<'a> Lower<'a> for JSXNamespacedName<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "JSXNamespacedName", &["namespace", "name"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSXNamespacedName<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<JSXIdentifier<'a>>(id, "namespace")?,
            l.lower_field::<JSXIdentifier<'a>>(id, "name")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for JSXMemberExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "JSXMemberExpression", &["object", "property"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSXMemberExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<JSXMemberExpressionObject<'a>>(id, "object")?,
            l.lower_field::<JSXIdentifier<'a>>(id, "property")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for JSXMemberExpressionObject<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <inverse::JSXElementIdentifierReference as Inverse<
            'a,
            ArenaBox<'a, IdentifierReference<'a>>,
        >>::lower(l, id)
        {
            return Some(Self::IdentifierReference(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXMemberExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::MemberExpression(value));
        }
        if let Some(value) = <inverse::JSXElementThisExpression as Inverse<
            'a,
            ArenaBox<'a, ThisExpression>,
        >>::lower(l, id)
        {
            return Some(Self::ThisExpression(value));
        }
        None
    }
}

impl<'a> Lower<'a> for JSXExpressionContainer<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "JSXExpressionContainer", &["expression"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSXExpressionContainer<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<JSXExpression<'a>>(id, "expression")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for JSXExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, JSXEmptyExpression> as Lower<'a>>::lower(l, id) {
            return Some(Self::EmptyExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, BooleanLiteral> as Lower<'a>>::lower(l, id) {
            return Some(Self::BooleanLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, NullLiteral> as Lower<'a>>::lower(l, id) {
            return Some(Self::NullLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, NumericLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::NumericLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, BigIntLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BigIntLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, RegExpLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::RegExpLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, StringLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StringLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, TemplateLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TemplateLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, IdentifierReference<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Identifier(value));
        }
        if let Some(value) = <ArenaBox<'a, Super> as Lower<'a>>::lower(l, id) {
            return Some(Self::Super(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrayExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ArrayExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ArrowFunctionExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ArrowFunctionExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, AssignmentExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AssignmentExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, AwaitExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::AwaitExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, BinaryExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BinaryExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, CallExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::CallExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ChainExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ChainExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, Class<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ClassExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ConditionalExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ConditionalExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, Function<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::FunctionExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ImportExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ImportExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, LogicalExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::LogicalExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, NewExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::NewExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ObjectExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ObjectExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ParenthesizedExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ParenthesizedExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, SequenceExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::SequenceExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TaggedTemplateExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TaggedTemplateExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ThisExpression> as Lower<'a>>::lower(l, id) {
            return Some(Self::ThisExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, UnaryExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::UnaryExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, UpdateExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::UpdateExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, YieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::YieldExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateInExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateInExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ImportMeta> as Lower<'a>>::lower(l, id) {
            return Some(Self::ImportMeta(value));
        }
        if let Some(value) = <ArenaBox<'a, NewTarget> as Lower<'a>>::lower(l, id) {
            return Some(Self::NewTarget(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXElement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSXElement(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXFragment<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSXFragment(value));
        }
        if let Some(value) = <ArenaBox<'a, TSAsExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSAsExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSSatisfiesExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSSatisfiesExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeAssertion<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeAssertion(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNonNullExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNonNullExpression(value));
        }
        if let Some(value) =
            <ArenaBox<'a, TSInstantiationExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TSInstantiationExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, V8IntrinsicExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::V8IntrinsicExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, ComputedMemberExpression<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ComputedMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, StaticMemberExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StaticMemberExpression(value));
        }
        if let Some(value) = <ArenaBox<'a, PrivateFieldExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::PrivateFieldExpression(value));
        }
        None
    }
}

impl<'a> Lower<'a> for JSXEmptyExpression {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "JSXEmptyExpression", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSXEmptyExpression {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for JSXAttributeItem<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, JSXAttribute<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Attribute(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXSpreadAttribute<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::SpreadAttribute(value));
        }
        None
    }
}

impl<'a> Lower<'a> for JSXAttribute<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "JSXAttribute", &["name", "value"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSXAttribute<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<JSXAttributeName<'a>>(id, "name")?,
            l.lower_field::<Option<JSXAttributeValue<'a>>>(id, "value")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for JSXSpreadAttribute<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "JSXSpreadAttribute", &["argument"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSXSpreadAttribute<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "argument")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for JSXAttributeName<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, JSXIdentifier<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Identifier(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXNamespacedName<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::NamespacedName(value));
        }
        None
    }
}

impl<'a> Lower<'a> for JSXAttributeValue<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, StringLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StringLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXExpressionContainer<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ExpressionContainer(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXElement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Element(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXFragment<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Fragment(value));
        }
        None
    }
}

impl<'a> Lower<'a> for JSXIdentifier<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "JSXIdentifier", &["name"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSXIdentifier<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Str<'a>>(id, "name")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for JSXChild<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, JSXText<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Text(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXElement<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Element(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXFragment<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Fragment(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXExpressionContainer<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::ExpressionContainer(value));
        }
        if let Some(value) = <ArenaBox<'a, JSXSpreadChild<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Spread(value));
        }
        None
    }
}

impl<'a> Lower<'a> for JSXSpreadChild<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "JSXSpreadChild", &["expression"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSXSpreadChild<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "expression")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for JSXText<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "JSXText", &["value", "raw"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSXText<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Str<'a>>(id, "value")?,
            l.lower_field::<Option<Str<'a>>>(id, "raw")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSThisParameter<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "Identifier",
            &["typeAnnotation", "decorators", "name", "optional"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSThisParameter<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::EmptyArray>(id, "decorators")?;
        l.added::<inverse::This>(id, "name")?;
        l.added::<inverse::False>(id, "optional")?;
        Some(Self::new(
            Skipped::skipped(),
            Skipped::skipped(),
            l.lower_field::<Option<ArenaBox<'a, TSTypeAnnotation<'a>>>>(id, "typeAnnotation")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSEnumDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSEnumDeclaration", &["id", "body", "const", "declare"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSEnumDeclaration<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<BindingIdentifier<'a>>(id, "id")?,
            l.lower_field::<TSEnumBody<'a>>(id, "body")?,
            l.lower_field::<bool>(id, "const")?,
            l.lower_field::<bool>(id, "declare")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSEnumBody<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSEnumBody", &["members"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSEnumBody<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, TSEnumMember<'a>>>(id, "members")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSEnumMember<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSEnumMember", &["id", "initializer", "computed"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSEnumMember<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::TSEnumMemberComputed>(id, "computed")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_key::<TSEnumMemberName<'a>>(id, "id")?,
            l.lower_field::<Option<Expression<'a>>>(id, "initializer")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSTypeAnnotation<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSTypeAnnotation", &["typeAnnotation"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSTypeAnnotation<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<TSType<'a>>(id, "typeAnnotation")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSLiteralType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSLiteralType", &["literal"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSLiteralType<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<TSLiteral<'a>>(id, "literal")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSLiteral<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, BooleanLiteral> as Lower<'a>>::lower(l, id) {
            return Some(Self::BooleanLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, NumericLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::NumericLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, BigIntLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::BigIntLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, StringLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::StringLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, TemplateLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TemplateLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, UnaryExpression<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::UnaryExpression(value));
        }
        None
    }
}

impl<'a> Lower<'a> for TSType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, TSAnyKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSAnyKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSBigIntKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSBigIntKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSBooleanKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSBooleanKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSIntrinsicKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSIntrinsicKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNeverKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNeverKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNullKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNullKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNumberKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNumberKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSObjectKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSObjectKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSStringKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSStringKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSSymbolKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSSymbolKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSUndefinedKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSUndefinedKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSUnknownKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSUnknownKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSVoidKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSVoidKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSArrayType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSArrayType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSConditionalType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSConditionalType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSConstructorType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSConstructorType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSFunctionType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSFunctionType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSImportType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSImportType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSIndexedAccessType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSIndexedAccessType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSInferType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSInferType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSIntersectionType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSIntersectionType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSLiteralType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSLiteralType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSMappedType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSMappedType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNamedTupleMember<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNamedTupleMember(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTemplateLiteralType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTemplateLiteralType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSThisType> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSThisType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTupleType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTupleType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeOperator<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeOperatorType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypePredicate<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypePredicate(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeQuery<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeQuery(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeReference<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeReference(value));
        }
        if let Some(value) = <ArenaBox<'a, TSUnionType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSUnionType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSParenthesizedType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSParenthesizedType(value));
        }
        if let Some(value) = <ArenaBox<'a, JSDocNullableType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSDocNullableType(value));
        }
        if let Some(value) = <ArenaBox<'a, JSDocNonNullableType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSDocNonNullableType(value));
        }
        if let Some(value) = <ArenaBox<'a, JSDocUnknownType> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSDocUnknownType(value));
        }
        None
    }
}

impl<'a> Lower<'a> for TSConditionalType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSConditionalType",
            &["checkType", "extendsType", "trueType", "falseType"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSConditionalType<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<TSType<'a>>(id, "checkType")?,
            l.lower_field::<TSType<'a>>(id, "extendsType")?,
            l.lower_field::<TSType<'a>>(id, "trueType")?,
            l.lower_field::<TSType<'a>>(id, "falseType")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSUnionType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSUnionType", &["types"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSUnionType<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, TSType<'a>>>(id, "types")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSIntersectionType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSIntersectionType", &["types"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSIntersectionType<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, TSType<'a>>>(id, "types")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSParenthesizedType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        <inverse::TSParenthesizedTypeConverter as Inverse<'a, Self>>::lower(l, id)
    }
}

impl<'a> Lower<'a> for TSTypeOperator<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSTypeOperator", &["operator", "typeAnnotation"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSTypeOperator<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<TSTypeOperatorOperator>(id, "operator")?,
            l.lower_field::<TSType<'a>>(id, "typeAnnotation")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSTypeOperatorOperator {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "keyof" => Some(Self::Keyof),
            "unique" => Some(Self::Unique),
            "readonly" => Some(Self::Readonly),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for TSArrayType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSArrayType", &["elementType"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSArrayType<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<TSType<'a>>(id, "elementType")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSIndexedAccessType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSIndexedAccessType", &["objectType", "indexType"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSIndexedAccessType<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<TSType<'a>>(id, "objectType")?,
            l.lower_field::<TSType<'a>>(id, "indexType")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSTupleType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSTupleType", &["elementTypes"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSTupleType<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, TSTupleElement<'a>>>(id, "elementTypes")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSNamedTupleMember<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSNamedTupleMember",
            &["label", "elementType", "optional"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSNamedTupleMember<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<IdentifierName<'a>>(id, "label")?,
            l.lower_field::<TSTupleElement<'a>>(id, "elementType")?,
            l.lower_field::<bool>(id, "optional")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSOptionalType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSOptionalType", &["typeAnnotation"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSOptionalType<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<TSType<'a>>(id, "typeAnnotation")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSRestType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSRestType", &["typeAnnotation"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSRestType<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<TSType<'a>>(id, "typeAnnotation")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSTupleElement<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, TSOptionalType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSOptionalType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSRestType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSRestType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSAnyKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSAnyKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSBigIntKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSBigIntKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSBooleanKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSBooleanKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSIntrinsicKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSIntrinsicKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNeverKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNeverKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNullKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNullKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNumberKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNumberKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSObjectKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSObjectKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSStringKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSStringKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSSymbolKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSSymbolKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSUndefinedKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSUndefinedKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSUnknownKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSUnknownKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSVoidKeyword> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSVoidKeyword(value));
        }
        if let Some(value) = <ArenaBox<'a, TSArrayType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSArrayType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSConditionalType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSConditionalType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSConstructorType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSConstructorType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSFunctionType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSFunctionType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSImportType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSImportType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSIndexedAccessType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSIndexedAccessType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSInferType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSInferType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSIntersectionType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSIntersectionType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSLiteralType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSLiteralType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSMappedType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSMappedType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSNamedTupleMember<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNamedTupleMember(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTemplateLiteralType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTemplateLiteralType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSThisType> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSThisType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTupleType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTupleType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeLiteral<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeLiteral(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeOperator<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeOperatorType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypePredicate<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypePredicate(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeQuery<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeQuery(value));
        }
        if let Some(value) = <ArenaBox<'a, TSTypeReference<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSTypeReference(value));
        }
        if let Some(value) = <ArenaBox<'a, TSUnionType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSUnionType(value));
        }
        if let Some(value) = <ArenaBox<'a, TSParenthesizedType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSParenthesizedType(value));
        }
        if let Some(value) = <ArenaBox<'a, JSDocNullableType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSDocNullableType(value));
        }
        if let Some(value) = <ArenaBox<'a, JSDocNonNullableType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSDocNonNullableType(value));
        }
        if let Some(value) = <ArenaBox<'a, JSDocUnknownType> as Lower<'a>>::lower(l, id) {
            return Some(Self::JSDocUnknownType(value));
        }
        None
    }
}

impl<'a> Lower<'a> for TSAnyKeyword {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSAnyKeyword", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSAnyKeyword {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for TSStringKeyword {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSStringKeyword", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSStringKeyword {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for TSBooleanKeyword {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSBooleanKeyword", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSBooleanKeyword {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for TSNumberKeyword {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSNumberKeyword", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSNumberKeyword {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for TSNeverKeyword {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSNeverKeyword", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSNeverKeyword {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for TSIntrinsicKeyword {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSIntrinsicKeyword", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSIntrinsicKeyword {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for TSUnknownKeyword {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSUnknownKeyword", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSUnknownKeyword {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for TSNullKeyword {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSNullKeyword", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSNullKeyword {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for TSUndefinedKeyword {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSUndefinedKeyword", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSUndefinedKeyword {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for TSVoidKeyword {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSVoidKeyword", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSVoidKeyword {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for TSSymbolKeyword {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSSymbolKeyword", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSSymbolKeyword {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for TSThisType {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSThisType", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSThisType {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for TSObjectKeyword {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSObjectKeyword", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSObjectKeyword {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for TSBigIntKeyword {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSBigIntKeyword", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSBigIntKeyword {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for TSTypeReference<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSTypeReference", &["typeName", "typeArguments"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSTypeReference<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<TSTypeName<'a>>(id, "typeName")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterInstantiation<'a>>>>(
                id,
                "typeArguments",
            )?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSTypeName<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, IdentifierReference<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::IdentifierReference(value));
        }
        if let Some(value) = <ArenaBox<'a, TSQualifiedName<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::QualifiedName(value));
        }
        if let Some(value) = <ArenaBox<'a, ThisExpression> as Lower<'a>>::lower(l, id) {
            return Some(Self::ThisExpression(value));
        }
        None
    }
}

impl<'a> Lower<'a> for TSQualifiedName<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSQualifiedName", &["left", "right"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSQualifiedName<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<TSTypeName<'a>>(id, "left")?,
            l.lower_field::<IdentifierName<'a>>(id, "right")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSTypeParameterInstantiation<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSTypeParameterInstantiation", &["params"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSTypeParameterInstantiation<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, TSType<'a>>>(id, "params")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSTypeParameter<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSTypeParameter",
            &["name", "constraint", "default", "in", "out", "const"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSTypeParameter<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<BindingIdentifier<'a>>(id, "name")?,
            l.lower_field::<Option<TSType<'a>>>(id, "constraint")?,
            l.lower_field::<Option<TSType<'a>>>(id, "default")?,
            l.lower_field::<bool>(id, "in")?,
            l.lower_field::<bool>(id, "out")?,
            l.lower_field::<bool>(id, "const")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSTypeParameterDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSTypeParameterDeclaration", &["params"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSTypeParameterDeclaration<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, TSTypeParameter<'a>>>(id, "params")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSTypeAliasDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSTypeAliasDeclaration",
            &["id", "typeParameters", "typeAnnotation", "declare"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSTypeAliasDeclaration<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<BindingIdentifier<'a>>(id, "id")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterDeclaration<'a>>>>(
                id,
                "typeParameters",
            )?,
            l.lower_field::<TSType<'a>>(id, "typeAnnotation")?,
            l.lower_field::<bool>(id, "declare")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSAccessibility {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "private" => Some(Self::Private),
            "protected" => Some(Self::Protected),
            "public" => Some(Self::Public),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for TSClassImplements<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSClassImplements", &["expression", "typeArguments"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSClassImplements<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            <inverse::TSClassImplementsExpression as Inverse<'a, TSTypeName<'a>>>::lower(l, id)?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterInstantiation<'a>>>>(
                id,
                "typeArguments",
            )?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSInterfaceDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSInterfaceDeclaration",
            &["id", "typeParameters", "extends", "body", "declare"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSInterfaceDeclaration<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<BindingIdentifier<'a>>(id, "id")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterDeclaration<'a>>>>(
                id,
                "typeParameters",
            )?,
            l.lower_field::<ArenaVec<'a, TSInterfaceHeritage<'a>>>(id, "extends")?,
            l.lower_field::<ArenaBox<'a, TSInterfaceBody<'a>>>(id, "body")?,
            l.lower_field::<bool>(id, "declare")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSInterfaceBody<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSInterfaceBody", &["body"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSInterfaceBody<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, TSSignature<'a>>>(id, "body")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSPropertySignature<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSPropertySignature",
            &[
                "optional",
                "readonly",
                "key",
                "typeAnnotation",
                "computed",
                "accessibility",
                "static",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSPropertySignature<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::PropertyKeyComputed>(id, "computed")?;
        l.added::<inverse::Null>(id, "accessibility")?;
        l.added::<inverse::False>(id, "static")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<bool>(id, "optional")?,
            l.lower_field::<bool>(id, "readonly")?,
            l.lower_key::<PropertyKey<'a>>(id, "key")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeAnnotation<'a>>>>(id, "typeAnnotation")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSSignature<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, TSIndexSignature<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSIndexSignature(value));
        }
        if let Some(value) = <ArenaBox<'a, TSPropertySignature<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSPropertySignature(value));
        }
        if let Some(value) =
            <ArenaBox<'a, TSCallSignatureDeclaration<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TSCallSignatureDeclaration(value));
        }
        if let Some(value) =
            <ArenaBox<'a, TSConstructSignatureDeclaration<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::TSConstructSignatureDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, TSMethodSignature<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSMethodSignature(value));
        }
        None
    }
}

impl<'a> Lower<'a> for TSIndexSignature<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSIndexSignature",
            &[
                "parameters",
                "typeAnnotation",
                "readonly",
                "static",
                "accessibility",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSIndexSignature<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::Null>(id, "accessibility")?;
        Some(Self::new(
            Skipped::skipped(),
            <inverse::TSIndexSignatureParameters as Inverse<'a, TSIndexSignatureName<'a>>>::lower(
                l, id,
            )?,
            l.lower_field::<ArenaBox<'a, TSTypeAnnotation<'a>>>(id, "typeAnnotation")?,
            l.lower_field::<bool>(id, "readonly")?,
            l.lower_field::<bool>(id, "static")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSCallSignatureDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSCallSignatureDeclaration",
            &["typeParameters", "params", "returnType"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSCallSignatureDeclaration<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterDeclaration<'a>>>>(
                id,
                "typeParameters",
            )?,
            <inverse::TSCallSignatureDeclarationThisParam as Inverse<
                'a,
                Option<ArenaBox<'a, TSThisParameter<'a>>>,
            >>::lower(l, id)?,
            <inverse::TSCallSignatureDeclarationParams as Inverse<
                'a,
                ArenaBox<'a, FormalParameters<'a>>,
            >>::lower(l, id)?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeAnnotation<'a>>>>(id, "returnType")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSMethodSignatureKind {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "method" => Some(Self::Method),
            "get" => Some(Self::Get),
            "set" => Some(Self::Set),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for TSMethodSignature<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSMethodSignature",
            &[
                "key",
                "optional",
                "kind",
                "typeParameters",
                "params",
                "returnType",
                "computed",
                "accessibility",
                "readonly",
                "static",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSMethodSignature<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::PropertyKeyComputed>(id, "computed")?;
        l.added::<inverse::Null>(id, "accessibility")?;
        l.added::<inverse::False>(id, "readonly")?;
        l.added::<inverse::False>(id, "static")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_key::<PropertyKey<'a>>(id, "key")?,
            l.lower_field::<bool>(id, "optional")?,
            l.lower_field::<TSMethodSignatureKind>(id, "kind")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterDeclaration<'a>>>>(
                id,
                "typeParameters",
            )?,
            <inverse::TSMethodSignatureThisParam as Inverse<
                'a,
                Option<ArenaBox<'a, TSThisParameter<'a>>>,
            >>::lower(l, id)?,
            <inverse::TSMethodSignatureParams as Inverse<
                'a,
                ArenaBox<'a, FormalParameters<'a>>,
            >>::lower(l, id)?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeAnnotation<'a>>>>(id, "returnType")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSConstructSignatureDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSConstructSignatureDeclaration",
            &["typeParameters", "params", "returnType"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSConstructSignatureDeclaration<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterDeclaration<'a>>>>(
                id,
                "typeParameters",
            )?,
            l.lower_field::<ArenaBox<'a, FormalParameters<'a>>>(id, "params")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeAnnotation<'a>>>>(id, "returnType")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSIndexSignatureName<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "Identifier",
            &["name", "typeAnnotation", "decorators", "optional"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSIndexSignatureName<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::EmptyArray>(id, "decorators")?;
        l.added::<inverse::False>(id, "optional")?;
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Ident<'a>>(id, "name")?,
            l.lower_field::<ArenaBox<'a, TSTypeAnnotation<'a>>>(id, "typeAnnotation")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSInterfaceHeritage<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSInterfaceHeritage", &["expression", "typeArguments"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSInterfaceHeritage<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            <inverse::TSInterfaceHeritageExpression as Inverse<'a, TSTypeName<'a>>>::lower(l, id)?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterInstantiation<'a>>>>(
                id,
                "typeArguments",
            )?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSTypePredicate<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSTypePredicate",
            &["parameterName", "asserts", "typeAnnotation"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSTypePredicate<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<TSTypePredicateName<'a>>(id, "parameterName")?,
            l.lower_field::<bool>(id, "asserts")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeAnnotation<'a>>>>(id, "typeAnnotation")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSTypePredicateName<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, IdentifierName<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Identifier(value));
        }
        if let Some(value) = <ArenaBox<'a, TSThisType> as Lower<'a>>::lower(l, id) {
            return Some(Self::This(value));
        }
        None
    }
}

impl<'a> Lower<'a> for TSExternalModuleDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        <inverse::TSExternalModuleDeclarationConverter as Inverse<'a, Self>>::lower(l, id)
    }
}

impl<'a> Lower<'a> for TSNamespaceDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        <inverse::TSNamespaceDeclarationConverter as Inverse<'a, Self>>::lower(l, id)
    }
}

impl<'a> Lower<'a> for TSNamespaceDeclarationKind {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "module" => Some(Self::Module),
            "namespace" => Some(Self::Namespace),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for TSNamespaceDeclarationBody<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, TSNamespaceDeclaration<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSNamespaceDeclaration(value));
        }
        if let Some(value) = <ArenaBox<'a, TSModuleBlock<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSModuleBlock(value));
        }
        None
    }
}

impl<'a> Lower<'a> for TSGlobalDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSModuleDeclaration",
            &["body", "declare", "id", "kind", "global"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSGlobalDeclaration<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.added::<inverse::TSGlobalDeclarationId>(id, "id")?;
        l.added::<inverse::Global>(id, "kind")?;
        l.added::<inverse::True>(id, "global")?;
        Some(Self::new(
            Skipped::skipped(),
            Skipped::skipped(),
            l.lower_field::<TSModuleBlock<'a>>(id, "body")?,
            l.lower_field::<bool>(id, "declare")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSModuleBlock<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSModuleBlock", &["body"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSModuleBlock<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        let mut body_items = l.items(l.field(id, "body")?)?;
        let directives_value: ArenaVec<'a, Directive<'a>> = l.take_front(&mut body_items);
        let body_value: ArenaVec<'a, Statement<'a>> = l.lower_items(body_items)?;
        Some(Self::new(
            Skipped::skipped(),
            directives_value,
            body_value,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSTypeLiteral<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSTypeLiteral", &["members"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSTypeLiteral<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, TSSignature<'a>>>(id, "members")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSInferType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSInferType", &["typeParameter"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSInferType<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaBox<'a, TSTypeParameter<'a>>>(id, "typeParameter")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSTypeQuery<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSTypeQuery", &["exprName", "typeArguments"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSTypeQuery<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<TSTypeQueryExprName<'a>>(id, "exprName")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterInstantiation<'a>>>>(
                id,
                "typeArguments",
            )?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSTypeQueryExprName<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, TSImportType<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::TSImportType(value));
        }
        if let Some(value) = <ArenaBox<'a, IdentifierReference<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::IdentifierReference(value));
        }
        if let Some(value) = <ArenaBox<'a, TSQualifiedName<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::QualifiedName(value));
        }
        if let Some(value) = <ArenaBox<'a, ThisExpression> as Lower<'a>>::lower(l, id) {
            return Some(Self::ThisExpression(value));
        }
        None
    }
}

impl<'a> Lower<'a> for TSImportType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSImportType",
            &["source", "options", "qualifier", "typeArguments"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSImportType<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<StringLiteral<'a>>(id, "source")?,
            l.lower_field::<Option<ArenaBox<'a, ObjectExpression<'a>>>>(id, "options")?,
            l.lower_field::<Option<TSImportTypeQualifier<'a>>>(id, "qualifier")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterInstantiation<'a>>>>(
                id,
                "typeArguments",
            )?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSImportTypeQualifier<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) = <ArenaBox<'a, IdentifierName<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::Identifier(value));
        }
        if let Some(value) =
            <ArenaBox<'a, TSImportTypeQualifiedName<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::QualifiedName(value));
        }
        None
    }
}

impl<'a> Lower<'a> for TSImportTypeQualifiedName<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSQualifiedName", &["left", "right"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSImportTypeQualifiedName<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<TSImportTypeQualifier<'a>>(id, "left")?,
            l.lower_field::<IdentifierName<'a>>(id, "right")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSFunctionType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSFunctionType",
            &["typeParameters", "params", "returnType"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSFunctionType<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(
            Self::new(
                Skipped::skipped(),
                l.lower_field::<Option<ArenaBox<'a, TSTypeParameterDeclaration<'a>>>>(
                    id,
                    "typeParameters",
                )?,
                <inverse::TSFunctionTypeThisParam as Inverse<
                    'a,
                    Option<ArenaBox<'a, TSThisParameter<'a>>>,
                >>::lower(l, id)?,
                <inverse::TSFunctionTypeParams as Inverse<
                    'a,
                    ArenaBox<'a, FormalParameters<'a>>,
                >>::lower(l, id)?,
                l.lower_field::<ArenaBox<'a, TSTypeAnnotation<'a>>>(id, "returnType")?,
                l,
            ),
        )
    }
}

impl<'a> Lower<'a> for TSConstructorType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSConstructorType",
            &["abstract", "typeParameters", "params", "returnType"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSConstructorType<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<bool>(id, "abstract")?,
            l.lower_field::<Option<ArenaBox<'a, TSTypeParameterDeclaration<'a>>>>(
                id,
                "typeParameters",
            )?,
            l.lower_field::<ArenaBox<'a, FormalParameters<'a>>>(id, "params")?,
            l.lower_field::<ArenaBox<'a, TSTypeAnnotation<'a>>>(id, "returnType")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSMappedType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSMappedType",
            &[
                "key",
                "constraint",
                "nameType",
                "typeAnnotation",
                "optional",
                "readonly",
            ],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSMappedType<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(
            Self::new(
                Skipped::skipped(),
                l.lower_field::<BindingIdentifier<'a>>(id, "key")?,
                l.lower_field::<TSType<'a>>(id, "constraint")?,
                l.lower_field::<Option<TSType<'a>>>(id, "nameType")?,
                l.lower_field::<Option<TSType<'a>>>(id, "typeAnnotation")?,
                <inverse::TSMappedTypeOptional as Inverse<
                    'a,
                    Option<TSMappedTypeModifierOperator>,
                >>::lower(l, id)?,
                l.lower_field::<Option<TSMappedTypeModifierOperator>>(id, "readonly")?,
                l,
            ),
        )
    }
}

impl<'a> Lower<'a> for TSMappedTypeModifierOperator {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if l.constant::<inverse::True>(id) {
            return Some(Self::True);
        }
        match l.string(id)? {
            "+" => Some(Self::Plus),
            "-" => Some(Self::Minus),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for TSTemplateLiteralType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSTemplateLiteralType", &["quasis", "types"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSTemplateLiteralType<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<ArenaVec<'a, TemplateElement<'a>>>(id, "quasis")?,
            l.lower_field::<ArenaVec<'a, TSType<'a>>>(id, "types")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSAsExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSAsExpression", &["expression", "typeAnnotation"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSAsExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "expression")?,
            l.lower_field::<TSType<'a>>(id, "typeAnnotation")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSSatisfiesExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSSatisfiesExpression",
            &["expression", "typeAnnotation"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSSatisfiesExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "expression")?,
            l.lower_field::<TSType<'a>>(id, "typeAnnotation")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSTypeAssertion<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSTypeAssertion", &["typeAnnotation", "expression"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSTypeAssertion<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<TSType<'a>>(id, "typeAnnotation")?,
            l.lower_field::<Expression<'a>>(id, "expression")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSImportEqualsDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSImportEqualsDeclaration",
            &["id", "moduleReference", "importKind"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSImportEqualsDeclaration<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<BindingIdentifier<'a>>(id, "id")?,
            l.lower_field::<TSModuleReference<'a>>(id, "moduleReference")?,
            l.lower_field::<ImportOrExportKind>(id, "importKind")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSModuleReference<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if let Some(value) =
            <ArenaBox<'a, TSExternalModuleReference<'a>> as Lower<'a>>::lower(l, id)
        {
            return Some(Self::ExternalModuleReference(value));
        }
        if let Some(value) = <ArenaBox<'a, IdentifierReference<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::IdentifierReference(value));
        }
        if let Some(value) = <ArenaBox<'a, TSQualifiedName<'a>> as Lower<'a>>::lower(l, id) {
            return Some(Self::QualifiedName(value));
        }
        None
    }
}

impl<'a> Lower<'a> for TSExternalModuleReference<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSExternalModuleReference", &["expression"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSExternalModuleReference<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<StringLiteral<'a>>(id, "expression")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSNonNullExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSNonNullExpression", &["expression"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSNonNullExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "expression")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for Decorator<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "Decorator", &["expression"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for Decorator<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "expression")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSExportAssignment<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSExportAssignment", &["expression"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSExportAssignment<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "expression")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSNamespaceExportDeclaration<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSNamespaceExportDeclaration", &["id"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSNamespaceExportDeclaration<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<IdentifierName<'a>>(id, "id")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for TSInstantiationExpression<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(
            id,
            "TSInstantiationExpression",
            &["expression", "typeArguments"],
        )?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for TSInstantiationExpression<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<Expression<'a>>(id, "expression")?,
            l.lower_field::<ArenaBox<'a, TSTypeParameterInstantiation<'a>>>(id, "typeArguments")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for ImportOrExportKind {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "value" => Some(Self::Value),
            "type" => Some(Self::Type),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for JSDocNullableType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSJSDocNullableType", &["typeAnnotation", "postfix"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSDocNullableType<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<TSType<'a>>(id, "typeAnnotation")?,
            l.lower_field::<bool>(id, "postfix")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for JSDocNonNullableType<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSJSDocNonNullableType", &["typeAnnotation", "postfix"])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSDocNonNullableType<'a> {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(
            Skipped::skipped(),
            l.lower_field::<TSType<'a>>(id, "typeAnnotation")?,
            l.lower_field::<bool>(id, "postfix")?,
            l,
        ))
    }
}

impl<'a> Lower<'a> for JSDocUnknownType {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.expect_node(id, "TSJSDocUnknownType", &[])?;
        Self::lower_flat(l, id)
    }
}

impl<'a> LowerFlat<'a> for JSDocUnknownType {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Self::new(Skipped::skipped(), l))
    }
}

impl<'a> Lower<'a> for AssignmentOperator {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "=" => Some(Self::Assign),
            "+=" => Some(Self::Addition),
            "-=" => Some(Self::Subtraction),
            "*=" => Some(Self::Multiplication),
            "/=" => Some(Self::Division),
            "%=" => Some(Self::Remainder),
            "**=" => Some(Self::Exponential),
            "<<=" => Some(Self::ShiftLeft),
            ">>=" => Some(Self::ShiftRight),
            ">>>=" => Some(Self::ShiftRightZeroFill),
            "|=" => Some(Self::BitwiseOR),
            "^=" => Some(Self::BitwiseXOR),
            "&=" => Some(Self::BitwiseAnd),
            "||=" => Some(Self::LogicalOr),
            "&&=" => Some(Self::LogicalAnd),
            "??=" => Some(Self::LogicalNullish),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for BinaryOperator {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "==" => Some(Self::Equality),
            "!=" => Some(Self::Inequality),
            "===" => Some(Self::StrictEquality),
            "!==" => Some(Self::StrictInequality),
            "<" => Some(Self::LessThan),
            "<=" => Some(Self::LessEqualThan),
            ">" => Some(Self::GreaterThan),
            ">=" => Some(Self::GreaterEqualThan),
            "+" => Some(Self::Addition),
            "-" => Some(Self::Subtraction),
            "*" => Some(Self::Multiplication),
            "/" => Some(Self::Division),
            "%" => Some(Self::Remainder),
            "**" => Some(Self::Exponential),
            "<<" => Some(Self::ShiftLeft),
            ">>" => Some(Self::ShiftRight),
            ">>>" => Some(Self::ShiftRightZeroFill),
            "|" => Some(Self::BitwiseOR),
            "^" => Some(Self::BitwiseXOR),
            "&" => Some(Self::BitwiseAnd),
            "in" => Some(Self::In),
            "instanceof" => Some(Self::Instanceof),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for LogicalOperator {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "||" => Some(Self::Or),
            "&&" => Some(Self::And),
            "??" => Some(Self::Coalesce),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for UnaryOperator {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "+" => Some(Self::UnaryPlus),
            "-" => Some(Self::UnaryNegation),
            "!" => Some(Self::LogicalNot),
            "~" => Some(Self::BitwiseNot),
            "typeof" => Some(Self::Typeof),
            "void" => Some(Self::Void),
            "delete" => Some(Self::Delete),
            _ => None,
        }
    }
}

impl<'a> Lower<'a> for UpdateOperator {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        match l.string(id)? {
            "++" => Some(Self::Increment),
            "--" => Some(Self::Decrement),
            _ => None,
        }
    }
}
