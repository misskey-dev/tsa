import { UnsupportedForm, syntaxKindName } from "./unsupported.ts";
import { bases, isExported, sourcePath, splits } from "./source.ts";
import { jsOnly, omittedWhenAbsent, widenings } from "./rules.ts";
import { Copier } from "./copier.ts";
import { Defect } from "../../packages/runtime/src/error.ts";
import { format } from "oxfmt";
import { readFile } from "node:fs/promises";
import ts from "typescript";

const f = ts.factory;

const addUnique = (found: Set<string>, name: string): void => {
  if (found.has(name)) {
    throw new UnsupportedForm(name);
  }
  found.add(name);
};

const interfaceDeclarations = (
  statement: ts.InterfaceDeclaration,
  split: ReadonlyMap<string, readonly string[]>,
  copier: Copier,
  found: Set<string>,
): ts.Statement[] =>
  (split.get(statement.name.text) ?? [undefined]).map((value) => {
    const declared = value ?? statement.name.text;
    addUnique(found, declared);
    return f.createInterfaceDeclaration(
      [f.createToken(ts.SyntaxKind.ExportKeyword)],
      declared,
      undefined,
      undefined,
      copier.members(statement.members, declared, value),
    );
  });

const aliasDeclaration = (
  statement: ts.TypeAliasDeclaration,
  copier: Copier,
  found: Set<string>,
): ts.Statement => {
  addUnique(found, statement.name.text);
  return f.createTypeAliasDeclaration(
    [f.createToken(ts.SyntaxKind.ExportKeyword)],
    statement.name.text,
    undefined,
    copier.type(statement.type, statement.name.text),
  );
};

const copiedStatements = (
  file: ts.SourceFile,
): {
  readonly statements: ts.Statement[];
  readonly found: ReadonlySet<string>;
  readonly copier: Copier;
} => {
  const dropped = bases(file);
  const split = splits(file);
  for (const name of split.keys()) {
    if (dropped.has(name)) {
      throw new UnsupportedForm(name);
    }
  }
  const copier = new Copier(dropped, split);
  const statements: ts.Statement[] = [];
  const found = new Set<string>();
  for (const statement of file.statements) {
    if (!ts.isInterfaceDeclaration(statement) && !ts.isTypeAliasDeclaration(statement)) {
      throw new UnsupportedForm(syntaxKindName(statement.kind));
    }
    if (!isExported(statement) || statement.typeParameters) {
      throw new UnsupportedForm(statement.name.text);
    }
    if (ts.isTypeAliasDeclaration(statement)) {
      statements.push(aliasDeclaration(statement, copier, found));
    } else if (!dropped.has(statement.name.text)) {
      statements.push(...interfaceDeclarations(statement, split, copier, found));
    }
  }
  return { copier, found, statements };
};

export const declarations = async (): Promise<ts.Statement[]> => {
  const path = await sourcePath();
  const file = ts.createSourceFile(
    path,
    await readFile(path, "utf8"),
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.TS,
  );
  const { statements, found, copier } = copiedStatements(file);
  for (const name of [...widenings.keys(), ...omittedWhenAbsent.keys(), ...jsOnly.keys()]) {
    if (!found.has(name)) {
      throw new UnsupportedForm(name);
    }
  }
  const [unplaced] = copier.unplaced;
  if (unplaced !== undefined) {
    throw new UnsupportedForm(unplaced);
  }
  return statements;
};

export const printed = async (
  name: string,
  statements: readonly ts.Statement[],
): Promise<string> => {
  const empty = ts.createSourceFile(name, "", ts.ScriptTarget.Latest, false, ts.ScriptKind.TS);
  const text = ts
    .createPrinter({ newLine: ts.NewLineKind.LineFeed })
    .printFile(f.updateSourceFile(empty, statements));
  const formatted = await format(name, text);
  if (formatted.errors.length > 0) {
    throw new Defect();
  }
  return formatted.code;
};
