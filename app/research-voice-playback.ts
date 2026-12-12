interface ResearchPlayback {
 study:string; language:string; phase:'preparing'|'speaking'; abort:AbortController;
 audio?: HTMLAudioElement | null; source?: MediaElementAudioSourceNode | null; analyser?: AnalyserNode | null;
 url?: string | null; startTimer?: number; frame?: number; energy?: number; utterance?: SpeechSynthesisUtterance;
}
interface ResearchVoicePanel {
 element:HTMLElement; sculpture:ReturnType<typeof createResearchVoiceSculpture>;
 read:HTMLButtonElement; stop:HTMLButtonElement; motion:HTMLButtonElement; status:HTMLElement;
}
let researchVoicePanel: ResearchVoicePanel | null = null;
let researchVoiceAngle = 0;
let researchSpeech: ResearchPlayback | null = null;
let researchSpeechNotice = '';
let researchAudioContext: AudioContext | null = null;
const researchSpeechUnavailable = 'לא ניתן להקריא בשפה שנבחרה. אפשר לבחור שפת קול אחרת באפשרויות הקול.';
const researchSpeechNotStarted = 'ההקראה לא התחילה. בדקו שהשמע מופעל בדפדפן ונסו שוב.';

Object.assign(window.MerhavMessages ||= {}, {
  'עוזר המחקר': ['Research assistant', 'مساعد البحث'],
  'פסל הקול': ['Voice sculpture', 'منحوتة الصوت'],
  'מוכן לשאלה': ['Ready for a question', 'جاهز لسؤال'],
  'מקשיב לשאלה': ['Listening', 'يستمع إلى السؤال'],
  'מכין הקראה…': ['Preparing playback…', 'يحضّر القراءة…'],
  'מקריא את תשובת העוזר': ['Reading the assistant’s answer', 'يقرأ إجابة المساعد'],
  'ההקראה נעצרה': ['Playback stopped', 'توقفت القراءة'],
  'ההקראה הסתיימה': ['Playback finished', 'انتهت القراءة'],
  [researchSpeechUnavailable]: [
    'The selected reading language is unavailable. Choose another voice language in Voice options.',
    'لغة القراءة المحددة غير متاحة. اختر لغة صوت أخرى من خيارات الصوت.'
  ],
  [researchSpeechNotStarted]: [
    'Reading did not start. Check that sound is enabled in the browser, then try again.',
    'لم تبدأ القراءة. تأكد من تشغيل الصوت في المتصفح ثم حاول مرة أخرى.'
  ],
  'זווית הפסל': ['Sculpture angle', 'زاوية المنحوتة'],
  'איפוס זווית': ['Reset angle', 'إعادة ضبط الزاوية'],
  'הקראת התשובה האחרונה': ['Read the last answer', 'قراءة الإجابة الأخيرة'],
  'עצירת הקראה': ['Stop reading', 'إيقاف القراءة']
});

function hasLocalResearchSpeech() {
  return document.body.hasAttribute('data-local-chat-speech');
}

function canReadResearchAnswer() {
  return hasLocalResearchSpeech() || Boolean(window.speechSynthesis && window.SpeechSynthesisUtterance);
}

function latestResearchAnswer() {
  return chatConversation.messages?.findLast(message => message.role === 'assistant' && message.text);
}

function renderResearchVoicePanel() {
  return `<section class="research-voice-panel" aria-labelledby="research-voice-title" data-voice-state="ready">
    <div class="research-voice-copy">
      <h3 id="research-voice-title">${esc(uiText('עוזר המחקר'))}</h3>
      <p class="research-voice-status"><span aria-hidden="true"></span><b role="status">${esc(uiText('מוכן לשאלה'))}</b></p>
      <div class="research-voice-actions">
        <button type="button" class="research-voice-read" disabled>${esc(uiText('הקראת התשובה האחרונה'))}</button>
        <button type="button" class="research-voice-stop" disabled>${esc(uiText('עצירת הקראה'))}</button>
      </div>
    </div>
    <div class="research-voice-art">
      <canvas data-research-voice-canvas tabindex="0" aria-label="${esc(uiText('פסל הקול'))}"></canvas>
      <div class="research-voice-controls">
        <label>${esc(uiText('זווית הפסל'))}<input type="range" min="-52" max="52" value="${researchVoiceAngle}" dir="ltr" data-voice-angle></label>
        <button type="button" data-voice-reset>${esc(uiText('איפוס זווית'))}</button>
        <button type="button" data-chat-motion>${esc(uiText(chatMotionPaused() ? 'הפעלת תנועה' : 'השהיית תנועה'))}</button>
      </div>
    </div>
  </section>`;
}

function bindResearchVoicePanel(root: HTMLElement) {
  const element = root.querySelector<HTMLElement>('.research-voice-panel');
  if (!element) return;
  const canvas = element.querySelector<HTMLCanvasElement>('[data-research-voice-canvas]')!;
  const sculpture = createResearchVoiceSculpture(canvas);
  const angle = element.querySelector<HTMLElement & {value:string | number}>('[data-voice-angle]')!;
  const read = element.querySelector<HTMLButtonElement>('.research-voice-read')!;
  const stop = element.querySelector<HTMLButtonElement>('.research-voice-stop')!;
  const motion = element.querySelector<HTMLButtonElement>('[data-chat-motion]')!;

  researchVoicePanel = {element, sculpture, read, stop, motion, status:element.querySelector<HTMLElement>('[role=status]')!};
  if (sculpture) {
    sculpture.setAngle(researchVoiceAngle);
    canvas.addEventListener('research-avatar-angle', event => {
      researchVoiceAngle = (event as CustomEvent<number>).detail;
      angle!.value = researchVoiceAngle;
    });
    angle!.addEventListener('input', () => {
      researchVoiceAngle = Number(angle!.value);
      sculpture.setAngle(researchVoiceAngle);
    });
    element.querySelector<HTMLElement>('[data-voice-reset]')!.addEventListener('click', sculpture.reset);
    motion.addEventListener('click', () => {
      chatMotionOverride = !chatMotionPaused();
      updateResearchVoicePanel();
    });
  } else {
    element.querySelector<HTMLElement>('.research-voice-art')!.hidden = true;
  }
  read.addEventListener('click', () => {
    speakLastAnswer();
    if (!stop.disabled) stop.focus({preventScroll:true});
  });
  stop.addEventListener('click', () => {
    stopSpeech();
    if (!read.disabled) read.focus({preventScroll:true});
  });
  updateResearchVoicePanel();
}

function disposeResearchVoicePanel() {
  researchVoicePanel?.sculpture?.destroy();
  researchVoicePanel = null;
}

function updateResearchVoicePanel() {
  if (!researchVoicePanel) return;
  const {element, sculpture, read, stop, motion, status} = researchVoicePanel;
  const pendingAnswer = pendingChatSends.has(chatPaperId);
  let state: 'ready'|'speaking'|'listening'|'thinking' = 'ready';
  let notice = researchSpeechNotice || 'מוכן לשאלה';
  if (researchSpeech?.phase === 'speaking') {
    state = 'speaking';
    notice = 'מקריא את תשובת העוזר';
  } else if (researchSpeech) {
    state = 'thinking';
    notice = 'מכין הקראה…';
  } else if (voiceActive) {
    state = 'listening';
    notice = 'מקשיב לשאלה';
  } else if (pendingAnswer) {
    state = 'thinking';
    notice = 'מכין תשובה…';
  }
  element.dataset.voiceState = state;
  sculpture?.setState(state);
  sculpture?.setMotion(chatMotionOverride === null ? undefined : !chatMotionOverride);
  if (state === 'speaking') sculpture?.setEnergy(researchSpeech!.energy);
  motion.textContent = uiText(chatMotionPaused() ? 'הפעלת תנועה' : 'השהיית תנועה');
  read.disabled = Boolean(researchSpeech || voiceActive || chatLoading || pendingAnswer || !latestResearchAnswer() || !canReadResearchAnswer());
  stop.disabled = !researchSpeech;
  const label = uiText(notice);
  if (status.textContent !== label) status.textContent = label;
}

function prepareResearchAudio() {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass || !hasLocalResearchSpeech()) return;
  try {
    researchAudioContext ||= new AudioContextClass();
    if (researchAudioContext.state === 'suspended') researchAudioContext.resume().catch(() => {});
  } catch {
    researchAudioContext = null;
  }
}

function releaseResearchAudio(playback: ResearchPlayback) {
  if (playback.audio) {
    playback.audio.onplaying = playback.audio.onended = playback.audio.onerror = null;
    playback.audio.pause();
    playback.audio.removeAttribute('src');
    playback.audio.load();
  }
  playback.source?.disconnect();
  playback.analyser?.disconnect();
  if (playback.url) URL.revokeObjectURL(playback.url);
  playback.audio = playback.source = playback.analyser = playback.url = null;
}

function clearResearchSpeech(playback: ResearchPlayback) {
  researchSpeech = null;
  clearTimeout(playback.startTimer);
  cancelAnimationFrame(playback.frame!);
  playback.abort.abort();
  releaseResearchAudio(playback);
  if (playback.utterance) {
    playback.utterance.onstart = playback.utterance.onboundary = playback.utterance.onend = playback.utterance.onerror = null;
    window.speechSynthesis.cancel();
  }
}

function stopSpeech(showNotice = true) {
  voiceSession = false;
  if (researchSpeech) {
    clearResearchSpeech(researchSpeech);
    if (showNotice) researchSpeechNotice = 'ההקראה נעצרה';
  }
  if (!showNotice) researchSpeechNotice = '';
  updateResearchVoicePanel();
}

function finishResearchSpeech(playback: ResearchPlayback, error = '') {
  if (researchSpeech !== playback) return;
  const resume = !error && voiceMode === 'conversation' && voiceSession && view === 'chat' && chatPaperId === playback.study;
  clearResearchSpeech(playback);
  researchSpeechNotice = error || 'ההקראה הסתיימה';
  if (error) voiceSession = false;
  updateResearchVoicePanel();
  if (resume) {
    voiceDraft = '';
    const input = document.querySelector<HTMLTextAreaElement>('#research-question');
    if (input) input.value = '';
    toggleVoice();
  }
}

function startResearchSpeech(playback: ResearchPlayback) {
  if (researchSpeech !== playback) return;
  clearTimeout(playback.startTimer);
  playback.phase = 'speaking';
  updateResearchVoicePanel();
}

function trackResearchSpeechEnergy(playback: ResearchPlayback) {
  const samples = new Uint8Array(playback.analyser!.fftSize);
  function sample() {
    if (researchSpeech !== playback) return;
    playback.analyser!.getByteTimeDomainData(samples);
    let squares = 0;
    for (const value of samples) squares += ((value - 128) / 128) ** 2;
    const level = Math.min(1, Math.sqrt(squares / samples.length) * 5.2);
    playback.energy = (playback.energy || 0) * 0.64 + level * 0.36;
    researchVoicePanel?.sculpture?.setEnergy(playback.energy);
    playback.frame = requestAnimationFrame(sample);
  }
  sample();
}

async function playLocalResearchSpeech(playback: ResearchPlayback, date: string) {
  const response = await fetch('/api/chat/speech', {
    method:'POST',
    headers:{'content-type':'application/json'},
    body:JSON.stringify({paperId:playback.study, date, language:playback.language}),
    signal:playback.abort.signal
  });
  if (!response.ok) throw new Error('Local voice unavailable');
  const wav = await response.blob();
  if (researchSpeech !== playback) return;
  playback.url = URL.createObjectURL(wav);
  const audio = playback.audio = new Audio(playback.url);
  if (researchAudioContext?.state === 'running') {
    playback.analyser = researchAudioContext.createAnalyser();
    playback.analyser.fftSize = 256;
    playback.source = researchAudioContext.createMediaElementSource(audio);
    playback.source.connect(playback.analyser).connect(researchAudioContext.destination);
  }
  audio.onplaying = () => {
    if (researchSpeech !== playback || playback.phase === 'speaking') return;
    startResearchSpeech(playback);
    if (playback.analyser) trackResearchSpeechEnergy(playback);
  };
  audio.onended = () => finishResearchSpeech(playback);
  await audio.play();
  if (researchSpeech === playback) audio.onerror = () => finishResearchSpeech(playback, researchSpeechUnavailable);
}

function playBrowserResearchSpeech(playback: ResearchPlayback, message: ChatMessage) {
  if (!window.speechSynthesis || !window.SpeechSynthesisUtterance) {
    return finishResearchSpeech(playback, researchSpeechUnavailable);
  }
  const utterance = playback.utterance = new SpeechSynthesisUtterance(message.text);
  utterance.lang = playback.language;
  const language = playback.language.slice(0,2);
  const voices = window.speechSynthesis.getVoices().filter(voice => voice.lang.toLowerCase().startsWith(language));
  const voice = voices.find(voice => voice.localService) || voices[0];
  if (voice) utterance.voice = voice;
  utterance.onstart = () => startResearchSpeech(playback);
  utterance.onboundary = () => {
    if (researchSpeech !== playback || playback.phase !== 'speaking') return;
    playback.energy = 0.78;
    researchVoicePanel?.sculpture?.setEnergy(playback.energy);
    cancelAnimationFrame(playback.frame!);
    function decay() {
      if (researchSpeech !== playback) return;
      playback.energy! *= 0.88;
      researchVoicePanel?.sculpture?.setEnergy(playback.energy);
      if (playback.energy! > 0.025) playback.frame = requestAnimationFrame(decay);
    }
    playback.frame = requestAnimationFrame(decay);
  };
  utterance.onend = () => finishResearchSpeech(playback, playback.phase === 'speaking' ? '' : researchSpeechNotStarted);
  utterance.onerror = () => finishResearchSpeech(playback, researchSpeechUnavailable);
  window.speechSynthesis.speak(utterance);
}

async function speakLastAnswer() {
  const message = latestResearchAnswer();
  if (view !== 'chat' || !message || researchSpeech || voiceActive || !canReadResearchAnswer()) return;
  researchSpeechNotice = '';
  const playback:ResearchPlayback = researchSpeech = {
    study:chatPaperId, language:voiceLanguage, phase:'preparing', abort:new AbortController()
  };
  playback.startTimer = setTimeout(() => finishResearchSpeech(playback, researchSpeechNotStarted), 20000);
  updateResearchVoicePanel();
  if (hasLocalResearchSpeech() && message.date) {
    prepareResearchAudio();
    try {
      await playLocalResearchSpeech(playback, message.date);
      return;
    } catch {
      if (researchSpeech !== playback) return;
      releaseResearchAudio(playback);
      playback.phase = 'preparing';
    }
  }
  try {
    playBrowserResearchSpeech(playback, message);
  } catch {
    finishResearchSpeech(playback, researchSpeechUnavailable);
  }
}
