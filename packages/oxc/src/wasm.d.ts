export declare const memory: WebAssembly.Memory;
export declare function alloc(capacity: number): number;
export declare function dealloc(pointer: number, capacity: number): void;
export declare function parse_arena(
  pointer: number,
  length: number,
  filenamePointer: number,
  filenameLength: number,
  sourceTypePointer: number,
  sourceTypeLength: number,
  output: number,
  preserveParens: boolean,
): boolean;
export declare function dispose_arena(handle: number): void;
export declare function print(pointer: number, length: number, output: number): boolean;
export declare function tokens(pointer: number, length: number, output: number): boolean;
