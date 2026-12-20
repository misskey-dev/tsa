import type { Library } from "@misskey-dev/tsa-runtime";
import type ts from "typescript";

type Accessor = ts.GetAccessorDeclaration | ts.SetAccessorDeclaration;

type Method = ts.MethodDeclaration | Accessor;

type Exported =
  | ts.ClassDeclaration
  | ts.EnumDeclaration
  | ts.FunctionDeclaration
  | ts.ImportEqualsDeclaration
  | ts.InterfaceDeclaration
  | ts.ModuleDeclaration
  | ts.TypeAliasDeclaration
  | ts.VariableStatement;

type Typed = ts.ParameterDeclaration | ts.VariableDeclaration;

type Chain =
  | ts.CallExpression
  | ts.ElementAccessExpression
  | ts.NonNullExpression
  | ts.PropertyAccessExpression;

type Binding = ts.BindingElement | ts.BindingName | Typed;

export interface TypeScript extends Library {
  readonly Program: ts.SourceFile;
  readonly IdentifierName: ts.Identifier;
  readonly IdentifierReference: ts.Identifier;
  readonly BindingIdentifier: ts.Identifier | Typed;
  readonly LabelIdentifier: ts.Identifier;
  readonly ThisExpression: ts.Identifier | ts.ThisExpression;
  readonly ArrayExpression: ts.ArrayLiteralExpression;
  readonly ObjectExpression: ts.ObjectLiteralExpression;
  readonly ObjectProperty: ts.PropertyAssignment | ts.ShorthandPropertyAssignment;
  readonly ObjectMethodProperty: Method;
  readonly TemplateLiteral: ts.NoSubstitutionTemplateLiteral | ts.TemplateExpression;
  readonly TaggedTemplateExpression: ts.TaggedTemplateExpression;
  readonly TemplateElement: ts.TemplateLiteralToken;
  readonly ComputedMemberExpression: ts.ElementAccessExpression;
  readonly StaticMemberExpression: ts.PropertyAccessExpression;
  readonly PrivateFieldExpression: ts.PropertyAccessExpression;
  readonly CallExpression: ts.CallExpression;
  readonly NewExpression: ts.NewExpression;
  readonly MetaProperty: ts.MetaProperty;
  readonly SpreadElement: ts.SpreadAssignment | ts.SpreadElement;
  readonly UpdateExpression: ts.PostfixUnaryExpression | ts.PrefixUnaryExpression;
  readonly UnaryExpression:
    | ts.DeleteExpression
    | ts.PrefixUnaryExpression
    | ts.TypeOfExpression
    | ts.VoidExpression;
  readonly BinaryExpression: ts.BinaryExpression;
  readonly PrivateInExpression: ts.BinaryExpression;
  readonly LogicalExpression: ts.BinaryExpression;
  readonly ConditionalExpression: ts.ConditionalExpression;
  readonly AssignmentExpression: ts.BinaryExpression;
  readonly ArrayAssignmentTarget: ts.ArrayLiteralExpression;
  readonly ObjectAssignmentTarget: ts.ObjectLiteralExpression;
  readonly AssignmentTargetRest: ts.SpreadAssignment | ts.SpreadElement;
  readonly AssignmentTargetWithDefault: ts.BinaryExpression | ts.ShorthandPropertyAssignment;
  readonly AssignmentTargetPropertyIdentifier: ts.ShorthandPropertyAssignment;
  readonly AssignmentTargetPropertyProperty: ts.PropertyAssignment;
  readonly SequenceExpression: ts.BinaryExpression;
  readonly Super: ts.SuperExpression;
  readonly AwaitExpression: ts.AwaitExpression;
  readonly ChainExpression: Chain;
  readonly ParenthesizedExpression: ts.ParenthesizedExpression;
  readonly Directive: ts.ExpressionStatement;
  readonly Hashbang: ts.SourceFile;
  readonly BlockStatement: ts.Block;
  readonly VariableDeclaration: ts.VariableDeclarationList | ts.VariableStatement;
  readonly VariableDeclarator: ts.VariableDeclaration;
  readonly EmptyStatement: ts.EmptyStatement;
  readonly ExpressionStatement: ts.ExpressionStatement;
  readonly IfStatement: ts.IfStatement;
  readonly DoWhileStatement: ts.DoStatement;
  readonly WhileStatement: ts.WhileStatement;
  readonly ForStatement: ts.ForStatement;
  readonly ForInStatement: ts.ForInStatement;
  readonly ForOfStatement: ts.ForOfStatement;
  readonly ContinueStatement: ts.ContinueStatement;
  readonly BreakStatement: ts.BreakStatement;
  readonly ReturnStatement: ts.ReturnStatement;
  readonly WithStatement: ts.WithStatement;
  readonly SwitchStatement: ts.SwitchStatement;
  readonly SwitchCase: ts.CaseOrDefaultClause;
  readonly LabeledStatement: ts.LabeledStatement;
  readonly ThrowStatement: ts.ThrowStatement;
  readonly TryStatement: ts.TryStatement;
  readonly CatchClause: ts.CatchClause;
  readonly DebuggerStatement: ts.DebuggerStatement;
  readonly AssignmentPattern: ts.BindingElement | ts.ParameterDeclaration;
  readonly ObjectPattern: ts.ObjectBindingPattern | Typed;
  readonly BindingProperty: ts.BindingElement;
  readonly ArrayPattern: ts.ArrayBindingPattern | Typed;
  readonly BindingRestElement: ts.BindingElement;
  readonly FunctionDeclaration: ts.FunctionDeclaration;
  readonly FunctionExpression: ts.ConstructorDeclaration | ts.FunctionExpression | Method;
  readonly TSDeclareFunction: ts.FunctionDeclaration;
  readonly TSEmptyBodyFunctionExpression: ts.ConstructorDeclaration | Method;
  readonly FormalParameterRest: ts.ParameterDeclaration;
  readonly TSParameterProperty: ts.ParameterDeclaration;
  readonly FunctionBody: ts.Block;
  readonly ArrowFunctionExpression: ts.ArrowFunction;
  readonly YieldExpression: ts.YieldExpression;
  readonly ClassDeclaration: ts.ClassDeclaration;
  readonly ClassExpression: ts.ClassExpression;
  readonly ClassBody: ts.NodeArray<ts.ClassElement>;
  readonly MethodDefinition: ts.ConstructorDeclaration | Method;
  readonly TSAbstractMethodDefinition: Method;
  readonly PropertyDefinition: ts.PropertyDeclaration;
  readonly TSAbstractPropertyDefinition: ts.PropertyDeclaration;
  readonly PrivateIdentifier: ts.PrivateIdentifier;
  readonly StaticBlock: ts.ClassStaticBlockDeclaration;
  readonly AccessorProperty: ts.PropertyDeclaration;
  readonly TSAbstractAccessorProperty: ts.PropertyDeclaration;
  readonly ImportExpression: ts.CallExpression;
  readonly ImportDeclaration: ts.ImportDeclaration;
  readonly ImportSpecifier: ts.ImportSpecifier;
  readonly ImportDefaultSpecifier: ts.ImportClause;
  readonly ImportNamespaceSpecifier: ts.NamespaceImport;
  readonly ImportAttribute: ts.ImportAttribute;
  readonly ExportNamedDeclaration: Exported | ts.ExportDeclaration;
  readonly ExportDefaultDeclaration:
    | ts.ClassDeclaration
    | ts.ExportAssignment
    | ts.FunctionDeclaration
    | ts.InterfaceDeclaration;
  readonly ExportAllDeclaration: ts.ExportDeclaration;
  readonly ExportSpecifier: ts.ExportSpecifier;
  readonly V8IntrinsicExpression: never;
  readonly BooleanLiteral: ts.BooleanLiteral;
  readonly NullLiteral: ts.NullLiteral;
  readonly NumericLiteral: ts.NumericLiteral;
  readonly StringLiteral: ts.StringLiteral;
  readonly BigIntLiteral: ts.BigIntLiteral;
  readonly RegExpLiteral: ts.RegularExpressionLiteral;
  readonly JSXElement: ts.JsxElement | ts.JsxSelfClosingElement;
  readonly JSXOpeningElement: ts.JsxOpeningElement | ts.JsxSelfClosingElement;
  readonly JSXClosingElement: ts.JsxClosingElement;
  readonly JSXFragment: ts.JsxFragment;
  readonly JSXOpeningFragment: ts.JsxOpeningFragment;
  readonly JSXClosingFragment: ts.JsxClosingFragment;
  readonly JSXNamespacedName: ts.JsxNamespacedName;
  readonly JSXMemberExpression: ts.PropertyAccessExpression;
  readonly JSXExpressionContainer: ts.JsxExpression;
  readonly JSXEmptyExpression: ts.JsxExpression;
  readonly JSXAttribute: ts.JsxAttribute;
  readonly JSXSpreadAttribute: ts.JsxSpreadAttribute;
  readonly JSXIdentifier: ts.Identifier | ts.ThisExpression;
  readonly JSXSpreadChild: ts.JsxExpression;
  readonly JSXText: ts.JsxText;
  readonly TSThisParameter: ts.ParameterDeclaration;
  readonly TSEnumDeclaration: ts.EnumDeclaration;
  readonly TSEnumBody: ts.NodeArray<ts.EnumMember>;
  readonly TSEnumMember: ts.EnumMember;
  readonly TSTypeAnnotation: ts.TypeNode;
  readonly TSLiteralType: ts.LiteralTypeNode;
  readonly TSConditionalType: ts.ConditionalTypeNode;
  readonly TSUnionType: ts.UnionTypeNode;
  readonly TSIntersectionType: ts.IntersectionTypeNode;
  readonly TSParenthesizedType: ts.ParenthesizedTypeNode;
  readonly TSTypeOperator: ts.TypeOperatorNode;
  readonly TSArrayType: ts.ArrayTypeNode;
  readonly TSIndexedAccessType: ts.IndexedAccessTypeNode;
  readonly TSTupleType: ts.TupleTypeNode;
  readonly TSNamedTupleMember: ts.NamedTupleMember;
  readonly TSOptionalType: ts.OptionalTypeNode;
  readonly TSRestType: ts.NamedTupleMember | ts.RestTypeNode;
  readonly TSAnyKeyword: ts.KeywordTypeNode<ts.SyntaxKind.AnyKeyword>;
  readonly TSStringKeyword: ts.KeywordTypeNode<ts.SyntaxKind.StringKeyword>;
  readonly TSBooleanKeyword: ts.KeywordTypeNode<ts.SyntaxKind.BooleanKeyword>;
  readonly TSNumberKeyword: ts.KeywordTypeNode<ts.SyntaxKind.NumberKeyword>;
  readonly TSNeverKeyword: ts.KeywordTypeNode<ts.SyntaxKind.NeverKeyword>;
  readonly TSIntrinsicKeyword: ts.KeywordTypeNode<ts.SyntaxKind.IntrinsicKeyword>;
  readonly TSUnknownKeyword: ts.KeywordTypeNode<ts.SyntaxKind.UnknownKeyword>;
  readonly TSNullKeyword: ts.LiteralTypeNode;
  readonly TSUndefinedKeyword: ts.KeywordTypeNode<ts.SyntaxKind.UndefinedKeyword>;
  readonly TSVoidKeyword: ts.KeywordTypeNode<ts.SyntaxKind.VoidKeyword>;
  readonly TSSymbolKeyword: ts.KeywordTypeNode<ts.SyntaxKind.SymbolKeyword>;
  readonly TSThisType: ts.ThisTypeNode;
  readonly TSObjectKeyword: ts.KeywordTypeNode<ts.SyntaxKind.ObjectKeyword>;
  readonly TSBigIntKeyword: ts.KeywordTypeNode<ts.SyntaxKind.BigIntKeyword>;
  readonly TSTypeReference: ts.TypeReferenceNode;
  readonly TSQualifiedName: ts.QualifiedName;
  readonly TSTypeParameterInstantiation: ts.NodeArray<ts.TypeNode>;
  readonly TSTypeParameter: ts.TypeParameterDeclaration;
  readonly TSTypeParameterDeclaration: ts.NodeArray<ts.TypeParameterDeclaration>;
  readonly TSTypeAliasDeclaration: ts.TypeAliasDeclaration;
  readonly TSClassImplements: ts.ExpressionWithTypeArguments;
  readonly TSInterfaceDeclaration: ts.InterfaceDeclaration;
  readonly TSInterfaceBody: ts.NodeArray<ts.TypeElement>;
  readonly TSPropertySignature: ts.PropertySignature;
  readonly TSIndexSignature: ts.IndexSignatureDeclaration;
  readonly TSCallSignatureDeclaration: ts.CallSignatureDeclaration;
  readonly TSMethodSignature: Accessor | ts.MethodSignature;
  readonly TSConstructSignatureDeclaration: ts.ConstructSignatureDeclaration;
  readonly TSIndexSignatureName: ts.ParameterDeclaration;
  readonly TSInterfaceHeritage: ts.ExpressionWithTypeArguments;
  readonly TSTypePredicate: ts.TypePredicateNode;
  readonly TSModuleDeclaration: ts.ModuleDeclaration;
  readonly TSGlobalDeclaration: ts.ModuleDeclaration;
  readonly TSModuleBlock: ts.ModuleBlock;
  readonly TSTypeLiteral: ts.TypeLiteralNode;
  readonly TSInferType: ts.InferTypeNode;
  readonly TSTypeQuery: ts.ImportTypeNode | ts.TypeQueryNode;
  readonly TSImportType: ts.ImportTypeNode;
  readonly TSImportTypeQualifiedName: ts.QualifiedName;
  readonly TSFunctionType: ts.FunctionTypeNode;
  readonly TSConstructorType: ts.ConstructorTypeNode;
  readonly TSMappedType: ts.MappedTypeNode;
  readonly TSTemplateLiteralType: ts.TemplateLiteralTypeNode;
  readonly TSAsExpression: ts.AsExpression;
  readonly TSSatisfiesExpression: ts.SatisfiesExpression;
  readonly TSTypeAssertion: ts.TypeAssertion;
  readonly TSImportEqualsDeclaration: ts.ImportEqualsDeclaration;
  readonly TSExternalModuleReference: ts.ExternalModuleReference;
  readonly TSNonNullExpression: ts.NonNullExpression;
  readonly Decorator: ts.Decorator;
  readonly TSExportAssignment: ts.ExportAssignment;
  readonly TSNamespaceExportDeclaration: ts.NamespaceExportDeclaration;
  readonly TSInstantiationExpression: ts.ExpressionWithTypeArguments;
  readonly JSDocNullableType: ts.JSDocNullableType;
  readonly JSDocNonNullableType: ts.JSDocNonNullableType;
  readonly JSDocUnknownType: ts.JSDocUnknownType;
  readonly Expression: ts.Expression;
  readonly ArrayExpressionElement: ts.Expression | null;
  readonly ObjectPropertyKind: ts.ObjectLiteralElementLike;
  readonly PropertyKey: ts.Expression | ts.Identifier | ts.PrivateIdentifier;
  readonly MemberExpression: ts.ElementAccessExpression | ts.PropertyAccessExpression;
  readonly Argument: ts.Expression;
  readonly AssignmentTarget: ts.Expression;
  readonly SimpleAssignmentTarget: ts.Expression;
  readonly AssignmentTargetPattern: ts.ArrayLiteralExpression | ts.ObjectLiteralExpression;
  readonly ArrayAssignmentTargetElement: ts.Expression | null;
  readonly AssignmentTargetMaybeDefault: ts.Expression | ts.ShorthandPropertyAssignment;
  readonly AssignmentTargetProperty: ts.PropertyAssignment | ts.ShorthandPropertyAssignment;
  readonly ChainElement: Chain;
  readonly Statement: ts.Statement;
  readonly Declaration: ts.Statement;
  readonly ForStatementInit: ts.Expression | ts.VariableDeclarationList | ts.VariableStatement;
  readonly ForStatementLeft: ts.Expression | ts.VariableDeclarationList | ts.VariableStatement;
  readonly BindingPattern: Binding;
  readonly ArrayPatternElement: Binding | null;
  readonly ParamPattern: ts.ParameterDeclaration;
  readonly FormalParameter: ts.ParameterDeclaration;
  readonly ClassElement: ts.ClassElement;
  readonly ModuleDeclaration: ts.Statement;
  readonly ImportDeclarationSpecifier: ts.ImportClause | ts.ImportSpecifier | ts.NamespaceImport;
  readonly ImportAttributeKey: ts.Identifier | ts.StringLiteral;
  readonly ExportDefaultDeclarationKind:
    | ts.ClassDeclaration
    | ts.Expression
    | ts.FunctionDeclaration
    | ts.InterfaceDeclaration;
  readonly ModuleExportName: ts.Identifier | ts.StringLiteral;
  readonly JSXElementName: ts.JsxTagNameExpression;
  readonly JSXMemberExpressionObject: ts.JsxTagNameExpression;
  readonly JSXExpression: ts.Expression | ts.JsxExpression;
  readonly JSXAttributeItem: ts.JsxAttributeLike;
  readonly JSXAttributeName: ts.JsxAttributeName;
  readonly JSXAttributeValue: ts.JsxAttributeValue;
  readonly JSXChild: ts.JsxChild;
  readonly TSEnumMemberName: ts.Expression | ts.Identifier;
  readonly TSLiteral: ts.Expression;
  readonly TSType: ts.TypeNode;
  readonly TSTupleElement: ts.TypeNode;
  readonly TSTypeName: ts.EntityName | ts.ThisExpression;
  readonly TSSignature: ts.TypeElement;
  readonly TSTypePredicateName: ts.Identifier | ts.ThisTypeNode;
  readonly TSTypeQueryExprName: ts.EntityName | ts.ImportTypeNode | ts.ThisExpression;
  readonly TSImportTypeQualifier: ts.EntityName;
  readonly TSModuleReference: ts.ModuleReference;
  readonly Node: ts.Node | ts.NodeArray<ts.Node>;
}
