// Generated from mcp-study-work.cts by npm run compile.
"use strict";
const { randomUUID } = require('node:crypto');
const text = (maxLength, description, required = false) => ({
    type: 'string',
    maxLength,
    description,
    ...(required ? { minLength: 1 } : {}),
});
const date = { type: 'string', format: 'date', description: 'Date in YYYY-MM-DD format.' };
const options = (...values) => ({ type: 'string', enum: values });
const object = (properties, required, extra = {}) => ({
    type: 'object',
    properties,
    required,
    additionalProperties: false,
    ...extra,
});
const ro = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false };
const recordId = text(300, 'Exact record ID from the list for this project.', true);
const title = text(300, 'Display title.', true);
const configurations = [
    {
        kind: 'notes',
        key: 'note',
        titleField: 'title',
        list: 'list_research_notes',
        create: 'create_research_note',
        update: 'update_research_note',
        what: 'research notes, decisions, meetings, feedback and open questions',
        required: ['title', 'content'],
        defaults: { type: 'הערה' },
        fields: {
            title: ['title', title],
            content: ['content', text(12000, 'Text of the note.', true)],
            note_type: ['type', options('הערה', 'פגישה', 'משוב', 'החלטה', 'שאלה פתוחה')],
            date: ['date', date],
            chapter_id: [
                'chapterId',
                text(300, 'A chapter in this same study; use an empty string to remove the link.'),
            ],
        },
    },
    {
        kind: 'tools',
        key: 'instrument',
        titleField: 'name',
        list: 'list_research_instruments',
        create: 'create_research_instrument',
        update: 'update_research_instrument',
        what: 'research instruments linked to this study',
        required: ['title', 'instrument_type'],
        defaults: { review: 'הוזן ידנית' },
        fields: {
            title: ['name', title],
            instrument_type: ['type', options('שאלון', 'מדריך ריאיון', 'טופס תצפית', 'כלי ניתוח', 'אחר')],
            domain: ['field', text(500, 'Field of research.')],
            purpose: ['purpose', text(2000, 'Intended use.')],
            measures: ['measures', text(2000, 'Constructs measured.')],
            population: ['population', text(800, 'Target population.')],
            language: ['language', text(300, 'Language of this instrument version.')],
            instructions: [
                'instructions',
                text(3500, 'Use or scoring notes; include only content the researcher may store.'),
            ],
            source: ['source', text(1600, 'Bibliography or origin of this version.')],
            evidence: [
                'validity',
                text(2000, 'Documented validity or reliability for this version. State uncertainty when evidence is absent.'),
            ],
            permissions: ['permissions', text(800, 'Known rights or conditions of use.')],
            version: ['version', text(150, 'Label for this version.')],
        },
    },
    {
        kind: 'opportunities',
        key: 'opportunity',
        titleField: 'title',
        list: 'list_research_opportunities',
        create: 'create_research_opportunity',
        update: 'update_research_opportunity',
        what: 'publication opportunities linked to this study',
        required: ['title'],
        defaults: { status: 'לבדיקה' },
        fields: {
            title: ['title', title],
            opportunity_type: ['type', options('מאמר או גיליון מיוחד', 'כנס', 'מענק', 'פוסט-דוקטורט')],
            publisher: ['publisher', text(400, 'Journal, funder or organiser.')],
            field: ['field', text(500, 'Discipline.')],
            fit: ['fit', text(2000, 'Why the opportunity fits this study.')],
            opens_on: ['start', date],
            deadline: ['due', date],
            timezone: ['timezone', text(100, 'Time zone published by the organiser.')],
            rolling: ['rolling', options('כן', 'לא')],
            reminder_date: ['reminder', date],
            status: ['status', options('לבדיקה', 'מתאים', 'בהכנה', 'הוגש', 'התקבל', 'נדחה', 'נסגר')],
            requirements: ['requirements', text(2000, 'Submission requirements.')],
            costs: ['cost', text(400, 'Known fees and currency.')],
            ranking: ['ranking', text(900, 'If verified, include indexing service, year and subject category.')],
            source: ['source', text(1200, 'Source of the opportunity details.')],
            official_url: ['link', text(1000, 'Public HTTPS or HTTP call for submissions URL.')],
        },
    },
    {
        kind: 'activity',
        key: 'milestone',
        list: 'list_research_milestones',
        what: 'manually recorded calendar milestones for this study',
        fields: {},
    },
];
const lists = new Map(configurations.map((spec) => [spec.list, spec]));
const writes = new Map(configurations
    .filter((spec) => spec.create)
    .flatMap((spec) => [
    [spec.create, spec],
    [spec.update, spec],
]));
function buildStudyTools({ projectId, idempotencyKey, expectedUpdatedAt, }) {
    const tools = [];
    for (const spec of configurations) {
        const scope = { research_project_id: projectId };
        tools.push({
            name: spec.list,
            description: 'Read ' +
                spec.what +
                '. Use record_id for detail. Returns only records visible in the selected project.',
            inputSchema: object({
                ...scope,
                record_id: recordId,
                offset: { type: 'integer', minimum: 0, maximum: 100000, default: 0 },
                limit: { type: 'integer', minimum: 1, maximum: 25, default: 10 },
            }, ['research_project_id']),
            annotations: ro,
        });
        if (!spec.create)
            continue;
        const fields = Object.fromEntries(Object.entries(spec.fields).map(([key, pair]) => [key, pair[1]]));
        const common = { ...scope, ...fields, idempotency_key: idempotencyKey };
        tools.push({
            name: spec.create,
            description: 'Create one ' +
                spec.key +
                ' for the selected study when asked. Reuse the same idempotency key on retry.',
            inputSchema: object(common, ['research_project_id', ...spec.required, 'idempotency_key']),
            annotations: { ...ro, readOnlyHint: false },
        });
        tools.push({
            name: spec.update,
            description: 'Update one ' +
                spec.key +
                ' exclusively linked to this study. Use the updated_at from a fresh read when available. Reuse the same idempotency key on retry.',
            inputSchema: object({
                ...common,
                record_id: recordId,
                expected_updated_at: expectedUpdatedAt || text(100, 'Observed update timestamp.', true),
            }, ['research_project_id', 'record_id', 'idempotency_key'], { anyOf: Object.keys(fields).map((key) => ({ required: [key] })) }),
            annotations: { ...ro, readOnlyHint: false, destructiveHint: true },
        });
    }
    return tools;
}
function linkedProjects(row, kind) {
    const ids = new Set();
    if (row.paperId)
        ids.add(row.paperId);
    if ((kind === 'tools' || kind === 'opportunities') && Array.isArray(row.paperIds)) {
        for (const id of row.paperIds)
            if (id)
                ids.add(id);
    }
    return ids;
}
function safePaper(state, projectId) {
    return state.papers?.some((p) => p.id === projectId && !p.sensitive);
}
function visibleRow(state, spec, row, projectId) {
    if (!row || row.sensitive || !linkedProjects(row, spec.kind).has(projectId))
        return false;
    // Automatic audit messages can contain private filenames or text inherited
    // from another entity. Only the calendar's own manual entries are exposed.
    if (spec.kind === 'activity')
        return row.manual === true && row.type === 'milestone';
    if (row.fileId && state.files?.some((file) => file.id === row.fileId && file.sensitive))
        return false;
    if (spec.kind === 'notes' && row.chapterId) {
        return state.chapters?.some((chapter) => chapter.id === row.chapterId && chapter.paperId === projectId && !chapter.sensitive);
    }
    return true;
}
function publicUrl(value) {
    try {
        const url = new URL(value);
        if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password)
            return null;
        for (const key of url.searchParams.keys())
            if (/token|signature|credential|^key$|^x-amz-/i.test(key))
                return null;
        return url.href;
    }
    catch {
        return null;
    }
}
function projectRecord(spec, row, projectId, detail) {
    const result = {
        id: row.id,
        research_project_id: projectId,
        updated_at: row.updated || row.createdAt || null,
    };
    if (spec.kind === 'activity')
        return { ...result, date: row.date, message: String(row.message || '').slice(0, detail ? 5000 : 350) };
    result.editable_in_this_project = linkedProjects(row, spec.kind).size === 1;
    for (const [name, [key]] of Object.entries(spec.fields)) {
        const value = row[key];
        if (value === undefined || value === null || value === '')
            continue;
        if (name === 'official_url') {
            const safe = publicUrl(value);
            if (safe)
                result[name] = safe;
            continue;
        }
        if (name === 'rolling') {
            result.rolling = value === true ? 'כן' : value === false ? 'לא' : value;
            continue;
        }
        if (typeof value === 'string')
            result[name] = detail ? value : value.slice(0, 350);
    }
    return result;
}
function readStudyTool(state, name, args, ErrorClass) {
    const spec = lists.get(name);
    if (!spec)
        return null;
    const projectId = args.research_project_id.trim();
    if (!safePaper(state, projectId))
        throw new ErrorClass('PROJECT_NOT_FOUND', 'Research project not found.');
    const rows = state[spec.kind] || [];
    if (args.record_id) {
        const row = rows.find((r) => r.id === args.record_id.trim() && visibleRow(state, spec, r, projectId));
        if (!row)
            throw new ErrorClass('RECORD_NOT_FOUND', 'Record not found in this research project.');
        return { research_project_id: projectId, [spec.key]: projectRecord(spec, row, projectId, true) };
    }
    const scoped = rows
        .filter((row) => visibleRow(state, spec, row, projectId))
        .sort((a, b) => {
        if (spec.kind === 'activity') {
            const byDate = String(b.date || '').localeCompare(String(a.date || ''));
            if (byDate)
                return byDate;
        }
        return String(a.id).localeCompare(String(b.id));
    });
    const offset = args.offset ?? 0, limit = args.limit ?? 10;
    return {
        research_project_id: projectId,
        total: scoped.length,
        offset,
        limit,
        next_offset: offset + limit < scoped.length ? offset + limit : null,
        records: scoped.slice(offset, offset + limit).map((row) => projectRecord(spec, row, projectId, false)),
    };
}
function studyWriteKind(name) {
    return writes.get(name)?.kind || null;
}
function prepareStudyWrite(state, name, args, { ErrorClass, baseline, stamp }) {
    const spec = writes.get(name);
    if (!spec)
        return null;
    const projectId = args.research_project_id.trim();
    if (!safePaper(state, projectId))
        throw new ErrorClass('PROJECT_NOT_FOUND', 'Research project not found.');
    const creating = spec.create === name;
    let current;
    if (!creating) {
        current = (state[spec.kind] || []).find((row) => row.id === args.record_id.trim() && visibleRow(state, spec, row, projectId));
        if (!current)
            throw new ErrorClass('RECORD_NOT_FOUND', 'Record not found in this research project.');
        if (linkedProjects(current, spec.kind).size !== 1)
            throw new ErrorClass('SHARED_RECORD', 'This record is linked to multiple studies. Editing it would change those studies too.');
        if (args.expected_updated_at && (current.updated || current.createdAt) !== args.expected_updated_at) {
            throw new ErrorClass('RECORD_CHANGED', 'The record was updated after it was read.');
        }
    }
    const changes = {};
    for (const [name, [field]] of Object.entries(spec.fields)) {
        if (!Object.hasOwn(args, name))
            continue;
        let value = args[name].trim();
        if (name === 'official_url' && value) {
            value = publicUrl(value);
            if (!value)
                throw new ErrorClass('VALIDATION_ERROR', 'Supply a public HTTP or HTTPS call URL without credentials.');
        }
        if (baseline && current && baseline[field] !== current[field] && current[field] !== value) {
            throw new ErrorClass('RECORD_CHANGED', 'This field has changed. Read the record before updating it.');
        }
        changes[field] = value;
    }
    if (changes.chapterId &&
        !state.chapters?.some((c) => c.id === changes.chapterId && c.paperId === projectId && !c.sensitive)) {
        throw new ErrorClass('CHAPTER_NOT_FOUND', 'Chapter not found in the selected study.');
    }
    if (spec.kind === 'opportunities') {
        const start = changes.start ?? current?.start, due = changes.due ?? current?.due;
        if (start && due && start > due)
            throw new ErrorClass('INVALID_DATES', 'The opening date must not follow the deadline.');
    }
    if (creating) {
        const scope = spec.kind === 'notes' ? { paperId: projectId } : { paperIds: [projectId] };
        return {
            kind: spec.kind,
            data: { id: randomUUID(), ...scope, ...spec.defaults, ...changes, createdAt: stamp },
            current: undefined,
            changed: true,
        };
    }
    return {
        kind: spec.kind,
        data: { id: current.id, ...changes },
        current,
        changed: Object.entries(changes).some(([key, value]) => current[key] !== value),
    };
}
function studyResult(state, name, id, projectId) {
    const spec = writes.get(name);
    if (!spec || !safePaper(state, projectId))
        return null;
    const row = (state[spec.kind] || []).find((row) => row.id === id && visibleRow(state, spec, row, projectId));
    if (!row || linkedProjects(row, spec.kind).size !== 1)
        return null;
    return { [spec.key]: projectRecord(spec, row, projectId, true) };
}
function searchableRecords(state, kind, project) {
    const spec = [...lists.values()].find(s => s.kind === kind);
    return spec ? (state[spec.kind] || []).filter(row => visibleRow(state, spec, row, project)) : [];
}
module.exports = { searchableRecords, buildStudyTools, readStudyTool, studyWriteKind, prepareStudyWrite, studyResult };
