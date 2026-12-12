import type {
  ResearchReadState, StoredTask, ProjectSummary, TaskReadRecord
} from '../contracts/research-read.js';

// Validation and authorization stay in the MCP adapter.
function listProjects(state: ResearchReadState): ProjectSummary[] {
  return (state.papers || []).map(p => ({id:p.id, name:p.title || '', code:p.code || null}));
}

function taskRecord(task: StoredTask, state: ResearchReadState): TaskReadRecord {
  const project = (state.papers || []).find(p => p.id === task.paperId);
  const parts: Array<[string, string | null | undefined]> = [
    ['Description', task.description], ['Notes', task.notes || task.note],
    ['Completed work', task.done], ['Remaining work', task.remaining]
  ];
  const description = parts.flatMap(([label, value]) =>
    typeof value === 'string' && value.trim() ? [label + ': ' + value.trim()] : []).join('\n');
  return {
    id:task.id, title:task.title || '', research_project_id:task.paperId || null,
    research_project_name:project?.title || null, due_date:task.due || null,
    priority:task.priority || null, status:task.status || null, description:description || null,
    start_date:task.start || null, work_status:task.work || null, assigned_to:task.owner || null,
    chapter_id:task.chapterId || null, dependency_task_id:task.dependency || null,
    updated_at:task.updated || null
  };
}

export = {listProjects, taskRecord};
