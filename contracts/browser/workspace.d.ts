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
declare let S: WorkspaceState;
declare const $: WorkspaceSelector;
declare const menus: Record<string,string>;
declare let tab: string;
declare function pname(id?: string): string;
declare function openPaper(id: string, section?: string): void;
declare function renderBody(): void;
declare function edit(kind: string, id?: string | null, initial?: object): void;
declare function api(url: string, data?: unknown): Promise<WorkspaceState>;
declare function uiText(key: string): string;
declare function esc(value: unknown): string;
declare function toggleWorkspaceMenu(toggle: HTMLElement): void;

// Dashboard dependencies are still provided by earlier runtime slots.
declare const statuses: readonly string[], work: readonly string[], priority: readonly string[];
declare const schemas: Record<string,EditorSchema>;
declare let galleryPaperId: string;
declare let view: string, paperId: string, q: string, filter: string;
declare const deskReduced: MediaQueryList;
declare function articleOrder(): readonly DashboardPaper[];
declare function uiLocale(): string;
declare function progress(paper: DashboardPaper): {n:number, total:number, pct:number};
declare function displayChoice(value: string | undefined, options: readonly string[], fallback?: string): string;
declare function date(value?: string): string;
declare function uiPaperLanguage(value: string): string;
declare function badge(work: string | undefined): string;
declare function late(paper: Pick<WorkspaceTask,"status"|"due">): string;
declare function workspaceIcon(name: string): string;
declare function deskProgressGlobe(value: number): string;
declare function next(paper: DashboardPaper, fallback?: string): string;
declare function gallerySelectionIndex(papers: readonly DashboardPaper[]): number;
declare function empty(label: string): string;
declare function deskMotionEnabled(): boolean;
declare function deskMotionLabel(): string;
declare function action(label: string, handler: string, style?: string): string;
declare function deskPaperOrder(): string;
declare function deskGlobeFill(dial: Element | null): number;
declare function animateDeskGlobe(dial: Element | null, from: number): void;
declare function renderWorkspaceProject(): void;

type WorkspaceLanguage = 'he' | 'ar' | 'en';
type WorkspaceTheme = 'light' | 'dark';
interface Window {
  MerhavModuleLocales?: WorkspaceCatalog;
  MerhavUI: {
    readonly language: WorkspaceLanguage;
    readonly theme: WorkspaceTheme;
    t(source: string): string;
    setLanguage(value: WorkspaceLanguage, persist?: boolean): void;
    setTheme(value: WorkspaceTheme | null, persist?: boolean): void;
  };
}
declare function render(): void;
declare function toast(text: string, error?: boolean): void;

declare const taskstates: readonly string[];
declare function today(): string;
declare function now(): string;
declare function overdue(task: Pick<WorkspaceTask,'status'|'due'>): boolean | '' | undefined;
declare function urgentNear(task: WorkspaceTask): boolean | '' | undefined;
declare function urgentTag(task: WorkspaceTask): string;
declare function ganttWorkspaceData(scope?: string): Pick<ViewState,'papers'|'tasks'> & {scope:string};
declare const ganttView: {render(data: ReturnType<typeof ganttWorkspaceData>): string};
declare function workspaceFileList(files: readonly WorkspaceFile[]): string;
declare function persist(): Promise<void>;
declare function openTaskRange(range: string): void;
declare let workspaceChapterId: string;
declare function orbitalLibraryIsStacked(root: Element): boolean;
declare function go(view: string, study?: string, options?: object): void;

declare function uid(): string;
declare function uploadFile(): void;
declare function preferredWritingChapter(id: string): WorkspaceChapter | undefined;
declare function openChapterWriting(id: string, chapter: string, options?: {fromRoute?:boolean}): boolean;
declare function chapterWritingPreview(chapter: WorkspaceChapter): string;
declare function chapterWritingDraft(chapter: WorkspaceChapter): WritingDraft | undefined;
declare function chapterEvidence(owner: string, chapter?: string): WorkspaceSource[];
declare function api(url: '/api/export-writing', body: object): Promise<{state: WorkspaceState, file: WorkspaceFile}>;
declare function api(url: '/api/session', body: object): Promise<{state: WorkspaceState, outputs: WorkspaceFile[]}>;
declare function files(paperId?: string): string;
declare function records(kind: string): string;
declare function workspaceMutation(data: object): Promise<unknown>;
declare function activityDisplayDate(item: ActivityRecord): Date | null;
declare function activityCopy(): Record<string,string>;
declare function filteredActivity(): ActivityRecord[];
declare function activityViewControls(text: Record<string,string>, calendar?: boolean): string;
declare function acceptSavedState(state: WorkspaceState): void;
declare function queuedMutation(url: string, body: object): Promise<WorkspaceState>;
declare function articleAwareEdit(kind: string, id: string | null, initial: object, fields: EditorSchema): void;
