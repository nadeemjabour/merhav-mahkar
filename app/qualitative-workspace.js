// Generated from app/qualitative-workspace.ts by npm run compile.
const qualitativeLabels = {
    classification: { undetermined: 'טרם נקבע', qualitative: 'איכותני', quantitative: 'כמותי', mixed: 'משולב' },
    scope: { unassessed: 'טרם הוערך', complete: 'מענה מלא', partial: 'מענה חלקי', 'not-answerable': 'אין ראיות מספיקות' },
    method: {
        'reflexive-thematic': 'ניתוח תמטי רפלקסיבי', 'codebook-thematic': 'ניתוח תמטי לפי ספר קידוד',
        framework: 'ניתוח מסגרת', content: 'ניתוח תוכן איכותני', grounded: 'תאוריה מעוגנת',
        narrative: 'ניתוח נרטיבי', phenomenology: 'ניתוח פנומנולוגי', other: 'שיטה אחרת'
    },
    approach: { inductive: 'אינדוקטיבית', deductive: 'דדוקטיבית', hybrid: 'משולבת' },
    depth: { semantic: 'סמנטית', latent: 'סמויה', both: 'סמנטית וסמויה' }
};
const qualitativeContextLabels = {
    problem: 'בעיית המחקר', rationale: 'רציונל המחקר', design: 'מערך המחקר', hypotheses: 'השערות, אם יש',
    theory: 'מסגרת תאורטית', concepts: 'מסגרת מושגית', sampling: 'מדגם ומאפייני משתתפים',
    interviewProtocol: 'פרוטוקול הריאיון', instruments: 'כלי איסוף הנתונים', literature: 'ספרות זמינה',
    analysisLanguage: 'שפת הניתוח', reportLanguage: 'שפת הדיווח', ethics: 'אתיקה והסכמה לשימוש',
    openIssues: 'מידע חסר והשלכותיו'
};
Object.assign(window.MerhavMessages ||= {}, {
    'ניתוח כמותי': ['Quantitative analysis', 'التحليل الكمي'],
    'ניתוח איכותני': ['Qualitative analysis', 'التحليل النوعي'],
    'מסלול ניתוח': ['Analysis track', 'مسار التحليل'],
    'שלב 0 · הגדרת המחקר': ['Stage 0 · Research setup', 'المرحلة 0 · إعداد البحث'],
    'בחרו מחקר כדי להגדיר ניתוח איכותני.': ['Select a study to configure qualitative analysis.', 'اختاروا دراسة لإعداد التحليل النوعي.'],
    'טיוטת הגדרה': ['Draft setup', 'مسودة الإعداد'],
    'גרסה מאושרת': ['Approved version', 'نسخة معتمدة'],
    'טעון אישור מחדש': ['Needs revalidation', 'بحاجة إلى إعادة الاعتماد'],
    'גרסה נוכחית': ['Current version', 'النسخة الحالية'],
    'גרסת הגדרה': ['Setup version', 'نسخة الإعداد'],
    'פתיחת גרסה חדשה': ['Start a new version', 'فتح نسخة جديدة'],
    'שאלות המחקר או המטרות השתנו. עדכנו את הנוסחים לפני שמירה או אישור.': ['Questions or objectives changed. Sync their wording before saving or approving.', 'تغيّرت الأسئلة أو الأهداف. حدّثوا نصوصها قبل الحفظ أو الاعتماد.'],
    'עדכון נוסחים מהמחקר': ['Sync wording from study', 'مزامنة النصوص من الدراسة'],
    'הקשר המחקר': ['Research context', 'سياق البحث'],
    'בעיית המחקר': ['Research problem', 'مشكلة البحث'],
    'רציונל המחקר': ['Research rationale', 'مبررات البحث'],
    'מערך המחקר': ['Research design', 'تصميم البحث'],
    'השערות, אם יש': ['Hypotheses, if any', 'الفرضيات إن وجدت'],
    'מסגרת תאורטית': ['Theoretical framework', 'الإطار النظري'],
    'מסגרת מושגית': ['Conceptual framework', 'الإطار المفاهيمي'],
    'מדגם ומאפייני משתתפים': ['Sampling and participant characteristics', 'العينة وخصائص المشاركين'],
    'פרוטוקול הריאיון': ['Interview protocol', 'بروتوكول المقابلة'],
    'כלי איסוף הנתונים': ['Data collection instruments', 'أدوات جمع البيانات'],
    'ספרות זמינה': ['Available literature', 'الأدبيات المتاحة'],
    'שפת הניתוח': ['Analysis language', 'لغة التحليل'],
    'שפת הדיווח': ['Reporting language', 'لغة التقرير'],
    'אתיקה והסכמה לשימוש': ['Ethics and consent', 'الأخلاقيات والموافقة على الاستخدام'],
    'מידע חסר והשלכותיו': ['Missing information and implications', 'المعلومات الناقصة وآثارها'],
    'סיווג שאלות ומטרות': ['Classify questions and objectives', 'تصنيف الأسئلة والأهداف'],
    'בססו את הסיווג על מערך המחקר, הראיות וההסקה הנדרשת.': ['Use the design, evidence and intended inference to classify each item.', 'صنّفوا كل بند حسب التصميم والأدلة والاستدلال المطلوب.'],
    'הוספת שאלה': ['Add question', 'إضافة سؤال'],
    'הוספת מטרה': ['Add objective', 'إضافة هدف'],
    'הסרת סעיף מהטיוטה': ['Remove item from draft', 'إزالة البند من المسودة'],
    'שאלת מחקר': ['Research question', 'سؤال البحث'],
    'מטרת מחקר': ['Research objective', 'هدف البحث'],
    'נוסח מקורי': ['Original wording', 'النص الأصلي'],
    'סיווג': ['Classification', 'التصنيف'],
    'נימוק הסיווג': ['Classification rationale', 'مبررات التصنيف'],
    'ראיות נדרשות': ['Required evidence', 'الأدلة المطلوبة'],
    'ראיות זמינות': ['Available evidence', 'الأدلة المتاحة'],
    'תארו כאן חומר שכבר נאסף. חומר מתוכנן שייך לשדה ״ראיות נדרשות״.': ['Describe material already collected here. Put planned material under “Required evidence”.', 'صفوا هنا المواد التي جُمعت بالفعل. أدرجوا المواد المخطط لجمعها ضمن «الأدلة المطلوبة».'],
    'אני מאשר/ת שהראיות שתיארתי זמינות כעת למענה האיכותני.': ['I confirm that the evidence I described is available now for the qualitative analysis.', 'أؤكد أن الأدلة التي وصفتها متاحة الآن للتحليل النوعي.'],
    'זמינות הראיות אושרה בגרסה זו.': ['Evidence availability was confirmed in this version.', 'تأكّد توفّر الأدلة في هذه النسخة.'],
    'זמינות הראיות לא אושרה בגרסה זו.': ['Evidence availability was unconfirmed in this version.', 'لم يُؤكَّد توفّر الأدلة في هذه النسخة.'],
    'סעיף זה נשאר פתוח עד שיהיו מספיק ראיות.': ['This item stays open until there is enough evidence.', 'يبقى هذا البند مفتوحًا إلى أن تتوفر أدلة كافية.'],
    'הרכיב הכמותי נשאר לבחינה נפרדת במסלול הכמותי.': ['The quantitative component still needs separate review in the quantitative track.', 'يبقى المكوّن الكمي بحاجة إلى مراجعة مستقلة في المسار الكمي.'],
    'פתחו גרסה חדשה כדי לבדוק את הראיות ולאשר את היקף המענה. הגרסה הקודמת תישמר.': ['Start a new version to review the evidence and confirm coverage. The previous version will be kept.', 'افتحوا نسخة جديدة لمراجعة الأدلة واعتماد نطاق الإجابة. ستُحفظ النسخة السابقة.'],
    'בדקו מחדש את הראיות לפני אישור גרסה זו. האישור הקודם נשמר.': ['Review the evidence again before approving this version. The previous approval is preserved.', 'راجعوا الأدلة مجددًا قبل اعتماد هذه النسخة. يبقى الاعتماد السابق محفوظًا.'],
    'היקף מענה איכותני': ['Qualitative coverage', 'نطاق الإجابة النوعية'],
    'הרכיב האיכותני': ['Qualitative component', 'المكوّن النوعي'],
    'הרכיב הכמותי': ['Quantitative component', 'المكوّن الكمي'],
    'מתאים לבחינה במסלול הכמותי.': ['For review in the quantitative track.', 'يُراجع في المسار الكمي.'],
    'טרם נקבע': ['Undetermined', 'غير محدد بعد'],
    'איכותני': ['Qualitative', 'نوعي'],
    'כמותי': ['Quantitative', 'كمي'],
    'משולב': ['Mixed methods', 'مختلط'],
    'טרם הוערך': ['Unassessed', 'لم يُقيّم بعد'],
    'מענה מלא': ['Full coverage', 'إجابة كاملة'],
    'מענה חלקי': ['Partial coverage', 'إجابة جزئية'],
    'אין ראיות מספיקות': ['Insufficient evidence', 'أدلة غير كافية'],
    'בחירת שיטת ניתוח': ['Select an analysis method', 'اختيار طريقة التحليل'],
    'שיטת ניתוח איכותנית': ['Qualitative analysis method', 'طريقة التحليل النوعي'],
    'בחרו לפי מערך המחקר': ['Choose according to the study design', 'اختاروا وفق تصميم البحث'],
    'ניתוח תמטי רפלקסיבי': ['Reflexive thematic analysis', 'التحليل الموضوعاتي التأملي'],
    'ניתוח תמטי לפי ספר קידוד': ['Codebook thematic analysis', 'التحليل الموضوعاتي بدليل ترميز'],
    'ניתוח מסגרת': ['Framework analysis', 'تحليل الإطار'],
    'ניתוח תוכן איכותני': ['Qualitative content analysis', 'تحليل المحتوى النوعي'],
    'תאוריה מעוגנת': ['Grounded theory', 'النظرية المجذّرة'],
    'ניתוח נרטיבי': ['Narrative analysis', 'التحليل السردي'],
    'ניתוח פנומנולוגי': ['Phenomenological analysis', 'التحليل الظاهراتي'],
    'שיטה אחרת': ['Other method', 'طريقة أخرى'],
    'גישת הניתוח': ['Analytical approach', 'نهج التحليل'],
    'עומק פרשנות, לפי השיטה': ['Interpretive depth, where relevant', 'عمق التفسير بحسب الطريقة'],
    'אינדוקטיבית': ['Inductive', 'استقرائي'],
    'דדוקטיבית': ['Deductive', 'استنباطي'],
    'משולבת': ['Hybrid', 'هجين'],
    'סמנטית': ['Semantic', 'دلالي'],
    'סמויה': ['Latent', 'كامن'],
    'סמנטית וסמויה': ['Semantic and latent', 'دلالي وكامن'],
    'נימוק לבחירת השיטה': ['Method rationale', 'مبررات اختيار الطريقة'],
    'תפקיד התאוריה והתאמות לקידוד, קטגוריות ותמות': ['Role of theory and adaptations to coding, categories and themes', 'دور النظرية وتكييف الترميز والفئات والموضوعات'],
    'שמירת טיוטה': ['Save draft', 'حفظ المسودة'],
    'אישור סיווג, היקף ושיטה': ['Approve classification, scope and method', 'اعتماد التصنيف والنطاق والطريقة'],
    'הטיוטה האיכותנית נשמרה.': ['Qualitative draft saved.', 'تم حفظ المسودة النوعية.'],
    'הגדרת המחקר האיכותני אושרה.': ['Qualitative setup approved.', 'تم اعتماد إعداد البحث النوعي.']
});
{
    const messages = QualitativeSetup.validationMessages;
    Object.assign(window.MerhavMessages, {
        [messages.addItem]: ['Add at least one research question or objective.', 'أضيفوا سؤال بحث أو هدفًا واحدًا على الأقل.'],
        [messages.wordingAndRationale]: ['Enter the wording and rationale for each question and objective.', 'أكملوا النص ومبررات التصنيف لكل سؤال وهدف.'],
        [messages.requiredEvidence]: ['Describe the evidence each classified item requires.', 'صفوا الأدلة المطلوبة لكل بند مصنّف.'],
        [messages.evidenceScope]: ['Assess the evidence coverage for every qualitative item.', 'قيّموا نطاق الأدلة لكل بند نوعي.'],
        [messages.availableEvidence]: ['Describe the evidence already available or choose “Insufficient evidence”.', 'صفوا الأدلة المتاحة الآن أو اختاروا «أدلة غير كافية».'],
        [messages.confirmEvidence]: ['Confirm that the evidence is available now. If collection is only planned, save a draft or choose “Insufficient evidence”.', 'أكّدوا توفّر الأدلة الآن. إذا كان جمعها ما زال قيد التخطيط، فاحفظوا مسودة أو اختاروا «أدلة غير كافية».'],
        [messages.wrongStudy]: ['This draft does not belong to this study. Reopen the research setup.', 'هذه المسودة غير مرتبطة بهذه الدراسة. أعيدوا فتح إعداد البحث.'],
        [messages.mixedComponents]: ['Describe both components of every mixed-methods item.', 'بيّنوا المكوّنين النوعي والكمي لكل بند مختلط.'],
        [messages.methodRationale]: ['Choose a qualitative method and explain the choice.', 'اختاروا طريقة تحليل نوعية وعلّلوا الاختيار.'],
        [messages.invalidField]: ['A qualitative setup field is invalid.', 'أحد حقول إعداد البحث النوعي غير صالح.'],
        [messages.invalidChoice]: ['A qualitative setup selection is invalid.', 'أحد الخيارات في إعداد البحث النوعي غير صالح.'],
        [messages.invalidDraft]: ['The analysis draft is invalid.', 'مسودة التحليل غير صالحة.'],
        [messages.staleWording]: ['The research questions or objectives have changed. Load the latest wording before saving.', 'تغيّرت أسئلة البحث أو أهدافه. حمّلوا النصوص الأحدث قبل الحفظ.'],
        [messages.invalidItem]: ['A question or objective has an invalid ID.', 'معرّف أحد الأسئلة أو الأهداف غير صالح.'],
        [messages.preserveWording]: ['Keep the original wording of the research questions and objectives.', 'حافظوا على النص الأصلي لأسئلة البحث وأهدافه.'],
        [messages.studyNotFound]: ['Study not found.', 'لم يُعثر على البحث.'],
        [messages.staleRevision]: ['Qualitative setup changed in another window. Open the latest version.', 'تغيّر إعداد البحث النوعي في نافذة أخرى. افتحوا النسخة الأحدث.'],
        [messages.invalidDecision]: ['The save decision is invalid.', 'قرار الحفظ غير صالح.'],
    });
}
menus.qualitative = '◇  ניתוח איכותני';
let qualitativeStudyId = '';
let qualitativeSaving = false;
const qualitativeDrafts = new Map();
const qualitativeVersionView = new Map();
function setQualitativeStudy(id) {
    qualitativeStudyId = S.papers.find(paper => paper.id === id)?.id ||
        S.papers.find(paper => paper.id === qualitativeStudyId)?.id ||
        S.papers.find(paper => !paper.archived && !paper.archivedAt)?.id || S.papers[0]?.id || '';
}
function qualitativeHash() {
    const base = '#analyses/qualitative' + (qualitativeStudyId ? '/' + encodeURIComponent(qualitativeStudyId) : '');
    if (!qualitativeInterviewRoute || !qualitativeStudyId)
        return base;
    const { interviewId, versionId, segmentId } = qualitativeInterviewRoute;
    return [base, 'interviews', interviewId, versionId, segmentId].filter(Boolean).join('/');
}
function selectDataAnalysisTrack(track) {
    if (track === 'qualitative' && view !== 'qualitative') {
        const study = view === 'analyses' ? planningStudyId()
            : statisticsPlan()?.paperId || hostedStatisticsView?.studyId() || statisticsDraft.paperId;
        go('qualitative', study);
    }
    if (track === 'quantitative' && view === 'qualitative')
        openDataAnalysisPlan(null, qualitativeStudyId);
}
function dataAnalysisTrackControls(active) {
    const text = (label) => esc(uiText(label));
    return '<nav class="analysis-track-switch" aria-label="' + text('מסלול ניתוח') + '">' +
        [['quantitative', 'ניתוח כמותי'], ['qualitative', 'ניתוח איכותני']].map(([track, label]) => `<button type="button" data-analysis-track="${track}" aria-pressed="${track === active}"
        onclick="selectDataAnalysisTrack('${track}')">${text(label)}</button>`).join('') + '</nav>';
}
function qualitativeTextarea(area, name, label, value, rows = 2) {
    return `<label><span>${esc(uiText(label))}</span><textarea data-qual-area="${area}" data-qual-field="${name}"
    rows="${rows}" dir="auto" maxlength="20000">${esc(value)}</textarea></label>`;
}
function qualitativeSelect(area, name, label, value, labels, emptyLabel) {
    const options = (emptyLabel ? [['', emptyLabel]] : []).concat(Object.entries(labels));
    return `<label><span>${esc(uiText(label))}</span><select data-qual-area="${area}" data-qual-field="${name}">
    ${options.map(([key, name]) => `<option value="${key}" ${value === key ? 'selected' : ''}>${esc(uiText(name))}</option>`).join('')}
  </select></label>`;
}
function qualitativeItemCard(item, index, confirmed, locked) {
    const text = (label) => esc(uiText(label));
    const qual = QualitativeSetup.hasQualitativeScope([item]);
    return `<fieldset class="qualitative-item" data-qual-item="${esc(item.id)}">
    <legend>${text(item.kind === 'objective' ? 'מטרת מחקר' : 'שאלת מחקר')} <bdi>${index + 1}</bdi></legend>
    ${item.origin === 'project'
        ? `<div class="qualitative-original"><span>${text('נוסח מקורי')}</span><p dir="auto">${esc(item.original)}</p></div>`
        : qualitativeTextarea('item', 'original', 'נוסח מקורי', item.original)}
    <div class="qualitative-fields">
      ${qualitativeSelect('item', 'classification', 'סיווג', item.classification, qualitativeLabels.classification)}
      <div data-qual-scope ${qual ? '' : 'hidden'}>
        ${qualitativeSelect('item', 'scope', 'היקף מענה איכותני', item.scope, qualitativeLabels.scope)}
      </div>
      <div class="qualitative-rationale">${qualitativeTextarea('item', 'rationale', 'נימוק הסיווג', item.rationale)}</div>
      ${qualitativeTextarea('item', 'requiredEvidence', 'ראיות נדרשות', item.requiredEvidence)}
      <div class="qualitative-evidence">
        ${qualitativeTextarea('item', 'availableEvidence', 'ראיות זמינות', item.availableEvidence)}
        ${locked ? '' : `<p class="qualitative-help">${text('תארו כאן חומר שכבר נאסף. חומר מתוכנן שייך לשדה ״ראיות נדרשות״.')}</p>`}
        <p data-qual-insufficient class="qualitative-help" ${qual && item.scope === 'not-answerable' ? '' : 'hidden'}>${text('סעיף זה נשאר פתוח עד שיהיו מספיק ראיות.')}</p>
      </div>
    </div>
    <div class="qualitative-fields" data-qual-mixed ${item.classification === 'mixed' ? '' : 'hidden'}>
      ${qualitativeTextarea('item', 'qualitativeComponent', 'הרכיב האיכותני', item.qualitativeComponent)}
      <div>${qualitativeTextarea('item', 'quantitativeComponent', 'הרכיב הכמותי', item.quantitativeComponent)}
        <p class="qualitative-help">${text('הרכיב הכמותי נשאר לבחינה נפרדת במסלול הכמותי.')}</p>
      </div>
    </div>
    <div data-qual-claim ${QualitativeSetup.claimsCoverage(item) ? '' : 'hidden'}>
      ${locked ? `<p class="qualitative-help">${text(confirmed ? 'זמינות הראיות אושרה בגרסה זו.' : 'זמינות הראיות לא אושרה בגרסה זו.')}</p>`
        : `<label class="qualitative-confirm">
          <input type="checkbox" data-qual-area="item" data-qual-field="confirmEvidence" ${confirmed ? 'checked' : ''}>
          <span>${text('אני מאשר/ת שהראיות שתיארתי זמינות כעת למענה האיכותני.')}</span>
        </label>`}
    </div>
    <p class="qualitative-help" data-qual-quantitative ${item.classification === 'quantitative' ? '' : 'hidden'}>${text('מתאים לבחינה במסלול הכמותי.')}</p>
    ${item.origin === 'manual' ? `<button type="button" data-qual-remove>${text('הסרת סעיף מהטיוטה')}</button>` : ''}
  </fieldset>`;
}
function qualitativeSetupContent(paper) {
    const text = (label) => esc(uiText(label));
    const setup = paper.qualitativeSetup;
    const previous = setup?.history?.find(record => record.id === qualitativeVersionView.get(paper.id));
    const entry = qualitativeDrafts.get(paper.id);
    const saved = setup?.current;
    const record = previous || entry?.draft || saved || editQualitativeDraft(paper).draft;
    const locked = !!previous || (saved?.status === 'approved' && !entry);
    const stale = !previous && !QualitativeSetup.sameSource(record.source, QualitativeSetup.sourceWording(paper));
    const histories = setup?.history || [];
    const review = !previous && locked && !!saved && QualitativeSetup.needsEvidenceReview(saved);
    const revising = !locked && (saved?.status === 'approved' || histories.length > 0);
    const confirmations = (previous || saved)?.confirmedEvidence;
    const confirmed = locked ? new Set(Array.isArray(confirmations) ? confirmations : []) : entry?.confirmed;
    const status = stale || review ? 'טעון אישור מחדש' : locked ? 'גרסה מאושרת' : 'טיוטת הגדרה';
    const version = previous?.version || ((saved?.version || 1) + Number(!!entry && saved?.status === 'approved'));
    return `<div class="qualitative-summary">
    <div><strong class="qualitative-status">${text(status)}</strong> <bdi>${version}</bdi>
      ${locked && record.approvedAt ? `<time datetime="${esc(record.approvedAt)}">${esc(date(record.approvedAt))}</time>` : ''}</div>
    ${histories.length ? `<label>${text('גרסת הגדרה')} <select data-qual-version><option value="">${text('גרסה נוכחית')}</option>
      ${[...histories].reverse().map(item => `<option value="${esc(item.id)}" ${previous?.id === item.id ? 'selected' : ''}>
        ${item.version} · ${esc(date(item.approvedAt))}</option>`).join('')}</select></label>` : ''}
    ${locked && !previous ? `<button type="button" data-qual-edit>${text('פתיחת גרסה חדשה')}</button>` : ''}
  </div>
  ${stale ? `<p class="qualitative-notice">${text('שאלות המחקר או המטרות השתנו. עדכנו את הנוסחים לפני שמירה או אישור.')}`
        + (!locked ? ` <button type="button" data-qual-sync>${text('עדכון נוסחים מהמחקר')}</button>` : '') + '</p>' : ''}
  ${!stale && (review || revising) ? `<p class="qualitative-notice" data-qual-review>${text(review
        ? 'פתחו גרסה חדשה כדי לבדוק את הראיות ולאשר את היקף המענה. הגרסה הקודמת תישמר.'
        : 'בדקו מחדש את הראיות לפני אישור גרסה זו. האישור הקודם נשמר.')}</p>` : ''}
  <form class="qualitative-form" data-qual-form>
    <fieldset class="qualitative-form-fields" ${locked || qualitativeSaving ? 'disabled' : ''}>
      <details class="qualitative-section" data-qual-context>
        <summary>${text('הקשר המחקר')}</summary>
        <div class="qualitative-fields">
          ${QualitativeSetup.contextFields.map(key => qualitativeTextarea('context', key, qualitativeContextLabels[key], record.context[key])).join('')}
        </div>
      </details>
      <section class="qualitative-section" aria-labelledby="qualitative-items-heading">
        <div class="qualitative-section-header"><div>
          <h3 id="qualitative-items-heading">${text('סיווג שאלות ומטרות')}</h3>
          <p class="qualitative-help">${text('בססו את הסיווג על מערך המחקר, הראיות וההסקה הנדרשת.')}</p>
        </div>${locked ? '' : `<div class="qualitative-actions">
          <button type="button" data-qual-add="question">${text('הוספת שאלה')}</button>
          <button type="button" data-qual-add="objective">${text('הוספת מטרה')}</button>
        </div>`}</div>
        <div class="qualitative-items">${record.items.map((item, index) => qualitativeItemCard(item, index, !!confirmed?.has(item.id) && (!locked || !!item.availableEvidence?.trim()), locked)).join('')}</div>
      </section>
      <section class="qualitative-section" aria-labelledby="qualitative-method-heading">
        <h3 id="qualitative-method-heading">${text('בחירת שיטת ניתוח')}</h3>
        <div class="qualitative-fields">
          ${qualitativeSelect('method', 'name', 'שיטת ניתוח איכותנית', record.method.name, qualitativeLabels.method, 'בחרו לפי מערך המחקר')}
          ${qualitativeSelect('method', 'approach', 'גישת הניתוח', record.method.approach, qualitativeLabels.approach, 'טרם נקבע')}
          ${qualitativeSelect('method', 'depth', 'עומק פרשנות, לפי השיטה', record.method.depth, qualitativeLabels.depth, 'טרם נקבע')}
          ${qualitativeTextarea('method', 'justification', 'נימוק לבחירת השיטה', record.method.justification)}
          ${qualitativeTextarea('method', 'adaptation', 'תפקיד התאוריה והתאמות לקידוד, קטגוריות ותמות', record.method.adaptation)}
        </div>
      </section>
      ${locked ? '' : `<div class="qualitative-actions qualitative-footer">
        <p id="qualitative-feedback" data-qual-feedback role="alert" hidden></p>
        <button type="submit" value="draft" ${stale ? 'disabled' : ''}>${text('שמירת טיוטה')}</button>
        <button type="submit" class="primary" value="approve" ${stale ? 'disabled' : ''}>${text('אישור סיווג, היקף ושיטה')}</button>
      </div>`}
    </fieldset>
  </form>`;
}
function renderQualitativeWorkspace() {
    const text = (label) => esc(uiText(label));
    setQualitativeStudy(qualitativeStudyId);
    const paper = S.papers.find(paper => paper.id === qualitativeStudyId);
    const interviews = !!qualitativeInterviewRoute;
    $('#body').innerHTML = `<section class="spectral-analysis qualitative-workspace" aria-labelledby="qualitative-title">
    <header class="spectral-header"><div class="spectral-title"><h2 id="qualitative-title">${text('נתונים וניתוח')}</h2></div>
      ${dataAnalysisTrackControls('qualitative')}
    </header>
    <div class="qualitative-heading">
      <nav class="analysis-track-switch" aria-label="${text('שלבי ניתוח איכותני')}">
        <button type="button" data-qual-section="setup" aria-pressed="${!interviews}">${text('הגדרת המחקר')}</button>
        <button type="button" data-qual-section="interviews" aria-pressed="${interviews}" ${paper ? '' : 'disabled'}>${text('ראיונות ותמלול')}</button>
      </nav>
      ${paper ? `<label>${text('מחקר משויך')}<select data-qual-study>
        ${S.papers.map(item => `<option value="${esc(item.id)}" ${item === paper ? 'selected' : ''}>${esc(item.title)}</option>`).join('')}
      </select></label>` : ''}</div>
    <h3 class="qualitative-stage-title">${text(interviews ? 'שלב 1 · ראיונות ותמלול' : 'שלב 0 · הגדרת המחקר')}</h3>
    ${paper ? (interviews ? '<div data-qual-interviews aria-busy="true"></div>' : qualitativeSetupContent(paper))
        : empty('בחרו מחקר כדי להגדיר ניתוח איכותני.')}
  </section>`;
    if (!paper)
        return;
    const root = $('#body').querySelector('.qualitative-workspace');
    root.querySelector('[data-qual-study]').addEventListener('change', event => go('qualitative', event.target.value, { interviews: interviews ? {} : null }));
    for (const button of root.querySelectorAll('[data-qual-section]')) {
        button.addEventListener('click', () => {
            const nextInterviews = button.dataset.qualSection === 'interviews';
            if (nextInterviews !== interviews)
                go('qualitative', paper.id, { interviews: nextInterviews ? {} : null });
        });
    }
    if (interviews)
        mountQualitativeInterviews(root.querySelector('[data-qual-interviews]'), paper, qualitativeInterviewRoute);
    else
        bindQualitativeWorkspace(root, paper);
}
function editQualitativeDraft(paper) {
    if (!qualitativeDrafts.has(paper.id)) {
        const setup = paper.qualitativeSetup;
        qualitativeDrafts.set(paper.id, { confirmed: new Set(), revision: setup?.revision ?? 0, draft: QualitativeSetup.createDraft(paper, setup?.current) });
    }
    return qualitativeDrafts.get(paper.id);
}
function bindQualitativeWorkspace(root, paper) {
    if (!root)
        return;
    root.querySelector('[data-qual-version]')?.addEventListener('change', event => {
        qualitativeVersionView.set(paper.id, event.target.value);
        renderBody();
    });
    root.querySelector('[data-qual-edit]')?.addEventListener('click', () => {
        editQualitativeDraft(paper);
        renderBody();
    });
    root.querySelector('[data-qual-sync]')?.addEventListener('click', () => {
        const entry = editQualitativeDraft(paper);
        entry.draft = QualitativeSetup.syncSource(entry.draft, paper);
        entry.confirmed.clear();
        renderBody();
    });
    const form = root.querySelector('[data-qual-form]');
    form.addEventListener('input', event => {
        const { qualArea, qualField } = event.target.dataset;
        if (!qualArea || !qualField || event.target.disabled)
            return;
        clearQualitativeFeedback(form);
        const { draft, confirmed } = editQualitativeDraft(paper);
        if (qualArea !== 'item') {
            draft[qualArea][qualField] = event.target.value;
            return;
        }
        const card = event.target.closest('[data-qual-item]');
        const item = draft.items.find(item => item.id === card.dataset.qualItem);
        const checkbox = card.querySelector('[data-qual-field="confirmEvidence"]');
        if (qualField === 'confirmEvidence') {
            if (checkbox.checked)
                confirmed.add(item.id);
            else
                confirmed.delete(item.id);
            return;
        }
        item[qualField] = event.target.value;
        confirmed.delete(item.id);
        checkbox.checked = false;
        if (qualField === 'classification' || qualField === 'scope') {
            card.querySelector('[data-qual-claim]').hidden = !QualitativeSetup.claimsCoverage(item);
            card.querySelector('[data-qual-insufficient]').hidden =
                !QualitativeSetup.hasQualitativeScope([item]) || item.scope !== 'not-answerable';
        }
        if (qualField === 'classification') {
            card.querySelector('[data-qual-mixed]').hidden = item.classification !== 'mixed';
            card.querySelector('[data-qual-scope]').hidden = !QualitativeSetup.hasQualitativeScope([item]);
            card.querySelector('[data-qual-quantitative]').hidden = item.classification !== 'quantitative';
        }
    });
    form.addEventListener('click', event => {
        const button = event.target.closest('[data-qual-add], [data-qual-remove]');
        if (!button || button.disabled)
            return;
        const { draft, confirmed } = editQualitativeDraft(paper);
        if (button.hasAttribute('data-qual-add')) {
            const item = QualitativeSetup.newItem(button.dataset.qualAdd);
            draft.items.push(item);
            renderBody();
            $('#body').querySelector('[data-qual-item="' + item.id + '"] textarea')?.focus();
        }
        else {
            const id = button.closest('[data-qual-item]').dataset.qualItem;
            if (id)
                confirmed.delete(id);
            draft.items = draft.items.filter(item => item.id !== id);
            renderBody();
            $('#body').querySelector('[data-qual-add]')?.focus();
        }
    });
    form.addEventListener('submit', event => {
        event.preventDefault();
        if (form.querySelector('.qualitative-form-fields').disabled)
            return;
        saveQualitativeWorkspace(form, paper, event.submitter?.value === 'approve');
    });
}
function clearQualitativeFeedback(form) {
    const feedback = form.querySelector('[data-qual-feedback]');
    if (feedback.hidden)
        return;
    feedback.hidden = true;
    form.querySelector('[data-qual-inline-error]')?.remove();
    const field = form.querySelector('[aria-describedby="qualitative-feedback"]');
    field?.removeAttribute('aria-invalid');
    field?.removeAttribute('aria-describedby');
}
async function saveQualitativeWorkspace(form, paper, approve) {
    if (qualitativeSaving)
        return;
    const entry = editQualitativeDraft(paper);
    const feedback = form.querySelector('[data-qual-feedback]');
    clearQualitativeFeedback(form);
    const confirmedEvidence = approve ? [...entry.confirmed] : [];
    const issue = approve && QualitativeSetup.approvalIssue(entry.draft, confirmedEvidence);
    if (issue) {
        feedback.textContent = uiText(issue.message);
        feedback.hidden = false;
        const container = issue.itemId ? form.querySelector(`[data-qual-item="${CSS.escape(issue.itemId)}"]`) : form;
        const field = container?.querySelector(issue.field === 'add' ? '[data-qual-add]' : `[data-qual-field="${issue.field}"]`);
        if (field) {
            field.setAttribute('aria-invalid', 'true');
            field.setAttribute('aria-describedby', 'qualitative-feedback');
            const hint = document.createElement('span');
            hint.setAttribute('data-qual-inline-error', '');
            hint.setAttribute('aria-hidden', 'true');
            hint.textContent = feedback.textContent;
            field.closest('label')?.append(hint);
            field.focus();
            field.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
        return;
    }
    const fields = form.querySelector('.qualitative-form-fields');
    qualitativeSaving = fields.disabled = true;
    let saved = false;
    try {
        const state = await queuedMutation('/api/workspace', {
            action: 'save-qualitative-setup', paperId: paper.id, expectedRevision: entry.revision, draft: entry.draft, approve, confirmedEvidence
        });
        acceptSavedState(state);
        qualitativeDrafts.delete(paper.id);
        saved = true;
        toast(uiText(approve ? 'הגדרת המחקר האיכותני אושרה.' : 'הטיוטה האיכותנית נשמרה.'));
    }
    catch (error) {
        feedback.textContent = uiText(error.message);
        feedback.hidden = false;
        toast(uiText(error.message), true);
    }
    finally {
        qualitativeSaving = fields.disabled = false;
        if (view === 'qualitative' && (saved || !form.isConnected))
            renderBody();
    }
}
