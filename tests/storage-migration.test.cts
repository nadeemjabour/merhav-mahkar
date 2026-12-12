'use strict';
const assert = require('node:assert/strict');
const test = require('node:test');
const path = require('node:path');

function compare<T, V>(name: string, probe: (module: T) => V) {
  const original = path.join(__dirname, '../compat', name + '.cjs');
  const runtime = require('../app/' + name + '.cjs');
  return Promise.resolve(probe(require(original))).then(async (baseline) => {
    const result = await probe(runtime);
    assert.deepStrictEqual(result, baseline);
    return result;
  });
}

test('legacy links survive unrelated changes and reject new missing references', async () => {
  const result = await compare('research-links', (links: typeof import('../app/research-links.cjs')) => {
    const state = {
      papers: [{ id: 'p' }],
      chapters: [{ id: 'c', paperId: 'p' }],
      sources: [{ id: 's', paperId: 'old' }],
    };
    const before = structuredClone(state);
    assert.equal(links.validateStudyLinks(state, before), state);
    assert.throws(() => links.validateStudyLinks(state), /sources/);
    assert.deepEqual(state, before);
    return [
      links.linkedPaperIds({ chapterId: 'c' }, state),
      links.linkedPaperIds({ chapterId: 'c', paperIds: ['other'] }, state),
    ];
  });
  assert.deepEqual(result, [['p'], ['other']]);
});

test('file versions retain archived privacy, sequence, scope and unrelated records', async () => {
  const state = await compare('file-versions', (files: typeof import('../app/file-versions.cjs')) => {
    const root: import('../contracts/storage.js').Attachment = {
      id: 'root',
      name: 'أصل',
      paperId: 'p',
      versionGroupId: 'root',
      versionNumber: 1,
    };
    const archived = { ...root, id: 'previous', sensitive: true, versionNumber: 4 };
    const state = {
      files: [root],
      deletedFiles: [archived],
      papers: [{ id: 'p', workingFileId: 'root' }],
      tools: [{ fileId: 'root' }],
    };
    const before = structuredClone(state);
    assert.throws(() => files.versionUpload(state, { versionOf: 'previous', name: 'test' }));
    assert.deepEqual(state, before);
    const upload = files.versionUpload(state, { versionOf: 'root', name: 'חדש' });
    files.appendVersion(state, { id: 'new', name: 'חדש' }, upload);
    files.repairVersionHeads(state);
    files.reassignFileFamily(state, files.versionFamily(state, root), {
      paperId: 'q',
      chapterId: '',
      category: 'כלי מחקר',
    });
    return state;
  });
  assert.equal(state.files[1].versionNumber, 5);
  assert.equal(state.files[1].latest, true);
  assert.ok([...state.files, ...state.deletedFiles].every((f) => f.sensitive && f.paperId === 'q'));
  assert.deepEqual(state.tools, [{ fileId: 'root' }]);
  assert.deepEqual(state.papers, [{ id: 'p' }]);
});

test('failed conversation staging leaves the prior generation readable', async () => {
  await compare('conversation-storage', async (storage: typeof import('../app/conversation-storage.cjs')) => {
    const chat = { id: 'research-chat:p', paperId: 'p', messages: [{ text: 'סינתטי' }] };
    const previous = { papers: [{ id: 'p' }], conversationObjectKeys: { [chat.id]: 'chats/old' } };
    const next = structuredClone(previous);
    const bucket = {
      get: async (key: string) => (key === 'chats/old' ? { json: async () => chat } : null),
      put: async () => null,
    };
    await assert.rejects(storage.stageRestore(bucket, previous, next, [chat], 'p'));
    assert.deepEqual(await storage.readConversation(bucket, previous, 'p'), chat);
    assert.deepEqual(next, previous);
    await assert.rejects(storage.stageRestore(bucket, previous, next, [chat], 'q'));
    return next;
  });
});

test('project archives and chat answers preserve ownership and private file filtering', async () => {
  const state = {
    rev: 9,
    papers: [
      { id: 'p', title: 'מחקר', code: '1' },
      { id: 'q', title: 'بحث', code: '2' },
    ],
    chapters: [{ id: 'c', paperId: 'p', title: 'Overview' }],
    tools: [],
    opportunities: [],
    sources: [],
    tasks: [],
    notes: [],
    submissions: [],
    requirements: [],
    analyses: [],
    qualitativeInterviews: [],
    files: [
      { id: 'f', chapterId: 'c', name: 'Shared' },
      { id: 's', paperId: 'p', name: 'Private', sensitive: true },
      { id: 'x', paperId: 'q', name: 'Other' },
    ],
    activity: [],
    drafts: [],
    conversations: [],
    deletedFiles: [],
  };
  const before = structuredClone(state);
  const archive = await compare('paper-backup', (backup: typeof import('../app/paper-backup.cjs')) => {
    const selected = backup.selectPaperBackup(
      state as unknown as import('../contracts/storage.js').PaperArchive,
      'p',
    );
    const merged = backup.mergePaperBackup(
      state as unknown as import('../contracts/storage.js').PaperArchive,
      selected,
      'p',
    );
    assert.equal(merged.files.find((f: { id: string }) => f.id === 'x')!.paperId, 'q');
    assert.throws(() =>
      backup.mergePaperBackup(
        state as unknown as import('../contracts/storage.js').PaperArchive,
        selected,
        'q',
      ),
    );
    return selected;
  });
  assert.deepEqual(
    archive.files.map((f: { id: string }) => f.id),
    ['f', 's'],
  );
  for (const language of ['ar', 'he', 'en']) {
    const answer = await compare('research-chat', (chat: typeof import('../app/research-chat.cjs')) =>
      chat.answerResearchQuestion(state, 'קבצים', 'p', '', language),
    );
    assert.doesNotMatch(answer.text, /Private|Other/);
    assert.equal(answer.contextPaperId, 'p');
  }
  assert.deepEqual(state, before);
});
