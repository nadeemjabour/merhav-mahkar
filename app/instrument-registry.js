// Focused research-instrument registry and transparent matching helper.
let instrumentRegistryQuery = '';
let instrumentRegistrySelectedId = '';
const instrumentSearchFields = [
  'name', 'type', 'tableGroup', 'field', 'measures', 'purpose', 'population',
  'language', 'instructions', 'validity', 'permissions', 'source', 'sourceFilename',
  'version', 'date', 'review', 'verificationStatus', 'verificationNotes',
  'questionnaireUrl', 'questionnaireLinkLabel', 'questionnaireAvailability', 'link'
];

function normalizeInstrumentSearch(value) {
  return String(value ?? '').normalize('NFKD').replace(/\p{M}/gu, '')
    .toLocaleLowerCase().replace(/\s+/g, ' ').trim();
}

function instrumentLinkedStudies(tool) {
  const ids = new Set([tool.paperId, ...(tool.paperIds || [])]);
  return S.papers.filter(paper => ids.has(paper.id) ||
    (paper.questionnaireSelections || []).some(selection => selection.toolIds?.includes(tool.id)));
}

function instrumentFile(tool) {
  return tool.fileId && S.files.find(file => file.id === tool.fileId);
}

function instrumentTypeLabel(tool) {
  return uiText(tool.type || 'כלי מחקר');
}

function instrumentRegistryRows() {
  const term = normalizeInstrumentSearch(instrumentRegistryQuery);
  const rows = [...(S.tools || [])].sort((a, b) => (a.importOrder ?? 1e6) - (b.importOrder ?? 1e6));
  if (!term) return rows;
  const words = term.split(' ');
  return rows.filter(tool => {
    const fields = [
      ...instrumentSearchFields.map(key => tool[key]),
      instrumentTypeLabel(tool), instrumentFile(tool)?.name,
      ...(tool.pendingVerification || []),
      ...(tool.links || []).flatMap(link => [link.label, link.url]),
      ...(tool.verificationSources || []).flatMap(source => typeof source === 'string'
        ? [source] : [source.title, source.label, source.url, source.link]),
      ...instrumentLinkedStudies(tool).flatMap(paper => [paper.title, paper.code])
    ];
    const text = normalizeInstrumentSearch(fields.join(' '));
    return words.every(word => text.includes(word));
  });
}

function currentInstrument(rows) {
  return rows.find(tool => String(tool.id) === instrumentRegistrySelectedId) || rows[0];
}

function instrumentRowsHtml(rows, current) {
  if (!rows.length) {
    const message = S.tools?.length ? 'אין כלי מחקר התואמים לחיפוש' : 'טרם נוספו כלי מחקר.';
    return `<p class="instrument-empty">${esc(uiText(message))}</p>`;
  }
  const icons = {'שאלון':'papers', 'מדריך ריאיון':'chat', 'טופס תצפית':'activity', 'כלי ניתוח':'analyses'};
  return rows.map(tool => {
    const metadata = [instrumentTypeLabel(tool), tool.tableGroup || tool.field].filter(Boolean).join(' · ');
    return `<button type="button" class="instrument-row" data-instrument-id="${esc(tool.id)}"
      aria-controls="instrument-preview" ${tool === current ? 'aria-current="true"' : ''}>
      <span class="instrument-row-icon">${workspaceIcon(icons[tool.type] || 'tools')}</span>
      <span class="instrument-row-copy"><strong dir="auto">${esc(tool.name)}</strong>
        <small class="instrument-row-meta" dir="auto">${esc(metadata)}</small></span>
    </button>`;
  }).join('');
}

function instrumentPreviewFields(tool) {
  const unknown = uiText('לא הוזן');
  const unverified = uiText('נדרש אימות');
  const original = tool.parentId && S.tools.find(item => item.id === tool.parentId);
  const fields = [
    ['תחום', tool.field], ['קבוצה', tool.tableGroup !== tool.field && tool.tableGroup],
    ['מה הכלי בודק', tool.measures || (!tool.purpose && unknown)], ['מטרה', tool.purpose],
    ['אוכלוסיית יעד', tool.population || unknown], ['שפה', tool.language || unknown],
    ['הוראות שימוש וניקוד', tool.instructions || unknown],
    ['תיעוד תוקף ומהימנות', tool.validity || unverified], ['הרשאות שימוש', tool.permissions || unverified],
    ['גרסה', tool.version], ['כלי מקור / גרסה קודמת', original?.name], ['תאריך', tool.date]
  ];
  return `<dl>${fields.filter(([, value]) => value).map(([label, value]) =>
    `<div><dt>${esc(uiText(label))}</dt><dd dir="auto">${esc(value)}</dd></div>`).join('')}</dl>`;
}

function instrumentPreviewLinks(tool) {
  const questionnaire = externalLink(tool.questionnaireUrl, tool.questionnaireLinkLabel || uiText('פתיחת השאלון'));
  const sourceLabel = questionnaire ? 'פתיחת מקור/מאמר' : 'מאמר או עמוד מקור בלבד — השאלון לא אותר';
  const links = [questionnaire,
    ...(tool.links || []).map(link => externalLink(link.url, link.label || uiText('מאמר / עמוד מקור'))),
    externalLink(tool.link, uiText(sourceLabel))
  ];
  if (tool.fileId) {
    const label = instrumentFile(tool)?.name || uiText('פתיחת קובץ השאלון');
    links.push(`<a href="/api/file/${encodeURIComponent(tool.fileId)}" dir="auto">${esc(label)}</a>`);
  }
  const availability = tool.questionnaireAvailability || uiText('קישור לשאלון טרם אומת');
  return `<section class="instrument-preview-links">
    <h4>${esc(uiText('שאלון וקישורים'))}</h4><p class="verification-label" dir="auto">${esc(availability)}</p>
    <div class="instrument-links">${links.join('')}</div>
  </section>`;
}

function instrumentPreviewHtml(tool) {
  if (!tool) return `<p class="instrument-empty">${esc(uiText('בחרו כלי מהרשימה כדי לראות את פרטיו.'))}</p>`;
  const linked = instrumentLinkedStudies(tool);
  const verification = tool.verificationStatus || tool.review || uiText('נדרש אימות');
  return `<header class="instrument-preview-head">
    <span class="instrument-preview-type" dir="auto">${esc(instrumentTypeLabel(tool))}</span>
    <h3 id="instrument-preview-heading" tabindex="-1" dir="auto">${esc(tool.name)}</h3>
    <div class="instrument-preview-actions">
      <button type="button" data-instrument-edit="${esc(tool.id)}">${esc(uiText('פרטים ועריכה'))}</button>
      <button type="button" data-instrument-adapt="${esc(tool.id)}">${esc(uiText('התאמה / תרגום'))}</button>
    </div>
  </header>
  <div class="instrument-preview-notes">
    ${instrumentPreviewFields(tool)}
    ${instrumentPreviewLinks(tool)}
    <section class="instrument-preview-links">
      <h4>${esc(uiText('מקור ואימות'))}</h4><p class="verification-label" dir="auto">${esc(verification)}</p>
      ${tool.review && tool.review !== verification ? `<p dir="auto">${esc(tool.review)}</p>` : ''}
      ${registrySources(tool)}
      ${tool.pendingVerification?.length ? `<p dir="auto">${esc(tool.pendingVerification.join(' · '))}</p>` : ''}
    </section>
    ${linked.length ? `<section class="instrument-preview-links"><h4>${esc(uiText('מחקרים שבהם שימש'))}</h4>
      <div class="instrument-links">${linked.map(paper => `<button type="button" data-instrument-study="${esc(paper.id)}" dir="auto">${esc(paper.title)}</button>`).join('')}</div></section>` : ''}
  </div>`;
}

function instrumentRegistry() {
  const rows = instrumentRegistryRows();
  const current = currentInstrument(rows);
  const search = esc(uiText('חיפוש בכלי מחקר'));
  const match = esc(uiText('התאמת כלי מחקר'));
  return `<section class="instrument-studio" aria-labelledby="instrument-hero-title">
    <header class="instrument-hero">
      <div class="instrument-hero-copy">
        <h2 id="instrument-hero-title">${esc(uiText('מאגר כלי מחקר'))}</h2>
        <p>${esc(uiText('חפשו שאלונים, מדריכי ריאיון וכלי תצפית ועיינו בפרטי המקור שלהם.'))}</p>
        <div class="instrument-hero-controls">
          <label class="instrument-search">
            <svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
            <input type="search" data-instrument-query dir="auto" value="${esc(instrumentRegistryQuery)}"
              aria-label="${search}" aria-controls="instrument-results" placeholder="${search}">
          </label>
          <button type="button" class="primary" data-instrument-add>${esc(uiText('＋ כלי מחקר חדש'))}</button>
          <button type="button" class="instrument-open-match" data-instrument-open-match aria-controls="instrument-match-disclosure" aria-expanded="false">${match}</button>
        </div>
      </div>
      ${instrumentStudioArt()}
    </header>
    <div class="instrument-library">
      <section class="instrument-list" aria-labelledby="instrument-list-heading">
        <header class="instrument-list-head"><h3 id="instrument-list-heading">${esc(uiText('כלי מחקר במאגר'))}</h3>
          <span class="instrument-list-count" data-instrument-count aria-live="polite">${new Intl.NumberFormat(uiLocale()).format(rows.length)}</span></header>
        <div class="instrument-results" id="instrument-results" data-instrument-results>${instrumentRowsHtml(rows, current)}</div>
      </section>
      <article class="instrument-preview" id="instrument-preview" data-instrument-preview aria-label="${esc(uiText('פרטי כלי המחקר'))}">
        ${instrumentPreviewHtml(current)}
      </article>
    </div>
    <details class="instrument-match-disclosure" id="instrument-match-disclosure">
      <summary>${match}</summary>${instrumentMatchPanel()}
    </details>
  </section>`;
}

function bindInstrumentRegistry(root) {
  const studio = root?.matches('.instrument-studio') ? root : root?.querySelector('.instrument-studio');
  if (!studio) return;
  const query = studio.querySelector('[data-instrument-query]');
  const results = studio.querySelector('[data-instrument-results]');
  const preview = studio.querySelector('[data-instrument-preview]');
  const count = studio.querySelector('[data-instrument-count]');
  const matcher = studio.querySelector('.instrument-match-disclosure');
  const openMatch = studio.querySelector('[data-instrument-open-match]');
  const number = new Intl.NumberFormat(uiLocale());
  matcher.addEventListener('toggle', () => openMatch.setAttribute('aria-expanded', String(matcher.open)));

  query.addEventListener('input', () => {
    instrumentRegistryQuery = query.value;
    const rows = instrumentRegistryRows();
    const current = currentInstrument(rows);
    count.textContent = number.format(rows.length);
    results.innerHTML = instrumentRowsHtml(rows, current);
    preview.innerHTML = instrumentPreviewHtml(current);
  });
  studio.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button) return;
    const {instrumentId, instrumentEdit, instrumentAdapt, instrumentStudy} = button.dataset;
    if (instrumentId) {
      const tool = S.tools.find(item => String(item.id) === instrumentId);
      if (!tool) return;
      instrumentRegistrySelectedId = instrumentId;
      results.querySelector('[aria-current="true"]')?.removeAttribute('aria-current');
      button.setAttribute('aria-current', 'true');
      preview.innerHTML = instrumentPreviewHtml(tool);
      if (matchMedia('(max-width: 770px)').matches) {
        preview.querySelector('h3')?.focus({preventScroll:true});
        preview.scrollIntoView({block:'start'});
      }
    } else if (instrumentEdit) edit('tools', instrumentEdit);
    else if (instrumentAdapt) adapt(instrumentAdapt);
    else if (instrumentStudy) openPaper(instrumentStudy);
    else if (button.hasAttribute('data-instrument-add')) edit('tools');
    else if (button === openMatch) {
      matcher.open = true;
      matcher.querySelector('summary').focus({preventScroll:true});
      matcher.scrollIntoView({block:'start'});
    }
  });
  bindInstrumentMatcher();
  bindInstrumentStudioMotion(studio);
}

const instrumentMatchStopWords=new Set(['של','את','על','עם','לפי','האם','מה','איך','כדי','אשר','המחקר','מחקר','שאלות','שאלה','משתנים','משתנה','אני','אנחנו','עבור','the','and','for','with','from','that','this','are','was','were']);
function instrumentMatchTokens(value){return String(value||'').toLocaleLowerCase('he').normalize('NFKC').split(/[^\p{L}\p{N}]+/u).filter(token=>token.length>1&&!instrumentMatchStopWords.has(token))}
function instrumentTokenMatches(a,b){return a===b||(a.length>=4&&b.length>=4&&(a.startsWith(b)||b.startsWith(a)||a.includes(b)||b.includes(a)))}
function instrumentMatchRank(goal,questions,variables){const queries=[['מטרת המחקר',goal,2],['שאלות המחקר',questions,2.5],['המשתנים',variables,3]],queryTokens=queries.flatMap(([source,text,weight])=>instrumentMatchTokens(text).map(token=>({source,token,weight}))),tools=(S.tools||[]).filter(tool=>!tool.type||/שאלון|questionnaire/i.test(tool.type));return tools.map(tool=>{const fields=[['שם הכלי',tool.name,3],['תחום',tool.field||tool.tableGroup,2],['מה הכלי בודק',tool.measures,3],['מטרה',tool.purpose,2.5],['אוכלוסייה',tool.population,1],['הוראות',tool.instructions,1],['שפה',tool.language,0.5]],fieldTokens=fields.map(([name,text,weight])=>({name,weight,tokens:instrumentMatchTokens(text)})),matched=[];let possible=0,achieved=0;for(const q of queryTokens){possible+=q.weight*3;let best=null;for(const field of fieldTokens)if(field.tokens.some(token=>instrumentTokenMatches(q.token,token))&&(!best||field.weight>best.weight))best=field;if(best){achieved+=q.weight*best.weight;matched.push({token:q.token,field:best.name,source:q.source})}}const score=possible?Math.min(100,Math.round(100*achieved/possible)):0,matchedUnique=[...new Set(matched.map(item=>item.token))],reasons=[...new Set(matched.map(item=>item.source+' ↔ '+item.field))];return{tool,score,matched:matchedUnique,reasons,coverage:queryTokens.length?Math.round(100*matchedUnique.length/new Set(queryTokens.map(x=>x.token)).size):0,hasPopulation:!!String(tool.population||'').trim(),hasValidity:!!String(tool.validity||'').trim(),hasPermission:!!String(tool.permissions||'').trim(),hasQuestionnaire:!!(tool.questionnaireUrl||tool.fileId)}}).filter(item=>item.matched.length).sort((a,b)=>b.score-a.score||b.coverage-a.coverage)}
function instrumentMatchPanel(){return `<section class="instrument-match-panel"><div class="instrument-match-head"><div><span class="eyebrow">${uiText("התאמת כלי מחקר")}</span><h3>${uiText("מציאת שאלונים לכל משתנה")}</h3><p>${uiText("הזינו תקציר, מטרה או שאלות. המודל יחלץ משתנים, יגדיר את תפקידם ויציע שאלונים בנפרד לכל משתנה.")}</p></div><span class="instrument-match-badge">${uiText("ניתוח AI לפי בקשה")}</span></div><div class="instrument-match-form"><label>${uiText("תקציר המחקר (רשות)")}<textarea id="instrument-match-abstract" rows="3" placeholder="${uiText("אפשר להדביק תקציר קיים")}"></textarea></label><label>${uiText("מטרת המחקר (רשות)")}<textarea id="instrument-match-goal" rows="2" placeholder="${uiText("מה המחקר מבקש לבדוק או להבין?")}"></textarea></label><label>${uiText("שאלת המחקר המרכזית (רשות)")}<textarea id="instrument-match-central" rows="2" placeholder="${uiText("השאלה המרכזית שהמחקר מבקש לענות עליה")}"></textarea></label><label>${uiText("שאלות המחקר (רשות)")}<textarea id="instrument-match-questions" rows="3" placeholder="${uiText("אפשר לכתוב כל שאלה בשורה נפרדת")}"></textarea></label><label>${uiText("משתנים ידועים (רשות)")}<textarea id="instrument-match-variables" rows="2" placeholder="${uiText("אם ידועים לך משתנים, רשום כל אחד בשורה. אפשר להשאיר ריק והמודל ינסה לזהותם")}"></textarea></label></div><div class="instrument-match-footer"><button type="button" class="primary" id="instrument-match-run">${uiText("חלץ משתנים והתאם שאלונים לכל משתנה")}</button><small>${uiText("הניתוח שולח למודל החיצוני את הטקסטים שהזנת ואת תיאורי השאלונים במאגר. קובצי נתונים או CSV אינם נשלחים. התוצאות הן הצעות לבדיקה, לא אבחון או תחליף לבחינת תוקף והרשאות.")}</small></div><div id="instrument-match-results" aria-live="polite"></div></section>`}
function instrumentMatchResultsHtml(result){const variables=Array.isArray(result?.variables)?result.variables:[];if(!variables.length)return ("<div class=\"instrument-match-empty\">" + uiText("המודל לא זיהה משתנים ברורים מהטקסט. נסו להוסיף תקציר או לנסח את שאלות המחקר בצורה מפורשת יותר.") + "</div>");return `<div class="instrument-match-results-head"><b>${uiText("התאמות נפרדות לפי משתנה")}</b><span>${variables.length} ${uiText("משתנים זוהו")}</span></div><p class="instrument-match-summary">${esc(result.summary||'')}</p><div class="instrument-match-cards">${variables.map((variable,index)=>`<article class="instrument-match-card instrument-variable-match"><div class="instrument-match-card-top"><div><span class="instrument-match-rank">${index+1}</span><h4>${esc(variable.name)}</h4></div><span class="instrument-match-score">${esc(variable.role||uiText('תפקיד לא מוגדר'))}</span></div><p><b>${uiText("הגדרה מוצעת:")}</b> ${esc(variable.operationalDefinition||uiText('נדרשת הגדרה תפעולית'))}</p><p class="instrument-match-reasons"><b>${uiText("על סמך:")}</b> ${esc(variable.basis||'')}</p>${variable.matches?.length?`<div class="instrument-variable-tools">${variable.matches.map((match,matchIndex)=>{const t=match.tool;return `<section class="instrument-variable-tool"><div class="instrument-variable-tool-head"><b>${matchIndex+1}. ${esc(t?.name||uiText('שאלון'))}</b><span class="instrument-match-score">${match.fitPercent}${uiText("% אומדן התאמה")}</span></div><p>${esc(match.rationale)}</p><p class="instrument-match-gap"><b>${uiText("מה עדיין צריך לבדוק:")}</b> ${esc(match.gaps||uiText('לא צוינו פערים ברשומה'))}</p><details><summary>${uiText("פרטי השאלון")}</summary><p><b>${uiText("מה נמדד:")}</b> ${esc(t?.measures||t?.purpose||uiText('לא תועד'))}</p><p><b>${uiText("אוכלוסייה ושפה:")}</b> ${esc(t?.population||uiText('לא תועדה'))} · ${esc(t?.language||uiText('לא תועדה'))}</p><p><b>${uiText("תוקף ומהימנות:")}</b> ${esc(t?.validity||uiText('לא תועדו; לבדוק במקור'))}</p><p><b>${uiText("הרשאות:")}</b> ${esc(t?.permissions||uiText('לא תועדו; לבדוק לפני שימוש'))}</p>${externalLink(t?.questionnaireUrl,t?.questionnaireLinkLabel||'פתיחת השאלון')}${t?.fileId?`<a href="/api/file/${encodeURIComponent(t.fileId)}">${uiText("פתיחת קובץ השאלון")}</a>`:''}${externalLink(t?.link,'פתיחת מקור/מאמר')}</details></section>`}).join('')}</div>`:("<div class=\"instrument-match-empty\">" + uiText("לא נמצאה התאמה מספקת לכלי שבמאגר עבור המשתנה הזה.") + "</div>")}</article>`).join('')}</div>${result.cautions?.length?`<div class="instrument-match-caveat"><b>${uiText("הערות לבדיקה:")}</b> ${result.cautions.map(esc).join(' · ')}</div>`:''}<p class="instrument-match-caveat">${uiText("אחוז ההתאמה הוא אומדן השוואתי של המודל, לא הסתברות ולא מדד תוקף. בדקו את השאלון, המקור, האוכלוסייה, התוקף, המהימנות והרשאות השימוש לפני בחירה.")}</p>`}
function bindInstrumentMatcher(){const run=document.querySelector('#instrument-match-run');if(!run)return;run.onclick=async()=>{const value=id=>document.querySelector(id)?.value.trim()||'',payload={abstract:value('#instrument-match-abstract'),purpose:value('#instrument-match-goal'),centralQuestion:value('#instrument-match-central'),researchQuestions:value('#instrument-match-questions'),variables:value('#instrument-match-variables')},target=document.querySelector('#instrument-match-results');if(!Object.values(payload).some(Boolean)){toast(uiText('הזינו תקציר, מטרה או שאלת מחקר לפני הניתוח.'),true);return}run.disabled=true;run.textContent=uiText('מחלץ משתנים ומשווה שאלונים…');target.innerHTML=("<div class=\"instrument-match-empty\">" + uiText("הניתוח בודק את הטקסט מול רשומות השאלונים. קובץ הנתונים אינו נשלח.") + "</div>");try{const response=await fetch('/api/instrument-match',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}),data=await response.json();if(!response.ok)throw Error(data.error||'ניתוח ההתאמה נכשל.');target.innerHTML=instrumentMatchResultsHtml(data)}catch(error){target.innerHTML='<div class="instrument-match-empty">'+esc(error.message||uiText('לא ניתן להשלים את ההתאמה כרגע.'))+'</div>'}finally{run.disabled=false;run.textContent=uiText('חלץ משתנים והתאם שאלונים לכל משתנה')}}}
