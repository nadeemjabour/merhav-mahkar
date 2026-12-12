// Shared globals loaded by the workspace's classic script tags.
type TranslationPair = readonly [english: string, arabic: string];
type WorkspaceCatalog = Record<string,TranslationPair>;
declare var MerhavCoreLocales: WorkspaceCatalog;
declare var MerhavMessages: WorkspaceCatalog;

interface DashboardPaper {
  questions?: string;
  questionnaireSelections?: {question:string; toolIds:string[]; rationales?: Record<string,string>}[];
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
declare let view: string, paperId: string, q: string, filter: string;
declare function uiLocale(): string;
declare function progress(paper: DashboardPaper): {n:number, total:number, pct:number};
declare function displayChoice(value: string | undefined, options: readonly string[], fallback?: string): string;
declare function date(value?: string): string;
declare function uiPaperLanguage(value?: string): string;
declare function badge(work: string | undefined): string;
declare function late(paper: Pick<WorkspaceTask,"status"|"due">): string;
declare function workspaceIcon(name: string): string;
declare function next(paper: DashboardPaper, fallback?: string): string;
declare function empty(label: string): string;
declare function action(label: string, handler: string, style?: string): string;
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
declare function ganttWorkspaceData(scope?: string): Pick<ViewState,'papers'|'tasks'> & {scope:string};
declare function workspaceFileList(files: readonly WorkspaceFile[]): string;
declare function persist(): Promise<void>;
declare let workspaceChapterId: string;
declare function orbitalLibraryIsStacked(root: Element): boolean;
declare function go(view: string, study?: string, options?: object): void;

declare function uid(): string;
declare function uploadFile(): void;
declare function api(url: '/api/export-writing', body: object): Promise<{state: WorkspaceState, file: WorkspaceFile}>;
declare function api(url: '/api/session', body: object): Promise<{state: WorkspaceState, outputs: WorkspaceFile[]}>;
declare function files(paperId?: string): string;
declare function records(kind: string): string;
declare function workspaceMutation(data: object): Promise<WorkspaceState>;
declare function acceptSavedState(state: WorkspaceState): void;
declare function queuedMutation(url: string, body: object): Promise<WorkspaceState>;
declare function articleAwareEdit(kind: string, id: string | null, initial: object, fields: EditorSchema): void;
declare function researchProgress(paper: DashboardPaper): ResearchProgress;
declare function paperCard(paper: DashboardPaper): string;
declare function sorted<T extends {id:string}>(rows: T[]): T[];
declare function openResearchChat(study?: string): void;
declare function externalLink(url: string | undefined,label: string): string;
declare function registrySources(x: StoredRow): string;
declare function adapt(id:string):void;
declare function openStatisticsFromAnalysisPlan(plan:WorkspaceAnalysis):void;
declare function setDataAnalysisStudy(id?:string):void;

declare let chatLoading: boolean, chatLoadFailed: boolean, chatMotionOverride: boolean | null;
declare const pendingChatSends: Map<string, Promise<ChatConversation>>;
declare function chatMotionPaused(): boolean;
declare function prepareResearchAudio(): void;
declare function stopSpeech(showNotice?: boolean): void;
interface Window {
  SpeechRecognition?: new () => ResearchRecognition;
  webkitSpeechRecognition?: new () => ResearchRecognition;
  webkitAudioContext?: typeof AudioContext;
}
interface ResearchRecognition {
  lang:string;
  continuous:boolean;
  interimResults:boolean;
  onresult: null | ((event:{resultIndex:number;results:SpeechRecognitionResultList})=>void);
  onerror: null | ((event:{error:string})=>void);
  onspeechend: null | (()=>void);
  onend: null | (()=>void);
  start():void;
  stop():void;
  abort():void;
}
declare function canReadResearchAnswer():boolean;
