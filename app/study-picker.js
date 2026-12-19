// Generated from app/study-picker.ts by npm run compile.
// Each view owns its allowed options, selected value and change handler.
const studyPickerCopy = {
    he: { choose: 'בחירת מחקר', search: 'חיפוש לפי שם המחקר או הקוד', empty: 'לא נמצאו מחקרים מתאימים', close: 'סגירה' },
    ar: { choose: 'اختيار بحث', search: 'البحث باسم البحث أو رمزه', empty: 'لم يتم العثور على أبحاث مطابقة', close: 'إغلاق' },
    en: { choose: 'Choose a study', search: 'Search by study title or code', empty: 'No matching studies', close: 'Close' },
};
function studyPickerButton(location, title) {
    const copy = studyPickerCopy[window.MerhavUI?.language] || studyPickerCopy.he;
    return `<button type="button" class="study-trigger" data-study-trigger="${location}" aria-haspopup="dialog"
    aria-label="${copy.choose} · ${esc(title)}" title="${esc(title)}" onclick="openStudyPicker(this)">
    ${workspaceIcon('sources')}<bdi>${esc(title)}</bdi>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
  </button>`;
}
// Mount after draft recovery so the label reflects the actual form value.
function attachTaskStudyPicker(field) {
    const title = () => field.selectedOptions[0]?.label || uiText('לא הוזן');
    field.hidden = true;
    field.insertAdjacentHTML('afterend', studyPickerButton('editor', title()));
    const trigger = field.nextElementSibling;
    field.addEventListener('change', () => {
        const copy = studyPickerCopy[window.MerhavUI?.language] || studyPickerCopy.he;
        trigger.title = title();
        trigger.querySelector('bdi').textContent = trigger.title;
        trigger.setAttribute('aria-label', copy.choose + ' · ' + trigger.title);
    });
}
function openStudyPicker(trigger) {
    const field = trigger.previousElementSibling;
    if (!(field instanceof HTMLSelectElement) || field.disabled)
        return;
    const copy = studyPickerCopy[window.MerhavUI?.language] || studyPickerCopy.he;
    const dialog = document.createElement('dialog');
    dialog.id = 'study-picker';
    dialog.setAttribute('aria-labelledby', 'study-picker-title');
    dialog.innerHTML = `<div class="study-picker-head">
    <h2 id="study-picker-title">${copy.choose}</h2>
    <button type="button" aria-label="${copy.close}" data-study-close>${taskIcon('close')}</button>
    <label>${taskIcon('search')}<input type="search" dir="auto" autocomplete="off" autofocus aria-label="${copy.search}" placeholder="${copy.search}"></label>
  </div>
  <div class="study-results"><p role="status" hidden>${copy.empty}</p></div>`;
    const results = dialog.querySelector('.study-results');
    const search = dialog.querySelector('input');
    const empty = dialog.querySelector('p');
    const studies = new Map(S.papers.map(paper => [paper.id, paper]));
    const normalize = (s) => s.normalize('NFKC').toLocaleLowerCase().replace(/\s+/g, ' ').trim();
    const rows = Array.from(field.options).filter(option => !option.disabled).map(option => {
        const paper = studies.get(option.value);
        const code = paper?.code || '';
        const title = paper?.title || option.label || code;
        const button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-pressed', String(option.selected));
        button.innerHTML = `<span class="study-cover">${workspaceIcon(option.value ? 'sources' : 'dashboard')}</span>
      <span>${code ? `<small><bdi>${esc(code)}</bdi></small>` : ''}<bdi>${esc(title)}</bdi></span>
      ${option.selected ? taskIcon('completed') : ''}`;
        button.addEventListener('click', () => {
            dialog.close();
            if (!field.isConnected || field.value === option.value)
                return;
            field.value = option.value;
            if (trigger.dataset.studyTrigger === 'editor')
                field.dispatchEvent(new Event('input', { bubbles: true }));
            field.dispatchEvent(new Event('change', { bubbles: true }));
        });
        results.append(button);
        return { button, text: normalize(code + ' ' + title) };
    });
    function filter() {
        const term = normalize(search.value);
        for (const { button, text } of rows)
            button.hidden = !text.includes(term);
        empty.hidden = rows.some(row => !row.button.hidden);
        results.scrollTop = 0;
    }
    search.addEventListener('input', filter);
    dialog.addEventListener('keydown', event => {
        if (event.isComposing)
            return;
        if (event.key === 'Escape') {
            event.preventDefault();
            event.stopPropagation();
            dialog.close();
            return;
        }
        if (event.target !== search && !results.contains(event.target))
            return;
        const visible = rows.filter(row => !row.button.hidden);
        if (event.key === 'Enter' && event.target === search) {
            event.preventDefault();
            if (search.value.trim())
                visible[0]?.button.click();
        }
        if (!['ArrowDown', 'ArrowUp'].includes(event.key) || !visible.length)
            return;
        event.preventDefault();
        const current = visible.findIndex(row => row.button === event.target);
        const next = event.key === 'ArrowDown' ? Math.min(current + 1, visible.length - 1)
            : current < 0 ? visible.length - 1 : current - 1;
        (visible[next]?.button ?? search).focus();
    });
    dialog.querySelector('[data-study-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
        if (event.target === dialog)
            dialog.close();
    });
    dialog.addEventListener('close', () => dialog.remove(), { once: true });
    filter();
    document.body.append(dialog);
    dialog.showModal();
    // Keep the search field in place while the results shrink or grow.
    dialog.style.blockSize = dialog.offsetHeight + 'px';
    search.focus({ preventScroll: true });
    results.querySelector('[aria-pressed=true]')?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
}
