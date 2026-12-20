import {
  accessorName,
  builderName,
  predicateName,
} from "../../packages/runtime/src/operation-names.ts";
import { declarations, printed } from "./declarations.ts";
import { Shapes } from "./shapes.ts";
import { UnsupportedForm } from "./unsupported.ts";
import { tag } from "./rules.ts";
import ts from "typescript";

const f = ts.factory;

type Mode = "read" | "build";

interface Field {
  readonly name: string;
  readonly type: ts.TypeNode;
  readonly optional: boolean;
}

interface Schema {
  readonly nodeNames: readonly string[];
  readonly leaves: ReadonlyMap<string, readonly (string | null)[]>;
  readonly tags: ReadonlyMap<string, readonly string[]>;
  readonly fields: ReadonlyMap<string, readonly Field[]>;
  readonly declared: ReadonlySet<string>;
}

const library = "L";

const indexed = (name: string): ts.TypeNode =>
  f.createIndexedAccessTypeNode(
    f.createTypeReferenceNode(library),
    f.createLiteralTypeNode(f.createStringLiteral(name)),
  );

const qualified = (name: string): ts.TypeNode =>
  f.createTypeReferenceNode(f.createQualifiedName(f.createIdentifier("ir"), name));

const readonlyArray = (element: ts.TypeNode): ts.TypeNode =>
  f.createTypeOperatorNode(ts.SyntaxKind.ReadonlyKeyword, f.createArrayTypeNode(element));

const exported = [f.createToken(ts.SyntaxKind.ExportKeyword)];

const questionToken = (optional: boolean): ts.QuestionToken | undefined => {
  if (optional) {
    return f.createToken(ts.SyntaxKind.QuestionToken);
  }
  return undefined;
};

const unionParts = (type: ts.TypeNode): readonly ts.TypeNode[] => {
  if (ts.isUnionTypeNode(type)) {
    return type.types;
  }
  return [type];
};

const readonlyModifier = [f.createToken(ts.SyntaxKind.ReadonlyKeyword)];

class Mapper {
  readonly #schema: Schema;
  readonly #owner: string;
  readonly #mode: Mode;

  constructor(schema: Schema, owner: string, mode: Mode) {
    this.#schema = schema;
    this.#owner = owner;
    this.#mode = mode;
  }

  #list(element: ts.TypeNode): ts.TypeNode {
    const mapped = this.type(element);
    if (this.#mode === "read") {
      return readonlyArray(mapped);
    }
    return f.createArrayTypeNode(mapped);
  }

  #modifiers(): readonly ts.Modifier[] | undefined {
    if (this.#mode === "read") {
      return readonlyModifier;
    }
    return undefined;
  }

  #reference(type: ts.TypeReferenceNode): ts.TypeNode {
    if (!ts.isIdentifier(type.typeName)) {
      throw new UnsupportedForm(this.#owner);
    }
    const name = type.typeName.text;
    const [argument, ...others] = type.typeArguments ?? [];
    if (argument !== undefined) {
      if (name !== "Array" || others.length > 0) {
        throw new UnsupportedForm(this.#owner);
      }
      return this.#list(argument);
    }
    if (this.#schema.nodeNames.includes(name)) {
      return indexed(name);
    }
    if (this.#schema.declared.has(name)) {
      return qualified(name);
    }
    if (name === "RegExp") {
      return f.createTypeReferenceNode(name);
    }
    throw new UnsupportedForm(this.#owner);
  }

  #members(members: ts.NodeArray<ts.TypeElement>): ts.TypeElement[] {
    return members.map((member) => {
      if (!ts.isPropertySignature(member) || !ts.isIdentifier(member.name) || !member.type) {
        throw new UnsupportedForm(this.#owner);
      }
      return f.createPropertySignature(
        this.#modifiers(),
        member.name.text,
        member.questionToken,
        this.type(member.type),
      );
    });
  }

  type(type: ts.TypeNode): ts.TypeNode {
    if (ts.isTypeReferenceNode(type)) {
      return this.#reference(type);
    }
    if (ts.isArrayTypeNode(type)) {
      return this.#list(type.elementType);
    }
    if (ts.isUnionTypeNode(type)) {
      return f.createUnionTypeNode(type.types.map((part) => this.type(part)));
    }
    if (ts.isTupleTypeNode(type)) {
      if (type.elements.length > 0) {
        throw new UnsupportedForm(this.#owner);
      }
      const tuple = f.createTupleTypeNode([]);
      if (this.#mode === "read") {
        return f.createTypeOperatorNode(ts.SyntaxKind.ReadonlyKeyword, tuple);
      }
      return tuple;
    }
    if (ts.isTypeLiteralNode(type)) {
      return f.createTypeLiteralNode(this.#members(type.members));
    }
    if (ts.isLiteralTypeNode(type)) {
      return type;
    }
    if (
      type.kind === ts.SyntaxKind.StringKeyword ||
      type.kind === ts.SyntaxKind.NumberKeyword ||
      type.kind === ts.SyntaxKind.BooleanKeyword ||
      type.kind === ts.SyntaxKind.BigIntKeyword ||
      type.kind === ts.SyntaxKind.SymbolKeyword
    ) {
      return f.createKeywordTypeNode(type.kind);
    }
    throw new UnsupportedForm(this.#owner);
  }
}

const interfaceFields = (name: string, declaration: ts.InterfaceDeclaration): Field[] =>
  declaration.members.flatMap((member) => {
    if (!ts.isPropertySignature(member) || !ts.isIdentifier(member.name) || !member.type) {
      throw new UnsupportedForm(name);
    }
    if (member.name.text === tag) {
      return [];
    }
    return [
      { name: member.name.text, optional: member.questionToken !== undefined, type: member.type },
    ];
  });

const statementSchema = (statements: readonly ts.Statement[]): Schema => {
  const shapes = new Shapes(statements);
  const nodeNames: string[] = [];
  const declared = new Set<string>();
  const leaves = new Map<string, readonly (string | null)[]>();
  for (const name of shapes.interfaces.keys()) {
    declared.add(name);
    if (shapes.tags.has(name)) {
      nodeNames.push(name);
      leaves.set(name, [name]);
    }
  }
  for (const name of shapes.aliases.keys()) {
    declared.add(name);
    const shape = shapes.alias(name);
    if (shape.nodes.size > 0) {
      nodeNames.push(name);
      const members: (string | null)[] = [...shape.nodes];
      if (shape.kinds.has("null")) {
        members.push(null);
      }
      leaves.set(name, members);
    }
  }
  const tags = new Map<string, string[]>();
  const fields = new Map<string, Field[]>();
  for (const [name, tagName] of shapes.tags) {
    tags.set(tagName, [...(tags.get(tagName) ?? []), name]);
    fields.set(name, interfaceFields(name, shapes.interfaces.get(name)!));
  }
  return { declared, fields, leaves, nodeNames, tags };
};

class Names {
  readonly #taken = new Set<string>();

  take(name: string): string {
    if (this.#taken.has(name)) {
      throw new UnsupportedForm(name);
    }
    this.#taken.add(name);
    return name;
  }
}

interface TagField {
  readonly name: string;
  readonly owners: readonly string[];
  readonly everywhere: boolean;
}

const tagFields = (schema: Schema, owners: readonly string[]): TagField[] => {
  const found = new Map<string, string[]>();
  for (const owner of owners) {
    for (const { name } of schema.fields.get(owner) ?? []) {
      found.set(name, [...(found.get(name) ?? []), owner]);
    }
  }
  return [...found].map(([name, having]) => ({
    everywhere: having.length === owners.length,
    name,
    owners: having,
  }));
};

const union = (types: readonly ts.TypeNode[]): ts.TypeNode => {
  const printer = ts.createPrinter();
  const empty = ts.createSourceFile("", "", ts.ScriptTarget.Latest);
  const seen = new Map<string, ts.TypeNode>();
  for (const type of types) {
    for (const part of unionParts(type)) {
      seen.set(printer.printNode(ts.EmitHint.Unspecified, part, empty), part);
    }
  }
  const [single, ...others] = seen.values();
  if (single !== undefined && others.length === 0) {
    return single;
  }
  return f.createUnionTypeNode([...seen.values()]);
};

const fieldType = (
  schema: Schema,
  owner: string,
  name: string,
  mode: Mode,
): { readonly type: ts.TypeNode; readonly optional: boolean } => {
  const field = schema.fields.get(owner)?.find((candidate) => candidate.name === name);
  if (field === undefined) {
    throw new UnsupportedForm(owner);
  }
  return { optional: field.optional, type: new Mapper(schema, owner, mode).type(field.type) };
};

const property = (name: string, type: ts.TypeNode): ts.TypeElement =>
  f.createPropertySignature(readonlyModifier, name, undefined, type);

const arrow = (
  parameters: readonly ts.ParameterDeclaration[],
  returned: ts.TypeNode,
): ts.FunctionTypeNode => f.createFunctionTypeNode(undefined, parameters, returned);

const parameter = (name: string, type?: ts.TypeNode): ts.ParameterDeclaration =>
  f.createParameterDeclaration(undefined, undefined, name, undefined, type);

const predicateType = (owners: readonly string[], map: (name: string) => ts.TypeNode) =>
  f.createTypePredicateNode(undefined, "value", union(owners.map(map)));

const undefinedType = f.createKeywordTypeNode(ts.SyntaxKind.UndefinedKeyword);

interface Member {
  readonly name: string;
  readonly signature: ts.TypeNode;
  readonly implementation: ts.Expression;
}

const tagged = (value: ts.Expression, tagName: string): ts.Expression =>
  f.createCallExpression(f.createIdentifier("tagged"), undefined, [
    value,
    f.createStringLiteral(tagName),
  ]);

const predicateMember = (names: Names, tagName: string, owners: readonly string[]): Member => {
  const name = names.take(predicateName(tagName));
  return {
    implementation: f.createArrowFunction(
      undefined,
      undefined,
      [parameter("value", f.createKeywordTypeNode(ts.SyntaxKind.UnknownKeyword))],
      predicateType(owners, qualified),
      undefined,
      tagged(f.createIdentifier("value"), tagName),
    ),
    name,
    signature: arrow(
      [parameter("value", f.createKeywordTypeNode(ts.SyntaxKind.UnknownKeyword))],
      predicateType(owners, indexed),
    ),
  };
};

const accessorMember = (
  schema: Schema,
  names: Names,
  tagName: string,
  owners: readonly string[],
  field: TagField,
): Member => {
  const name = names.take(accessorName(tagName, field.name));
  const types = field.owners.map((owner) => fieldType(schema, owner, field.name, "read"));
  const returned = [...types.map(({ type }) => type)];
  if (!field.everywhere || types.some(({ optional }) => optional)) {
    returned.push(undefinedType);
  }
  const node = f.createIdentifier("node");
  let body: ts.Expression = f.createPropertyAccessExpression(node, field.name);
  if (!field.everywhere) {
    body = f.createParenthesizedExpression(
      f.createConditionalExpression(
        f.createBinaryExpression(f.createStringLiteral(field.name), ts.SyntaxKind.InKeyword, node),
        undefined,
        body,
        undefined,
        f.createIdentifier("undefined"),
      ),
    );
  }
  return {
    implementation: f.createArrowFunction(
      undefined,
      undefined,
      [parameter("node")],
      undefined,
      undefined,
      body,
    ),
    name,
    signature: arrow([parameter("node", union(owners.map(indexed)))], union(returned)),
  };
};

const builderMember = (schema: Schema, names: Names, owner: string, tagName: string): Member => {
  const name = names.take(builderName(owner));
  const members = (schema.fields.get(owner) ?? []).map((field) => {
    const { type, optional } = fieldType(schema, owner, field.name, "build");
    return f.createPropertySignature(undefined, field.name, questionToken(optional), type);
  });
  const typeProperty = f.createPropertyAssignment(tag, f.createStringLiteral(tagName));
  if (members.length === 0) {
    return {
      implementation: f.createArrowFunction(
        undefined,
        undefined,
        [],
        undefined,
        undefined,
        f.createParenthesizedExpression(f.createObjectLiteralExpression([typeProperty])),
      ),
      name,
      signature: arrow([], indexed(owner)),
    };
  }
  return {
    implementation: f.createArrowFunction(
      undefined,
      undefined,
      [parameter("fields")],
      undefined,
      undefined,
      f.createParenthesizedExpression(
        f.createObjectLiteralExpression([
          typeProperty,
          f.createSpreadAssignment(f.createIdentifier("fields")),
        ]),
      ),
    ),
    name,
    signature: arrow([parameter("fields", f.createTypeLiteralNode(members))], indexed(owner)),
  };
};

const schemaMembers = (schema: Schema): Member[] => {
  const names = new Names();
  const members: Member[] = [];
  for (const [tagName, owners] of schema.tags) {
    members.push(predicateMember(names, tagName, owners));
    for (const field of tagFields(schema, owners)) {
      members.push(accessorMember(schema, names, tagName, owners, field));
    }
    for (const owner of owners) {
      members.push(builderMember(schema, names, owner, tagName));
    }
  }
  return members;
};

const typeParameter = f.createTypeParameterDeclaration(
  undefined,
  library,
  f.createTypeReferenceNode("Library"),
  f.createTypeReferenceNode("Abstract"),
);

const opaqueKey = "kind";

const opaque = (name: string | null): ts.TypeNode => {
  if (name === null) {
    return f.createLiteralTypeNode(f.createNull());
  }
  return f.createTypeReferenceNode("Opaque", [
    f.createLiteralTypeNode(f.createStringLiteral(name)),
  ]);
};

const opaqueDeclarations = (schema: Schema): ts.Statement[] => [
  f.createVariableStatement(
    [f.createToken(ts.SyntaxKind.DeclareKeyword)],
    f.createVariableDeclarationList(
      [
        f.createVariableDeclaration(
          opaqueKey,
          undefined,
          f.createTypeOperatorNode(
            ts.SyntaxKind.UniqueKeyword,
            f.createKeywordTypeNode(ts.SyntaxKind.SymbolKeyword),
          ),
        ),
      ],
      ts.NodeFlags.Const,
    ),
  ),
  f.createInterfaceDeclaration(
    exported,
    "Opaque",
    [
      f.createTypeParameterDeclaration(
        undefined,
        "K",
        f.createKeywordTypeNode(ts.SyntaxKind.StringKeyword),
      ),
    ],
    undefined,
    [
      f.createPropertySignature(
        readonlyModifier,
        f.createComputedPropertyName(f.createIdentifier(opaqueKey)),
        undefined,
        f.createTypeReferenceNode("K"),
      ),
    ],
  ),
  f.createInterfaceDeclaration(
    exported,
    "Abstract",
    undefined,
    [
      f.createHeritageClause(ts.SyntaxKind.ExtendsKeyword, [
        f.createExpressionWithTypeArguments(f.createIdentifier("Library"), undefined),
      ]),
    ],
    schema.nodeNames.map((name) =>
      property(name, union((schema.leaves.get(name) ?? []).map((leaf) => opaque(leaf)))),
    ),
  ),
  ...schema.nodeNames.map((name) =>
    f.createTypeAliasDeclaration(
      exported,
      name,
      undefined,
      f.createIndexedAccessTypeNode(
        f.createTypeReferenceNode("Abstract"),
        f.createLiteralTypeNode(f.createStringLiteral(name)),
      ),
    ),
  ),
];

const typeDeclarations = (schema: Schema, members: readonly Member[]): ts.Statement[] => [
  f.createImportDeclaration(
    undefined,
    f.createImportClause(true, undefined, f.createNamespaceImport(f.createIdentifier("ir"))),
    f.createStringLiteral("./node-types.ts"),
  ),
  f.createInterfaceDeclaration(
    exported,
    "Library",
    undefined,
    undefined,
    schema.nodeNames.map((name) =>
      property(name, f.createKeywordTypeNode(ts.SyntaxKind.UnknownKeyword)),
    ),
  ),
  f.createInterfaceDeclaration(
    exported,
    "Types",
    undefined,
    [
      f.createHeritageClause(ts.SyntaxKind.ExtendsKeyword, [
        f.createExpressionWithTypeArguments(f.createIdentifier("Library"), undefined),
      ]),
    ],
    schema.nodeNames.map((name) => property(name, qualified(name))),
  ),
  ...opaqueDeclarations(schema),
  ...[...schema.declared]
    .filter((name) => !schema.nodeNames.includes(name))
    .map((name) => f.createTypeAliasDeclaration(exported, name, undefined, qualified(name))),
  f.createInterfaceDeclaration(
    exported,
    "Operations",
    [typeParameter],
    undefined,
    members.map(({ name, signature }) => property(name, signature)),
  ),
];

const implementations = (members: readonly Member[]): ts.Statement[] => [
  f.createImportDeclaration(
    undefined,
    f.createImportClause(
      true,
      undefined,
      f.createNamedImports([
        f.createImportSpecifier(false, undefined, f.createIdentifier("Operations")),
        f.createImportSpecifier(false, undefined, f.createIdentifier("Types")),
        f.createImportSpecifier(false, f.createIdentifier("estree"), f.createIdentifier("ir")),
      ]),
    ),
    f.createStringLiteral("@misskey-dev/tsa-runtime"),
  ),
  f.createImportDeclaration(
    undefined,
    f.createImportClause(
      false,
      undefined,
      f.createNamedImports([
        f.createImportSpecifier(false, undefined, f.createIdentifier("tagged")),
      ]),
    ),
    f.createStringLiteral("../tagged.ts"),
  ),
  ...members.map(({ name, implementation }) =>
    f.createVariableStatement(
      exported,
      f.createVariableDeclarationList(
        [
          f.createVariableDeclaration(
            name,
            undefined,
            f.createIndexedAccessTypeNode(
              f.createTypeReferenceNode("Operations", [f.createTypeReferenceNode("Types")]),
              f.createLiteralTypeNode(f.createStringLiteral(name)),
            ),
            implementation,
          ),
        ],
        ts.NodeFlags.Const,
      ),
    ),
  ),
];

const concreteNames = (statements: readonly ts.Statement[]): ts.Statement[] => [
  f.createImportDeclaration(
    undefined,
    f.createImportClause(
      true,
      undefined,
      f.createNamedImports([
        f.createImportSpecifier(false, undefined, f.createIdentifier("estree")),
      ]),
    ),
    f.createStringLiteral("@misskey-dev/tsa-runtime"),
  ),
  ...statements.flatMap((statement) => {
    if (!ts.isInterfaceDeclaration(statement) && !ts.isTypeAliasDeclaration(statement)) {
      return [];
    }
    const name = statement.name.text;
    return [
      f.createTypeAliasDeclaration(
        exported,
        name,
        undefined,
        f.createTypeReferenceNode(f.createQualifiedName(f.createIdentifier("estree"), name)),
      ),
    ];
  }),
];

export const operations = async (): Promise<{
  readonly types: string;
  readonly oxc: string;
  readonly names: string;
}> => {
  const statements = await declarations();
  const schema = statementSchema(statements);
  const members = schemaMembers(schema);
  return {
    names: await printed("types.ts", concreteNames(statements)),
    oxc: await printed("operations.ts", implementations(members)),
    types: await printed("operations.ts", typeDeclarations(schema, members)),
  };
};
