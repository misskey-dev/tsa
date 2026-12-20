import type * as ir from "@misskey-dev/tsa-runtime";
import {
  type O,
  UnrepresentableNode,
  factory,
  has,
  keyword,
  mapped,
  modifiers,
  nullable,
} from "./common.ts";
import { statementList, target, unparenthesized, wrappedStatement } from "./expressions.ts";
import { asVariable } from "./bindings.ts";
import { itemRoles } from "./position.ts";
import { literalRaw } from "./literals.ts";
import ts from "typescript";

const SK = ts.SyntaxKind;

const createSourceFile = (text: string): ts.SourceFile =>
  ts.createSourceFile("", text, ts.ScriptTarget.Latest, false, ts.ScriptKind.TS);

export const hashbangValue: O["hashbangValue"] = (node) => {
  const shebang = ts.getShebang(node.text);
  if (shebang === undefined) {
    throw new UnrepresentableNode();
  }
  return shebang.slice("#!".length);
};

export const createHashbang: O["createHashbang"] = ({ value }) => createSourceFile(`#!${value}\n`);

export const expressionStatementExpression: O["expressionStatementExpression"] = (node) =>
  node.expression;

export const expressionStatementDirective: O["expressionStatementDirective"] = (node) => {
  if (!ts.isStringLiteral(node.expression) || !itemRoles(node).includes("Directive")) {
    return null;
  }
  const raw = literalRaw(node.expression);
  if (raw === null) {
    return node.expression.text;
  }
  return raw.slice(1, -1);
};

export const createDirective: O["createDirective"] = ({ expression }) =>
  factory.createExpressionStatement(expression);

export const createExpressionStatement: O["createExpressionStatement"] = ({ expression }) =>
  factory.createExpressionStatement(expression);

export const blockStatementBody: O["blockStatementBody"] = (node) => node.statements;

export const createBlockStatement: O["createBlockStatement"] = ({ body }) =>
  factory.createBlock(statementList(body), true);

export const createFunctionBody: O["createFunctionBody"] = ({ body }) =>
  factory.createBlock(statementList(body), true);

const declarationList = (
  node: ts.VariableDeclarationList | ts.VariableStatement,
): ts.VariableDeclarationList => {
  if (ts.isVariableStatement(node)) {
    return node.declarationList;
  }
  return node;
};

const kinds: Readonly<Record<ir.VariableDeclarationKind, ts.NodeFlags>> = {
  "await using": ts.NodeFlags.AwaitUsing,
  const: ts.NodeFlags.Const,
  let: ts.NodeFlags.Let,
  using: ts.NodeFlags.Using,
  var: ts.NodeFlags.None,
};

export const variableDeclarationKind: O["variableDeclarationKind"] = (node) => {
  const scoped = declarationList(node).flags & ts.NodeFlags.BlockScoped;
  if (scoped === ts.NodeFlags.AwaitUsing) {
    return "await using";
  }
  if (scoped === ts.NodeFlags.Using) {
    return "using";
  }
  if (scoped === ts.NodeFlags.Const) {
    return "const";
  }
  if (scoped === ts.NodeFlags.Let) {
    return "let";
  }
  return "var";
};

export const variableDeclarationDeclarations: O["variableDeclarationDeclarations"] = (node) =>
  declarationList(node).declarations;

export const variableDeclarationDeclare: O["variableDeclarationDeclare"] = (node) =>
  has(node, SK.DeclareKeyword);

export const createVariableDeclaration: O["createVariableDeclaration"] = ({
  kind,
  declarations,
  declare,
}) =>
  factory.createVariableStatement(
    modifiers({ declare }),
    factory.createVariableDeclarationList(declarations, kinds[kind]),
  );

export const variableDeclaratorId: O["variableDeclaratorId"] = (node) => {
  if (node.type === undefined) {
    return node.name;
  }
  return node;
};

export const variableDeclaratorInit: O["variableDeclaratorInit"] = (node) =>
  nullable(node.initializer);

export const variableDeclaratorDefinite: O["variableDeclaratorDefinite"] = (node) =>
  node.exclamationToken !== undefined;

export const createVariableDeclarator: O["createVariableDeclarator"] = ({ id, init, definite }) =>
  asVariable(id, init ?? undefined, definite);

export const createEmptyStatement: O["createEmptyStatement"] = () => factory.createEmptyStatement();

export const ifStatementTest: O["ifStatementTest"] = (node) => node.expression;
export const ifStatementConsequent: O["ifStatementConsequent"] = (node) => node.thenStatement;
export const ifStatementAlternate: O["ifStatementAlternate"] = (node) =>
  nullable(node.elseStatement);
export const createIfStatement: O["createIfStatement"] = ({ test, consequent, alternate }) =>
  factory.createIfStatement(
    test,
    wrappedStatement(consequent),
    mapped(alternate, wrappedStatement),
  );

export const doWhileStatementBody: O["doWhileStatementBody"] = (node) => node.statement;
export const doWhileStatementTest: O["doWhileStatementTest"] = (node) => node.expression;
export const createDoWhileStatement: O["createDoWhileStatement"] = ({ body, test }) =>
  factory.createDoStatement(wrappedStatement(body), test);

export const whileStatementTest: O["whileStatementTest"] = (node) => node.expression;
export const whileStatementBody: O["whileStatementBody"] = (node) => node.statement;
export const createWhileStatement: O["createWhileStatement"] = ({ test, body }) =>
  factory.createWhileStatement(test, wrappedStatement(body));

const variableDeclarations = (node: ts.Node): ts.VariableDeclarationList | undefined => {
  if (ts.isVariableStatement(node)) {
    return node.declarationList;
  }
  if (ts.isVariableDeclarationList(node)) {
    return node;
  }
  return undefined;
};

const forInitializer = (node: ts.Node): ts.ForInitializer =>
  variableDeclarations(node) ?? (node as ts.Expression);

const loopTarget = (node: ts.Node): ts.ForInitializer => variableDeclarations(node) ?? target(node);

export const forStatementInit: O["forStatementInit"] = (node) => nullable(node.initializer);
export const forStatementTest: O["forStatementTest"] = (node) => nullable(node.condition);
export const forStatementUpdate: O["forStatementUpdate"] = (node) => nullable(node.incrementor);
export const forStatementBody: O["forStatementBody"] = (node) => node.statement;
export const createForStatement: O["createForStatement"] = ({ init, test, update, body }) =>
  factory.createForStatement(
    mapped(init, forInitializer),
    test ?? undefined,
    update ?? undefined,
    wrappedStatement(body),
  );

const leftOfLoop = (initializer: ts.ForInitializer): ts.ForInitializer => {
  if (ts.isVariableDeclarationList(initializer)) {
    return initializer;
  }
  return unparenthesized(initializer);
};

export const forInStatementLeft: O["forInStatementLeft"] = (node) => leftOfLoop(node.initializer);
export const forInStatementRight: O["forInStatementRight"] = (node) => node.expression;
export const forInStatementBody: O["forInStatementBody"] = (node) => node.statement;
export const createForInStatement: O["createForInStatement"] = ({ left, right, body }) =>
  factory.createForInStatement(loopTarget(left), right, wrappedStatement(body));

export const forOfStatementAwait: O["forOfStatementAwait"] = (node) =>
  node.awaitModifier !== undefined;
export const forOfStatementLeft: O["forOfStatementLeft"] = (node) => leftOfLoop(node.initializer);
export const forOfStatementRight: O["forOfStatementRight"] = (node) => node.expression;
export const forOfStatementBody: O["forOfStatementBody"] = (node) => node.statement;
export const createForOfStatement: O["createForOfStatement"] = ({
  await: awaits,
  left,
  right,
  body,
}) =>
  factory.createForOfStatement(
    keyword(awaits, SK.AwaitKeyword),
    loopTarget(left),
    right,
    wrappedStatement(body),
  );

export const continueStatementLabel: O["continueStatementLabel"] = (node) => nullable(node.label);
export const createContinueStatement: O["createContinueStatement"] = ({ label }) =>
  factory.createContinueStatement(label ?? undefined);

export const breakStatementLabel: O["breakStatementLabel"] = (node) => nullable(node.label);
export const createBreakStatement: O["createBreakStatement"] = ({ label }) =>
  factory.createBreakStatement(label ?? undefined);

export const returnStatementArgument: O["returnStatementArgument"] = (node) =>
  nullable(node.expression);
export const createReturnStatement: O["createReturnStatement"] = ({ argument }) =>
  factory.createReturnStatement(argument ?? undefined);

export const withStatementObject: O["withStatementObject"] = (node) => node.expression;
export const withStatementBody: O["withStatementBody"] = (node) => node.statement;
export const createWithStatement: O["createWithStatement"] = ({ object, body }) =>
  factory.createWithStatement(object, wrappedStatement(body));

export const switchStatementDiscriminant: O["switchStatementDiscriminant"] = (node) =>
  node.expression;
export const switchStatementCases: O["switchStatementCases"] = (node) => node.caseBlock.clauses;
export const createSwitchStatement: O["createSwitchStatement"] = ({ discriminant, cases }) =>
  factory.createSwitchStatement(discriminant, factory.createCaseBlock(cases));

export const switchCaseTest: O["switchCaseTest"] = (node) => {
  if (ts.isCaseClause(node)) {
    return node.expression;
  }
  return null;
};
export const switchCaseConsequent: O["switchCaseConsequent"] = (node) => node.statements;
export const createSwitchCase: O["createSwitchCase"] = ({ test, consequent }) => {
  if (test === null) {
    return factory.createDefaultClause(statementList(consequent));
  }
  return factory.createCaseClause(test, statementList(consequent));
};

export const labeledStatementLabel: O["labeledStatementLabel"] = (node) => node.label;
export const labeledStatementBody: O["labeledStatementBody"] = (node) => node.statement;
export const createLabeledStatement: O["createLabeledStatement"] = ({ label, body }) =>
  factory.createLabeledStatement(label, wrappedStatement(body));

export const throwStatementArgument: O["throwStatementArgument"] = (node) => node.expression;
export const createThrowStatement: O["createThrowStatement"] = ({ argument }) =>
  factory.createThrowStatement(argument);

export const tryStatementBlock: O["tryStatementBlock"] = (node) => node.tryBlock;
export const tryStatementHandler: O["tryStatementHandler"] = (node) => nullable(node.catchClause);
export const tryStatementFinalizer: O["tryStatementFinalizer"] = (node) =>
  nullable(node.finallyBlock);
export const createTryStatement: O["createTryStatement"] = ({ block, handler, finalizer }) =>
  factory.createTryStatement(block, handler ?? undefined, finalizer ?? undefined);

export const catchClauseParam: O["catchClauseParam"] = (node) => {
  const declaration = node.variableDeclaration;
  if (declaration === undefined) {
    return null;
  }
  if (declaration.type === undefined) {
    return declaration.name;
  }
  return declaration;
};
export const catchClauseBody: O["catchClauseBody"] = (node) => node.block;
export const createCatchClause: O["createCatchClause"] = ({ param, body }) =>
  factory.createCatchClause(
    mapped(param, (found) => asVariable(found, undefined, false)),
    body,
  );

export const createDebuggerStatement: O["createDebuggerStatement"] = () =>
  factory.createDebuggerStatement();
