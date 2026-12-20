import { dirname, join } from "node:path";
import { positionFields, positions, tag } from "./rules.ts";
import { UnsupportedForm } from "./unsupported.ts";
import { createRequire } from "node:module";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const source = "@oxc-project/types";

export const sourcePath = async (): Promise<string> => {
  const manifestPath = createRequire(import.meta.url).resolve(`${source}/package.json`);
  const manifest: unknown = JSON.parse(await readFile(manifestPath, "utf8"));
  if (
    typeof manifest !== "object" ||
    manifest === null ||
    !("types" in manifest) ||
    typeof manifest.types !== "string"
  ) {
    throw new UnsupportedForm("package.json");
  }
  return join(dirname(manifestPath), manifest.types);
};

export const isExported = (node: ts.InterfaceDeclaration | ts.TypeAliasDeclaration): boolean =>
  node.modifiers?.length === 1 && node.modifiers[0]?.kind === ts.SyntaxKind.ExportKeyword;

export const bases = (file: ts.SourceFile): ReadonlySet<string> => {
  const names = new Set<string>();
  for (const statement of file.statements) {
    if (ts.isInterfaceDeclaration(statement)) {
      for (const clause of statement.heritageClauses ?? []) {
        const [base, ...others] = clause.types;
        if (
          clause.token !== ts.SyntaxKind.ExtendsKeyword ||
          !base ||
          others.length > 0 ||
          base.typeArguments ||
          !ts.isIdentifier(base.expression)
        ) {
          throw new UnsupportedForm(statement.name.text);
        }
        names.add(base.expression.text);
      }
    }
  }
  for (const statement of file.statements) {
    if (ts.isInterfaceDeclaration(statement) && names.has(statement.name.text)) {
      if (statement.heritageClauses) {
        throw new UnsupportedForm(statement.name.text);
      }
      for (const member of statement.members) {
        if (
          !ts.isPropertySignature(member) ||
          !ts.isIdentifier(member.name) ||
          !positionFields.has(member.name.text)
        ) {
          throw new UnsupportedForm(statement.name.text);
        }
      }
    }
  }
  return names;
};

const stringUnion = (type: ts.TypeNode): readonly string[] | undefined => {
  if (!ts.isUnionTypeNode(type)) {
    return undefined;
  }
  const values: string[] = [];
  for (const member of type.types) {
    if (!ts.isLiteralTypeNode(member) || !ts.isStringLiteral(member.literal)) {
      return undefined;
    }
    values.push(member.literal.text);
  }
  return values;
};

const tagValues = (
  type: ts.TypeNode,
  aliases: ReadonlyMap<string, ts.TypeNode>,
): readonly string[] | undefined => {
  if (!ts.isTypeReferenceNode(type) || !ts.isIdentifier(type.typeName)) {
    return stringUnion(type);
  }
  const resolved = aliases.get(type.typeName.text);
  if (resolved === undefined) {
    return undefined;
  }
  return stringUnion(resolved);
};

export const splits = (file: ts.SourceFile): ReadonlyMap<string, readonly string[]> => {
  const aliases = new Map<string, ts.TypeNode>();
  for (const statement of file.statements) {
    if (ts.isTypeAliasDeclaration(statement)) {
      aliases.set(statement.name.text, statement.type);
    }
  }
  const found = new Map<string, readonly string[]>();
  for (const statement of file.statements) {
    if (ts.isInterfaceDeclaration(statement)) {
      const member = statement.members.find(
        (candidate) =>
          ts.isPropertySignature(candidate) &&
          ts.isIdentifier(candidate.name) &&
          candidate.name.text === tag,
      );
      if (member !== undefined && ts.isPropertySignature(member) && member.type) {
        const values = tagValues(member.type, aliases);
        if (values !== undefined) {
          found.set(statement.name.text, values);
        }
      }
    }
  }
  if (found.size !== positions.size || [...found.keys()].some((name) => !positions.has(name))) {
    throw new UnsupportedForm(tag);
  }
  for (const [name, values] of found) {
    const placed = new Set([...positions.get(name)!.values()].flat());
    if (
      values.some((value) => !placed.has(value)) ||
      [...placed].some((value) => !values.includes(value))
    ) {
      throw new UnsupportedForm(name);
    }
  }
  return found;
};
