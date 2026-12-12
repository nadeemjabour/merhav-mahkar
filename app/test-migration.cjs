// Generated from app/test-migration.cts by npm run compile.
'use strict';
Object.defineProperty(exports, "__esModule", { value: true });
const assert = require('node:assert/strict');
const test = require('node:test');
const migrate = require('./migrate-legacy.cjs');
const fixture = require('../tests/fixtures/legacy-migration.json');
const state = () => ({
    papers: [],
    chapters: [],
    sources: [],
    tasks: [],
    notes: [],
    activity: [],
});
test('synthetic legacy fixture preserves content, links, old fields and its original snapshot', () => {
    assert.equal(fixture.synthetic, true);
    const before = JSON.stringify(fixture);
    const s = state();
    migrate(s, fixture.backup, fixture.defaults);
    assert.equal(s.papers.length, 4);
    assert.equal(s.chapters.length, 2);
    assert.equal(s.sources.length, 2);
    assert.equal(s.tasks.length, 7);
    assert.equal(s.notes.length, 2);
    assert.equal(s.analyses.length, 2);
    assert.equal(s.chapters[0].content, fixture.backup.chapters[0].content);
    assert.deepEqual(s.chapters[0].customLegacy, fixture.backup.chapters[0].customLegacy);
    assert.equal(s.sources[0].bibliography, fixture.backup.sources[0].citation);
    assert.equal(s.sources[0].verification, fixture.backup.sources[0].status);
    assert.equal(s.sources[0].customLegacy, 'retain me');
    assert.deepEqual(s.legacySnapshots[0].data, fixture.backup);
    assert.equal(JSON.stringify(fixture), before);
});
test('legacy fallback dates and links remain unchanged without invented deadlines', () => {
    const s = state();
    migrate(s, fixture.backup, fixture.defaults);
    assert.equal(s.papers.find((p) => p.id === 'legacy-paper-research-1').due, '2026-12-25');
    const tasks = s.tasks.filter((t) => t.paperId === 'legacy-paper-research-2');
    assert.equal(tasks.length, 3);
    assert.ok(tasks.every((t) => !t.start && !t.due));
    assert.equal(s.tasks.find((t) => t.id === 'legacy-task-linked-task').paperId, 'legacy-paper-research-1');
});
test('reimport preserves stable IDs and creates a separate original snapshot', () => {
    const s = state();
    migrate(s, fixture.backup, fixture.defaults);
    const ids = Object.fromEntries(['papers', 'chapters', 'sources', 'tasks', 'notes', 'analyses'].map((k) => [k, s[k].map((x) => x.id)]));
    migrate(s, fixture.backup, fixture.defaults);
    for (const [kind, expected] of Object.entries(ids))
        assert.deepEqual(s[kind].map((x) => x.id), expected);
    assert.equal(s.legacySnapshots.length, 2);
    assert.notEqual(s.legacySnapshots[0].id, s.legacySnapshots[1].id);
});
test('provided plans override defaults and malformed input fails before mutation', () => {
    const s = state();
    migrate(s, { ...fixture.backup, researchPlans: [] }, fixture.defaults);
    assert.equal(s.papers.length, 1);
    const empty = state();
    assert.throws(() => migrate(empty, {}));
    assert.deepEqual(empty, state());
});
