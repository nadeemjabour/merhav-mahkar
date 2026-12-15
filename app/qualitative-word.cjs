// Generated from app/qualitative-word.cts by npm run compile.
"use strict";
const Reports = require("./qualitative-reports.cjs");
const Model = require("./report-model.cjs");
const Evidence = require("./theme-evidence.cjs");
const Matrix = require("./category-matrix.cjs");
const { Document, Paragraph, TextRun, HeadingLevel, Table, TableRow, TableCell, WidthType, PageNumber, Footer, Packer } = require('./document-libraries.cjs').docx;
async function generate(state, request) {
    const { version: v, source: s, approved, stale } = Reports.forExport(state, request);
    const { language, audience } = request;
    const confidential = audience === 'confidential', rtl = language !== 'en';
    const index = { he: 0, en: 1, ar: 2 }[language];
    const t = (k) => Model.terms[k][index];
    const tag = { he: 'he-IL', ar: 'ar', en: 'en-US' }[language];
    const direction = (value) => {
        const first = value.match(/\p{L}/u)?.[0];
        return first ? /[\p{Script=Hebrew}\p{Script=Arabic}]/u.test(first) : rtl;
    };
    const run = (value, bold = false, size = 23, color = '202638', rightToLeft = direction(value)) => new TextRun({ text: value, font: 'Arial', size, sizeComplexScript: size, bold, boldComplexScript: bold,
        color, rightToLeft, language: { value: tag, bidirectional: tag } });
    const paragraph = (runs, options = {}) => new Paragraph({
        bidirectional: rtl, alignment: rtl ? 'start' : 'left', spacing: { after: 105, line: 305 }, widowControl: true, children: runs, ...options
    });
    const children = [];
    function heading(value, level = 1) {
        children.push(paragraph([run(value, true, [36, 29, 24][level], ['000000', '40346D', '294969'][level])], {
            heading: [HeadingLevel.TITLE, HeadingLevel.HEADING_1, HeadingLevel.HEADING_2][level],
            keepNext: true, keepLines: true, spacing: { before: level === 0 ? 0 : 205, after: 110 }
        }));
    }
    function body(value, key) {
        if (!value.trim())
            return;
        const lines = value.split(/\r\n|\r|\n/);
        for (const [i, line] of lines.entries()) {
            const prefix = i === 0 && key ? [run(t(key) + '   ', true, 22, '413676', rtl)] : [];
            children.push(paragraph([...prefix, run(line)], prefix.length ? {} : { bidirectional: direction(line) }));
        }
    }
    function table(keys, rows) {
        if (!rows.length)
            return body(t('empty'));
        const headers = keys.map(t);
        const compact = rows.length <= 5 && rows.flat().join('').length < 650;
        children.push(new Table({
            width: { size: 100, type: WidthType.PERCENTAGE }, visuallyRightToLeft: rtl,
            margins: { top: 65, bottom: 65, left: 100, right: 100 },
            rows: [headers, ...rows].map((row, i) => new TableRow({
                tableHeader: i === 0, cantSplit: row.join('').length < 500,
                children: row.map(value => new TableCell({
                    width: { size: 100 / keys.length, type: WidthType.PERCENTAGE },
                    shading: { fill: i === 0 ? 'E4DFF4' : i % 2 ? 'F4F6FA' : 'FFFFFF' },
                    children: (value || '–').split(/\r?\n/).map(line => paragraph([run(line, i === 0, 20, i === 0 ? '302453' : '202638')], { spacing: { after: 30, line: 255 }, keepNext: i === 0 || (compact && i < rows.length) }))
                }))
            }))
        }));
    }
    const section = (n) => heading(n + '   ' + t(Model.sections[n - 1]));
    const item = (id) => Model.label(s, id);
    const theme = (id) => Model.alias(s, id);
    const code = (id) => 'C' + (s.codes.findIndex(c => c.id === id) + 1);
    const category = (id) => 'G' + (s.categories.findIndex(c => c.id === id) + 1);
    const interview = (id) => 'I' + (s.interviews.findIndex(i => i.interviewId === id) + 1);
    const label = (kind) => t(kind === 'question' ? 'question' : 'objective');
    const status = approved ? t('approved') : t('provisional') + ' · ' + t(v.status) + (stale ? ' · ' + t('staleLabel') : '');
    const banner = t(audience) + ' · ' + status + ' · ' + t('version') + ' ' + v.number;
    const narrative = confidential ? v.narrative : v.publication;
    const publicText = v.publication;
    const visibleRefs = v.references.filter(r => r.verified && r.verification.trim() && r.discussion.trim() &&
        r.themeIds.length && (confidential || r.release));
    const byItem = new Map(s.allItems.map(x => [x.id, x]));
    const questions = s.allItems.filter(i => i.kind === 'question');
    const objectives = s.allItems.filter(i => i.kind === 'objective');
    heading(narrative.title.trim() ? narrative.title : t('report'), 0);
    body(banner);
    section(1);
    body(v.updatedAt.slice(0, 10), 'date');
    if (confidential) {
        body(request.paperId, 'study');
        body('Q2 · ' + s.number + '     Q3 · ' + s.categoryNumber + '     Q4 · ' + s.themeNumber, 'sourceVersion');
        if (v.decision)
            body([v.decision.actor.source === 'self' ? v.decision.actor.name : v.decision.actor.reference,
                v.decision.at.slice(0, 10), v.decision.note].filter(Boolean).join(' · '), 'researcher');
    }
    else
        body(t('redacted'));
    body(narrative.scope, 'scope');
    section(2);
    body(narrative.summary || t('pending'));
    section(3);
    body(narrative.problem || t('pending'));
    if (confidential)
        for (const i of [...objectives, ...questions])
            body(item(i.id) + ' · ' + i.original, i.kind === 'question' ? 'question' : 'objective');
    section(4);
    const classificationRows = (rows) => rows.map(i => [
        item(i.id) + ' · ' + label(i.kind), confidential ? i.original : item(i.id), t(i.classification),
        confidential ? (i.classification === 'mixed' ? t('component') + ' · ' + i.qualitativeComponent : i.rationale) : t('redacted')
    ]);
    table(['code', 'description', 'classification', 'scope'], classificationRows(s.allItems));
    heading(t('excluded'), 2);
    const excluded = s.allItems.filter(i => !Model.inScope(i) || i.classification === 'mixed' || i.scope === 'not-answerable');
    table(['code', 'description', 'classification'], excluded.map(i => [item(i.id),
        confidential ? (i.classification === 'mixed' ? i.quantitativeComponent : i.original) : t('redacted'), t(i.classification)]));
    if (s.allItems.some(i => i.classification === 'mixed'))
        body(t('qualitativeOnly'));
    section(5);
    body(t(s.method.name), 'method');
    if (confidential) {
        if (s.method.otherName)
            body(s.method.otherName);
        body(s.method.justification, 'reason');
        body(s.method.adaptation);
        body(v.narrative.sampling, 'sampling');
        body(v.narrative.collection, 'collection');
    }
    body(narrative.procedures || t('pending'));
    section(6);
    body(narrative.profiles || t('pending'));
    if (confidential)
        table(['interview', 'profile', 'version'], s.interviews.map(r => [interview(r.interviewId), r.participantCode, String(r.version)]));
    section(7);
    if (confidential)
        for (const r of s.interviewsReviewed) {
            heading(interview(r.interviewId), 2);
            body(r.language, 'language');
            body(r.summary);
            body(r.memo, 'memo');
        }
    else
        body(publicText.interviews);
    section(8);
    if (confidential) {
        table(['code', 'description', 'inclusion', 'exclusion'], s.codes.map(c => [code(c.id) + ' · ' + c.name, c.definition, c.inclusion, c.exclusion]));
        body(s.adaptation, 'method');
        for (const c of s.categories) {
            heading(category(c.id) + ' · ' + c.name, 2);
            body(c.codeIds.map(code).join(', '), 'coding');
            body(c.definition);
            body(c.inclusion, 'inclusion');
            body(c.exclusion, 'exclusion');
            body(c.rationale, 'reason');
        }
        for (const u of s.unplaced)
            body(code(u.codeId) + ' · ' + u.reason, 'unplaced');
    }
    else
        body(publicText.coding);
    section(9);
    const idx = Evidence.index(s);
    const ordered = Evidence.order(s.themes).map(row => row.theme);
    if (!confidential)
        body(publicText.themes);
    table(['theme', 'parent', 'category', 'link'], ordered.map(row => [
        theme(row.id) + (confidential ? ' · ' + row.title : ''), row.parentId ? theme(row.parentId) : '',
        row.categoryIds.map(category).join(', '), [...row.itemIds.map(item), ...(row.emergent ? [t('emergent')] : [])].join(', ')
    ]));
    if (confidential) {
        const matrix = Matrix.index(s);
        for (const row of ordered) {
            heading(theme(row.id) + ' · ' + row.title, 2);
            body(row.concept, 'concept');
            body(row.meaning, 'meaning');
            body(row.parentReason, 'parent');
            body(row.inclusion, 'inclusion');
            body(row.exclusion, 'exclusion');
            body(row.coherence, 'coherence');
            body(row.distinction, 'distinction');
            body(row.relevance, 'relevance');
            body(row.countercases, 'countercases');
            body(row.alternatives, 'alternative');
            body(row.limitations, 'limitations');
            body(Evidence.trace(row, idx).participants.join(', '), 'participant');
        }
        body(s.corpusReview, 'evidence');
        body(s.refinement, 'refinement');
        for (const c of s.categories) {
            heading(category(c.id) + ' · ' + c.name, 2);
            table(['profile', 'evidence', 'role'], Matrix.project(c, matrix).rows.map(r => [
                r.participantCode, String(r.count), r.status === 'present' ? [...new Set(r.links.map(l => t(l.role)))].join(', ') :
                    (r.status === 'unreviewed' ? t('pending') : t(r.status)) + ' · ' + r.reason
            ]));
        }
    }
    for (const [n, kind] of [[10, 'question'], [11, 'objective']]) {
        section(n);
        if (!confidential)
            body(kind === 'question' ? publicText.findings : publicText.objectives);
        const rows = v.answers.filter(a => byItem.get(a.itemId).kind === kind);
        if (!rows.length)
            body(t('empty'));
        for (const a of rows) {
            const original = byItem.get(a.itemId);
            heading(item(a.itemId) + (confidential ? ' · ' + original.original : ''), 2);
            if (original.classification === 'mixed')
                body(confidential ? original.qualitativeComponent : t('qualitativeOnly'), 'component');
            body(t(a.coverage), 'coverage');
            body(a.questionIds.map(item).join(', '), 'questions');
            body(a.themeIds.map(theme).join(', '), 'link');
            if (confidential)
                for (const key of ['finding', 'interpretation', 'gap'])
                    body(a[key], key);
        }
    }
    section(12);
    body(narrative.discussion || t('pending'));
    if (confidential) {
        body(v.narrative.literatureLimits, 'literatureLimits');
        for (const [i, r] of visibleRefs.entries()) {
            heading('[' + (i + 1) + ']  ' + r.themeIds.map(theme).join(', '), 2);
            body(r.discussion);
            body(r.verification, 'verification');
        }
    }
    section(13);
    if (confidential) {
        body(v.narrative.contribution, 'contribution');
        for (const a of v.answers) {
            if (a.coverage === 'insufficient' || a.coverage === 'pending')
                continue;
            heading(item(a.itemId) + ' · ' + a.themeIds.map(theme).join(', '), 2);
            body(a.conclusion, 'conclusion');
            body(a.recommendation, 'recommendation');
        }
    }
    else
        body(publicText.conclusions);
    section(14);
    if (confidential)
        for (const key of ['limitations', 'reflexivity', 'quality', 'ethics', 'ai'])
            body(v.narrative[key], key);
    else
        body(publicText.rigor);
    section(15);
    table(['code', 'questions', 'coverage', 'theme'], v.answers.map(a => [
        item(a.itemId), a.questionIds.map(item).join(', '), t(a.coverage), a.themeIds.map(theme).join(', ')
    ]));
    if (confidential) {
        const translations = new Map(s.translations.map(r => [r.assignmentId, r]));
        body(['Q0 ' + s.setupVersionId, 'Q2 ' + s.codingVersionId, 'Q3 ' + s.categoryVersionId, 'Q4 ' + s.themeVersionId, 'Q5 ' + v.id].join(' · '), 'sourceVersion');
        for (const row of ordered) {
            heading(theme(row.id) + ' · ' + row.title, 2);
            for (const e of row.evidence) {
                const a = idx.assignments.get(e.assignmentId);
                const tr = translations.get(a.id);
                const ref = [category(e.categoryId), code(a.codeId), a.participantCode, interview(a.interviewId),
                    a.timestamp, t(e.role), a.observation === 'ordinary' ? '' : t(a.observation)].filter(Boolean);
                body(ref.join(' · '), 'audit');
                body([a.interviewId, a.versionId, a.segmentId, a.start + '–' + a.end].join(' · '), 'segment');
                body(a.quote, 'original');
                if (tr)
                    body([tr.language, tr.text].filter(Boolean).join(' · '), 'translation');
                body(a.context, 'context');
                body(e.reason, 'reason');
            }
        }
    }
    else
        body(t('redacted'));
    section(16);
    if (!visibleRefs.length)
        body(t('noReferences'));
    visibleRefs.forEach((r, i) => body('[' + (i + 1) + ']  ' + r.citation));
    section(17);
    body(confidential && v.appendixAuthorized && v.narrative.appendix.trim() ? v.narrative.appendix : t('notAuthorized'));
    const footer = new Footer({ children: [paragraph([run(banner + '     ', false, 18, '545065', rtl),
                new TextRun({ children: [PageNumber.CURRENT], size: 18 })], { alignment: 'center' })] });
    const document = new Document({ creator: 'Research Workspace', title: t('report'), sections: [{
                properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1120, bottom: 1250, left: 1220, right: 1220, footer: 650 } } },
                footers: { default: footer }, children
            }] });
    return Packer.toBuffer(document);
}
function headers(input) {
    return { 'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': 'attachment; filename="research-' + input.audience + '-' + input.language + '.docx"',
        'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' };
}
module.exports = { generate, headers };
