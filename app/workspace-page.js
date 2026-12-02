
const workspacePageDetails = {
  analyses:{scene:'planning',description:'בוחרים שיטת ניתוח לפי שאלת המחקר וסוג הנתונים.'},
  opportunities:{scene:'publishing',description:'רואים לאן אפשר להגיש, מה התנאים ומתי נסגרת ההגשה.'},
  activity:{scene:'activity',description:'רואים מה השתנה במחקר, מתי ובאיזה חלק של העבודה.'},
  chat:{scene:'chat',description:'שואלים על המחקר הפעיל ופותחים את המקור לצד התשובה.'},
  settings:{scene:'backup',description:'בוחרים מה לגבות ורואים מה החבילה כוללת.'},
};

Object.assign(window.MerhavMessages ||= {}, {
  'בוחרים שיטת ניתוח לפי שאלת המחקר וסוג הנתונים.': ['Choose an analysis method based on the research question and the data.', 'اختر طريقة التحليل وفق سؤال البحث ونوع البيانات.'],
  'רואים לאן אפשר להגיש, מה התנאים ומתי נסגרת ההגשה.': ['See where to submit, what is required, and when submissions close.', 'اطّلع على جهات التقديم ومتطلباته وآخر موعد له.'],
  'רואים מה השתנה במחקר, מתי ובאיזה חלק של העבודה.': ['See what changed in a study, when it happened, and where.', 'اطّلع على ما تغيّر في البحث ومتى وأين.'],
  'שואלים על המחקר הפעיל ופותחים את המקור לצד התשובה.': ['Ask about the active study and open the source beside the answer.', 'اسأل عن البحث النشط وافتح المصدر بجانب الإجابة.'],
  'בוחרים מה לגבות ורואים מה החבילה כוללת.': ['Choose what to back up and review what the archive contains.', 'اختر ما تريد نسخه احتياطيًا وراجع محتويات الأرشيف.'],
});

const workspacePageReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
let workspacePageMotionOverride;
let releaseWorkspacePageBanner;

function workspacePageBanner(key) {
  const details = workspacePageDetails[key];
  if (!Object.hasOwn(workspacePageDetails,key)) return '';
  return '<div class="workspace-page-banner" data-workspace-art="' + details.scene + '">'
    + '<div class="workspace-page-copy"><span class="workspace-page-name" aria-hidden="true">' + esc(uiText(menus[key].slice(3))) + '</span>'
    + '<p>' + esc(uiText(details.description)) + '</p></div>'
    + '<div class="workspace-page-visual"><canvas aria-hidden="true"></canvas>'
    + '<button type="button" class="workspace-page-motion"><svg viewBox="0 0 24 24" aria-hidden="true"><path/></svg></button></div></div>';
}

function mountWorkspacePageBanner() {
  const banner = document.querySelector('#app > .workspace-page-banner');
  if (!banner) return;
  const motion = banner.querySelector('.workspace-page-motion');
  const icon = motion.querySelector('path');
  const art = createWorkspacePageArt(banner.querySelector('canvas'));
  let inView = true;
  art.setScene(banner.dataset.workspaceArt);
  const sync = () => {
    const playing = workspacePageMotionOverride ?? !workspacePageReducedMotion.matches;
    const label = uiText(playing ? 'השהיית תנועה' : 'הפעלת תנועה');
    motion.title = label;
    motion.setAttribute('aria-label',label);
    icon.setAttribute('d',playing ? 'M9 5v14m6-14v14' : 'm9 5 11 7-11 7Z');
    art.setMotion(playing && inView && !document.hidden);
  };
  const toggle = () => {
    workspacePageMotionOverride = !(workspacePageMotionOverride ?? !workspacePageReducedMotion.matches);
    sync();
  };
  const visibility = typeof IntersectionObserver === 'function' ? new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  }) : null;
  visibility?.observe(banner);
  motion.addEventListener('click',toggle);
  workspacePageReducedMotion.addEventListener('change',sync);
  document.addEventListener('visibilitychange',sync);
  sync();
  releaseWorkspacePageBanner = () => {
    visibility?.disconnect();
    workspacePageReducedMotion.removeEventListener('change',sync);
    document.removeEventListener('visibilitychange',sync);
    art.destroy();
  };
}
