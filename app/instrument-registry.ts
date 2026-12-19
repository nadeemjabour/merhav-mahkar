// Focused research-instrument registry and transparent matching helper.
let instrumentRegistryQuery = '';
let instrumentRegistryType = '';
let instrumentRegistryMeasure = '';
let instrumentRegistryReading = false;
let instrumentRegistryScroll = { list: 0, page: 0 };
let instrumentRegistrySelectedId = '';
let instrumentRegistryStudy = '';
Object.assign((window.MerhavMessages ||= {}), {
  'סוג הכלי': ['Instrument type', 'نوع الأداة'],
  'כל סוגי הכלים': ['All types', 'كل أنواع الأدوات'],
  'מה הכלי מודד': ['What it measures', 'ما الذي تقيسه الأداة'],
  'כל המדדים': ['All measures', 'كل المقاييس'],
  'שפות הכלי': ['Instrument languages', 'لغات الأداة'],
  'אופן השימוש': ['How to use it', 'طريقة الاستخدام'],
  'טרם נוספו הנחיות שימוש לכלי הזה.': [
    'Usage instructions have not been added for this instrument.',
    'لم تُضف تعليمات الاستخدام لهذه الأداة بعد.',
  ],
  'חזרה לכלי המחקר': ['Back to instruments', 'العودة إلى أدوات البحث'],
  'טרם שויכו כלי מחקר למחקר הזה.': [
    'No instruments have been linked to this study yet.',
    'لم تُربط أدوات بحث بهذه الدراسة بعد.',
  ],
  'אין כלי מחקר התואמים לסינון': [
    'No instruments match these filters',
    'لا توجد أدوات بحث تطابق عوامل التصفية',
  ],
});

const instrumentSearchFields = [
  'name',
  'type',
  'tableGroup',
  'field',
  'measures',
  'purpose',
  'population',
  'language',
  'instructions',
  'validity',
  'permissions',
  'source',
  'sourceFilename',
  'version',
  'date',
  'review',
  'verificationStatus',
  'verificationNotes',
  'questionnaireUrl',
  'questionnaireLinkLabel',
  'questionnaireAvailability',
  'link',
];

function normalizeInstrumentSearch(value: unknown) {
  return String(value ?? '')
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLocaleLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function instrumentLinkedStudies(tool: StudyInstrument) {
  const ids = new Set([tool.paperId, ...(tool.paperIds || [])]);
  return S.papers.filter(
    (paper) =>
      ids.has(paper.id) ||
      (paper.questionnaireSelections || []).some((selection) => selection.toolIds?.includes(tool.id)),
  );
}

function instrumentFile(tool: StudyInstrument) {
  return tool.fileId && S.files.find((file) => file.id === tool.fileId);
}

function instrumentType(tool: StudyInstrument) {
  return String(tool.type ?? '').trim() || 'כלי מחקר';
}

function instrumentTerms(value: unknown) {
  return (Array.isArray(value) ? value : [value])
    .flatMap((term) => String(term ?? '').split(/[,;،؛\n]+/u))
    .map((term) => term.trim())
    .filter(Boolean);
}

function instrumentScopedTools(study: string) {
  return (S.tools || [])
    .filter((tool) => !study || instrumentLinkedStudies(tool).some((paper) => paper.id === study))
    .sort((a, b) => (a.importOrder ?? 1e6) - (b.importOrder ?? 1e6));
}

function instrumentFilterOptions(tools: StudyInstrument[], values: (tool: StudyInstrument) => string[]) {
  const options = new Map<string, string>();
  for (const tool of tools) {
    for (const value of values(tool)) {
      const key = normalizeInstrumentSearch(value);
      if (key && !options.has(key)) options.set(key, uiText(value));
    }
  }
  return [...options].sort(([, a], [, b]) => a.localeCompare(b, uiLocale()));
}

function instrumentSelectOptions(options: [string, string][], current: string, emptyLabel: string) {
  return (
    `<option value="">${esc(uiText(emptyLabel))}</option>` +
    options
      .map(
        ([key, label]) =>
          `<option value="${esc(key)}" ${key === current ? 'selected' : ''}>${esc(label)}</option>`,
      )
      .join('')
  );
}

function instrumentRegistryRows(tools: StudyInstrument[]) {
  const rows = tools.filter(
    (tool) =>
      (!instrumentRegistryType ||
        normalizeInstrumentSearch(instrumentType(tool)) === instrumentRegistryType) &&
      (!instrumentRegistryMeasure ||
        instrumentTerms(tool.measures).some(
          (term) => normalizeInstrumentSearch(term) === instrumentRegistryMeasure,
        )),
  );
  const term = normalizeInstrumentSearch(instrumentRegistryQuery);
  if (!term) return rows;
  const words = term.split(' ');
  return rows.filter((tool) => {
    const fields = [
      ...instrumentSearchFields.map((key) => tool[key]),
      uiText(instrumentType(tool)),
      (instrumentFile(tool) as WorkspaceFile | undefined)?.name,
      ...(tool.pendingVerification || []),
      ...(tool.links || []).flatMap((link) => [link.label, link.url]),
      ...(tool.verificationSources || []).flatMap((source) =>
        typeof source === 'string' ? [source] : [source.title, source.label, source.url, source.link],
      ),
      ...instrumentLinkedStudies(tool).flatMap((paper) => [paper.title, paper.code]),
    ];
    const text = normalizeInstrumentSearch(fields.join(' '));
    return words.every((word) => text.includes(word));
  });
}

function currentInstrument(rows: StudyInstrument[]) {
  return rows.find((tool) => String(tool.id) === instrumentRegistrySelectedId) || rows[0];
}

function instrumentRowsHtml(rows: StudyInstrument[], current: StudyInstrument, emptyMessage: string) {
  if (!rows.length) {
    return `<p class="instrument-empty">${esc(uiText(emptyMessage))}</p>`;
  }
  const icons: Record<string, string> = {
    'שאלון': 'papers',
    'מדריך ריאיון': 'chat',
    'טופס תצפית': 'activity',
    'כלי ניתוח': 'analyses',
  };
  return rows
    .map((tool) => {
      const metadata = [uiText(instrumentType(tool)), instrumentTerms(tool.measures).join(', ')]
        .filter(Boolean)
        .join(' · ');
      return `<button type="button" class="instrument-row" data-instrument-id="${esc(tool.id)}"
      aria-controls="instrument-preview" ${tool === current ? 'aria-current="true"' : ''}>
      <span class="instrument-row-icon">${workspaceIcon(icons[tool.type!] || 'tools')}</span>
      <span class="instrument-row-copy"><strong dir="auto">${esc(tool.name)}</strong>
        <small class="instrument-row-meta" dir="auto">${esc(metadata)}</small></span>
      <span class="instrument-row-arrow" aria-hidden="true">←</span>
    </button>`;
    })
    .join('');
}

function instrumentPreviewFields(tool: StudyInstrument) {
  const unverified = uiText('נדרש אימות');
  const original = tool.parentId && S.tools.find((item) => item.id === tool.parentId);
  const fields: [string, unknown][] = [
    ['תחום', tool.field],
    ['קבוצה', tool.tableGroup !== tool.field && tool.tableGroup],
    ['מטרה', tool.purpose],
    ['תיעוד תוקף ומהימנות', tool.validity || unverified],
    ['הרשאות שימוש', tool.permissions || unverified],
    ['גרסה', tool.version],
    ['כלי מקור / גרסה קודמת', (original as StudyInstrument | undefined)?.name],
    ['תאריך', tool.date],
  ];
  return `<dl>${fields
    .filter(([, value]) => value)
    .map(([label, value]) => `<div><dt>${esc(uiText(label))}</dt><dd dir="auto">${esc(value)}</dd></div>`)
    .join('')}</dl>`;
}

function instrumentPreviewLinks(tool: StudyInstrument) {
  const questionnaire = externalLink(
    tool.questionnaireUrl,
    tool.questionnaireLinkLabel || uiText('פתיחת השאלון'),
  );
  const sourceLabel = questionnaire ? 'פתיחת מקור/מאמר' : 'מאמר או עמוד מקור בלבד — השאלון לא אותר';
  const links = [
    questionnaire,
    ...(tool.links || []).map((link) => externalLink(link.url, link.label || uiText('מאמר / עמוד מקור'))),
    externalLink(tool.link, uiText(sourceLabel)),
  ];
  if (tool.fileId) {
    const label = (instrumentFile(tool) as WorkspaceFile | undefined)?.name || uiText('פתיחת קובץ השאלון');
    links.push(`<a href="/api/file/${encodeURIComponent(tool.fileId)}" dir="auto">${esc(label)}</a>`);
  }
  const availability = tool.questionnaireAvailability || uiText('קישור לשאלון טרם אומת');
  return `<section class="instrument-preview-links">
    <h4>${esc(uiText('שאלון וקישורים'))}</h4><p class="verification-label" dir="auto">${esc(availability)}</p>
    <div class="instrument-links">${links.join('')}</div>
  </section>`;
}

function instrumentPreviewHtml(tool: StudyInstrument) {
  if (!tool) return `<p class="instrument-empty">${esc(uiText('בחרו כלי מהרשימה כדי לראות את פרטיו.'))}</p>`;
  const linked = instrumentLinkedStudies(tool);
  const verification = tool.verificationStatus || tool.review || uiText('נדרש אימות');
  const unknown = uiText('לא הוזן');
  const measures = instrumentTerms(tool.measures);
  const languages = instrumentTerms(tool.language);
  const instructions = String(tool.instructions ?? '').trim();
  return `<header class="instrument-preview-head">
    <div class="instrument-preview-main">
      <span class="instrument-preview-type" dir="auto">${esc(uiText(instrumentType(tool)))}</span>
      <h3 id="instrument-preview-heading" tabindex="-1" dir="auto">${esc(tool.name)}</h3>
      <p class="instrument-measures"><span>${esc(uiText('מה הכלי מודד'))}</span>
        <strong dir="auto">${esc(measures.join(' · ') || unknown)}</strong></p>
      <div class="instrument-preview-actions">
        <button type="button" data-instrument-edit="${esc(tool.id)}">${esc(uiText('פרטים ועריכה'))}</button>
        <button type="button" data-instrument-adapt="${esc(tool.id)}">${esc(uiText('התאמה / תרגום'))}</button>
      </div>
    </div>
    ${instrumentStudioArt()}
  </header>
  <div class="instrument-preview-notes">
    <dl class="instrument-fit">
      <div><dt>${esc(uiText('אוכלוסיית יעד'))}</dt><dd dir="auto" data-instrument-population>${esc(String(tool.population ?? '').trim() || unknown)}</dd></div>
      <div><dt>${esc(uiText('שפות הכלי'))}</dt><dd class="instrument-languages" data-instrument-languages>${
        languages.length
          ? languages.map((language) => `<span dir="auto">${esc(uiText(language))}</span>`).join('')
          : esc(unknown)
      }</dd></div>
    </dl>
    <section class="instrument-usage" id="instrument-use" aria-labelledby="instrument-use-heading" hidden>
      <h4 id="instrument-use-heading">${esc(uiText('הוראות שימוש וניקוד'))}</h4>
      <p dir="auto">${esc(instructions || uiText('טרם נוספו הנחיות שימוש לכלי הזה.'))}</p>
    </section>
    ${instrumentPreviewFields(tool)}
    ${instrumentPreviewLinks(tool)}
    <section class="instrument-preview-links">
      <h4>${esc(uiText('מקור ואימות'))}</h4><p class="verification-label" dir="auto">${esc(verification)}</p>
      ${tool.review && tool.review !== verification ? `<p dir="auto">${esc(tool.review)}</p>` : ''}
      ${registrySources(tool)}
      ${tool.pendingVerification?.length ? `<p dir="auto">${esc(tool.pendingVerification.join(' · '))}</p>` : ''}
    </section>
    ${
      linked.length
        ? `<section class="instrument-preview-links"><h4>${esc(uiText('מחקרים שבהם שימש'))}</h4>
      <div class="instrument-links">${linked.map((paper) => `<button type="button" data-instrument-study="${esc(paper.id)}" dir="auto">${esc(paper.title)}</button>`).join('')}</div></section>`
        : ''
    }
  </div>`;
}

function instrumentEmptyMessage(tools: StudyInstrument[], study: string) {
  if (tools.length) return 'אין כלי מחקר התואמים לסינון';
  return study ? 'טרם שויכו כלי מחקר למחקר הזה.' : 'טרם נוספו כלי מחקר.';
}

function instrumentRegistry(study = '') {
  if (instrumentRegistryStudy !== study) {
    instrumentRegistryStudy = study;
    instrumentRegistryQuery =
      instrumentRegistrySelectedId =
      instrumentRegistryType =
      instrumentRegistryMeasure =
        '';
    instrumentRegistryReading = false;
  }
  const tools = instrumentScopedTools(study);
  const typeOptions = instrumentFilterOptions(tools, (tool) => [instrumentType(tool)]);
  const measureOptions = instrumentFilterOptions(tools, (tool) => instrumentTerms(tool.measures));
  if (!typeOptions.some(([key]) => key === instrumentRegistryType)) instrumentRegistryType = '';
  if (!measureOptions.some(([key]) => key === instrumentRegistryMeasure)) instrumentRegistryMeasure = '';
  const rows = instrumentRegistryRows(tools);
  const current = currentInstrument(rows);
  if (!current) instrumentRegistryReading = false;
  const search = esc(uiText('חיפוש בכלי מחקר'));
  const match = esc(uiText('התאמת כלי מחקר'));
  const hasFilter = instrumentRegistryQuery || instrumentRegistryType || instrumentRegistryMeasure;
  return `<section class="instrument-studio" aria-labelledby="instrument-hero-title" ${current && instrumentRegistryReading ? 'data-instrument-reading' : ''}>
    <header class="instrument-hero">
      <div class="instrument-hero-copy"><h2 id="instrument-hero-title">${esc(uiText('מאגר כלי מחקר'))}</h2></div>
      <div class="instrument-hero-controls">
        <button type="button" class="primary" data-instrument-add>${esc(uiText('＋ כלי מחקר חדש'))}</button>
        <button type="button" class="instrument-open-match" data-instrument-open-match aria-controls="instrument-match-disclosure" aria-expanded="false">${match}</button>
      </div>
    </header>
    <div class="instrument-library">
      <article class="instrument-preview" id="instrument-preview" data-instrument-preview aria-label="${esc(uiText('פרטי כלי המחקר'))}">
        <button type="button" class="instrument-back" data-instrument-back><span aria-hidden="true">→</span> ${esc(uiText('חזרה לכלי המחקר'))}</button>
        <div data-instrument-detail>${instrumentPreviewHtml(current)}</div>
      </article>
      <section class="instrument-list" aria-labelledby="instrument-list-heading">
        <header class="instrument-list-head">
          <h3 id="instrument-list-heading">${esc(uiText('כלי מחקר במאגר'))}</h3>
          <span class="instrument-list-count" data-instrument-count aria-live="polite">${new Intl.NumberFormat(uiLocale()).format(rows.length)}</span>
          <label class="instrument-search">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
            <input type="search" data-instrument-query dir="auto" value="${esc(instrumentRegistryQuery)}"
              aria-label="${search}" aria-controls="instrument-results" placeholder="${search}">
          </label>
        </header>
        <div class="instrument-filters">
          <label class="instrument-filter ${instrumentRegistryType ? 'has-value' : ''}">
            <span>${esc(uiText('סוג הכלי'))}</span><select data-instrument-type aria-controls="instrument-results">${instrumentSelectOptions(typeOptions, instrumentRegistryType, 'כל סוגי הכלים')}</select>
          </label>
          <label class="instrument-filter ${instrumentRegistryMeasure ? 'has-value' : ''}">
            <span>${esc(uiText('מה הכלי מודד'))}</span><select data-instrument-measure aria-controls="instrument-results">${instrumentSelectOptions(measureOptions, instrumentRegistryMeasure, 'כל המדדים')}</select>
          </label>
          <button type="button" data-instrument-reset ${hasFilter ? '' : 'hidden'}>${esc(uiText('ניקוי סינון'))}</button>
        </div>
        <div class="instrument-results" id="instrument-results" data-instrument-results>${instrumentRowsHtml(rows, current, instrumentEmptyMessage(tools, study))}</div>
      </section>
    </div>
    <details class="instrument-match-disclosure" id="instrument-match-disclosure">
      <summary>${match}</summary>${instrumentMatchPanel()}
    </details>
  </section>`;
}

function bindInstrumentRegistry(root: HTMLElement, study = '') {
  const studio = root?.matches('.instrument-studio')
    ? root
    : root?.querySelector<HTMLElement>('.instrument-studio');
  if (!studio) return;
  const library = studio.querySelector<HTMLElement>('.instrument-library')!;
  const query = studio.querySelector<HTMLInputElement>('[data-instrument-query]')!;
  const type = studio.querySelector<HTMLSelectElement>('[data-instrument-type]')!;
  const measure = studio.querySelector<HTMLSelectElement>('[data-instrument-measure]')!;
  const reset = studio.querySelector<HTMLElement>('[data-instrument-reset]')!;
  const results = studio.querySelector<HTMLElement>('[data-instrument-results]')!;
  const preview = studio.querySelector<HTMLElement>('[data-instrument-preview]')!;
  const detail = studio.querySelector<HTMLElement>('[data-instrument-detail]')!;
  const count = studio.querySelector<HTMLElement>('[data-instrument-count]')!;
  const matcher = studio.querySelector<HTMLDetailsElement>('.instrument-match-disclosure')!;
  const openMatch = studio.querySelector<HTMLElement>('[data-instrument-open-match]')!;
  const number = new Intl.NumberFormat(uiLocale());
  const tools = instrumentScopedTools(study);

  function showDetail(tool: StudyInstrument) {
    detail.innerHTML = instrumentPreviewHtml(tool);
    bindInstrumentStudioMotion(studio);
  }

  function filterInstruments() {
    instrumentRegistryReading = false;
    studio!.removeAttribute('data-instrument-reading');
    instrumentRegistryQuery = query.value;
    instrumentRegistryType = type.value;
    instrumentRegistryMeasure = measure.value;
    type.closest('label')!.classList.toggle('has-value', Boolean(type.value));
    measure.closest('label')!.classList.toggle('has-value', Boolean(measure.value));
    reset.hidden = !(query.value || type.value || measure.value);
    const rows = instrumentRegistryRows(tools);
    const current = currentInstrument(rows);
    count.textContent = number.format(rows.length);
    results.innerHTML = instrumentRowsHtml(rows, current, instrumentEmptyMessage(tools, study));
    results.scrollTop = 0;
    showDetail(current);
  }

  query.addEventListener('input', filterInstruments);
  type.addEventListener('change', filterInstruments);
  measure.addEventListener('change', filterInstruments);
  reset.addEventListener('click', () => {
    query.value = type.value = measure.value = '';
    filterInstruments();
    query.focus({ preventScroll: true });
  });
  matcher.addEventListener('toggle', () => openMatch.setAttribute('aria-expanded', String(matcher.open)));

  studio.addEventListener('click', (event) => {
    const button = (event.target as Element).closest<HTMLElement>('button');
    if (!button) return;
    const { instrumentId, instrumentEdit, instrumentAdapt, instrumentStudy } = button.dataset;
    if (instrumentId) {
      const tool = tools.find((item) => String(item.id) === instrumentId);
      if (!tool) return;
      instrumentRegistrySelectedId = instrumentId;
      results.querySelector<HTMLElement>('[aria-current="true"]')?.removeAttribute('aria-current');
      button.setAttribute('aria-current', 'true');
      showDetail(tool);
      if (getComputedStyle(library).getPropertyValue('--instrument-flow').trim() === 'stacked') {
        instrumentRegistryScroll = { list: results.scrollTop, page: window.scrollY };
        instrumentRegistryReading = true;
        studio.setAttribute('data-instrument-reading', '');
        detail.querySelector<HTMLElement>('h3')?.focus({ preventScroll: true });
        preview.scrollIntoView({ block: 'start' });
      }
    } else if (button.hasAttribute('data-instrument-use')) {
      const usage = detail.querySelector<HTMLElement>('#instrument-use')!;
      usage.hidden = !usage.hidden;
      button.setAttribute('aria-expanded', String(!usage.hidden));
      if (!usage.hidden) usage.scrollIntoView({ block: 'nearest' });
    } else if (button.hasAttribute('data-instrument-back')) {
      instrumentRegistryReading = false;
      studio.removeAttribute('data-instrument-reading');
      results.scrollTop = instrumentRegistryScroll.list;
      results.querySelector<HTMLElement>('[aria-current="true"]')?.focus({ preventScroll: true });
      window.scrollTo({ top: instrumentRegistryScroll.page, behavior: 'instant' });
    } else if (instrumentEdit) edit('tools', instrumentEdit);
    else if (instrumentAdapt) adapt(instrumentAdapt);
    else if (instrumentStudy) openPaper(instrumentStudy);
    else if (button.hasAttribute('data-instrument-add'))
      edit('tools', null, study ? { paperIds: [study] } : {});
    else if (button === openMatch) {
      matcher.open = true;
      matcher.querySelector<HTMLElement>('summary')!.focus({ preventScroll: true });
      matcher.scrollIntoView({ block: 'start' });
    }
  });
  bindInstrumentMatcher();
  bindInstrumentStudioMotion(studio);
}

const instrumentMatchStopWords = new Set([
  'של',
  'את',
  'על',
  'עם',
  'לפי',
  'האם',
  'מה',
  'איך',
  'כדי',
  'אשר',
  'המחקר',
  'מחקר',
  'שאלות',
  'שאלה',
  'משתנים',
  'משתנה',
  'אני',
  'אנחנו',
  'עבור',
  'the',
  'and',
  'for',
  'with',
  'from',
  'that',
  'this',
  'are',
  'was',
  'were',
]);
function instrumentMatchTokens(value: unknown) {
  return String(value || '')
    .toLocaleLowerCase('he')
    .normalize('NFKC')
    .split(/[^\p{L}\p{N}]+/u)
    .filter((token) => token.length > 1 && !instrumentMatchStopWords.has(token));
}
function instrumentTokenMatches(a: string, b: string) {
  return (
    a === b ||
    (a.length >= 4 && b.length >= 4 && (a.startsWith(b) || b.startsWith(a) || a.includes(b) || b.includes(a)))
  );
}
function instrumentMatchRank(goal: string, questions: string, variables: string) {
  const queries: [string, string, number][] = [
      ['מטרת המחקר', goal, 2],
      ['שאלות המחקר', questions, 2.5],
      ['המשתנים', variables, 3],
    ],
    queryTokens = queries.flatMap(([source, text, weight]) =>
      instrumentMatchTokens(text).map((token) => ({ source, token, weight })),
    ),
    tools = (S.tools || []).filter((tool) => !tool.type || /שאלון|questionnaire/i.test(tool.type));
  return tools
    .map((tool) => {
      const fields: [string, unknown, number][] = [
          ['שם הכלי', tool.name, 3],
          ['תחום', tool.field || tool.tableGroup, 2],
          ['מה הכלי בודק', tool.measures, 3],
          ['מטרה', tool.purpose, 2.5],
          ['אוכלוסייה', tool.population, 1],
          ['הוראות', tool.instructions, 1],
          ['שפה', tool.language, 0.5],
        ],
        fieldTokens = fields.map(([name, text, weight]) => ({
          name,
          weight,
          tokens: instrumentMatchTokens(text),
        })),
        matched = [];
      let possible = 0,
        achieved = 0;
      for (const q of queryTokens) {
        possible += q.weight * 3;
        let best = null;
        for (const field of fieldTokens)
          if (
            field.tokens.some((token) => instrumentTokenMatches(q.token, token)) &&
            (!best || field.weight > best.weight)
          )
            best = field;
        if (best) {
          achieved += q.weight * best.weight;
          matched.push({ token: q.token, field: best.name, source: q.source });
        }
      }
      const score = possible ? Math.min(100, Math.round((100 * achieved) / possible)) : 0,
        matchedUnique = [...new Set(matched.map((item) => item.token))],
        reasons = [...new Set(matched.map((item) => item.source + ' ↔ ' + item.field))];
      return {
        tool,
        score,
        matched: matchedUnique,
        reasons,
        coverage: queryTokens.length
          ? Math.round((100 * matchedUnique.length) / new Set(queryTokens.map((x) => x.token)).size)
          : 0,
        hasPopulation: !!String(tool.population || '').trim(),
        hasValidity: !!String(tool.validity || '').trim(),
        hasPermission: !!String(tool.permissions || '').trim(),
        hasQuestionnaire: !!(tool.questionnaireUrl || tool.fileId),
      };
    })
    .filter((item) => item.matched.length)
    .sort((a, b) => b.score - a.score || b.coverage - a.coverage);
}
function instrumentMatchPanel() {
  return `<section class="instrument-match-panel"><div class="instrument-match-head"><div><span class="eyebrow">${uiText('התאמת כלי מחקר')}</span><h3>${uiText('מציאת שאלונים לכל משתנה')}</h3><p>${uiText('הזינו תקציר, מטרה או שאלות. המודל יחלץ משתנים, יגדיר את תפקידם ויציע שאלונים בנפרד לכל משתנה.')}</p></div><span class="instrument-match-badge">${uiText('ניתוח AI לפי בקשה')}</span></div><div class="instrument-match-form"><label>${uiText('תקציר המחקר (רשות)')}<textarea id="instrument-match-abstract" rows="3" placeholder="${uiText('אפשר להדביק תקציר קיים')}"></textarea></label><label>${uiText('מטרת המחקר (רשות)')}<textarea id="instrument-match-goal" rows="2" placeholder="${uiText('מה המחקר מבקש לבדוק או להבין?')}"></textarea></label><label>${uiText('שאלת המחקר המרכזית (רשות)')}<textarea id="instrument-match-central" rows="2" placeholder="${uiText('השאלה המרכזית שהמחקר מבקש לענות עליה')}"></textarea></label><label>${uiText('שאלות המחקר (רשות)')}<textarea id="instrument-match-questions" rows="3" placeholder="${uiText('אפשר לכתוב כל שאלה בשורה נפרדת')}"></textarea></label><label>${uiText('משתנים ידועים (רשות)')}<textarea id="instrument-match-variables" rows="2" placeholder="${uiText('אם ידועים לך משתנים, רשום כל אחד בשורה. אפשר להשאיר ריק והמודל ינסה לזהותם')}"></textarea></label></div><div class="instrument-match-footer"><button type="button" class="primary" id="instrument-match-run">${uiText('חלץ משתנים והתאם שאלונים לכל משתנה')}</button><small>${uiText('הניתוח שולח למודל החיצוני את הטקסטים שהזנת ואת תיאורי השאלונים במאגר. קובצי נתונים או CSV אינם נשלחים. התוצאות הן הצעות לבדיקה, לא אבחון או תחליף לבחינת תוקף והרשאות.')}</small></div><div id="instrument-match-results" aria-live="polite"></div></section>`;
}
interface InstrumentMatchResponse {
  variables?: {
    name: string;
    role?: string;
    basis?: string;
    operationalDefinition?: string;
    matches?: { tool: StudyInstrument; fitPercent: number; rationale?: string; gaps?: string[] }[];
  }[];
  summary?: string;
  cautions?: string[];
  error?: string;
}
function instrumentMatchResultsHtml(result: InstrumentMatchResponse) {
  const variables = Array.isArray(result?.variables) ? result.variables : [];
  if (!variables.length)
    return (
      '<div class="instrument-match-empty">' +
      uiText(
        'המודל לא זיהה משתנים ברורים מהטקסט. נסו להוסיף תקציר או לנסח את שאלות המחקר בצורה מפורשת יותר.',
      ) +
      '</div>'
    );
  return `<div class="instrument-match-results-head"><b>${uiText('התאמות נפרדות לפי משתנה')}</b><span>${variables.length} ${uiText('משתנים זוהו')}</span></div><p class="instrument-match-summary">${esc(result.summary || '')}</p><div class="instrument-match-cards">${variables
    .map(
      (variable, index) =>
        `<article class="instrument-match-card instrument-variable-match"><div class="instrument-match-card-top"><div><span class="instrument-match-rank">${index + 1}</span><h4>${esc(variable.name)}</h4></div><span class="instrument-match-score">${esc(variable.role || uiText('תפקיד לא מוגדר'))}</span></div><p><b>${uiText('הגדרה מוצעת:')}</b> ${esc(variable.operationalDefinition || uiText('נדרשת הגדרה תפעולית'))}</p><p class="instrument-match-reasons"><b>${uiText('על סמך:')}</b> ${esc(variable.basis || '')}</p>${
          variable.matches?.length
            ? `<div class="instrument-variable-tools">${variable.matches
                .map((match, matchIndex) => {
                  const t = match.tool;
                  return `<section class="instrument-variable-tool"><div class="instrument-variable-tool-head"><b>${matchIndex + 1}. ${esc(t?.name || uiText('שאלון'))}</b><span class="instrument-match-score">${match.fitPercent}${uiText('% אומדן התאמה')}</span></div><p>${esc(match.rationale)}</p><p class="instrument-match-gap"><b>${uiText('מה עדיין צריך לבדוק:')}</b> ${esc(match.gaps || uiText('לא צוינו פערים ברשומה'))}</p><details><summary>${uiText('פרטי השאלון')}</summary><p><b>${uiText('מה נמדד:')}</b> ${esc(t?.measures || t?.purpose || uiText('לא תועד'))}</p><p><b>${uiText('אוכלוסייה ושפה:')}</b> ${esc(t?.population || uiText('לא תועדה'))} · ${esc(t?.language || uiText('לא תועדה'))}</p><p><b>${uiText('תוקף ומהימנות:')}</b> ${esc(t?.validity || uiText('לא תועדו; לבדוק במקור'))}</p><p><b>${uiText('הרשאות:')}</b> ${esc(t?.permissions || uiText('לא תועדו; לבדוק לפני שימוש'))}</p>${externalLink(t?.questionnaireUrl, t?.questionnaireLinkLabel || 'פתיחת השאלון')}${t?.fileId ? `<a href="/api/file/${encodeURIComponent(t.fileId)}">${uiText('פתיחת קובץ השאלון')}</a>` : ''}${externalLink(t?.link, 'פתיחת מקור/מאמר')}</details></section>`;
                })
                .join('')}</div>`
            : '<div class="instrument-match-empty">' +
              uiText('לא נמצאה התאמה מספקת לכלי שבמאגר עבור המשתנה הזה.') +
              '</div>'
        }</article>`,
    )
    .join(
      '',
    )}</div>${result.cautions?.length ? `<div class="instrument-match-caveat"><b>${uiText('הערות לבדיקה:')}</b> ${result.cautions.map(esc).join(' · ')}</div>` : ''}<p class="instrument-match-caveat">${uiText('אחוז ההתאמה הוא אומדן השוואתי של המודל, לא הסתברות ולא מדד תוקף. בדקו את השאלון, המקור, האוכלוסייה, התוקף, המהימנות והרשאות השימוש לפני בחירה.')}</p>`;
}
const matchDrafts = new Map<string, Map<string,string>>();
function bindInstrumentMatcher() {
  const study = activeStudyId;
  const draft = matchDrafts.get(study) || new Map<string,string>();
  for (const field of document.querySelectorAll<HTMLTextAreaElement>('#instrument-match-disclosure textarea')) {
    field.value = draft.get(field.id) || '';
    field.addEventListener('input', () => {
      draft.set(field.id, field.value);
      matchDrafts.set(study, draft);
    });
  }
  const run = document.querySelector<HTMLButtonElement>('#instrument-match-run');
  if (!run) return;
  run.onclick = async () => {
    const value = (id: string) => document.querySelector<HTMLInputElement>(id)?.value.trim() || '',
      payload = {
        abstract: value('#instrument-match-abstract'),
        purpose: value('#instrument-match-goal'),
        centralQuestion: value('#instrument-match-central'),
        researchQuestions: value('#instrument-match-questions'),
        variables: value('#instrument-match-variables'),
      },
      target = document.querySelector<HTMLElement>('#instrument-match-results')!;
    if (!Object.values(payload).some(Boolean)) {
      toast(uiText('הזינו תקציר, מטרה או שאלת מחקר לפני הניתוח.'), true);
      return;
    }
    run.disabled = true;
    run.textContent = uiText('מחלץ משתנים ומשווה שאלונים…');
    target.innerHTML =
      '<div class="instrument-match-empty">' +
      uiText('הניתוח בודק את הטקסט מול רשומות השאלונים. קובץ הנתונים אינו נשלח.') +
      '</div>';
    try {
      const data = await workspaceRequest<InstrumentMatchResponse>('/api/instrument-match', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(study ? {...payload, toolIds:instrumentScopedTools(study).map(t => t.id)} : payload),
      }, 'ניתוח ההתאמה נכשל.');
      target.innerHTML = instrumentMatchResultsHtml(data);
    } catch (error) {
      target.innerHTML =
        '<div class="instrument-match-empty">' +
        esc((error as Error).message || uiText('לא ניתן להשלים את ההתאמה כרגע.')) +
        '</div>';
    } finally {
      run.disabled = false;
      run.textContent = uiText('חלץ משתנים והתאם שאלונים לכל משתנה');
    }
  };
}
