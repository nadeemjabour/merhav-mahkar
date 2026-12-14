// Generated from app/qualitative-interviews.ts by npm run compile.
let qualitativeInterviewRoute = null;
Object.assign(window.MerhavMessages ||= {}, {
    'שלבי ניתוח איכותני': ['Qualitative analysis stages', 'مراحل التحليل النوعي'],
    'הגדרת המחקר השתנתה. בדקו את ההשפעה על הניתוח ואשרו את ההגדרה מחדש. התמלילים נשמרים.': ['The study setup changed. Review its impact on the analysis and approve the setup again. Transcripts are preserved.', 'تغيّر إعداد البحث. راجعوا أثره في التحليل واعتمدوا الإعداد مجددًا. تبقى التفريغات محفوظة.'],
    'הגדרת המחקר': ['Research setup', 'إعداد البحث'],
    'ראיונות ותמלול': ['Interviews and transcripts', 'المقابلات والتفريغ'],
    'שלב 1 · ראיונות ותמלול': ['Stage 1 · Interviews and transcripts', 'المرحلة 1 · المقابلات والتفريغ'],
    'ראיונות במחקר': ['Study interviews', 'مقابلات الدراسة'],
    'הוספת תמליל': ['Add transcript', 'إضافة تفريغ'],
    'טרם נוספו תמלילים למחקר הזה.': ['There are no transcripts for this study yet.', 'لم تتم إضافة تفريغات لهذه الدراسة بعد.'],
    'קוד משתתף': ['Participant code', 'رمز المشارك'],
    'שפת הריאיון': ['Interview language', 'لغة المقابلة'],
    'תאריך הריאיון': ['Interview date', 'تاريخ المقابلة'],
    'קובץ תמליל (TXT)': ['Transcript file (TXT)', 'ملف التفريغ (TXT)'],
    'או הדבקת תמליל': ['Or paste a transcript', 'أو الصقوا نص التفريغ'],
    'יש לי הרשאה לשמור את התמליל ולעבוד איתו במחקר.': ['I have permission to store and use this transcript in the study.', 'لدي إذن بحفظ هذا التفريغ واستخدامه في الدراسة.'],
    'שמירת תמליל': ['Save transcript', 'حفظ التفريغ'],
    'התמליל נשמר במחקר.': ['The transcript was saved to the study.', 'تم حفظ التفريغ في الدراسة.'],
    'התמליל המאושר': ['Approved transcript', 'التفريغ المعتمد'],
    'תמליל לבדיקה': ['Transcript for review', 'تفريغ للمراجعة'],
    'חזרה לראיונות': ['Back to interviews', 'العودة إلى المقابلات'],
    'גרסת תמליל': ['Transcript version', 'نسخة التفريغ'],
    'קריאה בלבד': ['Read-only', 'للقراءة فقط'],
    'נוסח המקור': ['Original transcript', 'نص التفريغ الأصلي'],
    'קטעי תמליל': ['Transcript segments', 'مقاطع التفريغ'],
    'קטע': ['Segment', 'مقطع'],
    'הקודמים': ['Previous', 'السابقة'],
    'הבאים': ['Next', 'التالية'],
    'קטעים לבדיקה': ['Segments to review', 'مقاطع للمراجعة'],
    'אין קטעים מסומנים לבדיקה.': ['No segments are flagged for review.', 'لا توجد مقاطع محددة للمراجعة.'],
    'לבדיקה': ['Needs review', 'بحاجة إلى مراجعة'],
    'סימון לבדיקה': ['Flag for review', 'تحديد للمراجعة'],
    'קישור לקטע': ['Link to segment', 'رابط إلى المقطع'],
    'מזכר קריאה': ['Familiarization memo', 'مذكرة القراءة'],
    'תצפיות, שאלות ראשוניות וקשר אפשרי למחקר': ['Observations, initial questions, and possible relevance to the study', 'ملاحظات وأسئلة أولية وصلات محتملة بالدراسة'],
    'שמירת טיוטת תמליל': ['Save transcript draft', 'حفظ مسودة التفريغ'],
    'אישור התמליל': ['Approve transcript', 'اعتماد التفريغ'],
    'טיוטת התמליל נשמרה.': ['The transcript draft was saved.', 'تم حفظ مسودة التفريغ.'],
    'התמליל אושר.': ['The transcript was approved.', 'تم اعتماد التفريغ.'],
    'מוכן לקידוד': ['Ready for coding', 'جاهز للترميز'],
    'ממתין לאישור הגדרת המחקר': ['Awaiting research setup approval', 'بانتظار اعتماد إعداد البحث'],
    'ממתין לאישור גרסת התמליל הנוכחית': ['Awaiting approval of the current transcript version', 'بانتظار اعتماد نسخة التفريغ الحالية'],
    'טוען ראיונות…': ['Loading interviews…', 'جار تحميل المقابلات…'],
    'הטעינה מחדש': ['Reload', 'إعادة التحميل'],
    'אשרו שיש הרשאה לשמירת התמליל ולעבודה איתו במחקר.': ['Confirm permission to store and use the transcript in the study.', 'أكدوا إذن حفظ التفريغ واستخدامه في الدراسة.'],
    'בחרו קובץ TXT או הדביקו תמליל.': ['Choose a TXT file or paste a transcript.', 'اختاروا ملف TXT أو الصقوا نص التفريغ.'],
    'יש לטעון קובץ TXT אחד בקידוד UTF-8.': ['Upload one UTF-8 encoded TXT file.', 'ارفعوا ملف TXT واحدًا بترميز UTF-8.'],
    'הזינו תמליל תקין עד 160,000 תווים.': ['Enter a valid transcript of up to 160,000 characters.', 'أدخلوا نص تفريغ صالحًا حتى 160 ألف حرف.'],
    'התמליל כולל יותר מ־2,000 קטעים. חלקו את הקובץ לפני העלאה.': ['The transcript contains over 2,000 segments. Split it before uploading.', 'يضم التفريغ أكثر من 2,000 مقطع. قسّموه قبل الرفع.'],
    'הזינו קוד משתתף עד 32 תווים.': ['Enter a participant code of up to 32 characters.', 'أدخلوا رمز مشارك لا يتجاوز 32 حرفًا.'],
    'הזינו את שפת הריאיון.': ['Enter the interview language.', 'أدخلوا لغة المقابلة.'],
    'תאריך הריאיון אינו תקין.': ['Invalid interview date.', 'تاريخ المقابلة غير صالح.'],
    'מזהה הריאיון אינו תקין.': ['The interview ID is invalid.', 'معرّف المقابلة غير صالح.'],
    'כבר קיים ריאיון עם המזהה הזה.': ['An interview already uses this ID.', 'توجد مقابلة بهذا المعرّف بالفعل.'],
    'הריאיון לא נמצא במחקר הזה.': ['This interview was not found in the study.', 'المقابلة غير موجودة في هذه الدراسة.'],
    'גרסת התמליל לא נמצאה.': ['Transcript version not found.', 'نسخة التفريغ غير موجودة.'],
    'כל קטע בתמליל חייב להכיל טקסט.': ['Each transcript segment must contain text.', 'يجب أن يحتوي كل مقطع تفريغ على نص.'],
    'רשימת קטעי התמליל אינה תקינה.': ['The list of transcript segments is invalid.', 'قائمة مقاطع التفريغ غير صالحة.'],
    'מזהה קטע התמליל אינו תקין.': ['The transcript segment ID is invalid.', 'معرّف مقطع التفريغ غير صالح.'],
    'מזכר הריאיון ארוך מדי.': ['The interview memo is too long.', 'مذكرة المقابلة أطول من الحد المسموح.'],
    'פעולת תמלול אינה נתמכת.': ['This transcript action is unsupported.', 'هذا الإجراء على التفريغ غير مدعوم.'],
    'סיימו לבדוק את הקטעים המסומנים לפני האישור.': ['Review the flagged segments before approving.', 'راجعوا المقاطع المحددة قبل الاعتماد.'],
    'התמליל עודכן בחלון אחר. פתחו את הגרסה העדכנית.': ['The transcript changed in another window. Open the latest version.', 'تغير التفريغ في نافذة أخرى. افتحوا النسخة الأحدث.']
});
const interviewPageSize = 12;
const transcriptTextLimit = 160000;
const transcriptMemoLimit = 20000;
const interviewText = (label) => esc(uiText(label));
const showInterviews = (paperId, route = {}) => go('qualitative', paperId, { interviews: route });
function interviewHash(interview, version, segment) {
    return '#analyses/qualitative/' + encodeURIComponent(interview.paperId) +
        '/interviews/' + interview.id + '/' + version.id + '/' + segment.id;
}
function interviewImportForm() {
    const t = interviewText;
    return '<form class="qualitative-section interview-import" data-interview-import>' +
        '<h3 tabindex="-1">' + t('הוספת תמליל') + '</h3>' +
        '<fieldset class="qualitative-form-fields"><div class="qualitative-fields">' +
        '<label>' + t('קוד משתתף') + '<input name="participantCode" required maxlength="32" dir="auto" placeholder="P01"></label>' +
        '<label>' + t('שפת הריאיון') + '<input name="language" required maxlength="80" dir="auto"></label>' +
        '<label>' + t('תאריך הריאיון') + '<input name="date" type="date"></label>' +
        '<label>' + t('קובץ תמליל (TXT)') + '<input name="file" type="file" accept=".txt,text/plain"></label>' +
        '</div><label>' + t('או הדבקת תמליל') +
        '<textarea name="sourceText" dir="auto" rows="7" maxlength="' + transcriptTextLimit + '"></textarea></label>' +
        '<label class="interview-checkbox"><input name="consent" type="checkbox" required>' +
        '<span>' + t('יש לי הרשאה לשמור את התמליל ולעבוד איתו במחקר.') + '</span></label>' +
        '<div class="qualitative-actions qualitative-footer">' +
        '<p data-interview-feedback role="alert" hidden></p>' +
        '<button type="button" data-interview-cancel>' + t('ביטול') + '</button>' +
        '<button type="submit" class="primary">' + t('שמירת תמליל') + '</button></div></fieldset></form>';
}
function interviewInventory(interviews) {
    const t = interviewText;
    return '<section class="qualitative-section" aria-label="' + t('ראיונות במחקר') + '">' +
        '<div class="qualitative-section-header"><h3>' + t('ראיונות במחקר') + '</h3>' +
        '<button type="button" class="primary" data-interview-new>' + t('הוספת תמליל') + '</button></div>' +
        (!interviews.length ? empty('טרם נוספו תמלילים למחקר הזה.') :
            '<div class="interview-list">' + interviews.map(interview => '<button type="button" class="interview-tile" data-interview-open="' + esc(interview.id) + '">' +
                '<strong><bdi>' + esc(interview.participantCode) + '</bdi></strong>' +
                '<span><bdi>' + esc(interview.language) + '</bdi>' +
                (interview.date ? ' · <time datetime="' + esc(interview.date) + '">' + esc(date(interview.date)) + '</time>' : '') +
                '</span><span class="interview-badge" data-approved="' + (interview.current.status === 'approved') + '">' +
                t(interview.current.status === 'approved' ? 'התמליל המאושר' : 'תמליל לבדיקה') +
                ' <bdi>· ' + interview.current.number + '</bdi></span></button>').join('') + '</div>') +
        '</section>';
}
function interviewSegment(interview, version, segment, number, editing) {
    const t = interviewText;
    const label = t('קטע') + ' <bdi>' + number + '</bdi>';
    return '<li class="interview-segment" tabindex="-1" data-transcript-line="' + esc(segment.id) + '">' +
        '<div class="qualitative-section-header"><strong>' + label + '</strong>' +
        (editing
            ? '<label class="interview-checkbox"><input type="checkbox" data-segment-review ' + (segment.review ? 'checked' : '') +
                '><span>' + t('סימון לבדיקה') + '</span></label>'
            : (segment.review ? '<span class="interview-badge">' + t('לבדיקה') + '</span>' : '') +
                (version.status === 'approved' ? '<a class="interview-link" href="' + esc(interviewHash(interview, version, segment)) +
                    '" aria-label="' + t('קישור לקטע') + ' ' + number + '">' + t('קישור לקטע') + '</a>' : '')) +
        '</div>' +
        (editing
            ? '<div class="interview-line-editor"><textarea dir="auto" rows="3" aria-label="' + t('קטע') + ' ' + number + '" ' +
                'maxlength="' + transcriptTextLimit + '" data-segment-text>\n' + esc(segment.text) + '</textarea></div>'
            : '<p class="interview-copy" dir="auto">' + esc(segment.text) + '</p>') +
        '</li>';
}
function interviewEditor(data, draft, index, onlyReview) {
    const t = interviewText;
    const interview = data.interview;
    const selected = interview.selected;
    const current = selected.id === interview.current.id;
    const editing = !!draft;
    const items = (draft || selected).segments.map((segment, i) => ({ segment, number: i + 1 }));
    const visible = onlyReview ? items.filter(item => item.segment.review) : items;
    const total = Math.max(1, Math.ceil(visible.length / interviewPageSize));
    const page = Math.min(index, total - 1);
    const memo = editing ? draft.memo : selected.memo;
    const ready = !current ? 'גרסה קודמת' : !data.setupApproved ? 'ממתין לאישור הגדרת המחקר' :
        interview.current.status === 'approved' ? 'מוכן לקידוד' : 'ממתין לאישור גרסת התמליל הנוכחית';
    const readOnly = !current || selected.status === 'approved';
    const status = readOnly && !editing ? 'גרסה מאושרת' : 'תמליל לבדיקה';
    return '<form class="qualitative-section interview-editor" data-interview-editor>' +
        '<fieldset class="qualitative-form-fields"><div class="qualitative-section-header">' +
        '<div><button type="button" data-interview-back>' + t('חזרה לראיונות') + '</button>' +
        '<h3 class="interview-title"><bdi>' + esc(interview.participantCode) + '</bdi></h3>' +
        '<p class="qualitative-help"><bdi>' + esc(interview.language) + '</bdi>' +
        (interview.date ? ' · <time datetime="' + esc(interview.date) + '">' + esc(date(interview.date)) + '</time>' : '') + '</p></div>' +
        '<span class="interview-badge" data-approved="' + (ready === 'מוכן לקידוד' && !editing) + '">' +
        t(editing && readOnly ? 'ממתין לאישור גרסת התמליל הנוכחית' : ready) + '</span></div>' +
        '<div class="qualitative-summary"><div><strong>' + t(status) + '</strong>' +
        ' <bdi>' + (selected.number + Number(editing && readOnly)) + '</bdi>' +
        (readOnly && !editing ? ' · ' + t('קריאה בלבד') : '') +
        (selected.approvedAt && !editing ? '<time datetime="' + esc(selected.approvedAt) + '">' + esc(date(selected.approvedAt)) + '</time>' : '') +
        '</div>' +
        (!editing && current && readOnly ? '<button type="button" data-transcript-revise>' + t('פתיחת גרסה חדשה') + '</button>' : '') +
        (interview.versions.length > 1
            ? '<label>' + t('גרסת תמליל') + '<select data-transcript-version>' +
                interview.versions.map(version => '<option value="' + esc(version.id) + '" ' + (version.id === selected.id ? 'selected' : '') + '>' +
                    version.number + ' · ' + t(version.status === 'approved' ? 'גרסה מאושרת' : 'טיוטה') + '</option>').join('') +
                '</select></label>' : '') +
        '</div><details class="interview-source"><summary>' + t('נוסח המקור') + '</summary>' +
        '<div class="interview-copy" dir="auto">' + esc(interview.sourceText) + '</div></details>' +
        '<section aria-label="' + t('קטעי תמליל') + '">' +
        '<div class="qualitative-section-header"><h3>' + t('קטעי תמליל') + '</h3>' +
        '<button type="button" data-interview-filter aria-pressed="' + onlyReview + '">' + t('קטעים לבדיקה') + '</button></div>' +
        (visible.length ? '<ol class="interview-segments">' +
            visible.slice(page * interviewPageSize, (page + 1) * interviewPageSize)
                .map(({ segment, number }) => interviewSegment(interview, selected, segment, number, editing)).join('') + '</ol>'
            : '<p class="qualitative-help" role="status">' + t('אין קטעים מסומנים לבדיקה.') + '</p>') +
        (total > 1 ? '<div class="interview-pagination">' +
            '<button type="button" data-interview-page="' + (page - 1) + '" ' + (page === 0 ? 'disabled' : '') + '>' +
            t('הקודמים') + '</button><span dir="ltr">' + (page + 1) + ' / ' + total + '</span>' +
            '<button type="button" data-interview-page="' + (page + 1) + '" ' + (page === total - 1 ? 'disabled' : '') + '>' +
            t('הבאים') + '</button></div>' : '') + '</section>' +
        (editing
            ? '<label>' + t('מזכר קריאה') + '<textarea name="memo" dir="auto" rows="3" placeholder="' +
                t('תצפיות, שאלות ראשוניות וקשר אפשרי למחקר') + '" maxlength="' + transcriptMemoLimit + '">\n' + esc(memo) + '</textarea></label>' +
                '<div class="qualitative-actions qualitative-footer"><p data-interview-feedback role="alert" hidden></p>' +
                '<button type="submit" value="draft">' + t('שמירת טיוטת תמליל') + '</button>' +
                '<button type="submit" value="approve" class="primary">' + t('אישור התמליל') + '</button></div>'
            : memo ? '<section><h3>' + t('מזכר קריאה') + '</h3><p class="interview-copy" dir="auto">' + esc(memo) + '</p></section>' : '') +
        '</fieldset></form>';
}
async function importedTranscript(form) {
    const pasted = form.get('sourceText');
    const file = form.get('file');
    if (file?.name && pasted.trim())
        throw Error('בחרו קובץ TXT או הדביקו תמליל.');
    if (!file?.name)
        return pasted;
    if (!/\.txt$/i.test(file.name) || file.size > transcriptTextLimit * 4 + 3) {
        throw Error('יש לטעון קובץ TXT אחד בקידוד UTF-8.');
    }
    try {
        return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(await file.arrayBuffer());
    }
    catch {
        throw Error('יש לטעון קובץ TXT אחד בקידוד UTF-8.');
    }
}
async function mountQualitativeInterviews(root, paper, route) {
    root.innerHTML = '<p role="status">' + interviewText('טוען ראיונות…') + '</p>';
    const query = new URLSearchParams({ paperId: paper.id });
    if (route.interviewId)
        query.set('interviewId', route.interviewId);
    if (route.versionId)
        query.set('versionId', route.versionId);
    let data;
    try {
        data = await api(('/api/qualitative-interviews?' + query));
    }
    catch (error) {
        if (!root.isConnected)
            return;
        root.removeAttribute('aria-busy');
        root.innerHTML = '<p role="alert">' + interviewText(error.message) + '</p>' +
            '<button type="button">' + interviewText(route.interviewId ? 'חזרה לראיונות' : 'הטעינה מחדש') + '</button>';
        root.querySelector('button').addEventListener('click', () => showInterviews(paper.id));
        return;
    }
    if (!root.isConnected)
        return;
    root.removeAttribute('aria-busy');
    let importing = false;
    let requestId = '';
    let busy = false;
    let onlyReview = false;
    let draft = null;
    const current = () => data.interview?.selected;
    const editable = () => current()?.id === data.interview?.current.id && current()?.status === 'draft';
    const startDraft = () => {
        const { segments, memo } = current();
        draft = { segments: segments.map(segment => ({ ...segment })), memo };
    };
    if (editable())
        startDraft();
    const selectedLine = current()?.segments.findIndex(segment => segment.id === route.segmentId) ?? -1;
    let page = selectedLine < 0 ? 0 : Math.floor(selectedLine / interviewPageSize);
    const renderPanel = () => {
        const pending = data.setupReviewPending || !!QualitativeSetup.pendingReview(paper, qualitativeDrafts.get(paper.id)?.draft);
        const notice = pending ? '<p class="qualitative-notice" data-interview-setup-review>' +
            interviewText('הגדרת המחקר השתנתה. בדקו את ההשפעה על הניתוח ואשרו את ההגדרה מחדש. התמלילים נשמרים.') + '</p>' : '';
        root.innerHTML = notice + (data.interview ? interviewEditor(pending ? { ...data, setupApproved: false } : data, draft, page, onlyReview)
            : importing ? interviewImportForm() : interviewInventory(data.interviews));
    };
    renderPanel();
    if (selectedLine >= 0) {
        const line = root.querySelector('[data-transcript-line="' + CSS.escape(route.segmentId) + '"]');
        line?.scrollIntoView({ block: 'center' });
        line?.focus({ preventScroll: true });
    }
    root.addEventListener('click', event => {
        const button = event.target.closest('button[type="button"]');
        if (!button || busy)
            return;
        const controls = button.dataset;
        if (controls.interviewOpen)
            return showInterviews(paper.id, { interviewId: controls.interviewOpen });
        if (Object.hasOwn(controls, 'interviewBack'))
            return showInterviews(paper.id);
        if (Object.hasOwn(controls, 'interviewNew')) {
            importing = true;
            requestId = uid();
            renderPanel();
            root.querySelector('h3').focus();
        }
        else if (Object.hasOwn(controls, 'interviewCancel')) {
            importing = false;
            renderPanel();
            root.querySelector('[data-interview-new]').focus();
        }
        else if (Object.hasOwn(controls, 'transcriptRevise')) {
            startDraft();
            renderPanel();
            root.querySelector('[data-segment-text]')?.focus();
        }
        else if (Object.hasOwn(controls, 'interviewFilter')) {
            onlyReview = !onlyReview;
            page = 0;
            renderPanel();
            root.querySelector('[data-interview-filter]').focus();
        }
        else if (controls.interviewPage !== undefined) {
            page = Number(controls.interviewPage);
            renderPanel();
            root.querySelector('[data-transcript-line]')?.focus();
        }
    });
    root.addEventListener('change', event => {
        if (event.target.matches('[data-transcript-version]') && !busy) {
            showInterviews(paper.id, { interviewId: data.interview.id, versionId: event.target.value });
        }
    });
    root.addEventListener('input', event => {
        if (!draft || busy)
            return;
        if (event.target.name === 'memo') {
            draft.memo = event.target.value;
            return;
        }
        const id = event.target.closest('[data-transcript-line]')?.dataset.transcriptLine;
        if (!id)
            return;
        const segment = draft.segments.find(item => item.id === id);
        if (event.target.matches('[data-segment-review]'))
            segment.review = event.target.checked;
        else if (event.target.matches('[data-segment-text]'))
            segment.text = event.target.value;
    });
    root.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (busy)
            return;
        const form = event.target;
        const fields = form.querySelector('fieldset');
        const feedback = form.querySelector('[data-interview-feedback]');
        if (!fields || !feedback)
            return;
        const values = new FormData(form);
        busy = fields.disabled = true;
        feedback.hidden = true;
        const isImport = form.hasAttribute('data-interview-import');
        const approve = event.submitter?.value === 'approve';
        try {
            const input = isImport
                ? { action: 'import', interviewId: requestId, participantCode: values.get('participantCode'),
                    language: values.get('language'), date: values.get('date'), consent: values.has('consent'),
                    sourceText: await importedTranscript(values) }
                : { action: 'save-version', interviewId: data.interview.id, expectedRevision: data.interview.revision,
                    segments: draft.segments, memo: draft.memo, approve };
            const result = await queuedMutation('/api/qualitative-interviews', { ...input, paperId: paper.id });
            acceptSavedState(result.state);
            toast(uiText(isImport ? 'התמליל נשמר במחקר.' : approve ? 'התמליל אושר.' : 'טיוטת התמליל נשמרה.'));
            if (!root.isConnected)
                return;
            data = result;
            importing = false;
            onlyReview = false;
            draft = null;
            if (editable())
                startDraft();
            qualitativeInterviewRoute = { interviewId: data.interview.id };
            history.replaceState(null, '', qualitativeHash());
            renderPanel();
        }
        catch (error) {
            feedback.textContent = uiText(error.message);
            feedback.hidden = false;
        }
        finally {
            busy = fields.disabled = false;
        }
    });
}
