load().then(() => {
  if (!S) return;
  const hash = location.hash;
  if (hash === '#backup') return go('settings');
  const routes = {
    '#papers':'papers', '#files':'files', '#sources':'sources', '#tasks':'tasks',
    '#gantt':'gantt', '#tasks/timeline':'gantt', '#statistics':'statistics'
  };
  if (Object.hasOwn(routes, hash)) go(routes[hash]);
  const chatDeep = hash.match(/^#chat(?:\/([^/]+))?$/);
  if (chatDeep) return openResearchChat(chatDeep[1] ? decodeURIComponent(chatDeep[1]) : '');
  const paperDeep = hash.match(/^#paper\/([^/]+)(?:\/(tasks\/timeline|files|chapters|overview|tasks|gantt))?/);
  if (paperDeep) openPaperTab(paperDeep[1], paperDeep[2] || 'overview');
  const reminders = S.opportunities.filter(o => o.reminder && o.reminder <= today() && !['נסגר','נדחה'].includes(o.status));
  if (reminders.length) toast('תזכורות להזדמנויות: ' + reminders.map(o => o.title).join(', '));
});
bindAuroraControls();
