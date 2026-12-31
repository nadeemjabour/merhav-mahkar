// JSON projections used at the existing validation and persistence boundaries.
export interface Schema {
  type?: string | string[];
  properties?: Record<string, Schema>;
  required?: string[];
  additionalProperties?: boolean;
  anyOf?: Schema[];
  oneOf?: Schema[];
  items?: Schema;
  enum?: unknown[];
  minLength?: number;
  maxLength?: number;
  minimum?: number;
  maximum?: number;
  minItems?: number;
  maxItems?: number;
  pattern?: string;
  format?: string;
  description?: string;
  default?: unknown;
}
export interface Hints {
  readOnlyHint: boolean;
  destructiveHint: boolean;
  idempotentHint: boolean;
  openWorldHint: boolean;
}
export interface Tool {
  name: string;
  description: string;
  inputSchema: Schema;
  annotations: Hints;
}
export interface Factory {
  object: (properties: Record<string, Schema>, required?: string[], constraints?: Schema) => Schema;
  projectId: Schema;
  title: Schema;
  chapterId: Schema;
  idempotencyKey: Schema;
  expectedUpdatedAt: Schema;
  annotations: Hints;
  createAnnotations: Hints;
  updateAnnotations: Hints;
}
export type Failure = new (code: string, message: string, details?: Record<string, unknown>) => Error;
export interface RecordRow {
  [key: string]: unknown;
  id: string;
  paperId?: string;
  paperIds?: string[];
  chapterId?: string;
  fileId?: string;
  name?: string;
  title?: string;
  type?: string;
  updated?: string;
  date?: string;
  createdAt?: string;
  start?: string;
  due?: string;
  content?: string;
  status?: string;
  sensitive?: boolean;
  link?: string;
  size?: number;
  versionNumber?: number;
  outcomeScale?: string;
  predictorScale?: string;
  statisticsTest?: string;
  result?: Record<string, unknown>;
  variables?: Record<string, unknown> | string;
  inferentialResult?: {
    title?: string;
    createdAt?: string;
    outdated?: boolean;
    stats?: unknown;
    outcomes?: { name?: string; error?: string; stats?: unknown }[];
  };
}
export type StudyCollection = 'notes' | 'tools' | 'opportunities' | 'activity';
export type Collection =
  | StudyCollection
  | 'papers'
  | 'tasks'
  | 'sources'
  | 'analyses'
  | 'files'
  | 'chapters'
  | 'deletedFiles';
export interface ResearchState extends Partial<Record<Collection, RecordRow[]>> {
  [field: string]: unknown;
  rev?: number;
  drafts?: { key: string; date: string; data?: { content?: string } }[];
}
export interface WriteContext {
  ErrorClass: Failure;
  baseline?: RecordRow | null;
  stamp?: string;
}
export interface ToolArgs {
  [key: string]: unknown;
  research_project_id: string;
  record_id: string;
  chapter_id: string;
  file_id: string;
  source_id: string;
  plan_id: string;
  content_offset?: number;
  task_id: string;
  idempotency_key: string;
  description: string;
  status: string;
  priority: string;
  initial_status: string;
  due_date?: string;
  due_from?: string;
  due_to?: string;
  parent_chapter_id?: string;
  title: string;
  content: string;
  reading_status: string;
  expected_updated_at?: string | null;
  offset?: number;
  limit?: number;
  text_offset?: number;
  question: string;
  outcome: string;
  predictor: string;
  outcome_scale: string;
  predictor_scale: string;
  method: string;
  section: string;
}
