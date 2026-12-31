// Generated from app/questionnaire-workflow.ts by npm run compile.
let questionnaireContext = { paperId: '', question: '', selected: [] }, questionnaireCandidates = [];
function openQuestionnaireAssistant(pid = paperId || activeStudyId) {
    if (pid !== questionnaireContext.paperId)
        questionnaireContext = { paperId: pid, question: '', selected: [] };
    $('#modal').innerHTML =
        '<h2>' +
            uiText('הצע שאלונים מהמאגר') +
            '</h2><form id="questionnaire-query"><label class="field">' +
            uiText('מאמר') +
            '<select name="paperId" required><option value="">' +
            uiText('בחרו מאמר') +
            '</option>' +
            S.papers
                .map((p) => '<option value="' +
                esc(p.id) +
                '" ' +
                (questionnaireContext.paperId === p.id ? 'selected' : '') +
                '>' +
                esc(p.title) +
                '</option>')
                .join('') +
            ('</select></label><label class="field">' +
                uiText('שאלת המחקר') +
                '<textarea name="question" required>') +
            esc(questionnaireContext.question ||
                S.papers.find((p) => p.id === questionnaireContext.paperId)?.questions ||
                '') +
            ('</textarea></label><p class="muted">' +
                uiText('התאמה לפי נושאים ומידע שנשמר במאגר בלבד; אין אישור התאמה או תיקוף אוטומטי.') +
                '</p><div class="modalfoot">') +
            action(uiText('ביטול'), "document.querySelector('#modal').close()") +
            ('<button class="primary">' + uiText('הצעת שאלונים והשוואה') + '</button></div></form>');
    $('#modal').showModal();
    const f = $('#questionnaire-query');
    f.elements.paperId.onchange = () => {
        f.elements.question.value = S.papers.find((p) => p.id === f.elements.paperId.value)?.questions || '';
    };
    f.onsubmit = (e) => {
        e.preventDefault();
        questionnaireContext = {
            ...Object.fromEntries(new FormData(f)),
            selected: [],
        };
        questionnaireCandidates = ResearchPlanner.suggest(instrumentScopedTools(questionnaireContext.paperId), questionnaireContext.question);
        showQuestionnaireComparison();
    };
}
function validityCaution(t) {
    return !t.validity || /נדרש אימות|לא הוזן|לבדוק|טרם אומת/.test(t.validity)
        ? 'חסר מידע מאומת על תיקוף; יש לבדוק במקור ובאוכלוסיית המחקר.'
        : 'תיעוד במאגר: ' + t.validity + ' — אינו מאמת גרסה מתורגמת או התאמה לאוכלוסייה שלך.';
}
function showQuestionnaireComparison() {
    $('#modal').innerHTML =
        '<h2>' +
            uiText('השוואת שאלונים מהמאגר') +
            '</h2><p>' +
            esc(questionnaireContext.question) +
            '</p>' +
            (questionnaireCandidates.length
                ? '<div class="questionnaire-comparison">' +
                    questionnaireCandidates
                        .map(({ tool: t, broad, matched }, i) => '<article class="panel"><label><input type="checkbox" value="' +
                        esc(t.id) +
                        '" ' +
                        (questionnaireContext.selected.includes(t.id) ? 'checked' : '') +
                        ' onchange="chooseQuestionnaire(this)"> <b>' +
                        esc(t.name) +
                        ('</b></label><p><b>' + uiText('מה נמדד:') + '</b> ') +
                        esc(t.measures || t.purpose || uiText('חסר מידע במאגר')) +
                        ('</p><p><b>' + uiText('התאמה לשאלה:') + '</b> ') +
                        (broad
                            ? 'חפיפה כללית בנושא בלבד; לא נמצאה התאמה מספקת למבנה הספציפי.'
                            : 'בתיאור הכלי ובשאלה מופיעים הממדים ' +
                                esc(matched.map((k) => ResearchPlanner.topicLabels[k]).join(', ')) +
                                '. בדוק שההגדרה התפעולית בשאלון תואמת לשאלה ולמערך שלך.') +
                        '</p><p>' +
                        esc(t.population || uiText('אוכלוסייה לא תועדה')) +
                        ' · ' +
                        esc(t.language || uiText('שפה לא תועדה')) +
                        '</p><p class="verification-label">' +
                        esc(validityCaution(t)) +
                        '</p><p>' +
                        esc(t.verificationNotes || '') +
                        '</p>' +
                        externalLink(t.questionnaireUrl, t.questionnaireLinkLabel || 'פתיחת השאלון') +
                        (!t.questionnaireUrl
                            ? '<p class="verification-label">' +
                                uiText('אין במאגר קישור מאומת לשאלון עצמו; הקישורים הבאים הם למאמר או למקור.') +
                                '</p>'
                            : '') +
                        externalLink(t.link, 'מקור הכלי / תיקוף — יש לבדוק את תוכנו') +
                        (t.links || []).map((l) => externalLink(l.url, l.label || 'מקור נוסף')).join('') +
                        ('<p class="muted">' + uiText('מקור:') + ' ') +
                        esc(t.source || uiText('מקור תיקוף חסר')) +
                        '</p></article>')
                        .join('') +
                    '</div>'
                : empty(uiText('אין שאלון מתאים במאגר לשאלה שנוסחה. אין להסיק שאין כלי מתאים מחוץ למאגר.'))) +
            '<div class="modalfoot">' +
            action(uiText('חזרה לשאלה'), 'openQuestionnaireAssistant()') +
            (questionnaireCandidates.length
                ? action(uiText('שמירת השאלונים שנבחרו במאמר'), 'saveQuestionnaireChoices()', 'primary')
                : '') +
            action(uiText('סגירה'), "document.querySelector('#modal').close()") +
            '</div>';
}
function chooseQuestionnaire(input) {
    const set = new Set(questionnaireContext.selected);
    input.checked ? set.add(input.value) : set.delete(input.value);
    questionnaireContext.selected = [...set];
}
async function saveQuestionnaireChoices() {
    if (!questionnaireContext.selected.length) {
        toast(uiText('בחרו לפחות שאלון אחד'));
        return;
    }
    try {
        acceptSavedState(await workspaceMutation({
            action: 'select-questionnaires',
            paperId: questionnaireContext.paperId,
            question: questionnaireContext.question,
            toolIds: questionnaireContext.selected,
        }));
        $('#modal').close();
        openPaper(questionnaireContext.paperId);
        toast(uiText('השאלונים שנבחרו נשמרו במאמר עם שאלת המחקר'));
    }
    catch (e) {
        toast(e.message, true);
    }
}
const nextPaper = paper;
paper = function () {
    const p = S.papers.find((p) => p.id === paperId);
    return (nextPaper() +
        (tab === 'overview'
            ? '<section class="panel"><div class="sectionhead"><h3>' +
                uiText('שאלונים שנבחרו למחקר') +
                '</h3>' +
                action(uiText('הצע שאלונים מהמאגר'), "openQuestionnaireAssistant('" + inlineId(p.id) + "')") +
                '</div>' +
                (p.questionnaireSelections || [])
                    .map((x) => '<article><h4>' +
                    esc(x.question) +
                    '</h4><ul>' +
                    x.toolIds
                        .map((id) => {
                        const t = S.tools.find((t) => t.id === id);
                        return ('<li>' +
                            esc(t?.name || uiText('כלי שאינו זמין במאגר')) +
                            (t?.questionnaireUrl ? externalLink(t.questionnaireUrl, 'פתיחת שאלון') : '') +
                            '<p class="muted">' +
                            esc(x.rationales?.[id] || uiText('יש לבדוק התאמה ותיקוף.')) +
                            '</p></li>');
                    })
                        .join('') +
                    '</ul></article>')
                    .join('') +
                '</section>'
            : ''));
};
