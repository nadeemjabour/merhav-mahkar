// Projections describe the fields used by each operation. Callers keep their original records.
export interface StudyReference {
  id?: string;
  paperId?: string;
  paperIds?: string[];
  chapterId?: string;
}
export type StudyCollection = 'chapters' | 'tasks' | 'notes' | 'files' | 'deletedFiles' | 'tools'
  | 'sources' | 'opportunities' | 'submissions' | 'requirements' | 'analyses' | 'qualitativeInterviews';
export type StudyLinks = {papers: {id:string}[]} & Partial<Record<StudyCollection,StudyReference[]>>;
export interface Attachment extends StudyReference {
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
}
export interface ConversationBucket {
  get(key:string):Promise<{json():Promise<ConversationRecord>} | null>;
  put(key:string,body:string,options:{onlyIf:{etagDoesNotMatch:'*'}}):Promise<unknown>;
}
