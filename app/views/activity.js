// Generated from app/views/activity.ts by npm run compile.
function importantActivity(x) {
    if (x.important === true)
        return x.type || 'milestone';
    let m = x.message || '';
    if (/^נשמר עדכון|^שמירה|טיוטה/.test(m))
        return '';
    if (/שוחזר|שחזור|גיבוי/.test(m))
        return 'backup';
    if (/סיום מפגש|הופקו|יוצא|ייצוא|קובצי Word/.test(m))
        return 'documents';
    if (/צורף קובץ|העלאה|הועלה|שיוך קובץ/.test(m))
        return 'files';
    if (/נוסף מחקר|יובא|יובאה|יובאו|נוספו|אורגנו/.test(m))
        return 'research';
    if (/הושלמה|התקבל|פורסם|הוגש/.test(m))
        return 'milestone';
    return '';
}
function activity() {
    let types = {
        research: ['מחקרים וייבוא', '▤'],
        documents: ['מסמכים וגרסאות', '▧'],
        files: ['קבצים ושיוכים', '▱'],
        backup: ['גיבוי ושחזור', '↻'],
        milestone: ['אבני דרך', '✓'],
    }, groups = new Map();
    for (let x of S.activity) {
        let type = importantActivity(x);
        if (!type)
            continue;
        let day = new Intl.DateTimeFormat('en-CA', { timeZone: 'Asia/Jerusalem' }).format(new Date(x.date)), key = day + '|' + (x.paperId || '') + '|' + type;
        if (!groups.has(key))
            groups.set(key, { type, paperId: x.paperId, day, date: x.date, items: [] });
        let g = groups.get(key);
        g.items.push(x);
        if (x.date > g.date)
            g.date = x.date;
    }
    let all = [...groups.values()].sort((a, b) => b.date.localeCompare(a.date)), selected = all.filter((g) => (!window.activityType || g.type === window.activityType) &&
        (!window.activityPaper || g.paperId === window.activityPaper)), limit = window.activityLimit || 20;
    return `<section class="activity-hero"><div><span>${uiText('יומן המחקר')}</span><h2>${uiText('האירועים החשובים, במקום אחד')}</h2><p>${uiText('מחקרים שנוספו, מסמכים שנוצרו, קבצים ואבני דרך. פעולות דומות מאוחדות לפי יום ומאמר.')}</p></div><div class="activity-total"><strong>${all.length}</strong><span>${uiText('אירועים מרכזיים')}</span></div></section><div class="activity-toolbar"><select aria-label="${uiText('סוג פעילות')}" onchange="window.activityType=this.value;renderBody()"><option value="">${uiText('כל האירועים החשובים')}</option>${Object.entries(types)
        .map(([k, [name]]) => `<option value="${k}" ${window.activityType === k ? 'selected' : ''}>${name}</option>`)
        .join('')}</select><select data-study-options aria-label="${uiText('מאמר ביומן')}" onchange="window.activityPaper=this.value;renderBody()"><option value="">${uiText('כל המאמרים')}</option>${S.papers.map((p) => `<option value="${esc(p.id)}" ${window.activityPaper === p.id ? 'selected' : ''}>${esc(p.code + ' — ' + p.title)}</option>`).join('')}</select><small>${uiText('שמירות שוטפות וטיוטות אינן מוצגות')}</small></div><div class="important-timeline">${selected
        .slice(0, limit)
        .map((g) => {
        let [name, icon] = types[g.type] || ['אבן דרך', '✓'];
        return `<article class="important-event ${esc(g.type)}"><div class="event-icon">${icon}</div><div class="event-content"><div class="event-top"><span class="event-kind">${name}</span><time>${new Date(g.date).toLocaleString('he-IL', { timeZone: 'Asia/Jerusalem', dateStyle: 'medium', timeStyle: 'short' })}</time></div><h3>${esc(g.items[0].message)}</h3><p>${esc(pname(g.paperId))}</p>${g.items.length > 1 ? '<details><summary>' + g.items.length + (' ' + uiText('פעולות באותו יום') + '</summary>') + g.items.map((x) => '<div class="event-detail">' + esc(x.message) + '</div>').join('') + '</details>' : ''}</div>${g.paperId ? action(uiText('פתיחת המחקר'), `openPaper('${inlineId(g.paperId)}')`) : ''}</article>`;
    })
        .join('') || empty(uiText('עדיין אין אירועים חשובים המתאימים לבחירה.'))}</div>${selected.length > limit ? action(uiText('הצגת אירועים נוספים'), `window.activityLimit=${limit + 20};renderBody()`) : ''}`;
}
