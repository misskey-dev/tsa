use std::collections::{BTreeMap, HashMap, HashSet};

use oxc_allocator::{Address, Allocator, CloneIn, GetAddress};
use oxc_ast::{AstKind, ast::Expression};
use oxc_ast_visit::Visit;
use oxc_semantic::SymbolId;

use super::modules::Failure;
use crate::names::Names;

#[derive(Clone, Copy, PartialEq, Eq, Hash)]
pub(crate) enum Mark {
    Guard,
    Copied,
    Ignored,
    Head,
    Region,
}

impl Mark {
    const ALL: [Self; 5] = [
        Self::Guard,
        Self::Copied,
        Self::Ignored,
        Self::Head,
        Self::Region,
    ];
}

pub(crate) struct Checks {
    pub(super) runtime: String,
    pub(super) used: bool,
    pub(crate) names: Names,
    pub(super) labels: HashMap<SymbolId, String>,
    pub(crate) reach: HashMap<Address, bool>,
    marks: HashSet<(Address, Mark)>,
    pub(crate) local_types: BTreeMap<String, String>,
    pub(crate) wrappers: HashMap<Address, Address>,
    pub(crate) failures: Vec<Failure>,
}

impl Checks {
    pub(crate) fn new(runtime: String, names: Names) -> Self {
        Self {
            runtime,
            used: false,
            names,
            labels: HashMap::new(),
            reach: HashMap::new(),
            marks: HashSet::new(),
            local_types: BTreeMap::new(),
            wrappers: HashMap::new(),
            failures: Vec::new(),
        }
    }

    pub(crate) fn mark(&mut self, address: Address, mark: Mark) {
        self.marks.insert((address, mark));
    }

    pub(crate) fn marked(&self, address: Address, mark: Mark) -> bool {
        self.marks.contains(&(address, mark))
    }

    pub(crate) fn delimited(&self) -> HashSet<Address> {
        self.marks
            .iter()
            .filter(|(_, mark)| matches!(mark, Mark::Guard | Mark::Region))
            .map(|&(address, _)| address)
            .collect()
    }

    pub(super) fn local_type(&mut self, name: &str) -> String {
        if let Some(alias) = self.local_types.get(name) {
            return alias.clone();
        }
        let alias = self.names.fresh();
        self.local_types.insert(name.to_owned(), alias.clone());
        alias
    }

    pub(crate) fn runtime(&self) -> Option<&str> {
        self.used.then_some(self.runtime.as_str())
    }

    pub(crate) fn duplicate<'a>(
        &mut self,
        original: &Expression<'a>,
        allocator: &'a Allocator,
    ) -> Expression<'a> {
        let copy = original.clone_in(allocator);
        self.transfer(original, &copy);
        copy
    }

    fn transfer(&mut self, original: &Expression<'_>, copy: &Expression<'_>) {
        let mut before = Addresses(Vec::new());
        before.visit_expression(original);
        let mut after = Addresses(Vec::new());
        after.visit_expression(copy);
        let moved: HashMap<Address, Address> = before.0.into_iter().zip(after.0).collect();
        for (&old, &new) in &moved {
            for mark in Mark::ALL {
                if self.marked(old, mark) {
                    self.mark(new, mark);
                }
            }
            if let Some(&reached) = self.reach.get(&old) {
                self.reach.insert(new, reached);
            }
            if let Some(inner) = self.wrappers.get(&old).and_then(|inner| moved.get(inner)) {
                self.wrappers.insert(new, *inner);
            }
        }
    }
}

struct Addresses(Vec<Address>);

impl<'a> Visit<'a> for Addresses {
    fn enter_node(&mut self, kind: AstKind<'a>) {
        self.0.push(kind.address());
    }
}
