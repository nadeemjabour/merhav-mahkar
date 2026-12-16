// Browser projections of the existing JSON. Extra stored fields survive reads.
interface StoredRow {
  readonly id: string;
  title?: string;
  date?: string;
  updated?: string;
  status?: string;
  work?: string;
  readonly [field: string]: unknown;
}
interface WorkspaceChapter extends StoredRow {
  paperId: string;
  order?: number;
  parentId?: string;
  content?: string;
  fileId?: string;
}
interface WorkspaceTask extends StoredRow {
  paperId?: string;
  owner?: string;
  dependency?: string;
  priority?: string;
  start?: string;
  due?: string;
}
interface WorkspaceFile extends StoredRow {
  category?:string; versionGroupId?:string; versionNumber?:number; versionGroupName?:string;
  size?:number; format?:string; latest?:boolean; generated?:boolean; deletedAt?:string; folderId?:string; relativePath?:string;
  name: string;
  paperId?: string;
  chapterId?: string;
  sensitive?: boolean;
}
interface WorkspaceSource extends StoredRow {
  authors?: string;
  fileId?: string;
  link?: string;
  year?: string;
  journal?: string;
  chapterId?: string;
  paperId?: string;
  paperIds?: string[];
  sensitive?: boolean;
}
interface ActivityRecord {
  id?: string;
  date: string;
  message?: string;
  important?: boolean;
  manual?: boolean;
  paperId?: string;
  type?: string;
}
interface ActivityGroup {
  type: string;
  day: string;
  date: string;
  paperId?: string;
  items: ActivityRecord[];
}
interface ChatLink { kind: "source" | "paper" | "file" | "chapter" | "task"; id: string; paperId?: string; label?:string }
interface ChatMessage { date?:string; role: string; text: string; links?: ChatLink[] }
interface ChatConversation { messages: ChatMessage[] }
interface WorkspaceState {
  deletedFiles?:WorkspaceFile[];
  notes:StoredRow[]; submissions:StoredRow[];
  requirements?:StoredRow[]; storage?:string;
  analyses: WorkspaceAnalysis[];
  opportunities: Publication[];
  tools: StudyInstrument[];
  rev: number;
  drafts: WritingDraft[];
  papers: DashboardPaper[];
  chapters: WorkspaceChapter[];
  tasks: WorkspaceTask[];
  files: WorkspaceFile[];
  sources: WorkspaceSource[];
  activity: ActivityRecord[];
  dashboard?: {title?: string; subtitle?: string; paperOrder?: string[]};
}
type ViewState = {readonly [K in keyof WorkspaceState]:
  WorkspaceState[K] extends (infer T)[] ? readonly Readonly<T>[] : WorkspaceState[K]};
interface Window {
  activityView?: string;
  activitySelection?: string;
  activityType?: string;
  activityPaper?: string;
  activityLimit?: number;
}
interface WorkspaceControls {
  '#workspace-more': HTMLDetailsElement;
  '#fileform': HTMLFormElement & {elements: {file:HTMLInputElement; paperId: {value:string; onchange():void}; chapterId: HTMLSelectElement; category: HTMLSelectElement}};
  '#activity-form': HTMLFormElement;
  '#research-question': HTMLTextAreaElement;
  '#research-chat-form': HTMLFormElement;
  '#restore': HTMLInputElement;
  '#backup-paper': HTMLSelectElement;
  '#download-paper-backup': HTMLButtonElement;
  '#modal': HTMLDialogElement;
  '#dashboard-editor': HTMLFormElement;
  '#editor': RecordEditor;
}
type WorkspaceSelector = <K extends string>(key: K) => K extends keyof WorkspaceControls ? WorkspaceControls[K] : HTMLElement;
type EditorSchema = [name: string, label: string, format?: string | readonly string[], ...options: unknown[]][];

interface WritingDraft {
  baselineContent?: string;
  key: string;
  date: string;
  data: {content: string};
}
interface TaskFilters {
  study: string;
  query: string;
  range: string;
  priority: string;
  category: string;
  sort: string;
}
interface TaskViewState extends TaskFilters {
  mode: string;
  filtersOpen?: boolean;
  agendaDay?: string;
  agendaDeck?: 'spread' | 'stack';
  agendaPeriod?: 'day' | 'week' | 'all' | 'undated';
}
interface Window { paperLayout?: string }
type ProgressGroup = Record<'tasks' | 'chapters', (WorkspaceChapter | WorkspaceTask)[]>;
interface ResearchProgress {
  n: number;
  total: number;
  pct: number;
  completed: ProgressGroup;
  remaining: ProgressGroup;
}
interface StudyInstrument extends StoredRow {
  paperId?:string; paperIds?:string[]; fileId?:string; parentId?:string; importOrder?:number;
  field?:string; tableGroup?:string; permissions?:string; verificationStatus?:string;
  questionnaireAvailability?:string; pendingVerification?:string[];
  verificationSources?:(string | {title?:string; label?:string; url?:string; link?:string})[];
  name?: string;
  type?: string;
  instructions?: string;
  measures?: string;
  purpose?: string;
  validity?: string;
  population?: string;
  language?: string;
  verificationNotes?: string;
  questionnaireUrl?: string;
  questionnaireLinkLabel?: string;
  link?: string;
  links?: {url:string; label?:string}[];
  source?: string;
}
type PlanningForm = HTMLFormElement & {elements: {
  paperId: HTMLSelectElement;
  approach: HTMLSelectElement;
  question: HTMLTextAreaElement;
}};
interface WorkspaceControls {
  '#workspace-more': HTMLDetailsElement;
  '#questionnaire-query': PlanningForm;
  '#analysis-wizard': PlanningForm;
}
interface Publication extends StoredRow {
  rolling?: string | boolean;
  paperIds?: string[];
  checked?: string;
  contact?: string;
  cost?: string;
  description?: string;
  due?: string;
  eligibility?: string;
  field?: string;
  fit?: string;
  guidelinesLink?: string;
  language?: string;
  link?: string;
  paperId?: string;
  peerReview?: string;
  priority?: string;
  publisher?: string;
  ranking?: string;
  rankingCategory?: string;
  rankingYear?: string;
  reminder?: string;
  requirements?: string;
  start?: string;
  subfields?: string;
  submissionLink?: string;
  timezone?: string;
  topic?: string;
  type?: string;
  verificationStatus?: string;
}
interface WorkspaceAnalysis extends StoredRow {
  paperId?:string; type?:string; questionText?:string; method?:string; statisticsTest?:string;
  planningSource?:string; planningInputs?: AnalysisDraft; mapping?:ColumnSelection[];
  outcome?:string; predictor?:string; outcomeScale?:string; predictorScale?:string;
  variables?:string; assumptions?:string; rationale?:string; alternatives?:string; limitations?:string; notes?:string;
}

type EditorValue = string | string[];
type DraftValues = Record<string,EditorValue>;
interface RecordDraft {date:string; data:DraftValues; initialValues?:DraftValues}
type RecordEditor = HTMLFormElement & {elements:Record<string,HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>};
interface EditorRow {
  status?:string; type?:string; due?:string; link?:string; content?:string; purpose?:string;
  fit?:string; reviewer?:string; contribution?:string;
  id?:string | null; paperId?:string; paperIds?:string[]; parentId?:string; code?:string;
  exportedAt?:string; folderName?:string; title?:string; name?:string; date?:string; updated?:string;
  [field:string]:unknown;
}
interface EditorSubmission extends EditorRow {
  type:string; name:string; ranking:string; dependency?:string; status?:string; start?:string; due?:string;
}
type EditableCollections = Record<'papers'|'tasks'|'chapters'|'files'|'tools'|'sources'|'analyses'|'opportunities'|'notes'|'submissions',EditorRow[]>;
type FileAssignmentForm = HTMLFormElement & {elements:{
  paperId:HTMLSelectElement; chapterId:HTMLSelectElement; category:HTMLSelectElement; sensitive:HTMLInputElement;
}};
interface WorkspaceControls {
  '#assign-file': FileAssignmentForm;
  '#folder-form': FileAssignmentForm;
}
interface UploadOptions {versionOf?:string; onSaved?:(file:WorkspaceFile)=>void}
interface AttachmentReply {state:WorkspaceState; file:WorkspaceFile}
