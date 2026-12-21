import { type Shape, Shapes, emptyShape, merge } from "./shapes.ts";
import { declarations, printed } from "./declarations.ts";
import { omittedWhenAbsent, tag } from "./rules.ts";
import { UnsupportedForm } from "./unsupported.ts";
import ts from "typescript";

const f = ts.factory;

type Entry = [string, ts.Expression];

const literal = (value: string | number | boolean | null): ts.Expression => {
  if (value === null) {
    return f.createNull();
  }
  if (typeof value === "string") {
    return f.createStringLiteral(value);
  }
  if (typeof value === "number") {
    return f.createNumericLiteral(value);
  }
  if (value) {
    return f.createTrue();
  }
  return f.createFalse();
};

const list = (values: Iterable<string | number | boolean | null>): ts.ArrayLiteralExpression =>
  f.createArrayLiteralExpression([...values].map((value) => literal(value)));

const record = (entries: Iterable<readonly [string, ts.Expression]>): ts.ObjectLiteralExpression =>
  f.createObjectLiteralExpression(
    [...entries].map(([name, value]) => f.createPropertyAssignment(name, value)),
    true,
  );

const nullableList = (type: ts.TypeNode): boolean => {
  if (!ts.isUnionTypeNode(type)) {
    return false;
  }
  const nullable = type.types.some(
    (part) => ts.isLiteralTypeNode(part) && part.literal.kind === ts.SyntaxKind.NullKeyword,
  );
  const listed = type.types.some(
    (part) =>
      ts.isArrayTypeNode(part) ||
      ts.isTupleTypeNode(part) ||
      (ts.isTypeReferenceNode(part) &&
        ts.isIdentifier(part.typeName) &&
        part.typeName.text === "Array"),
  );
  return nullable && listed;
};

const fieldShapes = (
  shapes: Shapes,
  name: string,
  declaration: ts.InterfaceDeclaration,
  expand: boolean,
): Map<string, Shape> => {
  const fields = new Map<string, Shape>();
  for (const member of declaration.members) {
    if (!ts.isPropertySignature(member) || !ts.isIdentifier(member.name) || !member.type) {
      throw new UnsupportedForm(name);
    }
    if (member.name.text !== tag) {
      if (nullableList(member.type)) {
        throw new UnsupportedForm(name);
      }
      fields.set(member.name.text, shapes.of(member.type, name, expand));
    }
  }
  return fields;
};

const listed = (type: ts.TypeNode): boolean =>
  ts.isArrayTypeNode(type) ||
  ts.isTupleTypeNode(type) ||
  (ts.isTypeReferenceNode(type) &&
    ts.isIdentifier(type.typeName) &&
    type.typeName.text === "Array");

const listFields = (declaration: ts.InterfaceDeclaration): ReadonlySet<string> =>
  new Set(
    declaration.members.flatMap((member) => {
      if (
        ts.isPropertySignature(member) &&
        ts.isIdentifier(member.name) &&
        member.type !== undefined &&
        listed(member.type)
      ) {
        return [member.name.text];
      }
      return [];
    }),
  );

const interfaceNodes = (shapes: Shapes, name: string): string[] => {
  if (shapes.tags.has(name)) {
    return [name];
  }
  return [];
};

const nullKind = (shape: Shape): null[] => {
  if (shape.kinds.has("null")) {
    return [null];
  }
  return [];
};

const nameEntries = (shapes: Shapes): Entry[] => {
  const names: Entry[] = [];
  for (const name of shapes.interfaces.keys()) {
    names.push([name, list(interfaceNodes(shapes, name))]);
  }
  for (const name of shapes.aliases.keys()) {
    const shape = shapes.alias(name);
    if (shape.nodes.size === 0) {
      names.push([name, list([])]);
    } else {
      if (shape.values.size > 0 || [...shape.kinds].some((kind) => kind !== "null")) {
        throw new UnsupportedForm(name);
      }
      names.push([name, list([...shape.nodes, ...nullKind(shape)])]);
    }
  }
  return names;
};

const overlaidFields = (
  shapes: Shapes,
  name: string,
  declaration: ts.InterfaceDeclaration,
): { readonly written: Map<string, Shape>; readonly expanded: Map<string, Shape> } => {
  const written = fieldShapes(shapes, name, declaration, false);
  const expanded = fieldShapes(shapes, name, declaration, true);
  for (const [field, overlay] of shapes.overlays.get(name) ?? []) {
    const own = written.get(field) ?? emptyShape();
    merge(own, overlay);
    written.set(field, own);
    const all = expanded.get(field) ?? emptyShape();
    for (const node of overlay.nodes) {
      for (const member of shapes.of(f.createTypeReferenceNode(node), name, true).nodes) {
        all.nodes.add(member);
      }
    }
    expanded.set(field, all);
  }
  return { expanded, written };
};

const addAmbiguous = (shapes: Shapes, nodes: Iterable<string>, ambiguous: Set<string>): void => {
  const byTag = new Map<string, string[]>();
  for (const node of nodes) {
    const value = shapes.tags.get(node)!;
    byTag.set(value, [...(byTag.get(value) ?? []), node]);
  }
  for (const group of byTag.values()) {
    if (group.length > 1) {
      for (const node of group) {
        ambiguous.add(node);
      }
    }
  }
};

const fieldEntries = (
  shapes: Shapes,
  name: string,
  declaration: ts.InterfaceDeclaration,
  ambiguous: Set<string>,
): Entry[] => {
  const { written, expanded } = overlaidFields(shapes, name, declaration);
  const lists = listFields(declaration);
  const fields: Entry[] = [];
  for (const [field, shape] of written) {
    addAmbiguous(shapes, expanded.get(field)!.nodes, ambiguous);
    const entries: Entry[] = [
      ["nodes", list(shape.nodes)],
      ["values", list(shape.values)],
      ["kinds", list(shape.kinds)],
    ];
    if (omittedWhenAbsent.get(name)?.has(field)) {
      entries.push(["omittable", f.createTrue()]);
    }
    if (lists.has(field)) {
      entries.push(["list", f.createTrue()]);
    }
    fields.push([field, record(entries)]);
  }
  return fields;
};

const kindsConstant = (names: readonly Entry[], interfaces: readonly Entry[]): ts.Statement =>
  f.createVariableStatement(
    [f.createToken(ts.SyntaxKind.ExportKeyword)],
    f.createVariableDeclarationList(
      [
        f.createVariableDeclaration(
          "nodeKinds",
          undefined,
          undefined,
          f.createAsExpression(
            record([
              ["names", record(names)],
              ["interfaces", record(interfaces)],
            ]),
            f.createTypeReferenceNode("const"),
          ),
        ),
      ],
      ts.NodeFlags.Const,
    ),
  );

const unionOrNever = (members: readonly ts.TypeNode[]): ts.TypeNode => {
  if (members.length === 0) {
    return f.createKeywordTypeNode(ts.SyntaxKind.NeverKeyword);
  }
  return f.createUnionTypeNode(members);
};

const ambiguousAlias = (ambiguous: ReadonlySet<string>): ts.Statement => {
  const members = [...ambiguous].map((name) =>
    f.createLiteralTypeNode(f.createStringLiteral(name)),
  );
  return f.createTypeAliasDeclaration(
    [f.createToken(ts.SyntaxKind.ExportKeyword)],
    "Ambiguous",
    undefined,
    unionOrNever(members),
  );
};

export const nodeKinds = async (): Promise<string> => {
  const shapes = new Shapes(await declarations());
  for (const name of shapes.aliases.keys()) {
    shapes.alias(name);
  }
  for (const [name, declaration] of shapes.interfaces) {
    fieldShapes(shapes, name, declaration, true);
  }
  const names = nameEntries(shapes);
  const interfaces: Entry[] = [];
  const ambiguous = new Set<string>();
  for (const [name, declaration] of shapes.interfaces) {
    const tagged = shapes.tags.get(name);
    if (tagged !== undefined) {
      const fields = fieldEntries(shapes, name, declaration, ambiguous);
      interfaces.push([
        name,
        record([
          [tag, f.createStringLiteral(tagged)],
          ["fields", record(fields)],
        ]),
      ]);
    }
  }
  return printed("node-kinds.ts", [kindsConstant(names, interfaces), ambiguousAlias(ambiguous)]);
};
