export { decorators } from "./decorators.ts";
export { type View, type Views, equal, equality } from "./equal.ts";
export { Defect, describe } from "./error.ts";
export { type Parts, type Runtime, Tsa, type Visit, implement, runtime } from "./functions.ts";
export type {
  Chain,
  Concrete,
  Connectable,
  Connected,
  Instance,
  Lambda,
  LibraryOf,
  Member,
  Parameter,
  Returned,
  connection,
} from "./connection.ts";
export {
  type Field,
  type Kind,
  type Shape,
  admits,
  declaredByAll,
  declares,
  kindsField,
  ownKinds,
  literalOwners,
  patternKinds,
  positional,
  namedShape,
  fieldSlot,
  standsOutside,
  kindFields,
  kindTag,
  nameMembers,
} from "./kinds.ts";
export { nodeKinds } from "./node-kinds.ts";
export type * as estree from "./node-types.ts";
export { accessorName, builderName, predicateName } from "./operation-names.ts";
export type * from "./operations.ts";
export { InvalidTerminal, type TerminalKind, terminal } from "./terminal.ts";

export const declare: unique symbol = Symbol();

declare const exported: unique symbol;

export type ModuleSpecifier<Exports> = string & { readonly [exported]: Exports };

export type ExportsOf<Specifier> = Specifier extends ModuleSpecifier<infer Exports> ? Exports : any;
