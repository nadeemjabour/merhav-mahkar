async function deleteChapterFile(id: string) {
  const f = S.files.find((x) => x.id === id);
  if (!f || !confirm(uiFormat('למחוק את הקובץ ״{name}״ מהפרק? ניתן לשחזר אותו מסל המחזור בשמירה וגיבוי.', { name: f.name || '' })))
    return;
  try {
    await workspaceMutation({ action: 'delete-file', fileId: id });
    renderBody();
    toast(uiText('הקובץ הועבר לסל המחזור'));
  } catch (e) {
    toast((e as Error).message, true);
  }
}
(chapterAttachments as typeof chapterAttachments) = function (c: WorkspaceChapter) {
  const a = S.files.filter((f) => f.chapterId === c.id || f.id === c.fileId);
  return a.length
    ? '<div class="chapter-attachments"><b>' +
        uiText('קבצים בפרק (') +
        a.length +
        ')</b>' +
        a
          .map(
            (f) =>
              '<div class="chapter-file"><a href="/api/file/' +
              encodeURIComponent(f.id) +
              '">' +
              esc(f.name) +
              '</a>' +
              action(uiText('מחיקה'), "deleteChapterFile('" + inlineId(f.id) + "')", 'danger') +
              '</div>',
          )
          .join('') +
        '</div>'
    : '';
};
(chapterChildren as typeof chapterChildren) = function (c: WorkspaceChapter, all: WorkspaceChapter[]) {
  const children = all.filter((x) => x.parentId === c.id);
  return children.length
    ? '<details class="chapter-children"><summary>' +
        children.length +
        (' ' + uiText('תתי־פרקים') + '</summary>') +
        children
          .map(
            (x) =>
              '<section class="chapter-child"><b>' +
              esc(x.title) +
              '</b><p class="content">' +
              esc(x.content || uiText('התוכן טרם נכתב')) +
              '</p>' +
              chapterAttachments(x) +
              '<div class="row">' +
              action(uiText('עריכת תת־פרק'), "edit('chapters','" + inlineId(x.id) + "')") +
              action(uiText('העלאת קובץ'), "uploadToChapter('" + inlineId(x.id) + "')") +
              '</div>' +
              chapterChildren(x, all) +
              '</section>',
          )
          .join('') +
        '</details>'
    : '';
};
function addSubchapter(id: string) {
  const parent = S.chapters.find((x) => x.id === id);
  if (parent)
    edit('chapters', null, {
      paperId: parent.paperId,
      parentId: id,
      order: Math.max(0, ...S.chapters.filter((x) => x.parentId === id).map((x) => Number(x.order) || 0)) + 1,
    });
}
const novemberChapters = chapters;
(chapters as typeof chapters) = function () {
  return novemberChapters().replace(
    /<button type="button" class="chapter-upload" onclick="uploadToChapter\('([^']+)'\)"/g,
    (s, id) => action(uiText('＋ תת־פרק'), "addSubchapter('" + id + "')") + s,
  );
};
