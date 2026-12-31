import type {ThemeState} from './qualitative-themes.js';
import type {ReportRegister} from './qualitative-reports.js';

// Projections describe the fields used by each operation. Callers keep their original records.
export interface StudyReference {
  id?: string;
  paperId?: string;
  paperIds?: string[];
  chapterId?: string;
}
export type StudyCollection = 'chapters' | 'tasks' | 'notes' | 'files' | 'deletedFiles' | 'tools'
  | 'sources' | 'opportunities' | 'submissions' | 'requirements' | 'analyses' | 'qualitativeInterviews' | 'qualitativeCoding' | 'qualitativeCategories' | 'qualitativeThemes' | 'qualitativeReports';
export type StudyLinks = {papers: {id:string}[]} & Partial<Record<StudyCollection,StudyReference[]>>;
export interface Attachment extends StudyReference {
  deletedAt?:string; format?:string;
  id: string;
  name: string;
  category?: string;
  date?: string;
  generated?: boolean;
  sensitive?: boolean;
  latest?: boolean;
  versionGroupId?: string;
  versionGroupName?: string;
  versionNumber?: number;
}
export interface AttachmentHistory {
  files: Attachment[];
  deletedFiles?: Attachment[];
}
export interface AttachmentState extends AttachmentHistory {
  papers: {id:string; workingFileId?:string}[];
  tools: {fileId?:string; paperIds?:string[]}[];
}
export interface VersionInput {
  versionOf?: unknown;
  name?: unknown;
  relativePath?: unknown;
  folderId?: unknown;
}
export interface FileScope {paperId:string; chapterId:string; category:string}
export interface ConversationState {
  papers: {id:string}[];
  conversationObjectKeys?: Record<string,string>;
}
export interface ConversationRecord {
  id:string;
  paperId:string;
  messages: unknown[];
  contextPaperId?:string;
  updated?:string;
}
export interface ConversationBucket {
  get(key:string):Promise<{json():Promise<ConversationRecord>} | null>;
  put(key:string,body:string,options:{onlyIf:{etagDoesNotMatch:'*'}}):Promise<unknown>;
}

export interface StoredRecord extends StudyReference {
  id: string;
  title?:string;
  name?:string;
  updated?:string;
  status?:string;
  start?:string;
  due?:string;
  dependency?:string;
  taskId?:string;
  fileId?:string;
  type?:string;
  parentId?:string;
  [key:string]:unknown;
}
export interface OutlineChapter extends StoredRecord {
  paperId:string;
  title:string;
  standardSection?:number;
  previousTitle?:string;
  content?:string;
  order?:number;
}
export interface StoredPaper extends StoredRecord {
  workingFileId?:string;
  questionnaireSelections?: {
    id:string; question:string; toolIds:string[]; rationales?:Record<string,string>; updated?:string;
  }[];
}
export interface StorageEvent {
  id:string; date:string; message:string; paperId?:string;
  createdAt?:string; important?:boolean; manual?:boolean; type?:string;
  missingFiles?:number;
}
export type RecordKind = 'papers' | Exclude<StudyCollection,'files'|'deletedFiles'|'qualitativeInterviews'|'qualitativeCoding'|'qualitativeCategories'|'qualitativeThemes'|'qualitativeReports'>;
export type RecordState = Record<RecordKind, StoredRecord[]> & {
  papers:StoredPaper[];
  chapters:OutlineChapter[];
  drafts:{key:string}[];
  activity:StorageEvent[];
};
export interface SaveOperation {
  kind: RecordKind; data:StoredRecord; baseline?:Partial<StoredRecord>; draftKey?:string; expectExisting?:boolean;
}
export interface ActionState extends AttachmentHistory {
  papers:StoredPaper[];
  tasks:StoredRecord[];
  submissions?:StoredRecord[];
  analyses:StoredRecord[];
  tools:StoredRecord[];
  drafts?:{key:string}[];
  dashboard?:{paperOrder?:string[]};
  activity:StorageEvent[];
}
export type WorkspaceOperation =
  | {action:'delete-task';taskId:string;expectedTitle:string;expectedUpdated:string}
  | {action:'save-qualitative-setup';[key:string]:unknown}
  | {action:'delete-file'|'restore-file';fileId:string}
  | {action:'delete-analysis-workbench-record';recordId:string}
  | {action:'delete-statistics-dataset';datasetId:string}
  | {action:'paper-order';ids:string[]}
  | {action:'select-questionnaires';paperId:string;question:string;toolIds:string[]}
  | {action:'activity';day:string;paperId?:string;message:string};

export interface ExportStudy extends StoredPaper {
  code:string; title:string; language?:string; font?:string; fontSize?:string | number;
  lineSpacing?:string | number; marginCm?:string | number;
}
export interface ChapterExport {
  s:{papers:ExportStudy[];chapters:OutlineChapter[];files:Attachment[]};
  paperId:string; chapterId?:string; format:string; root:string;
  documentLanguage?:import('./documents.js').DocumentLanguage;
  paperDir:(study:ExportStudy)=>string;
  word:(study:ExportStudy, chapters:OutlineChapter[], language?:import('./documents.js').DocumentLanguage)=>Promise<Buffer>;
}
export interface BackupRecord extends StoredRecord {
  key?:string; data?:{paperId?:string}; workingFileId?:string;
}
export type BackupKey = StudyCollection | 'papers' | 'activity' | 'drafts' | 'conversations' | 'legacySnapshots';
export type PaperArchive = Record<BackupKey,BackupRecord[]> & {rev:number};

export interface ReportState extends ThemeState {
  sources?:StoredRecord[]; chapters?:StudyReference[]; qualitativeReports?:ReportRegister[];
}
