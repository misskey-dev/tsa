use std::{
    cmp::Reverse,
    collections::{HashMap, HashSet},
};

use oxc_allocator::{Address, Allocator, GetAddress, UnstableAddress};
use oxc_ast::{
    AstKind,
    ast::{
        BindingIdentifier, Expression, IdentifierName, IdentifierReference, LabelIdentifier,
        PrivateIdentifier, Program, StringLiteral,
    },
};
use oxc_ast_visit::{Visit, VisitMut};
use oxc_codegen::Codegen;
use oxc_parser::Parser;
use oxc_semantic::{ScopeId, Scoping, SemanticBuilder, SymbolId};
use oxc_str::{Ident, JSStr};

use crate::SOURCE_TYPE;

const LEADING: &[u8] = b"abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ_$";
const DIGITS: &[u8] = b"0123456789";
pub(crate) const UNRESOLVABLE: char = '\u{0}';
const TYPE_NAMES: &[&str] = &[
    "any", "unknown", "never", "number", "bigint", "boolean", "string", "symbol", "void", "object",
];

const KEYWORDS: &[&str] = &[
    "await",
    "break",
    "case",
    "catch",
    "class",
    "const",
    "continue",
    "debugger",
    "default",
    "delete",
    "do",
    "else",
    "enum",
    "export",
    "extends",
    "false",
    "finally",
    "for",
    "function",
    "if",
    "import",
    "in",
    "instanceof",
    "new",
    "null",
    "return",
    "super",
    "switch",
    "this",
    "throw",
    "true",
    "try",
    "typeof",
    "var",
    "void",
    "while",
    "with",
    "yield",
    "implements",
    "interface",
    "let",
    "package",
    "private",
    "protected",
    "public",
    "static",
];

const STRICT_BINDINGS: &[&str] = &["arguments", "eval"];

pub(crate) const GLOBAL: &str = "globalThis";

const BUILT_IN: &[&str] = &["undefined", GLOBAL];

pub(crate) fn reserved(name: &str) -> bool {
    [KEYWORDS, STRICT_BINDINGS, BUILT_IN]
        .iter()
        .any(|names| names.contains(&name))
}

pub(crate) struct Names {
    mark: String,
    count: usize,
    originals: HashMap<String, String>,
    markers: HashMap<String, String>,
    preferred: HashMap<String, String>,
}

impl Names {
    pub(crate) fn new(prefix: &str) -> Self {
        Self {
            mark: format!("{prefix}$"),
            count: 0,
            originals: HashMap::new(),
            markers: HashMap::new(),
            preferred: HashMap::new(),
        }
    }

    pub(crate) fn prefer(&mut self, marker: &str, spelling: &str) {
        self.preferred
            .entry(marker.to_owned())
            .or_insert_with(|| spelling.to_owned());
    }

    pub(crate) fn fresh(&mut self) -> String {
        let name = format!("{}{}", self.mark, self.count);
        self.count += 1;
        name
    }

    pub(crate) fn free(&mut self, name: &str) -> String {
        if let Some(marker) = self.markers.get(name) {
            return marker.clone();
        }
        let marker = self.fresh();
        self.markers.insert(name.to_owned(), marker.clone());
        self.originals.insert(marker.clone(), name.to_owned());
        marker
    }

    fn marked(&self, name: &str) -> bool {
        name.strip_prefix(self.mark.as_str())
            .filter(|index| index.bytes().all(|byte| byte.is_ascii_digit()))
            .and_then(|index| index.parse::<usize>().ok())
            .is_some_and(|index| index < self.count)
    }
}

struct Alphabet {
    first: Vec<u8>,
    rest: Vec<u8>,
}

impl Alphabet {
    fn counted(code: &str, names: &Names) -> Self {
        let mut counts = [0_usize; 128];
        for word in code.split(|c: char| !(c.is_ascii_alphanumeric() || c == '_' || c == '$')) {
            if !names.marked(word) {
                for byte in word.bytes() {
                    counts[usize::from(byte)] += 1;
                }
            }
        }
        let ordered = |bytes: Vec<u8>| {
            let mut bytes = bytes;
            bytes.sort_by_key(|&byte| Reverse(counts[usize::from(byte)]));
            bytes
        };
        Self {
            first: ordered(LEADING.to_vec()),
            rest: ordered([LEADING, DIGITS].concat()),
        }
    }

    fn spelling(&self, index: usize) -> String {
        let mut name = String::from(char::from(self.first[index % self.first.len()]));
        let mut rest = index / self.first.len();
        while rest > 0 {
            rest -= 1;
            name.push(char::from(self.rest[rest % self.rest.len()]));
            rest /= self.rest.len();
        }
        name
    }
}

fn spellable(name: &str) -> bool {
    !reserved(name) && !TYPE_NAMES.contains(&name)
}

pub(crate) fn writable(name: &str) -> bool {
    let allocator = Allocator::default();
    spellable(name)
        && matches!(
            Parser::new(&allocator, name, SOURCE_TYPE).parse_expression(),
            Ok(Expression::Identifier(identifier)) if identifier.name == name
        )
}

#[derive(Default)]
struct Marker {
    count: usize,
    first: usize,
    scopes: HashSet<ScopeId>,
    references: Vec<(ScopeId, ScopeId)>,
    global: bool,
    outside: bool,
}

#[derive(Default)]
struct Bindings {
    at: HashMap<ScopeId, HashSet<String>>,
    below: HashMap<ScopeId, HashSet<String>>,
    crossing: HashMap<ScopeId, HashSet<String>>,
}

fn holds(names: &HashMap<ScopeId, HashSet<String>>, scope: ScopeId, name: &str) -> bool {
    names.get(&scope).is_some_and(|names| names.contains(name))
}

impl Bindings {
    fn declare(&mut self, scoping: &Scoping, name: &str, scope: ScopeId) {
        self.at.entry(scope).or_default().insert(name.to_owned());
        for ancestor in scoping.scope_ancestors(scope) {
            if !self
                .below
                .entry(ancestor)
                .or_default()
                .insert(name.to_owned())
            {
                break;
            }
        }
    }

    fn cross(&mut self, scoping: &Scoping, name: &str, from: ScopeId, to: ScopeId) {
        for scope in scoping
            .scope_ancestors(from)
            .take_while(|&scope| scope != to)
        {
            self.crossing
                .entry(scope)
                .or_default()
                .insert(name.to_owned());
        }
    }

    fn shadows(&self, scoping: &Scoping, name: &str, scope: ScopeId) -> bool {
        holds(&self.below, scope, name)
            || scoping
                .scope_ancestors(scope)
                .any(|ancestor| holds(&self.at, ancestor, name))
    }

    fn captures(&self, name: &str, scope: ScopeId) -> bool {
        holds(&self.below, scope, name) || holds(&self.crossing, scope, name)
    }
}

struct Collect<'s, 'n> {
    names: &'n Names,
    scoping: &'s Scoping,
    regions: &'n HashSet<Address>,
    open: usize,
    markers: HashMap<String, Marker>,
    bindings: Bindings,
    written: HashSet<String>,
}

impl Collect<'_, '_> {
    fn marker(&mut self, name: &str) -> Option<&mut Marker> {
        if !self.names.marked(name) {
            self.written.insert(name.to_owned());
            return None;
        }
        let first = self.markers.len();
        let outside = self.open == 0;
        let marker = self
            .markers
            .entry(name.to_owned())
            .or_insert_with(|| Marker {
                first,
                ..Marker::default()
            });
        marker.count += 1;
        marker.outside |= outside;
        Some(marker)
    }

    fn named(&mut self, name: &str) {
        if let Some(marker) = self.marker(name) {
            marker.global = true;
        }
    }

    fn bound(&mut self, name: &str, symbol: Option<SymbolId>, from: Option<ScopeId>) {
        let scope = symbol.map(|symbol| self.scoping.symbol_scope_id(symbol));
        if let Some(marker) = self.marker(name) {
            match scope {
                Some(scope) => {
                    marker.scopes.insert(scope);
                    marker.references.extend(from.map(|from| (from, scope)));
                }
                None => marker.global = true,
            }
        }
    }
}

impl<'a> Visit<'a> for Collect<'_, '_> {
    fn enter_node(&mut self, kind: AstKind<'a>) {
        if self.regions.contains(&kind.address()) {
            self.open += 1;
        }
    }

    fn leave_node(&mut self, kind: AstKind<'a>) {
        if self.regions.contains(&kind.address()) {
            self.open -= 1;
        }
    }

    fn visit_string_literal(&mut self, it: &StringLiteral<'a>) {
        if let Some(name) = unresolvable(it).filter(|name| self.names.marked(name)) {
            self.named(name);
        }
    }

    fn visit_identifier_name(&mut self, it: &IdentifierName<'a>) {
        self.named(&it.name);
    }

    fn visit_label_identifier(&mut self, it: &LabelIdentifier<'a>) {
        self.named(&it.name);
    }

    fn visit_private_identifier(&mut self, it: &PrivateIdentifier<'a>) {
        self.named(&it.name);
    }

    fn visit_binding_identifier(&mut self, it: &BindingIdentifier<'a>) {
        self.bound(&it.name, it.symbol_id.get(), None);
    }

    fn visit_identifier_reference(&mut self, it: &IdentifierReference<'a>) {
        let Some(reference) = it
            .reference_id
            .get()
            .map(|id| self.scoping.get_reference(id))
        else {
            self.named(&it.name);
            return;
        };
        if let Some(symbol) = reference.symbol_id() {
            self.bound(&it.name, Some(symbol), Some(reference.scope_id()));
        } else if self.names.marked(&it.name) {
            self.named(&it.name);
        } else {
            self.marker(&it.name);
            self.bindings
                .declare(self.scoping, &it.name, reference.scope_id());
        }
    }
}

struct Assign<'s> {
    scoping: &'s Scoping,
    bindings: Bindings,
    written: HashSet<String>,
    assigned: HashSet<String>,
    global: HashSet<String>,
}

impl Assign<'_> {
    fn free(&self, marker: &Marker, spelling: &str, clashes: impl Fn(ScopeId) -> bool) -> bool {
        if !spellable(spelling) || self.global.contains(spelling) {
            return false;
        }
        if marker.global {
            return !self.written.contains(spelling) && !self.assigned.contains(spelling);
        }
        !marker.scopes.iter().any(|&scope| clashes(scope))
    }

    fn written(&self, marker: &Marker, spelling: &str) -> bool {
        self.free(marker, spelling, |scope| {
            self.bindings.captures(spelling, scope)
        })
    }

    fn generated(&self, marker: &Marker, spelling: &str) -> bool {
        self.free(marker, spelling, |scope| {
            self.bindings.shadows(self.scoping, spelling, scope)
        })
    }

    fn take(&mut self, marker: &Marker, spelling: &str) {
        self.assigned.insert(spelling.to_owned());
        if marker.global {
            self.global.insert(spelling.to_owned());
            return;
        }
        for &scope in &marker.scopes {
            self.bindings.declare(self.scoping, spelling, scope);
        }
        for &(from, to) in &marker.references {
            self.bindings.cross(self.scoping, spelling, from, to);
        }
    }
}

struct Spell<'a, 'n> {
    allocator: &'a Allocator,
    spelled: &'n HashMap<String, String>,
}

impl<'a> Spell<'a, '_> {
    fn ident(&self, name: &mut Ident<'a>) {
        if let Some(spelling) = self.spelled.get(name.as_str()) {
            *name = Ident::from_str_in(spelling, &self.allocator);
        }
    }
}

macro_rules! spelled {
    ($($visit:ident: $node:ty),* $(,)?) => {
        $(
            fn $visit(&mut self, it: &mut $node) {
                self.ident(&mut it.name);
            }
        )*
    };
}

fn unresolvable<'s>(literal: &'s StringLiteral<'_>) -> Option<&'s str> {
    literal.value.as_str()?.strip_prefix(UNRESOLVABLE)
}

impl<'a> VisitMut<'a> for Spell<'a, '_> {
    spelled! {
        visit_identifier_name: IdentifierName<'a>,
        visit_identifier_reference: IdentifierReference<'a>,
        visit_binding_identifier: BindingIdentifier<'a>,
        visit_label_identifier: LabelIdentifier<'a>,
        visit_private_identifier: PrivateIdentifier<'a>,
    }

    fn visit_string_literal(&mut self, it: &mut StringLiteral<'a>) {
        if let Some(spelling) = unresolvable(it).and_then(|name| self.spelled.get(name)) {
            let spelling = format!("{UNRESOLVABLE}{spelling}");
            it.value = JSStr::from_str_in(&spelling, &self.allocator);
            it.raw = None;
        }
    }
}

struct Restore<'a, 'n> {
    allocator: &'a Allocator,
    names: &'n Names,
    scoping: Scoping,
    references: HashSet<Address>,
}

impl<'a> VisitMut<'a> for Restore<'a, '_> {
    fn visit_identifier_reference(&mut self, it: &mut IdentifierReference<'a>) {
        let Some(name) = self.names.originals.get(it.name.as_str()) else {
            return;
        };
        self.references.insert((*it).unstable_address());
        let bound = it.reference_id.get().is_some_and(|id| {
            let scope = self.scoping.get_reference(id).scope_id();
            self.scoping
                .find_binding(scope, Ident::from(name.as_str()))
                .is_some()
        });
        if !bound {
            it.name = Ident::from_str_in(name, &self.allocator);
        }
    }
}

pub(crate) fn restore<'a>(
    allocator: &'a Allocator,
    program: &mut Program<'a>,
    names: &Names,
) -> HashSet<Address> {
    let scoping = SemanticBuilder::new()
        .build(program)
        .semantic
        .into_scoping();
    let mut restore = Restore {
        allocator,
        names,
        scoping,
        references: HashSet::new(),
    };
    restore.visit_program(program);
    restore.references
}

pub(crate) fn spell<'a>(
    allocator: &'a Allocator,
    program: &mut Program<'a>,
    names: &Names,
    regions: &HashSet<Address>,
) {
    let alphabet = Alphabet::counted(&Codegen::new().build(program).code, names);
    let scoping = SemanticBuilder::new()
        .build(program)
        .semantic
        .into_scoping();
    let mut collect = Collect {
        names,
        scoping: &scoping,
        regions,
        open: 0,
        markers: HashMap::new(),
        bindings: Bindings::default(),
        written: HashSet::new(),
    };
    for symbol in scoping.symbol_ids() {
        let name = scoping.symbol_name(symbol);
        if names.marked(name) {
            continue;
        }
        let declared = scoping.symbol_scope_id(symbol);
        collect.bindings.declare(&scoping, name, declared);
        for &reference in scoping.get_resolved_reference_ids(symbol) {
            let from = scoping.get_reference(reference).scope_id();
            collect.bindings.cross(&scoping, name, from, declared);
        }
    }
    collect.visit_program(program);
    let Collect {
        markers,
        bindings,
        written,
        ..
    } = collect;
    let mut assign = Assign {
        scoping: &scoping,
        bindings,
        written,
        assigned: HashSet::new(),
        global: HashSet::new(),
    };
    let mut order: Vec<(&String, &Marker)> = markers.iter().collect();
    order.sort_by_key(|(_, marker)| marker.first);
    let mut spelled = HashMap::new();
    for &(name, marker) in &order {
        if marker.outside {
            continue;
        }
        if let Some(spelling) = names.preferred.get(name)
            && assign.written(marker, spelling)
        {
            assign.take(marker, spelling);
            spelled.insert(name.clone(), spelling.clone());
        }
    }
    order.sort_by_key(|(_, marker)| (Reverse(marker.count), marker.first));
    for (name, marker) in order {
        if spelled.contains_key(name) {
            continue;
        }
        if let Some(spelling) = (0..)
            .map(|index| alphabet.spelling(index))
            .find(|spelling| assign.generated(marker, spelling))
        {
            assign.take(marker, &spelling);
            spelled.insert(name.clone(), spelling);
        }
    }
    Spell {
        allocator,
        spelled: &spelled,
    }
    .visit_program(program);
}
