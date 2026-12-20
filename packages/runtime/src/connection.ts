import type { Library, Opaque } from "./operations.ts";

declare const library: unique symbol;

export declare const connection: unique symbol;

export type Connectable<L extends Library> = (abstract new (...args: never) => object) & {
  readonly [library]?: L;
};

export interface Lambda {
  readonly library: unknown;
  readonly self: unknown;
  readonly instance: unknown;
}

export type Instance<S, I> = unknown extends S ? any : I;

export type Member<S, K> = K extends keyof S ? S[K] : never;

export type LibraryOf<D> = D extends (value: infer V) => void
  ? typeof library extends keyof V
    ? Exclude<V[typeof library], undefined>
    : never
  : never;

export type Concrete<T, L> =
  T extends Opaque<infer K>
    ? K extends keyof L
      ? L[K]
      : T
    : T extends (...args: infer A) => infer R
      ? (...args: Concrete<A, L>) => Concrete<R, L>
      : T extends readonly unknown[]
        ? { [P in keyof T]: Concrete<T[P], L> }
        : T;

export type Returned<F> = F extends (...args: never) => infer R ? R : never;

export type Parameter<F, N> = F extends (...args: infer A) => unknown
  ? N extends keyof A
    ? A[N]
    : never
  : never;

type Constructed<C> = C extends abstract new (...args: never) => infer I ? I : never;

type ParametersOf<C> = C extends abstract new (...args: infer A) => unknown ? A : never;

type Mapped<I, L> = { [P in Exclude<keyof I, typeof connection>]: Concrete<I[P], L> };

type Concreteness<C> = C extends new (...args: never) => unknown ? true : false;

type Added<I, N> = Exclude<keyof I, keyof N | typeof connection>;

type Owned<I, N, L> = [Added<I, N>] extends [never]
  ? N
  : N & { [P in Added<I, N>]: Concrete<I[P], L> };

export type Chain<C, L, B = C> =
  Constructed<C> extends { readonly [connection]?: infer H extends Lambda }
    ? [Concreteness<B>, "concrete" extends keyof H ? true : false] extends [true, false]
      ? Mapped<Constructed<C>, L>
      : Owned<
          Constructed<C>,
          (H & { readonly library: L; readonly self: Constructed<C> })["instance"],
          L
        >
    : Constructed<C>;

type Bound<C, L, B> = (abstract new (...args: Concrete<ParametersOf<C>, L>) => Chain<C, L, B>) & {
  [P in Exclude<keyof C, "prototype">]: Concrete<C[P], L>;
};

export type Connected<C, D, B = C> = [LibraryOf<D>] extends [never] ? C : Bound<C, LibraryOf<D>, B>;
