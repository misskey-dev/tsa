import type { CaptureHole, Code, LabelledHole, Site, ValueHole } from "./site.ts";
import {
  Defect,
  accessorName,
  builderName,
  declaredByAll,
  declares,
  type estree,
  kindTag,
  kindsField,
  literalOwners,
  namedShape,
  patternKinds,
  positional,
  predicateName,
  standsOutside,
} from "@misskey-dev/tsa-runtime";
import type { Hole, Json, JsonObject, Node, Span } from "./parser.ts";
import {
  arrayExpression,
  arrowFunctionExpression,
  bigIntLiteral,
  binaryExpression,
  bindingIdentifier,
  booleanLiteral,
  callExpression,
  computedMemberExpression,
  identifierReference,
  logicalExpression,
  newExpression,
  nullLiteral,
  numericLiteral,
  objectExpression,
  objectProperty,
  regExpLiteral,
  spreadElement,
  staticMemberExpression,
  stringLiteral,
  tsArrayType,
  tsAsExpression,
  tsNonNullExpression,
  tsNumberKeyword,
  tsRestType,
  tsSatisfiesExpression,
  tsStringKeyword,
  tsSymbolKeyword,
  tsTupleType,
  tsTypeOperator,
  tsUnionType,
  tsUnknownKeyword,
  unaryExpression,
} from "./factory.ts";

type Shape = "identifier" | "number" | "string" | "template";

type Known = ReadonlySet<string> | undefined;

interface Goal {
  readonly list: boolean;
  readonly name: string;
  readonly range: Span;
}

interface Position {
  readonly goal: Goal | undefined;
  readonly listed: boolean;
  readonly paired: boolean;
  readonly tagged: boolean;
  readonly names: readonly string[];
  readonly slot: ReadonlySet<string> | undefined;
}

interface Place {
  readonly goal: string | undefined;
  readonly key: string | undefined;
  readonly outer: Node | undefined;
  readonly parent: Node | undefined;
  readonly slot: ReadonlySet<string> | undefined;
}

interface Occurrence {
  readonly path: readonly Node[];
  readonly slot: ReadonlySet<string> | undefined;
}

const positions = new Set(["end", "loc", "parent", "range", "start"]);

const compared = new Set([...positions, "raw", "type"]);

const setLimit = 4;

const pairedLists = new Map([
  ["TemplateLiteral", "expressions"],
  ["TSTemplateLiteralType", "types"],
]);

const paired = (node: Node, key: string): boolean => pairedLists.get(node.type) === key;

const groupings: ReadonlyMap<string, string> = new Map([
  ["ParenthesizedExpression", "expression"],
  ["TSParenthesizedType", "typeAnnotation"],
]);

const terminalShapes = new Map<string, Shape>([
  ["BindingIdentifier", "identifier"],
  ["IdentifierName", "identifier"],
  ["IdentifierReference", "identifier"],
  ["LabelIdentifier", "identifier"],
  ["NumericLiteral", "number"],
  ["StringLiteral", "string"],
  ["TemplateLiteral", "template"],
]);

const contentTags = new Map<Shape, string>([
  ["identifier", "Identifier"],
  ["number", "Literal"],
  ["string", "Literal"],
]);

const listed = new Set<string>(["Rest", "Spread", "SpreadCapture"]);

const placeholders = new Map<Shape, Node>([
  [
    "identifier",
    {
      decorators: [],
      end: 0,
      name: "",
      optional: false,
      start: 0,
      type: "Identifier",
      typeAnnotation: null,
    },
  ],
  ["number", { end: 0, raw: null, start: 0, type: "Literal", value: 0 }],
  ["string", { end: 0, raw: null, start: 0, type: "Literal", value: "" }],
]);

const isObject = (value: Json | undefined): value is JsonObject =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const isNode = (value: Json | undefined): value is Node =>
  isObject(value) && typeof value.type === "string";

const isLabelled = (hole: Hole): hole is LabelledHole =>
  hole.kind === "Wildcard" && hole.label !== null;

const same = (left: estree.Expression, right: estree.Expression): estree.Expression =>
  binaryExpression(left, "===", right);

const differ = (left: estree.Expression, right: estree.Expression): estree.Expression =>
  binaryExpression(left, "!==", right);

const absent = (value: estree.Expression): estree.Expression =>
  binaryExpression(value, "==", nullLiteral());

const present = (value: estree.Expression): estree.Expression =>
  binaryExpression(value, "!=", nullLiteral());

const missing = (value: estree.Expression): estree.Expression =>
  same(value, identifierReference("undefined"));

const not = (value: estree.Expression): estree.Expression => unaryExpression("!", value);

const and = (parts: readonly estree.Expression[]): estree.Expression => {
  const [first, ...others] = parts;
  if (first === undefined) {
    return booleanLiteral(true);
  }
  return others.reduce((left, right) => logicalExpression(left, "&&", right), first);
};

const or = (parts: readonly estree.Expression[]): estree.Expression => {
  const [first, ...others] = parts;
  if (first === undefined) {
    return booleanLiteral(false);
  }
  return others.reduce((left, right) => logicalExpression(left, "||", right), first);
};

const member = (object: estree.Expression, name: string): estree.Expression =>
  staticMemberExpression(object, name);

const at = (list: estree.Expression, index: number): estree.Expression =>
  tsNonNullExpression(computedMemberExpression(list, numericLiteral(index)));

const typeIs = (value: estree.Expression, name: string): estree.Expression =>
  same(unaryExpression("typeof", value), stringLiteral(name));

const literal = (value: Json): estree.Expression => {
  if (value === null) {
    return nullLiteral();
  }
  if (typeof value === "boolean") {
    return booleanLiteral(value);
  }
  if (typeof value === "number") {
    return numericLiteral(value);
  }
  if (typeof value === "string") {
    return stringLiteral(value);
  }
  if (typeof value === "bigint") {
    return bigIntLiteral(String(value));
  }
  throw new Defect();
};

const lowerFirst = (name: string): string => `${name.slice(0, 1).toLowerCase()}${name.slice(1)}`;

const contentKey = (shape: Shape): string => {
  if (shape === "identifier") {
    return "name";
  }
  return "value";
};

const contentTag = (shape: Shape): string => {
  const tag = contentTags.get(shape);
  if (tag === undefined) {
    throw new Defect();
  }
  return tag;
};

const emitter = (site: Site, code: Code) => {
  const spanText = (span: Span): string => site.text.slice(span.start, span.end);
  const annotated = (hole: Hole): Goal | undefined => {
    const annotation = hole.typeAnnotation;
    if (annotation === null) {
      return undefined;
    }
    let reference: Json | undefined = annotation;
    let list = false;
    if (annotation.type === "TSArrayType") {
      reference = annotation.elementType;
      list = true;
    }
    if (
      isNode(reference) &&
      reference.type === "TSTypeReference" &&
      reference.typeArguments === null
    ) {
      const { typeName } = reference;
      if (isNode(typeName) && typeof typeName.name === "string") {
        return { list, name: typeName.name, range: typeName };
      }
    }
    return code.fail(annotation, "HoleTypeForm", spanText(annotation));
  };
  const runtime = (name: string, argumentList: readonly estree.Expression[]): estree.Expression =>
    callExpression(member(code.runtime(), name), argumentList);
  const union = (names: readonly string[]): estree.TSType => {
    const [single, ...others] = names;
    if (single === undefined) {
      throw new Defect();
    }
    if (others.length === 0) {
      return code.type(single);
    }
    return tsUnionType(names.map((name) => code.type(name)));
  };
  const is = (tag: string, value: estree.Expression): estree.Expression =>
    runtime(predicateName(tag), [value]);
  const read = (
    value: estree.Expression,
    tag: string,
    key: string,
    known: Known,
  ): estree.Expression => {
    const owners = literalOwners(tag);
    if (!owners.some((owner) => declares(owner, key))) {
      throw new Defect();
    }
    let kinds = owners;
    if (known !== undefined && owners.some((owner) => known.has(owner))) {
      kinds = owners.filter((owner) => known.has(owner));
    }
    return runtime(accessorName(tag, key), [tsAsExpression(value, union(kinds))]);
  };
  const asTemplate = (value: estree.Expression): estree.Expression =>
    tsAsExpression(value, code.type("TemplateLiteral"));
  const listType = (type: estree.TSType): estree.TSType =>
    tsTypeOperator("readonly", tsArrayType(type));
  const partsType = (): estree.TSType =>
    tsTypeOperator(
      "readonly",
      tsTupleType([
        tsStringKeyword(),
        tsRestType(
          tsArrayType(
            tsTypeOperator("readonly", tsTupleType([code.type("Expression"), tsStringKeyword()])),
          ),
        ),
      ]),
    );
  const captureType = (names: readonly string[], range: Span): estree.TSType => {
    if (names.length === 0) {
      return code.fail(range, "CaptureType", spanText(range));
    }
    return union(names);
  };
  const content = (value: estree.Expression, shape: Shape, known: Known): estree.Expression => {
    if (shape === "template") {
      return runtime("parts", [asTemplate(value)]);
    }
    return read(value, contentTag(shape), contentKey(shape), known);
  };
  const contentType = (shape: Shape): estree.TSType => {
    if (shape === "template") {
      return partsType();
    }
    if (shape === "number") {
      return tsNumberKeyword();
    }
    return tsStringKeyword();
  };
  const spelled = (value: estree.Expression, shape: Shape): estree.Expression => {
    if (shape === "template") {
      return value;
    }
    return tsSatisfiesExpression(value, contentType(shape));
  };
  const identity = (hole: LabelledHole, shape: Shape): estree.Expression => {
    if (shape !== "identifier") {
      return code.fail(hole, "TypedHoleMismatch", spanText(hole));
    }
    return tsSatisfiesExpression(code.value(hole), tsSymbolKeyword());
  };
  const contentChecks = (
    value: estree.Expression,
    shape: Shape,
    known: Known,
  ): readonly estree.Expression[] => {
    if (shape === "template") {
      return [runtime("cooked", [asTemplate(value)])];
    }
    if (shape === "identifier") {
      return [typeIs(content(value, shape, known), "string")];
    }
    return [];
  };
  const captured = (value: estree.Expression, shape: Shape, known: Known): estree.Expression => {
    if (shape === "template") {
      return content(value, shape, known);
    }
    return tsAsExpression(content(value, shape, known), contentType(shape));
  };

  const privateName = (value: estree.Expression): estree.Expression =>
    is("PrivateIdentifier", value);
  const discriminators = new Map<
    string,
    (value: estree.Expression, tag: string, known: Known) => estree.Expression
  >([
    ["BigIntLiteral", (value, tag, known) => typeIs(read(value, tag, "value", known), "bigint")],
    ["BinaryExpression", (value, tag, known) => not(privateName(read(value, tag, "left", known)))],
    ["BooleanLiteral", (value, tag, known) => typeIs(read(value, tag, "value", known), "boolean")],
    ["ComputedMemberExpression", (value, tag, known) => read(value, tag, "computed", known)],
    ["Directive", (value, tag, known) => typeIs(read(value, tag, "directive", known), "string")],
    [
      "ExpressionStatement",
      (value, tag, known) =>
        differ(
          unaryExpression("typeof", read(value, tag, "directive", known)),
          stringLiteral("string"),
        ),
    ],
    [
      "NullLiteral",
      (value, tag, known) =>
        and([absent(read(value, tag, "value", known)), absent(read(value, tag, "regex", known))]),
    ],
    ["NumericLiteral", (value, tag, known) => typeIs(read(value, tag, "value", known), "number")],
    [
      "PrivateFieldExpression",
      (value, tag, known) => privateName(read(value, tag, "property", known)),
    ],
    ["PrivateInExpression", (value, tag, known) => privateName(read(value, tag, "left", known))],
    ["RegExpLiteral", (value, tag, known) => present(read(value, tag, "regex", known))],
    [
      "StaticMemberExpression",
      (value, tag, known) =>
        and([
          not(read(value, tag, "computed", known)),
          not(privateName(read(value, tag, "property", known))),
        ]),
    ],
    ["StringLiteral", (value, tag, known) => typeIs(read(value, tag, "value", known), "string")],
    ["TSGlobalDeclaration", (value, tag, known) => read(value, tag, "global", known)],
    ["TSModuleDeclaration", (value, tag, known) => not(read(value, tag, "global", known))],
  ]);
  const discriminate = (
    kind: string,
    value: estree.Expression,
    known: Known,
  ): estree.Expression => {
    const test = discriminators.get(kind);
    const tag = kindTag(kind);
    if (test === undefined || tag === undefined) {
      throw new Defect();
    }
    return test(value, tag, known);
  };

  const candidateKinds = (kind: string, slot: ReadonlySet<string> | undefined): readonly string[] =>
    literalOwners(kind).filter((owner) => slot === undefined || slot.has(owner));
  const narrowing = (
    value: estree.Expression,
    kind: string,
    members: readonly string[],
    candidates: readonly string[],
  ): estree.Expression | undefined => {
    if (candidates.every((candidate) => members.includes(candidate))) {
      return undefined;
    }
    if (literalOwners(kind).every((owner) => discriminators.has(owner))) {
      const known = new Set(candidates);
      return or(members.map((name) => discriminate(name, value, known)));
    }
    return runtime("placed", [value, arrayExpression(members.map((name) => stringLiteral(name)))]);
  };
  const goalShape = (goal: Goal) => {
    const shape = namedShape(goal.name);
    if (shape === undefined) {
      return code.fail(goal.range, "UnknownGoal", goal.name);
    }
    return shape;
  };
  const fits = (goal: Goal, slot: ReadonlySet<string> | undefined): boolean => {
    const shape = goalShape(goal);
    return (
      shape.nullable ||
      shape.kinds.some(({ literal: kind, members }) =>
        members.some((name) => candidateKinds(kind, slot).includes(name)),
      )
    );
  };

  const fieldIn = (node: Node, key: string) =>
    kindsField(
      patternKinds(node, (field) => {
        const value = node[field];
        return isNode(value) && code.hole(value) !== undefined;
      }),
      key,
    );
  const occurrences = new Map<Hole, Occurrence[]>();
  const inner = new Map<Node, Hole>();
  const innerSlots = new Map<Hole, (ReadonlySet<string> | undefined)[]>();
  const collectInner = (node: Node, hole: Hole) => {
    for (const [key, value] of Object.entries(node)) {
      for (const child of [value].flat()) {
        if (isNode(child) && child.start === hole.start && child.end === hole.end) {
          inner.set(child, hole);
          innerSlots.set(hole, [...(innerSlots.get(hole) ?? []), fieldIn(node, key).slot]);
        }
        if (isNode(child)) {
          collectInner(child, hole);
        }
      }
    }
  };
  const collect = (node: Node, path: readonly Node[], slot: ReadonlySet<string> | undefined) => {
    const hole = code.hole(node);
    if (hole !== undefined) {
      occurrences.set(hole, [...(occurrences.get(hole) ?? []), { path, slot }]);
      if (listed.has(hole.kind)) {
        collectInner(node, hole);
      }
    }
    const covered = (child: Node): boolean =>
      hole !== undefined &&
      node.end === hole.end &&
      child.start >= hole.start &&
      child.end <= hole.end;
    for (const [key, value] of Object.entries(node)) {
      for (const child of [value].flat()) {
        if (isNode(child) && !covered(child)) {
          collect(child, [...path, node], fieldIn(node, key).slot);
        }
      }
    }
  };
  for (const node of site.construct.body) {
    if (isNode(node)) {
      collect(node, [], undefined);
    }
  }
  for (const hole of site.holes) {
    if (!occurrences.has(hole)) {
      code.fail(hole, "SlotMismatch", spanText(hole));
    }
  }
  const shared = (hole: Hole): boolean => (occurrences.get(hole)?.length ?? 0) > 1;
  const namesContent = (hole: Hole): boolean => {
    const goal = annotated(hole);
    if (goal === undefined || goal.list) {
      return false;
    }
    const shape = terminalShapes.get(goal.name);
    return shape !== undefined && placeholders.has(shape);
  };
  const standsForContent = (node: Node, hole: Hole): boolean =>
    (hole.kind === "Capture" || hole.kind === "Expression" || hole.kind === "Wildcard") &&
    (shared(hole) || node.end !== hole.end || namesContent(hole));
  const owners = new Map<Node, Hole>();
  for (const [hole, found] of occurrences) {
    if (found.length > 1) {
      const [first, ...others] = found.map(({ path }) => path);
      const common = (first ?? []).filter((node, index) =>
        others.every((path) => path[index] === node),
      );
      const owner = common.at(-1);
      if (owner === undefined) {
        throw new Defect();
      }
      owners.set(owner, hole);
    }
  }
  const contentShape = (
    hole: Hole,
  ): { readonly goal: Goal; readonly shape: "identifier" | "number" | "string" } => {
    const goal = annotated(hole);
    let shape: Shape | undefined = undefined;
    if (goal !== undefined && (!goal.list || listed.has(hole.kind))) {
      shape = terminalShapes.get(goal.name);
    }
    if (goal === undefined || shape === undefined || shape === "template") {
      return code.fail(hole, "SlotMismatch", spanText(hole));
    }
    const slots = [
      ...(occurrences.get(hole) ?? []).map(({ slot }) => slot),
      ...(innerSlots.get(hole) ?? []),
    ];
    if (!slots.some((slot) => fits(goal, slot))) {
      return code.fail(hole, "TypedHoleMismatch", spanText(hole));
    }
    return { goal, shape };
  };
  const namesInner = (hole: Hole, goal: Goal, slot: ReadonlySet<string> | undefined): boolean =>
    !fits(goal, slot) && (innerSlots.get(hole) ?? []).some((found) => fits(goal, found));
  const standing = (
    value: estree.Expression,
    members: readonly string[],
    goal: Goal,
  ): readonly estree.Expression[] => {
    if (!standsOutside(members, goal.name)) {
      return [];
    }
    return [runtime("standsAs", [value, stringLiteral(goal.name)])];
  };
  const rootCheck = (
    value: estree.Expression,
    kind: string,
    goal: Goal,
  ): readonly estree.Expression[] => {
    const entry = goalShape(goal).kinds.find((candidate) => candidate.literal === kind);
    if (entry === undefined) {
      return [];
    }
    const checks: estree.Expression[] = [];
    const narrowed = narrowing(value, kind, entry.members, literalOwners(kind));
    if (narrowed !== undefined) {
      checks.push(narrowed);
    }
    return [...checks, ...standing(value, entry.members, goal)];
  };
  const admitted = (position: Position): Known => {
    if (position.slot !== undefined || position.goal === undefined) {
      return position.slot;
    }
    return new Set(goalShape(position.goal).kinds.flatMap((kind) => kind.members));
  };
  const rootHoleCheck = (
    value: estree.Expression,
    position: Position,
  ): readonly estree.Expression[] => {
    if (position.goal === undefined) {
      return [];
    }
    const members = goalShape(position.goal).kinds.flatMap((kind) => kind.members);
    return standing(value, members, position.goal);
  };
  const typeCheck = (
    value: estree.Expression,
    goal: Goal,
    hole: Span,
    slot: ReadonlySet<string> | undefined,
  ): readonly estree.Expression[] => {
    const shape = goalShape(goal);
    let placeable = shape.nullable;
    const pooled: string[] = [];
    const tests: estree.Expression[] = [];
    const narrowed: estree.Expression[] = [];
    for (const { literal: kind, members } of shape.kinds) {
      const candidates = candidateKinds(kind, slot);
      const fitting = members.filter((name) => candidates.includes(name));
      placeable ||= fitting.length > 0;
      if (literalOwners(kind).every((owner) => members.includes(owner))) {
        pooled.push(kind);
      } else if (fitting.length > 0) {
        const test = narrowing(value, kind, fitting, candidates);
        if (test === undefined) {
          tests.push(is(kind, value));
        } else {
          narrowed.push(and([is(kind, value), test]));
        }
      }
    }
    if (!placeable) {
      return code.fail(hole, "TypedHoleMismatch", spanText(hole));
    }
    const terms: estree.Expression[] = [];
    if (shape.nullable) {
      terms.push(same(value, nullLiteral()));
    }
    if (pooled.length > setLimit) {
      const set = code.module(
        `${lowerFirst(goal.name)}Types`,
        newExpression(identifierReference("Set"), [
          arrayExpression(pooled.map((kind) => stringLiteral(kind))),
        ]),
      );
      terms.push(runtime("tagIn", [value, set]));
    } else {
      terms.push(...pooled.map((kind) => is(kind, value)));
    }
    terms.push(...tests, ...narrowed);
    return [or(terms)];
  };

  const captureCheck = (
    value: estree.Expression,
    hole: CaptureHole,
    goal: Goal | undefined,
    position: Position,
  ): readonly estree.Expression[] => {
    if (goal === undefined) {
      const type = captureType(position.names, hole);
      return [
        present(value),
        code.capture(hole, tsAsExpression(value, type), type, position.names),
      ];
    }
    const checks = typeCheck(value, goal, hole, position.slot);
    const shape = terminalShapes.get(goal.name);
    if (shape === undefined || hole.typeAnnotation === null) {
      const type = code.type(goal.name);
      return [...checks, code.capture(hole, tsAsExpression(value, type), type, [goal.name])];
    }
    return [
      ...checks,
      ...contentChecks(value, shape, admitted(position)),
      code.capture(hole, captured(value, shape, admitted(position)), contentType(shape)),
    ];
  };
  const valueCheck = (
    value: estree.Expression,
    hole: ValueHole,
    goal: Goal | undefined,
    position: Position,
  ): readonly estree.Expression[] => {
    let shape: Shape | undefined = undefined;
    if (goal !== undefined) {
      shape = terminalShapes.get(goal.name);
    }
    const equal = runtime("equal", [value, code.value(hole)]);
    if (goal === undefined) {
      return [equal];
    }
    if (shape === undefined && goal.list) {
      return code.fail(hole, "TypedHoleMismatch", spanText(hole));
    }
    const checks = typeCheck(value, goal, hole, position.slot);
    if (shape === undefined) {
      return [...checks, equal];
    }
    if (shape === "template") {
      return [...checks, runtime("same", [asTemplate(value), code.value(hole)])];
    }
    return [
      ...checks,
      same(content(value, shape, admitted(position)), spelled(code.value(hole), shape)),
    ];
  };
  const holeCheck = (
    value: estree.Expression,
    hole: Hole,
    position: Position,
  ): readonly estree.Expression[] => {
    const typed = annotated(hole);
    const goal = typed ?? position.goal;
    switch (hole.kind) {
      case "Wildcard":
      case "Capture":
        if (typed?.list === true) {
          return code.fail(hole, "TypedHoleMismatch", spanText(hole));
        }
        if (hole.kind === "Capture") {
          return captureCheck(value, hole, goal, position);
        }
        if (goal === undefined) {
          return [present(value)];
        }
        return typeCheck(value, goal, hole, position.slot);
      case "Expression":
        return valueCheck(value, hole, goal, position);
      case "Spread":
        return code.fail(hole, "QuoteHoleInPattern", spanText(hole));
      case "SpreadCapture":
      case "Rest":
        if (position.listed) {
          return code.fail(hole, "RestPosition", spanText(hole));
        }
        return code.fail(hole, "SpreadOutsideList", spanText(hole));
      default:
        throw new Defect();
    }
  };

  const restCheck = (
    list: estree.Expression,
    tail: Hole,
    tailNode: Node,
    count: number,
    position: Position,
  ): readonly estree.Expression[] => {
    let rest = list;
    if (count > 0) {
      rest = callExpression(member(list, "slice"), [numericLiteral(count)]);
    }
    const goal = annotated(tail) ?? position.goal;
    if (goal === undefined) {
      if (tail.kind === "SpreadCapture") {
        const type = listType(captureType(position.names, tail));
        return [code.capture(tail, tsAsExpression(rest, type), type)];
      }
      return [];
    }
    const element = identifierReference("element");
    if (namesInner(tail, goal, position.slot)) {
      const { shape } = contentShape(tail);
      const every = callExpression(member(rest, "every"), [
        arrowFunctionExpression(
          [bindingIdentifier("element")],
          and([
            is(tailNode.type, element),
            ...fieldsChecks(element, tailNode, position, undefined),
          ]),
        ),
      ]);
      const found = matched.get(tail);
      matched.delete(tail);
      if (found === undefined) {
        throw new Defect();
      }
      if (tail.kind !== "SpreadCapture") {
        return [every];
      }
      const contents = callExpression(member(rest, "map"), [
        arrowFunctionExpression([bindingIdentifier("element")], found),
      ]);
      return [every, code.capture(tail, contents, listType(contentType(shape)))];
    }
    const { name } = goal;
    const checks = typeCheck(element, goal, tail, position.slot);
    const shape = terminalShapes.get(name);
    let elementChecks = checks;
    if (shape !== undefined) {
      elementChecks = [...checks, ...contentChecks(element, shape, admitted(position))];
    }
    const placeholder = shape && placeholders.get(shape);
    if (shape !== undefined && placeholder !== undefined) {
      elementChecks = [
        ...elementChecks,
        ...fieldsChecks(element, placeholder, position, contentKey(shape)),
      ];
    }
    const every = callExpression(member(rest, "every"), [
      arrowFunctionExpression([bindingIdentifier("element")], and(elementChecks)),
    ]);
    if (tail.kind !== "SpreadCapture") {
      return [every];
    }
    if (shape === undefined) {
      const type = listType(code.type(name));
      return [every, code.capture(tail, tsAsExpression(rest, type), type)];
    }
    const contents = callExpression(member(rest, "map"), [
      arrowFunctionExpression(
        [bindingIdentifier("element")],
        captured(element, shape, admitted(position)),
      ),
    ]);
    return [every, code.capture(tail, contents, listType(contentType(shape)))];
  };

  const fieldPosition = (node: Node, key: string): Position => ({
    ...fieldIn(node, key),
    goal: undefined,
    listed: false,
    paired: false,
    tagged: false,
  });
  const taggedField = (node: Node, key: string, position: Position): boolean =>
    (node.type === "TaggedTemplateExpression" && key === "quasi") ||
    (position.tagged &&
      ((node.type === "TemplateLiteral" && key === "quasis") ||
        (node.type === "TemplateElement" && key === "value")));

  const skipped = (node: Node, key: string): boolean => {
    if (compared.has(key)) {
      return true;
    }
    if (node.type === "ArrowFunctionExpression" && key === "expression") {
      const { body } = node;
      return isNode(body) && code.hole(body) !== undefined;
    }
    if (node.type === "Program" && key === "sourceType") {
      return true;
    }
    if (node.type === "Property" && node.shorthand === true && key === "key") {
      return true;
    }
    return (
      node.type === "Literal" &&
      key === "value" &&
      (typeof node.bigint === "string" || Object.hasOwn(node, "regex"))
    );
  };

  const objectChecks = (
    value: estree.Expression,
    object: JsonObject,
    tagged: boolean,
  ): readonly estree.Expression[] => {
    const checks: estree.Expression[] = [];
    for (const [key, field] of Object.entries(object)) {
      if (key !== "raw" || tagged || object.cooked === null) {
        if (field === null) {
          checks.push(absent(member(value, key)));
        } else {
          checks.push(same(member(value, key), literal(field)));
        }
      }
    }
    return checks;
  };

  const isLeaf = ([, value]: readonly [string, Json]): boolean =>
    !Array.isArray(value) && !isNode(value);

  const listCheck = (
    list: estree.Expression,
    items: readonly Json[],
    position: Position,
  ): readonly estree.Expression[] => {
    const last = items.at(-1);
    let tail: Hole | undefined = undefined;
    if (isNode(last)) {
      const hole = code.hole(last);
      if (hole?.kind === "SpreadCapture" || hole?.kind === "Rest") {
        tail = hole;
      }
    }
    if (tail !== undefined && position.paired) {
      return code.fail(tail, "SpreadOutsideList", spanText(tail));
    }
    let fixed = items;
    if (tail !== undefined) {
      fixed = items.slice(0, -1);
    }
    const values = tsNonNullExpression(list);
    const length = member(values, "length");
    const parts: estree.Expression[] = [];
    if (tail === undefined) {
      if (fixed.length === 0) {
        parts.push(or([absent(list), same(length, numericLiteral(0))]));
      } else {
        parts.push(same(length, numericLiteral(fixed.length)));
      }
    } else if (fixed.length > 0) {
      parts.push(binaryExpression(length, ">=", numericLiteral(fixed.length)));
    }
    const itemPosition = { ...position, listed: true };
    for (const [index, item] of fixed.entries()) {
      if (item === null) {
        parts.push(absent(computedMemberExpression(values, numericLiteral(index))));
      } else if (isNode(item)) {
        parts.push(...match(at(values, index), item, itemPosition));
      } else {
        throw new Defect();
      }
    }
    if (tail !== undefined) {
      parts.push(...restCheck(values, tail, last as Node, fixed.length, position));
    }
    return parts;
  };

  const fieldChecks = (
    owner: estree.Expression,
    node: Node,
    key: string,
    value: Json,
    position: Position,
  ): readonly estree.Expression[] => {
    const known = admitted(position);
    const target = read(owner, node.type, key, known);
    const tagged = taggedField(node, key, position);
    if (Array.isArray(value)) {
      return listCheck(target, value, {
        ...fieldPosition(node, key),
        paired: paired(node, key),
        tagged,
      });
    }
    if (isNode(value)) {
      return match(target, value, { ...fieldPosition(node, key), tagged });
    }
    if (value === null && node.type === "Literal") {
      return [absent(target), absent(read(owner, node.type, "regex", known))];
    }
    if (value === null) {
      return [absent(target)];
    }
    if (value === false && node.type !== "Literal") {
      return [not(target)];
    }
    if (isObject(value)) {
      return objectChecks(tsNonNullExpression(target), value, tagged);
    }
    return [same(target, literal(value))];
  };

  const optionalField = (value: Json): boolean =>
    value === null || value === false || (Array.isArray(value) && value.length === 0);

  const matched = new Map<Hole, estree.Expression>();
  const contentCheck = (
    value: estree.Expression,
    node: Node,
    hole: Hole,
    position: Position,
  ): readonly estree.Expression[] => {
    const { goal, shape } = contentShape(hole);
    let checks: readonly estree.Expression[] = [is(node.type, value)];
    if (fits(goal, position.slot)) {
      checks = typeCheck(value, goal, hole, position.slot);
    }
    checks = [...checks, ...fieldsChecks(value, node, position, contentKey(shape))];
    const known = admitted(position);
    const found = content(value, shape, known);
    const first = matched.get(hole);
    if (first !== undefined) {
      return [...checks, same(found, first)];
    }
    const capturing = hole.kind === "Capture" || hole.kind === "SpreadCapture";
    if (capturing) {
      checks = [...checks, ...contentChecks(value, shape, known)];
      matched.set(hole, captured(value, shape, known));
    } else {
      matched.set(hole, found);
    }
    switch (hole.kind) {
      case "Capture":
        return [...checks, code.capture(hole, captured(value, shape, known), contentType(shape))];
      case "Expression":
        return [...checks, same(found, spelled(code.value(hole), shape))];
      case "Wildcard":
        if (isLabelled(hole)) {
          return [...checks, same(found, identity(hole, shape))];
        }
        return checks;
      case "Rest":
      case "SpreadCapture":
        return checks;
      default:
        throw new Defect();
    }
  };

  const match = (
    value: estree.Expression,
    node: Node,
    position: Position,
  ): readonly estree.Expression[] => {
    const named = inner.get(node);
    if (named !== undefined) {
      return contentCheck(value, node, named, position);
    }
    const hole = code.hole(node);
    if (hole !== undefined && standsForContent(node, hole)) {
      return [...rootHoleCheck(value, position), ...contentCheck(value, node, hole, position)];
    }
    if (hole !== undefined && isLabelled(hole)) {
      if (node.type !== "Identifier") {
        return code.fail(hole, "TypedHoleMismatch", spanText(hole));
      }
      return [
        ...rootHoleCheck(value, position),
        is(node.type, value),
        ...fieldsChecks(value, node, position, "name"),
        same(read(value, node.type, "name", admitted(position)), identity(hole, "identifier")),
      ];
    }
    if (hole !== undefined) {
      return [...rootHoleCheck(value, position), ...holeCheck(value, hole, position)];
    }
    const key = groupings.get(node.type);
    if (key !== undefined && !groupings.has(position.goal?.name ?? "")) {
      const inside = node[key];
      if (!isNode(inside)) {
        throw new Defect();
      }
      let within = position;
      if (position.goal === undefined) {
        within = fieldPosition(node, key);
      }
      return match(runtime("enclosed", [value]), inside, within);
    }
    const parts: estree.Expression[] = [is(node.type, value)];
    if (position.goal !== undefined) {
      parts.push(...rootCheck(value, node.type, position.goal));
    }
    return [...parts, ...fieldsChecks(value, node, position, undefined)];
  };

  const fieldsChecks = (
    value: estree.Expression,
    node: Node,
    position: Position,
    held: string | undefined,
  ): readonly estree.Expression[] => {
    const parts: estree.Expression[] = [];
    const entries = Object.entries(node);
    const ordered = [
      ...entries.filter((entry) => isLeaf(entry)),
      ...entries.filter((entry) => !isLeaf(entry)),
    ];
    for (const [key, field] of ordered) {
      if (key !== held && !skipped(node, key)) {
        const checks = fieldChecks(value, node, key, field, position);
        if (declaredByAll(node.type, key)) {
          parts.push(...checks);
        } else if (optionalField(field)) {
          parts.push(or([missing(read(value, node.type, key, admitted(position))), and(checks)]));
        } else {
          parts.push(
            and([not(missing(read(value, node.type, key, admitted(position)))), ...checks]),
          );
        }
      }
    }
    return parts;
  };

  const goalMembers = (name: string, range: Span): readonly string[] =>
    goalShape({ list: false, name, range }).kinds.flatMap((kind) => kind.members);

  const nodeKind = (node: Node, place: Place, goal: Goal | undefined): string => {
    const { slot } = place;
    let kinds = patternKinds(node, () => false);
    if (slot !== undefined) {
      kinds = kinds.filter((kind) => slot.has(kind));
    }
    if (place.goal !== undefined) {
      const members = goalMembers(place.goal, site.construct.typeAnnotation ?? site.construct.atom);
      kinds = kinds.filter((kind) => members.includes(kind));
    }
    if (place.parent !== undefined && place.key !== undefined) {
      kinds = positional(kinds, place.parent, place.key, place.outer);
    }
    if (goal !== undefined && kinds.length > 1) {
      const members = goalMembers(goal.name, goal.range);
      const typed = kinds.filter((kind) => members.includes(kind));
      if (typed.length > 0) {
        kinds = typed;
      }
    }
    const [first] = kinds;
    if (first === undefined) {
      throw new Defect();
    }
    return first;
  };

  const childPlace = (node: Node, kind: string, key: string, place: Place): Place => ({
    goal: undefined,
    key,
    outer: place.parent,
    parent: node,
    slot: kindsField([kind], key).slot,
  });

  const terminal = (value: estree.Expression, shape: Shape, kind: string): estree.Expression => {
    const placeholder = placeholders.get(shape);
    if (placeholder === undefined) {
      return runtime("template", [value]);
    }
    return buildNode(placeholder, kind, rootPlace, contentKey(shape), spelled(value, shape));
  };

  const literalValue = (node: Node): estree.Expression => {
    const { bigint, regex } = node;
    if (typeof bigint === "string") {
      return bigIntLiteral(bigint);
    }
    if (isObject(regex) && typeof regex.pattern === "string" && typeof regex.flags === "string") {
      return regExpLiteral(regex.pattern, regex.flags);
    }
    return literal(node.value ?? null);
  };

  const typedValue = (
    hole: ValueHole,
    slot: ReadonlySet<string> | undefined,
  ): estree.Expression => {
    const goal = annotated(hole);
    if (goal === undefined) {
      return code.value(hole);
    }
    if (!fits(goal, slot)) {
      return code.fail(hole, "TypedHoleMismatch", spanText(hole));
    }
    const shape = terminalShapes.get(goal.name);
    if (hole.kind === "Spread" && shape !== undefined) {
      const element = identifierReference("element");
      return callExpression(member(code.value(hole), "map"), [
        arrowFunctionExpression(
          [bindingIdentifier("element")],
          terminal(element, shape, goal.name),
        ),
      ]);
    }
    if (hole.kind === "Spread") {
      return tsSatisfiesExpression(code.value(hole), listType(code.type(goal.name)));
    }
    if (goal.list) {
      return code.fail(hole, "TypedHoleMismatch", spanText(hole));
    }
    if (shape !== undefined) {
      return terminal(code.value(hole), shape, goal.name);
    }
    return tsSatisfiesExpression(code.value(hole), code.type(goal.name));
  };

  const item = (node: Json, place: Place, spreads: boolean): estree.ArrayExpressionElement => {
    if (node === null) {
      return nullLiteral();
    }
    if (!isNode(node)) {
      throw new Defect();
    }
    const hole = code.hole(node);
    const goal = hole && annotated(hole);
    if (
      hole?.kind === "Spread" &&
      spreads &&
      goal !== undefined &&
      namesInner(hole, goal, place.slot)
    ) {
      const value = code.value(hole);
      bound.set(hole, spelled(identifierReference("element"), contentShape(hole).shape));
      const element = buildNode(
        node,
        nodeKind(node, place, undefined),
        place,
        undefined,
        nullLiteral(),
      );
      bound.delete(hole);
      return spreadElement(
        callExpression(member(value, "map"), [
          arrowFunctionExpression([bindingIdentifier("element")], element),
        ]),
      );
    }
    if (hole?.kind === "Spread") {
      if (!spreads) {
        return code.fail(hole, "SpreadOutsideList", spanText(hole));
      }
      return spreadElement(typedValue(hole, place.slot));
    }
    return build(node, place);
  };

  const buildField = (
    node: Node,
    kind: string,
    key: string,
    value: Json,
    place: Place,
  ): estree.Expression => {
    if (node.type === "Literal" && key === "value") {
      return literalValue(node);
    }
    if (Array.isArray(value)) {
      const spreads = !paired(node, key);
      const within = childPlace(node, kind, key, place);
      return arrayExpression(value.map((element) => item(element, within, spreads)));
    }
    if (isNode(value)) {
      return build(value, childPlace(node, kind, key, place));
    }
    if (isObject(value)) {
      return objectExpression(
        Object.entries(value).map(([name, field]) => objectProperty(name, literal(field))),
      );
    }
    return literal(value);
  };

  const buildNode = (
    node: Node,
    kind: string,
    place: Place,
    held: string | undefined,
    value: estree.Expression,
  ): estree.Expression => {
    const properties: estree.ObjectPropertyKind[] = [];
    const shape = terminalShapes.get(kind);
    let filled = value;
    if (held !== undefined && shape !== undefined && placeholders.has(shape)) {
      filled = runtime("terminal", [stringLiteral(kind), value]);
    }
    for (const [key, field] of Object.entries(node)) {
      if (key !== "type" && !positions.has(key)) {
        if (!declares(kind, key)) {
          throw new Defect();
        }
        if (key === held) {
          properties.push(objectProperty(key, filled));
        } else {
          properties.push(objectProperty(key, buildField(node, kind, key, field, place)));
        }
      }
    }
    if (properties.length === 0) {
      return runtime(builderName(kind), []);
    }
    return runtime(builderName(kind), [objectExpression(properties)]);
  };
  const contentValue = (hole: Hole, shape: Shape): estree.Expression => {
    if (hole.kind === "Expression") {
      return spelled(code.value(hole), shape);
    }
    if (isLabelled(hole)) {
      return identity(hole, shape);
    }
    if (hole.kind === "Spread") {
      return code.fail(hole, "SpreadOutsideList", spanText(hole));
    }
    return code.fail(hole, "PatternHoleInQuote", spanText(hole));
  };

  const bound = new Map<Hole, estree.Expression>();
  const build = (node: Node, place: Place): estree.Expression => {
    const owned = owners.get(node);
    if (owned !== undefined && !bound.has(owned)) {
      const { shape } = contentShape(owned);
      const name = contentKey(shape);
      const value = contentValue(owned, shape);
      bound.set(owned, identifierReference(name));
      const body = build(node, place);
      return callExpression(arrowFunctionExpression([bindingIdentifier(name)], body), [value]);
    }
    const named = inner.get(node);
    if (named !== undefined) {
      const value = bound.get(named);
      if (value === undefined) {
        throw new Defect();
      }
      const { goal, shape } = contentShape(named);
      return buildNode(node, nodeKind(node, place, goal), place, contentKey(shape), value);
    }
    const hole = code.hole(node);
    if (hole === undefined) {
      const built = buildNode(
        node,
        nodeKind(node, place, undefined),
        place,
        undefined,
        nullLiteral(),
      );
      if (groupings.has(node.type) && !groupings.has(place.goal ?? "")) {
        return runtime("enclosure", [built]);
      }
      return built;
    }
    if (standsForContent(node, hole)) {
      const { goal, shape } = contentShape(hole);
      return buildNode(
        node,
        nodeKind(node, place, goal),
        place,
        contentKey(shape),
        bound.get(hole) ?? contentValue(hole, shape),
      );
    }
    if (isLabelled(hole)) {
      if (node.type !== "Identifier") {
        return code.fail(hole, "TypedHoleMismatch", spanText(hole));
      }
      return buildNode(
        node,
        nodeKind(node, place, annotated(hole)),
        place,
        "name",
        identity(hole, "identifier"),
      );
    }
    switch (hole.kind) {
      case "Expression":
        return typedValue(hole, place.slot);
      case "Spread":
        return code.fail(hole, "SpreadOutsideList", spanText(hole));
      default:
        return code.fail(hole, "PatternHoleInQuote", spanText(hole));
    }
  };

  const rootPlace: Place = {
    goal: site.goal,
    key: undefined,
    outer: undefined,
    parent: undefined,
    slot: undefined,
  };

  return { build, item, listCheck, listType, match, rootPlace };
};

export const build = (site: Site, code: Code): estree.Expression => {
  const { construct, goal } = site;
  const emitted = emitter(site, code);
  if (construct.list) {
    return tsAsExpression(
      tsAsExpression(
        tsSatisfiesExpression(
          arrayExpression(
            construct.body.map((node) => emitted.item(node, emitted.rootPlace, true)),
          ),
          emitted.listType(code.type(goal)),
        ),
        tsUnknownKeyword(),
      ),
      emitted.listType(code.type(goal)),
    );
  }
  const [first, ...others] = construct.body;
  if (first === undefined || first === null || others.length > 0) {
    return code.fail(construct, "ElementCount", goal);
  }
  return tsAsExpression(
    tsAsExpression(
      tsSatisfiesExpression(emitted.build(first, emitted.rootPlace), code.type(goal)),
      tsUnknownKeyword(),
    ),
    code.type(goal),
  );
};

export const match = (site: Site, subject: estree.Expression, code: Code): estree.Expression => {
  const { construct, goal } = site;
  const emitted = emitter(site, code);
  const root: Position = {
    goal: { list: construct.list, name: goal, range: construct.typeAnnotation ?? construct.atom },
    listed: false,
    names: [goal],
    paired: false,
    slot: undefined,
    tagged: false,
  };
  if (construct.list) {
    return and(emitted.listCheck(subject, construct.body, root));
  }
  const [first, ...others] = construct.body;
  if (first === undefined || first === null || others.length > 0) {
    return code.fail(construct, "ElementCount", goal);
  }
  let node = first;
  if (
    node.type === "ChainExpression" &&
    goal !== "ChainExpression" &&
    goal !== "Expression" &&
    isNode(node.expression)
  ) {
    node = node.expression;
  }
  return and(emitted.match(subject, node, root));
};
