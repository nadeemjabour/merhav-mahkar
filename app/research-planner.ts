declare var module: { exports: unknown };
type AnalysisDraft = Record<string, string>;
interface AnalysisRecommendation {
  method: string;
  why: string;
  conditions: string;
  alternatives: string;
  limits: string;
  source: string;
}
var ResearchPlanner = (() => {
  const sources: Record<string, string> = {
    quant: 'https://stats.oarc.ucla.edu/other/mult-pkg/whatstat/',
    qual: 'https://www.thematicanalysis.net/understanding-ta/',
    mixed: 'https://obssr.od.nih.gov/research-resources/mixed-methods-research',
  };
  function recommend(d: AnalysisDraft, text: (label: string) => string = label => label) {
    if (!d.question?.trim() || !d.variables?.trim() || !d.dataDescription?.trim())
      throw Error('יש לפרט שאלת מחקר, משתנים או נושאים ואת סוג הנתונים.');
    const out: AnalysisRecommendation[] = [],
      add = (method: string, why: string, conditions: string, alternatives: string, limits: string) =>
        out.push({
          method: text(method),
          why: text(why),
          conditions: text(conditions),
          alternatives: text(alternatives),
          limits: text(limits),
          source: sources[d.approach] || sources.quant,
        });
    if (d.approach === 'qual') {
      if (d.qualGoal === 'theory')
        add(
          'תאוריה מעוגנת בנתונים',
          text('המטרה היא פיתוח הסבר תהליכי מתוך ') + d.variables,
          'איסוף וניתוח איטרטיביים, דגימה תאורטית ותיעוד מזכרים.',
          'ניתוח תמטי אם אין אפשרות לדגימה תאורטית.',
          'קידוד של ראיונות קיימים בלבד אינו מספיק כשלעצמו לטענה לפיתוח תאוריה מעוגנת.',
        );
      else if (d.qualGoal === 'narrative')
        add(
          'ניתוח נרטיבי',
          'השאלה מתמקדת בסיפורים, רצף ומשמעות של חוויות.',
          'חומר המספק סיפורים והקשר, והחלטה על יחידת הניתוח.',
          'ניתוח תמטי לדפוסים חוצי משתתפים.',
          'פירוק סיפורים לקטגוריות עלול לאבד רצף והקשר.',
        );
      else if (d.qualGoal === 'framework')
        add(
          'ניתוח מסגרת / תוכן איכותני',
          'נבחרה השוואה בין מקרים או בחינה של מסגרת קיימת.',
          'מסגרת קידוד מנומקת, יחידות ניתוח ותיעוד התאמות לקודים.',
          'ניתוח תמטי רפלקסיבי כשפיתוח המשמעות פתוח יותר.',
          'מסגרת מוקדמת עשויה להסתיר תופעות שאינן מתאימות לה.',
        );
      else
        add(
          'ניתוח תמטי רפלקסיבי',
          text('נבחר חיפוש דפוסי משמעות בחומר האיכותני סביב ') + d.variables,
          'עמדה תאורטית ורפלקסיביות מפורשות, היכרות מעמיקה עם החומר ופיתוח תמות מעבר לרשימת נושאים.',
          'ניתוח מסגרת, נרטיבי או תוכן בהתאם לשאלה.',
          'אין להניח שהסכמה בין מקודדים היא תנאי מחייב לגישה רפלקסיבית. תמות הן פרשנות, לא שכיחות בלבד.',
        );
    } else if (d.approach === 'mixed') {
      const names: Record<string, string> = {
        explain: 'מערך מסביר עוקב: כמותני ואז איכותני',
        explore: 'מערך חוקר עוקב: איכותני ואז כמותני',
        converge: 'מערך מתכנס: שני רכיבים במקביל',
      };
      add(
        names[d.mixedGoal] || names.converge,
        text('השאלה דורשת שילוב בין ') + d.variables + text(' לבין הסבר או חוויה.'),
        'להגדיר שתי שאלות משנה, סדר ועדיפות, דגימה לכל רכיב ונקודת שילוב באמצעות טבלה משותפת או הסבר משולב.',
        'מערך עוקב אחר או מחקר בשיטה אחת אם אינו נדרש שילוב.',
        'איסוף שני סוגי נתונים בלי אינטגרציה אינו מספיק למחקר משולב. לבחור שיטה לכל רכיב בנפרד.',
      );
    } else {
      if (!d.outcome || !d.goal || !d.dependence)
        throw Error('במחקר כמותני יש לבחור מטרה, סוג משתנה תוצאה ומבנה המדידות.');
      const dep = d.dependence !== 'independent',
        ordinal = d.outcome === 'ordinal';
      if (d.goal === 'describe')
        add(
          'סטטיסטיקה תיאורית והצגת התפלגויות',
          'המטרה שנבחרה היא תיאור הנתונים, ללא בדיקת קשר או הבדל.',
          'שכיחויות לקטגוריות; מדדי מרכז ופיזור המתאימים לסולם, חסרים וערכים חריגים.',
          'ניתוח מסיק רק אם נוסחה שאלה מסיקה ומערך מתאים.',
          'תיאור מדגם אינו מוכיח סיבתיות או ייצוגיות.',
        );
      else if (d.outcome === 'binary' || d.outcome === 'categorical') {
        if (d.goal === 'difference' && d.dependence === 'paired' && d.outcome === 'binary')
          add(
            'McNemar לתוצאה בינארית מזווגת',
            'אותם נבדקים נמדדים בשתי נקודות בתוצאה בינארית.',
            'שתי מדידות מזווגות; בדיקת מספר הזוגות הלא תואמים ושימוש בגרסה מדויקת לפי הצורך.',
            'מודל לוגיסטי למדידות חוזרות כשיש יותר משתי מדידות או מסבירים.',
            'אינו מיועד לקבוצות עצמאיות או לתוצאה עם יותר משתי קטגוריות.',
          );
        else if (d.goal === 'difference' && !dep)
          add(
            'חי־בריבוע / Fisher',
            'נבחרה השוואה של שכיחויות בין קבוצות עצמאיות.',
            'ספירות ולא אחוזים; בדיקת התאים הצפויים. Fisher מתאים במיוחד לטבלת 2×2 דלילה.',
            'רגרסיה לוגיסטית לבקרה על מסבירים; שיטה מדויקת לטבלה גדולה לפי הצורך.',
            'לא למדידות תלויות; הבדל בשכיחויות אינו עדות סיבתית.',
          );
        else
          add(
            dep
              ? 'מודל לוגיסטי חוזר / רב־רמתי'
              : d.outcome === 'binary'
                ? 'רגרסיה לוגיסטית בינארית'
                : 'רגרסיה לוגיסטית מולטינומית',
            'משתנה התוצאה קטגוריאלי ונדרשת בחינת מסבירים.',
            'גודל מדגם ואירועים מספקים ביחס לפרמטרים; לבדוק הפרדה, קידוד ויחסי תלות.',
            'ניתוח קטגוריאלי פשוט או מודל סדור אם הקטגוריות מסודרות.',
            'מודלים מורכבים רגישים לדלילות. אומדני הסתברות או יחס סיכויים אינם סיבתיות.',
          );
      } else if (d.outcome === 'count')
        add(
          dep ? 'מודל ספירות חוזר / רב־רמתי' : 'מודל Poisson או בינומי שלילי',
          'התוצאה היא מספר אירועים או מופעים.',
          'ספירות שלמות לא שליליות; לבדוק פיזור יתר, עודף אפסים וזמן חשיפה.',
          'מודל בינומי שלילי או מודל אפסים רק לאחר הצדקה.',
          'אין לבחור מודל ספירות על סמך מספר קטגוריות של סולם בלבד.',
        );
      else if (d.goal === 'difference') {
        if (dep)
          add(
            d.dependence === 'paired'
              ? ordinal
                ? 'Wilcoxon לזוגות'
                : 'מבחן t מזווג'
              : ordinal
                ? 'Friedman / מודל סדור חוזר'
                : 'מודל ליניארי מעורב / מדידות חוזרות',
            text('נבחרה השוואה של ') +
              (d.dependence === 'paired' ? text('שתי מדידות תלויות.') : text('מדידות חוזרות או אשכולות.')),
            'לזהות מזהה משתתף או אשכול. ב־t מזווג בוחנים את התפלגות ההפרשים; במדידות חוזרות להתאים את מבנה המתאם.',
            'שיטות דרגה, מודלים מעורבים או שיטות חסינות בהתאם לסולם ולמערך.',
            'Wilcoxon אינו מבחן לממוצעים; Friedman מתאים למערך חסום שלם, לא לכל מבנה רב־רמתי.',
          );
        else
          add(
            d.groups === '2'
              ? ordinal
                ? 'Mann–Whitney'
                : 'Welch t לשתי קבוצות'
              : ordinal
                ? 'Kruskal–Wallis'
                : 'ANOVA / Welch ANOVA',
            text('נבחרה השוואה בין ') + (d.groups === '2' ? text('שתי קבוצות עצמאיות.') : text('שלוש קבוצות עצמאיות או יותר.')),
            'יחידות עצמאיות, סולם מתאים ובדיקת חריגים והתפלגויות; להגדיר תיקון להשוואות המשך כשנדרש.',
            'שיטות דרגה, מבחני תמורה או רגרסיה עם מסבירים.',
            'מבחני דרגה אינם בהכרח מבחני חציון; השוואה אינה מסיקה השפעה סיבתית.',
          );
      } else if (d.goal === 'association' && !dep)
        add(
          ordinal ? 'מתאם Spearman' : 'מתאם Pearson או Spearman',
          text('נבחרה בחינת קשר בין משתנים סביב ') + d.variables,
          'לבחון תרשים פיזור, ליניאריות ל־Pearson או מונוטוניות ל־Spearman, חריגים ואי־תלות.',
          'רגרסיה לבקרה על מסבירים או מודל חוזר לנתונים תלויים.',
          'מתאם אינו מוכיח סיבתיות; קשר לא ליניארי עשוי לא להתבטא במקדם יחיד.',
        );
      else
        add(
          dep ? 'מודל ליניארי מעורב / רב־רמתי' : ordinal ? 'רגרסיה סדורה' : 'רגרסיה ליניארית',
          text('נבחרה בחינת מסבירים או חיזוי של ') + d.outcome + text(' עם ') + d.variables,
          'להגדיר מודל מראש, לבדוק שאריות, קידוד, רב־קולינאריות, תלות ונתונים חסרים; בחיזוי להפריד אימון והערכה.',
          'מודל חסין, לא ליניארי או סדור בהתאם לתוצאה.',
          'התאמה למדגם אינה ביצועי חיזוי חיצוניים; מערך תצפיתי אינו מוכיח סיבתיות.',
        );
    }
    return out.map((x) => ({
      ...x,
      context: 'שאלה: ' + d.question + ' | נתונים: ' + d.dataDescription,
      warning: text('הצעה לתכנון בלבד. ההנחות לא נבדקו בנתונים ולא בוצע ניתוח.'),
    }));
  }
  const topics: [string, RegExp][] = [
    ['ai', /בינה|מלאכות|\bai\b|artificial|ذكاء/i],
    ['attitude', /עמד|אמונ|תפיס|attitud|belief|تصور|اتجاه/i],
    ['trust', /אמון|trust|ثقة/i],
    ['accept', /אימוץ|קבל|תועלת|accept|adopt|useful|قبول/i],
    ['critical', /ביקורת|critical|ناقد|نقد/i],
    ['memory', /זיכרון|זכרון|memory|ذاكرة/i],
    ['attention', /קשב|ריכוז|attent|concentr|انتباه|تركيز/i],
    ['mood', /מצב רוח|רגש|mood|affect|مزاج/i],
    ['efficacy', /מסוגל|efficacy|كفاءة/i],
    ['knowledge', /אוריינ|ידע|literacy|knowledge|معرفة/i],
    ['professional', /מקצוע|professional|مهني/i],
  ];
  function suggest(tools: readonly StudyInstrument[], question: string) {
    if (!question.trim()) return [];
    const sought = topics.filter(([, r]) => r.test(question));
    if (!sought.length) return [];
    return tools
      .filter((t) =>
        /שאלון|סולם|scale|questionnaire|survey/i.test([t.type, t.name, t.instructions].join(' ')),
      )
      .map((t) => {
        const text = [t.name, t.measures, t.purpose].join(' '),
          matched = sought.filter(([, r]) => r.test(text)).map(([k]) => k);
        const constructs = matched.filter((k) => k !== 'ai' && k !== 'professional');
        const broad = matched.includes('ai') && sought.some(([k]) => k === 'ai');
        return {
          tool: t,
          matched,
          score: constructs.length * 3 + (broad ? 1 : 0),
          broad: !constructs.length,
        };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 12);
  }
  const topicLabels: Record<string, string> = {
    ai: 'בינה מלאכותית',
    attitude: 'עמדות ואמונות',
    trust: 'אמון',
    accept: 'קבלה ואימוץ',
    critical: 'חשיבה ביקורתית',
    memory: 'זיכרון',
    attention: 'קשב וריכוז',
    mood: 'רגש ומצב רוח',
    efficacy: 'מסוגלות',
    knowledge: 'ידע ואוריינות',
    professional: 'התפתחות מקצועית',
  };
  return { recommend, suggest, sources, topicLabels };
})();
if (typeof module !== 'undefined') module.exports = ResearchPlanner;

menus.statistics = '▨  סטטיסטיקה ונתונים';

schemas.analyses.push(
  ['questionText', 'שאלת המחקר', 'text'],
  ['approach', 'גישת מחקר', ['quant', 'qual', 'mixed']],
  ['rationale', 'הסבר ההתאמה', 'text'],
  ['assumptions', 'תנאי שימוש', 'text'],
  ['alternatives', 'חלופות', 'text'],
  ['limitations', 'מגבלות', 'text'],
);

let analysisDraft: AnalysisDraft = {},
  analysisSuggestions: ReturnType<typeof ResearchPlanner.recommend> = [];
Object.assign((window.MerhavMessages ||= {}), {
  'תכנונים שמורים': ['Saved plans', 'خطط محفوظة'],
  'לא נשמרו תכנונים עדיין.': ['No analysis plans have been saved yet.', 'لم تُحفظ أي خطط تحليل بعد.'],
});

function draftInput(key: string, label: string, type = 'textarea', options?: [string, string][]) {
  const value = analysisDraft[key] || '';
  const control = options
    ? '<select name="' +
      key +
      '">' +
      options
        .map(
          ([id, choice]) =>
            '<option value="' +
            id +
            '"' +
            (id === value ? ' selected' : '') +
            '>' +
            esc(uiText(choice)) +
            '</option>',
        )
        .join('') +
      '</select>'
    : type === 'textarea'
      ? '<textarea name="' + key + '" dir="auto" required>' + esc(value) + '</textarea>'
      : '<input name="' + key + '" value="' + esc(value) + '">';
  return '<label class="field">' + esc(uiText(label)) + control + '</label>';
}

function analysisWizardForm(id: string, pid?: string) {
  return (
    '<form id="' +
    id +
    '" class="planning-fields"><label class="field">' +
    uiText('מאמר') +
    '<select name="paperId" required><option value="">' +
    uiText('בחרו מאמר') +
    '</option>' +
    S.papers
      .map(
        (paper) =>
          '<option value="' +
          esc(paper.id) +
          '"' +
          (paper.id === pid ? ' selected' : '') +
          '>' +
          esc(paper.title) +
          '</option>',
      )
      .join('') +
    '</select></label>' +
    draftInput('approach', 'גישת המחקר', 'select', [
      ['quant', 'כמותני'],
      ['qual', 'איכותני'],
      ['mixed', 'משולב'],
    ]) +
    draftInput('question', 'שאלת המחקר') +
    draftInput('variables', 'משתנים או נושאים ומשמעותם') +
    draftInput('dataDescription', 'הנתונים: אופן איסוף, גודל מדגם משוער, יחידת ניתוח, חסרים ומגבלות') +
    '<fieldset data-approach="quant"><legend>' +
    uiText('בחירות למחקר כמותני') +
    '</legend>' +
    draftInput('goal', 'מטרה', 'select', [
      ['describe', 'תיאור'],
      ['difference', 'הבדלים בין קבוצות או מדידות'],
      ['association', 'קשר'],
      ['predict', 'מסבירים / חיזוי'],
    ]) +
    draftInput('outcome', 'סולם משתנה התוצאה', 'select', [
      ['continuous', 'רציף'],
      ['ordinal', 'סדור'],
      ['binary', 'בינארי'],
      ['categorical', 'קטגוריאלי ללא סדר'],
      ['count', 'ספירות'],
    ]) +
    draftInput('dependence', 'מבנה המדידות', 'select', [
      ['independent', 'יחידות עצמאיות'],
      ['paired', 'שתי מדידות מזווגות'],
      ['repeated', 'יותר משתי מדידות חוזרות / אשכולות'],
    ]) +
    draftInput('groups', 'מספר קבוצות עצמאיות', 'select', [
      ['2', 'שתיים'],
      ['3', 'שלוש או יותר'],
    ]) +
    '</fieldset><fieldset data-approach="qual"><legend>' +
    uiText('מטרת הניתוח האיכותני') +
    '</legend>' +
    draftInput('qualGoal', 'מוקד', 'select', [
      ['themes', 'דפוסי משמעות'],
      ['framework', 'השוואת מקרים / מסגרת קיימת'],
      ['narrative', 'סיפורים ורצף חוויות'],
      ['theory', 'פיתוח תאוריה תהליכית'],
    ]) +
    '</fieldset><fieldset data-approach="mixed"><legend>' +
    uiText('סדר ואינטגרציה') +
    '</legend>' +
    draftInput('mixedGoal', 'מערך', 'select', [
      ['converge', 'שני רכיבים במקביל'],
      ['explain', 'כמותני ואז איכותני להסבר'],
      ['explore', 'איכותני ואז כמותני לפיתוח ובחינה'],
    ]) +
    '</fieldset><div class="modalfoot">' +
    action('ביטול', "document.querySelector('#modal').close()") +
    '<button class="primary">' +
    uiText('הצגת הצעה מנומקת') +
    '</button></div></form>'
  );
}

function bindAnalysisWizard(form: PlanningForm, showRecommendations: () => void) {
  const updateFields = () =>
    form.querySelectorAll<HTMLElement>('[data-approach]').forEach((fieldset) => {
      fieldset.hidden = fieldset.dataset.approach !== form.elements.approach.value;
    });
  const fillResearchQuestion = () => {
    if (form.elements.question.value.trim()) return;
    form.elements.question.value =
      S.papers.find((paper) => paper.id === form.elements.paperId.value)?.questions || '';
  };
  form.elements.approach.onchange = updateFields;
  form.elements.paperId.onchange = fillResearchQuestion;
  fillResearchQuestion();
  updateFields();
  form.onsubmit = (event) => {
    event.preventDefault();
    analysisDraft = Object.fromEntries(new FormData(form)) as AnalysisDraft;
    try {
      analysisSuggestions = ResearchPlanner.recommend(analysisDraft);
      showRecommendations();
    } catch (error) {
      toast(workspaceError((error as Error).message), true);
    }
  };
}

function openAnalysisWizard(study = paperId || activeStudyId) {
  if (study !== (analysisDraft.paperId || '')) analysisDraft = {paperId:study};
  const dialog = $('#modal');
  dialog.innerHTML =
    '<h2>' +
    uiText('עוזר לבחירת שיטת ניתוח') +
    '</h2><p class="muted">' +
    uiText('1. הגדירו שאלה ונתונים · 2. בדקו התאמה ותנאים · 3. שמרו בחירה במאמר.') +
    '</p>' +
    analysisWizardForm('analysis-wizard', paperId || analysisDraft.paperId);
  if (!dialog.open) dialog.showModal();
  bindAnalysisWizard(dialog.querySelector<PlanningForm>('#analysis-wizard')!, showAnalysisRecommendations);
}

function analysisRecommendationMarkup() {
  return (
    '<h2 tabindex="-1">' +
    uiText('הצעות לתכנון הניתוח') +
    '</h2><p dir="auto">' +
    esc(analysisDraft.question) +
    '</p>' +
    ResearchPlanner.recommend(analysisDraft, uiText)
      .map(
        (result, index) =>
          '<section class="panel"><h3>' +
          esc(result.method) +
          '</h3>' +
          [
            ['למה מתאים', result.why],
            ['תנאי שימוש', result.conditions],
            ['חלופות', result.alternatives],
            ['מגבלות', result.limits],
          ]
            .map(([label, copy]) => '<h4>' + esc(uiText(label)) + '</h4><p dir="auto">' + esc(copy) + '</p>')
            .join('') +
          '<p class="verification-label">' +
          esc(result.warning) +
          '</p>' +
          externalLink(result.source, 'מקור מתודולוגי') +
          action('בחירה ושמירה בכרטיס ניתוח', 'saveAnalysisChoice(' + index + ',this)', 'primary') +
          '</section>',
      )
      .join('')
  );
}

function showAnalysisRecommendations() {
  $('#modal').innerHTML =
    analysisRecommendationMarkup() +
    '<div class="modalfoot">' +
    action('חזרה לפרטים', 'openAnalysisWizard()') +
    action('סגירה', "document.querySelector('#modal').close()") +
    '</div>';
}

async function saveAnalysisChoice(index: number, button?: HTMLButtonElement) {
  const result = analysisSuggestions[index];
  const draft = analysisDraft;
  if (!result || button?.disabled) return;
  const originView = view;
  const originPaper = paperId;
  const data = {
    id: uid(),
    paperId: draft.paperId,
    title: draft.question,
    questionText: draft.question,
    approach: draft.approach,
    variables: draft.variables,
    method: result.method,
    rationale: result.why,
    assumptions: result.conditions,
    alternatives: result.alternatives,
    limitations: result.limits,
    notes: result.warning + '\n' + result.context,
    planningSource: result.source,
    planningInputs: draft,
    updated: now(),
  };
  if (button) button.disabled = true;
  try {
    acceptSavedState(await queuedMutation('/api/save-record', { kind: 'analyses', data, baseline: {} }));
    if ((!button || button.isConnected) && view === originView && paperId === originPaper) {
      if ($('#modal').contains(button!) && $('#modal').open) $('#modal').close();
      go('analyses');
    }
    toast(uiText('הבחירה והנימוק נשמרו בכרטיס המשויך למאמר ולשאלה'));
  } catch (error) {
    toast((error as Error).message, true);
  } finally {
    if (button?.isConnected) button.disabled = false;
  }
}
