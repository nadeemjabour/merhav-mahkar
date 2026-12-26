// Generated from app/research-chat-ui.ts by npm run compile.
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
const chatAssistantRequests = {
    readTasks: 'הצג את המשימות הפתוחות במחקר לפי עדיפות ותאריך יעד.',
    planTasks: 'קרא מה חסר במחקר, הצע שלוש משימות מעשיות ובדוק אילו כבר קיימות. אחרי שאבחר, צור את המשימות שבחרתי.',
    summary: 'סכם את המחקר לפי החומר השמור. ציין מה הושלם, מה חסר ועל מה מבוסס הסיכום.',
    draft: 'כתוב טיוטת מבוא לפי התוכן השמור במחקר. סמן מידע חסר ושמור את הטיוטה בפרק חדש.'
};
Object.assign(window.MerhavMessages ||= {}, {
    'בפתיחת ChatGPT מזהה המחקר ייכלל בקישור. אם תופיע טיוטה, לחצו על שליחה. לבקשה מותאמת או אם השיחה ריקה, העתיקו את הבקשה והדביקו אותה בשיחה.': ['The ChatGPT link includes the study ID. Send the prompt if it appears as a draft. For a custom request or a blank chat, copy and paste the request.', 'يتضمن رابط ChatGPT معرّف البحث. إذا ظهرت مسودة، اضغط على إرسال. للطلبات الخاصة أو إذا كانت المحادثة فارغة، انسخ الطلب والصقه.'],
    'עבודה עם ChatGPT או Claude': ['Work with ChatGPT or Claude', 'العمل مع ChatGPT أو Claude'],
    'שיחה על המחקר': ['Chat about this study', 'محادثة عن هذا البحث'],
    'בחרו מחקר כדי להמשיך עם העוזר.': ['Choose a study to continue with the assistant.', 'اختر بحثًا للمتابعة مع المساعد.'],
    'העתיקו את הבקשה והדביקו אותה בשיחה עם מרחב המחקר המחובר. מזהה המחקר יצורף לבקשה.': ['Copy the request and paste it into a chat with Research Workspace connected. The study ID is included.', 'انسخ الطلب وألصقه في محادثة متصلة بمساحة البحث. يُرفق معرّف البحث بالطلب.'],
    'הבקשה לעוזר': ['Request for the assistant', 'الطلب للمساعد'],
    'הצגת משימות': ['View tasks', 'عرض المهام'],
    'תכנון ויצירת משימות': ['Plan and create tasks', 'تخطيط المهام وإنشاؤها'],
    'סיכום המחקר': ['Summarize the study', 'تلخيص البحث'],
    'כתיבת טיוטה': ['Write a draft', 'كتابة مسودة'],
    'העתקת הבקשה': ['Copy request', 'نسخ الطلب'],
    'הבקשה הועתקה. אפשר להדביק אותה בשיחה.': ['Request copied. Paste it into the chat.', 'نُسخ الطلب. يمكنك لصقه في المحادثة.'],
    'סמנו והעתיקו את הטקסט לשיחה.': ['Select and copy the text into the chat.', 'حدّد النص وانسخه إلى المحادثة.'],
    'השתמש בחיבור Research Workspace. הקריאה והפעולות בבקשה זו מתייחסות רק למחקר עם המזהה הבא. אם הוא אינו זמין, עצור.': ['Use the Research Workspace connector. Read and act only on the study with the following ID for this request. If it is unavailable, stop.', 'استخدم اتصال Research Workspace. اقتصر في القراءة والتنفيذ على البحث ذي المعرّف التالي. إذا لم يكن متاحًا فتوقّف.'],
    [chatAssistantRequests.readTasks]: ['List the open tasks for this study by priority and due date.', 'اعرض مهام هذا البحث المفتوحة حسب الأولوية وتاريخ الاستحقاق.'],
    [chatAssistantRequests.planTasks]: ['Read what remains in the study, propose three practical tasks, and check for existing tasks. Once I choose, create the selected tasks.', 'اقرأ ما تبقّى من البحث واقترح ثلاث مهام عملية وتحقّق من المهام القائمة. بعد أن أختار، أنشئ المهام التي اخترتها.'],
    [chatAssistantRequests.summary]: ['Summarize the saved material. Explain what is complete, what is missing, and what supports the summary.', 'لخّص المواد المحفوظة في البحث ووضّح ما اكتمل وما ينقص وما يستند إليه الملخّص.'],
    [chatAssistantRequests.draft]: ['Write a draft introduction using the material saved in this study. Flag missing information and save the draft as a new chapter.', 'اكتب مسودة مقدمة استنادًا إلى المواد المحفوظة في البحث. حدّد المعلومات الناقصة واحفظ المسودة في فصل جديد.'],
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
const studyChatDrafts = new Map();
function currentChatStudy() {
    return paperId || activeStudyId;
}
function resetChatReader() {
    chatReader = chatReaderOrigin = chatMobileOrigin = null;
    chatMobilePanel = '';
}
async function openResearchChat(pid = currentChatStudy()) {
    if (!rememberWorkspaceStudy(pid))
        return;
    if (voiceDraft)
        studyChatDrafts.set(chatPaperId, voiceDraft);
    else
        studyChatDrafts.delete(chatPaperId);
    const version = ++chatLoadVersion;
    stopVoice();
    stopSpeech(false);
    voiceDraft = studyChatDrafts.get(pid) || '';
    chatPaperId = pid;
    chatLibraryExpanded = false;
    chatEvidenceMode = '';
    chatSelectedAnswer = -1;
    resetChatReader();
    chatConversation = { messages: [] };
    chatLoading = true;
    chatLoadFailed = false;
    view = 'chat';
    paperId = '';
    render();
    history.replaceState(null, '', '#chat' + (pid ? '/' + encodeURIComponent(pid) : ''));
    window.scrollTo({ top: 0, behavior: 'instant' });
    try {
        if (pendingChatSends.has(pid))
            await pendingChatSends.get(pid).catch(() => { });
        const conversation = await api(('/api/chat?paperId=' + encodeURIComponent(pid)));
        if (version !== chatLoadVersion || view !== 'chat')
            return;
        chatConversation = conversation;
    }
    catch (error) {
        if (version !== chatLoadVersion || view !== 'chat')
            return;
        chatLoadFailed = true;
        toast(error.message, true);
    }
    finally {
        if (version === chatLoadVersion && view === 'chat') {
            chatLoading = false;
            renderBody();
            scrollChat();
        }
    }
}
function chatSources() {
    const chapterIds = new Set(S.chapters.filter(c => c.paperId === chatPaperId).map(c => c.id));
    return S.sources.filter(source => !source.sensitive && (!chatPaperId || source.paperId === chatPaperId ||
        source.paperIds?.includes(chatPaperId) || chapterIds.has(source.chapterId)));
}
function answerIndex() {
    if (chatSelectedAnswer >= 0)
        return chatSelectedAnswer;
    return chatConversation.messages.findLastIndex(message => message.role === 'assistant');
}
function chatMessage(message, index) {
    const assistant = message.role === 'assistant';
    const links = message.links || [];
    const citations = links.slice(0, 3).map((link, ref) => chatRecord(link)
        ? `<button type="button" class="chat-citation" data-answer="${index}" data-id="${ref}" onclick="readChatCitation(this)">
        <span aria-hidden="true">${ref + 1}</span><bdi>${esc(link.label || uiText(chatKinds[link.kind]))}</bdi></button>`
        : '').join('');
    return `<article class="conversation-message" data-speaker="${assistant ? 'assistant' : 'user'}">
    <div class="conversation-byline">${assistant ? `<span class="chat-speaker-icon">${workspaceIcon('chat')}</span>` : ''}${uiText(assistant ? 'סביבת המחקר' : 'השאלה שלך')}</div>
    <div class="conversation-text" dir="auto">${esc(message.text)}</div>
    ${assistant && links.length ? `<div class="chat-citations">${citations}
      <button type="button" class="answer-records" data-answer="${index}" aria-controls="chat-evidence-body"
        aria-pressed="${index === answerIndex()}" onclick="inspectChatAnswer(this)">
        ${uiText('הפניות לתשובה')} · ${links.length}</button></div>` : ''}
  </article>`;
}
const chatKinds = { paper: 'מחקר', chapter: 'פרק', task: 'משימה', file: 'קובץ', source: 'מקור' };
function chatRecord(link) {
    if (!link)
        return null;
    if (link.kind === 'source')
        return chatSources().find(item => String(item.id) === String(link.id));
    const collection = { paper: S.papers, task: S.tasks, chapter: S.chapters, file: S.files }[link.kind];
    const id = link.kind === 'paper' ? link.paperId : link.id;
    return collection?.find(item => String(item.id) === String(id) && !item.sensitive &&
        (!chatPaperId || (link.kind === 'paper' ? item.id : item.paperId) === chatPaperId));
}
function chatSourceRow(kind, id, title, credit, reference = false) {
    return `<button type="button" class="chat-record" data-chat-kind="${reference ? 'reference' : 'library'}" data-id="${esc(id)}"
    onclick="${reference ? 'readChatReference(this)' : 'readChatLibraryItem(this)'}">
    <span class="record-glyph">${reference ? Number(id) + 1 : workspaceIcon(({ source: 'sources', paper: 'papers', file: 'files', chapter: 'writing', task: 'tasks' })[kind] || 'sources')}</span>
    <span class="chat-record-copy"><b dir="auto">${esc(title)}</b>${credit ? `<small dir="auto">${esc(credit)}</small>` : ''}</span>
    <i class="chat-forward" aria-hidden="true"></i></button>`;
}
function chatEvidenceBody() {
    const item = chatRecord(chatReader);
    if (chatReader && item) {
        let preview;
        if (chatReader.kind === 'source')
            preview = sourceDetail(item);
        else {
            const note = { paper: item.topic, chapter: item.content, task: item.description || item.notes, file: item.category }[chatReader.kind];
            preview = `<h3 dir="auto">${esc(item.title || item.name)}</h3>
        ${item.status ? `<p>${esc(uiText(item.status))}</p>` : ''}
        ${note ? `<div class="conversation-text" dir="auto">${esc(note)}</div>` : ''}
        <button type="button" onclick="openChatSource(chatReader)">${uiText('פתיחת הרשומה')}</button>`;
        }
        const direct = chatMobilePanel === 'detail' && chatReaderOrigin?.kind === 'citation';
        return `<article class="chat-reader"><header class="chat-reader-header">
      <button type="button" class="chat-reader-back" onclick="closeChatReader()"><span aria-hidden="true">→</span>
        ${uiText(direct ? 'חזרה לשיחה' : 'חזרה למקורות')}</button></header>${preview}</article>`;
    }
    const index = answerIndex();
    const links = chatConversation.messages[index]?.links || [];
    const sources = chatSources();
    const mode = chatEvidenceMode || (index < 0 ? 'library' : 'references');
    const visibleSources = chatLibraryExpanded ? sources : sources.slice(0, chatLibraryPreviewSize);
    const choices = [['references', 'הפניות לתשובה', links.length], ['library', 'ספריית המקורות', sources.length]];
    return `<nav class="chat-rail-modes" aria-label="${uiText('מקורות והפניות')}">
    ${choices.map(([id, label, count]) => `<button type="button" data-chat-mode="${id}" aria-pressed="${mode === id}"
      onclick="selectChatEvidenceMode(this)">${uiText(label)} <small>${count}</small></button>`).join('')}</nav>
    ${mode === 'references' ? `<section class="chat-evidence-block">
      ${links.length ? links.map((link, i) => chatRecord(link)
        ? chatSourceRow(link.kind, i, link.label, uiText(chatKinds[link.kind]), true)
        : `<p class="chat-unavailable">${esc(link.label)} · ${uiText('הרשומה אינה זמינה')}</p>`).join('')
        : `<p>${uiText(index < 0 ? 'ההפניות יופיעו כאן אחרי תשובה שמקשרת לרשומות.' : 'לתשובה זו אין הפניות שמורות.')}</p>`}
    </section>` : `<section class="chat-evidence-block chat-library-block">
      <div id="chat-library-list">${visibleSources.map(source => chatSourceRow('source', source.id, source.title || source.bibliography || uiText('מקור ללא כותרת'), sourceCredit(source))).join('') ||
        `<p>${uiText('טרם שויכו מקורות.')}</p>`}</div>
      ${sources.length > chatLibraryPreviewSize ? `<button class="chat-library-more" type="button" aria-controls="chat-library-list"
        aria-expanded="${chatLibraryExpanded}" onclick="toggleChatLibrary()">${uiText(chatLibraryExpanded ? 'הצגת פחות מקורות' : 'הצגת כל המקורות')}<i class="chat-caret" aria-hidden="true"></i></button>` : ''}
    </section>`}`;
}
function syncChatAnswer() {
    document.querySelectorAll('.answer-records').forEach(button => {
        button.setAttribute('aria-pressed', String(Number(button.dataset.answer) === answerIndex()));
    });
}
function refreshChatEvidence(readerFocus = false, top = 0) {
    const body = document.getElementById('chat-evidence-body');
    if (!body)
        return;
    body.innerHTML = chatEvidenceBody();
    body.scrollTop = top;
    if (readerFocus) {
        const target = body.querySelector('.chat-reader h3') || body;
        target.tabIndex = -1;
        target.focus({ preventScroll: true });
    }
}
function selectChatEvidenceMode(button) {
    chatEvidenceMode = button.dataset.chatMode;
    refreshChatEvidence();
    document.querySelector(`[data-chat-mode="${chatEvidenceMode}"]`)?.focus({ preventScroll: true });
}
function toggleChatLibrary() {
    chatLibraryExpanded = !chatLibraryExpanded;
    refreshChatEvidence();
    document.querySelector('.chat-library-more')?.focus({ preventScroll: true });
}
function chatIsStacked(root = document.querySelector('.conversation-workspace')) {
    const layout = root?.querySelector('.research-chat-layout');
    return layout && getComputedStyle(layout).getPropertyValue('--chat-flow').trim() === 'stacked';
}
function chatPosition(trigger) {
    return { trigger, page: window.scrollY, log: $('#research-messages')?.scrollTop || 0 };
}
function restoreChatPosition(position) {
    if (!position)
        return;
    const log = $('#research-messages');
    if (log)
        log.scrollTop = position.log;
    window.scrollTo({ top: position.page, behavior: 'instant' });
}
function setChatMobilePanel(panel, trigger) {
    if (!chatIsStacked())
        return;
    chatMobileOrigin ||= chatPosition(trigger);
    chatMobilePanel = panel;
    const root = document.querySelector('.conversation-workspace');
    root.dataset.mobilePanel = panel;
    root.querySelector('[data-open-chat-sources]')?.setAttribute('aria-expanded', 'true');
    if (window.scrollY)
        window.scrollTo({ top: 0, behavior: 'instant' });
}
function restoreChatFocus(trigger, root) {
    let target = trigger?.isConnected ? trigger : null;
    if (!target && trigger?.dataset.answer != null) {
        const selector = trigger.matches('.chat-citation') ? '.chat-citation' : '.answer-records';
        target = [...(root?.querySelectorAll(selector) || [])].find(button => button.dataset.answer === trigger.dataset.answer && button.dataset.id === trigger.dataset.id);
    }
    (target || root?.querySelector('[data-open-chat-sources]'))?.focus({ preventScroll: true });
}
function returnToChat(focus = true) {
    const origin = chatMobileOrigin;
    resetChatReader();
    const root = document.querySelector('.conversation-workspace');
    root?.removeAttribute('data-mobile-panel');
    root?.querySelector('[data-open-chat-sources]')?.setAttribute('aria-expanded', 'false');
    refreshChatEvidence();
    if (focus && origin) {
        restoreChatFocus(origin.trigger, root);
    }
    restoreChatPosition(origin);
}
function openChatSources(button) {
    chatReader = chatReaderOrigin = null;
    setChatMobilePanel('sources', button);
    refreshChatEvidence();
    document.querySelector('#chat-evidence-title')?.focus({ preventScroll: true });
}
function inspectChatAnswer(button) {
    chatSelectedAnswer = Number(button.dataset.answer);
    chatEvidenceMode = 'references';
    syncChatAnswer();
    openChatSources(button);
}
function openChatReader(button, link, kind) {
    if (!chatRecord(link))
        return;
    const position = chatPosition(button);
    chatReader = link;
    chatReaderOrigin = {
        kind, id: button.dataset.id, trigger: button, evidence: $('#chat-evidence-body')?.scrollTop || 0, position
    };
    setChatMobilePanel('detail', button);
    refreshChatEvidence(true);
    if (!chatMobilePanel)
        restoreChatPosition(position);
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
    openChatReader(button, { kind: 'source', id: button.dataset.id }, 'library');
}
function closeChatReader() {
    const origin = chatReaderOrigin;
    if (chatMobilePanel === 'detail' && origin?.kind === 'citation')
        return returnToChat();
    chatReader = chatReaderOrigin = null;
    if (chatMobilePanel) {
        chatMobilePanel = 'sources';
        document.querySelector('.conversation-workspace').dataset.mobilePanel = 'sources';
    }
    refreshChatEvidence(false, origin?.evidence || 0);
    const row = [...document.querySelectorAll('.chat-record')].find(item => item.dataset.chatKind === origin?.kind && item.dataset.id === origin?.id);
    restoreChatFocus(row || origin?.trigger, document.querySelector('.conversation-workspace'));
    restoreChatPosition(origin?.position);
}
function chatMotionPaused() {
    return chatMotionOverride ?? chatMotionPreference.matches;
}
chatMotionPreference.addEventListener('change', () => {
    chatMotionOverride = null;
    updateResearchVoicePanel();
});
function handleChatEscape(event) {
    if (event.key !== 'Escape')
        return;
    if (chatReader)
        closeChatReader();
    else if (chatMobilePanel)
        returnToChat();
    else
        return;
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
    <div class="conversation-prompts">${suggestions.map(([icon, key]) => {
        const question = uiText(key);
        return `<button type="button" data-question="${esc(question)}" onclick="askResearchShortcut(this.dataset.question)">
        <span class="chat-prompt-icon">${workspaceIcon(icon)}</span><span>${esc(question)}</span><i class="chat-forward" aria-hidden="true"></i></button>`;
    }).join('')}</div></section>`;
}
function chatPaperLabel(paper) {
    return paper ? [paper.code, paper.title].filter(Boolean).join(' · ') : uiText('כל המאמרים');
}
function chatAssistantPrompt(paper, request) {
    if (!paper?.id || !request.trim())
        return '';
    return [uiText('השתמש בחיבור Research Workspace. הקריאה והפעולות בבקשה זו מתייחסות רק למחקר עם המזהה הבא. אם הוא אינו זמין, עצור.'),
        JSON.stringify({ research_project_id: paper.id }), '', request.trim()].join('\n');
}
function requestsChatWriting(question) {
    const start = question.trim().toLowerCase().replace(/^(?:בבקשה|please|من فضلك)[,\s]+/u, '');
    if (/^(?:תכתוב|תכתבי|כתוב|כתבי|תנסח|תנסחי|נסח|נסחי|שמור|שמרי|תשמור|תשמרי|write\b|draft\b|save\b|اكتب|احفظ)/u.test(start))
        return true;
    if (/^(?:תפתח|תפתחי|פתח|פתחי)\s/u.test(start) && /משימ(?:ה|ות)\s+(?:חדש|בשם)/u.test(start))
        return true;
    return /^(?:צור|צרי|תיצור|תיצרי|הוסף|הוסיפי|תוסיף|תוסיפי|עדכן|עדכני|תעדכן|תעדכני|תעשה|תעשי|סמן|סמני|תסמן|תסמני|create\b|add\b|update\b|complete\b|mark\b|أنشئ|أضف|حدّث|أكمل)/u.test(start)
        && /משימ|מטלה|task|مهم|مهام/u.test(start);
}
function openChatAssistant(request = '') {
    const paper = S.papers.find(item => item.id === chatPaperId);
    if (!paper) {
        toast(uiText('בחרו מחקר כדי להמשיך עם העוזר.'));
        document.getElementById('chat-study')?.focus();
        return;
    }
    const modal = document.getElementById('modal');
    const requestLabels = { readTasks: 'הצגת משימות', planTasks: 'תכנון ויצירת משימות', summary: 'סיכום המחקר', draft: 'כתיבת טיוטה' };
    const primaryChat = ['merhav-mahkar-wine.vercel.app', 'merhav-mahkar-nadeem-725f.vercel.app'].includes(location.hostname) && /^[a-zA-Z0-9_-]{1,128}$/.test(paper.id);
    const handoffHint = primaryChat ? 'בפתיחת ChatGPT מזהה המחקר ייכלל בקישור. אם תופיע טיוטה, לחצו על שליחה. לבקשה מותאמת או אם השיחה ריקה, העתיקו את הבקשה והדביקו אותה בשיחה.' : 'העתיקו את הבקשה והדביקו אותה בשיחה עם מרחב המחקר המחובר. מזהה המחקר יצורף לבקשה.';
    modal.innerHTML = `<section class="chat-assistant-handoff">
    <h2>${esc(uiText('עבודה עם ChatGPT או Claude'))}</h2>
    <strong dir="auto">${esc(chatPaperLabel(paper))}</strong>
    <p>${esc(uiText(handoffHint))}</p>
    <div class="chat-handoff-options">${Object.entries(requestLabels).map(([key, label]) => `<button type="button" data-request="${key}">${esc(uiText(label))}</button>`).join('')}</div>
    <label class="field">${esc(uiText('הבקשה לעוזר'))}
      <textarea data-request-body dir="auto" rows="3">${esc(request || uiText(chatAssistantRequests.readTasks))}</textarea>
    </label>
    <label class="field" data-manual-copy hidden>${esc(uiText('סמנו והעתיקו את הטקסט לשיחה.'))}
      <textarea readonly dir="auto" rows="5"></textarea></label>
    <div class="chat-handoff-options"><button class="primary" type="button" data-copy-request>${esc(uiText('העתקת הבקשה'))}</button>
      ${primaryChat ? '<button type="button" data-open-primary-gpt>ChatGPT ↗</button>' : '<a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">ChatGPT ↗</a>'}
      <a href="https://claude.ai/new" target="_blank" rel="noopener noreferrer">Claude ↗</a></div>
    <p role="status" aria-live="polite" data-copy-status></p>
    <button type="button" data-close-handoff>${esc(uiText('חזרה לשיחה'))}</button></section>`;
    const input = modal.querySelector('[data-request-body]');
    const copy = modal.querySelector('[data-copy-request]');
    const status = modal.querySelector('[data-copy-status]');
    const manual = modal.querySelector('[data-manual-copy]');
    if (primaryChat) {
        const launch = modal.querySelector('[data-open-primary-gpt]');
        launch.onclick = () => {
            if (view !== 'chat' || chatPaperId !== paper.id || !S.papers.some(item => item.id === paper.id))
                return modal.close();
            const url = new URL('https://chatgpt.com/');
            const action = input.value.trim() === uiText(chatAssistantRequests.readTasks) ? 'list_research_tasks (open tasks)' : 'get_research_context (overview)';
            const language = document.documentElement.lang === 'ar' ? 'Arabic' : document.documentElement.lang === 'en' ? 'English' : 'Hebrew';
            url.searchParams.set('q', `@Research Workspace Use only the primary Research Workspace MCP (merhav-mahkar-wine.vercel.app), never Test. Run ${action} for research_project_id="${paper.id}" only. Read only. If unavailable, stop. Summarize in ${language}.`);
            window.open(url.href, '_blank', 'noopener,noreferrer');
        };
    }
    input.oninput = () => {
        copy.disabled = !input.value.trim();
        status.textContent = '';
        manual.hidden = true;
    };
    modal.querySelectorAll('[data-request]').forEach(button => {
        button.onclick = () => {
            input.value = uiText(chatAssistantRequests[button.dataset.request]);
            input.oninput();
            input.focus();
        };
    });
    copy.onclick = async () => {
        if (view !== 'chat' || chatPaperId !== paper.id || !S.papers.some(item => item.id === paper.id))
            return modal.close();
        const prompt = chatAssistantPrompt(paper, input.value);
        if (!prompt)
            return;
        try {
            await navigator.clipboard.writeText(prompt);
            status.textContent = uiText('הבקשה הועתקה. אפשר להדביק אותה בשיחה.');
        }
        catch {
            manual.hidden = false;
            const area = manual.querySelector('textarea');
            area.value = prompt;
            area.select();
        }
    };
    modal.querySelector('[data-close-handoff]').onclick = () => modal.close();
    if (!modal.open)
        modal.showModal();
}
function researchChat() {
    const selectedPaper = chatPaperLabel(S.papers.find(paper => paper.id === chatPaperId));
    const pending = pendingChatSends.has(chatPaperId);
    const disabled = chatLoading || chatLoadFailed || pending;
    const messages = chatConversation.messages;
    let log;
    if (chatLoading)
        log = `<p class="chat-status">${uiText('טעינת השיחה…')}</p>`;
    else if (chatLoadFailed)
        log = `<div class="chat-status"><p>${uiText('לא ניתן לטעון את השיחה.')}</p>
    <button type="button" onclick="openResearchChat(chatPaperId)">${uiText('טעינה מחדש')}</button></div>`;
    else
        log = messages.length ? messages.map(chatMessage).join('') : chatWelcome();
    return `<div class="conversation-workspace" onkeydown="handleChatEscape(event)" ${chatMobilePanel ? `data-mobile-panel="${chatMobilePanel}"` : ''}>
    <header class="conversation-title"><h2>${uiText('שיחה על המחקרים')}</h2></header>
    <section class="conversation-study active-study" aria-label="${uiText('המחקר הפעיל')}">
      <label for="chat-study"><span>${uiText('המחקר הפעיל')}</span>
        <select id="chat-study" title="${esc(selectedPaper)}" onchange="openResearchChat(this.value)">
          <option value="">${uiText('כל המאמרים')}</option>
          ${S.papers.map(p => `<option value="${esc(p.id)}" ${p.id === chatPaperId ? 'selected' : ''}>${esc(chatPaperLabel(p))}</option>`).join('')}
        </select></label>
      <button type="button" class="chat-study-assistant" onclick="openChatAssistant(document.getElementById('research-question')?.value.trim())">${esc(uiText('עבודה עם ChatGPT או Claude'))}</button>
    </section>
    ${renderResearchVoicePanel()}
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
              placeholder="${esc(uiText('כתיבת שאלה על המחקר…'))}" ${disabled ? 'disabled' : ''}>${esc(voiceDraft)}</textarea>
            <button class="primary chat-send" type="submit" ${disabled ? 'disabled' : ''}>${uiText(pending ? 'מכין תשובה…' : 'שליחה')}
              <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.7" width="17" height="17" aria-hidden="true"><path d="m3 9 13-5-5 13-2.3-5.7L3 9Zm5.7 2.3L16 4"/></svg></button>
          </div>
        </form>
        <details class="chat-voice" ${chatVoiceOpen ? 'open' : ''} ontoggle="chatVoiceOpen=this.open"><summary>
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
    if (!question || chatLoading || chatLoadFailed || pendingChatSends.has(pid))
        return;
    captureVoiceDraft();
    stopVoice(false);
    if (researchSpeech)
        stopSpeech(false);
    if (requestsChatWriting(question))
        return openChatAssistant(question);
    input.disabled = true;
    const submit = event.target.querySelector('[type=submit]');
    submit.disabled = true;
    submit.textContent = uiText('מכין תשובה…');
    const pending = api('/api/chat', { paperId: pid, question, language: document.documentElement.lang });
    pendingChatSends.set(pid, pending);
    updateResearchVoicePanel();
    try {
        const conversation = await pending;
        if (studyChatDrafts.get(pid)?.trim() === question)
            studyChatDrafts.delete(pid);
        if (chatPaperId === pid && voiceDraft.trim() === question)
            voiceDraft = '';
        if (view !== 'chat' || version !== chatLoadVersion)
            return;
        chatConversation = conversation;
        if (!chatReader && !chatMobilePanel) {
            chatSelectedAnswer = -1;
            chatEvidenceMode = '';
        }
        voiceDraft = '';
        if (voiceMode === 'conversation' && voiceSession)
            speakLastAnswer();
    }
    catch (error) {
        if (view === 'chat' && version === chatLoadVersion)
            toast(error.message, true);
    }
    finally {
        pendingChatSends.delete(pid);
        if (view === 'chat' && version === chatLoadVersion) {
            const keepReading = Boolean(chatReader || chatMobilePanel);
            const position = keepReading ? chatPosition() : null;
            renderBody();
            if (keepReading) {
                restoreChatPosition(position);
            }
            else {
                scrollChat();
                document.getElementById('research-question')?.focus({ preventScroll: true });
            }
        }
    }
}
