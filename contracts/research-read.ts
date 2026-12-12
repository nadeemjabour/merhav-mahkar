/** Stored legacy records remain open: reading must not discard extra JSON fields. */
export interface StoredProject {
  readonly [field: string]: unknown;
  readonly id: string;
  readonly title?: string | null;
  readonly code?: string | null;
}

export interface StoredTask {
  readonly [field: string]: unknown;
  readonly id: string;
  readonly title?: string | null;
  readonly paperId?: string | null;
  readonly description?: string | null;
  readonly notes?: string | null;
  readonly note?: string | null;
  readonly done?: string | null;
  readonly remaining?: string | null;
  readonly due?: string | null;
  readonly priority?: string | null;
  readonly status?: string | null;
  readonly start?: string | null;
  readonly work?: string | null;
  readonly owner?: string | null;
  readonly chapterId?: string | null;
  readonly dependency?: string | null;
  readonly updated?: string | null;
}

/** A read-only view over the existing state, not a new persistence schema. */
export interface ResearchReadState {
  readonly [collection: string]: unknown;
  readonly papers?: readonly StoredProject[];
  readonly tasks?: readonly StoredTask[];
}

export interface ProjectSummary {
  readonly id: string;
  readonly name: string;
  readonly code: string | null;
}

export interface TaskReadRecord {
  readonly id: string;
  readonly title: string;
  readonly research_project_id: string | null;
  readonly research_project_name: string | null;
  readonly due_date: string | null;
  readonly priority: string | null;
  readonly status: string | null;
  readonly description: string | null;
  readonly start_date: string | null;
  readonly work_status: string | null;
  readonly assigned_to: string | null;
  readonly chapter_id: string | null;
  readonly dependency_task_id: string | null;
  readonly updated_at: string | null;
}
