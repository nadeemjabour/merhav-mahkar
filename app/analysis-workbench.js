// Generated from app/analysis-workbench.ts by npm run compile.
// CSV analysis workspace. Parsing and all calculations run in the browser.
(() => {
    Object.assign((window.MerhavMessages ||= {}), {
        'שפת הייצוא': ['Export language', 'لغة التصدير'],
        'הטבלה כוללת שורה לכל היגד בכל מדד, וגם שורת סיכום לכל מדד. נתוני האלפא מופיעים בשורת הסיכום אם חושבו. קובץ Excel שומר את הערכים המספריים ומשתמש בכיוון של שפת הייצוא.': [
            'The table shows one row per item and a summary row for each measure. Alpha appears in the summary when available. Excel keeps numeric values and uses the direction of the selected export language.',
            'يعرض الجدول صفًا لكل بند وصفًا ملخصًا لكل مقياس. يظهر معامل ألفا في الملخص عند توفره. يحافظ ملف Excel على القيم الرقمية ويستخدم اتجاه لغة التصدير المختارة.',
        ],
        'שפת הדוח אינה נתמכת.': ['The report language is unsupported.', 'لغة التقرير غير مدعومة.'],
        'קובץ הנתונים השמור לא נמצא': ['The saved data file was not found.', 'لم يُعثر على ملف البيانات المحفوظ.'],
        'אין מדדים מחושבים להכללה בדוח': ['There are no calculated measures to include in the report.', 'لا توجد مقاييس محسوبة لإدراجها في التقرير.'],
    });
    const reportLanguages = { he: 'עברית', en: 'English', ar: 'العربية' };
    let chosenReportLanguage;
    function reportLanguage() {
        return chosenReportLanguage ?? window.MerhavUI?.language ?? 'he';
    }
    function reportText(language) {
        return (source) => window.MerhavUI?.t(source, language) ?? source;
    }
    function reportMissingRule(rule, language) {
        const match = /^לפחות (\d+) תשובות תקפות$/.exec(rule);
        if (match?.[1] === '1')
            return reportText(language)('לפחות תשובה תקפה אחת');
        if (match)
            return uiFormat('לפחות {count} תשובות תקפות', { count: match[1] }, language);
        return rule === 'תשובה לכל הפריטים' ? reportText(language)(rule) : rule;
    }
    function reportLanguageControl() {
        const selected = reportLanguage();
        return `<label class="analysis-field">${uiText('שפת הייצוא')}
      <select data-analysis-report-language>
        ${Object.entries(reportLanguages).map(([language, label]) => `<option value="${language}" lang="${language}" ${selected === language ? 'selected' : ''}>${label}</option>`).join('')}
      </select>
    </label>`;
    }
    const A = (window.analysisWorkbench = {
        file: null,
        name: '',
        text: '',
        sourceKey: '',
        savedFileId: '',
        recordId: '',
        persistTimer: 0,
        restorePending: false,
        existingFilesOpen: false,
        rows: [],
        headers: [],
        delimiter: ',',
        encoding: 'UTF-8',
        duplicates: [],
        issues: [],
        irregularRows: [],
        mapping: [],
        showLikertOnly: false,
        measures: [],
        results: null,
        resultView: 'spss',
        paperId: '',
        paragraphs: {},
        paragraphBasis: {},
        inferentialHistory: [],
        reliabilityResults: [],
        showDataConsolidation: false,
        error: '',
        saveStatus: '',
    });
    const style = document.createElement('style');
    style.textContent =
        '.analysis-back-top{position:fixed;left:24px;bottom:24px;z-index:50;display:flex;align-items:center;gap:8px;padding:11px 16px;border:1px solid #c5d4e6;border-radius:999px;background:#2e3b51;color:#fff;box-shadow:0 8px 24px #2e3b5235;font-weight:800;cursor:pointer}.analysis-back-top:hover{background:#5e7192;transform:translateY(-2px)}.analysis-results-actions .analysis-word-report{background:linear-gradient(135deg,#4f6280,#667a9b);border:1px solid #4f6280;color:#fff;box-shadow:0 5px 14px #4f62802e;font-weight:900;padding:11px 16px}.analysis-results-actions .analysis-word-report:hover{background:linear-gradient(135deg,#3f506c,#536685)}.analysis-results-actions .analysis-word-report:disabled{opacity:.7}.analysis-save-banner{display:flex;align-items:center;gap:9px;flex-wrap:wrap;margin:8px 0 14px;padding:10px 13px;border:1px solid #d1ddec;border-radius:12px;background:#f5f8fc;color:#3d4d67}.analysis-save-banner b{white-space:nowrap}.analysis-save-banner small{width:100%;color:#617595}.analysis-file-meta button{border:1px solid #c2d2e5;border-radius:9px;background:#f4f7fb;color:#4a5d7a;padding:7px 10px;font-weight:800;cursor:pointer}@media(max-width:600px){.analysis-back-top{left:12px;bottom:12px;padding:10px 13px}}';
    document.head.append(style);
    const savedAnalysisStyle = document.createElement('style');
    savedAnalysisStyle.textContent = `
    .analysis-existing-picker { position:relative; min-width:0 }
    .analysis-existing-toggle { width:100%; min-height:38px; padding:8px 11px; border:1px solid #d0dceb; border-radius:9px; background:#fff; color:#40526d; font:inherit; text-align:start; cursor:pointer }
    .analysis-existing-menu { position:fixed; z-index:1000; top:12px; right:12px; box-sizing:border-box; width:min(520px,calc(100vw - 24px)); max-height:min(65vh,440px); overflow-y:auto; overflow-x:hidden; overscroll-behavior:contain; padding:10px; border:1px solid #d5e0ee; border-radius:12px; background:linear-gradient(150deg,#fff,#f8fbfa); box-shadow:0 12px 32px #2d3a5024 }
    .analysis-existing-list { display:grid; gap:5px }
    .analysis-existing-row { display:grid; grid-template-columns:minmax(0,1fr) auto; align-items:center; gap:8px; padding:6px 7px; border:1px solid #e4ebf4; border-radius:9px; background:#fff }
    .analysis-existing-file { display:grid; min-width:0; gap:2px; padding:3px 4px; border:0; background:transparent; color:#40516c; text-align:start; font:inherit; cursor:pointer }
    .analysis-existing-file b { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; font-size:13px }
    .analysis-existing-file small { color:#6f83a6; font-size:11px }
    .analysis-existing-actions { display:flex; gap:4px; direction:ltr }
    .analysis-existing-actions button { display:grid; place-items:center; width:30px; height:30px; padding:0; border:1px solid #d7e2ee; border-radius:8px; background:#f2f5fa; color:#4d607e; font-size:16px; cursor:pointer }
    .analysis-existing-actions button:last-child { border-color:#f8d3e3; background:#fef6fa; color:#9e5169 }
    .analysis-existing-actions button:disabled { opacity:.4; cursor:default }
    .analysis-existing-actions .analysis-archive-icon { border-color:#d4e0ed; background:#f3f6fb; color:#5f7393 }
    .analysis-existing-actions button:focus-visible,.analysis-existing-file:focus-visible { outline:2px solid #8a9ebe; outline-offset:1px }
    .analysis-no-saved-inline { padding:8px; color:#677b9d; font-size:13px }
    .analysis-inactive-files { margin-top:8px; padding:8px; border:1px solid #e0e8f2; border-radius:9px; background:#f7f9fd }
    .analysis-inactive-files summary { color:#5c7090; font-size:12px; cursor:pointer; list-style-position:inside }
    .analysis-inactive-files .analysis-existing-list { margin-top:7px }
    .analysis-archive-inactive { margin-top:8px; padding:7px 10px; border:1px solid #d4e0ed; border-radius:8px; background:#f3f6fb; color:#4e617f; font:inherit; font-size:12px; cursor:pointer }
    .analysis-archive-inactive:hover { background:#ecf1f8 }
    @media(max-width:700px) { .analysis-existing-menu { max-height:70vh } }
  `;
    document.head.append(savedAnalysisStyle);
    const distributionStyle = document.createElement('style');
    distributionStyle.textContent = `.analysis-distribution-tools{margin-top:14px;padding:13px;border:1px solid #dce5f1;border-radius:13px;background:linear-gradient(135deg,#f7f9fd,#fff)}.analysis-distribution-tools>b{display:block;margin-bottom:9px;color:#34435b}.analysis-distribution-tools>div:first-of-type{display:flex;gap:8px;flex-wrap:wrap}.analysis-distribution-tools button{border:1px solid #c3d2e5;border-radius:9px;padding:8px 11px;background:#fff;color:#40516c;font-weight:750;cursor:pointer}.analysis-distribution-tools button:hover,.analysis-distribution-tools button.active{border-color:#687b9d;background:#eef2f9;color:#4c5f7c}.analysis-distribution-chart{margin-top:12px;padding:12px;border-radius:10px;background:#fff}.analysis-distribution-chart svg{display:block;width:100%;max-height:280px}.analysis-distribution-chart p{margin:8px 0 0;color:#475a77;line-height:1.55}.analysis-distribution-chart small{color:#8d485f;font-weight:750}`;
    document.head.append(distributionStyle);
    const railStyle = document.createElement('style');
    railStyle.textContent =
        '.analysis-back-top{left:44px}.analysis-scroll-rail{position:fixed;left:3px;top:78px;bottom:70px;width:18px;z-index:49;display:flex;justify-content:center}.analysis-scroll-rail[hidden]{display:none}.analysis-scroll-track{position:absolute;inset:0 4px;border:1px solid #ccd9e9;border-radius:999px;background:linear-gradient(180deg,#f1f5fa,#e6ecf5);touch-action:none;cursor:pointer}.analysis-scroll-thumb{position:absolute;top:0;left:1px;right:1px;min-height:42px;border-radius:999px;background:linear-gradient(180deg,#617596,#3e4f6a);box-shadow:0 2px 8px #38476040;cursor:grab;touch-action:none}.analysis-scroll-rail:active .analysis-scroll-thumb{cursor:grabbing}.analysis-scroll-to-bottom{position:fixed;left:1px;bottom:12px;z-index:51;width:30px;height:30px;border:1px solid #c5d4e6;border-radius:50%;background:#fff;color:#42546f;font-size:18px;font-weight:900;box-shadow:0 3px 10px #38476030;cursor:pointer}@media(max-width:600px){.analysis-back-top{left:38px;bottom:12px}.analysis-scroll-rail{left:0;top:72px;bottom:60px;width:15px}.analysis-scroll-to-bottom{left:0;bottom:8px;width:28px;height:28px}}';
    document.head.append(railStyle);
    const updateSaveLabel = () => document
        .querySelectorAll('.analysis-save-status')
        .forEach((label) => (label.textContent = A.saveStatus));
    let scrollRailBound = false, scrollRailDragging = false, scrollRailOffset = 0, existingFileMenuEventsBound = false;
    function updateScrollRail() {
        const rail = document.querySelector('.analysis-scroll-rail'), track = rail?.querySelector('.analysis-scroll-track'), thumb = rail?.querySelector('.analysis-scroll-thumb');
        if (!rail || !track || !thumb)
            return;
        const doc = document.documentElement, maxScroll = Math.max(0, doc.scrollHeight - window.innerHeight), trackHeight = track.clientHeight;
        if (maxScroll < 80 || trackHeight < 1) {
            rail.hidden = true;
            return;
        }
        rail.hidden = false;
        const thumbHeight = Math.min(trackHeight, Math.max(42, (trackHeight * window.innerHeight) / doc.scrollHeight)), top = maxScroll ? (window.scrollY / maxScroll) * (trackHeight - thumbHeight) : 0;
        thumb.style.height = thumbHeight + 'px';
        thumb.style.transform = `translateY(${top}px)`;
        track.setAttribute('aria-valuemax', String(maxScroll));
        track.setAttribute('aria-valuenow', String(Math.round(window.scrollY)));
    }
    function bindScrollRail() {
        const rail = document.querySelector('.analysis-scroll-rail'), track = rail?.querySelector('.analysis-scroll-track');
        if (!rail || !track)
            return;
        const thumb = track.querySelector('.analysis-scroll-thumb');
        if (!scrollRailBound) {
            window.addEventListener('scroll', updateScrollRail, { passive: true });
            window.addEventListener('resize', updateScrollRail, { passive: true });
            scrollRailBound = true;
        }
        const moveThumb = (e) => {
            const rect = track.getBoundingClientRect(), maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight), travel = track.clientHeight - thumb.offsetHeight;
            if (travel > 0)
                window.scrollTo({
                    top: Math.max(0, Math.min(1, (e.clientY - rect.top - scrollRailOffset) / travel)) * maxScroll,
                    behavior: 'instant',
                });
        };
        rail.onpointerdown = (e) => {
            const thumbRect = thumb.getBoundingClientRect();
            scrollRailDragging = true;
            scrollRailOffset = e.target.closest('.analysis-scroll-thumb')
                ? e.clientY - thumbRect.top
                : thumbRect.height / 2;
            rail.setPointerCapture(e.pointerId);
            moveThumb(e);
            e.preventDefault();
        };
        rail.onpointermove = (e) => {
            if (scrollRailDragging)
                moveThumb(e);
        };
        rail.onpointerup = rail.onpointercancel = (e) => {
            scrollRailDragging = false;
            try {
                rail.releasePointerCapture(e.pointerId);
            }
            catch { }
        };
        track.onkeydown = (e) => {
            const step = Math.max(100, window.innerHeight * 0.7), max = document.documentElement.scrollHeight - window.innerHeight;
            if (e.key === 'ArrowDown') {
                e.preventDefault();
                window.scrollBy({ top: step, behavior: 'smooth' });
            }
            else if (e.key === 'ArrowUp') {
                e.preventDefault();
                window.scrollBy({ top: -step, behavior: 'smooth' });
            }
            else if (e.key === 'PageDown') {
                e.preventDefault();
                window.scrollBy({ top: window.innerHeight, behavior: 'smooth' });
            }
            else if (e.key === 'PageUp') {
                e.preventDefault();
                window.scrollBy({ top: -window.innerHeight, behavior: 'smooth' });
            }
            else if (e.key === 'Home') {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
            }
            else if (e.key === 'End') {
                e.preventDefault();
                window.scrollTo({ top: max, behavior: 'smooth' });
            }
        };
        const bottom = document.querySelector('.analysis-scroll-to-bottom');
        if (bottom)
            bottom.onclick = () => window.scrollTo({ top: document.documentElement.scrollHeight, behavior: 'smooth' });
        updateScrollRail();
    }
    function positionExistingMenu() {
        const menu = document.querySelector('#analysis-existing-menu'), toggle = document.querySelector('#analysis-existing-toggle');
        if (!menu || !toggle)
            return;
        const rect = toggle.getBoundingClientRect(), width = Math.min(520, Math.max(0, window.innerWidth - 24)), maxRight = Math.max(12, window.innerWidth - width - 12), right = Math.min(maxRight, Math.max(12, window.innerWidth - rect.right));
        menu.style.width = width + 'px';
        menu.style.right = right + 'px';
        const below = rect.bottom + 7, top = below + menu.offsetHeight <= window.innerHeight - 12
            ? below
            : Math.max(12, rect.top - menu.offsetHeight - 7);
        menu.style.top = Math.round(top) + 'px';
    }
    const escA = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
    const csvParse = (text, delimiter) => {
        const rows = [], rowNumbers = [];
        let row = [], field = '', quoted = false, record = 0;
        const addRow = () => {
            record++;
            if (!row.some((x) => x !== ''))
                return;
            rows.push(row);
            rowNumbers.push(record);
        };
        for (let i = 0; i < text.length; i++) {
            const c = text[i];
            if (quoted) {
                if (c === '"' && text[i + 1] === '"') {
                    field += '"';
                    i++;
                }
                else if (c === '"')
                    quoted = false;
                else
                    field += c;
            }
            else if (c === '"' && field === '')
                quoted = true;
            else if (c === delimiter) {
                row.push(field);
                field = '';
            }
            else if (c === '\n' || c === '\r') {
                if (c === '\r' && text[i + 1] === '\n')
                    i++;
                row.push(field);
                field = '';
                addRow();
                row = [];
            }
            else
                field += c;
        }
        // An unclosed quote swallows every following row into one field.
        if (quoted)
            throw Error(uiText('הקובץ מכיל שדה טקסט שלא נסגר במירכאות.'));
        if (field !== '' || row.length) {
            row.push(field);
            addRow();
        }
        return { rows, rowNumbers };
    };
    const guessDelimiter = (text) => {
        const first = text.split(/\r?\n/).slice(0, 8);
        return [',', ';', '\t']
            .map((d) => ({
            d,
            n: first
                .map((line) => {
                let q = false, n = 0;
                for (let i = 0; i < line.length; i++) {
                    if (line[i] === '"' && line[i + 1] === '"') {
                        i++;
                        continue;
                    }
                    if (line[i] === '"')
                        q = !q;
                    else if (line[i] === d && !q)
                        n++;
                }
                return n;
            })
                .filter(Boolean),
        }))
            .sort((a, b) => (b.n.length ? b.n.reduce((x, y) => x + y, 0) / b.n.length : 0) -
            (a.n.length ? a.n.reduce((x, y) => x + y, 0) / a.n.length : 0))[0].d;
    };
    const nval = (x) => {
        const s = String(x ?? '').trim();
        if (!s)
            return null;
        const n = Number(s);
        return Number.isFinite(n) ? n : null;
    };
    const sampleVariance = (scores) => {
        const xs = (scores || []).filter(Number.isFinite);
        if (xs.length < 2)
            return null;
        const mean = xs.reduce((a, b) => a + b, 0) / xs.length;
        return xs.reduce((s, x) => s + (x - mean) ** 2, 0) / (xs.length - 1);
    };
    const escText = (x) => String(x ?? '').trim();
    // Each calculation keeps a fingerprint of the settings it used. When the current
    // settings give another fingerprint, the saved numbers are out of date.
    const unverifiedBasis = 'unverified';
    function fingerprint(value) {
        const text = JSON.stringify(value);
        let hash = 2166136261;
        for (let i = 0; i < text.length; i++)
            hash = Math.imul(hash ^ text.charCodeAt(i), 16777619);
        return text.length + ':' + (hash >>> 0);
    }
    function columnBasis(index, reverse = false) {
        const m = A.mapping[index];
        return m
            ? [index, m.name, m.scale, escText(m.coding), !!m.treat99Missing,
                reverse ? [m.scaleMin ?? null, m.scaleMax ?? null] : null]
            : null;
    }
    function measureBasis(m) {
        if (!m)
            return '';
        return fingerprint([
            escText(m.name),
            [...m.items].sort((a, b) => a - b).map((i) => columnBasis(i, m.reverse.includes(i))),
            m.rule,
            m.missing === 'complete' ? 'complete' : Number(m.minimum),
        ]);
    }
    /** Calculated measures are numbered after the file's own columns. */
    function inputsBasis(inputs, current) {
        return fingerprint(inputs.map((index) => {
            const k = index - A.mapping.length;
            if (k < 0)
                return columnBasis(index);
            return (!current && A.results?.[k]?.basis) || measureBasis(A.measures[k]);
        }));
    }
    const stamped = (entry, inputs) => ({
        ...entry,
        inputs,
        basis: inputsBasis(inputs, false),
    });
    const outdated = (entry) => !!entry?.basis && !!entry.inputs && entry.basis !== inputsBasis(entry.inputs, true);
    const outdatedMeasure = (index) => {
        const basis = A.results?.[index]?.basis, measure = A.measures[index];
        return basis === unverifiedBasis || (!!basis && !!measure && basis !== measureBasis(measure));
    };
    const outdatedMeasures = () => (A.results || []).filter((_, i) => outdatedMeasure(i));
    function outdatedNotice() {
        const names = outdatedMeasures().map((r) => r.name);
        return names.length
            ? `<div class="analysis-alert" role="status" data-outdated-results><p>${escA(uiFormat('התוצאות של {names} אינן תואמות להגדרות הנוכחיות. חשבו מחדש לפני שמשתמשים בהן או מורידים דוח.', {
                names: names.join(', '),
            }))}</p><button type="button" class="primary" onclick="analysisCalculate()">${uiText('חישוב מחדש')}</button></div>`
            : '';
    }
    const outdatedNote = (entry) => outdated(entry)
        ? `<p class="analysis-alert" role="status" data-outdated-entry>${uiText('ההגדרות השתנו אחרי החישוב הזה. התוצאה אינה מעודכנת ולא תיכלל בדוח Word. הריצו אותו שוב.')}</p>`
        : '';
    function resultsAreCurrent() {
        if (!outdatedMeasures().length)
            return true;
        toast(uiText('חלק מהתוצאות אינן מעודכנות. חשבו מחדש לפני ההורדה או ההדפסה.'), true);
        return false;
    }
    /** Compares results saved without a fingerprint against a fresh calculation. */
    function savedBasis(r, m) {
        try {
            const names = (indexes) => indexes.map((i) => A.mapping[i].name).sort().join('\n');
            if (!m || escText(m.name) !== r.name.trim() || m.rule !== r.rule ||
                names(m.items) !== [...r.items].sort().join('\n') ||
                names(m.reverse) !== [...r.reverse].sort().join('\n'))
                return unverifiedBasis;
            const ranges = new Map(m.reverse.map((i) => [i, r.reverseRanges ? scaleRange(A.mapping[i]) : [1, 5]]));
            if ([...ranges.values()].some((range) => !range))
                return unverifiedBasis;
            const same = measureScores(m, ranges).every((score, i) => {
                const saved = r.scores[i] ?? null;
                return score === null || saved === null ? score === saved : Math.abs(score - saved) < 1e-9;
            });
            return same ? measureBasis(m) : unverifiedBasis;
        }
        catch {
            return unverifiedBasis;
        }
    }
    /** Tests saved without a fingerprint are taken as matching the settings saved with them. */
    function stampSaved(entry, used) {
        if (!entry || entry.error || entry.basis)
            return entry || null;
        const names = [...A.mapping, ...(A.results || [])].map((v) => v.name), known = used.length > 0 && used.every((name) => names.filter((x) => x === name).length === 1);
        return stamped(entry, known ? used.map((name) => names.indexOf(name)) : names.map((_, i) => i));
    }
    const stampInference = (entry) => {
        const v = entry?.variables;
        return stampSaved(entry, v?.outcomes ? [v.group, ...v.outcomes] : [v?.x, v?.y]);
    };
    /** Each study keeps its own saved analysis of a file. */
    const savedForStudy = () => (S?.analyses || []).filter((x) => x.type === 'analysis_workbench_state' && x.fileId === A.savedFileId && x.paperId === A.paperId);
    /** A saved analysis of this file in this study that is not the one open now. */
    const unopenedAnalysis = () => savedForStudy().some((x) => x.id !== A.recordId);
    function keepUnopenedAnalysis() {
        if (!unopenedAnalysis())
            return false;
        A.saveStatus = uiText('לא נשמר: לקובץ הזה כבר יש ניתוח שמור אחר במחקר הזה. פתחו אותו כדי להמשיך ממנו, או מחקו אותו כדי לשמור ניתוח חדש.');
        updateSaveLabel();
        return true;
    }
    function analysisSavePayload() {
        return {
            paperId: A.paperId,
            fileId: A.savedFileId,
            sourceKey: A.sourceKey,
            mapping: A.mapping.map((m) => ({
                name: m.name,
                index: m.index,
                scale: m.scale,
                selected: m.selected,
                coding: m.coding,
                codingStatus: m.codingStatus,
                treat99Missing: m.treat99Missing,
                scaleMin: m.scaleMin ?? null,
                scaleMax: m.scaleMax ?? null,
            })),
            measures: A.measures,
            results: A.results && A.results.map((r, i) => ({ ...r, outdated: outdatedMeasure(i) })),
            outputConfig: A.outputConfig || {},
            outputTables: A.outputTables || null,
            inferentialConfig: A.inferentialConfig || {},
            inferentialResult: A.inferentialResult
                ? { ...A.inferentialResult, outdated: outdated(A.inferentialResult) }
                : null,
            inferentialHistory: A.inferentialHistory || [],
            reliabilityResults: A.reliabilityResults || [],
            paragraphs: A.paragraphs || {},
            paragraphBasis: A.paragraphBasis || {},
            resultView: A.resultView,
        };
    }
    let activeStage = 'source';
    let activeMeasure = 0;
    let variableQuery = '';
    const stages = [
        ['source', 'טעינת נתונים'],
        ['variables', 'מיפוי משתנים'],
        ['measures', 'ניתוח'],
        ['results', 'תוצאות'],
    ];
    function focusStage() {
        const heading = document.querySelector('#statistics-analysis-stage-heading, #statistics-analysis-workbench .analysis-panel-title h3, #analysis-source-title');
        if (heading) {
            heading.tabIndex = -1;
            heading.focus();
        }
    }
    function filterCodebook() {
        const search = variableQuery.trim().toLocaleLowerCase();
        let shown = 0;
        document.querySelectorAll('#analysis-variable-panel tbody tr').forEach((row) => {
            row.hidden = !row
                .querySelector('.spss-name')
                .textContent.toLocaleLowerCase()
                .includes(search);
            if (!row.hidden)
                shown++;
        });
        const empty = document.querySelector('#analysis-search-empty');
        if (empty)
            empty.hidden = shown !== 0;
    }
    let fileGeneration = 0;
    function clearLoadedAnalysis() {
        fileGeneration++;
        activeCsvRead = null;
        activeStage = 'source';
        activeMeasure = 0;
        variableQuery = '';
        A.file = null;
        A.name = '';
        A.text = '';
        A.sourceKey = '';
        A.savedFileId = '';
        A.recordId = '';
        A.rows = [];
        A.headers = [];
        A.duplicates = [];
        A.issues = [];
        A.irregularRows = [];
        A.mapping = [];
        A.measures = [];
        A.results = null;
        A.outputConfig = {};
        A.outputTables = null;
        A.inferentialConfig = {};
        A.inferentialResult = null;
        A.inferentialHistory = [];
        A.reliabilityResults = [];
        A.paragraphs = {};
        A.paragraphBasis = {};
        A.resultView = 'spss';
        A.error = '';
        A.saveStatus = '';
    }
    async function persistAnalysisNow() {
        clearTimeout(A.persistTimer);
        A.persistTimer = 0;
        if (!A.savedFileId || !A.paperId) {
            A.saveStatus = uiText('לא נשמר: בחרו מחקר וקובץ CSV שמור.');
            updateSaveLabel();
            return false;
        }
        if (keepUnopenedAnalysis())
            return false;
        // The server chooses the same id. From here on this record is the open one.
        A.recordId = savedForStudy()[0]?.id || `analysis-workbench-${A.savedFileId}-${A.paperId}`;
        const generation = fileGeneration;
        A.saveStatus = uiText('שומר את הגדרות המדדים והתוצאות…');
        updateSaveLabel();
        try {
            acceptSavedState(await queuedMutation('/api/analysis-workbench', analysisSavePayload()));
            if (generation !== fileGeneration)
                return true;
            A.saveStatus = uiText('✓ הניתוח נשמר באחסון הפרטי של האפליקציה');
            updateSaveLabel();
            return true;
        }
        catch (e) {
            if (generation !== fileGeneration)
                return false;
            A.saveStatus = uiText('שמירת הניתוח נכשלה: ') + e.message;
            updateSaveLabel();
            return false;
        }
    }
    function scheduleAnalysisSave() {
        if (!A.savedFileId || !A.paperId) {
            A.saveStatus = uiText('לא נשמר: בחרו מחקר וקובץ CSV שמור.');
            updateSaveLabel();
            return;
        }
        clearTimeout(A.persistTimer);
        A.persistTimer = 0;
        if (keepUnopenedAnalysis())
            return;
        A.saveStatus = uiText('שומר את הגדרות המדדים והתוצאות…');
        updateSaveLabel();
        A.persistTimer = setTimeout(() => persistAnalysisNow(), 700);
    }
    async function restoreAnalysisState(fileId, recordId) {
        A.savedFileId = fileId || '';
        A.recordId = '';
        if (!fileId)
            return;
        const record = (S?.analyses || []).find((x) => x.type === 'analysis_workbench_state' &&
            (!A.paperId || x.paperId === A.paperId) &&
            x.fileId === fileId &&
            x.sourceKey === A.sourceKey &&
            (!recordId || x.id === recordId));
        if (!record) {
            A.saveStatus = uiText('הקובץ נטען; לא נמצאה עדיין הגדרת ניתוח שמורה עבורו.');
            return;
        }
        activeStage = record.results?.length ? 'results' : record.measures?.length ? 'measures' : 'variables';
        A.recordId = record.id;
        A.paperId = record.paperId || A.paperId;
        (record.mapping || []).forEach((saved) => {
            const m = A.mapping[saved.index];
            if (m && m.name === saved.name)
                Object.assign(m, {
                    scale: saved.scale || m.scale,
                    selected: !!saved.selected,
                    coding: saved.coding ?? m.coding,
                    codingStatus: saved.codingStatus ?? m.codingStatus,
                    treat99Missing: !!saved.treat99Missing,
                    scaleMin: saved.scaleMin ?? null,
                    scaleMax: saved.scaleMax ?? null,
                });
        });
        A.measures = Array.isArray(record.measures) ? record.measures : [];
        A.results =
            Array.isArray(record.results) && record.results.length
                ? record.results.map((r, i) => ({
                    ...r,
                    basis: r.basis || savedBasis(r, A.measures[i]),
                    variance: Number.isFinite(r.variance) ? r.variance : sampleVariance(r.scores),
                }))
                : null;
        A.outputConfig = record.outputConfig || {};
        const tables = record.outputTables;
        A.outputTables = tables
            ? {
                ...tables,
                group: stampSaved(tables.group, [tables.group?.groupName, tables.group?.variableName]),
                correlation: stampSaved(tables.correlation, [tables.correlation?.xName, tables.correlation?.yName]),
            }
            : null;
        A.inferentialConfig = record.inferentialConfig || {};
        A.inferentialResult = stampInference(record.inferentialResult);
        A.inferentialHistory = (Array.isArray(record.inferentialHistory)
            ? record.inferentialHistory
            : record.inferentialResult
                ? [record.inferentialResult]
                : []).map((entry) => stampInference(entry));
        A.reliabilityResults = Array.isArray(record.reliabilityResults) ? record.reliabilityResults : [];
        A.paragraphs = record.paragraphs || {};
        A.paragraphBasis = { ...record.paragraphBasis };
        for (const key of Object.keys(A.paragraphs))
            A.paragraphBasis[key] ??= A.results?.[+key]?.basis || '';
        A.resultView = record.resultView || 'spss';
        A.saveStatus = uiText('✓ הגדרות המדדים והתוצאות הקודמות שוחזרו');
    }
    const parseCodedResponse = (raw) => {
        const match = String(raw ?? '')
            .trim()
            .match(/^(-?\d+)\s*(?:=|:)\s*(.+?)\s*$/);
        return match ? { code: Number(match[1]), raw: String(raw).trim() } : null;
    };
    function parseFile(name, bytes, restoring = false) {
        let hash = 2166136261;
        for (let i = 0; i < bytes.length; i++)
            hash = Math.imul(hash ^ bytes[i], 16777619);
        const sourceKey = `${name}:${bytes.length}:${hash >>> 0}`, sameSource = sourceKey === A.sourceKey, oldMapping = sameSource ? A.mapping : [], oldMeasures = sameSource ? A.measures : [], oldResults = sameSource ? A.results : null, oldOutputTables = sameSource ? A.outputTables : null, oldInferentialConfig = sameSource ? A.inferentialConfig : null, oldInferentialResult = sameSource ? A.inferentialResult : null, oldInferentialHistory = sameSource ? A.inferentialHistory : [], oldReliabilityResults = sameSource ? A.reliabilityResults : [], oldParagraphs = sameSource ? A.paragraphs : {}, oldParagraphBasis = sameSource ? A.paragraphBasis : {};
        let decoder = new TextDecoder('utf-8', { fatal: false }), text = decoder.decode(bytes), encoding = 'UTF-8';
        const bad = (text.match(/\uFFFD/g) || []).length;
        if (bad > Math.max(2, text.length * 0.002)) {
            try {
                const legacy = new TextDecoder('windows-1255').decode(bytes);
                if ((legacy.match(/\uFFFD/g) || []).length < bad) {
                    text = legacy;
                    encoding = 'Windows-1255 (זוהה לפי תווים פגומים)';
                }
            }
            catch { }
        }
        text = text.replace(/^\uFEFF/, '');
        const delimiter = guessDelimiter(text), { rows: parsed, rowNumbers } = csvParse(text, delimiter);
        if (parsed.length < 1)
            throw Error(uiText('לא נמצאה שורת כותרות או נתונים בקובץ.'));
        const headers = parsed[0].map((h, i) => String(h || '').trim() || `עמודה ${i + 1}`), duplicates = headers.filter((h, i) => headers.indexOf(h) !== i);
        // Compare lengths before padding hides them. A saved analysis reopens with a notice instead.
        const irregularRows = rowNumbers.filter((_, i) => parsed[i].length !== headers.length);
        if (!restoring)
            requireCsvApproval(irregularRows);
        const rows = parsed.slice(1).map((r) => headers.map((_, i) => r[i] ?? ''));
        const mapping = headers.map((name, i) => {
            const vals = rows.map((r) => escText(r[i])).filter(Boolean), nums = vals.map(nval), numeric = vals.length > 0 && nums.every(Number.isFinite), unique = [...new Set(vals)];
            const observedNums = numeric ? [...new Set(nums)].sort((a, b) => a - b) : [], coded = unique.map(parseCodedResponse), autoCoded = coded.length > 0 && coded.every(Boolean), codeLabels = new Map();
            if (autoCoded)
                coded.forEach((x) => codeLabels.set(x.code, [...(codeLabels.get(x.code) || []), x.raw]));
            const repeatedCodeLabels = autoCoded && [...codeLabels.values()].some((xs) => new Set(xs).size > 1), numericCoding = numeric && observedNums.length <= 10 ? observedNums.map((n) => `${n} = ${n}`).join('; ') : '', coding = autoCoded
                ? [...coded]
                    .sort((a, b) => a.code - b.code || a.raw.localeCompare(b.raw, 'he'))
                    .map((x) => `${x.code} = ${x.raw}`)
                    .join('; ')
                : numericCoding;
            const likelyOrdinal = autoCoded &&
                coded.every((x) => Number.isInteger(x.code) && x.code >= 1 && x.code <= 5) &&
                /(מסכים|מסכימ|לעיתים|תדירות|במידה|פיתוח מקצועי|דרכי הלמידה|היגדים)/i.test(name + ' ' + unique.join(' '));
            const likert = (numeric &&
                observedNums.length > 1 &&
                observedNums.every((v) => Number.isInteger(v) && v >= 1 && v <= 5) &&
                observedNums.some((v) => v === 1 || v === 2) &&
                observedNums.some((v) => v === 4 || v === 5)) ||
                likelyOrdinal;
            const idLike = /^(id|.*(?:מזהה|מספר|קוד|timestamp|חותמת זמן).*)$/i.test(name) ||
                (/^\d+$/.test(name) && unique.length === rows.length);
            const textLike = !numeric && unique.length > Math.max(12, rows.length * 0.45);
            const scale = idLike
                ? 'identifier'
                : textLike
                    ? 'text'
                    : numeric
                        ? observedNums.length <= 8
                            ? 'ordinal'
                            : 'scale'
                        : likelyOrdinal
                            ? 'ordinal'
                            : 'nominal';
            return {
                name,
                index: i,
                scale,
                idLike,
                textLike,
                likert,
                reverse: false,
                selected: false,
                coding,
                codingStatus: autoCoded
                    ? repeatedCodeLabels
                        ? 'review'
                        : 'automatic'
                    : numericCoding
                        ? 'numeric'
                        : '',
                treat99Missing: false,
                missing: rows.length - vals.length,
                examples: unique.slice(0, 5),
                range: numeric && observedNums.length ? `${observedNums[0]}–${observedNums.at(-1)}` : '',
                observedNums,
                values: vals,
            };
        });
        if (sameSource)
            mapping.forEach((m, i) => {
                const old = oldMapping[i];
                if (old?.name === m.name)
                    Object.assign(m, {
                        scale: old.scale,
                        selected: old.selected,
                        coding: old.coding,
                        codingStatus: old.codingStatus,
                        treat99Missing: old.treat99Missing,
                        scaleMin: old.scaleMin,
                        scaleMax: old.scaleMax,
                    });
            });
        if (!sameSource) {
            activeStage = 'source';
            activeMeasure = 0;
            variableQuery = '';
        }
        A.file = bytes;
        A.name = name;
        A.text = text;
        A.sourceKey = sourceKey;
        A.rows = rows;
        A.headers = headers;
        A.delimiter = delimiter;
        A.encoding = encoding;
        A.duplicates = duplicates;
        A.mapping = mapping;
        A.results = Array.isArray(oldResults)
            ? oldResults.map((r) => ({
                ...r,
                variance: Number.isFinite(r.variance) ? r.variance : sampleVariance(r.scores),
            }))
            : oldResults;
        A.measures = oldMeasures;
        A.outputTables = oldOutputTables;
        A.inferentialConfig = oldInferentialConfig || { method: 'pearson', x: '', y: '' };
        A.inferentialResult = oldInferentialResult || null;
        A.inferentialHistory = oldInferentialHistory;
        A.reliabilityResults = oldReliabilityResults;
        A.paragraphs = oldParagraphs;
        A.paragraphBasis = oldParagraphBasis;
        A.error = '';
        A.saveStatus = '';
        A.issues = [];
        if (duplicates.length)
            A.issues.push('כותרות כפולות: ' + [...new Set(duplicates)].join(', '));
        A.irregularRows = irregularRows;
        const potential99 = mapping.filter((m) => m.observedNums.includes(99)).map((m) => m.name);
        if (potential99.length)
            A.issues.push(`${uiText('הערך 99 נמצא ב־')}${potential99.join(', ')}${uiText('. הוא נשמר כערך רגיל; יש לאשר אם פירושו חסר לפני שימוש בו.')}`);
    }
    const variableRows = () => A.mapping.map((m, i) => ({ m, i })).filter(({ m }) => !A.showLikertOnly || m.likert);
    function existingCsvPicker(files, savedAnalyses) {
        const isSaved = (file) => savedAnalyses.some((record) => record.fileId === file.id), active = files.filter(isSaved), inactive = files.filter((file) => !isSaved(file));
        const activeRows = active
            .map((file) => {
            const saved = savedAnalyses.find((record) => record.fileId === file.id), savedAt = saved?.updated
                ? new Date(saved.updated).toLocaleString(document.documentElement.lang || 'he', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                })
                : '';
            return `<div class="analysis-existing-row"><button type="button" class="analysis-existing-file" data-existing-load="${escA(file.id)}"><b>${escA(file.name)}</b><small>${uiText('ניתוח שמור ·')} ${escA(savedAt)}</small></button><div class="analysis-existing-actions"><button type="button" data-existing-restore="${escA(saved.id)}" title="${uiText('שחזור ניתוח')}" aria-label="${escA(uiText('שחזור ניתוח'))}: ${escA(file.name)}" ${A.restorePending ? 'disabled' : ''}>↻</button><button type="button" class="analysis-archive-icon" data-existing-archive="${escA(file.id)}" title="${uiText('העברה לארכיון; ניתן לשחזר')}" aria-label="${escA(uiText('העברה לארכיון'))}: ${escA(file.name)}" ${A.restorePending ? 'disabled' : ''}>▤</button></div></div>`;
        })
            .join('');
        const inactiveRows = inactive
            .map((file) => `<div class="analysis-existing-row"><button type="button" class="analysis-existing-file" data-existing-load="${escA(file.id)}"><b>${escA(file.name)}</b><small>${uiText('אין שמירת ניתוח פעילה')}</small></button><div class="analysis-existing-actions"><button type="button" class="analysis-archive-icon" data-existing-archive="${escA(file.id)}" title="${uiText('העברה לארכיון; ניתן לשחזר')}" aria-label="${escA(uiText('העברה לארכיון'))}: ${escA(file.name)}" ${A.restorePending ? 'disabled' : ''}>▤</button></div></div>`)
            .join('');
        return `<div class="analysis-field analysis-existing-picker"><span>${uiText('CSV שכבר הועלה')}</span><button type="button" class="analysis-existing-toggle" id="analysis-existing-toggle" aria-expanded="${A.existingFilesOpen ? 'true' : 'false'}" aria-controls="analysis-existing-menu">${uiText('בחירת קובץ קיים ▾')}</button>${A.existingFilesOpen ? `<div class="analysis-existing-menu" id="analysis-existing-menu" role="region" aria-label="${uiText('קובצי CSV קיימים')}"><div class="analysis-existing-list">${activeRows || '<div class="analysis-no-saved-inline">' + uiText('אין קובצי CSV עם ניתוח שמור.') + '</div>'}</div>${inactive.length ? `<details class="analysis-inactive-files"><summary>${uiText('קבצים קודמים ללא ניתוח שמור (')}${inactive.length})</summary><div class="analysis-existing-list">${inactiveRows}</div><button type="button" class="analysis-archive-inactive" id="analysis-archive-inactive" ${A.restorePending ? 'disabled' : ''}>${uiText('העבר את כל הקבצים האלה לארכיון')}</button></details>` : ''}</div>` : ''}</div>`;
    }
    function savedAnalysisPicker(records, files) {
        const entries = records
            .map((record) => {
            const file = files.find((item) => item.id === record.fileId);
            const name = file?.name || record.fileName || uiText('קובץ המקור של הניתוח אינו זמין.');
            const study = A.paperId ? '' : S.papers.find((paper) => paper.id === record.paperId)?.title;
            const savedAt = record.updated &&
                new Date(record.updated).toLocaleString(document.documentElement.lang || 'he', {
                    dateStyle: 'short',
                    timeStyle: 'short',
                });
            return `<button type="button" class="statistics-studio-saved-record" data-existing-restore="${escA(record.id)}" ${file ? '' : 'disabled'}>
        <b dir="auto">${escA(name)}</b>${savedAt || study ? `<small>${escA([study, savedAt].filter(Boolean).join(' · '))}</small>` : ''}</button>`;
        })
            .join('');
        return `<details id="analysis-saved-picker" class="statistics-studio-saved">
      <summary class="statistics-studio-saved-action">${workspaceIcon('analyses')} ${uiText('ניתוח שמור')}</summary>
      <div class="statistics-studio-saved-menu">${entries || `<p>${uiText('אין ניתוחים שמורים.')}</p>`}</div>
    </details>`;
    }
    function renderSourceStage(papers, files, savedAnalyses) {
        const selectedPaper = papers.find((paper) => paper.id === A.paperId);
        const preview = A.name
            ? statisticsStudioPreview({
                headers: A.headers,
                rows: A.rows,
                observationCount: A.rows.length,
                variableCount: A.headers.length,
                missingCount: A.mapping.reduce((count, variable) => count + variable.missing, 0),
            })
            : '';
        const study = papers
            .map((paper) => `<option value="${escA(paper.id)}" ${paper.id === A.paperId ? 'selected' : ''}>${escA([paper.code, paper.title].filter(Boolean).join(' — '))}</option>`)
            .join('');
        const controls = `<h2 id="analysis-source-title">${uiText('טעינת נתונים')}</h2>
      <p>${uiText('טענו קובץ CSV כדי לבדוק את הנתונים, למפות משתנים ולבחור ניתוח.')}</p>
      <label class="statistics-studio-study">${uiText('מחקר משויך')}
        <select id="analysis-paper"><option value="">${uiText('בחרו מחקר')}</option>${study}</select></label>
      <label class="statistics-studio-file" for="analysis-upload">
        <input class="task-sr" id="analysis-upload" type="file" accept=".csv,text/csv" aria-label="${escA(uiText(A.name ? 'החלפת קובץ' : 'בחירת קובץ CSV'))}">
        ${workspaceIcon('files')}
        ${A.name
            ? `<span class="statistics-studio-filename" dir="auto">${escA(A.name)}</span>
          <span class="statistics-studio-file-action">${uiText('החלפת קובץ')}</span>`
            : `<span class="statistics-studio-primary">${uiText('בחירת קובץ CSV')}</span>`}
      </label>
      ${A.name ? `<button type="button" class="primary statistics-studio-primary" data-analysis-stage="variables" data-analysis-continue>${uiText('המשך למיפוי משתנים')}</button>` : ''}
      <div class="statistics-studio-source-actions">${existingCsvPicker(files, savedAnalyses)}
        <button id="statistics-helper-button" type="button" onclick="openAnalysisWizard()">${uiText('פתיחת עוזר לבחירת שיטה')}</button>
      </div>
      ${A.error ? `<p class="analysis-alert error" role="alert">${escA(uiText(A.error))}</p>` : ''}`;
        return (statisticsStudioHero(controls) +
            preview +
            (A.name
                ? `<div class="statistics-studio-source-footer">
      <div class="analysis-file-meta" aria-live="polite">
        <span dir="auto">${escA(A.name)}</span>
        ${selectedPaper ? `<span dir="auto">${escA(selectedPaper.title)}</span>` : ''}
        <span>${uiText('מפריד:')} ${A.delimiter === '\t' ? 'Tab' : escA(A.delimiter)}</span>
        <span>${uiText('קידוד:')} ${escA(A.encoding)}</span>
        <span class="analysis-save-status">${escA(A.saveStatus)}</span>
      </div>
    </div>`
                : ''));
    }
    function renderStageActions() {
        const reportActions = activeStage === 'results'
            ? `
      <button type="button" onclick="analysisJumpTo('analysis-article-context')">${uiText('התאמה למאמר')}</button>
      <button type="button" class="analysis-top-word-report" onclick="analysisDownloadWordReport()">${uiText('הפקת דוח מסכם ב־Word')}</button>`
            : '';
        return `<div class="statistics-studio-context-actions">
      <button id="statistics-helper-button" type="button" onclick="openAnalysisWizard()">${uiText('פתיחת עוזר לבחירת שיטה')}</button>${reportActions}
    </div>`;
    }
    function renderWaitingAnalysisStage() {
        const title = stages.find(([id]) => id === activeStage)[1];
        let target = 'source';
        let actionLabel = 'מעבר לטעינת נתונים';
        let message = 'טענו קובץ CSV כדי להמשיך לשלב הזה.';
        if (A.name && A.measures.length && activeStage === 'results') {
            target = 'measures';
            actionLabel = 'המשך לניתוח';
            message = 'חשבו מדד אחד לפחות כדי לראות את התוצאות כאן.';
        }
        else if (A.name) {
            target = 'variables';
            actionLabel = 'המשך למיפוי משתנים';
            message = 'בחרו משתנים בספר הקידוד והמשיכו להגדרת המדדים.';
        }
        const action = `<button type="button" class="primary statistics-studio-primary" data-analysis-stage="${target}">${uiText(actionLabel)}</button>`;
        return statisticsStudioEmptyStage('statistics-analysis-stage-heading', title, message, action);
    }
    function moveAnalysisStage(stage) {
        if (A.restorePending || !stages.some(([id]) => id === stage))
            return;
        activeStage = stage;
        A.existingFilesOpen = false;
        renderBody();
        focusStage();
    }
    function renderAnalysis() {
        const body = document.querySelector(view === 'statistics' ? '#statistics-analysis-workbench' : '#body');
        if (!body)
            return;
        body.inert = A.restorePending;
        const papers = S?.papers || [], files = (S?.files || []).filter((f) => (!A.paperId || f.paperId === A.paperId) && /\.csv$/i.test(f.name || '')), savedAnalyses = (S?.analyses || [])
            .filter((x) => x.type === 'analysis_workbench_state' && (!A.paperId || x.paperId === A.paperId))
            .sort((a, b) => String(b.updated || '').localeCompare(String(a.updated || '')));
        const navigation = activeStage === 'source' || activeStage === 'variables'
            ? statisticsStudioSteps(stages.slice(0, 2), activeStage, 'data-analysis-stage')
            : '';
        const renderStage = {
            source: () => renderSourceStage(papers, files, savedAnalyses),
            variables: A.name && renderVariables,
            measures: A.measures.length && renderMeasureBuilder,
            results: A.results?.length && renderResults,
        }[activeStage];
        body.innerHTML = `
      ${statisticsStudioHeader(savedAnalysisPicker(savedAnalyses, S?.files || []))}
      ${navigation}
      ${activeStage === 'source' || !renderStage ? '' : renderStageActions()}
      ${A.name ? irregularCsvNotice(A.irregularRows) : ''}
      ${activeStage === 'results' ? outdatedNotice() + fixedReverseNotice() : ''}
      ${renderStage ? renderStage() : renderWaitingAnalysisStage()}
      ${A.name ? '<button type="button" class="analysis-back-top" onclick="window.scrollTo({top:0,behavior:\'smooth\'})" aria-label="' + uiText('חזרה לראש המסך') + '">↑ <span>' + uiText('חזרה למעלה') + '</span></button><div class="analysis-scroll-rail" aria-label="' + uiText('סרגל גלילה לעמוד') + '"><div class="analysis-scroll-track" role="scrollbar" aria-label="' + uiText('גלילה אנכית') + '" aria-orientation="vertical" tabindex="0"><div class="analysis-scroll-thumb" aria-hidden="true"></div></div></div><button type="button" class="analysis-scroll-to-bottom" aria-label="' + uiText('גלילה לסוף העמוד') + '" title="' + uiText('גלילה לסוף העמוד') + '">↓</button>' : ''}<div class="analysis-footnote">${uiText('המערכת אינה מסיקה שערכי 99 הם חסרים. לא נוצרים ציונים או ניתוחים עד שתבחרו משתנים, תאשרו את הכללים ותלחצו על חישוב.')}</div>`;
        body.querySelectorAll('[data-analysis-stage]').forEach((button) => {
            button.onclick = () => moveAnalysisStage(button.dataset.analysisStage);
        });
        const search = body.querySelector('#analysis-variable-query');
        if (search) {
            search.oninput = () => {
                variableQuery = search.value;
                filterCodebook();
            };
            filterCodebook();
        }
        body.querySelectorAll('[data-measure-choice]').forEach((button) => (button.onclick = () => {
            activeMeasure = Number(button.dataset.measureChoice);
            renderBody();
            document.querySelector('[data-m-name]')?.focus();
        }));
        bindScrollRail();
        const existingToggle = document.querySelector('#analysis-existing-toggle');
        if (existingToggle)
            existingToggle.onclick = () => {
                A.existingFilesOpen = !A.existingFilesOpen;
                renderBody();
                requestAnimationFrame(positionExistingMenu);
            };
        const loadExistingFile = async (fileId) => {
            const file = files.find((item) => item.id === fileId);
            if (!file || (activeStudyId && file.paperId !== activeStudyId))
                return;
            const opened = fileGeneration;
            if (A.persistTimer && !(await persistAnalysisNow()))
                return toast(A.saveStatus, true);
            await mutationQueue.catch(() => { });
            if (opened !== fileGeneration || (activeStudyId && file.paperId !== activeStudyId))
                return;
            clearLoadedAnalysis();
            const generation = fileGeneration;
            try {
                A.existingFilesOpen = false;
                const selectedPaper = document.querySelector('#analysis-paper')?.value || file.paperId || '';
                A.paperId = selectedPaper;
                if (selectedPaper && !activeStudyId) {
                    selectInlineStudy(selectedPaper);
                    renderBody();
                }
                A.savedFileId = file.id;
                const response = await fetch('/api/file/' + encodeURIComponent(file.id), { cache: 'no-store' });
                if (!response.ok)
                    throw Error(uiText('לא ניתן לפתוח את הקובץ השמור.'));
                const bytes = new Uint8Array(await response.arrayBuffer());
                if (generation !== fileGeneration || A.paperId !== activeStudyId)
                    return;
                parseFile(file.name, bytes, unopenedAnalysis());
                // A file with a saved analysis opens with it, so later edits continue the saved work.
                await restoreAnalysisState(file.id);
                keepUnopenedAnalysis();
                renderBody();
            }
            catch (error) {
                if (generation !== fileGeneration || A.paperId !== activeStudyId)
                    return;
                A.error = error.message;
                renderBody();
            }
        };
        document
            .querySelectorAll('[data-existing-load]')
            .forEach((button) => (button.onclick = () => loadExistingFile(button.dataset.existingLoad)));
        document.querySelectorAll('[data-existing-restore]').forEach((button) => (button.onclick = (event) => {
            event.stopPropagation();
            const id = button.dataset.existingRestore;
            if (id)
                window.analysisRestoreRecord(id);
        }));
        const archiveCsvFiles = async (fileIds) => {
            const ids = new Set(fileIds || []), toArchive = files.filter((file) => ids.has(file.id));
            if (!toArchive.length || A.restorePending)
                return;
            const list = toArchive.map((file) => '• ' + file.name).join('\n');
            if (!confirm(`${uiText('להעביר לארכיון')} ${toArchive.length === 1 ? uiText('את קובץ ה־CSV הזה') : 'את ' + toArchive.length + ' קובצי ה־CSV האלה'}?\n\n${list}\n\nהקבצים יופיעו ב״שמירה וגיבוי״ → ״סל מחזור לקבצים״, ומשם אפשר לשחזר אותם.`))
                return;
            A.restorePending = true;
            A.existingFilesOpen = false;
            renderBody();
            let moved = 0;
            try {
                for (const file of toArchive) {
                    await workspaceMutation({ action: 'delete-file', fileId: file.id });
                    moved++;
                }
                toast(toArchive.length === 1
                    ? uiText('קובץ ה־CSV הועבר לארכיון. אפשר לשחזר אותו מסל המחזור.')
                    : `${moved} ${uiText('קובצי CSV הועברו לארכיון. אפשר לשחזר אותם מסל המחזור.')}`);
            }
            catch (error) {
                toast(`${moved} ${uiText('קבצים הועברו לארכיון; העברת היתר נכשלה:')} ${error.message}`, true);
            }
            finally {
                A.restorePending = false;
                A.existingFilesOpen = false;
                renderBody();
            }
        };
        document.querySelectorAll('[data-existing-archive]').forEach((button) => (button.onclick = (event) => {
            event.stopPropagation();
            archiveCsvFiles([button.dataset.existingArchive]);
        }));
        const archiveInactive = document.querySelector('#analysis-archive-inactive');
        if (archiveInactive)
            archiveInactive.onclick = (event) => {
                event.stopPropagation();
                const inactive = files.filter((file) => !savedAnalyses.some((record) => record.fileId === file.id));
                archiveCsvFiles(inactive.map((file) => file.id));
            };
        if (A.existingFilesOpen)
            requestAnimationFrame(positionExistingMenu);
        if (!existingFileMenuEventsBound) {
            document.addEventListener('click', (event) => {
                if (A.existingFilesOpen && !event.target.closest('.analysis-existing-picker')) {
                    A.existingFilesOpen = false;
                    renderBody();
                }
            });
            document.addEventListener('keydown', (event) => {
                if (event.key === 'Escape' && A.existingFilesOpen) {
                    A.existingFilesOpen = false;
                    renderBody();
                }
            });
            document.addEventListener('scroll', (event) => {
                if (A.existingFilesOpen && !event.target.closest?.('#analysis-existing-menu')) {
                    A.existingFilesOpen = false;
                    renderBody();
                }
            }, true);
            window.addEventListener('resize', () => {
                if (A.existingFilesOpen)
                    requestAnimationFrame(positionExistingMenu);
            });
            existingFileMenuEventsBound = true;
        }
        const paper = document.querySelector('#analysis-paper');
        if (paper)
            paper.onchange = () => {
                go('statistics', paper.value);
            };
        const up = document.querySelector('#analysis-upload');
        if (up)
            up.onchange = (e) => {
                A.paperId = document.querySelector('#analysis-paper')?.value || '';
                const f = e.target.files?.[0];
                if (f)
                    readFile(f);
            };
        const drop = document.querySelector('.statistics-studio-file');
        if (drop) {
            drop.ondragover = (e) => {
                e.preventDefault();
                drop.classList.add('dragging');
            };
            drop.ondragleave = () => drop.classList.remove('dragging');
            drop.ondrop = (e) => {
                e.preventDefault();
                drop.classList.remove('dragging');
                const f = e.dataTransfer.files?.[0];
                if (f)
                    readFile(f);
            };
        }
        document.querySelectorAll('[data-analysis-scale]').forEach((el) => (el.onchange = () => {
            A.mapping[Number(el.dataset.analysisScale)].scale = el.value;
            A.reliabilityResults = [];
            scheduleAnalysisSave();
        }));
        document.querySelectorAll('[data-analysis-select]').forEach((el) => (el.onchange = () => {
            const y = window.scrollY, table = el.closest('.analysis-spss-scroll'), tableY = table?.scrollTop;
            A.mapping[Number(el.dataset.analysisSelect)].selected = el.checked;
            const count = document.querySelector('.analysis-variable-panel .analysis-spss-footer span:last-child');
            if (count)
                count.textContent = A.mapping.filter((m) => m.selected).length + ' ' + uiText('משתנים נבחרו');
            scheduleAnalysisSave();
            requestAnimationFrame(() => {
                window.scrollTo({ top: y, behavior: 'instant' });
                if (table && table.isConnected)
                    table.scrollTop = tableY;
            });
        }));
        document.querySelectorAll('[data-analysis-coding]').forEach((el) => (el.oninput = () => {
            const m = A.mapping[Number(el.dataset.analysisCoding)];
            m.coding = el.value;
            m.codingStatus = el.value.trim() ? 'manual' : '';
            A.reliabilityResults = [];
            const note = el.parentElement.querySelector('small');
            if (note)
                note.textContent = m.codingStatus
                    ? uiText('קידוד ידני; ודאו התאמה לערכים בקובץ')
                    : uiText('פירוש ערכים לפי השאלון');
            scheduleAnalysisSave();
        }));
        document.querySelectorAll('[data-analysis-99]').forEach((el) => (el.onchange = () => {
            // dataset keeps a hyphen that comes before a digit.
            A.mapping[Number(el.dataset['analysis-99'])].treat99Missing = el.checked;
            A.reliabilityResults = [];
            scheduleAnalysisSave();
        }));
        const only = document.querySelector('#analysis-only-likert');
        if (only)
            only.onchange = () => {
                A.showLikertOnly = only.checked;
                renderBody();
            };
        // Loading the analysis section must stay neutral. Restoration happens only
        // when the researcher selects a saved record or a file that has one.
    }
    let activeCsvRead;
    async function readFile(file) {
        if (file.size > 20 * 1024 * 1024) {
            A.error = uiText('לניתוח CSV מקומי ניתן לבחור קובץ עד 20MB.');
            renderBody();
            return;
        }
        const selectedPaper = document.querySelector('#analysis-paper')?.value || A.paperId;
        if (A.persistTimer)
            void persistAnalysisNow();
        clearLoadedAnalysis();
        A.paperId = selectedPaper;
        activeCsvRead = file;
        try {
            const bytes = new Uint8Array(await file.arrayBuffer());
            if (activeCsvRead !== file)
                return;
            parseFile(file.name, bytes);
            A.saveStatus = uiText('שומר את קובץ המקור באזור קבצים וגרסאות…');
            renderBody();
            const saved = await uploadStatisticsFile(file, selectedPaper);
            if (activeCsvRead !== file || A.file !== bytes || A.paperId !== selectedPaper)
                return;
            A.savedFileId = saved.id;
            A.saveStatus =
                uiText('✓ קובץ המקור נשמר באזור קבצים וגרסאות') +
                    (saved.paperId ? uiText(' ומשויך למחקר הנבחר') : '') +
                    uiText(' · לשחזור מדדים, בחרו ניתוח בתפריט „ניתוחים שמורים”');
            renderBody();
        }
        catch (error) {
            if (activeCsvRead !== file)
                return;
            if (A.name)
                A.saveStatus = uiText('הקובץ נשאר לניתוח בחלון זה; שמירת המקור נכשלה: ') + error.message;
            else
                A.error = error.message;
            renderBody();
        }
    }
    function renderVariables() {
        const list = variableRows(), widthOf = (m) => Math.max(m.name.length, ...m.examples.map((v) => v.length), 1), decimalsOf = (m) => Math.max(0, ...m.examples.map((v) => {
            const s = String(v), at = s.indexOf('.');
            return at < 0 ? 0 : s.length - at - 1;
        }));
        return `<section id="analysis-variable-panel" class="analysis-panel analysis-variable-panel"><div class="analysis-panel-title"><div><span class="analysis-step">${uiText('שלב 2')}</span><h3>${uiText('ספר הקידוד')}</h3></div><label class="analysis-toggle"><input id="analysis-only-likert" type="checkbox" ${A.showLikertOnly ? 'checked' : ''}> ${uiText('הצג רק פריטי 1–5 אפשריים')}</label></div><p class="analysis-help">${uiText('תצוגת הגדרת משתנים בסגנון SPSS. הסיווג הוא הצעה בלבד; אמתו את סוג המדידה והקידוד מול השאלון.')}</p><div class="analysis-spss-strip"><label class="analysis-codebook-search">${uiText('חיפוש משתנה')}<input type="search" id="analysis-variable-query" value="${escA(variableQuery)}" dir="auto"></label><span class="analysis-spss-count">${A.mapping.length} ${uiText('משתנים ·')} ${A.rows.length} ${uiText('מקרים')}</span><button type="button" class="analysis-clear-selection" onclick="analysisClearVariableSelection()">${uiText('בטל סימון לכל המשתנים')}</button></div><div class="analysis-table-scroll analysis-spss-scroll"><table class="analysis-vars analysis-spss"><colgroup><col class="sp-col-row"><col class="sp-col-name"><col class="sp-col-type"><col class="sp-col-width"><col class="sp-col-decimals"><col class="sp-col-values"><col class="sp-col-missing"><col class="sp-col-measure"><col class="sp-col-coding"><col class="sp-col-role"><col class="sp-col-select"></colgroup><thead><tr><th class="spss-row-number">#</th><th>${uiText('שם')}</th><th>${uiText('סוג')}</th><th>${uiText('רוחב')}</th><th>${uiText('ספרות')}</th><th>${uiText('ערכים שנצפו')}</th><th>${uiText('חסרים')}</th><th>${uiText('מדידה')}</th><th>${uiText('קידוד מפורש / ערכים')}</th><th>${uiText('תפקיד')}</th><th>${uiText('בחירה')}</th></tr></thead><tbody>${list.map(({ m, i }) => `<tr><th class="spss-row-number">${String(i + 1).padStart(2, '0')}</th><td class="spss-name" title="${escA(m.name)}"><code>${escA(m.name)}</code></td><td>${m.observedNums.length ? uiText('מספרי') : uiText('מחרוזת')}</td><td>${widthOf(m)}</td><td>${decimalsOf(m)}</td><td class="spss-values">${escA(m.examples.join(' · ') || '—')}${m.range ? `<small>${uiText('טווח:')} ${escA(m.range)}</small>` : ''}${m.likert ? '<span class="analysis-chip likert">' + uiText('1–5 אפשרי') + '</span>' : ''}</td><td>${m.missing}${m.observedNums.includes(99) ? `<label class="analysis-spss-missing"><input type="checkbox" data-analysis-99="${i}" ${m.treat99Missing ? 'checked' : ''}> ${uiText('99 חסר')}</label>` : ''}</td><td><select data-analysis-scale="${i}" aria-label="${escA(uiText('סוג מדידה'))}: ${escA(m.name)}"><option value="nominal" ${m.scale === 'nominal' ? 'selected' : ''}>${uiText('שמי')}</option><option value="ordinal" ${m.scale === 'ordinal' ? 'selected' : ''}>${uiText('סדרי')}</option><option value="scale" ${m.scale === 'scale' ? 'selected' : ''}>${uiText('סקאלרי')}</option><option value="text" ${m.scale === 'text' ? 'selected' : ''}>${uiText('טקסט פתוח')}</option><option value="identifier" ${m.scale === 'identifier' ? 'selected' : ''}>${uiText('מזהה')}</option></select></td><td class="spss-coding"><input data-analysis-coding="${i}" aria-label="${escA(uiText('קידוד מפורש'))}: ${escA(m.name)}" title="${escA(m.coding)}" value="${escA(m.coding)}" placeholder="1=…; 2=…; 3=…"><small>${m.codingStatus === 'review' ? uiText('זוהה אוטומטית; אותו קוד מופיע בכמה תוויות — בדקו מול הקובץ') : m.codingStatus === 'automatic' ? uiText('קידוד זוהה אוטומטית מתוך הקובץ; אמתו מול השאלון') : m.codingStatus === 'manual' ? uiText('קידוד ידני; ודאו התאמה לערכים בקובץ') : m.codingStatus === 'numeric' ? uiText('ערכים מספריים; אין תוויות בקובץ') : uiText('פירוש ערכים לפי השאלון')}</small></td><td>${m.idLike ? '<span class="analysis-chip id">' + uiText('מזהה') + '</span>' : ''}${m.textLike ? '<span class="analysis-chip text">' + uiText('טקסט') + '</span>' : ''}${!m.idLike && !m.textLike ? '<span class="analysis-chip">' + uiText('קלט') + '</span>' : ''}</td><td><input type="checkbox" data-analysis-select="${i}" aria-label="${escA(uiText('בחירה'))}: ${escA(m.name)}" ${m.selected ? 'checked' : ''}></td></tr>`).join('')}</tbody></table></div><p hidden id="analysis-search-empty" role="status">${uiText('לא נמצאו משתנים מתאימים')}</p><div class="analysis-spss-footer"><span>מקרים = שורות הנתונים · מדידה וסוג ניתנים לשינוי בתאים</span><span>${A.mapping.filter((m) => m.selected).length} ${uiText('משתנים נבחרו')}</span></div><div class="analysis-actions"><span>${uiText('בחרו שורות ליצירת מדדים')}</span><button type="button" class="primary" onclick="analysisContinue()">${uiText('שמירת המיפוי והמשך לבחירת מדדים ←')}</button></div><div class="analysis-stop-note">${uiText('החישוב עצמו יתחיל רק לאחר אישור מפורש של כל כלל ולחיצה על „אשר וחשב”.')}</div></section>`;
    }
    window.analysisClearVariableSelection = () => {
        const y = window.scrollY, table = document.querySelector('.analysis-variable-panel .analysis-spss-scroll'), tableY = table?.scrollTop;
        A.mapping.forEach((m) => (m.selected = false));
        scheduleAnalysisSave();
        renderBody();
        requestAnimationFrame(() => {
            window.scrollTo({ top: y, behavior: 'instant' });
            const current = document.querySelector('.analysis-variable-panel .analysis-spss-scroll');
            if (current)
                current.scrollTop = tableY || 0;
        });
    };
    const newMeasure = (items = []) => ({
        name: '',
        items: [...items],
        rule: 'mean',
        reverse: [],
        missing: 'complete',
        minimum: Math.max(1, items.length),
        stats: ['valid', 'missing', 'mean', 'median', 'sd', 'variance', 'min', 'max', 'range'],
    });
    window.analysisContinue = () => {
        if (!A.name)
            return;
        A.paperId = document.querySelector('#analysis-paper')?.value || A.paperId;
        if (!A.paperId) {
            activeStage = 'source';
            renderBody();
            document.querySelector('#analysis-paper')?.focus();
            toast(uiText('בחרו את המחקר כדי שאפשר יהיה להתאים את התוצאות לתוכן ולשאלות המחקר.'), true);
            return;
        }
        const selected = A.mapping.filter((m) => m.selected).map((m) => m.index);
        if (!selected.length) {
            toast(uiText('בחרו לפחות משתנה אחד לפני המעבר להגדרת מדד.'), true);
            return;
        }
        const last = A.measures.at(-1), sameItems = last && last.items.length === selected.length && last.items.every((x, i) => x === selected[i]);
        if (!last || (!sameItems && last.name.trim()) || (!sameItems && !last.items.length))
            A.measures.push(newMeasure(selected));
        else if (!last.name.trim() && !sameItems) {
            last.items = selected;
            last.minimum = Math.max(1, selected.length);
        }
        activeStage = 'measures';
        activeMeasure = A.measures.length - 1;
        scheduleAnalysisSave();
        renderBody();
        focusStage();
    };
    function measureChoices() {
        return ('<div class="analysis-measure-list" role="group" aria-label="' +
            uiText('מדדים מורכבים') +
            '">' +
            A.measures
                .map((measure, index) => '<button type="button" data-measure-choice="' +
                index +
                '"' +
                (index === activeMeasure ? ' aria-current="true"' : '') +
                '><bdi>' +
                escA(measure.name || uiText('מדד') + ' ' + (index + 1)) +
                '</bdi></button>')
                .join('') +
            '</div>');
    }
    // Suggested from the file only. A code nobody chose is absent, so the researcher must confirm.
    function suggestedScale(item) {
        const codes = (item.coding || '')
            .split(/[;\n]/)
            .map((x) => x.match(/^\s*(-?\d+)\s*[=:]/)?.[1])
            .filter(Boolean)
            .map(Number)
            .concat(item.observedNums)
            .filter((n) => !(item.treat99Missing && n === 99));
        return codes.length ? [Math.min(...codes), Math.max(...codes)] : ['', ''];
    }
    function reverseScaleFields(index) {
        const item = A.mapping[index], suggested = suggestedScale(item);
        return `<span class="analysis-reverse-scale">${[
            ['scaleMin', 'מינימום הסולם'],
            ['scaleMax', 'מקסימום הסולם'],
        ]
            .map(([key, label], i) => `<input type="number" step="any" data-m-scale="${index}:${key}" value="${escA(item[key] ?? '')}" placeholder="${suggested[i]}" aria-label="${escA(uiText(label))}: ${escA(item.name)}">`)
            .join('<span aria-hidden="true">–</span>')}</span>`;
    }
    function renderMeasureBuilder() {
        const vars = A.mapping;
        activeMeasure = Math.min(activeMeasure, A.measures.length - 1);
        return `<section id="analysis-measure-panel" class="analysis-panel analysis-measure-panel"><div class="analysis-panel-title"><div><span class="analysis-step">${uiText('שלב 3')}</span><h3>${uiText('מדדים מורכבים')}</h3></div><button type="button" class="primary" onclick="analysisAddMeasure()">${uiText('＋ מדד נוסף')}</button></div><p class="analysis-help">${uiText('בחרו את פריטי המדד בשורות הטבלה. אפשר לסמן כמה פריטים יחד ולהגדיר לכל אחד היפוך במידת הצורך. הוספת מדד אינה מוחקת מדדים קודמים; לאחר שסיימתם להגדיר את כולם לחצו „אשר וחשב” כדי לראות את כל התוצאות יחד.')}</p><div class="analysis-measure-layout">${measureChoices()}${A.measures
            .map((m, mi) => mi !== activeMeasure
            ? ''
            : `<article class="analysis-measure"><div class="analysis-measure-heading"><span class="analysis-measure-number">${uiText('מדד')} ${String(mi + 1).padStart(2, '0')}</span><label class="analysis-field">${uiText('שם המדד')}<input data-m-name="${mi}" value="${escA(m.name)}" placeholder="${uiText('למשל: עמדות כלפי הוראה')}"></label></div><div class="analysis-measure-toolbar"><b>${m.items.length} ${uiText('פריטים נבחרו')}</b><button type="button" onclick="analysisSelectMeasureItems(${mi},'likert')">${uiText('בחר פריטי 1–5 אפשריים')}</button><button type="button" onclick="analysisSelectMeasureItems(${mi},'clear')">${uiText('נקה בחירה')}</button></div><div class="analysis-table-scroll analysis-spss-scroll"><table class="analysis-vars analysis-spss analysis-measure-table"><colgroup><col class="measure-col-row"><col class="measure-col-check"><col class="measure-col-name"><col class="measure-col-scale"><col class="measure-col-values"><col class="measure-col-reverse"></colgroup><thead><tr><th class="spss-row-number">#</th><th>${uiText('לכלול')}</th><th>${uiText('שם משתנה')}</th><th>${uiText('סוג מדידה')}</th><th>${uiText('ערכים / טווח')}</th><th>${uiText('היפוך וטווח הסולם')}</th></tr></thead><tbody>${vars.map((v) => `<tr><th class="spss-row-number">${String(v.index + 1).padStart(2, '0')}</th><td><input type="checkbox" data-m-item="${mi}:${v.index}" aria-label="${escA(uiText('כלול'))}: ${escA(v.name)}" ${m.items.includes(v.index) ? 'checked' : ''}></td><td class="spss-name" title="${escA(v.name)}"><code>${escA(v.name)}</code></td><td>${uiText({ nominal: 'שמי', ordinal: 'סדרי', scale: 'סקאלרי', text: 'טקסט פתוח', identifier: 'מזהה' }[v.scale] || 'טרם סווג')}</td><td class="spss-values">${escA(v.examples.join(' · ') || '—')}${v.range ? `<small>${escA(v.range)}</small>` : ''}</td><td><input type="checkbox" data-m-reverse-item="${mi}:${v.index}" aria-label="${escA(uiText('היפוך'))}: ${escA(v.name)}" ${m.reverse.includes(v.index) ? 'checked' : ''} ${!m.items.includes(v.index) || v.scale !== 'ordinal' ? 'disabled' : ''}>${m.reverse.includes(v.index) ? reverseScaleFields(v.index) : ''}</td></tr>`).join('')}</tbody></table></div>${m.reverse.length ? `<p class="analysis-help">${uiText('לכל פריט הפוך הזינו את הערך הנמוך והגבוה ביותר בסולם השאלון, גם אם איש לא בחר בהם.')}${m.reverse.length > 1 ? ` <button type="button" data-m-scale-all="${mi}">${uiText('החלת הטווח הראשון על כל הפריטים ההפוכים')}</button>` : ''}</p>` : ''}<div class="analysis-config-grid"><label class="analysis-field">${uiText('כלל ציון')}<select data-m-rule="${mi}"><option value="mean" ${m.rule === 'mean' ? 'selected' : ''}>${uiText('ממוצע הפריטים')}</option><option value="sum" ${m.rule === 'sum' ? 'selected' : ''}>${uiText('סכום הפריטים')}</option></select></label><label class="analysis-field">${uiText('טיפול בחסרים')}<select data-m-missing="${mi}"><option value="complete" ${m.missing === 'complete' ? 'selected' : ''}>${uiText('רק תשובות מלאות')}</option><option value="minimum" ${m.missing === 'minimum' ? 'selected' : ''}>${uiText('מספר מינימלי של תשובות')}</option></select></label><label class="analysis-field">${uiText('מינימום תשובות תקפות')}<input type="number" min="1" max="${Math.max(1, m.items.length)}" data-m-min="${mi}" value="${escA(m.minimum || m.items.length)}"></label></div><fieldset class="analysis-stat-picks"><legend>${uiText('סטטיסטיקות לתצוגה')}</legend>${[
                ['valid', 'ציונים תקפים'],
                ['missing', 'ציונים חסרים'],
                ['mean', 'ממוצע'],
                ['median', 'חציון'],
                ['sd', 'סטיית תקן מדגמית'],
                ['variance', 'שונות מדגמית'],
                ['min', 'מינימום'],
                ['max', 'מקסימום'],
                ['range', 'טווח'],
                ['q1', 'רבעון ראשון'],
                ['q3', 'רבעון שלישי'],
            ]
                .map(([k, l]) => `<label><input type="checkbox" data-m-stat="${mi}:${k}" ${m.stats.includes(k) ? 'checked' : ''}>${uiText(l)}</label>`)
                .join('')}</fieldset></article>`)
            .join('')}</div><div class="analysis-actions"><button type="button" class="primary" onclick="analysisCalculate()">${uiText('אשר וחשב את המדדים')}</button></div><p class="analysis-stop-note">${uiText('עד הלחיצה על הכפתור לא מתבצע חישוב. הקובץ המקורי אינו נערך.')}</p></section>`;
    }
    window.analysisAddMeasure = () => {
        const selected = A.mapping.filter((m) => m.selected).map((m) => m.index);
        A.measures.push(newMeasure(selected));
        activeMeasure = A.measures.length - 1;
        A.reliabilityResults = [];
        scheduleAnalysisSave();
        renderBody();
        document.querySelector('[data-m-name]')?.focus();
    };
    window.analysisSelectMeasureItems = (mi, mode) => {
        const m = A.measures[mi];
        if (!m)
            return;
        m.items = mode === 'clear' ? [] : A.mapping.filter((v) => v.likert).map((v) => v.index);
        m.reverse = m.reverse.filter((i) => m.items.includes(i));
        m.minimum = Math.min(m.minimum || m.items.length, m.items.length || 1);
        A.reliabilityResults = [];
        scheduleAnalysisSave();
        renderBody();
    };
    function bindMeasureControls() {
        document.querySelectorAll('[data-m-name]').forEach((e) => (e.oninput = () => {
            A.measures[+e.dataset.mName].name = e.value;
            const label = document.querySelector('[data-measure-choice][aria-current] bdi');
            if (label)
                label.textContent = e.value || uiText('מדד') + ' ' + (+e.dataset.mName + 1);
            A.reliabilityResults = [];
            scheduleAnalysisSave();
        }));
        document.querySelectorAll('[data-m-items]').forEach((e) => (e.onchange = () => {
            const mi = +e.dataset.mItems, txt = e.value.trim(), tokens = txt.split(/[,;\s]+/).filter(Boolean);
            let out = [];
            for (const token of tokens) {
                let range = token.match(/^(.+?)(\d+)[–-](?:\1)?(\d+)$/);
                if (range) {
                    const a = +range[2], b = +range[3];
                    for (let n = Math.min(a, b); n <= Math.max(a, b); n++) {
                        const i = A.mapping.findIndex((v) => v.name === range[1] + n);
                        if (i >= 0)
                            out.push(i);
                    }
                }
                else {
                    let i = A.mapping.findIndex((v) => v.name === token);
                    if (i < 0 && /^\d+$/.test(token))
                        i = +token - 1;
                    if (i >= 0 && i < A.mapping.length)
                        out.push(i);
                }
            }
            A.measures[mi].items = [...new Set(out)];
            A.reliabilityResults = [];
            scheduleAnalysisSave();
            renderBody();
        }));
        document.querySelectorAll('[data-m-item]').forEach((e) => (e.onchange = () => {
            const [mi, i] = e.dataset.mItem.split(':').map(Number), m = A.measures[mi];
            m.items = e.checked ? [...new Set([...m.items, i])] : m.items.filter((x) => x !== i);
            m.reverse = m.reverse.filter((x) => m.items.includes(x));
            m.minimum = Math.min(m.minimum || m.items.length, m.items.length || 1);
            A.reliabilityResults = [];
            scheduleAnalysisSave();
            renderBody();
        }));
        document.querySelectorAll('[data-m-reverse-item]').forEach((e) => (e.onchange = () => {
            const [mi, i] = e.dataset.mReverseItem.split(':').map(Number), m = A.measures[mi];
            m.reverse = e.checked ? [...new Set([...m.reverse, i])] : m.reverse.filter((x) => x !== i);
            A.reliabilityResults = [];
            scheduleAnalysisSave();
            renderBody();
        }));
        document.querySelectorAll('[data-m-scale]').forEach((e) => (e.onchange = () => {
            const [i, key] = e.dataset.mScale.split(':');
            A.mapping[+i][key] = nval(e.value);
            A.reliabilityResults = [];
            scheduleAnalysisSave();
        }));
        document.querySelectorAll('[data-m-scale-all]').forEach((e) => (e.onclick = () => {
            const items = A.measures[+e.dataset.mScaleAll].reverse.map((i) => A.mapping[i]), range = items.map(scaleRange).find(Boolean);
            if (!range)
                return toast(uiText('הזינו תחילה טווח תקין לאחד הפריטים ההפוכים.'), true);
            for (const item of items)
                [item.scaleMin, item.scaleMax] = range;
            A.reliabilityResults = [];
            scheduleAnalysisSave();
            renderBody();
        }));
        document.querySelectorAll('[data-m-rule]').forEach((e) => (e.onchange = () => {
            A.measures[+e.dataset.mRule].rule = e.value;
            scheduleAnalysisSave();
        }));
        document.querySelectorAll('[data-m-missing]').forEach((e) => (e.onchange = () => {
            A.measures[+e.dataset.mMissing].missing = e.value;
            scheduleAnalysisSave();
        }));
        document.querySelectorAll('[data-m-min]').forEach((e) => (e.onchange = () => {
            A.measures[+e.dataset.mMin].minimum = Math.max(1, +e.value);
            scheduleAnalysisSave();
        }));
        document.querySelectorAll('[data-m-reverse]').forEach((e) => (e.onchange = () => {
            A.measures[+e.dataset.mReverse].reverse = [...e.selectedOptions].map((x) => +x.value);
            A.reliabilityResults = [];
            scheduleAnalysisSave();
        }));
        document.querySelectorAll('[data-m-stat]').forEach((e) => (e.onchange = () => {
            const [mi, k] = e.dataset.mStat.split(':'), m = A.measures[+mi];
            m.stats = e.checked ? [...new Set([...m.stats, k])] : m.stats.filter((x) => x !== k);
            scheduleAnalysisSave();
        }));
    }
    const medianSorted = (a) => {
        const n = a.length;
        return n % 2 ? a[(n - 1) / 2] : (a[n / 2 - 1] + a[n / 2]) / 2;
    }, quantile = (a, p) => {
        if (!a.length)
            return null;
        const pos = (a.length - 1) * p, lo = Math.floor(pos), hi = Math.ceil(pos);
        return a[lo] + (a[hi] - a[lo]) * (pos - lo);
    };
    function mappedValue(raw, m) {
        const text = escText(raw);
        if (!text)
            return null;
        if (m.treat99Missing && text === '99')
            return null;
        const direct = nval(text);
        if (direct !== null) {
            if (m.scale === 'ordinal' && !m.coding.trim())
                throw Error(`${uiText('יש להזין ולאשר קידוד מפורש לפריט הסדרי „')}${m.name}${uiText('” לפי השאלון.')}`);
            return direct;
        }
        const pairs = (m.coding || '')
            .split(/[;\n]/)
            .map((x) => x.match(/^\s*(-?\d+)\s*[=:]\s*(.*?)\s*$/))
            .filter(Boolean);
        const found = pairs.find((x) => x[2] === text);
        if (found)
            return +found[1];
        throw Error(`${uiText('הערך „')}${text}${uiText('” במשתנה „')}${m.name}${uiText('” אינו מספר ואינו מופיע בקידוד המפורש.')}`);
    }
    function scaleRange(item) {
        const { scaleMin: low, scaleMax: high } = item;
        return Number.isFinite(low) && Number.isFinite(high) && low < high ? [low, high] : null;
    }
    // Reverse scoring needs the questionnaire's own limits, and every answer must fit them.
    function reverseRange(index) {
        const item = A.mapping[index], range = scaleRange(item);
        if (!range)
            throw Error(uiFormat('הזינו מינימום ומקסימום של הסולם לפריט ההפוך {item}.', { item: item.name }));
        for (const row of A.rows) {
            const value = mappedValue(row[index], item);
            if (value !== null && (value < range[0] || value > range[1]))
                throw Error(uiFormat('הערך {value} בפריט ההפוך {item} נמצא מחוץ לסולם {range}.', {
                    value,
                    item: item.name,
                    range: range.join('–'),
                }));
        }
        return range;
    }
    const reversed = (value, [low, high]) => low + high - value;
    // Results saved before the scale was recorded were computed as 6 minus the value.
    const savedReverseRange = (r, position) => r.reverseRanges?.[position] ?? [1, 5];
    /** Column positions of a result's items. Names alone cannot tell apart columns that share one. */
    function resultColumns(r) {
        const measure = A.measures[A.results?.indexOf(r) ?? -1];
        const locate = (names, ...known) => known.find((c) => c?.length === names.length && c.every((i, k) => A.mapping[i]?.name === names[k])) ??
            names.map((name) => A.mapping.findIndex((m) => m.name === name));
        return {
            items: locate(r.items, r.itemColumns, measure?.items),
            reverse: locate(r.reverse, r.reverseColumns, measure?.reverse),
        };
    }
    function reversedItems(r, language) {
        return r.reverse
            .map((item, i) => {
            const range = r.reverseRanges?.[i];
            return range ? uiFormat('{item} (סולם {low} עד {high})', { item, low: range[0], high: range[1] }, language) : item;
        })
            .join(', ');
    }
    function reverseRule(r, language) {
        if (!r.reverse.length)
            return '';
        const items = reversedItems(r, language);
        return r.reverseRanges
            ? uiFormat('; הפריטים ההפוכים קודדו כסכום קצות הסולם פחות הערך המקורי: {items}', { items }, language)
            : `${reportText(language)('; הפריטים ההפוכים קודדו כ־6 פחות הערך המקורי (')}${items})`;
    }
    function fixedReverseNotice() {
        const names = [...(A.results || []), ...(A.reliabilityResults || [])]
            .filter((r) => r.reverse?.length && !r.reverseRanges && !('error' in r && r.error))
            .map((r) => r.name);
        return names.length
            ? `<p class="analysis-alert" role="status" data-fixed-reverse>${escA(uiFormat('התוצאות של {names} חושבו בעבר בהיפוך קבוע לסולם 1–5. אם הסולם שונה, הזינו את הטווח בשלב הניתוח וחשבו מחדש.', {
                names: [...new Set(names)].join(', '),
            }))}</p>`
            : '';
    }
    const requiredAnswers = (m) => (m.missing === 'complete' ? m.items.length : +m.minimum);
    function measureScores(m, ranges) {
        const min = requiredAnswers(m);
        return A.rows.map((row) => {
            const vals = m.items
                .map((i) => {
                const value = mappedValue(row[i], A.mapping[i]), range = ranges.get(i);
                return value !== null && range ? reversed(value, range) : value;
            })
                .filter((v) => v !== null);
            if (vals.length < min)
                return null;
            const sum = vals.reduce((a, b) => a + b, 0);
            return m.rule === 'sum' ? sum : sum / vals.length;
        });
    }
    window.analysisCalculate = async () => {
        try {
            const outputs = A.measures.map((m, mi) => {
                if (!m.name.trim())
                    throw Error(`${uiText('יש לתת שם למדד')} ${mi + 1}.`);
                if (!m.items.length)
                    throw Error(`${uiText('בחרו פריטים למדד „')}${m.name}”.`);
                if (m.reverse.some((i) => !m.items.includes(i)))
                    throw Error(uiText('פריט הפוך חייב להיכלל במדד.'));
                for (const i of m.items)
                    if (m.reverse.includes(i)) {
                        const item = A.mapping[i];
                        if (item.scale !== 'ordinal')
                            throw Error(`${uiText('היפוך אפשרי רק אחרי אישור סוג סדרי:')} ${item.name}.`);
                    }
                const ranges = new Map(m.reverse.map((i) => [i, reverseRange(i)]));
                const min = requiredAnswers(m);
                if (min < 1 || min > m.items.length)
                    throw Error(`${uiText('מינימום התשובות במדד „')}${m.name}${uiText('” מחוץ לטווח.')}`);
                const scores = measureScores(m, ranges);
                const ok = scores.filter(Number.isFinite).sort((a, b) => a - b), mean = ok.length ? ok.reduce((a, b) => a + b, 0) / ok.length : null, variance = ok.length > 1 ? ok.reduce((sum, x) => sum + (x - mean) ** 2, 0) / (ok.length - 1) : null;
                return {
                    name: m.name,
                    basis: measureBasis(m),
                    items: m.items.map((i) => A.mapping[i].name),
                    reverse: m.reverse.map((i) => A.mapping[i].name),
                    itemColumns: [...m.items],
                    reverseColumns: [...m.reverse],
                    reverseRanges: m.reverse.map((i) => ranges.get(i)),
                    rule: m.rule,
                    missingRule: m.missing === 'complete' ? 'תשובה לכל הפריטים' : 'לפחות ' + min + ' תשובות תקפות',
                    valid: ok.length,
                    missing: scores.length - ok.length,
                    mean: ok.length ? mean : null,
                    median: ok.length ? medianSorted(ok) : null,
                    sd: variance === null ? null : Math.sqrt(variance),
                    variance,
                    min: ok.length ? ok[0] : null,
                    max: ok.length ? ok.at(-1) : null,
                    range: ok.length ? ok.at(-1) - ok[0] : null,
                    q1: quantile(ok, 0.25),
                    q3: quantile(ok, 0.75),
                    scores,
                };
            });
            A.results = outputs;
            activeStage = 'results';
            renderBody();
            focusStage();
            const saved = await persistAnalysisNow();
            renderBody();
            if (saved)
                toast(uiText('המדדים חושבו ונשמרו'));
        }
        catch (e) {
            toast(workspaceError(e.message), true);
        }
    };
    function articleContext() {
        const paper = (S?.papers || []).find((p) => p.id === A.paperId);
        if (!paper)
            return { paper: null, chapter: null, text: '', chapters: [] };
        const chapters = (S?.chapters || []).filter((c) => c.paperId === paper.id), body = (c) => String(c?.content ?? c?.text ?? c?.body ?? c?.draft ?? c?.notes ?? '').trim(), preferred = chapters.filter((c) => /(תקציר|מבוא|מטר|שאל|סקירה|מסגרת|מתודולוג|דיון|נספח|appendix)/i.test(c.title || '')), chapter = preferred.find((c) => body(c)) || chapters.find((c) => body(c)) || null;
        const paperFallback = [
            ['תקציר', paper.abstract],
            ['מטרה', paper.goal],
            ['שאלות המחקר', paper.questions],
            ['שיטה', paper.method],
            ['תרומה צפויה', paper.contribution],
        ].find(([, v]) => String(v || '').trim());
        const source = body(chapter) || String(paperFallback?.[1] || ''), raw = source
            .replace(/```[\\s\\S]*?```/g, ' ')
            .replace(/[#>*_`|]/g, ' ')
            .replace(/\\s+/g, ' ')
            .trim();
        return {
            paper,
            fromPaperField: !chapter && !!paperFallback,
            chapter: chapter || (paperFallback ? { title: paperFallback[0] } : null),
            text: raw.slice(0, 520),
            chapters,
        };
    }
    function itemDescriptives(r) {
        const columns = resultColumns(r);
        return r.items.map((name, position) => {
            const i = columns.items[position], reversePosition = columns.reverse.indexOf(i), m = A.mapping[i];
            if (i < 0 || !m)
                return {
                    name,
                    n: 0,
                    missing: A.rows.length,
                    mean: null,
                    median: null,
                    sd: null,
                    variance: null,
                    min: null,
                    max: null,
                    range: null,
                    q1: null,
                    q3: null,
                    mode: null,
                    reverse: false,
                };
            const vals = A.rows.map((row) => {
                try {
                    let x = mappedValue(row[i], m);
                    return x !== null && reversePosition >= 0 ? reversed(x, savedReverseRange(r, reversePosition)) : x;
                }
                catch {
                    return null;
                }
            }), ok = vals.filter(Number.isFinite).sort((a, b) => a - b), freq = new Map();
            ok.forEach((x) => freq.set(x, (freq.get(x) || 0) + 1));
            const mode = [...freq.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0] ?? null, mean = ok.length ? ok.reduce((a, b) => a + b, 0) / ok.length : null, variance = ok.length > 1 ? ok.reduce((s, x) => s + (x - mean) ** 2, 0) / (ok.length - 1) : null;
            return {
                name,
                n: ok.length,
                missing: vals.length - ok.length,
                mean,
                median: ok.length ? medianSorted(ok) : null,
                sd: variance === null ? null : Math.sqrt(variance),
                variance,
                min: ok.length ? ok[0] : null,
                max: ok.length ? ok.at(-1) : null,
                range: ok.length ? ok.at(-1) - ok[0] : null,
                q1: ok.length ? quantile(ok, 0.25) : null,
                q3: ok.length ? quantile(ok, 0.75) : null,
                mode,
                reverse: reversePosition >= 0,
            };
        });
    }
    function makeParagraph(r, ctx, language = window.MerhavUI?.language ?? 'he') {
        const text = reportText(language);
        const chapterLabel = String(ctx.chapter?.title || 'תוכן המחקר');
        const chapter = ctx.fromPaperField || !ctx.chapter?.title ? text(chapterLabel) : chapterLabel;
        const closeQuote = language === 'ar' ? '»' : '”';
        const rule = text(r.rule === 'sum' ? 'סכום' : 'ממוצע');
        const f = (x) => (Number.isFinite(x) ? x.toFixed(2) : text('לא חושב'));
        const focus = ctx.text
            ? `${text('בפרק „')}${chapter}${text('” נכתב: „')}${ctx.text}${closeQuote}${/[.!?؟]$/.test(ctx.text) ? '' : '.'} `
            : text('לא נמצא עדיין תוכן שמור בפרקי המחקר מעבר לפרטי הכותרת; לכן ההתאמה כאן מוגבלת לשם המחקר ולשם המדד. ');
        return `${text('במחקר „')}${ctx.paper?.title || text('לא נבחר מחקר')}${closeQuote}${language === 'he' ? ',' : '.'} ${focus}${text('במדגם נכללו')} ${r.valid} ${text('ציונים תקפים במדד „')}${r.name}${text('” (ממוצע')} ${f(r.mean)}${text(', חציון')} ${f(r.median)}${text(', סטיית תקן מדגמית')} ${f(r.sd)}${text(', שונות מדגמית')} ${f(r.variance)}${text(', וטווח')} ${f(r.range)}${text('). המדד חושב כ')}${language === 'he' ? rule : ' ' + rule.toLowerCase()} ${text('הפריטים')} ${r.items.join(', ')}${reverseRule(r, language)}${text(', עם כלל חסרים:')} ${reportMissingRule(r.missingRule, language)}${text('. התוצאות מתארות את המדגם ואפשר לדון בהן בזיקה למוקד המאמר; הן אינן מוכיחות כשלעצמן קשר או השפעה סיבתית. יש לוודא שהפריטים אכן מודדים את המושג שנדון בפרק וששיטת הניתוח מתאימה לשאלת המחקר.')}`;
    }
    window.analysisSetResultView = (v) => {
        A.resultView = v;
        scheduleAnalysisSave();
        renderBody();
    };
    function bindResultControls() {
        const reportSelect = document.querySelector('[data-analysis-report-language]');
        reportSelect?.addEventListener('change', () => {
            if (Object.hasOwn(reportLanguages, reportSelect.value))
                chosenReportLanguage = reportSelect.value;
        });
        document
            .querySelectorAll('[data-output-choice]')
            .forEach((el) => (el.onchange = () => window.analysisSetOutputChoice(el.dataset.outputChoice, el.value)));
        document.querySelectorAll('[data-test-choice]').forEach((el) => (el.onchange = () => {
            A.inferentialConfig = A.inferentialConfig || {};
            const c = A.inferentialConfig;
            c[el.dataset.testChoice] = el.value;
            // Drop variables the newly chosen test does not list.
            if (el.dataset.testChoice === 'method' && c.method !== 'anova')
                for (const key of ['x', 'y']) {
                    const v = c[key] ? outputVariable(c[key]) : null;
                    if (!v || !suitsTest(c.method, v))
                        c[key] = '';
                }
            A.inferentialResult = null;
            scheduleAnalysisSave();
            renderBody();
        }));
        document.querySelectorAll('[data-anova-outcome]').forEach((el) => (el.onchange = () => {
            A.inferentialConfig = A.inferentialConfig || {};
            A.inferentialConfig.ys = [
                ...document.querySelectorAll('[data-anova-outcome]:checked'),
            ].map((x) => x.value);
            A.inferentialResult = null;
            scheduleAnalysisSave();
        }));
        document.querySelectorAll('[data-result-paragraph]').forEach((el) => (el.oninput = () => {
            const key = el.dataset.resultParagraph;
            A.paragraphs[key] = el.value;
            A.paragraphBasis[key] = A.results?.[+key]?.basis || '';
            document.querySelector(`[data-outdated-paragraph="${key}"]`)?.remove();
            scheduleAnalysisSave();
        }));
        document.querySelectorAll('[data-copy-paragraph]').forEach((btn) => (btn.onclick = () => {
            const text = A.paragraphs[btn.dataset.copyParagraph] ||
                document.querySelector(`[data-result-paragraph="${btn.dataset.copyParagraph}"]`)?.value ||
                '';
            navigator.clipboard.writeText(text).then(() => toast(uiText('הפסקה הועתקה')));
        }));
    }
    A.outputConfig = A.outputConfig || {
        groupIndex: '',
        groupValueIndex: '',
        correlationX: '',
        correlationY: '',
    };
    A.outputTables = A.outputTables || null;
    A.inferentialConfig = A.inferentialConfig || { method: 'pearson', x: '', y: '' };
    A.inferentialResult = A.inferentialResult || null;
    window.analysisSetOutputChoice = (key, value) => {
        A.outputConfig[key] = value;
        A.outputTables = null;
        scheduleAnalysisSave();
        renderBody();
    };
    function outputSelect(key, label, choices) {
        return `<label class="analysis-field">${uiText(label)}<select data-output-choice="${key}"><option value="">${uiText('בחירה')}</option>${choices.map((v) => `<option value="${v.index}" ${String(A.outputConfig[key]) === String(v.index) ? 'selected' : ''}>${choiceLabel(v, choices)}</option>`).join('')}</select></label>`;
    }
    function outputVariable(value) {
        const index = Number(value);
        if (!Number.isInteger(index) || index < 0)
            return null;
        if (index < A.mapping.length)
            return { ...A.mapping[index], kind: 'raw', sourceIndex: index };
        const resultIndex = index - A.mapping.length, result = A.results?.[resultIndex];
        return result
            ? { name: result.name, scale: 'scale', kind: 'measure', resultIndex, result }
            : null;
    }
    function outputVariableValue(variable, row, rowIndex) {
        return variable.kind === 'measure'
            ? variable.result.scores[rowIndex]
            : mappedValue(row[variable.sourceIndex], variable);
    }
    /** Category text of an original variable, or an empty string when the answer is missing. */
    function categoryLabel(row, index) {
        const text = escText(row[index]);
        return A.mapping[index].treat99Missing && text === '99' ? '' : text;
    }
    function outputDescriptives() {
        const gi = A.outputConfig.groupIndex === '' ? null : Number(A.outputConfig.groupIndex), yi = A.outputConfig.groupValueIndex === '' ? null : Number(A.outputConfig.groupValueIndex);
        if (!Number.isInteger(gi) || !Number.isInteger(yi) || gi === yi)
            return { error: 'בחרו משתנה קבוצה ומשתנה לתיאור.' };
        const group = A.mapping[gi], measure = outputVariable(yi);
        if (!group ||
            !measure ||
            !['nominal', 'ordinal'].includes(group.scale) ||
            !['ordinal', 'scale'].includes(measure.scale))
            return { error: 'סוגי המדידה אינם מתאימים לתיאור לפי קבוצות.' };
        const groups = new Map(), all = [];
        A.rows.forEach((row, rowIndex) => {
            const label = categoryLabel(row, gi);
            if (!label)
                return;
            const val = outputVariableValue(measure, row, rowIndex);
            if (!groups.has(label))
                groups.set(label, []);
            if (val !== null && Number.isFinite(val)) {
                groups.get(label).push(val);
                all.push(val);
            }
        });
        const rows = [...groups.entries()]
            .sort((a, b) => a[0].localeCompare(b[0], 'he'))
            .map(([name, values]) => ({ name, ...describeValues(values) }));
        return stamped({ groupName: group.name, variableName: measure.name, rows, total: describeValues(all) }, [gi, yi]);
    }
    function describeValues(values) {
        const a = values
            .filter(Number.isFinite)
            .slice()
            .sort((x, y) => x - y), n = a.length, mean = n ? a.reduce((s, x) => s + x, 0) / n : null;
        return {
            n,
            mean,
            sd: n > 1 ? Math.sqrt(a.reduce((s, x) => s + (x - mean) ** 2, 0) / (n - 1)) : null,
            min: n ? a[0] : null,
            max: n ? a[n - 1] : null,
        };
    }
    function outputCorrelation() {
        const xi = A.outputConfig.correlationX === '' ? null : Number(A.outputConfig.correlationX), yi = A.outputConfig.correlationY === '' ? null : Number(A.outputConfig.correlationY);
        if (!Number.isInteger(xi) || !Number.isInteger(yi) || xi === yi)
            return { error: 'בחרו שני משתנים שונים למתאם.' };
        const x = outputVariable(xi), y = outputVariable(yi);
        if (!x || !y || !['ordinal', 'scale'].includes(x.scale) || !['ordinal', 'scale'].includes(y.scale))
            return { error: 'Spearman דורש שני משתנים סדריים או סקאלריים.' };
        const pairs = A.rows
            .map((row, rowIndex) => [outputVariableValue(x, row, rowIndex), outputVariableValue(y, row, rowIndex)])
            .filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b));
        if (pairs.length < 4)
            return { error: 'נדרשים לפחות ארבעה זוגות תקפים.' };
        const result = StatisticsEngine.spearman(pairs.map((p) => p[0]), pairs.map((p) => p[1]));
        return stamped({ xName: x.name, yName: y.name, n: result.n, rho: result.rho, p: result.p, pMethod: result.pMethod }, [xi, yi]);
    }
    window.analysisBuildSpssTables = () => {
        try {
            const d = A.outputConfig;
            const hasGroup = !!(d.groupIndex || d.groupValueIndex), hasCorrelation = !!(d.correlationX || d.correlationY);
            if (!hasGroup && !hasCorrelation)
                throw Error(uiText('בחרו משתנים לתיאור לפי קבוצות או למתאם Spearman.'));
            A.outputTables = {
                group: hasGroup ? outputDescriptives() : null,
                correlation: hasCorrelation ? outputCorrelation() : null,
            };
            scheduleAnalysisSave();
            renderBody();
        }
        catch (e) {
            A.outputTables = { error: e.message };
            renderBody();
        }
    };
    function renderSpssOutput(f) {
        const numeric = [
            ...(A.results || []).map((r, index) => ({
                index: A.mapping.length + index,
                name: r.name,
                scale: 'scale',
                kind: 'measure',
            })),
            ...A.mapping
                .map((m, index) => ({ index, name: m.name, scale: m.scale, kind: 'raw' }))
                .filter((m) => ['ordinal', 'scale'].includes(m.scale)),
        ], groups = A.mapping
            .map((m, index) => ({ index, name: m.name, scale: m.scale, kind: 'raw' }))
            .filter((m) => ['nominal', 'ordinal'].includes(m.scale)), out = A.outputTables;
        const table = out?.group && !out.group.error
            ? `<section class="analysis-spss-output"><h4>${uiText('Descriptive Statistics · לפי קבוצת')} ${escA(out.group.groupName)}</h4>${outdatedNote(out.group)}<p class="analysis-result-meta">${uiText('משתנה לתיאור:')} ${escA(out.group.variableName)}</p><div class="analysis-table-scroll analysis-spss-scroll"><table class="analysis-vars analysis-spss analysis-result-table"><thead><tr><th>${uiText('קבוצה')}</th><th>Mean</th><th>N</th><th>Std. Deviation</th></tr></thead><tbody>${out.group.rows.map((x) => `<tr><td>${escA(x.name)}</td><td>${f(x.mean)}</td><td>${escA(x.n)}</td><td>${f(x.sd)}</td></tr>`).join('')}<tr class="analysis-spss-total"><th>Total</th><td>${f(out.group.total.mean)}</td><td>${escA(out.group.total.n)}</td><td>${f(out.group.total.sd)}</td></tr></tbody></table></div></section>`
            : '';
        const corr = out?.correlation && !out.correlation.error
            ? `<section class="analysis-spss-output"><h4>Correlations · Spearman’s rho</h4>${outdatedNote(out.correlation)}<div class="analysis-table-scroll analysis-spss-scroll"><table class="analysis-vars analysis-spss analysis-result-table"><thead><tr><th>${uiText('משתנה')}</th><th></th><th>${escA(out.correlation.xName)}</th><th>${escA(out.correlation.yName)}</th></tr></thead><tbody><tr><th rowspan="3">${escA(out.correlation.xName)}</th><td>Correlation Coefficient</td><td>1.000</td><td>${f(out.correlation.rho)}${out.correlation.p < 0.01 ? ' **' : out.correlation.p < 0.05 ? ' *' : ''}</td></tr><tr><td>Sig. (2-tailed)</td><td>—</td><td>${out.correlation.p < 0.001 ? '< .001' : f(out.correlation.p)}</td></tr><tr><td>N</td><td>${escA(out.correlation.n)}</td><td>${escA(out.correlation.n)}</td></tr><tr><th rowspan="3">${escA(out.correlation.yName)}</th><td>Correlation Coefficient</td><td>${f(out.correlation.rho)}${out.correlation.p < 0.01 ? ' **' : out.correlation.p < 0.05 ? ' *' : ''}</td><td>1.000</td></tr><tr><td>Sig. (2-tailed)</td><td>${out.correlation.p < 0.001 ? '< .001' : f(out.correlation.p)}</td><td>—</td></tr><tr><td>N</td><td>${escA(out.correlation.n)}</td><td>${escA(out.correlation.n)}</td></tr></tbody></table></div><p class="analysis-stop-note">${escA(out.correlation.pMethod)}${uiText('. * p &lt; .05; ** p &lt; .01. ה־p הוא קירוב אסימפטוטי, במיוחד כשיש קשרים בין דירוגים.')}</p></section>`
            : '';
        return `<section class="analysis-spss-output analysis-spss-builder"><div class="analysis-panel-title"><div><span class="analysis-step">${uiText('פלט לבחירת החוקר')}</span><h4>${uiText('טבלאות בסגנון SPSS')}</h4></div></div><p class="analysis-help">${uiText('בחרו משתנים והפיקו פלט. החישוב משתמש רק בזוגות/תצפיות תקפים ואינו משנה את קובץ המקור. המדדים המחושבים מופיעים בראש הרשימות כ„מדד מחושב”.')}</p><div class="analysis-config-grid">${outputSelect('groupIndex', 'משתנה קבוצה', groups)}${outputSelect('groupValueIndex', 'משתנה לתיאור', numeric)}${outputSelect('correlationX', 'משתנה 1 למתאם', numeric)}${outputSelect('correlationY', 'משתנה 2 למתאם', numeric)}</div><button type="button" class="primary" onclick="analysisBuildSpssTables()">${uiText('הפק טבלאות פלט')}</button>${out?.error ? `<p class="analysis-alert error">${escA(uiText(out.error))}</p>` : ''}${out?.group?.error ? `<p class="analysis-alert error">${escA(uiText(out.group.error))}</p>` : ''}${out?.correlation?.error ? `<p class="analysis-alert error">${escA(uiText(out.correlation.error))}</p>` : ''}${table}${corr}</section>`;
    }
    function distributionDetails(values, type) {
        const xs = values
            .filter(Number.isFinite)
            .slice()
            .sort((a, b) => a - b), n = xs.length;
        if (n < 2)
            return ('<p class="analysis-stop-note">' + uiText('נדרשים לפחות שני ציונים תקפים להצגת התפלגות.') + '</p>');
        const mean = xs.reduce((a, b) => a + b, 0) / n, variance = xs.reduce((s, x) => s + (x - mean) ** 2, 0) / n, sd = Math.sqrt(variance) || 1, skew = xs.reduce((s, x) => s + ((x - mean) / sd) ** 3, 0) / n, quant = (p) => {
            const pos = (n - 1) * p, lo = Math.floor(pos), hi = Math.ceil(pos);
            return xs[lo] + (xs[hi] - xs[lo]) * (pos - lo);
        }, q1 = quant(0.25), med = quant(0.5), q3 = quant(0.75), iqr = q3 - q1, low = q1 - 1.5 * iqr, high = q3 + 1.5 * iqr, outliers = xs.filter((x) => x < low || x > high), min = xs[0], max = xs[n - 1], bins = Math.max(4, Math.min(14, Math.ceil(Math.sqrt(n)))), step = (max - min || 1) / bins, counts = Array(bins).fill(0);
        xs.forEach((x) => counts[Math.min(bins - 1, Math.floor((x - min) / step))]++);
        const peaks = counts.filter((v, i) => v >= (counts[i - 1] ?? -1) && v >= (counts[i + 1] ?? -1) && v > 0).length, W = 720, H = 250, L = 46, R = 16, T = 14, B = 34, plotW = W - L - R, plotH = H - T - B, maxC = Math.max(...counts, 1), barW = (plotW / bins) * 0.78, fmt = (x) => (Number.isFinite(x) ? x.toFixed(2) : '—');
        let marks = '';
        counts.forEach((c, i) => {
            const x = L + ((i + 0.11) * plotW) / bins, y = T + plotH - (c / maxC) * plotH;
            marks += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${(T + plotH - y).toFixed(1)}" rx="3" fill="#687b9d" opacity=".78"/><text x="${(x + barW / 2).toFixed(1)}" y="${(T + plotH + 17).toFixed(1)}" text-anchor="middle" font-size="10" fill="#4b5e7c">${fmt(min + (i + 0.5) * step)}</text>`;
        });
        let curve = '';
        if (type === 'normal' && variance > 0) {
            const points = [];
            for (let i = 0; i <= 60; i++) {
                const xVal = min + ((max - min || 1) * i) / 60, expected = ((n * step) / (sd * Math.sqrt(2 * Math.PI))) * Math.exp(-0.5 * ((xVal - mean) / sd) ** 2), px = L + (plotW * i) / 60, py = T + plotH - Math.min(plotH, (expected / maxC) * plotH);
                points.push(`${i ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`);
            }
            curve = `<path d="${points.join(' ')}" fill="none" stroke="#cc7e97" stroke-width="3"/>`;
        }
        const typeText = {
            normal: `${uiText('השוואה חזותית לעקומה נורמלית; זו אינה בדיקת מובהקות לנורמליות. ממוצע')} ${fmt(mean)}${uiText(', סטיית תקן')} ${fmt(Math.sqrt(variance))}.`,
            skew: `${uiText('מקדם אסימטריה')} ${fmt(skew)} (${Math.abs(skew) < 0.2 ? uiText('כמעט סימטרית') : skew > 0 ? 'הטיה ימינה' : 'הטיה שמאלה'}).`,
            bimodal: `${uiText('זוהו')} ${peaks} ${uiText('שיאים מקומיים בהיסטוגרמה; זהו רמז חזותי בלבד ולא קביעה שההתפלגות דו־שיאית.')}`,
            outliers: `${uiText('כלל 1.5×IQR: גבולות')} ${fmt(low)} ${uiText('עד')} ${fmt(high)}; ${outliers.length} ${uiText('ערכים מסומנים. בדקו אותם מול קובץ המקור לפני החלטה.')}`,
        };
        if (type === 'outliers') {
            const scale = (x) => L + ((x - min) / (max - min || 1)) * plotW, whiskerLow = xs.find((x) => x >= low) ?? min, whiskerHigh = [...xs].reverse().find((x) => x <= high) ?? max;
            marks = `<line x1="${scale(whiskerLow)}" y1="125" x2="${scale(whiskerHigh)}" y2="125" stroke="#334159" stroke-width="3"/><line x1="${scale(whiskerLow)}" y1="108" x2="${scale(whiskerLow)}" y2="142" stroke="#334159" stroke-width="3"/><line x1="${scale(whiskerHigh)}" y1="108" x2="${scale(whiskerHigh)}" y2="142" stroke="#334159" stroke-width="3"/><rect x="${scale(q1)}" y="92" width="${Math.max(2, scale(q3) - scale(q1))}" height="66" fill="#e6ecf5" stroke="#687b9d" stroke-width="2"/><line x1="${scale(med)}" y1="92" x2="${scale(med)}" y2="158" stroke="#2c384e" stroke-width="3"/><text x="${L}" y="198" font-size="12" fill="#4b5e7c">${fmt(min)}</text><text x="${W - R}" y="198" text-anchor="end" font-size="12" fill="#4b5e7c">${fmt(max)}</text>${outliers.map((x, i) => `<circle cx="${scale(x)}" cy="${117 + (i % 5) * 4}" r="5" fill="#ae6179"/>`).join('')}`;
        }
        const svg = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${type === 'outliers' ? uiText('תרשים קופסה וערכים חריגים') : uiText('היסטוגרמת ציוני המדד')}"><line x1="${L}" y1="${T + plotH}" x2="${W - R}" y2="${T + plotH}" stroke="#8a9ebe"/>${marks}${curve}</svg>`;
        return `<div class="analysis-distribution-chart">${svg}<p>${typeText[type]}</p>${type === 'outliers' && outliers.length ? `<small>${uiText('ערכים חריגים:')} ${outliers.map(fmt).join(', ')}</small>` : ''}</div>`;
    }
    window.analysisShowDistribution = (index, type) => {
        A.distributionViews = A.distributionViews || {};
        A.distributionViews[index] = type;
        renderBody();
    };
    function inferentialChoices() {
        return [
            ...(A.results || []).map((r, index) => ({
                index: A.mapping.length + index,
                name: r.name,
                scale: 'scale',
                kind: 'measure',
            })),
            ...(A.mapping || []).map((v, index) => ({ index, name: v.name, scale: v.scale, kind: 'raw' })),
        ];
    }
    const testTitles = {
        paired_t: 'מבחן t מזווג',
        pearson: 'מתאם Pearson',
        spearman: 'מתאם Spearman',
        chi_square: 'מבחן חי־בריבוע לאי־תלות',
        regression: 'רגרסיה לינארית פשוטה',
        r_coefficient: 'מקדם R (Pearson)',
    };
    /** Whether a variable can be one of the two in this test. */
    const suitsTest = (method, v) => method === 'chi_square'
        ? v.kind === 'raw' && ['nominal', 'ordinal', 'scale'].includes(v.scale)
        : ['ordinal', 'scale'].includes(v.scale);
    /** Tests saved before unsuitable variables were blocked. */
    function unsuitable(entry) {
        const method = Object.keys(testTitles).find((key) => testTitles[key] === entry?.title);
        if (!method || entry.inputs?.length !== 2)
            return false;
        return entry.inputs.some((index) => {
            const v = outputVariable(index);
            return !!v && !suitsTest(method, v);
        });
    }
    const unsuitableNote = (entry) => unsuitable(entry)
        ? `<p class="analysis-alert" role="status" data-unsuitable-entry>${uiText('אחד המשתנים אינו מתאים למבחן הזה. התוצאה לא תיכלל בדוח Word.')}</p>`
        : '';
    /** Options for choosing a variable. Repeated names also show their position. */
    const choiceLabel = (v, list) => {
        const repeated = list.filter((x) => x.name === v.name && x.kind === v.kind).length > 1;
        const measure = v.kind === 'measure';
        return (escA(v.name) +
            (measure ? uiText(' · מדד מחושב') : '') +
            (repeated
                ? ' · ' +
                    (measure
                        ? uiFormat('מדד {number}', { number: v.index - A.mapping.length + 1 })
                        : uiFormat('עמודה {number}', { number: v.index + 1 }))
                : ''));
    };
    function rememberInferentialResult(result) {
        const c = A.inferentialConfig || {}, x = outputVariable(c.x), y = outputVariable(c.y), inputs = (c.method === 'anova' ? [c.x, ...new Set(c.ys || [])] : [c.x, c.y]).map(Number), entry = stamped({
            ...result,
            variables: c.method === 'anova'
                ? {
                    group: A.mapping[Number(c.x)]?.name,
                    outcomes: (c.ys || [])
                        .map(Number)
                        .map(outputVariable)
                        .filter(Boolean)
                        .map((v) => v.name),
                }
                : { x: x?.name, y: y?.name },
            createdAt: new Date().toISOString(),
        }, inputs);
        A.inferentialHistory = Array.isArray(A.inferentialHistory) ? A.inferentialHistory : [];
        A.inferentialHistory.push(entry);
        A.inferentialResult = entry;
        scheduleAnalysisSave();
    }
    function inferentialRun() {
        try {
            const c = A.inferentialConfig || {}, x = outputVariable(c.x), y = outputVariable(c.y), f = (x) => (Number.isFinite(x) ? x.toFixed(3) : '—');
            if (c.method === 'anova') {
                const gi = Number(c.x), outcomeIds = [...new Set((c.ys || []).map(Number).filter(Number.isInteger))];
                if (gi < 0 || gi >= A.mapping.length)
                    throw Error(uiText('ב־ANOVA בחרו משתנה קבוצה מקורי.'));
                if (outcomeIds.length < 2)
                    throw Error(uiText('בחרו לפחות שני משתני תוצאה בנוסף למשתנה הקבוצה (שלושה משתנים בסך הכול).'));
                if (outcomeIds.includes(gi))
                    throw Error(uiText('משתנה הקבוצה ומשתני התוצאה חייבים להיות שונים.'));
                const group = A.mapping[gi];
                if (!['nominal', 'ordinal'].includes(group.scale))
                    throw Error(uiText('משתנה הקבוצה צריך להיות שמי או סדרי.'));
                const outcomes = outcomeIds.map((index) => outputVariable(index));
                if (outcomes.some((v) => !v || !['ordinal', 'scale'].includes(v.scale)))
                    throw Error(uiText('בחרו משתני תוצאה סדריים או סקאלריים בלבד.'));
                const results = outcomes.map((measure) => {
                    const groups = new Map();
                    A.rows.forEach((row, i) => {
                        const label = categoryLabel(row, gi), value = outputVariableValue(measure, row, i);
                        if (label && Number.isFinite(value)) {
                            if (!groups.has(label))
                                groups.set(label, []);
                            groups.get(label).push(value);
                        }
                    });
                    try {
                        const a = StatisticsEngine.oneWayAnova([...groups].map(([name, values]) => ({ name, values })));
                        return {
                            name: measure.name,
                            stats: [
                                ['קבוצות תקפות', a.k],
                                ['N', a.N],
                                ['F', `${f(a.F)} (${a.dfBetween}, ${a.dfWithin})`],
                                ['p', f(a.p)],
                                ['η²', f(a.etaSquared)],
                            ],
                            groups: a.groups,
                        };
                    }
                    catch (error) {
                        return { name: measure.name, error: error.message };
                    }
                });
                if (results.every((v) => v.error))
                    throw Error(results.map((v) => `${v.name}: ${uiText(v.error || '')}`).join(' · '));
                rememberInferentialResult({
                    title: 'ANOVA חד־כיוונית',
                    groupName: group.name,
                    outcomes: results,
                    note: 'כל משתנה תוצאה נותח בנפרד מול משתנה הקבוצה. נדרשות לפחות שלוש קבוצות עם שתי תצפיות תקפות לפחות בכל קבוצה. בדקו עצמאות תצפיות, שונות דומה והתפלגות שאריות. כשמריצים כמה מבחנים, יש לשקול תיקון לריבוי בדיקות.',
                });
                renderBody();
                return;
            }
            if (!x || !y || c.x === c.y)
                throw Error(uiText('בחרו שני משתנים שונים.'));
            const wrong = [x, y].find((v) => !suitsTest(c.method, v));
            if (wrong)
                throw Error(uiFormat(c.method === 'chi_square'
                    ? 'המשתנה {name} אינו מתאים לחי־בריבוע. בחרו משתנה מקורי עם קטגוריות, ולא מזהה, טקסט פתוח או מדד מחושב.'
                    : 'המשתנה {name} אינו מתאים למבחן הזה. בחרו משתנה סדרי או סקאלרי. אם סוג המדידה שגוי, תקנו אותו במיפוי המשתנים.', { name: wrong.name }));
            const xv = A.rows.map((row, i) => outputVariableValue(x, row, i)), yv = A.rows.map((row, i) => outputVariableValue(y, row, i)), pairs = xv.map((a, i) => [a, yv[i]]).filter(([a, b]) => Number.isFinite(a) && Number.isFinite(b));
            let result;
            if (c.method === 'paired_t') {
                if (pairs.length < 2)
                    throw Error(uiText('נדרשים לפחות שני זוגות ציונים תקפים.'));
                const d = pairs.map(([a, b]) => a - b), n = d.length, md = d.reduce((s, v) => s + v, 0) / n, sd = Math.sqrt(d.reduce((s, v) => s + (v - md) ** 2, 0) / (n - 1)), t = sd ? md / (sd / Math.sqrt(n)) : md === 0 ? 0 : Math.sign(md) * Infinity, df = n - 1, p = Number.isFinite(t) ? StatisticsEngine.twoTailedTP(t, df) : 0, crit = StatisticsEngine.tCritical(df), se = sd / Math.sqrt(n);
                result = {
                    title: 'מבחן t מזווג',
                    stats: [
                        ['מספר זוגות תקפים', n],
                        ['הפרש ממוצעים', f(md)],
                        ['t', Number.isFinite(t) ? f(t) : '∞'],
                        ['דרגות חופש', df],
                        ['p', f(p)],
                        ['רווח סמך 95% להפרש', `${f(md - crit * se)} ${uiText('עד')} ${f(md + crit * se)}`],
                    ],
                    note: 'מתאים לאותם נבדקים בשתי מדידות; בדקו את התפלגות ציוני ההפרש ואת התאמת הסולמות.',
                };
            }
            else if (c.method === 'pearson' || c.method === 'spearman') {
                const a = c.method === 'pearson'
                    ? StatisticsEngine.pearson(pairs.map((p) => p[0]), pairs.map((p) => p[1]))
                    : StatisticsEngine.spearman(pairs.map((p) => p[0]), pairs.map((p) => p[1]));
                result = {
                    title: c.method === 'pearson' ? 'מתאם Pearson' : 'מתאם Spearman',
                    stats: [
                        ['זוגות תקפים', pairs.length],
                        [c.method === 'pearson' ? 'r' : 'ρ', f(c.method === 'pearson' ? (a.rho ?? a.r) : a.rho)],
                        ['p', f(a.p)],
                        ['95% CI', a.ci ? `${f(a.ci[0])} ${uiText('עד')} ${f(a.ci[1])}` : 'לא זמין'],
                    ],
                    note: c.method === 'pearson'
                        ? 'בדקו קשר לינארי וחריגים; מתאם אינו מוכיח סיבתיות.'
                        : 'מתאים לקשר מונוטוני ולנתונים סדריים; ערך p מקורב ויש לפרש בהתאם.',
                };
            }
            else if (c.method === 'chi_square') {
                if (x.kind !== 'raw' || y.kind !== 'raw')
                    throw Error(uiText('חי־בריבוע זמין לשני משתנים מקוריים קטגוריאליים.'));
                // Drop incomplete pairs first, so a category seen only beside a missing value adds no degrees of freedom.
                const observed = A.rows
                    .map((r) => [categoryLabel(r, x.sourceIndex), categoryLabel(r, y.sourceIndex)])
                    .filter(([a, b]) => a && b), rows = [...new Set(observed.map(([a]) => a))], cols = [...new Set(observed.map(([, b]) => b))], table = rows.map(() => cols.map(() => 0));
                for (const [a, b] of observed)
                    table[rows.indexOf(a)][cols.indexOf(b)]++;
                const a = StatisticsEngine.chiSquare(table), small = a.expected.flat().filter((v) => v < 5).length;
                result = {
                    title: 'מבחן חי־בריבוע לאי־תלות',
                    stats: [
                        ['χ²', f(a.statistic)],
                        ['דרגות חופש', a.df],
                        ['p', f(a.p)],
                        ['N תקף', a.n],
                        ['תאים עם שכיחות צפויה מתחת ל־5', `${small}/${a.rows * a.cols}`],
                    ],
                    note: 'כאשר תאים רבים בעלי שכיחות צפויה נמוכה, קירוב חי־בריבוע עלול להיות לא מתאים; יש לשקול איחוד קטגוריות מוצדק או מבחן מדויק.',
                };
            }
            else if (c.method === 'regression' || c.method === 'r_coefficient') {
                const a = c.method === 'regression'
                    ? StatisticsEngine.linearRegression(pairs.map((p) => p[0]), pairs.map((p) => p[1]))
                    : StatisticsEngine.pearson(pairs.map((p) => p[0]), pairs.map((p) => p[1]));
                result =
                    c.method === 'regression'
                        ? {
                            title: 'רגרסיה לינארית פשוטה',
                            stats: [
                                ['N זוגות', a.n],
                                ['משוואת המודל', `Y = ${f(a.intercept)} + ${f(a.slope)}X`],
                                ['R', f(a.r)],
                                ['R²', f(a.R2)],
                                ['F', `${f(a.F)} (${a.df1}, ${a.df2})`],
                                ['p למודל', f(a.p)],
                            ],
                            note: 'רגרסיה פשוטה מתארת קשר לינארי ואינה מוכיחה סיבתיות; בדקו לינאריות, עצמאות, הומוסקדסטיות וחריגים.',
                        }
                        : {
                            title: 'מקדם R (Pearson)',
                            stats: [
                                ['N זוגות', a.n],
                                ['R', f(a.r)],
                                ['R²', f(a.r * a.r)],
                                ['p', f(a.p)],
                            ],
                            note: 'R מוצג כאן כמתאם Pearson בין שני משתנים; R² הוא שיעור השונות המשותפת במודל לינארי פשוט. מתאם אינו מוכיח סיבתיות.',
                        };
            }
            rememberInferentialResult(result);
            renderBody();
        }
        catch (e) {
            A.inferentialResult = { error: e.message };
            renderBody();
        }
    }
    function sampleVarianceValues(values) {
        if (values.length < 2)
            return null;
        const mean = values.reduce((s, x) => s + x, 0) / values.length;
        return values.reduce((s, x) => s + (x - mean) ** 2, 0) / (values.length - 1);
    }
    function numericCorrelation(x, y) {
        if (x.length !== y.length || x.length < 2)
            return null;
        const mx = x.reduce((s, v) => s + v, 0) / x.length, my = y.reduce((s, v) => s + v, 0) / y.length, sx = Math.sqrt(x.reduce((s, v) => s + (v - mx) ** 2, 0)), sy = Math.sqrt(y.reduce((s, v) => s + (v - my) ** 2, 0));
        if (!sx || !sy)
            return null;
        return x.reduce((s, v, i) => s + (v - mx) * (y[i] - my), 0) / (sx * sy);
    }
    function calculateReliability() {
        return (A.measures || []).map((measure, measureIndex) => {
            const result = {
                name: measure.name || `${uiText('מדד')} ${measureIndex + 1}`,
                itemCount: measure.items?.length || 0,
                reverse: (measure.reverse || []).map((i) => A.mapping[i]?.name).filter(Boolean),
            };
            if (result.itemCount < 2) {
                result.error = 'נדרשים לפחות שני היגדים באותו מדד.';
                return result;
            }
            const items = measure.items.map((i) => A.mapping[i]);
            if (items.some((x) => !x)) {
                result.error = 'חסר מיפוי לאחד ההיגדים במדד.';
                return result;
            }
            if (items.some((x) => !['ordinal', 'scale'].includes(x.scale))) {
                result.error =
                    'אלפא קרונבאך חושב רק להיגדים סדריים או סקאלריים; לפחות אחד מהפריטים סווג כשמי, מזהה או טקסט פתוח.';
                return result;
            }
            try {
                const ranges = new Map((measure.reverse || []).map((i) => [i, reverseRange(i)]));
                result.reverseRanges = [...ranges.values()];
                const complete = [];
                for (const row of A.rows) {
                    const values = measure.items.map((index) => {
                        const value = mappedValue(row[index], A.mapping[index]), range = ranges.get(index);
                        return value !== null && range ? reversed(value, range) : value;
                    });
                    if (values.every(Number.isFinite))
                        complete.push(values);
                }
                const n = complete.length, k = result.itemCount;
                if (n < 2) {
                    result.error = `${uiText('יש רק')} ${n} ${uiText('שורות עם תשובות מלאות לכל')} ${k} ${uiText('ההיגדים; נדרשות לפחות שתי שורות לחישוב.')}`;
                    result.validN = n;
                    return result;
                }
                const columns = items.map((_, j) => complete.map((row) => row[j])), itemVariances = columns.map(sampleVarianceValues), totals = complete.map((row) => row.reduce((s, x) => s + x, 0)), totalVariance = sampleVarianceValues(totals);
                if (itemVariances.some((x) => !Number.isFinite(x)) ||
                    !Number.isFinite(totalVariance) ||
                    totalVariance === 0) {
                    result.error = 'לא ניתן לחשב אלפא: השונות של התשובות או של הציון הכולל היא אפס או אינה מוגדרת.';
                    result.validN = n;
                    return result;
                }
                const alpha = (k / (k - 1)) * (1 - itemVariances.reduce((s, x) => s + x, 0) / totalVariance);
                const itemDetails = measure.items.map((index, j) => {
                    const otherTotals = complete.map((row) => row.reduce((s, x, col) => (col === j ? s : s + x), 0)), alphaIfDeleted = k > 2
                        ? ((k - 1) / (k - 2)) *
                            (1 -
                                columns
                                    .filter((_, col) => col !== j)
                                    .reduce((s, col) => s + sampleVarianceValues(col), 0) /
                                    sampleVarianceValues(otherTotals))
                        : null, correctedItemTotal = numericCorrelation(columns[j], otherTotals);
                    return {
                        name: items[j].name,
                        correctedItemTotal,
                        alphaIfDeleted,
                        alphaChange: Number.isFinite(alphaIfDeleted) ? alphaIfDeleted - alpha : null,
                        review: (Number.isFinite(correctedItemTotal) && correctedItemTotal < 0.3) ||
                            (Number.isFinite(alphaIfDeleted) && alphaIfDeleted - alpha >= 0.02),
                        reverse: measure.reverse?.includes(index) || false,
                    };
                });
                result.alpha = alpha;
                result.validN = n;
                result.items = itemDetails;
                const low = alpha < 0.7, reviewed = itemDetails.filter((x) => x.review).map((x) => x.name);
                result.interpretation = low
                    ? reviewed.length
                        ? `${uiText('האלפא נמוכה מ־.70 (כלל אצבע בלבד). כדאי לבדוק במיוחד:')} ${reviewed.join(' · ')}.`
                        : 'האלפא נמוכה מ־.70 (כלל אצבע בלבד), אך לא נמצא היגד יחיד שבולט במדדי האבחון. בדקו אם המדד כולל כמה ממדים והאם ההיגדים אכן שייכים יחד.'
                    : reviewed.length
                        ? `${uiText('האלפא אינה נמוכה מכלל האצבע .70, אך כדאי לבדוק את ההיגדים המסומנים לפני הסרה:')} ${reviewed.join(' · ')}.`
                        : 'לא סומנו היגדים לבדיקה לפי כללי האבחון המוצגים.';
                result.note =
                    'אלפא חושבה על שורות מלאות בלבד, לאחר היפוך הפריטים שסומנו. „אלפא אם הוסר” ומתאם פריט–סך מתוקן הם סימני אבחון ולא הוראה למחוק היגד. אלפא אינה מוכיחה חד־ממדיות או תוקף; יש לבדוק את הניסוח, את מפתח השאלון ואת המבנה התאורטי.';
                return result;
            }
            catch (error) {
                result.error = error.message || 'שגיאה בקריאת ערכי ההיגדים.';
                return result;
            }
        });
    }
    window.analysisRunCronbach = () => {
        if (!A.measures?.length)
            return toast(uiText('הגדירו תחילה מדד אחד או יותר ובחרו בו לפחות שני היגדים.'), true);
        A.reliabilityResults = calculateReliability();
        scheduleAnalysisSave();
        renderBody();
        toast(uiText('בדיקת אלפא קרונבאך חושבה לכל המדדים שהוגדרו'));
    };
    function renderReliabilityResults() {
        if (!A.reliabilityResults?.length)
            return '';
        const f = (x) => (Number.isFinite(x) ? x.toFixed(3) : '—');
        return `<section class="analysis-inferential-history analysis-reliability-results"><h4>${uiText('תוצאות אלפא קרונבאך (')}${A.reliabilityResults.length} ${uiText('מדדים)')}</h4><p class="analysis-help">${uiText('החישוב מתבצע לכל מדד שהוגדר, על נבדקים עם תשובות מלאות לכל ההיגדים באותו מדד. פריטים הפוכים שסומנו בשלב הגדרת המדד עוברים היפוך לפי טווח הסולם שהזנתם לפני החישוב.')}</p>${A.reliabilityResults.map((r, i) => `<article class="analysis-stat-card analysis-inferential-result"><h4>${i + 1}. ${escA(r.name)}</h4>${r.error ? `<p class="analysis-alert error">${escA(uiText(r.error))}</p>` : `<div class="analysis-stat-cards"><div class="analysis-stat-card stat-0"><span>${uiText('אלפא קרונבאך')}</span><b>${f(r.alpha)}</b></div><div class="analysis-stat-card stat-1"><span>${uiText('היגדים')}</span><b>${escA(r.itemCount)}</b></div><div class="analysis-stat-card stat-2"><span>${uiText('נבדקים עם תשובות מלאות')}</span><b>${escA(r.validN)}</b></div></div><p class="analysis-result-meta">${escA(uiText(r.interpretation))}</p><div class="analysis-table-scroll analysis-spss-scroll"><table class="analysis-vars analysis-spss analysis-result-table"><thead><tr><th>${uiText('היגד')}</th><th>${uiText('מתאם פריט–סך מתוקן')}</th><th>${uiText('אלפא אם ההיגד הוסר')}</th><th>${uiText('שינוי באלפא')}</th><th>${uiText('בדיקה')}</th></tr></thead><tbody>${r.items.map((x) => `<tr><td class="spss-name">${escA(x.name)}${x.reverse ? '<small> ' + uiText('· היפוך') + '</small>' : ''}</td><td>${f(x.correctedItemTotal)}</td><td>${f(x.alphaIfDeleted)}</td><td>${Number.isFinite(x.alphaChange) ? (x.alphaChange > 0 ? '+' : '') + f(x.alphaChange) : '—'}</td><td>${x.review ? '<span class="analysis-chip id">' + uiText('כדאי לבדוק') + '</span>' : '—'}</td></tr>`).join('')}</tbody></table></div><p class="analysis-stop-note">${escA(r.note)}</p>`}</article>`).join('')}</section>`;
    }
    function renderInferentialTools() {
        const c = A.inferentialConfig || { method: 'pearson', x: '', y: '' };
        A.inferentialConfig = c;
        const choices = inferentialChoices(), groupChoices = choices.filter((v) => v.kind === 'raw' && ['nominal', 'ordinal'].includes(v.scale)), outcomeChoices = choices.filter((v) => ['ordinal', 'scale'].includes(v.scale));
        const opt = (key, label, list = choices.filter((v) => suitsTest(c.method, v))) => `<label class="analysis-field">${uiText(label)}<select data-test-choice="${key}"><option value="">${uiText('בחירה')}</option>${list.map((v) => `<option value="${v.index}" ${String(c[key]) === String(v.index) ? 'selected' : ''}>${choiceLabel(v, list)}</option>`).join('')}</select></label>`;
        const anova = c.method === 'anova', selectedOutcomes = c.ys || (c.y ? [String(c.y)] : []);
        const multi = `<fieldset class="analysis-field" style="border:1px solid #ccd9e9;border-radius:12px;padding:10px;min-width:220px"><legend>${uiText('משתני תוצאה — בחרו לפחות שניים')}</legend><div style="max-height:220px;overflow:auto;display:grid;gap:6px;padding:4px">${outcomeChoices.map((v) => `<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" data-anova-outcome value="${v.index}" ${selectedOutcomes.map(String).includes(String(v.index)) ? 'checked' : ''}>${choiceLabel(v, outcomeChoices)}</label>`).join('')}</div></fieldset>`;
        const history = Array.isArray(A.inferentialHistory) ? A.inferentialHistory : [], visibleResults = history.length
            ? history
            : A.inferentialResult && !A.inferentialResult.error
                ? [A.inferentialResult]
                : [];
        const resultMarkup = visibleResults
            .map((r, index) => {
            const vars = r.variables
                ? r.variables.group
                    ? `${uiText('משתנה קבוצה:')} ${escA(r.variables.group)} ${uiText('· תוצאות:')} ${(r.variables.outcomes || []).map(escA).join(', ')}`
                    : [r.variables.x, r.variables.y].filter(Boolean).map(escA).join(' · ')
                : '', outcomes = (r.outcomes || [])
                .map((o) => `<section class="analysis-stat-card"><h5>${escA(o.name)}</h5>${o.error ? `<p class="analysis-alert error">${escA(uiText(o.error))}</p>` : `<div class="analysis-stat-cards">${(o.stats || []).map(([k, v], i) => `<div class="analysis-stat-card stat-${i % 6}"><span>${escA(uiText(k))}</span><b>${escA(v)}</b></div>`).join('')}</div>${o.groups ? `<div class="analysis-table-scroll"><table class="analysis-vars analysis-spss"><thead><tr><th>${uiText('קבוצה')}</th><th>N</th><th>${uiText('ממוצע')}</th><th>${uiText('סטיית תקן')}</th></tr></thead><tbody>${o.groups.map((g) => `<tr><td>${escA(g.name)}</td><td>${escA(g.n)}</td><td>${Number(g.mean).toFixed(2)}</td><td>${Number.isFinite(g.sd) ? g.sd.toFixed(2) : '—'}</td></tr>`).join('')}</tbody></table></div>` : ''}`}</section>`)
                .join(''), stats = !r.outcomes
                ? `<div class="analysis-stat-cards">${(r.stats || []).map(([k, v], i) => `<div class="analysis-stat-card stat-${i % 6}"><span>${escA(uiText(k))}</span><b>${escA(v)}</b></div>`).join('')}</div>${r.groups ? `<div class="analysis-table-scroll"><table class="analysis-vars analysis-spss"><thead><tr><th>${uiText('קבוצה')}</th><th>N</th><th>${uiText('ממוצע')}</th><th>${uiText('סטיית תקן')}</th></tr></thead><tbody>${r.groups.map((g) => `<tr><td>${escA(g.name)}</td><td>${escA(g.n)}</td><td>${Number(g.mean).toFixed(2)}</td><td>${Number.isFinite(g.sd) ? g.sd.toFixed(2) : '—'}</td></tr>`).join('')}</tbody></table></div>` : ''}`
                : '';
            return `<article class="analysis-stat-card analysis-inferential-result"><h4>${index + 1}. ${escA(uiText(r.title || 'תוצאה'))}</h4>${outdatedNote(r)}${unsuitableNote(r)}${vars ? `<p class="analysis-result-meta">${vars}</p>` : ''}${outcomes}${stats}<p class="analysis-stop-note">${escA(uiText(r.note || 'יש לבדוק התאמת סולם, תכנון מדגם והנחות לפני דיווח.'))}</p></article>`;
        })
            .join('');
        return `<section class="analysis-spss-output"><div class="analysis-panel-title"><div><span class="analysis-step">${uiText('כלי ניתוח')}</span><h4>${uiText('מבחנים ומתאמים')}</h4></div></div><p class="analysis-help">${anova ? uiText('ב־ANOVA בוחרים משתנה קבוצה מקורי ושני משתני תוצאה סדריים או סקאלריים לפחות. כל משתנה תוצאה נבדק בנפרד; נדרשות לפחות שלוש קבוצות תקפות.') : uiText('בחרו סוג בדיקה ושני משתנים. המערכת תציג תוצאה והנחות מרכזיות; אין כאן ניתוח אוטומטי בלי בחירה.')} ${uiText('מוצגים רק משתנים שמתאימים למבחן שנבחר. את סוג המדידה אפשר לתקן במיפוי המשתנים.')}</p><div class="analysis-config-grid"><label class="analysis-field">${uiText('סוג הניתוח')}<select data-test-choice="method"><option value="paired_t" ${c.method === 'paired_t' ? 'selected' : ''}>${uiText('מבחן t מזווג')}</option><option value="anova" ${c.method === 'anova' ? 'selected' : ''}>${uiText('ANOVA חד־כיוונית')}</option><option value="pearson" ${c.method === 'pearson' ? 'selected' : ''}>Pearson</option><option value="spearman" ${c.method === 'spearman' ? 'selected' : ''}>Spearman</option><option value="chi_square" ${c.method === 'chi_square' ? 'selected' : ''}>${uiText('חי־בריבוע')}</option><option value="regression" ${c.method === 'regression' ? 'selected' : ''}>${uiText('רגרסיה לינארית')}</option><option value="r_coefficient" ${c.method === 'r_coefficient' ? 'selected' : ''}>${uiText('מקדם R ו־R²')}</option></select></label>${opt('x', anova ? 'משתנה קבוצה' : c.method === 'regression' ? 'משתנה מסביר X' : 'משתנה 1', anova ? groupChoices : undefined)}${anova ? multi : opt('y', c.method === 'regression' ? 'משתנה מוסבר Y' : 'משתנה 2')}</div><div class="analysis-actions"><button type="button" class="primary" onclick="analysisRunInferential()">${uiText('חשב והצג תוצאה')}</button><button type="button" class="primary" onclick="analysisRunCronbach()">${uiText('אלפא קרונבאך')}</button></div>${A.inferentialResult?.error ? `<p class="analysis-alert error">${escA(uiText(A.inferentialResult.error))}</p>` : ''}${resultMarkup ? `<div class="analysis-inferential-history"><h4>${uiText('תוצאות המבחנים שנשמרו (')}${visibleResults.length})</h4>${resultMarkup}</div>` : ''}${renderReliabilityResults()}<p class="analysis-stop-note">${uiText('כלי עזר מחקרי; יש לבדוק התאמת סולם, תכנון המדגם, הנחות וערכים צפויים לפני דיווח.')}</p></section>`;
    }
    window.analysisRunInferential = inferentialRun;
    function consolidatedData() {
        const rows = [];
        for (const [index, r] of (A.results || []).entries()) {
            for (const item of itemDescriptives(r))
                rows.push({
                    measure: r.name,
                    type: 'היגד',
                    name: item.name,
                    valid: item.n,
                    missing: item.missing,
                    mean: item.mean,
                    median: item.median,
                    q1: item.q1,
                    q3: item.q3,
                    mode: item.mode,
                    sd: item.sd,
                    variance: item.variance,
                    min: item.min,
                    max: item.max,
                    range: item.range,
                    alpha: null,
                });
            const scores = r.scores.filter(Number.isFinite), freq = new Map();
            scores.forEach((x) => freq.set(x, (freq.get(x) || 0) + 1));
            const mode = [...freq.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0] ?? null, 
            // Both lists follow the order of the measures, and two measures may share a name.
            reliability = A.reliabilityResults?.[index], alpha = reliability?.name === r.name && !reliability.error ? (reliability.alpha ?? null) : null;
            rows.push({
                measure: r.name,
                type: 'סיכום המדד',
                name: r.name,
                valid: r.valid,
                missing: r.missing,
                mean: r.mean,
                median: r.median,
                q1: r.q1,
                q3: r.q3,
                mode,
                sd: r.sd,
                variance: r.variance,
                min: r.min,
                max: r.max,
                range: r.range,
                alpha,
            });
        }
        return rows;
    }
    const consolidationHeaders = [
        'מדד',
        'סוג שורה',
        'היגד / מדד',
        'N תקף',
        'חסרים',
        'ממוצע',
        'חציון',
        'רבעון 1',
        'רבעון 3',
        'שכיח',
        'סטיית תקן מדגמית',
        'שונות מדגמית',
        'מינימום',
        'מקסימום',
        'טווח',
        'אלפא קרונבאך',
    ];
    function consolidationRows(text) {
        const data = consolidatedData(), fmt = (x) => (Number.isFinite(x) ? x.toFixed(2) : '—');
        return `<thead><tr>${consolidationHeaders.map((x) => `<th>${text(x)}</th>`).join('')}</tr></thead><tbody>${data.map((x) => `<tr class="${x.type === 'סיכום המדד' ? 'analysis-spss-total' : ''}"><td><bdi>${escA(x.measure)}</bdi></td><td>${escA(text(x.type))}</td><td class="spss-name"><bdi>${escA(x.name)}</bdi></td><td>${escA(x.valid)}</td><td>${escA(x.missing)}</td><td>${fmt(x.mean)}</td><td>${fmt(x.median)}</td><td>${fmt(x.q1)}</td><td>${fmt(x.q3)}</td><td>${fmt(x.mode)}</td><td>${fmt(x.sd)}</td><td>${fmt(x.variance)}</td><td>${fmt(x.min)}</td><td>${fmt(x.max)}</td><td>${fmt(x.range)}</td><td>${fmt(x.alpha)}</td></tr>`).join('')}</tbody>`;
    }
    function renderDataConsolidation() {
        return `<section class="analysis-spss-output analysis-data-consolidation"><div class="analysis-panel-title"><div><span class="analysis-step">${uiText('ריכוז תוצאות')}</span><h3>${uiText('ריכוז נתונים')}</h3></div><div class="analysis-actions"><button type="button" class="primary" onclick="analysisPrintConsolidation()">${uiText('הדפסה')}</button><button type="button" class="primary" onclick="analysisDownloadConsolidationExcel()">${uiText('⬇ הורדת קובץ Excel')}</button><button type="button" onclick="analysisToggleDataConsolidation()">${uiText('סגירה')}</button></div></div><p class="analysis-help">${uiText('הטבלה כוללת שורה לכל היגד בכל מדד, וגם שורת סיכום לכל מדד. נתוני האלפא מופיעים בשורת הסיכום אם חושבו. קובץ Excel שומר את הערכים המספריים ומשתמש בכיוון של שפת הייצוא.')}</p><div class="analysis-table-scroll analysis-spss-scroll"><table class="analysis-vars analysis-spss analysis-result-table">${consolidationRows(uiText)}</table></div></section>`;
    }
    window.analysisToggleDataConsolidation = () => {
        A.showDataConsolidation = !A.showDataConsolidation;
        renderBody();
    };
    window.analysisPrintConsolidation = () => {
        if (!A.results?.length)
            return toast(uiText('אין עדיין תוצאות להדפסה.'), true);
        if (!resultsAreCurrent())
            return;
        const language = reportLanguage();
        const text = reportText(language);
        // Print an isolated copy so the report language never changes the live editor.
        const output = document.createElement('section');
        output.id = 'analysis-print-copy';
        output.lang = language;
        output.dir = language === 'en' ? 'ltr' : 'rtl';
        output.innerHTML = `<h1>${text('ריכוז נתונים')}</h1><table>${consolidationRows(text)}</table>`;
        const style = document.createElement('style');
        style.textContent = `
      #analysis-print-copy { display:none }
      @media print {
        @page { size:landscape; margin:10mm }
        html,body { display:block!important; overflow:visible!important; height:auto!important; margin:0!important; padding:0!important; background:white!important }
        body > :not(#analysis-print-copy) { display:none!important }
        #analysis-print-copy { display:block!important; color:#111; font:8pt/1.35 Arial,sans-serif }
        #analysis-print-copy h1 { color:#111; font-size:15pt; margin:0 0 5mm }
        #analysis-print-copy table { border-collapse:collapse; table-layout:auto; width:100%; font:inherit }
        #analysis-print-copy thead { display:table-header-group }
        #analysis-print-copy tr { break-inside:avoid }
        #analysis-print-copy :is(th,td) { padding:1mm 0.65mm; white-space:normal; overflow-wrap:normal; color:#111; border:1px solid #777; text-align:center }
        #analysis-print-copy :is(th,td):is(:first-child,:nth-child(3)) { width:11%; overflow-wrap:anywhere }
        #analysis-print-copy td:nth-child(n+4) { overflow-wrap:anywhere }
        #analysis-print-copy .analysis-spss-total { font-weight:bold }
      }`;
        document.head.append(style);
        document.body.append(output);
        const cleanup = () => {
            window.removeEventListener('afterprint', cleanup);
            clearTimeout(timer);
            style.remove();
            output.remove();
        };
        const timer = setTimeout(cleanup, 60000);
        window.addEventListener('afterprint', cleanup, { once: true });
        try {
            window.print();
        }
        catch (error) {
            cleanup();
            throw error;
        }
    };
    function makeStoredZip(files) {
        const enc = new TextEncoder(), crcTable = Array.from({ length: 256 }, (_, n) => {
            let c = n;
            for (let k = 0; k < 8; k++)
                c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
            return c >>> 0;
        }), crc32 = (data) => {
            let c = 0xffffffff;
            for (const b of data)
                c = crcTable[(c ^ b) & 255] ^ (c >>> 8);
            return (c ^ 0xffffffff) >>> 0;
        }, join = (parts) => {
            const total = parts.reduce((n, p) => n + p.length, 0), out = new Uint8Array(total);
            let at = 0;
            for (const p of parts) {
                out.set(p, at);
                at += p.length;
            }
            return out;
        }, stamp = new Date(), dosTime = (stamp.getHours() << 11) | (stamp.getMinutes() << 5) | Math.floor(stamp.getSeconds() / 2), dosDate = ((stamp.getFullYear() - 1980) << 9) | ((stamp.getMonth() + 1) << 5) | stamp.getDate(), locals = [], centrals = [];
        let offset = 0;
        for (const file of files) {
            const name = enc.encode(file.name), data = enc.encode(file.body), crc = crc32(data), local = new Uint8Array(30 + name.length), lv = new DataView(local.buffer);
            lv.setUint32(0, 0x04034b50, true);
            lv.setUint16(4, 20, true);
            lv.setUint16(6, 0x0800, true);
            lv.setUint16(8, 0, true);
            lv.setUint16(10, dosTime, true);
            lv.setUint16(12, dosDate, true);
            lv.setUint32(14, crc, true);
            lv.setUint32(18, data.length, true);
            lv.setUint32(22, data.length, true);
            lv.setUint16(26, name.length, true);
            lv.setUint16(28, 0, true);
            local.set(name, 30);
            locals.push(local, data);
            const central = new Uint8Array(46 + name.length), cv = new DataView(central.buffer);
            cv.setUint32(0, 0x02014b50, true);
            cv.setUint16(4, 20, true);
            cv.setUint16(6, 20, true);
            cv.setUint16(8, 0x0800, true);
            cv.setUint16(10, 0, true);
            cv.setUint16(12, dosTime, true);
            cv.setUint16(14, dosDate, true);
            cv.setUint32(16, crc, true);
            cv.setUint32(20, data.length, true);
            cv.setUint32(24, data.length, true);
            cv.setUint16(28, name.length, true);
            cv.setUint16(30, 0, true);
            cv.setUint16(32, 0, true);
            cv.setUint16(34, 0, true);
            cv.setUint16(36, 0, true);
            cv.setUint32(38, 0, true);
            cv.setUint32(42, offset, true);
            central.set(name, 46);
            centrals.push(central);
            offset += local.length + data.length;
        }
        const centralBytes = join(centrals), end = new Uint8Array(22), ev = new DataView(end.buffer);
        ev.setUint32(0, 0x06054b50, true);
        ev.setUint16(4, 0, true);
        ev.setUint16(6, 0, true);
        ev.setUint16(8, files.length, true);
        ev.setUint16(10, files.length, true);
        ev.setUint32(12, centralBytes.length, true);
        ev.setUint32(16, offset, true);
        ev.setUint16(20, 0, true);
        return join([...locals, centralBytes, end]);
    }
    window.analysisDownloadConsolidationExcel = () => {
        const data = consolidatedData();
        if (!data.length)
            return toast(uiText('אין עדיין תוצאות לריכוז.'), true);
        if (!resultsAreCurrent())
            return;
        const language = reportLanguage(), text = reportText(language), ctx = articleContext(), headers = consolidationHeaders.map(text), matrix = [
            [text('ריכוז נתונים סטטיסטיים')],
            [text('מחקר'), ctx.paper?.title || text('לא נבחר מחקר')],
            [text('קובץ'), A.name, text('מספר שורות'), A.rows.length],
            [],
            headers,
            ...data.map((x) => [
                x.measure,
                text(x.type),
                x.name,
                x.valid,
                x.missing,
                x.mean,
                x.median,
                x.q1,
                x.q3,
                x.mode,
                x.sd,
                x.variance,
                x.min,
                x.max,
                x.range,
                x.alpha,
            ]),
        ], escapeXml = (x) => String(x ?? '')
            .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\ufffe\uffff]/g, '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&apos;'), col = (n) => {
            let s = '';
            for (n++; n; n = Math.floor((n - 1) / 26))
                s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
            return s;
        }, sheetRows = matrix
            .map((row, ri) => `<row r="${ri + 1}"${ri === 4 ? ' ht="44" customHeight="1"' : ''}>${row
            .map((value, ci) => {
            if (value === undefined || value === null || value === '')
                return '';
            const ref = col(ci) + (ri + 1), style = ri === 4 ? ' s="1"' : data[ri - 5]?.type === 'סיכום המדד' ? ' s="2"' : '';
            return typeof value === 'number' && Number.isFinite(value)
                ? `<c r="${ref}"${style}><v>${value}</v></c>`
                : `<c r="${ref}" t="inlineStr"${style}><is><t xml:space="preserve">${escapeXml(value)}</t></is></c>`;
        })
            .join('')}</row>`)
            .join(''), lastRow = matrix.length, lastCol = col(headers.length - 1);
        const files = [
            {
                name: '[Content_Types].xml',
                body: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
            },
            {
                name: '_rels/.rels',
                body: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
            },
            {
                name: 'xl/workbook.xml',
                body: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><bookViews><workbookView/></bookViews><sheets><sheet name="${escapeXml(text('ריכוז נתונים'))}" sheetId="1" r:id="rId1"/></sheets><calcPr calcId="191029"/></workbook>`,
            },
            {
                name: 'xl/_rels/workbook.xml.rels',
                body: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
            },
            {
                name: 'xl/styles.xml',
                body: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.00"/></numFmts><fonts count="2"><font><sz val="11"/><name val="Arial"/><family val="2"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Arial"/><family val="2"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF173F5F"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border><border><left style="thin"><color rgb="FFC8D8E0"/></left><right style="thin"><color rgb="FFC8D8E0"/></right><top style="thin"><color rgb="FFC8D8E0"/></top><bottom style="thin"><color rgb="FFC8D8E0"/></bottom><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="3"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf><xf numFmtId="164" fontId="0" fillId="0" borderId="1" xfId="0" applyNumberFormat="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
            },
            {
                name: 'xl/worksheets/sheet1.xml',
                body: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetPr><pageSetUpPr fitToPage="1"/></sheetPr><dimension ref="A1:${lastCol}${lastRow}"/><sheetViews><sheetView workbookViewId="0" rightToLeft="${language === 'en' ? '0' : '1'}" showGridLines="1"><selection activeCell="A1" sqref="A1"/></sheetView></sheetViews><sheetFormatPr defaultRowHeight="20"/><cols><col min="1" max="1" width="28" customWidth="1"/><col min="2" max="2" width="24" customWidth="1"/><col min="3" max="3" width="32" customWidth="1"/><col min="4" max="16" width="13" customWidth="1"/></cols><sheetData>${sheetRows}</sheetData><mergeCells count="2"><mergeCell ref="A1:P1"/><mergeCell ref="B2:P2"/></mergeCells><pageMargins left="0.25" right="0.25" top="0.5" bottom="0.5" header="0.2" footer="0.2"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>`,
            },
        ];
        const bytes = makeStoredZip(files), blob = new Blob([bytes], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), url = URL.createObjectURL(blob), a = document.createElement('a'), code = ctx.paper?.code || text('מחקר');
        a.href = url;
        a.download = `${text('ריכוז_נתונים_')}${code}.xlsx`;
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 3000);
    };
    function renderResults() {
        const names = {
            valid: 'ציונים תקפים',
            missing: 'ציונים חסרים',
            mean: 'ממוצע',
            median: 'חציון',
            sd: 'סטיית תקן מדגמית',
            variance: 'שונות מדגמית',
            min: 'מינימום',
            max: 'מקסימום',
            range: 'טווח',
            q1: 'רבעון 1',
            q3: 'רבעון 3',
        }, f = (x) => (Number.isFinite(x) ? x.toFixed(2) : '—'), ctx = articleContext(), stats = [...new Set([...A.measures.flatMap((m) => m.stats), 'variance'])], summary = A.results.map((r, ri) => `<article class="analysis-result-card"><div class="analysis-result-head"><div><span>${uiText('מדד')} ${String(ri + 1).padStart(2, '0')}</span><h4>${escA(r.name)}</h4></div><small>${escA(r.valid)} ${uiText('ציונים תקפים ·')} ${escA(r.missing)} ${uiText('חסרים')}</small></div><div class="analysis-stat-cards">${stats.map((k, ki) => `<div class="analysis-stat-card stat-${ki % 6}"><span>${uiText(names[k])}</span><b>${['valid', 'missing'].includes(k) ? escA(r[k]) : f(r[k])}</b></div>`).join('')}</div><div class="analysis-distribution-tools"><b>${uiText('התפלגות המדד')}</b><div>${[
            ['normal', 'התפלגות נורמלית'],
            ['skew', 'התפלגות מוטה'],
            ['bimodal', 'התפלגות דו־שיאית'],
            ['outliers', 'ערכים חריגים'],
        ]
            .map(([type, label]) => `<button type="button" class="${A.distributionViews?.[ri] === type ? 'active' : ''}" onclick="analysisShowDistribution(${ri},'${type}')">${uiText(label)}</button>`)
            .join('')}</div>${A.distributionViews?.[ri] ? distributionDetails(r.scores, A.distributionViews[ri]) : ''}</div></article>`).join('');
        function measureSummaryRow(r) {
            const values = r.scores.filter(Number.isFinite).sort((a, b) => a - b), freq = new Map();
            values.forEach((x) => freq.set(x, (freq.get(x) || 0) + 1));
            const mode = [...freq.entries()].sort((a, b) => b[1] - a[1] || a[0] - b[0])[0]?.[0] ?? null;
            return `<tr class="analysis-spss-total"><th>Σ</th><td class="spss-name"><b>${uiText('סיכום המדד:')} ${escA(r.name)}</b></td><td>${escA(r.valid)}</td><td>${escA(r.missing)}</td><td>${f(r.mean)}</td><td>${f(r.sd)}</td><td>${f(r.variance)}</td><td>${f(r.median)}</td><td>${f(mode)}</td><td>${f(r.min)}</td><td>${f(r.max)}</td><td>${f(r.range)}</td></tr>`;
        }
        function measureComparisonTables() {
            if (A.results.length < 2)
                return '';
            const sections = [];
            for (let i = 0; i < A.results.length; i++)
                for (let j = i + 1; j < A.results.length; j++) {
                    const a = A.results[i], b = A.results[j], pairs = a.scores
                        .map((x, k) => [x, b.scores[k]])
                        .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y)), head = escA(a.name) + ' מול ' + escA(b.name);
                    if (pairs.length < 2) {
                        sections.push('<tr><td>' +
                            head +
                            ('</td><td colspan="6">' + uiText('אין מספיק זוגות תקפים להשוואה') + '</td></tr>'));
                        continue;
                    }
                    const diffs = pairs.map(([x, y]) => x - y), md = diffs.reduce((s, x) => s + x, 0) / diffs.length, sd = diffs.length > 1
                        ? Math.sqrt(diffs.reduce((s, x) => s + (x - md) ** 2, 0) / (diffs.length - 1))
                        : null, se = sd === null ? null : sd / Math.sqrt(diffs.length), t = se === null ? null : se === 0 ? (md === 0 ? 0 : Math.sign(md) * Infinity) : md / se, df = pairs.length - 1, tp = t === null ? null : Number.isFinite(t) ? StatisticsEngine.twoTailedTP(t, df) : 0;
                    let corr = null;
                    try {
                        corr = StatisticsEngine.pearson(pairs.map((x) => x[0]), pairs.map((x) => x[1]));
                    }
                    catch { }
                    const pText = (x) => (x === null ? '—' : x < 0.001 ? '&lt; .001' : f(x)), tText = (x) => (x === null ? '—' : Number.isFinite(x) ? f(x) : '∞');
                    sections.push('<tr><td>' +
                        head +
                        '</td><td>' +
                        pairs.length +
                        '</td><td>' +
                        f(md) +
                        '</td><td>t(' +
                        df +
                        ') = ' +
                        tText(t) +
                        '</td><td>' +
                        pText(tp) +
                        '</td><td>' +
                        (corr ? f(corr.r) : '—') +
                        '</td><td>' +
                        (corr ? pText(corr.p) : 'נדרשים ≥ 4 זוגות') +
                        '</td></tr>');
                }
            return ('<section class="analysis-spss-output analysis-measure-comparisons"><h4>' +
                uiText('השוואה בין המדדים על אותם נבדקים') +
                '</h4><p class="analysis-help">' +
                uiText('מבחן t מזווג מחשב את ההפרש בין ציוני המדדים לכל נבדק; Pearson בודק קשר לינארי ביניהם. החישובים משתמשים רק בנבדקים שיש להם ציון בשני המדדים. השוואת ממוצעים מתאימה רק אם למדדים אותו טווח ניקוד ומשמעות סולם דומה.') +
                '</p><div class="analysis-table-scroll analysis-spss-scroll"><table class="analysis-vars analysis-spss analysis-result-table"><thead><tr><th>' +
                uiText('צמד מדדים') +
                '</th><th>' +
                uiText('N מזווג') +
                '</th><th>' +
                uiText('הפרש ממוצעים') +
                '</th><th>' +
                uiText('מבחן t מזווג') +
                '</th><th>p</th><th>Pearson r</th><th>p</th></tr></thead><tbody>' +
                sections.join('') +
                ('</tbody></table></div><p class="analysis-stop-note">' +
                    uiText('בדקו את הנחות מבחן t על ציוני ההפרש ואת הנחות Pearson, לרבות קשר לינארי וחריגים. התוצאות אינן מוכיחות סיבתיות; ערכי p בהשוואות מרובות אינם מתוקנים.') +
                    '</p></section>'));
        }
        const spss = A.results.map((r, ri) => `<section class="analysis-spss-output"><h4>${escA(r.name)}</h4><div class="analysis-table-scroll analysis-spss-scroll"><table class="analysis-vars analysis-spss analysis-result-table"><thead><tr><th>#</th><th>${uiText('משתנה')}</th><th>${uiText('N תקף')}</th><th>${uiText('חסר')}</th><th>${uiText('ממוצע')}</th><th>${uiText('סטיית תקן')}</th><th>${uiText('שונות')}</th><th>${uiText('חציון')}</th><th>${uiText('שכיח')}</th><th>${uiText('מינימום')}</th><th>${uiText('מקסימום')}</th><th>${uiText('טווח')}</th></tr></thead><tbody>${itemDescriptives(r)
            .map((x, i) => `<tr><th class="spss-row-number">${String(i + 1).padStart(2, '0')}</th><td class="spss-name" title="${escA(x.name)}">${escA(x.name)}${x.reverse ? '<small> ' + uiText('· היפוך') + '</small>' : ''}</td><td>${escA(x.n)}</td><td>${escA(x.missing)}</td><td>${f(x.mean)}</td><td>${f(x.sd)}</td><td>${f(x.variance)}</td><td>${f(x.median)}</td><td>${f(x.mode)}</td><td>${f(x.min)}</td><td>${f(x.max)}</td><td>${f(x.range)}</td></tr>`)
            .join('')}${measureSummaryRow(r)}</tbody></table></div><p class="analysis-stop-note">${uiText('סטטיסטיקה תיאורית לכל פריט; שורת הסיכום מחושבת מציוני המדד המשולב לכל משתתף, לאחר מיפוי הערכים והיפוך שאושר. בפריטי דירוג יחידים, יש לפרש ממוצע וסטיית תקן בזהירות.')}</p></section>`).join('');
        const draft = A.results.map((r, i) => {
            const key = String(i), value = A.paragraphs[key] ?? makeParagraph(r, ctx), edited = A.paragraphs[key] !== undefined && A.paragraphBasis[key], note = edited && r.basis && edited !== r.basis
                ? `<p class="analysis-alert" role="status" data-outdated-paragraph="${key}">${uiText('ערכתם את הפסקה לפני החישוב האחרון. בדקו שהמספרים בה מעודכנים.')}</p>`
                : '';
            return `<article class="analysis-paragraph-card"><div><span class="analysis-step">${uiText('טיוטה למאמר')}</span><h4>${escA(r.name)} · ${escA(ctx.paper?.code || '')}</h4></div>${note}<label class="analysis-field">${uiText('פסקה מותאמת למחקר הנבחר')}<textarea data-result-paragraph="${key}" rows="6">${escA(value)}</textarea></label><button type="button" data-copy-paragraph="${key}">${uiText('העתקת פסקה')}</button></article>`;
        }).join('');
        const contextPanel = ctx.paper
            ? `<details class="analysis-context-card"><summary><b>${uiText('הקשר מהמחקר:')} ${escA(ctx.paper.code || '')} — ${escA(ctx.paper.title)}</b><span>${ctx.text ? `${uiText('מקור:')} ${escA(ctx.chapter?.title || uiText('פרק מחקר'))}` : uiText('אין טקסט פרק שנמצא; מוצג רקע כללי מהמחקר אם נשמר')}</span></summary>${ctx.text ? `<p>${escA(ctx.text)}${ctx.text.length >= 520 ? '…' : ''}</p>` : `<p>${uiText('לא נמצא תוכן בפרקים או בשדות התקציר, המטרה, השאלות, השיטה והתרומה של המחקר.')}</p>`}</details>`
            : '<aside class="analysis-context-card warning">' +
                uiText('יש לבחור מחקר כדי ליצור פסקה מותאמת לתוכנו.') +
                '</aside>';
        return `<section id="analysis-results-panel" class="analysis-panel analysis-results-panel"><div class="analysis-panel-title"><div><span class="analysis-step">${uiText('תוצאות')}</span><h3>${uiText('מדדים שאושרו וחושבו')}</h3></div><div class="analysis-results-actions"><button type="button" onclick="go('dashboard')">${uiText('← חזרה ללוח הבקרה')}</button>${reportLanguageControl()}<button type="button" class="analysis-word-report" onclick="analysisDownloadWordReport()">${uiText('⬇ הפקת דוח מסכם ב־Word')}</button><button type="button" onclick="analysisRestoreSaved()">${uiText('↻ שחזור ניתוח שמור')}</button><button type="button" onclick="analysisDownload()">${uiText('הורדת CSV עם ציונים')}</button><button type="button" class="primary" onclick="analysisToggleDataConsolidation()">${uiText('ריכוז נתונים')}</button></div></div>${A.showDataConsolidation ? renderDataConsolidation() : ''}<div class="analysis-save-banner"><b>${uiText('שמירת הניתוח')}</b><span class="analysis-save-status">${escA(A.saveStatus || uiText('השינויים נשמרים באחסון הפרטי של האתר לפי הקובץ והמחקר.'))}</span><small>${uiText('לשחזור בהמשך: פתחו שוב את אותו קובץ CSV או לחצו על „שחזור ניתוח שמור”.')}</small></div><div class="analysis-result-tabs"><button type="button" class="${A.resultView === 'cards' ? 'active' : ''}" onclick="analysisSetResultView('cards')">${uiText('כרטיסי מדדים')}</button><button type="button" class="${A.resultView === 'spss' ? 'active' : ''}" onclick="analysisSetResultView('spss')">${uiText('טבלאות פלט')}</button><button type="button" class="${A.resultView === 'inferential' ? 'active' : ''}" onclick="analysisSetResultView('inferential')">${uiText('מבחנים ומתאמים ואלפא')}</button></div>${A.resultView === 'cards' ? summary : A.resultView === 'inferential' ? renderInferentialTools() + measureComparisonTables() : renderSpssOutput(f) + spss + measureComparisonTables()}<h3 id="analysis-article-context" class="analysis-subtitle">${uiText('התאמה למאמר ופסקה לכתיבה')}</h3>${draft}${contextPanel}<div class="analysis-stop-note">${uiText('הפסקה היא טיוטה תיאורית לפי תוכן המחקר השמור. היא אינה קובעת שהמשתנה משפיע על המחקר ואינה מחליפה בדיקת התאמה תאורטית ושאלת מחקר.')}</div></section>`;
    }
    window.analysisDownloadReport = () => {
        if (!A.results?.length)
            return toast(uiText('חשבו מדד אחד לפחות לפני הפקת דוח.'), true);
        if (!resultsAreCurrent())
            return;
        const language = reportLanguage(), text = reportText(language), esc = escA, f = (x) => (Number.isFinite(x) ? x.toFixed(2) : '—'), ctx = articleContext(), rows = A.results
            .map((r, i) => {
            const items = itemDescriptives(r)
                .map((x, j) => `<tr><td>${j + 1}</td><td>${esc(x.name)}</td><td>${escA(x.n)}</td><td>${escA(x.missing)}</td><td>${f(x.mean)}</td><td>${f(x.sd)}</td><td>${f(x.variance)}</td><td>${f(x.median)}</td><td>${f(x.min)}</td><td>${f(x.max)}</td></tr>`)
                .join('');
            return `<section><h2>${esc(r.name)}</h2><p><b>${text('ציונים תקפים:')}</b> ${escA(r.valid)} · <b>${text('חסרים:')}</b> ${escA(r.missing)} · <b>${text('ממוצע:')}</b> ${f(r.mean)} · <b>${text('חציון:')}</b> ${f(r.median)} · <b>${text('סטיית תקן:')}</b> ${f(r.sd)} · <b>${text('טווח:')}</b> ${f(r.range)}</p><p>${text('פריטים:')} ${r.items.map(esc).join(' · ')}${text('. כלל חישוב:')} ${r.rule === 'sum' ? text('סכום') : text('ממוצע')} ${text('הפריטים; טיפול בחסרים:')} ${esc(reportMissingRule(r.missingRule, language))}${r.reverse.length ? text('; פריטים הפוכים: ') + esc(reversedItems(r, language)) : ''}.</p><table><thead><tr><th>#</th><th>${text('משתנה')}</th><th>${text('N תקף')}</th><th>${text('חסר')}</th><th>${text('ממוצע')}</th><th>${text('סטיית תקן')}</th><th>${text('שונות')}</th><th>${text('חציון')}</th><th>${text('מינימום')}</th><th>${text('מקסימום')}</th></tr></thead><tbody>${items}<tr class="total"><th>Σ</th><th>${text('סיכום המדד')}</th><td>${escA(r.valid)}</td><td>${escA(r.missing)}</td><td>${f(r.mean)}</td><td>${f(r.sd)}</td><td>${f(r.variance)}</td><td>${f(r.median)}</td><td>${f(r.min)}</td><td>${f(r.max)}</td></tr></tbody></table><h3>${text('טיוטה תיאורית למחקר')}</h3><p dir="auto">${esc(A.paragraphs[String(i)] ?? makeParagraph(r, ctx, language))}</p></section>`;
        })
            .join('');
        const title = ctx.paper?.title || text('מחקר ללא שיוך'), html = `<!doctype html><html lang="${language}" dir="${language === 'en' ? 'ltr' : 'rtl'}"><meta charset="utf-8"><title>${text('דוח ניתוח —')} ${esc(title)}</title><style>body{font:15px Arial,sans-serif;color:#2c384e;max-width:1100px;margin:32px auto;padding:0 24px;line-height:1.65}h1{color:#2d3a50;border-bottom:3px solid #687b9d;padding-bottom:12px}h2{color:#4d607e;margin-top:34px}table{border-collapse:collapse;width:100%;font-size:13px;margin:16px 0 26px}th,td{border:1px solid #c5d4e6;padding:7px;text-align:center}thead,.total{background:#eef3f9;font-weight:bold}.meta{color:#5f7393}.note{background:#fef5fa;border-inline-start:4px solid #cf819a;padding:12px}@media print{body{margin:12mm auto}.break{break-before:page}}</style><body><h1>${text('דוח ניתוח נתונים')}</h1><p><b>${text('מחקר:')}</b> ${esc(title)}<br><b>${text('קובץ:')}</b> ${esc(A.name)} · ${A.rows.length} ${text('שורות ·')} ${A.headers.length} ${text('משתנים')}<br><b>${text('תאריך הפקה:')}</b> ${new Date().toLocaleDateString(language)}</p><p class="note">${text('הדוח מציג חישובים תיאוריים שנעשו לפי בחירות החוקר. יש לבדוק התאמת פריטים, קידוד והנחות לפני שילוב במאמר. תוצאות תיאוריות אינן מוכיחות סיבתיות.')}</p>${rows}</body></html>`;
        const blob = new Blob([html], { type: 'text/html;charset=utf-8' }), url = URL.createObjectURL(blob), a = document.createElement('a');
        a.href = url;
        a.download = text('דוח_ניתוח_') + String(ctx.paper?.code || text('מחקר')) + '.html';
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 3000);
        scheduleAnalysisSave();
    };
    const reportable = (entry) => entry && !entry.error && !outdated(entry) ? entry : null;
    window.analysisDownloadWordReport = async () => {
        if (!A.results?.length)
            return toast(uiText('חשבו מדד אחד לפחות לפני הפקת דוח Word.'), true);
        if (!resultsAreCurrent())
            return;
        A.paperId = document.querySelector('#analysis-paper')?.value || A.paperId;
        if (!A.paperId)
            return toast(uiText('בחרו מחקר לפני הפקת דוח Word.'), true);
        const button = document.querySelector('.analysis-word-report');
        if (button) {
            button.disabled = true;
            button.textContent = uiText('מפיק דוח Word…');
        }
        try {
            const ctx = articleContext(), comparisons = [];
            for (let i = 0; i < A.results.length; i++)
                for (let j = i + 1; j < A.results.length; j++) {
                    const a = A.results[i], b = A.results[j], pairs = a.scores
                        .map((x, k) => [x, b.scores[k]])
                        .filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y));
                    if (pairs.length < 2)
                        continue;
                    const diffs = pairs.map(([x, y]) => x - y), meanDifference = diffs.reduce((s, x) => s + x, 0) / diffs.length, sd = Math.sqrt(diffs.reduce((s, x) => s + (x - meanDifference) ** 2, 0) / (diffs.length - 1)), t = sd === 0
                        ? meanDifference === 0
                            ? 0
                            : Math.sign(meanDifference) * Infinity
                        : meanDifference / (sd / Math.sqrt(pairs.length)), tP = Number.isFinite(t) ? StatisticsEngine.twoTailedTP(t, pairs.length - 1) : 0;
                    let corr = null;
                    try {
                        corr = StatisticsEngine.pearson(pairs.map((x) => x[0]), pairs.map((x) => x[1]));
                    }
                    catch { }
                    comparisons.push({
                        pair: a.name + ' מול ' + b.name,
                        measures: [a.name, b.name],
                        n: pairs.length,
                        meanDifference,
                        t: `t(${pairs.length - 1}) = ${Number.isFinite(t) ? t.toFixed(2) : '∞'}`,
                        tP,
                        r: corr?.r,
                        rP: corr?.p,
                    });
                }
            const measures = A.results.map((r, i) => ({
                name: r.name,
                valid: r.valid,
                missing: r.missing,
                mean: r.mean,
                median: r.median,
                sd: r.sd,
                variance: r.variance,
                min: r.min,
                max: r.max,
                range: r.range,
                rule: r.rule === 'sum' ? 'סכום הפריטים' : 'ממוצע הפריטים',
                missingRule: r.missingRule,
                items: r.items,
                reverse: r.reverse,
                reverseRanges: r.reverseRanges,
                itemsTable: itemDescriptives(r),
                paragraph: A.paragraphs[String(i)],
            })), payload = {
                paperId: A.paperId,
                fileId: A.savedFileId,
                reportLanguage: reportLanguage(),
                paragraphContext: {
                    chapterTitle: ctx.chapter && 'id' in ctx.chapter ? ctx.chapter.title : undefined,
                    excerpt: ctx.text,
                },
                rowCount: A.rows.length,
                columnCount: A.headers.length,
                paperTitle: ctx.paper?.title || 'לא נבחר מחקר',
                fileName: A.name,
                measures,
                group: reportable(A.outputTables?.group),
                correlation: reportable(A.outputTables?.correlation),
                comparisons,
                inferentialResult: outdated(A.inferentialResult) || unsuitable(A.inferentialResult) ? null : A.inferentialResult || null,
                inferentialResults: (A.inferentialHistory?.length ? A.inferentialHistory : [A.inferentialResult])
                    .map(reportable)
                    .filter((entry) => entry && !unsuitable(entry)),
                reliabilityResults: A.reliabilityResults || [],
            };
            const res = await fetch('/api/analysis-report', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload),
            });
            const saved = await res.json();
            if (!res.ok)
                throw Error(workspaceError(saved.error || 'הפקת הדוח נכשלה'));
            acceptSavedState(saved.state);
            const fileRes = await fetch('/api/file/' + encodeURIComponent(saved.file.id));
            if (!fileRes.ok)
                throw Error(uiText('הדוח נשמר, אך ההורדה נכשלה. פתחו אותו ב„קבצים וגרסאות”.'));
            const blob = await fileRes.blob(), url = URL.createObjectURL(blob), a = document.createElement('a');
            a.href = url;
            a.download = saved.file.name;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 3000);
            A.saveStatus = uiText('✓ דוח Word נוצר ונשמר בקבצים וגרסאות');
            renderBody();
            toast(uiText('דוח Word הופק ונשמר ב„קבצים וגרסאות”.'));
        }
        catch (e) {
            toast(uiText('הפקת דוח Word נכשלה: ') + (e?.message || uiText('שגיאה לא מזוהה')), true);
        }
        finally {
            if (button?.isConnected) {
                button.disabled = false;
                button.textContent = uiText('⬇ הפקת דוח מסכם ב־Word');
            }
        }
    };
    window.analysisRestoreSaved = async () => {
        if (!A.savedFileId)
            return toast(uiText('בחרו תחילה את קובץ ה־CSV השמור של הניתוח.'), true);
        try {
            const res = await fetch('/api/state', { cache: 'no-store' });
            if (!res.ok)
                throw Error(uiText('לא ניתן לטעון את מצב השמירה.'));
            S = await res.json();
            await restoreAnalysisState(A.savedFileId);
            if (!A.results?.length)
                toast(uiText('נמצאו הגדרות שמורות, אך עדיין אין תוצאות מחושבות.'));
            renderBody();
        }
        catch (e) {
            toast(uiText('השחזור נכשל: ') + e.message, true);
        }
    };
    window.analysisRestoreLatest = async () => {
        if (A.restorePending)
            return;
        A.restorePending = true;
        try {
            const selectedPaper = document.querySelector('#analysis-paper')?.value || A.paperId;
            const res = await fetch('/api/state', { cache: 'no-store' });
            if (!res.ok)
                throw Error(uiText('לא ניתן לטעון את הניתוחים השמורים.'));
            S = await res.json();
            const saved = (S.analyses || [])
                .filter((x) => x.type === 'analysis_workbench_state' && (!selectedPaper || x.paperId === selectedPaper))
                .sort((a, b) => String(b.updated || '').localeCompare(String(a.updated || '')))[0];
            if (!saved)
                throw Error(selectedPaper
                    ? uiText('לא נמצא ניתוח שמור למחקר שבחרת.')
                    : uiText('לא נמצא ניתוח שמור. בחרו מחקר או קובץ שכבר הועלה.'));
            const file = (S.files || []).find((f) => f.id === saved.fileId);
            if (!file)
                throw Error(uiText('רשומת הניתוח נמצאה, אך קובץ המקור שלה אינו זמין.'));
            A.paperId = selectedPaper || saved.paperId || file.paperId || '';
            selectInlineStudy(A.paperId);
            A.savedFileId = file.id;
            const fileResponse = await fetch('/api/file/' + encodeURIComponent(file.id), { cache: 'no-store' });
            if (!fileResponse.ok)
                throw Error(uiText('לא ניתן לפתוח את קובץ המקור השמור.'));
            parseFile(file.name, new Uint8Array(await fileResponse.arrayBuffer()), true);
            await restoreAnalysisState(file.id);
            if (!A.results?.length)
                A.saveStatus = uiText('ההגדרות שוחזרו; עדיין לא נשמרו תוצאות מחושבות.');
            renderBody();
            if (A.results?.length)
                toast(uiText('הניתוח השמור שוחזר בהצלחה'));
        }
        catch (e) {
            A.error = e.message;
            renderBody();
            toast(uiText('השחזור לא הושלם: ') + e.message, true);
        }
        finally {
            A.restorePending = false;
            renderBody();
        }
    };
    window.analysisRestoreRecord = async (recordId) => {
        if (!recordId || A.restorePending)
            return;
        A.restorePending = true;
        renderBody();
        try {
            if (A.persistTimer && !(await persistAnalysisNow()))
                throw Error(A.saveStatus);
            await mutationQueue.catch(() => { });
            const res = await fetch('/api/state', { cache: 'no-store' });
            if (!res.ok)
                throw Error(uiText('לא ניתן לטעון את הניתוחים השמורים.'));
            acceptSavedState(await res.json());
            const saved = S.analyses.find((record) => record.id === recordId && record.type === 'analysis_workbench_state' &&
                (!activeStudyId || record.paperId === activeStudyId));
            if (!saved)
                throw Error(uiText('הניתוח שבחרת כבר אינו ברשימת השמירות.'));
            // The file may have moved to another study since this analysis was saved.
            const file = S.files.find((item) => item.id === saved.fileId);
            if (!file)
                throw Error(uiText('קובץ המקור של הניתוח אינו זמין.'));
            const fileResponse = await fetch('/api/file/' + encodeURIComponent(file.id), { cache: 'no-store' });
            if (!fileResponse.ok)
                throw Error(uiText('לא ניתן לפתוח את קובץ המקור השמור.'));
            const bytes = new Uint8Array(await fileResponse.arrayBuffer());
            parseFile(file.name, bytes, true);
            A.paperId = saved.paperId || file.paperId || '';
            selectInlineStudy(A.paperId);
            A.recordId = '';
            await restoreAnalysisState(file.id, recordId);
            A.existingFilesOpen = false;
            if (A.recordId !== recordId)
                throw Error(uiText('תוכן קובץ המקור השתנה מאז שמירת הניתוח.'));
            toast(A.results?.length
                ? uiText('הניתוח השמור שוחזר')
                : uiText('הקובץ והמיפוי שוחזרו. אין תוצאות מחושבות בשמירה זו.'));
        }
        catch (e) {
            toast(uiText('השחזור לא הושלם: ') + e.message, true);
        }
        finally {
            A.restorePending = false;
            A.existingFilesOpen = false;
            renderBody();
        }
    };
    async function deleteSavedAnalysis(recordId) {
        const record = S.analyses.find((item) => item.id === recordId && item.type === 'analysis_workbench_state');
        if (!record || A.restorePending)
            return;
        const savedAt = record.updated
            ? new Date(record.updated).toLocaleString(document.documentElement.lang || 'he', {
                dateStyle: 'short',
                timeStyle: 'short',
            })
            : uiText('תאריך לא ידוע');
        if (!confirm(uiText('למחוק את הניתוח השמור ״') +
            (record.fileName || uiText('קובץ זה')) +
            uiText('״, שנשמר בתאריך ') +
            savedAt +
            uiText('? קובץ ה־CSV יישאר זמין.')))
            return;
        const isLoaded = A.recordId === recordId ||
            (A.savedFileId === record.fileId && A.paperId === record.paperId && A.sourceKey === record.sourceKey);
        const hadPendingEdits = isLoaded && !!A.persistTimer;
        if (isLoaded) {
            clearTimeout(A.persistTimer);
            A.persistTimer = 0;
        }
        A.restorePending = true;
        renderBody();
        try {
            await workspaceMutation({ action: 'delete-analysis-workbench-record', recordId });
            if (isLoaded)
                clearLoadedAnalysis();
            A.existingFilesOpen = false;
            toast(uiText('הניתוח השמור נמחק. קובץ ה־CSV עדיין זמין.'));
        }
        catch (e) {
            if (hadPendingEdits)
                scheduleAnalysisSave();
            toast(workspaceError(e.message), true);
        }
        finally {
            A.restorePending = false;
            A.existingFilesOpen = false;
            renderBody();
        }
    }
    window.analysisDownload = () => {
        if (!resultsAreCurrent())
            return;
        const head = [...A.headers, ...A.results.map((r) => r.name)], rows = A.rows.map((row, i) => [...row, ...A.results.map((r) => r.scores[i] ?? '')]), csv = [head, ...rows]
            .map((r) => r.map((x) => '"' + String(x ?? '').replace(/"/g, '""') + '"').join(','))
            .join('\r\n');
        const a = document.createElement('a');
        a.href = URL.createObjectURL(new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8' }));
        a.download = 'analysis_scores_' + A.name.replace(/\.csv$/i, '') + '.csv';
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 1000);
    };
    const statisticsHeader = () => `<div class="statistics-workspace statistics-studio"><div id="statistics-analysis-workbench"></div></div>`;
    window.analysisJumpTo = (id) => {
        if (id === 'analysis-article-context' && A.results?.length && activeStage !== 'results') {
            activeStage = 'results';
            renderBody();
        }
        const target = document.getElementById(id);
        if (target)
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        else
            toast(uiText('האזור יופיע כאן לאחר טעינת קובץ וחישוב מדדים.'));
    };
    const layoutStyle = document.createElement('style');
    layoutStyle.textContent =
        '.statistics-workspace{gap:12px}.analysis-jumpbar{display:flex;flex-wrap:wrap;gap:8px;padding:0 2px}.analysis-jumpbar button{border:1px solid #d0dceb;border-radius:10px;padding:8px 13px;background:#f4f7fc;color:#40526d;font:inherit;font-size:12px;font-weight:800;cursor:pointer}.analysis-jumpbar button:hover{background:#ebf0f8}.statistics-workspace .analysis-panel{border-color:#d6e1ee;background:linear-gradient(150deg,#fff,#f8fafd);box-shadow:0 5px 18px #2d3a500b}.statistics-workspace .analysis-field select,.statistics-workspace .analysis-field input{border-color:#d0dceb;border-radius:9px;background:#fff}.analysis-results-panel .analysis-panel-title{display:grid;grid-template-columns:minmax(180px,.72fr) minmax(0,2fr);align-items:center;gap:12px}.analysis-results-actions{flex-wrap:nowrap;overflow-x:auto;min-width:0;padding:2px 0 5px;scrollbar-width:thin}.analysis-results-actions button{flex:0 0 auto;white-space:nowrap;font-size:12px;padding:8px 11px}.analysis-results-panel .analysis-word-report{padding:9px 12px}.analysis-results-panel .analysis-result-tabs button{white-space:nowrap}.analysis-results-panel,#analysis-article-context{scroll-margin-top:18px}@media(max-width:900px){.analysis-results-panel .analysis-panel-title{grid-template-columns:1fr}.analysis-results-actions{flex-wrap:wrap}}@media(max-width:600px){.analysis-jumpbar{display:grid;grid-template-columns:1fr 1fr}.analysis-jumpbar button{padding:8px 7px}.analysis-results-actions{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));width:100%;overflow:visible}.analysis-results-actions button{white-space:normal}.analysis-results-actions .analysis-word-report{padding:9px}.analysis-result-tabs{display:grid;grid-template-columns:1fr}.analysis-result-tabs button{width:100%}}';
    document.head.append(layoutStyle);
    function renderStatisticsWorkbench() {
        const phase = activeStage === 'measures' ? 'analysis' : activeStage === 'results' ? 'results' : 'data';
        renderDataAnalysisSurface(statisticsHeader(), {
            phase,
            studyId: A.paperId,
            onStage: changeDataAnalysisStage,
            busy: A.restorePending,
        });
        renderAnalysis();
        bindMeasureControls();
        bindResultControls();
        document.querySelector('#statistics-top-assistant')?.remove();
    }
    const workbenchSessions = new Map();
    hostedStatisticsView = {
        render: renderStatisticsWorkbench,
        studyId: () => A.paperId,
        setStudy(studyId) {
            if (studyId === A.paperId)
                return;
            if (A.persistTimer)
                void persistAnalysisNow();
            if (A.name)
                workbenchSessions.set(A.paperId, { state: { ...A }, stage: activeStage, measure: activeMeasure });
            else
                workbenchSessions.delete(A.paperId);
            clearLoadedAnalysis();
            A.paperId = studyId;
            A.existingFilesOpen = false;
            const previous = workbenchSessions.get(studyId);
            if (previous) {
                Object.assign(A, previous.state, { existingFilesOpen: false });
                activeStage = previous.stage;
                activeMeasure = previous.measure;
                workbenchSessions.delete(studyId);
            }
        },
        selectStage(phase) {
            const stage = { data: 'source', analysis: 'measures', results: 'results' }[phase];
            moveAnalysisStage(stage);
        },
        updateChrome(active) {
            const globalHeader = document.querySelector('main>header');
            if (globalHeader)
                globalHeader.style.display = active ? 'none' : '';
            if ($('#quickAdd'))
                $('#quickAdd').style.display = active ? 'none' : '';
        },
    };
    const oldGo = go;
    go = function (destination, ...args) {
        return oldGo(destination === 'analysis' ? 'statistics' : destination, ...args);
    };
})();
