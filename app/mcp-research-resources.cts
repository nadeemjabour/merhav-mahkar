import type {
  RecordRow,
  ResearchState,
  ToolArgs,
  Factory,
  Failure,
  WriteContext,
  Schema,
  Hints,
  Tool,
} from '../contracts/mcp.js';
('use strict');

const crypto = require('node:crypto');

const statuses: Record<string, string> = {
  unread: 'טרם נקרא',
  reading: 'בקריאה',
  read: 'נקרא',
  analyzed: 'נותח',
};
const readingFields = {
  goals: 'goals',
  population: 'population',
  method: 'method',
  findings: 'findings',
  limitations: 'limitations',
  contribution: 'contribution',
  reading_notes: 'changes',
  quotes: 'quotes',
};
const fields = {
  title: 'title',
  authors: 'authors',
  year: 'year',
  journal: 'journal',
  doi: 'doi',
  url: 'link',
  bibliography: 'bibliography',
  reading_status: 'status',
  ...readingFields,
};
const text = (maxLength: number, description: string, minLength = 0) => ({
  type: 'string',
  minLength,
  maxLength,
  description,
});
const recordId = text(300, 'Exact record ID obtained for this research project.', 1);
const paging = {
  offset: { type: 'integer', minimum: 0, maximum: 100000, default: 0 },
  limit: { type: 'integer', minimum: 1, maximum: 50, default: 20 },
};
const normalize = (value: unknown) =>
  String(value ?? '')
    .normalize('NFKC')
    .trim()
    .toLowerCase()
    .replace(/\s+/gu, ' ');
const textOrder = (a: { id: string }, b: { id: string }) => String(a.id).localeCompare(String(b.id));
const sourceReadNames = new Set(['list_research_sources', 'get_research_source']);
const fileReadNames = new Set(['list_research_files', 'get_research_file_versions']);

function buildResourceTools({
  object,
  projectId,
  title,
  idempotencyKey,
  expectedUpdatedAt,
  annotations,
  createAnnotations,
  updateAnnotations,
}: Factory) {
  const research_project_id = projectId;
  const project = { research_project_id };
  const method = (name: string, description: string, inputSchema: Schema, annotations: Hints) => ({
    name,
    description,
    inputSchema,
    annotations,
  });
  const status = { type: 'string', enum: [...Object.keys(statuses), ...Object.values(statuses)] };
  const patch = {
    title,
    authors: text(1500, 'Authors as credited by the publication.'),
    year: text(4, 'Four-digit publication year, or empty to clear.'),
    journal: text(500, 'Journal or publisher.'),
    doi: text(300, 'DOI or DOI URL.'),
    url: text(2000, 'Public HTTP(S) source URL.'),
    bibliography: text(3000, 'Formatted citation.'),
    reading_status: status,
    ...Object.fromEntries(
      Object.keys(readingFields).map((field) => [
        field,
        text(4000, 'Notes from the researcher or evidence available from this source.'),
      ]),
    ),
  };
  const retry = 'Reuse the same idempotency_key and inputs when retrying.';
  return [
    method(
      'list_research_sources',
      'Browse the selected project’s reading list. Search by title, author, journal or DOI, and filter by reading status.',
      object({ ...project, query: text(500, 'Text to match.'), reading_status: status, ...paging }, [
        'research_project_id',
      ]),
      annotations,
    ),
    method(
      'get_research_source',
      'Read the selected source’s citation and recorded evidence. Long notes support continuation via next_text_offset.',
      object(
        {
          ...project,
          source_id: recordId,
          text_offset: { type: 'integer', minimum: 0, maximum: Number.MAX_SAFE_INTEGER },
        },
        ['research_project_id', 'source_id'],
      ),
      annotations,
    ),
    method(
      'create_research_source',
      'Add a citation and optional reading notes to the selected project. ' + retry,
      object({ ...project, ...patch, idempotency_key: idempotencyKey }, [
        'research_project_id',
        'title',
        'idempotency_key',
      ]),
      createAnnotations,
    ),
    method(
      'update_research_source',
      'Edit citation, reading status or notes of an existing source belonging solely to this project. Supply only changed fields. ' +
        retry,
      object(
        {
          ...project,
          source_id: recordId,
          ...patch,
          expected_updated_at: expectedUpdatedAt,
          idempotency_key: idempotencyKey,
        },
        ['research_project_id', 'source_id', 'idempotency_key'],
        { anyOf: Object.keys(patch).map((key) => ({ required: [key] })) },
      ),
      updateAnnotations,
    ),
    method(
      'list_research_files',
      'List accessible file families in the selected project, with a representative file ID and number of versions. Same-named independent uploads are separate.',
      object({ ...project, query: text(500, 'Filename or file family name.'), ...paging }, [
        'research_project_id',
      ]),
      annotations,
    ),
    method(
      'get_research_file_versions',
      'Read names, IDs, dates and current flags of the available versions of this project file. Returns metadata only.',
      object({ ...project, file_id: recordId, ...paging }, ['research_project_id', 'file_id']),
      annotations,
    ),
  ];
}

function linkedProjects(source: RecordRow, state: ResearchState) {
  const ids = new Set(
    [source.paperId, ...(Array.isArray(source.paperIds) ? source.paperIds : [])].filter(Boolean),
  );
  if (!ids.size && source.chapterId) {
    const chapter = (state.chapters || []).find((row) => row.id === source.chapterId);
    if (chapter?.paperId) ids.add(chapter.paperId);
  }
  return ids;
}
function visibleSources(state: ResearchState, projectId: string) {
  return (state.sources || []).filter((row) => !row.sensitive && linkedProjects(row, state).has(projectId));
}
function sourceSummary(source: RecordRow, projectId: string) {
  return {
    id: source.id,
    research_project_id: projectId,
    title: source.title || '',
    authors: source.authors || null,
    year: source.year || null,
    journal: source.journal || null,
    doi: source.doi || null,
    reading_status: source.status || null,
    updated_at: source.updated || null,
  };
}
function safeLink(value: unknown) {
  if (!value) return null;
  try {
    const url = new URL(value as string);
    return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : null;
  } catch {
    return null;
  }
}
function page(items: unknown[], key: string, args: ToolArgs) {
  const offset = args.offset ?? 0,
    limit = args.limit ?? 20,
    end = offset + limit;
  return {
    total: items.length,
    offset,
    limit,
    next_offset: end < items.length ? end : null,
    [key]: items.slice(offset, end),
  };
}
function sourceKeyDoi(input: unknown) {
  return String(input ?? '')
    .trim()
    .replace(/^(?:https?:\/\/(?:dx\.)?doi\.org\/|doi:\s*)/i, '')
    .toLowerCase();
}
function isDuplicate(source: RecordRow, entry: Partial<RecordRow>) {
  const doi = sourceKeyDoi(entry.doi),
    otherDoi = sourceKeyDoi(source.doi);
  if (doi && otherDoi) return doi === otherDoi;
  const url = safeLink(entry.link);
  if (url && url === safeLink(source.link)) return true;
  return (
    Boolean(normalize(entry.title)) &&
    normalize(entry.title) === normalize(source.title) &&
    (!entry.authors || !source.authors || normalize(entry.authors) === normalize(source.authors)) &&
    (!entry.year || !source.year || normalize(entry.year) === normalize(source.year))
  );
}
function sourceWriteResult(state: ResearchState, id: string, projectId: string) {
  const row = visibleSources(state, projectId).find((record) => record.id === id);
  return row ? { source: sourceSummary(row, projectId) } : null;
}

function fileFamilyKey(file: RecordRow) {
  if (file.versionGroupId) return JSON.stringify(['file', file.versionGroupId]);
  if (file.generated && file.paperId && file.chapterId && file.category === 'טיוטות ופרקים') {
    const extension = String(file.name || '').includes('.')
      ? file.name!.split('.').pop()!.toLowerCase()
      : 'none';
    return JSON.stringify(['export', file.paperId, file.chapterId, file.format || extension]);
  }
  return JSON.stringify(['file', file.id]);
}
function fileFamilies(state: ResearchState, projectId: string) {
  const files = state.files || [];
  const hidden = new Set(
    [...files, ...(state.deletedFiles || [])].filter((f) => f.sensitive).map(fileFamilyKey),
  );
  const families = new Map<string, RecordRow[]>();
  for (const file of files) {
    if (file.paperId !== projectId) continue;
    const key = fileFamilyKey(file);
    if (hidden.has(key)) continue;
    if (!families.has(key)) families.set(key, []);
    families.get(key)!.push(file);
  }
  for (const family of families.values()) {
    family.sort(
      (a, b) =>
        Number(b.latest === true) - Number(a.latest === true) ||
        (Number(b.versionNumber) || 0) - (Number(a.versionNumber) || 0) ||
        String(b.date || '').localeCompare(String(a.date || '')) ||
        textOrder(a, b),
    );
  }
  return [...families.values()];
}
function fileMetadata(row: RecordRow) {
  return {
    id: row.id,
    research_project_id: row.paperId,
    name: row.name || '',
    category: row.category || null,
    chapter_id: row.chapterId || null,
    date: row.date || null,
    size_bytes: Number.isSafeInteger(row.size) && row.size! >= 0 ? row.size : null,
    version_number:
      Number.isSafeInteger(row.versionNumber) && row.versionNumber! > 0 ? row.versionNumber : null,
    is_current: typeof row.latest === 'boolean' ? row.latest : null,
  };
}
function readResource(state: ResearchState, name: string, args: ToolArgs, ErrorClass: Failure) {
  if (!sourceReadNames.has(name) && !fileReadNames.has(name)) return null;
  const projectId = args.research_project_id.trim();
  if (!(state.papers || []).some((project) => project.id === projectId))
    throw new ErrorClass('PROJECT_NOT_FOUND', 'Research project not found.');
  const base = { research_project_id: projectId };
  const term = normalize(args.query);
  if (sourceReadNames.has(name)) {
    const sources = visibleSources(state, projectId);
    if (name === 'get_research_source') {
      const row = sources.find((source) => source.id === args.source_id.trim());
      if (!row) throw new ErrorClass('SOURCE_NOT_FOUND', 'Source not found in this research project.');
      const start = args.text_offset ?? 0,
        end = start + 1500;
      const notes: Record<string, string | null> = {};
      let more = false;
      for (const [field, key] of Object.entries({ bibliography: 'bibliography', ...readingFields })) {
        const value = String(row[key] ?? '');
        notes[field] = value.slice(start, end) || null;
        if (end < value.length) more = true;
      }
      return {
        ...base,
        source: { ...sourceSummary(row, projectId), url: safeLink(row.link), ...notes },
        text_offset: start,
        next_text_offset: more ? end : null,
      };
    }
    const status = statuses[args.reading_status] || args.reading_status;
    const rows = sources
      .filter(
        (row) =>
          (!status || status === row.status) &&
          (!term ||
            [row.title, row.authors, row.journal, row.doi].some((value) => normalize(value).includes(term))),
      )
      .sort((a, b) => normalize(a.title).localeCompare(normalize(b.title)) || textOrder(a, b));
    return {
      ...base,
      ...page(
        rows.map((row) => sourceSummary(row, projectId)),
        'sources',
        args,
      ),
    };
  }
  const families = fileFamilies(state, projectId);
  if (name === 'get_research_file_versions') {
    const family = families.find((members) => members.some((row) => row.id === args.file_id.trim()));
    if (!family) throw new ErrorClass('FILE_NOT_FOUND', 'File not found in this research project.');
    return { ...base, ...page(family.map(fileMetadata), 'versions', args) };
  }
  const rows = families
    .filter(
      (members) =>
        !term ||
        members.some((row) => [row.name, row.versionGroupName].some((val) => normalize(val).includes(term))),
    )
    .map((members) => ({
      ...fileMetadata(members[0]),
      family_name: members[0].versionGroupName || members[0].name || '',
      version_count: members.length,
    }))
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')) || textOrder(a, b));
  return { ...base, ...page(rows, 'files', args) };
}

function prepareSourceWrite(
  state: ResearchState,
  name: string,
  args: ToolArgs,
  { ErrorClass, baseline }: WriteContext,
) {
  const projectId = args.research_project_id.trim();
  if (!(state.papers || []).some((project) => project.id === projectId))
    throw new ErrorClass('PROJECT_NOT_FOUND', 'Research project not found.');
  const sources = visibleSources(state, projectId);
  let current: RecordRow | undefined;
  if (name === 'update_research_source') {
    current = sources.find((row) => row.id === args.source_id.trim());
    if (!current) throw new ErrorClass('SOURCE_NOT_FOUND', 'Source not found in this research project.');
    if (linkedProjects(current, state).size !== 1)
      throw new ErrorClass(
        'SHARED_SOURCE',
        'This source belongs to multiple projects. A project-scoped change cannot edit it.',
      );
    if (args.expected_updated_at !== undefined && current.updated !== args.expected_updated_at!.trim()) {
      throw new ErrorClass('RECORD_CHANGED', 'The source changed since it was read.');
    }
  } else if (name !== 'create_research_source') throw new Error('Unknown source write.');
  const patch: Record<string, string> = {};
  for (const [field, key] of Object.entries(fields)) {
    if (Object.hasOwn(args, field)) patch[key] = (args[field] as string).trim();
  }
  if (patch.status) patch.status = statuses[patch.status] || patch.status;
  if (patch.year && !/^\d{4}$/.test(patch.year))
    throw new ErrorClass('VALIDATION_ERROR', 'Use four digits for the publication year.');
  if (patch.doi) {
    patch.doi = sourceKeyDoi(patch.doi);
    if (!/^10\.\d{4,9}\/\S+$/i.test(patch.doi))
      throw new ErrorClass('VALIDATION_ERROR', 'Enter a valid DOI.');
  }
  if (patch.link) {
    const url = safeLink(patch.link);
    if (!url) throw new ErrorClass('VALIDATION_ERROR', 'Use a public HTTP(S) URL without credentials.');
    patch.link = url;
  }
  if (
    baseline &&
    Object.entries(patch).some(
      ([key, value]) => (baseline[key] ?? '') !== (current?.[key] ?? '') && value !== (current?.[key] ?? ''),
    )
  ) {
    throw new ErrorClass('RECORD_CHANGED', 'The source field changed while the update was being saved.');
  }
  if (
    !current ||
    ['title', 'authors', 'year', 'doi', 'link'].some(
      (key) => Object.hasOwn(patch, key) && patch[key] !== current[key],
    )
  ) {
    const candidate = { ...current, ...patch };
    const duplicate = sources.find((row) => row.id !== current?.id && isDuplicate(row, candidate));
    if (duplicate)
      throw new ErrorClass('DUPLICATE_SOURCE', 'This source is already linked to this project.', {
        existing_source_id: duplicate.id,
      });
  }
  if (current)
    return {
      kind: 'sources',
      data: { id: current.id, ...patch },
      current,
      changed: Object.entries(patch).some(([key, value]) => (current[key] ?? '') !== value),
    };
  return {
    kind: 'sources',
    data: { id: crypto.randomUUID(), paperIds: [projectId], status: statuses.unread, ...patch },
    current: undefined,
    changed: true,
  };
}

export = { fileFamilies, visibleSources, buildResourceTools, readResource, prepareSourceWrite, sourceWriteResult };
