mod generated;
pub mod inverse;

use std::cell::Cell;

use oxc_allocator::{Allocator, Box as ArenaBox, GetAllocator, Vec as ArenaVec};
use oxc_ast::{
    ast::{Expression, Program, Statement, TSType, WithClauseKeyword},
    builder::{AstBuilder, GetAstBuilder},
};
use oxc_codegen::{Codegen, Context, Gen};
use oxc_span::{SPAN, Span};
use oxc_str::{Ident, JSStr, JSStrBuilder, Str};

use crate::json::{Id, Json, Text, Value};

pub struct Lowerer<'a, 'j> {
    json: &'j Json,
    builder: AstBuilder<'a>,
    absorbed: Cell<Option<Id>>,
}

impl<'a> GetAstBuilder<'a> for Lowerer<'a, '_> {
    type Builder = AstBuilder<'a>;

    fn builder(&self) -> &AstBuilder<'a> {
        &self.builder
    }
}

impl<'a> GetAllocator<'a> for Lowerer<'a, '_> {
    fn allocator(&self) -> &'a Allocator {
        self.builder.allocator()
    }
}

pub trait Lower<'a>: Sized {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self>;

    fn absent() -> Option<Self> {
        None
    }
}

pub trait LowerFlat<'a>: Sized {
    fn lower_flat(l: &Lowerer<'a, '_>, id: Id) -> Option<Self>;
}

pub trait Skipped {
    fn skipped() -> Self;
}

pub trait LowerKey<'a>: Sized {
    fn lower_key(l: &Lowerer<'a, '_>, owner: Id, id: Id) -> Option<Self>;
}

pub trait Constant {
    fn matches(l: &Lowerer<'_, '_>, value: Option<Id>) -> bool;
}

pub trait Added {
    fn check(l: &Lowerer<'_, '_>, owner: Id, key: &str) -> bool;
}

impl<C: Constant> Added for C {
    fn check(l: &Lowerer<'_, '_>, owner: Id, key: &str) -> bool {
        C::matches(l, l.field(owner, key))
    }
}

pub trait Inverse<'a, T> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<T>;
}

impl<'a, 'j> Lowerer<'a, 'j> {
    pub fn new(allocator: &'a Allocator, json: &'j Json) -> Self {
        Self {
            json,
            builder: AstBuilder::new(allocator),
            absorbed: Cell::new(None),
        }
    }

    pub fn value(&self, id: Id) -> &'j Value {
        self.json.value(id)
    }

    pub fn field(&self, id: Id, key: &str) -> Option<Id> {
        self.json.field(id, key)
    }

    pub fn items(&self, id: Id) -> Option<&'j [Id]> {
        self.json.items(id)
    }

    pub fn string(&self, id: Id) -> Option<&'j str> {
        self.json.string(id)
    }

    pub fn string_field(&self, id: Id, key: &str) -> Option<&'j str> {
        self.json.string_field(id, key)
    }

    pub fn bool(&self, id: Id) -> Option<bool> {
        self.json.bool(id)
    }

    pub fn number(&self, id: Id) -> Option<f64> {
        self.json.number(id)
    }

    pub fn is_null(&self, id: Id) -> bool {
        self.json.is_null(id)
    }

    pub fn is_type(&self, id: Id, name: &str) -> bool {
        self.string_field(id, "type") == Some(name)
    }

    pub fn expect_keys(&self, id: Id, keys: &[&str]) -> Option<()> {
        self.only_keys(id, |key| keys.contains(&key))
    }

    pub fn expect_node(&self, id: Id, name: &str, keys: &[&str]) -> Option<()> {
        self.is_type(id, name).then_some(())?;
        self.only_keys(id, |key| {
            matches!(key, "type" | "start" | "end") || keys.contains(&key)
        })
    }

    fn only_keys(&self, id: Id, allowed: impl Fn(&str) -> bool) -> Option<()> {
        self.json
            .fields(id)?
            .iter()
            .all(|(key, _)| allowed(key))
            .then_some(())
    }

    pub fn lower_field<T: Lower<'a>>(&self, id: Id, key: &str) -> Option<T> {
        match self.json.field(id, key) {
            Some(value) => T::lower(self, value),
            None => T::absent(),
        }
    }

    pub fn lower_key<T: LowerKey<'a>>(&self, owner: Id, key: &str) -> Option<T> {
        T::lower_key(self, owner, self.json.field(owner, key)?)
    }

    pub fn added<C: Added>(&self, id: Id, key: &str) -> Option<()> {
        (self.absorbed.get() == Some(id) || C::check(self, id, key)).then_some(())
    }

    pub fn constant<C: Constant>(&self, id: Id) -> bool {
        C::matches(self, Some(id))
    }

    pub fn absorbing<T>(&self, id: Id, lower: impl FnOnce(&Self) -> Option<T>) -> Option<T> {
        let previous = self.absorbed.replace(Some(id));
        let result = lower(self);
        self.absorbed.set(previous);
        result
    }

    pub fn take_front<T: Lower<'a>>(&self, items: &mut &[Id]) -> ArenaVec<'a, T> {
        let mut taken = ArenaVec::new_in(self);
        while let [first, rest @ ..] = *items
            && let Some(item) = T::lower(self, *first)
        {
            taken.push(item);
            *items = rest;
        }
        taken
    }

    pub fn take_back<T: Lower<'a>>(&self, items: &mut &[Id]) -> Option<T> {
        let [rest @ .., last] = *items else {
            return None;
        };
        let item = T::lower(self, *last)?;
        *items = rest;
        Some(item)
    }

    pub fn lower_items<T: Lower<'a>>(&self, items: &[Id]) -> Option<ArenaVec<'a, T>> {
        let mut lowered = ArenaVec::with_capacity_in(items.len(), self);
        for &item in items {
            lowered.push(T::lower(self, item)?);
        }
        Some(lowered)
    }

    pub fn boxed<T>(&self, value: T) -> ArenaBox<'a, T> {
        ArenaBox::new_in(value, self)
    }
}

impl<'a, T: Lower<'a>> Lower<'a> for ArenaBox<'a, T> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        T::lower(l, id).map(|value| l.boxed(value))
    }
}

impl<'a, T: Lower<'a>> Lower<'a> for ArenaVec<'a, T> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.lower_items(l.items(id)?)
    }
}

impl<'a, T: Lower<'a>> Lower<'a> for Option<T> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        if l.is_null(id) {
            Some(None)
        } else {
            T::lower(l, id).map(Some)
        }
    }

    fn absent() -> Option<Self> {
        Some(None)
    }
}

impl<'a> Lower<'a> for bool {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.bool(id)
    }
}

impl<'a> Lower<'a> for f64 {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        l.number(id)
    }
}

impl<'a> Lower<'a> for Str<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Str::from_str_in(l.string(id)?, l))
    }
}

impl<'a> Lower<'a> for Ident<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        Some(Ident::from_str_in(l.string(id)?, l))
    }
}

impl<'a> Lower<'a> for JSStr<'a> {
    fn lower(l: &Lowerer<'a, '_>, id: Id) -> Option<Self> {
        let Value::String(text) = l.value(id) else {
            return None;
        };
        match text {
            Text::Utf8(text) => Some(JSStr::from_str_in(text, l)),
            Text::Utf16(units) => {
                let mut builder = JSStrBuilder::with_capacity_in(units.len(), l);
                builder.push_utf16(units);
                Some(builder.into_js_str())
            }
        }
    }
}

impl Skipped for Span {
    fn skipped() -> Self {
        SPAN
    }
}

impl Skipped for WithClauseKeyword {
    fn skipped() -> Self {
        WithClauseKeyword::With
    }
}

pub fn print(source: &str) -> Option<String> {
    let (json, root) = Json::parse(source)?;
    let allocator = Allocator::default();
    let l = Lowerer::new(&allocator, &json);
    let kind = json.string_field(root, "kind")?;
    let value = json.field(root, "value")?;
    let mut codegen = Codegen::new();
    match kind {
        "Program" => return Some(codegen.build(&Program::lower(&l, value)?).code),
        "Expression" => codegen.print_nested_expression(&Expression::lower(&l, value)?),
        "Statement" => Statement::lower(&l, value)?.print(&mut codegen, Context::default()),
        "Statements" => {
            for statement in ArenaVec::<Statement>::lower(&l, value)? {
                statement.print(&mut codegen, Context::default());
            }
        }
        "TSType" => TSType::lower(&l, value)?.print(&mut codegen, Context::default()),
        _ => return None,
    }
    Some(codegen.into_source_text())
}
