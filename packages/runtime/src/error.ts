export class Defect extends Error {
  constructor(options?: ErrorOptions) {
    super("This is a bug in tsa.", options);
    this.name = "Defect";
  }
}

export const describe = (value: unknown): string => {
  if (typeof value === "function") {
    return "[object Function]";
  }
  if (typeof value === "object" && value !== null) {
    return "[object Object]";
  }
  return String(value);
};
