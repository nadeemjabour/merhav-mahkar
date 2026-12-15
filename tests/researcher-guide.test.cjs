// Generated from tests/researcher-guide.test.cts by npm run compile.
"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const node_test_1 = require("node:test");
const assert = require("node:assert/strict");
const node_fs_1 = require("node:fs");
const node_path_1 = require("node:path");
const research_chat_cjs_1 = require("../app/research-chat.cjs");
// Check the exact text researchers can copy. External requests are examples only.
const html = (0, node_fs_1.readFileSync)((0, node_path_1.join)(__dirname, '..', 'docs', 'researcher-guide.html'), 'utf8');
const block = html.match(/<script type="application\/json" id="phrases">([\s\S]*?)<\/script>/);
assert(block);
const guide = JSON.parse(block[1]);
for (const language of ['he', 'ar', 'en']) {
    (0, node_test_1.test)('Guide questions retrieve the intended records in ' + language, () => {
        const paperId = 'selected';
        const state = {
            papers: [
                { id: paperId, code: 'A1', title: 'Sample', missing: 'missing-marker', due: '2031-07-01' },
                { id: 'other', code: 'B2', title: 'unrelated-marker' },
            ],
            tasks: [
                { id: 'late', title: 'Late task', paperId, due: '2000-03-01' },
                { id: 'urgent', title: 'Urgent task', paperId, priority: 'דחופה' },
                { id: 'other-task', title: 'unrelated-marker', paperId: 'other', due: '2000-03-01' },
            ],
            chapters: [
                { id: 'text', paperId, title: 'Introduction', content: 'למידה שיתופית collaborative learning التعلم التعاوني' },
                { id: 'empty', paperId, title: 'Empty chapter' },
            ],
            requirements: [],
            sources: [{ id: 'ref', title: 'Sample source', paperIds: [paperId] }],
            files: [
                { id: 'ordinary', paperId, name: 'Ordinary file' },
                { id: 'private', paperId, name: 'private-marker', sensitive: true },
            ],
        };
        const expected = [
            ['paper'], ['late', 'urgent'], ['late'], ['urgent'], ['paper'], ['paper'],
            ['ref'], ['ordinary'], ['text', 'empty'], ['text'],
        ];
        assert.equal(guide[language].questions.length, expected.length);
        for (const [index, [prompt]] of guide[language].questions.entries()) {
            const answer = (0, research_chat_cjs_1.answerResearchQuestion)(state, prompt, paperId, '', language);
            assert.equal(answer.contextPaperId, paperId);
            assert.deepEqual(answer.links.map(link => link.id || link.kind), expected[index], prompt);
            assert.doesNotMatch(answer.text, /unrelated-marker|private-marker/);
            if (index === 0)
                assert.match(answer.text, /Late task/);
            if (index === 4)
                assert.match(answer.text, /missing-marker/);
            if (index === 5)
                assert.match(answer.text, /Late task/);
            if (index === 9)
                assert.match(answer.text, /collaborative learning/);
        }
    });
}
