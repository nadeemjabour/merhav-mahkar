// Generated from app/aurora-studio.ts by npm run compile.
'use strict';
function chapterEvidence(paper, chapter) {
    return S.sources.filter(source => {
        if (!paper || !sourceStudyContext(source).paperIds.has(paper))
            return false;
        return source.paperId === paper || (Array.isArray(source.paperIds) && source.paperIds.includes(paper)) ||
            (!!chapter && source.chapterId === chapter);
    });
}
function openEvidenceSheet(opener, source) {
    const sheet = document.getElementById('aurora-evidence');
    const editor = opener.closest('.workspace-editor');
    const draft = editor?.elements.content;
    const parent = editor?.closest('dialog');
    const position = draft && {
        start: draft.selectionStart, end: draft.selectionEnd, direction: draft.selectionDirection,
        top: draft.scrollTop, left: draft.scrollLeft, dialogTop: parent.scrollTop
    };
    const showMaterials = Boolean(editor && !source);
    const chapterId = editor?.dataset.chapterId;
    const chapter = editor && S.chapters.find(item => String(item.id) === chapterId);
    const paper = chapter?.paperId || editor?.dataset.paperId || paperId;
    const evidence = showMaterials ? chapterEvidence(paper, chapter?.id) : [];
    const files = showMaterials ? S.files.filter(file => !file.sensitive && (chapter ? file.chapterId === chapter.id : paper && file.paperId === paper)) : [];
    sheet.innerHTML = `<header class="evidence-sheet-head"><h2 id="evidence-sheet-title">${showMaterials ? uiText('חומרי המחקר') : uiText('פרטי המקור')}</h2>
    <button type="button" class="evidence-close" aria-label="${uiText("סגירה")}" autofocus>×</button></header><div class="evidence-sheet-body">
    ${showMaterials ? `<div data-evidence-index><h3>${uiText("מקורות")}</h3>${evidence.length ? evidence.map(item => sourcePick(item)).join('') : ("<p class=\"muted\">" + uiText("טרם שויכו מקורות.") + "</p>")}
      <h3>${uiText("קבצים מקושרים")}</h3>${workspaceFileList(files)}</div><div data-evidence-content hidden></div>` :
        sourceDetail(source) + (editor ? '' : sourceEditButton(source))}
    </div>`;
    sheet.onclick = event => {
        const editButton = event.target.closest('[data-edit-source]');
        if (editButton) {
            sheet.close('edit');
            return;
        }
        if (event.target.closest('.evidence-close')) {
            sheet.close();
            return;
        }
        const item = event.target.closest('[data-source-id]');
        const back = event.target.closest('[data-evidence-back]');
        if (!item && !back)
            return;
        const index = sheet.querySelector('[data-evidence-index]');
        const content = sheet.querySelector('[data-evidence-content]');
        if (item) {
            const selected = evidence.find(ref => String(ref.id) === item.dataset.sourceId);
            if (!selected)
                return;
            content.innerHTML = `<button type="button" data-evidence-back>${uiText("חזרה למקורות")}</button>${sourceDetail(selected)}`;
            index.hidden = true;
            content.hidden = false;
            content.querySelector('button').focus();
            content.dataset.selected = String(selected.id);
        }
        else {
            content.hidden = true;
            index.hidden = false;
            Array.from(index.querySelectorAll('[data-source-id]')).find(button => button.dataset.sourceId === content.dataset.selected)?.focus();
        }
    };
    sheet.addEventListener('close', () => {
        sheet.onclick = null;
        if (draft?.isConnected && parent.open) {
            draft.focus({ preventScroll: true });
            draft.setSelectionRange(position.start, position.end, position.direction);
            draft.scrollTop = position.top;
            draft.scrollLeft = position.left;
            parent.scrollTop = position.dialogTop;
        }
        else if (opener.isConnected) {
            opener.focus({ preventScroll: true });
        }
        if (sheet.returnValue === 'edit' && source && !editor)
            edit('sources', source.id);
    }, { once: true });
    sheet.returnValue = '';
    sheet.showModal();
    sheet.scrollTop = 0;
}
function switchPaperTab(button) {
    if (tab === button.dataset.paperTab)
        return;
    const previous = button.closest('nav').scrollLeft;
    tab = button.dataset.paperTab;
    setPaperTabHash(paperId, tab);
    renderBody();
    const current = document.querySelector('.workspace-project-tabs [aria-current="page"]');
    if (current) {
        current.closest('nav').scrollLeft = previous;
        current.focus({ preventScroll: true });
    }
}
function bindAuroraControls() {
    const editorModal = document.getElementById('modal');
    const evidenceSheet = document.getElementById('aurora-evidence');
    const dirtyForms = new WeakSet();
    let pressedBackdrop = null;
    function outsideDialog(event) {
        const dialog = event.target;
        if (dialog !== editorModal && dialog !== evidenceSheet)
            return null;
        const rect = dialog.getBoundingClientRect();
        return event.clientX < rect.left || event.clientX > rect.right ||
            event.clientY < rect.top || event.clientY > rect.bottom ? dialog : null;
    }
    function mayDismiss(dialog) {
        const form = dialog.querySelector('form');
        if (!form)
            return true;
        if (form.querySelector('button[type="submit"]:disabled'))
            return false;
        return form.dataset.draftKey || !dirtyForms.has(form) || window.confirm(uiText('לסגור בלי לשמור את השינויים בטופס?'));
    }
    function closeMenu(returnFocus) {
        const toggle = document.getElementById('workspace-nav-toggle');
        if (toggle.getAttribute('aria-expanded') === 'true') {
            toggleWorkspaceMenu(toggle);
            if (returnFocus)
                toggle.focus();
            return true;
        }
        return false;
    }
    for (const eventName of ['input', 'change']) {
        editorModal.addEventListener(eventName, event => {
            if (event.target.form)
                dirtyForms.add(event.target.form);
        });
    }
    editorModal.addEventListener('cancel', event => {
        if (!mayDismiss(editorModal))
            event.preventDefault();
    });
    document.addEventListener('pointerdown', event => { pressedBackdrop = outsideDialog(event); });
    document.addEventListener('pointercancel', () => { pressedBackdrop = null; });
    document.addEventListener('click', event => {
        const dialog = outsideDialog(event);
        if (dialog && dialog === pressedBackdrop && mayDismiss(dialog))
            dialog.close();
        pressedBackdrop = null;
        const target = event.target;
        if (!target.closest('body > aside'))
            closeMenu(false);
        document.querySelectorAll('details.desk-actions[open]').forEach(menu => {
            if (!menu.contains(target))
                menu.open = false;
        });
        if (target.closest('#aurora-evidence, .source-library-workspace'))
            return;
        const opener = target.closest('[data-evidence-open]');
        const sourceButton = target.closest('button[data-source-id]');
        if (opener) {
            openEvidenceSheet(opener);
        }
        else if (sourceButton?.closest('.workspace-editor')) {
            const source = sourceById(sourceButton.dataset.sourceId);
            if (source)
                openEvidenceSheet(sourceButton, source);
        }
    });
    document.addEventListener('keydown', event => {
        if (event.key !== 'Escape' || document.querySelector('dialog[open]'))
            return;
        const menu = document.querySelector('details.desk-actions[open]');
        if (menu) {
            menu.open = false;
            menu.querySelector('summary').focus();
        }
        else if (!closeMenu(true))
            return;
        event.preventDefault();
    });
}
