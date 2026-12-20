import type { Strings } from "./view.ts";
import type { Totals } from "./results.ts";

export interface SearchState {
  readonly blank: boolean;
  readonly failed: boolean;
  readonly finished: boolean;
}

export interface Filters {
  readonly exclude: string;
  readonly include: string;
  readonly onlyOpenEditors: boolean;
}

export const format = (template: string, ...values: readonly (number | string)[]): string =>
  template.replaceAll(/\{\d+\}/gu, (placeholder) => {
    const value = values[Number(placeholder.slice(1, -1))];
    if (value === undefined) {
      return placeholder;
    }
    return String(value);
  });

export const nothingFound = ({ hits }: Totals, { blank, failed, finished }: SearchState): boolean =>
  hits === 0 && finished && !blank && !failed;

export const countText = (
  strings: Pick<Strings, "resultFile" | "resultsFile" | "resultsFiles">,
  { files, hits }: Totals,
): string => {
  if (hits === 1) {
    return format(strings.resultFile, hits, files);
  }
  if (files === 1) {
    return format(strings.resultsFile, hits, files);
  }
  return format(strings.resultsFiles, hits, files);
};

export const resultsLabel = (
  strings: Pick<
    Strings,
    "resultFile" | "results" | "resultsAria" | "resultsEmpty" | "resultsFile" | "resultsFiles"
  >,
  totals: Totals,
  searched: string | undefined,
): string => {
  if (searched === undefined) {
    return strings.results;
  }
  if (searched.trim() === "") {
    return strings.resultsEmpty;
  }
  return countText(strings, totals) + format(strings.resultsAria, searched);
};

export const noResultsText = (
  strings: Pick<
    Strings,
    | "noResults"
    | "noResultsExcluding"
    | "noResultsIn"
    | "noResultsInExcluding"
    | "noResultsOpen"
    | "noResultsOpenExcluding"
    | "noResultsOpenIn"
    | "noResultsOpenInExcluding"
  >,
  { exclude, include, onlyOpenEditors }: Filters,
): string => {
  const included = include !== "";
  const excluded = exclude !== "";
  if (onlyOpenEditors) {
    if (included && excluded) {
      return format(strings.noResultsOpenInExcluding, include, exclude);
    }
    if (included) {
      return format(strings.noResultsOpenIn, include);
    }
    if (excluded) {
      return format(strings.noResultsOpenExcluding, exclude);
    }
    return strings.noResultsOpen;
  }
  if (included && excluded) {
    return format(strings.noResultsInExcluding, include, exclude);
  }
  if (included) {
    return format(strings.noResultsIn, include);
  }
  if (excluded) {
    return format(strings.noResultsExcluding, exclude);
  }
  return strings.noResults;
};

export const completionText = (
  strings: Parameters<typeof noResultsText>[0] & Pick<Strings, "canceled" | "searchReturned">,
  totals: Totals,
  state: SearchState,
  { canceled, ...filters }: Filters & { readonly canceled: boolean },
): string | undefined => {
  if (totals.hits > 0) {
    return format(strings.searchReturned, totals.hits, totals.files);
  }
  if (!nothingFound(totals, state)) {
    return undefined;
  }
  if (canceled) {
    return strings.canceled;
  }
  return noResultsText(strings, filters);
};
