schemas.opportunities.push(['description','הסבר על כתב העת','text'],['guidelinesLink','הנחיות למחברים','url'],['submissionLink','קישור להגשת מאמר'],['rankingYear','שנת הדירוג'],['rankingCategory','תחום הדירוג'],['verificationStatus','מצב אימות'],['verificationNotes','מגבלות ואימות התנאים','text']);

function renderPublicationOpportunities() {
  const rows = sorted(S.opportunities);
  const columns = [
    'כתב עת והסבר',
    'תחום ושפות',
    'גוף מפרסם',
    'דירוג ורלוונטיות',
    'תנאי הגשה',
    'אתר והגשה',
    'מקורות ואימות',
    'פעולות'
  ];
  const heading = '<div class="registry-heading"><div><h2>' + esc(uiText('מאגר כתבי עת והזדמנויות')) +
    '</h2><p class="muted">' + rows.length + ' ' + uiText('רשומות · פרטי מקור נשמרים בנפרד מהמידע המאומת.') +
    '</p></div>' + action('＋ ' + labels.opportunities, "edit('opportunities')", 'primary') + '</div>';
  const columnHeadings = columns.map(label => '<th>' + esc(uiText(label)) + '</th>').join('');
  const tableRows = rows.map(publicationOpportunityRow).join('');
  return heading + '<div class="panel scroll"><table class="registry-table"><thead><tr>' +
    columnHeadings + '</tr></thead><tbody>' + tableRows + '</tbody></table>' +
    (rows.length ? '' : empty()) + '</div>';
}

function publicationOpportunityRow(opportunity) {
  const name = '<b>' + esc(opportunity.title) + '</b><p class="content">' +
    esc(opportunity.description || opportunity.topic || uiText('תיאור לא נמסר')) + '</p>';
  const subjects = esc(opportunity.field || uiText('לא הוזן')) + '<p>' + esc(opportunity.subfields || '') + '</p>' +
    esc(opportunity.language || uiText('שפות לא אומתו'));
  const publisher = esc(opportunity.publisher || uiText('טרם אומת'));
  const ranking = '<div class="content">' + esc(opportunity.ranking || uiText('לא אומת')) + '<br>' +
    uiText('שנה:') + ' ' + esc(opportunity.rankingYear || uiText('לא צוינה')) + '<br>' +
    uiText('תחום דירוג:') + ' ' + esc(opportunity.rankingCategory || uiText('לא צוין')) + '<br>' +
    esc(opportunity.fit || uiText('רלוונטיות לא נמסרה')) + '</div>';
  const submission = '<div class="content">' + esc(opportunity.requirements || uiText('יש לבדוק בהנחיות הרשמיות')) + '</div>';
  const links = '<div class="registry-links">' + externalLink(opportunity.link, 'אתר / עמוד רשמי') +
    externalLink(opportunity.guidelinesLink, 'הנחיות למחברים') + externalLink(opportunity.submissionLink, 'הגשת מאמר') +
    (!opportunity.link ? '<span class="verification-label">' + uiText('אתר רשמי טרם אומת') + '</span>' : '') + '</div>';
  const verification = '<span class="verification-label">' + esc(opportunity.verificationStatus || uiText('טרם אומת')) +
    '</span>' + registrySources(opportunity);
  const controls = action(uiText('פרטים ועריכה'), "edit('opportunities','" + opportunity.id + "')");
  const cells = [name, subjects, publisher, ranking, submission, links, verification, controls];
  return '<tr>' + cells.map(content => '<td>' + content + '</td>').join('') + '</tr>';
}
