interface PutOptions {
  onlyIf?: { etagMatches?: string; etagDoesNotMatch?: string };
}
interface FixtureObject {
  etag: string;
  data: Buffer<ArrayBuffer>;
}
type PutHook = (key: string, data: string | Uint8Array, opt?: PutOptions) => unknown;
type FixtureState = { rev: number; conversations?: object[] | null; [field: string]: unknown } & Record<
  'papers' | 'files' | 'chapters' | 'tasks' | 'notes' | 'sources' | 'tools' | 'opportunities',
  Record<string, unknown>[]
>;
('use strict');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const JSZip = require('../vendor/jszip.js');
const { selectPaperBackup, mergePaperBackup, assertSafeIds } = require('../app/paper-backup.cjs');
const { validateStudyLinks } = require('../app/research-links.cjs');
const { field } = require('../app/conversation-storage.cjs');
const workerPromise = import(
  'data:text/javascript;base64,' +
    fs.readFileSync(path.join(__dirname, '../dist/server/index.js')).toString('base64')
).then((module) => module.default);
const keys = [
  'papers',
  'chapters',
  'tasks',
  'notes',
  'files',
  'tools',
  'sources',
  'opportunities',
  'submissions',
  'activity',
  'drafts',
  'requirements',
  'analyses',
  'legacySnapshots',
];
const state = (): FixtureState =>
  ({
    ...Object.fromEntries(keys.map((key) => [key, []])),
    papers: [
      { id: 'p1', title: 'Existing · קיים · قائم', code: 'P1' },
      { id: 'p2', title: 'Other', code: 'P2' },
    ],
    rev: 4,
  }) as unknown as FixtureState;
const chat = (paperId: string, text: string) => ({
  id: 'research-chat:' + paperId,
  paperId,
  messages: [{ role: 'user', text }],
  contextPaperId: paperId,
});

class Bucket {
  declare map: Map<string, FixtureObject>;
  declare rev: number;
  declare deleted: string[];
  declare beforePut: PutHook | null;
  declare afterPut: PutHook | null;
  constructor() {
    this.map = new Map();
    this.rev = 0;
    this.beforePut = null;
    this.afterPut = null;
    this.deleted = [];
  }
  async get(key: string) {
    const item = this.map.get(key);
    return item
      ? {
          etag: item.etag,
          size: item.data.length,
          json: async () => JSON.parse(item.data as unknown as string),
          arrayBuffer: async () => item.data,
          body: new Response(item.data).body,
        }
      : null;
  }
  async head(key: string) {
    const item = this.map.get(key);
    return item ? { etag: item.etag, size: item.data.length } : null;
  }
  async put(key: string, data: string | Uint8Array, options?: PutOptions) {
    if (this.beforePut && (await this.beforePut(key, data, options)) === false) return null;
    const old = this.map.get(key);
    if (options?.onlyIf?.etagMatches && old?.etag !== options.onlyIf.etagMatches) return null;
    if (options?.onlyIf?.etagDoesNotMatch === '*' && old) return null;
    const etag = String(++this.rev);
    this.map.set(key, { etag, data: Buffer.from(data) });
    if (this.afterPut) await this.afterPut(key, data, options);
    return { etag };
  }
  async delete(key: string) {
    this.deleted.push(key);
    this.map.delete(key);
  }
  json(key: string) {
    return JSON.parse(this.map.get(key)!.data as unknown as string);
  }
}

async function fixture() {
  const worker = await workerPromise,
    bucket = new Bucket(),
    s = state();
  s.files = [{ id: 'f1', paperId: 'p1', name: 'source.txt', size: 8, storage: 'cloud' }];
  s.unknownLegacy = { nested: ['keep exactly'] };
  await bucket.put('state.json', JSON.stringify(s));
  await bucket.put('files/f1', 'old file');
  for (const id of ['', 'p1', 'p2'])
    await bucket.put(
      'chats/' + encodeURIComponent('research-chat:' + id),
      JSON.stringify(chat(id, 'old ' + id)),
    );
  const request = (route: string, body?: object, zip = false) =>
    worker.fetch(
      new Request(
        'https://synthetic.test' + route,
        body === undefined
          ? {}
          : {
              method: 'POST',
              headers: { 'Content-Type': zip ? 'application/zip' : 'application/json' },
              body: zip ? (body as BodyInit) : JSON.stringify(body),
            },
      ),
      { BUCKET: bucket },
    );
  const incoming = structuredClone(s);
  incoming.papers[0].title = 'Restored';
  incoming.conversations = [chat('p1', 'backup conversation')];
  async function archive(value = incoming, manifest: { scope: string; paperId?: string } = { scope: 'all' }) {
    const zip = new JSZip();
    zip.file('state.json', JSON.stringify(value));
    zip.file('backup.json', JSON.stringify(manifest));
    zip.file('files/f1', 'new file');
    return zip.generateAsync({ type: 'nodebuffer', compression: 'STORE' });
  }
  const visible = async () => ({
    state: bucket.json('state.json'),
    chats: await Promise.all(
      ['', 'p1', 'p2'].map(async (id) => (await request('/api/chat?paperId=' + id)).json()),
    ),
    file: await (await request('/api/file/f1')).text(),
  });
  return { bucket, request, incoming, archive, visible };
}

for (const failure of ['file-stage', 'chat-stage', 'safety', 'publish', 'conflict']) {
  test('cloud restore preserves the entire visible snapshot on ' + failure + ' failure', async () => {
    const f = await fixture(),
      before = await f.visible(),
      bytes = await f.archive();
    f.bucket.beforePut = (key: string) => {
      const match =
        failure === 'file-stage'
          ? key.startsWith('restore/')
          : failure === 'chat-stage'
            ? key.startsWith('chats/generations/')
            : failure === 'safety'
              ? key.startsWith('safety/')
              : key === 'state.json';
      if (match) {
        if (failure === 'conflict') return false;
        throw Error('injected ' + failure);
      }
    };
    const response = await f.request('/api/restore', bytes, true);
    assert.equal(response.status, 400);
    assert.deepEqual(await f.visible(), before);
    assert.deepEqual(f.bucket.deleted, []);
    assert.equal(f.bucket.map.get('files/f1')!.data.toString(), 'old file');
  });
}

test('cloud restore publishes records/files/conversations together and keeps a complete safety copy', async () => {
  const f = await fixture(),
    before = await f.visible();
  f.incoming[field] = { 'research-chat:p1': 'chats/forged' };
  assert.equal((await f.request('/api/restore', await f.archive(), true)).status, 200);
  const after = await f.visible();
  assert.equal(after.state.papers[0].title, 'Restored');
  assert.equal(after.file, 'new file');
  assert.deepEqual(after.chats[1].messages, chat('p1', 'backup conversation').messages);
  assert.equal(after.chats[0].messages.length, 0);
  assert.equal(after.chats[2].messages.length, 0);
  const key = [...f.bucket.map.keys()].find((key) => key.startsWith('safety/'));
  const safety = f.bucket.json(key!);
  assert.deepEqual(safety.conversations, before.chats);
  delete safety.conversations;
  assert.deepEqual(safety, before.state);
  assert.equal(f.bucket.map.get('files/f1')!.data.toString(), 'old file');
  assert.deepEqual(f.bucket.deleted, []);
  const zip = await JSZip.loadAsync(await (await f.request('/api/backup')).arrayBuffer());
  const snapshot = JSON.parse(await zip.file('state.json').async('string'));
  assert.equal(snapshot[field], undefined);
  assert.deepEqual(snapshot.conversations, after.chats);
  assert.equal(await zip.file('files/f1').async('string'), 'new file');
});

test('an unknown publish acknowledgement leaves a consistent restored snapshot with old data recoverable', async () => {
  const f = await fixture(),
    old = await f.visible();
  f.bucket.afterPut = (key: string) => {
    if (key === 'state.json') throw Error('connection lost after commit');
  };
  assert.equal((await f.request('/api/restore', await f.archive(), true)).status, 400);
  const current = await f.visible();
  assert.equal(current.state.papers[0].title, 'Restored');
  assert.equal(current.file, 'new file');
  assert.deepEqual(current.chats[1].messages, chat('p1', 'backup conversation').messages);
  const safety = f.bucket.json([...f.bucket.map.keys()].find((key) => key.startsWith('safety/'))!);
  assert.deepEqual(safety.conversations, old.chats);
  assert.deepEqual(f.bucket.deleted, []);
});

test('scoped restore clears only its explicit empty conversation and keeps other studies and general chat', async () => {
  const f = await fixture(),
    before = await f.visible(),
    incoming = selectPaperBackup({ ...f.incoming, conversations: [] }, 'p1');
  assert.equal(
    (await f.request('/api/restore', await f.archive(incoming, { scope: 'paper', paperId: 'p1' }), true))
      .status,
    200,
  );
  const after = await f.visible();
  assert.equal(after.chats[1].messages.length, 0);
  assert.deepEqual(after.chats[0], before.chats[0]);
  assert.deepEqual(after.chats[2], before.chats[2]);
  assert.deepEqual(after.state.papers[1], before.state.papers[1]);
});

test('legacy backups without conversations preserve current chat pointers and content', async () => {
  const f = await fixture();
  assert.equal(
    (await f.request('/api/chat', { paperId: 'p1', question: 'What is next?', language: 'en' })).status,
    200,
  );
  const before = await f.visible();
  delete f.incoming.conversations;
  assert.equal((await f.request('/api/restore', await f.archive(), true)).status, 200);
  assert.deepEqual((await f.visible()).chats, before.chats);
});

test('chat publication changes the storage ETag without advancing the public record revision; state saves cannot replace pointers', async () => {
  const f = await fixture(),
    before = f.bucket.json('state.json'),
    etag = f.bucket.map.get('state.json')!.etag;
  assert.equal(
    (await f.request('/api/chat', { paperId: 'p1', question: 'What is next?', language: 'en' })).status,
    200,
  );
  const after = f.bucket.json('state.json');
  assert.equal(after.rev, before.rev);
  assert.notEqual(f.bucket.map.get('state.json')!.etag, etag);
  const changed = structuredClone(before);
  changed[field] = { 'research-chat:p1': 'chats/forged' };
  changed.papers[0].title = 'Updated';
  assert.equal((await f.request('/api/state', { state: changed, rev: before.rev })).status, 200);
  assert.deepEqual(f.bucket.json('state.json')[field], after[field]);
  assert.equal((await (await f.request('/api/chat?paperId=p1')).json()).messages.length, 3);
});

function barrier() {
  let entered: () => void, release: () => void;
  return {
    entered: new Promise<void>((resolve) => {
      entered = resolve;
    }),
    pause: () => {
      entered();
      return new Promise<void>((resolve) => {
        release = resolve;
      });
    },
    release: () => release(),
  };
}

test('a chat acknowledged during restore staging wins the state compare-and-swap; restore reports a conflict', async () => {
  const f = await fixture(),
    gate = barrier();
  let held = false;
  f.bucket.afterPut = async (key: string) => {
    if (key.startsWith('chats/generations/') && !held) {
      held = true;
      await gate.pause();
    }
  };
  const restore = f.request('/api/restore', await f.archive(), true);
  await gate.entered;
  const chatResponse = await f.request('/api/chat', {
    paperId: 'p1',
    question: 'Keep this concurrent message',
    language: 'en',
  });
  assert.equal(chatResponse.status, 200);
  gate.release();
  assert.equal((await restore).status, 400);
  const after = await f.visible();
  assert.equal(after.state.papers[0].title, 'Existing · קיים · قائم');
  assert.equal(after.chats[1].messages.at(-2).text, 'Keep this concurrent message');
  assert.equal(after.file, 'old file');
});

test('a chat started before a committed restore reports a conflict instead of acknowledging a lost message', async () => {
  const f = await fixture(),
    gate = barrier();
  let held = false;
  f.bucket.afterPut = async (key: string) => {
    if (key.startsWith('chats/generations/') && !held) {
      held = true;
      await gate.pause();
    }
  };
  const chatRequest = f.request('/api/chat', {
    paperId: 'p1',
    question: 'Uncommitted concurrent message',
    language: 'en',
  });
  await gate.entered;
  assert.equal((await f.request('/api/restore', await f.archive(), true)).status, 200);
  gate.release();
  assert.equal((await chatRequest).status, 400);
  const after = await f.visible();
  assert.equal(after.state.papers[0].title, 'Restored');
  assert.deepEqual(after.chats[1].messages, chat('p1', 'backup conversation').messages);
});

test('malformed, duplicate or foreign conversations are rejected before publication', async () => {
  for (const chats of [
    null,
    [chat('missing', 'x')],
    [chat('p1', 'one'), chat('p1', 'two')],
    [{ ...chat('p1', 'x'), id: 'unrelated' }],
  ]) {
    const f = await fixture(),
      before = await f.visible();
    f.incoming.conversations = chats;
    assert.equal((await f.request('/api/restore', await f.archive(), true)).status, 400);
    assert.deepEqual(await f.visible(), before);
  }
});

test('study backups include singular, plural and chapter links plus referenced files without mutating their source', () => {
  const s = state();
  s.chapters = [
    { id: 'c1', paperId: 'p1' },
    { id: 'c2', paperId: 'p2' },
  ];
  for (const kind of ['sources', 'tools', 'opportunities'])
    s[kind] = [
      {
        id: kind + '-direct',
        paperId: 'p1',
        fileId: 'direct-file',
        legacy: { keep: 'עברית العربية English' },
      },
      { id: kind + '-multi', paperIds: ['p1', 'p2'], fileId: 'multi-file' },
      { id: kind + '-chapter', chapterId: 'c1', fileId: 'chapter-file' },
      { id: kind + '-other', paperId: 'p2', fileId: 'private-file' },
    ];
  s.files = ['direct', 'multi', 'chapter', 'private'].map((name) => ({ id: name + '-file', paperId: 'p2' }));
  const before = JSON.stringify(s),
    backup = selectPaperBackup(s, 'p1');
  for (const kind of ['sources', 'tools', 'opportunities'])
    assert.deepEqual(
      backup[kind].map((row: Record<string, unknown>) => row.id),
      [kind + '-direct', kind + '-multi', kind + '-chapter'],
    );
  assert.deepEqual(
    backup.files.map((file: Record<string, unknown>) => file.id),
    ['direct-file', 'multi-file', 'chapter-file'],
  );
  assert.ok(backup.files.every((file: Record<string, unknown>) => !file.paperId && !file.chapterId));
  assert.equal(JSON.stringify(s), before);
});

test('scoped merge preserves shared records linked to another study by singular or chapter links and rejects foreign ID collisions', () => {
  const s = state();
  s.chapters = [
    { id: 'c1', paperId: 'p1' },
    { id: 'c2', paperId: 'p2' },
  ];
  s.sources = [
    { id: 'direct', paperId: 'p2', title: 'Keep direct' },
    { id: 'chapter', chapterId: 'c2', title: 'Keep chapter' },
  ];
  const incoming = selectPaperBackup(s, 'p1');
  incoming.sources = [
    { id: 'direct', paperIds: ['p1'], title: 'Old direct' },
    { id: 'chapter', paperIds: ['p1'], title: 'Old chapter' },
  ];
  const merged = mergePaperBackup(s, incoming, 'p1');
  assert.deepEqual(
    merged.sources.map((row: Record<string, unknown>) => row.title),
    ['Keep direct', 'Keep chapter'],
  );
  for (const row of merged.sources) assert.deepEqual(row.paperIds, ['p2', 'p1']);
  incoming.chapters = [{ id: 'c2', paperId: 'p1', content: 'wrong study' }];
  assert.throws(() => mergePaperBackup(s, incoming, 'p1'), /מחקר אחר/);
});

test('reference validation rejects new orphan study links and broken parent removal across persisted collections', () => {
  for (const kind of [
    'chapters',
    'tasks',
    'notes',
    'files',
    'deletedFiles',
    'tools',
    'sources',
    'opportunities',
    'submissions',
    'requirements',
    'analyses',
    'qualitativeInterviews',
    'qualitativeCoding',
    'qualitativeCategories',
    'qualitativeThemes',
    'qualitativeReports',
  ]) {
    for (const link of [{ paperId: 'missing' }, { paperIds: ['p1', 'missing'] }, { paperIds: 'missing' }]) {
      const s = state();
      s[kind] = [{ id: 'record', ...link }];
      assert.throws(() => validateStudyLinks(s, state()));
    }
  }
  const before = state();
  before.chapters = [{ id: 'c1', paperId: 'p1' }];
  const after = structuredClone(before);
  after.papers = after.papers.filter((paper) => paper.id !== 'p1');
  assert.throws(() => validateStudyLinks(after, before));
});

test('unchanged invalid legacy links and unknown data survive unrelated edits; a new orphan is still rejected', () => {
  const before = state();
  before.notes = [{ id: 'legacy', paperId: 'historically-missing', unknown: { keep: true } }];
  const after = structuredClone(before);
  after.papers[0].title = 'Unrelated edit';
  after.notes[0].content = 'Preserved note';
  const snapshot = JSON.stringify(after);
  assert.equal(validateStudyLinks(after, before), after);
  assert.equal(JSON.stringify(after), snapshot);
  after.notes.push({ id: 'new-orphan', paperId: 'historically-missing' });
  assert.throws(() => validateStudyLinks(after, before));
});

test('Worker full-state, record, restore and first migration paths reject invalid study links without changing saved data', async () => {
  const f = await fixture(),
    before = await f.visible(),
    invalid = structuredClone(before.state);
  invalid.chapters.push({ id: 'orphan', paperId: 'missing' });
  assert.equal((await f.request('/api/state', { state: invalid, rev: invalid.rev })).status, 400);
  assert.equal(
    (
      await f.request('/api/save-record', {
        kind: 'sources',
        data: { id: 'orphan', paperIds: ['missing'] },
        baseline: {},
      })
    ).status,
    400,
  );
  f.incoming.notes.push({ id: 'orphan', paperId: 'missing' });
  assert.equal((await f.request('/api/restore', await f.archive(), true)).status, 400);
  assert.deepEqual(await f.visible(), before);
  const worker = await workerPromise,
    bucket = new Bucket(),
    migration = state();
  migration.chapters = [{ id: 'orphan', paperId: 'missing' }];
  const response = await worker.fetch(
    new Request('https://synthetic.test/api/migration/state', {
      method: 'POST',
      body: JSON.stringify({ state: migration }),
    }),
    { BUCKET: bucket },
  );
  assert.equal(response.status, 400);
  assert.equal(bucket.map.size, 0);
});

test('a file missing from storage is listed in the backup and the rest is saved and restored', async () => {
  const f = await fixture();
  const current = f.bucket.json('state.json');
  current.files.push({ id: 'gone', paperId: 'p1', name: 'lost.txt', size: 5, storage: 'cloud' });
  current.deletedFiles = [{ id: 'bin-gone', paperId: 'p2', name: 'binned.txt', size: 5, storage: 'cloud' }];
  await f.bucket.put('state.json', JSON.stringify(current));
  const response = await f.request('/api/backup');
  assert.equal(response.status, 200);
  assert.match(response.headers.get('Content-Disposition'), /postdoc-backup-missing-files\.zip/);
  const bytes = Buffer.from(await response.arrayBuffer()),
    zip = await JSZip.loadAsync(bytes),
    manifest = JSON.parse(await zip.file('backup.json').async('string'));
  assert.deepEqual(manifest.missingFiles.map((file: { id: string }) => file.id), ['gone', 'bin-gone']);
  assert.equal(await zip.file('files/f1').async('string'), 'old file');
  assert.equal(zip.file('files/gone'), null);
  assert.match(await zip.file('missing-files.txt').async('string'), /lost\.txt[^]*binned\.txt/);

  const restored = await f.request('/api/restore', bytes, true);
  assert.equal(restored.status, 200, JSON.stringify(await restored.clone().json()));
  const after = f.bucket.json('state.json');
  assert.deepEqual(after.files.map((file: { id: string }) => file.id), ['f1', 'gone']);
  assert.equal(after.activity[0].missingFiles, 2);
  assert.equal(await (await f.request('/api/file/f1')).text(), 'old file');
  assert.equal((await f.request('/api/file/gone')).status, 400);
  // A restored workspace can be backed up again.
  assert.equal((await f.request('/api/backup')).status, 200);
});

test('a complete backup keeps its name and contents, and a storage error is not reported as a missing file', async () => {
  const f = await fixture();
  const response = await f.request('/api/backup');
  assert.match(response.headers.get('Content-Disposition'), /"postdoc-backup\.zip"/);
  const zip = await JSZip.loadAsync(await response.arrayBuffer());
  assert.deepEqual(Object.keys(zip.files).filter((name) => !name.endsWith('/')), ['state.json', 'backup.json', 'files/f1']);
  assert.equal('missingFiles' in JSON.parse(await zip.file('backup.json').async('string')), false);
  f.bucket.head = async () => {
    throw Error('storage offline');
  };
  assert.equal((await f.request('/api/backup')).status, 400);
});

test('restore accepts only declared gaps, keeps the local copy and ignores storage keys from the archive', async () => {
  const f = await fixture();
  const zip = await JSZip.loadAsync(await f.archive());
  zip.remove('files/f1');
  const pack = () => zip.generateAsync({ type: 'nodebuffer', compression: 'STORE' });
  assert.equal((await f.request('/api/restore', await pack(), true)).status, 400);
  f.incoming.files[0].cloudKey = 'state.json';
  f.incoming.files.push({ id: 'other', name: 'other.txt', size: 1, cloudKey: 'state.json' });
  zip.file('state.json', JSON.stringify(f.incoming));
  zip.file('backup.json', JSON.stringify({ scope: 'all', missingFiles: [{ id: 'f1' }, { id: 'other' }] }));
  assert.equal((await f.request('/api/restore', await pack(), true)).status, 200);
  assert.ok(f.bucket.json('state.json').files.every((file: object) => !('cloudKey' in file)));
  assert.equal(await (await f.request('/api/file/f1')).text(), 'old file');
  assert.equal((await f.request('/api/file/other')).status, 400);
});

test('restore and legacy import reject IDs that could run code and accept the ID forms in use', async () => {
  for (const [kind, patch] of [
    ['papers', { id: "x');alert(1);('" }],
    ['notes', { paperId: 'p1', chapterId: '"><img src=x>' }],
    ['tools', { id: 'tool', paperIds: ['p1', 'x&#39;'] }],
    ['sources', { id: ['x\\'] }],
  ] as const) {
    const f = await fixture(),
      before = await f.visible();
    f.incoming[kind].push({ id: 'crafted', ...patch });
    const response = await f.request('/api/restore', await f.archive(), true);
    assert.equal(response.status, 400);
    assert.match((await response.json()).error, /מזהה לא תקין/);
    assert.deepEqual(await f.visible(), before);
  }
  const f = await fixture(),
    before = await f.visible();
  const legacy = { project: { title: 'Old' }, chapters: [{ id: "1');alert(1);('", title: 'A' }], sources: [] };
  assert.equal((await f.request('/api/import-legacy', { backup: legacy })).status, 400);
  assert.deepEqual(await f.visible(), before);
  legacy.chapters[0].id = 'פרק 1';
  assert.equal((await f.request('/api/import-legacy', { backup: legacy })).status, 200);
  assertSafeIds({
    papers: [{ id: 'legacy-paper-research-1', title: `Quotes " ' < > & stay in text`, paperIds: null }],
    tasks: [{ id: 7, fileId: '' }, { id: 'research-chat:p1' }, { id: 'فصل_1.2' }],
  });
});
