mod build;
mod companion;
mod decorators;
mod derive;
mod emit;
mod goals;
mod host;
mod hosted;
mod infer;
mod json;
mod lower;
mod names;
mod serialize;
mod shadow;

use core::mem::ManuallyDrop;

use oxc_allocator::Allocator;
use oxc_ast_visit::utf8_to_utf16::Utf8ToUtf16;
use oxc_estree::{CompactSerializer, ESTree};
use oxc_parser::{ParseOptions, Parser, config::TokensParserConfig};
use oxc_span::{SourceType, Span};

use crate::serialize::{Extras, Offsets, analyze_output, diagnostics, parse_output, readings_output};

const SOURCE_TYPE: SourceType = SourceType::ts().with_module(true);

#[unsafe(no_mangle)]
pub extern "C" fn alloc(capacity: usize) -> *mut u8 {
    ManuallyDrop::new(Vec::<u8>::with_capacity(capacity)).as_mut_ptr()
}
/// # Safety
///
/// `pointer` must come from `alloc(capacity)`, or be a buffer that `parse`, `analyze`, `emit`,
/// `print`, `tokens` or `parse_arena` wrote to `output` with this `capacity`, and must not be used
/// again.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn dealloc(pointer: *mut u8, capacity: usize) {
    drop(unsafe { Vec::from_raw_parts(pointer, 0, capacity) });
}

macro_rules! responders {
    ($($name:ident => $answer:expr;)*) => {$(
        /// # Safety
        ///
        /// `pointer` must come from `alloc(length)`; this call takes it over and frees it.
        /// `output` must point to three writable `usize`s; on success they receive the pointer,
        /// length and capacity of a buffer the caller frees with `dealloc`.
        #[unsafe(no_mangle)]
        pub unsafe extern "C" fn $name(
            pointer: *mut u8,
            length: usize,
            output: *mut [usize; 3],
        ) -> bool {
            unsafe { respond(pointer, length, output, $answer) }
        }
    )*};
}

responders! {
    parse => |source| Some(parse_output(source));
    analyze => |source| Some(analyze_output(source));
    readings => readings_output;
    print => lower::print;
    tokens => token_offsets;
}

/// # Safety
///
/// `pointer` must come from `alloc(length)` and `responses_pointer` from
/// `alloc(responses_length)`; this call takes both over and frees them. `output` must point to
/// three writable `usize`s; on success they receive the pointer, length and capacity of a buffer
/// the caller frees with `dealloc`.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn emit(
    pointer: *mut u8,
    length: usize,
    responses_pointer: *mut u8,
    responses_length: usize,
    output: *mut [usize; 3],
) -> bool {
    let responses = unsafe { take(responses_pointer, responses_length) };
    unsafe {
        respond(pointer, length, output, |source| {
            emit::emit(source, &responses?)
        })
    }
}

fn token_offsets(source: &str) -> Option<Vec<u8>> {
    let allocator = Allocator::default();
    let parsed = Parser::new(&allocator, source, SOURCE_TYPE)
        .with_config(TokensParserConfig)
        .parse();
    if parsed.fatal_error {
        return None;
    }
    let table = Utf8ToUtf16::new(source);
    let mut offsets = Offsets(table.converter());
    let mut bytes = Vec::with_capacity(parsed.tokens.len() * 8);
    for token in &parsed.tokens {
        let span = offsets.span(Span::new(token.start(), token.end()));
        bytes.extend_from_slice(&span.start.to_le_bytes());
        bytes.extend_from_slice(&span.end.to_le_bytes());
    }
    Some(bytes)
}

pub struct Arena {
    allocator: Allocator,
    source: String,
}

#[repr(C)]
pub struct ParsedArena {
    arena: usize,
    program: usize,
    source: usize,
    source_length: usize,
    extras: [usize; 3],
}

/// # Safety
///
/// `pointer` must come from `alloc(length)`; this call takes it over, and the arena holds it
/// until `dispose_arena`. `filename_pointer` must come from `alloc(filename_length)` and
/// `source_type_pointer` from `alloc(source_type_length)`; this call takes both over and frees
/// them. `output` must point to seven writable `usize`s; on success they receive the arena's
/// handle, the address of the program, the pointer and length of the source, and the pointer,
/// length and capacity of a buffer the caller frees with `dealloc`. The program and the source
/// stay valid until the caller passes the handle to `dispose_arena`.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn parse_arena(
    pointer: *mut u8,
    length: usize,
    filename_pointer: *mut u8,
    filename_length: usize,
    source_type_pointer: *mut u8,
    source_type_length: usize,
    output: *mut ParsedArena,
    preserve_parens: bool,
) -> bool {
    let source = unsafe { take(pointer, length) };
    let filename = unsafe { take(filename_pointer, filename_length) };
    let module_kind = unsafe { take(source_type_pointer, source_type_length) };
    let (Some(source), Some(filename), Some(module_kind)) = (source, filename, module_kind) else {
        return false;
    };
    let inferred = SourceType::from_path(filename).unwrap_or(SOURCE_TYPE);
    let source_type = match module_kind.as_str() {
        "" => inferred,
        "commonjs" => inferred.with_commonjs(true),
        "module" => inferred.with_module(true),
        "script" => inferred.with_script(true),
        "unambiguous" => inferred.with_unambiguous(true),
        _ => return false,
    };
    let arena = Box::into_raw(Box::new(Arena {
        allocator: Allocator::default(),
        source,
    }));
    let Arena { allocator, source } = unsafe { &*arena };
    let mut parsed = Parser::new(allocator, source, source_type)
        .with_options(ParseOptions {
            preserve_parens,
            ..ParseOptions::default()
        })
        .parse();
    infer::infer(allocator, &mut parsed);
    let table = Utf8ToUtf16::new(source);
    let diagnostics = diagnostics(parsed.diagnostics.errors(), &mut Offsets(table.converter()));
    table.convert_program_and_comments(&mut parsed.program);
    let mut serializer = CompactSerializer::new(false, false);
    Extras {
        comments: &parsed.program.comments,
        diagnostics: &diagnostics,
    }
    .serialize(&mut serializer);
    let extras = serializer.into_string().into_bytes();
    let program = allocator.alloc(parsed.program);
    let parsed = ParsedArena {
        arena: arena as usize,
        program: core::ptr::from_mut(program) as usize,
        source: source.as_ptr() as usize,
        source_length: source.len(),
        extras: leak(extras),
    };
    unsafe {
        output.write_unaligned(parsed);
    }
    true
}

/// # Safety
///
/// `handle` must be a handle that `parse_arena` wrote to `output`, and must not be used again.
/// The program and the source it holds are freed with it.
#[unsafe(no_mangle)]
pub unsafe extern "C" fn dispose_arena(handle: *mut Arena) {
    drop(unsafe { Box::from_raw(handle) });
}

unsafe fn take(pointer: *mut u8, length: usize) -> Option<String> {
    String::from_utf8(unsafe { Vec::from_raw_parts(pointer, length, length) }).ok()
}

fn leak(bytes: Vec<u8>) -> [usize; 3] {
    let mut bytes = ManuallyDrop::new(bytes);
    [bytes.as_mut_ptr() as usize, bytes.len(), bytes.capacity()]
}

unsafe fn respond<T: Into<Vec<u8>>>(
    pointer: *mut u8,
    length: usize,
    output: *mut [usize; 3],
    answer: impl FnOnce(&str) -> Option<T>,
) -> bool {
    let Some(response) = (unsafe { take(pointer, length) })
        .as_deref()
        .and_then(answer)
    else {
        return false;
    };
    unsafe {
        output.write_unaligned(leak(response.into()));
    }
    true
}
