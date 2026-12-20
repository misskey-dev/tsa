import { Defect } from "../../packages/runtime/src/error.ts";
import ts from "typescript";

export class UnsupportedForm extends Error {
  constructor(subject: string) {
    super(`'${subject}' in @oxc-project/types has a form the generator does not handle.`);
    this.name = "UnsupportedForm";
  }
}

export const declarationName = (node: ts.Node): string => {
  for (let current: ts.Node | undefined = node; current !== undefined; current = current.parent) {
    if (ts.isInterfaceDeclaration(current) || ts.isTypeAliasDeclaration(current)) {
      return current.name.text;
    }
  }
  throw new Defect();
};

const syntaxKindNames = new Map<number, string>();

for (const [name, kind] of Object.entries(ts.SyntaxKind)) {
  if (typeof kind === "number" && !syntaxKindNames.has(kind)) {
    syntaxKindNames.set(kind, name);
  }
}

export const syntaxKindName = (kind: ts.SyntaxKind): string => {
  const name = syntaxKindNames.get(kind);
  if (name === undefined) {
    throw new Defect();
  }
  return name;
};
