'use strict';

function chapterEvidence(paper:string, chapter?: string | null) {
  return S.sources.filter(source => {
    if (!paper || !sourceStudyContext(source).paperIds.has(paper)) return false;
    return source.paperId === paper || (Array.isArray(source.paperIds) && source.paperIds.includes(paper)) ||
      (!!chapter && source.chapterId === chapter);
  });
}

function openEvidenceSheet(opener: HTMLElement, source?: WorkspaceSource) {
  const sheet = document.getElementById('aurora-evidence') as HTMLDialogElement;
  const editor = opener.closest<HTMLFormElement>('.workspace-editor');
  const draft = (editor as (HTMLFormElement & {elements:{content:HTMLTextAreaElement}}) | null)?.elements.content;
  const parent = editor?.closest('dialog');
  const position = draft && {
    start: draft.selectionStart, end: draft.selectionEnd, direction: draft.selectionDirection,
    top: draft.scrollTop, left: draft.scrollLeft, dialogTop: parent!.scrollTop
  };
  const showMaterials = Boolean(editor && !source);
  const chapterId = editor?.dataset.chapterId;
  const chapter = editor && S.chapters.find(item => String(item.id) === chapterId);
  const paper = chapter?.paperId || editor?.dataset.paperId || paperId;
  const evidence = showMaterials ? chapterEvidence(paper, chapter?.id) : [];
  const files = showMaterials ? S.files.filter(file => !file.sensitive && (chapter ? file.chapterId === chapter.id : paper && file.paperId === paper)) : [];
  sheet.innerHTML = `<header class="evidence-sheet-head"><h2 id="evidence-sheet-title">${showMaterials ? uiText('חומרי המחקר') : uiText('פרטי המקור')}</h2>
    <button type="button" class="evidence-close" aria-label="${uiText("סגירה")}" autofocus>×</button></header><div class="evidence-sheet-body">
    ${showMaterials ? `<div data-evidence-index><h3>${uiText("מקורות")}</h3>${evidence.length ? evidence.map(item=>sourcePick(item)).join('') : ("<p class=\"muted\">" + uiText("טרם שויכו מקורות.") + "</p>")}
      <h3>${uiText("קבצים מקושרים")}</h3>${workspaceFileList(files)}</div><div data-evidence-content hidden></div>` :
      sourceDetail(source!) + (editor ? '' : sourceEditButton(source!))}
    </div>`;
  sheet.onclick = event => {
    const editButton = (event.target as Element).closest<HTMLElement>('[data-edit-source]');
    if (editButton) {
      sheet.close('edit');
      return;
    }
    if ((event.target as Element).closest<HTMLElement>('.evidence-close')) {
      sheet.close();
      return;
    }
    const item = (event.target as Element).closest<HTMLElement>('[data-source-id]');
    const back = (event.target as Element).closest<HTMLElement>('[data-evidence-back]');
    if (!item && !back) return;
    const index = sheet.querySelector<HTMLElement>('[data-evidence-index]')!;
    const content = sheet.querySelector<HTMLElement>('[data-evidence-content]')!;
    if (item) {
      const selected = evidence.find(ref => String(ref.id) === item.dataset.sourceId);
      if (!selected) return;
      content.innerHTML = `<button type="button" data-evidence-back>${uiText("חזרה למקורות")}</button>${sourceDetail(selected)}`;
      index.hidden = true;
      content.hidden = false;
      content.querySelector<HTMLElement>('button')!.focus();
      content.dataset.selected = String(selected.id);
    } else {
      content.hidden = true;
      index.hidden = false;
      Array.from(index.querySelectorAll<HTMLElement>('[data-source-id]')).find(button => button.dataset.sourceId === content.dataset.selected)?.focus();
    }
  };
  sheet.addEventListener('close', () => {
    sheet.onclick = null;
    if (draft?.isConnected && parent!.open) {
      draft.focus({ preventScroll: true });
      draft.setSelectionRange(position!.start, position!.end, position!.direction);
      draft.scrollTop = position!.top;
      draft.scrollLeft = position!.left;
      parent!.scrollTop = position!.dialogTop;
    } else if (opener.isConnected) {
      opener.focus({ preventScroll: true });
    }
    if (sheet.returnValue === 'edit' && source && !editor) edit('sources', source.id);
  }, { once: true });
  sheet.returnValue = '';
  sheet.showModal();
  sheet.scrollTop = 0;
}

function switchPaperTab(button: HTMLElement) {
  if (tab === button.dataset.paperTab) return;
  const previous = button.closest('nav')!.scrollLeft;
  tab = button.dataset.paperTab!;
  setPaperTabHash(paperId, tab);
  renderBody();
  const current = document.querySelector<HTMLElement>('.workspace-project-tabs [aria-current="page"]');
  if (current) {
    current.closest('nav')!.scrollLeft = previous;
    current.focus({ preventScroll: true });
  }
}

function bindAuroraControls() {
  const editorModal = document.getElementById('modal') as HTMLDialogElement;
  const evidenceSheet = document.getElementById('aurora-evidence') as HTMLDialogElement;
  const dirtyForms = new WeakSet();
  let pressedBackdrop: HTMLDialogElement | null = null;

  function outsideDialog(event: MouseEvent) {
    const dialog = event.target as HTMLDialogElement;
    if (dialog !== editorModal && dialog !== evidenceSheet) return null;
    const rect = dialog.getBoundingClientRect();
    return event.clientX < rect.left || event.clientX > rect.right ||
      event.clientY < rect.top || event.clientY > rect.bottom ? dialog : null;
  }

  function mayDismiss(dialog: HTMLDialogElement) {
    const form = dialog.querySelector<HTMLElement>('form');
    if (!form) return true;
    if (form.querySelector<HTMLElement>('button[type="submit"]:disabled')) return false;
    return form.dataset.draftKey || !dirtyForms.has(form) || window.confirm(uiText('לסגור בלי לשמור את השינויים בטופס?'));
  }

  function closeMenu(returnFocus:boolean) {
    const toggle = document.getElementById('workspace-nav-toggle')!;
    if (toggle.getAttribute('aria-expanded') === 'true') {
      toggleWorkspaceMenu(toggle);
      if (returnFocus) toggle.focus();
      return true;
    }
    return false;
  }

  for (const eventName of ['input', 'change']) {
    editorModal.addEventListener(eventName, event => {
      if ((event.target as HTMLInputElement).form) dirtyForms.add((event.target as HTMLInputElement).form!);
    });
  }
  editorModal.addEventListener('cancel', event => {
    if (!mayDismiss(editorModal)) event.preventDefault();
  });
  document.addEventListener('pointerdown', event => { pressedBackdrop = outsideDialog(event); });
  document.addEventListener('pointercancel', () => { pressedBackdrop = null; });
  document.addEventListener('click', event => {
    const dialog = outsideDialog(event);
    if (dialog && dialog === pressedBackdrop && mayDismiss(dialog)) dialog.close();
    pressedBackdrop = null;
    const target = event.target as HTMLElement;
    if (!target.closest('body > aside')) closeMenu(false);
    document.querySelectorAll<HTMLDetailsElement>('details.desk-actions[open]').forEach(menu => {
      if (!menu.contains(target)) menu.open = false;
    });
    if (target.closest('#aurora-evidence, .source-library-workspace')) return;
    const opener = target.closest<HTMLElement>('[data-evidence-open]');
    const sourceButton = target.closest<HTMLElement>('button[data-source-id]');
    if (opener) {
      openEvidenceSheet(opener);
    } else if (sourceButton?.closest<HTMLFormElement>('.workspace-editor')) {
      const source = sourceById(sourceButton.dataset.sourceId!);
      if (source) openEvidenceSheet(sourceButton, source);
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || document.querySelector<HTMLElement>('dialog[open]')) return;
    const menu = document.querySelector<HTMLDetailsElement>('details.desk-actions[open]');
    if (menu) {
      menu.open = false;
      menu.querySelector<HTMLElement>('summary')!.focus();
    } else if (!closeMenu(true)) return;
    event.preventDefault();
  });
}
