import { type O, UnrepresentableNode, factory, has, kept, mapped } from "./common.ts";
import type { TypeScript } from "./types.ts";
import { bindingParts } from "./bindings.ts";
import ts from "typescript";

const SK = ts.SyntaxKind;

const importAttributes = (
  attributes: readonly ts.ImportAttribute[],
): ts.ImportAttributes | undefined => {
  if (attributes.length === 0) {
    return undefined;
  }
  return factory.createImportAttributes(factory.createNodeArray(attributes));
};

const localIdentifier = (node: ts.Node): ts.Identifier => {
  const { name } = bindingParts(node);
  if (!ts.isIdentifier(name)) {
    throw new UnrepresentableNode();
  }
  return name;
};

const sameName = (left: ts.Node, right: ts.Node): boolean =>
  ts.isIdentifier(left) && ts.isIdentifier(right) && ts.idText(left) === ts.idText(right);

const renamed = <T extends ts.ModuleExportName>(from: T, to: ts.Node): T | undefined => {
  if (sameName(from, to)) {
    return undefined;
  }
  return from;
};

export const importDeclarationSpecifiers: O["importDeclarationSpecifiers"] = (node) => {
  const clause = node.importClause;
  if (clause === undefined) {
    return [];
  }
  const found: (ts.ImportClause | ts.ImportSpecifier | ts.NamespaceImport)[] = [];
  if (clause.name !== undefined) {
    found.push(clause);
  }
  const bindings = clause.namedBindings;
  if (bindings !== undefined) {
    if (ts.isNamespaceImport(bindings)) {
      found.push(bindings);
    } else {
      found.push(...bindings.elements);
    }
  }
  return found;
};

export const importDeclarationSource: O["importDeclarationSource"] = (node) => {
  if (!ts.isStringLiteral(node.moduleSpecifier)) {
    throw new UnrepresentableNode();
  }
  return node.moduleSpecifier;
};

export const importDeclarationPhase: O["importDeclarationPhase"] = (node) => {
  if (node.importClause?.phaseModifier === SK.DeferKeyword) {
    return "defer";
  }
  return null;
};

export const importDeclarationAttributes: O["importDeclarationAttributes"] = (node) =>
  node.attributes?.elements ?? [];

export const importDeclarationImportKind: O["importDeclarationImportKind"] = (node) => {
  if (node.importClause?.phaseModifier === SK.TypeKeyword) {
    return "type";
  }
  return "value";
};

export const createImportDeclaration: O["createImportDeclaration"] = ({
  specifiers,
  source,
  phase,
  attributes,
  importKind,
}) => {
  let modifier: ts.ImportPhaseModifierSyntaxKind | undefined = undefined;
  if (importKind === "type") {
    modifier = SK.TypeKeyword;
  }
  if (phase === "defer") {
    modifier = SK.DeferKeyword;
  } else if (phase !== null) {
    throw new UnrepresentableNode();
  }
  let clause: ts.ImportClause | undefined = undefined;
  if (specifiers.length > 0) {
    const named = specifiers.filter((specifier) => ts.isImportSpecifier(specifier));
    const namespace = specifiers.find((specifier) => ts.isNamespaceImport(specifier));
    const fallback = specifiers.find((specifier) => ts.isImportClause(specifier));
    let bindings: ts.NamedImportBindings | undefined = namespace;
    if (bindings === undefined && named.length > 0) {
      bindings = factory.createNamedImports(named);
    }
    clause = factory.createImportClause(modifier, fallback?.name, bindings);
  }
  return factory.createImportDeclaration(undefined, clause, source, importAttributes(attributes));
};

export const importSpecifierImported: O["importSpecifierImported"] = (node) =>
  node.propertyName ?? node.name;

export const importSpecifierLocal: O["importSpecifierLocal"] = (node) => node.name;

export const importSpecifierImportKind: O["importSpecifierImportKind"] = (node) => {
  if (node.isTypeOnly) {
    return "type";
  }
  return "value";
};

export const createImportSpecifier: O["createImportSpecifier"] = ({
  imported,
  local,
  importKind,
}) => {
  const name = localIdentifier(local);
  return factory.createImportSpecifier(importKind === "type", renamed(imported, name), name);
};

export const importDefaultSpecifierLocal: O["importDefaultSpecifierLocal"] = (node) => {
  if (node.name === undefined) {
    throw new UnrepresentableNode();
  }
  return node.name;
};

export const createImportDefaultSpecifier: O["createImportDefaultSpecifier"] = ({ local }) =>
  factory.createImportClause(undefined, localIdentifier(local), undefined);

export const importNamespaceSpecifierLocal: O["importNamespaceSpecifierLocal"] = (node) =>
  node.name;

export const createImportNamespaceSpecifier: O["createImportNamespaceSpecifier"] = ({ local }) =>
  factory.createNamespaceImport(localIdentifier(local));

export const importAttributeKey: O["importAttributeKey"] = (node) => node.name;

export const importAttributeValue: O["importAttributeValue"] = (node) => {
  if (!ts.isStringLiteral(node.value)) {
    throw new UnrepresentableNode();
  }
  return node.value;
};

export const createImportAttribute: O["createImportAttribute"] = ({ key, value }) =>
  factory.createImportAttribute(key, value);

const typeOnlyDeclaration = (node: ts.Node): boolean =>
  ts.isInterfaceDeclaration(node) ||
  ts.isTypeAliasDeclaration(node) ||
  has(node, SK.DeclareKeyword);

export const exportNamedDeclarationDeclaration: O["exportNamedDeclarationDeclaration"] = (node) => {
  if (ts.isExportDeclaration(node)) {
    return null;
  }
  return node;
};

export const exportNamedDeclarationSpecifiers: O["exportNamedDeclarationSpecifiers"] = (node) => {
  if (!ts.isExportDeclaration(node)) {
    return [];
  }
  const clause = node.exportClause;
  if (clause === undefined || !ts.isNamedExports(clause)) {
    return [];
  }
  return clause.elements;
};

export const exportNamedDeclarationSource: O["exportNamedDeclarationSource"] = (node) => {
  if (!ts.isExportDeclaration(node) || node.moduleSpecifier === undefined) {
    return null;
  }
  if (!ts.isStringLiteral(node.moduleSpecifier)) {
    throw new UnrepresentableNode();
  }
  return node.moduleSpecifier;
};

export const exportNamedDeclarationExportKind: O["exportNamedDeclarationExportKind"] = (node) => {
  if (ts.isExportDeclaration(node)) {
    if (node.isTypeOnly) {
      return "type";
    }
    return "value";
  }
  if (ts.isImportEqualsDeclaration(node)) {
    if (node.isTypeOnly) {
      return "type";
    }
    return "value";
  }
  if (typeOnlyDeclaration(node)) {
    return "type";
  }
  return "value";
};

export const exportNamedDeclarationAttributes: O["exportNamedDeclarationAttributes"] = (node) => {
  if (ts.isExportDeclaration(node)) {
    return node.attributes?.elements ?? [];
  }
  return [];
};

const withExport = <T extends ts.Node>(node: T, flags: { readonly default?: boolean }): T =>
  factory.replaceModifiers(
    node as unknown as ts.HasModifiers,
    (kept(node, { export: true, ...flags }) ?? []) as ts.Modifier[],
  ) as unknown as T;

export const createExportNamedDeclaration: O["createExportNamedDeclaration"] = ({
  declaration,
  specifiers,
  source,
  exportKind,
  attributes,
}) => {
  if (declaration !== null) {
    return withExport(declaration, {}) as TypeScript["ExportNamedDeclaration"];
  }
  return factory.createExportDeclaration(
    undefined,
    exportKind === "type",
    factory.createNamedExports(specifiers),
    source ?? undefined,
    importAttributes(attributes),
  );
};

export const exportDefaultDeclarationDeclaration: O["exportDefaultDeclarationDeclaration"] = (
  node,
) => {
  if (ts.isExportAssignment(node)) {
    return node.expression;
  }
  return node;
};

export const exportDefaultDeclarationExportKind: O["exportDefaultDeclarationExportKind"] = () =>
  "value";

export const createExportDefaultDeclaration: O["createExportDefaultDeclaration"] = ({
  declaration,
}) => {
  if (
    ts.isFunctionDeclaration(declaration) ||
    ts.isClassDeclaration(declaration) ||
    ts.isInterfaceDeclaration(declaration)
  ) {
    return withExport(declaration, { default: true });
  }
  return factory.createExportAssignment(undefined, false, declaration as ts.Expression);
};

export const exportAllDeclarationExported: O["exportAllDeclarationExported"] = (node) => {
  const clause = node.exportClause;
  if (clause === undefined || !ts.isNamespaceExport(clause)) {
    return null;
  }
  return clause.name;
};

export const exportAllDeclarationSource: O["exportAllDeclarationSource"] = (node) => {
  if (node.moduleSpecifier === undefined || !ts.isStringLiteral(node.moduleSpecifier)) {
    throw new UnrepresentableNode();
  }
  return node.moduleSpecifier;
};

export const exportAllDeclarationAttributes: O["exportAllDeclarationAttributes"] = (node) =>
  node.attributes?.elements ?? [];

export const exportAllDeclarationExportKind: O["exportAllDeclarationExportKind"] = (node) => {
  if (node.isTypeOnly) {
    return "type";
  }
  return "value";
};

export const createExportAllDeclaration: O["createExportAllDeclaration"] = ({
  exported,
  source,
  attributes,
  exportKind,
}) =>
  factory.createExportDeclaration(
    undefined,
    exportKind === "type",
    mapped(exported, (name) => factory.createNamespaceExport(name)),
    source,
    importAttributes(attributes),
  );

export const exportSpecifierLocal: O["exportSpecifierLocal"] = (node) =>
  node.propertyName ?? node.name;

export const exportSpecifierExported: O["exportSpecifierExported"] = (node) => node.name;

export const exportSpecifierExportKind: O["exportSpecifierExportKind"] = (node) => {
  if (node.isTypeOnly) {
    return "type";
  }
  return "value";
};

export const createExportSpecifier: O["createExportSpecifier"] = ({
  local,
  exported,
  exportKind,
}) => factory.createExportSpecifier(exportKind === "type", renamed(local, exported), exported);

export const tsExportAssignmentExpression: O["tsExportAssignmentExpression"] = (node) =>
  node.expression;

export const createTSExportAssignment: O["createTSExportAssignment"] = ({ expression }) =>
  factory.createExportAssignment(undefined, true, expression);

export const tsNamespaceExportDeclarationId: O["tsNamespaceExportDeclarationId"] = (node) =>
  node.name;

export const createTSNamespaceExportDeclaration: O["createTSNamespaceExportDeclaration"] = ({
  id,
}) => factory.createNamespaceExportDeclaration(id);

export const tsImportEqualsDeclarationId: O["tsImportEqualsDeclarationId"] = (node) => node.name;

export const tsImportEqualsDeclarationModuleReference: O["tsImportEqualsDeclarationModuleReference"] =
  (node) => node.moduleReference;

export const tsImportEqualsDeclarationImportKind: O["tsImportEqualsDeclarationImportKind"] = (
  node,
) => {
  if (node.isTypeOnly) {
    return "type";
  }
  return "value";
};

export const createTSImportEqualsDeclaration: O["createTSImportEqualsDeclaration"] = ({
  id,
  moduleReference,
  importKind,
}) =>
  factory.createImportEqualsDeclaration(
    undefined,
    importKind === "type",
    localIdentifier(id),
    moduleReference,
  );

export const tsExternalModuleReferenceExpression: O["tsExternalModuleReferenceExpression"] = (
  node,
) => {
  if (!ts.isStringLiteral(node.expression)) {
    throw new UnrepresentableNode();
  }
  return node.expression;
};

export const createTSExternalModuleReference: O["createTSExternalModuleReference"] = ({
  expression,
}) => factory.createExternalModuleReference(expression);
