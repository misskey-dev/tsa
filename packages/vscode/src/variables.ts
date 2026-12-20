import type * as path from "node:path";
import { format } from "./summary.ts";

export interface Variable {
  readonly argument: string | undefined;
  readonly id: string;
  readonly name: string;
}

export interface VariableMessages {
  readonly columnNumber: string;
  readonly config: string;
  readonly configMissing: string;
  readonly configStructured: string;
  readonly editor: string;
  readonly environment: string;
  readonly extension: string;
  readonly extensionMissing: string;
  readonly fileFolder: string;
  readonly folder: string;
  readonly folderMissing: string;
  readonly folders: string;
  readonly lineNumber: string;
  readonly selectedText: string;
  readonly userHome: string;
}

export interface VariableContext {
  readonly appRoot: string | undefined;
  readonly columnNumber: string | undefined;
  readonly cwd: string;
  readonly environment: Readonly<Record<string, string | undefined>>;
  readonly execPath: string | undefined;
  readonly extensionFolder: (id: string) => string | undefined;
  readonly file: string | undefined;
  readonly fileFolder: string | undefined;
  readonly folder: string | undefined;
  readonly folderCount: number;
  readonly folderNamed: (name: string) => string | undefined;
  readonly lineNumber: string | undefined;
  readonly messages: VariableMessages;
  readonly paths: typeof path;
  readonly selectedText: string | undefined;
  readonly setting: (key: string) => unknown;
  readonly userHome: string | undefined;
  readonly windows: boolean;
}

const opener = "${";

export const variableAt = (
  text: string,
  start: number,
): { readonly end: number; readonly variable: Variable } | undefined => {
  if (!text.startsWith(opener, start)) {
    return undefined;
  }
  let depth = 1;
  let index = start + opener.length;
  while (index < text.length) {
    if (text[index] === "{") {
      depth += 1;
    } else if (text[index] === "}") {
      depth -= 1;
      if (depth === 0) {
        break;
      }
    }
    index += 1;
  }
  if (depth !== 0) {
    return undefined;
  }
  const id = text.slice(start, index + 1);
  const inner = text.slice(start + opener.length, index);
  let colon = inner.indexOf(":");
  if (inner === ":") {
    colon = -1;
  }
  if (colon === -1) {
    return { end: index, variable: { argument: undefined, id, name: inner } };
  }
  return {
    end: index,
    variable: { argument: inner.slice(colon + 1), id, name: inner.slice(0, colon) },
  };
};

export const resolveVariables = (
  text: string,
  evaluate: (variable: Variable) => string | undefined,
): string => {
  let current = text;
  const resolved = new Map<string, string>();
  const pending = new Map<string, Variable>();
  const scan = (source: string, chain: readonly string[]): void => {
    let index = 0;
    while (index < source.length) {
      const start = source.indexOf(opener, index);
      if (start === -1) {
        return;
      }
      const found = variableAt(source, start);
      if (found === undefined) {
        index = start + opener.length;
      } else {
        index = found.end + 1;
        const { id } = found.variable;
        const value = resolved.get(id);
        if (!chain.includes(id)) {
          if (value === undefined) {
            pending.set(id, found.variable);
          } else {
            current = current.replaceAll(id, () => value);
            scan(value, [...chain, id]);
          }
        }
      }
    }
  };
  scan(text, []);
  for (let next = pending.values().next(); next.done !== true; next = pending.values().next()) {
    const variable = next.value;
    pending.delete(variable.id);
    const value = evaluate(variable);
    if (value !== undefined) {
      resolved.set(variable.id, value);
      current = current.replaceAll(variable.id, () => value);
      scan(value, [variable.id]);
    }
  }
  return current;
};

const structured = (value: unknown): boolean =>
  typeof value === "object" &&
  value !== null &&
  !Array.isArray(value) &&
  !(value instanceof RegExp) &&
  !(value instanceof Date);

export const evaluateVariable = (variable: Variable, context: VariableContext): string => {
  const { id, name } = variable;
  const { messages, paths } = context;
  let named: string | undefined = undefined;
  if (variable.argument !== "") {
    named = variable.argument;
  }
  const fail = (template: string, ...values: readonly string[]): never => {
    throw new Error(format(template, ...values));
  };
  const drive = (value: string): string => {
    if (context.windows && /^[a-z]:/iu.test(value)) {
      return value.charAt(0).toUpperCase() + value.slice(1);
    }
    return value;
  };
  const file = (): string => {
    if (context.file === undefined || context.file === "") {
      return fail(messages.editor, id);
    }
    return drive(context.file);
  };
  const fileFolder = (): string => {
    const opened = file();
    if (context.fileFolder === undefined || context.fileFolder === "") {
      return fail(messages.fileFolder, id, paths.basename(opened));
    }
    return drive(context.fileFolder);
  };
  const folder = (kind: string): string => {
    if (named !== undefined) {
      return context.folderNamed(named) ?? fail(messages.folderMissing, kind, named);
    }
    if (context.folder !== undefined) {
      return context.folder;
    }
    if (context.folderCount > 1) {
      return fail(messages.folders, kind);
    }
    return fail(messages.folder, kind);
  };
  const scoped = context.folder !== undefined || named !== undefined;
  switch (name) {
    case "env": {
      if (named === undefined) {
        return fail(messages.environment, id);
      }
      let key = named;
      if (context.windows) {
        key = named.toLowerCase();
      }
      return context.environment[key] ?? "";
    }
    case "config": {
      if (named === undefined) {
        return fail(messages.config, id);
      }
      const value = context.setting(named);
      if (value === undefined || value === null) {
        return fail(messages.configMissing, id, named);
      }
      if (structured(value)) {
        return fail(messages.configStructured, id, named);
      }
      return String(value);
    }
    case "extensionInstallFolder": {
      if (named === undefined) {
        return fail(messages.extension, id);
      }
      return context.extensionFolder(named) ?? fail(messages.extensionMissing, id, named);
    }
    case "workspaceRoot":
    case "workspaceFolder": {
      return drive(folder("workspaceFolder"));
    }
    case "cwd": {
      if (!scoped) {
        return context.cwd;
      }
      return drive(folder("cwd"));
    }
    case "workspaceRootFolderName":
    case "workspaceFolderBasename": {
      return drive(paths.basename(folder("workspaceFolderBasename")));
    }
    case "userHome": {
      if (context.userHome === undefined || context.userHome === "") {
        return fail(messages.userHome, id);
      }
      return context.userHome;
    }
    case "lineNumber": {
      if (context.lineNumber === undefined || context.lineNumber === "") {
        return fail(messages.lineNumber, id);
      }
      return context.lineNumber;
    }
    case "columnNumber": {
      if (context.columnNumber === undefined || context.columnNumber === "") {
        return fail(messages.columnNumber, id);
      }
      return context.columnNumber;
    }
    case "selectedText": {
      if (context.selectedText === undefined || context.selectedText === "") {
        return fail(messages.selectedText, id);
      }
      return context.selectedText;
    }
    case "file": {
      return file();
    }
    case "fileWorkspaceFolder": {
      return fileFolder();
    }
    case "fileWorkspaceFolderBasename": {
      return paths.basename(fileFolder());
    }
    case "relativeFile": {
      if (!scoped) {
        return file();
      }
      return paths.relative(folder("relativeFile"), file());
    }
    case "relativeFileDirname": {
      const directory = paths.dirname(file());
      if (!scoped) {
        return directory;
      }
      const relative = paths.relative(folder("relativeFileDirname"), directory);
      if (relative === "") {
        return ".";
      }
      return relative;
    }
    case "fileDirname": {
      return paths.dirname(file());
    }
    case "fileExtname": {
      return paths.extname(file());
    }
    case "fileBasename": {
      return paths.basename(file());
    }
    case "fileBasenameNoExtension": {
      const base = paths.basename(file());
      return base.slice(0, base.length - paths.extname(base).length);
    }
    case "fileDirnameBasename": {
      return paths.basename(paths.dirname(file()));
    }
    case "execPath": {
      if (context.execPath === undefined || context.execPath === "") {
        return id;
      }
      return context.execPath;
    }
    case "execInstallFolder": {
      if (context.appRoot === undefined || context.appRoot === "") {
        return id;
      }
      return context.appRoot;
    }
    case "pathSeparator":
    case "/": {
      return paths.sep;
    }
    case "pathListSeparator":
    case ":": {
      return paths.delimiter;
    }
    default: {
      return id;
    }
  }
};
