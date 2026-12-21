use std::{cell::RefCell, mem, rc::Rc};

use oxc_allocator::{Allocator, ArenaBox, ArenaVec, Dummy, GetAllocator};
use oxc_ast::{ast::*, builder::AstBuilder};
use oxc_data_structures::brands::{BrandOrigin, BrandScope};
use oxc_diagnostics::OxcDiagnostic;
use oxc_span::{ContentEq, GetSpan, GetSpanMut, SourceType, Span};
use oxc_str::{Ident, JSStr, Str};
use rustc_hash::{FxHashMap, FxHashSet};

use crate::{
    Context, ParseOptions, ParserConfig as Config, ParserImpl, StatementContext,
    config::NoTokensParserConfig,
    cursor::ParserCheckpoint,
    diagnostics,
    js::{FunctionKind, VariableDeclarationParent, grammar::CoverGrammar},
    lexer::Kind,
    lexer::Token,
    module_record::ModuleRecordBuilder,
    source::ValidSource,
    top_level_await::Original,
};

#[derive(Debug, Clone, Copy)]
enum TsaQuote {
    Quote,
    Pattern,
}

#[derive(Debug, Clone, Copy)]
enum TsaFrame {
    Host,
    Type,
    Body(TsaQuote, Context),
}

enum TsaUse<'a> {
    Identifier,
    String,
    Pattern(u32, Expression<'a>),
}

pub(crate) trait TsaElements {
    fn element_count(&self) -> usize;
}

impl<T> TsaElements for ArenaVec<'_, T> {
    fn element_count(&self) -> usize {
        self.len()
    }
}

impl TsaElements for ArenaBox<'_, FormalParameters<'_>> {
    fn element_count(&self) -> usize {
        self.items.len() + usize::from(self.rest.is_some())
    }
}

trait TsaPlaceholder<'a> {
    fn tsa_placeholder(span: Span, allocator: &'a Allocator) -> Self;
}

impl<'a, T: Dummy<'a> + GetSpanMut> TsaPlaceholder<'a> for ArenaVec<'a, T> {
    fn tsa_placeholder(span: Span, allocator: &'a Allocator) -> Self {
        let mut element = T::dummy(allocator);
        *element.span_mut() = span;
        ArenaVec::from_value_in(element, &allocator)
    }
}

impl<'a, T: Dummy<'a> + GetSpanMut> TsaPlaceholder<'a> for ArenaBox<'a, T> {
    fn tsa_placeholder(span: Span, allocator: &'a Allocator) -> Self {
        let mut element = T::dummy(allocator);
        *element.span_mut() = span;
        ArenaBox::new_in(element, &allocator)
    }
}

macro_rules! tsa_goals {
    (@jsx jsx) => {
        true
    };
    (@jsx) => {
        false
    };
    ($($(#[$jsx:ident])? $goal:ident: $payload:ty $(= $($name:ident)|+)?),* $(,)?) => {
        #[derive(Debug, Clone, Copy, PartialEq, Eq)]
        pub enum TsaGoal {
            $($goal,)*
        }

        pub enum TsaBody<'a> {
            $($goal($payload),)*
        }

        impl TsaGoal {
            pub const ALL: &'static [Self] = &[$(Self::$goal,)*];

            pub fn jsx(self) -> bool {
                match self {
                    $(Self::$goal => tsa_goals!(@jsx $($jsx)?),)*
                }
            }

            pub fn from_name(name: &str) -> Option<Self> {
                match name {
                    $(stringify!($goal) $($(| stringify!($name))+)? => Some(Self::$goal),)*
                    _ => None,
                }
            }

            pub fn name(self) -> &'static str {
                match self {
                    $(Self::$goal => stringify!($goal),)*
                }
            }
        }

        impl<'a> TsaBody<'a> {
            pub fn placeholder(goal: TsaGoal, span: Span, allocator: &'a Allocator) -> Self {
                match goal {
                    $(TsaGoal::$goal => Self::$goal(TsaPlaceholder::tsa_placeholder(span, allocator)),)*
                }
            }
        }

        impl TsaBody<'_> {
            pub fn goal(&self) -> TsaGoal {
                match self {
                    $(Self::$goal(_) => TsaGoal::$goal,)*
                }
            }

            pub fn len(&self) -> usize {
                match self {
                    $(Self::$goal(elements) => elements.element_count(),)*
                }
            }

            pub fn is_empty(&self) -> bool {
                self.len() == 0
            }
        }

        impl ContentEq for TsaBody<'_> {
            fn content_eq(&self, other: &Self) -> bool {
                match (self, other) {
                    $((Self::$goal(this), Self::$goal(that)) => this.content_eq(that),)*
                    _ => false,
                }
            }
        }
    };
}

tsa_goals!(
    Program: ArenaVec<'a, Program<'a>>,
    Statement: ArenaVec<'a, Statement<'a>> = Declaration
        | FunctionDeclaration
        | TSDeclareFunction
        | ClassDeclaration
        | ModuleDeclaration
        | BlockStatement
        | VariableDeclaration
        | EmptyStatement
        | ExpressionStatement
        | IfStatement
        | DoWhileStatement
        | WhileStatement
        | ForStatement
        | ForInStatement
        | ForOfStatement
        | ContinueStatement
        | BreakStatement
        | ReturnStatement
        | WithStatement
        | SwitchStatement
        | LabeledStatement
        | ThrowStatement
        | TryStatement
        | DebuggerStatement
        | ImportDeclaration
        | ExportNamedDeclaration
        | ExportDefaultDeclaration
        | ExportAllDeclaration
        | TSEnumDeclaration
        | TSTypeAliasDeclaration
        | TSInterfaceDeclaration
        | TSModuleDeclaration
        | TSGlobalDeclaration
        | TSImportEqualsDeclaration
        | TSExportAssignment
        | TSNamespaceExportDeclaration,
    Expression: ArenaVec<'a, Expression<'a>> = MemberExpression
        | ChainElement
        | TSLiteral
        | IdentifierReference
        | ThisExpression
        | ArrayExpression
        | ObjectExpression
        | TemplateLiteral
        | TaggedTemplateExpression
        | ComputedMemberExpression
        | StaticMemberExpression
        | PrivateFieldExpression
        | CallExpression
        | NewExpression
        | MetaProperty
        | UpdateExpression
        | UnaryExpression
        | BinaryExpression
        | PrivateInExpression
        | LogicalExpression
        | ConditionalExpression
        | AssignmentExpression
        | SequenceExpression
        | AwaitExpression
        | ChainExpression
        | ParenthesizedExpression
        | ArrowFunctionExpression
        | FunctionExpression
        | ClassExpression
        | YieldExpression
        | ImportExpression
        | V8IntrinsicExpression
        | BooleanLiteral
        | NullLiteral
        | NumericLiteral
        | StringLiteral
        | BigIntLiteral
        | RegExpLiteral
        | TSAsExpression
        | TSSatisfiesExpression
        | TSTypeAssertion
        | TSNonNullExpression
        | TSInstantiationExpression,
    TSType: ArenaVec<'a, TSType<'a>> = TSLiteralType
        | TSConditionalType
        | TSUnionType
        | TSIntersectionType
        | TSParenthesizedType
        | TSTypeOperator
        | TSArrayType
        | TSIndexedAccessType
        | TSTupleType
        | TSAnyKeyword
        | TSStringKeyword
        | TSBooleanKeyword
        | TSNumberKeyword
        | TSNeverKeyword
        | TSUnknownKeyword
        | TSNullKeyword
        | TSUndefinedKeyword
        | TSVoidKeyword
        | TSSymbolKeyword
        | TSThisType
        | TSObjectKeyword
        | TSBigIntKeyword
        | TSTypeReference
        | TSTypeLiteral
        | TSInferType
        | TSTypeQuery
        | TSImportType
        | TSFunctionType
        | TSConstructorType
        | TSMappedType
        | TSTemplateLiteralType
        | JSDocNullableType
        | JSDocNonNullableType
        | JSDocUnknownType,
    ObjectPropertyKind: ArenaVec<'a, ObjectPropertyKind<'a>> = ObjectProperty | ObjectMethodProperty,
    TSSignature: ArenaVec<'a, TSSignature<'a>> = TSPropertySignature
        | TSCallSignatureDeclaration
        | TSMethodSignature
        | TSConstructSignatureDeclaration,
    ClassElement: ArenaVec<'a, ClassElement<'a>> = TSIndexSignature
        | MethodDefinition
        | TSAbstractMethodDefinition
        | PropertyDefinition
        | TSAbstractPropertyDefinition
        | AccessorProperty
        | TSAbstractAccessorProperty
        | StaticBlock,
    ImportSpecifier: ArenaVec<'a, ImportSpecifier<'a>>,
    ExportSpecifier: ArenaVec<'a, ExportSpecifier<'a>>,
    SwitchCase: ArenaVec<'a, SwitchCase<'a>>,
    TSEnumMember: ArenaVec<'a, TSEnumMember<'a>>,
    Argument: ArenaVec<'a, Argument<'a>> = SpreadElement,
    ArrayExpressionElement: ArenaVec<'a, ArrayExpressionElement<'a>>,
    Decorator: ArenaVec<'a, Decorator<'a>>,
    BindingProperty: ArenaVec<'a, BindingProperty<'a>>,
    TSTupleElement: ArenaVec<'a, TSTupleElement<'a>> = TSNamedTupleMember | TSOptionalType | TSRestType,
    ImportAttribute: ArenaVec<'a, ImportAttribute<'a>>,
    TSTypeParameter: ArenaVec<'a, TSTypeParameter<'a>>,
    PropertyKey: ArenaVec<'a, PropertyKey<'a>> = IdentifierName | PrivateIdentifier | ImportAttributeKey,
    BindingPattern: ArenaVec<'a, BindingPattern<'a>> = BindingIdentifier
        | ObjectPattern
        | ArrayPattern
        | AssignmentPattern,
    ArrayPatternElement: ArenaVec<'a, ArrayPatternElement<'a>>,
    BindingRestElement: ArenaVec<'a, BindingRestElement<'a>>,
    ParamPattern: ArenaBox<'a, FormalParameters<'a>> = FormalParameter
        | FormalParameterRest
        | TSParameterProperty,
    ModuleExportName: ArenaVec<'a, ModuleExportName<'a>>,
    TSEnumMemberName: ArenaVec<'a, TSEnumMemberName<'a>>,
    TSTypeName: ArenaVec<'a, TSTypeName<'a>> = TSQualifiedName,
    TSModuleReference: ArenaVec<'a, TSModuleReference<'a>> = TSExternalModuleReference,
    TSTypePredicateName: ArenaVec<'a, TSTypePredicateName<'a>>,
    TSTypeQueryExprName: ArenaVec<'a, TSTypeQueryExprName<'a>>,
    TSImportTypeQualifier: ArenaVec<'a, TSImportTypeQualifier<'a>> = TSImportTypeQualifiedName,
    AssignmentTarget: ArenaVec<'a, AssignmentTarget<'a>> = SimpleAssignmentTarget
        | AssignmentTargetPattern
        | ArrayAssignmentTarget
        | ObjectAssignmentTarget,
    AssignmentTargetMaybeDefault: ArenaVec<'a, AssignmentTargetMaybeDefault<'a>> = AssignmentTargetWithDefault,
    ArrayAssignmentTargetElement: ArenaVec<'a, ArrayAssignmentTargetElement<'a>>,
    AssignmentTargetProperty: ArenaVec<'a, AssignmentTargetProperty<'a>> = AssignmentTargetPropertyIdentifier
        | AssignmentTargetPropertyProperty,
    AssignmentTargetRest: ArenaVec<'a, AssignmentTargetRest<'a>>,
    ForStatementInit: ArenaVec<'a, ForStatementInit<'a>>,
    ForStatementLeft: ArenaVec<'a, ForStatementLeft<'a>>,
    ExportDefaultDeclarationKind: ArenaVec<'a, ExportDefaultDeclarationKind<'a>>,
    Directive: ArenaVec<'a, Directive<'a>>,
    LabelIdentifier: ArenaVec<'a, LabelIdentifier<'a>>,
    Super: ArenaVec<'a, Super>,
    CatchClause: ArenaVec<'a, CatchClause<'a>>,
    FunctionBody: ArenaVec<'a, FunctionBody<'a>>,
    ClassBody: ArenaVec<'a, ClassBody<'a>>,
    TSInterfaceBody: ArenaVec<'a, TSInterfaceBody<'a>>,
    TSEnumBody: ArenaVec<'a, TSEnumBody<'a>>,
    TSModuleBlock: ArenaVec<'a, TSModuleBlock<'a>>,
    TSTypeAnnotation: ArenaVec<'a, TSTypeAnnotation<'a>>,
    TSTypeParameterDeclaration: ArenaVec<'a, TSTypeParameterDeclaration<'a>>,
    TSTypeParameterInstantiation: ArenaVec<'a, TSTypeParameterInstantiation<'a>>,
    TSClassImplements: ArenaVec<'a, TSClassImplements<'a>>,
    TSInterfaceHeritage: ArenaVec<'a, TSInterfaceHeritage<'a>>,
    TSIndexSignatureName: ArenaVec<'a, TSIndexSignatureName<'a>>,
    TSThisParameter: ArenaVec<'a, TSThisParameter<'a>>,
    TSTypePredicate: ArenaVec<'a, TSType<'a>>,
    TSIntrinsicKeyword: ArenaVec<'a, TSType<'a>>,
    ImportNamespaceSpecifier: ArenaVec<'a, ImportNamespaceSpecifier<'a>>,
    ImportDefaultSpecifier: ArenaVec<'a, ImportDefaultSpecifier<'a>>,
    ImportDeclarationSpecifier: ArenaVec<'a, ImportDeclarationSpecifier<'a>>,
    VariableDeclarator: ArenaVec<'a, VariableDeclarator<'a>>,
    Hashbang: ArenaVec<'a, Hashbang<'a>>,
    #[jsx] JSXElement: ArenaVec<'a, JSXElement<'a>>,
    #[jsx] JSXOpeningElement: ArenaVec<'a, TsaOpening<'a>>,
    #[jsx] JSXClosingElement: ArenaVec<'a, JSXClosingElement<'a>>,
    #[jsx] JSXFragment: ArenaVec<'a, JSXFragment<'a>>,
    #[jsx] JSXOpeningFragment: ArenaVec<'a, JSXOpeningFragment>,
    #[jsx] JSXClosingFragment: ArenaVec<'a, JSXClosingFragment>,
    #[jsx] JSXElementName: ArenaVec<'a, JSXElementName<'a>>,
    #[jsx] JSXNamespacedName: ArenaVec<'a, JSXNamespacedName<'a>>,
    #[jsx] JSXMemberExpression: ArenaVec<'a, JSXMemberExpression<'a>>,
    #[jsx] JSXMemberExpressionObject: ArenaVec<'a, JSXMemberExpressionObject<'a>>,
    #[jsx] JSXExpressionContainer: ArenaVec<'a, JSXExpressionContainer<'a>>,
    #[jsx] JSXExpression: ArenaVec<'a, JSXExpression<'a>>,
    #[jsx] JSXEmptyExpression: ArenaVec<'a, JSXEmptyExpression>,
    #[jsx] JSXAttributeItem: ArenaVec<'a, JSXAttributeItem<'a>>,
    #[jsx] JSXAttribute: ArenaVec<'a, JSXAttribute<'a>>,
    #[jsx] JSXSpreadAttribute: ArenaVec<'a, JSXSpreadAttribute<'a>>,
    #[jsx] JSXAttributeName: ArenaVec<'a, JSXAttributeName<'a>>,
    #[jsx] JSXAttributeValue: ArenaVec<'a, JSXAttributeValue<'a>>,
    #[jsx] JSXIdentifier: ArenaVec<'a, JSXIdentifier<'a>>,
    #[jsx] JSXSpreadChild: ArenaVec<'a, JSXSpreadChild<'a>>,
    #[jsx] JSXText: ArenaVec<'a, JSXText<'a>>,
    #[jsx] JSXChild: ArenaVec<'a, JSXChild<'a>>,
    TemplateElement: ArenaVec<'a, TemplateElement<'a>>,
    TSEmptyBodyFunctionExpression: ArenaVec<'a, Function<'a>>,
);

pub struct TsaOpening<'a> {
    pub element: JSXOpeningElement<'a>,
    pub self_closing: bool,
}

impl<'a> Dummy<'a> for TsaOpening<'a> {
    fn dummy(allocator: &'a Allocator) -> Self {
        Self { element: Dummy::dummy(allocator), self_closing: false }
    }
}

impl GetSpanMut for TsaOpening<'_> {
    fn span_mut(&mut self) -> &mut Span {
        self.element.span_mut()
    }
}

impl ContentEq for TsaOpening<'_> {
    fn content_eq(&self, other: &Self) -> bool {
        self.element.content_eq(&other.element) && self.self_closing == other.self_closing
    }
}

macro_rules! tsa_errors {
    ($($kind:ident),* $(,)?) => {
        #[derive(Debug, Clone, Copy, PartialEq, Eq)]
        pub enum TsaErrorKind {
            $($kind,)*
        }

        impl TsaErrorKind {
            pub fn name(self) -> &'static str {
                match self {
                    $(Self::$kind => stringify!($kind),)*
                }
            }
        }
    };
}

tsa_errors!(
    HoleOutsideBody,
    QuoteInsideBody,
    QuoteOutsideExpression,
    AtomInType,
    UnknownGoal,
    UninferredGoal,
    ElementCount,
    PatternHoleInQuote,
    QuoteHoleInPattern,
    ExtentMismatch,
    AtomNotParsed,
);

#[derive(Debug, Clone, Copy)]
pub struct TsaError<'a> {
    pub kind: TsaErrorKind,
    pub span: Span,
    pub name: Option<(Span, Ident<'a>)>,
}

pub struct TsaAttempt<'a> {
    pub output: TsaOutput<'a>,
    errors: Vec<diagnostics::ParserDiagnostic<'a>>,
}

impl TsaAttempt<'_> {
    pub fn diagnostics(&mut self) -> impl Iterator<Item = OxcDiagnostic> + '_ {
        self.errors.drain(..).map(diagnostics::ParserDiagnostic::into_diagnostic)
    }
}

pub struct TsaReading<'a> {
    pub list: bool,
    pub body: TsaBody<'a>,
    pub attempt: TsaAttempt<'a>,
}

pub struct TsaFailure<'a> {
    pub goal: TsaGoal,
    pub list: bool,
    pub attempt: TsaAttempt<'a>,
}

pub struct TsaInferred<'a> {
    pub name: Ident<'a>,
    pub list: bool,
    pub body: TsaBody<'a>,
}

pub struct TsaConstruct<'a> {
    pub span: Span,
    pub atom: Span,
    pub string: bool,
    pub subject: Option<Expression<'a>>,
    pub type_annotation: Option<TSType<'a>>,
    pub lone: Option<TsaAttempt<'a>>,
    pub readings: Vec<TsaReading<'a>>,
    pub failures: Vec<TsaFailure<'a>>,
    pub inferred: Option<TsaInferred<'a>>,
    pub inner: Span,
}

impl TsaConstruct<'_> {
    pub fn unread(&self) -> bool {
        self.readings.is_empty() && self.inferred.is_none()
    }
}

impl ContentEq for TsaConstruct<'_> {
    fn content_eq(&self, other: &Self) -> bool {
        self.string == other.string
            && self.subject.content_eq(&other.subject)
            && self.type_annotation.content_eq(&other.type_annotation)
            && match (&self.inferred, &other.inferred) {
                (Some(this), Some(that)) => {
                    this.name == that.name
                        && this.list == that.list
                        && this.body.content_eq(&that.body)
                }
                (None, None) => true,
                _ => false,
            }
    }
}

pub enum TsaHoleContent<'a> {
    Expression(Expression<'a>),
    Spread(Expression<'a>),
    Capture(VariableDeclarationKind, BindingIdentifier<'a>),
    SpreadCapture(VariableDeclarationKind, BindingIdentifier<'a>),
    Wildcard,
    Rest,
}

impl ContentEq for TsaHoleContent<'_> {
    fn content_eq(&self, other: &Self) -> bool {
        match (self, other) {
            (Self::Expression(this), Self::Expression(that))
            | (Self::Spread(this), Self::Spread(that)) => this.content_eq(that),
            (Self::Capture(this_kind, this), Self::Capture(that_kind, that))
            | (Self::SpreadCapture(this_kind, this), Self::SpreadCapture(that_kind, that)) => {
                this_kind == that_kind && this.content_eq(that)
            }
            (Self::Wildcard, Self::Wildcard) | (Self::Rest, Self::Rest) => true,
            _ => false,
        }
    }
}

impl TsaHoleContent<'_> {
    pub fn name(&self) -> &'static str {
        match self {
            Self::Expression(_) => "Expression",
            Self::Spread(_) => "Spread",
            Self::Capture(..) => "Capture",
            Self::SpreadCapture(..) => "SpreadCapture",
            Self::Wildcard => "Wildcard",
            Self::Rest => "Rest",
        }
    }
}

pub struct TsaHole<'a> {
    pub span: Span,
    pub string: bool,
    pub type_annotation: Option<TSType<'a>>,
    pub label: Option<IdentifierReference<'a>>,
    pub content: TsaHoleContent<'a>,
}

impl ContentEq for TsaHole<'_> {
    fn content_eq(&self, other: &Self) -> bool {
        self.string == other.string
            && self.type_annotation.content_eq(&other.type_annotation)
            && self.label.content_eq(&other.label)
            && self.content.content_eq(&other.content)
    }
}

#[derive(Debug, Clone, Copy)]
pub struct TsaBodyOptions {
    pub goal: TsaGoal,
    pub list: bool,
    pub pattern: bool,
}

#[derive(Default)]
pub struct TsaOutput<'a> {
    pub constructs: Vec<TsaConstruct<'a>>,
    pub holes: Vec<TsaHole<'a>>,
    pub errors: Vec<TsaError<'a>>,
}

#[derive(Debug, Clone, Copy)]
pub(crate) struct TsaCheckpoint {
    pub(crate) constructs: usize,
    pub(crate) holes: usize,
    pub(crate) errors: usize,
    pub(crate) consumed: usize,
}

pub(crate) struct TsaOriginal<'a> {
    constructs: Original<TsaConstruct<'a>>,
    holes: Original<TsaHole<'a>>,
    errors: Original<TsaError<'a>>,
    consumed: Original<u32>,
    atoms: Original<u32>,
}

#[derive(Default)]
pub(crate) struct TsaState<'a> {
    frames: Vec<TsaFrame>,
    pub(crate) output: TsaOutput<'a>,
    pub(crate) consumed: Vec<u32>,
    measuring: bool,
    closes_at_end: bool,
}

#[derive(Default)]
struct TsaMeasured {
    extents: FxHashMap<u32, u32>,
    goals: FxHashMap<u32, Option<TsaGoal>>,
}

#[derive(Default)]
pub(crate) struct TsaExtents {
    base: u32,
    measured: Rc<RefCell<TsaMeasured>>,
}

impl TsaExtents {
    pub(crate) fn get(&self, start: u32) -> Option<u32> {
        let end = *self.measured.borrow().extents.get(&(self.base + start))?;
        Some(end - self.base)
    }

    pub(crate) fn measure(
        &self,
        allocator: &Allocator,
        source_text: &str,
        source_type: SourceType,
        start: u32,
    ) -> u32 {
        if let Some(end) = self.get(start) {
            return end;
        }
        let end = atom_end(allocator, source_text, source_type, start, self).unwrap_or(start + 1);
        self.measured.borrow_mut().extents.insert(self.base + start, self.base + end);
        end
    }

    fn goal(&self, opening: u32) -> Option<Option<TsaGoal>> {
        self.measured.borrow().goals.get(&(self.base + opening)).copied()
    }

    fn set_goal(&self, opening: u32, goal: Option<TsaGoal>) {
        self.measured.borrow_mut().goals.insert(self.base + opening, goal);
    }

    fn within(&self, offset: u32) -> Self {
        Self { base: self.base + offset, measured: Rc::clone(&self.measured) }
    }
}

enum TsaAtom<'a> {
    Construct {
        type_annotation: Option<TSType<'a>>,
        lone: Option<TsaAttempt<'a>>,
        readings: Vec<TsaReading<'a>>,
        failures: Vec<TsaFailure<'a>>,
        inner: Span,
    },
    Hole {
        type_annotation: Option<TSType<'a>>,
        label: Option<IdentifierReference<'a>>,
        content: TsaHoleContent<'a>,
    },
}

const BODY_CONTEXT: Context = Context::In
    .union(Context::Yield)
    .union(Context::Await)
    .union(Context::Return)
    .union(Context::NewTarget);

const MEASURE_CONTEXT: Context = Context::In.union(Context::Yield).union(Context::Await);

pub const PLACEHOLDER: &str = "#";

fn atom_end<'a>(
    allocator: &'a Allocator,
    source_text: &'a str,
    source_type: SourceType,
    start: u32,
    extents: &TsaExtents,
) -> Option<u32> {
    let inner = start + 1;
    let section = source_text.get(inner as usize..)?;
    let source = ValidSource::from_str(section, source_type, allocator).ok()?;
    let end = BrandOrigin::scope_within(|brand_origin, _: BrandScope<'_, 'a>| {
        let mut parser =
            ParserImpl::new(source, ParseOptions::default(), NoTokensParserConfig, brand_origin);
        parser.lexer.tsa.extents = extents.within(inner);
        parser.state.tsa.measuring = true;
        parser.tsa_measure()
    })?;
    Some(end + inner)
}

impl<'a, C: Config> ParserImpl<'a, C> {
    pub(crate) fn tsa_split_off(&mut self, first: &ParserCheckpoint<'a>) -> TsaOriginal<'a> {
        let TsaCheckpoint { constructs, holes, errors, consumed } = first.tsa();
        let atoms = self.tsa_atom_index(first);
        let tsa = &mut self.state.tsa;
        TsaOriginal {
            constructs: Original::new(tsa.output.constructs.split_off(constructs), constructs),
            holes: Original::new(tsa.output.holes.split_off(holes), holes),
            errors: Original::new(tsa.output.errors.split_off(errors), errors),
            consumed: Original::new(tsa.consumed.split_off(consumed), consumed),
            atoms: Original::new(self.lexer.tsa.atoms.split_off(atoms), atoms),
        }
    }

    pub(crate) fn tsa_restore(
        &mut self,
        original: &mut TsaOriginal<'a>,
        from: &ParserCheckpoint<'a>,
        to: &ParserCheckpoint<'a>,
    ) {
        let (from_tsa, to_tsa) = (from.tsa(), to.tsa());
        let atoms = self.tsa_atom_index(from)..self.tsa_atom_index(to);
        let tsa = &mut self.state.tsa;
        tsa.output
            .constructs
            .extend(original.constructs.take(from_tsa.constructs..to_tsa.constructs));
        tsa.output.holes.extend(original.holes.take(from_tsa.holes..to_tsa.holes));
        tsa.output.errors.extend(original.errors.take(from_tsa.errors..to_tsa.errors));
        tsa.consumed.extend(original.consumed.take(from_tsa.consumed..to_tsa.consumed));
        self.lexer.tsa.atoms.extend(original.atoms.take(atoms));
    }

    fn tsa_atom_index(&self, checkpoint: &ParserCheckpoint<'a>) -> usize {
        checkpoint.lexer().tsa_atoms_len() - usize::from(self.lexer.tsa_is_atom(checkpoint.token()))
    }

    pub(crate) fn tsa_is_atom(&self, token: Token) -> bool {
        self.lexer.tsa_is_atom(token)
    }

    pub(crate) fn tsa_is_atom_span(&self, span: Span) -> bool {
        self.lexer.tsa_starts_atom(span.start)
    }

    fn tsa_is_atom_type(&self, ty: &TSType<'a>) -> bool {
        let TSType::TSTypeReference(reference) = ty else {
            return false;
        };
        reference.type_arguments.is_none()
            && matches!(
                &reference.type_name,
                TSTypeName::IdentifierReference(name) if self.tsa_is_atom_span(name.span)
            )
    }

    pub(crate) fn tsa_checkpoint(&self) -> TsaCheckpoint {
        let tsa = &self.state.tsa;
        TsaCheckpoint {
            constructs: tsa.output.constructs.len(),
            holes: tsa.output.holes.len(),
            errors: tsa.output.errors.len(),
            consumed: tsa.consumed.len(),
        }
    }

    pub(crate) fn tsa_rewind(&mut self, checkpoint: TsaCheckpoint) {
        let tsa = &mut self.state.tsa;
        tsa.output.constructs.truncate(checkpoint.constructs);
        tsa.output.holes.truncate(checkpoint.holes);
        tsa.output.errors.truncate(checkpoint.errors);
        tsa.consumed.truncate(checkpoint.consumed);
    }

    pub(crate) fn tsa_unread(&self) -> bool {
        self.state.tsa.output.constructs.last().is_some_and(TsaConstruct::unread)
    }

    fn tsa_error(&mut self, kind: TsaErrorKind, span: Span) {
        self.state.tsa.output.errors.push(TsaError { kind, span, name: None });
    }

    pub(crate) fn tsa_take_output(&mut self) -> TsaOutput<'a> {
        let mut output = mem::take(&mut self.state.tsa.output);
        let consumed: FxHashSet<u32> =
            mem::take(&mut self.state.tsa.consumed).into_iter().collect();
        let atoms = mem::take(&mut self.lexer.tsa.atoms);
        for start in atoms {
            if !consumed.contains(&start) {
                output.errors.push(self.tsa_unparsed(start));
            }
        }
        output
    }

    fn tsa_measure(&mut self) -> Option<u32> {
        self.token = self.lexer.first_token_without_hashbang();
        self.tsa_atom_inner(TsaQuote::Quote, MEASURE_CONTEXT)?;
        (!self.has_fatal_error()).then(|| self.cur_token().end())
    }

    pub(crate) fn tsa_identifier(&mut self) -> (Span, Ident<'a>) {
        let span = self.tsa_consume(TsaUse::Identifier);
        (span, self.ident(PLACEHOLDER))
    }

    pub(crate) fn tsa_at_atom(&self) -> bool {
        self.tsa_is_atom(self.cur_token())
    }

    pub(crate) fn tsa_statement_hole(&mut self) -> Statement<'a> {
        let start = self.cur_start();
        let expression = self.parse_identifier_expression();
        Statement::new_expression_statement(self.end_span(start), expression, self)
    }

    fn tsa_next_on_line(&mut self, decorated: impl Fn(Kind) -> bool) -> bool {
        if !self.tsa_at_atom() {
            return false;
        }
        let next = self.lexer.peek_token();
        !next.is_on_new_line() && (self.tsa_is_atom(next) || decorated(next.kind()))
    }

    pub(crate) fn tsa_at_decorators(&mut self) -> bool {
        self.tsa_next_on_line(|kind| {
            kind.is_identifier_name()
                || kind.is_number()
                || matches!(
                    kind,
                    Kind::At
                        | Kind::Dot3
                        | Kind::LBrack
                        | Kind::LCurly
                        | Kind::PrivateIdentifier
                        | Kind::Star
                        | Kind::Str
                )
        })
    }

    pub(crate) fn tsa_at_decorated_class(&mut self) -> bool {
        self.tsa_next_on_line(|kind| {
            matches!(kind, Kind::Abstract | Kind::At | Kind::Class | Kind::Export)
        })
    }

    pub(crate) fn tsa_decorator_hole(&mut self) -> Decorator<'a> {
        let start = self.cur_start();
        let expression = self.parse_identifier_expression();
        Decorator::new(self.end_span(start), expression, self)
    }

    pub(crate) fn tsa_statements_hole(&mut self) -> (Span, ArenaVec<'a, Statement<'a>>) {
        let statement = self.tsa_statement_hole();
        let span = statement.span();
        let mut statements = ArenaVec::new_in(self);
        statements.push(statement);
        (span, statements)
    }

    pub(crate) fn tsa_at_string(&self) -> bool {
        self.at(Kind::Str) || self.tsa_at_atom()
    }

    pub(crate) fn tsa_quoting(&self) -> bool {
        matches!(self.state.tsa.frames.last(), Some(TsaFrame::Body(..)))
    }

    pub(crate) fn tsa_string_literal(&mut self) -> StringLiteral<'a> {
        let span = self.tsa_consume(TsaUse::String);
        StringLiteral::new(span, JSStr::from(PLACEHOLDER), None, self)
    }

    pub(crate) fn tsa_numeric_literal(&mut self) -> ArenaBox<'a, NumericLiteral<'a>> {
        let span = self.tsa_consume(TsaUse::Identifier);
        NumericLiteral::boxed(span, 0.0, None, self)
    }

    pub(crate) fn tsa_at_pattern(&mut self) -> bool {
        let next = self.lexer.peek_token();
        self.tsa_is_atom(next)
    }

    pub(crate) fn tsa_pattern(&mut self, start: u32, subject: Expression<'a>) -> Expression<'a> {
        self.bump_any();
        self.tsa_consume(TsaUse::Pattern(start, subject));
        let span = self.end_span(start);
        Expression::Identifier(IdentifierReference::boxed(span, self.ident(PLACEHOLDER), self))
    }

    fn tsa_consume(&mut self, usage: TsaUse<'a>) -> Span {
        let measured = self.cur_token().span();
        if self.state.tsa.measuring {
            self.bump_any();
            return measured;
        }
        self.state.tsa.consumed.push(measured.start);
        let frame = self.state.tsa.frames.last().copied().unwrap_or(TsaFrame::Host);
        let host = match frame {
            TsaFrame::Body(_, host) => host,
            TsaFrame::Host | TsaFrame::Type => self.ctx,
        };
        let string = matches!(usage, TsaUse::String);
        let (quote, subject) = match usage {
            TsaUse::Pattern(start, subject) => (TsaQuote::Pattern, Some((start, subject))),
            TsaUse::Identifier | TsaUse::String => (TsaQuote::Quote, None),
        };
        self.lexer.tsa_reenter(measured.start);
        self.prev_token_end = measured.start + 1;
        self.token = self.lexer.next_token();
        let Some(parsed) = self.tsa_atom_inner(quote, host) else {
            return measured;
        };
        let read = self.fatal_error.is_none();
        let atom = if read { Span::new(measured.start, self.cur_token().end()) } else { measured };
        if atom != measured {
            self.tsa_error(
                TsaErrorKind::ExtentMismatch,
                Span::new(measured.start, measured.end.min(atom.end)),
            );
        }
        if read {
            self.advance(self.cur_kind());
        }
        match parsed {
            TsaAtom::Construct { type_annotation, lone, readings, failures, inner } => {
                match frame {
                    TsaFrame::Host => {}
                    TsaFrame::Type => self.tsa_error(TsaErrorKind::AtomInType, atom),
                    TsaFrame::Body(..) => self.tsa_error(TsaErrorKind::QuoteInsideBody, atom),
                }
                let (span, subject) = match subject {
                    Some((start, subject)) => (Span::new(start, atom.end), Some(subject)),
                    None => (atom, None),
                };
                self.state.tsa.output.constructs.push(TsaConstruct {
                    span,
                    atom,
                    string,
                    subject,
                    type_annotation,
                    lone,
                    readings,
                    failures,
                    inferred: None,
                    inner,
                });
            }
            TsaAtom::Hole { type_annotation, label, content } => {
                match frame {
                    TsaFrame::Host => self.tsa_error(TsaErrorKind::HoleOutsideBody, atom),
                    TsaFrame::Type => self.tsa_error(TsaErrorKind::AtomInType, atom),
                    TsaFrame::Body(TsaQuote::Quote, _) => {
                        if !matches!(
                            (&label, &content),
                            (_, TsaHoleContent::Expression(_) | TsaHoleContent::Spread(_))
                                | (Some(_), TsaHoleContent::Wildcard)
                        ) {
                            self.tsa_error(TsaErrorKind::PatternHoleInQuote, atom);
                        }
                    }
                    TsaFrame::Body(TsaQuote::Pattern, _) => {
                        if matches!(content, TsaHoleContent::Spread(_)) {
                            self.tsa_error(TsaErrorKind::QuoteHoleInPattern, atom);
                        }
                    }
                }
                if subject.is_some() && !matches!(frame, TsaFrame::Host) {
                    self.tsa_error(TsaErrorKind::HoleOutsideBody, atom);
                }
                self.state.tsa.output.holes.push(TsaHole {
                    span: atom,
                    string,
                    type_annotation,
                    label,
                    content,
                });
            }
        }
        atom
    }

    fn tsa_frame<T>(&mut self, frame: TsaFrame, f: impl FnOnce(&mut Self) -> T) -> T {
        self.state.tsa.frames.push(frame);
        let result = f(self);
        self.state.tsa.frames.pop();
        result
    }

    fn tsa_atom_inner(&mut self, quote: TsaQuote, host: Context) -> Option<TsaAtom<'a>> {
        let body_frame = TsaFrame::Body(quote, host);
        let type_annotation = if self.at(Kind::LAngle) {
            self.bump_any();
            let type_annotation = self.tsa_frame(TsaFrame::Type, Self::parse_ts_type);
            self.re_lex_ts_r_angle();
            self.expect(Kind::RAngle);
            Some(type_annotation)
        } else {
            None
        };
        if self.fatal_error.is_some() {
            return None;
        }
        match self.cur_kind() {
            Kind::LCurly => {
                let opening_span = self.cur_token().span();
                if self.state.tsa.measuring {
                    self.tsa_any_body(true, body_frame)?;
                    let inner = Span::new(opening_span.end, self.cur_token().start());
                    return Some(TsaAtom::Construct {
                        type_annotation,
                        lone: None,
                        readings: Vec::new(),
                        failures: Vec::new(),
                        inner,
                    });
                }
                let lone = self.lookahead(|p| p.tsa_lone_body(body_frame));
                let (readings, failures) = self.tsa_readings(body_frame);
                let inner = if readings.is_empty() {
                    self.set_fatal_error(diagnostics::unexpected_token(opening_span));
                    Span::empty(opening_span.end)
                } else {
                    Span::new(opening_span.end, self.cur_token().start())
                };
                Some(TsaAtom::Construct { type_annotation, lone, readings, failures, inner })
            }
            Kind::LParen => {
                self.bump_any();
                let source_type = self.source_type;
                self.source_type = source_type.with_jsx(false);
                let (label, content) = self.tsa_frame(TsaFrame::Host, |p| {
                    p.context(host.union(Context::In), Context::all(), Self::tsa_hole_inner)
                });
                self.source_type = source_type;
                if !self.at(Kind::RParen) {
                    return self.unexpected();
                }
                Some(TsaAtom::Hole { type_annotation, label, content })
            }
            _ => self.unexpected(),
        }
    }

    fn tsa_lone_body(&mut self, frame: TsaFrame) -> Option<TsaAttempt<'a>> {
        let opening = self.cur_token().start();
        let checkpoint = self.checkpoint();
        let errors = self.errors.len();
        self.bump_any();
        if !self.tsa_at_atom() {
            return None;
        }
        self.tsa_frame(frame, |p| p.tsa_consume(TsaUse::Identifier));
        let lone = self.fatal_error.is_none()
            && self.at(Kind::RCurly)
            && self.state.tsa.output.holes.len() == checkpoint.tsa().holes + 1;
        let attempt = self.tsa_attempt(&checkpoint, errors, opening);
        lone.then_some(attempt)
    }

    fn tsa_readings(&mut self, frame: TsaFrame) -> (Vec<TsaReading<'a>>, Vec<TsaFailure<'a>>) {
        let opening = self.cur_token().start();
        let awaits = (self.state.mentions_await, self.state.encountered_await_identifier);
        let mut readings = Vec::new();
        let mut failures = Vec::new();
        let mut closing = None;
        for &goal in TsaGoal::ALL {
            for list in [false, true] {
                let checkpoint = self.checkpoint();
                let errors = self.errors.len();
                let body = self.tsa_goal_body(goal, list, frame);
                if self.fatal_error.is_none()
                    && (!self.at(Kind::RCurly)
                        || closing.is_some_and(|end| end != self.cur_token().end()))
                {
                    self.set_unexpected();
                }
                let read = self.fatal_error.is_none();
                if read && closing.is_none() {
                    closing = Some(self.cur_token().end());
                }
                let attempt = self.tsa_attempt(&checkpoint, errors, opening);
                if read {
                    readings.push(TsaReading { list, body, attempt });
                } else {
                    failures.push(TsaFailure { goal, list, attempt });
                }
                self.rewind(checkpoint);
                self.tsa_forget(opening, awaits);
            }
        }
        if let Some(first) = readings.first() {
            let checkpoint = self.checkpoint();
            let errors = self.errors.len();
            self.tsa_goal_body(first.body.goal(), first.list, frame);
            self.tsa_attempt(&checkpoint, errors, opening);
        }
        (readings, failures)
    }

    fn tsa_attempt(
        &mut self,
        checkpoint: &ParserCheckpoint<'a>,
        errors: usize,
        opening: u32,
    ) -> TsaAttempt<'a> {
        let lexer_errors = checkpoint.lexer().errors_len();
        let fatal = self.fatal_error.take().map(|fatal| {
            self.errors.truncate(fatal.errors_len);
            if self.lexer.errors.len() < lexer_errors {
                self.lexer.errors.push(fatal.error);
                diagnostics::unexpected_token(self.cur_token().span())
            } else {
                fatal.error
            }
        });
        let mut diagnostics: Vec<_> = self.lexer.errors.drain(lexer_errors..).collect();
        diagnostics.extend(self.errors.drain(errors..));
        diagnostics.extend(fatal);
        diagnostics.extend(self.tsa_settle(opening));
        let TsaCheckpoint { constructs, holes, errors, consumed } = checkpoint.tsa();
        let consumed: FxHashSet<u32> =
            self.state.tsa.consumed.split_off(consumed).into_iter().collect();
        let atoms = self.lexer.tsa.atoms.split_off(checkpoint.lexer().tsa_atoms_len());
        let output = &mut self.state.tsa.output;
        let mut output = TsaOutput {
            constructs: output.constructs.split_off(constructs),
            holes: output.holes.split_off(holes),
            errors: output.errors.split_off(errors),
        };
        output.errors.extend(
            atoms
                .into_iter()
                .filter(|start| !consumed.contains(start))
                .map(|start| self.tsa_unparsed(start)),
        );
        TsaAttempt { output, errors: diagnostics }
    }

    fn tsa_unparsed(&self, start: u32) -> TsaError<'a> {
        let end = self.lexer.tsa.extents.get(start).unwrap_or(start + 1);
        TsaError { kind: TsaErrorKind::AtomNotParsed, span: Span::new(start, end), name: None }
    }

    fn tsa_settle(&mut self, opening: u32) -> Vec<diagnostics::ParserDiagnostic<'a>> {
        let mut settled: Vec<Span> = self
            .state
            .cover_initialized_name
            .iter()
            .filter(|&(&start, _)| start >= opening)
            .map(|(_, cover)| cover.span)
            .collect();
        settled.sort_unstable_by_key(|span| span.start);
        self.state.cover_initialized_name.retain(|&start, _| start < opening);
        settled.into_iter().map(diagnostics::cover_initialized_name).collect()
    }

    fn tsa_forget(&mut self, opening: u32, awaits: (bool, bool)) {
        let state = &mut self.state;
        state.cover_initialized_name.retain(|&start, _| start < opening);
        state.trailing_commas.retain(|&start, _| start < opening);
        state.not_parenthesized_arrow.retain(|&start| start < opening);
        (state.mentions_await, state.encountered_await_identifier) = awaits;
    }

    fn tsa_goal_body(&mut self, goal: TsaGoal, list: bool, frame: TsaFrame) -> TsaBody<'a> {
        let opening_span = self.cur_token().span();
        let hashbang = mem::replace(&mut self.lexer.tsa.hashbang, goal == TsaGoal::Hashbang);
        let jsx_child = (self.lexer.tsa.jsx_child, self.lexer.tsa.jsx_depth);
        self.lexer.tsa.jsx_child = matches!(goal, TsaGoal::JSXText | TsaGoal::JSXChild);
        self.lexer.tsa.jsx_depth = 0;
        let source_type = self.source_type;
        self.source_type = source_type.with_jsx(goal.jsx());
        if goal == TsaGoal::JSXAttributeValue {
            self.advance_for_jsx_attribute_value();
        } else if self.lexer.tsa.jsx_child {
            self.advance_for_jsx_child();
        } else {
            self.bump_any();
        }
        let fresh = ModuleRecordBuilder::new(self.allocator(), self.source_type);
        let records = mem::replace(&mut self.module_record_builder, fresh);
        let body = self.tsa_frame(frame, |p| {
            p.context(BODY_CONTEXT, Context::all(), |p| p.tsa_body(goal, list, opening_span))
        });
        self.source_type = source_type;
        self.lexer.tsa.hashbang = hashbang;
        (self.lexer.tsa.jsx_child, self.lexer.tsa.jsx_depth) = jsx_child;
        self.module_record_builder = records;
        body
    }

    fn tsa_any_body(&mut self, list: bool, frame: TsaFrame) -> Option<TsaBody<'a>> {
        let opening = self.cur_token().start();
        let known = self.lexer.tsa.extents.goal(opening);
        let goal = known.unwrap_or_else(|| {
            let goal = TsaGoal::ALL.iter().copied().find(|&goal| {
                self.lookahead(|p| {
                    let errors = p.errors.len();
                    p.tsa_goal_body(goal, list, frame);
                    p.fatal_error.is_none() && p.errors.len() == errors && p.at(Kind::RCurly)
                })
            });
            self.lexer.tsa.extents.set_goal(opening, goal);
            goal
        });
        let Some(goal) = goal else {
            return self.unexpected();
        };
        let body = self.tsa_goal_body(goal, list, frame);
        if !self.at(Kind::RCurly) {
            return self.unexpected();
        }
        Some(body)
    }

    fn tsa_hole_inner(&mut self) -> (Option<IdentifierReference<'a>>, TsaHoleContent<'a>) {
        if !self.cur_kind().is_identifier_reference(false, false)
            || self.lexer.peek_token().kind() != Kind::Colon
        {
            return (None, self.tsa_hole_content());
        }
        let label = self.parse_identifier_reference();
        self.bump_any();
        if self.tsa_eat_wildcard() {
            return (Some(label), TsaHoleContent::Wildcard);
        }
        (Some(label), TsaHoleContent::Expression(self.parse_expr()))
    }

    fn tsa_eat_wildcard(&mut self) -> bool {
        let wildcard = self.at(Kind::Void) && self.lexer.peek_token().kind() == Kind::RParen;
        if wildcard {
            self.bump_any();
        }
        wildcard
    }

    fn tsa_hole_content(&mut self) -> TsaHoleContent<'a> {
        let spread = self.eat(Kind::Dot3);
        if spread && self.at(Kind::RParen) {
            return TsaHoleContent::Rest;
        }
        let capture = match self.cur_kind() {
            Kind::Const => Some(VariableDeclarationKind::Const),
            Kind::Let if self.lexer.peek_token().kind().is_binding_identifier() => {
                Some(VariableDeclarationKind::Let)
            }
            _ => None,
        };
        if let Some(kind) = capture {
            self.bump_any();
            let binding = self.parse_binding_identifier();
            return if spread {
                TsaHoleContent::SpreadCapture(kind, binding)
            } else {
                TsaHoleContent::Capture(kind, binding)
            };
        }
        if !spread && self.tsa_eat_wildcard() {
            return TsaHoleContent::Wildcard;
        }
        if spread {
            TsaHoleContent::Spread(self.parse_assignment_expression_or_higher())
        } else {
            TsaHoleContent::Expression(self.parse_expr())
        }
    }

    fn tsa_closer(&self) -> Kind {
        if self.state.tsa.closes_at_end && self.state.tsa.frames.len() == 1 {
            Kind::Eof
        } else {
            Kind::RCurly
        }
    }

    fn tsa_at_closer(&self) -> bool {
        self.at(self.tsa_closer())
    }

    fn tsa_separated<T>(
        &mut self,
        opening_span: Span,
        element: impl FnMut(&mut Self) -> T,
    ) -> ArenaVec<'a, T> {
        let close = self.tsa_closer();
        self.parse_delimited_list(close, Kind::Comma, opening_span, element).0
    }

    fn tsa_sequence<T>(&mut self, mut element: impl FnMut(&mut Self) -> T) -> ArenaVec<'a, T> {
        self.collect_list(|p| (!p.tsa_at_closer() && !p.has_fatal_error()).then(|| element(p)))
    }

    #[expect(clippy::cast_possible_truncation)]
    pub(crate) fn tsa_parse_body_text(&mut self, options: TsaBodyOptions) -> Program<'a> {
        let TsaBodyOptions { goal, list, pattern } = options;
        let quote = if pattern { TsaQuote::Pattern } else { TsaQuote::Quote };
        self.state.tsa.closes_at_end = true;
        self.lexer.tsa.hashbang = goal == TsaGoal::Hashbang;
        self.lexer.tsa.jsx_child = matches!(goal, TsaGoal::JSXText | TsaGoal::JSXChild);
        self.lexer.tsa.jsx_depth = 0;
        self.source_type = self.source_type.with_jsx(goal.jsx());
        self.token = if goal == TsaGoal::JSXAttributeValue {
            self.lexer.next_jsx_attribute_value()
        } else if self.lexer.tsa.jsx_child {
            self.lexer.next_jsx_child()
        } else {
            self.lexer.first_token_without_hashbang()
        };
        let host = self.ctx;
        let whole = Span::new(0, self.source_text.len() as u32);
        let body = self.tsa_frame(TsaFrame::Body(quote, host), |p| {
            p.context(BODY_CONTEXT, Context::all(), |p| p.tsa_body(goal, list, Span::empty(0)))
        });
        if !self.at(Kind::Eof) {
            self.set_unexpected();
        }
        if !list && body.len() != 1 && !self.has_fatal_error() {
            self.tsa_error(TsaErrorKind::ElementCount, whole);
        }
        self.state.tsa.output.constructs.push(TsaConstruct {
            span: whole,
            atom: whole,
            string: false,
            subject: None,
            type_annotation: None,
            lone: None,
            readings: Vec::new(),
            failures: Vec::new(),
            inferred: Some(TsaInferred { name: self.ident(goal.name()), list, body }),
            inner: whole,
        });
        Program::new(
            Span::empty(0),
            self.source_type,
            self.source_text,
            [],
            None,
            ArenaVec::new_in(self),
            ArenaVec::new_in(self),
            &AstBuilder::new(self.allocator()),
        )
    }

    fn tsa_body(&mut self, goal: TsaGoal, list: bool, opening_span: Span) -> TsaBody<'a> {
        match goal {
            TsaGoal::Program => {
                let program = self.tsa_program();
                TsaBody::Program(ArenaVec::from_value_in(program, self))
            }
            TsaGoal::Statement => TsaBody::Statement(
                self.tsa_sequence(|p| p.parse_statement_list_item(StatementContext::Program)),
            ),
            TsaGoal::Expression => TsaBody::Expression(if list {
                self.tsa_separated(opening_span, Self::parse_assignment_expression_or_higher)
            } else {
                let expression = self.parse_expr();
                ArenaVec::from_value_in(expression, self)
            }),
            TsaGoal::TSType => {
                TsaBody::TSType(self.tsa_separated(opening_span, Self::parse_ts_type))
            }
            TsaGoal::ObjectPropertyKind => TsaBody::ObjectPropertyKind(
                self.tsa_separated(opening_span, Self::parse_object_expression_property),
            ),
            TsaGoal::TSSignature => {
                TsaBody::TSSignature(self.tsa_sequence(Self::parse_ts_type_signature))
            }
            TsaGoal::ClassElement => TsaBody::ClassElement(self.collect_list(|p| {
                while p.eat(Kind::Semicolon) {}
                (!p.tsa_at_closer() && !p.has_fatal_error()).then(|| p.parse_class_element())
            })),
            TsaGoal::ImportSpecifier => {
                TsaBody::ImportSpecifier(self.tsa_separated(opening_span, |p| {
                    match p.parse_import_specifier(ImportOrExportKind::Value) {
                        ImportDeclarationSpecifier::ImportSpecifier(specifier) => specifier.unbox(),
                        _ => unreachable!(),
                    }
                }))
            }
            TsaGoal::ExportSpecifier => {
                TsaBody::ExportSpecifier(self.tsa_separated(opening_span, |p| {
                    p.parse_export_specifier(ImportOrExportKind::Value)
                }))
            }
            TsaGoal::SwitchCase => TsaBody::SwitchCase(self.tsa_sequence(Self::parse_switch_case)),
            TsaGoal::TSEnumMember => {
                TsaBody::TSEnumMember(self.tsa_separated(opening_span, Self::parse_ts_enum_member))
            }
            TsaGoal::Argument => {
                TsaBody::Argument(self.tsa_separated(opening_span, Self::parse_call_argument))
            }
            TsaGoal::ArrayExpressionElement => TsaBody::ArrayExpressionElement(
                self.tsa_separated(opening_span, Self::parse_array_expression_element),
            ),
            TsaGoal::Decorator => TsaBody::Decorator(self.tsa_sequence(Self::parse_decorator)),
            TsaGoal::BindingProperty => TsaBody::BindingProperty(
                self.tsa_separated(opening_span, Self::parse_binding_property),
            ),
            TsaGoal::TSTupleElement => {
                TsaBody::TSTupleElement(self.tsa_separated(opening_span, Self::parse_tuple_element))
            }
            TsaGoal::ImportAttribute => TsaBody::ImportAttribute(
                self.tsa_separated(opening_span, Self::parse_import_attribute),
            ),
            TsaGoal::TSTypeParameter => TsaBody::TSTypeParameter(
                self.tsa_separated(opening_span, |p| p.parse_ts_type_parameter(true)),
            ),
            TsaGoal::PropertyKey => {
                TsaBody::PropertyKey(self.tsa_separated(opening_span, Self::tsa_property_key))
            }
            TsaGoal::BindingPattern => TsaBody::BindingPattern(
                self.tsa_separated(opening_span, Self::parse_binding_pattern_with_initializer),
            ),
            TsaGoal::ArrayPatternElement => TsaBody::ArrayPatternElement(
                self.tsa_separated(opening_span, Self::parse_array_binding_element),
            ),
            TsaGoal::BindingRestElement => {
                TsaBody::BindingRestElement(self.tsa_separated(opening_span, |p| {
                    if p.at(Kind::Dot3) { p.parse_rest_element().unbox() } else { p.unexpected() }
                }))
            }
            TsaGoal::ParamPattern => TsaBody::ParamPattern(self.tsa_parameters(opening_span)),
            TsaGoal::ModuleExportName => TsaBody::ModuleExportName(
                self.tsa_separated(opening_span, Self::parse_module_export_name),
            ),
            TsaGoal::TSEnumMemberName => TsaBody::TSEnumMemberName(
                self.tsa_separated(opening_span, Self::parse_ts_enum_member_name),
            ),
            TsaGoal::TSTypeName => {
                TsaBody::TSTypeName(self.tsa_separated(opening_span, Self::parse_ts_type_name))
            }
            TsaGoal::TSModuleReference => TsaBody::TSModuleReference(
                self.tsa_separated(opening_span, Self::parse_ts_import_equals_module_reference),
            ),
            TsaGoal::TSTypePredicateName => {
                TsaBody::TSTypePredicateName(self.tsa_separated(opening_span, |p| {
                    if p.at(Kind::This) {
                        TSTypePredicateName::This(p.parse_this_type_node())
                    } else {
                        let name = p.parse_identifier_name();
                        TSTypePredicateName::Identifier(p.alloc(name))
                    }
                }))
            }
            TsaGoal::TSTypeQueryExprName => {
                TsaBody::TSTypeQueryExprName(self.tsa_separated(opening_span, |p| {
                    if p.at(Kind::Import) {
                        TSTypeQueryExprName::TSImportType(p.parse_ts_import_type())
                    } else {
                        TSTypeQueryExprName::from(p.parse_ts_type_name())
                    }
                }))
            }
            TsaGoal::TSImportTypeQualifier => TsaBody::TSImportTypeQualifier(
                self.tsa_separated(opening_span, Self::parse_ts_import_type_qualifier),
            ),
            TsaGoal::AssignmentTarget => {
                TsaBody::AssignmentTarget(self.tsa_separated(opening_span, |p| {
                    let expression = p.parse_assignment_expression_or_higher();
                    AssignmentTarget::cover(expression, p)
                }))
            }
            TsaGoal::AssignmentTargetMaybeDefault => {
                TsaBody::AssignmentTargetMaybeDefault(self.tsa_separated(opening_span, |p| {
                    let expression = p.parse_assignment_expression_or_higher();
                    AssignmentTargetMaybeDefault::cover(expression, p)
                }))
            }
            TsaGoal::ArrayAssignmentTargetElement => {
                TsaBody::ArrayAssignmentTargetElement(self.tsa_separated(opening_span, |p| {
                    if p.at(Kind::Comma) {
                        return ArrayAssignmentTargetElement::new_elision(p.cur_token().span(), p);
                    }
                    let expression = p.parse_assignment_expression_or_higher();
                    ArrayAssignmentTargetElement::from(AssignmentTargetMaybeDefault::cover(
                        expression, p,
                    ))
                }))
            }
            TsaGoal::AssignmentTargetProperty => TsaBody::AssignmentTargetProperty(
                self.tsa_separated(opening_span, Self::tsa_assignment_target_property),
            ),
            TsaGoal::AssignmentTargetRest => {
                TsaBody::AssignmentTargetRest(self.tsa_separated(opening_span, |p| {
                    let start = p.cur_start();
                    if !p.eat(Kind::Dot3) {
                        return p.unexpected();
                    }
                    let argument = p.parse_assignment_expression_or_higher();
                    let target = AssignmentTarget::cover(argument, p);
                    AssignmentTargetRest::new(p.end_span(start), target, p)
                }))
            }
            TsaGoal::ForStatementInit => TsaBody::ForStatementInit(if list {
                self.tsa_separated(opening_span, |p| {
                    p.tsa_for_statement_init(Self::parse_assignment_expression_or_higher)
                })
            } else {
                let init = self.tsa_for_statement_init(Self::parse_expr);
                ArenaVec::from_value_in(init, self)
            }),
            TsaGoal::ForStatementLeft => {
                TsaBody::ForStatementLeft(self.tsa_separated(opening_span, |p| {
                    if let Some(declaration) = p.tsa_for_declaration() {
                        return ForStatementLeft::VariableDeclaration(declaration);
                    }
                    let expression = p.parse_assignment_expression_or_higher();
                    ForStatementLeft::from(AssignmentTarget::cover(expression, p))
                }))
            }
            TsaGoal::ExportDefaultDeclarationKind => TsaBody::ExportDefaultDeclarationKind(
                self.tsa_sequence(|p| p.parse_export_default_declaration_kind(ArenaVec::new_in(p))),
            ),
            TsaGoal::Directive => TsaBody::Directive(self.tsa_sequence(Self::tsa_directive)),
            TsaGoal::LabelIdentifier => TsaBody::LabelIdentifier(
                self.tsa_separated(opening_span, Self::parse_label_identifier),
            ),
            TsaGoal::Super => TsaBody::Super(self.tsa_separated(opening_span, |p| {
                if !p.at(Kind::Super) {
                    return p.unexpected();
                }
                let span = p.cur_token().span();
                p.bump_any();
                Super::new(span, p)
            })),
            TsaGoal::CatchClause => TsaBody::CatchClause(self.tsa_sequence(|p| {
                if p.at(Kind::Catch) { p.parse_catch_clause().unbox() } else { p.unexpected() }
            })),
            TsaGoal::FunctionBody => {
                TsaBody::FunctionBody(self.tsa_sequence(|p| p.parse_function_body().unbox()))
            }
            TsaGoal::ClassBody => {
                TsaBody::ClassBody(self.tsa_sequence(|p| p.parse_class_body().unbox()))
            }
            TsaGoal::TSInterfaceBody => {
                TsaBody::TSInterfaceBody(self.tsa_sequence(|p| p.parse_ts_interface_body().unbox()))
            }
            TsaGoal::TSEnumBody => TsaBody::TSEnumBody(self.tsa_sequence(Self::parse_ts_enum_body)),
            TsaGoal::TSModuleBlock => {
                TsaBody::TSModuleBlock(self.tsa_sequence(|p| p.parse_ts_module_block(true)))
            }
            TsaGoal::TSTypeAnnotation => {
                TsaBody::TSTypeAnnotation(self.tsa_separated(opening_span, |p| {
                    match p.parse_ts_type_annotation() {
                        Some(annotation) => annotation.unbox(),
                        None => p.unexpected(),
                    }
                }))
            }
            TsaGoal::TSTypeParameterDeclaration => {
                TsaBody::TSTypeParameterDeclaration(self.tsa_sequence(|p| {
                    match p.parse_ts_type_parameters_with_variance() {
                        Some(declaration) => declaration.unbox(),
                        None => p.unexpected(),
                    }
                }))
            }
            TsaGoal::TSTypeParameterInstantiation => {
                TsaBody::TSTypeParameterInstantiation(self.tsa_sequence(|p| {
                    match p.try_parse_type_arguments() {
                        Some(instantiation) => instantiation.unbox(),
                        None => p.unexpected(),
                    }
                }))
            }
            TsaGoal::TSClassImplements => TsaBody::TSClassImplements(
                self.tsa_separated(opening_span, Self::parse_ts_implement_name),
            ),
            TsaGoal::TSInterfaceHeritage => {
                let close = self.tsa_closer();
                TsaBody::TSInterfaceHeritage(
                    self.tsa_separated(opening_span, |p| p.parse_ts_interface_heritage(close)),
                )
            }
            TsaGoal::TSIndexSignatureName => TsaBody::TSIndexSignatureName(
                self.tsa_separated(opening_span, Self::parse_ts_index_signature_name),
            ),
            TsaGoal::TSThisParameter => {
                TsaBody::TSThisParameter(self.tsa_separated(opening_span, |p| {
                    if p.at(Kind::This) {
                        p.parse_ts_this_parameter().unbox()
                    } else {
                        p.unexpected()
                    }
                }))
            }
            TsaGoal::TSTypePredicate => {
                TsaBody::TSTypePredicate(self.tsa_separated(opening_span, |p| {
                    let parsed = p.parse_type_or_type_predicate();
                    if matches!(parsed, TSType::TSTypePredicate(_)) || p.tsa_is_atom_type(&parsed) {
                        parsed
                    } else {
                        p.unexpected()
                    }
                }))
            }
            TsaGoal::TSIntrinsicKeyword => {
                TsaBody::TSIntrinsicKeyword(self.tsa_separated(opening_span, |p| {
                    let parsed = p.parse_ts_type_alias_type();
                    if matches!(parsed, TSType::TSIntrinsicKeyword(_))
                        || p.tsa_is_atom_type(&parsed)
                    {
                        parsed
                    } else {
                        p.unexpected()
                    }
                }))
            }
            TsaGoal::ImportNamespaceSpecifier => {
                TsaBody::ImportNamespaceSpecifier(self.tsa_separated(opening_span, |p| {
                    if !p.at(Kind::Star) {
                        return p.unexpected();
                    }
                    match p.parse_import_namespace_specifier() {
                        ImportDeclarationSpecifier::ImportNamespaceSpecifier(specifier) => {
                            specifier.unbox()
                        }
                        _ => unreachable!(),
                    }
                }))
            }
            TsaGoal::ImportDefaultSpecifier => {
                TsaBody::ImportDefaultSpecifier(self.tsa_separated(opening_span, |p| {
                    let start = p.cur_start();
                    let local = p.parse_binding_identifier();
                    ImportDefaultSpecifier::new(p.end_span(start), local, p)
                }))
            }
            TsaGoal::ImportDeclarationSpecifier => {
                TsaBody::ImportDeclarationSpecifier(self.tsa_import_clause())
            }
            TsaGoal::VariableDeclarator => {
                TsaBody::VariableDeclarator(self.tsa_separated(opening_span, |p| {
                    p.parse_variable_declarator(
                        VariableDeclarationParent::For,
                        VariableDeclarationKind::Let,
                    )
                }))
            }
            TsaGoal::Hashbang => TsaBody::Hashbang(
                self.tsa_sequence(|p| p.parse_hashbang().unwrap_or_else(|| p.unexpected())),
            ),
            TsaGoal::JSXElement => TsaBody::JSXElement(self.tsa_separated(opening_span, |p| {
                let start = p.cur_start();
                p.expect(Kind::LAngle);
                p.parse_jsx_element(start, false).unbox()
            })),
            TsaGoal::JSXOpeningElement => {
                TsaBody::JSXOpeningElement(self.tsa_separated(opening_span, |p| {
                    let start = p.cur_start();
                    p.expect(Kind::LAngle);
                    let name = p.parse_jsx_element_name();
                    let type_arguments = p.try_parse_type_arguments();
                    let attributes = p.parse_jsx_attributes();
                    let self_closing = p.eat(Kind::Slash);
                    p.expect(Kind::RAngle);
                    let span = p.end_span(start);
                    let element = JSXOpeningElement::new(span, name, type_arguments, attributes, p);
                    TsaOpening { element, self_closing }
                }))
            }
            TsaGoal::JSXClosingElement => {
                TsaBody::JSXClosingElement(self.tsa_separated(opening_span, |p| {
                    let start = p.cur_start();
                    p.expect(Kind::LAngle);
                    p.expect(Kind::Slash);
                    let name = p.parse_jsx_element_name();
                    p.expect(Kind::RAngle);
                    JSXClosingElement::new(p.end_span(start), name, p)
                }))
            }
            TsaGoal::JSXFragment => TsaBody::JSXFragment(self.tsa_separated(opening_span, |p| {
                let start = p.cur_start();
                p.expect(Kind::LAngle);
                if !p.at(Kind::RAngle) {
                    return p.unexpected();
                }
                p.parse_jsx_fragment(start, false).unbox()
            })),
            TsaGoal::JSXOpeningFragment => {
                TsaBody::JSXOpeningFragment(self.tsa_separated(opening_span, |p| {
                    let start = p.cur_start();
                    p.expect(Kind::LAngle);
                    p.expect(Kind::RAngle);
                    JSXOpeningFragment::new(p.end_span(start), p)
                }))
            }
            TsaGoal::JSXClosingFragment => {
                TsaBody::JSXClosingFragment(self.tsa_separated(opening_span, |p| {
                    let start = p.cur_start();
                    p.expect(Kind::LAngle);
                    p.expect(Kind::Slash);
                    p.expect(Kind::RAngle);
                    JSXClosingFragment::new(p.end_span(start), p)
                }))
            }
            TsaGoal::JSXElementName => TsaBody::JSXElementName(
                self.tsa_separated(opening_span, Self::parse_jsx_element_name),
            ),
            TsaGoal::JSXNamespacedName => {
                TsaBody::JSXNamespacedName(self.tsa_separated(opening_span, |p| {
                    match p.parse_jsx_attribute_name() {
                        JSXAttributeName::NamespacedName(name) => name.unbox(),
                        JSXAttributeName::Identifier(_) => p.unexpected(),
                    }
                }))
            }
            TsaGoal::JSXMemberExpression => {
                TsaBody::JSXMemberExpression(self.tsa_separated(opening_span, |p| {
                    match p.parse_jsx_element_name() {
                        JSXElementName::MemberExpression(expression) => expression.unbox(),
                        _ => p.unexpected(),
                    }
                }))
            }
            TsaGoal::JSXMemberExpressionObject => {
                TsaBody::JSXMemberExpressionObject(self.tsa_separated(opening_span, |p| {
                    match p.parse_jsx_element_name() {
                        JSXElementName::Identifier(identifier) => {
                            let name = p.ident(identifier.name.as_str());
                            JSXMemberExpressionObject::new_identifier_reference(
                                identifier.span,
                                name,
                                p,
                            )
                        }
                        JSXElementName::IdentifierReference(reference) => {
                            JSXMemberExpressionObject::IdentifierReference(reference)
                        }
                        JSXElementName::MemberExpression(expression) => {
                            JSXMemberExpressionObject::MemberExpression(expression)
                        }
                        JSXElementName::ThisExpression(expression) => {
                            JSXMemberExpressionObject::ThisExpression(expression)
                        }
                        JSXElementName::NamespacedName(_) => p.unexpected(),
                    }
                }))
            }
            TsaGoal::JSXExpressionContainer => {
                TsaBody::JSXExpressionContainer(self.tsa_separated(opening_span, |p| {
                    let start = p.cur_start();
                    p.expect(Kind::LCurly);
                    let expression = p.tsa_jsx_expression(start + 1, Kind::RCurly);
                    p.expect(Kind::RCurly);
                    JSXExpressionContainer::new(p.end_span(start), expression, p)
                }))
            }
            TsaGoal::JSXExpression => TsaBody::JSXExpression(if list {
                self.tsa_separated(opening_span, |p| {
                    JSXExpression::from(p.parse_assignment_expression_or_higher())
                })
            } else {
                let close = self.tsa_closer();
                ArenaVec::from_value_in(self.tsa_jsx_expression(opening_span.end, close), self)
            }),
            TsaGoal::JSXEmptyExpression => TsaBody::JSXEmptyExpression(if list {
                ArenaVec::new_in(self)
            } else {
                let span = Span::new(opening_span.end, self.cur_token().start());
                ArenaVec::from_value_in(JSXEmptyExpression::new(span, self), self)
            }),
            TsaGoal::JSXAttributeItem => TsaBody::JSXAttributeItem(self.tsa_sequence(|p| {
                if p.at(Kind::LCurly) {
                    JSXAttributeItem::SpreadAttribute(p.parse_jsx_spread_attribute())
                } else {
                    JSXAttributeItem::Attribute(p.parse_jsx_attribute())
                }
            })),
            TsaGoal::JSXAttribute => {
                TsaBody::JSXAttribute(self.tsa_sequence(|p| p.parse_jsx_attribute().unbox()))
            }
            TsaGoal::JSXSpreadAttribute => TsaBody::JSXSpreadAttribute(self.tsa_sequence(|p| {
                if !p.at(Kind::LCurly) {
                    return p.unexpected();
                }
                p.parse_jsx_spread_attribute().unbox()
            })),
            TsaGoal::JSXAttributeName => TsaBody::JSXAttributeName(
                self.tsa_separated(opening_span, Self::parse_jsx_attribute_name),
            ),
            TsaGoal::JSXAttributeValue => {
                let mut values = ArenaVec::new_in(self);
                while !self.tsa_at_closer() && !self.has_fatal_error() {
                    values.push(self.parse_jsx_attribute_value());
                    if !list || !self.at(Kind::Comma) {
                        break;
                    }
                    self.advance_for_jsx_attribute_value();
                }
                TsaBody::JSXAttributeValue(values)
            }
            TsaGoal::JSXIdentifier => {
                TsaBody::JSXIdentifier(self.tsa_separated(opening_span, |p| {
                    let (identifier, _) = p.parse_jsx_identifier();
                    identifier
                }))
            }
            TsaGoal::JSXSpreadChild => {
                TsaBody::JSXSpreadChild(self.tsa_separated(opening_span, |p| {
                    let start = p.cur_start();
                    p.expect(Kind::LCurly);
                    p.expect(Kind::Dot3);
                    let expression = p.context_add(Context::In, Self::parse_expr);
                    p.expect(Kind::RCurly);
                    JSXSpreadChild::new(p.end_span(start), expression, p)
                }))
            }
            TsaGoal::JSXText => {
                let mut texts = ArenaVec::new_in(self);
                if self.at(Kind::JSXText) {
                    texts.push(self.parse_jsx_text().unbox());
                }
                TsaBody::JSXText(texts)
            }
            TsaGoal::JSXChild => TsaBody::JSXChild(self.collect_list(|p| {
                if p.tsa_at_closer() || p.has_fatal_error() {
                    return None;
                }
                let start = p.cur_start();
                Some(match p.cur_kind() {
                    Kind::LAngle => {
                        p.bump_any();
                        if p.at(Kind::RAngle) {
                            JSXChild::Fragment(p.parse_jsx_fragment(start, true))
                        } else {
                            JSXChild::Element(p.parse_jsx_element(start, true))
                        }
                    }
                    Kind::LCurly => {
                        p.bump_any();
                        if p.eat(Kind::Dot3) {
                            JSXChild::Spread(p.parse_jsx_spread_child(start))
                        } else {
                            JSXChild::ExpressionContainer(
                                p.parse_jsx_expression_container(start, true),
                            )
                        }
                    }
                    Kind::JSXText => JSXChild::Text(p.parse_jsx_text()),
                    _ => p.unexpected(),
                })
            })),
            TsaGoal::TemplateElement => {
                TsaBody::TemplateElement(if list { self.tsa_quasis() } else { self.tsa_quasi() })
            }
            TsaGoal::TSEmptyBodyFunctionExpression => {
                TsaBody::TSEmptyBodyFunctionExpression(self.tsa_sequence(|p| {
                    let r#async = p.at(Kind::Async)
                        && p.lookahead(|p| {
                            p.bump_any();
                            !p.cur_token().is_on_new_line()
                        });
                    if r#async {
                        p.bump_any();
                    }
                    let generator = p.at(Kind::Star).then(|| p.cur_start());
                    if generator.is_some() {
                        p.bump_any();
                    }
                    let function =
                        p.parse_method(r#async, generator, FunctionKind::ClassMethod).unbox();
                    if let Some(body) = &function.body {
                        p.error(diagnostics::unexpected_token(Span::sized(body.span.start, 1)));
                    }
                    function
                }))
            }
        }
    }

    fn tsa_quasi(&mut self) -> ArenaVec<'a, TemplateElement<'a>> {
        let continued = self.at(Kind::RCurly)
            && self.lookahead(|p| {
                p.re_lex_template_substitution_tail();
                if !matches!(p.cur_kind(), Kind::TemplateMiddle | Kind::TemplateTail) {
                    return false;
                }
                p.parse_template_element(false);
                p.fatal_error.is_none() && p.at(Kind::RCurly)
            });
        if continued {
            self.re_lex_template_substitution_tail();
        }
        let mut quasis = ArenaVec::new_in(self);
        if matches!(
            self.cur_kind(),
            Kind::NoSubstitutionTemplate
                | Kind::TemplateHead
                | Kind::TemplateMiddle
                | Kind::TemplateTail
        ) {
            quasis.push(self.parse_template_element(false));
        }
        quasis
    }

    fn tsa_quasis(&mut self) -> ArenaVec<'a, TemplateElement<'a>> {
        let mut quasis = ArenaVec::new_in(self);
        let mut open = false;
        while !self.has_fatal_error() {
            if open {
                self.re_lex_template_substitution_tail();
            }
            let kind = self.cur_kind();
            let continuation = matches!(kind, Kind::TemplateMiddle | Kind::TemplateTail);
            let template =
                continuation || matches!(kind, Kind::NoSubstitutionTemplate | Kind::TemplateHead);
            if template && continuation == open {
                open = matches!(kind, Kind::TemplateHead | Kind::TemplateMiddle);
                quasis.push(self.parse_template_element(false));
            } else {
                if open {
                    self.expect(Kind::TemplateTail);
                }
                break;
            }
        }
        quasis
    }

    fn tsa_jsx_expression(&mut self, inner: u32, close: Kind) -> JSXExpression<'a> {
        if self.at(close) {
            let span = Span::new(inner, self.cur_token().start());
            return JSXExpression::new_empty_expression(span, self);
        }
        let start = self.cur_start();
        let expression = JSXExpression::from(self.context_add(Context::In, Self::parse_expr));
        if matches!(&expression, JSXExpression::SequenceExpression(sequence) if sequence.span.start == start)
        {
            self.error(diagnostics::jsx_expressions_may_not_use_the_comma_operator(
                expression.span(),
            ));
        }
        expression
    }

    fn tsa_import_clause(&mut self) -> ArenaVec<'a, ImportDeclarationSpecifier<'a>> {
        let mut specifiers = ArenaVec::new_in(self);
        if !matches!(self.cur_kind(), Kind::Star | Kind::LCurly) && !self.tsa_at_closer() {
            let local = self.parse_binding_identifier();
            specifiers.push(ImportDeclarationSpecifier::new_import_default_specifier(
                local.span, local, self,
            ));
            if !self.eat(Kind::Comma) {
                return specifiers;
            }
        }
        match self.cur_kind() {
            Kind::Star => specifiers.push(self.parse_import_namespace_specifier()),
            Kind::LCurly => {
                for specifier in self.parse_import_specifiers(None, ImportOrExportKind::Value) {
                    specifiers.push(specifier);
                }
            }
            _ if !specifiers.is_empty() => return self.unexpected(),
            _ => {}
        }
        specifiers
    }

    fn tsa_program(&mut self) -> Program<'a> {
        let start = self.cur_start();
        let (directives, statements) =
            self.parse_directives_and_statements(/* in_ts_namespace_body */ false);
        Program::new(
            self.end_span(start),
            self.source_type.with_module(true),
            self.source_text,
            [],
            None,
            directives,
            statements,
            self,
        )
    }

    fn tsa_directive(&mut self) -> Directive<'a> {
        let start = self.cur_start();
        if !self.at(Kind::Str) || self.tsa_at_atom() {
            return self.unexpected();
        }
        let expression = self.parse_known_literal_string();
        self.asi();
        let source =
            &self.source_text[expression.span.start as usize + 1..expression.span.end as usize - 1];
        Directive::new(self.end_span(start), expression, Str::from(source), self)
    }

    fn tsa_property_key(&mut self) -> PropertyKey<'a> {
        if self.at(Kind::PrivateIdentifier) {
            let identifier = self.parse_private_identifier();
            return PropertyKey::PrivateIdentifier(self.alloc(identifier));
        }
        self.parse_property_name()
    }

    fn tsa_parameters(&mut self, opening_span: Span) -> ArenaBox<'a, FormalParameters<'a>> {
        let start = self.cur_start();
        let close = self.tsa_closer();
        let (items, rest) = self.parse_formal_parameters_list_after::<false>(
            FunctionKind::Constructor,
            opening_span,
            close,
            true,
            None,
            |_| None,
        );
        FormalParameters::boxed(
            self.end_span(start),
            FormalParameterKind::FormalParameter,
            items,
            rest,
            self,
        )
    }

    fn tsa_assignment_target_property(&mut self) -> AssignmentTargetProperty<'a> {
        if self.at(Kind::Dot3) {
            return self.unexpected();
        }
        match self.parse_object_expression_property() {
            ObjectPropertyKind::ObjectProperty(property) => {
                AssignmentTargetProperty::cover(property.unbox(), self)
            }
            ObjectPropertyKind::MethodProperty(property) => {
                self.fatal_error(diagnostics::invalid_assignment(property.value.span))
            }
            ObjectPropertyKind::SpreadProperty(_) => self.unexpected(),
        }
    }

    fn tsa_for_statement_init(
        &mut self,
        expression: impl FnOnce(&mut Self) -> Expression<'a>,
    ) -> ForStatementInit<'a> {
        match self.tsa_for_declaration() {
            Some(declaration) => ForStatementInit::VariableDeclaration(declaration),
            None => ForStatementInit::from(expression(self)),
        }
    }

    fn tsa_for_declaration(&mut self) -> Option<ArenaBox<'a, VariableDeclaration<'a>>> {
        let start = self.cur_start();
        let kind = match self.cur_kind() {
            Kind::Var => VariableDeclarationKind::Var,
            Kind::Const => VariableDeclarationKind::Const,
            Kind::Let
                if !self.cur_token().escaped() && self.lexer.peek_token().kind().is_after_let() =>
            {
                VariableDeclarationKind::Let
            }
            Kind::Await if self.is_using_statement() => {
                return Some(self.parse_using_declaration(StatementContext::For));
            }
            Kind::Using if self.is_using_declaration() => {
                return Some(self.parse_using_declaration(StatementContext::For));
            }
            _ => return None,
        };
        self.bump_any();
        Some(self.parse_variable_declaration(start, kind, VariableDeclarationParent::For, false))
    }
}
