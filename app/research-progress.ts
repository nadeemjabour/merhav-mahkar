type ProgressRecords = Pick<ViewState, 'tasks' | 'chapters'>;
type ResearchProgressRecords = Pick<ViewState, 'tasks' | 'chapters' | 'analyses' | 'files'>;

const completedProgressStatus = 'הושלם';

function partitionProgressRecords<T extends WorkspaceTask | WorkspaceChapter>(records: readonly T[], studyId: string) {
  const completed: T[] = [];
  const remaining: T[] = [];
  for (const record of records) {
    if (record?.paperId !== studyId) continue;
    (record.status === completedProgressStatus ? completed : remaining).push(record);
  }
  return { completed, remaining };
}

function summarizeOverallProgress(studyId: string, records: ProgressRecords) {
  const tasks = partitionProgressRecords(records.tasks, studyId);
  const chapters = partitionProgressRecords(records.chapters, studyId);
  const n = tasks.completed.length + chapters.completed.length;
  const total = n + tasks.remaining.length + chapters.remaining.length;
  return {
    n, total, pct: total ? Math.round((n / total) * 100) : 0,
    completed: { tasks: tasks.completed, chapters: chapters.completed },
    remaining: { tasks: tasks.remaining, chapters: chapters.remaining },
  };
}

function taskOverdueAt(task: Pick<WorkspaceTask, 'due' | 'status'>, asOf: string) {
  return Boolean(task.due && task.due < asOf && ![completedProgressStatus, 'התקבל', 'פורסם'].includes(task.status!));
}

function isScheduledProgressDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const stamp = Date.parse(value + 'T00:00:00Z');
  return Number.isFinite(stamp) && new Date(stamp).toISOString().slice(0, 10) === value;
}

function summarizeTaskProgress(completed: readonly WorkspaceTask[], remaining: readonly WorkspaceTask[], asOf: string) {
  const total = completed.length + remaining.length;
  const counts = { completed: completed.length, inProgress: 0, waiting: 0, pending: 0, overdue: 0, unscheduled: 0 };
  for (const task of remaining) {
    if (task.status === 'בעבודה') counts.inProgress++;
    else if (task.status === 'ממתין לשותף') counts.waiting++;
    else counts.pending++;
    if (!isScheduledProgressDate(task.due)) counts.unscheduled++;
    else if (taskOverdueAt(task, asOf)) counts.overdue++;
  }
  return { total, percent: total ? completed.length / total * 100 : null, ...counts };
}

function hasSavedProgressText(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function summarizeChapterProgress(completed: readonly WorkspaceChapter[], remaining: readonly WorkspaceChapter[]) {
  const counts = { withText: 0, completed: 0, revision: 0, draft: 0, notStarted: 0 };
  const seen = new Set<string>();
  for (const chapter of [...completed, ...remaining]) {
    // The hierarchy is preserved in storage. Count each chapter's own text, including a parent's own text.
    if (chapter.id && seen.has(chapter.id)) continue;
    if (chapter.id) seen.add(chapter.id);
    const hasText = hasSavedProgressText(chapter.content);
    if (hasText) counts.withText++;
    if (chapter.status === completedProgressStatus) counts.completed++;
    else if (chapter.status === 'דרוש עדכון או תיקון') counts.revision++;
    else if (hasText) counts.draft++;
    else counts.notStarted++;
  }
  return { total: counts.completed + counts.revision + counts.draft + counts.notStarted, ...counts };
}

function positiveProgressCount(value: unknown) {
  return typeof value === 'number' && Number.isInteger(value) && value > 0;
}

function progressObject(value: unknown): Record<string, unknown> | undefined {
  if (value && typeof value === 'object' && !Array.isArray(value)) return value as Record<string, unknown>;
}

function countProgressDatasets(studyId: string, analyses: readonly WorkspaceAnalysis[], files: readonly WorkspaceFile[]) {
  const activeFileIds = new Set(files.filter(file => file?.paperId === studyId && !file.deletedAt).map(file => file.id));
  const datasets = new Set<string>();
  for (const record of analyses) {
    if (record.type === 'statistics_dataset' && record.approach === 'quant' && record.fileId &&
        activeFileIds.has(record.fileId) && positiveProgressCount(record.rowCount) && positiveProgressCount(record.columnCount)) {
      datasets.add(record.fileId);
    }
  }
  return datasets.size;
}

function countProgressInterviews(studyId: string, interviews: readonly InterviewSummary[]) {
  const documentedIds = new Set<string>();
  for (const interview of interviews) {
    if (interview?.paperId === studyId && hasSavedProgressText(interview.id) &&
        (interview.current?.status === 'draft' || interview.current?.status === 'approved') &&
        positiveProgressCount(interview.current.segmentCount)) {
      documentedIds.add(interview.id);
    }
  }
  return documentedIds.size;
}

const guidedProgressStatistic: Readonly<Record<string, string>> = {
  anova: 'F', welch: 't', mannwhitney: 'U', pearson: 'r', spearman: 'rho',
};

function hasGuidedProgressResult(record: WorkspaceAnalysis) {
  const result = progressObject(record.result);
  const metric = record.method && guidedProgressStatistic[record.method];
  return Boolean(result && !result.error && metric && Number.isFinite(result[metric]) && positiveProgressCount(record.completeCases));
}

function hasInferenceProgressStatistics(result: WorkInference | undefined | null) {
  return Boolean(result && !result.error && Array.isArray(result.stats) && result.stats.some(pair =>
    Array.isArray(pair) && hasSavedProgressText(pair[0]) &&
    (Number.isFinite(pair[1]) || (hasSavedProgressText(pair[1]) && Number.isFinite(Number(pair[1]))))));
}

function hasWorkbenchProgressResult(record: WorkspaceAnalysis) {
  const hasInference = (result: WorkInference | undefined | null) => hasInferenceProgressStatistics(result) ||
    Boolean(result && !result.error && Array.isArray(result.outcomes) && result.outcomes.some(hasInferenceProgressStatistics));
  const tables = record.outputTables;
  return (Array.isArray(record.results) && record.results.some(item =>
      positiveProgressCount(item?.valid) && Number.isFinite(item?.mean))) ||
    hasInference(record.inferentialResult) ||
    (Array.isArray(record.inferentialHistory) && record.inferentialHistory.some(hasInference)) ||
    (Array.isArray(record.reliabilityResults) && record.reliabilityResults.some(item =>
      item && !item.error && positiveProgressCount(item.validN) && Number.isFinite(item.alpha))) ||
    Boolean(tables && !tables.error && (
      (positiveProgressCount(tables.group?.total?.n) && Number.isFinite(tables.group?.total?.mean)) ||
      (positiveProgressCount(tables.correlation?.n) && Number.isFinite(tables.correlation?.rho))));
}

function summarizeAnalysisProgress(analyses: readonly WorkspaceAnalysis[]) {
  const counts = { planned: 0, inProgress: 0, withResults: 0 };
  for (const record of analyses) {
    if (record.type === 'analysis_plan') counts.planned++;
    else if (record.type === 'statistics_result' && hasGuidedProgressResult(record)) counts.withResults++;
    else if (record.type === 'statistics_mapping' && Array.isArray(record.mappings) &&
      record.mappings.some(mapping => hasSavedProgressText(mapping?.name))) counts.inProgress++;
    else if (record.type === 'analysis_workbench_state') {
      if (hasWorkbenchProgressResult(record)) counts.withResults++;
      else if ((Array.isArray(record.mapping) && record.mapping.some(column => column?.selected === true)) ||
        (Array.isArray(record.measures) && record.measures.some(measure => measure?.items?.length))) counts.inProgress++;
    }
  }
  return counts;
}

function summarizeResearchProgress(studyId: string, records: ResearchProgressRecords, asOf: string) {
  const overall = summarizeOverallProgress(studyId, records);
  const { completed, remaining } = overall;
  const analyses = records.analyses.filter(record => record?.paperId === studyId && !record.archivedAt);
  return {
    overall,
    tasks: summarizeTaskProgress(completed.tasks, remaining.tasks, asOf),
    chapters: summarizeChapterProgress(completed.chapters, remaining.chapters),
    datasets: countProgressDatasets(studyId, analyses, records.files),
    analysis: summarizeAnalysisProgress(analyses),
  };
}
