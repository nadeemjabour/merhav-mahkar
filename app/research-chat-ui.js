// Reader state is scoped to the current conversation.
let chatSelectedAnswer = -1;
let chatReader = null;
let chatReaderOrigin = null;
let chatMobilePanel = '';
let chatMobileOrigin = null;
let chatEvidenceMode = '';
let chatLoadVersion = 0;
let chatLoading = false;
let chatLoadFailed = false;
let chatVoiceOpen = false;
let chatLibraryExpanded = false;
const chatLibraryPreviewSize = 3;
const chatMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
let chatMotionOverride = null;
const pendingChatSends = new Map();

Object.assign(window.MerhavMessages ||= {}, {
  'המחקר הפעיל': ['Active study', 'البحث النشط'],
  'השיחה': ['Conversation', 'المحادثة'],
  'חזרה לשיחה': ['Back to conversation', 'العودة إلى المحادثة'],
  'שאלות לפתיחת השיחה': ['Suggested questions', 'أسئلة لبدء المحادثة'],
  'אפשר לבחור שאלה או לכתוב שאלה משלך על המאמרים, המשימות והמקורות השמורים.': ['Choose a question or ask your own about your saved papers, tasks, and sources.', 'اختر سؤالًا أو اكتب سؤالك عن أوراقك ومهامك ومصادرك المحفوظة.'],
  'כתיבת שאלה על המחקר…': ['Ask about your research…', 'اكتب سؤالًا عن بحثك…'],
  'שליחה': ['Send', 'إرسال'],
  'הצגת כל המקורות': ['Show all sources', 'عرض جميع المصادر'],
  'הצגת פחות מקורות': ['Show fewer sources', 'عرض عدد أقل من المصادر'],
  'לא ניתן לטעון את השיחה.': ['The conversation could not be loaded.', 'تعذّر تحميل المحادثة.']
});

function currentChatStudy() {
  if (view === 'chat') return chatPaperId;
  return paperId || document.querySelector('#workspace-project select')?.value || '';
}

function resetChatReader() {
  chatReader = chatReaderOrigin = chatMobileOrigin = null;
  chatMobilePanel = '';
}

async function openResearchChat(pid = currentChatStudy()) {
  const version = ++chatLoadVersion;
  stopVoice();
  stopSpeech();
  voiceDraft = '';
  chatPaperId = pid;
  chatLibraryExpanded = false;
  chatEvidenceMode = '';
  chatSelectedAnswer = -1;
  resetChatReader();
  chatConversation = {messages:[]};
  chatLoading = true;
  chatLoadFailed = false;
  view = 'chat';
  paperId = '';
  render();
  history.replaceState(null, '', '#chat' + (pid ? '/' + encodeURIComponent(pid) : ''));
  window.scrollTo({top:0,behavior:'instant'});
  try {
    if (pendingChatSends.has(pid)) await pendingChatSends.get(pid).catch(() => {});
    const conversation = await api('/api/chat?paperId=' + encodeURIComponent(pid));
    if (version !== chatLoadVersion || view !== 'chat') return;
    chatConversation = conversation;
  } catch (error) {
    if (version !== chatLoadVersion || view !== 'chat') return;
    chatLoadFailed = true;
    toast(error.message,true);
  } finally {
    if (version === chatLoadVersion && view === 'chat') {
      chatLoading = false;
      renderBody();
      scrollChat();
    }
  }
}

function chatSources() {
  const chapterIds = new Set(S.chapters.filter(c=>c.paperId===chatPaperId).map(c=>c.id));
  return S.sources.filter(source => !source.sensitive && (!chatPaperId || source.paperId===chatPaperId ||
    source.paperIds?.includes(chatPaperId) || chapterIds.has(source.chapterId)));
}

function answerIndex() {
  if (chatSelectedAnswer >= 0) return chatSelectedAnswer;
  return chatConversation.messages.findLastIndex(message=>message.role === 'assistant');
}

function chatMessage(message, index) {
  const assistant = message.role === 'assistant';
  const links = message.links || [];
  const citations = links.slice(0,3).map((link, ref) => chatRecord(link)
    ? `<button type="button" class="chat-citation" data-answer="${index}" data-id="${ref}" onclick="readChatCitation(this)">
        <span aria-hidden="true">${ref + 1}</span><bdi>${esc(link.label || uiText(chatKinds[link.kind]))}</bdi></button>`
    : '').join('');
  return `<article class="conversation-message" data-speaker="${assistant?'assistant':'user'}">
    <div class="conversation-byline">${assistant ? `<span class="chat-speaker-icon">${workspaceIcon('chat')}</span>` : ''}${uiText(assistant?'סביבת המחקר':'השאלה שלך')}</div>
    <div class="conversation-text" dir="auto">${esc(message.text)}</div>
    ${assistant && links.length ? `<div class="chat-citations">${citations}
      <button type="button" class="answer-records" data-answer="${index}" aria-controls="chat-evidence-body"
        aria-pressed="${index===answerIndex()}" onclick="inspectChatAnswer(this)">
        ${uiText('הפניות לתשובה')} · ${links.length}</button></div>` : ''}
  </article>`;
}

const chatKinds = {paper:'מחקר', chapter:'פרק', task:'משימה', file:'קובץ', source:'מקור'};
function chatRecord(link) {
  if (!link) return null;
  if (link.kind === 'source') return chatSources().find(item => String(item.id) === String(link.id));
  const collection = {paper:S.papers,task:S.tasks,chapter:S.chapters,file:S.files}[link.kind];
  const id = link.kind === 'paper' ? link.paperId : link.id;
  return collection?.find(item => String(item.id) === String(id) && !item.sensitive &&
    (!chatPaperId || (link.kind === 'paper' ? item.id : item.paperId) === chatPaperId));
}

function chatSourceRow(kind,id,title,credit,reference = false) {
  return `<button type="button" class="chat-record" data-chat-kind="${reference?'reference':'library'}" data-id="${esc(id)}"
    onclick="${reference?'readChatReference(this)':'readChatLibraryItem(this)'}">
    <span class="record-glyph">${reference ? Number(id) + 1 : workspaceIcon(({source:'sources',paper:'papers',file:'files',chapter:'writing',task:'tasks'})[kind]||'sources')}</span>
    <span class="chat-record-copy"><b dir="auto">${esc(title)}</b>${credit?`<small dir="auto">${esc(credit)}</small>`:''}</span>
    <i class="chat-forward" aria-hidden="true"></i></button>`;
}

function chatEvidenceBody() {
  const item = chatRecord(chatReader);
  if (chatReader && item) {
    let preview;
    if (chatReader.kind === 'source') preview = sourceDetail(item);
    else {
      const note = {paper:item.topic,chapter:item.content,task:item.description||item.notes,file:item.category}[chatReader.kind];
      preview = `<h3 dir="auto">${esc(item.title||item.name)}</h3>
        ${item.status?`<p>${esc(uiText(item.status))}</p>`:''}
        ${note?`<div class="conversation-text" dir="auto">${esc(note)}</div>`:''}
        <button type="button" onclick="openChatSource(chatReader)">${uiText('פתיחת הרשומה')}</button>`;
    }
    const direct = chatMobilePanel === 'detail' && chatReaderOrigin?.kind === 'citation';
    return `<article class="chat-reader"><header class="chat-reader-header">
      <button type="button" class="chat-reader-back" onclick="closeChatReader()"><span aria-hidden="true">→</span>
        ${uiText(direct?'חזרה לשיחה':'חזרה למקורות')}</button></header>${preview}</article>`;
  }
  const index = answerIndex();
  const links = chatConversation.messages[index]?.links || [];
  const sources = chatSources();
  const mode = chatEvidenceMode || (index < 0 ? 'library' : 'references');
  const visibleSources = chatLibraryExpanded ? sources : sources.slice(0, chatLibraryPreviewSize);
  const choices = [['references','הפניות לתשובה',links.length],['library','ספריית המקורות',sources.length]];
  return `<nav class="chat-rail-modes" aria-label="${uiText('מקורות והפניות')}">
    ${choices.map(([id,label,count]) => `<button type="button" data-chat-mode="${id}" aria-pressed="${mode===id}"
      onclick="selectChatEvidenceMode(this)">${uiText(label)} <small>${count}</small></button>`).join('')}</nav>
    ${mode === 'references' ? `<section class="chat-evidence-block">
      ${links.length ? links.map((link,i)=>chatRecord(link)
        ? chatSourceRow(link.kind,i,link.label,uiText(chatKinds[link.kind]),true)
        : `<p class="chat-unavailable">${esc(link.label)} · ${uiText('הרשומה אינה זמינה')}</p>`).join('')
        : `<p>${uiText(index<0?'ההפניות יופיעו כאן אחרי תשובה שמקשרת לרשומות.':'לתשובה זו אין הפניות שמורות.')}</p>`}
    </section>` : `<section class="chat-evidence-block chat-library-block">
      <div id="chat-library-list">${visibleSources.map(source=>chatSourceRow('source',source.id,
        source.title||source.bibliography||uiText('מקור ללא כותרת'),sourceCredit(source))).join('')||
        `<p>${uiText('טרם שויכו מקורות.')}</p>`}</div>
      ${sources.length > chatLibraryPreviewSize ? `<button class="chat-library-more" type="button" aria-controls="chat-library-list"
        aria-expanded="${chatLibraryExpanded}" onclick="toggleChatLibrary()">${uiText(chatLibraryExpanded?'הצגת פחות מקורות':'הצגת כל המקורות')}<i class="chat-caret" aria-hidden="true"></i></button>` : ''}
    </section>`}`;
}

function syncChatAnswer() {
  document.querySelectorAll('.answer-records').forEach(button => {
    button.setAttribute('aria-pressed',String(Number(button.dataset.answer) === answerIndex()));
  });
}

function refreshChatEvidence(readerFocus = false, top = 0) {
  const body = document.getElementById('chat-evidence-body');
  if (!body) return;
  body.innerHTML = chatEvidenceBody();
  body.scrollTop = top;
  if (readerFocus) {
    const target = body.querySelector('.chat-reader h3') || body;
    target.tabIndex = -1;
    target.focus({preventScroll:true});
  }
}

function selectChatEvidenceMode(button) {
  chatEvidenceMode = button.dataset.chatMode;
  refreshChatEvidence();
  document.querySelector(`[data-chat-mode="${chatEvidenceMode}"]`)?.focus({preventScroll:true});
}

function toggleChatLibrary() {
  chatLibraryExpanded = !chatLibraryExpanded;
  refreshChatEvidence();
  document.querySelector('.chat-library-more')?.focus({preventScroll:true});
}

function chatIsStacked(root = document.querySelector('.conversation-workspace')) {
  const layout = root?.querySelector('.research-chat-layout');
  return layout && getComputedStyle(layout).getPropertyValue('--chat-flow').trim() === 'stacked';
}

function chatPosition(trigger) {
  return {trigger, page:window.scrollY, log:$('#research-messages')?.scrollTop || 0};
}

function restoreChatPosition(position) {
  if (!position) return;
  const log = $('#research-messages');
  if (log) log.scrollTop = position.log;
  window.scrollTo({top:position.page,behavior:'instant'});
}

function setChatMobilePanel(panel, trigger) {
  if (!chatIsStacked()) return;
  chatMobileOrigin ||= chatPosition(trigger);
  chatMobilePanel = panel;
  const root = document.querySelector('.conversation-workspace');
  root.dataset.mobilePanel = panel;
  root.querySelector('[data-open-chat-sources]')?.setAttribute('aria-expanded','true');
  if (window.scrollY) window.scrollTo({top:0,behavior:'instant'});
}

function restoreChatFocus(trigger, root) {
  let target = trigger?.isConnected ? trigger : null;
  if (!target && trigger?.dataset.answer != null) {
    const selector = trigger.matches('.chat-citation') ? '.chat-citation' : '.answer-records';
    target = [...(root?.querySelectorAll(selector) || [])].find(button =>
      button.dataset.answer === trigger.dataset.answer && button.dataset.id === trigger.dataset.id);
  }
  (target || root?.querySelector('[data-open-chat-sources]'))?.focus({preventScroll:true});
}

function returnToChat(focus = true) {
  const origin = chatMobileOrigin;
  resetChatReader();
  const root = document.querySelector('.conversation-workspace');
  root?.removeAttribute('data-mobile-panel');
  root?.querySelector('[data-open-chat-sources]')?.setAttribute('aria-expanded','false');
  refreshChatEvidence();
  if (focus && origin) {
    restoreChatFocus(origin.trigger, root);
  }
  restoreChatPosition(origin);
}

function openChatSources(button) {
  chatReader = chatReaderOrigin = null;
  setChatMobilePanel('sources',button);
  refreshChatEvidence();
  document.querySelector('#chat-evidence-title')?.focus({preventScroll:true});
}

function inspectChatAnswer(button) {
  chatSelectedAnswer = Number(button.dataset.answer);
  chatEvidenceMode = 'references';
  syncChatAnswer();
  openChatSources(button);
}

function openChatReader(button, link, kind) {
  if (!chatRecord(link)) return;
  const position = chatPosition(button);
  chatReader = link;
  chatReaderOrigin = {
    kind, id:button.dataset.id, trigger:button, evidence:$('#chat-evidence-body')?.scrollTop || 0, position
  };
  setChatMobilePanel('detail',button);
  refreshChatEvidence(true);
  if (!chatMobilePanel) restoreChatPosition(position);
}

function readChatCitation(button) {
  const index = Number(button.dataset.answer);
  chatSelectedAnswer = index;
  chatEvidenceMode = 'references';
  syncChatAnswer();
  openChatReader(button, chatConversation.messages[index]?.links?.[Number(button.dataset.id)], 'citation');
}

function readChatReference(button) {
  openChatReader(button, chatConversation.messages[answerIndex()]?.links?.[Number(button.dataset.id)], 'reference');
}

function readChatLibraryItem(button) {
  openChatReader(button, {kind:'source',id:button.dataset.id}, 'library');
}

function closeChatReader() {
  const origin = chatReaderOrigin;
  if (chatMobilePanel === 'detail' && origin?.kind === 'citation') return returnToChat();
  chatReader = chatReaderOrigin = null;
  if (chatMobilePanel) {
    chatMobilePanel = 'sources';
    document.querySelector('.conversation-workspace').dataset.mobilePanel = 'sources';
  }
  refreshChatEvidence(false, origin?.evidence || 0);
  const row = [...document.querySelectorAll('.chat-record')].find(item =>
    item.dataset.chatKind === origin?.kind && item.dataset.id === origin?.id);
  restoreChatFocus(row || origin?.trigger, document.querySelector('.conversation-workspace'));
  restoreChatPosition(origin?.position);
}

function chatMotionPaused() {
  return chatMotionOverride ?? chatMotionPreference.matches;
}

function updateChatMotion() {
  const study = document.querySelector('.conversation-workspace .active-study');
  if (!study) return;
  const paused = chatMotionPaused();
  study.toggleAttribute('data-paused',paused);
  study.toggleAttribute('data-motion-override',chatMotionOverride === false);
  study.querySelector('[data-chat-motion] b').textContent = uiText(paused?'הפעלת תנועה':'השהיית תנועה');
}

function toggleChatMotion() {
  chatMotionOverride = !chatMotionPaused();
  updateChatMotion();
}

chatMotionPreference.addEventListener('change', () => {
  chatMotionOverride = null;
  updateChatMotion();
});

function handleChatEscape(event) {
  if (event.key !== 'Escape') return;
  if (chatReader) closeChatReader();
  else if (chatMobilePanel) returnToChat();
  else return;
  event.preventDefault();
}

function chatWelcome() {
  const suggestions = [
    ['analyses', 'מה תמונת המצב הכללית?'],
    ['tasks', 'מה כדאי לקדם עכשיו?'],
    ['sources', 'אילו מקורות יש?']
  ];
  return `<section class="conversation-welcome" aria-labelledby="chat-starters-title">
    <h2 id="chat-starters-title">${uiText('שאלות לפתיחת השיחה')}</h2>
    <p>${uiText('אפשר לבחור שאלה או לכתוב שאלה משלך על המאמרים, המשימות והמקורות השמורים.')}</p>
    <div class="conversation-prompts">${suggestions.map(([icon,key])=>{
      const question = uiText(key);
      return `<button type="button" data-question="${esc(question)}" onclick="askResearchShortcut(this.dataset.question)">
        <span class="chat-prompt-icon">${workspaceIcon(icon)}</span><span>${esc(question)}</span><i class="chat-forward" aria-hidden="true"></i></button>`;
    }).join('')}</div></section>`;
}

function chatPaperLabel(paper) {
  return paper ? [paper.code,paper.title].filter(Boolean).join(' · ') : uiText('כל המאמרים');
}

function researchChat() {
  const selectedPaper = chatPaperLabel(S.papers.find(paper=>paper.id===chatPaperId));
  const pending = pendingChatSends.has(chatPaperId);
  const disabled = chatLoading || chatLoadFailed || pending;
  const messages = chatConversation.messages;
  let log;
  if (chatLoading) log = `<p class="chat-status">${uiText('טעינת השיחה…')}</p>`;
  else if (chatLoadFailed) log = `<div class="chat-status"><p>${uiText('לא ניתן לטעון את השיחה.')}</p>
    <button type="button" onclick="openResearchChat(chatPaperId)">${uiText('טעינה מחדש')}</button></div>`;
  else log = messages.length ? messages.map(chatMessage).join('') : chatWelcome();
  const paused = chatMotionPaused();
  return `<div class="conversation-workspace" onkeydown="handleChatEscape(event)" ${chatMobilePanel ? `data-mobile-panel="${chatMobilePanel}"`:''} onkeydown="handleChatEscape(event)">
    <header class="conversation-title"><h2>${uiText('שיחה על המחקרים')}</h2></header>
    <section class="conversation-study active-study" aria-label="${uiText('המחקר הפעיל')}"
      ${paused?'data-paused':''} ${chatMotionOverride === false?'data-motion-override':''}>
      <label for="chat-study"><span>${uiText('המחקר הפעיל')}</span>
        <select id="chat-study" title="${esc(selectedPaper)}" onchange="openResearchChat(this.value)">
          <option value="">${uiText('כל המאמרים')}</option>
          ${S.papers.map(p=>`<option value="${esc(p.id)}" ${p.id===chatPaperId?'selected':''}>${esc(chatPaperLabel(p))}</option>`).join('')}
        </select></label>
      <div class="orbit-presentation">
        <div class="scene" aria-hidden="true"><div class="ellipse"></div><div class="ellipse second"></div>
          <div class="orb"></div><div class="track"><span class="satellite"></span></div></div>
        <button type="button" class="active-motion" data-chat-motion onclick="toggleChatMotion()">
          <i aria-hidden="true"></i><b>${uiText(paused?'הפעלת תנועה':'השהיית תנועה')}</b></button>
      </div>
    </section>
    <div class="conversation-columns research-chat-layout">
      <section class="conversation-main" aria-labelledby="chat-conversation-title">
        <header class="conversation-panel-head"><h3 id="chat-conversation-title">${uiText('השיחה')}</h3>
          <button type="button" class="chat-mobile-sources" data-open-chat-sources aria-controls="chat-evidence"
            aria-expanded="${Boolean(chatMobilePanel)}" onclick="openChatSources(this)">${uiText('מקורות והפניות')} <span aria-hidden="true">←</span></button></header>
        <div class="conversation-log ${messages.length ? 'has-messages' : ''}" id="research-messages" role="log" aria-labelledby="chat-conversation-title" aria-live="polite">${log}</div>
        <form id="research-chat-form" onsubmit="sendResearchQuestion(event)">
          <label for="research-question">${uiText('שאלה על המחקרים')}</label>
          <div class="chat-input-row">
            <textarea id="research-question" dir="auto" required maxlength="2000" rows="2" oninput="voiceDraft=this.value"
              onkeydown="if(event.key==='Enter'&&(event.ctrlKey||event.metaKey)&&!event.isComposing){event.preventDefault();this.form.requestSubmit()}"
              placeholder="${esc(uiText('כתיבת שאלה על המחקר…'))}" ${disabled?'disabled':''}>${esc(voiceDraft)}</textarea>
            <button class="primary chat-send" type="submit" ${disabled?'disabled':''}>${uiText(pending?'מכין תשובה…':'שליחה')}
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" width="17" height="17" aria-hidden="true"><path d="m3 9 13-5-5 13-2.3-5.7L3 9Zm5.7 2.3L16 4"/></svg></button>
          </div>
        </form>
        <details class="chat-voice" ${chatVoiceOpen?'open':''} ontoggle="chatVoiceOpen=this.open"><summary>
          <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-width="1.5" width="17" height="17" aria-hidden="true"><rect x="7.5" y="2" width="5" height="10" rx="2.5"/><path d="M5 9a5 5 0 0 0 10 0m-5 5v3m-3 0h6"/></svg>
          ${uiText('אפשרויות קול')}<i class="chat-caret" aria-hidden="true"></i></summary>${voiceControls()}</details>
      </section>
      <section id="chat-evidence" class="chat-evidence" role="complementary" aria-labelledby="chat-evidence-title">
        <header class="chat-evidence-head"><h3 id="chat-evidence-title" tabindex="-1">${uiText('מקורות והפניות')}</h3>
          <button type="button" class="chat-mobile-back" data-return-chat onclick="returnToChat()">
            <span aria-hidden="true">→</span> ${uiText('חזרה לשיחה')}</button></header>
        <div id="chat-evidence-body" tabindex="-1">${chatEvidenceBody()}</div>
      </section>
    </div></div>`;
}

async function sendResearchQuestion(event) {
  event.preventDefault();
  const pid = chatPaperId, version = chatLoadVersion;
  const input = document.getElementById('research-question');
  const question = input.value.trim();
  if (!question || chatLoading || chatLoadFailed || pendingChatSends.has(pid)) return;
  captureVoiceDraft();
  stopVoice(false);
  input.disabled = true;
  const submit = event.target.querySelector('[type=submit]');
  submit.disabled = true;
  submit.textContent = uiText('מכין תשובה…');
  const pending = api('/api/chat',{paperId:pid,question,language:document.documentElement.lang});
  pendingChatSends.set(pid,pending);
  try {
    const conversation = await pending;
    if (view!=='chat' || version!==chatLoadVersion) return;
    chatConversation = conversation;
    if (!chatReader && !chatMobilePanel) {
      chatSelectedAnswer = -1;
      chatEvidenceMode = '';
    }
    voiceDraft = '';
    if (voiceMode==='conversation') speakLastAnswer();
  } catch (error) {
    if (view==='chat' && version===chatLoadVersion) toast(error.message,true);
  } finally {
    pendingChatSends.delete(pid);
    if (view==='chat' && version===chatLoadVersion) {
      const keepReading = Boolean(chatReader || chatMobilePanel);
      const position = keepReading ? chatPosition() : null;
      renderBody();
      if (keepReading) {
        restoreChatPosition(position);
      } else {
        scrollChat();
        document.getElementById('research-question')?.focus({preventScroll:true});
      }
    }
  }
}
