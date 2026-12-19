// Generated from app/studio-visuals.ts by npm run compile.
const portfolioCopy = {
    he: { title: 'התקדמות פרקים', fraction: (done, total) => `${done} מתוך ${total} הושלמו`, empty: 'טרם נוספו פרקים' },
    ar: { title: 'تقدّم الفصول', fraction: (done, total) => `اكتمل ${done} من ${total}`, empty: 'لم تُضف فصول بعد' },
    en: { title: 'Chapter progress', fraction: (done, total) => `${done} of ${total} complete`, empty: 'No chapters yet' }
};
let studioPortfolioHasEntered = false;
function studioPortfolioFigure() {
    const language = document.documentElement.lang.split('-')[0];
    const copy = portfolioCopy[language] || portfolioCopy.he;
    const chapterCount = S.chapters.length;
    const complete = S.chapters.filter(chapter => chapter.status === 'הושלם').length;
    const fraction = chapterCount ? complete / chapterCount : 0;
    const formatter = new Intl.NumberFormat(language || 'he');
    const percent = new Intl.NumberFormat(language || 'he', { style: 'percent', maximumFractionDigits: 0 });
    const detail = chapterCount ? copy.fraction(formatter.format(complete), formatter.format(chapterCount)) : copy.empty;
    const entranceClass = studioPortfolioHasEntered ? '' : ' studio-portfolio-enter';
    studioPortfolioHasEntered = true;
    return `<div class="studio-portfolio${entranceClass}" role="group" aria-label="${copy.title}" translate="no">
    <div class="studio-sheet studio-sheet-back" aria-hidden="true"></div>
    <div class="studio-sheet studio-sheet-middle" aria-hidden="true"></div>
    <div class="studio-sheet studio-sheet-front">
      <div class="studio-sheet-top" aria-hidden="true"><i></i><i></i><i></i></div>
      <div class="studio-sheet-row">
        <div class="studio-progress-ring" style="--studio-complete:${fraction * 360}deg">
          <strong>${chapterCount ? percent.format(fraction) : '—'}</strong>
        </div>
        <div class="studio-sheet-caption"><b>${copy.title}</b><span>${detail}</span></div>
      </div>
      <div class="studio-sheet-foot" aria-hidden="true"><i></i><i></i><i></i></div>
    </div>
  </div>`;
}
document.addEventListener('merhav:languagechange', () => {
    const graphic = document.querySelector('.studio-portfolio');
    if (graphic && S)
        graphic.outerHTML = studioPortfolioFigure();
});
let syncWorkspaceRail;
/* The existing menu owns navigation, Escape and aria-expanded. Keep the drawer
   keyboard loop within the open menu and put the close button first on mobile. */
document.addEventListener('DOMContentLoaded', () => {
    const rail = document.querySelector('body > aside');
    const toggle = document.querySelector('#workspace-nav-toggle');
    const main = document.querySelector('body > main');
    if (!rail || !toggle || !main)
        return;
    const pin = document.querySelector('#workspace-rail-pin');
    const more = document.querySelector('#workspace-more');
    const mobile = window.matchMedia('(max-width:850px)');
    const wide = window.matchMedia('(min-width:1031px)');
    const calendarRail = document.body?.dataset?.calendarDesign !== undefined
        ? window.matchMedia('(min-width:1280px)') : undefined;
    let manualPin;
    const scrim = document.createElement('div');
    scrim.className = 'studio-nav-scrim';
    scrim.setAttribute('aria-hidden', 'true');
    rail.after(scrim);
    const labels = {
        he: ['תפריט', 'סגירה'], ar: ['القائمة', 'إغلاق'], en: ['Menu', 'Close']
    };
    const syncDrawer = () => {
        const open = mobile.matches && toggle.getAttribute('aria-expanded') === 'true';
        main.inert = open;
        if (open) {
            rail.setAttribute('role', 'dialog');
            rail.setAttribute('aria-modal', 'true');
        }
        else {
            rail.removeAttribute('role');
            rail.removeAttribute('aria-modal');
            if (mobile.matches && more)
                more.open = false;
        }
        const label = labels[document.documentElement.lang.split('-')[0]] || labels.he;
        toggle.setAttribute('aria-label', label[Number(open)]);
        toggle.setAttribute('translate', 'no');
        toggle.lastElementChild.textContent = label[Number(open)];
        if (open)
            toggle.focus({ preventScroll: true });
    };
    const updatePin = () => {
        if (!pin)
            return;
        const pinned = manualPin ?? (calendarRail?.matches || (wide.matches && document.body.classList.contains('task-page')));
        rail.toggleAttribute('data-pinned', pinned);
        const label = uiText(pinned ? 'ביטול קיבוע הסיידבר' : 'קיבוע הסיידבר');
        pin.setAttribute('aria-label', label);
        pin.setAttribute('aria-pressed', String(pinned));
        pin.lastElementChild.textContent = label;
    };
    syncWorkspaceRail = updatePin;
    wide.addEventListener('change', updatePin);
    calendarRail?.addEventListener('change', updatePin);
    pin?.addEventListener('click', () => {
        manualPin = !rail.hasAttribute('data-pinned');
        updatePin();
    });
    new MutationObserver(syncDrawer).observe(toggle, { attributes: true, attributeFilter: ['aria-expanded'] });
    document.addEventListener('merhav:languagechange', () => {
        syncDrawer();
        updatePin();
    });
    mobile.addEventListener('change', () => {
        if (!mobile.matches && toggle.getAttribute('aria-expanded') === 'true')
            toggleWorkspaceMenu(toggle);
        syncDrawer();
    });
    scrim.addEventListener('click', () => {
        if (toggle.getAttribute('aria-expanded') === 'true')
            toggleWorkspaceMenu(toggle);
        toggle.focus({ preventScroll: true });
    });
    document.addEventListener('pointerdown', event => {
        if (more?.open && !rail.contains(event.target))
            more.open = false;
    });
    rail.addEventListener('click', event => {
        const destination = event.target.closest('[data-workspace-section],[data-statistics]');
        if (destination && (mobile.matches || event.detail === 0)) {
            requestAnimationFrame(() => {
                const title = document.querySelector('#desk-library-title') || document.querySelector('#title');
                if (!title)
                    return;
                if (!title.hasAttribute('tabindex'))
                    title.setAttribute('tabindex', '-1');
                title.focus({ preventScroll: true });
            });
        }
    });
    rail.addEventListener('keydown', event => {
        if (event.key === 'Escape' && more?.open) {
            more.open = false;
            more.querySelector('summary').focus();
            event.stopPropagation();
            event.preventDefault();
            return;
        }
        if (event.key !== 'Tab' || !mobile.matches || toggle.getAttribute('aria-expanded') !== 'true')
            return;
        const items = Array.from(rail.querySelectorAll('button:not([disabled]),a[href],select:not([disabled]),summary'))
            .filter(item => item.getClientRects().length);
        const end = event.shiftKey ? items[0] : items[items.length - 1];
        if (document.activeElement === end) {
            event.preventDefault();
            (event.shiftKey ? items[items.length - 1] : items[0]).focus();
        }
    });
    updatePin();
    syncDrawer();
});
