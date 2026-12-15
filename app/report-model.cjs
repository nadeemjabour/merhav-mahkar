// Generated from app/report-model.cts by npm run compile.
"use strict";
const terms = {
    "study": ["מזהה המחקר", "Study identifier", "معرّف الدراسة"],
    "method": ["שיטת הניתוח", "Analysis method", "طريقة التحليل"],
    "description": ["הגדרה", "Definition", "التعريف"],
    "inclusion": ["כללי הכללה", "Inclusion criteria", "معايير الإدراج"],
    "exclusion": ["כללי החרגה", "Exclusion criteria", "معايير الاستبعاد"],
    "alternative": ["פרשנויות חלופיות", "Alternative interpretations", "التفسيرات البديلة"],
    "countercases": ["מקרים סותרים וקולות מיעוט", "Contrary cases and minority accounts", "الحالات المناقضة وأصوات الأقلية"],
    "concept": ["רעיון מארגן", "Organizing concept", "الفكرة المنظّمة"],
    "meaning": ["משמעות", "Meaning", "الدلالة"],
    "parent": ["תמה ראשית", "Parent theme", "الموضوع الرئيسي"],
    "coherence": ["לכידות", "Coherence", "الاتساق"],
    "distinction": ["ייחוד", "Distinctiveness", "التميّز"],
    "refinement": ["בדיקה ושינויים", "Review and revisions", "المراجعة والتعديلات"],
    "unplaced": ["קודים מחוץ לקטגוריות", "Codes outside categories", "رموز خارج الفئات"],
    "profile": ["קוד משתתף", "Participant code", "رمز المشارك"],
    "relevance": ["רלוונטיות", "Relevance", "الصلة"],
    "context": ["הקשר", "Context", "السياق"],
    "audit": ["נתיב הראיות", "Evidence trail", "مسار الأدلة"],
    "segment": ["קטע", "Segment", "مقطع"],
    "language": ["שפה", "Language", "اللغة"],
    "sourceVersion": ["גרסאות מקור", "Source versions", "نسخ المصادر"],
    "qualitativeOnly": ["מענה איכותני בלבד. הרכיב הכמותי לא נבדק כאן.", "Qualitative assessment only. The quantitative component is outside this report.", "تقييم نوعي فقط. المكوّن الكمي خارج نطاق هذا التقرير."],
    "notAuthorized": ["אין נספחים מורשים בגרסה זו", "No authorized appendices in this version", "لا توجد ملاحق مصرح بها في هذه النسخة"],
    "emergent": ["ממצא שעלה מהחומר", "Emergent finding", "نتيجة ناشئة"],
    "researcher": ["החלטת החוקר", "Researcher decision", "قرار الباحث"],
    "reflexive-thematic": ["ניתוח תמטי רפלקסיבי", "Reflexive thematic analysis", "التحليل الموضوعاتي الانعكاسي"],
    "codebook-thematic": ["ניתוח תמטי עם ספר קודים", "Codebook thematic analysis", "التحليل الموضوعاتي بدليل رموز"],
    "framework": ["ניתוח מסגרת", "Framework analysis", "تحليل الإطار"],
    "content": ["ניתוח תוכן", "Content analysis", "تحليل المحتوى"],
    "grounded": ["תאוריה מעוגנת בשדה", "Grounded theory", "النظرية المجذّرة"],
    "narrative": ["ניתוח נרטיבי", "Narrative analysis", "التحليل السردي"],
    "phenomenology": ["ניתוח פנומנולוגי", "Phenomenology", "التحليل الظاهراتي"],
    "other": ["שיטה אחרת", "Other method", "طريقة أخرى"],
    "report": ["דוח מחקר איכותני", "Qualitative research report", "تقرير البحث النوعي"],
    "identity": ["פרטי המחקר והיקף הדוח", "Study details and scope", "تفاصيل الدراسة ونطاق التقرير"],
    "summary": ["תקציר וממצאים מרכזיים", "Executive summary and key findings", "الملخص وأبرز النتائج"],
    "problem": ["בעיית המחקר, מטרות ושאלות", "Research problem, objectives and questions", "مشكلة البحث والأهداف والأسئلة"],
    "classification": ["סיווג וגבולות המענה", "Classification and scope", "التصنيف وحدود الإجابة"],
    "procedures": ["שיטה והליכים שבוצעו בפועל", "Method and procedures performed", "المنهج والإجراءات المنفذة"],
    "profiles": ["מאפייני משתתפים ללא פרטים מזהים", "Anonymized participant profiles", "ملامح المشاركين دون معلومات تعريفية"],
    "interviews": ["סיכומי ראיונות ומזכרים", "Interview summaries and memos", "ملخصات المقابلات والمذكرات"],
    "coding": ["קודים וקטגוריות", "Codes and categories", "الرموز والفئات"],
    "themes": ["מפת תמות ומטריצת משתתפים", "Thematic map and participant matrix", "خريطة الموضوعات ومصفوفة المشاركين"],
    "findings": ["ממצאים לפי שאלת מחקר", "Findings by research question", "النتائج بحسب سؤال البحث"],
    "objectives": ["הערכת השגת המטרות", "Assessment of objectives", "تقييم تحقيق الأهداف"],
    "discussion": ["דיון, תאוריה וספרות מאומתת", "Discussion, theory and verified literature", "المناقشة والنظرية والأدبيات الموثقة"],
    "conclusions": ["מסקנות, תרומה והמלצות", "Conclusions, contribution and recommendations", "الاستنتاجات والإسهام والتوصيات"],
    "rigor": ["מגבלות, רפלקסיביות, איכות ואתיקה", "Limitations, reflexivity, quality and ethics", "القيود والانعكاسية والجودة والأخلاقيات"],
    "alignment": ["מטריצת התאמה וביקורת ראיות", "Alignment matrix and evidence audit", "مصفوفة المواءمة وتدقيق الأدلة"],
    "references": ["מקורות שאומתו בידי החוקר", "References verified by the researcher", "المراجع التي تحقق منها الباحث"],
    "appendix": ["נספח מורשה", "Authorized appendix", "ملحق مصرح به"],
    "title": ["כותרת הדוח", "Report title", "عنوان التقرير"],
    "scope": ["היקף הדוח", "Report scope", "نطاق التقرير"],
    "sampling": ["דגימה", "Sampling", "أخذ العينة"],
    "collection": ["איסוף הנתונים", "Data collection", "جمع البيانات"],
    "literatureLimits": ["מגבלות סקירת הספרות", "Limits of the literature review", "حدود مراجعة الأدبيات"],
    "contribution": ["תרומה למחקר", "Contribution", "الإسهام البحثي"],
    "limitations": ["מגבלות המחקר", "Study limitations", "قيود الدراسة"],
    "reflexivity": ["רפלקסיביות ומיקום החוקר", "Reflexivity and researcher position", "الانعكاسية وموقع الباحث"],
    "quality": ["בדיקות איכות שבוצעו", "Quality checks performed", "فحوص الجودة المنفذة"],
    "ethics": ["אתיקה, הסכמה והגבלות שימוש", "Ethics, consent and restrictions", "الأخلاقيات والموافقة وقيود الاستخدام"],
    "ai": ["גילוי על שימוש בבינה מלאכותית או היעדרו", "AI use or nonuse disclosure", "الإفصاح عن استخدام الذكاء الاصطناعي أو عدمه"],
    "proposals": ["הצעות בינה מלאכותית לעיון פרטי בלבד", "AI suggestions for private review only", "اقتراحات الذكاء الاصطناعي للمراجعة الخاصة فقط"],
    "finding": ["ממצא המבוסס על ראיות", "Evidence based finding", "نتيجة مستندة إلى الأدلة"],
    "interpretation": ["פרשנות החוקר", "Researcher interpretation", "تفسير الباحث"],
    "gap": ["פערים וגבולות המענה", "Evidence gaps and limits", "فجوات الأدلة وحدود الإجابة"],
    "conclusion": ["מסקנה", "Conclusion", "استنتاج"],
    "recommendation": ["המלצה או נימוק להימנעות מהמלצה", "Recommendation or reason to withhold one", "توصية أو سبب الامتناع عنها"],
    "coverage": ["הערכת המענה", "Assessment", "التقييم"],
    "pending": ["טרם הוערך", "Pending assessment", "بانتظار التقييم"],
    "supported": ["מענה מבוסס", "Supported answer", "إجابة مدعومة"],
    "partial": ["מענה חלקי", "Partial answer", "إجابة جزئية"],
    "insufficient": ["אין די ראיות", "Insufficient evidence", "أدلة غير كافية"],
    "excluded": ["שאלות ומטרות מחוץ למענה האיכותני", "Questions and objectives outside qualitative scope", "أسئلة وأهداف خارج النطاق النوعي"],
    "qualitative": ["איכותני", "Qualitative", "نوعي"],
    "quantitative": ["כמותי", "Quantitative", "كمي"],
    "mixed": ["משולב", "Mixed", "مختلط"],
    "undetermined": ["לא הוכרע", "Undetermined", "غير محسوم"],
    "component": ["הרכיב האיכותני בלבד", "Qualitative component only", "المكوّن النوعي فقط"],
    "question": ["שאלת מחקר", "Research question", "سؤال البحث"],
    "objective": ["מטרת מחקר", "Research objective", "هدف البحث"],
    "link": ["זיקה לתמות", "Linked themes", "الموضوعات المرتبطة"],
    "questions": ["שאלות מקושרות", "Linked questions", "الأسئلة المرتبطة"],
    "evidence": ["ראיות", "Evidence", "الأدلة"],
    "participant": ["משתתף", "Participant", "المشارك"],
    "interview": ["ריאיון", "Interview", "المقابلة"],
    "version": ["גרסה", "Version", "النسخة"],
    "code": ["קוד", "Code", "الرمز"],
    "category": ["קטגוריה", "Category", "الفئة"],
    "theme": ["תמה או ממצא", "Theme or finding", "موضوع أو نتيجة"],
    "role": ["תפקיד הראיה", "Evidence role", "دور الدليل"],
    "support": ["ראיה תומכת", "Supporting evidence", "دليل داعم"],
    "contradiction": ["ראיה סותרת", "Contradictory evidence", "دليل مناقض"],
    "set-aside": ["ראיה שהושארה בחוץ", "Evidence set aside", "دليل مستبعد"],
    "minority": ["קול מיעוט", "Minority account", "صوت أقلية"],
    "absent": ["נבדק ללא ראיה", "Reviewed without evidence", "تمت المراجعة دون دليل"],
    "not-elicited": ["הנושא לא עלה", "Topic not elicited", "لم يُطرح الموضوع"],
    "translation": ["תרגום הקטע המלא", "Translation of the full segment", "ترجمة المقطع الكامل"],
    "original": ["ציטוט מקורי", "Original quotation", "الاقتباس الأصلي"],
    "reason": ["נימוק", "Rationale", "المبرر"],
    "memo": ["מזכר", "Memo", "مذكرة"],
    "verified": ["אימתתי את המקור", "I verified the source", "تحققت من المصدر"],
    "verification": ["איך והיכן נבדק המקור", "How and where the source was checked", "كيف وأين جرى التحقق من المصدر"],
    "relation": ["כיצד המקור תומך בממצא או חולק עליו", "How the source supports or challenges the finding", "كيف يدعم المصدر النتيجة أو يخالفها"],
    "noReferences": ["אין מקורות מאומתים בגרסה זו", "No verified references in this version", "لا توجد مراجع موثقة في هذه النسخة"],
    "empty": ["אין פריטים להצגה", "No entries", "لا توجد بنود"],
    "confidential": ["דוח חסוי", "Confidential report", "تقرير سري"],
    "publication": ["עותק אנונימי לפרסום", "Anonymized publication copy", "نسخة مجهولة الهوية للنشر"],
    "redacted": ["פרטים מזהים וחומרי מקור הושמטו", "Identifiers and private source material withheld", "حُجبت معلومات التعريف والمواد المصدرية الخاصة"],
    "provisional": ["גרסה זמנית לעיון בלבד", "Provisional copy for review only", "نسخة أولية للمراجعة فقط"],
    "approved": ["דוח מאושר", "Approved report", "تقرير معتمد"],
    "draft": ["טיוטה", "Draft", "مسودة"],
    "in-review": ["בבדיקת החוקר", "Under researcher review", "قيد مراجعة الباحث"],
    "rejected": ["הוחזר לתיקון", "Returned for revision", "أُعيد للتعديل"],
    "date": ["תאריך הגרסה", "Version date", "تاريخ النسخة"],
    "staleLabel": ["נדרשת בדיקה חוזרת", "Revalidation required", "تلزم إعادة المراجعة"],
    "missing": ["לא נמצאה גרסת דוח במחקר הזה.", "Report version not found in this study.", "لم يتم العثور على نسخة التقرير في هذه الدراسة."],
    "invalid": ["פרטי הדוח אינם תקינים.", "Invalid report details.", "تفاصيل التقرير غير صالحة."],
    "conflict": ["הדוח השתנה בחלון אחר. פתחו את הגרסה העדכנית.", "The report changed in another window. Open the latest version.", "تغيّر التقرير في نافذة أخرى. افتحوا أحدث نسخة."],
    "stale": ["התמות או המקורות השתנו. בדקו את הגרסה העדכנית.", "Themes or sources changed. Review the latest version.", "تغيّرت الموضوعات أو المصادر. راجعوا أحدث نسخة."],
    "answersError": ["בדקו את היקף המענה ואת הקישור לראיות בכל שאלה ומטרה.", "Check the assessment and evidence links for each question and objective.", "راجعوا التقييم وروابط الأدلة لكل سؤال وهدف."],
    "narrativeError": ["השלימו את פרקי הדוח והצהרות המחקר.", "Complete the report sections and disclosures.", "أكملوا أقسام التقرير والإفصاحات."],
    "referencesError": ["אמתו את המקור, תעדו את הבדיקה וקשרו אותו לתמה או ציינו מגבלות בהיעדר מקורות מאומתים.", "Verify the source, document the check and link a theme, or describe the limits when no source is verified.", "تحققوا من المصدر ووثّقوا المراجعة واربطوه بموضوع، أو اشرحوا القيود عند غياب مصادر موثقة."],
    "privacy": ["נדרש אישור מפורש לעותק האנונימי המלא.", "The complete anonymized copy needs explicit clearance.", "تتطلب النسخة المجهولة الهوية المكتملة موافقة صريحة."],
    "review": ["נדרשת בדיקה אנושית של הדוח שהוגש.", "A human must review the submitted report.", "تلزم مراجعة بشرية للتقرير المقدّم."],
    "returnReason": ["פרטו מה נדרש לתקן בדוח.", "Describe the corrections needed in the report.", "وضّحوا التصحيحات المطلوبة في التقرير."],
    "backup": ["נתוני הדוח בגיבוי אינם תקינים.", "Invalid report in backup.", "بيانات التقرير في النسخة الاحتياطية غير صالحة."],
    "exportError": ["שמרו את הגרסה ואשרו את סוג הקובץ להורדה.", "Save the version and confirm the download type.", "احفظوا النسخة وأكّدوا نوع الملف المطلوب تنزيله."],
};
const sections = ['identity', 'summary', 'problem', 'classification', 'procedures', 'profiles', 'interviews', 'coding', 'themes',
    'findings', 'objectives', 'discussion', 'conclusions', 'rigor', 'alignment', 'references', 'appendix'];
const narrativeKeys = ['title', 'scope', 'summary', 'problem', 'procedures', 'sampling', 'collection', 'profiles', 'discussion',
    'literatureLimits', 'contribution', 'limitations', 'reflexivity', 'quality', 'ethics', 'ai', 'appendix', 'proposals'];
const publicationKeys = ['title', 'scope', 'summary', 'problem', 'procedures', 'profiles', 'interviews', 'coding', 'themes', 'findings',
    'objectives', 'discussion', 'conclusions', 'rigor'];
const answerKeys = ['finding', 'interpretation', 'gap', 'conclusion', 'recommendation'];
function empty(keys) {
    return Object.fromEntries(keys.map(k => [k, '']));
}
function inScope(item) {
    return item.classification === 'qualitative' || item.classification === 'mixed';
}
function choices(item) {
    const options = ['pending', 'insufficient'];
    if (inScope(item) && ['complete', 'partial'].includes(item.scope))
        options.push('partial');
    if (item.classification === 'qualitative' && item.scope === 'complete')
        options.push('supported');
    return options;
}
function availableThemes(source, itemId) {
    return source.themes.filter(t => t.emergent || t.itemIds.includes(itemId));
}
function validReference(ref, source) {
    return source.library.some(s => s.sourceId === ref.sourceId && s.citation === ref.citation);
}
function blank(source, previous) {
    const themeVersionId = source.themeVersionId;
    if (previous?.themeVersionId === themeVersionId) {
        const { answers, references, narrative, appendixAuthorized, publication } = previous;
        const kept = references.filter(r => validReference(r, source));
        return structuredClone({ themeVersionId, answers, references: kept, narrative, appendixAuthorized, publication });
    }
    const answers = source.allItems.filter(inScope).map((item) => ({
        itemId: item.id, themeIds: [], questionIds: [], coverage: 'pending', ...empty(answerKeys)
    }));
    return { themeVersionId, answers, references: [], narrative: empty(narrativeKeys), appendixAuthorized: false, publication: null };
}
function label(source, id) {
    const item = source.allItems.find(i => i.id === id);
    return (item.kind === 'question' ? 'Q' : 'O') + (source.allItems.filter(i => i.kind === item.kind).indexOf(item) + 1);
}
function alias(source, id) {
    return 'T' + (source.themes.findIndex(t => t.id === id) + 1);
}
module.exports = { terms, sections, narrativeKeys, publicationKeys, answerKeys, empty, inScope, choices, availableThemes, validReference, blank, label, alias };
