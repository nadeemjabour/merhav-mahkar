// Generated from server/auth-page.mts by npm run compile.
import { atlasMark, atlasOrbits, atlasStyle, atlasVisual, startAtlas } from './atlas-login.mjs';
import { mountEntranceTitle } from './entrance-particles.mjs';
import { entranceMarkup, startEntrance } from './research-entrance.mjs';
import { fieldDiagram } from './auth-art.mjs';
import { authStyle } from './auth-style.mjs';
import { loginCosmos } from './login-cosmos.mjs';
import { loginBackgroundMarkup, loginBackgroundStyle } from './login-background.mjs';
import { forgotPath, resetPath } from './password-recovery.mjs';
export const escapeHtml = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
})[c]);
const copy = {
    he: {
        linkMethod: 'דרך הכניסה',
        linkMode: 'קישור למייל',
        passwordMode: 'סיסמה',
        linkSend: 'שלחו לי קישור כניסה',
        linkSent: 'אם יש חשבון בכתובת הזו, יישלח אליה קישור חד־פעמי. פתחו אותו בדפדפן הזה בתוך 15 דקות.',
        linkRate: 'מגבלת שליחת המיילים הושגה. אם כבר קיבלתם קישור כניסה, פתחו אותו באותו דפדפן. אחרת נסו שוב מאוחר יותר.',
        linkService: 'לא ניתן לשלוח קישור כרגע. נסו שוב מאוחר יותר.',
        linkInvalid: 'הקישור אינו זמין. בקשו קישור חדש ופתחו אותו באותו דפדפן ובאותו פרופיל.',
        googleIntro: 'המשיכו עם חשבון Google שאושר לגישה למרחב המחקר שלכם.',
        google: 'כניסה עם Google',
        or: 'או',
        showPassword: 'הצגת הסיסמה',
        hidePassword: 'הסתרת הסיסמה',
        googleUnavailable: 'החיבור ל־Google ממתין להפעלה בידי בעל המרחב.',
        googleFailed: 'הכניסה עם Google לא הושלמה. נסו שוב.',
        googleCancelled: 'הכניסה עם Google בוטלה. אפשר לנסות שוב.',
        playFilm: 'צפייה בסרטון היכרות',
        skipFilm: 'חזרה לכניסה',
        title: 'כניסה למרחב המחקר',
        brand: 'מרחב המחקר',
        signIn: 'כניסה',
        signUp: 'יצירת חשבון',
        forgot: 'שכחתם את הסיסמה?',
        recoveryTitle: 'איפוס סיסמה',
        recoveryHint: 'הזינו את כתובת הדוא״ל של החשבון. את הקישור שתקבלו יש לפתוח בדפדפן הזה.',
        sendReset: 'שליחת קישור לאיפוס',
        checkInbox: 'בדקו את הדוא״ל',
        recoverySent: 'אם קיים חשבון בכתובת הזו, יישלח אליה קישור לאיפוס. פתחו את ההודעה האחרונה בדפדפן הזה. כדאי לבדוק גם בתיקיית הספאם.',
        newPassword: 'סיסמה חדשה',
        confirmPassword: 'הקלידו שוב את הסיסמה',
        recoveryHintNew: 'בחרו סיסמה חדשה עם לפחות 8 תווים. לאחר השמירה תוכלו להיכנס איתה לחשבון.',
        savePassword: 'שמירת הסיסמה',
        recoveryMismatch: 'הסיסמאות אינן זהות. הקלידו שוב את הסיסמה.',
        recoveryLength: 'הסיסמה ארוכה מדי. נסו סיסמה קצרה יותר.',
        recoveryExpired: 'הקישור לא זמין',
        recoveryInvalid: 'ייתכן שתוקף הקישור פג או שהוא נפתח בדפדפן אחר. בקשו קישור חדש ופתחו אותו באותו דפדפן.',
        recoveryWeak: 'בחרו סיסמה חזקה יותר ששונה מהקודמת. כדי לנסות שוב, בקשו קישור חדש.',
        recoveryFailed: 'לא הצלחנו לאשר את השינוי. בקשו קישור חדש ונסו שוב.',
        recoverySaved: 'הסיסמה עודכנה',
        recoveryDone: 'אפשר להיכנס עכשיו עם הסיסמה החדשה. הרשאות המחקר נשארו כפי שהיו.',
        requestAgain: 'בקשת קישור חדש',
        heading: 'כניסה למרחב',
        intro: 'התחברו עם כתובת הדוא״ל שאושרה למרחב המחקר שלכם.',
        email: 'כתובת דוא״ל',
        password: 'סיסמה',
        access: 'הגישה למחקרים זמינה לחשבונות שאושרו.',
        pending: 'ממתינים להרשאה',
        signedIn: 'התחברתם עם החשבון',
        pendingInfo: 'לחשבון הזה עדיין אין הרשאה למרחב. אפשר לצאת ולהתחבר עם החשבון שאושר.',
        logout: 'יציאה מהחשבון',
        confirmed: 'לאחר אימות כתובת הדוא״ל אפשר להתחבר כאן.',
        atlas: 'אטלס המחקר',
        atlasIntro: 'המחקרים, המקורות והניתוחים שלכם במקום אחד.',
        language: 'שפת הממשק',
        dark: 'מעבר למצב כהה',
        light: 'מעבר למצב בהיר',
        wait: 'רגע…',
        network: 'לא ניתן להשלים את הבקשה. בדקו את החיבור ונסו שוב.',
        welcomeMail: 'בדקו את הדוא״ל, אשרו את הכתובת ואז חזרו לכאן לכניסה.',
        credentials: 'הזינו כתובת דוא״ל תקינה וסיסמה באורך 8 תווים לפחות.',
        wrongLogin: 'הכניסה לא הצליחה. בדקו את הפרטים וודאו שאישרתם את כתובת הדוא״ל.',
        wrongSignup: 'לא ניתן ליצור חשבון כרגע. בדקו את הכתובת והסיסמה.',
        rate: 'בוצעו ניסיונות רבים. נסו שוב בעוד מספר דקות.',
        service: 'חיבור המרחב עדיין לא הוגדר.',
        origin: 'מקור הבקשה לא מורשה.',
        tooLarge: 'הבקשה גדולה מדי.',
        invalidEmail: 'הזינו כתובת דוא״ל תקינה.',
        invalidPassword: 'הזינו סיסמה באורך 8 תווים לפחות.',
        workspace: 'נמצאו כמה מרחבי מחקר. יש לבחור מרחב בהגדרות החיבור.',
        retry: 'הפעולה לא הושלמה. נסו שוב.',
    },
    en: {
        linkMethod: 'Sign-in method',
        linkMode: 'Email link',
        passwordMode: 'Password',
        linkSend: 'Email me a sign-in link',
        linkSent: 'If an account exists, a one-time link will arrive by email. Open it in this browser within 15 minutes.',
        linkRate: 'The email limit has been reached. Use the last sign-in link in this browser, or try again later.',
        linkService: 'We could not send a link. Please try again later.',
        linkInvalid: 'This link is unavailable. Request a new link and open it in the same browser profile.',
        googleIntro: 'Continue with the Google account approved for your research workspace.',
        google: 'Continue with Google',
        or: 'or',
        showPassword: 'Show password',
        hidePassword: 'Hide password',
        googleUnavailable: 'Google sign-in is waiting for the workspace owner to enable it.',
        googleFailed: 'Google sign-in could not be completed. Please try again.',
        googleCancelled: 'Google sign-in was cancelled. You can try again.',
        playFilm: 'Watch the introduction',
        skipFilm: 'Back to sign-in',
        title: 'Sign in to Research Workspace',
        brand: 'Research Workspace',
        signIn: 'Sign in',
        signUp: 'Create account',
        forgot: 'Forgot password?',
        recoveryTitle: 'Reset password',
        recoveryHint: 'Enter your account email. Open the link we send in this same browser.',
        sendReset: 'Send reset link',
        checkInbox: 'Check your email',
        recoverySent: 'If an account exists for that address, you’ll receive a reset link. Open the newest email in this browser. Check your spam folder too.',
        newPassword: 'New password',
        confirmPassword: 'Confirm new password',
        recoveryHintNew: 'Choose at least 8 characters. You’ll use this password the next time you sign in.',
        savePassword: 'Save password',
        recoveryMismatch: 'The passwords don’t match. Enter the same password twice.',
        recoveryLength: 'This password is too long. Try a shorter one.',
        recoveryExpired: 'Link unavailable',
        recoveryInvalid: 'This link may have expired or opened in another browser. Request a new link and open it in the same browser.',
        recoveryWeak: 'Choose a stronger password that differs from your previous one. Request a new link to try again.',
        recoveryFailed: 'We couldn’t confirm the change. Request a new link and try again.',
        recoverySaved: 'Password updated',
        recoveryDone: 'You can now sign in with your new password. Your research permissions are unchanged.',
        requestAgain: 'Request a new link',
        heading: 'Sign in',
        intro: 'Use the email address approved for your research workspace.',
        email: 'Email address',
        password: 'Password',
        access: 'Research is available to approved accounts.',
        pending: 'Access pending',
        signedIn: 'You are signed in as',
        pendingInfo: 'This account is waiting for workspace access. You can sign out and use an approved account.',
        logout: 'Sign out',
        confirmed: 'Once you have confirmed your email address, you can sign in here.',
        atlas: 'Research atlas',
        atlasIntro: 'Your studies, sources and analyses in one place.',
        language: 'Interface language',
        dark: 'Switch to dark theme',
        light: 'Switch to light theme',
        wait: 'One moment…',
        network: 'Could not reach the workspace. Check your connection and try again.',
        welcomeMail: 'Check your email, confirm your address, then return here to sign in.',
        credentials: 'Enter a valid email address and a password of at least 8 characters.',
        wrongLogin: 'Sign-in failed. Check your details and make sure you confirmed your email address.',
        wrongSignup: 'Could not create the account. Check the email address and password.',
        rate: 'Too many attempts. Please try again in a few minutes.',
        service: 'The workspace connection has not been configured yet.',
        origin: 'This request came from an unauthorized origin.',
        tooLarge: 'The request is too large.',
        invalidEmail: 'Enter a valid email address.',
        invalidPassword: 'Enter a password of at least 8 characters.',
        workspace: 'Several research workspaces are available. Select a workspace in the connection settings.',
        retry: 'The request could not be completed. Please try again.',
    },
    ar: {
        linkMethod: 'طريقة الدخول',
        linkMode: 'رابط بالبريد',
        passwordMode: 'كلمة المرور',
        linkSend: 'أرسلوا لي رابط الدخول',
        linkSent: 'إذا كان هذا البريد مسجّلًا، فسيصلك رابط لمرة واحدة. افتحه في هذا المتصفح خلال 15 دقيقة.',
        linkRate: 'بلغنا حد إرسال الرسائل. إذا وصلك رابط دخول، فافتحه في المتصفح نفسه، وإلا فحاول لاحقًا.',
        linkService: 'تعذّر إرسال رابط الدخول الآن. حاول لاحقًا.',
        linkInvalid: 'الرابط غير متاح. اطلب رابطًا جديدًا وافتحه في المتصفح نفسه وبالملف الشخصي نفسه.',
        googleIntro: 'تابع باستخدام حساب Google المعتمد للوصول إلى مساحة البحث.',
        google: 'المتابعة باستخدام Google',
        or: 'أو',
        showPassword: 'إظهار كلمة المرور',
        hidePassword: 'إخفاء كلمة المرور',
        googleUnavailable: 'تسجيل الدخول باستخدام Google بانتظار التفعيل من مالك المساحة.',
        googleFailed: 'تعذّر إكمال تسجيل الدخول باستخدام Google. حاول مجددًا.',
        googleCancelled: 'تم إلغاء تسجيل الدخول باستخدام Google. يمكنك المحاولة مجددًا.',
        playFilm: 'مشاهدة الفيديو التعريفي',
        skipFilm: 'العودة إلى تسجيل الدخول',
        title: 'تسجيل الدخول إلى مساحة البحث',
        brand: 'مساحة البحث',
        signIn: 'دخول',
        signUp: 'إنشاء حساب',
        forgot: 'نسيت كلمة المرور؟',
        recoveryTitle: 'إعادة تعيين كلمة المرور',
        recoveryHint: 'أدخل عنوان البريد الإلكتروني لحسابك. افتح الرابط الذي سنرسله في هذا المتصفح نفسه.',
        sendReset: 'إرسال رابط إعادة التعيين',
        checkInbox: 'تحقّق من بريدك الإلكتروني',
        recoverySent: 'إذا كان لهذا العنوان حساب، فسيصلك رابط لإعادة تعيين كلمة المرور. افتح أحدث رسالة في هذا المتصفح وتحقّق أيضًا من مجلد الرسائل غير المرغوب فيها.',
        newPassword: 'كلمة المرور الجديدة',
        confirmPassword: 'تأكيد كلمة المرور الجديدة',
        recoveryHintNew: 'اختر كلمة مرور من 8 أحرف على الأقل. استخدمها عند تسجيل الدخول مجددًا.',
        savePassword: 'حفظ كلمة المرور',
        recoveryMismatch: 'كلمتا المرور غير متطابقتين. أدخل كلمة المرور نفسها في الحقلين.',
        recoveryLength: 'كلمة المرور طويلة جدًا. اختر كلمة مرور أقصر.',
        recoveryExpired: 'الرابط غير متاح',
        recoveryInvalid: 'قد تكون صلاحية الرابط قد انتهت أو فُتح في متصفح آخر. اطلب رابطًا جديدًا وافتحه في المتصفح نفسه.',
        recoveryWeak: 'اختر كلمة مرور أقوى ومختلفة عن السابقة. اطلب رابطًا جديدًا للمحاولة مجددًا.',
        recoveryFailed: 'تعذّر تأكيد التغيير. اطلب رابطًا جديدًا وحاول مجددًا.',
        recoverySaved: 'تم تحديث كلمة المرور',
        recoveryDone: 'يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة. لم تتغير صلاحيات البحث.',
        requestAgain: 'طلب رابط جديد',
        heading: 'تسجيل الدخول',
        intro: 'سجّل الدخول باستخدام عنوان البريد الإلكتروني المعتمد لمساحة البحث.',
        email: 'البريد الإلكتروني',
        password: 'كلمة المرور',
        access: 'الأبحاث متاحة للحسابات المعتمدة.',
        pending: 'بانتظار الموافقة',
        signedIn: 'سجّلت الدخول بالحساب',
        pendingInfo: 'هذا الحساب بانتظار صلاحية الدخول إلى المساحة. يمكنك تسجيل الخروج واستخدام حساب معتمد.',
        logout: 'تسجيل الخروج',
        confirmed: 'يمكنك تسجيل الدخول هنا بعد تأكيد عنوان بريدك الإلكتروني.',
        atlas: 'أطلس الأبحاث',
        atlasIntro: 'دراساتك ومصادرك وتحليلاتك في مكان واحد.',
        language: 'لغة الواجهة',
        dark: 'التبديل إلى المظهر الداكن',
        light: 'التبديل إلى المظهر الفاتح',
        wait: 'لحظة من فضلك…',
        network: 'تعذّر الاتصال بمساحة البحث. تحقّق من اتصالك وحاول مجددًا.',
        welcomeMail: 'تحقّق من بريدك الإلكتروني وأكّد عنوانك، ثم عُد إلى هنا لتسجيل الدخول.',
        credentials: 'أدخل بريدًا إلكترونيًا صالحًا وكلمة مرور تتألف من 8 أحرف على الأقل.',
        wrongLogin: 'تعذّر تسجيل الدخول. تحقّق من بياناتك وتأكّد من تأكيد بريدك الإلكتروني.',
        wrongSignup: 'تعذّر إنشاء الحساب. تحقّق من البريد الإلكتروني وكلمة المرور.',
        rate: 'تجاوزت عدد المحاولات المسموح به. حاول مجددًا بعد بضع دقائق.',
        service: 'لم يُضبط اتصال مساحة البحث بعد.',
        origin: 'مصدر هذا الطلب غير مصرّح به.',
        tooLarge: 'حجم الطلب كبير جدًا.',
        invalidEmail: 'أدخل عنوان بريد إلكتروني صالحًا.',
        invalidPassword: 'أدخل كلمة مرور تتألف من 8 أحرف على الأقل.',
        workspace: 'توجد عدة مساحات بحث. اختر مساحة في إعدادات الاتصال.',
        retry: 'تعذّر إكمال الطلب. حاول مجددًا.',
    },
};
const apiMessages = {
    linkService: 'linkService', linkRate: 'linkRate', linkSent: 'linkSent', invalidEmail: 'invalidEmail',
    'בדקו את הדוא״ל, אשרו את הכתובת, ואז חזרו לכאן לכניסה.': 'welcomeMail',
    'יש להזין דוא״ל וסיסמה באורך 8 תווים לפחות': 'credentials',
    'בוצעו ניסיונות רבים. נסו שוב בעוד מספר דקות.': 'rate',
    'לא ניתן ליצור חשבון כרגע. בדקו את הכתובת והסיסמה.': 'wrongSignup',
    'הכניסה לא הצליחה. בדקו את הפרטים ואמתו את כתובת הדוא״ל.': 'wrongLogin',
    'חיבור המרחב עדיין לא הוגדר': 'service',
    'החיבור ל־Google ממתין להפעלה בידי בעל המרחב.': 'googleUnavailable',
    'יש לבחור מרחב מחקר בהגדרות החיבור המקומי': 'workspace',
    'מקור בקשה לא מורשה': 'origin',
    'הבקשה גדולה מדי': 'tooLarge',
};
const mark = '<svg viewBox="0 0 40 40" aria-hidden="true" focusable="false"><rect width="40" height="40" rx="13" fill="#374963"/><g transform="rotate(-28 20 20)"><ellipse cx="20" cy="20" rx="16" ry="8" fill="none" stroke="#aabfda" stroke-width="1.4"/><circle cx="20" cy="20" r="6.4" fill="#f6b1ce"/><path d="M4 20a16 8 0 0 0 32 0" fill="none" stroke="#e395af" stroke-width="1.7"/><circle cx="32.6" cy="15.2" r="2.1" fill="#f5eff8"/></g></svg>';
const globe = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/></svg>';
const eye = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/><path class="password-slash" d="m4 4 16 16"/></svg>';
const googleMark = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="currentColor"><path d="M22.5 12.2c0-.7-.1-1.4-.2-2.1H12v4h5.9a5.2 5.2 0 0 1-2.2 3.2 6.4 6.4 0 1 1-1.2-11l3-3A10.8 10.8 0 1 0 22.5 12.2Z"/></svg>';
const themes = '<svg class="moon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M20.5 14.6a8.8 8.8 0 0 1-11-11 9 9 0 1 0 11 11Z"/></svg><svg class="sun" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M19 5l-1.5 1.5m-11 11L5 19"/></svg>';
const initialize = `(() => {
  const root = document.documentElement;
  let language = 'he';
  let theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  try {
    const savedLanguage = localStorage.getItem('merhav-language');
    const savedTheme = localStorage.getItem('merhav-theme');
    if (['he','ar','en'].includes(savedLanguage)) language = savedLanguage;
    if (['light','dark'].includes(savedTheme)) theme = savedTheme;
  } catch {}
  root.lang = language;
  root.dir = language === 'en' ? 'ltr' : 'rtl';
  root.dataset.theme = theme;
  if (location.hash) history.replaceState(null, '', location.pathname);
})();`;
function localized(key) {
    return '<span data-copy="' + key + '">' + escapeHtml(copy.he[key]) + '</span>';
}
function recoveryContent(view, flow) {
    const reset = view === 'reset';
    const invalid = view === 'invalid';
    const heading = invalid ? 'recoveryExpired' : reset ? 'newPassword' : 'recoveryTitle';
    const hint = invalid ? 'recoveryInvalid' : reset ? 'recoveryHintNew' : 'recoveryHint';
    const repeat = (name) => `<div class="password-field"><label for="new-${name}">${localized(name === 'password' ? 'newPassword' : 'confirmPassword')}</label>
      <span class="password-input"><input id="new-${name}" name="${name}" type="password" dir="ltr" autocomplete="new-password" required minlength="8" aria-describedby="recovery-hint">
      <button type="button" aria-controls="new-${name}" aria-pressed="false" aria-label="${copy.he.showPassword}">${eye}</button></span></div>`;
    return `<div class="recovery">
    <h1 tabindex="-1"><span id="recovery-heading" data-copy="${heading}">${copy.he[heading]}</span></h1>
    <p class="lead" id="recovery-hint" data-copy="${hint}">${copy.he[hint]}</p>
    ${invalid ? '' : `<form id="recovery-form" method="post" action="${reset ? resetPath : forgotPath}">
      <div class="fields">${reset
        ? `<input type="hidden" name="flow" value="${escapeHtml(flow)}">${repeat('password')}${repeat('confirmation')}`
        : `<label>${localized('email')}<input name="email" type="email" required maxlength="254" autocomplete="email" placeholder="name@example.com"></label>`}
      </div>
      <div class="actions"><button type="submit" class="action">${localized(reset ? 'savePassword' : 'sendReset')}</button></div>
    </form>`}
    <a id="recovery-retry" class="action" href="${forgotPath}"${invalid ? '' : ' hidden'}>${localized('requestAgain')}</a>
    <a class="recovery-link" href="/auth/login">${localized('skipFilm')}</a>
  </div>`;
}
const atlasCopy = {
    "he": {
        "demo": "כניסה מיידית לסביבת הדגמה",
        "welcome": "ברוכים השבים",
        "lead": "כניסה למרחב המחקר האישי שלכם",
        "alternative": "כניסה עם סיסמה",
        "emailAlternative": "כניסה עם קישור למייל",
        "newUser": "עדיין אין לכם חשבון?",
        "join": "להרשמה",
        "privateSpace": "מרחב מחקר פרטי ומאובטח",
        "registration": "הרשמה לאטלס",
        "back": "חזרה לכניסה"
    },
    "en": {
        "atlas": "Research Atlas",
        "demo": "Enter demo workspace",
        "welcome": "Welcome back",
        "lead": "Sign in to your personal research workspace",
        "alternative": "Sign in with a password",
        "emailAlternative": "Use an email link",
        "newUser": "New to Research Atlas?",
        "join": "Sign up",
        "privateSpace": "Private and secure research workspace",
        "registration": "Join Research Atlas",
        "back": "Back to sign-in"
    },
    "ar": {
        "demo": "الدخول إلى مساحة تجريبية",
        "welcome": "أهلًا بعودتكم",
        "lead": "تسجيل الدخول إلى مساحة البحث الشخصية",
        "alternative": "الدخول بكلمة المرور",
        "emailAlternative": "الدخول برابط عبر البريد",
        "newUser": "ليس لديكم حساب؟",
        "join": "التسجيل",
        "privateSpace": "مساحة بحث خاصة وآمنة",
        "registration": "التسجيل في أطلس",
        "back": "العودة إلى تسجيل الدخول"
    }
};
function atlasScreen(notice, showDemo) {
    const text = (key) => '<span data-copy="' + key + '">' + atlasCopy.he[key] + '</span>';
    const envelope = '<svg aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/></svg>';
    const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M21 12H3m7-7-7 7 7 7"/></svg>';
    return `<!doctype html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${copy.he.title}</title><script>${initialize}</script><style>${atlasStyle}</style></head>
<body><div class="screen">
<header>
  <div class="brand">${atlasMark}<div class="word">${localized('atlas')}<small dir="ltr">RESEARCH ATLAS</small></div></div>
  <div class="preferences">
    <button id="theme" type="button" aria-label="${copy.he.dark}">${themes}</button>
    <label class="lang">${globe}<span id="lang-label">עברית</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg>
      <select id="language" aria-label="${copy.he.language}"><option value="he" lang="he">עברית</option><option value="ar" lang="ar">العربية</option><option value="en" lang="en">English</option></select>
    </label>
  </div>
</header>
<figure class="film-panel">${atlasVisual}<figcaption><strong>${localized('atlas')}</strong> · ${localized('atlasIntro')}</figcaption></figure>
${atlasOrbits}
<main>
  <h1>${text('welcome')}</h1>
  <p class="lead">${text('lead')}</p>
  ${showDemo ? `<a class="demo-entry" href="/?demo=1#analyses">${text('demo')}</a>` : ''}
  <form id="login" method="post" action="/auth/login" class="by-email">
    <label class="field">${localized('email')}
      <span class="box">${envelope}<input name="email" type="email" required autocomplete="username" placeholder="name@example.com"></span>
    </label>
    <div class="field password-field">
      <label for="login-password">${localized('password')}</label>
      <span class="box password-input"><input id="login-password" name="password" disabled dir="ltr" type="password" required minlength="8" autocomplete="current-password">
        <button id="password-toggle" type="button" aria-controls="login-password" aria-pressed="false" aria-label="${copy.he.showPassword}">${eye}</button>
      </span>
    </div>
    <a id="forgot-password" class="recovery-link" href="${forgotPath}">${localized('forgot')}</a>
    <div class="login-methods" role="group" aria-label="${copy.he.linkMethod}">
      <button type="submit" class="action primary" id="login-submit">${localized('linkSend')}${arrow}</button>
      <div class="divider">${localized('or')}</div>
      <button class="secondary" type="button" data-method="password">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="15" r="5"/><path d="m12 11 9-9m-5 5 3 3m-1-6 3 3"/></svg>${text('alternative')}
      </button>
      <button class="secondary" type="button" data-method="link">${envelope}${text('emailAlternative')}</button>
      <button class="action secondary" type="button" id="google-signin" aria-label="${copy.he.google}">${googleMark}</button>
    </div>
    <p id="message" role="status" aria-live="polite" data-error="${Boolean(notice)}"></p>
    <div class="signup">${text('newUser')}<button id="join" class="action" type="button">${text('join')}</button></div>
  </form>
</main>
<footer><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2Q7 5 3.5 5v7Q4 18 12 22q8-4 8.5-10V5Q17 5 12 2Z"/><path d="m8.5 12 2.5 2.5 5-5"/></svg>${text('privateSpace')}</footer>
</div>`;
}
export function authPage({ atlasLogin = false, showDemo = false, pending = false, email = '', confirmed = false, entrance = true, notice = '', googleOnly = false, allowRecovery = false, allowEmailLink = false, calendarDesign = false, recovery = '', flow = '', } = {}) {
    const atlas = atlasLogin && allowEmailLink && allowRecovery && !googleOnly && !confirmed && !pending && !recovery;
    const showEntrance = !atlas && entrance && !pending && !confirmed && !recovery;
    const showLoginBackground = !pending && !confirmed;
    const methods = allowEmailLink && !googleOnly ? `
    <div class="login-methods" role="group" aria-label="${copy.he.linkMethod}">
      <button type="button" data-method="link" aria-pressed="true">${localized('linkMode')}</button>
      <button type="button" data-method="password" aria-pressed="false">${localized('passwordMode')}</button>
    </div>` : '';
    const content = atlas ? '' : recovery && !googleOnly ? recoveryContent(recovery, flow) : pending
        ? `<h1>${localized('pending')}</h1><p class="lead">${localized('signedIn')} <bdi class="account">${escapeHtml(email)}</bdi></p><p class="notice">${localized('pendingInfo')}</p><button class="action" id="logout" type="button">${localized('logout')}</button>`
        : `<h1>${localized('heading')}</h1><p class="lead">${localized(googleOnly ? 'googleIntro' : 'intro')}</p>
       ${confirmed ? '<p class="notice">' + localized('confirmed') + '</p>' : ''}
       ${googleOnly
            ? ''
            : `<form id="login" method="post" action="/auth/login"${methods ? ' class="by-email"' : ''}>
         ${methods}
         <div class="fields"><label>${localized('email')}<input name="email" type="email" required autocomplete="username" placeholder="name@example.com"></label>
         <div class="password-field"><label for="login-password">${localized('password')}</label><span class="password-input"><input id="login-password" name="password"${methods ? ' disabled' : ''} dir="ltr" type="password" required minlength="8" autocomplete="current-password"><button id="password-toggle" type="button" aria-controls="login-password" aria-pressed="false" aria-label="${copy.he.showPassword}" title="${copy.he.showPassword}">${eye}</button></span></div></div>
         ${allowRecovery ? `<a id="forgot-password" class="recovery-link" href="${forgotPath}">${localized('forgot')}</a>` : ''}
         <div class="actions"><button type="submit" class="action" id="login-submit">${localized(methods ? 'linkSend' : 'signIn')}</button><button type="button" class="action secondary" id="signup">${localized('signUp')}</button></div>
       </form>`}
       <div class="social-login${googleOnly ? ' google-only' : ''}">${googleOnly ? '' : '<div class="login-separator">' + localized('or') + '</div>'}<button type="button" class="action google-action" id="google-signin">${googleMark}${localized('google')}</button></div><p class="note">${localized('access')}</p>`;
    const screen = atlas ? atlasScreen(notice, showDemo) : `<!doctype html>
<html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${copy.he.title}</title>
<script>${initialize}</script><style>${authStyle}${showLoginBackground ? loginBackgroundStyle : ''}
.login-methods { display:flex; gap:.28rem; background:color-mix(in srgb,var(--ink) 7%,transparent); border:1px solid var(--edge); padding:.25rem; border-radius:2rem; margin-bottom:1.1rem; }
.login-methods button { flex:1; min-height:44px; color:var(--muted); background:none; border:1px solid transparent; border-radius:2rem; font:inherit; font-size:.94rem; font-weight:650; cursor:pointer; }
.login-methods button[aria-pressed=true] { color:var(--ink); background:var(--surface); border-color:var(--edge); box-shadow:0 2px 5px #07172b16; }
.login-methods button:focus-visible { outline:3px solid var(--focus); outline-offset:1px; }
.by-email .password-field,.by-email #forgot-password,.by-email #signup { display:none; }
#login.by-email .actions { margin-top:1rem; }
#message { line-height:1.5; overflow-wrap:anywhere; }${calendarDesign ? `
@media screen {
  :root { --ink:#252e49; --primary:#5753ab; --focus:#46428f; --notice:#edf0ff; --notice-ink:#46428f; --edge:#c7cce2; --entry:#f5f7ff; }
  :root[data-theme=dark] { --ink:#f2f2ff; --primary:#c4bffe; --on-primary:#252443; --focus:#d4ceff; --notice:#343657; --notice-ink:#e5e4ff; --edge:#606489; --entry:#272d46; }
  .login-methods { background:var(--notice); }
  .login-methods button { color:var(--ink); }
  .login-methods button[aria-pressed=true] { color:var(--on-primary); background:linear-gradient(currentColor,currentColor) center bottom 3px / 2rem 3px no-repeat var(--primary); border-color:transparent; box-shadow:0 3px 8px #221c642b; font-weight:750; }
  .actions .action,.login-methods,.login-methods button { border-radius:.85rem; }
}` : ''}
</style></head>
<body${showLoginBackground ? ' class="login-photo-page"' : ''}>${showLoginBackground ? loginBackgroundMarkup : loginCosmos}<div class="shell">
<header><div class="brand">${mark}${localized('brand')}</div><div class="preferences">
<label class="control">${globe}<select id="language" aria-label="${copy.he.language}"><option value="he" lang="he">עברית</option><option value="ar" lang="ar">العربية</option><option value="en" lang="en">English</option></select></label>
<button id="theme" class="control theme" type="button" aria-label="${copy.he.dark}" title="${copy.he.dark}">${themes}</button></div></header>
<main><div class="spread"><section class="paper"><div class="form-content">${content}<p id="message" role="status" aria-live="polite" data-error="${Boolean(notice)}"></p>${showEntrance ? `<button type="button" class="intro-action" data-play-entrance aria-haspopup="dialog" aria-controls="entrance">${localized('playFilm')}</button>` : ''}</div></section>
<aside class="atlas">${fieldDiagram}<div class="atlas-caption"><h2>${localized('atlas')}</h2><p>${localized('atlasIntro')}</p></div></aside></div></main></div>
${showEntrance ? entranceMarkup(mark, localized) : ''}`;
    return screen + `<script>
(() => {
  const dictionary = ${JSON.stringify(copy)};
  ${atlas ? `const extra = ${JSON.stringify(atlasCopy)};
  for (const lang of Object.keys(dictionary)) Object.assign(dictionary[lang], extra[lang]);` : ''}
  const responseKeys = ${JSON.stringify(apiMessages)};
  const root = document.documentElement;
  const languageSelect = document.querySelector('#language');
  const themeControl = document.querySelector('#theme');
  const message = document.querySelector('#message');
  const form = document.querySelector('#login');
  const recoveryForm = document.querySelector('#recovery-form');
  const passwordToggles = document.querySelectorAll('.password-input button[aria-controls]');
  const orbitals = document.querySelectorAll('.field-diagram, .cosmos-map');
  const sky = document.querySelector('.cosmos-map');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let parallaxFrame = 0, pointerX = 0, pointerY = 0;
  function updateOrbitalMotion() {
    orbitals.forEach(orbital => {
      if (reducedMotion.matches) orbital.pauseAnimations(); else orbital.unpauseAnimations();
    });
    if (reducedMotion.matches && sky) {
      sky.style.setProperty('--space-x', '0px');
      sky.style.setProperty('--space-y', '0px');
    }
  }
  window.addEventListener('pointermove', event => {
    if (!sky || reducedMotion.matches || event.pointerType !== 'mouse') return;
    pointerX = (event.clientX / innerWidth - .5) * 18;
    pointerY = (event.clientY / innerHeight - .5) * 18;
    if (!parallaxFrame) parallaxFrame = requestAnimationFrame(() => {
      parallaxFrame = 0;
      if (reducedMotion.matches) return;
      sky.style.setProperty('--space-x', pointerX.toFixed(1) + 'px');
      sky.style.setProperty('--space-y', pointerY.toFixed(1) + 'px');
    });
  }, {passive:true});
  reducedMotion.addEventListener('change', updateOrbitalMotion);
  updateOrbitalMotion();
  let messageKey = ${JSON.stringify(notice)};
  const translate = key => dictionary[root.lang][key];
  function remember(key, value) {
    try { localStorage.setItem(key, value); } catch {}
  }
  function refreshLabels() {
    document.title = document.querySelector('#recovery-heading') ?
      translate(document.querySelector('#recovery-heading').dataset.copy) + ' · ' + translate('brand') : translate('title');
    languageSelect.value = root.lang;
    languageSelect.setAttribute('aria-label', translate('language'));
    languageSelect.title = translate('language')+' · '+languageSelect.selectedOptions[0].text;
    const languageLabel = document.querySelector('#lang-label');
    if (languageLabel) {
      languageLabel.textContent = languageSelect.selectedOptions[0].text;
      const google = document.querySelector('#google-signin');
      google.title = translate('google');
      google.setAttribute('aria-label', google.title);
    }
    const methods = document.querySelector('.login-methods');
    if (methods) methods.setAttribute('aria-label', translate('linkMethod'));
    const themeLabel = translate(root.dataset.theme === 'dark' ? 'light' : 'dark');
    themeControl.setAttribute('aria-label', themeLabel);
    themeControl.title = themeLabel;
    for (const passwordToggle of passwordToggles) {
      const passwordInput = document.getElementById(passwordToggle.getAttribute('aria-controls'));
      const label = translate(passwordInput.type === 'password' ? 'showPassword' : 'hidePassword');
      passwordToggle.setAttribute('aria-label', label);
      passwordToggle.title = label;
    }
    document.querySelectorAll('[data-copy]').forEach(node => {
      node.textContent = translate(node.dataset.copy);
    });
    message.textContent = messageKey ? translate(messageKey) : '';
  }
  languageSelect.addEventListener('change', () => {
    root.lang = languageSelect.value;
    root.dir = root.lang === 'en' ? 'ltr' : 'rtl';
    remember('merhav-language', root.lang);
    document.querySelectorAll('form input').forEach(input => input.setCustomValidity(''));
    refreshLabels();
  });
  themeControl.addEventListener('click', () => {
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    remember('merhav-theme', root.dataset.theme);
    refreshLabels();
  });
  function setStatus(key, error = false) {
    messageKey = key;
    message.dataset.error = String(error);
    message.textContent = translate(key);
  }
  async function action(path, data) {
    const buttons = document.querySelectorAll('.action, .login-methods button');
    buttons.forEach(button => { button.disabled = true; });
    setStatus('wait');
    try {
      const response = await fetch(path, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data || {})
      });
      const out = await response.json();
      if (!response.ok) {
        setStatus(responseKeys[out.error] || 'retry', true);
      } else if (out.redirect) {
        location.assign(out.redirect);
      } else {
        setStatus(responseKeys[out.message] || 'retry');
      }
    } catch {
      setStatus('network', true);
    } finally {
      buttons.forEach(button => { button.disabled = false; });
    }
  }
  for (const passwordToggle of passwordToggles) passwordToggle.addEventListener('click', event => {
    event.preventDefault();
    const passwordInput = document.getElementById(passwordToggle.getAttribute('aria-controls'));
    const start = passwordInput.selectionStart, end = passwordInput.selectionEnd;
    const visible = passwordInput.type === 'password';
    passwordInput.type = visible ? 'text' : 'password';
    passwordToggle.setAttribute('aria-pressed', String(visible));
    if (event.detail) passwordInput.focus({preventScroll:true});
    passwordInput.setSelectionRange(start, end);
    refreshLabels();
  });
  document.querySelector('#google-signin')?.addEventListener('click', () => action('/auth/google'));
  if (form || recoveryForm) {
    for (const input of (form || recoveryForm).querySelectorAll('input')) {
      input.addEventListener('input', () => input.setCustomValidity(''));
      input.addEventListener('invalid', () => input.setCustomValidity(translate(input.type === 'email' ? 'invalidEmail' : 'invalidPassword')));
    }
  }
  if (form) {
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (form.querySelector('[type=submit]').disabled) return;
      if (form.classList.contains('by-email')) {
        action('/auth/email-link', {email:form.elements.email.value});
      } else action(form.classList.contains('register') ? '/auth/signup' : '/auth/login', Object.fromEntries(new FormData(form)));
    });
    for (const button of form.querySelectorAll('[data-method]')) {
      button.addEventListener('click', () => {
        const useLink = button.dataset.method === 'link';
        form.classList.toggle('by-email', useLink);
        form.elements.password.disabled = useLink;
        if (useLink) {
          form.elements.password.value = '';
          form.elements.password.type = 'password';
          form.elements.password.setCustomValidity('');
          form.querySelector('#password-toggle').setAttribute('aria-pressed','false');
        }
        form.querySelector('#login-submit span').dataset.copy = useLink ? 'linkSend' : 'signIn';
        form.querySelectorAll('[data-method][aria-pressed]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
        messageKey = '';
        refreshLabels();
        if (document.querySelector('#join')) {
          (useLink || !form.elements.email.value ? form.elements.email : form.elements.password).focus();
        }
      });
    }
    ${atlas ? `const join = document.querySelector('#join');
    join.addEventListener('click', () => {
      const registering = form.classList.toggle('register');
      form.classList.toggle('by-email', !registering);
      const password = form.elements.password;
      password.disabled = !registering;
      password.value = '';
      password.type = 'password';
      password.autocomplete = registering ? 'new-password' : 'current-password';
      password.setCustomValidity('');
      form.querySelector('#password-toggle').setAttribute('aria-pressed','false');
      form.action = registering ? '/auth/signup' : '/auth/login';
      form.querySelector('#login-submit span').dataset.copy = registering ? 'signUp' : 'linkSend';
      document.querySelector('h1 span').dataset.copy = registering ? 'registration' : 'welcome';
      document.querySelector('.lead span').dataset.copy = registering ? 'access' : 'lead';
      join.querySelector('span').dataset.copy = registering ? 'back' : 'join';
      messageKey = '';
      refreshLabels();
      form.elements.email.focus();
    });` : ''}
    document.querySelector('#signup')?.addEventListener('click', () => {
      if (form.classList.contains('by-email')) return;
      if (form.reportValidity()) action('/auth/signup', Object.fromEntries(new FormData(form)));
    });
  }
  if (recoveryForm) {
    const submit = recoveryForm.querySelector('button[type=submit]');
    const retry = document.querySelector('#recovery-retry');
    function recoveryNotice(heading, detail, allowRetry) {
      recoveryForm.reset();
      recoveryForm.hidden = true;
      document.querySelector('#recovery-heading').dataset.copy = heading;
      document.querySelector('#recovery-hint').dataset.copy = detail;
      retry.hidden = !allowRetry;
      messageKey = '';
      refreshLabels();
      document.querySelector('.recovery h1').focus();
    }
    recoveryForm.addEventListener('submit', async event => {
      event.preventDefault();
      if (submit.disabled) return;
      const data = Object.fromEntries(new FormData(recoveryForm));
      if ('password' in data) {
        if ([...data.password].length < 8) return setStatus('invalidPassword', true);
        if (new TextEncoder().encode(data.password).length > 72)
          return setStatus('recoveryLength', true);
        if (data.password !== data.confirmation) {
          recoveryForm.elements.confirmation.focus();
          return setStatus('recoveryMismatch', true);
        }
      }
      submit.disabled = true;
      setStatus('wait');
      try {
        const response = await fetch(recoveryForm.action, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data), redirect: 'error', cache: 'no-store'
        });
        const out = await response.json();
        if (response.ok && out.message === 'recoverySent')
          recoveryNotice('checkInbox', out.message, true);
        else if (response.ok && out.message === 'recoveryDone')
          recoveryNotice('recoverySaved', out.message, false);
        else if (['recoveryInvalid','recoveryWeak','recoveryFailed'].includes(out.error))
          recoveryNotice('recoveryExpired', out.error, true);
        else
          setStatus(['recoveryMismatch','recoveryLength','invalidPassword','invalidEmail','service','tooLarge','rate'].includes(out.error) ? out.error : 'retry', true);
      } catch {
        setStatus('network', true);
      } finally {
        submit.disabled = false;
      }
    });
  }
  document.querySelector('#logout')?.addEventListener('click', () => action('/auth/logout'));
  refreshLabels();
  ${atlas ? `(${startAtlas.toString()})();` : ''}
  ${showEntrance
        ? `${mountEntranceTitle.toString()}
(${startEntrance.toString()})();`
        : ''}
})();
</script></body></html>`;
}
