// Shared globals loaded by the workspace's classic script tags.
type TranslationPair = readonly [english: string, arabic: string];
type WorkspaceCatalog = Record<string,TranslationPair>;
declare var MerhavCoreLocales: WorkspaceCatalog;
declare var MerhavMessages: WorkspaceCatalog;

interface DashboardPaper {
  readonly id: string;
  readonly title?: string;
  readonly status?: string;
  readonly work?: string;
  readonly priority?: string;
  readonly topic?: string;
  readonly partners?: string | readonly string[];
  readonly updated?: string;
  readonly date?: string;
  readonly due?: string;
  readonly language?: string;
  readonly [field: string]: unknown;
}
declare const S: {
  readonly chapters: readonly {readonly status?: string}[];
  readonly papers: readonly DashboardPaper[];
};
declare function uiText(key: string): string;
declare function esc(value: unknown): string;
declare function toggleWorkspaceMenu(toggle: HTMLElement): void;
