import {
  accessorName,
  declares,
  type estree,
  kindFields,
  kindTag,
  kindsField,
  literalOwners,
  nameMembers,
} from "@misskey-dev/tsa-runtime";
import {
  callExpression,
  identifierReference,
  staticMemberExpression,
  stringLiteral,
  tsArrayType,
  tsAsExpression,
  tsIndexedAccessType,
  tsLiteralType,
  tsNullKeyword,
  tsTypeOperator,
  tsUnionType,
} from "./factory.ts";

export interface Read {
  readonly code: estree.Expression;
  readonly next: string | null;
}

export interface Reads {
  readonly key: (goals: readonly string[]) => string | null;
  readonly table: ReadonlyMap<string, Readonly<Record<string, Read>>>;
}

const sameSet = (left: ReadonlySet<string>, right: ReadonlySet<string>): boolean =>
  left.size === right.size && [...left].every((member) => right.has(member));

export const reads = (
  prefix: string,
  type: (name: string) => estree.TSType,
  estreeType: (kind: string) => estree.TSType,
): Reads => {
  const table = new Map<string, Record<string, Read>>();
  const runtime = identifierReference(`${prefix}runtime`);
  const subject = identifierReference(`${prefix}subject`);
  const union = (members: readonly estree.TSType[]): estree.TSType => {
    const [single] = members;
    if (single === undefined || members.length > 1) {
      return tsUnionType(members);
    }
    return single;
  };
  const fieldType = (names: readonly string[], nullable: boolean, list: boolean): estree.TSType => {
    const members = names.map((name) => type(name));
    if (nullable) {
      members.push(tsNullKeyword());
    }
    const single = union(members);
    if (list) {
      return tsTypeOperator("readonly", tsArrayType(single));
    }
    return single;
  };
  const valueType = (kinds: readonly string[], field: string): estree.TSType =>
    union(
      kinds.map((kind) =>
        tsIndexedAccessType(estreeType(kind), tsLiteralType(stringLiteral(field))),
      ),
    );
  const kindsKey = (kinds: readonly string[]): string | null => {
    const sorted = [...new Set(kinds)].toSorted();
    const tags = new Set(sorted.map((kind) => kindTag(kind)));
    const [first] = sorted;
    const [tag] = tags;
    if (first === undefined || tag === undefined || tags.size > 1) {
      return null;
    }
    const name = sorted.join("|");
    if (table.has(name)) {
      return name;
    }
    const fields: Record<string, Read> = {};
    table.set(name, fields);
    for (const field of kindFields(first)) {
      if (sorted.every((kind) => declares(kind, field))) {
        const owners = literalOwners(tag).filter((owner) => declares(owner, field));
        const precise = kindsField(sorted, field);
        const wide = kindsField(owners, field);
        let code: estree.Expression = callExpression(
          staticMemberExpression(runtime, accessorName(tag, field)),
          [subject],
        );
        if (precise.names.length > 0) {
          if (!sameSet(precise.slot, wide.slot) || precise.nullable !== wide.nullable) {
            code = tsAsExpression(code, fieldType(precise.names, precise.nullable, precise.list));
          }
        } else if (!sameSet(precise.values, wide.values)) {
          code = tsAsExpression(code, valueType(sorted, field));
        }
        let next: string | null = null;
        if (!precise.list) {
          next = kindsKey([...precise.slot]);
        }
        fields[field] = { code, next };
      }
    }
    return name;
  };
  return { key: (goals) => kindsKey(nameMembers(goals)), table };
};
