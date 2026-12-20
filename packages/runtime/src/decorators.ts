type Callable = (this: unknown, ...values: readonly unknown[]) => unknown;

type Kind = "accessor" | "class" | "field" | "getter" | "method" | "setter";

type Hidden = "accessor" | "getter" | "method" | "setter";

interface State {
  readonly classes: Callable[];
  readonly instances: Callable[];
  readonly metadata: object | undefined;
  readonly statics: Callable[];
}

interface Slot {
  readonly extras: Callable[];
  readonly initializers: Callable[];
}

interface Access {
  readonly get?: (target: unknown) => unknown;
  readonly has: (target: unknown) => boolean;
  readonly set?: (target: unknown, value: unknown) => void;
}

interface Current {
  get?: Callable | undefined;
  set?: Callable | undefined;
  value?: Callable | undefined;
}

interface Done {
  value: boolean;
}

interface Pair {
  readonly get: Callable | undefined;
  readonly set: Callable | undefined;
}

const metadataKey = (): symbol | undefined => (Symbol as { readonly metadata?: symbol }).metadata;

const fail = (): never => {
  throw new TypeError();
};

const callable = (value: unknown): value is Callable => typeof value === "function";

const target = (value: unknown): object => {
  if ((typeof value === "object" && value !== null) || typeof value === "function") {
    return value;
  }
  return fail();
};

const classMetadata = (constructor: object): object | undefined => {
  const key = metadataKey();
  if (key === undefined) {
    return undefined;
  }
  const parent = Reflect.getPrototypeOf(constructor);
  if (parent === null) {
    return Object.create(null) as object;
  }
  return Object.create((Reflect.get(parent, key) as object | undefined) ?? null) as object;
};

const start = (constructor: object): State => ({
  classes: [],
  instances: [],
  metadata: classMetadata(constructor),
  statics: [],
});

const key = (value: unknown): PropertyKey => Reflect.ownKeys({ [value as PropertyKey]: 0 })[0]!;

const symbol = (): symbol => Symbol();

const publicAccess = (kind: Kind, name: PropertyKey): Access => {
  const get = (object: unknown): unknown => Reflect.get(target(object), name);
  const set = (object: unknown, value: unknown): void => {
    if (!Reflect.set(target(object), name, value)) {
      fail();
    }
  };
  const has = (object: unknown): boolean => Reflect.has(target(object), name);
  const entries: (readonly [string, unknown])[] = [];
  if (kind !== "setter") {
    entries.push(["get", get]);
  }
  if (kind === "accessor" || kind === "field" || kind === "setter") {
    entries.push(["set", set]);
  }
  entries.push(["has", has]);
  return Object.fromEntries(entries) as unknown as Access;
};

const addInitializer = (list: Callable[], done: Done) => ({
  addInitializer(initializer: unknown): void {
    if (done.value || !callable(initializer)) {
      fail();
    }
    list.push(initializer as Callable);
  },
});

const memberContext = (
  kind: Kind,
  name: PropertyKey,
  isStatic: boolean,
  access: Access | undefined,
  list: Callable[],
  done: Done,
  metadata: object | undefined,
): object => {
  const isPrivate = access !== undefined;
  return {
    access: access ?? publicAccess(kind, name),
    kind,
    metadata,
    name,
    private: isPrivate,
    static: isStatic,
    ...addInitializer(list, done),
  };
};

const ordered = (context: object, keys: readonly string[]): object =>
  Object.fromEntries(keys.map((name) => [name, Reflect.get(context, name)]));

const elementKeys = ["kind", "access", "static", "private", "name", "addInitializer", "metadata"];

const classKeys = ["kind", "name", "addInitializer", "metadata"];

const decoratedValue = (kind: Kind, current: Current): unknown => {
  switch (kind) {
    case "accessor":
      return { get: current.get, set: current.set };
    case "field":
      return undefined;
    case "getter":
      return current.get;
    case "setter":
      return current.set;
    default:
      return current.value;
  }
};

const replaced = (value: unknown): Callable | undefined => {
  if (value === undefined) {
    return undefined;
  }
  if (callable(value)) {
    return value;
  }
  return fail();
};

const replace = (kind: Kind, result: unknown, current: Current, slot: Slot): void => {
  if (kind === "accessor") {
    if (result === undefined) {
      return;
    }
    const pair = target(result);
    const get = replaced(Reflect.get(pair, "get"));
    const set = replaced(Reflect.get(pair, "set"));
    const init = replaced(Reflect.get(pair, "init"));
    if (get !== undefined) {
      current.get = get;
    }
    if (set !== undefined) {
      current.set = set;
    }
    if (init !== undefined) {
      slot.initializers.unshift(init);
    }
    return;
  }
  const value = replaced(result);
  if (value === undefined) {
    return;
  }
  switch (kind) {
    case "field":
      slot.initializers.unshift(value);
      return;
    case "getter":
      current.get = value;
      return;
    case "setter":
      current.set = value;
      return;
    default:
      current.value = value;
  }
};

const initializerList = (state: State, slot: Slot, kind: Kind, isStatic: boolean): Callable[] => {
  if (kind === "accessor" || kind === "field") {
    return slot.extras;
  }
  if (isStatic) {
    return state.statics;
  }
  return state.instances;
};

const decorate = (
  state: State,
  kind: Kind,
  name: PropertyKey,
  isStatic: boolean,
  decorators: readonly unknown[],
  access: Access | undefined,
  current: Current,
): Slot => {
  const slot: Slot = { extras: [], initializers: [] };
  const list = initializerList(state, slot, kind, isStatic);
  const remaining = [...decorators];
  while (remaining.length > 0) {
    const receiver = remaining.pop();
    const decorator = remaining.pop() as Callable;
    const done: Done = { value: false };
    const context = ordered(
      memberContext(kind, name, isStatic, access, list, done, state.metadata),
      elementKeys,
    );
    const result = Reflect.apply(decorator, receiver, [decoratedValue(kind, current), context]);
    done.value = true;
    replace(kind, result, current, slot);
  }
  return slot;
};

const member = (
  state: State,
  home: object,
  kind: "accessor" | "getter" | "method" | "setter",
  name: PropertyKey,
  isStatic: boolean,
  decorators: readonly unknown[],
): Slot => {
  const descriptor = Reflect.getOwnPropertyDescriptor(home, name) ?? fail();
  const current: Current = {
    get: descriptor.get as Callable | undefined,
    set: descriptor.set as Callable | undefined,
    value: descriptor.value as Callable | undefined,
  };
  const slot = decorate(state, kind, name, isStatic, decorators, undefined, current);
  const defined: PropertyDescriptor = { configurable: true, enumerable: false };
  switch (kind) {
    case "method":
      defined.value = current.value;
      defined.writable = true;
      break;
    case "getter":
      defined.get = current.get;
      break;
    case "setter":
      defined.set = current.set;
      break;
    default:
      defined.get = current.get;
      defined.set = current.set;
  }
  if (!Reflect.defineProperty(home, name, defined)) {
    fail();
  }
  return slot;
};

const hiddenCurrent = (kind: Hidden, value: Callable | Pair): Current => {
  switch (kind) {
    case "method":
      return { value: value as Callable };
    case "getter":
      return { get: value as Callable };
    case "setter":
      return { set: value as Callable };
    default:
      return { get: (value as Pair).get, set: (value as Pair).set };
  }
};

const hidden = (
  state: State,
  kind: Hidden,
  name: string,
  isStatic: boolean,
  decorators: readonly unknown[],
  value: Callable | Pair,
  access: Access,
): Callable | (Pair & Slot) => {
  const current = hiddenCurrent(kind, value);
  const slot = decorate(state, kind, name, isStatic, decorators, access, current);
  switch (kind) {
    case "accessor":
      return { ...slot, get: current.get, set: current.set };
    case "getter":
      return current.get!;
    case "setter":
      return current.set!;
    default:
      return current.value!;
  }
};

const field = (
  state: State,
  name: PropertyKey,
  isStatic: boolean,
  decorators: readonly unknown[],
  access?: Access,
): Slot => decorate(state, "field", name, isStatic, decorators, access, {});

const initialize = (receiver: unknown, slot: Slot, value: unknown): unknown =>
  slot.initializers.reduce(
    (current, initializer) => Reflect.apply(initializer, receiver, [current]),
    value,
  );

const run = (receiver: unknown, list: readonly Callable[]): void => {
  for (const initializer of list) {
    Reflect.apply(initializer, receiver, []);
  }
};

const extras = (receiver: unknown, slot: Slot): void => {
  run(receiver, slot.extras);
};

const statics = (receiver: unknown, state: State): void => {
  run(receiver, state.statics);
};

const instances = (receiver: unknown, state: State): void => {
  run(receiver, state.instances);
};

const classes = (receiver: unknown, state: State): void => {
  run(receiver, state.classes);
};

const finish = (
  state: State,
  constructor: Callable,
  decorators: readonly unknown[],
  name: PropertyKey,
): Callable => {
  let current = constructor;
  const remaining = [...decorators];
  while (remaining.length > 0) {
    const receiver = remaining.pop();
    const decorator = remaining.pop() as Callable;
    const done: Done = { value: false };
    const context = ordered(
      { kind: "class", metadata: state.metadata, name, ...addInitializer(state.classes, done) },
      classKeys,
    );
    const result = Reflect.apply(decorator, receiver, [current, context]);
    done.value = true;
    current = replaced(result) ?? current;
  }
  const metadata = metadataKey();
  if (metadata !== undefined && state.metadata !== undefined) {
    Reflect.defineProperty(current, metadata, {
      configurable: true,
      enumerable: true,
      value: state.metadata,
      writable: true,
    });
  }
  return current;
};

const named = (value: Callable | undefined, name: string): Callable | undefined => {
  if (value !== undefined) {
    Reflect.defineProperty(value, "name", { configurable: true, value: name });
  }
  return value;
};

const extract = (
  home: object,
  slot: symbol,
  kind: Hidden,
  name: string,
): Callable | Pair | undefined => {
  const descriptor = Reflect.getOwnPropertyDescriptor(home, slot) ?? fail();
  Reflect.deleteProperty(home, slot);
  const get = descriptor.get as Callable | undefined;
  const set = descriptor.set as Callable | undefined;
  switch (kind) {
    case "accessor":
      return { get: named(get, `get ${name}`), set: named(set, `set ${name}`) };
    case "getter":
      return named(get, `get ${name}`);
    case "setter":
      return named(set, `set ${name}`);
    default:
      return named(descriptor.value as Callable, name);
  }
};

const Identity = function Identity(value: object): object {
  return value;
} as unknown as new (value: object) => object;

const inherit = (prototype: object, constructor: object): void => {
  Reflect.setPrototypeOf(prototype, Reflect.getPrototypeOf(constructor));
};

export const decorators = {
  Identity,
  classes,
  extract,
  extras,
  field,
  finish,
  hidden,
  inherit,
  initialize,
  instances,
  key,
  member,
  start,
  statics,
  symbol,
} as const;
