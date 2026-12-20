import type { Operations, Types, estree as ir } from "@misskey-dev/tsa-runtime";
import { tagged } from "../tagged.ts";
export const isProgram: Operations<Types>["isProgram"] = (value: unknown): value is ir.Program =>
  tagged(value, "Program");
export const programBody: Operations<Types>["programBody"] = (node) => node.body;
export const programSourceType: Operations<Types>["programSourceType"] = (node) => node.sourceType;
export const programHashbang: Operations<Types>["programHashbang"] = (node) => node.hashbang;
export const createProgram: Operations<Types>["createProgram"] = (fields) => ({
  type: "Program",
  ...fields,
});
export const isIdentifier: Operations<Types>["isIdentifier"] = (
  value: unknown,
): value is
  | ir.IdentifierName
  | ir.IdentifierReference
  | ir.BindingIdentifier
  | ir.LabelIdentifier
  | ir.TSThisParameter
  | ir.TSIndexSignatureName => tagged(value, "Identifier");
export const identifierDecorators: Operations<Types>["identifierDecorators"] = (node) =>
  node.decorators;
export const identifierName: Operations<Types>["identifierName"] = (node) => node.name;
export const identifierOptional: Operations<Types>["identifierOptional"] = (node) => node.optional;
export const identifierTypeAnnotation: Operations<Types>["identifierTypeAnnotation"] = (node) =>
  node.typeAnnotation;
export const createIdentifierName: Operations<Types>["createIdentifierName"] = (fields) => ({
  type: "Identifier",
  ...fields,
});
export const createIdentifierReference: Operations<Types>["createIdentifierReference"] = (
  fields,
) => ({ type: "Identifier", ...fields });
export const createBindingIdentifier: Operations<Types>["createBindingIdentifier"] = (fields) => ({
  type: "Identifier",
  ...fields,
});
export const createLabelIdentifier: Operations<Types>["createLabelIdentifier"] = (fields) => ({
  type: "Identifier",
  ...fields,
});
export const createTSThisParameter: Operations<Types>["createTSThisParameter"] = (fields) => ({
  type: "Identifier",
  ...fields,
});
export const createTSIndexSignatureName: Operations<Types>["createTSIndexSignatureName"] = (
  fields,
) => ({ type: "Identifier", ...fields });
export const isThisExpression: Operations<Types>["isThisExpression"] = (
  value: unknown,
): value is ir.ThisExpression => tagged(value, "ThisExpression");
export const createThisExpression: Operations<Types>["createThisExpression"] = () => ({
  type: "ThisExpression",
});
export const isArrayExpression: Operations<Types>["isArrayExpression"] = (
  value: unknown,
): value is ir.ArrayExpression => tagged(value, "ArrayExpression");
export const arrayExpressionElements: Operations<Types>["arrayExpressionElements"] = (node) =>
  node.elements;
export const createArrayExpression: Operations<Types>["createArrayExpression"] = (fields) => ({
  type: "ArrayExpression",
  ...fields,
});
export const isObjectExpression: Operations<Types>["isObjectExpression"] = (
  value: unknown,
): value is ir.ObjectExpression => tagged(value, "ObjectExpression");
export const objectExpressionProperties: Operations<Types>["objectExpressionProperties"] = (node) =>
  node.properties;
export const createObjectExpression: Operations<Types>["createObjectExpression"] = (fields) => ({
  type: "ObjectExpression",
  ...fields,
});
export const isProperty: Operations<Types>["isProperty"] = (
  value: unknown,
): value is
  | ir.ObjectProperty
  | ir.ObjectMethodProperty
  | ir.AssignmentTargetPropertyIdentifier
  | ir.AssignmentTargetPropertyProperty
  | ir.BindingProperty => tagged(value, "Property");
export const propertyKind: Operations<Types>["propertyKind"] = (node) => node.kind;
export const propertyKey: Operations<Types>["propertyKey"] = (node) => node.key;
export const propertyValue: Operations<Types>["propertyValue"] = (node) => node.value;
export const propertyMethod: Operations<Types>["propertyMethod"] = (node) => node.method;
export const propertyShorthand: Operations<Types>["propertyShorthand"] = (node) => node.shorthand;
export const propertyComputed: Operations<Types>["propertyComputed"] = (node) => node.computed;
export const propertyOptional: Operations<Types>["propertyOptional"] = (node) => node.optional;
export const createObjectProperty: Operations<Types>["createObjectProperty"] = (fields) => ({
  type: "Property",
  ...fields,
});
export const createObjectMethodProperty: Operations<Types>["createObjectMethodProperty"] = (
  fields,
) => ({ type: "Property", ...fields });
export const createAssignmentTargetPropertyIdentifier: Operations<Types>["createAssignmentTargetPropertyIdentifier"] =
  (fields) => ({ type: "Property", ...fields });
export const createAssignmentTargetPropertyProperty: Operations<Types>["createAssignmentTargetPropertyProperty"] =
  (fields) => ({ type: "Property", ...fields });
export const createBindingProperty: Operations<Types>["createBindingProperty"] = (fields) => ({
  type: "Property",
  ...fields,
});
export const isTemplateLiteral: Operations<Types>["isTemplateLiteral"] = (
  value: unknown,
): value is ir.TemplateLiteral => tagged(value, "TemplateLiteral");
export const templateLiteralQuasis: Operations<Types>["templateLiteralQuasis"] = (node) =>
  node.quasis;
export const templateLiteralExpressions: Operations<Types>["templateLiteralExpressions"] = (node) =>
  node.expressions;
export const createTemplateLiteral: Operations<Types>["createTemplateLiteral"] = (fields) => ({
  type: "TemplateLiteral",
  ...fields,
});
export const isTaggedTemplateExpression: Operations<Types>["isTaggedTemplateExpression"] = (
  value: unknown,
): value is ir.TaggedTemplateExpression => tagged(value, "TaggedTemplateExpression");
export const taggedTemplateExpressionTag: Operations<Types>["taggedTemplateExpressionTag"] = (
  node,
) => node.tag;
export const taggedTemplateExpressionTypeArguments: Operations<Types>["taggedTemplateExpressionTypeArguments"] =
  (node) => node.typeArguments;
export const taggedTemplateExpressionQuasi: Operations<Types>["taggedTemplateExpressionQuasi"] = (
  node,
) => node.quasi;
export const createTaggedTemplateExpression: Operations<Types>["createTaggedTemplateExpression"] = (
  fields,
) => ({ type: "TaggedTemplateExpression", ...fields });
export const isTemplateElement: Operations<Types>["isTemplateElement"] = (
  value: unknown,
): value is ir.TemplateElement => tagged(value, "TemplateElement");
export const templateElementValue: Operations<Types>["templateElementValue"] = (node) => node.value;
export const templateElementTail: Operations<Types>["templateElementTail"] = (node) => node.tail;
export const createTemplateElement: Operations<Types>["createTemplateElement"] = (fields) => ({
  type: "TemplateElement",
  ...fields,
});
export const isMemberExpression: Operations<Types>["isMemberExpression"] = (
  value: unknown,
): value is ir.ComputedMemberExpression | ir.StaticMemberExpression | ir.PrivateFieldExpression =>
  tagged(value, "MemberExpression");
export const memberExpressionObject: Operations<Types>["memberExpressionObject"] = (node) =>
  node.object;
export const memberExpressionProperty: Operations<Types>["memberExpressionProperty"] = (node) =>
  node.property;
export const memberExpressionOptional: Operations<Types>["memberExpressionOptional"] = (node) =>
  node.optional;
export const memberExpressionComputed: Operations<Types>["memberExpressionComputed"] = (node) =>
  node.computed;
export const createComputedMemberExpression: Operations<Types>["createComputedMemberExpression"] = (
  fields,
) => ({ type: "MemberExpression", ...fields });
export const createStaticMemberExpression: Operations<Types>["createStaticMemberExpression"] = (
  fields,
) => ({ type: "MemberExpression", ...fields });
export const createPrivateFieldExpression: Operations<Types>["createPrivateFieldExpression"] = (
  fields,
) => ({ type: "MemberExpression", ...fields });
export const isCallExpression: Operations<Types>["isCallExpression"] = (
  value: unknown,
): value is ir.CallExpression => tagged(value, "CallExpression");
export const callExpressionCallee: Operations<Types>["callExpressionCallee"] = (node) =>
  node.callee;
export const callExpressionTypeArguments: Operations<Types>["callExpressionTypeArguments"] = (
  node,
) => node.typeArguments;
export const callExpressionArguments: Operations<Types>["callExpressionArguments"] = (node) =>
  node.arguments;
export const callExpressionOptional: Operations<Types>["callExpressionOptional"] = (node) =>
  node.optional;
export const createCallExpression: Operations<Types>["createCallExpression"] = (fields) => ({
  type: "CallExpression",
  ...fields,
});
export const isNewExpression: Operations<Types>["isNewExpression"] = (
  value: unknown,
): value is ir.NewExpression => tagged(value, "NewExpression");
export const newExpressionCallee: Operations<Types>["newExpressionCallee"] = (node) => node.callee;
export const newExpressionTypeArguments: Operations<Types>["newExpressionTypeArguments"] = (node) =>
  node.typeArguments;
export const newExpressionArguments: Operations<Types>["newExpressionArguments"] = (node) =>
  node.arguments;
export const createNewExpression: Operations<Types>["createNewExpression"] = (fields) => ({
  type: "NewExpression",
  ...fields,
});
export const isMetaProperty: Operations<Types>["isMetaProperty"] = (
  value: unknown,
): value is ir.MetaProperty => tagged(value, "MetaProperty");
export const metaPropertyMeta: Operations<Types>["metaPropertyMeta"] = (node) => node.meta;
export const metaPropertyProperty: Operations<Types>["metaPropertyProperty"] = (node) =>
  node.property;
export const createMetaProperty: Operations<Types>["createMetaProperty"] = (fields) => ({
  type: "MetaProperty",
  ...fields,
});
export const isSpreadElement: Operations<Types>["isSpreadElement"] = (
  value: unknown,
): value is ir.SpreadElement => tagged(value, "SpreadElement");
export const spreadElementArgument: Operations<Types>["spreadElementArgument"] = (node) =>
  node.argument;
export const createSpreadElement: Operations<Types>["createSpreadElement"] = (fields) => ({
  type: "SpreadElement",
  ...fields,
});
export const isUpdateExpression: Operations<Types>["isUpdateExpression"] = (
  value: unknown,
): value is ir.UpdateExpression => tagged(value, "UpdateExpression");
export const updateExpressionOperator: Operations<Types>["updateExpressionOperator"] = (node) =>
  node.operator;
export const updateExpressionPrefix: Operations<Types>["updateExpressionPrefix"] = (node) =>
  node.prefix;
export const updateExpressionArgument: Operations<Types>["updateExpressionArgument"] = (node) =>
  node.argument;
export const createUpdateExpression: Operations<Types>["createUpdateExpression"] = (fields) => ({
  type: "UpdateExpression",
  ...fields,
});
export const isUnaryExpression: Operations<Types>["isUnaryExpression"] = (
  value: unknown,
): value is ir.UnaryExpression => tagged(value, "UnaryExpression");
export const unaryExpressionOperator: Operations<Types>["unaryExpressionOperator"] = (node) =>
  node.operator;
export const unaryExpressionArgument: Operations<Types>["unaryExpressionArgument"] = (node) =>
  node.argument;
export const unaryExpressionPrefix: Operations<Types>["unaryExpressionPrefix"] = (node) =>
  node.prefix;
export const createUnaryExpression: Operations<Types>["createUnaryExpression"] = (fields) => ({
  type: "UnaryExpression",
  ...fields,
});
export const isBinaryExpression: Operations<Types>["isBinaryExpression"] = (
  value: unknown,
): value is ir.BinaryExpression | ir.PrivateInExpression => tagged(value, "BinaryExpression");
export const binaryExpressionLeft: Operations<Types>["binaryExpressionLeft"] = (node) => node.left;
export const binaryExpressionOperator: Operations<Types>["binaryExpressionOperator"] = (node) =>
  node.operator;
export const binaryExpressionRight: Operations<Types>["binaryExpressionRight"] = (node) =>
  node.right;
export const createBinaryExpression: Operations<Types>["createBinaryExpression"] = (fields) => ({
  type: "BinaryExpression",
  ...fields,
});
export const createPrivateInExpression: Operations<Types>["createPrivateInExpression"] = (
  fields,
) => ({ type: "BinaryExpression", ...fields });
export const isLogicalExpression: Operations<Types>["isLogicalExpression"] = (
  value: unknown,
): value is ir.LogicalExpression => tagged(value, "LogicalExpression");
export const logicalExpressionLeft: Operations<Types>["logicalExpressionLeft"] = (node) =>
  node.left;
export const logicalExpressionOperator: Operations<Types>["logicalExpressionOperator"] = (node) =>
  node.operator;
export const logicalExpressionRight: Operations<Types>["logicalExpressionRight"] = (node) =>
  node.right;
export const createLogicalExpression: Operations<Types>["createLogicalExpression"] = (fields) => ({
  type: "LogicalExpression",
  ...fields,
});
export const isConditionalExpression: Operations<Types>["isConditionalExpression"] = (
  value: unknown,
): value is ir.ConditionalExpression => tagged(value, "ConditionalExpression");
export const conditionalExpressionTest: Operations<Types>["conditionalExpressionTest"] = (node) =>
  node.test;
export const conditionalExpressionConsequent: Operations<Types>["conditionalExpressionConsequent"] =
  (node) => node.consequent;
export const conditionalExpressionAlternate: Operations<Types>["conditionalExpressionAlternate"] = (
  node,
) => node.alternate;
export const createConditionalExpression: Operations<Types>["createConditionalExpression"] = (
  fields,
) => ({ type: "ConditionalExpression", ...fields });
export const isAssignmentExpression: Operations<Types>["isAssignmentExpression"] = (
  value: unknown,
): value is ir.AssignmentExpression => tagged(value, "AssignmentExpression");
export const assignmentExpressionOperator: Operations<Types>["assignmentExpressionOperator"] = (
  node,
) => node.operator;
export const assignmentExpressionLeft: Operations<Types>["assignmentExpressionLeft"] = (node) =>
  node.left;
export const assignmentExpressionRight: Operations<Types>["assignmentExpressionRight"] = (node) =>
  node.right;
export const createAssignmentExpression: Operations<Types>["createAssignmentExpression"] = (
  fields,
) => ({ type: "AssignmentExpression", ...fields });
export const isArrayPattern: Operations<Types>["isArrayPattern"] = (
  value: unknown,
): value is ir.ArrayAssignmentTarget | ir.ArrayPattern => tagged(value, "ArrayPattern");
export const arrayPatternDecorators: Operations<Types>["arrayPatternDecorators"] = (node) =>
  node.decorators;
export const arrayPatternElements: Operations<Types>["arrayPatternElements"] = (node) =>
  node.elements;
export const arrayPatternOptional: Operations<Types>["arrayPatternOptional"] = (node) =>
  node.optional;
export const arrayPatternTypeAnnotation: Operations<Types>["arrayPatternTypeAnnotation"] = (node) =>
  node.typeAnnotation;
export const createArrayAssignmentTarget: Operations<Types>["createArrayAssignmentTarget"] = (
  fields,
) => ({ type: "ArrayPattern", ...fields });
export const createArrayPattern: Operations<Types>["createArrayPattern"] = (fields) => ({
  type: "ArrayPattern",
  ...fields,
});
export const isObjectPattern: Operations<Types>["isObjectPattern"] = (
  value: unknown,
): value is ir.ObjectAssignmentTarget | ir.ObjectPattern => tagged(value, "ObjectPattern");
export const objectPatternDecorators: Operations<Types>["objectPatternDecorators"] = (node) =>
  node.decorators;
export const objectPatternProperties: Operations<Types>["objectPatternProperties"] = (node) =>
  node.properties;
export const objectPatternOptional: Operations<Types>["objectPatternOptional"] = (node) =>
  node.optional;
export const objectPatternTypeAnnotation: Operations<Types>["objectPatternTypeAnnotation"] = (
  node,
) => node.typeAnnotation;
export const createObjectAssignmentTarget: Operations<Types>["createObjectAssignmentTarget"] = (
  fields,
) => ({ type: "ObjectPattern", ...fields });
export const createObjectPattern: Operations<Types>["createObjectPattern"] = (fields) => ({
  type: "ObjectPattern",
  ...fields,
});
export const isRestElement: Operations<Types>["isRestElement"] = (
  value: unknown,
): value is ir.AssignmentTargetRest | ir.BindingRestElement | ir.FormalParameterRest =>
  tagged(value, "RestElement");
export const restElementDecorators: Operations<Types>["restElementDecorators"] = (node) =>
  node.decorators;
export const restElementArgument: Operations<Types>["restElementArgument"] = (node) =>
  node.argument;
export const restElementOptional: Operations<Types>["restElementOptional"] = (node) =>
  node.optional;
export const restElementTypeAnnotation: Operations<Types>["restElementTypeAnnotation"] = (node) =>
  node.typeAnnotation;
export const restElementValue: Operations<Types>["restElementValue"] = (node) => node.value;
export const createAssignmentTargetRest: Operations<Types>["createAssignmentTargetRest"] = (
  fields,
) => ({ type: "RestElement", ...fields });
export const createBindingRestElement: Operations<Types>["createBindingRestElement"] = (
  fields,
) => ({ type: "RestElement", ...fields });
export const createFormalParameterRest: Operations<Types>["createFormalParameterRest"] = (
  fields,
) => ({ type: "RestElement", ...fields });
export const isAssignmentPattern: Operations<Types>["isAssignmentPattern"] = (
  value: unknown,
): value is ir.AssignmentTargetWithDefault | ir.AssignmentPattern =>
  tagged(value, "AssignmentPattern");
export const assignmentPatternDecorators: Operations<Types>["assignmentPatternDecorators"] = (
  node,
) => node.decorators;
export const assignmentPatternLeft: Operations<Types>["assignmentPatternLeft"] = (node) =>
  node.left;
export const assignmentPatternRight: Operations<Types>["assignmentPatternRight"] = (node) =>
  node.right;
export const assignmentPatternOptional: Operations<Types>["assignmentPatternOptional"] = (node) =>
  node.optional;
export const assignmentPatternTypeAnnotation: Operations<Types>["assignmentPatternTypeAnnotation"] =
  (node) => node.typeAnnotation;
export const createAssignmentTargetWithDefault: Operations<Types>["createAssignmentTargetWithDefault"] =
  (fields) => ({ type: "AssignmentPattern", ...fields });
export const createAssignmentPattern: Operations<Types>["createAssignmentPattern"] = (fields) => ({
  type: "AssignmentPattern",
  ...fields,
});
export const isSequenceExpression: Operations<Types>["isSequenceExpression"] = (
  value: unknown,
): value is ir.SequenceExpression => tagged(value, "SequenceExpression");
export const sequenceExpressionExpressions: Operations<Types>["sequenceExpressionExpressions"] = (
  node,
) => node.expressions;
export const createSequenceExpression: Operations<Types>["createSequenceExpression"] = (
  fields,
) => ({ type: "SequenceExpression", ...fields });
export const isSuper: Operations<Types>["isSuper"] = (value: unknown): value is ir.Super =>
  tagged(value, "Super");
export const createSuper: Operations<Types>["createSuper"] = () => ({ type: "Super" });
export const isAwaitExpression: Operations<Types>["isAwaitExpression"] = (
  value: unknown,
): value is ir.AwaitExpression => tagged(value, "AwaitExpression");
export const awaitExpressionArgument: Operations<Types>["awaitExpressionArgument"] = (node) =>
  node.argument;
export const createAwaitExpression: Operations<Types>["createAwaitExpression"] = (fields) => ({
  type: "AwaitExpression",
  ...fields,
});
export const isChainExpression: Operations<Types>["isChainExpression"] = (
  value: unknown,
): value is ir.ChainExpression => tagged(value, "ChainExpression");
export const chainExpressionExpression: Operations<Types>["chainExpressionExpression"] = (node) =>
  node.expression;
export const createChainExpression: Operations<Types>["createChainExpression"] = (fields) => ({
  type: "ChainExpression",
  ...fields,
});
export const isParenthesizedExpression: Operations<Types>["isParenthesizedExpression"] = (
  value: unknown,
): value is ir.ParenthesizedExpression => tagged(value, "ParenthesizedExpression");
export const parenthesizedExpressionExpression: Operations<Types>["parenthesizedExpressionExpression"] =
  (node) => node.expression;
export const createParenthesizedExpression: Operations<Types>["createParenthesizedExpression"] = (
  fields,
) => ({ type: "ParenthesizedExpression", ...fields });
export const isExpressionStatement: Operations<Types>["isExpressionStatement"] = (
  value: unknown,
): value is ir.Directive | ir.ExpressionStatement => tagged(value, "ExpressionStatement");
export const expressionStatementExpression: Operations<Types>["expressionStatementExpression"] = (
  node,
) => node.expression;
export const expressionStatementDirective: Operations<Types>["expressionStatementDirective"] = (
  node,
) => node.directive;
export const createDirective: Operations<Types>["createDirective"] = (fields) => ({
  type: "ExpressionStatement",
  ...fields,
});
export const createExpressionStatement: Operations<Types>["createExpressionStatement"] = (
  fields,
) => ({ type: "ExpressionStatement", ...fields });
export const isHashbang: Operations<Types>["isHashbang"] = (value: unknown): value is ir.Hashbang =>
  tagged(value, "Hashbang");
export const hashbangValue: Operations<Types>["hashbangValue"] = (node) => node.value;
export const createHashbang: Operations<Types>["createHashbang"] = (fields) => ({
  type: "Hashbang",
  ...fields,
});
export const isBlockStatement: Operations<Types>["isBlockStatement"] = (
  value: unknown,
): value is ir.BlockStatement | ir.FunctionBody => tagged(value, "BlockStatement");
export const blockStatementBody: Operations<Types>["blockStatementBody"] = (node) => node.body;
export const createBlockStatement: Operations<Types>["createBlockStatement"] = (fields) => ({
  type: "BlockStatement",
  ...fields,
});
export const createFunctionBody: Operations<Types>["createFunctionBody"] = (fields) => ({
  type: "BlockStatement",
  ...fields,
});
export const isVariableDeclaration: Operations<Types>["isVariableDeclaration"] = (
  value: unknown,
): value is ir.VariableDeclaration => tagged(value, "VariableDeclaration");
export const variableDeclarationKind: Operations<Types>["variableDeclarationKind"] = (node) =>
  node.kind;
export const variableDeclarationDeclarations: Operations<Types>["variableDeclarationDeclarations"] =
  (node) => node.declarations;
export const variableDeclarationDeclare: Operations<Types>["variableDeclarationDeclare"] = (node) =>
  node.declare;
export const createVariableDeclaration: Operations<Types>["createVariableDeclaration"] = (
  fields,
) => ({ type: "VariableDeclaration", ...fields });
export const isVariableDeclarator: Operations<Types>["isVariableDeclarator"] = (
  value: unknown,
): value is ir.VariableDeclarator => tagged(value, "VariableDeclarator");
export const variableDeclaratorId: Operations<Types>["variableDeclaratorId"] = (node) => node.id;
export const variableDeclaratorInit: Operations<Types>["variableDeclaratorInit"] = (node) =>
  node.init;
export const variableDeclaratorDefinite: Operations<Types>["variableDeclaratorDefinite"] = (node) =>
  node.definite;
export const createVariableDeclarator: Operations<Types>["createVariableDeclarator"] = (
  fields,
) => ({ type: "VariableDeclarator", ...fields });
export const isEmptyStatement: Operations<Types>["isEmptyStatement"] = (
  value: unknown,
): value is ir.EmptyStatement => tagged(value, "EmptyStatement");
export const createEmptyStatement: Operations<Types>["createEmptyStatement"] = () => ({
  type: "EmptyStatement",
});
export const isIfStatement: Operations<Types>["isIfStatement"] = (
  value: unknown,
): value is ir.IfStatement => tagged(value, "IfStatement");
export const ifStatementTest: Operations<Types>["ifStatementTest"] = (node) => node.test;
export const ifStatementConsequent: Operations<Types>["ifStatementConsequent"] = (node) =>
  node.consequent;
export const ifStatementAlternate: Operations<Types>["ifStatementAlternate"] = (node) =>
  node.alternate;
export const createIfStatement: Operations<Types>["createIfStatement"] = (fields) => ({
  type: "IfStatement",
  ...fields,
});
export const isDoWhileStatement: Operations<Types>["isDoWhileStatement"] = (
  value: unknown,
): value is ir.DoWhileStatement => tagged(value, "DoWhileStatement");
export const doWhileStatementBody: Operations<Types>["doWhileStatementBody"] = (node) => node.body;
export const doWhileStatementTest: Operations<Types>["doWhileStatementTest"] = (node) => node.test;
export const createDoWhileStatement: Operations<Types>["createDoWhileStatement"] = (fields) => ({
  type: "DoWhileStatement",
  ...fields,
});
export const isWhileStatement: Operations<Types>["isWhileStatement"] = (
  value: unknown,
): value is ir.WhileStatement => tagged(value, "WhileStatement");
export const whileStatementTest: Operations<Types>["whileStatementTest"] = (node) => node.test;
export const whileStatementBody: Operations<Types>["whileStatementBody"] = (node) => node.body;
export const createWhileStatement: Operations<Types>["createWhileStatement"] = (fields) => ({
  type: "WhileStatement",
  ...fields,
});
export const isForStatement: Operations<Types>["isForStatement"] = (
  value: unknown,
): value is ir.ForStatement => tagged(value, "ForStatement");
export const forStatementInit: Operations<Types>["forStatementInit"] = (node) => node.init;
export const forStatementTest: Operations<Types>["forStatementTest"] = (node) => node.test;
export const forStatementUpdate: Operations<Types>["forStatementUpdate"] = (node) => node.update;
export const forStatementBody: Operations<Types>["forStatementBody"] = (node) => node.body;
export const createForStatement: Operations<Types>["createForStatement"] = (fields) => ({
  type: "ForStatement",
  ...fields,
});
export const isForInStatement: Operations<Types>["isForInStatement"] = (
  value: unknown,
): value is ir.ForInStatement => tagged(value, "ForInStatement");
export const forInStatementLeft: Operations<Types>["forInStatementLeft"] = (node) => node.left;
export const forInStatementRight: Operations<Types>["forInStatementRight"] = (node) => node.right;
export const forInStatementBody: Operations<Types>["forInStatementBody"] = (node) => node.body;
export const createForInStatement: Operations<Types>["createForInStatement"] = (fields) => ({
  type: "ForInStatement",
  ...fields,
});
export const isForOfStatement: Operations<Types>["isForOfStatement"] = (
  value: unknown,
): value is ir.ForOfStatement => tagged(value, "ForOfStatement");
export const forOfStatementAwait: Operations<Types>["forOfStatementAwait"] = (node) => node.await;
export const forOfStatementLeft: Operations<Types>["forOfStatementLeft"] = (node) => node.left;
export const forOfStatementRight: Operations<Types>["forOfStatementRight"] = (node) => node.right;
export const forOfStatementBody: Operations<Types>["forOfStatementBody"] = (node) => node.body;
export const createForOfStatement: Operations<Types>["createForOfStatement"] = (fields) => ({
  type: "ForOfStatement",
  ...fields,
});
export const isContinueStatement: Operations<Types>["isContinueStatement"] = (
  value: unknown,
): value is ir.ContinueStatement => tagged(value, "ContinueStatement");
export const continueStatementLabel: Operations<Types>["continueStatementLabel"] = (node) =>
  node.label;
export const createContinueStatement: Operations<Types>["createContinueStatement"] = (fields) => ({
  type: "ContinueStatement",
  ...fields,
});
export const isBreakStatement: Operations<Types>["isBreakStatement"] = (
  value: unknown,
): value is ir.BreakStatement => tagged(value, "BreakStatement");
export const breakStatementLabel: Operations<Types>["breakStatementLabel"] = (node) => node.label;
export const createBreakStatement: Operations<Types>["createBreakStatement"] = (fields) => ({
  type: "BreakStatement",
  ...fields,
});
export const isReturnStatement: Operations<Types>["isReturnStatement"] = (
  value: unknown,
): value is ir.ReturnStatement => tagged(value, "ReturnStatement");
export const returnStatementArgument: Operations<Types>["returnStatementArgument"] = (node) =>
  node.argument;
export const createReturnStatement: Operations<Types>["createReturnStatement"] = (fields) => ({
  type: "ReturnStatement",
  ...fields,
});
export const isWithStatement: Operations<Types>["isWithStatement"] = (
  value: unknown,
): value is ir.WithStatement => tagged(value, "WithStatement");
export const withStatementObject: Operations<Types>["withStatementObject"] = (node) => node.object;
export const withStatementBody: Operations<Types>["withStatementBody"] = (node) => node.body;
export const createWithStatement: Operations<Types>["createWithStatement"] = (fields) => ({
  type: "WithStatement",
  ...fields,
});
export const isSwitchStatement: Operations<Types>["isSwitchStatement"] = (
  value: unknown,
): value is ir.SwitchStatement => tagged(value, "SwitchStatement");
export const switchStatementDiscriminant: Operations<Types>["switchStatementDiscriminant"] = (
  node,
) => node.discriminant;
export const switchStatementCases: Operations<Types>["switchStatementCases"] = (node) => node.cases;
export const createSwitchStatement: Operations<Types>["createSwitchStatement"] = (fields) => ({
  type: "SwitchStatement",
  ...fields,
});
export const isSwitchCase: Operations<Types>["isSwitchCase"] = (
  value: unknown,
): value is ir.SwitchCase => tagged(value, "SwitchCase");
export const switchCaseTest: Operations<Types>["switchCaseTest"] = (node) => node.test;
export const switchCaseConsequent: Operations<Types>["switchCaseConsequent"] = (node) =>
  node.consequent;
export const createSwitchCase: Operations<Types>["createSwitchCase"] = (fields) => ({
  type: "SwitchCase",
  ...fields,
});
export const isLabeledStatement: Operations<Types>["isLabeledStatement"] = (
  value: unknown,
): value is ir.LabeledStatement => tagged(value, "LabeledStatement");
export const labeledStatementLabel: Operations<Types>["labeledStatementLabel"] = (node) =>
  node.label;
export const labeledStatementBody: Operations<Types>["labeledStatementBody"] = (node) => node.body;
export const createLabeledStatement: Operations<Types>["createLabeledStatement"] = (fields) => ({
  type: "LabeledStatement",
  ...fields,
});
export const isThrowStatement: Operations<Types>["isThrowStatement"] = (
  value: unknown,
): value is ir.ThrowStatement => tagged(value, "ThrowStatement");
export const throwStatementArgument: Operations<Types>["throwStatementArgument"] = (node) =>
  node.argument;
export const createThrowStatement: Operations<Types>["createThrowStatement"] = (fields) => ({
  type: "ThrowStatement",
  ...fields,
});
export const isTryStatement: Operations<Types>["isTryStatement"] = (
  value: unknown,
): value is ir.TryStatement => tagged(value, "TryStatement");
export const tryStatementBlock: Operations<Types>["tryStatementBlock"] = (node) => node.block;
export const tryStatementHandler: Operations<Types>["tryStatementHandler"] = (node) => node.handler;
export const tryStatementFinalizer: Operations<Types>["tryStatementFinalizer"] = (node) =>
  node.finalizer;
export const createTryStatement: Operations<Types>["createTryStatement"] = (fields) => ({
  type: "TryStatement",
  ...fields,
});
export const isCatchClause: Operations<Types>["isCatchClause"] = (
  value: unknown,
): value is ir.CatchClause => tagged(value, "CatchClause");
export const catchClauseParam: Operations<Types>["catchClauseParam"] = (node) => node.param;
export const catchClauseBody: Operations<Types>["catchClauseBody"] = (node) => node.body;
export const createCatchClause: Operations<Types>["createCatchClause"] = (fields) => ({
  type: "CatchClause",
  ...fields,
});
export const isDebuggerStatement: Operations<Types>["isDebuggerStatement"] = (
  value: unknown,
): value is ir.DebuggerStatement => tagged(value, "DebuggerStatement");
export const createDebuggerStatement: Operations<Types>["createDebuggerStatement"] = () => ({
  type: "DebuggerStatement",
});
export const isFunctionDeclaration: Operations<Types>["isFunctionDeclaration"] = (
  value: unknown,
): value is ir.FunctionDeclaration => tagged(value, "FunctionDeclaration");
export const functionDeclarationId: Operations<Types>["functionDeclarationId"] = (node) => node.id;
export const functionDeclarationGenerator: Operations<Types>["functionDeclarationGenerator"] = (
  node,
) => node.generator;
export const functionDeclarationAsync: Operations<Types>["functionDeclarationAsync"] = (node) =>
  node.async;
export const functionDeclarationDeclare: Operations<Types>["functionDeclarationDeclare"] = (node) =>
  node.declare;
export const functionDeclarationTypeParameters: Operations<Types>["functionDeclarationTypeParameters"] =
  (node) => node.typeParameters;
export const functionDeclarationParams: Operations<Types>["functionDeclarationParams"] = (node) =>
  node.params;
export const functionDeclarationReturnType: Operations<Types>["functionDeclarationReturnType"] = (
  node,
) => node.returnType;
export const functionDeclarationBody: Operations<Types>["functionDeclarationBody"] = (node) =>
  node.body;
export const functionDeclarationExpression: Operations<Types>["functionDeclarationExpression"] = (
  node,
) => node.expression;
export const createFunctionDeclaration: Operations<Types>["createFunctionDeclaration"] = (
  fields,
) => ({ type: "FunctionDeclaration", ...fields });
export const isFunctionExpression: Operations<Types>["isFunctionExpression"] = (
  value: unknown,
): value is ir.FunctionExpression => tagged(value, "FunctionExpression");
export const functionExpressionId: Operations<Types>["functionExpressionId"] = (node) => node.id;
export const functionExpressionGenerator: Operations<Types>["functionExpressionGenerator"] = (
  node,
) => node.generator;
export const functionExpressionAsync: Operations<Types>["functionExpressionAsync"] = (node) =>
  node.async;
export const functionExpressionDeclare: Operations<Types>["functionExpressionDeclare"] = (node) =>
  node.declare;
export const functionExpressionTypeParameters: Operations<Types>["functionExpressionTypeParameters"] =
  (node) => node.typeParameters;
export const functionExpressionParams: Operations<Types>["functionExpressionParams"] = (node) =>
  node.params;
export const functionExpressionReturnType: Operations<Types>["functionExpressionReturnType"] = (
  node,
) => node.returnType;
export const functionExpressionBody: Operations<Types>["functionExpressionBody"] = (node) =>
  node.body;
export const functionExpressionExpression: Operations<Types>["functionExpressionExpression"] = (
  node,
) => node.expression;
export const createFunctionExpression: Operations<Types>["createFunctionExpression"] = (
  fields,
) => ({ type: "FunctionExpression", ...fields });
export const isTSDeclareFunction: Operations<Types>["isTSDeclareFunction"] = (
  value: unknown,
): value is ir.TSDeclareFunction => tagged(value, "TSDeclareFunction");
export const tsDeclareFunctionId: Operations<Types>["tsDeclareFunctionId"] = (node) => node.id;
export const tsDeclareFunctionGenerator: Operations<Types>["tsDeclareFunctionGenerator"] = (node) =>
  node.generator;
export const tsDeclareFunctionAsync: Operations<Types>["tsDeclareFunctionAsync"] = (node) =>
  node.async;
export const tsDeclareFunctionDeclare: Operations<Types>["tsDeclareFunctionDeclare"] = (node) =>
  node.declare;
export const tsDeclareFunctionTypeParameters: Operations<Types>["tsDeclareFunctionTypeParameters"] =
  (node) => node.typeParameters;
export const tsDeclareFunctionParams: Operations<Types>["tsDeclareFunctionParams"] = (node) =>
  node.params;
export const tsDeclareFunctionReturnType: Operations<Types>["tsDeclareFunctionReturnType"] = (
  node,
) => node.returnType;
export const tsDeclareFunctionBody: Operations<Types>["tsDeclareFunctionBody"] = (node) =>
  node.body;
export const tsDeclareFunctionExpression: Operations<Types>["tsDeclareFunctionExpression"] = (
  node,
) => node.expression;
export const createTSDeclareFunction: Operations<Types>["createTSDeclareFunction"] = (fields) => ({
  type: "TSDeclareFunction",
  ...fields,
});
export const isTSEmptyBodyFunctionExpression: Operations<Types>["isTSEmptyBodyFunctionExpression"] =
  (value: unknown): value is ir.TSEmptyBodyFunctionExpression =>
    tagged(value, "TSEmptyBodyFunctionExpression");
export const tsEmptyBodyFunctionExpressionId: Operations<Types>["tsEmptyBodyFunctionExpressionId"] =
  (node) => node.id;
export const tsEmptyBodyFunctionExpressionGenerator: Operations<Types>["tsEmptyBodyFunctionExpressionGenerator"] =
  (node) => node.generator;
export const tsEmptyBodyFunctionExpressionAsync: Operations<Types>["tsEmptyBodyFunctionExpressionAsync"] =
  (node) => node.async;
export const tsEmptyBodyFunctionExpressionDeclare: Operations<Types>["tsEmptyBodyFunctionExpressionDeclare"] =
  (node) => node.declare;
export const tsEmptyBodyFunctionExpressionTypeParameters: Operations<Types>["tsEmptyBodyFunctionExpressionTypeParameters"] =
  (node) => node.typeParameters;
export const tsEmptyBodyFunctionExpressionParams: Operations<Types>["tsEmptyBodyFunctionExpressionParams"] =
  (node) => node.params;
export const tsEmptyBodyFunctionExpressionReturnType: Operations<Types>["tsEmptyBodyFunctionExpressionReturnType"] =
  (node) => node.returnType;
export const tsEmptyBodyFunctionExpressionBody: Operations<Types>["tsEmptyBodyFunctionExpressionBody"] =
  (node) => node.body;
export const tsEmptyBodyFunctionExpressionExpression: Operations<Types>["tsEmptyBodyFunctionExpressionExpression"] =
  (node) => node.expression;
export const createTSEmptyBodyFunctionExpression: Operations<Types>["createTSEmptyBodyFunctionExpression"] =
  (fields) => ({ type: "TSEmptyBodyFunctionExpression", ...fields });
export const isTSParameterProperty: Operations<Types>["isTSParameterProperty"] = (
  value: unknown,
): value is ir.TSParameterProperty => tagged(value, "TSParameterProperty");
export const tsParameterPropertyAccessibility: Operations<Types>["tsParameterPropertyAccessibility"] =
  (node) => node.accessibility;
export const tsParameterPropertyDecorators: Operations<Types>["tsParameterPropertyDecorators"] = (
  node,
) => node.decorators;
export const tsParameterPropertyOverride: Operations<Types>["tsParameterPropertyOverride"] = (
  node,
) => node.override;
export const tsParameterPropertyParameter: Operations<Types>["tsParameterPropertyParameter"] = (
  node,
) => node.parameter;
export const tsParameterPropertyReadonly: Operations<Types>["tsParameterPropertyReadonly"] = (
  node,
) => node.readonly;
export const tsParameterPropertyStatic: Operations<Types>["tsParameterPropertyStatic"] = (node) =>
  node.static;
export const createTSParameterProperty: Operations<Types>["createTSParameterProperty"] = (
  fields,
) => ({ type: "TSParameterProperty", ...fields });
export const isArrowFunctionExpression: Operations<Types>["isArrowFunctionExpression"] = (
  value: unknown,
): value is ir.ArrowFunctionExpression => tagged(value, "ArrowFunctionExpression");
export const arrowFunctionExpressionExpression: Operations<Types>["arrowFunctionExpressionExpression"] =
  (node) => node.expression;
export const arrowFunctionExpressionAsync: Operations<Types>["arrowFunctionExpressionAsync"] = (
  node,
) => node.async;
export const arrowFunctionExpressionTypeParameters: Operations<Types>["arrowFunctionExpressionTypeParameters"] =
  (node) => node.typeParameters;
export const arrowFunctionExpressionParams: Operations<Types>["arrowFunctionExpressionParams"] = (
  node,
) => node.params;
export const arrowFunctionExpressionReturnType: Operations<Types>["arrowFunctionExpressionReturnType"] =
  (node) => node.returnType;
export const arrowFunctionExpressionBody: Operations<Types>["arrowFunctionExpressionBody"] = (
  node,
) => node.body;
export const arrowFunctionExpressionId: Operations<Types>["arrowFunctionExpressionId"] = (node) =>
  node.id;
export const arrowFunctionExpressionGenerator: Operations<Types>["arrowFunctionExpressionGenerator"] =
  (node) => node.generator;
export const createArrowFunctionExpression: Operations<Types>["createArrowFunctionExpression"] = (
  fields,
) => ({ type: "ArrowFunctionExpression", ...fields });
export const isYieldExpression: Operations<Types>["isYieldExpression"] = (
  value: unknown,
): value is ir.YieldExpression => tagged(value, "YieldExpression");
export const yieldExpressionDelegate: Operations<Types>["yieldExpressionDelegate"] = (node) =>
  node.delegate;
export const yieldExpressionArgument: Operations<Types>["yieldExpressionArgument"] = (node) =>
  node.argument;
export const createYieldExpression: Operations<Types>["createYieldExpression"] = (fields) => ({
  type: "YieldExpression",
  ...fields,
});
export const isClassDeclaration: Operations<Types>["isClassDeclaration"] = (
  value: unknown,
): value is ir.ClassDeclaration => tagged(value, "ClassDeclaration");
export const classDeclarationDecorators: Operations<Types>["classDeclarationDecorators"] = (node) =>
  node.decorators;
export const classDeclarationId: Operations<Types>["classDeclarationId"] = (node) => node.id;
export const classDeclarationTypeParameters: Operations<Types>["classDeclarationTypeParameters"] = (
  node,
) => node.typeParameters;
export const classDeclarationSuperClass: Operations<Types>["classDeclarationSuperClass"] = (node) =>
  node.superClass;
export const classDeclarationSuperTypeArguments: Operations<Types>["classDeclarationSuperTypeArguments"] =
  (node) => node.superTypeArguments;
export const classDeclarationImplements: Operations<Types>["classDeclarationImplements"] = (node) =>
  node.implements;
export const classDeclarationBody: Operations<Types>["classDeclarationBody"] = (node) => node.body;
export const classDeclarationAbstract: Operations<Types>["classDeclarationAbstract"] = (node) =>
  node.abstract;
export const classDeclarationDeclare: Operations<Types>["classDeclarationDeclare"] = (node) =>
  node.declare;
export const createClassDeclaration: Operations<Types>["createClassDeclaration"] = (fields) => ({
  type: "ClassDeclaration",
  ...fields,
});
export const isClassExpression: Operations<Types>["isClassExpression"] = (
  value: unknown,
): value is ir.ClassExpression => tagged(value, "ClassExpression");
export const classExpressionDecorators: Operations<Types>["classExpressionDecorators"] = (node) =>
  node.decorators;
export const classExpressionId: Operations<Types>["classExpressionId"] = (node) => node.id;
export const classExpressionTypeParameters: Operations<Types>["classExpressionTypeParameters"] = (
  node,
) => node.typeParameters;
export const classExpressionSuperClass: Operations<Types>["classExpressionSuperClass"] = (node) =>
  node.superClass;
export const classExpressionSuperTypeArguments: Operations<Types>["classExpressionSuperTypeArguments"] =
  (node) => node.superTypeArguments;
export const classExpressionImplements: Operations<Types>["classExpressionImplements"] = (node) =>
  node.implements;
export const classExpressionBody: Operations<Types>["classExpressionBody"] = (node) => node.body;
export const classExpressionAbstract: Operations<Types>["classExpressionAbstract"] = (node) =>
  node.abstract;
export const classExpressionDeclare: Operations<Types>["classExpressionDeclare"] = (node) =>
  node.declare;
export const createClassExpression: Operations<Types>["createClassExpression"] = (fields) => ({
  type: "ClassExpression",
  ...fields,
});
export const isClassBody: Operations<Types>["isClassBody"] = (
  value: unknown,
): value is ir.ClassBody => tagged(value, "ClassBody");
export const classBodyBody: Operations<Types>["classBodyBody"] = (node) => node.body;
export const createClassBody: Operations<Types>["createClassBody"] = (fields) => ({
  type: "ClassBody",
  ...fields,
});
export const isMethodDefinition: Operations<Types>["isMethodDefinition"] = (
  value: unknown,
): value is ir.MethodDefinition => tagged(value, "MethodDefinition");
export const methodDefinitionDecorators: Operations<Types>["methodDefinitionDecorators"] = (node) =>
  node.decorators;
export const methodDefinitionKey: Operations<Types>["methodDefinitionKey"] = (node) => node.key;
export const methodDefinitionValue: Operations<Types>["methodDefinitionValue"] = (node) =>
  node.value;
export const methodDefinitionKind: Operations<Types>["methodDefinitionKind"] = (node) => node.kind;
export const methodDefinitionComputed: Operations<Types>["methodDefinitionComputed"] = (node) =>
  node.computed;
export const methodDefinitionStatic: Operations<Types>["methodDefinitionStatic"] = (node) =>
  node.static;
export const methodDefinitionOverride: Operations<Types>["methodDefinitionOverride"] = (node) =>
  node.override;
export const methodDefinitionOptional: Operations<Types>["methodDefinitionOptional"] = (node) =>
  node.optional;
export const methodDefinitionAccessibility: Operations<Types>["methodDefinitionAccessibility"] = (
  node,
) => node.accessibility;
export const createMethodDefinition: Operations<Types>["createMethodDefinition"] = (fields) => ({
  type: "MethodDefinition",
  ...fields,
});
export const isTSAbstractMethodDefinition: Operations<Types>["isTSAbstractMethodDefinition"] = (
  value: unknown,
): value is ir.TSAbstractMethodDefinition => tagged(value, "TSAbstractMethodDefinition");
export const tsAbstractMethodDefinitionDecorators: Operations<Types>["tsAbstractMethodDefinitionDecorators"] =
  (node) => node.decorators;
export const tsAbstractMethodDefinitionKey: Operations<Types>["tsAbstractMethodDefinitionKey"] = (
  node,
) => node.key;
export const tsAbstractMethodDefinitionValue: Operations<Types>["tsAbstractMethodDefinitionValue"] =
  (node) => node.value;
export const tsAbstractMethodDefinitionKind: Operations<Types>["tsAbstractMethodDefinitionKind"] = (
  node,
) => node.kind;
export const tsAbstractMethodDefinitionComputed: Operations<Types>["tsAbstractMethodDefinitionComputed"] =
  (node) => node.computed;
export const tsAbstractMethodDefinitionStatic: Operations<Types>["tsAbstractMethodDefinitionStatic"] =
  (node) => node.static;
export const tsAbstractMethodDefinitionOverride: Operations<Types>["tsAbstractMethodDefinitionOverride"] =
  (node) => node.override;
export const tsAbstractMethodDefinitionOptional: Operations<Types>["tsAbstractMethodDefinitionOptional"] =
  (node) => node.optional;
export const tsAbstractMethodDefinitionAccessibility: Operations<Types>["tsAbstractMethodDefinitionAccessibility"] =
  (node) => node.accessibility;
export const createTSAbstractMethodDefinition: Operations<Types>["createTSAbstractMethodDefinition"] =
  (fields) => ({ type: "TSAbstractMethodDefinition", ...fields });
export const isPropertyDefinition: Operations<Types>["isPropertyDefinition"] = (
  value: unknown,
): value is ir.PropertyDefinition => tagged(value, "PropertyDefinition");
export const propertyDefinitionDecorators: Operations<Types>["propertyDefinitionDecorators"] = (
  node,
) => node.decorators;
export const propertyDefinitionKey: Operations<Types>["propertyDefinitionKey"] = (node) => node.key;
export const propertyDefinitionTypeAnnotation: Operations<Types>["propertyDefinitionTypeAnnotation"] =
  (node) => node.typeAnnotation;
export const propertyDefinitionValue: Operations<Types>["propertyDefinitionValue"] = (node) =>
  node.value;
export const propertyDefinitionComputed: Operations<Types>["propertyDefinitionComputed"] = (node) =>
  node.computed;
export const propertyDefinitionStatic: Operations<Types>["propertyDefinitionStatic"] = (node) =>
  node.static;
export const propertyDefinitionDeclare: Operations<Types>["propertyDefinitionDeclare"] = (node) =>
  node.declare;
export const propertyDefinitionOverride: Operations<Types>["propertyDefinitionOverride"] = (node) =>
  node.override;
export const propertyDefinitionOptional: Operations<Types>["propertyDefinitionOptional"] = (node) =>
  node.optional;
export const propertyDefinitionDefinite: Operations<Types>["propertyDefinitionDefinite"] = (node) =>
  node.definite;
export const propertyDefinitionReadonly: Operations<Types>["propertyDefinitionReadonly"] = (node) =>
  node.readonly;
export const propertyDefinitionAccessibility: Operations<Types>["propertyDefinitionAccessibility"] =
  (node) => node.accessibility;
export const createPropertyDefinition: Operations<Types>["createPropertyDefinition"] = (
  fields,
) => ({ type: "PropertyDefinition", ...fields });
export const isTSAbstractPropertyDefinition: Operations<Types>["isTSAbstractPropertyDefinition"] = (
  value: unknown,
): value is ir.TSAbstractPropertyDefinition => tagged(value, "TSAbstractPropertyDefinition");
export const tsAbstractPropertyDefinitionDecorators: Operations<Types>["tsAbstractPropertyDefinitionDecorators"] =
  (node) => node.decorators;
export const tsAbstractPropertyDefinitionKey: Operations<Types>["tsAbstractPropertyDefinitionKey"] =
  (node) => node.key;
export const tsAbstractPropertyDefinitionTypeAnnotation: Operations<Types>["tsAbstractPropertyDefinitionTypeAnnotation"] =
  (node) => node.typeAnnotation;
export const tsAbstractPropertyDefinitionValue: Operations<Types>["tsAbstractPropertyDefinitionValue"] =
  (node) => node.value;
export const tsAbstractPropertyDefinitionComputed: Operations<Types>["tsAbstractPropertyDefinitionComputed"] =
  (node) => node.computed;
export const tsAbstractPropertyDefinitionStatic: Operations<Types>["tsAbstractPropertyDefinitionStatic"] =
  (node) => node.static;
export const tsAbstractPropertyDefinitionDeclare: Operations<Types>["tsAbstractPropertyDefinitionDeclare"] =
  (node) => node.declare;
export const tsAbstractPropertyDefinitionOverride: Operations<Types>["tsAbstractPropertyDefinitionOverride"] =
  (node) => node.override;
export const tsAbstractPropertyDefinitionOptional: Operations<Types>["tsAbstractPropertyDefinitionOptional"] =
  (node) => node.optional;
export const tsAbstractPropertyDefinitionDefinite: Operations<Types>["tsAbstractPropertyDefinitionDefinite"] =
  (node) => node.definite;
export const tsAbstractPropertyDefinitionReadonly: Operations<Types>["tsAbstractPropertyDefinitionReadonly"] =
  (node) => node.readonly;
export const tsAbstractPropertyDefinitionAccessibility: Operations<Types>["tsAbstractPropertyDefinitionAccessibility"] =
  (node) => node.accessibility;
export const createTSAbstractPropertyDefinition: Operations<Types>["createTSAbstractPropertyDefinition"] =
  (fields) => ({ type: "TSAbstractPropertyDefinition", ...fields });
export const isPrivateIdentifier: Operations<Types>["isPrivateIdentifier"] = (
  value: unknown,
): value is ir.PrivateIdentifier => tagged(value, "PrivateIdentifier");
export const privateIdentifierName: Operations<Types>["privateIdentifierName"] = (node) =>
  node.name;
export const createPrivateIdentifier: Operations<Types>["createPrivateIdentifier"] = (fields) => ({
  type: "PrivateIdentifier",
  ...fields,
});
export const isStaticBlock: Operations<Types>["isStaticBlock"] = (
  value: unknown,
): value is ir.StaticBlock => tagged(value, "StaticBlock");
export const staticBlockBody: Operations<Types>["staticBlockBody"] = (node) => node.body;
export const createStaticBlock: Operations<Types>["createStaticBlock"] = (fields) => ({
  type: "StaticBlock",
  ...fields,
});
export const isAccessorProperty: Operations<Types>["isAccessorProperty"] = (
  value: unknown,
): value is ir.AccessorProperty => tagged(value, "AccessorProperty");
export const accessorPropertyDecorators: Operations<Types>["accessorPropertyDecorators"] = (node) =>
  node.decorators;
export const accessorPropertyKey: Operations<Types>["accessorPropertyKey"] = (node) => node.key;
export const accessorPropertyTypeAnnotation: Operations<Types>["accessorPropertyTypeAnnotation"] = (
  node,
) => node.typeAnnotation;
export const accessorPropertyValue: Operations<Types>["accessorPropertyValue"] = (node) =>
  node.value;
export const accessorPropertyComputed: Operations<Types>["accessorPropertyComputed"] = (node) =>
  node.computed;
export const accessorPropertyStatic: Operations<Types>["accessorPropertyStatic"] = (node) =>
  node.static;
export const accessorPropertyOverride: Operations<Types>["accessorPropertyOverride"] = (node) =>
  node.override;
export const accessorPropertyDefinite: Operations<Types>["accessorPropertyDefinite"] = (node) =>
  node.definite;
export const accessorPropertyAccessibility: Operations<Types>["accessorPropertyAccessibility"] = (
  node,
) => node.accessibility;
export const accessorPropertyDeclare: Operations<Types>["accessorPropertyDeclare"] = (node) =>
  node.declare;
export const accessorPropertyOptional: Operations<Types>["accessorPropertyOptional"] = (node) =>
  node.optional;
export const accessorPropertyReadonly: Operations<Types>["accessorPropertyReadonly"] = (node) =>
  node.readonly;
export const createAccessorProperty: Operations<Types>["createAccessorProperty"] = (fields) => ({
  type: "AccessorProperty",
  ...fields,
});
export const isTSAbstractAccessorProperty: Operations<Types>["isTSAbstractAccessorProperty"] = (
  value: unknown,
): value is ir.TSAbstractAccessorProperty => tagged(value, "TSAbstractAccessorProperty");
export const tsAbstractAccessorPropertyDecorators: Operations<Types>["tsAbstractAccessorPropertyDecorators"] =
  (node) => node.decorators;
export const tsAbstractAccessorPropertyKey: Operations<Types>["tsAbstractAccessorPropertyKey"] = (
  node,
) => node.key;
export const tsAbstractAccessorPropertyTypeAnnotation: Operations<Types>["tsAbstractAccessorPropertyTypeAnnotation"] =
  (node) => node.typeAnnotation;
export const tsAbstractAccessorPropertyValue: Operations<Types>["tsAbstractAccessorPropertyValue"] =
  (node) => node.value;
export const tsAbstractAccessorPropertyComputed: Operations<Types>["tsAbstractAccessorPropertyComputed"] =
  (node) => node.computed;
export const tsAbstractAccessorPropertyStatic: Operations<Types>["tsAbstractAccessorPropertyStatic"] =
  (node) => node.static;
export const tsAbstractAccessorPropertyOverride: Operations<Types>["tsAbstractAccessorPropertyOverride"] =
  (node) => node.override;
export const tsAbstractAccessorPropertyDefinite: Operations<Types>["tsAbstractAccessorPropertyDefinite"] =
  (node) => node.definite;
export const tsAbstractAccessorPropertyAccessibility: Operations<Types>["tsAbstractAccessorPropertyAccessibility"] =
  (node) => node.accessibility;
export const tsAbstractAccessorPropertyDeclare: Operations<Types>["tsAbstractAccessorPropertyDeclare"] =
  (node) => node.declare;
export const tsAbstractAccessorPropertyOptional: Operations<Types>["tsAbstractAccessorPropertyOptional"] =
  (node) => node.optional;
export const tsAbstractAccessorPropertyReadonly: Operations<Types>["tsAbstractAccessorPropertyReadonly"] =
  (node) => node.readonly;
export const createTSAbstractAccessorProperty: Operations<Types>["createTSAbstractAccessorProperty"] =
  (fields) => ({ type: "TSAbstractAccessorProperty", ...fields });
export const isImportExpression: Operations<Types>["isImportExpression"] = (
  value: unknown,
): value is ir.ImportExpression => tagged(value, "ImportExpression");
export const importExpressionSource: Operations<Types>["importExpressionSource"] = (node) =>
  node.source;
export const importExpressionOptions: Operations<Types>["importExpressionOptions"] = (node) =>
  node.options;
export const importExpressionPhase: Operations<Types>["importExpressionPhase"] = (node) =>
  node.phase;
export const createImportExpression: Operations<Types>["createImportExpression"] = (fields) => ({
  type: "ImportExpression",
  ...fields,
});
export const isImportDeclaration: Operations<Types>["isImportDeclaration"] = (
  value: unknown,
): value is ir.ImportDeclaration => tagged(value, "ImportDeclaration");
export const importDeclarationSpecifiers: Operations<Types>["importDeclarationSpecifiers"] = (
  node,
) => node.specifiers;
export const importDeclarationSource: Operations<Types>["importDeclarationSource"] = (node) =>
  node.source;
export const importDeclarationPhase: Operations<Types>["importDeclarationPhase"] = (node) =>
  node.phase;
export const importDeclarationAttributes: Operations<Types>["importDeclarationAttributes"] = (
  node,
) => node.attributes;
export const importDeclarationImportKind: Operations<Types>["importDeclarationImportKind"] = (
  node,
) => node.importKind;
export const createImportDeclaration: Operations<Types>["createImportDeclaration"] = (fields) => ({
  type: "ImportDeclaration",
  ...fields,
});
export const isImportSpecifier: Operations<Types>["isImportSpecifier"] = (
  value: unknown,
): value is ir.ImportSpecifier => tagged(value, "ImportSpecifier");
export const importSpecifierImported: Operations<Types>["importSpecifierImported"] = (node) =>
  node.imported;
export const importSpecifierLocal: Operations<Types>["importSpecifierLocal"] = (node) => node.local;
export const importSpecifierImportKind: Operations<Types>["importSpecifierImportKind"] = (node) =>
  node.importKind;
export const createImportSpecifier: Operations<Types>["createImportSpecifier"] = (fields) => ({
  type: "ImportSpecifier",
  ...fields,
});
export const isImportDefaultSpecifier: Operations<Types>["isImportDefaultSpecifier"] = (
  value: unknown,
): value is ir.ImportDefaultSpecifier => tagged(value, "ImportDefaultSpecifier");
export const importDefaultSpecifierLocal: Operations<Types>["importDefaultSpecifierLocal"] = (
  node,
) => node.local;
export const createImportDefaultSpecifier: Operations<Types>["createImportDefaultSpecifier"] = (
  fields,
) => ({ type: "ImportDefaultSpecifier", ...fields });
export const isImportNamespaceSpecifier: Operations<Types>["isImportNamespaceSpecifier"] = (
  value: unknown,
): value is ir.ImportNamespaceSpecifier => tagged(value, "ImportNamespaceSpecifier");
export const importNamespaceSpecifierLocal: Operations<Types>["importNamespaceSpecifierLocal"] = (
  node,
) => node.local;
export const createImportNamespaceSpecifier: Operations<Types>["createImportNamespaceSpecifier"] = (
  fields,
) => ({ type: "ImportNamespaceSpecifier", ...fields });
export const isImportAttribute: Operations<Types>["isImportAttribute"] = (
  value: unknown,
): value is ir.ImportAttribute => tagged(value, "ImportAttribute");
export const importAttributeKey: Operations<Types>["importAttributeKey"] = (node) => node.key;
export const importAttributeValue: Operations<Types>["importAttributeValue"] = (node) => node.value;
export const createImportAttribute: Operations<Types>["createImportAttribute"] = (fields) => ({
  type: "ImportAttribute",
  ...fields,
});
export const isExportNamedDeclaration: Operations<Types>["isExportNamedDeclaration"] = (
  value: unknown,
): value is ir.ExportNamedDeclaration => tagged(value, "ExportNamedDeclaration");
export const exportNamedDeclarationDeclaration: Operations<Types>["exportNamedDeclarationDeclaration"] =
  (node) => node.declaration;
export const exportNamedDeclarationSpecifiers: Operations<Types>["exportNamedDeclarationSpecifiers"] =
  (node) => node.specifiers;
export const exportNamedDeclarationSource: Operations<Types>["exportNamedDeclarationSource"] = (
  node,
) => node.source;
export const exportNamedDeclarationExportKind: Operations<Types>["exportNamedDeclarationExportKind"] =
  (node) => node.exportKind;
export const exportNamedDeclarationAttributes: Operations<Types>["exportNamedDeclarationAttributes"] =
  (node) => node.attributes;
export const createExportNamedDeclaration: Operations<Types>["createExportNamedDeclaration"] = (
  fields,
) => ({ type: "ExportNamedDeclaration", ...fields });
export const isExportDefaultDeclaration: Operations<Types>["isExportDefaultDeclaration"] = (
  value: unknown,
): value is ir.ExportDefaultDeclaration => tagged(value, "ExportDefaultDeclaration");
export const exportDefaultDeclarationDeclaration: Operations<Types>["exportDefaultDeclarationDeclaration"] =
  (node) => node.declaration;
export const exportDefaultDeclarationExportKind: Operations<Types>["exportDefaultDeclarationExportKind"] =
  (node) => node.exportKind;
export const createExportDefaultDeclaration: Operations<Types>["createExportDefaultDeclaration"] = (
  fields,
) => ({ type: "ExportDefaultDeclaration", ...fields });
export const isExportAllDeclaration: Operations<Types>["isExportAllDeclaration"] = (
  value: unknown,
): value is ir.ExportAllDeclaration => tagged(value, "ExportAllDeclaration");
export const exportAllDeclarationExported: Operations<Types>["exportAllDeclarationExported"] = (
  node,
) => node.exported;
export const exportAllDeclarationSource: Operations<Types>["exportAllDeclarationSource"] = (node) =>
  node.source;
export const exportAllDeclarationAttributes: Operations<Types>["exportAllDeclarationAttributes"] = (
  node,
) => node.attributes;
export const exportAllDeclarationExportKind: Operations<Types>["exportAllDeclarationExportKind"] = (
  node,
) => node.exportKind;
export const createExportAllDeclaration: Operations<Types>["createExportAllDeclaration"] = (
  fields,
) => ({ type: "ExportAllDeclaration", ...fields });
export const isExportSpecifier: Operations<Types>["isExportSpecifier"] = (
  value: unknown,
): value is ir.ExportSpecifier => tagged(value, "ExportSpecifier");
export const exportSpecifierLocal: Operations<Types>["exportSpecifierLocal"] = (node) => node.local;
export const exportSpecifierExported: Operations<Types>["exportSpecifierExported"] = (node) =>
  node.exported;
export const exportSpecifierExportKind: Operations<Types>["exportSpecifierExportKind"] = (node) =>
  node.exportKind;
export const createExportSpecifier: Operations<Types>["createExportSpecifier"] = (fields) => ({
  type: "ExportSpecifier",
  ...fields,
});
export const isV8IntrinsicExpression: Operations<Types>["isV8IntrinsicExpression"] = (
  value: unknown,
): value is ir.V8IntrinsicExpression => tagged(value, "V8IntrinsicExpression");
export const v8IntrinsicExpressionName: Operations<Types>["v8IntrinsicExpressionName"] = (node) =>
  node.name;
export const v8IntrinsicExpressionArguments: Operations<Types>["v8IntrinsicExpressionArguments"] = (
  node,
) => node.arguments;
export const createV8IntrinsicExpression: Operations<Types>["createV8IntrinsicExpression"] = (
  fields,
) => ({ type: "V8IntrinsicExpression", ...fields });
export const isLiteral: Operations<Types>["isLiteral"] = (
  value: unknown,
): value is
  | ir.BooleanLiteral
  | ir.NullLiteral
  | ir.NumericLiteral
  | ir.StringLiteral
  | ir.BigIntLiteral
  | ir.RegExpLiteral => tagged(value, "Literal");
export const literalValue: Operations<Types>["literalValue"] = (node) => node.value;
export const literalRaw: Operations<Types>["literalRaw"] = (node) => node.raw;
export const literalBigint: Operations<Types>["literalBigint"] = (node) =>
  "bigint" in node ? node.bigint : undefined;
export const literalRegex: Operations<Types>["literalRegex"] = (node) =>
  "regex" in node ? node.regex : undefined;
export const createBooleanLiteral: Operations<Types>["createBooleanLiteral"] = (fields) => ({
  type: "Literal",
  ...fields,
});
export const createNullLiteral: Operations<Types>["createNullLiteral"] = (fields) => ({
  type: "Literal",
  ...fields,
});
export const createNumericLiteral: Operations<Types>["createNumericLiteral"] = (fields) => ({
  type: "Literal",
  ...fields,
});
export const createStringLiteral: Operations<Types>["createStringLiteral"] = (fields) => ({
  type: "Literal",
  ...fields,
});
export const createBigIntLiteral: Operations<Types>["createBigIntLiteral"] = (fields) => ({
  type: "Literal",
  ...fields,
});
export const createRegExpLiteral: Operations<Types>["createRegExpLiteral"] = (fields) => ({
  type: "Literal",
  ...fields,
});
export const isJSXElement: Operations<Types>["isJSXElement"] = (
  value: unknown,
): value is ir.JSXElement => tagged(value, "JSXElement");
export const jsxElementOpeningElement: Operations<Types>["jsxElementOpeningElement"] = (node) =>
  node.openingElement;
export const jsxElementChildren: Operations<Types>["jsxElementChildren"] = (node) => node.children;
export const jsxElementClosingElement: Operations<Types>["jsxElementClosingElement"] = (node) =>
  node.closingElement;
export const createJSXElement: Operations<Types>["createJSXElement"] = (fields) => ({
  type: "JSXElement",
  ...fields,
});
export const isJSXOpeningElement: Operations<Types>["isJSXOpeningElement"] = (
  value: unknown,
): value is ir.JSXOpeningElement => tagged(value, "JSXOpeningElement");
export const jsxOpeningElementName: Operations<Types>["jsxOpeningElementName"] = (node) =>
  node.name;
export const jsxOpeningElementTypeArguments: Operations<Types>["jsxOpeningElementTypeArguments"] = (
  node,
) => node.typeArguments;
export const jsxOpeningElementAttributes: Operations<Types>["jsxOpeningElementAttributes"] = (
  node,
) => node.attributes;
export const jsxOpeningElementSelfClosing: Operations<Types>["jsxOpeningElementSelfClosing"] = (
  node,
) => node.selfClosing;
export const createJSXOpeningElement: Operations<Types>["createJSXOpeningElement"] = (fields) => ({
  type: "JSXOpeningElement",
  ...fields,
});
export const isJSXClosingElement: Operations<Types>["isJSXClosingElement"] = (
  value: unknown,
): value is ir.JSXClosingElement => tagged(value, "JSXClosingElement");
export const jsxClosingElementName: Operations<Types>["jsxClosingElementName"] = (node) =>
  node.name;
export const createJSXClosingElement: Operations<Types>["createJSXClosingElement"] = (fields) => ({
  type: "JSXClosingElement",
  ...fields,
});
export const isJSXFragment: Operations<Types>["isJSXFragment"] = (
  value: unknown,
): value is ir.JSXFragment => tagged(value, "JSXFragment");
export const jsxFragmentOpeningFragment: Operations<Types>["jsxFragmentOpeningFragment"] = (node) =>
  node.openingFragment;
export const jsxFragmentChildren: Operations<Types>["jsxFragmentChildren"] = (node) =>
  node.children;
export const jsxFragmentClosingFragment: Operations<Types>["jsxFragmentClosingFragment"] = (node) =>
  node.closingFragment;
export const createJSXFragment: Operations<Types>["createJSXFragment"] = (fields) => ({
  type: "JSXFragment",
  ...fields,
});
export const isJSXOpeningFragment: Operations<Types>["isJSXOpeningFragment"] = (
  value: unknown,
): value is ir.JSXOpeningFragment => tagged(value, "JSXOpeningFragment");
export const createJSXOpeningFragment: Operations<Types>["createJSXOpeningFragment"] = () => ({
  type: "JSXOpeningFragment",
});
export const isJSXClosingFragment: Operations<Types>["isJSXClosingFragment"] = (
  value: unknown,
): value is ir.JSXClosingFragment => tagged(value, "JSXClosingFragment");
export const createJSXClosingFragment: Operations<Types>["createJSXClosingFragment"] = () => ({
  type: "JSXClosingFragment",
});
export const isJSXNamespacedName: Operations<Types>["isJSXNamespacedName"] = (
  value: unknown,
): value is ir.JSXNamespacedName => tagged(value, "JSXNamespacedName");
export const jsxNamespacedNameNamespace: Operations<Types>["jsxNamespacedNameNamespace"] = (node) =>
  node.namespace;
export const jsxNamespacedNameName: Operations<Types>["jsxNamespacedNameName"] = (node) =>
  node.name;
export const createJSXNamespacedName: Operations<Types>["createJSXNamespacedName"] = (fields) => ({
  type: "JSXNamespacedName",
  ...fields,
});
export const isJSXMemberExpression: Operations<Types>["isJSXMemberExpression"] = (
  value: unknown,
): value is ir.JSXMemberExpression => tagged(value, "JSXMemberExpression");
export const jsxMemberExpressionObject: Operations<Types>["jsxMemberExpressionObject"] = (node) =>
  node.object;
export const jsxMemberExpressionProperty: Operations<Types>["jsxMemberExpressionProperty"] = (
  node,
) => node.property;
export const createJSXMemberExpression: Operations<Types>["createJSXMemberExpression"] = (
  fields,
) => ({ type: "JSXMemberExpression", ...fields });
export const isJSXExpressionContainer: Operations<Types>["isJSXExpressionContainer"] = (
  value: unknown,
): value is ir.JSXExpressionContainer => tagged(value, "JSXExpressionContainer");
export const jsxExpressionContainerExpression: Operations<Types>["jsxExpressionContainerExpression"] =
  (node) => node.expression;
export const createJSXExpressionContainer: Operations<Types>["createJSXExpressionContainer"] = (
  fields,
) => ({ type: "JSXExpressionContainer", ...fields });
export const isJSXEmptyExpression: Operations<Types>["isJSXEmptyExpression"] = (
  value: unknown,
): value is ir.JSXEmptyExpression => tagged(value, "JSXEmptyExpression");
export const createJSXEmptyExpression: Operations<Types>["createJSXEmptyExpression"] = () => ({
  type: "JSXEmptyExpression",
});
export const isJSXAttribute: Operations<Types>["isJSXAttribute"] = (
  value: unknown,
): value is ir.JSXAttribute => tagged(value, "JSXAttribute");
export const jsxAttributeName: Operations<Types>["jsxAttributeName"] = (node) => node.name;
export const jsxAttributeValue: Operations<Types>["jsxAttributeValue"] = (node) => node.value;
export const createJSXAttribute: Operations<Types>["createJSXAttribute"] = (fields) => ({
  type: "JSXAttribute",
  ...fields,
});
export const isJSXSpreadAttribute: Operations<Types>["isJSXSpreadAttribute"] = (
  value: unknown,
): value is ir.JSXSpreadAttribute => tagged(value, "JSXSpreadAttribute");
export const jsxSpreadAttributeArgument: Operations<Types>["jsxSpreadAttributeArgument"] = (node) =>
  node.argument;
export const createJSXSpreadAttribute: Operations<Types>["createJSXSpreadAttribute"] = (
  fields,
) => ({ type: "JSXSpreadAttribute", ...fields });
export const isJSXIdentifier: Operations<Types>["isJSXIdentifier"] = (
  value: unknown,
): value is ir.JSXIdentifier => tagged(value, "JSXIdentifier");
export const jsxIdentifierName: Operations<Types>["jsxIdentifierName"] = (node) => node.name;
export const createJSXIdentifier: Operations<Types>["createJSXIdentifier"] = (fields) => ({
  type: "JSXIdentifier",
  ...fields,
});
export const isJSXSpreadChild: Operations<Types>["isJSXSpreadChild"] = (
  value: unknown,
): value is ir.JSXSpreadChild => tagged(value, "JSXSpreadChild");
export const jsxSpreadChildExpression: Operations<Types>["jsxSpreadChildExpression"] = (node) =>
  node.expression;
export const createJSXSpreadChild: Operations<Types>["createJSXSpreadChild"] = (fields) => ({
  type: "JSXSpreadChild",
  ...fields,
});
export const isJSXText: Operations<Types>["isJSXText"] = (value: unknown): value is ir.JSXText =>
  tagged(value, "JSXText");
export const jsxTextValue: Operations<Types>["jsxTextValue"] = (node) => node.value;
export const jsxTextRaw: Operations<Types>["jsxTextRaw"] = (node) => node.raw;
export const createJSXText: Operations<Types>["createJSXText"] = (fields) => ({
  type: "JSXText",
  ...fields,
});
export const isTSEnumDeclaration: Operations<Types>["isTSEnumDeclaration"] = (
  value: unknown,
): value is ir.TSEnumDeclaration => tagged(value, "TSEnumDeclaration");
export const tsEnumDeclarationId: Operations<Types>["tsEnumDeclarationId"] = (node) => node.id;
export const tsEnumDeclarationBody: Operations<Types>["tsEnumDeclarationBody"] = (node) =>
  node.body;
export const tsEnumDeclarationConst: Operations<Types>["tsEnumDeclarationConst"] = (node) =>
  node.const;
export const tsEnumDeclarationDeclare: Operations<Types>["tsEnumDeclarationDeclare"] = (node) =>
  node.declare;
export const createTSEnumDeclaration: Operations<Types>["createTSEnumDeclaration"] = (fields) => ({
  type: "TSEnumDeclaration",
  ...fields,
});
export const isTSEnumBody: Operations<Types>["isTSEnumBody"] = (
  value: unknown,
): value is ir.TSEnumBody => tagged(value, "TSEnumBody");
export const tsEnumBodyMembers: Operations<Types>["tsEnumBodyMembers"] = (node) => node.members;
export const createTSEnumBody: Operations<Types>["createTSEnumBody"] = (fields) => ({
  type: "TSEnumBody",
  ...fields,
});
export const isTSEnumMember: Operations<Types>["isTSEnumMember"] = (
  value: unknown,
): value is ir.TSEnumMember => tagged(value, "TSEnumMember");
export const tsEnumMemberId: Operations<Types>["tsEnumMemberId"] = (node) => node.id;
export const tsEnumMemberInitializer: Operations<Types>["tsEnumMemberInitializer"] = (node) =>
  node.initializer;
export const tsEnumMemberComputed: Operations<Types>["tsEnumMemberComputed"] = (node) =>
  node.computed;
export const createTSEnumMember: Operations<Types>["createTSEnumMember"] = (fields) => ({
  type: "TSEnumMember",
  ...fields,
});
export const isTSTypeAnnotation: Operations<Types>["isTSTypeAnnotation"] = (
  value: unknown,
): value is ir.TSTypeAnnotation => tagged(value, "TSTypeAnnotation");
export const tsTypeAnnotationTypeAnnotation: Operations<Types>["tsTypeAnnotationTypeAnnotation"] = (
  node,
) => node.typeAnnotation;
export const createTSTypeAnnotation: Operations<Types>["createTSTypeAnnotation"] = (fields) => ({
  type: "TSTypeAnnotation",
  ...fields,
});
export const isTSLiteralType: Operations<Types>["isTSLiteralType"] = (
  value: unknown,
): value is ir.TSLiteralType => tagged(value, "TSLiteralType");
export const tsLiteralTypeLiteral: Operations<Types>["tsLiteralTypeLiteral"] = (node) =>
  node.literal;
export const createTSLiteralType: Operations<Types>["createTSLiteralType"] = (fields) => ({
  type: "TSLiteralType",
  ...fields,
});
export const isTSConditionalType: Operations<Types>["isTSConditionalType"] = (
  value: unknown,
): value is ir.TSConditionalType => tagged(value, "TSConditionalType");
export const tsConditionalTypeCheckType: Operations<Types>["tsConditionalTypeCheckType"] = (node) =>
  node.checkType;
export const tsConditionalTypeExtendsType: Operations<Types>["tsConditionalTypeExtendsType"] = (
  node,
) => node.extendsType;
export const tsConditionalTypeTrueType: Operations<Types>["tsConditionalTypeTrueType"] = (node) =>
  node.trueType;
export const tsConditionalTypeFalseType: Operations<Types>["tsConditionalTypeFalseType"] = (node) =>
  node.falseType;
export const createTSConditionalType: Operations<Types>["createTSConditionalType"] = (fields) => ({
  type: "TSConditionalType",
  ...fields,
});
export const isTSUnionType: Operations<Types>["isTSUnionType"] = (
  value: unknown,
): value is ir.TSUnionType => tagged(value, "TSUnionType");
export const tsUnionTypeTypes: Operations<Types>["tsUnionTypeTypes"] = (node) => node.types;
export const createTSUnionType: Operations<Types>["createTSUnionType"] = (fields) => ({
  type: "TSUnionType",
  ...fields,
});
export const isTSIntersectionType: Operations<Types>["isTSIntersectionType"] = (
  value: unknown,
): value is ir.TSIntersectionType => tagged(value, "TSIntersectionType");
export const tsIntersectionTypeTypes: Operations<Types>["tsIntersectionTypeTypes"] = (node) =>
  node.types;
export const createTSIntersectionType: Operations<Types>["createTSIntersectionType"] = (
  fields,
) => ({ type: "TSIntersectionType", ...fields });
export const isTSParenthesizedType: Operations<Types>["isTSParenthesizedType"] = (
  value: unknown,
): value is ir.TSParenthesizedType => tagged(value, "TSParenthesizedType");
export const tsParenthesizedTypeTypeAnnotation: Operations<Types>["tsParenthesizedTypeTypeAnnotation"] =
  (node) => node.typeAnnotation;
export const createTSParenthesizedType: Operations<Types>["createTSParenthesizedType"] = (
  fields,
) => ({ type: "TSParenthesizedType", ...fields });
export const isTSTypeOperator: Operations<Types>["isTSTypeOperator"] = (
  value: unknown,
): value is ir.TSTypeOperator => tagged(value, "TSTypeOperator");
export const tsTypeOperatorOperator: Operations<Types>["tsTypeOperatorOperator"] = (node) =>
  node.operator;
export const tsTypeOperatorTypeAnnotation: Operations<Types>["tsTypeOperatorTypeAnnotation"] = (
  node,
) => node.typeAnnotation;
export const createTSTypeOperator: Operations<Types>["createTSTypeOperator"] = (fields) => ({
  type: "TSTypeOperator",
  ...fields,
});
export const isTSArrayType: Operations<Types>["isTSArrayType"] = (
  value: unknown,
): value is ir.TSArrayType => tagged(value, "TSArrayType");
export const tsArrayTypeElementType: Operations<Types>["tsArrayTypeElementType"] = (node) =>
  node.elementType;
export const createTSArrayType: Operations<Types>["createTSArrayType"] = (fields) => ({
  type: "TSArrayType",
  ...fields,
});
export const isTSIndexedAccessType: Operations<Types>["isTSIndexedAccessType"] = (
  value: unknown,
): value is ir.TSIndexedAccessType => tagged(value, "TSIndexedAccessType");
export const tsIndexedAccessTypeObjectType: Operations<Types>["tsIndexedAccessTypeObjectType"] = (
  node,
) => node.objectType;
export const tsIndexedAccessTypeIndexType: Operations<Types>["tsIndexedAccessTypeIndexType"] = (
  node,
) => node.indexType;
export const createTSIndexedAccessType: Operations<Types>["createTSIndexedAccessType"] = (
  fields,
) => ({ type: "TSIndexedAccessType", ...fields });
export const isTSTupleType: Operations<Types>["isTSTupleType"] = (
  value: unknown,
): value is ir.TSTupleType => tagged(value, "TSTupleType");
export const tsTupleTypeElementTypes: Operations<Types>["tsTupleTypeElementTypes"] = (node) =>
  node.elementTypes;
export const createTSTupleType: Operations<Types>["createTSTupleType"] = (fields) => ({
  type: "TSTupleType",
  ...fields,
});
export const isTSNamedTupleMember: Operations<Types>["isTSNamedTupleMember"] = (
  value: unknown,
): value is ir.TSNamedTupleMember => tagged(value, "TSNamedTupleMember");
export const tsNamedTupleMemberLabel: Operations<Types>["tsNamedTupleMemberLabel"] = (node) =>
  node.label;
export const tsNamedTupleMemberElementType: Operations<Types>["tsNamedTupleMemberElementType"] = (
  node,
) => node.elementType;
export const tsNamedTupleMemberOptional: Operations<Types>["tsNamedTupleMemberOptional"] = (node) =>
  node.optional;
export const createTSNamedTupleMember: Operations<Types>["createTSNamedTupleMember"] = (
  fields,
) => ({ type: "TSNamedTupleMember", ...fields });
export const isTSOptionalType: Operations<Types>["isTSOptionalType"] = (
  value: unknown,
): value is ir.TSOptionalType => tagged(value, "TSOptionalType");
export const tsOptionalTypeTypeAnnotation: Operations<Types>["tsOptionalTypeTypeAnnotation"] = (
  node,
) => node.typeAnnotation;
export const createTSOptionalType: Operations<Types>["createTSOptionalType"] = (fields) => ({
  type: "TSOptionalType",
  ...fields,
});
export const isTSRestType: Operations<Types>["isTSRestType"] = (
  value: unknown,
): value is ir.TSRestType => tagged(value, "TSRestType");
export const tsRestTypeTypeAnnotation: Operations<Types>["tsRestTypeTypeAnnotation"] = (node) =>
  node.typeAnnotation;
export const createTSRestType: Operations<Types>["createTSRestType"] = (fields) => ({
  type: "TSRestType",
  ...fields,
});
export const isTSAnyKeyword: Operations<Types>["isTSAnyKeyword"] = (
  value: unknown,
): value is ir.TSAnyKeyword => tagged(value, "TSAnyKeyword");
export const createTSAnyKeyword: Operations<Types>["createTSAnyKeyword"] = () => ({
  type: "TSAnyKeyword",
});
export const isTSStringKeyword: Operations<Types>["isTSStringKeyword"] = (
  value: unknown,
): value is ir.TSStringKeyword => tagged(value, "TSStringKeyword");
export const createTSStringKeyword: Operations<Types>["createTSStringKeyword"] = () => ({
  type: "TSStringKeyword",
});
export const isTSBooleanKeyword: Operations<Types>["isTSBooleanKeyword"] = (
  value: unknown,
): value is ir.TSBooleanKeyword => tagged(value, "TSBooleanKeyword");
export const createTSBooleanKeyword: Operations<Types>["createTSBooleanKeyword"] = () => ({
  type: "TSBooleanKeyword",
});
export const isTSNumberKeyword: Operations<Types>["isTSNumberKeyword"] = (
  value: unknown,
): value is ir.TSNumberKeyword => tagged(value, "TSNumberKeyword");
export const createTSNumberKeyword: Operations<Types>["createTSNumberKeyword"] = () => ({
  type: "TSNumberKeyword",
});
export const isTSNeverKeyword: Operations<Types>["isTSNeverKeyword"] = (
  value: unknown,
): value is ir.TSNeverKeyword => tagged(value, "TSNeverKeyword");
export const createTSNeverKeyword: Operations<Types>["createTSNeverKeyword"] = () => ({
  type: "TSNeverKeyword",
});
export const isTSIntrinsicKeyword: Operations<Types>["isTSIntrinsicKeyword"] = (
  value: unknown,
): value is ir.TSIntrinsicKeyword => tagged(value, "TSIntrinsicKeyword");
export const createTSIntrinsicKeyword: Operations<Types>["createTSIntrinsicKeyword"] = () => ({
  type: "TSIntrinsicKeyword",
});
export const isTSUnknownKeyword: Operations<Types>["isTSUnknownKeyword"] = (
  value: unknown,
): value is ir.TSUnknownKeyword => tagged(value, "TSUnknownKeyword");
export const createTSUnknownKeyword: Operations<Types>["createTSUnknownKeyword"] = () => ({
  type: "TSUnknownKeyword",
});
export const isTSNullKeyword: Operations<Types>["isTSNullKeyword"] = (
  value: unknown,
): value is ir.TSNullKeyword => tagged(value, "TSNullKeyword");
export const createTSNullKeyword: Operations<Types>["createTSNullKeyword"] = () => ({
  type: "TSNullKeyword",
});
export const isTSUndefinedKeyword: Operations<Types>["isTSUndefinedKeyword"] = (
  value: unknown,
): value is ir.TSUndefinedKeyword => tagged(value, "TSUndefinedKeyword");
export const createTSUndefinedKeyword: Operations<Types>["createTSUndefinedKeyword"] = () => ({
  type: "TSUndefinedKeyword",
});
export const isTSVoidKeyword: Operations<Types>["isTSVoidKeyword"] = (
  value: unknown,
): value is ir.TSVoidKeyword => tagged(value, "TSVoidKeyword");
export const createTSVoidKeyword: Operations<Types>["createTSVoidKeyword"] = () => ({
  type: "TSVoidKeyword",
});
export const isTSSymbolKeyword: Operations<Types>["isTSSymbolKeyword"] = (
  value: unknown,
): value is ir.TSSymbolKeyword => tagged(value, "TSSymbolKeyword");
export const createTSSymbolKeyword: Operations<Types>["createTSSymbolKeyword"] = () => ({
  type: "TSSymbolKeyword",
});
export const isTSThisType: Operations<Types>["isTSThisType"] = (
  value: unknown,
): value is ir.TSThisType => tagged(value, "TSThisType");
export const createTSThisType: Operations<Types>["createTSThisType"] = () => ({
  type: "TSThisType",
});
export const isTSObjectKeyword: Operations<Types>["isTSObjectKeyword"] = (
  value: unknown,
): value is ir.TSObjectKeyword => tagged(value, "TSObjectKeyword");
export const createTSObjectKeyword: Operations<Types>["createTSObjectKeyword"] = () => ({
  type: "TSObjectKeyword",
});
export const isTSBigIntKeyword: Operations<Types>["isTSBigIntKeyword"] = (
  value: unknown,
): value is ir.TSBigIntKeyword => tagged(value, "TSBigIntKeyword");
export const createTSBigIntKeyword: Operations<Types>["createTSBigIntKeyword"] = () => ({
  type: "TSBigIntKeyword",
});
export const isTSTypeReference: Operations<Types>["isTSTypeReference"] = (
  value: unknown,
): value is ir.TSTypeReference => tagged(value, "TSTypeReference");
export const tsTypeReferenceTypeName: Operations<Types>["tsTypeReferenceTypeName"] = (node) =>
  node.typeName;
export const tsTypeReferenceTypeArguments: Operations<Types>["tsTypeReferenceTypeArguments"] = (
  node,
) => node.typeArguments;
export const createTSTypeReference: Operations<Types>["createTSTypeReference"] = (fields) => ({
  type: "TSTypeReference",
  ...fields,
});
export const isTSQualifiedName: Operations<Types>["isTSQualifiedName"] = (
  value: unknown,
): value is ir.TSQualifiedName | ir.TSImportTypeQualifiedName => tagged(value, "TSQualifiedName");
export const tsQualifiedNameLeft: Operations<Types>["tsQualifiedNameLeft"] = (node) => node.left;
export const tsQualifiedNameRight: Operations<Types>["tsQualifiedNameRight"] = (node) => node.right;
export const createTSQualifiedName: Operations<Types>["createTSQualifiedName"] = (fields) => ({
  type: "TSQualifiedName",
  ...fields,
});
export const createTSImportTypeQualifiedName: Operations<Types>["createTSImportTypeQualifiedName"] =
  (fields) => ({ type: "TSQualifiedName", ...fields });
export const isTSTypeParameterInstantiation: Operations<Types>["isTSTypeParameterInstantiation"] = (
  value: unknown,
): value is ir.TSTypeParameterInstantiation => tagged(value, "TSTypeParameterInstantiation");
export const tsTypeParameterInstantiationParams: Operations<Types>["tsTypeParameterInstantiationParams"] =
  (node) => node.params;
export const createTSTypeParameterInstantiation: Operations<Types>["createTSTypeParameterInstantiation"] =
  (fields) => ({ type: "TSTypeParameterInstantiation", ...fields });
export const isTSTypeParameter: Operations<Types>["isTSTypeParameter"] = (
  value: unknown,
): value is ir.TSTypeParameter => tagged(value, "TSTypeParameter");
export const tsTypeParameterName: Operations<Types>["tsTypeParameterName"] = (node) => node.name;
export const tsTypeParameterConstraint: Operations<Types>["tsTypeParameterConstraint"] = (node) =>
  node.constraint;
export const tsTypeParameterDefault: Operations<Types>["tsTypeParameterDefault"] = (node) =>
  node.default;
export const tsTypeParameterIn: Operations<Types>["tsTypeParameterIn"] = (node) => node.in;
export const tsTypeParameterOut: Operations<Types>["tsTypeParameterOut"] = (node) => node.out;
export const tsTypeParameterConst: Operations<Types>["tsTypeParameterConst"] = (node) => node.const;
export const createTSTypeParameter: Operations<Types>["createTSTypeParameter"] = (fields) => ({
  type: "TSTypeParameter",
  ...fields,
});
export const isTSTypeParameterDeclaration: Operations<Types>["isTSTypeParameterDeclaration"] = (
  value: unknown,
): value is ir.TSTypeParameterDeclaration => tagged(value, "TSTypeParameterDeclaration");
export const tsTypeParameterDeclarationParams: Operations<Types>["tsTypeParameterDeclarationParams"] =
  (node) => node.params;
export const createTSTypeParameterDeclaration: Operations<Types>["createTSTypeParameterDeclaration"] =
  (fields) => ({ type: "TSTypeParameterDeclaration", ...fields });
export const isTSTypeAliasDeclaration: Operations<Types>["isTSTypeAliasDeclaration"] = (
  value: unknown,
): value is ir.TSTypeAliasDeclaration => tagged(value, "TSTypeAliasDeclaration");
export const tsTypeAliasDeclarationId: Operations<Types>["tsTypeAliasDeclarationId"] = (node) =>
  node.id;
export const tsTypeAliasDeclarationTypeParameters: Operations<Types>["tsTypeAliasDeclarationTypeParameters"] =
  (node) => node.typeParameters;
export const tsTypeAliasDeclarationTypeAnnotation: Operations<Types>["tsTypeAliasDeclarationTypeAnnotation"] =
  (node) => node.typeAnnotation;
export const tsTypeAliasDeclarationDeclare: Operations<Types>["tsTypeAliasDeclarationDeclare"] = (
  node,
) => node.declare;
export const createTSTypeAliasDeclaration: Operations<Types>["createTSTypeAliasDeclaration"] = (
  fields,
) => ({ type: "TSTypeAliasDeclaration", ...fields });
export const isTSClassImplements: Operations<Types>["isTSClassImplements"] = (
  value: unknown,
): value is ir.TSClassImplements => tagged(value, "TSClassImplements");
export const tsClassImplementsExpression: Operations<Types>["tsClassImplementsExpression"] = (
  node,
) => node.expression;
export const tsClassImplementsTypeArguments: Operations<Types>["tsClassImplementsTypeArguments"] = (
  node,
) => node.typeArguments;
export const createTSClassImplements: Operations<Types>["createTSClassImplements"] = (fields) => ({
  type: "TSClassImplements",
  ...fields,
});
export const isTSInterfaceDeclaration: Operations<Types>["isTSInterfaceDeclaration"] = (
  value: unknown,
): value is ir.TSInterfaceDeclaration => tagged(value, "TSInterfaceDeclaration");
export const tsInterfaceDeclarationId: Operations<Types>["tsInterfaceDeclarationId"] = (node) =>
  node.id;
export const tsInterfaceDeclarationTypeParameters: Operations<Types>["tsInterfaceDeclarationTypeParameters"] =
  (node) => node.typeParameters;
export const tsInterfaceDeclarationExtends: Operations<Types>["tsInterfaceDeclarationExtends"] = (
  node,
) => node.extends;
export const tsInterfaceDeclarationBody: Operations<Types>["tsInterfaceDeclarationBody"] = (node) =>
  node.body;
export const tsInterfaceDeclarationDeclare: Operations<Types>["tsInterfaceDeclarationDeclare"] = (
  node,
) => node.declare;
export const createTSInterfaceDeclaration: Operations<Types>["createTSInterfaceDeclaration"] = (
  fields,
) => ({ type: "TSInterfaceDeclaration", ...fields });
export const isTSInterfaceBody: Operations<Types>["isTSInterfaceBody"] = (
  value: unknown,
): value is ir.TSInterfaceBody => tagged(value, "TSInterfaceBody");
export const tsInterfaceBodyBody: Operations<Types>["tsInterfaceBodyBody"] = (node) => node.body;
export const createTSInterfaceBody: Operations<Types>["createTSInterfaceBody"] = (fields) => ({
  type: "TSInterfaceBody",
  ...fields,
});
export const isTSPropertySignature: Operations<Types>["isTSPropertySignature"] = (
  value: unknown,
): value is ir.TSPropertySignature => tagged(value, "TSPropertySignature");
export const tsPropertySignatureComputed: Operations<Types>["tsPropertySignatureComputed"] = (
  node,
) => node.computed;
export const tsPropertySignatureOptional: Operations<Types>["tsPropertySignatureOptional"] = (
  node,
) => node.optional;
export const tsPropertySignatureReadonly: Operations<Types>["tsPropertySignatureReadonly"] = (
  node,
) => node.readonly;
export const tsPropertySignatureKey: Operations<Types>["tsPropertySignatureKey"] = (node) =>
  node.key;
export const tsPropertySignatureTypeAnnotation: Operations<Types>["tsPropertySignatureTypeAnnotation"] =
  (node) => node.typeAnnotation;
export const tsPropertySignatureAccessibility: Operations<Types>["tsPropertySignatureAccessibility"] =
  (node) => node.accessibility;
export const tsPropertySignatureStatic: Operations<Types>["tsPropertySignatureStatic"] = (node) =>
  node.static;
export const createTSPropertySignature: Operations<Types>["createTSPropertySignature"] = (
  fields,
) => ({ type: "TSPropertySignature", ...fields });
export const isTSIndexSignature: Operations<Types>["isTSIndexSignature"] = (
  value: unknown,
): value is ir.TSIndexSignature => tagged(value, "TSIndexSignature");
export const tsIndexSignatureParameters: Operations<Types>["tsIndexSignatureParameters"] = (node) =>
  node.parameters;
export const tsIndexSignatureTypeAnnotation: Operations<Types>["tsIndexSignatureTypeAnnotation"] = (
  node,
) => node.typeAnnotation;
export const tsIndexSignatureReadonly: Operations<Types>["tsIndexSignatureReadonly"] = (node) =>
  node.readonly;
export const tsIndexSignatureStatic: Operations<Types>["tsIndexSignatureStatic"] = (node) =>
  node.static;
export const tsIndexSignatureAccessibility: Operations<Types>["tsIndexSignatureAccessibility"] = (
  node,
) => node.accessibility;
export const createTSIndexSignature: Operations<Types>["createTSIndexSignature"] = (fields) => ({
  type: "TSIndexSignature",
  ...fields,
});
export const isTSCallSignatureDeclaration: Operations<Types>["isTSCallSignatureDeclaration"] = (
  value: unknown,
): value is ir.TSCallSignatureDeclaration => tagged(value, "TSCallSignatureDeclaration");
export const tsCallSignatureDeclarationTypeParameters: Operations<Types>["tsCallSignatureDeclarationTypeParameters"] =
  (node) => node.typeParameters;
export const tsCallSignatureDeclarationParams: Operations<Types>["tsCallSignatureDeclarationParams"] =
  (node) => node.params;
export const tsCallSignatureDeclarationReturnType: Operations<Types>["tsCallSignatureDeclarationReturnType"] =
  (node) => node.returnType;
export const createTSCallSignatureDeclaration: Operations<Types>["createTSCallSignatureDeclaration"] =
  (fields) => ({ type: "TSCallSignatureDeclaration", ...fields });
export const isTSMethodSignature: Operations<Types>["isTSMethodSignature"] = (
  value: unknown,
): value is ir.TSMethodSignature => tagged(value, "TSMethodSignature");
export const tsMethodSignatureKey: Operations<Types>["tsMethodSignatureKey"] = (node) => node.key;
export const tsMethodSignatureComputed: Operations<Types>["tsMethodSignatureComputed"] = (node) =>
  node.computed;
export const tsMethodSignatureOptional: Operations<Types>["tsMethodSignatureOptional"] = (node) =>
  node.optional;
export const tsMethodSignatureKind: Operations<Types>["tsMethodSignatureKind"] = (node) =>
  node.kind;
export const tsMethodSignatureTypeParameters: Operations<Types>["tsMethodSignatureTypeParameters"] =
  (node) => node.typeParameters;
export const tsMethodSignatureParams: Operations<Types>["tsMethodSignatureParams"] = (node) =>
  node.params;
export const tsMethodSignatureReturnType: Operations<Types>["tsMethodSignatureReturnType"] = (
  node,
) => node.returnType;
export const tsMethodSignatureAccessibility: Operations<Types>["tsMethodSignatureAccessibility"] = (
  node,
) => node.accessibility;
export const tsMethodSignatureReadonly: Operations<Types>["tsMethodSignatureReadonly"] = (node) =>
  node.readonly;
export const tsMethodSignatureStatic: Operations<Types>["tsMethodSignatureStatic"] = (node) =>
  node.static;
export const createTSMethodSignature: Operations<Types>["createTSMethodSignature"] = (fields) => ({
  type: "TSMethodSignature",
  ...fields,
});
export const isTSConstructSignatureDeclaration: Operations<Types>["isTSConstructSignatureDeclaration"] =
  (value: unknown): value is ir.TSConstructSignatureDeclaration =>
    tagged(value, "TSConstructSignatureDeclaration");
export const tsConstructSignatureDeclarationTypeParameters: Operations<Types>["tsConstructSignatureDeclarationTypeParameters"] =
  (node) => node.typeParameters;
export const tsConstructSignatureDeclarationParams: Operations<Types>["tsConstructSignatureDeclarationParams"] =
  (node) => node.params;
export const tsConstructSignatureDeclarationReturnType: Operations<Types>["tsConstructSignatureDeclarationReturnType"] =
  (node) => node.returnType;
export const createTSConstructSignatureDeclaration: Operations<Types>["createTSConstructSignatureDeclaration"] =
  (fields) => ({ type: "TSConstructSignatureDeclaration", ...fields });
export const isTSInterfaceHeritage: Operations<Types>["isTSInterfaceHeritage"] = (
  value: unknown,
): value is ir.TSInterfaceHeritage => tagged(value, "TSInterfaceHeritage");
export const tsInterfaceHeritageExpression: Operations<Types>["tsInterfaceHeritageExpression"] = (
  node,
) => node.expression;
export const tsInterfaceHeritageTypeArguments: Operations<Types>["tsInterfaceHeritageTypeArguments"] =
  (node) => node.typeArguments;
export const createTSInterfaceHeritage: Operations<Types>["createTSInterfaceHeritage"] = (
  fields,
) => ({ type: "TSInterfaceHeritage", ...fields });
export const isTSTypePredicate: Operations<Types>["isTSTypePredicate"] = (
  value: unknown,
): value is ir.TSTypePredicate => tagged(value, "TSTypePredicate");
export const tsTypePredicateParameterName: Operations<Types>["tsTypePredicateParameterName"] = (
  node,
) => node.parameterName;
export const tsTypePredicateAsserts: Operations<Types>["tsTypePredicateAsserts"] = (node) =>
  node.asserts;
export const tsTypePredicateTypeAnnotation: Operations<Types>["tsTypePredicateTypeAnnotation"] = (
  node,
) => node.typeAnnotation;
export const createTSTypePredicate: Operations<Types>["createTSTypePredicate"] = (fields) => ({
  type: "TSTypePredicate",
  ...fields,
});
export const isTSModuleDeclaration: Operations<Types>["isTSModuleDeclaration"] = (
  value: unknown,
): value is ir.TSModuleDeclaration | ir.TSGlobalDeclaration => tagged(value, "TSModuleDeclaration");
export const tsModuleDeclarationId: Operations<Types>["tsModuleDeclarationId"] = (node) => node.id;
export const tsModuleDeclarationBody: Operations<Types>["tsModuleDeclarationBody"] = (node) =>
  node.body;
export const tsModuleDeclarationAttributes: Operations<Types>["tsModuleDeclarationAttributes"] = (
  node,
) => ("attributes" in node ? node.attributes : undefined);
export const tsModuleDeclarationKind: Operations<Types>["tsModuleDeclarationKind"] = (node) =>
  node.kind;
export const tsModuleDeclarationDeclare: Operations<Types>["tsModuleDeclarationDeclare"] = (node) =>
  node.declare;
export const tsModuleDeclarationGlobal: Operations<Types>["tsModuleDeclarationGlobal"] = (node) =>
  node.global;
export const createTSModuleDeclaration: Operations<Types>["createTSModuleDeclaration"] = (
  fields,
) => ({ type: "TSModuleDeclaration", ...fields });
export const createTSGlobalDeclaration: Operations<Types>["createTSGlobalDeclaration"] = (
  fields,
) => ({ type: "TSModuleDeclaration", ...fields });
export const isTSModuleBlock: Operations<Types>["isTSModuleBlock"] = (
  value: unknown,
): value is ir.TSModuleBlock => tagged(value, "TSModuleBlock");
export const tsModuleBlockBody: Operations<Types>["tsModuleBlockBody"] = (node) => node.body;
export const createTSModuleBlock: Operations<Types>["createTSModuleBlock"] = (fields) => ({
  type: "TSModuleBlock",
  ...fields,
});
export const isTSTypeLiteral: Operations<Types>["isTSTypeLiteral"] = (
  value: unknown,
): value is ir.TSTypeLiteral => tagged(value, "TSTypeLiteral");
export const tsTypeLiteralMembers: Operations<Types>["tsTypeLiteralMembers"] = (node) =>
  node.members;
export const createTSTypeLiteral: Operations<Types>["createTSTypeLiteral"] = (fields) => ({
  type: "TSTypeLiteral",
  ...fields,
});
export const isTSInferType: Operations<Types>["isTSInferType"] = (
  value: unknown,
): value is ir.TSInferType => tagged(value, "TSInferType");
export const tsInferTypeTypeParameter: Operations<Types>["tsInferTypeTypeParameter"] = (node) =>
  node.typeParameter;
export const createTSInferType: Operations<Types>["createTSInferType"] = (fields) => ({
  type: "TSInferType",
  ...fields,
});
export const isTSTypeQuery: Operations<Types>["isTSTypeQuery"] = (
  value: unknown,
): value is ir.TSTypeQuery => tagged(value, "TSTypeQuery");
export const tsTypeQueryExprName: Operations<Types>["tsTypeQueryExprName"] = (node) =>
  node.exprName;
export const tsTypeQueryTypeArguments: Operations<Types>["tsTypeQueryTypeArguments"] = (node) =>
  node.typeArguments;
export const createTSTypeQuery: Operations<Types>["createTSTypeQuery"] = (fields) => ({
  type: "TSTypeQuery",
  ...fields,
});
export const isTSImportType: Operations<Types>["isTSImportType"] = (
  value: unknown,
): value is ir.TSImportType => tagged(value, "TSImportType");
export const tsImportTypeSource: Operations<Types>["tsImportTypeSource"] = (node) => node.source;
export const tsImportTypeOptions: Operations<Types>["tsImportTypeOptions"] = (node) => node.options;
export const tsImportTypeQualifier: Operations<Types>["tsImportTypeQualifier"] = (node) =>
  node.qualifier;
export const tsImportTypeTypeArguments: Operations<Types>["tsImportTypeTypeArguments"] = (node) =>
  node.typeArguments;
export const createTSImportType: Operations<Types>["createTSImportType"] = (fields) => ({
  type: "TSImportType",
  ...fields,
});
export const isTSFunctionType: Operations<Types>["isTSFunctionType"] = (
  value: unknown,
): value is ir.TSFunctionType => tagged(value, "TSFunctionType");
export const tsFunctionTypeTypeParameters: Operations<Types>["tsFunctionTypeTypeParameters"] = (
  node,
) => node.typeParameters;
export const tsFunctionTypeParams: Operations<Types>["tsFunctionTypeParams"] = (node) =>
  node.params;
export const tsFunctionTypeReturnType: Operations<Types>["tsFunctionTypeReturnType"] = (node) =>
  node.returnType;
export const createTSFunctionType: Operations<Types>["createTSFunctionType"] = (fields) => ({
  type: "TSFunctionType",
  ...fields,
});
export const isTSConstructorType: Operations<Types>["isTSConstructorType"] = (
  value: unknown,
): value is ir.TSConstructorType => tagged(value, "TSConstructorType");
export const tsConstructorTypeAbstract: Operations<Types>["tsConstructorTypeAbstract"] = (node) =>
  node.abstract;
export const tsConstructorTypeTypeParameters: Operations<Types>["tsConstructorTypeTypeParameters"] =
  (node) => node.typeParameters;
export const tsConstructorTypeParams: Operations<Types>["tsConstructorTypeParams"] = (node) =>
  node.params;
export const tsConstructorTypeReturnType: Operations<Types>["tsConstructorTypeReturnType"] = (
  node,
) => node.returnType;
export const createTSConstructorType: Operations<Types>["createTSConstructorType"] = (fields) => ({
  type: "TSConstructorType",
  ...fields,
});
export const isTSMappedType: Operations<Types>["isTSMappedType"] = (
  value: unknown,
): value is ir.TSMappedType => tagged(value, "TSMappedType");
export const tsMappedTypeKey: Operations<Types>["tsMappedTypeKey"] = (node) => node.key;
export const tsMappedTypeConstraint: Operations<Types>["tsMappedTypeConstraint"] = (node) =>
  node.constraint;
export const tsMappedTypeNameType: Operations<Types>["tsMappedTypeNameType"] = (node) =>
  node.nameType;
export const tsMappedTypeTypeAnnotation: Operations<Types>["tsMappedTypeTypeAnnotation"] = (node) =>
  node.typeAnnotation;
export const tsMappedTypeOptional: Operations<Types>["tsMappedTypeOptional"] = (node) =>
  node.optional;
export const tsMappedTypeReadonly: Operations<Types>["tsMappedTypeReadonly"] = (node) =>
  node.readonly;
export const createTSMappedType: Operations<Types>["createTSMappedType"] = (fields) => ({
  type: "TSMappedType",
  ...fields,
});
export const isTSTemplateLiteralType: Operations<Types>["isTSTemplateLiteralType"] = (
  value: unknown,
): value is ir.TSTemplateLiteralType => tagged(value, "TSTemplateLiteralType");
export const tsTemplateLiteralTypeQuasis: Operations<Types>["tsTemplateLiteralTypeQuasis"] = (
  node,
) => node.quasis;
export const tsTemplateLiteralTypeTypes: Operations<Types>["tsTemplateLiteralTypeTypes"] = (node) =>
  node.types;
export const createTSTemplateLiteralType: Operations<Types>["createTSTemplateLiteralType"] = (
  fields,
) => ({ type: "TSTemplateLiteralType", ...fields });
export const isTSAsExpression: Operations<Types>["isTSAsExpression"] = (
  value: unknown,
): value is ir.TSAsExpression => tagged(value, "TSAsExpression");
export const tsAsExpressionExpression: Operations<Types>["tsAsExpressionExpression"] = (node) =>
  node.expression;
export const tsAsExpressionTypeAnnotation: Operations<Types>["tsAsExpressionTypeAnnotation"] = (
  node,
) => node.typeAnnotation;
export const createTSAsExpression: Operations<Types>["createTSAsExpression"] = (fields) => ({
  type: "TSAsExpression",
  ...fields,
});
export const isTSSatisfiesExpression: Operations<Types>["isTSSatisfiesExpression"] = (
  value: unknown,
): value is ir.TSSatisfiesExpression => tagged(value, "TSSatisfiesExpression");
export const tsSatisfiesExpressionExpression: Operations<Types>["tsSatisfiesExpressionExpression"] =
  (node) => node.expression;
export const tsSatisfiesExpressionTypeAnnotation: Operations<Types>["tsSatisfiesExpressionTypeAnnotation"] =
  (node) => node.typeAnnotation;
export const createTSSatisfiesExpression: Operations<Types>["createTSSatisfiesExpression"] = (
  fields,
) => ({ type: "TSSatisfiesExpression", ...fields });
export const isTSTypeAssertion: Operations<Types>["isTSTypeAssertion"] = (
  value: unknown,
): value is ir.TSTypeAssertion => tagged(value, "TSTypeAssertion");
export const tsTypeAssertionTypeAnnotation: Operations<Types>["tsTypeAssertionTypeAnnotation"] = (
  node,
) => node.typeAnnotation;
export const tsTypeAssertionExpression: Operations<Types>["tsTypeAssertionExpression"] = (node) =>
  node.expression;
export const createTSTypeAssertion: Operations<Types>["createTSTypeAssertion"] = (fields) => ({
  type: "TSTypeAssertion",
  ...fields,
});
export const isTSImportEqualsDeclaration: Operations<Types>["isTSImportEqualsDeclaration"] = (
  value: unknown,
): value is ir.TSImportEqualsDeclaration => tagged(value, "TSImportEqualsDeclaration");
export const tsImportEqualsDeclarationId: Operations<Types>["tsImportEqualsDeclarationId"] = (
  node,
) => node.id;
export const tsImportEqualsDeclarationModuleReference: Operations<Types>["tsImportEqualsDeclarationModuleReference"] =
  (node) => node.moduleReference;
export const tsImportEqualsDeclarationImportKind: Operations<Types>["tsImportEqualsDeclarationImportKind"] =
  (node) => node.importKind;
export const createTSImportEqualsDeclaration: Operations<Types>["createTSImportEqualsDeclaration"] =
  (fields) => ({ type: "TSImportEqualsDeclaration", ...fields });
export const isTSExternalModuleReference: Operations<Types>["isTSExternalModuleReference"] = (
  value: unknown,
): value is ir.TSExternalModuleReference => tagged(value, "TSExternalModuleReference");
export const tsExternalModuleReferenceExpression: Operations<Types>["tsExternalModuleReferenceExpression"] =
  (node) => node.expression;
export const createTSExternalModuleReference: Operations<Types>["createTSExternalModuleReference"] =
  (fields) => ({ type: "TSExternalModuleReference", ...fields });
export const isTSNonNullExpression: Operations<Types>["isTSNonNullExpression"] = (
  value: unknown,
): value is ir.TSNonNullExpression => tagged(value, "TSNonNullExpression");
export const tsNonNullExpressionExpression: Operations<Types>["tsNonNullExpressionExpression"] = (
  node,
) => node.expression;
export const createTSNonNullExpression: Operations<Types>["createTSNonNullExpression"] = (
  fields,
) => ({ type: "TSNonNullExpression", ...fields });
export const isDecorator: Operations<Types>["isDecorator"] = (
  value: unknown,
): value is ir.Decorator => tagged(value, "Decorator");
export const decoratorExpression: Operations<Types>["decoratorExpression"] = (node) =>
  node.expression;
export const createDecorator: Operations<Types>["createDecorator"] = (fields) => ({
  type: "Decorator",
  ...fields,
});
export const isTSExportAssignment: Operations<Types>["isTSExportAssignment"] = (
  value: unknown,
): value is ir.TSExportAssignment => tagged(value, "TSExportAssignment");
export const tsExportAssignmentExpression: Operations<Types>["tsExportAssignmentExpression"] = (
  node,
) => node.expression;
export const createTSExportAssignment: Operations<Types>["createTSExportAssignment"] = (
  fields,
) => ({ type: "TSExportAssignment", ...fields });
export const isTSNamespaceExportDeclaration: Operations<Types>["isTSNamespaceExportDeclaration"] = (
  value: unknown,
): value is ir.TSNamespaceExportDeclaration => tagged(value, "TSNamespaceExportDeclaration");
export const tsNamespaceExportDeclarationId: Operations<Types>["tsNamespaceExportDeclarationId"] = (
  node,
) => node.id;
export const createTSNamespaceExportDeclaration: Operations<Types>["createTSNamespaceExportDeclaration"] =
  (fields) => ({ type: "TSNamespaceExportDeclaration", ...fields });
export const isTSInstantiationExpression: Operations<Types>["isTSInstantiationExpression"] = (
  value: unknown,
): value is ir.TSInstantiationExpression => tagged(value, "TSInstantiationExpression");
export const tsInstantiationExpressionExpression: Operations<Types>["tsInstantiationExpressionExpression"] =
  (node) => node.expression;
export const tsInstantiationExpressionTypeArguments: Operations<Types>["tsInstantiationExpressionTypeArguments"] =
  (node) => node.typeArguments;
export const createTSInstantiationExpression: Operations<Types>["createTSInstantiationExpression"] =
  (fields) => ({ type: "TSInstantiationExpression", ...fields });
export const isTSJSDocNullableType: Operations<Types>["isTSJSDocNullableType"] = (
  value: unknown,
): value is ir.JSDocNullableType => tagged(value, "TSJSDocNullableType");
export const tsjsDocNullableTypeTypeAnnotation: Operations<Types>["tsjsDocNullableTypeTypeAnnotation"] =
  (node) => node.typeAnnotation;
export const tsjsDocNullableTypePostfix: Operations<Types>["tsjsDocNullableTypePostfix"] = (node) =>
  node.postfix;
export const createJSDocNullableType: Operations<Types>["createJSDocNullableType"] = (fields) => ({
  type: "TSJSDocNullableType",
  ...fields,
});
export const isTSJSDocNonNullableType: Operations<Types>["isTSJSDocNonNullableType"] = (
  value: unknown,
): value is ir.JSDocNonNullableType => tagged(value, "TSJSDocNonNullableType");
export const tsjsDocNonNullableTypeTypeAnnotation: Operations<Types>["tsjsDocNonNullableTypeTypeAnnotation"] =
  (node) => node.typeAnnotation;
export const tsjsDocNonNullableTypePostfix: Operations<Types>["tsjsDocNonNullableTypePostfix"] = (
  node,
) => node.postfix;
export const createJSDocNonNullableType: Operations<Types>["createJSDocNonNullableType"] = (
  fields,
) => ({ type: "TSJSDocNonNullableType", ...fields });
export const isTSJSDocUnknownType: Operations<Types>["isTSJSDocUnknownType"] = (
  value: unknown,
): value is ir.JSDocUnknownType => tagged(value, "TSJSDocUnknownType");
export const createJSDocUnknownType: Operations<Types>["createJSDocUnknownType"] = () => ({
  type: "TSJSDocUnknownType",
});
