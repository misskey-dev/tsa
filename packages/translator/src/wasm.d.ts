export declare const memory: WebAssembly.Memory;
export declare function alloc(capacity: number): number;
export declare function dealloc(pointer: number, capacity: number): void;
export declare function parse(pointer: number, length: number, output: number): boolean;
export declare function analyze(pointer: number, length: number, output: number): boolean;
export declare function readings(pointer: number, length: number, output: number): boolean;
export declare function print(pointer: number, length: number, output: number): boolean;
export declare function emit(
  pointer: number,
  length: number,
  responsesPointer: number,
  responsesLength: number,
  output: number,
): boolean;
