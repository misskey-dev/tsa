export const tagged = (value: unknown, type: string): boolean =>
  typeof value === "object" && value !== null && Reflect.get(value, "type") === type;

export const tagIn = (value: unknown, types: ReadonlySet<unknown>): boolean =>
  typeof value === "object" && value !== null && types.has(Reflect.get(value, "type"));
