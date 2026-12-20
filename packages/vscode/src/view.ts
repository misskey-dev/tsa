import {
  type Animation,
  WheelClassifier,
  animated,
  startAnimation,
  wheelScroll,
  wheelUnits,
} from "./scrolling.ts";
import { type Change, queryCommand, searchResults } from "./results.ts";
import {
  type CollapseResults,
  type ResultRow,
  type RowsInput,
  collapsedByDefault,
  descendantKeys,
  filePaths,
  findNode,
  hitKey,
  nodeKey,
  resultOutline,
  resultRows,
} from "./rows.ts";
import type { DecoratedFile, FileDecoration } from "./decorations.ts";
import type { HostCommand, HostMessage } from "./host.ts";
import { type IconTheme, fileIcon, folderIcon } from "./file-icons.ts";
import {
  type OutlineNode,
  type OutlineOptions,
  type OutlineRoot,
  type QueryFolder,
  type SortOrder,
  type ViewMode,
  otherFilesKey,
  queryFolderKey,
} from "./outline.ts";
import {
  type PathFormat,
  appendedPattern,
  fileTypePattern,
  nativePath,
  uriLabel,
} from "./patterns.ts";
import { type Preview, leadingContext } from "./preview.ts";
import type { ResultQuery, ResultSpan } from "./search-result.ts";
import {
  type ScrollAxis,
  scrollPositionAt,
  scrollPositionCentered,
  scrollPositionPaged,
  slider,
} from "./scrollbar.ts";
import {
  type SearchState,
  completionText,
  countText,
  format,
  noResultsText,
  nothingFound,
  resultsLabel,
} from "./summary.ts";
import { type StickyRow, type TreeShape, stickyOffset, stickyRows, treeShape } from "./sticky.ts";
import { eventMessage, message } from "./message.ts";
import type { CopiedHit } from "./copy.ts";
import type { Failure } from "./translations.ts";
import type { FileReport } from "./worker.ts";
import { InputHistory } from "./history.ts";

export type Strings = Readonly<
  Record<
    | "canceled"
    | "changedFiles"
    | "copyToEditor"
    | "disable"
    | "dismiss"
    | "enable"
    | "entireWorkspace"
    | "exclude"
    | "excludePlaceholder"
    | "excludesDisabled"
    | "fileLabel"
    | "folderLabel"
    | "fromLine"
    | "historyHint"
    | "historyHintOr"
    | "hitLabel"
    | "hitReplaceLabel"
    | "include"
    | "limitHit"
    | "includePlaceholder"
    | "moreLines"
    | "noFolder"
    | "noResults"
    | "noResultsExcluding"
    | "noResultsIn"
    | "noResultsInExcluding"
    | "noResultsOpen"
    | "noResultsOpenExcluding"
    | "noResultsOpenIn"
    | "noResultsOpenInExcluding"
    | "onlyOpenFiles"
    | "openEditors"
    | "openFolder"
    | "openInEditor"
    | "openSettings"
    | "otherFiles"
    | "otherFilesLabel"
    | "pattern"
    | "patternAria"
    | "replace"
    | "replaceAllAction"
    | "replaceAllButton"
    | "replaceAllDisabled"
    | "replacement"
    | "replacementAria"
    | "resultFile"
    | "results"
    | "resultsAria"
    | "resultsEmpty"
    | "resultsFile"
    | "resultsFiles"
    | "searchAgain"
    | "searchAgainAll"
    | "searchReturned"
    | "toggleDetails"
    | "toggleReplace"
    | "useExcludes",
    string
  >
>;

export type ClickMode = "doubleClick" | "singleClick";

export interface FindParameters {
  readonly filesToExclude?: string;
  readonly filesToInclude?: string;
  readonly onlyOpenEditors?: boolean;
  readonly query?: string;
  readonly replace?: string;
  readonly showIncludesExcludes?: boolean;
  readonly triggerSearch?: boolean;
  readonly useExcludeSettingsAndIgnoreFiles?: boolean;
}

export interface Settings {
  readonly actionsPosition: "auto" | "right";
  readonly collapseResults: CollapseResults;
  readonly decorationBadges: boolean;
  readonly decorationColors: boolean;
  readonly defaultViewMode: ViewMode;
  readonly expandMode: ClickMode;
  readonly fastScrollSensitivity: number;
  readonly horizontalScrolling: boolean;
  readonly hoverDelay: number;
  readonly indent: number;
  readonly indentGuides: "always" | "none" | "onHover";
  readonly maxResults: number;
  readonly mouseWheelScrollSensitivity: number;
  readonly multiSelectModifier: "alt" | "ctrlCmd";
  readonly openMode: ClickMode;
  readonly scrollByPage: boolean;
  readonly searchOnType: boolean;
  readonly searchOnTypeDebouncePeriod: number;
  readonly seedOnFocus: boolean;
  readonly showLineNumbers: boolean;
  readonly smoothScrolling: boolean;
  readonly sortOrder: SortOrder;
  readonly stickyScroll: boolean;
  readonly stickyScrollMaxItemCount: number;
}

export interface Folder {
  readonly key: string;
  readonly name: string;
  readonly path: string;
}

export interface FolderResource {
  readonly relative: string;
  readonly root: string;
}

export type RowResource = FolderResource | { readonly path: string };

export interface UntitledDocument {
  readonly language: string;
  readonly name: string;
  readonly path: string;
}

export interface Histories {
  readonly exclude: readonly string[];
  readonly include: readonly string[];
  readonly replace: readonly string[];
  readonly search: readonly string[];
}

export interface Saved {
  readonly details: boolean;
  readonly exclude: string;
  readonly history: Histories;
  readonly include: string;
  readonly onlyOpenEditors: boolean;
  readonly pattern: string;
  readonly replacement: string;
  readonly showReplace: boolean;
  readonly tree: boolean | null;
  readonly useExcludes: boolean;
}

export type RowCommand =
  | "addCursors"
  | "copy"
  | "copyAll"
  | "copyPath"
  | "dismiss"
  | "excludeFileType"
  | "excludeFolder"
  | "expandRecursively"
  | "includeFileType"
  | "replace"
  | "replaceAll"
  | "restrictToFolder"
  | "reveal";

export type ViewCommand =
  | RowCommand
  | "cancel"
  | "clearHistory"
  | "collapseAll"
  | "expandAll"
  | "focusList"
  | "focusNextSearchResult"
  | "focusPreviousSearchResult"
  | "focusSearchFromResults"
  | "openInEditor"
  | "refresh"
  | "scrollUp"
  | "showHover"
  | "toggleQueryDetails"
  | "viewAsList"
  | "viewAsTree";

export interface ScopeRequest {
  readonly exclude: string;
  readonly include: string;
  readonly onlyChangedFiles: boolean;
  readonly onlyOpenEditors: boolean;
  readonly useExcludes: boolean;
}

export type ExtensionMessage =
  | Extract<HostCommand, { readonly type: "files" }>
  | { readonly type: "changedFiles"; readonly available: boolean }
  | { readonly type: "clear" }
  | { readonly type: "command"; readonly command: ViewCommand; readonly row: string | undefined }
  | { readonly type: "decorations"; readonly files: readonly DecoratedFile[] }
  | { readonly type: "error"; readonly error: string }
  | { readonly type: "folders"; readonly folders: readonly Folder[]; readonly format: PathFormat }
  | { readonly type: "icons"; readonly icons: IconTheme | undefined }
  | { readonly type: "notice"; readonly text: string }
  | {
      readonly type: "searchInFolders";
      readonly include: boolean;
      readonly paths: readonly string[];
    }
  | {
      readonly type: "scope";
      readonly folders: readonly QueryFolder[];
      readonly id: number;
      readonly missing: string | undefined;
      readonly paths: readonly string[] | null;
    }
  | { readonly type: "seed"; readonly text: string }
  | {
      readonly type: "find";
      readonly parameters: FindParameters | undefined;
      readonly replace: boolean;
      readonly text: string | undefined;
    }
  | { readonly type: "settings"; readonly settings: Settings }
  | { readonly type: "untitled"; readonly documents: readonly UntitledDocument[] }
  | { readonly type: "state"; readonly state: Saved | undefined }
  | { readonly type: "strings"; readonly strings: Strings }
  | { readonly type: "workbench"; readonly compact: boolean; readonly modernUI: boolean };

export type FocusedRow = "" | "file" | "folder" | "match";

export interface Context {
  readonly collapsible: boolean;
  readonly focus: boolean;
  readonly focusedRow: FocusedRow;
  readonly hasInput: boolean;
  readonly hasPattern: boolean;
  readonly hasResults: boolean;
  readonly inTree: boolean;
  readonly inputFocus: boolean;
  readonly listFocus: boolean;
  readonly replaceActive: boolean;
  readonly searching: boolean;
  readonly stickyScrollFocus: boolean;
}

export interface CopiedFile {
  readonly hits: readonly CopiedHit[];
  readonly path: string;
}

export interface ReplaceConfirmation {
  readonly count: number;
  readonly files: number;
  readonly replacement: string;
}

export type ViewMessage =
  | (Context & { readonly type: "context" })
  | (ScopeRequest & { readonly type: "scope"; readonly id: number })
  | {
      readonly type: "addCursors";
      readonly hits: readonly ResultSpan[];
      readonly resource: RowResource;
    }
  | { readonly type: "copy"; readonly files: readonly CopiedFile[] }
  | { readonly type: "copyHit"; readonly hit: CopiedHit }
  | { readonly type: "copyPath"; readonly resource: RowResource }
  | {
      readonly type: "restrict";
      readonly include: boolean;
      readonly resources: readonly FolderResource[];
    }
  | { readonly type: "decorate"; readonly paths: readonly string[] }
  | { readonly type: "loaded" }
  | { readonly type: "openFolder" }
  | {
      readonly type: "openInEditor";
      readonly files: readonly { readonly hits: readonly ResultSpan[]; readonly path: string }[];
      readonly query: ResultQuery;
    }
  | { readonly type: "preview"; readonly change: Change }
  | {
      readonly type: "replace";
      readonly changes: readonly Change[];
      readonly confirm: ReplaceConfirmation | undefined;
    }
  | {
      readonly type: "reveal";
      readonly end: number;
      readonly path: string;
      readonly pinned: boolean;
      readonly preferFile: boolean;
      readonly preserveFocus: boolean;
      readonly preview: Change | undefined;
      readonly side: boolean;
      readonly start: number;
    }
  | { readonly type: "revealInExplorer"; readonly path: string }
  | { readonly type: "searching"; readonly searching: boolean }
  | { readonly type: "seed" }
  | { readonly type: "settings" }
  | { readonly type: "state"; readonly state: Saved };

interface WebviewApi {
  readonly postMessage: (posted: ViewMessage) => void;
}

declare const acquireVsCodeApi: () => WebviewApi;

const api = acquireVsCodeApi();
const asset = (name: string): URL => new URL(name, import.meta.url);
const rowHeight = 22;
const overscan = 10;
const slowSearch = 2000;
const historyDelay = 2000;
const replaceHistoryDelay = 500;
const replacePreviewDelay = 250;
const openDelay = 75;
const streamDelay = 150;
const hoverOffset = 10;
const hoverGap = 3;
const hoverMargin = 2;
const modifierKeys: ReadonlySet<string> = new Set(["Alt", "Control", "Meta", "Shift"]);
const fileRowIndent = 8;
const maxHover = 999;
const singularExpandLimit = 50;
const centered = 0.5;
const scannedFrom = 2;
const replaceAllKey = "Enter";

const element = <Tag extends keyof HTMLElementTagNameMap>(
  tag: Tag,
  className: string,
  ...children: readonly (Node | string)[]
): HTMLElementTagNameMap[Tag] => {
  const created = document.createElement(tag);
  created.className = className;
  created.append(...children);
  return created;
};

const field = (name: string): HTMLTextAreaElement => {
  const created = element("textarea", `field ${name}`);
  created.rows = 1;
  created.spellcheck = false;
  return created;
};

const toggle = (name: string): HTMLDivElement => {
  const created = element("div", `toggle codicon codicon-${name}`);
  created.role = "checkbox";
  created.tabIndex = 0;
  created.ariaChecked = "false";
  return created;
};

const patternInput = (name: string): HTMLInputElement => {
  const created = element("input", `pattern-input ${name}`);
  created.type = "text";
  created.spellcheck = false;
  return created;
};

let strings: Strings | undefined = undefined;
let settings: Settings = {
  actionsPosition: "right",
  collapseResults: "alwaysExpand",
  decorationBadges: true,
  decorationColors: true,
  defaultViewMode: "list",
  expandMode: "singleClick",
  fastScrollSensitivity: 5,
  horizontalScrolling: false,
  hoverDelay: 1500,
  indent: 8,
  indentGuides: "onHover",
  maxResults: 20_000,
  mouseWheelScrollSensitivity: 1,
  multiSelectModifier: "ctrlCmd",
  openMode: "singleClick",
  scrollByPage: false,
  searchOnType: true,
  searchOnTypeDebouncePeriod: 300,
  seedOnFocus: false,
  showLineNumbers: false,
  smoothScrolling: false,
  sortOrder: "default",
  stickyScroll: true,
  stickyScrollMaxItemCount: 7,
};
let folders: readonly Folder[] = [];
let pathFormat: PathFormat = { home: undefined, ignoreCase: false, separator: "/" };
let icons: IconTheme | undefined = undefined;
const loadedFonts = new Set<string>();

const text = (key: keyof Strings): string => strings?.[key] ?? "";

const toggleReplace = element("button", "toggle-replace codicon");
const pattern = field("pattern");
const patternMessage = element("div", "field-message");
const replacement = field("replacement");
const replaceAll = element("button", "icon-button codicon codicon-replace-all");
const replacementMessage = element("div", "field-message");
const replaceLine = element(
  "div",
  "input-row replace",
  replacement,
  replaceAll,
  replacementMessage,
);
const searchWidget = element(
  "div",
  "search-widget",
  toggleReplace,
  element("div", "input-row search", pattern, patternMessage),
  replaceLine,
);
const more = element("button", "more codicon codicon-search-details");
const includeInput = patternInput("include");
const excludeInput = patternInput("exclude");
const changedToggle = toggle("edit-code");
const openToggle = toggle("book");
const excludesToggle = toggle("exclude");
const includeTitle = element("h4", "");
const excludeTitle = element("h4", "");
const includeBox = element(
  "div",
  "pattern-box",
  includeInput,
  element("div", "controls", changedToggle, openToggle),
);
const excludeBox = element(
  "div",
  "pattern-box",
  excludeInput,
  element("div", "controls", excludesToggle),
);
const details = element(
  "div",
  "query-details",
  more,
  element("div", "file-types includes", includeTitle, includeBox),
  element("div", "file-types excludes", excludeTitle, excludeBox),
);
const errors = element("ul", "errors");
const summary = element("div", "summary");
const firstStatus = element("div", "status");
const secondStatus = element("div", "status");
for (const status of [firstStatus, secondStatus]) {
  status.ariaLive = "polite";
  status.ariaAtomic = "true";
}
const rowsElement = element("div", "rows");
const tree = element("div", "tree", rowsElement);
const thumb = element("div", "slider");
const scrollbar = element("div", "scrollbar vertical", thumb);
const horizontalThumb = element("div", "slider");
const horizontalScrollbar = element("div", "scrollbar horizontal", horizontalThumb);
const shadow = element("div", "shadow");
const leftShadow = element("div", "left-shadow");
const cornerShadow = element("div", "corner-shadow");
const stickyShadow = element("div", "sticky-shadow");
const sticky = element("div", "sticky empty", stickyShadow);
const results = element(
  "div",
  "results",
  tree,
  shadow,
  leftShadow,
  cornerShadow,
  sticky,
  horizontalScrollbar,
  scrollbar,
);
const hoverElement = element("div", "hover");
hoverElement.tabIndex = -1;
const found = searchResults();
const histories = {
  exclude: new InputHistory(),
  include: new InputHistory(),
  replace: new InputHistory(),
  search: new InputHistory(),
};

replaceAll.ariaDisabled = "true";
replaceAll.tabIndex = -1;
tree.role = "tree";
tree.ariaMultiSelectable = "true";
tree.tabIndex = 0;
tree.dataset["vscodeContext"] = JSON.stringify({
  preventDefaultContextMenuItems: true,
  webviewSection: "results",
});
hoverElement.role = "tooltip";
document.body.append(
  element("div", "inputs", searchWidget, details),
  errors,
  element("div", "messages", summary),
  results,
  hoverElement,
  element("div", "aria-container", firstStatus, secondStatus),
);

let showReplace = true;
let detailsShown = false;
let mode: ViewMode | undefined = undefined;
let onlyOpenEditors = false;
let onlyChangedFiles = false;
let useExcludes = true;
let changedAvailable = false;
let finished = false;
let patternChanged = false;
let searchedPattern: string | undefined = undefined;
let canceled = false;
let announcing = false;
let limitHit = false;
let holding = false;
let holdTimer: ReturnType<typeof setTimeout> | undefined = undefined;
let slow = false;
let busy = false;
let slowTimer: ReturnType<typeof setTimeout> | undefined = undefined;
let notice = "";
let generation = 0;
let scopeId = 0;
let scopeKey = "";
let scopePending = false;
let missing: string | undefined = undefined;
let queryFolders: readonly QueryFolder[] | undefined = undefined;
let restored = false;
let rows: readonly ResultRow[] = [];
let rowIndex = new Map<string, number>();
let outlineNodes: readonly OutlineNode[] = [];
let focused: string | undefined = undefined;
let selection: ReadonlySet<string> = new Set();
let anchor: string | undefined = undefined;
let openTimer: ReturnType<typeof setTimeout> | undefined = undefined;
let scheduled = false;
const expansion = new Map<string, boolean>();
const rendered = new Map<string, { readonly element: HTMLElement; readonly signature: string }>();
const stickyRendered = new Map<
  string,
  { readonly element: HTMLElement; readonly signature: string }
>();
let rowShape: TreeShape = { ends: [], parents: [] };
let stickyShown: readonly StickyRow[] = [];
let stickyElements: readonly HTMLElement[] = [];
let stickyFocus = -1;
const previewed = new Map<string, string>();
const fileDecorations = new Map<string, readonly FileDecoration[]>();

const untitledDocuments = new Map<string, UntitledDocument>();
let decorated: ReadonlySet<string> = new Set();
let following:
  | {
      readonly key: string;
      readonly path: string;
      readonly start: number;
      readonly version: number;
    }
  | undefined = undefined;
let context: Context = {
  collapsible: false,
  focus: false,
  focusedRow: "",
  hasInput: false,
  hasPattern: false,
  hasResults: false,
  inTree: false,
  inputFocus: false,
  listFocus: false,
  replaceActive: false,
  searching: false,
  stickyScrollFocus: false,
};

const viewMode = (): ViewMode => mode ?? settings.defaultViewMode;

const replaceReady = (): boolean => found.totals().replacements > 0 && !patternChanged;

const replaceActive = (): boolean => showReplace && replaceReady();

const multiRoot = (): boolean => folders.length > 1;

const directoryLabel = (path: string): string => {
  const slash = path.lastIndexOf("/");
  if (slash === -1) {
    return "";
  }
  let directory = path.slice(0, slash);
  if (directory === "" || directory.endsWith(":")) {
    directory += "/";
  }
  return uriLabel(directory.replaceAll("/", pathFormat.separator), pathFormat);
};

const folderName = (key: string): string =>
  folders.find((folder) => folder.key === key)?.name ?? "";

const parentLabel = (folder: string, relative: string): string => {
  let label = relative;
  if (folder === otherFilesKey) {
    label = uriLabel(relative.replaceAll("/", pathFormat.separator), pathFormat);
  } else if (multiRoot()) {
    label = `${folderName(folder)} • ${relative}`;
  }
  const slash = Math.max(label.lastIndexOf("/"), label.lastIndexOf(pathFormat.separator));
  if (slash === -1) {
    return ".";
  }
  return label.slice(0, slash) || label.slice(0, slash + 1);
};

const itemDescription = (folder: string, relative: string): string => {
  if (folder === otherFilesKey) {
    return directoryLabel(relative);
  }
  const directory = relative.slice(0, Math.max(relative.lastIndexOf("/"), 0));
  if (!multiRoot()) {
    return directory;
  }
  if (directory === "") {
    return folderName(folder);
  }
  return `${folderName(folder)} • ${directory}`;
};

const queryRoot = (queried: QueryFolder, index: number): OutlineRoot => {
  if (queried.base === "") {
    return {
      ...queried,
      description: "",
      index,
      key: queryFolderKey(queried),
      name: folderName(queried.folder),
    };
  }
  return {
    ...queried,
    description: itemDescription(queried.folder, queried.base),
    index,
    key: queryFolderKey(queried),
    name: queried.base.slice(queried.base.lastIndexOf("/") + 1) || queried.base,
  };
};

const roots = (): readonly OutlineRoot[] => {
  const queried = queryFolders ?? folders.map(({ key }) => ({ base: "", folder: key }));
  return [
    ...queried.map(queryRoot),
    {
      base: "",
      description: "",
      folder: otherFilesKey,
      index: queried.length,
      key: otherFilesKey,
      name: text("otherFiles"),
    },
  ];
};

const outlineOptions = (): OutlineOptions => ({
  description: itemDescription,
  ignoreCase: pathFormat.ignoreCase,
  mode: viewMode(),
  sortOrder: settings.sortOrder,
});

const savedMode = (): boolean | null => {
  if (mode === undefined) {
    return null;
  }
  return mode === "tree";
};

const closest = (target: EventTarget | null, selector: string): HTMLElement | undefined => {
  if (target instanceof Element) {
    return target.closest<HTMLElement>(selector) ?? undefined;
  }
  return undefined;
};

const editorModifier = (event: KeyboardEvent): boolean => {
  if (isMac) {
    return event.metaKey;
  }
  return event.altKey;
};

const primaryModifier = (event: KeyboardEvent): boolean => {
  if (isMac) {
    return event.metaKey;
  }
  return event.ctrlKey;
};

const saved = (): Saved => ({
  details: detailsShown,
  exclude: excludeInput.value,
  history: {
    exclude: histories.exclude.entries(),
    include: histories.include.entries(),
    replace: histories.replace.entries(),
    search: histories.search.entries(),
  },
  include: includeInput.value,
  onlyOpenEditors,
  pattern: pattern.value,
  replacement: replacement.value,
  showReplace,
  tree: savedMode(),
  useExcludes,
});

const save = (): void => {
  if (restored) {
    api.postMessage({ state: saved(), type: "state" });
  }
};

const focusedRow = (): FocusedRow => {
  if (document.activeElement !== tree || focused === undefined) {
    return "";
  }
  const row = rows[rowIndex.get(focused) ?? -1];
  if (row === undefined) {
    return "";
  }
  if (row.kind === "hit") {
    return "match";
  }
  if (row.kind === "file") {
    return "file";
  }
  if (row.kind === "folder" || row.kind === "root") {
    return "folder";
  }
  return "";
};

const publish = (): void => {
  const next: Context = {
    collapsible: rows.some(
      (row) => row.kind === "hit" || row.kind === "failure" || expansion.get(row.key) === true,
    ),
    focus: document.hasFocus(),
    focusedRow: focusedRow(),
    hasInput:
      pattern.value !== "" ||
      replacement.value !== "" ||
      includeInput.value !== "" ||
      excludeInput.value !== "",
    hasPattern: pattern.value !== "",
    hasResults: found.totals().files > 0,
    inTree: viewMode() === "tree",
    inputFocus:
      document.activeElement instanceof HTMLInputElement ||
      document.activeElement instanceof HTMLTextAreaElement,
    listFocus: document.activeElement === tree || document.activeElement === sticky,
    replaceActive: replaceActive(),
    searching: slow,
    stickyScrollFocus: document.activeElement === sticky,
  };
  if (JSON.stringify(next) !== JSON.stringify(context)) {
    context = next;
    api.postMessage({ ...next, type: "context" });
  }
};

window.addEventListener("focus", publish);
window.addEventListener("blur", publish);

// Hover

let hoverTimer: ReturnType<typeof setTimeout> | undefined = undefined;
let hoverTarget: HTMLElement | undefined = undefined;
let hoverX = 0;
let hoverReturn: HTMLElement | undefined = undefined;
const hoverTexts = new WeakMap<HTMLElement, () => string>();
const hoverPlacement = new WeakMap<HTMLElement, "element" | "mouse">();

const hideHover = (): void => {
  clearTimeout(hoverTimer);
  hoverTimer = undefined;
  hoverTarget = undefined;
  hoverReturn = undefined;
  hoverElement.classList.remove("visible");
};

const fillHover = (target: HTMLElement): boolean => {
  const content = hoverTexts.get(target)?.() ?? "";
  if (content === "" || !target.isConnected) {
    return false;
  }
  hoverElement.textContent = content;
  hoverElement.style.maxWidth = `${Math.max(document.documentElement.clientWidth - hoverMargin - hoverMargin, 0)}px`;
  hoverElement.classList.add("visible");
  return true;
};

const placeHover = (box: DOMRect, x: number, y: number): void => {
  const { offsetHeight: height, offsetWidth: width } = hoverElement;
  const right = document.documentElement.clientWidth;
  let left = x;
  let top = y;
  if (left + width + hoverMargin > right) {
    left = Math.max(right - width - hoverMargin, 0);
  }
  if (top + height > window.innerHeight - hoverMargin && box.top - height - hoverGap >= 0) {
    top = box.top - height - hoverGap;
  }
  hoverElement.style.left = `${Math.max(left, 0)}px`;
  hoverElement.style.top = `${top}px`;
};

const placeUnder = (target: HTMLElement): void => {
  const box = target.getBoundingClientRect();
  placeHover(
    box,
    box.left + (box.width - hoverElement.offsetWidth) * centered,
    box.bottom + hoverGap,
  );
};

const showHover = (target: HTMLElement): void => {
  if (!fillHover(target)) {
    return;
  }
  if (hoverPlacement.get(target) === "mouse") {
    const box = target.getBoundingClientRect();
    placeHover(box, hoverX + hoverOffset, box.bottom);
    return;
  }
  placeUnder(target);
};

const focusHover = (target: HTMLElement, place: () => void): void => {
  const { activeElement } = document;
  hideHover();
  if (!fillHover(target)) {
    return;
  }
  place();
  if (activeElement instanceof HTMLElement) {
    hoverReturn = activeElement;
  }
  hoverElement.focus();
};

const placeBelow = (under: HTMLElement): void => {
  const box = under.getBoundingClientRect();
  placeHover(box, box.left, box.bottom);
};

const hoverable = (
  target: HTMLElement,
  content: () => string,
  placement: "element" | "mouse",
): void => {
  hoverTexts.set(target, content);
  hoverPlacement.set(target, placement);
};

document.addEventListener("pointerover", (event) => {
  const target = closest(event.target, ".hover-target");
  if (target === hoverTarget || document.activeElement === hoverElement) {
    return;
  }
  hideHover();
  if (target === undefined) {
    return;
  }
  hoverTarget = target;
  hoverX = event.clientX;
  hoverTimer = setTimeout(() => {
    if (hoverTarget === target) {
      showHover(target);
    }
  }, settings.hoverDelay);
});

document.addEventListener("pointermove", (event) => {
  if (hoverTarget !== undefined && !hoverElement.classList.contains("visible")) {
    hoverX = event.clientX;
  }
});

document.addEventListener("pointerdown", hideHover, { capture: true });
document.addEventListener(
  "keydown",
  (event) => {
    if (document.activeElement !== hoverElement) {
      hideHover();
      return;
    }
    if (modifierKeys.has(event.key)) {
      return;
    }
    event.preventDefault();
    const back = hoverReturn;
    hideHover();
    back?.focus();
  },
  { capture: true },
);
hoverElement.addEventListener("blur", hideHover);
document.documentElement.addEventListener("pointerleave", hideHover);

const describe = (target: HTMLElement, label: () => string): void => {
  target.classList.add("hover-target");
  hoverable(target, label, "element");
};

// Summary

const searchAgainAll = (): void => {
  includeInput.value = "";
  excludeInput.value = "";
  onlyOpenEditors = false;
  onlyChangedFiles = false;
  paintToggles();
  query();
  pattern.focus();
};

const link = (label: string, act: () => void, title = ""): HTMLAnchorElement => {
  const created = element("a", "link", label);
  created.href = "#";
  if (title !== "") {
    describe(created, () => title);
  }
  created.addEventListener("click", (event) => {
    event.preventDefault();
    act();
  });
  return created;
};

const filters = (): { exclude: string; include: string } => ({
  exclude: excludeInput.value.trim(),
  include: includeInput.value.trim(),
});

const replaceAllLabel = (): string => {
  if (!replaceReady()) {
    return text("replaceAllDisabled");
  }
  return text("replaceAllButton");
};

const paintReplaceAll = (): void => {
  const ready = replaceReady();
  replaceAll.ariaDisabled = String(!ready);
  if (ready) {
    replaceAll.tabIndex = 0;
  } else {
    replaceAll.tabIndex = -1;
  }
  replaceAll.ariaLabel = replaceAllLabel();
};

const searchState = (): SearchState => ({
  blank: pattern.value.trim() === "",
  failed:
    errors.childElementCount > 0 ||
    patternMessage.textContent !== "" ||
    replacementMessage.textContent !== "",
  finished,
});

const announceCompletion = (): void => {
  if (strings === undefined) {
    return;
  }
  const { exclude, include } = filters();
  const announced = completionText(strings, found.totals(), searchState(), {
    canceled,
    exclude,
    include,
    onlyOpenEditors,
  });
  if (announced !== undefined) {
    announce(announced);
  }
};

const summarize = (): void => {
  paintReplaceAll();
  publish();
  if (strings === undefined) {
    return;
  }
  const totals = found.totals();
  tree.ariaLabel = resultsLabel(strings, totals, searchedPattern);
  const state = searchState();
  summary.replaceChildren();
  if (notice !== "") {
    summary.append(notice);
  } else if (nothingFound(totals, state) && folders.length === 0) {
    summary.append(
      element(
        "p",
        "",
        text("noFolder"),
        link(text("openFolder"), () => {
          api.postMessage({ type: "openFolder" });
        }),
      ),
    );
  } else if (nothingFound(totals, state) && canceled) {
    summary.append(
      text("canceled"),
      link(text("searchAgain"), () => {
        query(true);
        pattern.focus();
      }),
    );
  } else if (nothingFound(totals, state)) {
    const { exclude, include } = filters();
    summary.append(noResultsText(strings, { exclude, include, onlyOpenEditors }));
    if (include !== "" || exclude !== "") {
      summary.append(link(text("searchAgainAll"), searchAgainAll));
    } else {
      summary.append(
        link(text("openSettings"), () => {
          api.postMessage({ type: "settings" });
        }),
      );
    }
  } else if (totals.hits > 0) {
    summary.append(countText(strings, totals));
    if (!useExcludes) {
      summary.append(
        element(
          "span",
          "",
          ` - ${text("excludesDisabled")} `,
          "(",
          link(
            text("enable"),
            () => {
              showDetails(false, true);
              useExcludes = true;
              paintToggles();
              query();
            },
            text("useExcludes"),
          ),
          ")",
        ),
      );
    }
    if (onlyOpenEditors) {
      summary.append(
        element(
          "span",
          "",
          ` - ${text("onlyOpenFiles")} `,
          "(",
          link(
            text("disable"),
            () => {
              showDetails(false, true);
              onlyOpenEditors = false;
              paintToggles();
              query();
            },
            text("entireWorkspace"),
          ),
          ")",
        ),
      );
    }
    summary.append(
      " - ",
      link(
        text("openInEditor"),
        () => {
          openInEditor();
        },
        text("copyToEditor"),
      ),
    );
  }
  if (limitHit && finished && !state.blank) {
    summary.append(
      element(
        "div",
        "provider-message",
        element("span", "codicon codicon-warning"),
        text("limitHit"),
      ),
    );
  }
};

const report = (error: string): void => {
  errors.append(element("li", "error", error));
};

// Rows

const action = (name: string, title: () => string, act: () => void): HTMLButtonElement => {
  const created = element("button", `action codicon codicon-${name}`);
  created.ariaLabel = title();
  created.tabIndex = -1;
  describe(created, title);
  created.addEventListener("click", (event) => {
    event.stopPropagation();
    act();
  });
  return created;
};

const flatten = (line: string): string => line.replaceAll(/\s*(?:\r\n|\r|\n)\s*/gu, " ");

const hitPreview = (hit: Preview): HTMLSpanElement => {
  const line = element(
    "span",
    "preview",
    leadingContext(hit.before),
    element("span", "match", hit.match),
  );
  if (replaceActive() && hit.replacement !== undefined) {
    line.classList.add("replaced");
    line.append(element("span", "replacement", flatten(hit.replacement)));
  }
  line.append(hit.after);
  return line;
};

const hitTitle = (hit: Preview): string => {
  let middle = hit.match;
  if (replaceActive() && hit.replacement !== undefined) {
    middle = hit.replacement;
  }
  return `${hit.before}${middle}${hit.after}`.trim().slice(0, maxHover);
};

const paint = (target: HTMLElement, definition: ReturnType<typeof fileIcon>): void => {
  target.hidden = definition === undefined;
  target.textContent = definition?.character ?? "";
  target.style.color = definition?.color ?? "";
  target.style.fontFamily = definition?.family ?? "";
  target.style.fontSize = definition?.size ?? "";
  let image = "";
  if (definition?.image !== undefined) {
    image = `url(${JSON.stringify(definition.image)})`;
  }
  target.style.backgroundImage = image;
};

const rowSection = (row: ResultRow): string => {
  if (row.kind === "hit") {
    return "match";
  }
  if (row.kind === "root") {
    return "folder";
  }
  return row.kind;
};

const resourcePath = (root: string, relative: string): string => {
  if (root === otherFilesKey) {
    return relative.replaceAll("/", pathFormat.separator);
  }
  return nativePath(
    folders.find(({ key }) => key === root)?.path ?? "",
    relative,
    pathFormat.separator,
  );
};

const resourceLabel = (root: string, relative: string): string =>
  uriLabel(resourcePath(root, relative), pathFormat);

const folderRelative = (root: OutlineRoot, relative: string): string => {
  if (root.base === "") {
    return relative;
  }
  if (relative === "") {
    return root.base;
  }
  return `${root.base}/${relative}`;
};

const nodeRoot = (node: OutlineNode): OutlineRoot | undefined => {
  if (node.kind === "file" || node.root.key === otherFilesKey) {
    return undefined;
  }
  return node.root;
};

const fileTitle = (file: FileReport): readonly string[] => {
  const label = resourceLabel(file.root, file.relative);
  const untitled = untitledDocuments.get(file.path);
  if (untitled === undefined || untitled.name === label) {
    return [label];
  }
  return [untitled.name, label];
};

const rowTitle = (row: ResultRow): string => {
  const { node, report: file } = row;
  if (row.kind === "hit" && file !== undefined) {
    const hit = file.hits[row.hit];
    if (hit !== undefined) {
      return hitTitle(hit);
    }
  }
  if (row.kind === "file" && file !== undefined) {
    return [...fileTitle(file), ...decorationTooltips(file.path)].join(" • ");
  }
  if (node !== undefined && node.kind === "folder") {
    return resourceLabel(node.root.folder, folderRelative(node.root, node.relative));
  }
  if (node !== undefined && node.kind === "root" && node.root.key !== otherFilesKey) {
    return resourceLabel(node.root.folder, node.root.base);
  }
  return "";
};

const fileActions = (row: ResultRow): HTMLSpanElement => {
  const actions = element("span", "actions");
  if (
    row.kind === "hit" &&
    replaceActive() &&
    row.report?.hits[row.hit]?.replacement !== undefined
  ) {
    actions.append(
      action(
        "replace",
        () => text("replace"),
        () => {
          runCommand("replace", row.key);
        },
      ),
    );
  }
  if (row.kind !== "hit" && row.kind !== "failure" && replaceActive() && rowReplacements(row) > 0) {
    actions.append(
      action(
        "replace-all",
        () => text("replaceAllAction"),
        () => {
          runCommand("replaceAll", row.key);
        },
      ),
    );
  }
  if (row.kind !== "failure") {
    actions.append(
      action(
        "close",
        () => text("dismiss"),
        () => {
          runCommand("dismiss", row.key);
          tree.focus({ preventScroll: true });
        },
      ),
    );
  }
  return actions;
};

const rowReplacements = (row: ResultRow): number =>
  found.changes(rowFiles(row), undefined).reduce((total, { hits }) => total + hits.length, 0);

const rowFiles = (row: ResultRow): readonly string[] => {
  if (row.node !== undefined) {
    return filePaths(row.node);
  }
  if (row.report !== undefined) {
    return [row.report.path];
  }
  return [];
};

const expandable = (row: ResultRow): boolean => row.kind !== "hit" && row.kind !== "failure";

const expanded = (row: ResultRow): boolean => expansion.get(row.key) === true;

const lineNumberText = (hit: Preview): string => {
  const extra = hit.lines.length - 1;
  let shown = "";
  if (settings.showLineNumbers) {
    shown = `${hit.line + 1}:`;
  }
  if (extra > 0) {
    shown += `+${extra}`;
  }
  return shown;
};

const lineNumberTitle = (hit: Preview): string => {
  const extra = hit.lines.length - 1;
  let title = "";
  if (settings.showLineNumbers) {
    title = `${format(text("fromLine"), hit.line + 1)} `;
  }
  if (extra > 0) {
    title += `+ ${format(text("moreLines"), extra)}`;
  }
  return title;
};

const rowLabel = (row: ResultRow): string => {
  const { node, report: file } = row;
  if (row.kind === "hit" && file !== undefined) {
    const hit = file.hits[row.hit];
    if (hit === undefined) {
      return "";
    }
    const lineText = `${hit.before}${hit.match}${hit.after}`;
    if (replaceActive() && hit.replacement !== undefined) {
      return format(
        text("hitReplaceLabel"),
        lineText,
        hit.character + 1,
        hit.match,
        hit.replacement,
      );
    }
    return format(text("hitLabel"), lineText, hit.character + 1, hit.match);
  }
  if (node?.kind === "file" && file !== undefined) {
    return format(text("fileLabel"), node.count, node.name, parentLabel(file.root, file.relative));
  }
  if (node?.kind === "folder") {
    return format(text("folderLabel"), node.count, node.names.join("/"));
  }
  if (node?.kind === "root" && node.root.key === otherFilesKey) {
    return format(text("otherFilesLabel"), node.count);
  }
  if (node?.kind === "root") {
    return format(text("folderLabel"), node.count, node.root.name);
  }
  return "";
};

const rowReplacement = (row: ResultRow): boolean | string | undefined => {
  if (row.kind === "hit") {
    return row.report?.hits[row.hit]?.replacement;
  }
  return rowReplacements(row) > 0;
};

const decorationTooltips = (path: string): readonly string[] => [
  ...new Set(
    (fileDecorations.get(path) ?? []).flatMap(({ tooltip }) => {
      if (tooltip === undefined || tooltip.trim() === "") {
        return [];
      }
      return [tooltip];
    }),
  ),
];

const decorationColor = (decorations: readonly FileDecoration[]): string =>
  decorations.reduceRight((rest, { color }) => {
    if (color === undefined) {
      return rest;
    }
    return `var(--vscode-${color.replaceAll(".", "-")}, ${rest})`;
  }, "inherit");

const decorate = (created: HTMLElement, contents: HTMLElement, path: string): void => {
  const decorations = fileDecorations.get(path) ?? [];
  if (decorations.length === 0) {
    return;
  }
  created.style.setProperty("--decoration", decorationColor(decorations));
  created.classList.toggle("decorated", settings.decorationColors);
  const letters = decorations.flatMap(({ letter }) => {
    if (letter === undefined || letter === "") {
      return [];
    }
    return [letter];
  });
  if (settings.decorationBadges && letters.length > 0) {
    contents.append(element("span", "decoration", letters.join(", ")));
  }
};

const rowDecorations = (row: ResultRow): readonly FileDecoration[] | undefined => {
  if (row.kind !== "file" || row.node === undefined) {
    return undefined;
  }
  return fileDecorations.get(row.node.key);
};

const signature = (row: ResultRow): string => {
  const { node, report: file } = row;
  return JSON.stringify([
    row.kind,
    row.level,
    row.ancestors,
    expanded(row),
    node?.count,
    file?.version,
    file?.error,
    row.hit,
    rowReplacement(row),
    rowDecorations(row),
    untitledDocuments.get(file?.path ?? ""),
    showReplace,
    replaceActive(),
    settings.indent,
    settings.showLineNumbers,
  ]);
};

const labelElement = (node: OutlineNode): HTMLSpanElement => {
  if (node.kind === "folder") {
    const label = element("span", "name");
    for (const [index, name] of node.names.entries()) {
      if (index > 0) {
        label.append(element("span", "label-separator", "/"));
      }
      label.append(name);
    }
    return label;
  }
  if (node.kind === "root") {
    return element("span", "name", node.root.name);
  }
  return element("span", "name", untitledDocuments.get(node.key)?.name ?? node.name);
};

const rowIcon = (row: ResultRow): ReturnType<typeof fileIcon> => {
  const { node } = row;
  if (icons === undefined || node === undefined) {
    return undefined;
  }
  if (node.kind === "file") {
    return fileIcon(icons, node.name, untitledDocuments.get(node.key)?.language);
  }
  if (node.kind === "folder") {
    return folderIcon(icons, node.names.at(-1) ?? "", { expanded: expanded(row), root: false });
  }
  if (node.root.key === otherFilesKey) {
    return undefined;
  }
  return folderIcon(icons, node.root.name, {
    expanded: expanded(row),
    root: node.root.base === "",
  });
};

const createRow = (row: ResultRow): HTMLElement => {
  const created = element("div", `row ${row.kind} hover-target`);
  created.role = "treeitem";
  created.ariaLevel = String(row.level);
  created.ariaLabel = rowLabel(row);
  created.dataset["vscodeContext"] = JSON.stringify({
    preventDefaultContextMenuItems: true,
    row: row.key,
    webviewSection: rowSection(row),
  });
  created.dataset["key"] = row.key;
  created.draggable = row.kind === "file" || row.kind === "hit";
  hoverable(created, () => rowTitle(row), "mouse");
  const indent = element("div", "indent");
  for (const ancestor of row.ancestors) {
    const guide = element("div", "guide");
    guide.dataset["key"] = ancestor;
    indent.append(guide);
  }
  const twistie = element("div", "twistie");
  twistie.style.paddingLeft = `${fileRowIndent + (row.level - 1) * settings.indent}px`;
  if (expandable(row)) {
    twistie.classList.add("codicon", "codicon-tree-item-expanded", "collapsible");
    twistie.classList.toggle("collapsed", !expanded(row));
    created.ariaExpanded = String(expanded(row));
  }
  const contents = element("div", "contents");
  created.append(indent, twistie, contents);
  const { node, report: file } = row;
  if (row.kind === "failure" && file !== undefined) {
    contents.append(element("span", "preview", file.error ?? ""));
    return created;
  }
  if (row.kind === "hit" && file !== undefined) {
    const hit = file.hits[row.hit];
    if (hit !== undefined) {
      const number = element("span", "line-number hover-target", lineNumberText(hit));
      number.classList.toggle("shown", number.textContent !== "");
      hoverable(number, () => lineNumberTitle(hit), "mouse");
      contents.append(number, hitPreview(hit), fileActions(row));
    }
    return created;
  }
  if (node === undefined) {
    return created;
  }
  if (node.kind !== "root" || node.root.key !== otherFilesKey) {
    const iconElement = element("span", "file-icon");
    paint(iconElement, rowIcon(row));
    contents.append(iconElement);
  }
  const label = element("span", "label");
  label.append(labelElement(node));
  contents.append(label);
  if (node.kind === "file" && node.description !== "") {
    label.append(element("span", "description", node.description));
  }
  if (node.kind === "file") {
    decorate(created, contents, node.key);
  }
  if (node.kind === "root" && viewMode() === "list" && node.root.base !== "") {
    label.append(element("span", "description", node.root.description));
  }
  contents.append(element("span", "badge", String(node.count)), fileActions(row));
  return created;
};

const activeGuide = (key: string | undefined): string | undefined => {
  const row = rows[rowIndex.get(key ?? "") ?? -1];
  if (row === undefined) {
    return undefined;
  }
  if (expandable(row) && expanded(row)) {
    return row.key;
  }
  return row.ancestors.at(-1);
};

const activeGuides = (): ReadonlySet<string> =>
  new Set([focused, ...selection].map(activeGuide).filter((key) => key !== undefined));

const stickyRow = (row: ResultRow): HTMLElement => {
  const created = createRow(row);
  created.removeAttribute("aria-level");
  created.draggable = false;
  return created;
};

const markSticky = (): void => {
  const active = document.activeElement === sticky;
  for (const [at, shown] of stickyElements.entries()) {
    shown.classList.toggle("passive-focused", at === stickyFocus);
    shown.classList.toggle("focused", active && at === stickyFocus);
  }
};

const currentSticky = (): readonly StickyRow[] => {
  if (!settings.stickyScroll) {
    return [];
  }
  return stickyRows({
    maxCount: settings.stickyScrollMaxItemCount,
    rowHeight,
    scrollTop: tree.scrollTop,
    shape: rowShape,
    viewHeight: tree.clientHeight,
  });
};

const stickyHeight = (placed: readonly StickyRow[]): number => {
  const last = placed.at(-1);
  if (last === undefined) {
    return 0;
  }
  return last.position + rowHeight;
};

const renderSticky = (active: ReadonlySet<string>): void => {
  const placed = currentSticky();
  const kept = new Set<string>();
  const shown: HTMLElement[] = [];
  for (const { index, position } of placed) {
    const row = rows[index]!;
    const mark = signature(row);
    let entry = stickyRendered.get(row.key);
    if (entry === undefined || entry.signature !== mark) {
      entry?.element.remove();
      entry = { element: stickyRow(row), signature: mark };
      stickyRendered.set(row.key, entry);
    }
    entry.element.style.top = `${position}px`;
    for (const guide of entry.element.querySelectorAll<HTMLElement>(".guide")) {
      guide.classList.toggle("active", active.has(guide.dataset["key"] ?? ""));
    }
    kept.add(row.key);
    shown.push(entry.element);
  }
  for (const [key, entry] of stickyRendered) {
    if (!kept.has(key)) {
      entry.element.remove();
      stickyRendered.delete(key);
    }
  }
  const ordered = [...shown].reverse();
  if (ordered.some((each, at) => sticky.children[at] !== each)) {
    sticky.replaceChildren(...ordered, stickyShadow);
  }
  const height = stickyHeight(placed);
  sticky.classList.toggle("empty", placed.length === 0);
  sticky.style.height = `${height}px`;
  tree.style.clipPath = "";
  if (height > 0) {
    tree.style.clipPath = `inset(${height}px 0 0 0)`;
  }
  stickyShown = placed;
  stickyElements = shown;
  if (placed.length === 0) {
    stickyFocus = -1;
    sticky.tabIndex = -1;
    if (document.activeElement === sticky) {
      tree.focus({ preventScroll: true });
    }
  } else {
    stickyFocus = Math.min(Math.max(stickyFocus, 0), placed.length - 1);
    sticky.tabIndex = 0;
  }
  markSticky();
};

const render = (): void => {
  rowsElement.style.height = `${rows.length * rowHeight}px`;
  const first = Math.max(Math.floor(tree.scrollTop / rowHeight) - overscan, 0);
  const last = Math.min(
    Math.ceil((tree.scrollTop + tree.clientHeight) / rowHeight) + overscan,
    rows.length,
  );
  const kept = new Set<string>();
  const active = activeGuides();
  for (let index = first; index < last; index += 1) {
    const row = rows[index]!;
    const mark = signature(row);
    let entry = rendered.get(row.key);
    if (entry === undefined || entry.signature !== mark) {
      entry?.element.remove();
      entry = { element: createRow(row), signature: mark };
      rowWidths.delete(row.key);
      rendered.set(row.key, entry);
    }
    const { element: shown } = entry;
    shown.style.top = `${index * rowHeight}px`;
    shown.id = `row-${index}`;
    shown.classList.toggle("focused", row.key === focused);
    shown.classList.toggle("selected", selection.has(row.key));
    if (selection.has(row.key)) {
      shown.ariaSelected = "true";
    } else {
      shown.removeAttribute("aria-selected");
    }
    for (const guide of shown.querySelectorAll<HTMLElement>(".guide")) {
      guide.classList.toggle("active", active.has(guide.dataset["key"] ?? ""));
    }
    if (shown.parentElement !== rowsElement) {
      rowsElement.append(shown);
    }
    kept.add(row.key);
  }
  for (const [key, entry] of rendered) {
    if (!kept.has(key)) {
      entry.element.remove();
      rendered.delete(key);
    }
  }
  const index = rowIndex.get(focused ?? "");
  if (index === undefined) {
    tree.removeAttribute("aria-activedescendant");
  } else {
    tree.setAttribute("aria-activedescendant", `row-${index}`);
  }
  renderSticky(active);
  measureRows();
  layoutScrollbar();
};

const onlyFolder = (node: OutlineNode | undefined): boolean =>
  node !== undefined &&
  node.kind !== "file" &&
  node.children.length === 1 &&
  node.children[0]?.kind === "folder";

const expandedByDefault = (key: string, shape: Omit<ResultRow, "ancestors" | "level">): boolean => {
  const known = expansion.get(key);
  if (known !== undefined) {
    return known;
  }
  const open =
    onlyFolder(shape.node) ||
    !collapsedByDefault(shape.kind, shape.count, settings.collapseResults);
  expansion.set(key, open);
  return open;
};

const rowsInput = (): Omit<RowsInput, "expanded"> => ({
  options: outlineOptions(),
  reports: found.reports(),
  roots: roots(),
});

const sendPreviews = (): void => {
  for (const [path, sent] of previewed) {
    const [change] = found.changes([path], undefined);
    const next = JSON.stringify(change);
    if (change !== undefined && next !== sent) {
      previewed.set(path, next);
      api.postMessage({ change, type: "preview" });
    }
  }
};

const sendDecorated = (): void => {
  const paths = found.paths();
  if (paths.length === decorated.size && paths.every((path) => decorated.has(path))) {
    return;
  }
  decorated = new Set(paths);
  api.postMessage({ paths, type: "decorate" });
};

const rebuild = (): void => {
  const input = rowsInput();
  outlineNodes = resultOutline(input);
  rows = resultRows({ ...input, expanded: expandedByDefault });
  rowIndex = new Map(rows.map(({ key }, index) => [key, index]));
  forgetRowWidths();
  rowShape = treeShape(rows);
  followedHit();
  if (focused !== undefined && !rowIndex.has(focused)) {
    focused = undefined;
  }
  selection = new Set([...selection].filter((key) => rowIndex.has(key)));
  if (anchor !== undefined && !rowIndex.has(anchor)) {
    anchor = undefined;
  }
  results.classList.toggle("always", settings.indentGuides === "always");
  results.classList.toggle("no-guides", settings.indentGuides === "none");
  render();
  publish();
  sendPreviews();
  sendDecorated();
};

const refreshRows = (): void => {
  if (scheduled) {
    return;
  }
  scheduled = true;
  requestAnimationFrame(() => {
    scheduled = false;
    rebuild();
  });
};

const revealPadding = (row: ResultRow): number => {
  if (!settings.stickyScroll) {
    return 0;
  }
  return stickyOffset(row.ancestors.length, settings.stickyScrollMaxItemCount, rowHeight);
};

const scrollToRow = (key: string): void => {
  const index = rowIndex.get(key);
  const row = rows[index ?? -1];
  if (index === undefined || row === undefined) {
    return;
  }
  const padding = revealPadding(row);
  const top = index * rowHeight;
  const bottom = top + rowHeight;
  const viewBottom = tree.scrollTop + tree.clientHeight;
  if (top < tree.scrollTop + padding && bottom >= viewBottom) {
    return;
  }
  if (top < tree.scrollTop + padding || (bottom >= viewBottom && rowHeight >= tree.clientHeight)) {
    setScrollTop(top - padding);
  } else if (bottom >= viewBottom) {
    setScrollTop(bottom - tree.clientHeight);
  }
};

const keySet = (key: string | undefined): ReadonlySet<string> => {
  if (key === undefined) {
    return new Set();
  }
  return new Set([key]);
};

const select = (key: string | undefined): void => {
  focused = key;
  anchor = key;
  selection = keySet(key);
  if (key !== undefined) {
    scrollToRow(key);
  }
  render();
  publish();
};

const focusRow = (key: string): void => {
  select(key);
  tree.focus({ preventScroll: true });
};

const focusOnly = (key: string): void => {
  focused = key;
  render();
  tree.focus({ preventScroll: true });
  publish();
};

const setExpanded = (keys: readonly string[], open: boolean): void => {
  for (const key of keys) {
    expansion.set(key, open);
  }
  rebuild();
};

const rowAt = (key: string | undefined): ResultRow | undefined =>
  rows[rowIndex.get(key ?? "") ?? -1];

const rowNode = (row: ResultRow | undefined): OutlineNode | undefined => {
  if (row?.node !== undefined) {
    return row.node;
  }
  return undefined;
};

// Opening

interface OpenOptions {
  readonly pinned: boolean;
  readonly preferFile: boolean;
  readonly preserveFocus: boolean;
  readonly side: boolean;
}

const openHit = (row: ResultRow, options: OpenOptions): void => {
  const file = row.report;
  if (row.kind !== "hit" || file === undefined) {
    return;
  }
  const hit = file.hits[row.hit];
  if (hit === undefined) {
    return;
  }
  let preview: Change | undefined = undefined;
  if (replaceActive() && hit.replacement !== undefined) {
    [preview] = found.changes([file.path], undefined);
  }
  if (preview !== undefined) {
    previewed.set(file.path, JSON.stringify(preview));
  }
  api.postMessage({
    end: hit.end,
    path: file.path,
    pinned: options.pinned,
    preferFile: options.preferFile,
    preserveFocus: options.preserveFocus,
    preview,
    side: options.side,
    start: hit.start,
    type: "reveal",
  });
};

const open = (key: string | undefined, pinned: boolean, side = false): void => {
  const row = rowAt(key);
  if (row === undefined) {
    return;
  }
  if (row.kind === "hit") {
    openHit(row, { pinned, preferFile: false, preserveFocus: !pinned, side });
    return;
  }
  if (expandable(row)) {
    setExpanded([row.key], !expanded(row));
  }
};

// Commands

const announcementLimit = 20_000;

const writeStatus = (status: HTMLElement, announced: string): void => {
  status.textContent = announced.slice(0, announcementLimit);
  status.style.visibility = "hidden";
  status.style.visibility = "visible";
};

const announce = (announced: string): void => {
  if (firstStatus.textContent === announced) {
    firstStatus.replaceChildren();
    writeStatus(secondStatus, announced);
  } else {
    secondStatus.replaceChildren();
    writeStatus(firstStatus, announced);
  }
};

const stepMatch = (step: number): void => {
  const every = resultRows({ ...rowsInput(), expanded: () => true });
  const order = new Map(every.map(({ key }, index) => [key, index]));
  const hits = every.filter(({ kind }) => kind === "hit");
  const [first] = selection;
  const at = order.get(first ?? "");
  let target = hits.at(-1);
  if (at !== undefined && step > 0) {
    target = hits.find(({ key }) => (order.get(key) ?? 0) > at) ?? hits[0];
  } else if (at !== undefined) {
    target = hits.findLast(({ key }) => (order.get(key) ?? 0) < at) ?? target;
  } else if (step > 0) {
    [target] = hits;
  }
  if (target === undefined) {
    return;
  }
  for (const key of target.ancestors) {
    expansion.set(key, true);
  }
  rebuild();
  select(target.key);
  const row = rowAt(target.key);
  if (row !== undefined) {
    announce(rowLabel(row));
    openHit(row, { pinned: false, preferFile: false, preserveFocus: false, side: false });
  }
};

const parentKey = (row: ResultRow): string | undefined => row.ancestors.at(-1);

const operands = (row: ResultRow): readonly ResultRow[] => {
  if (selection.size <= 1 || !selection.has(row.key)) {
    return [row];
  }
  return [...selection]
    .flatMap((key) => {
      const each = rowAt(key);
      if (each === undefined) {
        return [];
      }
      return [each];
    })
    .toSorted((one, other) => (rowIndex.get(one.key) ?? 0) - (rowIndex.get(other.key) ?? 0));
};

const covered = (row: ResultRow, keys: ReadonlySet<string>): boolean =>
  keys.has(row.key) || row.ancestors.some((key) => keys.has(key));

const sameKind = (one: ResultRow, other: ResultRow): boolean =>
  one.kind === other.kind ||
  ((one.kind === "folder" || one.kind === "root") &&
    (other.kind === "folder" || other.kind === "root"));

const nextOfKind = (row: ResultRow, gone: ReadonlySet<string>): ResultRow | undefined => {
  const every = resultRows({ ...rowsInput(), expanded: () => true });
  const at = every.findIndex(({ key }) => key === row.key);
  const left = every.flatMap((each, index) => {
    if (!sameKind(each, row) || covered(each, gone)) {
      return [];
    }
    return [{ each, index }];
  });
  return (left.find(({ index }) => index > at) ?? left.at(-1))?.each;
};

const reveal = (target: ResultRow): void => {
  for (const key of target.ancestors) {
    expansion.set(key, true);
  }
  rebuild();
  select(target.key);
};

const dismiss = (row: ResultRow): void => {
  const chosen = operands(row);
  const gone = new Set(chosen.map(({ key }) => key));
  const from = rowAt(focused) ?? row;
  const moves = covered(from, gone);
  let target: ResultRow | undefined = undefined;
  if (moves) {
    target = nextOfKind(from, gone);
  }
  for (const each of chosen) {
    if (each.kind === "hit" && each.report !== undefined) {
      found.dismiss(each.report.path, each.report.hits[each.hit]);
    } else {
      for (const path of rowFiles(each)) {
        found.dismiss(path, undefined);
      }
    }
  }
  rebuild();
  if (target !== undefined) {
    reveal(target);
  }
  summarize();
};

const rowChanges = (row: ResultRow): readonly Change[] => {
  if (row.kind === "hit" && row.report !== undefined) {
    return found.changes([row.report.path], row.report.hits[row.hit]);
  }
  return found.changes(rowFiles(row), undefined);
};

const mergedChanges = (chosen: readonly ResultRow[]): readonly Change[] => {
  const merged = new Map<string, Change>();
  for (const change of chosen.flatMap(rowChanges)) {
    const known = merged.get(change.path);
    if (known === undefined) {
      merged.set(change.path, change);
    } else {
      const starts = new Set(known.hits.map(({ start }) => start));
      merged.set(change.path, {
        ...known,
        hits: [...known.hits, ...change.hits.filter(({ start }) => !starts.has(start))].toSorted(
          (one, other) => one.start - other.start,
        ),
      });
    }
  }
  return [...merged.values()];
};

const shiftedStart = (changes: readonly Change[], target: ResultRow): number | undefined => {
  const file = target.report;
  const hit = file?.hits[target.hit];
  const change = changes.find(({ path }) => path === file?.path);
  if (hit === undefined || change === undefined) {
    return undefined;
  }
  return change.hits
    .filter(({ end }) => end <= hit.start)
    .reduce(
      (start, { end, replacement: replaced, start: from }) =>
        start + replaced.length - (end - from),
      hit.start,
    );
};

const openFile = (row: ResultRow): void => {
  const file = row.report;
  const last = file?.hits.toSorted((one, other) => other.start - one.start)[0];
  if (file === undefined || last === undefined) {
    return;
  }
  api.postMessage({
    end: last.end,
    path: file.path,
    pinned: false,
    preferFile: false,
    preserveFocus: true,
    preview: undefined,
    side: false,
    start: last.start,
    type: "reveal",
  });
};

const followReplace = (changes: readonly Change[], target: ResultRow | undefined): void => {
  if (target === undefined) {
    return;
  }
  reveal(target);
  tree.focus({ preventScroll: true });
  const shown = rowAt(target.key);
  if (shown?.kind === "hit") {
    openHit(shown, { pinned: false, preferFile: true, preserveFocus: true, side: false });
  } else if (shown?.kind === "file") {
    openFile(shown);
  }
  const start = shiftedStart(changes, target);
  if (start !== undefined && target.report !== undefined) {
    following = {
      key: target.key,
      path: target.report.path,
      start,
      version: target.report.version,
    };
  }
};

const followedHit = (): void => {
  if (following === undefined) {
    return;
  }
  const { key, path, start, version } = following;
  const file = found.reports().find((each) => each.path === path);
  if (file?.version === version) {
    return;
  }
  following = undefined;
  const index = file?.hits.findIndex((hit) => hit.start === start) ?? -1;
  if (index !== -1 && selection.has(key)) {
    const next = hitKey(path, index);
    focused = next;
    anchor = next;
    selection = new Set(
      [...selection].map((each) => {
        if (each === key) {
          return next;
        }
        return each;
      }),
    );
  }
};

const replaceResults = (row: ResultRow): void => {
  const chosen = operands(row);
  const gone = new Set(chosen.map(({ key }) => key));
  let from = rowAt(focused);
  if (from === undefined || !covered(from, gone)) {
    from = row;
  }
  const target = nextOfKind(from, gone);
  const changes = mergedChanges(chosen);
  api.postMessage({ changes, confirm: undefined, type: "replace" });
  followReplace(changes, target);
};

const copiedHit = (hit: Preview): CopiedHit => ({
  character: hit.character,
  line: hit.line,
  lines: hit.lines,
});

const copiedFiles = (paths: readonly string[]): readonly CopiedFile[] => {
  const reports = new Map(found.reports().map((each) => [each.path, each]));
  return paths.flatMap((path) => {
    const file = reports.get(path);
    if (file === undefined) {
      return [];
    }
    return [
      { hits: file.hits.toSorted((one, other) => one.start - other.start).map(copiedHit), path },
    ];
  });
};

const orderedFiles = (): readonly string[] => {
  const listed = resultOutline({
    options: { ...outlineOptions(), mode: "list" },
    reports: found.reports(),
    roots: roots(),
  });
  return listed.flatMap(filePaths);
};

const folderResource = (row: ResultRow): FolderResource | undefined => {
  if (row.kind === "hit") {
    return undefined;
  }
  if (row.kind === "file" && row.report !== undefined) {
    const { relative, root } = row.report;
    return { relative, root };
  }
  const node = rowNode(row);
  if (node === undefined) {
    return undefined;
  }
  const root = nodeRoot(node);
  if (root === undefined) {
    return undefined;
  }
  let relative = "";
  if (node.kind === "folder") {
    ({ relative } = node);
  }
  return { relative: folderRelative(root, relative), root: root.folder };
};

const changeValue = (input: HTMLInputElement, value: string): void => {
  if (input.value !== value) {
    setValue(input, value);
  }
};

const searchWithIncludeOrExclude = (include: boolean, targets: readonly string[]): void => {
  if (targets.length === 0) {
    changeValue(includeInput, "");
    pattern.focus();
    pattern.select();
    return;
  }
  showDetails(false, true);
  let input = excludeInput;
  if (include) {
    input = includeInput;
  }
  changeValue(input, targets.join(", "));
  pattern.focus();
};

const restrictOrExclude = (row: ResultRow, include: boolean): void => {
  const resources = operands(row).flatMap((each) => {
    const resource = folderResource(each);
    if (resource === undefined) {
      return [];
    }
    return [resource];
  });
  if (resources.length > 0) {
    api.postMessage({ include, resources, type: "restrict" });
  }
};

const fileType = (row: ResultRow, exclude: boolean): void => {
  if (row.kind !== "file" || row.node?.kind !== "file") {
    return;
  }
  let input = includeInput;
  if (exclude) {
    input = excludeInput;
  }
  const next = appendedPattern(input.value, fileTypePattern(row.node.name));
  if (next !== input.value) {
    input.value = next;
    showDetails(false, true);
    query();
    pattern.focus();
  }
};

const expandRecursively = (row: ResultRow): void => {
  const node = rowNode(row);
  if (node === undefined) {
    return;
  }
  setExpanded(descendantKeys(node), true);
};

const rowLocation = (row: ResultRow): RowResource | undefined => {
  const { node, report: file } = row;
  if ((row.kind === "file" || row.kind === "hit") && file !== undefined) {
    return { path: file.path };
  }
  if (node?.kind === "folder") {
    return { relative: folderRelative(node.root, node.relative), root: node.root.folder };
  }
  if (node?.kind === "root" && node.root.key !== otherFilesKey) {
    return { relative: node.root.base, root: node.root.folder };
  }
  return undefined;
};

const copyPath = (row: ResultRow): void => {
  const location = rowLocation(row);
  if (row.kind !== "hit" && location !== undefined) {
    api.postMessage({ resource: location, type: "copyPath" });
  }
};

const addCursors = (row: ResultRow): void => {
  const location = rowLocation(row);
  if (location === undefined) {
    return;
  }
  const hits = (row.report?.hits ?? []).map(({ end, start }) => ({ end, start }));
  api.postMessage({ hits, resource: location, type: "addCursors" });
};

const copy = (row: ResultRow): void => {
  if (row.kind === "hit" && row.report !== undefined) {
    const hit = row.report.hits[row.hit];
    if (hit !== undefined) {
      api.postMessage({ hit: copiedHit(hit), type: "copyHit" });
    }
    return;
  }
  api.postMessage({ files: copiedFiles(rowFiles(row)), type: "copy" });
};

const openInEditor = (): void => {
  const { exclude, include } = filters();
  const reports = new Map(found.reports().map((file) => [file.path, file]));
  api.postMessage({
    files: orderedFiles().map((path) => ({
      hits: (reports.get(path)?.hits ?? []).map(({ end, start }) => ({ end, start })),
      path,
    })),
    query: { exclude, include, onlyOpenEditors, pattern: pattern.value, useExcludes },
    type: "openInEditor",
  });
};

const rowCommands: Readonly<Record<RowCommand, (row: ResultRow) => void>> = {
  addCursors,
  copy,
  copyAll: () => {
    api.postMessage({ files: copiedFiles(orderedFiles()), type: "copy" });
  },
  copyPath,
  dismiss,
  excludeFileType: (row) => {
    fileType(row, true);
  },
  excludeFolder: (row) => {
    restrictOrExclude(row, false);
  },
  expandRecursively,
  includeFileType: (row) => {
    fileType(row, false);
  },
  replace: replaceResults,
  replaceAll: replaceResults,
  restrictToFolder: (row) => {
    restrictOrExclude(row, true);
  },
  reveal: (row) => {
    if (row.report !== undefined) {
      api.postMessage({ path: row.report.path, type: "revealInExplorer" });
    }
  },
};

const collapseEveryNode = (): void => {
  for (const node of outlineNodes) {
    for (const key of descendantKeys(node)) {
      expansion.set(key, false);
    }
  }
};

const collapseAll = (): void => {
  const inTree = viewMode() === "tree";
  const isRoot = (key: string | undefined): boolean => key?.startsWith("root:") === true;
  const [, second] = rows;
  let files = false;
  let firstLevel = false;
  if (isRoot(second?.key) || inTree) {
    for (const row of rows.slice(scannedFrom)) {
      if (row.kind === "hit" || row.kind === "failure") {
        files = true;
        break;
      }
      if (inTree && !firstLevel) {
        const parent = parentKey(row);
        if (parent !== undefined && !isRoot(parent)) {
          firstLevel = true;
        }
      }
    }
  }
  if (files) {
    for (const row of rows) {
      if (row.kind === "file") {
        expansion.set(row.key, false);
      }
    }
  } else if (firstLevel) {
    for (const row of rows) {
      const parent = parentKey(row);
      if (parent === undefined || isRoot(parent)) {
        const node = rowNode(row);
        if (node !== undefined) {
          for (const key of descendantKeys(node)) {
            expansion.set(key, false);
          }
        }
      }
    }
  } else {
    collapseEveryNode();
  }
  const before = rowAt(focused);
  rebuild();
  if (before !== undefined && !rowIndex.has(before.key)) {
    focusRow(rows[0]?.key ?? "");
  }
};

const expandAll = (): void => {
  for (const node of outlineNodes) {
    for (const key of descendantKeys(node)) {
      expansion.set(key, true);
    }
  }
  rebuild();
};

const runCommand = (command: RowCommand, key: string | undefined): void => {
  const row = rowAt(key ?? focused);
  if (row === undefined) {
    if (command === "copyAll") {
      rowCommands.copyAll(rows[0]!);
    }
    return;
  }
  rowCommands[command](row);
};

// Keyboard on the tree

const openSoon = (key: string | undefined): void => {
  clearTimeout(openTimer);
  openTimer = setTimeout(() => {
    const row = rowAt(key);
    if (row?.kind === "hit") {
      openHit(row, { pinned: false, preferFile: false, preserveFocus: true, side: false });
    }
  }, openDelay);
};

const onlyKey = (key: string | undefined, keys: ReadonlySet<string>): boolean => {
  if (key === undefined) {
    return keys.size === 0;
  }
  return keys.size === 1 && keys.has(key);
};

const navigate = (key: string | undefined): void => {
  const follows = key !== focused && onlyKey(focused, selection);
  focused = key;
  anchor = key;
  if (follows) {
    selection = keySet(key);
  }
  if (key !== undefined) {
    scrollToRow(key);
  }
  render();
  publish();
  if (follows || selection.size > 1) {
    openSoon(key);
  }
};

const offsetKey = (offset: number): string | undefined => {
  const at = rowIndex.get(focused ?? "") ?? -1;
  return rows[Math.min(Math.max(at + offset, 0), rows.length - 1)]?.key;
};

const move = (offset: number): void => {
  if (rows.length > 0) {
    navigate(offsetKey(offset));
  }
};

const extend = (offset: number): void => {
  const previous = focused;
  const key = offsetKey(offset);
  if (key === undefined || key === previous) {
    return;
  }
  focused = key;
  const next = new Set(selection);
  if (!next.has(key)) {
    next.add(key);
  } else if (previous !== undefined) {
    next.delete(previous);
  }
  selection = next;
  scrollToRow(key);
  render();
  publish();
  const [only] = selection;
  if (selection.size === 1) {
    openSoon(only);
  } else if (selection.size > 1) {
    openSoon(key);
  }
};

const toggleSelected = (key: string | undefined): void => {
  if (key === undefined) {
    return;
  }
  const next = new Set(selection);
  if (next.has(key)) {
    next.delete(key);
  } else {
    next.add(key);
  }
  selection = next;
  render();
  publish();
};

const selectRange = (key: string): void => {
  const to = rowIndex.get(key);
  if (to === undefined) {
    return;
  }
  if (anchor === undefined || !rowIndex.has(anchor)) {
    anchor = focused ?? key;
  }
  const from = rowIndex.get(anchor) ?? to;
  const marked = new Set([...selection, anchor]);
  let low = from;
  let high = from;
  while (low > 0 && marked.has(rows[low - 1]!.key)) {
    low -= 1;
  }
  while (high < rows.length - 1 && marked.has(rows[high + 1]!.key)) {
    high += 1;
  }
  const contiguous = new Set(rows.slice(low, high + 1).map((row) => row.key));
  const range = rows.slice(Math.min(from, to), Math.max(from, to) + 1).map((row) => row.key);
  selection = new Set([...range, ...[...selection].filter((each) => !contiguous.has(each))]);
  focused = key;
  render();
  publish();
};

const selectAll = (): void => {
  let start: string | undefined = undefined;
  if (focused !== undefined && !selection.has(focused)) {
    start = focused;
  }
  if (start === undefined) {
    [start] = selection;
  }
  const scope = rowAt(start)?.ancestors.at(-1);
  const within = rows
    .filter((row) => scope === undefined || row.ancestors.includes(scope))
    .map((row) => row.key);
  if (scope !== undefined && selection.size === within.length) {
    within.unshift(scope);
  }
  selection = new Set(within);
  render();
  publish();
};

const clearSelection = (): void => {
  if (selection.size > 1) {
    selection = keySet(focused);
  } else {
    selection = new Set();
    focused = undefined;
  }
  anchor = undefined;
  render();
  publish();
};

const indexAt = (offset: number): number => Math.min(Math.floor(offset / rowHeight), rows.length);

const nextPageKey = (): string | undefined => {
  let current = rowIndex.get(focused ?? "");
  for (let turn = 0; turn <= rows.length; turn += 1) {
    const last = Math.max(indexAt(tree.scrollTop + tree.clientHeight) - 1, 0);
    if (current !== last && (current === undefined || last > current)) {
      return rows[last]?.key;
    }
    const before = tree.scrollTop;
    setScrollTop(before + tree.clientHeight);
    if (tree.scrollTop === before) {
      return focused;
    }
    current = undefined;
  }
  return focused;
};

const previousPageKey = (): string | undefined => {
  let current = rowIndex.get(focused ?? "");
  for (let turn = 0; turn <= rows.length; turn += 1) {
    const padding = stickyHeight(currentSticky());
    const top = tree.scrollTop + padding;
    let first = indexAt(top);
    if (top !== 0) {
      first = Math.min(indexAt(top - 1) + 1, rows.length - 1);
    }
    if (current !== first && (current === undefined || current >= first)) {
      return rows[first]?.key;
    }
    setScrollTop(top - tree.clientHeight - padding);
    if (tree.scrollTop + stickyHeight(currentSticky()) === top) {
      return focused;
    }
    current = undefined;
  }
  return focused;
};

const isMac = navigator.userAgent.includes("Macintosh");

type Modifier = "altKey" | "ctrlKey" | "metaKey" | "shiftKey";

const modifiers: readonly Modifier[] = ["altKey", "ctrlKey", "metaKey", "shiftKey"];

const exactly = (event: KeyboardEvent, ...held: readonly Modifier[]): boolean =>
  modifiers.every((name) => event[name] === held.includes(name));

const primaryExactly = (event: KeyboardEvent, ...others: readonly Modifier[]): boolean => {
  if (isMac) {
    return exactly(event, "metaKey", ...others);
  }
  return exactly(event, "ctrlKey", ...others);
};

const keyScrollStep = 10;

const scrollByKey = (direction: number): void => {
  setScrollTop(tree.scrollTop + direction * keyScrollStep);
};

const collapseOrParent = (): void => {
  const row = rowAt(focused);
  if (row === undefined) {
    return;
  }
  if (expandable(row) && expanded(row)) {
    setExpanded([row.key], false);
    return;
  }
  const parent = parentKey(row);
  if (parent !== undefined) {
    navigate(parent);
  }
};

const collapseTree = (): void => {
  collapseEveryNode();
  rebuild();
};

const controlSteps: Readonly<Record<string, number>> = { n: 1, p: -1 };

const keys: Readonly<Record<string, (event: KeyboardEvent) => void>> = {
  " ": (event) => {
    if (exactly(event)) {
      open(focused, false);
    }
  },
  ArrowDown: (event) => {
    if (exactly(event) || exactly(event, "altKey")) {
      move(1);
    } else if (exactly(event, "shiftKey")) {
      extend(1);
    } else if (isMac && exactly(event, "metaKey")) {
      open(focused, true);
    } else if (!isMac && exactly(event, "ctrlKey")) {
      scrollByKey(1);
    }
  },
  ArrowLeft: (event) => {
    if (exactly(event)) {
      collapseOrParent();
    } else if (primaryExactly(event)) {
      collapseTree();
    }
  },
  ArrowRight: (event) => {
    const row = rowAt(focused);
    if (!exactly(event) || row === undefined || !expandable(row)) {
      return;
    }
    if (expanded(row)) {
      move(1);
    } else {
      setExpanded([row.key], true);
    }
  },
  ArrowUp: (event) => {
    if (exactly(event) || exactly(event, "altKey")) {
      move(-1);
    } else if (exactly(event, "shiftKey")) {
      extend(-1);
    } else if (isMac && primaryExactly(event, "shiftKey")) {
      collapseTree();
    }
  },
  End: (event) => {
    if (exactly(event) || exactly(event, "altKey")) {
      navigate(rows.at(-1)?.key);
    }
  },
  Enter: (event) => {
    if (exactly(event)) {
      open(focused, true);
    } else if (exactly(event, "ctrlKey")) {
      open(focused, true, true);
    } else if (primaryExactly(event, "shiftKey")) {
      const row = focusedRow();
      if (replaceActive() && (row === "file" || row === "folder")) {
        return;
      }
      toggleSelected(focused);
    }
  },
  Escape: (event) => {
    if (!exactly(event)) {
      return;
    }
    if (busy) {
      cancel();
    } else {
      clearSelection();
    }
  },
  Home: (event) => {
    if (exactly(event) || exactly(event, "altKey")) {
      navigate(rows[0]?.key);
    }
  },
  PageDown: (event) => {
    if (exactly(event) && rows.length > 0) {
      navigate(nextPageKey());
    }
  },
  PageUp: (event) => {
    if (exactly(event) && rows.length > 0) {
      navigate(previousPageKey());
    }
  },
};

tree.addEventListener("keydown", (event) => {
  if (event.key === "a" && primaryExactly(event)) {
    event.preventDefault();
    selectAll();
    return;
  }
  const step = controlSteps[event.key];
  if (
    isMac &&
    step !== undefined &&
    (exactly(event, "ctrlKey") || exactly(event, "ctrlKey", "altKey"))
  ) {
    event.preventDefault();
    move(step);
    return;
  }
  const handle = keys[event.key];
  if (handle === undefined) {
    return;
  }
  event.preventDefault();
  handle(event);
});

document.addEventListener("focusin", (event) => {
  tree.classList.toggle("last-focused", event.target === tree);
  sticky.classList.toggle("last-focused", event.target === sticky);
  publish();
});

document.addEventListener("focusout", publish);

document.addEventListener("selectstart", (event) => {
  if (document.activeElement === tree) {
    event.preventDefault();
  }
});

let focusWithoutRow = false;

tree.addEventListener("focus", () => {
  if (focused === undefined && !focusWithoutRow && tree.matches(":focus-visible")) {
    select(rows[0]?.key);
  }
  publish();
});

tree.addEventListener("blur", () => {
  publish();
});

tree.addEventListener("mousedown", (event) => {
  if (document.activeElement === event.target) {
    return;
  }
  focusWithoutRow = true;
  tree.focus({ preventScroll: true });
  focusWithoutRow = false;
});

const multiSelect = (event: MouseEvent): boolean => {
  if (settings.multiSelectModifier === "alt") {
    return event.altKey;
  }
  if (isMac) {
    return event.metaKey;
  }
  return event.ctrlKey;
};

const pointAt = (key: string): void => {
  focused = key;
  anchor = key;
  selection = keySet(key);
  render();
  publish();
};

const changeSelection = (event: MouseEvent, key: string): void => {
  if (event.shiftKey) {
    selectRange(key);
  } else {
    focused = key;
    anchor = key;
    toggleSelected(key);
  }
  tree.focus({ preventScroll: true });
  if (selection.size > 1) {
    openSoon(key);
  }
};

const toggleExpanded = (row: ResultRow, recursive: boolean): void => {
  const node = rowNode(row);
  let targets: readonly string[] = [row.key];
  if (recursive && node !== undefined) {
    targets = descendantKeys(node);
  }
  setExpanded(targets, !expanded(row));
};

const onTwistie = (event: MouseEvent): boolean => closest(event.target, ".twistie") !== undefined;

const doubleClick = 2;

const pointRow = (event: MouseEvent): void => {
  const key = closest(event.target, ".row")?.dataset["key"];
  if (key === undefined) {
    focused = undefined;
    anchor = undefined;
    selection = new Set();
    render();
    publish();
    return;
  }
  if (event.shiftKey || multiSelect(event)) {
    changeSelection(event, key);
    return;
  }
  const row = rowAt(key);
  if (row === undefined) {
    return;
  }
  const twistie = onTwistie(event);
  if (
    expandable(row) &&
    (twistie || settings.expandMode === "singleClick" || event.detail === doubleClick)
  ) {
    focused = key;
    toggleExpanded(row, event.altKey);
    if (twistie) {
      tree.focus({ preventScroll: true });
      render();
      publish();
      return;
    }
  }
  pointAt(key);
  tree.focus({ preventScroll: true });
  if (row.kind === "hit" && settings.openMode === "singleClick" && event.detail !== doubleClick) {
    openHit(row, {
      pinned: event.button === 1,
      preferFile: false,
      preserveFocus: true,
      side: event.ctrlKey || event.metaKey || event.altKey,
    });
  }
};

tree.addEventListener("click", pointRow);

tree.addEventListener("auxclick", (event) => {
  if (event.button === 1) {
    pointRow(event);
  }
});

rowsElement.addEventListener("dblclick", (event) => {
  if (onTwistie(event)) {
    return;
  }
  const row = rowAt(closest(event.target, ".row")?.dataset["key"]);
  if (row?.kind === "hit") {
    openHit(row, {
      pinned: true,
      preferFile: false,
      preserveFocus: false,
      side: event.ctrlKey || event.metaKey || event.altKey,
    });
  }
});

// Dragging

const isWindows = navigator.userAgent.includes("Windows");
const dragImageOffset = -10;

interface DraggedResource {
  readonly name: string;
  readonly path: string;
  readonly uri: string;
}

const draggedResources = (row: ResultRow): readonly DraggedResource[] => {
  const file = row.report;
  if (file === undefined) {
    return [];
  }
  const name = decodeURIComponent(file.path.slice(file.path.lastIndexOf("/") + 1));
  const path = resourcePath(file.root, file.relative);
  if (row.kind === "file") {
    return [{ name, path, uri: file.path }];
  }
  const hit = file.hits[row.hit];
  if (row.kind !== "hit" || hit === undefined) {
    return [];
  }
  const from = `${hit.line + 1}%2C${hit.character + 1}`;
  const to = `${hit.endLine + 1}%2C${hit.endCharacter + 1}`;
  return [{ name, path, uri: `${file.path}#${from}-${to}` }];
};

const dragLabel = (
  dragged: readonly ResultRow[],
  resources: readonly DraggedResource[],
): string => {
  const [only] = resources;
  if (resources.length === 1 && only !== undefined) {
    return only.name;
  }
  if (resources.length > 1) {
    return String(resources.length);
  }
  return String(dragged.length);
};

rowsElement.addEventListener("dragstart", (event) => {
  const row = rowAt(closest(event.target, ".row")?.dataset["key"]);
  const transfer = event.dataTransfer;
  if (row === undefined || transfer === null) {
    return;
  }
  const dragged = operands(row);
  const resources = dragged.flatMap(draggedResources);
  const uris = resources.map(({ uri }) => uri);
  transfer.effectAllowed = "copyMove";
  let lineBreak = "\n";
  if (isWindows) {
    lineBreak = "\r\n";
  }
  transfer.setData("text/plain", resources.map(({ path }) => path).join(lineBreak));
  const download = resources.find(({ uri }) => uri.startsWith("file:"));
  if (download !== undefined) {
    transfer.setData(
      "DownloadURL",
      ["application/octet-stream", download.name, download.uri].join(":"),
    );
  }
  transfer.setData("ResourceURLs", JSON.stringify(uris));
  transfer.setData("text/uri-list", uris.slice(0, 1).join("\r\n"));
  transfer.setData("application/vnd.code.uri-list", [...new Set(uris)].join("\r\n"));
  const image = element("div", "drag-image", dragLabel(dragged, resources));
  document.body.append(image);
  transfer.setDragImage(image, dragImageOffset, dragImageOffset);
  setTimeout(() => {
    image.remove();
  }, 0);
  hideHover();
  tree.classList.add("dragging");
});

rowsElement.addEventListener("dragend", () => {
  tree.classList.remove("dragging");
});

rowsElement.addEventListener("contextmenu", (event) => {
  const key = closest(event.target, ".row")?.dataset["key"];
  if (key !== undefined) {
    focusOnly(key);
  }
});

// Sticky scroll

const stickyKey = (target: EventTarget | null): string | undefined =>
  closest(target, ".row")?.dataset["key"];

const pointSticky = (event: MouseEvent): void => {
  const key = stickyKey(event.target);
  const index = rowIndex.get(key ?? "");
  const row = rows[index ?? -1];
  if (key === undefined || index === undefined || row === undefined) {
    return;
  }
  if (event.shiftKey || multiSelect(event)) {
    changeSelection(event, key);
    return;
  }
  setScrollTop(index * rowHeight - revealPadding(row));
  pointAt(key);
  tree.focus({ preventScroll: true });
  if (onTwistie(event) && expandable(row)) {
    toggleExpanded(row, event.altKey);
  }
};

const leaveSticky = (): ResultRow | undefined => {
  const row = rows[stickyShown[stickyFocus]?.index ?? -1];
  if (row === undefined) {
    return undefined;
  }
  scrollToRow(row.key);
  focused = row.key;
  tree.focus({ preventScroll: true });
  render();
  publish();
  return row;
};

const belowSticky = (): void => {
  const last = stickyShown.at(-1);
  const next = rows[(last?.index ?? -1) + 1];
  if (last === undefined || next === undefined) {
    return;
  }
  let padding = rowHeight;
  const above = stickyShown[stickyShown.length - 1 - 1];
  if (above !== undefined) {
    padding = above.position + rowHeight + rowHeight;
  }
  focused = next.key;
  setScrollTop((last.index + 1) * rowHeight - padding);
  tree.focus({ preventScroll: true });
  render();
  publish();
};

const nextSticky = (): boolean => {
  if (stickyFocus < stickyShown.length - 1) {
    stickyFocus += 1;
    markSticky();
  } else {
    belowSticky();
  }
  return true;
};

const collapseSticky = (): boolean => {
  const row = leaveSticky();
  if (row !== undefined) {
    setExpanded([row.key], false);
  }
  return true;
};

const selectSticky = (): boolean => {
  const row = leaveSticky();
  if (row !== undefined) {
    selection = keySet(row.key);
    render();
    publish();
  }
  return true;
};

const stickyKeys: Readonly<Record<string, (event: KeyboardEvent) => boolean>> = {
  " ": (event) => {
    if (!exactly(event)) {
      return false;
    }
    leaveSticky();
    return true;
  },
  ArrowDown: (event) => {
    if (isMac && exactly(event, "metaKey")) {
      return selectSticky();
    }
    return nextSticky();
  },
  ArrowLeft: (event) => exactly(event) && collapseSticky(),
  ArrowRight: nextSticky,
  ArrowUp: (event) => {
    if (isMac && exactly(event, "metaKey")) {
      return collapseSticky();
    }
    stickyFocus = Math.max(stickyFocus - 1, 0);
    markSticky();
    return true;
  },
  Enter: (event) => exactly(event) && selectSticky(),
};

sticky.addEventListener("mousedown", (event) => {
  event.preventDefault();
});

sticky.addEventListener("click", pointSticky);

sticky.addEventListener("auxclick", (event) => {
  if (event.button === 1) {
    pointSticky(event);
  }
});

sticky.addEventListener("contextmenu", (event) => {
  const key = stickyKey(event.target);
  const at = stickyShown.findIndex(({ index }) => rows[index]?.key === key);
  if (at === -1) {
    return;
  }
  sticky.focus({ preventScroll: true });
  stickyFocus = at;
  markSticky();
});

sticky.addEventListener("keydown", (event) => {
  const handle = stickyKeys[event.key];
  if (stickyShown.length > 0 && handle?.(event) === true) {
    event.preventDefault();
  }
});

sticky.addEventListener("focus", () => {
  if (stickyShown.length > 0 && stickyFocus < 0) {
    stickyFocus = 0;
  }
  markSticky();
});

sticky.addEventListener("blur", markSticky);

// Scrolling

const classifier = new WheelClassifier();
const orthogonalLimit = 140;
const layoutInset = 28;
const scrollWidthPadding = 10;
const rowWidths = new Map<string, number>();
let widestRow = 0;
let scrollLeft = 0;

class SmoothAxis {
  readonly #read: () => number;
  readonly #write: (position: number) => void;
  readonly #size: () => number;
  #animation: Animation | undefined = undefined;
  #frame = 0;

  constructor(read: () => number, write: (position: number) => void, size: () => number) {
    this.#read = read;
    this.#write = write;
    this.#size = size;
  }

  target(): number {
    return this.#animation?.to ?? this.#read();
  }

  set(position: number): void {
    if (this.#animation !== undefined) {
      cancelAnimationFrame(this.#frame);
      this.#animation = undefined;
    }
    this.#write(position);
  }

  glide(position: number): void {
    if (this.#animation?.to === position) {
      return;
    }
    cancelAnimationFrame(this.#frame);
    this.#animation = startAnimation(this.#read(), position, this.#size(), Date.now());
    this.#frame = requestAnimationFrame(this.#step);
  }

  readonly #step = (): void => {
    if (this.#animation === undefined) {
      return;
    }
    const { done, position } = animated(this.#animation, Date.now());
    this.#write(position);
    if (done) {
      this.#animation = undefined;
      return;
    }
    this.#frame = requestAnimationFrame(this.#step);
  };
}

const pixels = (value: string): number => Number.parseFloat(value) || 0;

const verticalAxis = (): ScrollAxis => ({
  position: tree.scrollTop,
  scrollSize: tree.scrollHeight,
  trackSize: tree.clientHeight,
  viewSize: tree.clientHeight,
});

const horizontalAxis = (): ScrollAxis => {
  const viewSize = tree.clientWidth - layoutInset;
  let scrollSize = 0;
  if (settings.horizontalScrolling && widestRow > 0) {
    scrollSize = widestRow + scrollWidthPadding;
  }
  return {
    position: scrollLeft,
    scrollSize,
    trackSize: viewSize - pixels(getComputedStyle(scrollbar).width),
    viewSize,
  };
};

const scrollLimit = ({ scrollSize, viewSize }: ScrollAxis): number =>
  Math.max(scrollSize - viewSize, 0);

const measureRows = (): void => {
  if (!settings.horizontalScrolling) {
    return;
  }
  const unmeasured = [...rendered].filter(([key]) => !rowWidths.has(key));
  for (const [, { element: shown }] of unmeasured) {
    shown.style.right = "auto";
    shown.style.width = "fit-content";
  }
  for (const [key, { element: shown }] of unmeasured) {
    const { width } = shown.getBoundingClientRect();
    rowWidths.set(key, width);
    widestRow = Math.max(widestRow, width);
  }
  for (const [, { element: shown }] of unmeasured) {
    shown.style.right = "";
    shown.style.width = "";
  }
};

const forgetRowWidths = (): void => {
  widestRow = 0;
  for (const [key, width] of rowWidths) {
    if (settings.horizontalScrolling && rowIndex.has(key)) {
      widestRow = Math.max(widestRow, width);
    } else {
      rowWidths.delete(key);
    }
  }
};

const verticalScroll = new SmoothAxis(
  () => tree.scrollTop,
  (top) => {
    tree.scrollTop = top;
  },
  () => tree.clientHeight,
);

const horizontalScroll = new SmoothAxis(
  () => scrollLeft,
  (left) => {
    scrollLeft = Math.min(Math.max(left, 0), scrollLimit(horizontalAxis()));
    hideHover();
    layoutScrollbar();
    revealScrollbar();
  },
  () => horizontalAxis().viewSize,
);

const setScrollTop = (top: number): void => {
  verticalScroll.set(top);
};

const legacyDelta = (
  event: WheelEvent,
  name: "wheelDeltaX" | "wheelDeltaY",
): number | undefined => {
  const value: unknown = Reflect.get(event, name);
  if (typeof value === "number") {
    return value;
  }
  return undefined;
};

const wheelAxis = (scroll: SmoothAxis, axis: ScrollAxis, delta: number, smooth: boolean): void => {
  const current = scroll.target();
  const target = Math.min(Math.max(current + delta, 0), scrollLimit(axis));
  if (target === current) {
    return;
  }
  if (smooth) {
    scroll.glide(target);
  } else {
    scroll.set(target);
  }
};

results.addEventListener(
  "wheel",
  (event) => {
    event.preventDefault();
    const units = wheelUnits({
      altKey: event.altKey,
      deltaMode: event.deltaMode,
      deltaX: event.deltaX,
      deltaY: event.deltaY,
      shiftKey: event.shiftKey,
      wheelDeltaX: legacyDelta(event, "wheelDeltaX"),
      wheelDeltaY: legacyDelta(event, "wheelDeltaY"),
    });
    classifier.accept(units);
    const { left, top } = wheelScroll(units, event, {
      fastScrollSensitivity: settings.fastScrollSensitivity,
      mac: isMac,
      mouseWheelScrollSensitivity: settings.mouseWheelScrollSensitivity,
    });
    const smooth = settings.smoothScrolling && classifier.physical();
    if (top !== 0) {
      wheelAxis(verticalScroll, verticalAxis(), top, smooth);
    }
    if (left !== 0 && settings.horizontalScrolling) {
      wheelAxis(horizontalScroll, horizontalAxis(), left, smooth);
    }
  },
  { passive: false },
);

// Scrollbar

const hideDelay = 500;
let hovered = false;
let dragging = false;
let hiding: ReturnType<typeof setTimeout> | undefined = undefined;

const placeSlider = (
  bar: HTMLElement,
  shown: HTMLElement,
  placed: { readonly position: number; readonly size: number } | undefined,
  vertical: boolean,
): void => {
  bar.hidden = placed === undefined;
  if (placed === undefined) {
    return;
  }
  if (vertical) {
    shown.style.height = `${placed.size}px`;
    shown.style.transform = `translateY(${placed.position}px)`;
  } else {
    shown.style.width = `${placed.size}px`;
    shown.style.transform = `translateX(${placed.position}px)`;
  }
};

const layoutScrollbar = (): void => {
  const across = horizontalAxis();
  scrollLeft = Math.min(scrollLeft, scrollLimit(across));
  const style = getComputedStyle(tree);
  rowsElement.style.left = `${0 - scrollLeft}px`;
  rowsElement.style.width = "";
  if (across.scrollSize > 0) {
    rowsElement.style.width = `${across.scrollSize - pixels(style.paddingLeft) - pixels(style.paddingRight)}px`;
  }
  placeSlider(scrollbar, thumb, slider(verticalAxis()), true);
  placeSlider(horizontalScrollbar, horizontalThumb, slider(across), false);
  horizontalScrollbar.style.width = `${across.trackSize}px`;
  const stuck = stickyShown.length > 0;
  const top = tree.scrollTop > 0 && !stuck;
  const left = scrollLeft > 0;
  shadow.classList.toggle("scrolled", top);
  leftShadow.classList.toggle("scrolled", left);
  leftShadow.style.top = "";
  if (stuck) {
    leftShadow.style.top = `${stickyHeight(stickyShown)}px`;
  }
  cornerShadow.classList.toggle("top", top);
  cornerShadow.classList.toggle("left", left && !stuck);
};

const showScrollbar = (shown: boolean): void => {
  scrollbar.classList.toggle("visible", shown);
  horizontalScrollbar.classList.toggle("visible", shown);
};

const revealScrollbar = (): void => {
  showScrollbar(true);
  clearTimeout(hiding);
  hiding = setTimeout(() => {
    showScrollbar(hovered || dragging);
  }, hideDelay);
};

tree.addEventListener("scroll", () => {
  hideHover();
  render();
  revealScrollbar();
});

const hover = (inside: boolean): void => {
  hovered = inside;
  showScrollbar(hovered || dragging);
};

tree.parentElement?.addEventListener("pointerenter", () => {
  hover(true);
});

tree.parentElement?.addEventListener("pointerleave", () => {
  hover(false);
});

interface Bar {
  readonly axis: () => ScrollAxis;
  readonly element: HTMLElement;
  readonly scroll: SmoothAxis;
  readonly thumb: HTMLElement;
  readonly vertical: boolean;
}

const pointerAlong = (vertical: boolean, { clientX, clientY }: PointerEvent): number => {
  if (vertical) {
    return clientY;
  }
  return clientX;
};

const barStart = ({ element: shown, vertical }: Bar): number => {
  const { left, top } = shown.getBoundingClientRect();
  if (vertical) {
    return top;
  }
  return left;
};

const dragSlider = (event: PointerEvent, owner: HTMLElement, bar: Bar): void => {
  const axis = bar.axis();
  const placed = slider(axis);
  if (placed === undefined) {
    return;
  }
  owner.setPointerCapture(event.pointerId);
  bar.thumb.classList.add("active");
  dragging = true;
  const across = pointerAlong(!bar.vertical, event);
  const origin = pointerAlong(bar.vertical, event) - placed.position;
  const drag = (moved: PointerEvent): void => {
    if (isWindows && Math.abs(pointerAlong(!bar.vertical, moved) - across) > orthogonalLimit) {
      bar.scroll.set(axis.position);
      return;
    }
    bar.scroll.set(scrollPositionAt(axis, placed, pointerAlong(bar.vertical, moved) - origin));
  };
  const release = (): void => {
    dragging = false;
    bar.thumb.classList.remove("active");
    owner.removeEventListener("pointermove", drag);
    showScrollbar(hovered);
  };
  owner.addEventListener("pointermove", drag);
  owner.addEventListener("lostpointercapture", release, { once: true });
};

const bindBar = (bar: Bar): void => {
  bar.thumb.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || slider(bar.axis()) === undefined) {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
    dragSlider(event, bar.thumb, bar);
  });
  bar.element.addEventListener("pointerdown", (event) => {
    const axis = bar.axis();
    const placed = slider(axis);
    if (event.target !== bar.element || placed === undefined) {
      return;
    }
    const primary = event.button === 0;
    if (primary || event.pointerType !== "mouse") {
      const offset = pointerAlong(bar.vertical, event) - barStart(bar);
      if (settings.scrollByPage) {
        bar.scroll.set(scrollPositionPaged(axis, placed, offset));
      } else {
        bar.scroll.set(scrollPositionCentered(axis, placed, offset));
      }
    }
    if (primary) {
      event.preventDefault();
      dragSlider(event, bar.element, bar);
    }
  });
};

bindBar({ axis: verticalAxis, element: scrollbar, scroll: verticalScroll, thumb, vertical: true });

bindBar({
  axis: horizontalAxis,
  element: horizontalScrollbar,
  scroll: horizontalScroll,
  thumb: horizontalThumb,
  vertical: false,
});

new ResizeObserver(render).observe(tree);

// Results from the host

const paintMissing = (): void => {
  patternMessage.replaceChildren();
  pattern.classList.toggle("invalid", missing !== undefined);
  if (missing !== undefined) {
    patternMessage.textContent = missing;
  }
};

const fieldFailure = ({ field: name, message: failure }: Failure): void => {
  for (const [area, shown] of [
    [pattern, patternMessage],
    [replacement, replacementMessage],
  ] as const) {
    if (area.classList.contains(name)) {
      area.classList.add("invalid");
      shown.textContent = [shown.textContent, failure].filter((line) => line !== "").join("\n");
    }
  }
};

const stopSlow = (): void => {
  clearTimeout(slowTimer);
  slowTimer = undefined;
  slow = false;
};

const release = (): void => {
  clearTimeout(holdTimer);
  holdTimer = undefined;
  if (holding) {
    holding = false;
    refreshRows();
    summarize();
  }
};

const update = (posted: HostMessage): void => {
  const taken = found.take(posted);
  if (taken === undefined) {
    return;
  }
  if (taken.type === "reset") {
    limitHit = false;
    announcing ||= !taken.refresh;
    clearTimeout(holdTimer);
    holding = !taken.refresh && settings.searchOnType;
    if (holding) {
      holdTimer = setTimeout(release, streamDelay);
    }
    errors.replaceChildren();
    if (missing === undefined) {
      patternMessage.replaceChildren();
      pattern.classList.remove("invalid");
    }
    replacementMessage.replaceChildren();
    replacement.classList.remove("invalid");
    canceled = false;
    patternChanged = false;
    if (!taken.refresh) {
      expansion.clear();
      focused = undefined;
      selection = new Set();
      anchor = undefined;
      finished = false;
      notice = "";
      setScrollTop(0);
    }
    busy = true;
    stopSlow();
    slowTimer = setTimeout(() => {
      slow = true;
      publish();
    }, slowSearch);
    api.postMessage({ searching: true, type: "searching" });
  } else if (taken.type === "done") {
    finished = true;
    ({ canceled, limitHit } = taken);
    holding = false;
    clearTimeout(holdTimer);
    busy = false;
    stopSlow();
    api.postMessage({ searching: false, type: "searching" });
    expandSingular();
  } else if (taken.type === "failures") {
    for (const failure of taken.failures) {
      fieldFailure(failure);
    }
  } else if (taken.type === "error") {
    report(taken.error);
  }
  if (holding) {
    return;
  }
  refreshRows();
  summarize();
  if (taken.type === "done" && announcing) {
    announcing = false;
    announceCompletion();
  }
};

const expandSingular = (): void => {
  const reports = found.reports();
  if (settings.collapseResults === "alwaysCollapse" || reports.length !== 1) {
    return;
  }
  const [only] = reports;
  if (only === undefined) {
    return;
  }
  const located = findNode(
    resultOutline({ options: outlineOptions(), reports, roots: roots() }),
    `file:${only.path}`,
  );
  if (located === undefined) {
    return;
  }
  for (const ancestor of located.ancestors) {
    expansion.set(nodeKey(ancestor), true);
  }
  if (only.hits.length < singularExpandLimit) {
    expansion.set(`file:${only.path}`, true);
  }
};

const host = Promise.all([
  fetch(asset("host.js")).then((response) => response.text()),
  fetch(asset("worker.js")).then((response) => response.text()),
  fetch(asset("tsa.wasm"))
    .then((response) => response.arrayBuffer())
    .then((bytes) => WebAssembly.compile(bytes)),
]).then(
  ([code, engine, module]) => {
    const started = new Worker(URL.createObjectURL(new Blob([code], { type: "text/javascript" })), {
      type: "module",
    });
    started.addEventListener("message", ({ data }: MessageEvent<HostMessage>) => {
      update(data);
    });
    started.addEventListener("error", (event) => {
      report(eventMessage(event));
    });
    const command: HostCommand = { engine, module, type: "load" };
    started.postMessage(command);
    return started;
  },
  (error: unknown) => {
    report(message(error));
    return undefined;
  },
);

const send = (command: HostCommand): void => {
  void host.then((started) => started?.postMessage(command));
};

// Inputs

const fit = (area: HTMLTextAreaElement): void => {
  area.style.height = "auto";
  area.style.height = `${area.scrollHeight + area.offsetHeight - area.clientHeight}px`;
};

const scopeRequest = (): ScopeRequest => ({
  exclude: excludeInput.value,
  include: includeInput.value,
  onlyChangedFiles,
  onlyOpenEditors,
  useExcludes,
});

let historyTimer: ReturnType<typeof setTimeout> | undefined = undefined;
let typingTimer: ReturnType<typeof setTimeout> | undefined = undefined;
let previewTimer: ReturnType<typeof setTimeout> | undefined = undefined;

const remember = (): void => {
  clearTimeout(historyTimer);
  historyTimer = setTimeout(() => {
    histories.search.add(pattern.value);
    histories.include.add(includeInput.value);
    histories.exclude.add(excludeInput.value);
    save();
  }, historyDelay);
};

const sendQuery = (): void => {
  if (searchedPattern !== undefined || pattern.value.trim() !== "") {
    searchedPattern = pattern.value;
  }
  let replacing = "";
  if (showReplace) {
    replacing = replacement.value;
  }
  send(queryCommand(pattern.value, replacing, generation, settings.maxResults));
};

const requery = (fresh = false): void => {
  clearTimeout(typingTimer);
  clearTimeout(previewTimer);
  if (fresh) {
    generation += 1;
    scopeKey = "";
  }
  save();
  const request = scopeRequest();
  const key = JSON.stringify(request);
  if (key !== scopeKey) {
    scopeKey = key;
    scopeId += 1;
    scopePending = true;
    generation += 1;
    api.postMessage({ ...request, id: scopeId, type: "scope" });
  }
  if (pattern.value.trim() !== "") {
    remember();
  }
  if (!scopePending) {
    paintMissing();
    sendQuery();
  }
  publish();
};

const query = (fresh = false): void => {
  searchedPattern = pattern.value;
  requery(fresh);
};

const typed = (): void => {
  clearTimeout(typingTimer);
  save();
  if (settings.searchOnType) {
    typingTimer = setTimeout(query, settings.searchOnTypeDebouncePeriod);
  }
};

const previewReplacement = (): void => {
  clearTimeout(previewTimer);
  save();
  previewTimer = setTimeout(requery, replacePreviewDelay);
};

const patternEdited = (): void => {
  const active = replaceActive();
  patternChanged = true;
  patternMessage.replaceChildren();
  pattern.classList.remove("invalid");
  paintReplaceAll();
  publish();
  if (active !== replaceActive()) {
    refreshRows();
  }
};

const edited = (input: HTMLInputElement | HTMLTextAreaElement): void => {
  if (input === pattern) {
    patternEdited();
  }
  if (input === replacement) {
    previewReplacement();
  } else {
    typed();
  }
};

const cancel = (): void => {
  if (busy) {
    send({ type: "cancel" });
    pattern.focus();
  }
};

const clear = (): void => {
  pattern.value = "";
  replacement.value = "";
  includeInput.value = "";
  excludeInput.value = "";
  fit(pattern);
  fit(replacement);
  query();
  pattern.focus();
};

const paintToggles = (): void => {
  for (const [shown, on] of [
    [changedToggle, onlyChangedFiles],
    [openToggle, onlyOpenEditors],
    [excludesToggle, useExcludes],
  ] as const) {
    shown.classList.toggle("checked", on);
    shown.ariaChecked = String(on);
  }
  changedToggle.classList.toggle("disabled", !changedAvailable);
};

const showDetails = (moveFocus: boolean, show = !detailsShown): void => {
  detailsShown = show;
  details.classList.toggle("expanded", show);
  more.ariaExpanded = String(show);
  if (moveFocus && show) {
    includeInput.focus();
    includeInput.select();
  } else if (moveFocus) {
    pattern.focus();
    pattern.select();
  }
  save();
};

const paintReplace = (): void => {
  searchWidget.classList.toggle("replace-hidden", !showReplace);
  toggleReplace.classList.toggle("codicon-search-show-replace", showReplace);
  toggleReplace.classList.toggle("codicon-search-hide-replace", !showReplace);
  toggleReplace.ariaExpanded = String(showReplace);
};

const setShowReplace = (shown: boolean): void => {
  showReplace = shown;
  paintReplace();
  if (shown) {
    fit(replacement);
  }
  requery();
};

toggleReplace.addEventListener("click", () => {
  setShowReplace(!showReplace);
  if (showReplace) {
    replacement.focus();
  }
});

more.addEventListener("click", () => {
  showDetails(true);
});

for (const [shown, flip] of [
  [
    changedToggle,
    () => {
      onlyChangedFiles = !onlyChangedFiles;
    },
  ],
  [
    openToggle,
    () => {
      onlyOpenEditors = !onlyOpenEditors;
    },
  ],
  [
    excludesToggle,
    () => {
      useExcludes = !useExcludes;
    },
  ],
] as const) {
  const act = (): void => {
    if (shown.classList.contains("disabled")) {
      return;
    }
    flip();
    paintToggles();
    query();
  };
  shown.addEventListener("click", act);
  shown.addEventListener("keydown", (event) => {
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      act();
    }
  });
}

const textBoxHeight = 26;

const multiLine = (area: HTMLTextAreaElement): boolean =>
  area.value.includes("\n") || area.clientHeight > textBoxHeight;

const historyHint = (placeholder: string): string => {
  let hint = text("historyHint");
  if (placeholder.endsWith(")")) {
    hint = text("historyHintOr");
  }
  return `${placeholder}${format(hint, "⇅")}`;
};

const inputs: readonly {
  readonly history: InputHistory;
  readonly input: HTMLInputElement | HTMLTextAreaElement;
  readonly placeholder: () => string;
}[] = [
  { history: histories.search, input: pattern, placeholder: () => text("pattern") },
  { history: histories.replace, input: replacement, placeholder: () => text("replacement") },
  {
    history: histories.include,
    input: includeInput,
    placeholder: () => text("includePlaceholder"),
  },
  {
    history: histories.exclude,
    input: excludeInput,
    placeholder: () => text("excludePlaceholder"),
  },
];

const paintPlaceholders = (): void => {
  for (const { history, input, placeholder } of inputs) {
    let shown = placeholder();
    if (document.activeElement === input && history.entries().length > 0) {
      shown = historyHint(shown);
    }
    input.placeholder = shown;
  }
};

const setValue = (input: HTMLInputElement | HTMLTextAreaElement, value: string): void => {
  input.value = value;
  if (input instanceof HTMLTextAreaElement) {
    fit(input);
  }
  edited(input);
};

for (const { history, input } of inputs) {
  input.addEventListener("focus", paintPlaceholders);
  input.addEventListener("blur", paintPlaceholders);
  input.addEventListener("keydown", (event) => {
    if (!(event instanceof KeyboardEvent)) {
      return;
    }
    if (event.key === "ArrowUp" && (exactly(event) || exactly(event, "altKey"))) {
      if (input instanceof HTMLTextAreaElement && multiLine(input) && input.selectionStart > 0) {
        return;
      }
      const previous = history.previous(input.value);
      if (previous !== undefined) {
        event.preventDefault();
        setValue(input, previous);
      }
    } else if (event.key === "ArrowDown" && (exactly(event) || exactly(event, "altKey"))) {
      if (
        input instanceof HTMLTextAreaElement &&
        multiLine(input) &&
        input.selectionEnd < input.value.length
      ) {
        return;
      }
      event.preventDefault();
      setValue(input, history.next(input.value));
    }
  });
}

const inputOrder = (): readonly (HTMLInputElement | HTMLTextAreaElement)[] => {
  const order: (HTMLInputElement | HTMLTextAreaElement)[] = [pattern];
  if (showReplace) {
    order.push(replacement);
  }
  if (detailsShown) {
    order.push(includeInput, excludeInput);
  }
  return order;
};

const focusInput = (input: HTMLInputElement | HTMLTextAreaElement | undefined): void => {
  input?.focus();
  input?.select();
};

const nextInput = (from: HTMLElement): void => {
  const order = inputOrder();
  const at = order.findIndex((each) => each === from);
  const next = order[at + 1];
  if (next === undefined) {
    if (focused === undefined) {
      select(rows[0]?.key);
    }
    tree.focus();
    return;
  }
  focusInput(next);
};

const previousInput = (from: HTMLElement): void => {
  const order = inputOrder();
  if (from === tree) {
    focusInput(order.at(-1));
    return;
  }
  const at = order.findIndex((each) => each === from);
  focusInput(order[at - 1]);
};

const submit = (input: HTMLInputElement | HTMLTextAreaElement, history: InputHistory): void => {
  history.add(input.value);
  save();
  scopeKey = "";
  query();
};

pattern.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && editorModifier(event)) {
    event.preventDefault();
  } else if (event.key === "Enter" && event.ctrlKey) {
    event.preventDefault();
    pattern.setRangeText("\n", pattern.selectionStart, pattern.selectionEnd, "end");
    fit(pattern);
    typed();
  } else if (event.key === "Enter") {
    event.preventDefault();
    submit(pattern, histories.search);
  } else if (event.key === "Escape") {
    cancel();
  } else if (event.key === "ArrowDown" && primaryModifier(event)) {
    event.preventDefault();
    nextInput(pattern);
  } else if (event.key === "PageUp") {
    event.preventDefault();
    pattern.setSelectionRange(0, 0);
  } else if (event.key === "PageDown") {
    event.preventDefault();
    pattern.setSelectionRange(pattern.value.length, pattern.value.length);
  }
});

replacement.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && editorModifier(event)) {
    event.preventDefault();
  } else if (event.key === "Enter" && event.ctrlKey) {
    event.preventDefault();
    replacement.setRangeText("\n", replacement.selectionStart, replacement.selectionEnd, "end");
    fit(replacement);
    previewReplacement();
  } else if (event.key === "Enter") {
    event.preventDefault();
    submit(replacement, histories.replace);
  } else if (event.key === "Escape") {
    setShowReplace(false);
    pattern.focus();
  } else if (event.key === "ArrowDown" && primaryModifier(event)) {
    event.preventDefault();
    nextInput(replacement);
  } else if (event.key === "ArrowUp" && primaryModifier(event)) {
    event.preventDefault();
    previousInput(replacement);
  }
});

for (const [input, history] of [
  [includeInput, histories.include],
  [excludeInput, histories.exclude],
] as const) {
  input.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && editorModifier(event)) {
      event.preventDefault();
    } else if (event.key === "Enter") {
      event.preventDefault();
      submit(input, history);
    } else if (event.key === "ArrowDown" && primaryModifier(event)) {
      event.preventDefault();
      nextInput(input);
    } else if (event.key === "ArrowUp" && primaryModifier(event)) {
      event.preventDefault();
      previousInput(input);
    } else if (event.key === "Escape") {
      cancel();
    }
  });
  input.addEventListener("input", typed);
}

let replaceTimer: ReturnType<typeof setTimeout> | undefined = undefined;

const rememberReplacement = (): void => {
  clearTimeout(replaceTimer);
  replaceTimer = setTimeout(() => {
    histories.replace.add(replacement.value);
    save();
  }, replaceHistoryDelay);
};

pattern.addEventListener("input", () => {
  fit(pattern);
  patternEdited();
  typed();
});

replacement.addEventListener("input", () => {
  fit(replacement);
  previewReplacement();
  rememberReplacement();
});

const replaceAllResults = (): void => {
  if (!replaceReady()) {
    return;
  }
  const totals = found.totals();
  const changes = found.changes(found.paths(), undefined);
  api.postMessage({
    changes,
    confirm: {
      count: totals.replacements,
      files: changes.filter(({ hits }) => hits.length > 0).length,
      replacement: replacement.value,
    },
    type: "replace",
  });
};

replaceAll.addEventListener("click", replaceAllResults);

document.addEventListener("keydown", (event) => {
  if (event.key === replaceAllKey && primaryExactly(event, "altKey") && replaceActive()) {
    event.preventDefault();
    replaceAllResults();
  }
});

let pressing = false;

window.addEventListener(
  "pointerdown",
  () => {
    pressing = true;
  },
  { capture: true },
);

const released = (): void => {
  pressing = false;
};

for (const type of ["pointerup", "pointercancel"]) {
  window.addEventListener(type, released, { capture: true });
}

window.addEventListener("focus", () => {
  if (pressing) {
    return;
  }
  setTimeout(() => {
    if (document.activeElement === document.body) {
      if (settings.seedOnFocus) {
        api.postMessage({ type: "seed" });
      }
      pattern.focus();
      pattern.select();
    }
  });
});

const seed = (seeded: string): void => {
  clearTimeout(typingTimer);
  pattern.value = seeded;
  fit(pattern);
  save();
  if (document.activeElement === pattern) {
    pattern.select();
  }
};

const applyParameters = ({
  filesToExclude,
  filesToInclude,
  onlyOpenEditors: onlyOpen,
  query: searched,
  replace: replacing,
  showIncludesExcludes,
  triggerSearch,
  useExcludeSettingsAndIgnoreFiles: excluding,
}: FindParameters): void => {
  if (filesToInclude !== undefined) {
    setValue(includeInput, filesToInclude);
  }
  if (filesToExclude !== undefined) {
    setValue(excludeInput, filesToExclude);
  }
  if (searched !== undefined) {
    setValue(pattern, searched);
  }
  if (replacing !== undefined) {
    setValue(replacement, replacing);
  } else if (replacement.value !== "") {
    setValue(replacement, "");
  }
  if (triggerSearch === true) {
    query();
  }
  if (excluding !== undefined) {
    useExcludes = excluding;
    paintToggles();
    query();
  }
  if (onlyOpen !== undefined) {
    onlyOpenEditors = onlyOpen;
    paintToggles();
    query();
  }
  if (showIncludesExcludes !== undefined) {
    showDetails(false, showIncludesExcludes);
  }
};

const find = (
  replace: boolean,
  seeded: string | undefined,
  parameters: FindParameters | undefined,
): void => {
  if (showReplace !== replace) {
    setShowReplace(replace);
  }
  if (seeded !== undefined && seeded !== pattern.value) {
    pattern.value = seeded;
    fit(pattern);
    patternEdited();
    typed();
  }
  if (parameters !== undefined) {
    applyParameters(parameters);
  }
  let target = pattern;
  if (replace && seeded !== undefined) {
    target = replacement;
  }
  target.focus();
  target.select();
};

window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && busy && event.target === document.body) {
    cancel();
  }
});

document.addEventListener("copy", (event) => {
  if (document.activeElement !== tree) {
    return;
  }
  event.preventDefault();
  runCommand("copy", focused);
});

// Messages from the extension

const viewCommands: Readonly<Record<Exclude<ViewCommand, RowCommand>, () => void>> = {
  cancel,
  clearHistory: () => {
    for (const history of Object.values(histories)) {
      history.clear();
    }
    paintPlaceholders();
    save();
  },
  collapseAll,
  expandAll,
  focusList: () => {
    focusWithoutRow = true;
    tree.focus();
    focusWithoutRow = false;
  },
  focusNextSearchResult: () => {
    stepMatch(1);
  },
  focusPreviousSearchResult: () => {
    stepMatch(-1);
  },
  focusSearchFromResults: () => {
    if (document.activeElement === tree) {
      previousInput(tree);
    }
  },
  openInEditor,
  refresh: () => {
    query(true);
    pattern.focus();
  },
  scrollUp: () => {
    if (document.activeElement !== tree) {
      return;
    }
    if (focused !== undefined && rowIndex.get(focused) === 0) {
      previousInput(tree);
    } else if (isMac && tree.scrollTop <= 0) {
      collapseOrParent();
    } else {
      scrollByKey(-1);
    }
  },
  showHover: () => {
    if (document.activeElement !== tree) {
      const described = closest(document.activeElement, ".hover-target");
      if (described !== undefined) {
        focusHover(described, () => {
          placeUnder(described);
        });
      }
      return;
    }
    const entry = rendered.get(focused ?? "");
    if (entry === undefined) {
      return;
    }
    const { element: row } = entry;
    const number = row.querySelector<HTMLElement>(".line-number");
    if (number === null) {
      focusHover(row, () => {
        placeBelow(row.querySelector<HTMLElement>(".contents") ?? row);
      });
    } else if (number.classList.contains("shown")) {
      focusHover(number, () => {
        placeBelow(number);
      });
    }
  },
  toggleQueryDetails: () => {
    showDetails(true);
  },
  viewAsList: () => {
    mode = "list";
    save();
    rebuild();
  },
  viewAsTree: () => {
    mode = "tree";
    save();
    rebuild();
  },
};

const isRowCommand = (command: ViewCommand): command is RowCommand => !(command in viewCommands);

const applyStrings = (): void => {
  pattern.ariaLabel = text("patternAria");
  replacement.ariaLabel = text("replacementAria");
  includeTitle.textContent = text("include");
  excludeTitle.textContent = text("exclude");
  includeInput.ariaLabel = text("include");
  excludeInput.ariaLabel = text("exclude");
  replaceAll.ariaLabel = replaceAllLabel();
  toggleReplace.ariaLabel = text("toggleReplace");
  more.ariaLabel = text("toggleDetails");
  changedToggle.ariaLabel = text("changedFiles");
  openToggle.ariaLabel = text("openEditors");
  excludesToggle.ariaLabel = text("useExcludes");
  paintPlaceholders();
  summarize();
};

for (const [target, label] of [
  [replaceAll, replaceAllLabel],
  [toggleReplace, (): string => text("toggleReplace")],
  [more, (): string => text("toggleDetails")],
  [changedToggle, (): string => text("changedFiles")],
  [openToggle, (): string => text("openEditors")],
  [excludesToggle, (): string => text("useExcludes")],
] as const) {
  describe(target, label);
}

const restore = (state: Saved | undefined): void => {
  if (state !== undefined) {
    pattern.value = state.pattern;
    replacement.value = state.replacement;
    includeInput.value = state.include;
    excludeInput.value = state.exclude;
    ({ onlyOpenEditors, showReplace, useExcludes } = state);
    if (state.tree === true) {
      mode = "tree";
    } else if (state.tree === false) {
      mode = "list";
    }
    histories.search.load(state.history.search);
    histories.replace.load(state.history.replace);
    histories.include.load(state.history.include);
    histories.exclude.load(state.history.exclude);
    showDetails(false, state.details);
  }
  restored = true;
  paintReplace();
  paintToggles();
  fit(pattern);
  fit(replacement);
  requery();
};

const loadFonts = (theme: IconTheme | undefined): void => {
  for (const font of theme?.fonts ?? []) {
    for (const source of font.sources) {
      const key = `${font.family} ${source}`;
      if (!loadedFonts.has(key)) {
        loadedFonts.add(key);
        const face = new FontFace(font.family, `url(${JSON.stringify(source)})`, {
          style: font.style ?? "normal",
          weight: font.weight ?? "normal",
        });
        document.fonts.add(face);
        face.load().catch((error: unknown) => {
          report(message(error));
        });
      }
    }
  }
};

const repaintRows = (): void => {
  for (const entry of rendered.values()) {
    entry.element.remove();
  }
  rendered.clear();
  rebuild();
};

window.addEventListener("message", ({ data }: MessageEvent<ExtensionMessage>) => {
  if (data.type === "files") {
    send(data);
  } else if (data.type === "clear") {
    clear();
  } else if (data.type === "command") {
    if (isRowCommand(data.command)) {
      runCommand(data.command, data.row);
    } else {
      viewCommands[data.command]();
    }
  } else if (data.type === "untitled") {
    untitledDocuments.clear();
    for (const document of data.documents) {
      untitledDocuments.set(document.path, document);
    }
    render();
  } else if (data.type === "decorations") {
    for (const { decorations, path } of data.files) {
      if (decorations.length === 0) {
        fileDecorations.delete(path);
      } else {
        fileDecorations.set(path, decorations);
      }
    }
    render();
  } else if (data.type === "error") {
    report(data.error);
  } else if (data.type === "icons") {
    ({ icons } = data);
    loadFonts(icons);
    repaintRows();
  } else if (data.type === "workbench") {
    document.documentElement.classList.toggle("modern-ui", data.modernUI);
    document.documentElement.classList.toggle("modern-ui-compact", data.compact);
  } else if (data.type === "folders") {
    ({ folders, format: pathFormat } = data);
    repaintRows();
    summarize();
  } else if (data.type === "seed") {
    seed(data.text);
  } else if (data.type === "find") {
    find(data.replace, data.text, data.parameters);
  } else if (data.type === "searchInFolders") {
    searchWithIncludeOrExclude(data.include, data.paths);
  } else if (data.type === "settings") {
    ({ settings } = data);
    document.documentElement.style.setProperty("--indent", `${settings.indent}px`);
    document.documentElement.classList.toggle(
      "actions-right",
      settings.actionsPosition === "right",
    );
    repaintRows();
  } else if (data.type === "state") {
    restore(data.state);
  } else if (data.type === "changedFiles") {
    changedAvailable = data.available;
    if (!changedAvailable && onlyChangedFiles) {
      onlyChangedFiles = false;
      query();
    }
    paintToggles();
  } else if (data.type === "notice") {
    notice = data.text;
    summarize();
  } else if (data.type === "scope") {
    if (data.id !== scopeId) {
      return;
    }
    ({ missing } = data);
    paintMissing();
    if (JSON.stringify(queryFolders) !== JSON.stringify(data.folders)) {
      queryFolders = data.folders;
      refreshRows();
    }
    send({ paths: data.paths, type: "scope" });
    if (scopePending) {
      scopePending = false;
      sendQuery();
    }
  } else {
    ({ strings } = data);
    applyStrings();
  }
});

paintReplace();
paintToggles();
api.postMessage({ type: "loaded" });
