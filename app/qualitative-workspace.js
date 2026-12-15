// Generated from app/qualitative-workspace.ts by npm run compile.
const qualitativeLabels = {
    classification: { undetermined: 'טרם נקבע', qualitative: 'איכותני', quantitative: 'כמותי', mixed: 'משולב' },
    scope: { unassessed: 'טרם הוערך', complete: 'מענה מלא', partial: 'מענה חלקי', 'not-answerable': 'אין ראיות מספיקות' },
    method: {
        'reflexive-thematic': 'ניתוח תמטי רפלקסיבי', 'codebook-thematic': 'ניתוח תמטי לפי ספר קידוד',
        framework: 'ניתוח מסגרת', content: 'ניתוח תוכן איכותני', grounded: 'תאוריה מעוגנת',
        narrative: 'ניתוח נרטיבי', phenomenology: 'ניתוח פנומנולוגי', other: 'שיטה אחרת'
    },
    approach: { inductive: 'אינדוקטיבית', deductive: 'דדוקטיבית', hybrid: 'משולבת', 'not-applicable': 'לא מתאים לשיטה זו' },
    depth: { semantic: 'סמנטית', latent: 'סמויה', both: 'סמנטית וסמויה', 'not-applicable': 'לא מתאים לשיטה זו' }
};
const qualitativeContextLabels = {
    problem: 'בעיית המחקר', rationale: 'רציונל המחקר', design: 'מערך המחקר', hypotheses: 'השערות, אם יש',
    theory: 'מסגרת תאורטית', concepts: 'מסגרת מושגית', sampling: 'מדגם ומאפייני משתתפים',
    interviewProtocol: 'פרוטוקול הריאיון', instruments: 'כלי איסוף הנתונים', literature: 'ספרות זמינה',
    analysisLanguage: 'שפת הניתוח', reportLanguage: 'שפת הדיווח', ethics: 'אתיקה והסכמה לשימוש',
    collection: 'פרוטוקול ריאיון או כלי איסוף', basis: 'מסגרת תאורטית או מושגית', openIssues: 'מידע חסר והשלכותיו'
};
Object.assign(window.MerhavMessages ||= {}, {
    'פרוטוקול ריאיון או כלי איסוף': ['Interview protocol or collection instruments', 'بروتوكول المقابلة أو أدوات جمع البيانات'],
    'מסגרת תאורטית או מושגית': ['Theoretical or conceptual framework', 'الإطار النظري أو المفاهيمي'],
    'יש הערה על המידע החסר בסעיף הקשר המחקר.': ['There is a note about the gaps in Research context.', 'توجد ملاحظة بشأن المعلومات الناقصة في قسم سياق البحث.'],
    'נימוק לבחירת השיטה, הגישה ועומק הפרשנות': ['Rationale for the method, approach and interpretive depth', 'مبررات اختيار الطريقة والنهج وعمق التفسير'],
    'שם או ראשי תיבות לאישור': ['Name or initials for approval', 'الاسم أو الأحرف الأولى للاعتماد'],
    'ללא חשבון מחובר. השם יישמר באישור כדיווח עצמי.': ['No signed-in account. The name will be recorded as self-reported on approval.', 'لا يوجد حساب متصل. سيُسجَّل الاسم عند الاعتماد على أنه مُدخل ذاتيًا.'],
    'נדרשת בדיקת השינויים מאז גרסה': ['Review changes since version', 'راجِعوا التغييرات منذ النسخة'],
    'נבדקה ההשפעה של השינויים מאז גרסה': ['Impact reviewed since version', 'تمت مراجعة أثر التغييرات منذ النسخة'],
    'נוסח השאלות והמטרות': ['Question and objective wording', 'صياغة الأسئلة والأهداف'],
    'סיווג ורכיבים': ['Classification and components', 'التصنيف والمكوّنات'],
    'ראיות והיקף המענה': ['Evidence and coverage', 'الأدلة ونطاق الإجابة'],
    'סעיפים מושפעים': ['Affected items', 'البنود المتأثرة'],
    'סעיפים מהגרסה הקודמת שאינם מופיעים עוד': ['Items no longer present from the previous version', 'بنود من النسخة السابقة لم تعد موجودة'],
    'בדקו אילו קודים, קטגוריות, תמות ומסקנות קודמים דורשים בחינה מחדש. התמלילים נשמרים.': ['Check which earlier codes, categories, themes and conclusions need review. Transcripts are preserved.', 'راجعوا الرموز والفئات والموضوعات والاستنتاجات السابقة التي تتأثر بهذه التغييرات. تبقى التفريغات محفوظة.'],
    'בדקתי את השפעת השינויים על העבודה הקודמת.': ['I reviewed how the changes affect earlier work.', 'راجعتُ أثر التغييرات في العمل السابق.'],
    'שיוך לניתוח': ['Analysis method', 'طريقة التحليل'],
    'טרם נקבע מסלול ניתוח': ['Analysis track undecided', 'لم يُحدَّد مسار التحليل بعد'],
    'בחרו שיטה בסעיף שיטת הניתוח': ['Choose a method under Analysis method', 'اختاروا طريقة في قسم طريقة التحليل'],
    'ניתוח כמותי נפרד': ['Separate quantitative analysis', 'تحليل كمي منفصل'],
    'לרכיב האיכותני בלבד': ['Qualitative component only', 'للمكوّن النوعي فقط'],
    'לא תועד שיוך בגרסה זו': ['No link recorded in this version', 'لم يُسجَّل ارتباط في هذه النسخة'],
    'אושר על ידי': ['Approved by', 'اعتمدها'],
    'דיווח עצמי': ['Self-reported', 'إقرار ذاتي'],
    'החשבון שלי': ['My account', 'حسابي'],
    'חשבון במרחב המחקר': ['Workspace account', 'حساب في مساحة البحث'],
    'זהות המאשר לא תועדה בגרסה זו.': ['The approver was not recorded for this version.', 'لم تُسجّل هوية من اعتمد هذه النسخة.'],
    'פרטי הקשר חסרים': ['Missing study context', 'معلومات ناقصة عن سياق البحث'],
    'השלימו את הפרטים או תארו את השפעת החוסר על הפרשנות.': ['Fill in the details or describe how the gaps affect interpretation.', 'أكملوا التفاصيل أو صفوا أثر المعلومات الناقصة في التفسير.'],
    'בדיקת הקשר המחקר': ['Review study context', 'مراجعة سياق البحث'],
    'שם השיטה האחרת': ['Name of the other method', 'اسم الطريقة الأخرى'],
    'לא מתאים לשיטה זו': ['Not applicable to this method', 'لا ينطبق على هذه الطريقة'],
    'מדוע גישות אלה אינן מתאימות?': ['Why do these approaches not apply?', 'لماذا لا تنطبق هذه النُهج؟'],
    'מדוע רמות הפרשנות האלה אינן מתאימות?': ['Why do these levels of interpretation not apply?', 'لماذا لا تنطبق مستويات التفسير هذه؟'],
    'יישום השיטה והתאמות למחקר': ['How you will apply and adapt the method', 'كيفية تطبيق الطريقة وتكييفها مع البحث'],
    'פתחו גרסה חדשה להשלמת בחירת השיטה והקשר המחקר. הגרסה הקודמת תישמר.': ['Start a new version to review the method and study context. The previous version will be kept.', 'افتحوا نسخة جديدة لمراجعة الطريقة وسياق البحث. ستُحفظ النسخة السابقة.'],
    'ניתוח כמותי': ['Quantitative analysis', 'التحليل الكمي'],
    'ניתוח איכותני': ['Qualitative analysis', 'التحليل النوعي'],
    'מסלול ניתוח': ['Analysis track', 'مسار التحليل'],
    'שלב 0 · הגדרת המחקר': ['Stage 0 · Research setup', 'المرحلة 0 · إعداد البحث'],
    'בחרו מחקר כדי להגדיר ניתוח איכותני.': ['Select a study to configure qualitative analysis.', 'اختاروا دراسة لإعداد التحليل النوعي.'],
    'טיוטת הגדרה': ['Draft setup', 'مسودة الإعداد'],
    'גרסה מאושרת': ['Approved version', 'نسخة معتمدة'],
    'טעון אישור מחדש': ['Needs revalidation', 'بحاجة إلى إعادة الاعتماد'],
    'גרסה נוכחית': ['Current version', 'النسخة الحالية'],
    'גרסת הגדרה': ['Setup version', 'نسخة الإعداد'],
    'פתיחת גרסה חדשה': ['Start a new version', 'فتح نسخة جديدة'],
    'עדכנו את פרטי המחקר לפני שמירה או אישור. בדקו את השאלות, המטרות, המערך והשפה.': ['Sync study details before saving or approving. Check the questions, objectives, design and language.', 'حدّثوا تفاصيل البحث قبل الحفظ أو الاعتماد. راجعوا الأسئلة والأهداف والتصميم واللغة.'],
    'עדכון פרטים מהמחקר': ['Sync study details', 'مزامنة تفاصيل الدراسة'],
    'הקשר המחקר': ['Research context', 'سياق البحث'],
    'בעיית המחקר': ['Research problem', 'مشكلة البحث'],
    'רציונל המחקר': ['Research rationale', 'مبررات البحث'],
    'מערך המחקר': ['Research design', 'تصميم البحث'],
    'השערות, אם יש': ['Hypotheses, if any', 'الفرضيات إن وجدت'],
    'מסגרת תאורטית': ['Theoretical framework', 'الإطار النظري'],
    'מסגרת מושגית': ['Conceptual framework', 'الإطار المفاهيمي'],
    'מדגם ומאפייני משתתפים': ['Sampling and participant characteristics', 'العينة وخصائص المشاركين'],
    'פרוטוקול הריאיון': ['Interview protocol', 'بروتوكول المقابلة'],
    'כלי איסוף הנתונים': ['Data collection instruments', 'أدوات جمع البيانات'],
    'ספרות זמינה': ['Available literature', 'الأدبيات المتاحة'],
    'שפת הניתוח': ['Analysis language', 'لغة التحليل'],
    'שפת הדיווח': ['Reporting language', 'لغة التقرير'],
    'אתיקה והסכמה לשימוש': ['Ethics and consent', 'الأخلاقيات والموافقة على الاستخدام'],
    'מידע חסר והשלכותיו': ['Missing information and implications', 'المعلومات الناقصة وآثارها'],
    'סיווג שאלות ומטרות': ['Classify questions and objectives', 'تصنيف الأسئلة والأهداف'],
    'בססו את הסיווג על מערך המחקר, הראיות וההסקה הנדרשת.': ['Use the design, evidence and intended inference to classify each item.', 'صنّفوا كل بند حسب التصميم والأدلة والاستدلال المطلوب.'],
    'הוספת שאלה': ['Add question', 'إضافة سؤال'],
    'הוספת מטרה': ['Add objective', 'إضافة هدف'],
    'הסרת סעיף מהטיוטה': ['Remove item from draft', 'إزالة البند من المسودة'],
    'שאלת מחקר': ['Research question', 'سؤال البحث'],
    'מטרת מחקר': ['Research objective', 'هدف البحث'],
    'נוסח מקורי': ['Original wording', 'النص الأصلي'],
    'סיווג': ['Classification', 'التصنيف'],
    'נימוק הסיווג': ['Classification rationale', 'مبررات التصنيف'],
    'ראיות נדרשות': ['Required evidence', 'الأدلة المطلوبة'],
    'ראיות זמינות': ['Available evidence', 'الأدلة المتاحة'],
    'תארו כאן חומר שכבר נאסף. חומר מתוכנן שייך לשדה ״ראיות נדרשות״.': ['Describe material already collected here. Put planned material under “Required evidence”.', 'صفوا هنا المواد التي جُمعت بالفعل. أدرجوا المواد المخطط لجمعها ضمن «الأدلة المطلوبة».'],
    'אני מאשר/ת שהראיות שתיארתי זמינות כעת למענה האיכותני.': ['I confirm that the evidence I described is available now for the qualitative analysis.', 'أؤكد أن الأدلة التي وصفتها متاحة الآن للتحليل النوعي.'],
    'זמינות הראיות אושרה בגרסה זו.': ['Evidence availability was confirmed in this version.', 'تأكّد توفّر الأدلة في هذه النسخة.'],
    'זמינות הראיות לא אושרה בגרסה זו.': ['Evidence availability was unconfirmed in this version.', 'لم يُؤكَّد توفّر الأدلة في هذه النسخة.'],
    'סעיף זה נשאר פתוח עד שיהיו מספיק ראיות.': ['This item stays open until there is enough evidence.', 'يبقى هذا البند مفتوحًا إلى أن تتوفر أدلة كافية.'],
    'הרכיב הכמותי נשאר לבחינה נפרדת במסלול הכמותי.': ['The quantitative component still needs separate review in the quantitative track.', 'يبقى المكوّن الكمي بحاجة إلى مراجعة مستقلة في المسار الكمي.'],
    'פתחו גרסה חדשה כדי לבדוק את הראיות ולאשר את היקף המענה. הגרסה הקודמת תישמר.': ['Start a new version to review the evidence and confirm coverage. The previous version will be kept.', 'افتحوا نسخة جديدة لمراجعة الأدلة واعتماد نطاق الإجابة. ستُحفظ النسخة السابقة.'],
    'בדקו את הראיות, השיטה והקשר המחקר לפני אישור גרסה זו. האישור הקודם נשמר.': ['Review the evidence, method and study context before approving this version. The previous approval is preserved.', 'راجعوا الأدلة والطريقة وسياق البحث قبل اعتماد هذه النسخة. يبقى الاعتماد السابق محفوظًا.'],
    'היקף מענה איכותני': ['Qualitative coverage', 'نطاق الإجابة النوعية'],
    'הרכיב האיכותני': ['Qualitative component', 'المكوّن النوعي'],
    'הרכיב הכמותי': ['Quantitative component', 'المكوّن الكمي'],
    'מתאים לבחינה במסלול הכמותי.': ['For review in the quantitative track.', 'يُراجع في المسار الكمي.'],
    'טרם נקבע': ['Undetermined', 'غير محدد بعد'],
    'איכותני': ['Qualitative', 'نوعي'],
    'כמותי': ['Quantitative', 'كمي'],
    'משולב': ['Mixed methods', 'مختلط'],
    'טרם הוערך': ['Unassessed', 'لم يُقيّم بعد'],
    'מענה מלא': ['Full coverage', 'إجابة كاملة'],
    'מענה חלקי': ['Partial coverage', 'إجابة جزئية'],
    'אין ראיות מספיקות': ['Insufficient evidence', 'أدلة غير كافية'],
    'בחירת שיטת ניתוח': ['Select an analysis method', 'اختيار طريقة التحليل'],
    'שיטת ניתוח איכותנית': ['Qualitative analysis method', 'طريقة التحليل النوعي'],
    'בחרו לפי מערך המחקר': ['Choose according to the study design', 'اختاروا وفق تصميم البحث'],
    'ניתוח תמטי רפלקסיבי': ['Reflexive thematic analysis', 'التحليل الموضوعاتي التأملي'],
    'ניתוח תמטי לפי ספר קידוד': ['Codebook thematic analysis', 'التحليل الموضوعاتي بدليل ترميز'],
    'ניתוח מסגרת': ['Framework analysis', 'تحليل الإطار'],
    'ניתוח תוכן איכותני': ['Qualitative content analysis', 'تحليل المحتوى النوعي'],
    'תאוריה מעוגנת': ['Grounded theory', 'النظرية المجذّرة'],
    'ניתוח נרטיבי': ['Narrative analysis', 'التحليل السردي'],
    'ניתוח פנומנולוגי': ['Phenomenological analysis', 'التحليل الظاهراتي'],
    'שיטה אחרת': ['Other method', 'طريقة أخرى'],
    'גישת הניתוח': ['Analytical approach', 'نهج التحليل'],
    'עומק פרשנות, לפי השיטה': ['Interpretive depth, where relevant', 'عمق التفسير بحسب الطريقة'],
    'אינדוקטיבית': ['Inductive', 'استقرائي'],
    'דדוקטיבית': ['Deductive', 'استنباطي'],
    'משולבת': ['Hybrid', 'هجين'],
    'סמנטית': ['Semantic', 'دلالي'],
    'סמויה': ['Latent', 'كامن'],
    'סמנטית וסמויה': ['Semantic and latent', 'دلالي وكامن'],
    'שמירת טיוטה': ['Save draft', 'حفظ المسودة'],
    'אישור סיווג, היקף ושיטה': ['Approve classification, scope and method', 'اعتماد التصنيف والنطاق والطريقة'],
    'הטיוטה האיכותנית נשמרה.': ['Qualitative draft saved.', 'تم حفظ المسودة النوعية.'],
    'הגדרת המחקר האיכותני אושרה.': ['Qualitative setup approved.', 'تم اعتماد إعداد البحث النوعي.']
});
{
    const messages = QualitativeSetup.validationMessages;
    Object.assign(window.MerhavMessages, {
        [messages.addItem]: ['Add at least one research question or objective.', 'أضيفوا سؤال بحث أو هدفًا واحدًا على الأقل.'],
        [messages.wordingAndRationale]: ['Enter the wording and rationale for each question and objective.', 'أكملوا النص ومبررات التصنيف لكل سؤال وهدف.'],
        [messages.requiredEvidence]: ['Describe the evidence each classified item requires.', 'صفوا الأدلة المطلوبة لكل بند مصنّف.'],
        [messages.evidenceScope]: ['Assess the evidence coverage for every qualitative item.', 'قيّموا نطاق الأدلة لكل بند نوعي.'],
        [messages.availableEvidence]: ['Describe the evidence already available or choose “Insufficient evidence”.', 'صفوا الأدلة المتاحة الآن أو اختاروا «أدلة غير كافية».'],
        [messages.confirmEvidence]: ['Confirm that the evidence is available now. If collection is only planned, save a draft or choose “Insufficient evidence”.', 'أكّدوا توفّر الأدلة الآن. إذا كان جمعها ما زال قيد التخطيط، فاحفظوا مسودة أو اختاروا «أدلة غير كافية».'],
        [messages.wrongStudy]: ['This draft does not belong to this study. Reopen the research setup.', 'هذه المسودة غير مرتبطة بهذه الدراسة. أعيدوا فتح إعداد البحث.'],
        [messages.mixedComponents]: ['Describe both components of every mixed-methods item.', 'بيّنوا المكوّنين النوعي والكمي لكل بند مختلط.'],
        [messages.methodRationale]: ['Choose a qualitative method and explain the choice.', 'اختاروا طريقة تحليل نوعية وعلّلوا الاختيار.'],
        [messages.otherName]: ['Enter the name of your analysis method.', 'أدخلوا اسم طريقة التحليل التي اخترتموها.'],
        [messages.approach]: ['Choose an approach or indicate that these options do not apply.', 'اختاروا نهج التحليل أو بيّنوا أن الخيارات لا تنطبق.'],
        [messages.approachReason]: ['Explain why these approaches do not apply to your method.', 'اشرحوا لماذا لا تنطبق هذه النُهج على طريقتكم.'],
        [messages.depth]: ['Choose an interpretive depth or indicate that these options do not apply.', 'اختاروا عمق التفسير أو بيّنوا أن الخيارات لا تنطبق.'],
        [messages.depthReason]: ['Explain why these levels of interpretation do not apply to your method.', 'اشرحوا لماذا لا تنطبق مستويات التفسير هذه على طريقتكم.'],
        [messages.adaptation]: ['Describe how you will use the method and any adaptations needed.', 'صفوا كيفية تطبيق الطريقة وأي تعديلات تحتاجونها.'],
        [messages.openIssues]: ['Complete the missing study context or explain how the gaps affect interpretation.', 'أكملوا معلومات سياق البحث الناقصة أو اشرحوا أثر نقصها في التفسير.'],
        [messages.invalidField]: ['A qualitative setup field is invalid.', 'أحد حقول إعداد البحث النوعي غير صالح.'],
        [messages.invalidChoice]: ['A qualitative setup selection is invalid.', 'أحد الخيارات في إعداد البحث النوعي غير صالح.'],
        [messages.invalidDraft]: ['The analysis draft is invalid.', 'مسودة التحليل غير صالحة.'],
        [messages.staleWording]: ['Study details have changed. Sync the setup before saving.', 'تغيّرت تفاصيل الدراسة. زامنوا الإعداد قبل الحفظ.'],
        [messages.review]: ['Review the impact on earlier work and check the box before approving.', 'راجعوا أثر التغييرات في العمل السابق وحدّدوا خانة المراجعة قبل الاعتماد.'],
        [messages.invalidItem]: ['A question or objective has an invalid ID.', 'معرّف أحد الأسئلة أو الأهداف غير صالح.'],
        [messages.preserveWording]: ['Keep the original wording of the research questions and objectives.', 'حافظوا على النص الأصلي لأسئلة البحث وأهدافه.'],
        [messages.studyNotFound]: ['Study not found.', 'لم يُعثر على البحث.'],
        [messages.staleRevision]: ['Qualitative setup changed in another window. Open the latest version.', 'تغيّر إعداد البحث النوعي في نافذة أخرى. افتحوا النسخة الأحدث.'],
        [messages.researcherName]: ['Enter your name or initials for this approval, up to 80 characters.', 'أدخلوا الاسم أو الأحرف الأولى لهذا الاعتماد، حتى 80 حرفًا.'],
        [messages.invalidDecision]: ['The save decision is invalid.', 'قرار الحفظ غير صالح.'],
    });
}
const qualitativeMethodGuides = {
    'reflexive-thematic': [
        'כיצד תשפיע נקודת המבט שלכם על הקידוד ועל פיתוח תמות סביב דפוסי משמעות?',
        'How will your perspective shape coding and the development of themes around patterns of meaning?',
        'كيف ستؤثر وجهة نظركم في الترميز وتطوير الموضوعات حول أنماط المعنى؟'
    ],
    'codebook-thematic': [
        'כיצד תגדירו קודים בספר הקידוד, תעדכנו את גבולותיהם ותתעדו שינויים?',
        'How will you define codes in the codebook, refine their boundaries and record changes?',
        'كيف ستعرّفون الرموز في دليل الترميز وتنقّحون حدودها وتوثّقون التغييرات؟'
    ],
    framework: [
        'כיצד תבנו מטריצה להשוואה בין מקרים ותשמרו את ההקשר של כל מקרה?',
        'How will you build a matrix to compare cases while keeping each case in context?',
        'كيف ستبنون مصفوفة لمقارنة الحالات مع الحفاظ على سياق كل حالة؟'
    ],
    content: [
        'מהי יחידת הניתוח וכיצד תקבעו מה נכלל בכל קטגוריה ומה נשאר מחוץ לה?',
        'What is the unit of analysis and how will you decide what each category includes and excludes?',
        'ما وحدة التحليل وكيف ستحدّدون ما يندرج في كل فئة وما يُستبعد منها؟'
    ],
    grounded: [
        'כיצד תשוו בין מקרים ותיעזרו במזכרים אנליטיים כדי לפתח מושגים מתוך הנתונים?',
        'How will you compare cases and use analytic memos to develop concepts from the data?',
        'كيف ستقارنون الحالات وتستخدمون المذكرات التحليلية لتطوير مفاهيم من البيانات؟'
    ],
    narrative: [
        'כיצד תשמרו על רצף הסיפור, על נקודות המפנה ועל קול המספר בהקשר המקורי?',
        'How will you preserve the sequence, turning points and voice of the narrator in context?',
        'كيف ستحافظون على تسلسل السرد ونقاط التحوّل وصوت الراوي في سياقه؟'
    ],
    phenomenology: [
        'כיצד תבחנו את החוויה כפי שנחוותה ותבחינו בין תיאור המשתתפים לפרשנות שלכם?',
        'How will you examine lived experience and distinguish participants’ descriptions from your interpretation?',
        'كيف ستدرسون التجربة المعيشة وتميّزون بين وصف المشاركين وتفسيركم؟'
    ],
    other: [
        'מהם שלבי השיטה שבחרתם וכיצד יקשרו בין החומר המקורי לפרשנות?',
        'What steps will you follow and how will they connect the source material to your interpretation?',
        'ما خطوات الطريقة المختارة وكيف ستربطون المادة الأصلية بالتفسير؟'
    ]
};
for (const [label, en, ar] of Object.values(qualitativeMethodGuides))
    window.MerhavMessages[label] = [en, ar];
menus.qualitative = '◇  ניתוח איכותני';
let qualitativeCodingOpen = false;
let qualitativeCategoriesOpen = false;
let qualitativeThemesOpen = false;
let qualitativeReportsOpen = false;
let qualitativeStudyId = '';
let qualitativeSaving = false;
const qualitativeDrafts = new Map();
const qualitativeVersionView = new Map();
function setQualitativeStudy(id) {
    qualitativeStudyId = S.papers.find(paper => paper.id === id)?.id ||
        S.papers.find(paper => paper.id === qualitativeStudyId)?.id ||
        S.papers.find(paper => !paper.archived && !paper.archivedAt)?.id || S.papers[0]?.id || '';
}
function qualitativeHash() {
    const base = '#analyses/qualitative' + (qualitativeStudyId ? '/' + encodeURIComponent(qualitativeStudyId) : '');
    if (qualitativeReportsOpen && qualitativeStudyId)
        return base + '/reports';
    if (qualitativeThemesOpen && qualitativeStudyId)
        return base + '/themes';
    if (qualitativeCategoriesOpen && qualitativeStudyId)
        return base + '/categories';
    if (qualitativeCodingOpen && qualitativeStudyId)
        return base + '/coding';
    if (!qualitativeInterviewRoute || !qualitativeStudyId)
        return base;
    const { interviewId, versionId, segmentId } = qualitativeInterviewRoute;
    return [base, 'interviews', interviewId, versionId, segmentId].filter(Boolean).join('/');
}
function selectDataAnalysisTrack(track) {
    if (track === 'qualitative' && view !== 'qualitative') {
        const study = view === 'analyses' ? planningStudyId()
            : statisticsPlan()?.paperId || hostedStatisticsView?.studyId() || statisticsDraft.paperId;
        go('qualitative', study);
    }
    if (track === 'quantitative' && view === 'qualitative')
        openDataAnalysisPlan(null, qualitativeStudyId);
}
function dataAnalysisTrackControls(active) {
    const text = (label) => esc(uiText(label));
    return '<nav class="analysis-track-switch" aria-label="' + text('מסלול ניתוח') + '">' +
        [['quantitative', 'ניתוח כמותי'], ['qualitative', 'ניתוח איכותני']].map(([track, label]) => `<button type="button" data-analysis-track="${track}" aria-pressed="${track === active}"
        onclick="selectDataAnalysisTrack('${track}')">${text(label)}</button>`).join('') + '</nav>';
}
function qualitativeTextarea(area, name, label, value, rows = 2) {
    return `<label><span>${esc(uiText(label))}</span><textarea data-qual-area="${area}" data-qual-field="${name}"
    rows="${rows}" dir="auto" maxlength="20000">${esc(value)}</textarea></label>`;
}
function qualitativeSelect(area, name, label, value, labels, emptyLabel) {
    const options = (emptyLabel ? [['', emptyLabel]] : []).concat(Object.entries(labels));
    return `<label><span>${esc(uiText(label))}</span><select data-qual-area="${area}" data-qual-field="${name}">
    ${options.map(([key, name]) => `<option value="${key}" ${value === key ? 'selected' : ''}>${esc(uiText(name))}</option>`).join('')}
  </select></label>`;
}
function qualitativeLinkLabel(method, link) {
    if (!link)
        return uiText('לא תועד שיוך בגרסה זו');
    if (link.track === 'undetermined')
        return uiText('טרם נקבע מסלול ניתוח');
    if (link.track === 'quantitative')
        return uiText('ניתוח כמותי נפרד');
    const key = QualitativeSetup.methods.find(name => name === link.method);
    const label = key === 'other' && method.otherName?.trim() ? method.otherName
        : key ? uiText(qualitativeLabels.method[key]) : uiText('בחרו שיטה בסעיף שיטת הניתוח');
    return link.track === 'mixed' ? label + ' · ' + uiText('לרכיב האיכותני בלבד') + ' · ' + uiText('ניתוח כמותי נפרד') : label;
}
function qualitativeItemCard(item, index, confirmed, locked, linkLabel) {
    const text = (label) => esc(uiText(label));
    const qual = QualitativeSetup.hasQualitativeScope([item]);
    return `<fieldset class="qualitative-item" data-qual-item="${esc(item.id)}">
    <legend>${text(item.kind === 'objective' ? 'מטרת מחקר' : 'שאלת מחקר')} <bdi>${index + 1}</bdi></legend>
    ${item.origin === 'project'
        ? `<div class="qualitative-original"><span>${text('נוסח מקורי')}</span><p dir="auto">${esc(item.original)}</p></div>`
        : qualitativeTextarea('item', 'original', 'נוסח מקורי', item.original)}
    <div class="qualitative-fields">
      ${qualitativeSelect('item', 'classification', 'סיווג', item.classification, qualitativeLabels.classification)}
      <div data-qual-scope ${qual ? '' : 'hidden'}>
        ${qualitativeSelect('item', 'scope', 'היקף מענה איכותני', item.scope, qualitativeLabels.scope)}
      </div>
      <div class="qualitative-wide">${qualitativeTextarea('item', 'rationale', 'נימוק הסיווג', item.rationale)}</div>
      ${qualitativeTextarea('item', 'requiredEvidence', 'ראיות נדרשות', item.requiredEvidence)}
      <div class="qualitative-evidence">
        ${qualitativeTextarea('item', 'availableEvidence', 'ראיות זמינות', item.availableEvidence)}
        ${locked ? '' : `<p class="qualitative-help">${text('תארו כאן חומר שכבר נאסף. חומר מתוכנן שייך לשדה ״ראיות נדרשות״.')}</p>`}
        <p data-qual-insufficient class="qualitative-help" ${qual && item.scope === 'not-answerable' ? '' : 'hidden'}>${text('סעיף זה נשאר פתוח עד שיהיו מספיק ראיות.')}</p>
      </div>
    </div>
    <p class="qualitative-link"><strong>${text('שיוך לניתוח')}</strong> · <bdi data-qual-link>${esc(linkLabel)}</bdi></p>
    <div class="qualitative-fields" data-qual-mixed ${item.classification === 'mixed' ? '' : 'hidden'}>
      ${qualitativeTextarea('item', 'qualitativeComponent', 'הרכיב האיכותני', item.qualitativeComponent)}
      <div>${qualitativeTextarea('item', 'quantitativeComponent', 'הרכיב הכמותי', item.quantitativeComponent)}
        <p class="qualitative-help">${text('הרכיב הכמותי נשאר לבחינה נפרדת במסלול הכמותי.')}</p>
      </div>
    </div>
    <div data-qual-claim ${QualitativeSetup.claimsCoverage(item) ? '' : 'hidden'}>
      ${locked ? `<p class="qualitative-help">${text(confirmed ? 'זמינות הראיות אושרה בגרסה זו.' : 'זמינות הראיות לא אושרה בגרסה זו.')}</p>`
        : `<label class="qualitative-confirm">
          <input type="checkbox" data-qual-area="item" data-qual-field="confirmEvidence" ${confirmed ? 'checked' : ''}>
          <span>${text('אני מאשר/ת שהראיות שתיארתי זמינות כעת למענה האיכותני.')}</span>
        </label>`}
    </div>
    <p class="qualitative-help" data-qual-quantitative ${item.classification === 'quantitative' ? '' : 'hidden'}>${text('מתאים לבחינה במסלול הכמותי.')}</p>
    ${item.origin === 'manual' ? `<button type="button" data-qual-remove>${text('הסרת סעיף מהטיוטה')}</button>` : ''}
  </fieldset>`;
}
function qualitativeMethodHint(name) {
    const selected = QualitativeSetup.methods.find(method => method === name);
    return selected ? uiText(qualitativeMethodGuides[selected][0]) : '';
}
function qualitativeMissingContext(draft) {
    if (!QualitativeSetup.hasQualitativeScope(draft.items))
        return '';
    return QualitativeSetup.contextGaps(draft).map(key => uiText(qualitativeContextLabels[key])).join(' · ');
}
function qualitativeGapMessage(draft) {
    return uiText(draft.context.openIssues?.trim()
        ? 'יש הערה על המידע החסר בסעיף הקשר המחקר.'
        : 'השלימו את הפרטים או תארו את השפעת החוסר על הפרשנות.');
}
function qualitativeMethodSection(draft, locked) {
    const text = (label) => esc(uiText(label));
    const method = draft.method;
    const hint = qualitativeMethodHint(method.name);
    const missing = qualitativeMissingContext(draft);
    return `<section class="qualitative-section" aria-labelledby="qualitative-method-heading">
    <h3 id="qualitative-method-heading">${text('בחירת שיטת ניתוח')}</h3>
    <div class="qualitative-fields">
      <div class="qualitative-choice">
        ${qualitativeSelect('method', 'name', 'שיטת ניתוח איכותנית', method.name, qualitativeLabels.method, 'בחרו לפי מערך המחקר')}
        <div data-qual-other ${method.name === 'other' ? '' : 'hidden'}>
          ${qualitativeTextarea('method', 'otherName', 'שם השיטה האחרת', method.otherName || '', 1)}
        </div>
      </div>
      <p class="qualitative-method-hint" data-qual-method-hint aria-live="polite" ${hint ? '' : 'hidden'}>${esc(hint)}</p>
      <div class="qualitative-wide qualitative-fields qualitative-decisions">
        <div class="qualitative-choice">
          ${qualitativeSelect('method', 'approach', 'גישת הניתוח', method.approach, qualitativeLabels.approach, 'טרם נקבע')}
          <div data-qual-approach-reason ${method.approach === 'not-applicable' ? '' : 'hidden'}>
            ${qualitativeTextarea('method', 'approachReason', 'מדוע גישות אלה אינן מתאימות?', method.approachReason || '')}
          </div>
        </div>
        <div class="qualitative-choice">
          ${qualitativeSelect('method', 'depth', 'עומק פרשנות, לפי השיטה', method.depth, qualitativeLabels.depth, 'טרם נקבע')}
          <div data-qual-depth-reason ${method.depth === 'not-applicable' ? '' : 'hidden'}>
            ${qualitativeTextarea('method', 'depthReason', 'מדוע רמות הפרשנות האלה אינן מתאימות?', method.depthReason || '')}
          </div>
        </div>
      </div>
      ${qualitativeTextarea('method', 'justification', 'נימוק לבחירת השיטה, הגישה ועומק הפרשנות', method.justification, 3)}
      ${qualitativeTextarea('method', 'adaptation', 'יישום השיטה והתאמות למחקר', method.adaptation, 3)}
    </div>
    <div class="qualitative-context-review" data-qual-gaps ${missing ? '' : 'hidden'}>
      <strong>${text('פרטי הקשר חסרים')}</strong>
      <p data-qual-gap-list>${esc(missing)}</p>
      ${!locked || draft.context.openIssues?.trim() ? `<p class="qualitative-help" data-qual-gap-message>${esc(qualitativeGapMessage(draft))}</p>` : ''}
      ${locked ? '' : `<button type="button" data-qual-open-context>${text('בדיקת הקשר המחקר')}</button>`}
    </div>
  </section>`;
}
function qualitativeAccount() {
    return document.querySelector('[data-q0-account]')?.dataset.q0Account || '';
}
function qualitativeAttribution(version, name = '', credit = 'אושר על ידי') {
    const t = (key) => esc(uiText(key));
    const account = qualitativeAccount();
    const actor = version?.approvedBy;
    if (!version && !account)
        return `<label class="qualitative-approver">
    <span>${t('שם או ראשי תיבות לאישור')}</span>
    <input type="text" dir="auto" maxlength="80" autocomplete="off" data-qual-area="approval" data-qual-field="researcherName" value="${esc(name)}">
    <span class="qualitative-help">${t('ללא חשבון מחובר. השם יישמר באישור כדיווח עצמי.')}</span>
  </label>`;
    if (version && !actor)
        return `<span data-qual-actor>${t('זהות המאשר לא תועדה בגרסה זו.')}</span>`;
    const prefix = version ? t(credit) + ' ' : '';
    if (actor?.source === 'self')
        return `<span data-qual-actor>${prefix}<bdi>${esc(actor.name)}</bdi> · ${t('דיווח עצמי')}</span>`;
    const ref = actor?.reference || account;
    return `<span data-qual-actor>${prefix}${t(ref === account ? 'החשבון שלי' : 'חשבון במרחב המחקר')} · <bdi dir="ltr">${esc(ref.slice(0, 12))}</bdi></span>`;
}
function qualitativeImpact(paper, record, locked, stale, completed) {
    const impact = locked && !stale ? completed : QualitativeSetup.pendingReview(paper, record);
    if (!impact)
        return '';
    const t = (key) => esc(uiText(key));
    const labels = { wording: 'נוסח השאלות והמטרות', classification: 'סיווג ורכיבים',
        evidence: 'ראיות והיקף המענה', method: 'שיטת ניתוח איכותנית', context: 'הקשר המחקר' };
    const prior = paper.qualitativeSetup?.history.find(version => version.id === impact.previousId)
        || QualitativeSetup.lastApproval(paper);
    const affected = new Set(impact.affectedIds);
    const numbers = record.items.flatMap((item, i) => affected.has(item.id) ? [i + 1] : []);
    const removed = new Set(impact.removedIds);
    const originals = prior?.items.filter(item => removed.has(item.id)) || [];
    const reviewed = locked && !stale;
    return `<section class="qualitative-notice qualitative-impact">
    <strong>${t(reviewed ? 'נבדקה ההשפעה של השינויים מאז גרסה' : 'נדרשת בדיקת השינויים מאז גרסה')} <bdi>${impact.previousVersion}</bdi></strong>
    <p>${impact.changes.map(key => t(labels[key])).join(' · ')}</p>
    ${numbers.length ? `<p>${t('סעיפים מושפעים')} · <bdi dir="ltr">${numbers.join(', ')}</bdi></p>` : ''}
    ${originals.length ? `<details><summary>${t('סעיפים מהגרסה הקודמת שאינם מופיעים עוד')} (${originals.length})</summary>
      <ul>${originals.map(item => `<li dir="auto">${esc(item.original)}</li>`).join('')}</ul></details>` : ''}
    ${reviewed ? '' : `<p>${t('בדקו אילו קודים, קטגוריות, תמות ומסקנות קודמים דורשים בחינה מחדש. התמלילים נשמרים.')}</p>`}
    ${locked || stale ? '' : `<label class="qualitative-confirm">
      <input type="checkbox" value="${esc(impact.previousId)}" data-qual-area="approval" data-qual-field="review">
      <span>${t('בדקתי את השפעת השינויים על העבודה הקודמת.')}</span></label>`}
  </section>`;
}
function qualitativeSetupContent(paper) {
    const text = (label) => esc(uiText(label));
    const setup = paper.qualitativeSetup;
    const previous = setup?.history?.find(record => record.id === qualitativeVersionView.get(paper.id));
    const entry = qualitativeDrafts.get(paper.id);
    const saved = setup?.current;
    const record = previous || entry?.draft || saved || editQualitativeDraft(paper).draft;
    const locked = !!previous || (saved?.status === 'approved' && !entry);
    const stale = !previous && !QualitativeSetup.sameSource(record.source, QualitativeSetup.sourceWording(paper));
    const histories = setup?.history || [];
    const evidenceReview = !previous && locked && !!saved && QualitativeSetup.needsEvidenceReview(saved);
    const methodReview = !previous && locked && !!saved && !!QualitativeSetup.methodIssue(saved);
    const review = evidenceReview || methodReview;
    const missing = qualitativeMissingContext(record);
    const links = new Map((locked ? (previous || saved)?.analysisLinks || [] :
        record.items.map(item => QualitativeSetup.analysisLink(item, record.method))).map(link => [link.itemId, link]));
    const revising = !locked && (saved?.status === 'approved' || histories.length > 0);
    const confirmations = (previous || saved)?.confirmedEvidence;
    const confirmed = locked ? new Set(Array.isArray(confirmations) ? confirmations : []) : entry?.confirmed;
    const status = stale || review ? 'טעון אישור מחדש' : locked ? 'גרסה מאושרת' : 'טיוטת הגדרה';
    const version = previous?.version || ((saved?.version || 1) + Number(!!entry && saved?.status === 'approved'));
    return `<div class="qualitative-summary">
    <div><strong class="qualitative-status">${text(status)}</strong> <bdi>${version}</bdi>
      ${locked && record.approvedAt ? `<time datetime="${esc(record.approvedAt)}">${esc(date(record.approvedAt))}</time>` : ''}</div>
    ${locked ? qualitativeAttribution(previous || saved) : ''}
    ${histories.length ? `<label>${text('גרסת הגדרה')} <select data-qual-version><option value="">${text('גרסה נוכחית')}</option>
      ${[...histories].reverse().map(item => `<option value="${esc(item.id)}" ${previous?.id === item.id ? 'selected' : ''}>
        ${item.version} · ${esc(date(item.approvedAt))}</option>`).join('')}</select></label>` : ''}
    ${locked && !previous ? `<button type="button" data-qual-edit>${text('פתיחת גרסה חדשה')}</button>` : ''}
  </div>
  ${stale ? `<p class="qualitative-notice">${text('עדכנו את פרטי המחקר לפני שמירה או אישור. בדקו את השאלות, המטרות, המערך והשפה.')}`
        + (!locked ? ` <button type="button" data-qual-sync>${text('עדכון פרטים מהמחקר')}</button>` : '') + '</p>' : ''}
  ${!stale && (review || revising) ? `<p class="qualitative-notice" data-qual-review>${text(evidenceReview
        ? 'פתחו גרסה חדשה כדי לבדוק את הראיות ולאשר את היקף המענה. הגרסה הקודמת תישמר.'
        : methodReview ? 'פתחו גרסה חדשה להשלמת בחירת השיטה והקשר המחקר. הגרסה הקודמת תישמר.'
            : 'בדקו את הראיות, השיטה והקשר המחקר לפני אישור גרסה זו. האישור הקודם נשמר.')}</p>` : ''}
  <form class="qualitative-form" data-qual-form>
    <fieldset class="qualitative-form-fields" ${locked || qualitativeSaving ? 'disabled' : ''}>
      <details class="qualitative-section" data-qual-context>
        <summary>${text('הקשר המחקר')}</summary>
        <div class="qualitative-fields">
          ${QualitativeSetup.contextFields.filter(key => key !== 'openIssues').map(key => qualitativeTextarea('context', key, qualitativeContextLabels[key], record.context[key])).join('')}
          <div class="qualitative-wide">
            <div data-qual-gaps ${missing ? '' : 'hidden'}>
              <strong>${text('פרטי הקשר חסרים')}</strong>
              <p class="qualitative-help" data-qual-gap-list>${esc(missing)}</p>
            </div>
            ${qualitativeTextarea('context', 'openIssues', qualitativeContextLabels.openIssues, record.context.openIssues, 3)}
          </div>
        </div>
      </details>
      <section class="qualitative-section" aria-labelledby="qualitative-items-heading">
        <div class="qualitative-section-header"><div>
          <h3 id="qualitative-items-heading">${text('סיווג שאלות ומטרות')}</h3>
          <p class="qualitative-help">${text('בססו את הסיווג על מערך המחקר, הראיות וההסקה הנדרשת.')}</p>
        </div>${locked ? '' : `<div class="qualitative-actions">
          <button type="button" data-qual-add="question">${text('הוספת שאלה')}</button>
          <button type="button" data-qual-add="objective">${text('הוספת מטרה')}</button>
        </div>`}</div>
        <div class="qualitative-items">${record.items.map((item, index) => qualitativeItemCard(item, index, !!confirmed?.has(item.id) && (!locked || !!item.availableEvidence?.trim()), locked, qualitativeLinkLabel(record.method, links.get(item.id)))).join('')}</div>
      </section>
      ${qualitativeMethodSection(record, locked)}
      <div data-qual-impact>${qualitativeImpact(paper, record, locked, stale, (previous || saved)?.review)}</div>
      ${locked ? '' : `<div class="qualitative-actions qualitative-footer">
        ${qualitativeAttribution(undefined, entry?.researcherName)}
        <p id="qualitative-feedback" data-qual-feedback role="alert" hidden></p>
        <button type="submit" value="draft" ${stale ? 'disabled' : ''}>${text('שמירת טיוטה')}</button>
        <button type="submit" class="primary" value="approve" ${stale ? 'disabled' : ''}>${text('אישור סיווג, היקף ושיטה')}</button>
      </div>`}
    </fieldset>
  </form>`;
}
function renderQualitativeWorkspace() {
    const text = (label) => esc(uiText(label));
    setQualitativeStudy(qualitativeStudyId);
    const paper = S.papers.find(paper => paper.id === qualitativeStudyId);
    const interviews = !!qualitativeInterviewRoute;
    const coding = qualitativeCodingOpen;
    const categories = qualitativeCategoriesOpen;
    const themes = qualitativeThemesOpen;
    const reports = qualitativeReportsOpen;
    $('#body').innerHTML = `<section class="spectral-analysis qualitative-workspace" aria-labelledby="qualitative-title">
    <header class="spectral-header"><div class="spectral-title"><h2 id="qualitative-title">${text('נתונים וניתוח')}</h2></div>
      ${dataAnalysisTrackControls('qualitative')}
    </header>
    <div class="qualitative-heading">
      <nav class="analysis-track-switch" aria-label="${text('שלבי ניתוח איכותני')}">
        <button type="button" data-qual-section="setup" aria-pressed="${!interviews && !coding && !categories && !themes && !reports}">${text('הגדרת המחקר')}</button>
        <button type="button" data-qual-section="interviews" aria-pressed="${interviews}" ${paper ? '' : 'disabled'}>${text('ראיונות ותמלול')}</button>
        <button type="button" data-qual-section="coding" aria-pressed="${coding}" ${paper ? '' : 'disabled'}>${text('קידוד איכותני')}</button>
        <button type="button" data-qual-section="categories" aria-pressed="${categories}" ${paper ? '' : 'disabled'}>${text('בניית קטגוריות')}</button>
        <button type="button" data-qual-section="themes" aria-pressed="${themes}" ${paper ? '' : 'disabled'}>${text('פיתוח תמות')}</button>
        <button type="button" data-qual-section="reports" aria-pressed="${reports}" ${paper ? '' : 'disabled'}>${text('פרשנות ודוח')}</button>
      </nav>
      ${paper ? `<label>${text('מחקר משויך')}<select data-qual-study>
        ${S.papers.map(item => `<option value="${esc(item.id)}" ${item === paper ? 'selected' : ''}>${esc(item.title)}</option>`).join('')}
      </select></label>` : ''}</div>
    <h3 class="qualitative-stage-title">${text(reports ? 'שלב 5 · פרשנות, התאמה ודוח מחקר' : themes ? 'שלב 4 · פיתוח ובדיקת תמות' : categories ? 'שלב 3 · בניית קטגוריות' : coding ? 'שלב 2 · קידוד איכותני' : interviews ? 'שלב 1 · ראיונות ותמלול' : 'שלב 0 · הגדרת המחקר')}</h3>
    ${paper ? (reports ? '<div data-qual-reports aria-busy="true"></div>' : themes ? '<div data-qual-themes aria-busy="true"></div>' : categories ? '<div data-qual-categories aria-busy="true"></div>' : coding ? '<div data-qual-coding aria-busy="true"></div>' : interviews ? '<div data-qual-interviews aria-busy="true"></div>' : qualitativeSetupContent(paper))
        : empty('בחרו מחקר כדי להגדיר ניתוח איכותני.')}
  </section>`;
    if (!paper)
        return;
    const root = $('#body').querySelector('.qualitative-workspace');
    root.querySelector('[data-qual-study]').addEventListener('change', event => go('qualitative', event.target.value, { reports, themes, categories, coding, interviews: interviews ? {} : null }));
    for (const button of root.querySelectorAll('[data-qual-section]')) {
        button.addEventListener('click', () => {
            const nextInterviews = button.dataset.qualSection === 'interviews';
            const nextCoding = button.dataset.qualSection === 'coding';
            const nextReports = button.dataset.qualSection === 'reports';
            const nextThemes = button.dataset.qualSection === 'themes';
            const nextCategories = button.dataset.qualSection === 'categories';
            if (nextInterviews !== interviews || nextCoding !== coding || nextCategories !== categories || nextThemes !== themes || nextReports !== reports) {
                go('qualitative', paper.id, { reports: nextReports, themes: nextThemes, categories: nextCategories, coding: nextCoding, interviews: nextInterviews ? {} : null });
            }
        });
    }
    if (reports)
        mountQualitativeReports(root.querySelector('[data-qual-reports]'), paper);
    else if (themes)
        mountQualitativeThemes(root.querySelector('[data-qual-themes]'), paper);
    else if (categories)
        mountQualitativeCategories(root.querySelector('[data-qual-categories]'), paper);
    else if (coding)
        mountQualitativeCoding(root.querySelector('[data-qual-coding]'), paper);
    else if (interviews)
        mountQualitativeInterviews(root.querySelector('[data-qual-interviews]'), paper, qualitativeInterviewRoute);
    else
        bindQualitativeWorkspace(root, paper);
}
function editQualitativeDraft(paper) {
    if (!qualitativeDrafts.has(paper.id)) {
        const setup = paper.qualitativeSetup;
        qualitativeDrafts.set(paper.id, { confirmed: new Set(), revision: setup?.revision ?? 0, draft: QualitativeSetup.createDraft(paper, setup?.current) });
    }
    return qualitativeDrafts.get(paper.id);
}
function refreshQualitativeContext(form, draft) {
    const missing = qualitativeMissingContext(draft);
    const feedback = form.querySelector('[data-qual-gap-message]');
    const message = qualitativeGapMessage(draft);
    if (feedback.textContent !== message)
        feedback.textContent = message;
    for (const panel of form.querySelectorAll('[data-qual-gaps]')) {
        panel.hidden = !missing;
        const list = panel.querySelector('[data-qual-gap-list]');
        if (list.textContent !== missing)
            list.textContent = missing;
    }
}
function refreshQualitativeLinks(form, draft) {
    const items = new Map(draft.items.map(item => [item.id, item]));
    for (const card of form.querySelectorAll('[data-qual-item]')) {
        const item = items.get(card.dataset.qualItem);
        if (item)
            card.querySelector('[data-qual-link]').textContent =
                qualitativeLinkLabel(draft.method, QualitativeSetup.analysisLink(item, draft.method));
    }
}
function refreshQualitativeMethod(form, { method }) {
    const hint = form.querySelector('[data-qual-method-hint]');
    hint.textContent = qualitativeMethodHint(method.name);
    hint.hidden = !hint.textContent;
    form.querySelector('[data-qual-other]').hidden = method.name !== 'other';
    form.querySelector('[data-qual-approach-reason]').hidden = method.approach !== 'not-applicable';
    form.querySelector('[data-qual-depth-reason]').hidden = method.depth !== 'not-applicable';
}
function bindQualitativeWorkspace(root, paper) {
    if (!root)
        return;
    root.querySelector('[data-qual-version]')?.addEventListener('change', event => {
        qualitativeVersionView.set(paper.id, event.target.value);
        renderBody();
    });
    root.querySelector('[data-qual-edit]')?.addEventListener('click', () => {
        editQualitativeDraft(paper);
        renderBody();
    });
    root.querySelector('[data-qual-sync]')?.addEventListener('click', () => {
        const entry = editQualitativeDraft(paper);
        entry.draft = QualitativeSetup.syncSource(entry.draft, paper);
        entry.confirmed.clear();
        renderBody();
    });
    const form = root.querySelector('[data-qual-form]');
    form.querySelector('[data-qual-open-context]')?.addEventListener('click', () => {
        form.querySelector('[data-qual-context]').open = true;
        const notes = form.querySelector('[data-qual-field="openIssues"]');
        notes.focus();
        notes.scrollIntoView({ block: 'center', behavior: 'instant' });
    });
    const refreshImpact = (draft) => {
        if (!QualitativeSetup.lastApproval(paper))
            return;
        const stale = !QualitativeSetup.sameSource(draft.source, QualitativeSetup.sourceWording(paper));
        const region = form.querySelector('[data-qual-impact]');
        const next = qualitativeImpact(paper, draft, false, stale);
        if (region.innerHTML !== next)
            region.innerHTML = next;
        const check = region.querySelector('[data-qual-field="review"]');
        if (check)
            check.checked = false;
    };
    form.addEventListener('input', event => {
        const { qualArea, qualField } = event.target.dataset;
        if (!qualArea || !qualField || event.target.disabled)
            return;
        clearQualitativeFeedback(form);
        const entry = editQualitativeDraft(paper);
        if (qualArea === 'approval') {
            if (qualField === 'researcherName')
                entry.researcherName = event.target.value;
            return;
        }
        const { draft, confirmed } = entry;
        if (qualArea !== 'item') {
            draft[qualArea][qualField] = event.target.value;
            refreshImpact(draft);
            if (qualArea === 'method' && (qualField === 'name' || qualField === 'otherName'))
                refreshQualitativeLinks(form, draft);
            if (qualArea === 'method' && ['name', 'approach', 'depth'].includes(qualField))
                refreshQualitativeMethod(form, draft);
            if (qualArea === 'context' || qualField === 'name' || qualField === 'approach')
                refreshQualitativeContext(form, draft);
            return;
        }
        const card = event.target.closest('[data-qual-item]');
        const item = draft.items.find(item => item.id === card.dataset.qualItem);
        const checkbox = card.querySelector('[data-qual-field="confirmEvidence"]');
        if (qualField === 'confirmEvidence') {
            if (checkbox.checked)
                confirmed.add(item.id);
            else
                confirmed.delete(item.id);
            return;
        }
        item[qualField] = event.target.value;
        confirmed.delete(item.id);
        checkbox.checked = false;
        refreshImpact(draft);
        if (qualField === 'classification' || qualField === 'scope') {
            card.querySelector('[data-qual-claim]').hidden = !QualitativeSetup.claimsCoverage(item);
            card.querySelector('[data-qual-insufficient]').hidden =
                !QualitativeSetup.hasQualitativeScope([item]) || item.scope !== 'not-answerable';
        }
        if (qualField === 'classification') {
            refreshQualitativeLinks(form, draft);
            refreshQualitativeContext(form, draft);
            card.querySelector('[data-qual-mixed]').hidden = item.classification !== 'mixed';
            card.querySelector('[data-qual-scope]').hidden = !QualitativeSetup.hasQualitativeScope([item]);
            card.querySelector('[data-qual-quantitative]').hidden = item.classification !== 'quantitative';
        }
    });
    form.addEventListener('click', event => {
        const button = event.target.closest('[data-qual-add], [data-qual-remove]');
        if (!button || button.disabled)
            return;
        const { draft, confirmed } = editQualitativeDraft(paper);
        if (button.hasAttribute('data-qual-add')) {
            const item = QualitativeSetup.newItem(button.dataset.qualAdd);
            draft.items.push(item);
            renderBody();
            $('#body').querySelector('[data-qual-item="' + item.id + '"] textarea')?.focus();
        }
        else {
            const id = button.closest('[data-qual-item]').dataset.qualItem;
            if (id)
                confirmed.delete(id);
            draft.items = draft.items.filter(item => item.id !== id);
            renderBody();
            $('#body').querySelector('[data-qual-add]')?.focus();
        }
    });
    form.addEventListener('submit', event => {
        event.preventDefault();
        if (form.querySelector('.qualitative-form-fields').disabled)
            return;
        saveQualitativeWorkspace(form, paper, event.submitter?.value === 'approve');
    });
}
function clearQualitativeFeedback(form) {
    const feedback = form.querySelector('[data-qual-feedback]');
    if (feedback.hidden)
        return;
    feedback.hidden = true;
    form.querySelector('[data-qual-inline-error]')?.remove();
    const field = form.querySelector('[aria-describedby="qualitative-feedback"]');
    field?.removeAttribute('aria-invalid');
    field?.removeAttribute('aria-describedby');
}
async function saveQualitativeWorkspace(form, paper, approve) {
    if (qualitativeSaving)
        return;
    const entry = editQualitativeDraft(paper);
    const feedback = form.querySelector('[data-qual-feedback]');
    clearQualitativeFeedback(form);
    const confirmedEvidence = approve ? [...entry.confirmed] : [];
    const researcherName = approve && !qualitativeAccount() ? entry.researcherName || '' : undefined;
    let issue = approve && QualitativeSetup.approvalIssue(entry.draft, confirmedEvidence);
    const impact = approve && QualitativeSetup.pendingReview(paper, entry.draft);
    const reviewedVersionId = impact && form.querySelector('[data-qual-field="review"]:checked')?.value || undefined;
    if (!issue && impact && reviewedVersionId !== impact.previousId) {
        issue = { field: 'review', message: QualitativeSetup.validationMessages.review };
    }
    if (!issue && researcherName !== undefined && !QualitativeSetup.validResearcherName(researcherName)) {
        issue = { field: 'researcherName', message: QualitativeSetup.validationMessages.researcherName };
    }
    if (issue) {
        feedback.textContent = uiText(issue.message);
        feedback.hidden = false;
        const container = issue.itemId ? form.querySelector(`[data-qual-item="${CSS.escape(issue.itemId)}"]`) : form;
        const field = container?.querySelector(issue.field === 'add' ? '[data-qual-add]' : `[data-qual-field="${issue.field}"]`);
        if (field) {
            if (issue.field === 'openIssues')
                form.querySelector('[data-qual-context]').open = true;
            field.setAttribute('aria-invalid', 'true');
            field.setAttribute('aria-describedby', 'qualitative-feedback');
            const hint = document.createElement('span');
            hint.setAttribute('data-qual-inline-error', '');
            hint.setAttribute('aria-hidden', 'true');
            hint.textContent = feedback.textContent;
            field.closest('label')?.append(hint);
            field.focus();
            field.scrollIntoView({ block: 'center', behavior: 'instant' });
        }
        return;
    }
    const fields = form.querySelector('.qualitative-form-fields');
    qualitativeSaving = fields.disabled = true;
    let saved = false;
    try {
        const state = await queuedMutation('/api/workspace', {
            action: 'save-qualitative-setup', paperId: paper.id, expectedRevision: entry.revision, draft: entry.draft, approve, confirmedEvidence, researcherName, reviewedVersionId
        });
        acceptSavedState(state);
        qualitativeDrafts.delete(paper.id);
        saved = true;
        toast(uiText(approve ? 'הגדרת המחקר האיכותני אושרה.' : 'הטיוטה האיכותנית נשמרה.'));
    }
    catch (error) {
        feedback.textContent = uiText(error.message);
        feedback.hidden = false;
        toast(uiText(error.message), true);
    }
    finally {
        qualitativeSaving = fields.disabled = false;
        if (view === 'qualitative' && (saved || !form.isConnected))
            renderBody();
    }
}
