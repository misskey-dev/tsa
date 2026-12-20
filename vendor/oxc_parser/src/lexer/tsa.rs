use oxc_syntax::line_terminator::is_line_terminator;

use crate::config::LexerConfig as Config;

use super::{Kind, Lexer, Token};
use crate::tsa::TsaExtents;

#[derive(Default)]
pub(crate) struct TsaLexer {
    pub(crate) extents: TsaExtents,
    pub(crate) atoms: Vec<u32>,
    pub(crate) hashbang: bool,
    pub(crate) jsx_child: bool,
    pub(crate) untyped_statements: bool,
    pub(crate) jsx_depth: u32,
}

#[derive(Debug, Clone, Copy)]
pub(crate) struct TsaLexerCheckpoint {
    pub(super) atoms_len: usize,
    jsx_depth: u32,
}

impl TsaLexer {
    pub(super) fn checkpoint(&self) -> TsaLexerCheckpoint {
        TsaLexerCheckpoint { atoms_len: self.atoms.len(), jsx_depth: self.jsx_depth }
    }

    pub(super) fn rewind(&mut self, checkpoint: TsaLexerCheckpoint) {
        self.atoms.truncate(checkpoint.atoms_len);
        self.resume(checkpoint);
    }

    pub(super) fn resume(&mut self, checkpoint: TsaLexerCheckpoint) {
        self.jsx_depth = checkpoint.jsx_depth;
    }

    pub(super) fn at_jsx_child_end(&self) -> bool {
        self.jsx_child && self.jsx_depth == 0
    }
}

impl<C: Config> Lexer<'_, C> {
    pub(super) fn tsa_atom(&mut self) -> Kind {
        let start = self.token_start;
        let (end, kind) = self.tsa.extents.measure(
            self.allocator,
            self.source.whole(),
            self.source_type,
            start,
            self.tsa.untyped_statements,
        );
        while self.source.offset() < end && self.source.next_char().is_some() {}
        self.tsa.atoms.push(start);
        kind
    }

    pub(super) fn tsa_hashbang(&mut self) -> Kind {
        while let Some(c) = self.peek_char() {
            if is_line_terminator(c) {
                break;
            }
            self.consume_char();
        }
        Kind::HashbangComment
    }

    pub(crate) fn tsa_reenter(&mut self, start: u32) {
        let back = self.source.offset() - (start + 1);
        if back > 0 {
            self.source.back(back as usize);
        }
    }

    pub(crate) fn tsa_is_atom(&self, token: Token) -> bool {
        matches!(token.kind(), Kind::Ident | Kind::Str) && self.tsa_starts_atom(token.start())
    }

    pub(crate) fn tsa_starts_atom(&self, start: u32) -> bool {
        self.source.whole().as_bytes().get(start as usize) == Some(&b'#')
    }
}
