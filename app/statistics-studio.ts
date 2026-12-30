function statisticsStudioHeader(savedAction: string) {
  return `<div class="statistics-studio-header"><div class="statistics-studio-header-actions">${savedAction}</div></div>`;
}

function statisticsStudioSteps(steps: string[][], active: string, control = 'data-statistics-stage') {
  return `<nav class="statistics-studio-steps" aria-label="${esc(uiText('שלבי הניתוח'))}">
    ${steps.map(([id, label]) => `<button type="button" ${control}="${esc(id)}"
      ${id === active ? 'aria-current="step"' : ''}>${esc(uiText(label))}</button>`).join('')}
  </nav>`;
}

function statisticsStudioEmptyStage(headingId: string, title: string, message: string, action: string) {
  return `<section class="statistics-studio-panel statistics-studio-empty" aria-labelledby="${headingId}">
    <h2 id="${headingId}" tabindex="-1">${esc(uiText(title))}</h2>
    <p role="status">${esc(uiText(message))}</p>
    ${action}
  </section>`;
}

function statisticsStudioHero(content: string) {
  return `<section class="statistics-studio-hero" aria-label="${esc(uiText('נתוני המחקר'))}">
    <div class="statistics-studio-source">${content}</div>
    <div class="statistics-studio-art" aria-hidden="true">
      <span class="statistics-studio-system">
        <span class="statistics-studio-orb"></span>
        <span class="statistics-orbit-track"><span class="statistics-orbit-turn"><span class="statistics-orbit-moon"></span></span></span>
        <span class="statistics-orbit-track statistics-orbit-track-outer"><span class="statistics-orbit-turn"><span class="statistics-orbit-moon"></span></span></span>
      </span>
    </div>
  </section>`;
}

function statisticsStudioPreview({headers, rows, observationCount, variableCount, missingCount}: {headers:string[]; rows:unknown[][]; observationCount:number; variableCount:number; missingCount:number}) {
  if (!headers.length) return '';
  const format = new Intl.NumberFormat(uiLocale());
  const metrics:[string,string,number][] = [
    ['observations', 'תצפיות', observationCount],
    ['variables', 'משתנים', variableCount],
    ['missing', 'ערכים חסרים', missingCount]
  ];
  const columns = headers.slice(0, 4);
  const sample = rows.slice(0, 3);
  return `<dl class="statistics-studio-metrics" aria-label="${esc(uiText('תקציר נתונים'))}">
    ${metrics.map(([key, label, value]) => `<div><dt>${esc(uiText(label))}</dt>
      <dd data-statistics-metric="${key}">${Number.isFinite(value) ? format.format(value) : '—'}</dd></div>`).join('')}
  </dl>
  <section class="statistics-studio-preview">
    <h3 id="statistics-studio-preview-title">${esc(uiText('תצוגה מקדימה'))}</h3>
    <div class="statistics-studio-table-scroll" tabindex="0" role="region" aria-labelledby="statistics-studio-preview-title">
      <table aria-labelledby="statistics-studio-preview-title">
        <thead><tr>${columns.map(name => `<th scope="col" dir="auto">${esc(name)}</th>`).join('')}</tr></thead>
        <tbody>${sample.map(row => `<tr>${columns.map((_, index) => {
          const value = row[index];
          return `<td dir="auto">${esc(value === '' || value == null ? '—' : value)}</td>`;
        }).join('')}</tr>`).join('')}</tbody>
      </table>
    </div>
  </section>`;
}

// Row numbers count every record, including blank ones, as a spreadsheet does.
function irregularCsvMessage(rows: number[]) {
  const list = rows.slice(0, 10).join(', ');
  return rows.length > 10
    ? uiFormat('בשורות {rows} ובעוד {count} שורות מספר הערכים שונה ממספר העמודות. ייתכן שערכים מופיעים בעמודה הלא נכונה.', {
        rows: list,
        count: rows.length - 10,
      })
    : uiFormat('בשורות {rows} מספר הערכים שונה ממספר העמודות. ייתכן שערכים מופיעים בעמודה הלא נכונה.', { rows: list });
}

function requireCsvApproval(rows: number[]) {
  if (!rows.length) return;
  const message = irregularCsvMessage(rows);
  if (!confirm(message + '\n\n' + uiText('לטעון את הקובץ בכל זאת? ערכים חסרים יסומנו כריקים וערכים עודפים לא ייכללו.')))
    throw Error(message + ' ' + uiText('הקובץ לא נטען. תקנו את השורות וטענו אותו שוב.'));
}

function irregularCsvNotice(rows: number[] = []) {
  return rows.length
    ? `<p class="analysis-alert" role="status" data-irregular-csv>${esc(irregularCsvMessage(rows))}</p>`
    : '';
}
