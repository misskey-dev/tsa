export class MalformedHeader extends Error {
  readonly header: string;

  constructor(header: string) {
    super(`Malformed header: '${header}'.`);
    this.name = "MalformedHeader";
    this.header = header;
  }
}
