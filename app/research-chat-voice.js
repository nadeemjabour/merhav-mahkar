// Generated from app/research-chat-voice.ts by npm run compile.
let voiceMode = 'text';
let voiceLanguage = 'he-IL';
let voiceRecognition = null;
let voiceActive = false;
let voiceDraft = '';
let voiceStatus = '';
let voiceSession = false;
const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
const voiceModes = [
    ['text', 'טקסט'],
    ['dictation', 'הכתבה ועריכה'],
    ['conversation', 'שיחה קולית מלאה']
];
const voiceLanguages = [['he-IL', 'עברית'], ['ar-SA', 'العربية'], ['en-US', 'English']];
function voiceControls() {
    const hint = !Recognition
        ? 'הדפדפן הזה אינו תומך בהכתבה. אפשר להשתמש בטקסט או לפתוח בדפדפן Chrome/Edge.'
        : 'בהכתבה עורכים לפני שליחה. בשיחה קולית מלאה השאלה נשלחת בסיום הדיבור, התשובה מוקראת והמיקרופון חוזר להקשיב.';
    return `<section class="voice-toolbar">
    <label>${uiText('מצב שיחה')}
      <select aria-label="${uiText('מצב שיחה')}" onchange="setVoiceMode(this.value)">
        ${voiceModes.map(([mode, label]) => `<option value="${mode}" ${mode === voiceMode ? 'selected' : ''}
          ${mode === 'conversation' && (!Recognition || !canReadResearchAnswer()) ? 'disabled' : ''}>${uiText(label)}</option>`).join('')}
      </select>
    </label>
    <label>${uiText('שפה')}
      <select aria-label="${uiText('שפת קול')}" onchange="setVoiceLanguage(this.value)">
        ${voiceLanguages.map(([language, label]) => `<option value="${language}" ${language === voiceLanguage ? 'selected' : ''}>${uiText(label)}</option>`).join('')}
      </select>
    </label>
    ${action(voiceActive ? uiText('■ עצירת הכתבה') : uiText('🎙 התחלת הכתבה'), 'toggleVoice()', voiceActive ? 'danger' : '')}
    <span class="voice-status" role="status">${esc(uiText(voiceStatus || hint))}</span>
  </section>
  <p class="voice-notice">${uiText('זיהוי הדיבור מופעל דרך הדפדפן ועשוי להשתמש בשירות של יצרן הדפדפן. הפעלה דורשת הרשאת מיקרופון; הקלטת שמע אינה נשמרת באפליקציה. השיחה עונה מתוך נתוני המחקר השמורים.')}</p>`;
}
function captureVoiceDraft() {
    const input = $('#research-question');
    if (input)
        voiceDraft = input.value;
}
function setVoiceMode(mode) {
    captureVoiceDraft();
    stopVoice();
    stopSpeech(false);
    voiceMode = mode;
    voiceStatus = '';
    renderBody();
}
function setVoiceLanguage(language) {
    captureVoiceDraft();
    stopVoice();
    stopSpeech(false);
    voiceLanguage = language;
    voiceStatus = '';
    renderBody();
}
function stopVoice(cancelSession = true) {
    if (cancelSession)
        voiceSession = false;
    voiceActive = false;
    if (!voiceRecognition)
        return;
    const recognition = voiceRecognition;
    voiceRecognition = null;
    recognition.onend = recognition.onerror = recognition.onresult = recognition.onspeechend = null;
    recognition.abort();
}
function toggleVoice() {
    captureVoiceDraft();
    if (voiceActive) {
        stopVoice();
        voiceStatus = 'ההכתבה נעצרה. אפשר לערוך ולשלוח.';
        renderBody();
        return;
    }
    if (!Recognition) {
        toast(uiText('הכתבה אינה נתמכת בדפדפן זה'), true);
        return;
    }
    if (chatLoading || chatLoadFailed || pendingChatSends.has(chatPaperId))
        return;
    stopSpeech(false);
    voiceSession = voiceMode === 'conversation';
    if (voiceSession)
        prepareResearchAudio();
    const base = voiceDraft;
    let finalText = '';
    const recognition = voiceRecognition = new Recognition();
    recognition.lang = voiceLanguage;
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.onresult = event => {
        let interim = '';
        for (let index = event.resultIndex; index < event.results.length; index++) {
            const result = event.results[index];
            if (result.isFinal)
                finalText += result[0].transcript + ' ';
            else
                interim += result[0].transcript;
        }
        voiceDraft = (base + ' ' + finalText + interim).trim();
        const input = $('#research-question');
        if (input)
            input.value = voiceDraft;
    };
    recognition.onerror = event => {
        stopVoice();
        voiceStatus = event.error === 'not-allowed'
            ? 'לא ניתנה הרשאת מיקרופון. אפשר להמשיך בטקסט.'
            : uiText('ההכתבה הופסקה:') + ' ' + event.error;
        captureVoiceDraft();
        renderBody();
    };
    recognition.onspeechend = () => {
        if (voiceMode === 'conversation')
            recognition.stop();
    };
    recognition.onend = () => {
        voiceActive = false;
        voiceRecognition = null;
        captureVoiceDraft();
        if (voiceMode === 'conversation' && voiceSession && voiceDraft.trim()) {
            $('#research-chat-form')?.requestSubmit();
            return;
        }
        voiceSession = false;
        voiceStatus = 'ההכתבה הסתיימה. בדקו וערכו לפני שליחה.';
        renderBody();
    };
    try {
        recognition.start();
        voiceActive = true;
        voiceStatus = voiceSession
            ? 'מקשיב לשאלה; בסיום הדיבור היא תישלח ותוקרא תשובה. לחצו עצירה לסיום השיחה.'
            : 'מקשיב… לסיום לחצו עצירה, ערכו ולחצו שליחה.';
        renderBody();
    }
    catch (error) {
        voiceRecognition = null;
        voiceActive = voiceSession = false;
        toast(error.message, true);
    }
}
const voiceWorkspaceGo = go;
go = function (...args) {
    captureVoiceDraft();
    stopVoice();
    stopSpeech(false);
    return voiceWorkspaceGo(...args);
};
const voiceWorkspaceOpenPaper = openPaper;
openPaper = function (...args) {
    stopVoice();
    stopSpeech(false);
    return voiceWorkspaceOpenPaper(...args);
};
