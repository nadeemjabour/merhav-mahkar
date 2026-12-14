// Generated from app/activity-calendar.ts by npm run compile.
let calendarMode = 'month';
let calendarDay = today();
const dayPlus = (day, n) => {
    const date = new Date(day + 'T12:00:00Z');
    date.setUTCDate(date.getUTCDate() + n);
    return date.toISOString().slice(0, 10);
};
function calendarDays() {
    if (calendarMode === 'day')
        return [calendarDay];
    const date = new Date(calendarDay + 'T12:00:00Z');
    if (calendarMode === 'week') {
        const first = dayPlus(calendarDay, -date.getUTCDay());
        return Array.from({ length: 7 }, (_, index) => dayPlus(first, index));
    }
    date.setUTCDate(1);
    const first = date.toISOString().slice(0, 10);
    date.setUTCMonth(date.getUTCMonth() + 1);
    date.setUTCDate(0);
    return Array.from({ length: date.getUTCDate() }, (_, index) => dayPlus(first, index));
}
function activityDay(item) {
    const date = activityDisplayDate(item);
    return date ? date.toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit' }) : '';
}
activity = function () {
    const days = calendarDays();
    const text = activityCopy();
    const grouped = new Map();
    const now = today();
    for (const event of filteredActivity().reverse()) {
        const day = activityDay(event);
        if (!grouped.has(day))
            grouped.set(day, []);
        grouped.get(day).push(event);
    }
    const calendarLabel = new Date(calendarDay + 'T12:00:00Z').toLocaleDateString(uiLocale(), { timeZone: 'Asia/Jerusalem', month: 'long', year: 'numeric', ...(calendarMode === 'day' ? { day: 'numeric' } : {}) });
    return `<section class="activity-calendar-workspace research-list-surface" aria-labelledby="activity-calendar-title">
    <header class="research-list-header">
      <h2 id="activity-calendar-title">${esc(text.calendar)}</h2>
      <button type="button" class="primary" onclick="addCalendarActivity(calendarDay)">＋ ${esc(text.add)}</button>
    </header>
    ${activityViewControls(text, true)}
    <div class="calendar-toolbar">
      <div class="activity-view-switch" role="group" aria-label="${esc(text.calendar)}">
        ${[['day', 'יומי'], ['week', 'שבועי'], ['month', 'חודשי']].map(([mode, label]) => `
          <button type="button" aria-pressed="${calendarMode === mode}" onclick="calendarMode='${mode}';renderBody();$('.calendar-toolbar [aria-pressed=&quot;true&quot;]')?.focus()">${esc(uiText(label))}</button>`).join('')}
      </div>
      <input type="date" aria-label="${esc(uiText('תאריך ביומן'))}" value="${esc(calendarDay)}" onchange="calendarDay=this.value||today();renderBody()">
      ${action(uiText('היום'), "calendarDay=today();renderBody()")}
      <strong class="activity-calendar-label">${esc(calendarLabel)}</strong>
    </div>
    <div class="calendar-grid">${days.map(day => {
        const dayLabel = new Date(day + 'T12:00:00Z').toLocaleDateString(uiLocale(), { timeZone: 'Asia/Jerusalem', weekday: 'short', day: 'numeric', month: 'short' });
        const events = grouped.get(day) || [];
        return `<section class="calendar-day ${day === now ? 'today ' : ''}${calendarMode === 'day' ? 'single-day' : ''}">
        <button type="button" class="calendar-date" data-calendar-date="${day}" aria-label="${esc(text.add + ', ' + dayLabel)}"
          onclick="addCalendarActivity(this.dataset.calendarDate)">${esc(dayLabel)} ＋</button>
        ${events.map(event => `<div class="calendar-event"><span dir="auto">${esc(activityDisplayMessage(event))}</span><small dir="auto">${esc(pname(event.paperId))}</small></div>`).join('')}
      </section>`;
    }).join('')}</div>
  </section>`;
};
function addCalendarActivity(day) {
    const modal = $('#modal');
    modal.innerHTML = `<h2>${esc(uiText('הוספת פעילות'))}</h2>
    <form id="activity-form">
      <label class="field">${esc(uiText('תאריך'))}<input name="day" type="date" required value="${esc(day)}"></label>
      <label class="field">${esc(uiText('מחקר'))}<select name="paperId">
        <option value="">${esc(uiText('כללי'))}</option>
        ${S.papers.map(paper => `<option value="${esc(paper.id)}" ${window.activityPaper === paper.id ? 'selected' : ''}>${esc(paper.title)}</option>`).join('')}
      </select></label>
      <label class="field">${esc(uiText('פעילות'))}<textarea name="message" required maxlength="5000" dir="auto"></textarea></label>
      <div class="modalfoot">${action(uiText('ביטול'), "document.querySelector('#modal').close()")}
        <button class="primary" type="submit">${esc(uiText('שמירת הפעילות'))}</button></div>
    </form>`;
    modal.showModal();
    $('#activity-form').onsubmit = async (event) => {
        event.preventDefault();
        const data = Object.fromEntries(new FormData(event.target));
        try {
            await workspaceMutation({ action: 'activity', ...data });
            calendarDay = data.day;
            modal.close();
            renderBody();
            toast(uiText('הפעילות נשמרה ביום שנבחר'));
        }
        catch (error) {
            toast(error.message, true);
        }
    };
}
