import type * as ir from "./node-types.ts";
export interface Library {
  readonly Program: unknown;
  readonly IdentifierName: unknown;
  readonly IdentifierReference: unknown;
  readonly BindingIdentifier: unknown;
  readonly LabelIdentifier: unknown;
  readonly ThisExpression: unknown;
  readonly ArrayExpression: unknown;
  readonly ObjectExpression: unknown;
  readonly ObjectProperty: unknown;
  readonly ObjectMethodProperty: unknown;
  readonly TemplateLiteral: unknown;
  readonly TaggedTemplateExpression: unknown;
  readonly TemplateElement: unknown;
  readonly ComputedMemberExpression: unknown;
  readonly StaticMemberExpression: unknown;
  readonly PrivateFieldExpression: unknown;
  readonly CallExpression: unknown;
  readonly NewExpression: unknown;
  readonly MetaProperty: unknown;
  readonly SpreadElement: unknown;
  readonly UpdateExpression: unknown;
  readonly UnaryExpression: unknown;
  readonly BinaryExpression: unknown;
  readonly PrivateInExpression: unknown;
  readonly LogicalExpression: unknown;
  readonly ConditionalExpression: unknown;
  readonly AssignmentExpression: unknown;
  readonly ArrayAssignmentTarget: unknown;
  readonly ObjectAssignmentTarget: unknown;
  readonly AssignmentTargetRest: unknown;
  readonly AssignmentTargetWithDefault: unknown;
  readonly AssignmentTargetPropertyIdentifier: unknown;
  readonly AssignmentTargetPropertyProperty: unknown;
  readonly SequenceExpression: unknown;
  readonly Super: unknown;
  readonly AwaitExpression: unknown;
  readonly ChainExpression: unknown;
  readonly ParenthesizedExpression: unknown;
  readonly Directive: unknown;
  readonly Hashbang: unknown;
  readonly BlockStatement: unknown;
  readonly VariableDeclaration: unknown;
  readonly VariableDeclarator: unknown;
  readonly EmptyStatement: unknown;
  readonly ExpressionStatement: unknown;
  readonly IfStatement: unknown;
  readonly DoWhileStatement: unknown;
  readonly WhileStatement: unknown;
  readonly ForStatement: unknown;
  readonly ForInStatement: unknown;
  readonly ForOfStatement: unknown;
  readonly ContinueStatement: unknown;
  readonly BreakStatement: unknown;
  readonly ReturnStatement: unknown;
  readonly WithStatement: unknown;
  readonly SwitchStatement: unknown;
  readonly SwitchCase: unknown;
  readonly LabeledStatement: unknown;
  readonly ThrowStatement: unknown;
  readonly TryStatement: unknown;
  readonly CatchClause: unknown;
  readonly DebuggerStatement: unknown;
  readonly AssignmentPattern: unknown;
  readonly ObjectPattern: unknown;
  readonly BindingProperty: unknown;
  readonly ArrayPattern: unknown;
  readonly BindingRestElement: unknown;
  readonly FunctionDeclaration: unknown;
  readonly FunctionExpression: unknown;
  readonly TSDeclareFunction: unknown;
  readonly TSEmptyBodyFunctionExpression: unknown;
  readonly FormalParameterRest: unknown;
  readonly TSParameterProperty: unknown;
  readonly FunctionBody: unknown;
  readonly ArrowFunctionExpression: unknown;
  readonly YieldExpression: unknown;
  readonly ClassDeclaration: unknown;
  readonly ClassExpression: unknown;
  readonly ClassBody: unknown;
  readonly MethodDefinition: unknown;
  readonly TSAbstractMethodDefinition: unknown;
  readonly PropertyDefinition: unknown;
  readonly TSAbstractPropertyDefinition: unknown;
  readonly PrivateIdentifier: unknown;
  readonly StaticBlock: unknown;
  readonly AccessorProperty: unknown;
  readonly TSAbstractAccessorProperty: unknown;
  readonly ImportExpression: unknown;
  readonly ImportDeclaration: unknown;
  readonly ImportSpecifier: unknown;
  readonly ImportDefaultSpecifier: unknown;
  readonly ImportNamespaceSpecifier: unknown;
  readonly ImportAttribute: unknown;
  readonly ExportNamedDeclaration: unknown;
  readonly ExportDefaultDeclaration: unknown;
  readonly ExportAllDeclaration: unknown;
  readonly ExportSpecifier: unknown;
  readonly V8IntrinsicExpression: unknown;
  readonly BooleanLiteral: unknown;
  readonly NullLiteral: unknown;
  readonly NumericLiteral: unknown;
  readonly StringLiteral: unknown;
  readonly BigIntLiteral: unknown;
  readonly RegExpLiteral: unknown;
  readonly JSXElement: unknown;
  readonly JSXOpeningElement: unknown;
  readonly JSXClosingElement: unknown;
  readonly JSXFragment: unknown;
  readonly JSXOpeningFragment: unknown;
  readonly JSXClosingFragment: unknown;
  readonly JSXNamespacedName: unknown;
  readonly JSXMemberExpression: unknown;
  readonly JSXExpressionContainer: unknown;
  readonly JSXEmptyExpression: unknown;
  readonly JSXAttribute: unknown;
  readonly JSXSpreadAttribute: unknown;
  readonly JSXIdentifier: unknown;
  readonly JSXSpreadChild: unknown;
  readonly JSXText: unknown;
  readonly TSThisParameter: unknown;
  readonly TSEnumDeclaration: unknown;
  readonly TSEnumBody: unknown;
  readonly TSEnumMember: unknown;
  readonly TSTypeAnnotation: unknown;
  readonly TSLiteralType: unknown;
  readonly TSConditionalType: unknown;
  readonly TSUnionType: unknown;
  readonly TSIntersectionType: unknown;
  readonly TSParenthesizedType: unknown;
  readonly TSTypeOperator: unknown;
  readonly TSArrayType: unknown;
  readonly TSIndexedAccessType: unknown;
  readonly TSTupleType: unknown;
  readonly TSNamedTupleMember: unknown;
  readonly TSOptionalType: unknown;
  readonly TSRestType: unknown;
  readonly TSAnyKeyword: unknown;
  readonly TSStringKeyword: unknown;
  readonly TSBooleanKeyword: unknown;
  readonly TSNumberKeyword: unknown;
  readonly TSNeverKeyword: unknown;
  readonly TSIntrinsicKeyword: unknown;
  readonly TSUnknownKeyword: unknown;
  readonly TSNullKeyword: unknown;
  readonly TSUndefinedKeyword: unknown;
  readonly TSVoidKeyword: unknown;
  readonly TSSymbolKeyword: unknown;
  readonly TSThisType: unknown;
  readonly TSObjectKeyword: unknown;
  readonly TSBigIntKeyword: unknown;
  readonly TSTypeReference: unknown;
  readonly TSQualifiedName: unknown;
  readonly TSTypeParameterInstantiation: unknown;
  readonly TSTypeParameter: unknown;
  readonly TSTypeParameterDeclaration: unknown;
  readonly TSTypeAliasDeclaration: unknown;
  readonly TSClassImplements: unknown;
  readonly TSInterfaceDeclaration: unknown;
  readonly TSInterfaceBody: unknown;
  readonly TSPropertySignature: unknown;
  readonly TSIndexSignature: unknown;
  readonly TSCallSignatureDeclaration: unknown;
  readonly TSMethodSignature: unknown;
  readonly TSConstructSignatureDeclaration: unknown;
  readonly TSIndexSignatureName: unknown;
  readonly TSInterfaceHeritage: unknown;
  readonly TSTypePredicate: unknown;
  readonly TSModuleDeclaration: unknown;
  readonly TSGlobalDeclaration: unknown;
  readonly TSModuleBlock: unknown;
  readonly TSTypeLiteral: unknown;
  readonly TSInferType: unknown;
  readonly TSTypeQuery: unknown;
  readonly TSImportType: unknown;
  readonly TSImportTypeQualifiedName: unknown;
  readonly TSFunctionType: unknown;
  readonly TSConstructorType: unknown;
  readonly TSMappedType: unknown;
  readonly TSTemplateLiteralType: unknown;
  readonly TSAsExpression: unknown;
  readonly TSSatisfiesExpression: unknown;
  readonly TSTypeAssertion: unknown;
  readonly TSImportEqualsDeclaration: unknown;
  readonly TSExternalModuleReference: unknown;
  readonly TSNonNullExpression: unknown;
  readonly Decorator: unknown;
  readonly TSExportAssignment: unknown;
  readonly TSNamespaceExportDeclaration: unknown;
  readonly TSInstantiationExpression: unknown;
  readonly JSDocNullableType: unknown;
  readonly JSDocNonNullableType: unknown;
  readonly JSDocUnknownType: unknown;
  readonly Expression: unknown;
  readonly ArrayExpressionElement: unknown;
  readonly ObjectPropertyKind: unknown;
  readonly PropertyKey: unknown;
  readonly MemberExpression: unknown;
  readonly Argument: unknown;
  readonly AssignmentTarget: unknown;
  readonly SimpleAssignmentTarget: unknown;
  readonly AssignmentTargetPattern: unknown;
  readonly ArrayAssignmentTargetElement: unknown;
  readonly AssignmentTargetMaybeDefault: unknown;
  readonly AssignmentTargetProperty: unknown;
  readonly ChainElement: unknown;
  readonly Statement: unknown;
  readonly Declaration: unknown;
  readonly ForStatementInit: unknown;
  readonly ForStatementLeft: unknown;
  readonly BindingPattern: unknown;
  readonly ArrayPatternElement: unknown;
  readonly ParamPattern: unknown;
  readonly FormalParameter: unknown;
  readonly ClassElement: unknown;
  readonly ModuleDeclaration: unknown;
  readonly ImportDeclarationSpecifier: unknown;
  readonly ImportAttributeKey: unknown;
  readonly ExportDefaultDeclarationKind: unknown;
  readonly ModuleExportName: unknown;
  readonly JSXElementName: unknown;
  readonly JSXMemberExpressionObject: unknown;
  readonly JSXExpression: unknown;
  readonly JSXAttributeItem: unknown;
  readonly JSXAttributeName: unknown;
  readonly JSXAttributeValue: unknown;
  readonly JSXChild: unknown;
  readonly TSEnumMemberName: unknown;
  readonly TSLiteral: unknown;
  readonly TSType: unknown;
  readonly TSTupleElement: unknown;
  readonly TSTypeName: unknown;
  readonly TSSignature: unknown;
  readonly TSTypePredicateName: unknown;
  readonly TSTypeQueryExprName: unknown;
  readonly TSImportTypeQualifier: unknown;
  readonly TSModuleReference: unknown;
  readonly Node: unknown;
}
export interface Types extends Library {
  readonly Program: ir.Program;
  readonly IdentifierName: ir.IdentifierName;
  readonly IdentifierReference: ir.IdentifierReference;
  readonly BindingIdentifier: ir.BindingIdentifier;
  readonly LabelIdentifier: ir.LabelIdentifier;
  readonly ThisExpression: ir.ThisExpression;
  readonly ArrayExpression: ir.ArrayExpression;
  readonly ObjectExpression: ir.ObjectExpression;
  readonly ObjectProperty: ir.ObjectProperty;
  readonly ObjectMethodProperty: ir.ObjectMethodProperty;
  readonly TemplateLiteral: ir.TemplateLiteral;
  readonly TaggedTemplateExpression: ir.TaggedTemplateExpression;
  readonly TemplateElement: ir.TemplateElement;
  readonly ComputedMemberExpression: ir.ComputedMemberExpression;
  readonly StaticMemberExpression: ir.StaticMemberExpression;
  readonly PrivateFieldExpression: ir.PrivateFieldExpression;
  readonly CallExpression: ir.CallExpression;
  readonly NewExpression: ir.NewExpression;
  readonly MetaProperty: ir.MetaProperty;
  readonly SpreadElement: ir.SpreadElement;
  readonly UpdateExpression: ir.UpdateExpression;
  readonly UnaryExpression: ir.UnaryExpression;
  readonly BinaryExpression: ir.BinaryExpression;
  readonly PrivateInExpression: ir.PrivateInExpression;
  readonly LogicalExpression: ir.LogicalExpression;
  readonly ConditionalExpression: ir.ConditionalExpression;
  readonly AssignmentExpression: ir.AssignmentExpression;
  readonly ArrayAssignmentTarget: ir.ArrayAssignmentTarget;
  readonly ObjectAssignmentTarget: ir.ObjectAssignmentTarget;
  readonly AssignmentTargetRest: ir.AssignmentTargetRest;
  readonly AssignmentTargetWithDefault: ir.AssignmentTargetWithDefault;
  readonly AssignmentTargetPropertyIdentifier: ir.AssignmentTargetPropertyIdentifier;
  readonly AssignmentTargetPropertyProperty: ir.AssignmentTargetPropertyProperty;
  readonly SequenceExpression: ir.SequenceExpression;
  readonly Super: ir.Super;
  readonly AwaitExpression: ir.AwaitExpression;
  readonly ChainExpression: ir.ChainExpression;
  readonly ParenthesizedExpression: ir.ParenthesizedExpression;
  readonly Directive: ir.Directive;
  readonly Hashbang: ir.Hashbang;
  readonly BlockStatement: ir.BlockStatement;
  readonly VariableDeclaration: ir.VariableDeclaration;
  readonly VariableDeclarator: ir.VariableDeclarator;
  readonly EmptyStatement: ir.EmptyStatement;
  readonly ExpressionStatement: ir.ExpressionStatement;
  readonly IfStatement: ir.IfStatement;
  readonly DoWhileStatement: ir.DoWhileStatement;
  readonly WhileStatement: ir.WhileStatement;
  readonly ForStatement: ir.ForStatement;
  readonly ForInStatement: ir.ForInStatement;
  readonly ForOfStatement: ir.ForOfStatement;
  readonly ContinueStatement: ir.ContinueStatement;
  readonly BreakStatement: ir.BreakStatement;
  readonly ReturnStatement: ir.ReturnStatement;
  readonly WithStatement: ir.WithStatement;
  readonly SwitchStatement: ir.SwitchStatement;
  readonly SwitchCase: ir.SwitchCase;
  readonly LabeledStatement: ir.LabeledStatement;
  readonly ThrowStatement: ir.ThrowStatement;
  readonly TryStatement: ir.TryStatement;
  readonly CatchClause: ir.CatchClause;
  readonly DebuggerStatement: ir.DebuggerStatement;
  readonly AssignmentPattern: ir.AssignmentPattern;
  readonly ObjectPattern: ir.ObjectPattern;
  readonly BindingProperty: ir.BindingProperty;
  readonly ArrayPattern: ir.ArrayPattern;
  readonly BindingRestElement: ir.BindingRestElement;
  readonly FunctionDeclaration: ir.FunctionDeclaration;
  readonly FunctionExpression: ir.FunctionExpression;
  readonly TSDeclareFunction: ir.TSDeclareFunction;
  readonly TSEmptyBodyFunctionExpression: ir.TSEmptyBodyFunctionExpression;
  readonly FormalParameterRest: ir.FormalParameterRest;
  readonly TSParameterProperty: ir.TSParameterProperty;
  readonly FunctionBody: ir.FunctionBody;
  readonly ArrowFunctionExpression: ir.ArrowFunctionExpression;
  readonly YieldExpression: ir.YieldExpression;
  readonly ClassDeclaration: ir.ClassDeclaration;
  readonly ClassExpression: ir.ClassExpression;
  readonly ClassBody: ir.ClassBody;
  readonly MethodDefinition: ir.MethodDefinition;
  readonly TSAbstractMethodDefinition: ir.TSAbstractMethodDefinition;
  readonly PropertyDefinition: ir.PropertyDefinition;
  readonly TSAbstractPropertyDefinition: ir.TSAbstractPropertyDefinition;
  readonly PrivateIdentifier: ir.PrivateIdentifier;
  readonly StaticBlock: ir.StaticBlock;
  readonly AccessorProperty: ir.AccessorProperty;
  readonly TSAbstractAccessorProperty: ir.TSAbstractAccessorProperty;
  readonly ImportExpression: ir.ImportExpression;
  readonly ImportDeclaration: ir.ImportDeclaration;
  readonly ImportSpecifier: ir.ImportSpecifier;
  readonly ImportDefaultSpecifier: ir.ImportDefaultSpecifier;
  readonly ImportNamespaceSpecifier: ir.ImportNamespaceSpecifier;
  readonly ImportAttribute: ir.ImportAttribute;
  readonly ExportNamedDeclaration: ir.ExportNamedDeclaration;
  readonly ExportDefaultDeclaration: ir.ExportDefaultDeclaration;
  readonly ExportAllDeclaration: ir.ExportAllDeclaration;
  readonly ExportSpecifier: ir.ExportSpecifier;
  readonly V8IntrinsicExpression: ir.V8IntrinsicExpression;
  readonly BooleanLiteral: ir.BooleanLiteral;
  readonly NullLiteral: ir.NullLiteral;
  readonly NumericLiteral: ir.NumericLiteral;
  readonly StringLiteral: ir.StringLiteral;
  readonly BigIntLiteral: ir.BigIntLiteral;
  readonly RegExpLiteral: ir.RegExpLiteral;
  readonly JSXElement: ir.JSXElement;
  readonly JSXOpeningElement: ir.JSXOpeningElement;
  readonly JSXClosingElement: ir.JSXClosingElement;
  readonly JSXFragment: ir.JSXFragment;
  readonly JSXOpeningFragment: ir.JSXOpeningFragment;
  readonly JSXClosingFragment: ir.JSXClosingFragment;
  readonly JSXNamespacedName: ir.JSXNamespacedName;
  readonly JSXMemberExpression: ir.JSXMemberExpression;
  readonly JSXExpressionContainer: ir.JSXExpressionContainer;
  readonly JSXEmptyExpression: ir.JSXEmptyExpression;
  readonly JSXAttribute: ir.JSXAttribute;
  readonly JSXSpreadAttribute: ir.JSXSpreadAttribute;
  readonly JSXIdentifier: ir.JSXIdentifier;
  readonly JSXSpreadChild: ir.JSXSpreadChild;
  readonly JSXText: ir.JSXText;
  readonly TSThisParameter: ir.TSThisParameter;
  readonly TSEnumDeclaration: ir.TSEnumDeclaration;
  readonly TSEnumBody: ir.TSEnumBody;
  readonly TSEnumMember: ir.TSEnumMember;
  readonly TSTypeAnnotation: ir.TSTypeAnnotation;
  readonly TSLiteralType: ir.TSLiteralType;
  readonly TSConditionalType: ir.TSConditionalType;
  readonly TSUnionType: ir.TSUnionType;
  readonly TSIntersectionType: ir.TSIntersectionType;
  readonly TSParenthesizedType: ir.TSParenthesizedType;
  readonly TSTypeOperator: ir.TSTypeOperator;
  readonly TSArrayType: ir.TSArrayType;
  readonly TSIndexedAccessType: ir.TSIndexedAccessType;
  readonly TSTupleType: ir.TSTupleType;
  readonly TSNamedTupleMember: ir.TSNamedTupleMember;
  readonly TSOptionalType: ir.TSOptionalType;
  readonly TSRestType: ir.TSRestType;
  readonly TSAnyKeyword: ir.TSAnyKeyword;
  readonly TSStringKeyword: ir.TSStringKeyword;
  readonly TSBooleanKeyword: ir.TSBooleanKeyword;
  readonly TSNumberKeyword: ir.TSNumberKeyword;
  readonly TSNeverKeyword: ir.TSNeverKeyword;
  readonly TSIntrinsicKeyword: ir.TSIntrinsicKeyword;
  readonly TSUnknownKeyword: ir.TSUnknownKeyword;
  readonly TSNullKeyword: ir.TSNullKeyword;
  readonly TSUndefinedKeyword: ir.TSUndefinedKeyword;
  readonly TSVoidKeyword: ir.TSVoidKeyword;
  readonly TSSymbolKeyword: ir.TSSymbolKeyword;
  readonly TSThisType: ir.TSThisType;
  readonly TSObjectKeyword: ir.TSObjectKeyword;
  readonly TSBigIntKeyword: ir.TSBigIntKeyword;
  readonly TSTypeReference: ir.TSTypeReference;
  readonly TSQualifiedName: ir.TSQualifiedName;
  readonly TSTypeParameterInstantiation: ir.TSTypeParameterInstantiation;
  readonly TSTypeParameter: ir.TSTypeParameter;
  readonly TSTypeParameterDeclaration: ir.TSTypeParameterDeclaration;
  readonly TSTypeAliasDeclaration: ir.TSTypeAliasDeclaration;
  readonly TSClassImplements: ir.TSClassImplements;
  readonly TSInterfaceDeclaration: ir.TSInterfaceDeclaration;
  readonly TSInterfaceBody: ir.TSInterfaceBody;
  readonly TSPropertySignature: ir.TSPropertySignature;
  readonly TSIndexSignature: ir.TSIndexSignature;
  readonly TSCallSignatureDeclaration: ir.TSCallSignatureDeclaration;
  readonly TSMethodSignature: ir.TSMethodSignature;
  readonly TSConstructSignatureDeclaration: ir.TSConstructSignatureDeclaration;
  readonly TSIndexSignatureName: ir.TSIndexSignatureName;
  readonly TSInterfaceHeritage: ir.TSInterfaceHeritage;
  readonly TSTypePredicate: ir.TSTypePredicate;
  readonly TSModuleDeclaration: ir.TSModuleDeclaration;
  readonly TSGlobalDeclaration: ir.TSGlobalDeclaration;
  readonly TSModuleBlock: ir.TSModuleBlock;
  readonly TSTypeLiteral: ir.TSTypeLiteral;
  readonly TSInferType: ir.TSInferType;
  readonly TSTypeQuery: ir.TSTypeQuery;
  readonly TSImportType: ir.TSImportType;
  readonly TSImportTypeQualifiedName: ir.TSImportTypeQualifiedName;
  readonly TSFunctionType: ir.TSFunctionType;
  readonly TSConstructorType: ir.TSConstructorType;
  readonly TSMappedType: ir.TSMappedType;
  readonly TSTemplateLiteralType: ir.TSTemplateLiteralType;
  readonly TSAsExpression: ir.TSAsExpression;
  readonly TSSatisfiesExpression: ir.TSSatisfiesExpression;
  readonly TSTypeAssertion: ir.TSTypeAssertion;
  readonly TSImportEqualsDeclaration: ir.TSImportEqualsDeclaration;
  readonly TSExternalModuleReference: ir.TSExternalModuleReference;
  readonly TSNonNullExpression: ir.TSNonNullExpression;
  readonly Decorator: ir.Decorator;
  readonly TSExportAssignment: ir.TSExportAssignment;
  readonly TSNamespaceExportDeclaration: ir.TSNamespaceExportDeclaration;
  readonly TSInstantiationExpression: ir.TSInstantiationExpression;
  readonly JSDocNullableType: ir.JSDocNullableType;
  readonly JSDocNonNullableType: ir.JSDocNonNullableType;
  readonly JSDocUnknownType: ir.JSDocUnknownType;
  readonly Expression: ir.Expression;
  readonly ArrayExpressionElement: ir.ArrayExpressionElement;
  readonly ObjectPropertyKind: ir.ObjectPropertyKind;
  readonly PropertyKey: ir.PropertyKey;
  readonly MemberExpression: ir.MemberExpression;
  readonly Argument: ir.Argument;
  readonly AssignmentTarget: ir.AssignmentTarget;
  readonly SimpleAssignmentTarget: ir.SimpleAssignmentTarget;
  readonly AssignmentTargetPattern: ir.AssignmentTargetPattern;
  readonly ArrayAssignmentTargetElement: ir.ArrayAssignmentTargetElement;
  readonly AssignmentTargetMaybeDefault: ir.AssignmentTargetMaybeDefault;
  readonly AssignmentTargetProperty: ir.AssignmentTargetProperty;
  readonly ChainElement: ir.ChainElement;
  readonly Statement: ir.Statement;
  readonly Declaration: ir.Declaration;
  readonly ForStatementInit: ir.ForStatementInit;
  readonly ForStatementLeft: ir.ForStatementLeft;
  readonly BindingPattern: ir.BindingPattern;
  readonly ArrayPatternElement: ir.ArrayPatternElement;
  readonly ParamPattern: ir.ParamPattern;
  readonly FormalParameter: ir.FormalParameter;
  readonly ClassElement: ir.ClassElement;
  readonly ModuleDeclaration: ir.ModuleDeclaration;
  readonly ImportDeclarationSpecifier: ir.ImportDeclarationSpecifier;
  readonly ImportAttributeKey: ir.ImportAttributeKey;
  readonly ExportDefaultDeclarationKind: ir.ExportDefaultDeclarationKind;
  readonly ModuleExportName: ir.ModuleExportName;
  readonly JSXElementName: ir.JSXElementName;
  readonly JSXMemberExpressionObject: ir.JSXMemberExpressionObject;
  readonly JSXExpression: ir.JSXExpression;
  readonly JSXAttributeItem: ir.JSXAttributeItem;
  readonly JSXAttributeName: ir.JSXAttributeName;
  readonly JSXAttributeValue: ir.JSXAttributeValue;
  readonly JSXChild: ir.JSXChild;
  readonly TSEnumMemberName: ir.TSEnumMemberName;
  readonly TSLiteral: ir.TSLiteral;
  readonly TSType: ir.TSType;
  readonly TSTupleElement: ir.TSTupleElement;
  readonly TSTypeName: ir.TSTypeName;
  readonly TSSignature: ir.TSSignature;
  readonly TSTypePredicateName: ir.TSTypePredicateName;
  readonly TSTypeQueryExprName: ir.TSTypeQueryExprName;
  readonly TSImportTypeQualifier: ir.TSImportTypeQualifier;
  readonly TSModuleReference: ir.TSModuleReference;
  readonly Node: ir.Node;
}
declare const kind: unique symbol;
export interface Opaque<K extends string> {
  readonly [kind]: K;
}
export interface Abstract extends Library {
  readonly Program: Opaque<"Program">;
  readonly IdentifierName: Opaque<"IdentifierName">;
  readonly IdentifierReference: Opaque<"IdentifierReference">;
  readonly BindingIdentifier: Opaque<"BindingIdentifier">;
  readonly LabelIdentifier: Opaque<"LabelIdentifier">;
  readonly ThisExpression: Opaque<"ThisExpression">;
  readonly ArrayExpression: Opaque<"ArrayExpression">;
  readonly ObjectExpression: Opaque<"ObjectExpression">;
  readonly ObjectProperty: Opaque<"ObjectProperty">;
  readonly ObjectMethodProperty: Opaque<"ObjectMethodProperty">;
  readonly TemplateLiteral: Opaque<"TemplateLiteral">;
  readonly TaggedTemplateExpression: Opaque<"TaggedTemplateExpression">;
  readonly TemplateElement: Opaque<"TemplateElement">;
  readonly ComputedMemberExpression: Opaque<"ComputedMemberExpression">;
  readonly StaticMemberExpression: Opaque<"StaticMemberExpression">;
  readonly PrivateFieldExpression: Opaque<"PrivateFieldExpression">;
  readonly CallExpression: Opaque<"CallExpression">;
  readonly NewExpression: Opaque<"NewExpression">;
  readonly MetaProperty: Opaque<"MetaProperty">;
  readonly SpreadElement: Opaque<"SpreadElement">;
  readonly UpdateExpression: Opaque<"UpdateExpression">;
  readonly UnaryExpression: Opaque<"UnaryExpression">;
  readonly BinaryExpression: Opaque<"BinaryExpression">;
  readonly PrivateInExpression: Opaque<"PrivateInExpression">;
  readonly LogicalExpression: Opaque<"LogicalExpression">;
  readonly ConditionalExpression: Opaque<"ConditionalExpression">;
  readonly AssignmentExpression: Opaque<"AssignmentExpression">;
  readonly ArrayAssignmentTarget: Opaque<"ArrayAssignmentTarget">;
  readonly ObjectAssignmentTarget: Opaque<"ObjectAssignmentTarget">;
  readonly AssignmentTargetRest: Opaque<"AssignmentTargetRest">;
  readonly AssignmentTargetWithDefault: Opaque<"AssignmentTargetWithDefault">;
  readonly AssignmentTargetPropertyIdentifier: Opaque<"AssignmentTargetPropertyIdentifier">;
  readonly AssignmentTargetPropertyProperty: Opaque<"AssignmentTargetPropertyProperty">;
  readonly SequenceExpression: Opaque<"SequenceExpression">;
  readonly Super: Opaque<"Super">;
  readonly AwaitExpression: Opaque<"AwaitExpression">;
  readonly ChainExpression: Opaque<"ChainExpression">;
  readonly ParenthesizedExpression: Opaque<"ParenthesizedExpression">;
  readonly Directive: Opaque<"Directive">;
  readonly Hashbang: Opaque<"Hashbang">;
  readonly BlockStatement: Opaque<"BlockStatement">;
  readonly VariableDeclaration: Opaque<"VariableDeclaration">;
  readonly VariableDeclarator: Opaque<"VariableDeclarator">;
  readonly EmptyStatement: Opaque<"EmptyStatement">;
  readonly ExpressionStatement: Opaque<"ExpressionStatement">;
  readonly IfStatement: Opaque<"IfStatement">;
  readonly DoWhileStatement: Opaque<"DoWhileStatement">;
  readonly WhileStatement: Opaque<"WhileStatement">;
  readonly ForStatement: Opaque<"ForStatement">;
  readonly ForInStatement: Opaque<"ForInStatement">;
  readonly ForOfStatement: Opaque<"ForOfStatement">;
  readonly ContinueStatement: Opaque<"ContinueStatement">;
  readonly BreakStatement: Opaque<"BreakStatement">;
  readonly ReturnStatement: Opaque<"ReturnStatement">;
  readonly WithStatement: Opaque<"WithStatement">;
  readonly SwitchStatement: Opaque<"SwitchStatement">;
  readonly SwitchCase: Opaque<"SwitchCase">;
  readonly LabeledStatement: Opaque<"LabeledStatement">;
  readonly ThrowStatement: Opaque<"ThrowStatement">;
  readonly TryStatement: Opaque<"TryStatement">;
  readonly CatchClause: Opaque<"CatchClause">;
  readonly DebuggerStatement: Opaque<"DebuggerStatement">;
  readonly AssignmentPattern: Opaque<"AssignmentPattern">;
  readonly ObjectPattern: Opaque<"ObjectPattern">;
  readonly BindingProperty: Opaque<"BindingProperty">;
  readonly ArrayPattern: Opaque<"ArrayPattern">;
  readonly BindingRestElement: Opaque<"BindingRestElement">;
  readonly FunctionDeclaration: Opaque<"FunctionDeclaration">;
  readonly FunctionExpression: Opaque<"FunctionExpression">;
  readonly TSDeclareFunction: Opaque<"TSDeclareFunction">;
  readonly TSEmptyBodyFunctionExpression: Opaque<"TSEmptyBodyFunctionExpression">;
  readonly FormalParameterRest: Opaque<"FormalParameterRest">;
  readonly TSParameterProperty: Opaque<"TSParameterProperty">;
  readonly FunctionBody: Opaque<"FunctionBody">;
  readonly ArrowFunctionExpression: Opaque<"ArrowFunctionExpression">;
  readonly YieldExpression: Opaque<"YieldExpression">;
  readonly ClassDeclaration: Opaque<"ClassDeclaration">;
  readonly ClassExpression: Opaque<"ClassExpression">;
  readonly ClassBody: Opaque<"ClassBody">;
  readonly MethodDefinition: Opaque<"MethodDefinition">;
  readonly TSAbstractMethodDefinition: Opaque<"TSAbstractMethodDefinition">;
  readonly PropertyDefinition: Opaque<"PropertyDefinition">;
  readonly TSAbstractPropertyDefinition: Opaque<"TSAbstractPropertyDefinition">;
  readonly PrivateIdentifier: Opaque<"PrivateIdentifier">;
  readonly StaticBlock: Opaque<"StaticBlock">;
  readonly AccessorProperty: Opaque<"AccessorProperty">;
  readonly TSAbstractAccessorProperty: Opaque<"TSAbstractAccessorProperty">;
  readonly ImportExpression: Opaque<"ImportExpression">;
  readonly ImportDeclaration: Opaque<"ImportDeclaration">;
  readonly ImportSpecifier: Opaque<"ImportSpecifier">;
  readonly ImportDefaultSpecifier: Opaque<"ImportDefaultSpecifier">;
  readonly ImportNamespaceSpecifier: Opaque<"ImportNamespaceSpecifier">;
  readonly ImportAttribute: Opaque<"ImportAttribute">;
  readonly ExportNamedDeclaration: Opaque<"ExportNamedDeclaration">;
  readonly ExportDefaultDeclaration: Opaque<"ExportDefaultDeclaration">;
  readonly ExportAllDeclaration: Opaque<"ExportAllDeclaration">;
  readonly ExportSpecifier: Opaque<"ExportSpecifier">;
  readonly V8IntrinsicExpression: Opaque<"V8IntrinsicExpression">;
  readonly BooleanLiteral: Opaque<"BooleanLiteral">;
  readonly NullLiteral: Opaque<"NullLiteral">;
  readonly NumericLiteral: Opaque<"NumericLiteral">;
  readonly StringLiteral: Opaque<"StringLiteral">;
  readonly BigIntLiteral: Opaque<"BigIntLiteral">;
  readonly RegExpLiteral: Opaque<"RegExpLiteral">;
  readonly JSXElement: Opaque<"JSXElement">;
  readonly JSXOpeningElement: Opaque<"JSXOpeningElement">;
  readonly JSXClosingElement: Opaque<"JSXClosingElement">;
  readonly JSXFragment: Opaque<"JSXFragment">;
  readonly JSXOpeningFragment: Opaque<"JSXOpeningFragment">;
  readonly JSXClosingFragment: Opaque<"JSXClosingFragment">;
  readonly JSXNamespacedName: Opaque<"JSXNamespacedName">;
  readonly JSXMemberExpression: Opaque<"JSXMemberExpression">;
  readonly JSXExpressionContainer: Opaque<"JSXExpressionContainer">;
  readonly JSXEmptyExpression: Opaque<"JSXEmptyExpression">;
  readonly JSXAttribute: Opaque<"JSXAttribute">;
  readonly JSXSpreadAttribute: Opaque<"JSXSpreadAttribute">;
  readonly JSXIdentifier: Opaque<"JSXIdentifier">;
  readonly JSXSpreadChild: Opaque<"JSXSpreadChild">;
  readonly JSXText: Opaque<"JSXText">;
  readonly TSThisParameter: Opaque<"TSThisParameter">;
  readonly TSEnumDeclaration: Opaque<"TSEnumDeclaration">;
  readonly TSEnumBody: Opaque<"TSEnumBody">;
  readonly TSEnumMember: Opaque<"TSEnumMember">;
  readonly TSTypeAnnotation: Opaque<"TSTypeAnnotation">;
  readonly TSLiteralType: Opaque<"TSLiteralType">;
  readonly TSConditionalType: Opaque<"TSConditionalType">;
  readonly TSUnionType: Opaque<"TSUnionType">;
  readonly TSIntersectionType: Opaque<"TSIntersectionType">;
  readonly TSParenthesizedType: Opaque<"TSParenthesizedType">;
  readonly TSTypeOperator: Opaque<"TSTypeOperator">;
  readonly TSArrayType: Opaque<"TSArrayType">;
  readonly TSIndexedAccessType: Opaque<"TSIndexedAccessType">;
  readonly TSTupleType: Opaque<"TSTupleType">;
  readonly TSNamedTupleMember: Opaque<"TSNamedTupleMember">;
  readonly TSOptionalType: Opaque<"TSOptionalType">;
  readonly TSRestType: Opaque<"TSRestType">;
  readonly TSAnyKeyword: Opaque<"TSAnyKeyword">;
  readonly TSStringKeyword: Opaque<"TSStringKeyword">;
  readonly TSBooleanKeyword: Opaque<"TSBooleanKeyword">;
  readonly TSNumberKeyword: Opaque<"TSNumberKeyword">;
  readonly TSNeverKeyword: Opaque<"TSNeverKeyword">;
  readonly TSIntrinsicKeyword: Opaque<"TSIntrinsicKeyword">;
  readonly TSUnknownKeyword: Opaque<"TSUnknownKeyword">;
  readonly TSNullKeyword: Opaque<"TSNullKeyword">;
  readonly TSUndefinedKeyword: Opaque<"TSUndefinedKeyword">;
  readonly TSVoidKeyword: Opaque<"TSVoidKeyword">;
  readonly TSSymbolKeyword: Opaque<"TSSymbolKeyword">;
  readonly TSThisType: Opaque<"TSThisType">;
  readonly TSObjectKeyword: Opaque<"TSObjectKeyword">;
  readonly TSBigIntKeyword: Opaque<"TSBigIntKeyword">;
  readonly TSTypeReference: Opaque<"TSTypeReference">;
  readonly TSQualifiedName: Opaque<"TSQualifiedName">;
  readonly TSTypeParameterInstantiation: Opaque<"TSTypeParameterInstantiation">;
  readonly TSTypeParameter: Opaque<"TSTypeParameter">;
  readonly TSTypeParameterDeclaration: Opaque<"TSTypeParameterDeclaration">;
  readonly TSTypeAliasDeclaration: Opaque<"TSTypeAliasDeclaration">;
  readonly TSClassImplements: Opaque<"TSClassImplements">;
  readonly TSInterfaceDeclaration: Opaque<"TSInterfaceDeclaration">;
  readonly TSInterfaceBody: Opaque<"TSInterfaceBody">;
  readonly TSPropertySignature: Opaque<"TSPropertySignature">;
  readonly TSIndexSignature: Opaque<"TSIndexSignature">;
  readonly TSCallSignatureDeclaration: Opaque<"TSCallSignatureDeclaration">;
  readonly TSMethodSignature: Opaque<"TSMethodSignature">;
  readonly TSConstructSignatureDeclaration: Opaque<"TSConstructSignatureDeclaration">;
  readonly TSIndexSignatureName: Opaque<"TSIndexSignatureName">;
  readonly TSInterfaceHeritage: Opaque<"TSInterfaceHeritage">;
  readonly TSTypePredicate: Opaque<"TSTypePredicate">;
  readonly TSModuleDeclaration: Opaque<"TSModuleDeclaration">;
  readonly TSGlobalDeclaration: Opaque<"TSGlobalDeclaration">;
  readonly TSModuleBlock: Opaque<"TSModuleBlock">;
  readonly TSTypeLiteral: Opaque<"TSTypeLiteral">;
  readonly TSInferType: Opaque<"TSInferType">;
  readonly TSTypeQuery: Opaque<"TSTypeQuery">;
  readonly TSImportType: Opaque<"TSImportType">;
  readonly TSImportTypeQualifiedName: Opaque<"TSImportTypeQualifiedName">;
  readonly TSFunctionType: Opaque<"TSFunctionType">;
  readonly TSConstructorType: Opaque<"TSConstructorType">;
  readonly TSMappedType: Opaque<"TSMappedType">;
  readonly TSTemplateLiteralType: Opaque<"TSTemplateLiteralType">;
  readonly TSAsExpression: Opaque<"TSAsExpression">;
  readonly TSSatisfiesExpression: Opaque<"TSSatisfiesExpression">;
  readonly TSTypeAssertion: Opaque<"TSTypeAssertion">;
  readonly TSImportEqualsDeclaration: Opaque<"TSImportEqualsDeclaration">;
  readonly TSExternalModuleReference: Opaque<"TSExternalModuleReference">;
  readonly TSNonNullExpression: Opaque<"TSNonNullExpression">;
  readonly Decorator: Opaque<"Decorator">;
  readonly TSExportAssignment: Opaque<"TSExportAssignment">;
  readonly TSNamespaceExportDeclaration: Opaque<"TSNamespaceExportDeclaration">;
  readonly TSInstantiationExpression: Opaque<"TSInstantiationExpression">;
  readonly JSDocNullableType: Opaque<"JSDocNullableType">;
  readonly JSDocNonNullableType: Opaque<"JSDocNonNullableType">;
  readonly JSDocUnknownType: Opaque<"JSDocUnknownType">;
  readonly Expression:
    | Opaque<"BooleanLiteral">
    | Opaque<"NullLiteral">
    | Opaque<"NumericLiteral">
    | Opaque<"BigIntLiteral">
    | Opaque<"RegExpLiteral">
    | Opaque<"StringLiteral">
    | Opaque<"TemplateLiteral">
    | Opaque<"IdentifierReference">
    | Opaque<"Super">
    | Opaque<"ArrayExpression">
    | Opaque<"ArrowFunctionExpression">
    | Opaque<"AssignmentExpression">
    | Opaque<"AwaitExpression">
    | Opaque<"BinaryExpression">
    | Opaque<"CallExpression">
    | Opaque<"ChainExpression">
    | Opaque<"ClassExpression">
    | Opaque<"ConditionalExpression">
    | Opaque<"FunctionExpression">
    | Opaque<"ImportExpression">
    | Opaque<"LogicalExpression">
    | Opaque<"NewExpression">
    | Opaque<"ObjectExpression">
    | Opaque<"ParenthesizedExpression">
    | Opaque<"SequenceExpression">
    | Opaque<"TaggedTemplateExpression">
    | Opaque<"ThisExpression">
    | Opaque<"UnaryExpression">
    | Opaque<"UpdateExpression">
    | Opaque<"YieldExpression">
    | Opaque<"PrivateInExpression">
    | Opaque<"MetaProperty">
    | Opaque<"JSXElement">
    | Opaque<"JSXFragment">
    | Opaque<"TSAsExpression">
    | Opaque<"TSSatisfiesExpression">
    | Opaque<"TSTypeAssertion">
    | Opaque<"TSNonNullExpression">
    | Opaque<"TSInstantiationExpression">
    | Opaque<"V8IntrinsicExpression">
    | Opaque<"ComputedMemberExpression">
    | Opaque<"StaticMemberExpression">
    | Opaque<"PrivateFieldExpression">;
  readonly ArrayExpressionElement:
    | Opaque<"SpreadElement">
    | Opaque<"BooleanLiteral">
    | Opaque<"NullLiteral">
    | Opaque<"NumericLiteral">
    | Opaque<"BigIntLiteral">
    | Opaque<"RegExpLiteral">
    | Opaque<"StringLiteral">
    | Opaque<"TemplateLiteral">
    | Opaque<"IdentifierReference">
    | Opaque<"Super">
    | Opaque<"ArrayExpression">
    | Opaque<"ArrowFunctionExpression">
    | Opaque<"AssignmentExpression">
    | Opaque<"AwaitExpression">
    | Opaque<"BinaryExpression">
    | Opaque<"CallExpression">
    | Opaque<"ChainExpression">
    | Opaque<"ClassExpression">
    | Opaque<"ConditionalExpression">
    | Opaque<"FunctionExpression">
    | Opaque<"ImportExpression">
    | Opaque<"LogicalExpression">
    | Opaque<"NewExpression">
    | Opaque<"ObjectExpression">
    | Opaque<"ParenthesizedExpression">
    | Opaque<"SequenceExpression">
    | Opaque<"TaggedTemplateExpression">
    | Opaque<"ThisExpression">
    | Opaque<"UnaryExpression">
    | Opaque<"UpdateExpression">
    | Opaque<"YieldExpression">
    | Opaque<"PrivateInExpression">
    | Opaque<"MetaProperty">
    | Opaque<"JSXElement">
    | Opaque<"JSXFragment">
    | Opaque<"TSAsExpression">
    | Opaque<"TSSatisfiesExpression">
    | Opaque<"TSTypeAssertion">
    | Opaque<"TSNonNullExpression">
    | Opaque<"TSInstantiationExpression">
    | Opaque<"V8IntrinsicExpression">
    | Opaque<"ComputedMemberExpression">
    | Opaque<"StaticMemberExpression">
    | Opaque<"PrivateFieldExpression">
    | null;
  readonly ObjectPropertyKind:
    | Opaque<"ObjectProperty">
    | Opaque<"ObjectMethodProperty">
    | Opaque<"SpreadElement">;
  readonly PropertyKey:
    | Opaque<"IdentifierName">
    | Opaque<"StringLiteral">
    | Opaque<"NumericLiteral">
    | Opaque<"BigIntLiteral">
    | Opaque<"PrivateIdentifier">
    | Opaque<"BooleanLiteral">
    | Opaque<"NullLiteral">
    | Opaque<"RegExpLiteral">
    | Opaque<"TemplateLiteral">
    | Opaque<"IdentifierReference">
    | Opaque<"Super">
    | Opaque<"ArrayExpression">
    | Opaque<"ArrowFunctionExpression">
    | Opaque<"AssignmentExpression">
    | Opaque<"AwaitExpression">
    | Opaque<"BinaryExpression">
    | Opaque<"CallExpression">
    | Opaque<"ChainExpression">
    | Opaque<"ClassExpression">
    | Opaque<"ConditionalExpression">
    | Opaque<"FunctionExpression">
    | Opaque<"ImportExpression">
    | Opaque<"LogicalExpression">
    | Opaque<"NewExpression">
    | Opaque<"ObjectExpression">
    | Opaque<"ParenthesizedExpression">
    | Opaque<"SequenceExpression">
    | Opaque<"TaggedTemplateExpression">
    | Opaque<"ThisExpression">
    | Opaque<"UnaryExpression">
    | Opaque<"UpdateExpression">
    | Opaque<"YieldExpression">
    | Opaque<"PrivateInExpression">
    | Opaque<"MetaProperty">
    | Opaque<"JSXElement">
    | Opaque<"JSXFragment">
    | Opaque<"TSAsExpression">
    | Opaque<"TSSatisfiesExpression">
    | Opaque<"TSTypeAssertion">
    | Opaque<"TSNonNullExpression">
    | Opaque<"TSInstantiationExpression">
    | Opaque<"V8IntrinsicExpression">
    | Opaque<"ComputedMemberExpression">
    | Opaque<"StaticMemberExpression">
    | Opaque<"PrivateFieldExpression">;
  readonly MemberExpression:
    | Opaque<"ComputedMemberExpression">
    | Opaque<"StaticMemberExpression">
    | Opaque<"PrivateFieldExpression">;
  readonly Argument:
    | Opaque<"SpreadElement">
    | Opaque<"BooleanLiteral">
    | Opaque<"NullLiteral">
    | Opaque<"NumericLiteral">
    | Opaque<"BigIntLiteral">
    | Opaque<"RegExpLiteral">
    | Opaque<"StringLiteral">
    | Opaque<"TemplateLiteral">
    | Opaque<"IdentifierReference">
    | Opaque<"Super">
    | Opaque<"ArrayExpression">
    | Opaque<"ArrowFunctionExpression">
    | Opaque<"AssignmentExpression">
    | Opaque<"AwaitExpression">
    | Opaque<"BinaryExpression">
    | Opaque<"CallExpression">
    | Opaque<"ChainExpression">
    | Opaque<"ClassExpression">
    | Opaque<"ConditionalExpression">
    | Opaque<"FunctionExpression">
    | Opaque<"ImportExpression">
    | Opaque<"LogicalExpression">
    | Opaque<"NewExpression">
    | Opaque<"ObjectExpression">
    | Opaque<"ParenthesizedExpression">
    | Opaque<"SequenceExpression">
    | Opaque<"TaggedTemplateExpression">
    | Opaque<"ThisExpression">
    | Opaque<"UnaryExpression">
    | Opaque<"UpdateExpression">
    | Opaque<"YieldExpression">
    | Opaque<"PrivateInExpression">
    | Opaque<"MetaProperty">
    | Opaque<"JSXElement">
    | Opaque<"JSXFragment">
    | Opaque<"TSAsExpression">
    | Opaque<"TSSatisfiesExpression">
    | Opaque<"TSTypeAssertion">
    | Opaque<"TSNonNullExpression">
    | Opaque<"TSInstantiationExpression">
    | Opaque<"V8IntrinsicExpression">
    | Opaque<"ComputedMemberExpression">
    | Opaque<"StaticMemberExpression">
    | Opaque<"PrivateFieldExpression">;
  readonly AssignmentTarget:
    | Opaque<"IdentifierReference">
    | Opaque<"TSAsExpression">
    | Opaque<"TSSatisfiesExpression">
    | Opaque<"TSNonNullExpression">
    | Opaque<"TSTypeAssertion">
    | Opaque<"ComputedMemberExpression">
    | Opaque<"StaticMemberExpression">
    | Opaque<"PrivateFieldExpression">
    | Opaque<"ArrayAssignmentTarget">
    | Opaque<"ObjectAssignmentTarget">;
  readonly SimpleAssignmentTarget:
    | Opaque<"IdentifierReference">
    | Opaque<"TSAsExpression">
    | Opaque<"TSSatisfiesExpression">
    | Opaque<"TSNonNullExpression">
    | Opaque<"TSTypeAssertion">
    | Opaque<"ComputedMemberExpression">
    | Opaque<"StaticMemberExpression">
    | Opaque<"PrivateFieldExpression">;
  readonly AssignmentTargetPattern:
    | Opaque<"ArrayAssignmentTarget">
    | Opaque<"ObjectAssignmentTarget">;
  readonly ArrayAssignmentTargetElement:
    | Opaque<"AssignmentTargetWithDefault">
    | Opaque<"IdentifierReference">
    | Opaque<"TSAsExpression">
    | Opaque<"TSSatisfiesExpression">
    | Opaque<"TSNonNullExpression">
    | Opaque<"TSTypeAssertion">
    | Opaque<"ComputedMemberExpression">
    | Opaque<"StaticMemberExpression">
    | Opaque<"PrivateFieldExpression">
    | Opaque<"ArrayAssignmentTarget">
    | Opaque<"ObjectAssignmentTarget">
    | null;
  readonly AssignmentTargetMaybeDefault:
    | Opaque<"AssignmentTargetWithDefault">
    | Opaque<"IdentifierReference">
    | Opaque<"TSAsExpression">
    | Opaque<"TSSatisfiesExpression">
    | Opaque<"TSNonNullExpression">
    | Opaque<"TSTypeAssertion">
    | Opaque<"ComputedMemberExpression">
    | Opaque<"StaticMemberExpression">
    | Opaque<"PrivateFieldExpression">
    | Opaque<"ArrayAssignmentTarget">
    | Opaque<"ObjectAssignmentTarget">;
  readonly AssignmentTargetProperty:
    | Opaque<"AssignmentTargetPropertyIdentifier">
    | Opaque<"AssignmentTargetPropertyProperty">;
  readonly ChainElement:
    | Opaque<"CallExpression">
    | Opaque<"TSNonNullExpression">
    | Opaque<"ComputedMemberExpression">
    | Opaque<"StaticMemberExpression">
    | Opaque<"PrivateFieldExpression">;
  readonly Statement:
    | Opaque<"BlockStatement">
    | Opaque<"BreakStatement">
    | Opaque<"ContinueStatement">
    | Opaque<"DebuggerStatement">
    | Opaque<"DoWhileStatement">
    | Opaque<"EmptyStatement">
    | Opaque<"ExpressionStatement">
    | Opaque<"ForInStatement">
    | Opaque<"ForOfStatement">
    | Opaque<"ForStatement">
    | Opaque<"IfStatement">
    | Opaque<"LabeledStatement">
    | Opaque<"ReturnStatement">
    | Opaque<"SwitchStatement">
    | Opaque<"ThrowStatement">
    | Opaque<"TryStatement">
    | Opaque<"WhileStatement">
    | Opaque<"WithStatement">
    | Opaque<"VariableDeclaration">
    | Opaque<"FunctionDeclaration">
    | Opaque<"TSDeclareFunction">
    | Opaque<"ClassDeclaration">
    | Opaque<"TSTypeAliasDeclaration">
    | Opaque<"TSInterfaceDeclaration">
    | Opaque<"TSEnumDeclaration">
    | Opaque<"TSModuleDeclaration">
    | Opaque<"TSGlobalDeclaration">
    | Opaque<"TSImportEqualsDeclaration">
    | Opaque<"ImportDeclaration">
    | Opaque<"ExportAllDeclaration">
    | Opaque<"ExportDefaultDeclaration">
    | Opaque<"ExportNamedDeclaration">
    | Opaque<"TSExportAssignment">
    | Opaque<"TSNamespaceExportDeclaration">;
  readonly Declaration:
    | Opaque<"VariableDeclaration">
    | Opaque<"FunctionDeclaration">
    | Opaque<"TSDeclareFunction">
    | Opaque<"ClassDeclaration">
    | Opaque<"TSTypeAliasDeclaration">
    | Opaque<"TSInterfaceDeclaration">
    | Opaque<"TSEnumDeclaration">
    | Opaque<"TSModuleDeclaration">
    | Opaque<"TSGlobalDeclaration">
    | Opaque<"TSImportEqualsDeclaration">;
  readonly ForStatementInit:
    | Opaque<"VariableDeclaration">
    | Opaque<"BooleanLiteral">
    | Opaque<"NullLiteral">
    | Opaque<"NumericLiteral">
    | Opaque<"BigIntLiteral">
    | Opaque<"RegExpLiteral">
    | Opaque<"StringLiteral">
    | Opaque<"TemplateLiteral">
    | Opaque<"IdentifierReference">
    | Opaque<"Super">
    | Opaque<"ArrayExpression">
    | Opaque<"ArrowFunctionExpression">
    | Opaque<"AssignmentExpression">
    | Opaque<"AwaitExpression">
    | Opaque<"BinaryExpression">
    | Opaque<"CallExpression">
    | Opaque<"ChainExpression">
    | Opaque<"ClassExpression">
    | Opaque<"ConditionalExpression">
    | Opaque<"FunctionExpression">
    | Opaque<"ImportExpression">
    | Opaque<"LogicalExpression">
    | Opaque<"NewExpression">
    | Opaque<"ObjectExpression">
    | Opaque<"ParenthesizedExpression">
    | Opaque<"SequenceExpression">
    | Opaque<"TaggedTemplateExpression">
    | Opaque<"ThisExpression">
    | Opaque<"UnaryExpression">
    | Opaque<"UpdateExpression">
    | Opaque<"YieldExpression">
    | Opaque<"PrivateInExpression">
    | Opaque<"MetaProperty">
    | Opaque<"JSXElement">
    | Opaque<"JSXFragment">
    | Opaque<"TSAsExpression">
    | Opaque<"TSSatisfiesExpression">
    | Opaque<"TSTypeAssertion">
    | Opaque<"TSNonNullExpression">
    | Opaque<"TSInstantiationExpression">
    | Opaque<"V8IntrinsicExpression">
    | Opaque<"ComputedMemberExpression">
    | Opaque<"StaticMemberExpression">
    | Opaque<"PrivateFieldExpression">;
  readonly ForStatementLeft:
    | Opaque<"VariableDeclaration">
    | Opaque<"IdentifierReference">
    | Opaque<"TSAsExpression">
    | Opaque<"TSSatisfiesExpression">
    | Opaque<"TSNonNullExpression">
    | Opaque<"TSTypeAssertion">
    | Opaque<"ComputedMemberExpression">
    | Opaque<"StaticMemberExpression">
    | Opaque<"PrivateFieldExpression">
    | Opaque<"ArrayAssignmentTarget">
    | Opaque<"ObjectAssignmentTarget">;
  readonly BindingPattern:
    | Opaque<"BindingIdentifier">
    | Opaque<"ObjectPattern">
    | Opaque<"ArrayPattern">
    | Opaque<"AssignmentPattern">;
  readonly ArrayPatternElement:
    | Opaque<"BindingIdentifier">
    | Opaque<"ObjectPattern">
    | Opaque<"ArrayPattern">
    | Opaque<"AssignmentPattern">
    | null;
  readonly ParamPattern:
    | Opaque<"BindingIdentifier">
    | Opaque<"ObjectPattern">
    | Opaque<"ArrayPattern">
    | Opaque<"AssignmentPattern">
    | Opaque<"TSParameterProperty">
    | Opaque<"FormalParameterRest">;
  readonly FormalParameter:
    | Opaque<"BindingIdentifier">
    | Opaque<"ObjectPattern">
    | Opaque<"ArrayPattern">
    | Opaque<"AssignmentPattern">;
  readonly ClassElement:
    | Opaque<"StaticBlock">
    | Opaque<"MethodDefinition">
    | Opaque<"TSAbstractMethodDefinition">
    | Opaque<"PropertyDefinition">
    | Opaque<"TSAbstractPropertyDefinition">
    | Opaque<"AccessorProperty">
    | Opaque<"TSAbstractAccessorProperty">
    | Opaque<"TSIndexSignature">;
  readonly ModuleDeclaration:
    | Opaque<"ImportDeclaration">
    | Opaque<"ExportAllDeclaration">
    | Opaque<"ExportDefaultDeclaration">
    | Opaque<"ExportNamedDeclaration">
    | Opaque<"TSExportAssignment">
    | Opaque<"TSNamespaceExportDeclaration">;
  readonly ImportDeclarationSpecifier:
    | Opaque<"ImportSpecifier">
    | Opaque<"ImportDefaultSpecifier">
    | Opaque<"ImportNamespaceSpecifier">;
  readonly ImportAttributeKey: Opaque<"IdentifierName"> | Opaque<"StringLiteral">;
  readonly ExportDefaultDeclarationKind:
    | Opaque<"FunctionDeclaration">
    | Opaque<"TSDeclareFunction">
    | Opaque<"ClassDeclaration">
    | Opaque<"TSInterfaceDeclaration">
    | Opaque<"BooleanLiteral">
    | Opaque<"NullLiteral">
    | Opaque<"NumericLiteral">
    | Opaque<"BigIntLiteral">
    | Opaque<"RegExpLiteral">
    | Opaque<"StringLiteral">
    | Opaque<"TemplateLiteral">
    | Opaque<"IdentifierReference">
    | Opaque<"Super">
    | Opaque<"ArrayExpression">
    | Opaque<"ArrowFunctionExpression">
    | Opaque<"AssignmentExpression">
    | Opaque<"AwaitExpression">
    | Opaque<"BinaryExpression">
    | Opaque<"CallExpression">
    | Opaque<"ChainExpression">
    | Opaque<"ClassExpression">
    | Opaque<"ConditionalExpression">
    | Opaque<"FunctionExpression">
    | Opaque<"ImportExpression">
    | Opaque<"LogicalExpression">
    | Opaque<"NewExpression">
    | Opaque<"ObjectExpression">
    | Opaque<"ParenthesizedExpression">
    | Opaque<"SequenceExpression">
    | Opaque<"TaggedTemplateExpression">
    | Opaque<"ThisExpression">
    | Opaque<"UnaryExpression">
    | Opaque<"UpdateExpression">
    | Opaque<"YieldExpression">
    | Opaque<"PrivateInExpression">
    | Opaque<"MetaProperty">
    | Opaque<"JSXElement">
    | Opaque<"JSXFragment">
    | Opaque<"TSAsExpression">
    | Opaque<"TSSatisfiesExpression">
    | Opaque<"TSTypeAssertion">
    | Opaque<"TSNonNullExpression">
    | Opaque<"TSInstantiationExpression">
    | Opaque<"V8IntrinsicExpression">
    | Opaque<"ComputedMemberExpression">
    | Opaque<"StaticMemberExpression">
    | Opaque<"PrivateFieldExpression">;
  readonly ModuleExportName:
    | Opaque<"IdentifierName">
    | Opaque<"IdentifierReference">
    | Opaque<"StringLiteral">;
  readonly JSXElementName:
    | Opaque<"JSXIdentifier">
    | Opaque<"JSXNamespacedName">
    | Opaque<"JSXMemberExpression">;
  readonly JSXMemberExpressionObject: Opaque<"JSXIdentifier"> | Opaque<"JSXMemberExpression">;
  readonly JSXExpression:
    | Opaque<"JSXEmptyExpression">
    | Opaque<"BooleanLiteral">
    | Opaque<"NullLiteral">
    | Opaque<"NumericLiteral">
    | Opaque<"BigIntLiteral">
    | Opaque<"RegExpLiteral">
    | Opaque<"StringLiteral">
    | Opaque<"TemplateLiteral">
    | Opaque<"IdentifierReference">
    | Opaque<"Super">
    | Opaque<"ArrayExpression">
    | Opaque<"ArrowFunctionExpression">
    | Opaque<"AssignmentExpression">
    | Opaque<"AwaitExpression">
    | Opaque<"BinaryExpression">
    | Opaque<"CallExpression">
    | Opaque<"ChainExpression">
    | Opaque<"ClassExpression">
    | Opaque<"ConditionalExpression">
    | Opaque<"FunctionExpression">
    | Opaque<"ImportExpression">
    | Opaque<"LogicalExpression">
    | Opaque<"NewExpression">
    | Opaque<"ObjectExpression">
    | Opaque<"ParenthesizedExpression">
    | Opaque<"SequenceExpression">
    | Opaque<"TaggedTemplateExpression">
    | Opaque<"ThisExpression">
    | Opaque<"UnaryExpression">
    | Opaque<"UpdateExpression">
    | Opaque<"YieldExpression">
    | Opaque<"PrivateInExpression">
    | Opaque<"MetaProperty">
    | Opaque<"JSXElement">
    | Opaque<"JSXFragment">
    | Opaque<"TSAsExpression">
    | Opaque<"TSSatisfiesExpression">
    | Opaque<"TSTypeAssertion">
    | Opaque<"TSNonNullExpression">
    | Opaque<"TSInstantiationExpression">
    | Opaque<"V8IntrinsicExpression">
    | Opaque<"ComputedMemberExpression">
    | Opaque<"StaticMemberExpression">
    | Opaque<"PrivateFieldExpression">;
  readonly JSXAttributeItem: Opaque<"JSXAttribute"> | Opaque<"JSXSpreadAttribute">;
  readonly JSXAttributeName: Opaque<"JSXIdentifier"> | Opaque<"JSXNamespacedName">;
  readonly JSXAttributeValue:
    | Opaque<"StringLiteral">
    | Opaque<"JSXExpressionContainer">
    | Opaque<"JSXElement">
    | Opaque<"JSXFragment">;
  readonly JSXChild:
    | Opaque<"JSXText">
    | Opaque<"JSXElement">
    | Opaque<"JSXFragment">
    | Opaque<"JSXExpressionContainer">
    | Opaque<"JSXSpreadChild">;
  readonly TSEnumMemberName:
    | Opaque<"IdentifierName">
    | Opaque<"StringLiteral">
    | Opaque<"TemplateLiteral">;
  readonly TSLiteral:
    | Opaque<"BooleanLiteral">
    | Opaque<"NumericLiteral">
    | Opaque<"BigIntLiteral">
    | Opaque<"StringLiteral">
    | Opaque<"TemplateLiteral">
    | Opaque<"UnaryExpression">;
  readonly TSType:
    | Opaque<"TSAnyKeyword">
    | Opaque<"TSBigIntKeyword">
    | Opaque<"TSBooleanKeyword">
    | Opaque<"TSIntrinsicKeyword">
    | Opaque<"TSNeverKeyword">
    | Opaque<"TSNullKeyword">
    | Opaque<"TSNumberKeyword">
    | Opaque<"TSObjectKeyword">
    | Opaque<"TSStringKeyword">
    | Opaque<"TSSymbolKeyword">
    | Opaque<"TSUndefinedKeyword">
    | Opaque<"TSUnknownKeyword">
    | Opaque<"TSVoidKeyword">
    | Opaque<"TSArrayType">
    | Opaque<"TSConditionalType">
    | Opaque<"TSConstructorType">
    | Opaque<"TSFunctionType">
    | Opaque<"TSImportType">
    | Opaque<"TSIndexedAccessType">
    | Opaque<"TSInferType">
    | Opaque<"TSIntersectionType">
    | Opaque<"TSLiteralType">
    | Opaque<"TSMappedType">
    | Opaque<"TSNamedTupleMember">
    | Opaque<"TSTemplateLiteralType">
    | Opaque<"TSThisType">
    | Opaque<"TSTupleType">
    | Opaque<"TSTypeLiteral">
    | Opaque<"TSTypeOperator">
    | Opaque<"TSTypePredicate">
    | Opaque<"TSTypeQuery">
    | Opaque<"TSTypeReference">
    | Opaque<"TSUnionType">
    | Opaque<"TSParenthesizedType">
    | Opaque<"JSDocNullableType">
    | Opaque<"JSDocNonNullableType">
    | Opaque<"JSDocUnknownType">;
  readonly TSTupleElement:
    | Opaque<"TSOptionalType">
    | Opaque<"TSRestType">
    | Opaque<"TSAnyKeyword">
    | Opaque<"TSBigIntKeyword">
    | Opaque<"TSBooleanKeyword">
    | Opaque<"TSIntrinsicKeyword">
    | Opaque<"TSNeverKeyword">
    | Opaque<"TSNullKeyword">
    | Opaque<"TSNumberKeyword">
    | Opaque<"TSObjectKeyword">
    | Opaque<"TSStringKeyword">
    | Opaque<"TSSymbolKeyword">
    | Opaque<"TSUndefinedKeyword">
    | Opaque<"TSUnknownKeyword">
    | Opaque<"TSVoidKeyword">
    | Opaque<"TSArrayType">
    | Opaque<"TSConditionalType">
    | Opaque<"TSConstructorType">
    | Opaque<"TSFunctionType">
    | Opaque<"TSImportType">
    | Opaque<"TSIndexedAccessType">
    | Opaque<"TSInferType">
    | Opaque<"TSIntersectionType">
    | Opaque<"TSLiteralType">
    | Opaque<"TSMappedType">
    | Opaque<"TSNamedTupleMember">
    | Opaque<"TSTemplateLiteralType">
    | Opaque<"TSThisType">
    | Opaque<"TSTupleType">
    | Opaque<"TSTypeLiteral">
    | Opaque<"TSTypeOperator">
    | Opaque<"TSTypePredicate">
    | Opaque<"TSTypeQuery">
    | Opaque<"TSTypeReference">
    | Opaque<"TSUnionType">
    | Opaque<"TSParenthesizedType">
    | Opaque<"JSDocNullableType">
    | Opaque<"JSDocNonNullableType">
    | Opaque<"JSDocUnknownType">;
  readonly TSTypeName:
    | Opaque<"IdentifierReference">
    | Opaque<"TSQualifiedName">
    | Opaque<"ThisExpression">;
  readonly TSSignature:
    | Opaque<"TSIndexSignature">
    | Opaque<"TSPropertySignature">
    | Opaque<"TSCallSignatureDeclaration">
    | Opaque<"TSConstructSignatureDeclaration">
    | Opaque<"TSMethodSignature">;
  readonly TSTypePredicateName: Opaque<"IdentifierName"> | Opaque<"TSThisType">;
  readonly TSTypeQueryExprName:
    | Opaque<"TSImportType">
    | Opaque<"IdentifierReference">
    | Opaque<"TSQualifiedName">
    | Opaque<"ThisExpression">;
  readonly TSImportTypeQualifier: Opaque<"IdentifierName"> | Opaque<"TSImportTypeQualifiedName">;
  readonly TSModuleReference:
    | Opaque<"TSExternalModuleReference">
    | Opaque<"IdentifierReference">
    | Opaque<"TSQualifiedName">;
  readonly Node:
    | Opaque<"Program">
    | Opaque<"IdentifierName">
    | Opaque<"IdentifierReference">
    | Opaque<"BindingIdentifier">
    | Opaque<"LabelIdentifier">
    | Opaque<"ThisExpression">
    | Opaque<"ArrayExpression">
    | Opaque<"ObjectExpression">
    | Opaque<"ObjectProperty">
    | Opaque<"ObjectMethodProperty">
    | Opaque<"TemplateLiteral">
    | Opaque<"TaggedTemplateExpression">
    | Opaque<"TemplateElement">
    | Opaque<"ComputedMemberExpression">
    | Opaque<"StaticMemberExpression">
    | Opaque<"PrivateFieldExpression">
    | Opaque<"CallExpression">
    | Opaque<"NewExpression">
    | Opaque<"MetaProperty">
    | Opaque<"SpreadElement">
    | Opaque<"UpdateExpression">
    | Opaque<"UnaryExpression">
    | Opaque<"BinaryExpression">
    | Opaque<"PrivateInExpression">
    | Opaque<"LogicalExpression">
    | Opaque<"ConditionalExpression">
    | Opaque<"AssignmentExpression">
    | Opaque<"ArrayAssignmentTarget">
    | Opaque<"ObjectAssignmentTarget">
    | Opaque<"AssignmentTargetRest">
    | Opaque<"AssignmentTargetWithDefault">
    | Opaque<"AssignmentTargetPropertyIdentifier">
    | Opaque<"AssignmentTargetPropertyProperty">
    | Opaque<"SequenceExpression">
    | Opaque<"Super">
    | Opaque<"AwaitExpression">
    | Opaque<"ChainExpression">
    | Opaque<"ParenthesizedExpression">
    | Opaque<"Directive">
    | Opaque<"Hashbang">
    | Opaque<"BlockStatement">
    | Opaque<"VariableDeclaration">
    | Opaque<"VariableDeclarator">
    | Opaque<"EmptyStatement">
    | Opaque<"ExpressionStatement">
    | Opaque<"IfStatement">
    | Opaque<"DoWhileStatement">
    | Opaque<"WhileStatement">
    | Opaque<"ForStatement">
    | Opaque<"ForInStatement">
    | Opaque<"ForOfStatement">
    | Opaque<"ContinueStatement">
    | Opaque<"BreakStatement">
    | Opaque<"ReturnStatement">
    | Opaque<"WithStatement">
    | Opaque<"SwitchStatement">
    | Opaque<"SwitchCase">
    | Opaque<"LabeledStatement">
    | Opaque<"ThrowStatement">
    | Opaque<"TryStatement">
    | Opaque<"CatchClause">
    | Opaque<"DebuggerStatement">
    | Opaque<"AssignmentPattern">
    | Opaque<"ObjectPattern">
    | Opaque<"BindingProperty">
    | Opaque<"ArrayPattern">
    | Opaque<"BindingRestElement">
    | Opaque<"FunctionDeclaration">
    | Opaque<"FunctionExpression">
    | Opaque<"TSDeclareFunction">
    | Opaque<"TSEmptyBodyFunctionExpression">
    | Opaque<"FunctionBody">
    | Opaque<"ArrowFunctionExpression">
    | Opaque<"YieldExpression">
    | Opaque<"ClassDeclaration">
    | Opaque<"ClassExpression">
    | Opaque<"ClassBody">
    | Opaque<"MethodDefinition">
    | Opaque<"TSAbstractMethodDefinition">
    | Opaque<"PropertyDefinition">
    | Opaque<"TSAbstractPropertyDefinition">
    | Opaque<"PrivateIdentifier">
    | Opaque<"StaticBlock">
    | Opaque<"AccessorProperty">
    | Opaque<"TSAbstractAccessorProperty">
    | Opaque<"ImportExpression">
    | Opaque<"ImportDeclaration">
    | Opaque<"ImportSpecifier">
    | Opaque<"ImportDefaultSpecifier">
    | Opaque<"ImportNamespaceSpecifier">
    | Opaque<"ImportAttribute">
    | Opaque<"ExportNamedDeclaration">
    | Opaque<"ExportDefaultDeclaration">
    | Opaque<"ExportAllDeclaration">
    | Opaque<"ExportSpecifier">
    | Opaque<"V8IntrinsicExpression">
    | Opaque<"BooleanLiteral">
    | Opaque<"NullLiteral">
    | Opaque<"NumericLiteral">
    | Opaque<"StringLiteral">
    | Opaque<"BigIntLiteral">
    | Opaque<"RegExpLiteral">
    | Opaque<"JSXElement">
    | Opaque<"JSXOpeningElement">
    | Opaque<"JSXClosingElement">
    | Opaque<"JSXFragment">
    | Opaque<"JSXOpeningFragment">
    | Opaque<"JSXClosingFragment">
    | Opaque<"JSXNamespacedName">
    | Opaque<"JSXMemberExpression">
    | Opaque<"JSXExpressionContainer">
    | Opaque<"JSXEmptyExpression">
    | Opaque<"JSXAttribute">
    | Opaque<"JSXSpreadAttribute">
    | Opaque<"JSXIdentifier">
    | Opaque<"JSXSpreadChild">
    | Opaque<"JSXText">
    | Opaque<"TSThisParameter">
    | Opaque<"TSEnumDeclaration">
    | Opaque<"TSEnumBody">
    | Opaque<"TSEnumMember">
    | Opaque<"TSTypeAnnotation">
    | Opaque<"TSLiteralType">
    | Opaque<"TSConditionalType">
    | Opaque<"TSUnionType">
    | Opaque<"TSIntersectionType">
    | Opaque<"TSParenthesizedType">
    | Opaque<"TSTypeOperator">
    | Opaque<"TSArrayType">
    | Opaque<"TSIndexedAccessType">
    | Opaque<"TSTupleType">
    | Opaque<"TSNamedTupleMember">
    | Opaque<"TSOptionalType">
    | Opaque<"TSRestType">
    | Opaque<"TSAnyKeyword">
    | Opaque<"TSStringKeyword">
    | Opaque<"TSBooleanKeyword">
    | Opaque<"TSNumberKeyword">
    | Opaque<"TSNeverKeyword">
    | Opaque<"TSIntrinsicKeyword">
    | Opaque<"TSUnknownKeyword">
    | Opaque<"TSNullKeyword">
    | Opaque<"TSUndefinedKeyword">
    | Opaque<"TSVoidKeyword">
    | Opaque<"TSSymbolKeyword">
    | Opaque<"TSThisType">
    | Opaque<"TSObjectKeyword">
    | Opaque<"TSBigIntKeyword">
    | Opaque<"TSTypeReference">
    | Opaque<"TSQualifiedName">
    | Opaque<"TSTypeParameterInstantiation">
    | Opaque<"TSTypeParameter">
    | Opaque<"TSTypeParameterDeclaration">
    | Opaque<"TSTypeAliasDeclaration">
    | Opaque<"TSClassImplements">
    | Opaque<"TSInterfaceDeclaration">
    | Opaque<"TSInterfaceBody">
    | Opaque<"TSPropertySignature">
    | Opaque<"TSIndexSignature">
    | Opaque<"TSCallSignatureDeclaration">
    | Opaque<"TSMethodSignature">
    | Opaque<"TSConstructSignatureDeclaration">
    | Opaque<"TSIndexSignatureName">
    | Opaque<"TSInterfaceHeritage">
    | Opaque<"TSTypePredicate">
    | Opaque<"TSModuleDeclaration">
    | Opaque<"TSGlobalDeclaration">
    | Opaque<"TSModuleBlock">
    | Opaque<"TSTypeLiteral">
    | Opaque<"TSInferType">
    | Opaque<"TSTypeQuery">
    | Opaque<"TSImportType">
    | Opaque<"TSImportTypeQualifiedName">
    | Opaque<"TSFunctionType">
    | Opaque<"TSConstructorType">
    | Opaque<"TSMappedType">
    | Opaque<"TSTemplateLiteralType">
    | Opaque<"TSAsExpression">
    | Opaque<"TSSatisfiesExpression">
    | Opaque<"TSTypeAssertion">
    | Opaque<"TSImportEqualsDeclaration">
    | Opaque<"TSExternalModuleReference">
    | Opaque<"TSNonNullExpression">
    | Opaque<"Decorator">
    | Opaque<"TSExportAssignment">
    | Opaque<"TSNamespaceExportDeclaration">
    | Opaque<"TSInstantiationExpression">
    | Opaque<"JSDocNullableType">
    | Opaque<"JSDocNonNullableType">
    | Opaque<"JSDocUnknownType">
    | Opaque<"TSParameterProperty">
    | Opaque<"FormalParameterRest">;
}
export type Program = Abstract["Program"];
export type IdentifierName = Abstract["IdentifierName"];
export type IdentifierReference = Abstract["IdentifierReference"];
export type BindingIdentifier = Abstract["BindingIdentifier"];
export type LabelIdentifier = Abstract["LabelIdentifier"];
export type ThisExpression = Abstract["ThisExpression"];
export type ArrayExpression = Abstract["ArrayExpression"];
export type ObjectExpression = Abstract["ObjectExpression"];
export type ObjectProperty = Abstract["ObjectProperty"];
export type ObjectMethodProperty = Abstract["ObjectMethodProperty"];
export type TemplateLiteral = Abstract["TemplateLiteral"];
export type TaggedTemplateExpression = Abstract["TaggedTemplateExpression"];
export type TemplateElement = Abstract["TemplateElement"];
export type ComputedMemberExpression = Abstract["ComputedMemberExpression"];
export type StaticMemberExpression = Abstract["StaticMemberExpression"];
export type PrivateFieldExpression = Abstract["PrivateFieldExpression"];
export type CallExpression = Abstract["CallExpression"];
export type NewExpression = Abstract["NewExpression"];
export type MetaProperty = Abstract["MetaProperty"];
export type SpreadElement = Abstract["SpreadElement"];
export type UpdateExpression = Abstract["UpdateExpression"];
export type UnaryExpression = Abstract["UnaryExpression"];
export type BinaryExpression = Abstract["BinaryExpression"];
export type PrivateInExpression = Abstract["PrivateInExpression"];
export type LogicalExpression = Abstract["LogicalExpression"];
export type ConditionalExpression = Abstract["ConditionalExpression"];
export type AssignmentExpression = Abstract["AssignmentExpression"];
export type ArrayAssignmentTarget = Abstract["ArrayAssignmentTarget"];
export type ObjectAssignmentTarget = Abstract["ObjectAssignmentTarget"];
export type AssignmentTargetRest = Abstract["AssignmentTargetRest"];
export type AssignmentTargetWithDefault = Abstract["AssignmentTargetWithDefault"];
export type AssignmentTargetPropertyIdentifier = Abstract["AssignmentTargetPropertyIdentifier"];
export type AssignmentTargetPropertyProperty = Abstract["AssignmentTargetPropertyProperty"];
export type SequenceExpression = Abstract["SequenceExpression"];
export type Super = Abstract["Super"];
export type AwaitExpression = Abstract["AwaitExpression"];
export type ChainExpression = Abstract["ChainExpression"];
export type ParenthesizedExpression = Abstract["ParenthesizedExpression"];
export type Directive = Abstract["Directive"];
export type Hashbang = Abstract["Hashbang"];
export type BlockStatement = Abstract["BlockStatement"];
export type VariableDeclaration = Abstract["VariableDeclaration"];
export type VariableDeclarator = Abstract["VariableDeclarator"];
export type EmptyStatement = Abstract["EmptyStatement"];
export type ExpressionStatement = Abstract["ExpressionStatement"];
export type IfStatement = Abstract["IfStatement"];
export type DoWhileStatement = Abstract["DoWhileStatement"];
export type WhileStatement = Abstract["WhileStatement"];
export type ForStatement = Abstract["ForStatement"];
export type ForInStatement = Abstract["ForInStatement"];
export type ForOfStatement = Abstract["ForOfStatement"];
export type ContinueStatement = Abstract["ContinueStatement"];
export type BreakStatement = Abstract["BreakStatement"];
export type ReturnStatement = Abstract["ReturnStatement"];
export type WithStatement = Abstract["WithStatement"];
export type SwitchStatement = Abstract["SwitchStatement"];
export type SwitchCase = Abstract["SwitchCase"];
export type LabeledStatement = Abstract["LabeledStatement"];
export type ThrowStatement = Abstract["ThrowStatement"];
export type TryStatement = Abstract["TryStatement"];
export type CatchClause = Abstract["CatchClause"];
export type DebuggerStatement = Abstract["DebuggerStatement"];
export type AssignmentPattern = Abstract["AssignmentPattern"];
export type ObjectPattern = Abstract["ObjectPattern"];
export type BindingProperty = Abstract["BindingProperty"];
export type ArrayPattern = Abstract["ArrayPattern"];
export type BindingRestElement = Abstract["BindingRestElement"];
export type FunctionDeclaration = Abstract["FunctionDeclaration"];
export type FunctionExpression = Abstract["FunctionExpression"];
export type TSDeclareFunction = Abstract["TSDeclareFunction"];
export type TSEmptyBodyFunctionExpression = Abstract["TSEmptyBodyFunctionExpression"];
export type FormalParameterRest = Abstract["FormalParameterRest"];
export type TSParameterProperty = Abstract["TSParameterProperty"];
export type FunctionBody = Abstract["FunctionBody"];
export type ArrowFunctionExpression = Abstract["ArrowFunctionExpression"];
export type YieldExpression = Abstract["YieldExpression"];
export type ClassDeclaration = Abstract["ClassDeclaration"];
export type ClassExpression = Abstract["ClassExpression"];
export type ClassBody = Abstract["ClassBody"];
export type MethodDefinition = Abstract["MethodDefinition"];
export type TSAbstractMethodDefinition = Abstract["TSAbstractMethodDefinition"];
export type PropertyDefinition = Abstract["PropertyDefinition"];
export type TSAbstractPropertyDefinition = Abstract["TSAbstractPropertyDefinition"];
export type PrivateIdentifier = Abstract["PrivateIdentifier"];
export type StaticBlock = Abstract["StaticBlock"];
export type AccessorProperty = Abstract["AccessorProperty"];
export type TSAbstractAccessorProperty = Abstract["TSAbstractAccessorProperty"];
export type ImportExpression = Abstract["ImportExpression"];
export type ImportDeclaration = Abstract["ImportDeclaration"];
export type ImportSpecifier = Abstract["ImportSpecifier"];
export type ImportDefaultSpecifier = Abstract["ImportDefaultSpecifier"];
export type ImportNamespaceSpecifier = Abstract["ImportNamespaceSpecifier"];
export type ImportAttribute = Abstract["ImportAttribute"];
export type ExportNamedDeclaration = Abstract["ExportNamedDeclaration"];
export type ExportDefaultDeclaration = Abstract["ExportDefaultDeclaration"];
export type ExportAllDeclaration = Abstract["ExportAllDeclaration"];
export type ExportSpecifier = Abstract["ExportSpecifier"];
export type V8IntrinsicExpression = Abstract["V8IntrinsicExpression"];
export type BooleanLiteral = Abstract["BooleanLiteral"];
export type NullLiteral = Abstract["NullLiteral"];
export type NumericLiteral = Abstract["NumericLiteral"];
export type StringLiteral = Abstract["StringLiteral"];
export type BigIntLiteral = Abstract["BigIntLiteral"];
export type RegExpLiteral = Abstract["RegExpLiteral"];
export type JSXElement = Abstract["JSXElement"];
export type JSXOpeningElement = Abstract["JSXOpeningElement"];
export type JSXClosingElement = Abstract["JSXClosingElement"];
export type JSXFragment = Abstract["JSXFragment"];
export type JSXOpeningFragment = Abstract["JSXOpeningFragment"];
export type JSXClosingFragment = Abstract["JSXClosingFragment"];
export type JSXNamespacedName = Abstract["JSXNamespacedName"];
export type JSXMemberExpression = Abstract["JSXMemberExpression"];
export type JSXExpressionContainer = Abstract["JSXExpressionContainer"];
export type JSXEmptyExpression = Abstract["JSXEmptyExpression"];
export type JSXAttribute = Abstract["JSXAttribute"];
export type JSXSpreadAttribute = Abstract["JSXSpreadAttribute"];
export type JSXIdentifier = Abstract["JSXIdentifier"];
export type JSXSpreadChild = Abstract["JSXSpreadChild"];
export type JSXText = Abstract["JSXText"];
export type TSThisParameter = Abstract["TSThisParameter"];
export type TSEnumDeclaration = Abstract["TSEnumDeclaration"];
export type TSEnumBody = Abstract["TSEnumBody"];
export type TSEnumMember = Abstract["TSEnumMember"];
export type TSTypeAnnotation = Abstract["TSTypeAnnotation"];
export type TSLiteralType = Abstract["TSLiteralType"];
export type TSConditionalType = Abstract["TSConditionalType"];
export type TSUnionType = Abstract["TSUnionType"];
export type TSIntersectionType = Abstract["TSIntersectionType"];
export type TSParenthesizedType = Abstract["TSParenthesizedType"];
export type TSTypeOperator = Abstract["TSTypeOperator"];
export type TSArrayType = Abstract["TSArrayType"];
export type TSIndexedAccessType = Abstract["TSIndexedAccessType"];
export type TSTupleType = Abstract["TSTupleType"];
export type TSNamedTupleMember = Abstract["TSNamedTupleMember"];
export type TSOptionalType = Abstract["TSOptionalType"];
export type TSRestType = Abstract["TSRestType"];
export type TSAnyKeyword = Abstract["TSAnyKeyword"];
export type TSStringKeyword = Abstract["TSStringKeyword"];
export type TSBooleanKeyword = Abstract["TSBooleanKeyword"];
export type TSNumberKeyword = Abstract["TSNumberKeyword"];
export type TSNeverKeyword = Abstract["TSNeverKeyword"];
export type TSIntrinsicKeyword = Abstract["TSIntrinsicKeyword"];
export type TSUnknownKeyword = Abstract["TSUnknownKeyword"];
export type TSNullKeyword = Abstract["TSNullKeyword"];
export type TSUndefinedKeyword = Abstract["TSUndefinedKeyword"];
export type TSVoidKeyword = Abstract["TSVoidKeyword"];
export type TSSymbolKeyword = Abstract["TSSymbolKeyword"];
export type TSThisType = Abstract["TSThisType"];
export type TSObjectKeyword = Abstract["TSObjectKeyword"];
export type TSBigIntKeyword = Abstract["TSBigIntKeyword"];
export type TSTypeReference = Abstract["TSTypeReference"];
export type TSQualifiedName = Abstract["TSQualifiedName"];
export type TSTypeParameterInstantiation = Abstract["TSTypeParameterInstantiation"];
export type TSTypeParameter = Abstract["TSTypeParameter"];
export type TSTypeParameterDeclaration = Abstract["TSTypeParameterDeclaration"];
export type TSTypeAliasDeclaration = Abstract["TSTypeAliasDeclaration"];
export type TSClassImplements = Abstract["TSClassImplements"];
export type TSInterfaceDeclaration = Abstract["TSInterfaceDeclaration"];
export type TSInterfaceBody = Abstract["TSInterfaceBody"];
export type TSPropertySignature = Abstract["TSPropertySignature"];
export type TSIndexSignature = Abstract["TSIndexSignature"];
export type TSCallSignatureDeclaration = Abstract["TSCallSignatureDeclaration"];
export type TSMethodSignature = Abstract["TSMethodSignature"];
export type TSConstructSignatureDeclaration = Abstract["TSConstructSignatureDeclaration"];
export type TSIndexSignatureName = Abstract["TSIndexSignatureName"];
export type TSInterfaceHeritage = Abstract["TSInterfaceHeritage"];
export type TSTypePredicate = Abstract["TSTypePredicate"];
export type TSModuleDeclaration = Abstract["TSModuleDeclaration"];
export type TSGlobalDeclaration = Abstract["TSGlobalDeclaration"];
export type TSModuleBlock = Abstract["TSModuleBlock"];
export type TSTypeLiteral = Abstract["TSTypeLiteral"];
export type TSInferType = Abstract["TSInferType"];
export type TSTypeQuery = Abstract["TSTypeQuery"];
export type TSImportType = Abstract["TSImportType"];
export type TSImportTypeQualifiedName = Abstract["TSImportTypeQualifiedName"];
export type TSFunctionType = Abstract["TSFunctionType"];
export type TSConstructorType = Abstract["TSConstructorType"];
export type TSMappedType = Abstract["TSMappedType"];
export type TSTemplateLiteralType = Abstract["TSTemplateLiteralType"];
export type TSAsExpression = Abstract["TSAsExpression"];
export type TSSatisfiesExpression = Abstract["TSSatisfiesExpression"];
export type TSTypeAssertion = Abstract["TSTypeAssertion"];
export type TSImportEqualsDeclaration = Abstract["TSImportEqualsDeclaration"];
export type TSExternalModuleReference = Abstract["TSExternalModuleReference"];
export type TSNonNullExpression = Abstract["TSNonNullExpression"];
export type Decorator = Abstract["Decorator"];
export type TSExportAssignment = Abstract["TSExportAssignment"];
export type TSNamespaceExportDeclaration = Abstract["TSNamespaceExportDeclaration"];
export type TSInstantiationExpression = Abstract["TSInstantiationExpression"];
export type JSDocNullableType = Abstract["JSDocNullableType"];
export type JSDocNonNullableType = Abstract["JSDocNonNullableType"];
export type JSDocUnknownType = Abstract["JSDocUnknownType"];
export type Expression = Abstract["Expression"];
export type ArrayExpressionElement = Abstract["ArrayExpressionElement"];
export type ObjectPropertyKind = Abstract["ObjectPropertyKind"];
export type PropertyKey = Abstract["PropertyKey"];
export type MemberExpression = Abstract["MemberExpression"];
export type Argument = Abstract["Argument"];
export type AssignmentTarget = Abstract["AssignmentTarget"];
export type SimpleAssignmentTarget = Abstract["SimpleAssignmentTarget"];
export type AssignmentTargetPattern = Abstract["AssignmentTargetPattern"];
export type ArrayAssignmentTargetElement = Abstract["ArrayAssignmentTargetElement"];
export type AssignmentTargetMaybeDefault = Abstract["AssignmentTargetMaybeDefault"];
export type AssignmentTargetProperty = Abstract["AssignmentTargetProperty"];
export type ChainElement = Abstract["ChainElement"];
export type Statement = Abstract["Statement"];
export type Declaration = Abstract["Declaration"];
export type ForStatementInit = Abstract["ForStatementInit"];
export type ForStatementLeft = Abstract["ForStatementLeft"];
export type BindingPattern = Abstract["BindingPattern"];
export type ArrayPatternElement = Abstract["ArrayPatternElement"];
export type ParamPattern = Abstract["ParamPattern"];
export type FormalParameter = Abstract["FormalParameter"];
export type ClassElement = Abstract["ClassElement"];
export type ModuleDeclaration = Abstract["ModuleDeclaration"];
export type ImportDeclarationSpecifier = Abstract["ImportDeclarationSpecifier"];
export type ImportAttributeKey = Abstract["ImportAttributeKey"];
export type ExportDefaultDeclarationKind = Abstract["ExportDefaultDeclarationKind"];
export type ModuleExportName = Abstract["ModuleExportName"];
export type JSXElementName = Abstract["JSXElementName"];
export type JSXMemberExpressionObject = Abstract["JSXMemberExpressionObject"];
export type JSXExpression = Abstract["JSXExpression"];
export type JSXAttributeItem = Abstract["JSXAttributeItem"];
export type JSXAttributeName = Abstract["JSXAttributeName"];
export type JSXAttributeValue = Abstract["JSXAttributeValue"];
export type JSXChild = Abstract["JSXChild"];
export type TSEnumMemberName = Abstract["TSEnumMemberName"];
export type TSLiteral = Abstract["TSLiteral"];
export type TSType = Abstract["TSType"];
export type TSTupleElement = Abstract["TSTupleElement"];
export type TSTypeName = Abstract["TSTypeName"];
export type TSSignature = Abstract["TSSignature"];
export type TSTypePredicateName = Abstract["TSTypePredicateName"];
export type TSTypeQueryExprName = Abstract["TSTypeQueryExprName"];
export type TSImportTypeQualifier = Abstract["TSImportTypeQualifier"];
export type TSModuleReference = Abstract["TSModuleReference"];
export type Node = Abstract["Node"];
export type TemplateElementValue = ir.TemplateElementValue;
export type ObjectMethodKind = ir.ObjectMethodKind;
export type VariableDeclarationKind = ir.VariableDeclarationKind;
export type FunctionType = ir.FunctionType;
export type ClassType = ir.ClassType;
export type MethodDefinitionType = ir.MethodDefinitionType;
export type PropertyDefinitionType = ir.PropertyDefinitionType;
export type MethodDefinitionKind = ir.MethodDefinitionKind;
export type AccessorPropertyType = ir.AccessorPropertyType;
export type ImportPhase = ir.ImportPhase;
export type TSTypeOperatorOperator = ir.TSTypeOperatorOperator;
export type TSAccessibility = ir.TSAccessibility;
export type TSMethodSignatureKind = ir.TSMethodSignatureKind;
export type TSModuleDeclarationKind = ir.TSModuleDeclarationKind;
export type TSMappedTypeModifierOperator = ir.TSMappedTypeModifierOperator;
export type ImportOrExportKind = ir.ImportOrExportKind;
export type ModuleKind = ir.ModuleKind;
export type AssignmentOperator = ir.AssignmentOperator;
export type BinaryOperator = ir.BinaryOperator;
export type LogicalOperator = ir.LogicalOperator;
export type UnaryOperator = ir.UnaryOperator;
export type UpdateOperator = ir.UpdateOperator;
export interface Operations<L extends Library = Abstract> {
  readonly isProgram: (value: unknown) => value is L["Program"];
  readonly programBody: (node: L["Program"]) => readonly (L["Directive"] | L["Statement"])[];
  readonly programSourceType: (node: L["Program"]) => ir.ModuleKind;
  readonly programHashbang: (node: L["Program"]) => L["Hashbang"] | null;
  readonly createProgram: (fields: {
    body: (L["Directive"] | L["Statement"])[];
    sourceType: ir.ModuleKind;
    hashbang: L["Hashbang"] | null;
  }) => L["Program"];
  readonly isIdentifier: (
    value: unknown,
  ) => value is
    | L["IdentifierName"]
    | L["IdentifierReference"]
    | L["BindingIdentifier"]
    | L["LabelIdentifier"]
    | L["TSThisParameter"]
    | L["TSIndexSignatureName"];
  readonly identifierDecorators: (
    node:
      | L["IdentifierName"]
      | L["IdentifierReference"]
      | L["BindingIdentifier"]
      | L["LabelIdentifier"]
      | L["TSThisParameter"]
      | L["TSIndexSignatureName"],
  ) => readonly [] | readonly L["Decorator"][];
  readonly identifierName: (
    node:
      | L["IdentifierName"]
      | L["IdentifierReference"]
      | L["BindingIdentifier"]
      | L["LabelIdentifier"]
      | L["TSThisParameter"]
      | L["TSIndexSignatureName"],
  ) => string | symbol | "this";
  readonly identifierOptional: (
    node:
      | L["IdentifierName"]
      | L["IdentifierReference"]
      | L["BindingIdentifier"]
      | L["LabelIdentifier"]
      | L["TSThisParameter"]
      | L["TSIndexSignatureName"],
  ) => false | boolean;
  readonly identifierTypeAnnotation: (
    node:
      | L["IdentifierName"]
      | L["IdentifierReference"]
      | L["BindingIdentifier"]
      | L["LabelIdentifier"]
      | L["TSThisParameter"]
      | L["TSIndexSignatureName"],
  ) => null | L["TSTypeAnnotation"];
  readonly createIdentifierName: (fields: {
    decorators: [];
    name: string;
    optional: false;
    typeAnnotation: null;
  }) => L["IdentifierName"];
  readonly createIdentifierReference: (fields: {
    decorators: [];
    name: string | symbol;
    optional: false;
    typeAnnotation: null;
  }) => L["IdentifierReference"];
  readonly createBindingIdentifier: (fields: {
    decorators: L["Decorator"][];
    name: string | symbol;
    optional: boolean;
    typeAnnotation: L["TSTypeAnnotation"] | null;
  }) => L["BindingIdentifier"];
  readonly createLabelIdentifier: (fields: {
    decorators: [];
    name: string | symbol;
    optional: false;
    typeAnnotation: null;
  }) => L["LabelIdentifier"];
  readonly createTSThisParameter: (fields: {
    decorators: [];
    name: "this";
    optional: false;
    typeAnnotation: L["TSTypeAnnotation"] | null;
  }) => L["TSThisParameter"];
  readonly createTSIndexSignatureName: (fields: {
    decorators: [];
    name: string;
    optional: false;
    typeAnnotation: L["TSTypeAnnotation"];
  }) => L["TSIndexSignatureName"];
  readonly isThisExpression: (value: unknown) => value is L["ThisExpression"];
  readonly createThisExpression: () => L["ThisExpression"];
  readonly isArrayExpression: (value: unknown) => value is L["ArrayExpression"];
  readonly arrayExpressionElements: (
    node: L["ArrayExpression"],
  ) => readonly L["ArrayExpressionElement"][];
  readonly createArrayExpression: (fields: {
    elements: L["ArrayExpressionElement"][];
  }) => L["ArrayExpression"];
  readonly isObjectExpression: (value: unknown) => value is L["ObjectExpression"];
  readonly objectExpressionProperties: (
    node: L["ObjectExpression"],
  ) => readonly L["ObjectPropertyKind"][];
  readonly createObjectExpression: (fields: {
    properties: L["ObjectPropertyKind"][];
  }) => L["ObjectExpression"];
  readonly isProperty: (
    value: unknown,
  ) => value is
    | L["ObjectProperty"]
    | L["ObjectMethodProperty"]
    | L["AssignmentTargetPropertyIdentifier"]
    | L["AssignmentTargetPropertyProperty"]
    | L["BindingProperty"];
  readonly propertyKind: (
    node:
      | L["ObjectProperty"]
      | L["ObjectMethodProperty"]
      | L["AssignmentTargetPropertyIdentifier"]
      | L["AssignmentTargetPropertyProperty"]
      | L["BindingProperty"],
  ) => "init" | ir.ObjectMethodKind;
  readonly propertyKey: (
    node:
      | L["ObjectProperty"]
      | L["ObjectMethodProperty"]
      | L["AssignmentTargetPropertyIdentifier"]
      | L["AssignmentTargetPropertyProperty"]
      | L["BindingProperty"],
  ) => L["PropertyKey"] | L["IdentifierReference"];
  readonly propertyValue: (
    node:
      | L["ObjectProperty"]
      | L["ObjectMethodProperty"]
      | L["AssignmentTargetPropertyIdentifier"]
      | L["AssignmentTargetPropertyProperty"]
      | L["BindingProperty"],
  ) =>
    | L["Expression"]
    | L["FunctionExpression"]
    | L["IdentifierReference"]
    | L["AssignmentTargetWithDefault"]
    | L["AssignmentTargetMaybeDefault"]
    | L["BindingPattern"];
  readonly propertyMethod: (
    node:
      | L["ObjectProperty"]
      | L["ObjectMethodProperty"]
      | L["AssignmentTargetPropertyIdentifier"]
      | L["AssignmentTargetPropertyProperty"]
      | L["BindingProperty"],
  ) => false | boolean;
  readonly propertyShorthand: (
    node:
      | L["ObjectProperty"]
      | L["ObjectMethodProperty"]
      | L["AssignmentTargetPropertyIdentifier"]
      | L["AssignmentTargetPropertyProperty"]
      | L["BindingProperty"],
  ) => boolean | false | true;
  readonly propertyComputed: (
    node:
      | L["ObjectProperty"]
      | L["ObjectMethodProperty"]
      | L["AssignmentTargetPropertyIdentifier"]
      | L["AssignmentTargetPropertyProperty"]
      | L["BindingProperty"],
  ) => boolean | false;
  readonly propertyOptional: (
    node:
      | L["ObjectProperty"]
      | L["ObjectMethodProperty"]
      | L["AssignmentTargetPropertyIdentifier"]
      | L["AssignmentTargetPropertyProperty"]
      | L["BindingProperty"],
  ) => false;
  readonly createObjectProperty: (fields: {
    kind: "init";
    key: L["PropertyKey"];
    value: L["Expression"];
    method: false;
    shorthand: boolean;
    computed: boolean;
    optional: false;
  }) => L["ObjectProperty"];
  readonly createObjectMethodProperty: (fields: {
    kind: ir.ObjectMethodKind;
    key: L["PropertyKey"];
    value: L["FunctionExpression"];
    method: boolean;
    shorthand: false;
    computed: boolean;
    optional: false;
  }) => L["ObjectMethodProperty"];
  readonly createAssignmentTargetPropertyIdentifier: (fields: {
    kind: "init";
    key: L["IdentifierReference"];
    value: L["IdentifierReference"] | L["AssignmentTargetWithDefault"];
    method: false;
    shorthand: true;
    computed: false;
    optional: false;
  }) => L["AssignmentTargetPropertyIdentifier"];
  readonly createAssignmentTargetPropertyProperty: (fields: {
    kind: "init";
    key: L["PropertyKey"];
    value: L["AssignmentTargetMaybeDefault"];
    method: false;
    shorthand: false;
    computed: boolean;
    optional: false;
  }) => L["AssignmentTargetPropertyProperty"];
  readonly createBindingProperty: (fields: {
    kind: "init";
    key: L["PropertyKey"];
    value: L["BindingPattern"];
    method: false;
    shorthand: boolean;
    computed: boolean;
    optional: false;
  }) => L["BindingProperty"];
  readonly isTemplateLiteral: (value: unknown) => value is L["TemplateLiteral"];
  readonly templateLiteralQuasis: (node: L["TemplateLiteral"]) => readonly L["TemplateElement"][];
  readonly templateLiteralExpressions: (node: L["TemplateLiteral"]) => readonly L["Expression"][];
  readonly createTemplateLiteral: (fields: {
    quasis: L["TemplateElement"][];
    expressions: L["Expression"][];
  }) => L["TemplateLiteral"];
  readonly isTaggedTemplateExpression: (value: unknown) => value is L["TaggedTemplateExpression"];
  readonly taggedTemplateExpressionTag: (node: L["TaggedTemplateExpression"]) => L["Expression"];
  readonly taggedTemplateExpressionTypeArguments: (
    node: L["TaggedTemplateExpression"],
  ) => L["TSTypeParameterInstantiation"] | null;
  readonly taggedTemplateExpressionQuasi: (
    node: L["TaggedTemplateExpression"],
  ) => L["TemplateLiteral"];
  readonly createTaggedTemplateExpression: (fields: {
    tag: L["Expression"];
    typeArguments: L["TSTypeParameterInstantiation"] | null;
    quasi: L["TemplateLiteral"];
  }) => L["TaggedTemplateExpression"];
  readonly isTemplateElement: (value: unknown) => value is L["TemplateElement"];
  readonly templateElementValue: (node: L["TemplateElement"]) => ir.TemplateElementValue;
  readonly templateElementTail: (node: L["TemplateElement"]) => boolean;
  readonly createTemplateElement: (fields: {
    value: ir.TemplateElementValue;
    tail: boolean;
  }) => L["TemplateElement"];
  readonly isMemberExpression: (
    value: unknown,
  ) => value is
    | L["ComputedMemberExpression"]
    | L["StaticMemberExpression"]
    | L["PrivateFieldExpression"];
  readonly memberExpressionObject: (
    node: L["ComputedMemberExpression"] | L["StaticMemberExpression"] | L["PrivateFieldExpression"],
  ) => L["Expression"];
  readonly memberExpressionProperty: (
    node: L["ComputedMemberExpression"] | L["StaticMemberExpression"] | L["PrivateFieldExpression"],
  ) => L["Expression"] | L["IdentifierName"] | L["PrivateIdentifier"];
  readonly memberExpressionOptional: (
    node: L["ComputedMemberExpression"] | L["StaticMemberExpression"] | L["PrivateFieldExpression"],
  ) => boolean;
  readonly memberExpressionComputed: (
    node: L["ComputedMemberExpression"] | L["StaticMemberExpression"] | L["PrivateFieldExpression"],
  ) => true | false;
  readonly createComputedMemberExpression: (fields: {
    object: L["Expression"];
    property: L["Expression"];
    optional: boolean;
    computed: true;
  }) => L["ComputedMemberExpression"];
  readonly createStaticMemberExpression: (fields: {
    object: L["Expression"];
    property: L["IdentifierName"];
    optional: boolean;
    computed: false;
  }) => L["StaticMemberExpression"];
  readonly createPrivateFieldExpression: (fields: {
    object: L["Expression"];
    property: L["PrivateIdentifier"];
    optional: boolean;
    computed: false;
  }) => L["PrivateFieldExpression"];
  readonly isCallExpression: (value: unknown) => value is L["CallExpression"];
  readonly callExpressionCallee: (node: L["CallExpression"]) => L["Expression"];
  readonly callExpressionTypeArguments: (
    node: L["CallExpression"],
  ) => L["TSTypeParameterInstantiation"] | null;
  readonly callExpressionArguments: (node: L["CallExpression"]) => readonly L["Argument"][];
  readonly callExpressionOptional: (node: L["CallExpression"]) => boolean;
  readonly createCallExpression: (fields: {
    callee: L["Expression"];
    typeArguments: L["TSTypeParameterInstantiation"] | null;
    arguments: L["Argument"][];
    optional: boolean;
  }) => L["CallExpression"];
  readonly isNewExpression: (value: unknown) => value is L["NewExpression"];
  readonly newExpressionCallee: (node: L["NewExpression"]) => L["Expression"];
  readonly newExpressionTypeArguments: (
    node: L["NewExpression"],
  ) => L["TSTypeParameterInstantiation"] | null;
  readonly newExpressionArguments: (node: L["NewExpression"]) => readonly L["Argument"][];
  readonly createNewExpression: (fields: {
    callee: L["Expression"];
    typeArguments: L["TSTypeParameterInstantiation"] | null;
    arguments: L["Argument"][];
  }) => L["NewExpression"];
  readonly isMetaProperty: (value: unknown) => value is L["MetaProperty"];
  readonly metaPropertyMeta: (node: L["MetaProperty"]) => L["IdentifierName"];
  readonly metaPropertyProperty: (node: L["MetaProperty"]) => L["IdentifierName"];
  readonly createMetaProperty: (fields: {
    meta: L["IdentifierName"];
    property: L["IdentifierName"];
  }) => L["MetaProperty"];
  readonly isSpreadElement: (value: unknown) => value is L["SpreadElement"];
  readonly spreadElementArgument: (node: L["SpreadElement"]) => L["Expression"];
  readonly createSpreadElement: (fields: { argument: L["Expression"] }) => L["SpreadElement"];
  readonly isUpdateExpression: (value: unknown) => value is L["UpdateExpression"];
  readonly updateExpressionOperator: (node: L["UpdateExpression"]) => ir.UpdateOperator;
  readonly updateExpressionPrefix: (node: L["UpdateExpression"]) => boolean;
  readonly updateExpressionArgument: (node: L["UpdateExpression"]) => L["SimpleAssignmentTarget"];
  readonly createUpdateExpression: (fields: {
    operator: ir.UpdateOperator;
    prefix: boolean;
    argument: L["SimpleAssignmentTarget"];
  }) => L["UpdateExpression"];
  readonly isUnaryExpression: (value: unknown) => value is L["UnaryExpression"];
  readonly unaryExpressionOperator: (node: L["UnaryExpression"]) => ir.UnaryOperator;
  readonly unaryExpressionArgument: (node: L["UnaryExpression"]) => L["Expression"];
  readonly unaryExpressionPrefix: (node: L["UnaryExpression"]) => true;
  readonly createUnaryExpression: (fields: {
    operator: ir.UnaryOperator;
    argument: L["Expression"];
    prefix: true;
  }) => L["UnaryExpression"];
  readonly isBinaryExpression: (
    value: unknown,
  ) => value is L["BinaryExpression"] | L["PrivateInExpression"];
  readonly binaryExpressionLeft: (
    node: L["BinaryExpression"] | L["PrivateInExpression"],
  ) => L["Expression"] | L["PrivateIdentifier"];
  readonly binaryExpressionOperator: (
    node: L["BinaryExpression"] | L["PrivateInExpression"],
  ) => ir.BinaryOperator | "in";
  readonly binaryExpressionRight: (
    node: L["BinaryExpression"] | L["PrivateInExpression"],
  ) => L["Expression"];
  readonly createBinaryExpression: (fields: {
    left: L["Expression"];
    operator: ir.BinaryOperator;
    right: L["Expression"];
  }) => L["BinaryExpression"];
  readonly createPrivateInExpression: (fields: {
    left: L["PrivateIdentifier"];
    operator: "in";
    right: L["Expression"];
  }) => L["PrivateInExpression"];
  readonly isLogicalExpression: (value: unknown) => value is L["LogicalExpression"];
  readonly logicalExpressionLeft: (node: L["LogicalExpression"]) => L["Expression"];
  readonly logicalExpressionOperator: (node: L["LogicalExpression"]) => ir.LogicalOperator;
  readonly logicalExpressionRight: (node: L["LogicalExpression"]) => L["Expression"];
  readonly createLogicalExpression: (fields: {
    left: L["Expression"];
    operator: ir.LogicalOperator;
    right: L["Expression"];
  }) => L["LogicalExpression"];
  readonly isConditionalExpression: (value: unknown) => value is L["ConditionalExpression"];
  readonly conditionalExpressionTest: (node: L["ConditionalExpression"]) => L["Expression"];
  readonly conditionalExpressionConsequent: (node: L["ConditionalExpression"]) => L["Expression"];
  readonly conditionalExpressionAlternate: (node: L["ConditionalExpression"]) => L["Expression"];
  readonly createConditionalExpression: (fields: {
    test: L["Expression"];
    consequent: L["Expression"];
    alternate: L["Expression"];
  }) => L["ConditionalExpression"];
  readonly isAssignmentExpression: (value: unknown) => value is L["AssignmentExpression"];
  readonly assignmentExpressionOperator: (node: L["AssignmentExpression"]) => ir.AssignmentOperator;
  readonly assignmentExpressionLeft: (node: L["AssignmentExpression"]) => L["AssignmentTarget"];
  readonly assignmentExpressionRight: (node: L["AssignmentExpression"]) => L["Expression"];
  readonly createAssignmentExpression: (fields: {
    operator: ir.AssignmentOperator;
    left: L["AssignmentTarget"];
    right: L["Expression"];
  }) => L["AssignmentExpression"];
  readonly isArrayPattern: (
    value: unknown,
  ) => value is L["ArrayAssignmentTarget"] | L["ArrayPattern"];
  readonly arrayPatternDecorators: (
    node: L["ArrayAssignmentTarget"] | L["ArrayPattern"],
  ) => readonly [] | readonly L["Decorator"][];
  readonly arrayPatternElements: (
    node: L["ArrayAssignmentTarget"] | L["ArrayPattern"],
  ) =>
    | readonly (L["ArrayAssignmentTargetElement"] | L["AssignmentTargetRest"])[]
    | readonly (L["ArrayPatternElement"] | L["BindingRestElement"])[];
  readonly arrayPatternOptional: (
    node: L["ArrayAssignmentTarget"] | L["ArrayPattern"],
  ) => false | boolean;
  readonly arrayPatternTypeAnnotation: (
    node: L["ArrayAssignmentTarget"] | L["ArrayPattern"],
  ) => null | L["TSTypeAnnotation"];
  readonly createArrayAssignmentTarget: (fields: {
    decorators: [];
    elements: (L["ArrayAssignmentTargetElement"] | L["AssignmentTargetRest"])[];
    optional: false;
    typeAnnotation: null;
  }) => L["ArrayAssignmentTarget"];
  readonly createArrayPattern: (fields: {
    decorators: L["Decorator"][];
    elements: (L["ArrayPatternElement"] | L["BindingRestElement"])[];
    optional: boolean;
    typeAnnotation: L["TSTypeAnnotation"] | null;
  }) => L["ArrayPattern"];
  readonly isObjectPattern: (
    value: unknown,
  ) => value is L["ObjectAssignmentTarget"] | L["ObjectPattern"];
  readonly objectPatternDecorators: (
    node: L["ObjectAssignmentTarget"] | L["ObjectPattern"],
  ) => readonly [] | readonly L["Decorator"][];
  readonly objectPatternProperties: (
    node: L["ObjectAssignmentTarget"] | L["ObjectPattern"],
  ) =>
    | readonly (L["AssignmentTargetProperty"] | L["AssignmentTargetRest"])[]
    | readonly (L["BindingProperty"] | L["BindingRestElement"])[];
  readonly objectPatternOptional: (
    node: L["ObjectAssignmentTarget"] | L["ObjectPattern"],
  ) => false | boolean;
  readonly objectPatternTypeAnnotation: (
    node: L["ObjectAssignmentTarget"] | L["ObjectPattern"],
  ) => null | L["TSTypeAnnotation"];
  readonly createObjectAssignmentTarget: (fields: {
    decorators: [];
    properties: (L["AssignmentTargetProperty"] | L["AssignmentTargetRest"])[];
    optional: false;
    typeAnnotation: null;
  }) => L["ObjectAssignmentTarget"];
  readonly createObjectPattern: (fields: {
    decorators: L["Decorator"][];
    properties: (L["BindingProperty"] | L["BindingRestElement"])[];
    optional: boolean;
    typeAnnotation: L["TSTypeAnnotation"] | null;
  }) => L["ObjectPattern"];
  readonly isRestElement: (
    value: unknown,
  ) => value is L["AssignmentTargetRest"] | L["BindingRestElement"] | L["FormalParameterRest"];
  readonly restElementDecorators: (
    node: L["AssignmentTargetRest"] | L["BindingRestElement"] | L["FormalParameterRest"],
  ) => readonly [] | readonly L["Decorator"][];
  readonly restElementArgument: (
    node: L["AssignmentTargetRest"] | L["BindingRestElement"] | L["FormalParameterRest"],
  ) => L["AssignmentTarget"] | L["BindingPattern"];
  readonly restElementOptional: (
    node: L["AssignmentTargetRest"] | L["BindingRestElement"] | L["FormalParameterRest"],
  ) => false | boolean;
  readonly restElementTypeAnnotation: (
    node: L["AssignmentTargetRest"] | L["BindingRestElement"] | L["FormalParameterRest"],
  ) => null | L["TSTypeAnnotation"];
  readonly restElementValue: (
    node: L["AssignmentTargetRest"] | L["BindingRestElement"] | L["FormalParameterRest"],
  ) => null;
  readonly createAssignmentTargetRest: (fields: {
    decorators: [];
    argument: L["AssignmentTarget"];
    optional: false;
    typeAnnotation: null;
    value: null;
  }) => L["AssignmentTargetRest"];
  readonly createBindingRestElement: (fields: {
    decorators: [];
    argument: L["BindingPattern"];
    optional: false;
    typeAnnotation: L["TSTypeAnnotation"] | null;
    value: null;
  }) => L["BindingRestElement"];
  readonly createFormalParameterRest: (fields: {
    argument: L["BindingPattern"];
    decorators: L["Decorator"][];
    optional: boolean;
    typeAnnotation: L["TSTypeAnnotation"] | null;
    value: null;
  }) => L["FormalParameterRest"];
  readonly isAssignmentPattern: (
    value: unknown,
  ) => value is L["AssignmentTargetWithDefault"] | L["AssignmentPattern"];
  readonly assignmentPatternDecorators: (
    node: L["AssignmentTargetWithDefault"] | L["AssignmentPattern"],
  ) => readonly [] | readonly L["Decorator"][];
  readonly assignmentPatternLeft: (
    node: L["AssignmentTargetWithDefault"] | L["AssignmentPattern"],
  ) => L["AssignmentTarget"] | L["BindingPattern"];
  readonly assignmentPatternRight: (
    node: L["AssignmentTargetWithDefault"] | L["AssignmentPattern"],
  ) => L["Expression"];
  readonly assignmentPatternOptional: (
    node: L["AssignmentTargetWithDefault"] | L["AssignmentPattern"],
  ) => false;
  readonly assignmentPatternTypeAnnotation: (
    node: L["AssignmentTargetWithDefault"] | L["AssignmentPattern"],
  ) => null;
  readonly createAssignmentTargetWithDefault: (fields: {
    decorators: [];
    left: L["AssignmentTarget"];
    right: L["Expression"];
    optional: false;
    typeAnnotation: null;
  }) => L["AssignmentTargetWithDefault"];
  readonly createAssignmentPattern: (fields: {
    decorators: L["Decorator"][];
    left: L["BindingPattern"];
    right: L["Expression"];
    optional: false;
    typeAnnotation: null;
  }) => L["AssignmentPattern"];
  readonly isSequenceExpression: (value: unknown) => value is L["SequenceExpression"];
  readonly sequenceExpressionExpressions: (
    node: L["SequenceExpression"],
  ) => readonly L["Expression"][];
  readonly createSequenceExpression: (fields: {
    expressions: L["Expression"][];
  }) => L["SequenceExpression"];
  readonly isSuper: (value: unknown) => value is L["Super"];
  readonly createSuper: () => L["Super"];
  readonly isAwaitExpression: (value: unknown) => value is L["AwaitExpression"];
  readonly awaitExpressionArgument: (node: L["AwaitExpression"]) => L["Expression"];
  readonly createAwaitExpression: (fields: { argument: L["Expression"] }) => L["AwaitExpression"];
  readonly isChainExpression: (value: unknown) => value is L["ChainExpression"];
  readonly chainExpressionExpression: (node: L["ChainExpression"]) => L["ChainElement"];
  readonly createChainExpression: (fields: {
    expression: L["ChainElement"];
  }) => L["ChainExpression"];
  readonly isParenthesizedExpression: (value: unknown) => value is L["ParenthesizedExpression"];
  readonly parenthesizedExpressionExpression: (
    node: L["ParenthesizedExpression"],
  ) => L["Expression"];
  readonly createParenthesizedExpression: (fields: {
    expression: L["Expression"];
  }) => L["ParenthesizedExpression"];
  readonly isExpressionStatement: (
    value: unknown,
  ) => value is L["Directive"] | L["ExpressionStatement"];
  readonly expressionStatementExpression: (
    node: L["Directive"] | L["ExpressionStatement"],
  ) => L["StringLiteral"] | L["Expression"];
  readonly expressionStatementDirective: (
    node: L["Directive"] | L["ExpressionStatement"],
  ) => string | null;
  readonly createDirective: (fields: {
    expression: L["StringLiteral"];
    directive: string;
  }) => L["Directive"];
  readonly createExpressionStatement: (fields: {
    expression: L["Expression"];
    directive: string | null;
  }) => L["ExpressionStatement"];
  readonly isHashbang: (value: unknown) => value is L["Hashbang"];
  readonly hashbangValue: (node: L["Hashbang"]) => string;
  readonly createHashbang: (fields: { value: string }) => L["Hashbang"];
  readonly isBlockStatement: (value: unknown) => value is L["BlockStatement"] | L["FunctionBody"];
  readonly blockStatementBody: (
    node: L["BlockStatement"] | L["FunctionBody"],
  ) => readonly L["Statement"][] | readonly (L["Directive"] | L["Statement"])[];
  readonly createBlockStatement: (fields: { body: L["Statement"][] }) => L["BlockStatement"];
  readonly createFunctionBody: (fields: {
    body: (L["Directive"] | L["Statement"])[];
  }) => L["FunctionBody"];
  readonly isVariableDeclaration: (value: unknown) => value is L["VariableDeclaration"];
  readonly variableDeclarationKind: (node: L["VariableDeclaration"]) => ir.VariableDeclarationKind;
  readonly variableDeclarationDeclarations: (
    node: L["VariableDeclaration"],
  ) => readonly L["VariableDeclarator"][];
  readonly variableDeclarationDeclare: (node: L["VariableDeclaration"]) => boolean;
  readonly createVariableDeclaration: (fields: {
    kind: ir.VariableDeclarationKind;
    declarations: L["VariableDeclarator"][];
    declare: boolean;
  }) => L["VariableDeclaration"];
  readonly isVariableDeclarator: (value: unknown) => value is L["VariableDeclarator"];
  readonly variableDeclaratorId: (node: L["VariableDeclarator"]) => L["BindingPattern"];
  readonly variableDeclaratorInit: (node: L["VariableDeclarator"]) => L["Expression"] | null;
  readonly variableDeclaratorDefinite: (node: L["VariableDeclarator"]) => boolean;
  readonly createVariableDeclarator: (fields: {
    id: L["BindingPattern"];
    init: L["Expression"] | null;
    definite: boolean;
  }) => L["VariableDeclarator"];
  readonly isEmptyStatement: (value: unknown) => value is L["EmptyStatement"];
  readonly createEmptyStatement: () => L["EmptyStatement"];
  readonly isIfStatement: (value: unknown) => value is L["IfStatement"];
  readonly ifStatementTest: (node: L["IfStatement"]) => L["Expression"];
  readonly ifStatementConsequent: (node: L["IfStatement"]) => L["Statement"];
  readonly ifStatementAlternate: (node: L["IfStatement"]) => L["Statement"] | null;
  readonly createIfStatement: (fields: {
    test: L["Expression"];
    consequent: L["Statement"];
    alternate: L["Statement"] | null;
  }) => L["IfStatement"];
  readonly isDoWhileStatement: (value: unknown) => value is L["DoWhileStatement"];
  readonly doWhileStatementBody: (node: L["DoWhileStatement"]) => L["Statement"];
  readonly doWhileStatementTest: (node: L["DoWhileStatement"]) => L["Expression"];
  readonly createDoWhileStatement: (fields: {
    body: L["Statement"];
    test: L["Expression"];
  }) => L["DoWhileStatement"];
  readonly isWhileStatement: (value: unknown) => value is L["WhileStatement"];
  readonly whileStatementTest: (node: L["WhileStatement"]) => L["Expression"];
  readonly whileStatementBody: (node: L["WhileStatement"]) => L["Statement"];
  readonly createWhileStatement: (fields: {
    test: L["Expression"];
    body: L["Statement"];
  }) => L["WhileStatement"];
  readonly isForStatement: (value: unknown) => value is L["ForStatement"];
  readonly forStatementInit: (node: L["ForStatement"]) => L["ForStatementInit"] | null;
  readonly forStatementTest: (node: L["ForStatement"]) => L["Expression"] | null;
  readonly forStatementUpdate: (node: L["ForStatement"]) => L["Expression"] | null;
  readonly forStatementBody: (node: L["ForStatement"]) => L["Statement"];
  readonly createForStatement: (fields: {
    init: L["ForStatementInit"] | null;
    test: L["Expression"] | null;
    update: L["Expression"] | null;
    body: L["Statement"];
  }) => L["ForStatement"];
  readonly isForInStatement: (value: unknown) => value is L["ForInStatement"];
  readonly forInStatementLeft: (node: L["ForInStatement"]) => L["ForStatementLeft"];
  readonly forInStatementRight: (node: L["ForInStatement"]) => L["Expression"];
  readonly forInStatementBody: (node: L["ForInStatement"]) => L["Statement"];
  readonly createForInStatement: (fields: {
    left: L["ForStatementLeft"];
    right: L["Expression"];
    body: L["Statement"];
  }) => L["ForInStatement"];
  readonly isForOfStatement: (value: unknown) => value is L["ForOfStatement"];
  readonly forOfStatementAwait: (node: L["ForOfStatement"]) => boolean;
  readonly forOfStatementLeft: (node: L["ForOfStatement"]) => L["ForStatementLeft"];
  readonly forOfStatementRight: (node: L["ForOfStatement"]) => L["Expression"];
  readonly forOfStatementBody: (node: L["ForOfStatement"]) => L["Statement"];
  readonly createForOfStatement: (fields: {
    await: boolean;
    left: L["ForStatementLeft"];
    right: L["Expression"];
    body: L["Statement"];
  }) => L["ForOfStatement"];
  readonly isContinueStatement: (value: unknown) => value is L["ContinueStatement"];
  readonly continueStatementLabel: (node: L["ContinueStatement"]) => L["LabelIdentifier"] | null;
  readonly createContinueStatement: (fields: {
    label: L["LabelIdentifier"] | null;
  }) => L["ContinueStatement"];
  readonly isBreakStatement: (value: unknown) => value is L["BreakStatement"];
  readonly breakStatementLabel: (node: L["BreakStatement"]) => L["LabelIdentifier"] | null;
  readonly createBreakStatement: (fields: {
    label: L["LabelIdentifier"] | null;
  }) => L["BreakStatement"];
  readonly isReturnStatement: (value: unknown) => value is L["ReturnStatement"];
  readonly returnStatementArgument: (node: L["ReturnStatement"]) => L["Expression"] | null;
  readonly createReturnStatement: (fields: {
    argument: L["Expression"] | null;
  }) => L["ReturnStatement"];
  readonly isWithStatement: (value: unknown) => value is L["WithStatement"];
  readonly withStatementObject: (node: L["WithStatement"]) => L["Expression"];
  readonly withStatementBody: (node: L["WithStatement"]) => L["Statement"];
  readonly createWithStatement: (fields: {
    object: L["Expression"];
    body: L["Statement"];
  }) => L["WithStatement"];
  readonly isSwitchStatement: (value: unknown) => value is L["SwitchStatement"];
  readonly switchStatementDiscriminant: (node: L["SwitchStatement"]) => L["Expression"];
  readonly switchStatementCases: (node: L["SwitchStatement"]) => readonly L["SwitchCase"][];
  readonly createSwitchStatement: (fields: {
    discriminant: L["Expression"];
    cases: L["SwitchCase"][];
  }) => L["SwitchStatement"];
  readonly isSwitchCase: (value: unknown) => value is L["SwitchCase"];
  readonly switchCaseTest: (node: L["SwitchCase"]) => L["Expression"] | null;
  readonly switchCaseConsequent: (node: L["SwitchCase"]) => readonly L["Statement"][];
  readonly createSwitchCase: (fields: {
    test: L["Expression"] | null;
    consequent: L["Statement"][];
  }) => L["SwitchCase"];
  readonly isLabeledStatement: (value: unknown) => value is L["LabeledStatement"];
  readonly labeledStatementLabel: (node: L["LabeledStatement"]) => L["LabelIdentifier"];
  readonly labeledStatementBody: (node: L["LabeledStatement"]) => L["Statement"];
  readonly createLabeledStatement: (fields: {
    label: L["LabelIdentifier"];
    body: L["Statement"];
  }) => L["LabeledStatement"];
  readonly isThrowStatement: (value: unknown) => value is L["ThrowStatement"];
  readonly throwStatementArgument: (node: L["ThrowStatement"]) => L["Expression"];
  readonly createThrowStatement: (fields: { argument: L["Expression"] }) => L["ThrowStatement"];
  readonly isTryStatement: (value: unknown) => value is L["TryStatement"];
  readonly tryStatementBlock: (node: L["TryStatement"]) => L["BlockStatement"];
  readonly tryStatementHandler: (node: L["TryStatement"]) => L["CatchClause"] | null;
  readonly tryStatementFinalizer: (node: L["TryStatement"]) => L["BlockStatement"] | null;
  readonly createTryStatement: (fields: {
    block: L["BlockStatement"];
    handler: L["CatchClause"] | null;
    finalizer: L["BlockStatement"] | null;
  }) => L["TryStatement"];
  readonly isCatchClause: (value: unknown) => value is L["CatchClause"];
  readonly catchClauseParam: (node: L["CatchClause"]) => L["BindingPattern"] | null;
  readonly catchClauseBody: (node: L["CatchClause"]) => L["BlockStatement"];
  readonly createCatchClause: (fields: {
    param: L["BindingPattern"] | null;
    body: L["BlockStatement"];
  }) => L["CatchClause"];
  readonly isDebuggerStatement: (value: unknown) => value is L["DebuggerStatement"];
  readonly createDebuggerStatement: () => L["DebuggerStatement"];
  readonly isFunctionDeclaration: (value: unknown) => value is L["FunctionDeclaration"];
  readonly functionDeclarationId: (node: L["FunctionDeclaration"]) => L["BindingIdentifier"] | null;
  readonly functionDeclarationGenerator: (node: L["FunctionDeclaration"]) => boolean;
  readonly functionDeclarationAsync: (node: L["FunctionDeclaration"]) => boolean;
  readonly functionDeclarationDeclare: (node: L["FunctionDeclaration"]) => boolean;
  readonly functionDeclarationTypeParameters: (
    node: L["FunctionDeclaration"],
  ) => L["TSTypeParameterDeclaration"] | null;
  readonly functionDeclarationParams: (
    node: L["FunctionDeclaration"],
  ) => readonly (L["TSThisParameter"] | L["ParamPattern"])[];
  readonly functionDeclarationReturnType: (
    node: L["FunctionDeclaration"],
  ) => L["TSTypeAnnotation"] | null;
  readonly functionDeclarationBody: (node: L["FunctionDeclaration"]) => L["FunctionBody"] | null;
  readonly functionDeclarationExpression: (node: L["FunctionDeclaration"]) => false;
  readonly createFunctionDeclaration: (fields: {
    id: L["BindingIdentifier"] | null;
    generator: boolean;
    async: boolean;
    declare: boolean;
    typeParameters: L["TSTypeParameterDeclaration"] | null;
    params: (L["TSThisParameter"] | L["ParamPattern"])[];
    returnType: L["TSTypeAnnotation"] | null;
    body: L["FunctionBody"] | null;
    expression: false;
  }) => L["FunctionDeclaration"];
  readonly isFunctionExpression: (value: unknown) => value is L["FunctionExpression"];
  readonly functionExpressionId: (node: L["FunctionExpression"]) => L["BindingIdentifier"] | null;
  readonly functionExpressionGenerator: (node: L["FunctionExpression"]) => boolean;
  readonly functionExpressionAsync: (node: L["FunctionExpression"]) => boolean;
  readonly functionExpressionDeclare: (node: L["FunctionExpression"]) => boolean;
  readonly functionExpressionTypeParameters: (
    node: L["FunctionExpression"],
  ) => L["TSTypeParameterDeclaration"] | null;
  readonly functionExpressionParams: (
    node: L["FunctionExpression"],
  ) => readonly (L["TSThisParameter"] | L["ParamPattern"])[];
  readonly functionExpressionReturnType: (
    node: L["FunctionExpression"],
  ) => L["TSTypeAnnotation"] | null;
  readonly functionExpressionBody: (node: L["FunctionExpression"]) => L["FunctionBody"] | null;
  readonly functionExpressionExpression: (node: L["FunctionExpression"]) => false;
  readonly createFunctionExpression: (fields: {
    id: L["BindingIdentifier"] | null;
    generator: boolean;
    async: boolean;
    declare: boolean;
    typeParameters: L["TSTypeParameterDeclaration"] | null;
    params: (L["TSThisParameter"] | L["ParamPattern"])[];
    returnType: L["TSTypeAnnotation"] | null;
    body: L["FunctionBody"] | null;
    expression: false;
  }) => L["FunctionExpression"];
  readonly isTSDeclareFunction: (value: unknown) => value is L["TSDeclareFunction"];
  readonly tsDeclareFunctionId: (node: L["TSDeclareFunction"]) => L["BindingIdentifier"] | null;
  readonly tsDeclareFunctionGenerator: (node: L["TSDeclareFunction"]) => boolean;
  readonly tsDeclareFunctionAsync: (node: L["TSDeclareFunction"]) => boolean;
  readonly tsDeclareFunctionDeclare: (node: L["TSDeclareFunction"]) => boolean;
  readonly tsDeclareFunctionTypeParameters: (
    node: L["TSDeclareFunction"],
  ) => L["TSTypeParameterDeclaration"] | null;
  readonly tsDeclareFunctionParams: (
    node: L["TSDeclareFunction"],
  ) => readonly (L["TSThisParameter"] | L["ParamPattern"])[];
  readonly tsDeclareFunctionReturnType: (
    node: L["TSDeclareFunction"],
  ) => L["TSTypeAnnotation"] | null;
  readonly tsDeclareFunctionBody: (node: L["TSDeclareFunction"]) => L["FunctionBody"] | null;
  readonly tsDeclareFunctionExpression: (node: L["TSDeclareFunction"]) => false;
  readonly createTSDeclareFunction: (fields: {
    id: L["BindingIdentifier"] | null;
    generator: boolean;
    async: boolean;
    declare: boolean;
    typeParameters: L["TSTypeParameterDeclaration"] | null;
    params: (L["TSThisParameter"] | L["ParamPattern"])[];
    returnType: L["TSTypeAnnotation"] | null;
    body: L["FunctionBody"] | null;
    expression: false;
  }) => L["TSDeclareFunction"];
  readonly isTSEmptyBodyFunctionExpression: (
    value: unknown,
  ) => value is L["TSEmptyBodyFunctionExpression"];
  readonly tsEmptyBodyFunctionExpressionId: (
    node: L["TSEmptyBodyFunctionExpression"],
  ) => L["BindingIdentifier"] | null;
  readonly tsEmptyBodyFunctionExpressionGenerator: (
    node: L["TSEmptyBodyFunctionExpression"],
  ) => boolean;
  readonly tsEmptyBodyFunctionExpressionAsync: (
    node: L["TSEmptyBodyFunctionExpression"],
  ) => boolean;
  readonly tsEmptyBodyFunctionExpressionDeclare: (
    node: L["TSEmptyBodyFunctionExpression"],
  ) => boolean;
  readonly tsEmptyBodyFunctionExpressionTypeParameters: (
    node: L["TSEmptyBodyFunctionExpression"],
  ) => L["TSTypeParameterDeclaration"] | null;
  readonly tsEmptyBodyFunctionExpressionParams: (
    node: L["TSEmptyBodyFunctionExpression"],
  ) => readonly (L["TSThisParameter"] | L["ParamPattern"])[];
  readonly tsEmptyBodyFunctionExpressionReturnType: (
    node: L["TSEmptyBodyFunctionExpression"],
  ) => L["TSTypeAnnotation"] | null;
  readonly tsEmptyBodyFunctionExpressionBody: (
    node: L["TSEmptyBodyFunctionExpression"],
  ) => L["FunctionBody"] | null;
  readonly tsEmptyBodyFunctionExpressionExpression: (
    node: L["TSEmptyBodyFunctionExpression"],
  ) => false;
  readonly createTSEmptyBodyFunctionExpression: (fields: {
    id: L["BindingIdentifier"] | null;
    generator: boolean;
    async: boolean;
    declare: boolean;
    typeParameters: L["TSTypeParameterDeclaration"] | null;
    params: (L["TSThisParameter"] | L["ParamPattern"])[];
    returnType: L["TSTypeAnnotation"] | null;
    body: L["FunctionBody"] | null;
    expression: false;
  }) => L["TSEmptyBodyFunctionExpression"];
  readonly isTSParameterProperty: (value: unknown) => value is L["TSParameterProperty"];
  readonly tsParameterPropertyAccessibility: (
    node: L["TSParameterProperty"],
  ) => ir.TSAccessibility | null;
  readonly tsParameterPropertyDecorators: (
    node: L["TSParameterProperty"],
  ) => readonly L["Decorator"][];
  readonly tsParameterPropertyOverride: (node: L["TSParameterProperty"]) => boolean;
  readonly tsParameterPropertyParameter: (node: L["TSParameterProperty"]) => L["FormalParameter"];
  readonly tsParameterPropertyReadonly: (node: L["TSParameterProperty"]) => boolean;
  readonly tsParameterPropertyStatic: (node: L["TSParameterProperty"]) => boolean;
  readonly createTSParameterProperty: (fields: {
    accessibility: ir.TSAccessibility | null;
    decorators: L["Decorator"][];
    override: boolean;
    parameter: L["FormalParameter"];
    readonly: boolean;
    static: boolean;
  }) => L["TSParameterProperty"];
  readonly isArrowFunctionExpression: (value: unknown) => value is L["ArrowFunctionExpression"];
  readonly arrowFunctionExpressionExpression: (node: L["ArrowFunctionExpression"]) => boolean;
  readonly arrowFunctionExpressionAsync: (node: L["ArrowFunctionExpression"]) => boolean;
  readonly arrowFunctionExpressionTypeParameters: (
    node: L["ArrowFunctionExpression"],
  ) => L["TSTypeParameterDeclaration"] | null;
  readonly arrowFunctionExpressionParams: (
    node: L["ArrowFunctionExpression"],
  ) => readonly L["ParamPattern"][];
  readonly arrowFunctionExpressionReturnType: (
    node: L["ArrowFunctionExpression"],
  ) => L["TSTypeAnnotation"] | null;
  readonly arrowFunctionExpressionBody: (
    node: L["ArrowFunctionExpression"],
  ) => L["FunctionBody"] | L["Expression"];
  readonly arrowFunctionExpressionId: (node: L["ArrowFunctionExpression"]) => null;
  readonly arrowFunctionExpressionGenerator: (node: L["ArrowFunctionExpression"]) => false;
  readonly createArrowFunctionExpression: (fields: {
    expression: boolean;
    async: boolean;
    typeParameters: L["TSTypeParameterDeclaration"] | null;
    params: L["ParamPattern"][];
    returnType: L["TSTypeAnnotation"] | null;
    body: L["FunctionBody"] | L["Expression"];
    id: null;
    generator: false;
  }) => L["ArrowFunctionExpression"];
  readonly isYieldExpression: (value: unknown) => value is L["YieldExpression"];
  readonly yieldExpressionDelegate: (node: L["YieldExpression"]) => boolean;
  readonly yieldExpressionArgument: (node: L["YieldExpression"]) => L["Expression"] | null;
  readonly createYieldExpression: (fields: {
    delegate: boolean;
    argument: L["Expression"] | null;
  }) => L["YieldExpression"];
  readonly isClassDeclaration: (value: unknown) => value is L["ClassDeclaration"];
  readonly classDeclarationDecorators: (node: L["ClassDeclaration"]) => readonly L["Decorator"][];
  readonly classDeclarationId: (node: L["ClassDeclaration"]) => L["BindingIdentifier"] | null;
  readonly classDeclarationTypeParameters: (
    node: L["ClassDeclaration"],
  ) => L["TSTypeParameterDeclaration"] | null;
  readonly classDeclarationSuperClass: (node: L["ClassDeclaration"]) => L["Expression"] | null;
  readonly classDeclarationSuperTypeArguments: (
    node: L["ClassDeclaration"],
  ) => L["TSTypeParameterInstantiation"] | null;
  readonly classDeclarationImplements: (
    node: L["ClassDeclaration"],
  ) => readonly L["TSClassImplements"][];
  readonly classDeclarationBody: (node: L["ClassDeclaration"]) => L["ClassBody"];
  readonly classDeclarationAbstract: (node: L["ClassDeclaration"]) => boolean;
  readonly classDeclarationDeclare: (node: L["ClassDeclaration"]) => boolean;
  readonly createClassDeclaration: (fields: {
    decorators: L["Decorator"][];
    id: L["BindingIdentifier"] | null;
    typeParameters: L["TSTypeParameterDeclaration"] | null;
    superClass: L["Expression"] | null;
    superTypeArguments: L["TSTypeParameterInstantiation"] | null;
    implements: L["TSClassImplements"][];
    body: L["ClassBody"];
    abstract: boolean;
    declare: boolean;
  }) => L["ClassDeclaration"];
  readonly isClassExpression: (value: unknown) => value is L["ClassExpression"];
  readonly classExpressionDecorators: (node: L["ClassExpression"]) => readonly L["Decorator"][];
  readonly classExpressionId: (node: L["ClassExpression"]) => L["BindingIdentifier"] | null;
  readonly classExpressionTypeParameters: (
    node: L["ClassExpression"],
  ) => L["TSTypeParameterDeclaration"] | null;
  readonly classExpressionSuperClass: (node: L["ClassExpression"]) => L["Expression"] | null;
  readonly classExpressionSuperTypeArguments: (
    node: L["ClassExpression"],
  ) => L["TSTypeParameterInstantiation"] | null;
  readonly classExpressionImplements: (
    node: L["ClassExpression"],
  ) => readonly L["TSClassImplements"][];
  readonly classExpressionBody: (node: L["ClassExpression"]) => L["ClassBody"];
  readonly classExpressionAbstract: (node: L["ClassExpression"]) => boolean;
  readonly classExpressionDeclare: (node: L["ClassExpression"]) => boolean;
  readonly createClassExpression: (fields: {
    decorators: L["Decorator"][];
    id: L["BindingIdentifier"] | null;
    typeParameters: L["TSTypeParameterDeclaration"] | null;
    superClass: L["Expression"] | null;
    superTypeArguments: L["TSTypeParameterInstantiation"] | null;
    implements: L["TSClassImplements"][];
    body: L["ClassBody"];
    abstract: boolean;
    declare: boolean;
  }) => L["ClassExpression"];
  readonly isClassBody: (value: unknown) => value is L["ClassBody"];
  readonly classBodyBody: (node: L["ClassBody"]) => readonly L["ClassElement"][];
  readonly createClassBody: (fields: { body: L["ClassElement"][] }) => L["ClassBody"];
  readonly isMethodDefinition: (value: unknown) => value is L["MethodDefinition"];
  readonly methodDefinitionDecorators: (node: L["MethodDefinition"]) => readonly L["Decorator"][];
  readonly methodDefinitionKey: (node: L["MethodDefinition"]) => L["PropertyKey"];
  readonly methodDefinitionValue: (
    node: L["MethodDefinition"],
  ) => L["FunctionExpression"] | L["TSEmptyBodyFunctionExpression"];
  readonly methodDefinitionKind: (node: L["MethodDefinition"]) => ir.MethodDefinitionKind;
  readonly methodDefinitionComputed: (node: L["MethodDefinition"]) => boolean;
  readonly methodDefinitionStatic: (node: L["MethodDefinition"]) => boolean;
  readonly methodDefinitionOverride: (node: L["MethodDefinition"]) => boolean;
  readonly methodDefinitionOptional: (node: L["MethodDefinition"]) => boolean;
  readonly methodDefinitionAccessibility: (
    node: L["MethodDefinition"],
  ) => ir.TSAccessibility | null;
  readonly createMethodDefinition: (fields: {
    decorators: L["Decorator"][];
    key: L["PropertyKey"];
    value: L["FunctionExpression"] | L["TSEmptyBodyFunctionExpression"];
    kind: ir.MethodDefinitionKind;
    computed: boolean;
    static: boolean;
    override: boolean;
    optional: boolean;
    accessibility: ir.TSAccessibility | null;
  }) => L["MethodDefinition"];
  readonly isTSAbstractMethodDefinition: (
    value: unknown,
  ) => value is L["TSAbstractMethodDefinition"];
  readonly tsAbstractMethodDefinitionDecorators: (
    node: L["TSAbstractMethodDefinition"],
  ) => readonly L["Decorator"][];
  readonly tsAbstractMethodDefinitionKey: (
    node: L["TSAbstractMethodDefinition"],
  ) => L["PropertyKey"];
  readonly tsAbstractMethodDefinitionValue: (
    node: L["TSAbstractMethodDefinition"],
  ) => L["TSEmptyBodyFunctionExpression"];
  readonly tsAbstractMethodDefinitionKind: (
    node: L["TSAbstractMethodDefinition"],
  ) => ir.MethodDefinitionKind;
  readonly tsAbstractMethodDefinitionComputed: (node: L["TSAbstractMethodDefinition"]) => boolean;
  readonly tsAbstractMethodDefinitionStatic: (node: L["TSAbstractMethodDefinition"]) => boolean;
  readonly tsAbstractMethodDefinitionOverride: (node: L["TSAbstractMethodDefinition"]) => boolean;
  readonly tsAbstractMethodDefinitionOptional: (node: L["TSAbstractMethodDefinition"]) => boolean;
  readonly tsAbstractMethodDefinitionAccessibility: (
    node: L["TSAbstractMethodDefinition"],
  ) => ir.TSAccessibility | null;
  readonly createTSAbstractMethodDefinition: (fields: {
    decorators: L["Decorator"][];
    key: L["PropertyKey"];
    value: L["TSEmptyBodyFunctionExpression"];
    kind: ir.MethodDefinitionKind;
    computed: boolean;
    static: boolean;
    override: boolean;
    optional: boolean;
    accessibility: ir.TSAccessibility | null;
  }) => L["TSAbstractMethodDefinition"];
  readonly isPropertyDefinition: (value: unknown) => value is L["PropertyDefinition"];
  readonly propertyDefinitionDecorators: (
    node: L["PropertyDefinition"],
  ) => readonly L["Decorator"][];
  readonly propertyDefinitionKey: (node: L["PropertyDefinition"]) => L["PropertyKey"];
  readonly propertyDefinitionTypeAnnotation: (
    node: L["PropertyDefinition"],
  ) => L["TSTypeAnnotation"] | null;
  readonly propertyDefinitionValue: (node: L["PropertyDefinition"]) => L["Expression"] | null;
  readonly propertyDefinitionComputed: (node: L["PropertyDefinition"]) => boolean;
  readonly propertyDefinitionStatic: (node: L["PropertyDefinition"]) => boolean;
  readonly propertyDefinitionDeclare: (node: L["PropertyDefinition"]) => boolean;
  readonly propertyDefinitionOverride: (node: L["PropertyDefinition"]) => boolean;
  readonly propertyDefinitionOptional: (node: L["PropertyDefinition"]) => boolean;
  readonly propertyDefinitionDefinite: (node: L["PropertyDefinition"]) => boolean;
  readonly propertyDefinitionReadonly: (node: L["PropertyDefinition"]) => boolean;
  readonly propertyDefinitionAccessibility: (
    node: L["PropertyDefinition"],
  ) => ir.TSAccessibility | null;
  readonly createPropertyDefinition: (fields: {
    decorators: L["Decorator"][];
    key: L["PropertyKey"];
    typeAnnotation: L["TSTypeAnnotation"] | null;
    value: L["Expression"] | null;
    computed: boolean;
    static: boolean;
    declare: boolean;
    override: boolean;
    optional: boolean;
    definite: boolean;
    readonly: boolean;
    accessibility: ir.TSAccessibility | null;
  }) => L["PropertyDefinition"];
  readonly isTSAbstractPropertyDefinition: (
    value: unknown,
  ) => value is L["TSAbstractPropertyDefinition"];
  readonly tsAbstractPropertyDefinitionDecorators: (
    node: L["TSAbstractPropertyDefinition"],
  ) => readonly L["Decorator"][];
  readonly tsAbstractPropertyDefinitionKey: (
    node: L["TSAbstractPropertyDefinition"],
  ) => L["PropertyKey"];
  readonly tsAbstractPropertyDefinitionTypeAnnotation: (
    node: L["TSAbstractPropertyDefinition"],
  ) => L["TSTypeAnnotation"] | null;
  readonly tsAbstractPropertyDefinitionValue: (
    node: L["TSAbstractPropertyDefinition"],
  ) => L["Expression"] | null;
  readonly tsAbstractPropertyDefinitionComputed: (
    node: L["TSAbstractPropertyDefinition"],
  ) => boolean;
  readonly tsAbstractPropertyDefinitionStatic: (node: L["TSAbstractPropertyDefinition"]) => boolean;
  readonly tsAbstractPropertyDefinitionDeclare: (
    node: L["TSAbstractPropertyDefinition"],
  ) => boolean;
  readonly tsAbstractPropertyDefinitionOverride: (
    node: L["TSAbstractPropertyDefinition"],
  ) => boolean;
  readonly tsAbstractPropertyDefinitionOptional: (
    node: L["TSAbstractPropertyDefinition"],
  ) => boolean;
  readonly tsAbstractPropertyDefinitionDefinite: (
    node: L["TSAbstractPropertyDefinition"],
  ) => boolean;
  readonly tsAbstractPropertyDefinitionReadonly: (
    node: L["TSAbstractPropertyDefinition"],
  ) => boolean;
  readonly tsAbstractPropertyDefinitionAccessibility: (
    node: L["TSAbstractPropertyDefinition"],
  ) => ir.TSAccessibility | null;
  readonly createTSAbstractPropertyDefinition: (fields: {
    decorators: L["Decorator"][];
    key: L["PropertyKey"];
    typeAnnotation: L["TSTypeAnnotation"] | null;
    value: L["Expression"] | null;
    computed: boolean;
    static: boolean;
    declare: boolean;
    override: boolean;
    optional: boolean;
    definite: boolean;
    readonly: boolean;
    accessibility: ir.TSAccessibility | null;
  }) => L["TSAbstractPropertyDefinition"];
  readonly isPrivateIdentifier: (value: unknown) => value is L["PrivateIdentifier"];
  readonly privateIdentifierName: (node: L["PrivateIdentifier"]) => string;
  readonly createPrivateIdentifier: (fields: { name: string }) => L["PrivateIdentifier"];
  readonly isStaticBlock: (value: unknown) => value is L["StaticBlock"];
  readonly staticBlockBody: (node: L["StaticBlock"]) => readonly L["Statement"][];
  readonly createStaticBlock: (fields: { body: L["Statement"][] }) => L["StaticBlock"];
  readonly isAccessorProperty: (value: unknown) => value is L["AccessorProperty"];
  readonly accessorPropertyDecorators: (node: L["AccessorProperty"]) => readonly L["Decorator"][];
  readonly accessorPropertyKey: (node: L["AccessorProperty"]) => L["PropertyKey"];
  readonly accessorPropertyTypeAnnotation: (
    node: L["AccessorProperty"],
  ) => L["TSTypeAnnotation"] | null;
  readonly accessorPropertyValue: (node: L["AccessorProperty"]) => L["Expression"] | null;
  readonly accessorPropertyComputed: (node: L["AccessorProperty"]) => boolean;
  readonly accessorPropertyStatic: (node: L["AccessorProperty"]) => boolean;
  readonly accessorPropertyOverride: (node: L["AccessorProperty"]) => boolean;
  readonly accessorPropertyDefinite: (node: L["AccessorProperty"]) => boolean;
  readonly accessorPropertyAccessibility: (
    node: L["AccessorProperty"],
  ) => ir.TSAccessibility | null;
  readonly accessorPropertyDeclare: (node: L["AccessorProperty"]) => false;
  readonly accessorPropertyOptional: (node: L["AccessorProperty"]) => false;
  readonly accessorPropertyReadonly: (node: L["AccessorProperty"]) => false;
  readonly createAccessorProperty: (fields: {
    decorators: L["Decorator"][];
    key: L["PropertyKey"];
    typeAnnotation: L["TSTypeAnnotation"] | null;
    value: L["Expression"] | null;
    computed: boolean;
    static: boolean;
    override: boolean;
    definite: boolean;
    accessibility: ir.TSAccessibility | null;
    declare: false;
    optional: false;
    readonly: false;
  }) => L["AccessorProperty"];
  readonly isTSAbstractAccessorProperty: (
    value: unknown,
  ) => value is L["TSAbstractAccessorProperty"];
  readonly tsAbstractAccessorPropertyDecorators: (
    node: L["TSAbstractAccessorProperty"],
  ) => readonly L["Decorator"][];
  readonly tsAbstractAccessorPropertyKey: (
    node: L["TSAbstractAccessorProperty"],
  ) => L["PropertyKey"];
  readonly tsAbstractAccessorPropertyTypeAnnotation: (
    node: L["TSAbstractAccessorProperty"],
  ) => L["TSTypeAnnotation"] | null;
  readonly tsAbstractAccessorPropertyValue: (
    node: L["TSAbstractAccessorProperty"],
  ) => L["Expression"] | null;
  readonly tsAbstractAccessorPropertyComputed: (node: L["TSAbstractAccessorProperty"]) => boolean;
  readonly tsAbstractAccessorPropertyStatic: (node: L["TSAbstractAccessorProperty"]) => boolean;
  readonly tsAbstractAccessorPropertyOverride: (node: L["TSAbstractAccessorProperty"]) => boolean;
  readonly tsAbstractAccessorPropertyDefinite: (node: L["TSAbstractAccessorProperty"]) => boolean;
  readonly tsAbstractAccessorPropertyAccessibility: (
    node: L["TSAbstractAccessorProperty"],
  ) => ir.TSAccessibility | null;
  readonly tsAbstractAccessorPropertyDeclare: (node: L["TSAbstractAccessorProperty"]) => false;
  readonly tsAbstractAccessorPropertyOptional: (node: L["TSAbstractAccessorProperty"]) => false;
  readonly tsAbstractAccessorPropertyReadonly: (node: L["TSAbstractAccessorProperty"]) => false;
  readonly createTSAbstractAccessorProperty: (fields: {
    decorators: L["Decorator"][];
    key: L["PropertyKey"];
    typeAnnotation: L["TSTypeAnnotation"] | null;
    value: L["Expression"] | null;
    computed: boolean;
    static: boolean;
    override: boolean;
    definite: boolean;
    accessibility: ir.TSAccessibility | null;
    declare: false;
    optional: false;
    readonly: false;
  }) => L["TSAbstractAccessorProperty"];
  readonly isImportExpression: (value: unknown) => value is L["ImportExpression"];
  readonly importExpressionSource: (node: L["ImportExpression"]) => L["Expression"];
  readonly importExpressionOptions: (node: L["ImportExpression"]) => L["Expression"] | null;
  readonly importExpressionPhase: (node: L["ImportExpression"]) => ir.ImportPhase | null;
  readonly createImportExpression: (fields: {
    source: L["Expression"];
    options: L["Expression"] | null;
    phase: ir.ImportPhase | null;
  }) => L["ImportExpression"];
  readonly isImportDeclaration: (value: unknown) => value is L["ImportDeclaration"];
  readonly importDeclarationSpecifiers: (
    node: L["ImportDeclaration"],
  ) => readonly L["ImportDeclarationSpecifier"][];
  readonly importDeclarationSource: (node: L["ImportDeclaration"]) => L["StringLiteral"];
  readonly importDeclarationPhase: (node: L["ImportDeclaration"]) => ir.ImportPhase | null;
  readonly importDeclarationAttributes: (
    node: L["ImportDeclaration"],
  ) => readonly L["ImportAttribute"][];
  readonly importDeclarationImportKind: (node: L["ImportDeclaration"]) => ir.ImportOrExportKind;
  readonly createImportDeclaration: (fields: {
    specifiers: L["ImportDeclarationSpecifier"][];
    source: L["StringLiteral"];
    phase: ir.ImportPhase | null;
    attributes: L["ImportAttribute"][];
    importKind: ir.ImportOrExportKind;
  }) => L["ImportDeclaration"];
  readonly isImportSpecifier: (value: unknown) => value is L["ImportSpecifier"];
  readonly importSpecifierImported: (node: L["ImportSpecifier"]) => L["ModuleExportName"];
  readonly importSpecifierLocal: (node: L["ImportSpecifier"]) => L["BindingIdentifier"];
  readonly importSpecifierImportKind: (node: L["ImportSpecifier"]) => ir.ImportOrExportKind;
  readonly createImportSpecifier: (fields: {
    imported: L["ModuleExportName"];
    local: L["BindingIdentifier"];
    importKind: ir.ImportOrExportKind;
  }) => L["ImportSpecifier"];
  readonly isImportDefaultSpecifier: (value: unknown) => value is L["ImportDefaultSpecifier"];
  readonly importDefaultSpecifierLocal: (
    node: L["ImportDefaultSpecifier"],
  ) => L["BindingIdentifier"];
  readonly createImportDefaultSpecifier: (fields: {
    local: L["BindingIdentifier"];
  }) => L["ImportDefaultSpecifier"];
  readonly isImportNamespaceSpecifier: (value: unknown) => value is L["ImportNamespaceSpecifier"];
  readonly importNamespaceSpecifierLocal: (
    node: L["ImportNamespaceSpecifier"],
  ) => L["BindingIdentifier"];
  readonly createImportNamespaceSpecifier: (fields: {
    local: L["BindingIdentifier"];
  }) => L["ImportNamespaceSpecifier"];
  readonly isImportAttribute: (value: unknown) => value is L["ImportAttribute"];
  readonly importAttributeKey: (node: L["ImportAttribute"]) => L["ImportAttributeKey"];
  readonly importAttributeValue: (node: L["ImportAttribute"]) => L["StringLiteral"];
  readonly createImportAttribute: (fields: {
    key: L["ImportAttributeKey"];
    value: L["StringLiteral"];
  }) => L["ImportAttribute"];
  readonly isExportNamedDeclaration: (value: unknown) => value is L["ExportNamedDeclaration"];
  readonly exportNamedDeclarationDeclaration: (
    node: L["ExportNamedDeclaration"],
  ) => L["Declaration"] | null;
  readonly exportNamedDeclarationSpecifiers: (
    node: L["ExportNamedDeclaration"],
  ) => readonly L["ExportSpecifier"][];
  readonly exportNamedDeclarationSource: (
    node: L["ExportNamedDeclaration"],
  ) => L["StringLiteral"] | null;
  readonly exportNamedDeclarationExportKind: (
    node: L["ExportNamedDeclaration"],
  ) => ir.ImportOrExportKind;
  readonly exportNamedDeclarationAttributes: (
    node: L["ExportNamedDeclaration"],
  ) => readonly L["ImportAttribute"][];
  readonly createExportNamedDeclaration: (fields: {
    declaration: L["Declaration"] | null;
    specifiers: L["ExportSpecifier"][];
    source: L["StringLiteral"] | null;
    exportKind: ir.ImportOrExportKind;
    attributes: L["ImportAttribute"][];
  }) => L["ExportNamedDeclaration"];
  readonly isExportDefaultDeclaration: (value: unknown) => value is L["ExportDefaultDeclaration"];
  readonly exportDefaultDeclarationDeclaration: (
    node: L["ExportDefaultDeclaration"],
  ) => L["ExportDefaultDeclarationKind"];
  readonly exportDefaultDeclarationExportKind: (node: L["ExportDefaultDeclaration"]) => "value";
  readonly createExportDefaultDeclaration: (fields: {
    declaration: L["ExportDefaultDeclarationKind"];
    exportKind: "value";
  }) => L["ExportDefaultDeclaration"];
  readonly isExportAllDeclaration: (value: unknown) => value is L["ExportAllDeclaration"];
  readonly exportAllDeclarationExported: (
    node: L["ExportAllDeclaration"],
  ) => L["ModuleExportName"] | null;
  readonly exportAllDeclarationSource: (node: L["ExportAllDeclaration"]) => L["StringLiteral"];
  readonly exportAllDeclarationAttributes: (
    node: L["ExportAllDeclaration"],
  ) => readonly L["ImportAttribute"][];
  readonly exportAllDeclarationExportKind: (
    node: L["ExportAllDeclaration"],
  ) => ir.ImportOrExportKind;
  readonly createExportAllDeclaration: (fields: {
    exported: L["ModuleExportName"] | null;
    source: L["StringLiteral"];
    attributes: L["ImportAttribute"][];
    exportKind: ir.ImportOrExportKind;
  }) => L["ExportAllDeclaration"];
  readonly isExportSpecifier: (value: unknown) => value is L["ExportSpecifier"];
  readonly exportSpecifierLocal: (node: L["ExportSpecifier"]) => L["ModuleExportName"];
  readonly exportSpecifierExported: (node: L["ExportSpecifier"]) => L["ModuleExportName"];
  readonly exportSpecifierExportKind: (node: L["ExportSpecifier"]) => ir.ImportOrExportKind;
  readonly createExportSpecifier: (fields: {
    local: L["ModuleExportName"];
    exported: L["ModuleExportName"];
    exportKind: ir.ImportOrExportKind;
  }) => L["ExportSpecifier"];
  readonly isV8IntrinsicExpression: (value: unknown) => value is L["V8IntrinsicExpression"];
  readonly v8IntrinsicExpressionName: (node: L["V8IntrinsicExpression"]) => L["IdentifierName"];
  readonly v8IntrinsicExpressionArguments: (
    node: L["V8IntrinsicExpression"],
  ) => readonly L["Argument"][];
  readonly createV8IntrinsicExpression: (fields: {
    name: L["IdentifierName"];
    arguments: L["Argument"][];
  }) => L["V8IntrinsicExpression"];
  readonly isLiteral: (
    value: unknown,
  ) => value is
    | L["BooleanLiteral"]
    | L["NullLiteral"]
    | L["NumericLiteral"]
    | L["StringLiteral"]
    | L["BigIntLiteral"]
    | L["RegExpLiteral"];
  readonly literalValue: (
    node:
      | L["BooleanLiteral"]
      | L["NullLiteral"]
      | L["NumericLiteral"]
      | L["StringLiteral"]
      | L["BigIntLiteral"]
      | L["RegExpLiteral"],
  ) => boolean | null | number | string | bigint | RegExp;
  readonly literalRaw: (
    node:
      | L["BooleanLiteral"]
      | L["NullLiteral"]
      | L["NumericLiteral"]
      | L["StringLiteral"]
      | L["BigIntLiteral"]
      | L["RegExpLiteral"],
  ) => string | null | "null";
  readonly literalBigint: (
    node:
      | L["BooleanLiteral"]
      | L["NullLiteral"]
      | L["NumericLiteral"]
      | L["StringLiteral"]
      | L["BigIntLiteral"]
      | L["RegExpLiteral"],
  ) => string | undefined;
  readonly literalRegex: (
    node:
      | L["BooleanLiteral"]
      | L["NullLiteral"]
      | L["NumericLiteral"]
      | L["StringLiteral"]
      | L["BigIntLiteral"]
      | L["RegExpLiteral"],
  ) =>
    | {
        readonly pattern: string;
        readonly flags: string;
      }
    | undefined;
  readonly createBooleanLiteral: (fields: {
    value: boolean;
    raw: string | null;
  }) => L["BooleanLiteral"];
  readonly createNullLiteral: (fields: { value: null; raw: "null" | null }) => L["NullLiteral"];
  readonly createNumericLiteral: (fields: {
    value: number;
    raw: string | null;
  }) => L["NumericLiteral"];
  readonly createStringLiteral: (fields: {
    value: string;
    raw: string | null;
  }) => L["StringLiteral"];
  readonly createBigIntLiteral: (fields: {
    value: bigint;
    raw: string | null;
    bigint: string;
  }) => L["BigIntLiteral"];
  readonly createRegExpLiteral: (fields: {
    value: RegExp | null;
    raw: string | null;
    regex: {
      pattern: string;
      flags: string;
    };
  }) => L["RegExpLiteral"];
  readonly isJSXElement: (value: unknown) => value is L["JSXElement"];
  readonly jsxElementOpeningElement: (node: L["JSXElement"]) => L["JSXOpeningElement"];
  readonly jsxElementChildren: (node: L["JSXElement"]) => readonly L["JSXChild"][];
  readonly jsxElementClosingElement: (node: L["JSXElement"]) => L["JSXClosingElement"] | null;
  readonly createJSXElement: (fields: {
    openingElement: L["JSXOpeningElement"];
    children: L["JSXChild"][];
    closingElement: L["JSXClosingElement"] | null;
  }) => L["JSXElement"];
  readonly isJSXOpeningElement: (value: unknown) => value is L["JSXOpeningElement"];
  readonly jsxOpeningElementName: (node: L["JSXOpeningElement"]) => L["JSXElementName"];
  readonly jsxOpeningElementTypeArguments: (
    node: L["JSXOpeningElement"],
  ) => L["TSTypeParameterInstantiation"] | null;
  readonly jsxOpeningElementAttributes: (
    node: L["JSXOpeningElement"],
  ) => readonly L["JSXAttributeItem"][];
  readonly jsxOpeningElementSelfClosing: (node: L["JSXOpeningElement"]) => boolean;
  readonly createJSXOpeningElement: (fields: {
    name: L["JSXElementName"];
    typeArguments: L["TSTypeParameterInstantiation"] | null;
    attributes: L["JSXAttributeItem"][];
    selfClosing: boolean;
  }) => L["JSXOpeningElement"];
  readonly isJSXClosingElement: (value: unknown) => value is L["JSXClosingElement"];
  readonly jsxClosingElementName: (node: L["JSXClosingElement"]) => L["JSXElementName"];
  readonly createJSXClosingElement: (fields: {
    name: L["JSXElementName"];
  }) => L["JSXClosingElement"];
  readonly isJSXFragment: (value: unknown) => value is L["JSXFragment"];
  readonly jsxFragmentOpeningFragment: (node: L["JSXFragment"]) => L["JSXOpeningFragment"];
  readonly jsxFragmentChildren: (node: L["JSXFragment"]) => readonly L["JSXChild"][];
  readonly jsxFragmentClosingFragment: (node: L["JSXFragment"]) => L["JSXClosingFragment"];
  readonly createJSXFragment: (fields: {
    openingFragment: L["JSXOpeningFragment"];
    children: L["JSXChild"][];
    closingFragment: L["JSXClosingFragment"];
  }) => L["JSXFragment"];
  readonly isJSXOpeningFragment: (value: unknown) => value is L["JSXOpeningFragment"];
  readonly createJSXOpeningFragment: () => L["JSXOpeningFragment"];
  readonly isJSXClosingFragment: (value: unknown) => value is L["JSXClosingFragment"];
  readonly createJSXClosingFragment: () => L["JSXClosingFragment"];
  readonly isJSXNamespacedName: (value: unknown) => value is L["JSXNamespacedName"];
  readonly jsxNamespacedNameNamespace: (node: L["JSXNamespacedName"]) => L["JSXIdentifier"];
  readonly jsxNamespacedNameName: (node: L["JSXNamespacedName"]) => L["JSXIdentifier"];
  readonly createJSXNamespacedName: (fields: {
    namespace: L["JSXIdentifier"];
    name: L["JSXIdentifier"];
  }) => L["JSXNamespacedName"];
  readonly isJSXMemberExpression: (value: unknown) => value is L["JSXMemberExpression"];
  readonly jsxMemberExpressionObject: (
    node: L["JSXMemberExpression"],
  ) => L["JSXMemberExpressionObject"];
  readonly jsxMemberExpressionProperty: (node: L["JSXMemberExpression"]) => L["JSXIdentifier"];
  readonly createJSXMemberExpression: (fields: {
    object: L["JSXMemberExpressionObject"];
    property: L["JSXIdentifier"];
  }) => L["JSXMemberExpression"];
  readonly isJSXExpressionContainer: (value: unknown) => value is L["JSXExpressionContainer"];
  readonly jsxExpressionContainerExpression: (
    node: L["JSXExpressionContainer"],
  ) => L["JSXExpression"];
  readonly createJSXExpressionContainer: (fields: {
    expression: L["JSXExpression"];
  }) => L["JSXExpressionContainer"];
  readonly isJSXEmptyExpression: (value: unknown) => value is L["JSXEmptyExpression"];
  readonly createJSXEmptyExpression: () => L["JSXEmptyExpression"];
  readonly isJSXAttribute: (value: unknown) => value is L["JSXAttribute"];
  readonly jsxAttributeName: (node: L["JSXAttribute"]) => L["JSXAttributeName"];
  readonly jsxAttributeValue: (node: L["JSXAttribute"]) => L["JSXAttributeValue"] | null;
  readonly createJSXAttribute: (fields: {
    name: L["JSXAttributeName"];
    value: L["JSXAttributeValue"] | null;
  }) => L["JSXAttribute"];
  readonly isJSXSpreadAttribute: (value: unknown) => value is L["JSXSpreadAttribute"];
  readonly jsxSpreadAttributeArgument: (node: L["JSXSpreadAttribute"]) => L["Expression"];
  readonly createJSXSpreadAttribute: (fields: {
    argument: L["Expression"];
  }) => L["JSXSpreadAttribute"];
  readonly isJSXIdentifier: (value: unknown) => value is L["JSXIdentifier"];
  readonly jsxIdentifierName: (node: L["JSXIdentifier"]) => string;
  readonly createJSXIdentifier: (fields: { name: string }) => L["JSXIdentifier"];
  readonly isJSXSpreadChild: (value: unknown) => value is L["JSXSpreadChild"];
  readonly jsxSpreadChildExpression: (node: L["JSXSpreadChild"]) => L["Expression"];
  readonly createJSXSpreadChild: (fields: { expression: L["Expression"] }) => L["JSXSpreadChild"];
  readonly isJSXText: (value: unknown) => value is L["JSXText"];
  readonly jsxTextValue: (node: L["JSXText"]) => string;
  readonly jsxTextRaw: (node: L["JSXText"]) => string | null;
  readonly createJSXText: (fields: { value: string; raw: string | null }) => L["JSXText"];
  readonly isTSEnumDeclaration: (value: unknown) => value is L["TSEnumDeclaration"];
  readonly tsEnumDeclarationId: (node: L["TSEnumDeclaration"]) => L["BindingIdentifier"];
  readonly tsEnumDeclarationBody: (node: L["TSEnumDeclaration"]) => L["TSEnumBody"];
  readonly tsEnumDeclarationConst: (node: L["TSEnumDeclaration"]) => boolean;
  readonly tsEnumDeclarationDeclare: (node: L["TSEnumDeclaration"]) => boolean;
  readonly createTSEnumDeclaration: (fields: {
    id: L["BindingIdentifier"];
    body: L["TSEnumBody"];
    const: boolean;
    declare: boolean;
  }) => L["TSEnumDeclaration"];
  readonly isTSEnumBody: (value: unknown) => value is L["TSEnumBody"];
  readonly tsEnumBodyMembers: (node: L["TSEnumBody"]) => readonly L["TSEnumMember"][];
  readonly createTSEnumBody: (fields: { members: L["TSEnumMember"][] }) => L["TSEnumBody"];
  readonly isTSEnumMember: (value: unknown) => value is L["TSEnumMember"];
  readonly tsEnumMemberId: (node: L["TSEnumMember"]) => L["TSEnumMemberName"];
  readonly tsEnumMemberInitializer: (node: L["TSEnumMember"]) => L["Expression"] | null;
  readonly tsEnumMemberComputed: (node: L["TSEnumMember"]) => boolean;
  readonly createTSEnumMember: (fields: {
    id: L["TSEnumMemberName"];
    initializer: L["Expression"] | null;
    computed: boolean;
  }) => L["TSEnumMember"];
  readonly isTSTypeAnnotation: (value: unknown) => value is L["TSTypeAnnotation"];
  readonly tsTypeAnnotationTypeAnnotation: (node: L["TSTypeAnnotation"]) => L["TSType"];
  readonly createTSTypeAnnotation: (fields: {
    typeAnnotation: L["TSType"];
  }) => L["TSTypeAnnotation"];
  readonly isTSLiteralType: (value: unknown) => value is L["TSLiteralType"];
  readonly tsLiteralTypeLiteral: (node: L["TSLiteralType"]) => L["TSLiteral"];
  readonly createTSLiteralType: (fields: { literal: L["TSLiteral"] }) => L["TSLiteralType"];
  readonly isTSConditionalType: (value: unknown) => value is L["TSConditionalType"];
  readonly tsConditionalTypeCheckType: (node: L["TSConditionalType"]) => L["TSType"];
  readonly tsConditionalTypeExtendsType: (node: L["TSConditionalType"]) => L["TSType"];
  readonly tsConditionalTypeTrueType: (node: L["TSConditionalType"]) => L["TSType"];
  readonly tsConditionalTypeFalseType: (node: L["TSConditionalType"]) => L["TSType"];
  readonly createTSConditionalType: (fields: {
    checkType: L["TSType"];
    extendsType: L["TSType"];
    trueType: L["TSType"];
    falseType: L["TSType"];
  }) => L["TSConditionalType"];
  readonly isTSUnionType: (value: unknown) => value is L["TSUnionType"];
  readonly tsUnionTypeTypes: (node: L["TSUnionType"]) => readonly L["TSType"][];
  readonly createTSUnionType: (fields: { types: L["TSType"][] }) => L["TSUnionType"];
  readonly isTSIntersectionType: (value: unknown) => value is L["TSIntersectionType"];
  readonly tsIntersectionTypeTypes: (node: L["TSIntersectionType"]) => readonly L["TSType"][];
  readonly createTSIntersectionType: (fields: { types: L["TSType"][] }) => L["TSIntersectionType"];
  readonly isTSParenthesizedType: (value: unknown) => value is L["TSParenthesizedType"];
  readonly tsParenthesizedTypeTypeAnnotation: (node: L["TSParenthesizedType"]) => L["TSType"];
  readonly createTSParenthesizedType: (fields: {
    typeAnnotation: L["TSType"];
  }) => L["TSParenthesizedType"];
  readonly isTSTypeOperator: (value: unknown) => value is L["TSTypeOperator"];
  readonly tsTypeOperatorOperator: (node: L["TSTypeOperator"]) => ir.TSTypeOperatorOperator;
  readonly tsTypeOperatorTypeAnnotation: (node: L["TSTypeOperator"]) => L["TSType"];
  readonly createTSTypeOperator: (fields: {
    operator: ir.TSTypeOperatorOperator;
    typeAnnotation: L["TSType"];
  }) => L["TSTypeOperator"];
  readonly isTSArrayType: (value: unknown) => value is L["TSArrayType"];
  readonly tsArrayTypeElementType: (node: L["TSArrayType"]) => L["TSType"];
  readonly createTSArrayType: (fields: { elementType: L["TSType"] }) => L["TSArrayType"];
  readonly isTSIndexedAccessType: (value: unknown) => value is L["TSIndexedAccessType"];
  readonly tsIndexedAccessTypeObjectType: (node: L["TSIndexedAccessType"]) => L["TSType"];
  readonly tsIndexedAccessTypeIndexType: (node: L["TSIndexedAccessType"]) => L["TSType"];
  readonly createTSIndexedAccessType: (fields: {
    objectType: L["TSType"];
    indexType: L["TSType"];
  }) => L["TSIndexedAccessType"];
  readonly isTSTupleType: (value: unknown) => value is L["TSTupleType"];
  readonly tsTupleTypeElementTypes: (node: L["TSTupleType"]) => readonly L["TSTupleElement"][];
  readonly createTSTupleType: (fields: { elementTypes: L["TSTupleElement"][] }) => L["TSTupleType"];
  readonly isTSNamedTupleMember: (value: unknown) => value is L["TSNamedTupleMember"];
  readonly tsNamedTupleMemberLabel: (node: L["TSNamedTupleMember"]) => L["IdentifierName"];
  readonly tsNamedTupleMemberElementType: (node: L["TSNamedTupleMember"]) => L["TSTupleElement"];
  readonly tsNamedTupleMemberOptional: (node: L["TSNamedTupleMember"]) => boolean;
  readonly createTSNamedTupleMember: (fields: {
    label: L["IdentifierName"];
    elementType: L["TSTupleElement"];
    optional: boolean;
  }) => L["TSNamedTupleMember"];
  readonly isTSOptionalType: (value: unknown) => value is L["TSOptionalType"];
  readonly tsOptionalTypeTypeAnnotation: (node: L["TSOptionalType"]) => L["TSType"];
  readonly createTSOptionalType: (fields: { typeAnnotation: L["TSType"] }) => L["TSOptionalType"];
  readonly isTSRestType: (value: unknown) => value is L["TSRestType"];
  readonly tsRestTypeTypeAnnotation: (node: L["TSRestType"]) => L["TSType"];
  readonly createTSRestType: (fields: { typeAnnotation: L["TSType"] }) => L["TSRestType"];
  readonly isTSAnyKeyword: (value: unknown) => value is L["TSAnyKeyword"];
  readonly createTSAnyKeyword: () => L["TSAnyKeyword"];
  readonly isTSStringKeyword: (value: unknown) => value is L["TSStringKeyword"];
  readonly createTSStringKeyword: () => L["TSStringKeyword"];
  readonly isTSBooleanKeyword: (value: unknown) => value is L["TSBooleanKeyword"];
  readonly createTSBooleanKeyword: () => L["TSBooleanKeyword"];
  readonly isTSNumberKeyword: (value: unknown) => value is L["TSNumberKeyword"];
  readonly createTSNumberKeyword: () => L["TSNumberKeyword"];
  readonly isTSNeverKeyword: (value: unknown) => value is L["TSNeverKeyword"];
  readonly createTSNeverKeyword: () => L["TSNeverKeyword"];
  readonly isTSIntrinsicKeyword: (value: unknown) => value is L["TSIntrinsicKeyword"];
  readonly createTSIntrinsicKeyword: () => L["TSIntrinsicKeyword"];
  readonly isTSUnknownKeyword: (value: unknown) => value is L["TSUnknownKeyword"];
  readonly createTSUnknownKeyword: () => L["TSUnknownKeyword"];
  readonly isTSNullKeyword: (value: unknown) => value is L["TSNullKeyword"];
  readonly createTSNullKeyword: () => L["TSNullKeyword"];
  readonly isTSUndefinedKeyword: (value: unknown) => value is L["TSUndefinedKeyword"];
  readonly createTSUndefinedKeyword: () => L["TSUndefinedKeyword"];
  readonly isTSVoidKeyword: (value: unknown) => value is L["TSVoidKeyword"];
  readonly createTSVoidKeyword: () => L["TSVoidKeyword"];
  readonly isTSSymbolKeyword: (value: unknown) => value is L["TSSymbolKeyword"];
  readonly createTSSymbolKeyword: () => L["TSSymbolKeyword"];
  readonly isTSThisType: (value: unknown) => value is L["TSThisType"];
  readonly createTSThisType: () => L["TSThisType"];
  readonly isTSObjectKeyword: (value: unknown) => value is L["TSObjectKeyword"];
  readonly createTSObjectKeyword: () => L["TSObjectKeyword"];
  readonly isTSBigIntKeyword: (value: unknown) => value is L["TSBigIntKeyword"];
  readonly createTSBigIntKeyword: () => L["TSBigIntKeyword"];
  readonly isTSTypeReference: (value: unknown) => value is L["TSTypeReference"];
  readonly tsTypeReferenceTypeName: (node: L["TSTypeReference"]) => L["TSTypeName"];
  readonly tsTypeReferenceTypeArguments: (
    node: L["TSTypeReference"],
  ) => L["TSTypeParameterInstantiation"] | null;
  readonly createTSTypeReference: (fields: {
    typeName: L["TSTypeName"];
    typeArguments: L["TSTypeParameterInstantiation"] | null;
  }) => L["TSTypeReference"];
  readonly isTSQualifiedName: (
    value: unknown,
  ) => value is L["TSQualifiedName"] | L["TSImportTypeQualifiedName"];
  readonly tsQualifiedNameLeft: (
    node: L["TSQualifiedName"] | L["TSImportTypeQualifiedName"],
  ) => L["TSTypeName"] | L["TSImportTypeQualifier"];
  readonly tsQualifiedNameRight: (
    node: L["TSQualifiedName"] | L["TSImportTypeQualifiedName"],
  ) => L["IdentifierName"];
  readonly createTSQualifiedName: (fields: {
    left: L["TSTypeName"];
    right: L["IdentifierName"];
  }) => L["TSQualifiedName"];
  readonly createTSImportTypeQualifiedName: (fields: {
    left: L["TSImportTypeQualifier"];
    right: L["IdentifierName"];
  }) => L["TSImportTypeQualifiedName"];
  readonly isTSTypeParameterInstantiation: (
    value: unknown,
  ) => value is L["TSTypeParameterInstantiation"];
  readonly tsTypeParameterInstantiationParams: (
    node: L["TSTypeParameterInstantiation"],
  ) => readonly L["TSType"][];
  readonly createTSTypeParameterInstantiation: (fields: {
    params: L["TSType"][];
  }) => L["TSTypeParameterInstantiation"];
  readonly isTSTypeParameter: (value: unknown) => value is L["TSTypeParameter"];
  readonly tsTypeParameterName: (node: L["TSTypeParameter"]) => L["BindingIdentifier"];
  readonly tsTypeParameterConstraint: (node: L["TSTypeParameter"]) => L["TSType"] | null;
  readonly tsTypeParameterDefault: (node: L["TSTypeParameter"]) => L["TSType"] | null;
  readonly tsTypeParameterIn: (node: L["TSTypeParameter"]) => boolean;
  readonly tsTypeParameterOut: (node: L["TSTypeParameter"]) => boolean;
  readonly tsTypeParameterConst: (node: L["TSTypeParameter"]) => boolean;
  readonly createTSTypeParameter: (fields: {
    name: L["BindingIdentifier"];
    constraint: L["TSType"] | null;
    default: L["TSType"] | null;
    in: boolean;
    out: boolean;
    const: boolean;
  }) => L["TSTypeParameter"];
  readonly isTSTypeParameterDeclaration: (
    value: unknown,
  ) => value is L["TSTypeParameterDeclaration"];
  readonly tsTypeParameterDeclarationParams: (
    node: L["TSTypeParameterDeclaration"],
  ) => readonly L["TSTypeParameter"][];
  readonly createTSTypeParameterDeclaration: (fields: {
    params: L["TSTypeParameter"][];
  }) => L["TSTypeParameterDeclaration"];
  readonly isTSTypeAliasDeclaration: (value: unknown) => value is L["TSTypeAliasDeclaration"];
  readonly tsTypeAliasDeclarationId: (node: L["TSTypeAliasDeclaration"]) => L["BindingIdentifier"];
  readonly tsTypeAliasDeclarationTypeParameters: (
    node: L["TSTypeAliasDeclaration"],
  ) => L["TSTypeParameterDeclaration"] | null;
  readonly tsTypeAliasDeclarationTypeAnnotation: (node: L["TSTypeAliasDeclaration"]) => L["TSType"];
  readonly tsTypeAliasDeclarationDeclare: (node: L["TSTypeAliasDeclaration"]) => boolean;
  readonly createTSTypeAliasDeclaration: (fields: {
    id: L["BindingIdentifier"];
    typeParameters: L["TSTypeParameterDeclaration"] | null;
    typeAnnotation: L["TSType"];
    declare: boolean;
  }) => L["TSTypeAliasDeclaration"];
  readonly isTSClassImplements: (value: unknown) => value is L["TSClassImplements"];
  readonly tsClassImplementsExpression: (
    node: L["TSClassImplements"],
  ) => L["IdentifierReference"] | L["ThisExpression"] | L["MemberExpression"];
  readonly tsClassImplementsTypeArguments: (
    node: L["TSClassImplements"],
  ) => L["TSTypeParameterInstantiation"] | null;
  readonly createTSClassImplements: (fields: {
    expression: L["IdentifierReference"] | L["ThisExpression"] | L["MemberExpression"];
    typeArguments: L["TSTypeParameterInstantiation"] | null;
  }) => L["TSClassImplements"];
  readonly isTSInterfaceDeclaration: (value: unknown) => value is L["TSInterfaceDeclaration"];
  readonly tsInterfaceDeclarationId: (node: L["TSInterfaceDeclaration"]) => L["BindingIdentifier"];
  readonly tsInterfaceDeclarationTypeParameters: (
    node: L["TSInterfaceDeclaration"],
  ) => L["TSTypeParameterDeclaration"] | null;
  readonly tsInterfaceDeclarationExtends: (
    node: L["TSInterfaceDeclaration"],
  ) => readonly L["TSInterfaceHeritage"][];
  readonly tsInterfaceDeclarationBody: (node: L["TSInterfaceDeclaration"]) => L["TSInterfaceBody"];
  readonly tsInterfaceDeclarationDeclare: (node: L["TSInterfaceDeclaration"]) => boolean;
  readonly createTSInterfaceDeclaration: (fields: {
    id: L["BindingIdentifier"];
    typeParameters: L["TSTypeParameterDeclaration"] | null;
    extends: L["TSInterfaceHeritage"][];
    body: L["TSInterfaceBody"];
    declare: boolean;
  }) => L["TSInterfaceDeclaration"];
  readonly isTSInterfaceBody: (value: unknown) => value is L["TSInterfaceBody"];
  readonly tsInterfaceBodyBody: (node: L["TSInterfaceBody"]) => readonly L["TSSignature"][];
  readonly createTSInterfaceBody: (fields: { body: L["TSSignature"][] }) => L["TSInterfaceBody"];
  readonly isTSPropertySignature: (value: unknown) => value is L["TSPropertySignature"];
  readonly tsPropertySignatureComputed: (node: L["TSPropertySignature"]) => boolean;
  readonly tsPropertySignatureOptional: (node: L["TSPropertySignature"]) => boolean;
  readonly tsPropertySignatureReadonly: (node: L["TSPropertySignature"]) => boolean;
  readonly tsPropertySignatureKey: (node: L["TSPropertySignature"]) => L["PropertyKey"];
  readonly tsPropertySignatureTypeAnnotation: (
    node: L["TSPropertySignature"],
  ) => L["TSTypeAnnotation"] | null;
  readonly tsPropertySignatureAccessibility: (node: L["TSPropertySignature"]) => null;
  readonly tsPropertySignatureStatic: (node: L["TSPropertySignature"]) => false;
  readonly createTSPropertySignature: (fields: {
    computed: boolean;
    optional: boolean;
    readonly: boolean;
    key: L["PropertyKey"];
    typeAnnotation: L["TSTypeAnnotation"] | null;
    accessibility: null;
    static: false;
  }) => L["TSPropertySignature"];
  readonly isTSIndexSignature: (value: unknown) => value is L["TSIndexSignature"];
  readonly tsIndexSignatureParameters: (
    node: L["TSIndexSignature"],
  ) => readonly L["TSIndexSignatureName"][];
  readonly tsIndexSignatureTypeAnnotation: (node: L["TSIndexSignature"]) => L["TSTypeAnnotation"];
  readonly tsIndexSignatureReadonly: (node: L["TSIndexSignature"]) => boolean;
  readonly tsIndexSignatureStatic: (node: L["TSIndexSignature"]) => boolean;
  readonly tsIndexSignatureAccessibility: (node: L["TSIndexSignature"]) => null;
  readonly createTSIndexSignature: (fields: {
    parameters: L["TSIndexSignatureName"][];
    typeAnnotation: L["TSTypeAnnotation"];
    readonly: boolean;
    static: boolean;
    accessibility: null;
  }) => L["TSIndexSignature"];
  readonly isTSCallSignatureDeclaration: (
    value: unknown,
  ) => value is L["TSCallSignatureDeclaration"];
  readonly tsCallSignatureDeclarationTypeParameters: (
    node: L["TSCallSignatureDeclaration"],
  ) => L["TSTypeParameterDeclaration"] | null;
  readonly tsCallSignatureDeclarationParams: (
    node: L["TSCallSignatureDeclaration"],
  ) => readonly (L["TSThisParameter"] | L["ParamPattern"])[];
  readonly tsCallSignatureDeclarationReturnType: (
    node: L["TSCallSignatureDeclaration"],
  ) => L["TSTypeAnnotation"] | null;
  readonly createTSCallSignatureDeclaration: (fields: {
    typeParameters: L["TSTypeParameterDeclaration"] | null;
    params: (L["TSThisParameter"] | L["ParamPattern"])[];
    returnType: L["TSTypeAnnotation"] | null;
  }) => L["TSCallSignatureDeclaration"];
  readonly isTSMethodSignature: (value: unknown) => value is L["TSMethodSignature"];
  readonly tsMethodSignatureKey: (node: L["TSMethodSignature"]) => L["PropertyKey"];
  readonly tsMethodSignatureComputed: (node: L["TSMethodSignature"]) => boolean;
  readonly tsMethodSignatureOptional: (node: L["TSMethodSignature"]) => boolean;
  readonly tsMethodSignatureKind: (node: L["TSMethodSignature"]) => ir.TSMethodSignatureKind;
  readonly tsMethodSignatureTypeParameters: (
    node: L["TSMethodSignature"],
  ) => L["TSTypeParameterDeclaration"] | null;
  readonly tsMethodSignatureParams: (
    node: L["TSMethodSignature"],
  ) => readonly (L["TSThisParameter"] | L["ParamPattern"])[];
  readonly tsMethodSignatureReturnType: (
    node: L["TSMethodSignature"],
  ) => L["TSTypeAnnotation"] | null;
  readonly tsMethodSignatureAccessibility: (node: L["TSMethodSignature"]) => null;
  readonly tsMethodSignatureReadonly: (node: L["TSMethodSignature"]) => false;
  readonly tsMethodSignatureStatic: (node: L["TSMethodSignature"]) => false;
  readonly createTSMethodSignature: (fields: {
    key: L["PropertyKey"];
    computed: boolean;
    optional: boolean;
    kind: ir.TSMethodSignatureKind;
    typeParameters: L["TSTypeParameterDeclaration"] | null;
    params: (L["TSThisParameter"] | L["ParamPattern"])[];
    returnType: L["TSTypeAnnotation"] | null;
    accessibility: null;
    readonly: false;
    static: false;
  }) => L["TSMethodSignature"];
  readonly isTSConstructSignatureDeclaration: (
    value: unknown,
  ) => value is L["TSConstructSignatureDeclaration"];
  readonly tsConstructSignatureDeclarationTypeParameters: (
    node: L["TSConstructSignatureDeclaration"],
  ) => L["TSTypeParameterDeclaration"] | null;
  readonly tsConstructSignatureDeclarationParams: (
    node: L["TSConstructSignatureDeclaration"],
  ) => readonly L["ParamPattern"][];
  readonly tsConstructSignatureDeclarationReturnType: (
    node: L["TSConstructSignatureDeclaration"],
  ) => L["TSTypeAnnotation"] | null;
  readonly createTSConstructSignatureDeclaration: (fields: {
    typeParameters: L["TSTypeParameterDeclaration"] | null;
    params: L["ParamPattern"][];
    returnType: L["TSTypeAnnotation"] | null;
  }) => L["TSConstructSignatureDeclaration"];
  readonly isTSInterfaceHeritage: (value: unknown) => value is L["TSInterfaceHeritage"];
  readonly tsInterfaceHeritageExpression: (node: L["TSInterfaceHeritage"]) => L["Expression"];
  readonly tsInterfaceHeritageTypeArguments: (
    node: L["TSInterfaceHeritage"],
  ) => L["TSTypeParameterInstantiation"] | null;
  readonly createTSInterfaceHeritage: (fields: {
    expression: L["Expression"];
    typeArguments: L["TSTypeParameterInstantiation"] | null;
  }) => L["TSInterfaceHeritage"];
  readonly isTSTypePredicate: (value: unknown) => value is L["TSTypePredicate"];
  readonly tsTypePredicateParameterName: (node: L["TSTypePredicate"]) => L["TSTypePredicateName"];
  readonly tsTypePredicateAsserts: (node: L["TSTypePredicate"]) => boolean;
  readonly tsTypePredicateTypeAnnotation: (
    node: L["TSTypePredicate"],
  ) => L["TSTypeAnnotation"] | null;
  readonly createTSTypePredicate: (fields: {
    parameterName: L["TSTypePredicateName"];
    asserts: boolean;
    typeAnnotation: L["TSTypeAnnotation"] | null;
  }) => L["TSTypePredicate"];
  readonly isTSModuleDeclaration: (
    value: unknown,
  ) => value is L["TSModuleDeclaration"] | L["TSGlobalDeclaration"];
  readonly tsModuleDeclarationId: (
    node: L["TSModuleDeclaration"] | L["TSGlobalDeclaration"],
  ) => L["BindingIdentifier"] | L["StringLiteral"] | L["TSQualifiedName"] | L["IdentifierName"];
  readonly tsModuleDeclarationBody: (
    node: L["TSModuleDeclaration"] | L["TSGlobalDeclaration"],
  ) => L["TSModuleBlock"] | undefined;
  readonly tsModuleDeclarationAttributes: (
    node: L["TSModuleDeclaration"] | L["TSGlobalDeclaration"],
  ) => readonly L["ImportAttribute"][] | undefined;
  readonly tsModuleDeclarationKind: (
    node: L["TSModuleDeclaration"] | L["TSGlobalDeclaration"],
  ) => ir.TSModuleDeclarationKind | "global";
  readonly tsModuleDeclarationDeclare: (
    node: L["TSModuleDeclaration"] | L["TSGlobalDeclaration"],
  ) => boolean;
  readonly tsModuleDeclarationGlobal: (
    node: L["TSModuleDeclaration"] | L["TSGlobalDeclaration"],
  ) => false | true;
  readonly createTSModuleDeclaration: (fields: {
    id: L["BindingIdentifier"] | L["StringLiteral"] | L["TSQualifiedName"];
    body?: L["TSModuleBlock"];
    attributes?: L["ImportAttribute"][];
    kind: ir.TSModuleDeclarationKind;
    declare: boolean;
    global: false;
  }) => L["TSModuleDeclaration"];
  readonly createTSGlobalDeclaration: (fields: {
    id: L["IdentifierName"];
    body: L["TSModuleBlock"];
    kind: "global";
    declare: boolean;
    global: true;
  }) => L["TSGlobalDeclaration"];
  readonly isTSModuleBlock: (value: unknown) => value is L["TSModuleBlock"];
  readonly tsModuleBlockBody: (
    node: L["TSModuleBlock"],
  ) => readonly (L["Directive"] | L["Statement"])[];
  readonly createTSModuleBlock: (fields: {
    body: (L["Directive"] | L["Statement"])[];
  }) => L["TSModuleBlock"];
  readonly isTSTypeLiteral: (value: unknown) => value is L["TSTypeLiteral"];
  readonly tsTypeLiteralMembers: (node: L["TSTypeLiteral"]) => readonly L["TSSignature"][];
  readonly createTSTypeLiteral: (fields: { members: L["TSSignature"][] }) => L["TSTypeLiteral"];
  readonly isTSInferType: (value: unknown) => value is L["TSInferType"];
  readonly tsInferTypeTypeParameter: (node: L["TSInferType"]) => L["TSTypeParameter"];
  readonly createTSInferType: (fields: { typeParameter: L["TSTypeParameter"] }) => L["TSInferType"];
  readonly isTSTypeQuery: (value: unknown) => value is L["TSTypeQuery"];
  readonly tsTypeQueryExprName: (node: L["TSTypeQuery"]) => L["TSTypeQueryExprName"];
  readonly tsTypeQueryTypeArguments: (
    node: L["TSTypeQuery"],
  ) => L["TSTypeParameterInstantiation"] | null;
  readonly createTSTypeQuery: (fields: {
    exprName: L["TSTypeQueryExprName"];
    typeArguments: L["TSTypeParameterInstantiation"] | null;
  }) => L["TSTypeQuery"];
  readonly isTSImportType: (value: unknown) => value is L["TSImportType"];
  readonly tsImportTypeSource: (node: L["TSImportType"]) => L["StringLiteral"];
  readonly tsImportTypeOptions: (node: L["TSImportType"]) => L["ObjectExpression"] | null;
  readonly tsImportTypeQualifier: (node: L["TSImportType"]) => L["TSImportTypeQualifier"] | null;
  readonly tsImportTypeTypeArguments: (
    node: L["TSImportType"],
  ) => L["TSTypeParameterInstantiation"] | null;
  readonly createTSImportType: (fields: {
    source: L["StringLiteral"];
    options: L["ObjectExpression"] | null;
    qualifier: L["TSImportTypeQualifier"] | null;
    typeArguments: L["TSTypeParameterInstantiation"] | null;
  }) => L["TSImportType"];
  readonly isTSFunctionType: (value: unknown) => value is L["TSFunctionType"];
  readonly tsFunctionTypeTypeParameters: (
    node: L["TSFunctionType"],
  ) => L["TSTypeParameterDeclaration"] | null;
  readonly tsFunctionTypeParams: (
    node: L["TSFunctionType"],
  ) => readonly (L["TSThisParameter"] | L["ParamPattern"])[];
  readonly tsFunctionTypeReturnType: (node: L["TSFunctionType"]) => L["TSTypeAnnotation"];
  readonly createTSFunctionType: (fields: {
    typeParameters: L["TSTypeParameterDeclaration"] | null;
    params: (L["TSThisParameter"] | L["ParamPattern"])[];
    returnType: L["TSTypeAnnotation"];
  }) => L["TSFunctionType"];
  readonly isTSConstructorType: (value: unknown) => value is L["TSConstructorType"];
  readonly tsConstructorTypeAbstract: (node: L["TSConstructorType"]) => boolean;
  readonly tsConstructorTypeTypeParameters: (
    node: L["TSConstructorType"],
  ) => L["TSTypeParameterDeclaration"] | null;
  readonly tsConstructorTypeParams: (node: L["TSConstructorType"]) => readonly L["ParamPattern"][];
  readonly tsConstructorTypeReturnType: (node: L["TSConstructorType"]) => L["TSTypeAnnotation"];
  readonly createTSConstructorType: (fields: {
    abstract: boolean;
    typeParameters: L["TSTypeParameterDeclaration"] | null;
    params: L["ParamPattern"][];
    returnType: L["TSTypeAnnotation"];
  }) => L["TSConstructorType"];
  readonly isTSMappedType: (value: unknown) => value is L["TSMappedType"];
  readonly tsMappedTypeKey: (node: L["TSMappedType"]) => L["BindingIdentifier"];
  readonly tsMappedTypeConstraint: (node: L["TSMappedType"]) => L["TSType"];
  readonly tsMappedTypeNameType: (node: L["TSMappedType"]) => L["TSType"] | null;
  readonly tsMappedTypeTypeAnnotation: (node: L["TSMappedType"]) => L["TSType"] | null;
  readonly tsMappedTypeOptional: (
    node: L["TSMappedType"],
  ) => ir.TSMappedTypeModifierOperator | false;
  readonly tsMappedTypeReadonly: (
    node: L["TSMappedType"],
  ) => ir.TSMappedTypeModifierOperator | null;
  readonly createTSMappedType: (fields: {
    key: L["BindingIdentifier"];
    constraint: L["TSType"];
    nameType: L["TSType"] | null;
    typeAnnotation: L["TSType"] | null;
    optional: ir.TSMappedTypeModifierOperator | false;
    readonly: ir.TSMappedTypeModifierOperator | null;
  }) => L["TSMappedType"];
  readonly isTSTemplateLiteralType: (value: unknown) => value is L["TSTemplateLiteralType"];
  readonly tsTemplateLiteralTypeQuasis: (
    node: L["TSTemplateLiteralType"],
  ) => readonly L["TemplateElement"][];
  readonly tsTemplateLiteralTypeTypes: (node: L["TSTemplateLiteralType"]) => readonly L["TSType"][];
  readonly createTSTemplateLiteralType: (fields: {
    quasis: L["TemplateElement"][];
    types: L["TSType"][];
  }) => L["TSTemplateLiteralType"];
  readonly isTSAsExpression: (value: unknown) => value is L["TSAsExpression"];
  readonly tsAsExpressionExpression: (node: L["TSAsExpression"]) => L["Expression"];
  readonly tsAsExpressionTypeAnnotation: (node: L["TSAsExpression"]) => L["TSType"];
  readonly createTSAsExpression: (fields: {
    expression: L["Expression"];
    typeAnnotation: L["TSType"];
  }) => L["TSAsExpression"];
  readonly isTSSatisfiesExpression: (value: unknown) => value is L["TSSatisfiesExpression"];
  readonly tsSatisfiesExpressionExpression: (node: L["TSSatisfiesExpression"]) => L["Expression"];
  readonly tsSatisfiesExpressionTypeAnnotation: (node: L["TSSatisfiesExpression"]) => L["TSType"];
  readonly createTSSatisfiesExpression: (fields: {
    expression: L["Expression"];
    typeAnnotation: L["TSType"];
  }) => L["TSSatisfiesExpression"];
  readonly isTSTypeAssertion: (value: unknown) => value is L["TSTypeAssertion"];
  readonly tsTypeAssertionTypeAnnotation: (node: L["TSTypeAssertion"]) => L["TSType"];
  readonly tsTypeAssertionExpression: (node: L["TSTypeAssertion"]) => L["Expression"];
  readonly createTSTypeAssertion: (fields: {
    typeAnnotation: L["TSType"];
    expression: L["Expression"];
  }) => L["TSTypeAssertion"];
  readonly isTSImportEqualsDeclaration: (value: unknown) => value is L["TSImportEqualsDeclaration"];
  readonly tsImportEqualsDeclarationId: (
    node: L["TSImportEqualsDeclaration"],
  ) => L["BindingIdentifier"];
  readonly tsImportEqualsDeclarationModuleReference: (
    node: L["TSImportEqualsDeclaration"],
  ) => L["TSModuleReference"];
  readonly tsImportEqualsDeclarationImportKind: (
    node: L["TSImportEqualsDeclaration"],
  ) => ir.ImportOrExportKind;
  readonly createTSImportEqualsDeclaration: (fields: {
    id: L["BindingIdentifier"];
    moduleReference: L["TSModuleReference"];
    importKind: ir.ImportOrExportKind;
  }) => L["TSImportEqualsDeclaration"];
  readonly isTSExternalModuleReference: (value: unknown) => value is L["TSExternalModuleReference"];
  readonly tsExternalModuleReferenceExpression: (
    node: L["TSExternalModuleReference"],
  ) => L["StringLiteral"];
  readonly createTSExternalModuleReference: (fields: {
    expression: L["StringLiteral"];
  }) => L["TSExternalModuleReference"];
  readonly isTSNonNullExpression: (value: unknown) => value is L["TSNonNullExpression"];
  readonly tsNonNullExpressionExpression: (node: L["TSNonNullExpression"]) => L["Expression"];
  readonly createTSNonNullExpression: (fields: {
    expression: L["Expression"];
  }) => L["TSNonNullExpression"];
  readonly isDecorator: (value: unknown) => value is L["Decorator"];
  readonly decoratorExpression: (node: L["Decorator"]) => L["Expression"];
  readonly createDecorator: (fields: { expression: L["Expression"] }) => L["Decorator"];
  readonly isTSExportAssignment: (value: unknown) => value is L["TSExportAssignment"];
  readonly tsExportAssignmentExpression: (node: L["TSExportAssignment"]) => L["Expression"];
  readonly createTSExportAssignment: (fields: {
    expression: L["Expression"];
  }) => L["TSExportAssignment"];
  readonly isTSNamespaceExportDeclaration: (
    value: unknown,
  ) => value is L["TSNamespaceExportDeclaration"];
  readonly tsNamespaceExportDeclarationId: (
    node: L["TSNamespaceExportDeclaration"],
  ) => L["IdentifierName"];
  readonly createTSNamespaceExportDeclaration: (fields: {
    id: L["IdentifierName"];
  }) => L["TSNamespaceExportDeclaration"];
  readonly isTSInstantiationExpression: (value: unknown) => value is L["TSInstantiationExpression"];
  readonly tsInstantiationExpressionExpression: (
    node: L["TSInstantiationExpression"],
  ) => L["Expression"];
  readonly tsInstantiationExpressionTypeArguments: (
    node: L["TSInstantiationExpression"],
  ) => L["TSTypeParameterInstantiation"];
  readonly createTSInstantiationExpression: (fields: {
    expression: L["Expression"];
    typeArguments: L["TSTypeParameterInstantiation"];
  }) => L["TSInstantiationExpression"];
  readonly isTSJSDocNullableType: (value: unknown) => value is L["JSDocNullableType"];
  readonly tsjsDocNullableTypeTypeAnnotation: (node: L["JSDocNullableType"]) => L["TSType"];
  readonly tsjsDocNullableTypePostfix: (node: L["JSDocNullableType"]) => boolean;
  readonly createJSDocNullableType: (fields: {
    typeAnnotation: L["TSType"];
    postfix: boolean;
  }) => L["JSDocNullableType"];
  readonly isTSJSDocNonNullableType: (value: unknown) => value is L["JSDocNonNullableType"];
  readonly tsjsDocNonNullableTypeTypeAnnotation: (node: L["JSDocNonNullableType"]) => L["TSType"];
  readonly tsjsDocNonNullableTypePostfix: (node: L["JSDocNonNullableType"]) => boolean;
  readonly createJSDocNonNullableType: (fields: {
    typeAnnotation: L["TSType"];
    postfix: boolean;
  }) => L["JSDocNonNullableType"];
  readonly isTSJSDocUnknownType: (value: unknown) => value is L["JSDocUnknownType"];
  readonly createJSDocUnknownType: () => L["JSDocUnknownType"];
}
