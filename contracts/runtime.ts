import type {
  StoredRecord,
  Attachment,
  ExportStudy,
  OutlineChapter,
  ConversationRecord,
  StorageEvent,
} from './storage.js';
import type { Interview } from './qualitative.js';
export interface RuntimeFile extends Attachment {
  [key: string]: unknown;
  storage: string;
  category: string;
  size: number;
  cloudKey?: string;
  folderUploadId?: string;
  relativePath?: string;
}
export interface RuntimePaper extends ExportStudy {
  folderName?: string;
}
export interface RuntimeChapter extends OutlineChapter {
  exportedAt?: string;
}
export interface RuntimeState {
  [key: string]: unknown;
  papers: RuntimePaper[];
  chapters: RuntimeChapter[];
  tasks: StoredRecord[];
  activity: (StorageEvent & Record<string, unknown>)[];
  sources: StoredRecord[];
  tools: StoredRecord[];
  notes: StoredRecord[];
  opportunities: StoredRecord[];
  submissions: StoredRecord[];
  requirements: StoredRecord[];
  analyses: StoredRecord[];
  legacySnapshots: StoredRecord[];
  files: RuntimeFile[];
  deletedFiles?: RuntimeFile[];
  drafts: { key: string; date: string; data: { content?: string; [key: string]: unknown } }[];
  rev: number;
  qualitativeInterviews?: Interview[];
  qualitativeCategories?: import('./qualitative-categories.js').CategoryRegister[];
  qualitativeThemes?: import('./qualitative-themes.js').ThemeRegister[];
  qualitativeReports?: import('./qualitative-reports.js').ReportRegister[];
  qualitativeCoding?: import('./qualitative-coding.js').CodingRegister[];
  conversations?: ConversationRecord[];
  conversationObjectKeys?: Record<string, string>;
}
export interface WorkspaceStateSnapshot {
  etag?: string | null;
  json(): Promise<unknown>;
}
export interface Upload {
  name: string;
  data: string;
  category: string;
  chapterId?: string;
  paperId?: string;
  folderId?: string;
  relativePath?: string;
  versionOf?: string;
  sensitive?: boolean;
  returnFile?: boolean;
}
export interface Reassign {
  fileId: string;
  category: string;
  paperId?: string;
  chapterId?: string;
}
export type RequestError = Error & { code?: string; status?: number };
