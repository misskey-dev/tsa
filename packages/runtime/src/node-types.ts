export interface Program {
  type: "Program";
  body: Array<Directive | Statement>;
  sourceType: ModuleKind;
  hashbang: Hashbang | null;
}
export type Expression =
  | BooleanLiteral
  | NullLiteral
  | NumericLiteral
  | BigIntLiteral
  | RegExpLiteral
  | StringLiteral
  | TemplateLiteral
  | IdentifierReference
  | Super
  | ArrayExpression
  | ArrowFunctionExpression
  | AssignmentExpression
  | AwaitExpression
  | BinaryExpression
  | CallExpression
  | ChainExpression
  | ClassExpression
  | ConditionalExpression
  | FunctionExpression
  | ImportExpression
  | LogicalExpression
  | NewExpression
  | ObjectExpression
  | ParenthesizedExpression
  | SequenceExpression
  | TaggedTemplateExpression
  | ThisExpression
  | UnaryExpression
  | UpdateExpression
  | YieldExpression
  | PrivateInExpression
  | MetaProperty
  | JSXElement
  | JSXFragment
  | TSAsExpression
  | TSSatisfiesExpression
  | TSTypeAssertion
  | TSNonNullExpression
  | TSInstantiationExpression
  | V8IntrinsicExpression
  | MemberExpression;
export interface IdentifierName {
  type: "Identifier";
  decorators: [];
  name: string;
  optional: false;
  typeAnnotation: null;
}
export interface IdentifierReference {
  type: "Identifier";
  decorators: [];
  name: string | symbol;
  optional: false;
  typeAnnotation: null;
}
export interface BindingIdentifier {
  type: "Identifier";
  decorators: Array<Decorator>;
  name: string | symbol;
  optional: boolean;
  typeAnnotation: TSTypeAnnotation | null;
}
export interface LabelIdentifier {
  type: "Identifier";
  decorators: [];
  name: string | symbol;
  optional: false;
  typeAnnotation: null;
}
export interface ThisExpression {
  type: "ThisExpression";
}
export interface ArrayExpression {
  type: "ArrayExpression";
  elements: Array<ArrayExpressionElement>;
}
export type ArrayExpressionElement = SpreadElement | null | Expression;
export interface ObjectExpression {
  type: "ObjectExpression";
  properties: Array<ObjectPropertyKind>;
}
export type ObjectPropertyKind = ObjectProperty | ObjectMethodProperty | SpreadElement;
export interface ObjectProperty {
  type: "Property";
  kind: "init";
  key: PropertyKey;
  value: Expression;
  method: false;
  shorthand: boolean;
  computed: boolean;
  optional: false;
}
export interface ObjectMethodProperty {
  type: "Property";
  kind: ObjectMethodKind;
  key: PropertyKey;
  value: FunctionExpression;
  method: boolean;
  shorthand: false;
  computed: boolean;
  optional: false;
}
export type ObjectMethodKind = "init" | "get" | "set";
export type PropertyKey =
  | IdentifierName
  | StringLiteral
  | NumericLiteral
  | BigIntLiteral
  | PrivateIdentifier
  | Expression;
export interface TemplateLiteral {
  type: "TemplateLiteral";
  quasis: Array<TemplateElement>;
  expressions: Array<Expression>;
}
export interface TaggedTemplateExpression {
  type: "TaggedTemplateExpression";
  tag: Expression;
  typeArguments: TSTypeParameterInstantiation | null;
  quasi: TemplateLiteral;
}
export interface TemplateElement {
  type: "TemplateElement";
  value: TemplateElementValue;
  tail: boolean;
}
export interface TemplateElementValue {
  raw: string;
  cooked: string | null;
}
export type MemberExpression =
  | ComputedMemberExpression
  | StaticMemberExpression
  | PrivateFieldExpression;
export interface ComputedMemberExpression {
  type: "MemberExpression";
  object: Expression;
  property: Expression;
  optional: boolean;
  computed: true;
}
export interface StaticMemberExpression {
  type: "MemberExpression";
  object: Expression;
  property: IdentifierName;
  optional: boolean;
  computed: false;
}
export interface PrivateFieldExpression {
  type: "MemberExpression";
  object: Expression;
  property: PrivateIdentifier;
  optional: boolean;
  computed: false;
}
export interface CallExpression {
  type: "CallExpression";
  callee: Expression;
  typeArguments: TSTypeParameterInstantiation | null;
  arguments: Array<Argument>;
  optional: boolean;
}
export interface NewExpression {
  type: "NewExpression";
  callee: Expression;
  typeArguments: TSTypeParameterInstantiation | null;
  arguments: Array<Argument>;
}
export interface MetaProperty {
  type: "MetaProperty";
  meta: IdentifierName;
  property: IdentifierName;
}
export interface SpreadElement {
  type: "SpreadElement";
  argument: Expression;
}
export type Argument = SpreadElement | Expression;
export interface UpdateExpression {
  type: "UpdateExpression";
  operator: UpdateOperator;
  prefix: boolean;
  argument: SimpleAssignmentTarget;
}
export interface UnaryExpression {
  type: "UnaryExpression";
  operator: UnaryOperator;
  argument: Expression;
  prefix: true;
}
export interface BinaryExpression {
  type: "BinaryExpression";
  left: Expression;
  operator: BinaryOperator;
  right: Expression;
}
export interface PrivateInExpression {
  type: "BinaryExpression";
  left: PrivateIdentifier;
  operator: "in";
  right: Expression;
}
export interface LogicalExpression {
  type: "LogicalExpression";
  left: Expression;
  operator: LogicalOperator;
  right: Expression;
}
export interface ConditionalExpression {
  type: "ConditionalExpression";
  test: Expression;
  consequent: Expression;
  alternate: Expression;
}
export interface AssignmentExpression {
  type: "AssignmentExpression";
  operator: AssignmentOperator;
  left: AssignmentTarget;
  right: Expression;
}
export type AssignmentTarget = SimpleAssignmentTarget | AssignmentTargetPattern;
export type SimpleAssignmentTarget =
  | IdentifierReference
  | TSAsExpression
  | TSSatisfiesExpression
  | TSNonNullExpression
  | TSTypeAssertion
  | MemberExpression;
export type AssignmentTargetPattern = ArrayAssignmentTarget | ObjectAssignmentTarget;
export interface ArrayAssignmentTarget {
  type: "ArrayPattern";
  decorators: [];
  elements: Array<ArrayAssignmentTargetElement | AssignmentTargetRest>;
  optional: false;
  typeAnnotation: null;
}
export interface ObjectAssignmentTarget {
  type: "ObjectPattern";
  decorators: [];
  properties: Array<AssignmentTargetProperty | AssignmentTargetRest>;
  optional: false;
  typeAnnotation: null;
}
export interface AssignmentTargetRest {
  type: "RestElement";
  decorators: [];
  argument: AssignmentTarget;
  optional: false;
  typeAnnotation: null;
  value: null;
}
export type ArrayAssignmentTargetElement = null | AssignmentTargetMaybeDefault;
export type AssignmentTargetMaybeDefault = AssignmentTargetWithDefault | AssignmentTarget;
export interface AssignmentTargetWithDefault {
  type: "AssignmentPattern";
  decorators: [];
  left: AssignmentTarget;
  right: Expression;
  optional: false;
  typeAnnotation: null;
}
export type AssignmentTargetProperty =
  | AssignmentTargetPropertyIdentifier
  | AssignmentTargetPropertyProperty;
export interface AssignmentTargetPropertyIdentifier {
  type: "Property";
  kind: "init";
  key: IdentifierReference;
  value: IdentifierReference | AssignmentTargetWithDefault;
  method: false;
  shorthand: true;
  computed: false;
  optional: false;
}
export interface AssignmentTargetPropertyProperty {
  type: "Property";
  kind: "init";
  key: PropertyKey;
  value: AssignmentTargetMaybeDefault;
  method: false;
  shorthand: false;
  computed: boolean;
  optional: false;
}
export interface SequenceExpression {
  type: "SequenceExpression";
  expressions: Array<Expression>;
}
export interface Super {
  type: "Super";
}
export interface AwaitExpression {
  type: "AwaitExpression";
  argument: Expression;
}
export interface ChainExpression {
  type: "ChainExpression";
  expression: ChainElement;
}
export type ChainElement = CallExpression | TSNonNullExpression | MemberExpression;
export interface ParenthesizedExpression {
  type: "ParenthesizedExpression";
  expression: Expression;
}
export type Statement =
  | BlockStatement
  | BreakStatement
  | ContinueStatement
  | DebuggerStatement
  | DoWhileStatement
  | EmptyStatement
  | ExpressionStatement
  | ForInStatement
  | ForOfStatement
  | ForStatement
  | IfStatement
  | LabeledStatement
  | ReturnStatement
  | SwitchStatement
  | ThrowStatement
  | TryStatement
  | WhileStatement
  | WithStatement
  | Declaration
  | ModuleDeclaration;
export interface Directive {
  type: "ExpressionStatement";
  expression: StringLiteral;
  directive: string;
}
export interface Hashbang {
  type: "Hashbang";
  value: string;
}
export interface BlockStatement {
  type: "BlockStatement";
  body: Array<Statement>;
}
export type Declaration =
  | VariableDeclaration
  | FunctionDeclaration
  | TSDeclareFunction
  | ClassDeclaration
  | TSTypeAliasDeclaration
  | TSInterfaceDeclaration
  | TSEnumDeclaration
  | TSModuleDeclaration
  | TSGlobalDeclaration
  | TSImportEqualsDeclaration;
export interface VariableDeclaration {
  type: "VariableDeclaration";
  kind: VariableDeclarationKind;
  declarations: Array<VariableDeclarator>;
  declare: boolean;
}
export type VariableDeclarationKind = "var" | "let" | "const" | "using" | "await using";
export interface VariableDeclarator {
  type: "VariableDeclarator";
  id: BindingPattern;
  init: Expression | null;
  definite: boolean;
}
export interface EmptyStatement {
  type: "EmptyStatement";
}
export interface ExpressionStatement {
  type: "ExpressionStatement";
  expression: Expression;
  directive: string | null;
}
export interface IfStatement {
  type: "IfStatement";
  test: Expression;
  consequent: Statement;
  alternate: Statement | null;
}
export interface DoWhileStatement {
  type: "DoWhileStatement";
  body: Statement;
  test: Expression;
}
export interface WhileStatement {
  type: "WhileStatement";
  test: Expression;
  body: Statement;
}
export interface ForStatement {
  type: "ForStatement";
  init: ForStatementInit | null;
  test: Expression | null;
  update: Expression | null;
  body: Statement;
}
export type ForStatementInit = VariableDeclaration | Expression;
export interface ForInStatement {
  type: "ForInStatement";
  left: ForStatementLeft;
  right: Expression;
  body: Statement;
}
export type ForStatementLeft = VariableDeclaration | AssignmentTarget;
export interface ForOfStatement {
  type: "ForOfStatement";
  await: boolean;
  left: ForStatementLeft;
  right: Expression;
  body: Statement;
}
export interface ContinueStatement {
  type: "ContinueStatement";
  label: LabelIdentifier | null;
}
export interface BreakStatement {
  type: "BreakStatement";
  label: LabelIdentifier | null;
}
export interface ReturnStatement {
  type: "ReturnStatement";
  argument: Expression | null;
}
export interface WithStatement {
  type: "WithStatement";
  object: Expression;
  body: Statement;
}
export interface SwitchStatement {
  type: "SwitchStatement";
  discriminant: Expression;
  cases: Array<SwitchCase>;
}
export interface SwitchCase {
  type: "SwitchCase";
  test: Expression | null;
  consequent: Array<Statement>;
}
export interface LabeledStatement {
  type: "LabeledStatement";
  label: LabelIdentifier;
  body: Statement;
}
export interface ThrowStatement {
  type: "ThrowStatement";
  argument: Expression;
}
export interface TryStatement {
  type: "TryStatement";
  block: BlockStatement;
  handler: CatchClause | null;
  finalizer: BlockStatement | null;
}
export interface CatchClause {
  type: "CatchClause";
  param: BindingPattern | null;
  body: BlockStatement;
}
export interface DebuggerStatement {
  type: "DebuggerStatement";
}
export type BindingPattern = BindingIdentifier | ObjectPattern | ArrayPattern | AssignmentPattern;
export interface AssignmentPattern {
  type: "AssignmentPattern";
  decorators: Array<Decorator>;
  left: BindingPattern;
  right: Expression;
  optional: false;
  typeAnnotation: null;
}
export interface ObjectPattern {
  type: "ObjectPattern";
  decorators: Array<Decorator>;
  properties: Array<BindingProperty | BindingRestElement>;
  optional: boolean;
  typeAnnotation: TSTypeAnnotation | null;
}
export interface BindingProperty {
  type: "Property";
  kind: "init";
  key: PropertyKey;
  value: BindingPattern;
  method: false;
  shorthand: boolean;
  computed: boolean;
  optional: false;
}
export interface ArrayPattern {
  type: "ArrayPattern";
  decorators: Array<Decorator>;
  elements: Array<ArrayPatternElement | BindingRestElement>;
  optional: boolean;
  typeAnnotation: TSTypeAnnotation | null;
}
export type ArrayPatternElement = null | BindingPattern;
export interface BindingRestElement {
  type: "RestElement";
  decorators: [];
  argument: BindingPattern;
  optional: false;
  typeAnnotation: TSTypeAnnotation | null;
  value: null;
}
export interface FunctionDeclaration {
  type: "FunctionDeclaration";
  id: BindingIdentifier | null;
  generator: boolean;
  async: boolean;
  declare: boolean;
  typeParameters: TSTypeParameterDeclaration | null;
  params: Array<TSThisParameter | ParamPattern>;
  returnType: TSTypeAnnotation | null;
  body: FunctionBody | null;
  expression: false;
}
export interface FunctionExpression {
  type: "FunctionExpression";
  id: BindingIdentifier | null;
  generator: boolean;
  async: boolean;
  declare: boolean;
  typeParameters: TSTypeParameterDeclaration | null;
  params: Array<TSThisParameter | ParamPattern>;
  returnType: TSTypeAnnotation | null;
  body: FunctionBody | null;
  expression: false;
}
export interface TSDeclareFunction {
  type: "TSDeclareFunction";
  id: BindingIdentifier | null;
  generator: boolean;
  async: boolean;
  declare: boolean;
  typeParameters: TSTypeParameterDeclaration | null;
  params: Array<TSThisParameter | ParamPattern>;
  returnType: TSTypeAnnotation | null;
  body: FunctionBody | null;
  expression: false;
}
export interface TSEmptyBodyFunctionExpression {
  type: "TSEmptyBodyFunctionExpression";
  id: BindingIdentifier | null;
  generator: boolean;
  async: boolean;
  declare: boolean;
  typeParameters: TSTypeParameterDeclaration | null;
  params: Array<TSThisParameter | ParamPattern>;
  returnType: TSTypeAnnotation | null;
  body: FunctionBody | null;
  expression: false;
}
export type ParamPattern = FormalParameter | TSParameterProperty | FormalParameterRest;
export type FunctionType =
  | "FunctionDeclaration"
  | "FunctionExpression"
  | "TSDeclareFunction"
  | "TSEmptyBodyFunctionExpression";
export interface FormalParameterRest {
  type: "RestElement";
  argument: BindingPattern;
  decorators: Array<Decorator>;
  optional: boolean;
  typeAnnotation: TSTypeAnnotation | null;
  value: null;
}
export type FormalParameter = {
  decorators: Array<Decorator>;
} & BindingPattern;
export interface TSParameterProperty {
  type: "TSParameterProperty";
  accessibility: TSAccessibility | null;
  decorators: Array<Decorator>;
  override: boolean;
  parameter: FormalParameter;
  readonly: boolean;
  static: boolean;
}
export interface FunctionBody {
  type: "BlockStatement";
  body: Array<Directive | Statement>;
}
export interface ArrowFunctionExpression {
  type: "ArrowFunctionExpression";
  expression: boolean;
  async: boolean;
  typeParameters: TSTypeParameterDeclaration | null;
  params: ParamPattern[];
  returnType: TSTypeAnnotation | null;
  body: FunctionBody | Expression;
  id: null;
  generator: false;
}
export interface YieldExpression {
  type: "YieldExpression";
  delegate: boolean;
  argument: Expression | null;
}
export interface ClassDeclaration {
  type: "ClassDeclaration";
  decorators: Array<Decorator>;
  id: BindingIdentifier | null;
  typeParameters: TSTypeParameterDeclaration | null;
  superClass: Expression | null;
  superTypeArguments: TSTypeParameterInstantiation | null;
  implements: Array<TSClassImplements>;
  body: ClassBody;
  abstract: boolean;
  declare: boolean;
}
export interface ClassExpression {
  type: "ClassExpression";
  decorators: Array<Decorator>;
  id: BindingIdentifier | null;
  typeParameters: TSTypeParameterDeclaration | null;
  superClass: Expression | null;
  superTypeArguments: TSTypeParameterInstantiation | null;
  implements: Array<TSClassImplements>;
  body: ClassBody;
  abstract: boolean;
  declare: boolean;
}
export type ClassType = "ClassDeclaration" | "ClassExpression";
export interface ClassBody {
  type: "ClassBody";
  body: Array<ClassElement>;
}
export type ClassElement =
  | StaticBlock
  | MethodDefinition
  | TSAbstractMethodDefinition
  | PropertyDefinition
  | TSAbstractPropertyDefinition
  | AccessorProperty
  | TSAbstractAccessorProperty
  | TSIndexSignature;
export interface MethodDefinition {
  type: "MethodDefinition";
  decorators: Array<Decorator>;
  key: PropertyKey;
  value: FunctionExpression | TSEmptyBodyFunctionExpression;
  kind: MethodDefinitionKind;
  computed: boolean;
  static: boolean;
  override: boolean;
  optional: boolean;
  accessibility: TSAccessibility | null;
}
export interface TSAbstractMethodDefinition {
  type: "TSAbstractMethodDefinition";
  decorators: Array<Decorator>;
  key: PropertyKey;
  value: TSEmptyBodyFunctionExpression;
  kind: MethodDefinitionKind;
  computed: boolean;
  static: boolean;
  override: boolean;
  optional: boolean;
  accessibility: TSAccessibility | null;
}
export type MethodDefinitionType = "MethodDefinition" | "TSAbstractMethodDefinition";
export interface PropertyDefinition {
  type: "PropertyDefinition";
  decorators: Array<Decorator>;
  key: PropertyKey;
  typeAnnotation: TSTypeAnnotation | null;
  value: Expression | null;
  computed: boolean;
  static: boolean;
  declare: boolean;
  override: boolean;
  optional: boolean;
  definite: boolean;
  readonly: boolean;
  accessibility: TSAccessibility | null;
}
export interface TSAbstractPropertyDefinition {
  type: "TSAbstractPropertyDefinition";
  decorators: Array<Decorator>;
  key: PropertyKey;
  typeAnnotation: TSTypeAnnotation | null;
  value: Expression | null;
  computed: boolean;
  static: boolean;
  declare: boolean;
  override: boolean;
  optional: boolean;
  definite: boolean;
  readonly: boolean;
  accessibility: TSAccessibility | null;
}
export type PropertyDefinitionType = "PropertyDefinition" | "TSAbstractPropertyDefinition";
export type MethodDefinitionKind = "constructor" | "method" | "get" | "set";
export interface PrivateIdentifier {
  type: "PrivateIdentifier";
  name: string;
}
export interface StaticBlock {
  type: "StaticBlock";
  body: Array<Statement>;
}
export type ModuleDeclaration =
  | ImportDeclaration
  | ExportAllDeclaration
  | ExportDefaultDeclaration
  | ExportNamedDeclaration
  | TSExportAssignment
  | TSNamespaceExportDeclaration;
export type AccessorPropertyType = "AccessorProperty" | "TSAbstractAccessorProperty";
export interface AccessorProperty {
  type: "AccessorProperty";
  decorators: Array<Decorator>;
  key: PropertyKey;
  typeAnnotation: TSTypeAnnotation | null;
  value: Expression | null;
  computed: boolean;
  static: boolean;
  override: boolean;
  definite: boolean;
  accessibility: TSAccessibility | null;
  declare: false;
  optional: false;
  readonly: false;
}
export interface TSAbstractAccessorProperty {
  type: "TSAbstractAccessorProperty";
  decorators: Array<Decorator>;
  key: PropertyKey;
  typeAnnotation: TSTypeAnnotation | null;
  value: Expression | null;
  computed: boolean;
  static: boolean;
  override: boolean;
  definite: boolean;
  accessibility: TSAccessibility | null;
  declare: false;
  optional: false;
  readonly: false;
}
export interface ImportExpression {
  type: "ImportExpression";
  source: Expression;
  options: Expression | null;
  phase: ImportPhase | null;
}
export interface ImportDeclaration {
  type: "ImportDeclaration";
  specifiers: Array<ImportDeclarationSpecifier>;
  source: StringLiteral;
  phase: ImportPhase | null;
  attributes: Array<ImportAttribute>;
  importKind: ImportOrExportKind;
}
export type ImportPhase = "source" | "defer";
export type ImportDeclarationSpecifier =
  | ImportSpecifier
  | ImportDefaultSpecifier
  | ImportNamespaceSpecifier;
export interface ImportSpecifier {
  type: "ImportSpecifier";
  imported: ModuleExportName;
  local: BindingIdentifier;
  importKind: ImportOrExportKind;
}
export interface ImportDefaultSpecifier {
  type: "ImportDefaultSpecifier";
  local: BindingIdentifier;
}
export interface ImportNamespaceSpecifier {
  type: "ImportNamespaceSpecifier";
  local: BindingIdentifier;
}
export interface ImportAttribute {
  type: "ImportAttribute";
  key: ImportAttributeKey;
  value: StringLiteral;
}
export type ImportAttributeKey = IdentifierName | StringLiteral;
export interface ExportNamedDeclaration {
  type: "ExportNamedDeclaration";
  declaration: Declaration | null;
  specifiers: Array<ExportSpecifier>;
  source: StringLiteral | null;
  exportKind: ImportOrExportKind;
  attributes: Array<ImportAttribute>;
}
export interface ExportDefaultDeclaration {
  type: "ExportDefaultDeclaration";
  declaration: ExportDefaultDeclarationKind;
  exportKind: "value";
}
export interface ExportAllDeclaration {
  type: "ExportAllDeclaration";
  exported: ModuleExportName | null;
  source: StringLiteral;
  attributes: Array<ImportAttribute>;
  exportKind: ImportOrExportKind;
}
export interface ExportSpecifier {
  type: "ExportSpecifier";
  local: ModuleExportName;
  exported: ModuleExportName;
  exportKind: ImportOrExportKind;
}
export type ExportDefaultDeclarationKind =
  | FunctionDeclaration
  | TSDeclareFunction
  | ClassDeclaration
  | TSInterfaceDeclaration
  | Expression;
export type ModuleExportName = IdentifierName | IdentifierReference | StringLiteral;
export interface V8IntrinsicExpression {
  type: "V8IntrinsicExpression";
  name: IdentifierName;
  arguments: Array<Argument>;
}
export interface BooleanLiteral {
  type: "Literal";
  value: boolean;
  raw: string | null;
}
export interface NullLiteral {
  type: "Literal";
  value: null;
  raw: "null" | null;
}
export interface NumericLiteral {
  type: "Literal";
  value: number;
  raw: string | null;
}
export interface StringLiteral {
  type: "Literal";
  value: string;
  raw: string | null;
}
export interface BigIntLiteral {
  type: "Literal";
  value: bigint;
  raw: string | null;
  bigint: string;
}
export interface RegExpLiteral {
  type: "Literal";
  value: RegExp | null;
  raw: string | null;
  regex: {
    pattern: string;
    flags: string;
  };
}
export interface JSXElement {
  type: "JSXElement";
  openingElement: JSXOpeningElement;
  children: Array<JSXChild>;
  closingElement: JSXClosingElement | null;
}
export interface JSXOpeningElement {
  type: "JSXOpeningElement";
  name: JSXElementName;
  typeArguments: TSTypeParameterInstantiation | null;
  attributes: Array<JSXAttributeItem>;
  selfClosing: boolean;
}
export interface JSXClosingElement {
  type: "JSXClosingElement";
  name: JSXElementName;
}
export interface JSXFragment {
  type: "JSXFragment";
  openingFragment: JSXOpeningFragment;
  children: Array<JSXChild>;
  closingFragment: JSXClosingFragment;
}
export interface JSXOpeningFragment {
  type: "JSXOpeningFragment";
}
export interface JSXClosingFragment {
  type: "JSXClosingFragment";
}
export type JSXElementName = JSXIdentifier | JSXNamespacedName | JSXMemberExpression;
export interface JSXNamespacedName {
  type: "JSXNamespacedName";
  namespace: JSXIdentifier;
  name: JSXIdentifier;
}
export interface JSXMemberExpression {
  type: "JSXMemberExpression";
  object: JSXMemberExpressionObject;
  property: JSXIdentifier;
}
export type JSXMemberExpressionObject = JSXIdentifier | JSXMemberExpression;
export interface JSXExpressionContainer {
  type: "JSXExpressionContainer";
  expression: JSXExpression;
}
export type JSXExpression = JSXEmptyExpression | Expression;
export interface JSXEmptyExpression {
  type: "JSXEmptyExpression";
}
export type JSXAttributeItem = JSXAttribute | JSXSpreadAttribute;
export interface JSXAttribute {
  type: "JSXAttribute";
  name: JSXAttributeName;
  value: JSXAttributeValue | null;
}
export interface JSXSpreadAttribute {
  type: "JSXSpreadAttribute";
  argument: Expression;
}
export type JSXAttributeName = JSXIdentifier | JSXNamespacedName;
export type JSXAttributeValue = StringLiteral | JSXExpressionContainer | JSXElement | JSXFragment;
export interface JSXIdentifier {
  type: "JSXIdentifier";
  name: string;
}
export type JSXChild = JSXText | JSXElement | JSXFragment | JSXExpressionContainer | JSXSpreadChild;
export interface JSXSpreadChild {
  type: "JSXSpreadChild";
  expression: Expression;
}
export interface JSXText {
  type: "JSXText";
  value: string;
  raw: string | null;
}
export interface TSThisParameter {
  type: "Identifier";
  decorators: [];
  name: "this";
  optional: false;
  typeAnnotation: TSTypeAnnotation | null;
}
export interface TSEnumDeclaration {
  type: "TSEnumDeclaration";
  id: BindingIdentifier;
  body: TSEnumBody;
  const: boolean;
  declare: boolean;
}
export interface TSEnumBody {
  type: "TSEnumBody";
  members: Array<TSEnumMember>;
}
export interface TSEnumMember {
  type: "TSEnumMember";
  id: TSEnumMemberName;
  initializer: Expression | null;
  computed: boolean;
}
export type TSEnumMemberName = IdentifierName | StringLiteral | TemplateLiteral;
export interface TSTypeAnnotation {
  type: "TSTypeAnnotation";
  typeAnnotation: TSType;
}
export interface TSLiteralType {
  type: "TSLiteralType";
  literal: TSLiteral;
}
export type TSLiteral =
  | BooleanLiteral
  | NumericLiteral
  | BigIntLiteral
  | StringLiteral
  | TemplateLiteral
  | UnaryExpression;
export type TSType =
  | TSAnyKeyword
  | TSBigIntKeyword
  | TSBooleanKeyword
  | TSIntrinsicKeyword
  | TSNeverKeyword
  | TSNullKeyword
  | TSNumberKeyword
  | TSObjectKeyword
  | TSStringKeyword
  | TSSymbolKeyword
  | TSUndefinedKeyword
  | TSUnknownKeyword
  | TSVoidKeyword
  | TSArrayType
  | TSConditionalType
  | TSConstructorType
  | TSFunctionType
  | TSImportType
  | TSIndexedAccessType
  | TSInferType
  | TSIntersectionType
  | TSLiteralType
  | TSMappedType
  | TSNamedTupleMember
  | TSTemplateLiteralType
  | TSThisType
  | TSTupleType
  | TSTypeLiteral
  | TSTypeOperator
  | TSTypePredicate
  | TSTypeQuery
  | TSTypeReference
  | TSUnionType
  | TSParenthesizedType
  | JSDocNullableType
  | JSDocNonNullableType
  | JSDocUnknownType;
export interface TSConditionalType {
  type: "TSConditionalType";
  checkType: TSType;
  extendsType: TSType;
  trueType: TSType;
  falseType: TSType;
}
export interface TSUnionType {
  type: "TSUnionType";
  types: Array<TSType>;
}
export interface TSIntersectionType {
  type: "TSIntersectionType";
  types: Array<TSType>;
}
export interface TSParenthesizedType {
  type: "TSParenthesizedType";
  typeAnnotation: TSType;
}
export interface TSTypeOperator {
  type: "TSTypeOperator";
  operator: TSTypeOperatorOperator;
  typeAnnotation: TSType;
}
export type TSTypeOperatorOperator = "keyof" | "unique" | "readonly";
export interface TSArrayType {
  type: "TSArrayType";
  elementType: TSType;
}
export interface TSIndexedAccessType {
  type: "TSIndexedAccessType";
  objectType: TSType;
  indexType: TSType;
}
export interface TSTupleType {
  type: "TSTupleType";
  elementTypes: Array<TSTupleElement>;
}
export interface TSNamedTupleMember {
  type: "TSNamedTupleMember";
  label: IdentifierName;
  elementType: TSTupleElement;
  optional: boolean;
}
export interface TSOptionalType {
  type: "TSOptionalType";
  typeAnnotation: TSType;
}
export interface TSRestType {
  type: "TSRestType";
  typeAnnotation: TSType;
}
export type TSTupleElement = TSOptionalType | TSRestType | TSType;
export interface TSAnyKeyword {
  type: "TSAnyKeyword";
}
export interface TSStringKeyword {
  type: "TSStringKeyword";
}
export interface TSBooleanKeyword {
  type: "TSBooleanKeyword";
}
export interface TSNumberKeyword {
  type: "TSNumberKeyword";
}
export interface TSNeverKeyword {
  type: "TSNeverKeyword";
}
export interface TSIntrinsicKeyword {
  type: "TSIntrinsicKeyword";
}
export interface TSUnknownKeyword {
  type: "TSUnknownKeyword";
}
export interface TSNullKeyword {
  type: "TSNullKeyword";
}
export interface TSUndefinedKeyword {
  type: "TSUndefinedKeyword";
}
export interface TSVoidKeyword {
  type: "TSVoidKeyword";
}
export interface TSSymbolKeyword {
  type: "TSSymbolKeyword";
}
export interface TSThisType {
  type: "TSThisType";
}
export interface TSObjectKeyword {
  type: "TSObjectKeyword";
}
export interface TSBigIntKeyword {
  type: "TSBigIntKeyword";
}
export interface TSTypeReference {
  type: "TSTypeReference";
  typeName: TSTypeName;
  typeArguments: TSTypeParameterInstantiation | null;
}
export type TSTypeName = IdentifierReference | TSQualifiedName | ThisExpression;
export interface TSQualifiedName {
  type: "TSQualifiedName";
  left: TSTypeName;
  right: IdentifierName;
}
export interface TSTypeParameterInstantiation {
  type: "TSTypeParameterInstantiation";
  params: Array<TSType>;
}
export interface TSTypeParameter {
  type: "TSTypeParameter";
  name: BindingIdentifier;
  constraint: TSType | null;
  default: TSType | null;
  in: boolean;
  out: boolean;
  const: boolean;
}
export interface TSTypeParameterDeclaration {
  type: "TSTypeParameterDeclaration";
  params: Array<TSTypeParameter>;
}
export interface TSTypeAliasDeclaration {
  type: "TSTypeAliasDeclaration";
  id: BindingIdentifier;
  typeParameters: TSTypeParameterDeclaration | null;
  typeAnnotation: TSType;
  declare: boolean;
}
export type TSAccessibility = "private" | "protected" | "public";
export interface TSClassImplements {
  type: "TSClassImplements";
  expression: IdentifierReference | ThisExpression | MemberExpression;
  typeArguments: TSTypeParameterInstantiation | null;
}
export interface TSInterfaceDeclaration {
  type: "TSInterfaceDeclaration";
  id: BindingIdentifier;
  typeParameters: TSTypeParameterDeclaration | null;
  extends: Array<TSInterfaceHeritage>;
  body: TSInterfaceBody;
  declare: boolean;
}
export interface TSInterfaceBody {
  type: "TSInterfaceBody";
  body: Array<TSSignature>;
}
export interface TSPropertySignature {
  type: "TSPropertySignature";
  computed: boolean;
  optional: boolean;
  readonly: boolean;
  key: PropertyKey;
  typeAnnotation: TSTypeAnnotation | null;
  accessibility: null;
  static: false;
}
export type TSSignature =
  | TSIndexSignature
  | TSPropertySignature
  | TSCallSignatureDeclaration
  | TSConstructSignatureDeclaration
  | TSMethodSignature;
export interface TSIndexSignature {
  type: "TSIndexSignature";
  parameters: Array<TSIndexSignatureName>;
  typeAnnotation: TSTypeAnnotation;
  readonly: boolean;
  static: boolean;
  accessibility: null;
}
export interface TSCallSignatureDeclaration {
  type: "TSCallSignatureDeclaration";
  typeParameters: TSTypeParameterDeclaration | null;
  params: Array<TSThisParameter | ParamPattern>;
  returnType: TSTypeAnnotation | null;
}
export type TSMethodSignatureKind = "method" | "get" | "set";
export interface TSMethodSignature {
  type: "TSMethodSignature";
  key: PropertyKey;
  computed: boolean;
  optional: boolean;
  kind: TSMethodSignatureKind;
  typeParameters: TSTypeParameterDeclaration | null;
  params: Array<TSThisParameter | ParamPattern>;
  returnType: TSTypeAnnotation | null;
  accessibility: null;
  readonly: false;
  static: false;
}
export interface TSConstructSignatureDeclaration {
  type: "TSConstructSignatureDeclaration";
  typeParameters: TSTypeParameterDeclaration | null;
  params: ParamPattern[];
  returnType: TSTypeAnnotation | null;
}
export interface TSIndexSignatureName {
  type: "Identifier";
  decorators: [];
  name: string;
  optional: false;
  typeAnnotation: TSTypeAnnotation;
}
export interface TSInterfaceHeritage {
  type: "TSInterfaceHeritage";
  expression: Expression;
  typeArguments: TSTypeParameterInstantiation | null;
}
export interface TSTypePredicate {
  type: "TSTypePredicate";
  parameterName: TSTypePredicateName;
  asserts: boolean;
  typeAnnotation: TSTypeAnnotation | null;
}
export type TSTypePredicateName = IdentifierName | TSThisType;
export type TSModuleDeclarationKind = "module" | "namespace";
export interface TSModuleDeclaration {
  type: "TSModuleDeclaration";
  id: BindingIdentifier | StringLiteral | TSQualifiedName;
  body?: TSModuleBlock;
  attributes?: Array<ImportAttribute>;
  kind: TSModuleDeclarationKind;
  declare: boolean;
  global: false;
}
export interface TSGlobalDeclaration {
  type: "TSModuleDeclaration";
  id: IdentifierName;
  body: TSModuleBlock;
  kind: "global";
  declare: boolean;
  global: true;
}
export interface TSModuleBlock {
  type: "TSModuleBlock";
  body: Array<Directive | Statement>;
}
export interface TSTypeLiteral {
  type: "TSTypeLiteral";
  members: Array<TSSignature>;
}
export interface TSInferType {
  type: "TSInferType";
  typeParameter: TSTypeParameter;
}
export interface TSTypeQuery {
  type: "TSTypeQuery";
  exprName: TSTypeQueryExprName;
  typeArguments: TSTypeParameterInstantiation | null;
}
export type TSTypeQueryExprName = TSImportType | TSTypeName;
export interface TSImportType {
  type: "TSImportType";
  source: StringLiteral;
  options: ObjectExpression | null;
  qualifier: TSImportTypeQualifier | null;
  typeArguments: TSTypeParameterInstantiation | null;
}
export type TSImportTypeQualifier = IdentifierName | TSImportTypeQualifiedName;
export interface TSImportTypeQualifiedName {
  type: "TSQualifiedName";
  left: TSImportTypeQualifier;
  right: IdentifierName;
}
export interface TSFunctionType {
  type: "TSFunctionType";
  typeParameters: TSTypeParameterDeclaration | null;
  params: Array<TSThisParameter | ParamPattern>;
  returnType: TSTypeAnnotation;
}
export interface TSConstructorType {
  type: "TSConstructorType";
  abstract: boolean;
  typeParameters: TSTypeParameterDeclaration | null;
  params: ParamPattern[];
  returnType: TSTypeAnnotation;
}
export interface TSMappedType {
  type: "TSMappedType";
  key: BindingIdentifier;
  constraint: TSType;
  nameType: TSType | null;
  typeAnnotation: TSType | null;
  optional: TSMappedTypeModifierOperator | false;
  readonly: TSMappedTypeModifierOperator | null;
}
export type TSMappedTypeModifierOperator = true | "+" | "-";
export interface TSTemplateLiteralType {
  type: "TSTemplateLiteralType";
  quasis: Array<TemplateElement>;
  types: Array<TSType>;
}
export interface TSAsExpression {
  type: "TSAsExpression";
  expression: Expression;
  typeAnnotation: TSType;
}
export interface TSSatisfiesExpression {
  type: "TSSatisfiesExpression";
  expression: Expression;
  typeAnnotation: TSType;
}
export interface TSTypeAssertion {
  type: "TSTypeAssertion";
  typeAnnotation: TSType;
  expression: Expression;
}
export interface TSImportEqualsDeclaration {
  type: "TSImportEqualsDeclaration";
  id: BindingIdentifier;
  moduleReference: TSModuleReference;
  importKind: ImportOrExportKind;
}
export type TSModuleReference = TSExternalModuleReference | IdentifierReference | TSQualifiedName;
export interface TSExternalModuleReference {
  type: "TSExternalModuleReference";
  expression: StringLiteral;
}
export interface TSNonNullExpression {
  type: "TSNonNullExpression";
  expression: Expression;
}
export interface Decorator {
  type: "Decorator";
  expression: Expression;
}
export interface TSExportAssignment {
  type: "TSExportAssignment";
  expression: Expression;
}
export interface TSNamespaceExportDeclaration {
  type: "TSNamespaceExportDeclaration";
  id: IdentifierName;
}
export interface TSInstantiationExpression {
  type: "TSInstantiationExpression";
  expression: Expression;
  typeArguments: TSTypeParameterInstantiation;
}
export type ImportOrExportKind = "value" | "type";
export interface JSDocNullableType {
  type: "TSJSDocNullableType";
  typeAnnotation: TSType;
  postfix: boolean;
}
export interface JSDocNonNullableType {
  type: "TSJSDocNonNullableType";
  typeAnnotation: TSType;
  postfix: boolean;
}
export interface JSDocUnknownType {
  type: "TSJSDocUnknownType";
}
export type ModuleKind = "script" | "module" | "commonjs";
export type AssignmentOperator =
  | "="
  | "+="
  | "-="
  | "*="
  | "/="
  | "%="
  | "**="
  | "<<="
  | ">>="
  | ">>>="
  | "|="
  | "^="
  | "&="
  | "||="
  | "&&="
  | "??=";
export type BinaryOperator =
  | "=="
  | "!="
  | "==="
  | "!=="
  | "<"
  | "<="
  | ">"
  | ">="
  | "+"
  | "-"
  | "*"
  | "/"
  | "%"
  | "**"
  | "<<"
  | ">>"
  | ">>>"
  | "|"
  | "^"
  | "&"
  | "in"
  | "instanceof";
export type LogicalOperator = "||" | "&&" | "??";
export type UnaryOperator = "+" | "-" | "!" | "~" | "typeof" | "void" | "delete";
export type UpdateOperator = "++" | "--";
export type Node =
  | Program
  | IdentifierName
  | IdentifierReference
  | BindingIdentifier
  | LabelIdentifier
  | ThisExpression
  | ArrayExpression
  | ObjectExpression
  | ObjectProperty
  | ObjectMethodProperty
  | TemplateLiteral
  | TaggedTemplateExpression
  | TemplateElement
  | ComputedMemberExpression
  | StaticMemberExpression
  | PrivateFieldExpression
  | CallExpression
  | NewExpression
  | MetaProperty
  | SpreadElement
  | UpdateExpression
  | UnaryExpression
  | BinaryExpression
  | PrivateInExpression
  | LogicalExpression
  | ConditionalExpression
  | AssignmentExpression
  | ArrayAssignmentTarget
  | ObjectAssignmentTarget
  | AssignmentTargetRest
  | AssignmentTargetWithDefault
  | AssignmentTargetPropertyIdentifier
  | AssignmentTargetPropertyProperty
  | SequenceExpression
  | Super
  | AwaitExpression
  | ChainExpression
  | ParenthesizedExpression
  | Directive
  | Hashbang
  | BlockStatement
  | VariableDeclaration
  | VariableDeclarator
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
  | SwitchCase
  | LabeledStatement
  | ThrowStatement
  | TryStatement
  | CatchClause
  | DebuggerStatement
  | AssignmentPattern
  | ObjectPattern
  | BindingProperty
  | ArrayPattern
  | BindingRestElement
  | FunctionDeclaration
  | FunctionExpression
  | TSDeclareFunction
  | TSEmptyBodyFunctionExpression
  | FunctionBody
  | ArrowFunctionExpression
  | YieldExpression
  | ClassDeclaration
  | ClassExpression
  | ClassBody
  | MethodDefinition
  | TSAbstractMethodDefinition
  | PropertyDefinition
  | TSAbstractPropertyDefinition
  | PrivateIdentifier
  | StaticBlock
  | AccessorProperty
  | TSAbstractAccessorProperty
  | ImportExpression
  | ImportDeclaration
  | ImportSpecifier
  | ImportDefaultSpecifier
  | ImportNamespaceSpecifier
  | ImportAttribute
  | ExportNamedDeclaration
  | ExportDefaultDeclaration
  | ExportAllDeclaration
  | ExportSpecifier
  | V8IntrinsicExpression
  | BooleanLiteral
  | NullLiteral
  | NumericLiteral
  | StringLiteral
  | BigIntLiteral
  | RegExpLiteral
  | JSXElement
  | JSXOpeningElement
  | JSXClosingElement
  | JSXFragment
  | JSXOpeningFragment
  | JSXClosingFragment
  | JSXNamespacedName
  | JSXMemberExpression
  | JSXExpressionContainer
  | JSXEmptyExpression
  | JSXAttribute
  | JSXSpreadAttribute
  | JSXIdentifier
  | JSXSpreadChild
  | JSXText
  | TSThisParameter
  | TSEnumDeclaration
  | TSEnumBody
  | TSEnumMember
  | TSTypeAnnotation
  | TSLiteralType
  | TSConditionalType
  | TSUnionType
  | TSIntersectionType
  | TSParenthesizedType
  | TSTypeOperator
  | TSArrayType
  | TSIndexedAccessType
  | TSTupleType
  | TSNamedTupleMember
  | TSOptionalType
  | TSRestType
  | TSAnyKeyword
  | TSStringKeyword
  | TSBooleanKeyword
  | TSNumberKeyword
  | TSNeverKeyword
  | TSIntrinsicKeyword
  | TSUnknownKeyword
  | TSNullKeyword
  | TSUndefinedKeyword
  | TSVoidKeyword
  | TSSymbolKeyword
  | TSThisType
  | TSObjectKeyword
  | TSBigIntKeyword
  | TSTypeReference
  | TSQualifiedName
  | TSTypeParameterInstantiation
  | TSTypeParameter
  | TSTypeParameterDeclaration
  | TSTypeAliasDeclaration
  | TSClassImplements
  | TSInterfaceDeclaration
  | TSInterfaceBody
  | TSPropertySignature
  | TSIndexSignature
  | TSCallSignatureDeclaration
  | TSMethodSignature
  | TSConstructSignatureDeclaration
  | TSIndexSignatureName
  | TSInterfaceHeritage
  | TSTypePredicate
  | TSModuleDeclaration
  | TSGlobalDeclaration
  | TSModuleBlock
  | TSTypeLiteral
  | TSInferType
  | TSTypeQuery
  | TSImportType
  | TSImportTypeQualifiedName
  | TSFunctionType
  | TSConstructorType
  | TSMappedType
  | TSTemplateLiteralType
  | TSAsExpression
  | TSSatisfiesExpression
  | TSTypeAssertion
  | TSImportEqualsDeclaration
  | TSExternalModuleReference
  | TSNonNullExpression
  | Decorator
  | TSExportAssignment
  | TSNamespaceExportDeclaration
  | TSInstantiationExpression
  | JSDocNullableType
  | JSDocNonNullableType
  | JSDocUnknownType
  | ParamPattern;
