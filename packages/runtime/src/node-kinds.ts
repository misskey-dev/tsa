export const nodeKinds = {
  names: {
    Program: ["Program"],
    IdentifierName: ["IdentifierName"],
    IdentifierReference: ["IdentifierReference"],
    BindingIdentifier: ["BindingIdentifier"],
    LabelIdentifier: ["LabelIdentifier"],
    ThisExpression: ["ThisExpression"],
    ArrayExpression: ["ArrayExpression"],
    ObjectExpression: ["ObjectExpression"],
    ObjectProperty: ["ObjectProperty"],
    ObjectMethodProperty: ["ObjectMethodProperty"],
    TemplateLiteral: ["TemplateLiteral"],
    TaggedTemplateExpression: ["TaggedTemplateExpression"],
    TemplateElement: ["TemplateElement"],
    TemplateElementValue: [],
    ComputedMemberExpression: ["ComputedMemberExpression"],
    StaticMemberExpression: ["StaticMemberExpression"],
    PrivateFieldExpression: ["PrivateFieldExpression"],
    CallExpression: ["CallExpression"],
    NewExpression: ["NewExpression"],
    MetaProperty: ["MetaProperty"],
    SpreadElement: ["SpreadElement"],
    UpdateExpression: ["UpdateExpression"],
    UnaryExpression: ["UnaryExpression"],
    BinaryExpression: ["BinaryExpression"],
    PrivateInExpression: ["PrivateInExpression"],
    LogicalExpression: ["LogicalExpression"],
    ConditionalExpression: ["ConditionalExpression"],
    AssignmentExpression: ["AssignmentExpression"],
    ArrayAssignmentTarget: ["ArrayAssignmentTarget"],
    ObjectAssignmentTarget: ["ObjectAssignmentTarget"],
    AssignmentTargetRest: ["AssignmentTargetRest"],
    AssignmentTargetWithDefault: ["AssignmentTargetWithDefault"],
    AssignmentTargetPropertyIdentifier: ["AssignmentTargetPropertyIdentifier"],
    AssignmentTargetPropertyProperty: ["AssignmentTargetPropertyProperty"],
    SequenceExpression: ["SequenceExpression"],
    Super: ["Super"],
    AwaitExpression: ["AwaitExpression"],
    ChainExpression: ["ChainExpression"],
    ParenthesizedExpression: ["ParenthesizedExpression"],
    Directive: ["Directive"],
    Hashbang: ["Hashbang"],
    BlockStatement: ["BlockStatement"],
    VariableDeclaration: ["VariableDeclaration"],
    VariableDeclarator: ["VariableDeclarator"],
    EmptyStatement: ["EmptyStatement"],
    ExpressionStatement: ["ExpressionStatement"],
    IfStatement: ["IfStatement"],
    DoWhileStatement: ["DoWhileStatement"],
    WhileStatement: ["WhileStatement"],
    ForStatement: ["ForStatement"],
    ForInStatement: ["ForInStatement"],
    ForOfStatement: ["ForOfStatement"],
    ContinueStatement: ["ContinueStatement"],
    BreakStatement: ["BreakStatement"],
    ReturnStatement: ["ReturnStatement"],
    WithStatement: ["WithStatement"],
    SwitchStatement: ["SwitchStatement"],
    SwitchCase: ["SwitchCase"],
    LabeledStatement: ["LabeledStatement"],
    ThrowStatement: ["ThrowStatement"],
    TryStatement: ["TryStatement"],
    CatchClause: ["CatchClause"],
    DebuggerStatement: ["DebuggerStatement"],
    AssignmentPattern: ["AssignmentPattern"],
    ObjectPattern: ["ObjectPattern"],
    BindingProperty: ["BindingProperty"],
    ArrayPattern: ["ArrayPattern"],
    BindingRestElement: ["BindingRestElement"],
    FunctionDeclaration: ["FunctionDeclaration"],
    FunctionExpression: ["FunctionExpression"],
    TSDeclareFunction: ["TSDeclareFunction"],
    TSEmptyBodyFunctionExpression: ["TSEmptyBodyFunctionExpression"],
    FormalParameterRest: ["FormalParameterRest"],
    TSParameterProperty: ["TSParameterProperty"],
    FunctionBody: ["FunctionBody"],
    ArrowFunctionExpression: ["ArrowFunctionExpression"],
    YieldExpression: ["YieldExpression"],
    ClassDeclaration: ["ClassDeclaration"],
    ClassExpression: ["ClassExpression"],
    ClassBody: ["ClassBody"],
    MethodDefinition: ["MethodDefinition"],
    TSAbstractMethodDefinition: ["TSAbstractMethodDefinition"],
    PropertyDefinition: ["PropertyDefinition"],
    TSAbstractPropertyDefinition: ["TSAbstractPropertyDefinition"],
    PrivateIdentifier: ["PrivateIdentifier"],
    StaticBlock: ["StaticBlock"],
    AccessorProperty: ["AccessorProperty"],
    TSAbstractAccessorProperty: ["TSAbstractAccessorProperty"],
    ImportExpression: ["ImportExpression"],
    ImportDeclaration: ["ImportDeclaration"],
    ImportSpecifier: ["ImportSpecifier"],
    ImportDefaultSpecifier: ["ImportDefaultSpecifier"],
    ImportNamespaceSpecifier: ["ImportNamespaceSpecifier"],
    ImportAttribute: ["ImportAttribute"],
    ExportNamedDeclaration: ["ExportNamedDeclaration"],
    ExportDefaultDeclaration: ["ExportDefaultDeclaration"],
    ExportAllDeclaration: ["ExportAllDeclaration"],
    ExportSpecifier: ["ExportSpecifier"],
    V8IntrinsicExpression: ["V8IntrinsicExpression"],
    BooleanLiteral: ["BooleanLiteral"],
    NullLiteral: ["NullLiteral"],
    NumericLiteral: ["NumericLiteral"],
    StringLiteral: ["StringLiteral"],
    BigIntLiteral: ["BigIntLiteral"],
    RegExpLiteral: ["RegExpLiteral"],
    JSXElement: ["JSXElement"],
    JSXOpeningElement: ["JSXOpeningElement"],
    JSXClosingElement: ["JSXClosingElement"],
    JSXFragment: ["JSXFragment"],
    JSXOpeningFragment: ["JSXOpeningFragment"],
    JSXClosingFragment: ["JSXClosingFragment"],
    JSXNamespacedName: ["JSXNamespacedName"],
    JSXMemberExpression: ["JSXMemberExpression"],
    JSXExpressionContainer: ["JSXExpressionContainer"],
    JSXEmptyExpression: ["JSXEmptyExpression"],
    JSXAttribute: ["JSXAttribute"],
    JSXSpreadAttribute: ["JSXSpreadAttribute"],
    JSXIdentifier: ["JSXIdentifier"],
    JSXSpreadChild: ["JSXSpreadChild"],
    JSXText: ["JSXText"],
    TSThisParameter: ["TSThisParameter"],
    TSEnumDeclaration: ["TSEnumDeclaration"],
    TSEnumBody: ["TSEnumBody"],
    TSEnumMember: ["TSEnumMember"],
    TSTypeAnnotation: ["TSTypeAnnotation"],
    TSLiteralType: ["TSLiteralType"],
    TSConditionalType: ["TSConditionalType"],
    TSUnionType: ["TSUnionType"],
    TSIntersectionType: ["TSIntersectionType"],
    TSParenthesizedType: ["TSParenthesizedType"],
    TSTypeOperator: ["TSTypeOperator"],
    TSArrayType: ["TSArrayType"],
    TSIndexedAccessType: ["TSIndexedAccessType"],
    TSTupleType: ["TSTupleType"],
    TSNamedTupleMember: ["TSNamedTupleMember"],
    TSOptionalType: ["TSOptionalType"],
    TSRestType: ["TSRestType"],
    TSAnyKeyword: ["TSAnyKeyword"],
    TSStringKeyword: ["TSStringKeyword"],
    TSBooleanKeyword: ["TSBooleanKeyword"],
    TSNumberKeyword: ["TSNumberKeyword"],
    TSNeverKeyword: ["TSNeverKeyword"],
    TSIntrinsicKeyword: ["TSIntrinsicKeyword"],
    TSUnknownKeyword: ["TSUnknownKeyword"],
    TSNullKeyword: ["TSNullKeyword"],
    TSUndefinedKeyword: ["TSUndefinedKeyword"],
    TSVoidKeyword: ["TSVoidKeyword"],
    TSSymbolKeyword: ["TSSymbolKeyword"],
    TSThisType: ["TSThisType"],
    TSObjectKeyword: ["TSObjectKeyword"],
    TSBigIntKeyword: ["TSBigIntKeyword"],
    TSTypeReference: ["TSTypeReference"],
    TSQualifiedName: ["TSQualifiedName"],
    TSTypeParameterInstantiation: ["TSTypeParameterInstantiation"],
    TSTypeParameter: ["TSTypeParameter"],
    TSTypeParameterDeclaration: ["TSTypeParameterDeclaration"],
    TSTypeAliasDeclaration: ["TSTypeAliasDeclaration"],
    TSClassImplements: ["TSClassImplements"],
    TSInterfaceDeclaration: ["TSInterfaceDeclaration"],
    TSInterfaceBody: ["TSInterfaceBody"],
    TSPropertySignature: ["TSPropertySignature"],
    TSIndexSignature: ["TSIndexSignature"],
    TSCallSignatureDeclaration: ["TSCallSignatureDeclaration"],
    TSMethodSignature: ["TSMethodSignature"],
    TSConstructSignatureDeclaration: ["TSConstructSignatureDeclaration"],
    TSIndexSignatureName: ["TSIndexSignatureName"],
    TSInterfaceHeritage: ["TSInterfaceHeritage"],
    TSTypePredicate: ["TSTypePredicate"],
    TSModuleDeclaration: ["TSModuleDeclaration"],
    TSGlobalDeclaration: ["TSGlobalDeclaration"],
    TSModuleBlock: ["TSModuleBlock"],
    TSTypeLiteral: ["TSTypeLiteral"],
    TSInferType: ["TSInferType"],
    TSTypeQuery: ["TSTypeQuery"],
    TSImportType: ["TSImportType"],
    TSImportTypeQualifiedName: ["TSImportTypeQualifiedName"],
    TSFunctionType: ["TSFunctionType"],
    TSConstructorType: ["TSConstructorType"],
    TSMappedType: ["TSMappedType"],
    TSTemplateLiteralType: ["TSTemplateLiteralType"],
    TSAsExpression: ["TSAsExpression"],
    TSSatisfiesExpression: ["TSSatisfiesExpression"],
    TSTypeAssertion: ["TSTypeAssertion"],
    TSImportEqualsDeclaration: ["TSImportEqualsDeclaration"],
    TSExternalModuleReference: ["TSExternalModuleReference"],
    TSNonNullExpression: ["TSNonNullExpression"],
    Decorator: ["Decorator"],
    TSExportAssignment: ["TSExportAssignment"],
    TSNamespaceExportDeclaration: ["TSNamespaceExportDeclaration"],
    TSInstantiationExpression: ["TSInstantiationExpression"],
    JSDocNullableType: ["JSDocNullableType"],
    JSDocNonNullableType: ["JSDocNonNullableType"],
    JSDocUnknownType: ["JSDocUnknownType"],
    Expression: [
      "BooleanLiteral",
      "NullLiteral",
      "NumericLiteral",
      "BigIntLiteral",
      "RegExpLiteral",
      "StringLiteral",
      "TemplateLiteral",
      "IdentifierReference",
      "Super",
      "ArrayExpression",
      "ArrowFunctionExpression",
      "AssignmentExpression",
      "AwaitExpression",
      "BinaryExpression",
      "CallExpression",
      "ChainExpression",
      "ClassExpression",
      "ConditionalExpression",
      "FunctionExpression",
      "ImportExpression",
      "LogicalExpression",
      "NewExpression",
      "ObjectExpression",
      "ParenthesizedExpression",
      "SequenceExpression",
      "TaggedTemplateExpression",
      "ThisExpression",
      "UnaryExpression",
      "UpdateExpression",
      "YieldExpression",
      "PrivateInExpression",
      "MetaProperty",
      "JSXElement",
      "JSXFragment",
      "TSAsExpression",
      "TSSatisfiesExpression",
      "TSTypeAssertion",
      "TSNonNullExpression",
      "TSInstantiationExpression",
      "V8IntrinsicExpression",
      "ComputedMemberExpression",
      "StaticMemberExpression",
      "PrivateFieldExpression",
    ],
    ArrayExpressionElement: [
      "SpreadElement",
      "BooleanLiteral",
      "NullLiteral",
      "NumericLiteral",
      "BigIntLiteral",
      "RegExpLiteral",
      "StringLiteral",
      "TemplateLiteral",
      "IdentifierReference",
      "Super",
      "ArrayExpression",
      "ArrowFunctionExpression",
      "AssignmentExpression",
      "AwaitExpression",
      "BinaryExpression",
      "CallExpression",
      "ChainExpression",
      "ClassExpression",
      "ConditionalExpression",
      "FunctionExpression",
      "ImportExpression",
      "LogicalExpression",
      "NewExpression",
      "ObjectExpression",
      "ParenthesizedExpression",
      "SequenceExpression",
      "TaggedTemplateExpression",
      "ThisExpression",
      "UnaryExpression",
      "UpdateExpression",
      "YieldExpression",
      "PrivateInExpression",
      "MetaProperty",
      "JSXElement",
      "JSXFragment",
      "TSAsExpression",
      "TSSatisfiesExpression",
      "TSTypeAssertion",
      "TSNonNullExpression",
      "TSInstantiationExpression",
      "V8IntrinsicExpression",
      "ComputedMemberExpression",
      "StaticMemberExpression",
      "PrivateFieldExpression",
      null,
    ],
    ObjectPropertyKind: ["ObjectProperty", "ObjectMethodProperty", "SpreadElement"],
    ObjectMethodKind: [],
    PropertyKey: [
      "IdentifierName",
      "StringLiteral",
      "NumericLiteral",
      "BigIntLiteral",
      "PrivateIdentifier",
      "BooleanLiteral",
      "NullLiteral",
      "RegExpLiteral",
      "TemplateLiteral",
      "IdentifierReference",
      "Super",
      "ArrayExpression",
      "ArrowFunctionExpression",
      "AssignmentExpression",
      "AwaitExpression",
      "BinaryExpression",
      "CallExpression",
      "ChainExpression",
      "ClassExpression",
      "ConditionalExpression",
      "FunctionExpression",
      "ImportExpression",
      "LogicalExpression",
      "NewExpression",
      "ObjectExpression",
      "ParenthesizedExpression",
      "SequenceExpression",
      "TaggedTemplateExpression",
      "ThisExpression",
      "UnaryExpression",
      "UpdateExpression",
      "YieldExpression",
      "PrivateInExpression",
      "MetaProperty",
      "JSXElement",
      "JSXFragment",
      "TSAsExpression",
      "TSSatisfiesExpression",
      "TSTypeAssertion",
      "TSNonNullExpression",
      "TSInstantiationExpression",
      "V8IntrinsicExpression",
      "ComputedMemberExpression",
      "StaticMemberExpression",
      "PrivateFieldExpression",
    ],
    MemberExpression: [
      "ComputedMemberExpression",
      "StaticMemberExpression",
      "PrivateFieldExpression",
    ],
    Argument: [
      "SpreadElement",
      "BooleanLiteral",
      "NullLiteral",
      "NumericLiteral",
      "BigIntLiteral",
      "RegExpLiteral",
      "StringLiteral",
      "TemplateLiteral",
      "IdentifierReference",
      "Super",
      "ArrayExpression",
      "ArrowFunctionExpression",
      "AssignmentExpression",
      "AwaitExpression",
      "BinaryExpression",
      "CallExpression",
      "ChainExpression",
      "ClassExpression",
      "ConditionalExpression",
      "FunctionExpression",
      "ImportExpression",
      "LogicalExpression",
      "NewExpression",
      "ObjectExpression",
      "ParenthesizedExpression",
      "SequenceExpression",
      "TaggedTemplateExpression",
      "ThisExpression",
      "UnaryExpression",
      "UpdateExpression",
      "YieldExpression",
      "PrivateInExpression",
      "MetaProperty",
      "JSXElement",
      "JSXFragment",
      "TSAsExpression",
      "TSSatisfiesExpression",
      "TSTypeAssertion",
      "TSNonNullExpression",
      "TSInstantiationExpression",
      "V8IntrinsicExpression",
      "ComputedMemberExpression",
      "StaticMemberExpression",
      "PrivateFieldExpression",
    ],
    AssignmentTarget: [
      "IdentifierReference",
      "TSAsExpression",
      "TSSatisfiesExpression",
      "TSNonNullExpression",
      "TSTypeAssertion",
      "ComputedMemberExpression",
      "StaticMemberExpression",
      "PrivateFieldExpression",
      "ArrayAssignmentTarget",
      "ObjectAssignmentTarget",
    ],
    SimpleAssignmentTarget: [
      "IdentifierReference",
      "TSAsExpression",
      "TSSatisfiesExpression",
      "TSNonNullExpression",
      "TSTypeAssertion",
      "ComputedMemberExpression",
      "StaticMemberExpression",
      "PrivateFieldExpression",
    ],
    AssignmentTargetPattern: ["ArrayAssignmentTarget", "ObjectAssignmentTarget"],
    ArrayAssignmentTargetElement: [
      "AssignmentTargetWithDefault",
      "IdentifierReference",
      "TSAsExpression",
      "TSSatisfiesExpression",
      "TSNonNullExpression",
      "TSTypeAssertion",
      "ComputedMemberExpression",
      "StaticMemberExpression",
      "PrivateFieldExpression",
      "ArrayAssignmentTarget",
      "ObjectAssignmentTarget",
      null,
    ],
    AssignmentTargetMaybeDefault: [
      "AssignmentTargetWithDefault",
      "IdentifierReference",
      "TSAsExpression",
      "TSSatisfiesExpression",
      "TSNonNullExpression",
      "TSTypeAssertion",
      "ComputedMemberExpression",
      "StaticMemberExpression",
      "PrivateFieldExpression",
      "ArrayAssignmentTarget",
      "ObjectAssignmentTarget",
    ],
    AssignmentTargetProperty: [
      "AssignmentTargetPropertyIdentifier",
      "AssignmentTargetPropertyProperty",
    ],
    ChainElement: [
      "CallExpression",
      "TSNonNullExpression",
      "ComputedMemberExpression",
      "StaticMemberExpression",
      "PrivateFieldExpression",
    ],
    Statement: [
      "BlockStatement",
      "BreakStatement",
      "ContinueStatement",
      "DebuggerStatement",
      "DoWhileStatement",
      "EmptyStatement",
      "ExpressionStatement",
      "ForInStatement",
      "ForOfStatement",
      "ForStatement",
      "IfStatement",
      "LabeledStatement",
      "ReturnStatement",
      "SwitchStatement",
      "ThrowStatement",
      "TryStatement",
      "WhileStatement",
      "WithStatement",
      "VariableDeclaration",
      "FunctionDeclaration",
      "TSDeclareFunction",
      "ClassDeclaration",
      "TSTypeAliasDeclaration",
      "TSInterfaceDeclaration",
      "TSEnumDeclaration",
      "TSModuleDeclaration",
      "TSGlobalDeclaration",
      "TSImportEqualsDeclaration",
      "ImportDeclaration",
      "ExportAllDeclaration",
      "ExportDefaultDeclaration",
      "ExportNamedDeclaration",
      "TSExportAssignment",
      "TSNamespaceExportDeclaration",
    ],
    Declaration: [
      "VariableDeclaration",
      "FunctionDeclaration",
      "TSDeclareFunction",
      "ClassDeclaration",
      "TSTypeAliasDeclaration",
      "TSInterfaceDeclaration",
      "TSEnumDeclaration",
      "TSModuleDeclaration",
      "TSGlobalDeclaration",
      "TSImportEqualsDeclaration",
    ],
    VariableDeclarationKind: [],
    ForStatementInit: [
      "VariableDeclaration",
      "BooleanLiteral",
      "NullLiteral",
      "NumericLiteral",
      "BigIntLiteral",
      "RegExpLiteral",
      "StringLiteral",
      "TemplateLiteral",
      "IdentifierReference",
      "Super",
      "ArrayExpression",
      "ArrowFunctionExpression",
      "AssignmentExpression",
      "AwaitExpression",
      "BinaryExpression",
      "CallExpression",
      "ChainExpression",
      "ClassExpression",
      "ConditionalExpression",
      "FunctionExpression",
      "ImportExpression",
      "LogicalExpression",
      "NewExpression",
      "ObjectExpression",
      "ParenthesizedExpression",
      "SequenceExpression",
      "TaggedTemplateExpression",
      "ThisExpression",
      "UnaryExpression",
      "UpdateExpression",
      "YieldExpression",
      "PrivateInExpression",
      "MetaProperty",
      "JSXElement",
      "JSXFragment",
      "TSAsExpression",
      "TSSatisfiesExpression",
      "TSTypeAssertion",
      "TSNonNullExpression",
      "TSInstantiationExpression",
      "V8IntrinsicExpression",
      "ComputedMemberExpression",
      "StaticMemberExpression",
      "PrivateFieldExpression",
    ],
    ForStatementLeft: [
      "VariableDeclaration",
      "IdentifierReference",
      "TSAsExpression",
      "TSSatisfiesExpression",
      "TSNonNullExpression",
      "TSTypeAssertion",
      "ComputedMemberExpression",
      "StaticMemberExpression",
      "PrivateFieldExpression",
      "ArrayAssignmentTarget",
      "ObjectAssignmentTarget",
    ],
    BindingPattern: ["BindingIdentifier", "ObjectPattern", "ArrayPattern", "AssignmentPattern"],
    ArrayPatternElement: [
      "BindingIdentifier",
      "ObjectPattern",
      "ArrayPattern",
      "AssignmentPattern",
      null,
    ],
    ParamPattern: [
      "BindingIdentifier",
      "ObjectPattern",
      "ArrayPattern",
      "AssignmentPattern",
      "TSParameterProperty",
      "FormalParameterRest",
    ],
    FunctionType: [],
    FormalParameter: ["BindingIdentifier", "ObjectPattern", "ArrayPattern", "AssignmentPattern"],
    ClassType: [],
    ClassElement: [
      "StaticBlock",
      "MethodDefinition",
      "TSAbstractMethodDefinition",
      "PropertyDefinition",
      "TSAbstractPropertyDefinition",
      "AccessorProperty",
      "TSAbstractAccessorProperty",
      "TSIndexSignature",
    ],
    MethodDefinitionType: [],
    PropertyDefinitionType: [],
    MethodDefinitionKind: [],
    ModuleDeclaration: [
      "ImportDeclaration",
      "ExportAllDeclaration",
      "ExportDefaultDeclaration",
      "ExportNamedDeclaration",
      "TSExportAssignment",
      "TSNamespaceExportDeclaration",
    ],
    AccessorPropertyType: [],
    ImportPhase: [],
    ImportDeclarationSpecifier: [
      "ImportSpecifier",
      "ImportDefaultSpecifier",
      "ImportNamespaceSpecifier",
    ],
    ImportAttributeKey: ["IdentifierName", "StringLiteral"],
    ExportDefaultDeclarationKind: [
      "FunctionDeclaration",
      "TSDeclareFunction",
      "ClassDeclaration",
      "TSInterfaceDeclaration",
      "BooleanLiteral",
      "NullLiteral",
      "NumericLiteral",
      "BigIntLiteral",
      "RegExpLiteral",
      "StringLiteral",
      "TemplateLiteral",
      "IdentifierReference",
      "Super",
      "ArrayExpression",
      "ArrowFunctionExpression",
      "AssignmentExpression",
      "AwaitExpression",
      "BinaryExpression",
      "CallExpression",
      "ChainExpression",
      "ClassExpression",
      "ConditionalExpression",
      "FunctionExpression",
      "ImportExpression",
      "LogicalExpression",
      "NewExpression",
      "ObjectExpression",
      "ParenthesizedExpression",
      "SequenceExpression",
      "TaggedTemplateExpression",
      "ThisExpression",
      "UnaryExpression",
      "UpdateExpression",
      "YieldExpression",
      "PrivateInExpression",
      "MetaProperty",
      "JSXElement",
      "JSXFragment",
      "TSAsExpression",
      "TSSatisfiesExpression",
      "TSTypeAssertion",
      "TSNonNullExpression",
      "TSInstantiationExpression",
      "V8IntrinsicExpression",
      "ComputedMemberExpression",
      "StaticMemberExpression",
      "PrivateFieldExpression",
    ],
    ModuleExportName: ["IdentifierName", "IdentifierReference", "StringLiteral"],
    JSXElementName: ["JSXIdentifier", "JSXNamespacedName", "JSXMemberExpression"],
    JSXMemberExpressionObject: ["JSXIdentifier", "JSXMemberExpression"],
    JSXExpression: [
      "JSXEmptyExpression",
      "BooleanLiteral",
      "NullLiteral",
      "NumericLiteral",
      "BigIntLiteral",
      "RegExpLiteral",
      "StringLiteral",
      "TemplateLiteral",
      "IdentifierReference",
      "Super",
      "ArrayExpression",
      "ArrowFunctionExpression",
      "AssignmentExpression",
      "AwaitExpression",
      "BinaryExpression",
      "CallExpression",
      "ChainExpression",
      "ClassExpression",
      "ConditionalExpression",
      "FunctionExpression",
      "ImportExpression",
      "LogicalExpression",
      "NewExpression",
      "ObjectExpression",
      "ParenthesizedExpression",
      "SequenceExpression",
      "TaggedTemplateExpression",
      "ThisExpression",
      "UnaryExpression",
      "UpdateExpression",
      "YieldExpression",
      "PrivateInExpression",
      "MetaProperty",
      "JSXElement",
      "JSXFragment",
      "TSAsExpression",
      "TSSatisfiesExpression",
      "TSTypeAssertion",
      "TSNonNullExpression",
      "TSInstantiationExpression",
      "V8IntrinsicExpression",
      "ComputedMemberExpression",
      "StaticMemberExpression",
      "PrivateFieldExpression",
    ],
    JSXAttributeItem: ["JSXAttribute", "JSXSpreadAttribute"],
    JSXAttributeName: ["JSXIdentifier", "JSXNamespacedName"],
    JSXAttributeValue: ["StringLiteral", "JSXExpressionContainer", "JSXElement", "JSXFragment"],
    JSXChild: ["JSXText", "JSXElement", "JSXFragment", "JSXExpressionContainer", "JSXSpreadChild"],
    TSEnumMemberName: ["IdentifierName", "StringLiteral", "TemplateLiteral"],
    TSLiteral: [
      "BooleanLiteral",
      "NumericLiteral",
      "BigIntLiteral",
      "StringLiteral",
      "TemplateLiteral",
      "UnaryExpression",
    ],
    TSType: [
      "TSAnyKeyword",
      "TSBigIntKeyword",
      "TSBooleanKeyword",
      "TSIntrinsicKeyword",
      "TSNeverKeyword",
      "TSNullKeyword",
      "TSNumberKeyword",
      "TSObjectKeyword",
      "TSStringKeyword",
      "TSSymbolKeyword",
      "TSUndefinedKeyword",
      "TSUnknownKeyword",
      "TSVoidKeyword",
      "TSArrayType",
      "TSConditionalType",
      "TSConstructorType",
      "TSFunctionType",
      "TSImportType",
      "TSIndexedAccessType",
      "TSInferType",
      "TSIntersectionType",
      "TSLiteralType",
      "TSMappedType",
      "TSNamedTupleMember",
      "TSTemplateLiteralType",
      "TSThisType",
      "TSTupleType",
      "TSTypeLiteral",
      "TSTypeOperator",
      "TSTypePredicate",
      "TSTypeQuery",
      "TSTypeReference",
      "TSUnionType",
      "TSParenthesizedType",
      "JSDocNullableType",
      "JSDocNonNullableType",
      "JSDocUnknownType",
    ],
    TSTypeOperatorOperator: [],
    TSTupleElement: [
      "TSOptionalType",
      "TSRestType",
      "TSAnyKeyword",
      "TSBigIntKeyword",
      "TSBooleanKeyword",
      "TSIntrinsicKeyword",
      "TSNeverKeyword",
      "TSNullKeyword",
      "TSNumberKeyword",
      "TSObjectKeyword",
      "TSStringKeyword",
      "TSSymbolKeyword",
      "TSUndefinedKeyword",
      "TSUnknownKeyword",
      "TSVoidKeyword",
      "TSArrayType",
      "TSConditionalType",
      "TSConstructorType",
      "TSFunctionType",
      "TSImportType",
      "TSIndexedAccessType",
      "TSInferType",
      "TSIntersectionType",
      "TSLiteralType",
      "TSMappedType",
      "TSNamedTupleMember",
      "TSTemplateLiteralType",
      "TSThisType",
      "TSTupleType",
      "TSTypeLiteral",
      "TSTypeOperator",
      "TSTypePredicate",
      "TSTypeQuery",
      "TSTypeReference",
      "TSUnionType",
      "TSParenthesizedType",
      "JSDocNullableType",
      "JSDocNonNullableType",
      "JSDocUnknownType",
    ],
    TSTypeName: ["IdentifierReference", "TSQualifiedName", "ThisExpression"],
    TSAccessibility: [],
    TSSignature: [
      "TSIndexSignature",
      "TSPropertySignature",
      "TSCallSignatureDeclaration",
      "TSConstructSignatureDeclaration",
      "TSMethodSignature",
    ],
    TSMethodSignatureKind: [],
    TSTypePredicateName: ["IdentifierName", "TSThisType"],
    TSModuleDeclarationKind: [],
    TSTypeQueryExprName: [
      "TSImportType",
      "IdentifierReference",
      "TSQualifiedName",
      "ThisExpression",
    ],
    TSImportTypeQualifier: ["IdentifierName", "TSImportTypeQualifiedName"],
    TSMappedTypeModifierOperator: [],
    TSModuleReference: ["TSExternalModuleReference", "IdentifierReference", "TSQualifiedName"],
    ImportOrExportKind: [],
    ModuleKind: [],
    AssignmentOperator: [],
    BinaryOperator: [],
    LogicalOperator: [],
    UnaryOperator: [],
    UpdateOperator: [],
    Node: [
      "Program",
      "IdentifierName",
      "IdentifierReference",
      "BindingIdentifier",
      "LabelIdentifier",
      "ThisExpression",
      "ArrayExpression",
      "ObjectExpression",
      "ObjectProperty",
      "ObjectMethodProperty",
      "TemplateLiteral",
      "TaggedTemplateExpression",
      "TemplateElement",
      "ComputedMemberExpression",
      "StaticMemberExpression",
      "PrivateFieldExpression",
      "CallExpression",
      "NewExpression",
      "MetaProperty",
      "SpreadElement",
      "UpdateExpression",
      "UnaryExpression",
      "BinaryExpression",
      "PrivateInExpression",
      "LogicalExpression",
      "ConditionalExpression",
      "AssignmentExpression",
      "ArrayAssignmentTarget",
      "ObjectAssignmentTarget",
      "AssignmentTargetRest",
      "AssignmentTargetWithDefault",
      "AssignmentTargetPropertyIdentifier",
      "AssignmentTargetPropertyProperty",
      "SequenceExpression",
      "Super",
      "AwaitExpression",
      "ChainExpression",
      "ParenthesizedExpression",
      "Directive",
      "Hashbang",
      "BlockStatement",
      "VariableDeclaration",
      "VariableDeclarator",
      "EmptyStatement",
      "ExpressionStatement",
      "IfStatement",
      "DoWhileStatement",
      "WhileStatement",
      "ForStatement",
      "ForInStatement",
      "ForOfStatement",
      "ContinueStatement",
      "BreakStatement",
      "ReturnStatement",
      "WithStatement",
      "SwitchStatement",
      "SwitchCase",
      "LabeledStatement",
      "ThrowStatement",
      "TryStatement",
      "CatchClause",
      "DebuggerStatement",
      "AssignmentPattern",
      "ObjectPattern",
      "BindingProperty",
      "ArrayPattern",
      "BindingRestElement",
      "FunctionDeclaration",
      "FunctionExpression",
      "TSDeclareFunction",
      "TSEmptyBodyFunctionExpression",
      "FunctionBody",
      "ArrowFunctionExpression",
      "YieldExpression",
      "ClassDeclaration",
      "ClassExpression",
      "ClassBody",
      "MethodDefinition",
      "TSAbstractMethodDefinition",
      "PropertyDefinition",
      "TSAbstractPropertyDefinition",
      "PrivateIdentifier",
      "StaticBlock",
      "AccessorProperty",
      "TSAbstractAccessorProperty",
      "ImportExpression",
      "ImportDeclaration",
      "ImportSpecifier",
      "ImportDefaultSpecifier",
      "ImportNamespaceSpecifier",
      "ImportAttribute",
      "ExportNamedDeclaration",
      "ExportDefaultDeclaration",
      "ExportAllDeclaration",
      "ExportSpecifier",
      "V8IntrinsicExpression",
      "BooleanLiteral",
      "NullLiteral",
      "NumericLiteral",
      "StringLiteral",
      "BigIntLiteral",
      "RegExpLiteral",
      "JSXElement",
      "JSXOpeningElement",
      "JSXClosingElement",
      "JSXFragment",
      "JSXOpeningFragment",
      "JSXClosingFragment",
      "JSXNamespacedName",
      "JSXMemberExpression",
      "JSXExpressionContainer",
      "JSXEmptyExpression",
      "JSXAttribute",
      "JSXSpreadAttribute",
      "JSXIdentifier",
      "JSXSpreadChild",
      "JSXText",
      "TSThisParameter",
      "TSEnumDeclaration",
      "TSEnumBody",
      "TSEnumMember",
      "TSTypeAnnotation",
      "TSLiteralType",
      "TSConditionalType",
      "TSUnionType",
      "TSIntersectionType",
      "TSParenthesizedType",
      "TSTypeOperator",
      "TSArrayType",
      "TSIndexedAccessType",
      "TSTupleType",
      "TSNamedTupleMember",
      "TSOptionalType",
      "TSRestType",
      "TSAnyKeyword",
      "TSStringKeyword",
      "TSBooleanKeyword",
      "TSNumberKeyword",
      "TSNeverKeyword",
      "TSIntrinsicKeyword",
      "TSUnknownKeyword",
      "TSNullKeyword",
      "TSUndefinedKeyword",
      "TSVoidKeyword",
      "TSSymbolKeyword",
      "TSThisType",
      "TSObjectKeyword",
      "TSBigIntKeyword",
      "TSTypeReference",
      "TSQualifiedName",
      "TSTypeParameterInstantiation",
      "TSTypeParameter",
      "TSTypeParameterDeclaration",
      "TSTypeAliasDeclaration",
      "TSClassImplements",
      "TSInterfaceDeclaration",
      "TSInterfaceBody",
      "TSPropertySignature",
      "TSIndexSignature",
      "TSCallSignatureDeclaration",
      "TSMethodSignature",
      "TSConstructSignatureDeclaration",
      "TSIndexSignatureName",
      "TSInterfaceHeritage",
      "TSTypePredicate",
      "TSModuleDeclaration",
      "TSGlobalDeclaration",
      "TSModuleBlock",
      "TSTypeLiteral",
      "TSInferType",
      "TSTypeQuery",
      "TSImportType",
      "TSImportTypeQualifiedName",
      "TSFunctionType",
      "TSConstructorType",
      "TSMappedType",
      "TSTemplateLiteralType",
      "TSAsExpression",
      "TSSatisfiesExpression",
      "TSTypeAssertion",
      "TSImportEqualsDeclaration",
      "TSExternalModuleReference",
      "TSNonNullExpression",
      "Decorator",
      "TSExportAssignment",
      "TSNamespaceExportDeclaration",
      "TSInstantiationExpression",
      "JSDocNullableType",
      "JSDocNonNullableType",
      "JSDocUnknownType",
      "TSParameterProperty",
      "FormalParameterRest",
    ],
  },
  interfaces: {
    Program: {
      type: "Program",
      fields: {
        body: {
          nodes: ["Directive", "Statement"],
          values: [],
          kinds: [],
          list: true,
        },
        sourceType: {
          nodes: [],
          values: ["script", "module", "commonjs"],
          kinds: [],
        },
        hashbang: {
          nodes: ["Hashbang"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    IdentifierName: {
      type: "Identifier",
      fields: {
        decorators: {
          nodes: [],
          values: [],
          kinds: [],
          list: true,
        },
        name: {
          nodes: [],
          values: [],
          kinds: ["string"],
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        typeAnnotation: {
          nodes: [],
          values: [],
          kinds: ["null"],
        },
      },
    },
    IdentifierReference: {
      type: "Identifier",
      fields: {
        decorators: {
          nodes: [],
          values: [],
          kinds: [],
          list: true,
        },
        name: {
          nodes: [],
          values: [],
          kinds: ["string", "symbol"],
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        typeAnnotation: {
          nodes: [],
          values: [],
          kinds: ["null"],
        },
      },
    },
    BindingIdentifier: {
      type: "Identifier",
      fields: {
        decorators: {
          nodes: ["Decorator"],
          values: [],
          kinds: [],
          list: true,
        },
        name: {
          nodes: [],
          values: [],
          kinds: ["string", "symbol"],
        },
        optional: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        typeAnnotation: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    LabelIdentifier: {
      type: "Identifier",
      fields: {
        decorators: {
          nodes: [],
          values: [],
          kinds: [],
          list: true,
        },
        name: {
          nodes: [],
          values: [],
          kinds: ["string", "symbol"],
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        typeAnnotation: {
          nodes: [],
          values: [],
          kinds: ["null"],
        },
      },
    },
    ThisExpression: {
      type: "ThisExpression",
      fields: {},
    },
    ArrayExpression: {
      type: "ArrayExpression",
      fields: {
        elements: {
          nodes: ["ArrayExpressionElement"],
          values: [],
          kinds: ["null"],
          list: true,
        },
      },
    },
    ObjectExpression: {
      type: "ObjectExpression",
      fields: {
        properties: {
          nodes: ["ObjectPropertyKind"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    ObjectProperty: {
      type: "Property",
      fields: {
        kind: {
          nodes: [],
          values: ["init"],
          kinds: [],
        },
        key: {
          nodes: ["PropertyKey"],
          values: [],
          kinds: [],
        },
        value: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        method: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        shorthand: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        computed: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
      },
    },
    ObjectMethodProperty: {
      type: "Property",
      fields: {
        kind: {
          nodes: [],
          values: ["init", "get", "set"],
          kinds: [],
        },
        key: {
          nodes: ["PropertyKey"],
          values: [],
          kinds: [],
        },
        value: {
          nodes: ["FunctionExpression"],
          values: [],
          kinds: [],
        },
        method: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        shorthand: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        computed: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
      },
    },
    TemplateLiteral: {
      type: "TemplateLiteral",
      fields: {
        quasis: {
          nodes: ["TemplateElement"],
          values: [],
          kinds: [],
          list: true,
        },
        expressions: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    TaggedTemplateExpression: {
      type: "TaggedTemplateExpression",
      fields: {
        tag: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        typeArguments: {
          nodes: ["TSTypeParameterInstantiation"],
          values: [],
          kinds: ["null"],
        },
        quasi: {
          nodes: ["TemplateLiteral"],
          values: [],
          kinds: [],
        },
      },
    },
    TemplateElement: {
      type: "TemplateElement",
      fields: {
        value: {
          nodes: [],
          values: [],
          kinds: ["object"],
        },
        tail: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
      },
    },
    ComputedMemberExpression: {
      type: "MemberExpression",
      fields: {
        object: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        property: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        optional: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        computed: {
          nodes: [],
          values: [true],
          kinds: [],
        },
      },
    },
    StaticMemberExpression: {
      type: "MemberExpression",
      fields: {
        object: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        property: {
          nodes: ["IdentifierName"],
          values: [],
          kinds: [],
        },
        optional: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        computed: {
          nodes: [],
          values: [false],
          kinds: [],
        },
      },
    },
    PrivateFieldExpression: {
      type: "MemberExpression",
      fields: {
        object: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        property: {
          nodes: ["PrivateIdentifier"],
          values: [],
          kinds: [],
        },
        optional: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        computed: {
          nodes: [],
          values: [false],
          kinds: [],
        },
      },
    },
    CallExpression: {
      type: "CallExpression",
      fields: {
        callee: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        typeArguments: {
          nodes: ["TSTypeParameterInstantiation"],
          values: [],
          kinds: ["null"],
        },
        arguments: {
          nodes: ["Argument"],
          values: [],
          kinds: [],
          list: true,
        },
        optional: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
      },
    },
    NewExpression: {
      type: "NewExpression",
      fields: {
        callee: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        typeArguments: {
          nodes: ["TSTypeParameterInstantiation"],
          values: [],
          kinds: ["null"],
        },
        arguments: {
          nodes: ["Argument"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    MetaProperty: {
      type: "MetaProperty",
      fields: {
        meta: {
          nodes: ["IdentifierName"],
          values: [],
          kinds: [],
        },
        property: {
          nodes: ["IdentifierName"],
          values: [],
          kinds: [],
        },
      },
    },
    SpreadElement: {
      type: "SpreadElement",
      fields: {
        argument: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
      },
    },
    UpdateExpression: {
      type: "UpdateExpression",
      fields: {
        operator: {
          nodes: [],
          values: ["++", "--"],
          kinds: [],
        },
        prefix: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        argument: {
          nodes: ["SimpleAssignmentTarget"],
          values: [],
          kinds: [],
        },
      },
    },
    UnaryExpression: {
      type: "UnaryExpression",
      fields: {
        operator: {
          nodes: [],
          values: ["+", "-", "!", "~", "typeof", "void", "delete"],
          kinds: [],
        },
        argument: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        prefix: {
          nodes: [],
          values: [true],
          kinds: [],
        },
      },
    },
    BinaryExpression: {
      type: "BinaryExpression",
      fields: {
        left: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        operator: {
          nodes: [],
          values: [
            "==",
            "!=",
            "===",
            "!==",
            "<",
            "<=",
            ">",
            ">=",
            "+",
            "-",
            "*",
            "/",
            "%",
            "**",
            "<<",
            ">>",
            ">>>",
            "|",
            "^",
            "&",
            "in",
            "instanceof",
          ],
          kinds: [],
        },
        right: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
      },
    },
    PrivateInExpression: {
      type: "BinaryExpression",
      fields: {
        left: {
          nodes: ["PrivateIdentifier"],
          values: [],
          kinds: [],
        },
        operator: {
          nodes: [],
          values: ["in"],
          kinds: [],
        },
        right: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
      },
    },
    LogicalExpression: {
      type: "LogicalExpression",
      fields: {
        left: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        operator: {
          nodes: [],
          values: ["||", "&&", "??"],
          kinds: [],
        },
        right: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
      },
    },
    ConditionalExpression: {
      type: "ConditionalExpression",
      fields: {
        test: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        consequent: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        alternate: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
      },
    },
    AssignmentExpression: {
      type: "AssignmentExpression",
      fields: {
        operator: {
          nodes: [],
          values: [
            "=",
            "+=",
            "-=",
            "*=",
            "/=",
            "%=",
            "**=",
            "<<=",
            ">>=",
            ">>>=",
            "|=",
            "^=",
            "&=",
            "||=",
            "&&=",
            "??=",
          ],
          kinds: [],
        },
        left: {
          nodes: ["AssignmentTarget"],
          values: [],
          kinds: [],
        },
        right: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
      },
    },
    ArrayAssignmentTarget: {
      type: "ArrayPattern",
      fields: {
        decorators: {
          nodes: [],
          values: [],
          kinds: [],
          list: true,
        },
        elements: {
          nodes: ["ArrayAssignmentTargetElement", "AssignmentTargetRest"],
          values: [],
          kinds: ["null"],
          list: true,
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        typeAnnotation: {
          nodes: [],
          values: [],
          kinds: ["null"],
        },
      },
    },
    ObjectAssignmentTarget: {
      type: "ObjectPattern",
      fields: {
        decorators: {
          nodes: [],
          values: [],
          kinds: [],
          list: true,
        },
        properties: {
          nodes: ["AssignmentTargetProperty", "AssignmentTargetRest"],
          values: [],
          kinds: [],
          list: true,
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        typeAnnotation: {
          nodes: [],
          values: [],
          kinds: ["null"],
        },
      },
    },
    AssignmentTargetRest: {
      type: "RestElement",
      fields: {
        decorators: {
          nodes: [],
          values: [],
          kinds: [],
          list: true,
        },
        argument: {
          nodes: ["AssignmentTarget"],
          values: [],
          kinds: [],
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        typeAnnotation: {
          nodes: [],
          values: [],
          kinds: ["null"],
        },
        value: {
          nodes: [],
          values: [],
          kinds: ["null"],
        },
      },
    },
    AssignmentTargetWithDefault: {
      type: "AssignmentPattern",
      fields: {
        decorators: {
          nodes: [],
          values: [],
          kinds: [],
          list: true,
        },
        left: {
          nodes: ["AssignmentTarget"],
          values: [],
          kinds: [],
        },
        right: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        typeAnnotation: {
          nodes: [],
          values: [],
          kinds: ["null"],
        },
      },
    },
    AssignmentTargetPropertyIdentifier: {
      type: "Property",
      fields: {
        kind: {
          nodes: [],
          values: ["init"],
          kinds: [],
        },
        key: {
          nodes: ["IdentifierReference"],
          values: [],
          kinds: [],
        },
        value: {
          nodes: ["IdentifierReference", "AssignmentTargetWithDefault"],
          values: [],
          kinds: [],
        },
        method: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        shorthand: {
          nodes: [],
          values: [true],
          kinds: [],
        },
        computed: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
      },
    },
    AssignmentTargetPropertyProperty: {
      type: "Property",
      fields: {
        kind: {
          nodes: [],
          values: ["init"],
          kinds: [],
        },
        key: {
          nodes: ["PropertyKey"],
          values: [],
          kinds: [],
        },
        value: {
          nodes: ["AssignmentTargetMaybeDefault"],
          values: [],
          kinds: [],
        },
        method: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        shorthand: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        computed: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
      },
    },
    SequenceExpression: {
      type: "SequenceExpression",
      fields: {
        expressions: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    Super: {
      type: "Super",
      fields: {},
    },
    AwaitExpression: {
      type: "AwaitExpression",
      fields: {
        argument: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
      },
    },
    ChainExpression: {
      type: "ChainExpression",
      fields: {
        expression: {
          nodes: ["ChainElement"],
          values: [],
          kinds: [],
        },
      },
    },
    ParenthesizedExpression: {
      type: "ParenthesizedExpression",
      fields: {
        expression: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
      },
    },
    Directive: {
      type: "ExpressionStatement",
      fields: {
        expression: {
          nodes: ["StringLiteral"],
          values: [],
          kinds: [],
        },
        directive: {
          nodes: [],
          values: [],
          kinds: ["string"],
        },
      },
    },
    Hashbang: {
      type: "Hashbang",
      fields: {
        value: {
          nodes: [],
          values: [],
          kinds: ["string"],
        },
      },
    },
    BlockStatement: {
      type: "BlockStatement",
      fields: {
        body: {
          nodes: ["Statement"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    VariableDeclaration: {
      type: "VariableDeclaration",
      fields: {
        kind: {
          nodes: [],
          values: ["var", "let", "const", "using", "await using"],
          kinds: [],
        },
        declarations: {
          nodes: ["VariableDeclarator"],
          values: [],
          kinds: [],
          list: true,
        },
        declare: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
      },
    },
    VariableDeclarator: {
      type: "VariableDeclarator",
      fields: {
        id: {
          nodes: ["BindingPattern"],
          values: [],
          kinds: [],
        },
        init: {
          nodes: ["Expression"],
          values: [],
          kinds: ["null"],
        },
        definite: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
      },
    },
    EmptyStatement: {
      type: "EmptyStatement",
      fields: {},
    },
    ExpressionStatement: {
      type: "ExpressionStatement",
      fields: {
        expression: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        directive: {
          nodes: [],
          values: [],
          kinds: ["string", "null"],
        },
      },
    },
    IfStatement: {
      type: "IfStatement",
      fields: {
        test: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        consequent: {
          nodes: ["Statement"],
          values: [],
          kinds: [],
        },
        alternate: {
          nodes: ["Statement"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    DoWhileStatement: {
      type: "DoWhileStatement",
      fields: {
        body: {
          nodes: ["Statement"],
          values: [],
          kinds: [],
        },
        test: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
      },
    },
    WhileStatement: {
      type: "WhileStatement",
      fields: {
        test: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        body: {
          nodes: ["Statement"],
          values: [],
          kinds: [],
        },
      },
    },
    ForStatement: {
      type: "ForStatement",
      fields: {
        init: {
          nodes: ["ForStatementInit"],
          values: [],
          kinds: ["null"],
        },
        test: {
          nodes: ["Expression"],
          values: [],
          kinds: ["null"],
        },
        update: {
          nodes: ["Expression"],
          values: [],
          kinds: ["null"],
        },
        body: {
          nodes: ["Statement"],
          values: [],
          kinds: [],
        },
      },
    },
    ForInStatement: {
      type: "ForInStatement",
      fields: {
        left: {
          nodes: ["ForStatementLeft"],
          values: [],
          kinds: [],
        },
        right: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        body: {
          nodes: ["Statement"],
          values: [],
          kinds: [],
        },
      },
    },
    ForOfStatement: {
      type: "ForOfStatement",
      fields: {
        await: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        left: {
          nodes: ["ForStatementLeft"],
          values: [],
          kinds: [],
        },
        right: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        body: {
          nodes: ["Statement"],
          values: [],
          kinds: [],
        },
      },
    },
    ContinueStatement: {
      type: "ContinueStatement",
      fields: {
        label: {
          nodes: ["LabelIdentifier"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    BreakStatement: {
      type: "BreakStatement",
      fields: {
        label: {
          nodes: ["LabelIdentifier"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    ReturnStatement: {
      type: "ReturnStatement",
      fields: {
        argument: {
          nodes: ["Expression"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    WithStatement: {
      type: "WithStatement",
      fields: {
        object: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        body: {
          nodes: ["Statement"],
          values: [],
          kinds: [],
        },
      },
    },
    SwitchStatement: {
      type: "SwitchStatement",
      fields: {
        discriminant: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        cases: {
          nodes: ["SwitchCase"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    SwitchCase: {
      type: "SwitchCase",
      fields: {
        test: {
          nodes: ["Expression"],
          values: [],
          kinds: ["null"],
        },
        consequent: {
          nodes: ["Statement"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    LabeledStatement: {
      type: "LabeledStatement",
      fields: {
        label: {
          nodes: ["LabelIdentifier"],
          values: [],
          kinds: [],
        },
        body: {
          nodes: ["Statement"],
          values: [],
          kinds: [],
        },
      },
    },
    ThrowStatement: {
      type: "ThrowStatement",
      fields: {
        argument: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
      },
    },
    TryStatement: {
      type: "TryStatement",
      fields: {
        block: {
          nodes: ["BlockStatement"],
          values: [],
          kinds: [],
        },
        handler: {
          nodes: ["CatchClause"],
          values: [],
          kinds: ["null"],
        },
        finalizer: {
          nodes: ["BlockStatement"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    CatchClause: {
      type: "CatchClause",
      fields: {
        param: {
          nodes: ["BindingPattern"],
          values: [],
          kinds: ["null"],
        },
        body: {
          nodes: ["BlockStatement"],
          values: [],
          kinds: [],
        },
      },
    },
    DebuggerStatement: {
      type: "DebuggerStatement",
      fields: {},
    },
    AssignmentPattern: {
      type: "AssignmentPattern",
      fields: {
        decorators: {
          nodes: ["Decorator"],
          values: [],
          kinds: [],
          list: true,
        },
        left: {
          nodes: ["BindingPattern"],
          values: [],
          kinds: [],
        },
        right: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        typeAnnotation: {
          nodes: [],
          values: [],
          kinds: ["null"],
        },
      },
    },
    ObjectPattern: {
      type: "ObjectPattern",
      fields: {
        decorators: {
          nodes: ["Decorator"],
          values: [],
          kinds: [],
          list: true,
        },
        properties: {
          nodes: ["BindingProperty", "BindingRestElement"],
          values: [],
          kinds: [],
          list: true,
        },
        optional: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        typeAnnotation: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    BindingProperty: {
      type: "Property",
      fields: {
        kind: {
          nodes: [],
          values: ["init"],
          kinds: [],
        },
        key: {
          nodes: ["PropertyKey"],
          values: [],
          kinds: [],
        },
        value: {
          nodes: ["BindingPattern"],
          values: [],
          kinds: [],
        },
        method: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        shorthand: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        computed: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
      },
    },
    ArrayPattern: {
      type: "ArrayPattern",
      fields: {
        decorators: {
          nodes: ["Decorator"],
          values: [],
          kinds: [],
          list: true,
        },
        elements: {
          nodes: ["ArrayPatternElement", "BindingRestElement"],
          values: [],
          kinds: ["null"],
          list: true,
        },
        optional: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        typeAnnotation: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    BindingRestElement: {
      type: "RestElement",
      fields: {
        decorators: {
          nodes: [],
          values: [],
          kinds: [],
          list: true,
        },
        argument: {
          nodes: ["BindingPattern"],
          values: [],
          kinds: [],
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        typeAnnotation: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
        value: {
          nodes: [],
          values: [],
          kinds: ["null"],
        },
      },
    },
    FunctionDeclaration: {
      type: "FunctionDeclaration",
      fields: {
        id: {
          nodes: ["BindingIdentifier"],
          values: [],
          kinds: ["null"],
        },
        generator: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        async: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        declare: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        typeParameters: {
          nodes: ["TSTypeParameterDeclaration"],
          values: [],
          kinds: ["null"],
        },
        params: {
          nodes: ["TSThisParameter", "ParamPattern"],
          values: [],
          kinds: [],
          list: true,
        },
        returnType: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
        body: {
          nodes: ["FunctionBody"],
          values: [],
          kinds: ["null"],
        },
        expression: {
          nodes: [],
          values: [false],
          kinds: [],
        },
      },
    },
    FunctionExpression: {
      type: "FunctionExpression",
      fields: {
        id: {
          nodes: ["BindingIdentifier"],
          values: [],
          kinds: ["null"],
        },
        generator: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        async: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        declare: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        typeParameters: {
          nodes: ["TSTypeParameterDeclaration"],
          values: [],
          kinds: ["null"],
        },
        params: {
          nodes: ["TSThisParameter", "ParamPattern"],
          values: [],
          kinds: [],
          list: true,
        },
        returnType: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
        body: {
          nodes: ["FunctionBody"],
          values: [],
          kinds: ["null"],
        },
        expression: {
          nodes: [],
          values: [false],
          kinds: [],
        },
      },
    },
    TSDeclareFunction: {
      type: "TSDeclareFunction",
      fields: {
        id: {
          nodes: ["BindingIdentifier"],
          values: [],
          kinds: ["null"],
        },
        generator: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        async: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        declare: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        typeParameters: {
          nodes: ["TSTypeParameterDeclaration"],
          values: [],
          kinds: ["null"],
        },
        params: {
          nodes: ["TSThisParameter", "ParamPattern"],
          values: [],
          kinds: [],
          list: true,
        },
        returnType: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
        body: {
          nodes: ["FunctionBody"],
          values: [],
          kinds: ["null"],
        },
        expression: {
          nodes: [],
          values: [false],
          kinds: [],
        },
      },
    },
    TSEmptyBodyFunctionExpression: {
      type: "TSEmptyBodyFunctionExpression",
      fields: {
        id: {
          nodes: ["BindingIdentifier"],
          values: [],
          kinds: ["null"],
        },
        generator: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        async: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        declare: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        typeParameters: {
          nodes: ["TSTypeParameterDeclaration"],
          values: [],
          kinds: ["null"],
        },
        params: {
          nodes: ["TSThisParameter", "ParamPattern"],
          values: [],
          kinds: [],
          list: true,
        },
        returnType: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
        body: {
          nodes: ["FunctionBody"],
          values: [],
          kinds: ["null"],
        },
        expression: {
          nodes: [],
          values: [false],
          kinds: [],
        },
      },
    },
    FormalParameterRest: {
      type: "RestElement",
      fields: {
        argument: {
          nodes: ["BindingPattern"],
          values: [],
          kinds: [],
        },
        decorators: {
          nodes: ["Decorator"],
          values: [],
          kinds: [],
          list: true,
        },
        optional: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        typeAnnotation: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
        value: {
          nodes: [],
          values: [],
          kinds: ["null"],
        },
      },
    },
    TSParameterProperty: {
      type: "TSParameterProperty",
      fields: {
        accessibility: {
          nodes: [],
          values: ["private", "protected", "public"],
          kinds: ["null"],
        },
        decorators: {
          nodes: ["Decorator"],
          values: [],
          kinds: [],
          list: true,
        },
        override: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        parameter: {
          nodes: ["FormalParameter"],
          values: [],
          kinds: [],
        },
        readonly: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        static: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
      },
    },
    FunctionBody: {
      type: "BlockStatement",
      fields: {
        body: {
          nodes: ["Directive", "Statement"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    ArrowFunctionExpression: {
      type: "ArrowFunctionExpression",
      fields: {
        expression: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        async: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        typeParameters: {
          nodes: ["TSTypeParameterDeclaration"],
          values: [],
          kinds: ["null"],
        },
        params: {
          nodes: ["ParamPattern"],
          values: [],
          kinds: [],
          list: true,
        },
        returnType: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
        body: {
          nodes: ["FunctionBody", "Expression"],
          values: [],
          kinds: [],
        },
        id: {
          nodes: [],
          values: [],
          kinds: ["null"],
        },
        generator: {
          nodes: [],
          values: [false],
          kinds: [],
        },
      },
    },
    YieldExpression: {
      type: "YieldExpression",
      fields: {
        delegate: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        argument: {
          nodes: ["Expression"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    ClassDeclaration: {
      type: "ClassDeclaration",
      fields: {
        decorators: {
          nodes: ["Decorator"],
          values: [],
          kinds: [],
          list: true,
        },
        id: {
          nodes: ["BindingIdentifier"],
          values: [],
          kinds: ["null"],
        },
        typeParameters: {
          nodes: ["TSTypeParameterDeclaration"],
          values: [],
          kinds: ["null"],
        },
        superClass: {
          nodes: ["Expression"],
          values: [],
          kinds: ["null"],
        },
        superTypeArguments: {
          nodes: ["TSTypeParameterInstantiation"],
          values: [],
          kinds: ["null"],
        },
        implements: {
          nodes: ["TSClassImplements"],
          values: [],
          kinds: [],
          list: true,
        },
        body: {
          nodes: ["ClassBody"],
          values: [],
          kinds: [],
        },
        abstract: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        declare: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
      },
    },
    ClassExpression: {
      type: "ClassExpression",
      fields: {
        decorators: {
          nodes: ["Decorator"],
          values: [],
          kinds: [],
          list: true,
        },
        id: {
          nodes: ["BindingIdentifier"],
          values: [],
          kinds: ["null"],
        },
        typeParameters: {
          nodes: ["TSTypeParameterDeclaration"],
          values: [],
          kinds: ["null"],
        },
        superClass: {
          nodes: ["Expression"],
          values: [],
          kinds: ["null"],
        },
        superTypeArguments: {
          nodes: ["TSTypeParameterInstantiation"],
          values: [],
          kinds: ["null"],
        },
        implements: {
          nodes: ["TSClassImplements"],
          values: [],
          kinds: [],
          list: true,
        },
        body: {
          nodes: ["ClassBody"],
          values: [],
          kinds: [],
        },
        abstract: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        declare: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
      },
    },
    ClassBody: {
      type: "ClassBody",
      fields: {
        body: {
          nodes: ["ClassElement"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    MethodDefinition: {
      type: "MethodDefinition",
      fields: {
        decorators: {
          nodes: ["Decorator"],
          values: [],
          kinds: [],
          list: true,
        },
        key: {
          nodes: ["PropertyKey"],
          values: [],
          kinds: [],
        },
        value: {
          nodes: ["FunctionExpression", "TSEmptyBodyFunctionExpression"],
          values: [],
          kinds: [],
        },
        kind: {
          nodes: [],
          values: ["constructor", "method", "get", "set"],
          kinds: [],
        },
        computed: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        static: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        override: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        optional: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        accessibility: {
          nodes: [],
          values: ["private", "protected", "public"],
          kinds: ["null"],
        },
      },
    },
    TSAbstractMethodDefinition: {
      type: "TSAbstractMethodDefinition",
      fields: {
        decorators: {
          nodes: ["Decorator"],
          values: [],
          kinds: [],
          list: true,
        },
        key: {
          nodes: ["PropertyKey"],
          values: [],
          kinds: [],
        },
        value: {
          nodes: ["TSEmptyBodyFunctionExpression"],
          values: [],
          kinds: [],
        },
        kind: {
          nodes: [],
          values: ["constructor", "method", "get", "set"],
          kinds: [],
        },
        computed: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        static: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        override: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        optional: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        accessibility: {
          nodes: [],
          values: ["private", "protected", "public"],
          kinds: ["null"],
        },
      },
    },
    PropertyDefinition: {
      type: "PropertyDefinition",
      fields: {
        decorators: {
          nodes: ["Decorator"],
          values: [],
          kinds: [],
          list: true,
        },
        key: {
          nodes: ["PropertyKey"],
          values: [],
          kinds: [],
        },
        typeAnnotation: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
        value: {
          nodes: ["Expression"],
          values: [],
          kinds: ["null"],
        },
        computed: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        static: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        declare: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        override: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        optional: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        definite: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        readonly: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        accessibility: {
          nodes: [],
          values: ["private", "protected", "public"],
          kinds: ["null"],
        },
      },
    },
    TSAbstractPropertyDefinition: {
      type: "TSAbstractPropertyDefinition",
      fields: {
        decorators: {
          nodes: ["Decorator"],
          values: [],
          kinds: [],
          list: true,
        },
        key: {
          nodes: ["PropertyKey"],
          values: [],
          kinds: [],
        },
        typeAnnotation: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
        value: {
          nodes: ["Expression"],
          values: [],
          kinds: ["null"],
        },
        computed: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        static: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        declare: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        override: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        optional: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        definite: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        readonly: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        accessibility: {
          nodes: [],
          values: ["private", "protected", "public"],
          kinds: ["null"],
        },
      },
    },
    PrivateIdentifier: {
      type: "PrivateIdentifier",
      fields: {
        name: {
          nodes: [],
          values: [],
          kinds: ["string"],
        },
      },
    },
    StaticBlock: {
      type: "StaticBlock",
      fields: {
        body: {
          nodes: ["Statement"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    AccessorProperty: {
      type: "AccessorProperty",
      fields: {
        decorators: {
          nodes: ["Decorator"],
          values: [],
          kinds: [],
          list: true,
        },
        key: {
          nodes: ["PropertyKey"],
          values: [],
          kinds: [],
        },
        typeAnnotation: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
        value: {
          nodes: ["Expression"],
          values: [],
          kinds: ["null"],
        },
        computed: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        static: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        override: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        definite: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        accessibility: {
          nodes: [],
          values: ["private", "protected", "public"],
          kinds: ["null"],
        },
        declare: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        readonly: {
          nodes: [],
          values: [false],
          kinds: [],
        },
      },
    },
    TSAbstractAccessorProperty: {
      type: "TSAbstractAccessorProperty",
      fields: {
        decorators: {
          nodes: ["Decorator"],
          values: [],
          kinds: [],
          list: true,
        },
        key: {
          nodes: ["PropertyKey"],
          values: [],
          kinds: [],
        },
        typeAnnotation: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
        value: {
          nodes: ["Expression"],
          values: [],
          kinds: ["null"],
        },
        computed: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        static: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        override: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        definite: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        accessibility: {
          nodes: [],
          values: ["private", "protected", "public"],
          kinds: ["null"],
        },
        declare: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        readonly: {
          nodes: [],
          values: [false],
          kinds: [],
        },
      },
    },
    ImportExpression: {
      type: "ImportExpression",
      fields: {
        source: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        options: {
          nodes: ["Expression"],
          values: [],
          kinds: ["null"],
        },
        phase: {
          nodes: [],
          values: ["source", "defer"],
          kinds: ["null"],
        },
      },
    },
    ImportDeclaration: {
      type: "ImportDeclaration",
      fields: {
        specifiers: {
          nodes: ["ImportDeclarationSpecifier"],
          values: [],
          kinds: [],
          list: true,
        },
        source: {
          nodes: ["StringLiteral"],
          values: [],
          kinds: [],
        },
        phase: {
          nodes: [],
          values: ["source", "defer"],
          kinds: ["null"],
        },
        attributes: {
          nodes: ["ImportAttribute"],
          values: [],
          kinds: [],
          list: true,
        },
        importKind: {
          nodes: [],
          values: ["value", "type"],
          kinds: [],
        },
      },
    },
    ImportSpecifier: {
      type: "ImportSpecifier",
      fields: {
        imported: {
          nodes: ["ModuleExportName"],
          values: [],
          kinds: [],
        },
        local: {
          nodes: ["BindingIdentifier"],
          values: [],
          kinds: [],
        },
        importKind: {
          nodes: [],
          values: ["value", "type"],
          kinds: [],
        },
      },
    },
    ImportDefaultSpecifier: {
      type: "ImportDefaultSpecifier",
      fields: {
        local: {
          nodes: ["BindingIdentifier"],
          values: [],
          kinds: [],
        },
      },
    },
    ImportNamespaceSpecifier: {
      type: "ImportNamespaceSpecifier",
      fields: {
        local: {
          nodes: ["BindingIdentifier"],
          values: [],
          kinds: [],
        },
      },
    },
    ImportAttribute: {
      type: "ImportAttribute",
      fields: {
        key: {
          nodes: ["ImportAttributeKey"],
          values: [],
          kinds: [],
        },
        value: {
          nodes: ["StringLiteral"],
          values: [],
          kinds: [],
        },
      },
    },
    ExportNamedDeclaration: {
      type: "ExportNamedDeclaration",
      fields: {
        declaration: {
          nodes: ["Declaration"],
          values: [],
          kinds: ["null"],
        },
        specifiers: {
          nodes: ["ExportSpecifier"],
          values: [],
          kinds: [],
          list: true,
        },
        source: {
          nodes: ["StringLiteral"],
          values: [],
          kinds: ["null"],
        },
        exportKind: {
          nodes: [],
          values: ["value", "type"],
          kinds: [],
        },
        attributes: {
          nodes: ["ImportAttribute"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    ExportDefaultDeclaration: {
      type: "ExportDefaultDeclaration",
      fields: {
        declaration: {
          nodes: ["ExportDefaultDeclarationKind"],
          values: [],
          kinds: [],
        },
        exportKind: {
          nodes: [],
          values: ["value"],
          kinds: [],
        },
      },
    },
    ExportAllDeclaration: {
      type: "ExportAllDeclaration",
      fields: {
        exported: {
          nodes: ["ModuleExportName"],
          values: [],
          kinds: ["null"],
        },
        source: {
          nodes: ["StringLiteral"],
          values: [],
          kinds: [],
        },
        attributes: {
          nodes: ["ImportAttribute"],
          values: [],
          kinds: [],
          list: true,
        },
        exportKind: {
          nodes: [],
          values: ["value", "type"],
          kinds: [],
        },
      },
    },
    ExportSpecifier: {
      type: "ExportSpecifier",
      fields: {
        local: {
          nodes: ["ModuleExportName"],
          values: [],
          kinds: [],
        },
        exported: {
          nodes: ["ModuleExportName"],
          values: [],
          kinds: [],
        },
        exportKind: {
          nodes: [],
          values: ["value", "type"],
          kinds: [],
        },
      },
    },
    V8IntrinsicExpression: {
      type: "V8IntrinsicExpression",
      fields: {
        name: {
          nodes: ["IdentifierName"],
          values: [],
          kinds: [],
        },
        arguments: {
          nodes: ["Argument"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    BooleanLiteral: {
      type: "Literal",
      fields: {
        value: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        raw: {
          nodes: [],
          values: [],
          kinds: ["string", "null"],
        },
      },
    },
    NullLiteral: {
      type: "Literal",
      fields: {
        value: {
          nodes: [],
          values: [],
          kinds: ["null"],
        },
        raw: {
          nodes: [],
          values: ["null"],
          kinds: ["null"],
        },
      },
    },
    NumericLiteral: {
      type: "Literal",
      fields: {
        value: {
          nodes: [],
          values: [],
          kinds: ["number"],
        },
        raw: {
          nodes: [],
          values: [],
          kinds: ["string", "null"],
        },
      },
    },
    StringLiteral: {
      type: "Literal",
      fields: {
        value: {
          nodes: [],
          values: [],
          kinds: ["string"],
        },
        raw: {
          nodes: [],
          values: [],
          kinds: ["string", "null"],
        },
      },
    },
    BigIntLiteral: {
      type: "Literal",
      fields: {
        value: {
          nodes: [],
          values: [],
          kinds: ["bigint"],
        },
        raw: {
          nodes: [],
          values: [],
          kinds: ["string", "null"],
        },
        bigint: {
          nodes: [],
          values: [],
          kinds: ["string"],
        },
      },
    },
    RegExpLiteral: {
      type: "Literal",
      fields: {
        value: {
          nodes: [],
          values: [],
          kinds: ["object", "null"],
        },
        raw: {
          nodes: [],
          values: [],
          kinds: ["string", "null"],
        },
        regex: {
          nodes: [],
          values: [],
          kinds: ["object"],
        },
      },
    },
    JSXElement: {
      type: "JSXElement",
      fields: {
        openingElement: {
          nodes: ["JSXOpeningElement"],
          values: [],
          kinds: [],
        },
        children: {
          nodes: ["JSXChild"],
          values: [],
          kinds: [],
          list: true,
        },
        closingElement: {
          nodes: ["JSXClosingElement"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    JSXOpeningElement: {
      type: "JSXOpeningElement",
      fields: {
        name: {
          nodes: ["JSXElementName"],
          values: [],
          kinds: [],
        },
        typeArguments: {
          nodes: ["TSTypeParameterInstantiation"],
          values: [],
          kinds: ["null"],
        },
        attributes: {
          nodes: ["JSXAttributeItem"],
          values: [],
          kinds: [],
          list: true,
        },
        selfClosing: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
      },
    },
    JSXClosingElement: {
      type: "JSXClosingElement",
      fields: {
        name: {
          nodes: ["JSXElementName"],
          values: [],
          kinds: [],
        },
      },
    },
    JSXFragment: {
      type: "JSXFragment",
      fields: {
        openingFragment: {
          nodes: ["JSXOpeningFragment"],
          values: [],
          kinds: [],
        },
        children: {
          nodes: ["JSXChild"],
          values: [],
          kinds: [],
          list: true,
        },
        closingFragment: {
          nodes: ["JSXClosingFragment"],
          values: [],
          kinds: [],
        },
      },
    },
    JSXOpeningFragment: {
      type: "JSXOpeningFragment",
      fields: {},
    },
    JSXClosingFragment: {
      type: "JSXClosingFragment",
      fields: {},
    },
    JSXNamespacedName: {
      type: "JSXNamespacedName",
      fields: {
        namespace: {
          nodes: ["JSXIdentifier"],
          values: [],
          kinds: [],
        },
        name: {
          nodes: ["JSXIdentifier"],
          values: [],
          kinds: [],
        },
      },
    },
    JSXMemberExpression: {
      type: "JSXMemberExpression",
      fields: {
        object: {
          nodes: ["JSXMemberExpressionObject"],
          values: [],
          kinds: [],
        },
        property: {
          nodes: ["JSXIdentifier"],
          values: [],
          kinds: [],
        },
      },
    },
    JSXExpressionContainer: {
      type: "JSXExpressionContainer",
      fields: {
        expression: {
          nodes: ["JSXExpression"],
          values: [],
          kinds: [],
        },
      },
    },
    JSXEmptyExpression: {
      type: "JSXEmptyExpression",
      fields: {},
    },
    JSXAttribute: {
      type: "JSXAttribute",
      fields: {
        name: {
          nodes: ["JSXAttributeName"],
          values: [],
          kinds: [],
        },
        value: {
          nodes: ["JSXAttributeValue"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    JSXSpreadAttribute: {
      type: "JSXSpreadAttribute",
      fields: {
        argument: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
      },
    },
    JSXIdentifier: {
      type: "JSXIdentifier",
      fields: {
        name: {
          nodes: [],
          values: [],
          kinds: ["string"],
        },
      },
    },
    JSXSpreadChild: {
      type: "JSXSpreadChild",
      fields: {
        expression: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
      },
    },
    JSXText: {
      type: "JSXText",
      fields: {
        value: {
          nodes: [],
          values: [],
          kinds: ["string"],
        },
        raw: {
          nodes: [],
          values: [],
          kinds: ["string", "null"],
        },
      },
    },
    TSThisParameter: {
      type: "Identifier",
      fields: {
        decorators: {
          nodes: [],
          values: [],
          kinds: [],
          list: true,
        },
        name: {
          nodes: [],
          values: ["this"],
          kinds: [],
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        typeAnnotation: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    TSEnumDeclaration: {
      type: "TSEnumDeclaration",
      fields: {
        id: {
          nodes: ["BindingIdentifier"],
          values: [],
          kinds: [],
        },
        body: {
          nodes: ["TSEnumBody"],
          values: [],
          kinds: [],
        },
        const: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        declare: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
      },
    },
    TSEnumBody: {
      type: "TSEnumBody",
      fields: {
        members: {
          nodes: ["TSEnumMember"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    TSEnumMember: {
      type: "TSEnumMember",
      fields: {
        id: {
          nodes: ["TSEnumMemberName"],
          values: [],
          kinds: [],
        },
        initializer: {
          nodes: ["Expression"],
          values: [],
          kinds: ["null"],
        },
        computed: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
      },
    },
    TSTypeAnnotation: {
      type: "TSTypeAnnotation",
      fields: {
        typeAnnotation: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
      },
    },
    TSLiteralType: {
      type: "TSLiteralType",
      fields: {
        literal: {
          nodes: ["TSLiteral"],
          values: [],
          kinds: [],
        },
      },
    },
    TSConditionalType: {
      type: "TSConditionalType",
      fields: {
        checkType: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
        extendsType: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
        trueType: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
        falseType: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
      },
    },
    TSUnionType: {
      type: "TSUnionType",
      fields: {
        types: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    TSIntersectionType: {
      type: "TSIntersectionType",
      fields: {
        types: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    TSParenthesizedType: {
      type: "TSParenthesizedType",
      fields: {
        typeAnnotation: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
      },
    },
    TSTypeOperator: {
      type: "TSTypeOperator",
      fields: {
        operator: {
          nodes: [],
          values: ["keyof", "unique", "readonly"],
          kinds: [],
        },
        typeAnnotation: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
      },
    },
    TSArrayType: {
      type: "TSArrayType",
      fields: {
        elementType: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
      },
    },
    TSIndexedAccessType: {
      type: "TSIndexedAccessType",
      fields: {
        objectType: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
        indexType: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
      },
    },
    TSTupleType: {
      type: "TSTupleType",
      fields: {
        elementTypes: {
          nodes: ["TSTupleElement"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    TSNamedTupleMember: {
      type: "TSNamedTupleMember",
      fields: {
        label: {
          nodes: ["IdentifierName"],
          values: [],
          kinds: [],
        },
        elementType: {
          nodes: ["TSTupleElement"],
          values: [],
          kinds: [],
        },
        optional: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
      },
    },
    TSOptionalType: {
      type: "TSOptionalType",
      fields: {
        typeAnnotation: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
      },
    },
    TSRestType: {
      type: "TSRestType",
      fields: {
        typeAnnotation: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
      },
    },
    TSAnyKeyword: {
      type: "TSAnyKeyword",
      fields: {},
    },
    TSStringKeyword: {
      type: "TSStringKeyword",
      fields: {},
    },
    TSBooleanKeyword: {
      type: "TSBooleanKeyword",
      fields: {},
    },
    TSNumberKeyword: {
      type: "TSNumberKeyword",
      fields: {},
    },
    TSNeverKeyword: {
      type: "TSNeverKeyword",
      fields: {},
    },
    TSIntrinsicKeyword: {
      type: "TSIntrinsicKeyword",
      fields: {},
    },
    TSUnknownKeyword: {
      type: "TSUnknownKeyword",
      fields: {},
    },
    TSNullKeyword: {
      type: "TSNullKeyword",
      fields: {},
    },
    TSUndefinedKeyword: {
      type: "TSUndefinedKeyword",
      fields: {},
    },
    TSVoidKeyword: {
      type: "TSVoidKeyword",
      fields: {},
    },
    TSSymbolKeyword: {
      type: "TSSymbolKeyword",
      fields: {},
    },
    TSThisType: {
      type: "TSThisType",
      fields: {},
    },
    TSObjectKeyword: {
      type: "TSObjectKeyword",
      fields: {},
    },
    TSBigIntKeyword: {
      type: "TSBigIntKeyword",
      fields: {},
    },
    TSTypeReference: {
      type: "TSTypeReference",
      fields: {
        typeName: {
          nodes: ["TSTypeName"],
          values: [],
          kinds: [],
        },
        typeArguments: {
          nodes: ["TSTypeParameterInstantiation"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    TSQualifiedName: {
      type: "TSQualifiedName",
      fields: {
        left: {
          nodes: ["TSTypeName"],
          values: [],
          kinds: [],
        },
        right: {
          nodes: ["IdentifierName"],
          values: [],
          kinds: [],
        },
      },
    },
    TSTypeParameterInstantiation: {
      type: "TSTypeParameterInstantiation",
      fields: {
        params: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    TSTypeParameter: {
      type: "TSTypeParameter",
      fields: {
        name: {
          nodes: ["BindingIdentifier"],
          values: [],
          kinds: [],
        },
        constraint: {
          nodes: ["TSType"],
          values: [],
          kinds: ["null"],
        },
        default: {
          nodes: ["TSType"],
          values: [],
          kinds: ["null"],
        },
        in: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        out: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        const: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
      },
    },
    TSTypeParameterDeclaration: {
      type: "TSTypeParameterDeclaration",
      fields: {
        params: {
          nodes: ["TSTypeParameter"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    TSTypeAliasDeclaration: {
      type: "TSTypeAliasDeclaration",
      fields: {
        id: {
          nodes: ["BindingIdentifier"],
          values: [],
          kinds: [],
        },
        typeParameters: {
          nodes: ["TSTypeParameterDeclaration"],
          values: [],
          kinds: ["null"],
        },
        typeAnnotation: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
        declare: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
      },
    },
    TSClassImplements: {
      type: "TSClassImplements",
      fields: {
        expression: {
          nodes: ["IdentifierReference", "ThisExpression", "MemberExpression"],
          values: [],
          kinds: [],
        },
        typeArguments: {
          nodes: ["TSTypeParameterInstantiation"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    TSInterfaceDeclaration: {
      type: "TSInterfaceDeclaration",
      fields: {
        id: {
          nodes: ["BindingIdentifier"],
          values: [],
          kinds: [],
        },
        typeParameters: {
          nodes: ["TSTypeParameterDeclaration"],
          values: [],
          kinds: ["null"],
        },
        extends: {
          nodes: ["TSInterfaceHeritage"],
          values: [],
          kinds: [],
          list: true,
        },
        body: {
          nodes: ["TSInterfaceBody"],
          values: [],
          kinds: [],
        },
        declare: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
      },
    },
    TSInterfaceBody: {
      type: "TSInterfaceBody",
      fields: {
        body: {
          nodes: ["TSSignature"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    TSPropertySignature: {
      type: "TSPropertySignature",
      fields: {
        computed: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        optional: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        readonly: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        key: {
          nodes: ["PropertyKey"],
          values: [],
          kinds: [],
        },
        typeAnnotation: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
        accessibility: {
          nodes: [],
          values: [],
          kinds: ["null"],
        },
        static: {
          nodes: [],
          values: [false],
          kinds: [],
        },
      },
    },
    TSIndexSignature: {
      type: "TSIndexSignature",
      fields: {
        parameters: {
          nodes: ["TSIndexSignatureName"],
          values: [],
          kinds: [],
          list: true,
        },
        typeAnnotation: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: [],
        },
        readonly: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        static: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        accessibility: {
          nodes: [],
          values: [],
          kinds: ["null"],
        },
      },
    },
    TSCallSignatureDeclaration: {
      type: "TSCallSignatureDeclaration",
      fields: {
        typeParameters: {
          nodes: ["TSTypeParameterDeclaration"],
          values: [],
          kinds: ["null"],
        },
        params: {
          nodes: ["TSThisParameter", "ParamPattern"],
          values: [],
          kinds: [],
          list: true,
        },
        returnType: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    TSMethodSignature: {
      type: "TSMethodSignature",
      fields: {
        key: {
          nodes: ["PropertyKey"],
          values: [],
          kinds: [],
        },
        computed: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        optional: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        kind: {
          nodes: [],
          values: ["method", "get", "set"],
          kinds: [],
        },
        typeParameters: {
          nodes: ["TSTypeParameterDeclaration"],
          values: [],
          kinds: ["null"],
        },
        params: {
          nodes: ["TSThisParameter", "ParamPattern"],
          values: [],
          kinds: [],
          list: true,
        },
        returnType: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
        accessibility: {
          nodes: [],
          values: [],
          kinds: ["null"],
        },
        readonly: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        static: {
          nodes: [],
          values: [false],
          kinds: [],
        },
      },
    },
    TSConstructSignatureDeclaration: {
      type: "TSConstructSignatureDeclaration",
      fields: {
        typeParameters: {
          nodes: ["TSTypeParameterDeclaration"],
          values: [],
          kinds: ["null"],
        },
        params: {
          nodes: ["ParamPattern"],
          values: [],
          kinds: [],
          list: true,
        },
        returnType: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    TSIndexSignatureName: {
      type: "Identifier",
      fields: {
        decorators: {
          nodes: [],
          values: [],
          kinds: [],
          list: true,
        },
        name: {
          nodes: [],
          values: [],
          kinds: ["string"],
        },
        optional: {
          nodes: [],
          values: [false],
          kinds: [],
        },
        typeAnnotation: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: [],
        },
      },
    },
    TSInterfaceHeritage: {
      type: "TSInterfaceHeritage",
      fields: {
        expression: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        typeArguments: {
          nodes: ["TSTypeParameterInstantiation"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    TSTypePredicate: {
      type: "TSTypePredicate",
      fields: {
        parameterName: {
          nodes: ["TSTypePredicateName"],
          values: [],
          kinds: [],
        },
        asserts: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        typeAnnotation: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    TSModuleDeclaration: {
      type: "TSModuleDeclaration",
      fields: {
        id: {
          nodes: ["BindingIdentifier", "StringLiteral", "TSQualifiedName"],
          values: [],
          kinds: [],
        },
        body: {
          nodes: ["TSModuleBlock"],
          values: [],
          kinds: [],
          omittable: true,
        },
        attributes: {
          nodes: ["ImportAttribute"],
          values: [],
          kinds: [],
          omittable: true,
          list: true,
        },
        kind: {
          nodes: [],
          values: ["module", "namespace"],
          kinds: [],
        },
        declare: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        global: {
          nodes: [],
          values: [false],
          kinds: [],
        },
      },
    },
    TSGlobalDeclaration: {
      type: "TSModuleDeclaration",
      fields: {
        id: {
          nodes: ["IdentifierName"],
          values: [],
          kinds: [],
        },
        body: {
          nodes: ["TSModuleBlock"],
          values: [],
          kinds: [],
        },
        kind: {
          nodes: [],
          values: ["global"],
          kinds: [],
        },
        declare: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        global: {
          nodes: [],
          values: [true],
          kinds: [],
        },
      },
    },
    TSModuleBlock: {
      type: "TSModuleBlock",
      fields: {
        body: {
          nodes: ["Directive", "Statement"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    TSTypeLiteral: {
      type: "TSTypeLiteral",
      fields: {
        members: {
          nodes: ["TSSignature"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    TSInferType: {
      type: "TSInferType",
      fields: {
        typeParameter: {
          nodes: ["TSTypeParameter"],
          values: [],
          kinds: [],
        },
      },
    },
    TSTypeQuery: {
      type: "TSTypeQuery",
      fields: {
        exprName: {
          nodes: ["TSTypeQueryExprName"],
          values: [],
          kinds: [],
        },
        typeArguments: {
          nodes: ["TSTypeParameterInstantiation"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    TSImportType: {
      type: "TSImportType",
      fields: {
        source: {
          nodes: ["StringLiteral"],
          values: [],
          kinds: [],
        },
        options: {
          nodes: ["ObjectExpression"],
          values: [],
          kinds: ["null"],
        },
        qualifier: {
          nodes: ["TSImportTypeQualifier"],
          values: [],
          kinds: ["null"],
        },
        typeArguments: {
          nodes: ["TSTypeParameterInstantiation"],
          values: [],
          kinds: ["null"],
        },
      },
    },
    TSImportTypeQualifiedName: {
      type: "TSQualifiedName",
      fields: {
        left: {
          nodes: ["TSImportTypeQualifier"],
          values: [],
          kinds: [],
        },
        right: {
          nodes: ["IdentifierName"],
          values: [],
          kinds: [],
        },
      },
    },
    TSFunctionType: {
      type: "TSFunctionType",
      fields: {
        typeParameters: {
          nodes: ["TSTypeParameterDeclaration"],
          values: [],
          kinds: ["null"],
        },
        params: {
          nodes: ["TSThisParameter", "ParamPattern"],
          values: [],
          kinds: [],
          list: true,
        },
        returnType: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: [],
        },
      },
    },
    TSConstructorType: {
      type: "TSConstructorType",
      fields: {
        abstract: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
        typeParameters: {
          nodes: ["TSTypeParameterDeclaration"],
          values: [],
          kinds: ["null"],
        },
        params: {
          nodes: ["ParamPattern"],
          values: [],
          kinds: [],
          list: true,
        },
        returnType: {
          nodes: ["TSTypeAnnotation"],
          values: [],
          kinds: [],
        },
      },
    },
    TSMappedType: {
      type: "TSMappedType",
      fields: {
        key: {
          nodes: ["BindingIdentifier"],
          values: [],
          kinds: [],
        },
        constraint: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
        nameType: {
          nodes: ["TSType"],
          values: [],
          kinds: ["null"],
        },
        typeAnnotation: {
          nodes: ["TSType"],
          values: [],
          kinds: ["null"],
        },
        optional: {
          nodes: [],
          values: [true, "+", "-", false],
          kinds: [],
        },
        readonly: {
          nodes: [],
          values: [true, "+", "-"],
          kinds: ["null"],
        },
      },
    },
    TSTemplateLiteralType: {
      type: "TSTemplateLiteralType",
      fields: {
        quasis: {
          nodes: ["TemplateElement"],
          values: [],
          kinds: [],
          list: true,
        },
        types: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
          list: true,
        },
      },
    },
    TSAsExpression: {
      type: "TSAsExpression",
      fields: {
        expression: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        typeAnnotation: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
      },
    },
    TSSatisfiesExpression: {
      type: "TSSatisfiesExpression",
      fields: {
        expression: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        typeAnnotation: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
      },
    },
    TSTypeAssertion: {
      type: "TSTypeAssertion",
      fields: {
        typeAnnotation: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
        expression: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
      },
    },
    TSImportEqualsDeclaration: {
      type: "TSImportEqualsDeclaration",
      fields: {
        id: {
          nodes: ["BindingIdentifier"],
          values: [],
          kinds: [],
        },
        moduleReference: {
          nodes: ["TSModuleReference"],
          values: [],
          kinds: [],
        },
        importKind: {
          nodes: [],
          values: ["value", "type"],
          kinds: [],
        },
      },
    },
    TSExternalModuleReference: {
      type: "TSExternalModuleReference",
      fields: {
        expression: {
          nodes: ["StringLiteral"],
          values: [],
          kinds: [],
        },
      },
    },
    TSNonNullExpression: {
      type: "TSNonNullExpression",
      fields: {
        expression: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
      },
    },
    Decorator: {
      type: "Decorator",
      fields: {
        expression: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
      },
    },
    TSExportAssignment: {
      type: "TSExportAssignment",
      fields: {
        expression: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
      },
    },
    TSNamespaceExportDeclaration: {
      type: "TSNamespaceExportDeclaration",
      fields: {
        id: {
          nodes: ["IdentifierName"],
          values: [],
          kinds: [],
        },
      },
    },
    TSInstantiationExpression: {
      type: "TSInstantiationExpression",
      fields: {
        expression: {
          nodes: ["Expression"],
          values: [],
          kinds: [],
        },
        typeArguments: {
          nodes: ["TSTypeParameterInstantiation"],
          values: [],
          kinds: [],
        },
      },
    },
    JSDocNullableType: {
      type: "TSJSDocNullableType",
      fields: {
        typeAnnotation: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
        postfix: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
      },
    },
    JSDocNonNullableType: {
      type: "TSJSDocNonNullableType",
      fields: {
        typeAnnotation: {
          nodes: ["TSType"],
          values: [],
          kinds: [],
        },
        postfix: {
          nodes: [],
          values: [],
          kinds: ["boolean"],
        },
      },
    },
    JSDocUnknownType: {
      type: "TSJSDocUnknownType",
      fields: {},
    },
  },
} as const;
export type Ambiguous =
  | "Directive"
  | "ExpressionStatement"
  | "TSModuleDeclaration"
  | "TSGlobalDeclaration"
  | "BooleanLiteral"
  | "NullLiteral"
  | "NumericLiteral"
  | "BigIntLiteral"
  | "RegExpLiteral"
  | "StringLiteral"
  | "BinaryExpression"
  | "PrivateInExpression"
  | "ComputedMemberExpression"
  | "StaticMemberExpression"
  | "PrivateFieldExpression"
  | "ObjectProperty"
  | "ObjectMethodProperty"
  | "IdentifierName"
  | "IdentifierReference"
  | "AssignmentTargetPropertyIdentifier"
  | "AssignmentTargetPropertyProperty"
  | "TSThisParameter"
  | "BindingIdentifier";
