$('#restore').onchange = async (e) => {
  let f = (e.target as HTMLInputElement).files![0];
  if (!f) return;
  if (!confirm(uiText('גיבוי מלא מחליף את הרשומות; גיבוי מאמר ממוזג ושומר את יתר המאמרים. להמשיך בשחזור?')))
    return;
  try {
    S = await workspaceRequest<WorkspaceState>('/api/restore', {
      method: 'POST',
      headers: { 'Content-Type': 'application/zip' },
      body: f,
    }, 'השחזור נכשל');
    render();
    const absent = S.activity[0]?.missingFiles;
    toast(absent
      ? uiFormat('הגיבוי שוחזר. מספר הקבצים שלא היו בו: {count}', { count: String(absent) })
      : uiText('הגיבוי שוחזר עם הקבצים והקישורים'));
  } catch (e) {
    toast((e as Error).message, true);
  }
  (e.target as HTMLInputElement).value = '';
};

function importLegacy() {
  let input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.onchange = async () => {
    let f = input.files![0];
    if (!f) return;
    if (!confirm(uiText('לייבא ולעדכן את הרשומות מהאפליקציה הקודמת? רשומות חדשות וקבצים יישמרו.'))) return;
    try {
      const content = await f.text();
      let backup: unknown;
      try {
        backup = JSON.parse(content);
      } catch {
        throw Error(uiText('קובץ הגיבוי אינו קובץ JSON תקין.'));
      }
      S = await api('/api/import-legacy', { backup });
      render();
      toast(uiText('הגיבוי הישן יובא ונשמר'));
    } catch (e) {
      toast((e as Error).message, true);
    }
  };
  input.click();
}

function updateBackupChoice() {
  let id = $('#backup-paper').value;
  $('#download-paper-backup').disabled = !id;
}
function downloadPaperBackup() {
  let id = $('#backup-paper').value;
  if (!id) {
    toast(uiText('בחרו מאמר לגיבוי'));
    return;
  }
  let link = document.createElement('a');
  link.href = '/api/backup?paperId=' + encodeURIComponent(id);
  link.download = '';
  document.body.append(link);
  link.click();
  link.remove();
}
