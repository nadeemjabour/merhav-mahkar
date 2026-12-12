menus.chat = '◌  שיחה על המחקרים';
let chatPaperId = '',
  chatConversation: ChatConversation = { messages: [] };
function scrollChat() {
  requestAnimationFrame(() => {
    let box = $('#research-messages');
    if (box) box.scrollTop = box.scrollHeight;
  });
}
function askResearchShortcut(q: string) {
  $('#research-question').value = q;
  $('#research-chat-form').requestSubmit();
}
function openChatSource(link: ChatLink) {
  if (link.kind === 'file') {
    let a = document.createElement('a');
    a.href = '/api/file/' + link.id;
    document.body.append(a);
    a.click();
    a.remove();
    return;
  }
  openPaper(link.paperId!);
  if (link.kind === 'task') {
    tab = 'tasks';
    renderBody();
    edit('tasks', link.id);
  } else if (link.kind === 'chapter') {
    tab = 'chapters';
    renderBody();
    edit('chapters', link.id);
  }
}
