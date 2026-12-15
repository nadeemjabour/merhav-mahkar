// Generated from app/qualitative-interviews.ts by npm run compile.
let qualitativeInterviewRoute = null;
Object.assign(window.MerhavMessages ||= {}, {
    "סיכום הריאיון": ["Interview summary", "ملخّص المقابلة"],
    "תארו את הריאיון כולו, כולל נקודות שונות או סותרות.": ["Summarize the whole interview, including differences or contradictions.", "لخّصوا المقابلة كاملة، بما في ذلك الآراء المختلفة أو المتناقضة."],
    "סיכום הריאיון ארוך מדי.": ["The interview summary is too long.", "ملخّص المقابلة أطول من الحد المسموح."],
    "השלימו סיכום ומזכר קריאה לריאיון המלא.": ["Complete both the summary and the reading memo for the full interview.", "أكملوا الملخّص ومذكرة القراءة للمقابلة كاملة."],
    "אשרו שבדקתם את הריאיון המלא לפני האישור.": ["Confirm you reviewed the entire interview before approval.", "أكدوا مراجعة المقابلة كاملة قبل اعتمادها."],
    "הגדרת המחקר התעדכנה. שמרו טיוטה ופתחו אותה מחדש לפני האישור.": ["The research setup changed. Save a draft and reopen it before approval.", "تغيّر إعداد البحث. احفظوا المسودة وأعيدوا فتحها قبل الاعتماد."],
    "קראתי את הריאיון כולו ובדקתי את התמליל, התיקונים והתרגומים מול המקור.": ["I read the entire interview and checked the transcript, corrections and translations against the source.", "قرأت المقابلة كاملة وراجعت التفريغ والتصحيحات والترجمات بالرجوع إلى المصدر."],
    "מוכנים לקידוד": ["Ready for coding", "جاهزة للترميز"],
    "ממתינים לבדיקה או לאישור": ["Pending review or approval", "بانتظار المراجعة أو الاعتماد"],
    "נדרשת בדיקה מול הגדרת המחקר הנוכחית": ["Review against the current setup required", "تجب مراجعة المقابلة في ضوء إعداد البحث الحالي"],
    "כדי להכין את התמליל לקידוד, פתחו גרסה חדשה ובדקו אותה מול הגדרת המחקר המאושרת.": ["To prepare for coding, open a new version and review it against the approved study setup.", "للاستعداد للترميز، افتحوا نسخة جديدة وراجعوها في ضوء إعداد البحث المعتمد."],
    "אפשר לאשר את התמליל כעת. לאחר אישור הגדרת המחקר תידרש בדיקה חוזרת לפני הקידוד.": ["You can approve the transcript now. After the study setup is approved, review it again before coding.", "يمكنكم اعتماد التفريغ الآن. بعد اعتماد إعداد البحث يجب مراجعته مجددًا قبل الترميز."],
    "לצאת בלי לשמור את השינויים בתמליל?": ["Leave without saving transcript changes?", "هل تريدون المغادرة دون حفظ التغييرات في التفريغ؟"],
    "בדיקת הריאיון המלא": ["Full interview review", "مراجعة المقابلة كاملة"],
    "הקטעים המסומנים": ["Flagged segments", "المقاطع المحددة للمراجعة"],
    "משתתף": ["Participant", "مشارك"],
    "מראיין": ["Interviewer", "مُحاوِر"],
    "דובר אחר": ["Other speaker", "متحدث آخر"],
    "דובר לא ידוע": ["Unknown speaker", "متحدث غير معروف"],
    "תפקיד הדובר": ["Speaker role", "دور المتحدث"],
    "בחרו דובר": ["Choose speaker", "اختاروا المتحدث"],
    "קוד דובר": ["Speaker code", "رمز المتحدث"],
    "זמן התחלה, אם ידוע": ["Start time, if known", "وقت البدء إن كان معروفًا"],
    "שפה, ניב או מעבר בין שפות": ["Language, dialect or language switch", "اللغة أو اللهجة أو التبديل بين اللغات"],
    "תרגום נפרד": ["Separate translation", "ترجمة منفصلة"],
    "שפת התרגום": ["Translation language", "لغة الترجمة"],
    "הערת בדיקה או הסבר לתיקון": ["Review note or correction reason", "ملاحظة المراجعة أو سبب التصحيح"],
    "הקטע המקורי": ["Original segment", "المقطع الأصلي"],
    "פרטי דובר, שפה ותרגום": ["Speaker details, language and translation", "تفاصيل المتحدث واللغة والترجمة"],
    "בדקו את סדר הזמנים ואת משך ההקלטה.": ["Check the order of timestamps and the recording duration.", "تحققوا من تسلسل التوقيتات ومدة التسجيل."],
    "סך התרגומים או הערות הבדיקה חורג מ־160,000 תווים.": ["Translations or review notes exceed 160,000 characters in total.", "يتجاوز مجموع الترجمات أو ملاحظات المراجعة 160,000 حرف."],
    "בחרו מי דיבר בקטע. אפשר לציין שהדובר אינו ידוע.": ["Select a speaker role. You can choose unknown.", "حددوا دور المتحدث. يمكنكم اختيار متحدث غير معروف."],
    "יש לציין גם את התרגום וגם את שפת התרגום.": ["Enter both the translation and its language.", "أدخلوا الترجمة ولغتها معًا."],
    "תעדו את התיקון או את מה שנשאר לא ברור בקטע.": ["Document the correction or what remains unclear in the segment.", "وثّقوا التصحيح أو ما بقي غير واضح في المقطع."],
    "תפקיד הדובר אינו תקין.": ["Invalid speaker role.", "دور المتحدث غير صالح."],
    "פרטי הקטע אינם תקינים.": ["Invalid segment details.", "تفاصيل المقطع غير صالحة."],
    "ציינו דובר בכל קטע. הוסיפו זמנים רק אם הם ידועים. תעדו תיקונים וקטעים לא ברורים בלי לנחש את הנוסח.": ["Choose a speaker for each segment. Enter only known times. Document corrections and unclear passages without guessing.", "حددوا المتحدث لكل مقطع وأدخلوا الأوقات المعروفة فقط. وثّقوا التصحيحات والمقاطع غير الواضحة دون تخمين."],
    "מקור הריאיון": ["Interview source", "مصدر المقابلة"],
    "טקסט שהוזן": ["Entered text", "نص مُدخل"],
    "הקלטה מקומית": ["Local recording", "تسجيل محلي"],
    "קוד הקלטה": ["Recording code", "رمز التسجيل"],
    "משך ההקלטה, אם ידוע": ["Duration, if known", "مدة التسجيل إن كانت معروفة"],
    "תנאי שימוש והגבלות": ["Permissions and restrictions", "شروط الاستخدام والقيود"],
    "תיעוד בלבד. הזינו קודים במקום שמות.": ["For reference only. Use codes instead of names.", "للتوثيق فقط. استخدموا الرموز بدل الأسماء."],
    "המקור לא תועד": ["Source not recorded", "المصدر غير موثّق"],
    "ההרשאה אושרה בתאריך": ["Permission confirmed on", "تاريخ تأكيد الإذن"],
    "לא תועד אישור שימוש": ["Permission not recorded", "لم يوثَّق الإذن"],
    "הזינו זמן בתבנית שעות, דקות ושניות (00:00:00).": ["Enter hours, minutes and seconds (00:00:00).", "أدخلوا الساعات والدقائق والثواني (00:00:00)."],
    "סוג המקור אינו תקין.": ["Invalid source type.", "نوع المصدر غير صالح."],
    "תנאי השימוש מוגבלים ל־1,000 תווים.": ["Use up to 1,000 characters for restrictions.", "الحد الأقصى للقيود 1,000 حرف."],
    "הזינו קוד הקלטה ללא שם מזהה.": ["Enter a recording code without a personal name.", "أدخلوا رمز التسجيل من دون اسم شخصي."],
    "משך ההקלטה חייב להיות גדול מאפס.": ["The recording duration must be greater than zero.", "يجب أن تكون مدة التسجيل أكبر من صفر."],
    "האזנה ותמלול ידני": ["Listen and transcribe manually", "استماع وتفريغ يدوي"],
    "בחרו הקלטה מהמכשיר והקלידו את התמליל. ההקלטה נשארת במכשיר, ללא תמלול אוטומטי.": ["Select a recording from your device and type the transcript. Audio stays on your device. Transcription is manual.", "اختاروا تسجيلًا من الجهاز واكتبوا التفريغ يدويًا. يبقى التسجيل على الجهاز دون تفريغ آلي."],
    "יש לי הרשאה להאזין להקלטה לצורך המחקר.": ["I have permission to play this recording for the study.", "لدي إذن بالاستماع إلى التسجيل لأغراض الدراسة."],
    "בחירת קובץ שמע מהמכשיר": ["Choose audio from this device", "اختيار ملف صوتي من الجهاز"],
    "לא ניתן לנגן את ההקלטה בדפדפן הזה. אפשר להמשיך בהזנת טקסט.": ["This browser cannot play the recording. You can still enter text.", "يتعذّر تشغيل التسجيل في هذا المتصفح. يمكنكم متابعة إدخال النص."],
    "כל שורה שאינה ריקה נשמרת כקטע. השאירו את הנוסח המקורי, כולל מעבר בין שפות.": ["Each non-empty line becomes a segment. Keep the original wording, including language switches.", "يُحفظ كل سطر غير فارغ كمقطع. حافظوا على النص الأصلي بما فيه الانتقال بين اللغات."],
    "המקור וההרשאה": ["Source and permission", "المصدر والإذن"],
    'שלבי ניתוח איכותני': ['Qualitative analysis stages', 'مراحل التحليل النوعي'],
    'הגדרת המחקר השתנתה. בדקו את ההשפעה על הניתוח ואשרו את ההגדרה מחדש. התמלילים נשמרים.': ['The study setup changed. Review its impact on the analysis and approve the setup again. Transcripts are preserved.', 'تغيّر إعداد البحث. راجعوا أثره في التحليل واعتمدوا الإعداد مجددًا. تبقى التفريغات محفوظة.'],
    'הגדרת המחקר': ['Research setup', 'إعداد البحث'],
    'ראיונות ותמלול': ['Interviews and transcripts', 'المقابلات والتفريغ'],
    'שלב 1 · ראיונות ותמלול': ['Stage 1 · Interviews and transcripts', 'المرحلة 1 · المقابلات والتفريغ'],
    'ראיונות במחקר': ['Study interviews', 'مقابلات الدراسة'],
    'הוספת תמליל': ['Add transcript', 'إضافة تفريغ'],
    'טרם נוספו תמלילים למחקר הזה.': ['There are no transcripts for this study yet.', 'لم تتم إضافة تفريغات لهذه الدراسة بعد.'],
    'קוד משתתף': ['Participant code', 'رمز المشارك'],
    'שפת הריאיון': ['Interview language', 'لغة المقابلة'],
    'תאריך הריאיון': ['Interview date', 'تاريخ المقابلة'],
    'קובץ תמליל (TXT)': ['Transcript file (TXT)', 'ملف التفريغ (TXT)'],
    'או הדבקת תמליל': ['Or paste a transcript', 'أو الصقوا نص التفريغ'],
    'יש לי הרשאה לשמור את התמליל ולעבוד איתו במחקר.': ['I have permission to store and use this transcript in the study.', 'لدي إذن بحفظ هذا التفريغ واستخدامه في الدراسة.'],
    'שמירת תמליל': ['Save transcript', 'حفظ التفريغ'],
    'התמליל נשמר במחקר.': ['The transcript was saved to the study.', 'تم حفظ التفريغ في الدراسة.'],
    'התמליל המאושר': ['Approved transcript', 'التفريغ المعتمد'],
    'תמליל לבדיקה': ['Transcript for review', 'تفريغ للمراجعة'],
    'חזרה לראיונות': ['Back to interviews', 'العودة إلى المقابلات'],
    'גרסת תמליל': ['Transcript version', 'نسخة التفريغ'],
    'קריאה בלבד': ['Read-only', 'للقراءة فقط'],
    'נוסח המקור': ['Original transcript', 'نص التفريغ الأصلي'],
    'קטעי תמליל': ['Transcript segments', 'مقاطع التفريغ'],
    'קטע': ['Segment', 'مقطع'],
    'הקודמים': ['Previous', 'السابقة'],
    'הבאים': ['Next', 'التالية'],
    'קטעים לבדיקה': ['Segments to review', 'مقاطع للمراجعة'],
    'אין קטעים מסומנים לבדיקה.': ['No segments are flagged for review.', 'لا توجد مقاطع محددة للمراجعة.'],
    'לבדיקה': ['Needs review', 'بحاجة إلى مراجعة'],
    'סימון לבדיקה': ['Flag for review', 'تحديد للمراجعة'],
    'קישור לקטע': ['Link to segment', 'رابط إلى المقطع'],
    'מזכר קריאה': ['Familiarization memo', 'مذكرة القراءة'],
    'תצפיות, שאלות ראשוניות וקשר אפשרי למחקר': ['Observations, initial questions, and possible relevance to the study', 'ملاحظات وأسئلة أولية وصلات محتملة بالدراسة'],
    'שמירת טיוטת תמליל': ['Save transcript draft', 'حفظ مسودة التفريغ'],
    'אישור התמליל': ['Approve transcript', 'اعتماد التفريغ'],
    'טיוטת התמליל נשמרה.': ['The transcript draft was saved.', 'تم حفظ مسودة التفريغ.'],
    'התמליל אושר.': ['The transcript was approved.', 'تم اعتماد التفريغ.'],
    'מוכן לקידוד': ['Ready for coding', 'جاهز للترميز'],
    'ממתין לאישור הגדרת המחקר': ['Awaiting research setup approval', 'بانتظار اعتماد إعداد البحث'],
    'ממתין לאישור גרסת התמליל הנוכחית': ['Awaiting approval of the current transcript version', 'بانتظار اعتماد نسخة التفريغ الحالية'],
    'טוען ראיונות…': ['Loading interviews…', 'جار تحميل المقابلات…'],
    'הטעינה מחדש': ['Reload', 'إعادة التحميل'],
    'אשרו שיש הרשאה לשמירת התמליל ולעבודה איתו במחקר.': ['Confirm permission to store and use the transcript in the study.', 'أكدوا إذن حفظ التفريغ واستخدامه في الدراسة.'],
    'בחרו קובץ TXT או הדביקו תמליל.': ['Choose a TXT file or paste a transcript.', 'اختاروا ملف TXT أو الصقوا نص التفريغ.'],
    'יש לטעון קובץ TXT אחד בקידוד UTF-8.': ['Upload one UTF-8 encoded TXT file.', 'ارفعوا ملف TXT واحدًا بترميز UTF-8.'],
    'הזינו תמליל תקין עד 160,000 תווים.': ['Enter a valid transcript of up to 160,000 characters.', 'أدخلوا نص تفريغ صالحًا حتى 160 ألف حرف.'],
    'התמליל כולל יותר מ־2,000 קטעים. חלקו את הקובץ לפני העלאה.': ['The transcript contains over 2,000 segments. Split it before uploading.', 'يضم التفريغ أكثر من 2,000 مقطع. قسّموه قبل الرفع.'],
    'הזינו קוד משתתף עד 32 תווים.': ['Enter a participant code of up to 32 characters.', 'أدخلوا رمز مشارك لا يتجاوز 32 حرفًا.'],
    'הזינו את שפת הריאיון.': ['Enter the interview language.', 'أدخلوا لغة المقابلة.'],
    'תאריך הריאיון אינו תקין.': ['Invalid interview date.', 'تاريخ المقابلة غير صالح.'],
    'מזהה הריאיון אינו תקין.': ['The interview ID is invalid.', 'معرّف المقابلة غير صالح.'],
    'כבר קיים ריאיון עם המזהה הזה.': ['An interview already uses this ID.', 'توجد مقابلة بهذا المعرّف بالفعل.'],
    'הריאיון לא נמצא במחקר הזה.': ['This interview was not found in the study.', 'المقابلة غير موجودة في هذه الدراسة.'],
    'גרסת התמליל לא נמצאה.': ['Transcript version not found.', 'نسخة التفريغ غير موجودة.'],
    'כל קטע בתמליל חייב להכיל טקסט.': ['Each transcript segment must contain text.', 'يجب أن يحتوي كل مقطع تفريغ على نص.'],
    'רשימת קטעי התמליל אינה תקינה.': ['The list of transcript segments is invalid.', 'قائمة مقاطع التفريغ غير صالحة.'],
    'מזהה קטע התמליל אינו תקין.': ['The transcript segment ID is invalid.', 'معرّف مقطع التفريغ غير صالح.'],
    'מזכר הריאיון ארוך מדי.': ['The interview memo is too long.', 'مذكرة المقابلة أطول من الحد المسموح.'],
    'פעולת תמלול אינה נתמכת.': ['This transcript action is unsupported.', 'هذا الإجراء على التفريغ غير مدعوم.'],
    'סיימו לבדוק את הקטעים המסומנים לפני האישור.': ['Review the flagged segments before approving.', 'راجعوا المقاطع المحددة قبل الاعتماد.'],
    'התמליל עודכן בחלון אחר. פתחו את הגרסה העדכנית.': ['The transcript changed in another window. Open the latest version.', 'تغير التفريغ في نافذة أخرى. افتحوا النسخة الأحدث.']
});
const interviewPageSize = 12;
const transcriptTextLimit = 160000;
const transcriptMemoLimit = 20000;
const interviewText = (label) => esc(uiText(label));
const showInterviews = (paperId, route = {}) => go('qualitative', paperId, { interviews: route });
function interviewHash(interview, version, segment) {
    return '#analyses/qualitative/' + encodeURIComponent(interview.paperId) +
        '/interviews/' + interview.id + '/' + version.id + (segment ? '/' + segment.id : '');
}
function interviewSourceLabel(kind) {
    const labels = { recording: 'הקלטה מקומית', text: 'טקסט שהוזן', txt: 'קובץ תמליל (TXT)' };
    return interviewText(kind ? labels[kind] : 'המקור לא תועד');
}
function interviewSourceDetails(interview) {
    const t = interviewText;
    const source = interview.source;
    return '<details class="interview-source"><summary>' + t('המקור וההרשאה') + ' · ' + interviewSourceLabel(source?.kind) + '</summary>' +
        '<p>' + (interview.consentConfirmedAt ? t('ההרשאה אושרה בתאריך') + ' <bdi>' + esc(date(interview.consentConfirmedAt)) + '</bdi>' : t('לא תועד אישור שימוש')) + '</p>' +
        (source?.recordingCode ? '<p>' + t('קוד הקלטה') + ' <bdi>' + esc(source.recordingCode) + '</bdi>' +
            (source.duration ? ' · <bdi dir="ltr">' + esc(source.duration) + '</bdi>' : '') + '</p>' : '') +
        (source?.restrictions ? '<strong>' + t('תנאי שימוש והגבלות') + '</strong><p class="interview-copy" dir="auto">' + esc(source.restrictions) + '</p>' : '') +
        '</details>';
}
// The unnamed file control lives outside the form. No recording or filename enters a request.
function interviewPlayback(root) {
    const t = interviewText;
    const box = document.createElement('details');
    box.className = 'interview-source interview-playback';
    box.innerHTML = '<summary>' + t('האזנה ותמלול ידני') + '</summary>' +
        '<p class="qualitative-help">' + t('בחרו הקלטה מהמכשיר והקלידו את התמליל. ההקלטה נשארת במכשיר, ללא תמלול אוטומטי.') + '</p>' +
        '<label class="interview-checkbox"><input type="checkbox" data-playback-permission><span>' + t('יש לי הרשאה להאזין להקלטה לצורך המחקר.') + '</span></label>' +
        '<label>' + t('בחירת קובץ שמע מהמכשיר') + '<input data-local-recording type="file" accept="audio/*" disabled></label>' +
        '<audio controls hidden preload="metadata"></audio><p role="alert" hidden></p>';
    root.prepend(box);
    const permission = box.querySelector('[data-playback-permission]');
    const input = box.querySelector('[data-local-recording]');
    const audio = box.querySelector('audio');
    const message = box.querySelector('[role="alert"]');
    let url = '';
    function release() {
        if (url) {
            audio.pause();
            audio.removeAttribute('src');
            audio.load();
            URL.revokeObjectURL(url);
            url = '';
        }
        audio.hidden = message.hidden = true;
    }
    const observer = new MutationObserver(() => {
        if (!box.isConnected) {
            observer.disconnect();
            release();
        }
    });
    observer.observe(document.body, { childList: true, subtree: true });
    permission.onchange = () => {
        input.disabled = !permission.checked;
        if (input.disabled) {
            input.value = '';
            release();
        }
    };
    function unavailable() {
        message.textContent = interviewText('לא ניתן לנגן את ההקלטה בדפדפן הזה. אפשר להמשיך בהזנת טקסט.');
        message.hidden = false;
    }
    audio.onerror = () => { if (url)
        unavailable(); };
    input.onchange = () => {
        release();
        const file = input.files?.[0];
        if (!permission.checked || !file)
            return;
        if (!/\.(mp3|wav|m4a|ogg|opus|webm|flac|aac)$/i.test(file.name))
            return unavailable();
        url = URL.createObjectURL(file);
        audio.src = url;
        audio.hidden = false;
    };
}
function interviewImportForm() {
    const t = interviewText;
    return '<form class="qualitative-section interview-import" data-interview-import>' +
        '<h3 tabindex="-1">' + t('הוספת תמליל') + '</h3>' +
        '<fieldset class="qualitative-form-fields"><div class="qualitative-fields">' +
        '<label>' + t('קוד משתתף') + '<input name="participantCode" required maxlength="32" dir="auto" placeholder="P01"></label>' +
        '<label>' + t('שפת הריאיון') + '<input name="language" required maxlength="80" dir="auto"></label>' +
        '<label>' + t('תאריך הריאיון') + '<input name="date" type="date"></label>' +
        '<label>' + t('מקור הריאיון') + '<select name="sourceKind"><option value="text">' + t('נוסח המקור') + '</option>' +
        '<option value="recording">' + t('הקלטה מקומית') + '</option></select></label></div>' +
        '<div class="qualitative-fields" data-recording-fields hidden>' +
        '<label>' + t('קוד הקלטה') + '<input type="text" maxlength="64" name="recordingCode" placeholder="R01" dir="auto"></label>' +
        '<label>' + t('משך ההקלטה, אם ידוע') + '<input type="text" name="duration" placeholder="00:00:00" dir="ltr" maxlength="9"></label></div>' +
        '<label>' + t('תנאי שימוש והגבלות') + '<textarea name="restrictions" rows="2" dir="auto" maxlength="1000" placeholder="' + t('תיעוד בלבד. הזינו קודים במקום שמות.') + '"></textarea></label>' +
        '<div class="qualitative-fields"><label>' + t('קובץ תמליל (TXT)') + '<input name="file" type="file" accept=".txt,text/plain"></label>' +
        '</div><label>' + t('או הדבקת תמליל') +
        '<textarea name="sourceText" dir="auto" rows="7" maxlength="' + transcriptTextLimit + '"></textarea></label>' +
        '<span class="qualitative-help">' + t('כל שורה שאינה ריקה נשמרת כקטע. השאירו את הנוסח המקורי, כולל מעבר בין שפות.') + '</span>' +
        '<label class="interview-checkbox"><input name="consent" type="checkbox" required>' +
        '<span>' + t('יש לי הרשאה לשמור את התמליל ולעבוד איתו במחקר.') + '</span></label>' +
        '<div class="qualitative-actions qualitative-footer">' +
        '<p data-interview-feedback role="alert" hidden></p>' +
        '<button type="button" data-interview-cancel>' + t('ביטול') + '</button>' +
        '<button type="submit" class="primary">' + t('שמירת תמליל') + '</button></div></fieldset></form>';
}
function interviewInventory(interviews, setupReady) {
    const t = interviewText;
    const ready = setupReady ? interviews.filter(row => row.readyForCoding).length : 0;
    return '<section class="qualitative-section" aria-label="' + t('ראיונות במחקר') + '">' +
        '<div class="qualitative-section-header"><h3>' + t('ראיונות במחקר') + '</h3>' +
        '<button type="button" class="primary" data-interview-new>' + t('הוספת תמליל') + '</button></div>' +
        (!interviews.length ? empty('טרם נוספו תמלילים למחקר הזה.') :
            '<div class="interview-progress" data-interview-counts><span>' + t('מוכנים לקידוד') + ' <bdi>' + ready + '</bdi></span>' +
                '<span>' + t('ממתינים לבדיקה או לאישור') + ' <bdi>' + (interviews.length - ready) + '</bdi></span></div>' +
                '<div class="interview-list">' + interviews.map(interview => '<button type="button" class="interview-tile" data-interview-open="' + esc(interview.id) + '">' +
                '<strong><bdi>' + esc(interview.participantCode) + '</bdi></strong>' +
                '<span><bdi>' + esc(interview.language) + '</bdi>' +
                (interview.date ? ' · <time datetime="' + esc(interview.date) + '">' + esc(date(interview.date)) + '</time>' : '') +
                '</span><span>' + interviewSourceLabel(interview.sourceKind) + '</span>' +
                '<span class="interview-badge" data-approved="' + (interview.current.status === 'approved') + '">' +
                t(interview.current.status === 'approved' ? 'התמליל המאושר' : 'תמליל לבדיקה') +
                ' <bdi>· ' + interview.current.number + '</bdi></span>' +
                '<span data-interview-readiness>' + t(!interview.consentRecorded ? 'לא תועד אישור שימוש' :
                interview.current.status === 'draft' ? 'הקטעים המסומנים' : !setupReady ? 'ממתין לאישור הגדרת המחקר' :
                    interview.readyForCoding ? 'מוכן לקידוד' : 'נדרשת בדיקה מול הגדרת המחקר הנוכחית') +
                (interview.current.status === 'draft' && interview.consentRecorded ? ' <bdi>' + interview.current.reviewCount + '</bdi>' : '') +
                '</span></button>').join('') + '</div>') +
        '</section>';
}
const interviewSpeakers = { participant: 'משתתף', interviewer: 'מראיין', other: 'דובר אחר', unknown: 'דובר לא ידוע' };
function segmentAnnotations(item, original, editing) {
    const t = interviewText;
    const labels = { speakerCode: 'קוד דובר', timestamp: 'זמן התחלה, אם ידוע', language: 'שפה, ניב או מעבר בין שפות',
        translation: 'תרגום נפרד', translationLanguage: 'שפת התרגום', reviewNote: 'הערת בדיקה או הסבר לתיקון' };
    const field = (key, multiline = false) => {
        const value = esc(item[key] || '');
        if (!editing)
            return value ? '<div><strong>' + t(labels[key]) + '</strong><p class="interview-copy" dir="auto">' + value + '</p></div>' : '';
        const attr = 'data-annotation="' + key + '" maxlength="' + TranscriptReview.limits[key] + '"';
        const direction = key === 'timestamp' ? 'dir="ltr" placeholder="00:00:00"' : 'dir="auto"';
        return '<label>' + t(labels[key]) + (multiline
            ? '<textarea rows="2" ' + attr + ' ' + direction + '>\n' + value + '</textarea>'
            : '<input type="text" ' + attr + ' ' + direction + ' value="' + value + '">') + '</label>';
    };
    const speaker = item.speaker ? t(interviewSpeakers[item.speaker]) : '';
    const speakerField = editing ? '<label>' + t('תפקיד הדובר') + '<select data-annotation="speaker">' +
        '<option value="">' + t('בחרו דובר') + '</option>' + TranscriptReview.speakers.map(role => '<option value="' + role + '" ' + (role === item.speaker ? 'selected' : '') + '>' + t(interviewSpeakers[role]) + '</option>').join('') +
        '</select></label>' : speaker ? '<strong>' + speaker + '</strong>' : '';
    const details = field('speakerCode') + field('language') + field('translationLanguage') + field('translation', true);
    const note = TranscriptReview.needsNote(item, original) || item.reviewNote;
    const originalCopy = '<details class="interview-original" ' + (original === item.text ? 'hidden' : '') + '><summary>' + t('הקטע המקורי') +
        '</summary><p class="interview-copy" dir="auto">' + esc(original) + '</p></details>';
    if (!editing)
        return '<div class="interview-annotations"><div class="qualitative-fields">' + speakerField + field('timestamp') +
            details + '</div>' + originalCopy + field('reviewNote') + '</div>';
    return '<div class="interview-annotations"><div class="qualitative-fields">' + speakerField + field('timestamp') + '</div>' +
        originalCopy + '<div data-review-note ' + (note ? '' : 'hidden') + '>' + field('reviewNote', true) + '</div>' +
        '<details class="interview-languages"><summary>' + t('פרטי דובר, שפה ותרגום') +
        (item.translationLanguage ? ' · <bdi>' + esc(item.translationLanguage) + '</bdi>' : '') + '</summary>' +
        '<div class="qualitative-fields">' + details + '</div></details></div>';
}
function interviewSegment(interview, version, segment, number, editing, original) {
    const t = interviewText;
    const label = t('קטע') + ' <bdi>' + number + '</bdi>';
    return '<li class="interview-segment" tabindex="-1" data-transcript-line="' + esc(segment.id) + '">' +
        '<div class="qualitative-section-header"><strong>' + label + '</strong>' +
        (editing
            ? '<label class="interview-checkbox"><input type="checkbox" data-segment-review ' + (segment.review ? 'checked' : '') +
                '><span>' + t('סימון לבדיקה') + '</span></label>'
            : (segment.review ? '<span class="interview-badge">' + t('לבדיקה') + '</span>' : '') +
                (version.status === 'approved' ? '<a class="interview-link" href="' + esc(interviewHash(interview, version, segment)) +
                    '" aria-label="' + t('קישור לקטע') + ' ' + number + '">' + t('קישור לקטע') + '</a>' : '')) +
        '</div>' +
        (editing
            ? '<div class="interview-line-editor"><textarea dir="auto" rows="3" aria-label="' + t('קטע') + ' ' + number + '" ' +
                'maxlength="' + transcriptTextLimit + '" data-segment-text>\n' + esc(segment.text) + '</textarea></div>'
            : '<p class="interview-copy" dir="auto">' + esc(segment.text) + '</p>') +
        segmentAnnotations(segment, original, editing) + '</li>';
}
function interviewEditor(data, draft, index, onlyReview) {
    const t = interviewText;
    const interview = data.interview;
    const selected = interview.selected;
    const originals = TranscriptReview.lines(interview.sourceText);
    const current = selected.id === interview.current.id;
    const editing = !!draft;
    const items = (draft || selected).segments.map((segment, i) => ({ segment, number: i + 1 }));
    const visible = onlyReview ? items.filter(item => item.segment.review) : items;
    const total = Math.max(1, Math.ceil(visible.length / interviewPageSize));
    const page = Math.min(index, total - 1);
    const memo = editing ? draft.memo : selected.memo;
    const summary = editing ? draft.summary : selected.summary || '';
    const repeatReview = current && selected.status === 'approved' && data.setupApproved && !interview.readyForCoding;
    const ready = !current ? 'גרסה קודמת' : !data.setupApproved ? 'ממתין לאישור הגדרת המחקר' :
        repeatReview ? 'נדרשת בדיקה מול הגדרת המחקר הנוכחית' :
            interview.readyForCoding ? 'מוכן לקידוד' : 'ממתין לאישור גרסת התמליל הנוכחית';
    const readOnly = !current || selected.status === 'approved';
    const status = readOnly && !editing ? 'גרסה מאושרת' : 'תמליל לבדיקה';
    return '<form class="qualitative-section interview-editor" data-interview-editor>' +
        '<fieldset class="qualitative-form-fields"><div class="qualitative-section-header">' +
        '<div><button type="button" data-interview-back>' + t('חזרה לראיונות') + '</button>' +
        '<h3 class="interview-title"><bdi>' + esc(interview.participantCode) + '</bdi></h3>' +
        '<p class="qualitative-help"><bdi>' + esc(interview.language) + '</bdi>' +
        (interview.date ? ' · <time datetime="' + esc(interview.date) + '">' + esc(date(interview.date)) + '</time>' : '') + '</p></div>' +
        '<span class="interview-badge" data-approved="' + (ready === 'מוכן לקידוד' && !editing) + '">' +
        t(editing && readOnly ? 'ממתין לאישור גרסת התמליל הנוכחית' : ready) + '</span></div>' +
        '<div class="qualitative-summary"><div><strong>' + t(status) + '</strong>' +
        ' <bdi>' + (selected.number + Number(editing && readOnly)) + '</bdi>' +
        (readOnly && !editing ? ' · ' + t('קריאה בלבד') : '') +
        (selected.approvedAt && !editing ? '<time datetime="' + esc(selected.approvedAt) + '">' + esc(date(selected.approvedAt)) + '</time>' : '') +
        '</div>' +
        (!editing && current && readOnly ? '<button type="button" data-transcript-revise>' + t('פתיחת גרסה חדשה') + '</button>' : '') +
        (interview.versions.length > 1
            ? '<label>' + t('גרסת תמליל') + '<select data-transcript-version>' +
                interview.versions.map(version => '<option value="' + esc(version.id) + '" ' + (version.id === selected.id ? 'selected' : '') + '>' +
                    version.number + ' · ' + t(version.status === 'approved' ? 'גרסה מאושרת' : 'טיוטה') + '</option>').join('') +
                '</select></label>' : '') +
        '</div>' + (readOnly && !editing ? qualitativeAttribution(selected) : '') +
        (repeatReview && !editing ? '<p class="qualitative-notice" data-interview-revalidate>' +
            t('כדי להכין את התמליל לקידוד, פתחו גרסה חדשה ובדקו אותה מול הגדרת המחקר המאושרת.') + '</p>' : '') +
        interviewSourceDetails(interview) + '<details class="interview-source"><summary>' + t('נוסח המקור') + '</summary>' +
        '<div class="interview-copy" dir="auto">' + esc(interview.sourceText) + '</div></details>' +
        '<section aria-label="' + t('קטעי תמליל') + '">' +
        '<div class="qualitative-section-header"><h3>' + t('קטעי תמליל') + '</h3>' +
        '<button type="button" data-interview-filter aria-pressed="' + onlyReview + '">' + t('קטעים לבדיקה') + '</button></div>' +
        (editing ? '<p class="qualitative-help">' + t('ציינו דובר בכל קטע. הוסיפו זמנים רק אם הם ידועים. תעדו תיקונים וקטעים לא ברורים בלי לנחש את הנוסח.') + '</p>' : '') +
        (visible.length ? '<ol class="interview-segments">' +
            visible.slice(page * interviewPageSize, (page + 1) * interviewPageSize)
                .map(({ segment, number }) => interviewSegment(interview, selected, segment, number, editing, originals[number - 1])).join('') + '</ol>'
            : '<p class="qualitative-help" role="status">' + t('אין קטעים מסומנים לבדיקה.') + '</p>') +
        (total > 1 ? '<div class="interview-pagination">' +
            '<button type="button" data-interview-page="' + (page - 1) + '" ' + (page === 0 ? 'disabled' : '') + '>' +
            t('הקודמים') + '</button><span dir="ltr">' + (page + 1) + ' / ' + total + '</span>' +
            '<button type="button" data-interview-page="' + (page + 1) + '" ' + (page === total - 1 ? 'disabled' : '') + '>' +
            t('הבאים') + '</button></div>' : '') + '</section>' +
        (editing
            ? '<section class="interview-review"><h3>' + t('בדיקת הריאיון המלא') + '</h3>' +
                '<label>' + t('סיכום הריאיון') + '<textarea name="summary" dir="auto" rows="4" placeholder="' +
                t('תארו את הריאיון כולו, כולל נקודות שונות או סותרות.') + '" maxlength="' + transcriptMemoLimit + '">\n' + esc(summary) + '</textarea></label>' +
                '<label>' + t('מזכר קריאה') + '<textarea name="memo" dir="auto" rows="3" placeholder="' +
                t('תצפיות, שאלות ראשוניות וקשר אפשרי למחקר') + '" maxlength="' + transcriptMemoLimit + '">\n' + esc(memo) + '</textarea></label>' +
                (!data.setupApproved ? '<p class="qualitative-help">' + t('אפשר לאשר את התמליל כעת. לאחר אישור הגדרת המחקר תידרש בדיקה חוזרת לפני הקידוד.') + '</p>' : '') +
                qualitativeAttribution(undefined, draft.researcherName) +
                '<label class="qualitative-confirm"><input type="checkbox" name="reviewedAll" ' + (draft.reviewedAll ? 'checked' : '') + '><span>' +
                t('קראתי את הריאיון כולו ובדקתי את התמליל, התיקונים והתרגומים מול המקור.') + '</span></label></section>' +
                '<div class="qualitative-actions qualitative-footer"><p data-interview-feedback role="alert" hidden></p>' +
                '<button type="submit" value="draft">' + t('שמירת טיוטת תמליל') + '</button>' +
                '<button type="submit" value="approve" class="primary">' + t('אישור התמליל') + '</button></div>'
            : (summary ? '<section><h3>' + t('סיכום הריאיון') + '</h3><p class="interview-copy" dir="auto">' + esc(summary) + '</p></section>' : '') +
                (memo ? '<section><h3>' + t('מזכר קריאה') + '</h3><p class="interview-copy" dir="auto">' + esc(memo) + '</p></section>' : '')) +
        '</fieldset></form>';
}
async function importedTranscript(form) {
    const pasted = form.get('sourceText');
    const file = form.get('file');
    if (file?.name && pasted.trim())
        throw Error('בחרו קובץ TXT או הדביקו תמליל.');
    if (!file?.name)
        return pasted;
    if (!/\.txt$/i.test(file.name) || file.size > transcriptTextLimit * 4 + 3) {
        throw Error('יש לטעון קובץ TXT אחד בקידוד UTF-8.');
    }
    try {
        return new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(await file.arrayBuffer());
    }
    catch {
        throw Error('יש לטעון קובץ TXT אחד בקידוד UTF-8.');
    }
}
async function mountQualitativeInterviews(root, paper, route) {
    root.innerHTML = '<p role="status">' + interviewText('טוען ראיונות…') + '</p>';
    const query = new URLSearchParams({ paperId: paper.id });
    if (route.interviewId)
        query.set('interviewId', route.interviewId);
    if (route.versionId)
        query.set('versionId', route.versionId);
    let data;
    try {
        data = await api(('/api/qualitative-interviews?' + query));
    }
    catch (error) {
        if (!root.isConnected)
            return;
        root.removeAttribute('aria-busy');
        root.innerHTML = '<p role="alert">' + interviewText(error.message) + '</p>' +
            '<button type="button">' + interviewText(route.interviewId ? 'חזרה לראיונות' : 'הטעינה מחדש') + '</button>';
        root.querySelector('button').addEventListener('click', () => showInterviews(paper.id));
        return;
    }
    if (!root.isConnected)
        return;
    root.removeAttribute('aria-busy');
    let importing = false;
    let requestId = '';
    let busy = false;
    let onlyReview = false;
    let draft = null;
    let originals = TranscriptReview.lines(data.interview?.sourceText || '');
    const current = () => data.interview?.selected;
    const editable = () => current()?.id === data.interview?.current.id && current()?.status === 'draft';
    const startDraft = () => {
        const { segments, memo, summary = '' } = current();
        draft = { segments: segments.map(segment => ({ ...segment })), memo, summary, reviewedAll: false, researcherName: '' };
    };
    if (editable())
        startDraft();
    const selectedLine = current()?.segments.findIndex(segment => segment.id === route.segmentId) ?? -1;
    let page = selectedLine < 0 ? 0 : Math.floor(selectedLine / interviewPageSize);
    const panel = document.createElement('div');
    root.replaceChildren(panel);
    const refreshPlayback = () => {
        const show = !!root.querySelector('[name="sourceKind"] option[value="recording"]:checked') ||
            data.interview?.sourceKind === 'recording';
        const player = root.querySelector('.interview-playback');
        if (show && !player)
            interviewPlayback(root);
        if (!show)
            player?.remove();
    };
    const renderPanel = () => {
        const pending = data.setupReviewPending || !!QualitativeSetup.pendingReview(paper, qualitativeDrafts.get(paper.id)?.draft);
        const notice = pending ? '<p class="qualitative-notice" data-interview-setup-review>' +
            interviewText('הגדרת המחקר השתנתה. בדקו את ההשפעה על הניתוח ואשרו את ההגדרה מחדש. התמלילים נשמרים.') + '</p>' : '';
        panel.innerHTML = notice + (data.interview ? interviewEditor(pending ? { ...data, setupApproved: false } : data, draft, page, onlyReview)
            : importing ? interviewImportForm() : interviewInventory(data.interviews, !!data.setupApproved && !pending));
        refreshPlayback();
    };
    renderPanel();
    if (selectedLine >= 0) {
        const line = root.querySelector('[data-transcript-line="' + CSS.escape(route.segmentId) + '"]');
        line?.scrollIntoView({ block: 'center' });
        line?.focus({ preventScroll: true });
    }
    root.addEventListener('click', event => {
        const button = event.target.closest('button[type="button"]');
        if (!button || busy)
            return;
        const controls = button.dataset;
        if (controls.interviewOpen)
            return showInterviews(paper.id, { interviewId: controls.interviewOpen });
        if (Object.hasOwn(controls, 'interviewBack'))
            return showInterviews(paper.id);
        if (Object.hasOwn(controls, 'interviewNew')) {
            importing = true;
            requestId = uid();
            renderPanel();
            root.querySelector('h3').focus();
        }
        else if (Object.hasOwn(controls, 'interviewCancel')) {
            if (panel.hasAttribute('data-interview-unsaved') && !confirm(uiText('לצאת בלי לשמור את השינויים בתמליל?')))
                return;
            panel.removeAttribute('data-interview-unsaved');
            importing = false;
            renderPanel();
            root.querySelector('[data-interview-new]').focus();
        }
        else if (Object.hasOwn(controls, 'transcriptRevise')) {
            startDraft();
            renderPanel();
            root.querySelector('[data-segment-text]')?.focus();
        }
        else if (Object.hasOwn(controls, 'interviewFilter')) {
            onlyReview = !onlyReview;
            page = 0;
            renderPanel();
            root.querySelector('[data-interview-filter]').focus();
        }
        else if (controls.interviewPage !== undefined) {
            page = Number(controls.interviewPage);
            renderPanel();
            root.querySelector('[data-transcript-line]')?.focus();
        }
    });
    root.addEventListener('change', event => {
        if (event.target.matches('[name="sourceKind"]')) {
            const recording = event.target.value === 'recording';
            root.querySelector('[data-recording-fields]').hidden = !recording;
            root.querySelector('[name="recordingCode"]').required = recording;
            refreshPlayback();
            if (recording)
                root.querySelector('.interview-playback').open = true;
        }
        if (event.target.matches('[data-transcript-version]') && !busy) {
            const version = event.target;
            showInterviews(paper.id, { interviewId: data.interview.id, versionId: version.value });
            if (root.isConnected)
                version.value = current().id;
        }
    });
    root.addEventListener('input', event => {
        const input = event.target;
        if (busy)
            return;
        if (input.closest('[data-interview-import]'))
            panel.setAttribute('data-interview-unsaved', '');
        if (!draft)
            return;
        if (!input.closest('[data-interview-editor]') || input.matches('[data-transcript-version]'))
            return;
        panel.setAttribute('data-interview-unsaved', '');
        panel.querySelector('#interview-segment-error')?.remove();
        panel.querySelectorAll('[aria-invalid]').forEach(field => {
            field.removeAttribute('aria-invalid');
            field.removeAttribute('aria-describedby');
        });
        panel.querySelector('[data-interview-feedback]').hidden = true;
        if (input.name === 'reviewedAll') {
            draft.reviewedAll = input.checked;
            return;
        }
        draft.reviewedAll = false;
        panel.querySelector('[name="reviewedAll"]').checked = false;
        if (input.dataset.qualField === 'researcherName') {
            draft.researcherName = input.value;
            return;
        }
        if (input.name === 'memo' || input.name === 'summary') {
            draft[input.name] = input.value;
            return;
        }
        const line = input.closest('[data-transcript-line]');
        if (!line)
            return;
        const index = draft.segments.findIndex(item => item.id === line.dataset.transcriptLine);
        const segment = draft.segments[index];
        if (input.matches('[data-segment-review]'))
            segment.review = input.checked;
        else if (input.matches('[data-segment-text]')) {
            segment.text = input.value;
            const original = originals[index];
            line.querySelector('.interview-original').hidden = original === segment.text;
            line.querySelector('[data-review-note]').hidden = !segment.reviewNote && !TranscriptReview.needsNote(segment, original);
        }
        else if (input.dataset.annotation === 'speaker') {
            segment.speaker = input.value;
        }
        else if (input.dataset.annotation && Object.hasOwn(TranscriptReview.limits, input.dataset.annotation)) {
            segment[input.dataset.annotation] = input.value;
        }
    });
    root.addEventListener('submit', async (event) => {
        event.preventDefault();
        if (busy)
            return;
        const form = event.target;
        const fields = form.querySelector('fieldset');
        const feedback = form.querySelector('[data-interview-feedback]');
        if (!fields || !feedback)
            return;
        const values = new FormData(form);
        feedback.hidden = true;
        const isImport = form.hasAttribute('data-interview-import');
        const approve = event.submitter?.value === 'approve';
        if (!isImport && draft) {
            const problem = TranscriptReview.firstIssue(draft.segments, originals, data.interview?.source?.duration, approve);
            if (problem) {
                onlyReview = false;
                page = Math.floor(problem.index / interviewPageSize);
                renderPanel();
                const line = panel.querySelectorAll('[data-transcript-line]')[problem.index % interviewPageSize];
                const selector = problem.field === 'text' ? '[data-segment-text]' :
                    problem.field === 'review' ? '[data-segment-review]' : '[data-annotation="' + problem.field + '"]';
                const input = line.querySelector(selector);
                const details = input.closest('details');
                if (details)
                    details.open = true;
                const alert = document.createElement('p');
                alert.className = 'qualitative-notice';
                alert.setAttribute('role', 'alert');
                alert.id = 'interview-segment-error';
                alert.textContent = uiText(problem.message);
                line.prepend(alert);
                input.setAttribute('aria-describedby', alert.id);
                input.setAttribute('aria-invalid', 'true');
                input.focus();
                return;
            }
            if (approve) {
                const missing = !draft.summary.trim() ? '[name="summary"]' : !draft.memo.trim() ? '[name="memo"]' : '';
                const noName = !qualitativeAccount() && !QualitativeSetup.validResearcherName(draft.researcherName);
                if (missing || noName || !draft.reviewedAll) {
                    const selector = missing || (noName ? '[data-qual-field="researcherName"]' : '[name="reviewedAll"]');
                    feedback.textContent = uiText(missing ? 'השלימו סיכום ומזכר קריאה לריאיון המלא.' :
                        noName ? QualitativeSetup.validationMessages.researcherName : 'אשרו שבדקתם את הריאיון המלא לפני האישור.');
                    feedback.hidden = false;
                    feedback.id = 'interview-review-error';
                    const field = form.querySelector(selector);
                    field.setAttribute('aria-invalid', 'true');
                    field.setAttribute('aria-describedby', feedback.id);
                    field.focus();
                    return;
                }
            }
        }
        busy = fields.disabled = true;
        try {
            const input = isImport
                ? { action: 'import', interviewId: requestId, participantCode: values.get('participantCode'),
                    language: values.get('language'), date: values.get('date'), consent: values.has('consent'),
                    source: { restrictions: values.get('restrictions'), ...(values.get('sourceKind') === 'recording'
                            ? { kind: 'recording', recordingCode: values.get('recordingCode'), duration: values.get('duration') }
                            : { kind: values.get('file')?.name ? 'txt' : 'text' }) },
                    sourceText: await importedTranscript(values) }
                : { action: 'save-version', interviewId: data.interview.id, expectedRevision: data.interview.revision,
                    segments: draft.segments, memo: draft.memo, summary: draft.summary, approve,
                    ...(approve ? { reviewedAll: draft.reviewedAll, setupVersionId: data.setupVersionId,
                        researcherName: qualitativeAccount() ? undefined : draft.researcherName } : {}) };
            const result = await queuedMutation('/api/qualitative-interviews', { ...input, paperId: paper.id });
            acceptSavedState(result.state);
            toast(uiText(isImport ? 'התמליל נשמר במחקר.' : approve ? 'התמליל אושר.' : 'טיוטת התמליל נשמרה.'));
            if (!root.isConnected)
                return;
            data = result;
            panel.removeAttribute('data-interview-unsaved');
            originals = TranscriptReview.lines(data.interview.sourceText);
            importing = false;
            onlyReview = false;
            draft = null;
            if (editable())
                startDraft();
            qualitativeInterviewRoute = { interviewId: data.interview.id };
            history.replaceState(null, '', qualitativeHash());
            renderPanel();
        }
        catch (error) {
            feedback.textContent = uiText(error.message);
            feedback.hidden = false;
        }
        finally {
            busy = fields.disabled = false;
        }
    });
}
