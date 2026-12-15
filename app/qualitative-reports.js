// Generated from app/qualitative-reports.ts by npm run compile.
const reportLabels = {
    ...ReportModel.terms,
    "stage": ["שלב 5 · פרשנות, התאמה ודוח מחקר", "Stage 5 · Interpretation, alignment and reporting", "المرحلة 5 · التفسير والمواءمة والتقرير"],
    "shortcut": ["פרשנות ודוח", "Interpretation and report", "التفسير والتقرير"],
    "unsaved": ["לצאת בלי לשמור את השינויים בדוח?", "Leave without saving report changes?", "هل تريدون المغادرة دون حفظ تغييرات التقرير؟"],
    "loading": ["טוען דוח מחקר…", "Loading research report…", "جارٍ تحميل تقرير البحث…"],
    "source": ["גרסת תמות", "Theme version", "نسخة الموضوعات"],
    "next": ["השלימו ואשרו את מפת התמות לפני הכנת הדוח.", "Review and approve the thematic map before drafting the report.", "راجعوا خريطة الموضوعات واعتمدوها قبل إعداد التقرير."],
    "openThemes": ["למפת התמות", "Open thematic map", "فتح خريطة الموضوعات"],
    "fork": ["גרסה חדשה", "New version", "نسخة جديدة"],
    "revalidate": ["עדכון לפי המקורות הנוכחיים", "Revise using current sources", "تحديث حسب المصادر الحالية"],
    "replacement": ["דוח קודם נשמר בהיסטוריה. תמות חדשות מתחילות דוח ריק. מקורות שהשתנו דורשים בחירה ואימות מחדש.", "The previous report stays in history. New themes start a blank report. Select and verify changed sources again.", "يبقى التقرير السابق في السجل. تبدأ الموضوعات الجديدة بتقرير فارغ. اختاروا المصادر المتغيّرة وتحقّقوا منها مجددًا."],
    "assessment": ["שאלות ומטרות", "Questions and objectives", "الأسئلة والأهداف"],
    "research": ["תקציר ושיטה", "Summary and method", "الملخص والمنهج"],
    "literature": ["דיון ומקורות", "Discussion and sources", "المناقشة والمصادر"],
    "qualityTab": ["איכות ואתיקה", "Quality and ethics", "الجودة والأخلاقيات"],
    "anonymous": ["הכנה לפרסום", "Prepare for publication", "الإعداد للنشر"],
    "reviewTab": ["בדיקה וייצוא", "Review and export", "المراجعة والتصدير"],
    "counts": ["סעיפים שהוערכו", "Items assessed", "البنود المقيّمة"],
    "verifiedCount": ["מקורות שסומנו כמאומתים", "Sources marked verified", "مصادر حُدّدت كموثّقة"],
    "choose": ["בחירת שאלה או מטרה", "Select a question or objective", "اختيار سؤال أو هدف"],
    "insufficientHelp": ["אם אין די ראיות, תארו את הפער בלבד. הסירו טענות, מסקנות והמלצות לפני הגשה.", "For insufficient evidence, describe the gap only. Remove claims, conclusions and recommendations before submission.", "عند نقص الأدلة، صفوا الفجوة فقط. احذفوا الادعاءات والاستنتاجات والتوصيات قبل التقديم."],
    "linkHelp": ["בחרו תמות מתאימות ופתחו אותן לבדיקת הציטוטים. הבחירה מוגבלת לתמות מקושרות או לממצאים שעלו מהחומר.", "Choose relevant themes and expand them to inspect quotations. Only linked themes and emergent findings are listed.", "اختاروا الموضوعات المناسبة وافتحوها لمراجعة الاقتباسات. تظهر الموضوعات المرتبطة والنتائج الناشئة فقط."],
    "noTheme": ["אין תמה מקושרת. תעדו את הפער או חזרו לבדיקת התמות.", "No eligible theme. Document the gap or review the thematic map.", "لا يوجد موضوع مرتبط. وثّقوا الفجوة أو راجعوا خريطة الموضوعات."],
    "inspection": ["בדיקת ציטוטים והקשר", "Inspect extracts and context", "مراجعة المقتطفات والسياق"],
    "researchHelp": ["תארו רק הליכים שבוצעו. סיכומי הראיונות, הקידוד והתמות ייכללו בדוח החסוי מהגרסאות שאושרו.", "Describe only completed procedures. The confidential report includes interview summaries, coding and themes from the approved versions.", "صفوا الإجراءات المنفّذة فقط. يتضمن التقرير السري ملخصات المقابلات والترميز والموضوعات من النسخ المعتمدة."],
    "literatureHelp": ["בחרו מקורות מספריית המחקר ובדקו אותם בעצמכם. מקור שלא אומת יישאר בגדר הצעה ולא ייכלל בדוח. אם אין מקור מאומת, תעדו את המגבלה.", "Select and check sources in the study library. Unverified suggestions stay outside the report. Record the limitation if no reference is verified.", "اختاروا مصادر من مكتبة الدراسة وراجعوها بأنفسكم. لا تظهر الاقتراحات غير الموثّقة في التقرير. اشرحوا القيود عند غياب مصدر موثّق."],
    "addReference": ["הוספת מקור מהספרייה", "Add a library source", "إضافة مصدر من المكتبة"],
    "noLibrary": ["אין עוד מקורות משויכים זמינים לבחירה.", "No additional study sources are available.", "لا توجد مصادر أخرى مرتبطة بالدراسة للاختيار."],
    "removeReference": ["הסרת הקישור למקור", "Remove source link", "إزالة رابط المصدر"],
    "removeCheck": ["להסיר את הקישור ואת הערות האימות מהטיוטה? המקור בספרייה יישמר.", "Remove this link and its verification notes from the draft? The library source will be preserved.", "هل تريدون إزالة الرابط وملاحظات التحقق من المسودة؟ سيبقى المصدر في المكتبة."],
    "release": ["אישור הכללת הציטוט הביבליוגרפי המלא בעותק לפרסום", "Include this full bibliographic citation in the publication copy", "السماح بإدراج بيانات هذا المرجع كاملة في نسخة النشر"],
    "appendixOK": ["אני מאשר את הנספח לדוח החסוי בלבד", "I authorize this appendix for the confidential report only", "أسمح بإدراج هذا الملحق في التقرير السري فقط"],
    "publicOpt": ["הכנת עותק אנונימי נוסף לפרסום", "Prepare a separate anonymized publication copy", "إعداد نسخة منفصلة مجهولة الهوية للنشر"],
    "publicHelp": ["נסחו מחדש ללא פרטים מזהים וסמנו השמטות. כללו גם מגבלות, אתיקה וגילוי על שימוש בבינה מלאכותית. בדקו שמזהי הסעיפים והתמות אינם מאפשרים זיהוי. המקורות ייכללו רק באישור נפרד בלשונית הדיון.", "Write a deidentified version and mark redactions. Include limitations, ethics and AI disclosure. Check that item and theme aliases cannot identify anyone. Clear individual references in Discussion and sources.", "اكتبوا نسخة خالية من معلومات التعريف وحدّدوا مواضع الحذف. أدرجوا القيود والأخلاقيات والإفصاح عن الذكاء الاصطناعي. تأكّدوا من أن رموز البنود والموضوعات لا تكشف هوية أحد. اسمحوا بإدراج كل مرجع في قسم المناقشة والمصادر."],
    "publicRemove": ["למחוק מהטיוטה את הנוסח לפרסום ואת הרשאות הפרסום למקורות?", "Remove publication text and citation clearances from this draft?", "هل تريدون حذف نص النشر وأذونات نشر المراجع من هذه المسودة؟"],
    "publicCheck": ["בדקתי את הנוסח האנונימי ואת המקורות המותרים ואישרתי שאין פרטים מזהים.", "I reviewed the anonymized text and cleared references and checked for identifying details.", "راجعت النص المجهول الهوية والمراجع المصرح بها وتأكدت من خلوّها من معلومات التعريف."],
    "researchCheck": ["בדקתי את הממצאים, הפרשנות, ההמלצות ומקורות הראיות בעצמי.", "I reviewed the findings, interpretation, recommendations and evidence myself.", "راجعت النتائج والتفسير والتوصيات والأدلة بنفسي."],
    "decisionNote": ["הערה להחלטה", "Decision note", "ملاحظة القرار"],
    "approve": ["אישור הדוח", "Approve report", "اعتماد التقرير"],
    "reject": ["החזרה לתיקון", "Return for revision", "إعادة للتعديل"],
    "save": ["שמירת טיוטת דוח", "Save report draft", "حفظ مسودة التقرير"],
    "submit": ["העברה לבדיקת החוקר", "Submit for researcher review", "إرسال لمراجعة الباحث"],
    "saved": ["גרסת הדוח נשמרה.", "Report version saved.", "حُفظت نسخة التقرير."],
    "download": ["הורדת קובץ Word", "Download Word document", "تنزيل ملف Word"],
    "edition": ["סוג הדוח", "Report edition", "نوع التقرير"],
    "exportLanguage": ["שפת כותרות הדוח", "Report heading language", "لغة عناوين التقرير"],
    "languageHelp": ["שפת הכותרות נפרדת משפת הממשק. הטקסטים והציטוטים נשארים בשפה שבה נכתבו.", "The heading language is independent of the interface. Text and quotations stay in their original language.", "لغة العناوين مستقلة عن لغة الواجهة. تبقى النصوص والاقتباسات بلغتها الأصلية."],
    "privateCheck": ["הקובץ כולל מידע חסוי וציטוטים מקוריים. אשמור אותו במקום מוגן.", "The file includes confidential details and original quotations. I will store it securely.", "يحتوي الملف على تفاصيل سرية واقتباسات أصلية. سأحفظه في مكان آمن."],
    "publicDownload": ["בחרתי בעותק האנונימי המאושר. אבדוק את הקובץ לפני שיתוף.", "I selected the approved anonymized copy. I will check the file before sharing.", "اخترت النسخة المجهولة الهوية المعتمدة وسأراجع الملف قبل مشاركته."],
    "saveFirst": ["שמרו את הטיוטה לפני הורדת הדוח.", "Save the draft before downloading the report.", "احفظوا المسودة قبل تنزيل التقرير."],
    "exportFailed": ["לא ניתן להוריד את הדוח. בדקו את הגרסה ונסו שוב.", "Unable to download this report. Check its version and try again.", "تعذر تنزيل التقرير. راجعوا النسخة وحاولوا مرة أخرى."],
    "ready": ["הדוח אושר. אפשר להוריד אותו בלשונית בדיקה וייצוא.", "Report approved. Download it under Review and export.", "اعتُمد التقرير. يمكن تنزيله من قسم المراجعة والتصدير."],
    "nextAnswer": ["לסעיף הבא", "Next item", "البند التالي"],
    "previousAnswer": ["לסעיף הקודם", "Previous item", "البند السابق"],
};
for (const [he, en, ar] of Object.values(reportLabels)) {
    (window.MerhavMessages ||= {})[he] ??= [en, ar];
}
async function mountQualitativeReports(root, paper) {
    const paperId = paper.id;
    const pendingSetup = () => !!QualitativeSetup.pendingReview(paper, qualitativeDrafts.get(paperId)?.draft);
    const tabs = ['assessment', 'research', 'literature', 'qualityTab', 'anonymous', 'reviewTab'];
    let result;
    let source, draft;
    let index;
    let tab = 'assessment', selected = 0;
    let reviewing = false, dirty = false, busy = false, forking = false;
    let decisionName = '', note = '', checked = false, cleared = false, confirmed = false;
    let audience = 'confidential', language = window.MerhavUI?.language || 'he';
    const data = () => draft || result.selected;
    const current = () => result.selected?.id === result.versions[0]?.id;
    const find = (selector) => root.querySelector(selector);
    const label = (k) => reportLabels[k][{ en: 1, he: 0, ar: 2 }[window.MerhavUI?.language || 'he']];
    const t = (k) => esc(label(k));
    const panel = '[data-q5-panel]';
    const action = (id, key, primary = false, extra = '') => `<button type="button" data-q5="${id}" ${primary ? 'class="primary"' : ''} ${extra}>${Object.hasOwn(reportLabels, key) ? t(key) : esc(uiText(key))}</button>`;
    const copy = (value) => `<p class="q3-copy" dir="auto">${esc(value)}</p>`;
    const selectOption = (value, name, choice) => `<option dir="auto" value="${esc(value)}" ${choice === value ? 'selected' : ''}>${esc(name)}</option>`;
    const check = (name, title, on, value = '', locked = false) => `<label class="interview-checkbox"><input type="checkbox" name="${name}" value="${esc(value)}" ${on ? 'checked' : ''} ${locked ? 'disabled' : ''}>
      <span>${title}</span></label>`;
    function field(name, key, value, limit = 20000, editable = !!draft) {
        return editable ? `<label>${t(key)}<textarea dir="auto" name="${name}" maxlength="${limit}" rows="3">\n${esc(value)}</textarea></label>` :
            `<div><strong>${t(key)}</strong>${copy(value || label('empty'))}</div>`;
    }
    const narrative = (...keys) => keys.map(k => field('n-' + k, k, data().narrative[k])).join('');
    const item = (id) => source.allItems.find(i => i.id === id);
    const alias = (id) => ReportModel.label(source, id);
    const themeId = (id) => ReportModel.alias(source, id);
    function updateDirty() {
        const unsaved = dirty || !!note || !!decisionName || checked || cleared;
        root.toggleAttribute('data-reports-unsaved', unsaved);
        if (unsaved)
            window.addEventListener('beforeunload', guardUnsavedCoding);
        else
            window.removeEventListener('beforeunload', guardUnsavedCoding);
        const mark = find('[data-q5-dirty]');
        if (mark)
            mark.textContent = uiText(dirty ? 'שינויים שטרם נשמרו' : result.selected ? 'הטיוטה נשמרה' : 'טרם נשמרה טיוטה');
    }
    function warn(message, selector) {
        const alert = find('[data-q5-error]');
        alert.hidden = false;
        alert.textContent = uiText(message);
        const target = selector && find(selector);
        if (target) {
            target.setAttribute('aria-describedby', alert.id);
            target.focus();
        }
        else
            alert.focus();
    }
    function open(reply, fork = false) {
        result = reply;
        source = fork && reply.stale ? reply.replacement : reply.source;
        const editable = source && current() && (!reply.stale || fork) && !pendingSetup();
        const v = reply.selected;
        draft = editable && (fork || !v || v.status === 'draft') ? ReportModel.blank(source, v) : undefined;
        if (source)
            index = ThemeReview.index(source);
        reviewing = !!(editable && !fork && v?.status === 'in-review');
        forking = dirty = fork;
        note = decisionName = '';
        checked = cleared = confirmed = false;
        audience = 'confidential';
        selected = 0;
        tab = reviewing || (!draft && v) ? 'reviewTab' : 'assessment';
    }
    async function load(versionId = '') {
        root.removeAttribute('data-reports-unsaved');
        window.removeEventListener('beforeunload', guardUnsavedCoding);
        root.setAttribute('aria-busy', 'true');
        root.innerHTML = `<p role="status">${t('loading')}</p>`;
        try {
            const reply = await api(('/api/qualitative-reports?' + new URLSearchParams({ paperId, versionId })));
            if (!root.isConnected)
                return;
            open(reply);
            render();
        }
        catch (error) {
            root.innerHTML = `<p role="alert">${esc(uiText(error.message))}</p>${action('reload', 'הטעינה מחדש')}`;
        }
        finally {
            root.removeAttribute('aria-busy');
        }
    }
    function header() {
        const v = result.selected;
        const stale = !forking && (result.stale || pendingSetup());
        const canFork = v && current() && !draft && !pendingSetup() && (result.stale ? result.replacement : ['approved', 'rejected'].includes(v.status));
        const number = forking ? (v?.number || 0) + 1 : v?.number || 1;
        return `<div class="qualitative-summary">
      <strong data-q5-status>${draft || v ? t(draft ? 'draft' : v.status) + ' · ' + number : t('report')}</strong>
      ${source ? `<span>${t('source')} · <bdi>${source.themeNumber}</bdi></span>` : ''}
      ${result.versions.length > 1 || forking ? `<label>${t('version')}<select data-q5-versions>
        ${forking ? selectOption('', label('draft') + ' · ' + number, '') : ''}
        ${result.versions.map(row => selectOption(row.id, row.number + ' · ' + label(row.status), forking ? '' : v.id)).join('')}</select></label>` : ''}
      ${canFork ? action('fork', stale ? 'revalidate' : 'fork', true) : ''}
    </div>
    ${stale ? `<div class="qualitative-notice" data-q5-stale><strong>${t('staleLabel')}</strong>
      <p>${t('stale')}</p>${canFork ? t('replacement') : action('themes', 'openThemes')}</div>` : ''}
    ${!draft && v?.decision ? `<section class="q3-line">
      <strong>${t('researcher')}</strong><bdi>${esc(date(v.decision.at))}</bdi>
      ${qualitativeAttribution({ approvedBy: v.decision.actor }, '', 'נבדק על ידי')}${copy(v.decision.note)}</section>` : ''}
    ${!draft && !stale && result.approved ? `<p class="qualitative-notice" data-q5-ready>${t('ready')}</p>` : ''}`;
    }
    function evidence(v) {
        return `<details class="q5-evidence"><summary>${t('inspection')} · ${v.evidence.length}</summary>
      ${copy(v.meaning)}
      <strong>${t('countercases')}</strong>${copy(v.countercases)}
      ${v.evidence.map(e => {
            const a = index.assignments.get(e.assignmentId);
            const tr = source.translations.find(r => r.assignmentId === a.id);
            const url = interviewHash({ paperId, id: a.interviewId }, { id: a.versionId }, { id: a.segmentId });
            return `<article class="q3-stack q3-quote">
          <div class="q3-line"><bdi>${esc(index.categories.get(e.categoryId).name)}</bdi>
            <bdi>${esc(index.codes.get(a.codeId).name)}</bdi>
            <span class="q3-chip" data-role="${e.role}">${t(e.role)}</span></div>
          <a target="_blank" rel="noopener noreferrer" href="${esc(url)}">${t('original')} · <bdi>${esc(a.participantCode)} ${esc(a.timestamp || '')}</bdi></a>
          <blockquote dir="auto">${esc(a.quote)}</blockquote>
          ${tr ? `<strong>${t('translation')} · <bdi>${esc(tr.language)}</bdi></strong>${copy(tr.text)}` : ''}
          ${copy(a.context)}${e.reason ? copy(e.reason) : ''}
        </article>`;
        }).join('')}</details>`;
    }
    function exclusions() {
        const excluded = source.allItems.filter(i => !ReportModel.inScope(i) || i.classification === 'mixed' || i.scope === 'not-answerable');
        return !excluded.length ? '' : `<section class="qualitative-notice q3-stack" data-q5-excluded>
      <strong>${t('excluded')}</strong>
      ${excluded.map(i => `<div><span class="q3-chip">${alias(i.id)} · ${t(i.classification)}</span>
        <bdi>${esc(i.original)}</bdi>${i.classification === 'mixed' ? `<p>${t('quantitative')} · <bdi>${esc(i.quantitativeComponent)}</bdi></p>` : ''}
        </div>`).join('')}</section>`;
    }
    function assessment() {
        const rows = data().answers, row = rows[selected];
        if (!row)
            return exclusions();
        const subject = item(row.itemId);
        const available = ReportModel.availableThemes(source, row.itemId);
        const links = source.allItems.filter(i => ReportModel.inScope(i) && i.kind === 'question');
        return `<div class="q3-line">
      <label>${t('choose')}<select name="item">
        ${rows.map((r, i) => selectOption(String(i), alias(r.itemId) + ' · ' + item(r.itemId).original, String(selected))).join('')}
      </select></label>${action('prev', 'previousAnswer', false, selected ? '' : 'disabled')}
        ${action('next', 'nextAnswer', false, selected + 1 === rows.length ? 'disabled' : '')}</div>
      <section class="qualitative-section q3-stack q5-subject">
        <div class="q3-line"><strong>${alias(subject.id)} · ${t(subject.kind === 'question' ? 'question' : 'objective')}</strong>
          <span class="q3-chip">${t(subject.classification)}</span></div>
        <h3 dir="auto">${esc(subject.original)}</h3>
        ${subject.classification === 'mixed' ? `<div><strong>${t('component')}</strong>${copy(subject.qualitativeComponent)}<p>${t('qualitativeOnly')}</p></div>` : ''}
        ${subject.scope === 'partial' ? `<span>${t('scope')} · ${t('partial')}</span>` : ''}
      </section>
      <div class="q3-cards">
        <section class="qualitative-section q3-stack">
          <h3>${t('link')}</h3>
          <p class="qualitative-help">${t(available.length ? 'linkHelp' : 'noTheme')}</p>
          ${available.map(v => `<div class="q3-code q3-stack">
            ${check('theme', themeId(v.id) + ' · <bdi>' + esc(v.title) + '</bdi>', row.themeIds.includes(v.id), v.id, !draft)}
            ${v.emergent ? `<span class="q3-chip">${t('emergent')}</span>` : ''}
            ${evidence(v)}</div>`).join('')}
          ${subject.kind === 'objective' && links.length ? `<fieldset class="q3-stack"><legend>${t('questions')}</legend>
            ${links.map(i => check('question', alias(i.id) + ' · <bdi>' + esc(i.original) + '</bdi>', row.questionIds.includes(i.id), i.id, !draft)).join('')}
          </fieldset>` : ''}
        </section>
        <section class="qualitative-section q3-stack">
          <label>${t('coverage')}<select name="coverage" ${draft ? '' : 'disabled'}>
            ${ReportModel.choices(subject).map(c => selectOption(c, label(c), row.coverage)).join('')}
          </select></label>
          ${row.coverage === 'insufficient' ? `<p class="qualitative-help">${t('insufficientHelp')}</p>` : ''}
          ${ReportModel.answerKeys.filter(k => row.coverage !== 'insufficient' || k === 'gap' || !!row[k]).map(k => field('a-' + k, k, row[k], 12000)).join('')}
        </section>
      </div>${exclusions()}`;
    }
    function research() {
        return `<p class="qualitative-help">${t('researchHelp')}</p><div class="q3-cards">
      <section class="qualitative-section q3-stack">${narrative('title', 'summary', 'problem', 'scope')}</section>
      <section class="qualitative-section q3-stack">
        <h3>${t('method')} · <bdi>${esc(qualitativeLinkLabel(source.method, { itemId: '', track: 'qualitative', method: source.method.name }))}</bdi></h3>
        ${copy(source.method.adaptation)}${narrative('procedures', 'sampling', 'collection', 'profiles')}</section></div>`;
    }
    function literature() {
        const refs = data().references;
        const available = source.library.filter(c => !refs.some(r => r.sourceId === c.sourceId));
        return `<p class="qualitative-help">${t('literatureHelp')}</p>
      <section class="qualitative-section q3-stack">
        ${narrative('discussion', 'literatureLimits', 'contribution')}
        ${draft ? available.length ? `<label>${t('addReference')}<select name="addReference">
          <option value="">—</option>${available.map(c => selectOption(c.sourceId, c.citation, '')).join('')}</select></label>` : t('noLibrary') : ''}
      </section>
      <div class="q3-cards">${refs.map((r, i) => `<section class="qualitative-section q3-stack" data-q5-ref="${i}">
        <h3 dir="auto">${esc(r.citation)}</h3>
        ${check('verified', t('verified'), r.verified, '', !draft)}
        ${field('verification', 'verification', r.verification, 4000)}
        ${field('discussion', 'relation', r.discussion, 12000)}
        <fieldset class="q3-stack"><legend>${t('link')}</legend>
          ${source.themes.map(v => check('refTheme', themeId(v.id) + ' · <bdi>' + esc(v.title) + '</bdi>', r.themeIds.includes(v.id), v.id, !draft)).join('')}
        </fieldset>
        ${data().publication && r.verified ? check('release', t('release'), r.release, '', !draft) : ''}
        ${draft ? action('removeReference', 'removeReference') : ''}
      </section>`).join('')}</div>`;
    }
    function quality() {
        return `<div class="q3-cards"><section class="qualitative-section q3-stack">${narrative('limitations', 'reflexivity', 'quality', 'ethics')}</section>
      <section class="qualitative-section q3-stack">${narrative('ai', 'proposals', 'appendix')}
        ${check('appendixAuthorized', t('appendixOK'), data().appendixAuthorized, '', !draft)}</section></div>`;
    }
    function anonymous() {
        const publicText = data().publication;
        return `<section class="qualitative-section q3-stack">
      ${check('publication', t('publicOpt'), !!publicText, '', !draft)}
      <p>${t('publicHelp')}</p>
      ${publicText ? `<div class="q3-cards">${ReportModel.publicationKeys.map(k => field('p-' + k, k, publicText[k])).join('')}</div>
        <strong>${t('references')}</strong>
        ${data().references.filter(r => r.release).map(r => copy(r.citation)).join('') || t('empty')}` : ''}
    </section>`;
    }
    function exportsPanel() {
        const canPublish = result.approved && result.selected?.decision?.publicationReviewed && !pendingSetup();
        if (!result.selected || forking || dirty)
            return `<p class="qualitative-help">${t('saveFirst')}</p>`;
        return `<section class="qualitative-section q3-stack">
      <h3>${t('download')}</h3>
      ${result.approved && !pendingSetup() ? '' : `<p class="qualitative-notice">${t('provisional')}</p>`}
      <div class="q3-cards">
        <label>${t('edition')}<select name="audience">
          ${selectOption('confidential', label('confidential'), audience)}
          ${canPublish ? selectOption('publication', label('publication'), audience) : ''}</select></label>
        <label>${t('exportLanguage')}<select name="language">
          ${selectOption('he', 'עברית', language)}${selectOption('ar', 'العربية', language)}${selectOption('en', 'English', language)}</select></label>
      </div>
      <p class="qualitative-help">${t('languageHelp')}</p>
      ${check('confirmExport', t(audience === 'publication' ? 'publicDownload' : 'privateCheck'), confirmed)}
      <div>${action('download', 'download', true, confirmed ? '' : 'disabled')}</div></section>`;
    }
    function review() {
        return `<section class="qualitative-section q3-stack">
        <h3>${t('alignment')}</h3>
        ${data().answers.map((a, i) => `<div class="q5-row">
          <button type="button" data-q5="inspect" data-index="${i}"><bdi>${alias(a.itemId)} · ${esc(item(a.itemId).original)}</bdi></button>
          <span class="q3-chip">${t(a.coverage)}</span><bdi>${[...a.questionIds.map(alias), ...a.themeIds.map(themeId)].join(' · ') || '—'}</bdi>
        </div>`).join('')}
        <details><summary>${t('report')} · ${ReportModel.sections.length}</summary><ol>
          ${ReportModel.sections.map(k => `<li>${t(k)}</li>`).join('')}</ol></details>
      </section>
      ${exclusions()}
      ${reviewing ? `<section class="qualitative-section q3-stack">
        <h3>${t('researcher')}</h3>
        ${qualitativeAttribution(undefined, decisionName)}
        ${field('decisionNote', 'decisionNote', note, 4000, true)}
        ${check('reviewed', t('researchCheck'), checked)}
        ${data().publication ? check('cleared', t('publicCheck'), cleared) : ''}
        <div class="q3-line">${action('approve', 'approve', true)}${action('reject', 'reject')}</div>
      </section>` : ''}
      ${exportsPanel()}`;
    }
    function work() {
        if (!source || !data())
            return `<div class="q3-stack"><p>${t('next')}</p>
      <div>${pendingSetup() ? action('setup', 'הגדרת המחקר') : action('themes', 'openThemes', true)}</div></div>`;
        const d = data();
        const panels = { assessment, research, literature, qualityTab: quality, anonymous, reviewTab: review };
        return `<div class="q3-line q3-counts">
      <strong>${t('counts')} · <bdi dir="ltr" data-q5-count>${d.answers.filter(r => r.coverage !== 'pending').length} / ${d.answers.length}</bdi></strong>
      <span>${t('verifiedCount')} · ${d.references.filter(r => r.verified).length}</span>
      <span class="q3-chip">${t('confidential')}</span></div>
      <div class="analysis-track-switch" role="group" aria-label="${t('report')}">
        ${tabs.map(k => action('tab-' + k, k, false, `aria-pressed="${k === tab}"`)).join('')}
      </div>
      <div class="q3-stack" data-q5-panel tabindex="-1">${panels[tab]()}</div>
      ${draft ? `<div class="qualitative-actions"><span data-q5-dirty role="status" class="qualitative-help"></span>
        <div class="q3-line">${action('save', 'save', true)}${action('submit', 'submit')}</div></div>` : ''}`;
    }
    function render(focus) {
        root.innerHTML = `<div class="q3-stack">${header()}
      <div class="qualitative-notice" id="q5-error" tabindex="-1" role="alert" data-q5-error hidden></div>
      ${work()}</div>`;
        updateDirty();
        if (focus)
            find(focus)?.focus();
    }
    function changed(focus) {
        dirty = true;
        confirmed = false;
        if (focus)
            render(focus);
        else
            updateDirty();
    }
    function preflight(d) {
        function missing(page, key, target) {
            tab = page;
            render();
            warn(label(key), target);
            return false;
        }
        for (const [i, row] of d.answers.entries()) {
            const absent = ReportModel.answerKeys.find(k => row.coverage === 'insufficient' ?
                (k === 'gap' ? !row[k].trim() : !!row[k].trim()) : (!row[k].trim() && (k !== 'gap' || row.coverage === 'partial')));
            if (row.coverage === 'pending' || absent || (row.coverage !== 'insufficient' && !row.themeIds.length)) {
                selected = i;
                return missing('assessment', 'answersError', row.coverage === 'pending' ? '[name="coverage"]' :
                    absent ? `[name="a-${absent}"]` : '[name="theme"]');
            }
        }
        for (const key of ReportModel.narrativeKeys) {
            if (key === 'appendix' || key === 'proposals' || key === 'literatureLimits' || d.narrative[key].trim())
                continue;
            const page = ['discussion', 'contribution'].includes(key) ? 'literature' :
                ['limitations', 'reflexivity', 'quality', 'ethics', 'ai'].includes(key) ? 'qualityTab' : 'research';
            return missing(page, 'narrativeError', `[name="n-${key}"]`);
        }
        if (!d.references.some(r => r.verified) && !d.narrative.literatureLimits.trim())
            return missing('literature', 'referencesError', '[name="n-literatureLimits"]');
        for (const [i, r] of d.references.entries())
            if (r.verified) {
                const key = !r.verification.trim() ? 'verification' : !r.discussion.trim() ? 'discussion' : !r.themeIds.length ? 'refTheme' : '';
                if (key)
                    return missing('literature', 'referencesError', `[data-q5-ref="${i}"] [name="${key}"]`);
            }
        if (!!d.narrative.appendix.trim() !== d.appendixAuthorized)
            return missing('qualityTab', 'appendixOK', '[name="appendixAuthorized"]');
        if (d.publication)
            for (const key of ReportModel.publicationKeys) {
                if (!d.publication[key].trim())
                    return missing('anonymous', 'privacy', `[name="p-${key}"]`);
            }
        return true;
    }
    async function download() {
        if (dirty || forking || !result.selected || !confirmed)
            return warn(label('exportError'));
        const request = { action: 'export', versionId: result.selected.id, paperId,
            expectedRevision: result.revision, language, audience, confirmed };
        busy = root.inert = true;
        root.setAttribute('aria-busy', 'true');
        try {
            const response = await fetch('/api/qualitative-reports', { method: 'POST', headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(request), cache: 'no-store', signal: AbortSignal.timeout(90000) });
            if (!response.ok) {
                const detail = await response.json().catch(() => null);
                throw Error(detail?.error || label('exportFailed'));
            }
            if (!response.headers.get('Content-Type')?.includes('wordprocessingml'))
                throw Error(label('exportFailed'));
            const blob = await response.blob();
            if (!root.isConnected)
                return;
            const a = document.createElement('a');
            const url = URL.createObjectURL(blob);
            a.href = url;
            a.download = `research-${audience}-v${result.selected.number}-${language}.docx`;
            a.click();
            setTimeout(() => URL.revokeObjectURL(url), 30000);
            confirmed = false;
            render();
        }
        catch (error) {
            root.inert = false;
            warn(error.message);
        }
        finally {
            busy = root.inert = false;
            root.removeAttribute('aria-busy');
        }
    }
    async function persist(action) {
        const base = { paperId, expectedRevision: result.revision };
        let body;
        if (action === 'draft' || action === 'submit') {
            if (!draft || (action === 'submit' && !preflight(draft)))
                return;
            body = { ...base, action, draft, replaces: forking ? result.selected?.id : undefined };
        }
        else {
            if (!reviewing)
                return;
            if (!checked)
                return warn(label('review'), '[name="reviewed"]');
            if (action === 'reject' && !note.trim())
                return warn(label('returnReason'), '[name="decisionNote"]');
            const publicationReviewed = action === 'approve' && !!data().publication;
            if (publicationReviewed && !cleared)
                return warn(label('privacy'), '[name="cleared"]');
            body = { ...base, action, versionId: result.selected.id, reviewedByHuman: true, note, publicationReviewed,
                researcherName: qualitativeAccount() ? undefined : decisionName };
        }
        busy = root.inert = true;
        root.setAttribute('aria-busy', 'true');
        try {
            const reply = await queuedMutation('/api/qualitative-reports', body);
            acceptSavedState(reply.state);
            if (!root.isConnected)
                return;
            const prior = { tab, selected };
            open(reply);
            if (action === 'draft')
                ({ tab, selected } = prior);
            render();
            toast(label('saved'));
        }
        catch (error) {
            root.inert = false;
            warn(error.message);
        }
        finally {
            busy = root.inert = false;
            root.removeAttribute('aria-busy');
        }
    }
    function reference(el) {
        return data().references[Number(el.closest('[data-q5-ref]').dataset.q5Ref)];
    }
    const toggle = (list, el) => el.checked ? [...list, el.value] : list.filter(id => id !== el.value);
    root.addEventListener('input', event => {
        const el = event.target;
        if (busy || !(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement))
            return;
        const k = el.name;
        if (el.dataset.qualField === 'researcherName')
            decisionName = el.value;
        else if (k === 'decisionNote')
            note = el.value;
        else if (draft && el instanceof HTMLTextAreaElement) {
            if (k.startsWith('a-'))
                draft.answers[selected][k.slice(2)] = el.value;
            else if (k.startsWith('n-'))
                draft.narrative[k.slice(2)] = el.value;
            else if (k.startsWith('p-') && draft.publication)
                draft.publication[k.slice(2)] = el.value;
            else if (k === 'verification' || k === 'discussion')
                reference(el)[k] = el.value;
            else
                return;
            return changed();
        }
        else
            return;
        updateDirty();
    });
    root.addEventListener('change', event => {
        const el = event.target;
        if (busy || !(el instanceof HTMLInputElement || el instanceof HTMLSelectElement))
            return;
        const k = el.name;
        if (el instanceof HTMLSelectElement) {
            if (el.hasAttribute('data-q5-versions')) {
                if (root.hasAttribute('data-reports-unsaved') && !confirm(label('unsaved'))) {
                    el.value = forking ? '' : result.selected.id;
                    return;
                }
                return load(el.value);
            }
            if (k === 'item') {
                selected = Number(el.value);
                return render('[name="item"]');
            }
            if (k === 'audience' || k === 'language') {
                if (k === 'audience')
                    audience = el.value;
                else
                    language = el.value;
                confirmed = false;
                return render(`[name="${k}"]`);
            }
            if (!draft)
                return;
            if (k === 'coverage') {
                draft.answers[selected].coverage = el.value;
                return changed('[name="coverage"]');
            }
            if (k === 'addReference') {
                const citation = source.library.find(c => c.sourceId === el.value);
                if (!citation)
                    return;
                draft.references.push({ ...citation, verified: false, verification: '', discussion: '', themeIds: [], release: false });
                return changed(`[data-q5-ref="${draft.references.length - 1}"] [name="verified"]`);
            }
            return;
        }
        if (k === 'confirmExport') {
            confirmed = el.checked;
            find('[data-q5="download"]').disabled = !confirmed;
            return;
        }
        if (k === 'reviewed' || k === 'cleared') {
            if (k === 'reviewed')
                checked = el.checked;
            else
                cleared = el.checked;
            return updateDirty();
        }
        if (!draft)
            return;
        const row = draft.answers[selected];
        if (k === 'publication') {
            if (!el.checked && !confirm(label('publicRemove'))) {
                el.checked = true;
                return;
            }
            draft.publication = el.checked ? ReportModel.empty(ReportModel.publicationKeys) : null;
            if (!draft.publication)
                draft.references.forEach(r => r.release = false);
            return changed('[name="publication"]');
        }
        if (k === 'theme')
            row.themeIds = toggle(row.themeIds, el);
        else if (k === 'question')
            row.questionIds = toggle(row.questionIds, el);
        else if (k === 'appendixAuthorized')
            draft.appendixAuthorized = el.checked;
        else if (k === 'verified') {
            const r = reference(el);
            r.verified = el.checked;
            if (!r.verified)
                r.release = false;
            return changed(`[data-q5-ref="${draft.references.indexOf(r)}"] [name="verified"]`);
        }
        else if (k === 'release')
            reference(el).release = el.checked;
        else if (k === 'refTheme')
            reference(el).themeIds = toggle(reference(el).themeIds, el);
        else
            return;
        changed();
    });
    root.addEventListener('click', event => {
        const hit = event.target instanceof Element ? event.target.closest('button[data-q5]') : null;
        const key = hit?.dataset.q5;
        if (busy || !hit || !key)
            return;
        if (key === 'themes')
            return go('qualitative', paperId, { themes: true });
        if (key === 'setup')
            return go('qualitative', paperId);
        if (key === 'reload')
            return load();
        if (key === 'fork') {
            open(result, true);
            return render(panel);
        }
        if (key === 'save')
            return persist('draft');
        if (key === 'submit' || key === 'approve' || key === 'reject')
            return persist(key);
        if (key === 'download')
            return download();
        if (key.startsWith('tab-')) {
            tab = key.slice(4);
            return render(`[data-q5="${key}"]`);
        }
        if (key === 'inspect' || key === 'prev' || key === 'next') {
            tab = 'assessment';
            selected = key === 'inspect' ? Number(hit.dataset.index) : selected + (key === 'next' ? 1 : -1);
            return render(panel);
        }
        if (draft && key === 'removeReference' && confirm(label('removeCheck'))) {
            draft.references.splice(draft.references.indexOf(reference(hit)), 1);
            return changed('[name="addReference"]');
        }
    });
    await load();
}
