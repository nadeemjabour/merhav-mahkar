// @ts-check
'use strict';

/** @typedef {import('../contracts/research-read').ResearchReadState} ResearchReadState */
/** @typedef {import('../contracts/research-read').StoredTask} StoredTask */

/**
 * Preserve the existing MCP projection without modifying the stored records.
 * Input argument validation and authorization remain in the MCP adapter.
 * @param {ResearchReadState} state
 * @returns {import('../contracts/research-read').ProjectSummary[]}
 */
function listProjects(state) {
  return (state.papers || []).map(p => ({id:p.id, name:p.title || '', code:p.code || null}));
}

/**
 * @param {StoredTask} task
 * @param {ResearchReadState} state
 * @returns {import('../contracts/research-read').TaskReadRecord}
 */
function taskRecord(task, state) {
  const project = (state.papers || []).find(p => p.id === task.paperId);
  /** @type {Array<[string, string | null | undefined]>} */
  const parts = [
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

module.exports = {listProjects, taskRecord};
