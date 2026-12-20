export const historyLimit = 100;

export class InputHistory {
  #entries: string[];

  #position: number;

  constructor(entries: readonly string[] = []) {
    this.#entries = [];
    this.#position = 0;
    this.load(entries);
  }

  load(entries: readonly string[]): void {
    this.#entries = [...new Set(entries)].slice(-historyLimit);
    this.#position = this.#entries.length;
  }

  entries(): readonly string[] {
    return this.#entries;
  }

  clear(): void {
    this.#entries = [];
    this.#position = 0;
  }

  #current(): string | undefined {
    return this.#entries[this.#position];
  }

  #add(value: string): void {
    this.#entries = [...this.#entries.filter((entry) => entry !== value), value].slice(
      -historyLimit,
    );
    this.#position = this.#entries.length;
  }

  #currentOrLast(): string | undefined {
    const current = this.#current();
    if (current !== undefined) {
      return current;
    }
    const last = this.#entries.at(-1);
    this.#position = this.#entries.length;
    return last;
  }

  add(value: string): void {
    if (value !== "" && value !== this.#currentOrLast()) {
      this.#add(value);
    }
  }

  #next(): string | undefined {
    this.#position = Math.min(this.#position + 1, this.#entries.length);
    return this.#current();
  }

  #previous(): string | undefined {
    if (this.#position === 0) {
      return undefined;
    }
    this.#position = Math.max(this.#position - 1, -1);
    return this.#current();
  }

  #first(): string | undefined {
    this.#position = 0;
    return this.#current();
  }

  previous(value: string): string | undefined {
    if (!this.#entries.includes(value)) {
      this.add(value);
    }
    let previous = this.#previous() ?? this.#first();
    if (previous === value) {
      previous = this.#previous() ?? this.#first();
    }
    return previous;
  }

  next(value: string): string {
    if (!this.#entries.includes(value)) {
      this.add(value);
    }
    let next = this.#next();
    if (next === value) {
      next = this.#next();
    }
    return next ?? "";
  }
}
