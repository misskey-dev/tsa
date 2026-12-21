import {
  type CaptureHole,
  type Code,
  type Site,
  SiteFailure,
  type SiteFailureKind,
} from "./site.ts";
import {
  type Construct,
  type Diagnostic,
  type ParseError,
  type Parsed,
  type Span,
} from "./parser.ts";
import { Defect, type estree } from "@misskey-dev/tsa-runtime";
import {
  assignmentExpression,
  booleanLiteral,
  identifierReference,
  sequenceExpression,
  tsQualifiedName,
  tsTypeReference,
} from "./factory.ts";
import { build, match } from "./emitter.ts";
import { exchange, serializable } from "./memory.ts";
import { goal, inside, isValueHole, owners, siteSlots } from "./slots.ts";
import { reads } from "./reads.ts";

export interface Mapping {
  readonly source: number;
  readonly sourceLength: number;
  readonly generated: number;
  readonly generatedLength: number;
  readonly verbatim: boolean;
  readonly checked: boolean;
  readonly quoted: boolean;
}

export type FailureKind =
  | SiteFailureKind
  | "CapturePlacement"
  | "DuplicateCapture"
  | "NameCollision"
  | "NoDefaultExport"
  | "NoExportedMember"
  | "QuoteOutsideMember"
  | "ValueHoleInDeclare";

export type Failure = Span & {
  readonly kind: FailureKind;
  readonly argument: string;
  readonly module?: string;
};

export type Directive = Span & { readonly expect: boolean; readonly ranges: readonly Span[] };

export interface Derived {
  readonly code: string;
  readonly mappings: readonly Mapping[];
  readonly directives: readonly Directive[];
  readonly ignored: readonly Span[];
  readonly failures: readonly Failure[];
  readonly diagnostics: readonly Diagnostic[];
  readonly errors: readonly ParseError[];
}

export interface DeriveOptions {
  readonly check: boolean;
}

interface Plan {
  readonly sites: readonly Span[];
  readonly failures: readonly (Span & { readonly kind: FailureKind })[];
  readonly prefix: string;
  readonly names: readonly string[];
}

interface Emitted {
  readonly code: string;
  readonly mappings: readonly Mapping[];
  readonly directives: readonly Directive[];
  readonly ignored: readonly Span[];
  readonly failures: readonly (Span & { readonly kind: FailureKind; readonly module?: Span })[];
}

interface Capture {
  readonly name: string;
  readonly type: estree.TSType;
  readonly read: string | null;
}

interface SiteResponse {
  readonly code: estree.Expression;
  readonly captures: readonly Capture[];
}

interface Analyzed extends Parsed {
  readonly plan: Plan;
}

const analyze = (source: string): Analyzed =>
  exchange([source], (exports, [pointer, length], output) =>
    exports.analyze(pointer!, length!, output),
  ) as Analyzed;

const emit = (source: string, responses: object): Emitted =>
  exchange(
    [source, JSON.stringify(responses, serializable)],
    (exports, [pointer, length, responsesPointer, responsesLength], output) =>
      exports.emit(pointer!, length!, responsesPointer!, responsesLength!, output),
  ) as Emitted;

const key = (span: Span): string => `${span.start}:${span.end}`;

const isInferred = (construct: Construct): boolean => construct.nodeType !== null;

export const derive = (source: string, options: DeriveOptions): Derived => {
  const { plan: planned, ...parsed } = analyze(source);
  const failures: Failure[] = [];
  const fail = (kind: FailureKind, range: Span, argument = ""): void => {
    failures.push({ argument, end: range.end, kind, start: range.start });
  };
  for (const failed of planned.failures) {
    fail(failed.kind, failed);
  }
  const owned = owners(parsed.holes, parsed.constructs);
  const sites = new Map<string, Site>();
  const uninferred = new Set(
    parsed.constructs
      .filter((construct) => !isInferred(construct))
      .map((construct) => key(construct)),
  );
  for (const construct of parsed.constructs.filter(isInferred)) {
    const holes = [...owned]
      .filter(([, owner]) => owner === construct)
      .map(([hole]) => hole)
      .toSorted((left, right) => left.start - right.start);
    const comments = parsed.comments.filter((comment) => inside(comment, construct.atom));
    sites.set(key(construct), {
      comments,
      construct,
      goal: goal(construct),
      holes,
      text: source,
    });
  }
  const declared = new Set(planned.names);
  const claim = (name: string, range: Span): void => {
    if (declared.has(name)) {
      fail("NameCollision", range, name);
    }
  };
  const modules = new Map<string, estree.Expression>();
  const readable = reads(
    planned.prefix,
    (name) => tsTypeReference(tsQualifiedName(identifierReference(`${planned.prefix}types`), name)),
    (kind) =>
      tsTypeReference(
        tsQualifiedName(
          tsQualifiedName(identifierReference(`${planned.prefix}types`), "estree"),
          kind,
        ),
      ),
  );
  const failure = (range: Span, kind: SiteFailureKind, argument: string): never => {
    throw new SiteFailure(range, kind, argument);
  };
  const siteCode = (site: Site, captures: Capture[]): Code => {
    const slots = siteSlots(site);
    const valueHoles = site.holes.filter(isValueHole);
    return {
      capture(
        hole: CaptureHole,
        value: estree.Expression,
        type: estree.TSType,
        goals?: readonly string[],
      ): estree.Expression {
        const { name } = hole.binding;
        if (typeof name !== "string") {
          throw new Defect();
        }
        if (!captures.some((capture) => capture.name === name)) {
          let read: string | null = null;
          if (goals !== undefined) {
            read = readable.key(goals);
          }
          captures.push({ name, read, type });
        }
        return sequenceExpression([
          assignmentExpression(identifierReference(name), value),
          booleanLiteral(true),
        ]);
      },
      fail: failure,
      hole: (node) => slots.get(node),
      module(name, initializer) {
        if (!modules.has(name)) {
          claim(name, site.construct);
          modules.set(name, initializer);
        }
        return identifierReference(name);
      },
      runtime: () => identifierReference(`${planned.prefix}runtime`),
      type: (name) =>
        tsTypeReference(tsQualifiedName(identifierReference(`${planned.prefix}types`), name)),
      value(hole) {
        const index = valueHoles.indexOf(hole);
        if (index === -1) {
          throw new Defect();
        }
        return identifierReference(`${planned.prefix}${index}`);
      },
    };
  };
  const respond = (span: Span): SiteResponse | null => {
    if (uninferred.has(key(span))) {
      return null;
    }
    const site = sites.get(key(span));
    if (site === undefined) {
      throw new Defect();
    }
    if (parsed.errors.some((error) => inside(error, site.construct))) {
      return null;
    }
    const captures: Capture[] = [];
    const code = siteCode(site, captures);
    try {
      if (site.construct.subject === null) {
        return { captures, code: build(site, code) };
      }
      const subject = identifierReference(`${planned.prefix}subject`);
      return { captures, code: match(site, subject, code) };
    } catch (error) {
      if (error instanceof SiteFailure) {
        fail(error.kind, error.range, error.argument);
        return null;
      }
      throw error;
    }
  };
  const responses = planned.sites.map(respond);
  const emitted = emit(source, {
    check: options.check,
    modules: [...modules].map(([name, value]) => ({ name, value })),
    prefix: planned.prefix,
    reads: Object.fromEntries(readable.table),
    sites: responses,
  });
  for (const failed of emitted.failures) {
    const argument = source.slice(failed.start, failed.end);
    if (failed.module === undefined) {
      fail(failed.kind, failed, argument);
    } else {
      failures.push({
        argument,
        end: failed.end,
        kind: failed.kind,
        module: source.slice(failed.module.start, failed.module.end),
        start: failed.start,
      });
    }
  }
  return {
    code: emitted.code,
    diagnostics: parsed.diagnostics,
    directives: emitted.directives,
    errors: parsed.errors,
    failures,
    ignored: emitted.ignored,
    mappings: emitted.mappings,
  };
};
