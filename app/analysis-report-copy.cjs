// Generated from app/analysis-report-copy.cts by npm run compile.
"use strict";
/// <reference path="../contracts/statistics.d.ts" />
// Keys are the original Hebrew copy. Only callers that own a label or template
// use the catalog. Titles, quotes, file names and user-written prose stay literal.
const copy = {
    'דוח ניתוח נתונים': ['Data analysis report', 'تقرير تحليل البيانات'],
    'מחקר: {name}': ['Study: {name}', 'الدراسة: {name}'],
    'קובץ: {name} · {rows} שורות · {columns} משתנים': [
        'File: {name} · {rows} rows · {columns} variables',
        'الملف: {name} · عدد الصفوف: {rows} · عدد المتغيرات: {columns}',
    ],
    'תאריך הפקה: {date}': ['Generated on: {date}', 'تاريخ الإنشاء: {date}'],
    'לא משויך': ['No linked study', 'لا توجد دراسة مرتبطة'],
    'לא ידוע': ['Unknown', 'غير معروف'],
    'הדוח מסכם חישובים שבוצעו לפי בחירות החוקר. יש לאמת התאמת פריטים, קידוד והנחות לפני שילוב התוצאות במאמר. תוצאות תיאוריות אינן מוכיחות סיבתיות.': [
        'This report summarizes calculations selected by the researcher. Verify item suitability, coding, and assumptions before including the results in a paper. Descriptive results do not establish causation.',
        'يلخص هذا التقرير الحسابات التي اختارها الباحث. تحقّقوا من ملاءمة البنود والترميز والافتراضات قبل إدراج النتائج في المقال. النتائج الوصفية لا تثبت السببية.',
    ],
    'סיכום המדדים': ['Summary of measures', 'ملخص المقاييس'],
    'מדד': ['Measure', 'المقياس'],
    'N תקף': ['Valid N', 'العدد الصالح (N)'],
    'חסרים': ['Missing', 'القيم المفقودة'],
    'ממוצע': ['Mean', 'المتوسط'],
    'חציון': ['Median', 'الوسيط'],
    'סטיית תקן': ['Standard deviation', 'الانحراف المعياري'],
    'שונות מדגמית': ['Sample variance', 'تباين العينة'],
    'מינימום': ['Minimum', 'الحد الأدنى'],
    'מקסימום': ['Maximum', 'الحد الأقصى'],
    'טווח': ['Range', 'المدى'],
    'כלל ציון: {rule} · טיפול בחסרים: {missing} · פריטים: {items}': [
        'Scoring rule: {rule} · Missing-data handling: {missing} · Items: {items}',
        'قاعدة احتساب الدرجة: {rule} · معالجة القيم المفقودة: {missing} · البنود: {items}',
    ],
    ' · פריטים הפוכים: {items}': [' · Reverse-scored items: {items}', ' · البنود معكوسة الدرجات: {items}'],
    'לא צוין': ['Unspecified', 'غير محدد'],
    'סכום הפריטים': ['Sum of items', 'مجموع درجات البنود'],
    'ממוצע הפריטים': ['Mean of items', 'متوسط درجات البنود'],
    'תשובה לכל הפריטים': ['Responses to all items', 'إجابات عن جميع البنود'],
    'לפחות תשובה תקפה אחת': ['At least one valid response', 'إجابة صالحة واحدة على الأقل'],
    'לפחות {count} תשובות תקפות': ['At least {count} valid responses', 'إجابات صالحة لا تقل عن {count}'],
    'משתנה': ['Variable', 'المتغير'],
    'שונות': ['Variance', 'التباين'],
    'שכיח': ['Mode', 'المنوال'],
    'טיוטה תיאורית לשילוב במאמר': ['Descriptive draft for the paper', 'مسودة وصفية للمقال'],
    'לא נוצרה טיוטה תיאורית.': ['No descriptive draft was generated.', 'لم تُنشأ مسودة وصفية.'],
    'במחקר „{study}”, ': ['In the study “{study}”, ', 'في دراسة «{study}»، '],
    'בפרק „{chapter}” נכתב: „{quote}”. ': [
        'the chapter “{chapter}” states: “{quote}”. ',
        'ورد في فصل «{chapter}»: «{quote}». ',
    ],
    'בתיאור המחקר נכתב: „{quote}”. ': [
        'the study description states: “{quote}”. ',
        'ورد في وصف الدراسة: «{quote}». ',
    ],
    'לא נמצא עדיין תוכן שמור בפרקי המחקר מעבר לפרטי הכותרת; לכן ההתאמה כאן מוגבלת לשם המחקר ולשם המדד. ': [
        'No saved chapter text beyond the heading was found, so this draft draws on the study and measure names. ',
        'لم يُعثر على نص فصل محفوظ يتجاوز العنوان، لذا تستند هذه المسودة إلى اسم الدراسة واسم المقياس. ',
    ],
    'במדגם נכללו {n} ציונים תקפים במדד „{name}” (ממוצע {mean}, חציון {median}, סטיית תקן מדגמית {sd}, שונות מדגמית {variance}, וטווח {range}). ': [
        'The sample included {n} valid scores for “{name}” (mean {mean}, median {median}, sample standard deviation {sd}, sample variance {variance}, and range {range}). ',
        'شملت العينة {n} درجات صالحة في مقياس «{name}» (المتوسط {mean}، الوسيط {median}، الانحراف المعياري للعينة {sd}، تباين العينة {variance}، والمدى {range}). ',
    ],
    'המדד חושב כ{rule} {items}{reversed}, עם כלל חסרים: {missing}. ': [
        'The measure was calculated as the {rule} ({items}){reversed}. The missing-data rule was: {missing}. ',
        'احتُسب المقياس باستخدام {rule} ({items}){reversed}. قاعدة معالجة القيم المفقودة: {missing}. ',
    ],
    '{item} (סולם {low} עד {high})': ['{item} (scale {low} to {high})', '{item} (المقياس من {low} إلى {high})'],
    '; הפריטים ההפוכים קודדו כסכום קצות הסולם פחות הערך המקורי: {items}': [
        '. Reverse-scored items were recoded as the scale minimum plus the maximum minus the original value: {items}',
        '؛ وأُعيد ترميز البنود المعكوسة بجمع الحدين الأدنى والأقصى للمقياس ثم طرح القيمة الأصلية: {items}',
    ],
    '; הפריטים ההפוכים קודדו כ־6 פחות הערך המקורי ({items})': [
        '. Reverse-scored items were recoded as 6 minus their original value ({items})',
        '؛ وأُعيد ترميز البنود المعكوسة بطرح قيمتها الأصلية من 6 ({items})',
    ],
    'התוצאות מתארות את המדגם ואפשר לדון בהן בזיקה למוקד המאמר; הן אינן מוכיחות כשלעצמן קשר או השפעה סיבתית. יש לוודא שהפריטים אכן מודדים את המושג שנדון בפרק וששיטת הניתוח מתאימה לשאלת המחקר.': [
        'These results describe the sample and can be discussed in relation to the paper’s focus. They do not by themselves establish an association or a causal effect. Verify that the items measure the construct discussed in the chapter and that the analysis suits the research question.',
        'تصف هذه النتائج العينة ويمكن مناقشتها في ضوء موضوع المقال. وهي لا تثبت بحد ذاتها وجود ارتباط أو أثر سببي. تحقّقوا من أن البنود تقيس المفهوم الذي يتناوله الفصل ومن أن التحليل يلائم سؤال البحث.',
    ],
    'לא חושב': ['Not calculated', 'لم يُحسب'],
    'תיאור לפי קבוצות': ['Descriptive statistics by group', 'إحصاءات وصفية بحسب المجموعة'],
    'קבוצות לפי {group}; המשתנה לתיאור: {variable}': [
        'Grouped by {group}. Variable summarized: {variable}',
        'التجميع حسب {group}. المتغير الموصوف: {variable}',
    ],
    'קבוצה': ['Group', 'المجموعة'],
    'סך הכול': ['Total', 'الإجمالي'],
    'מתאם Spearman': ['Spearman correlation', 'ارتباط سبيرمان'],
    'משתנה 1': ['Variable 1', 'المتغير 1'],
    'משתנה 2': ['Variable 2', 'المتغير 2'],
    'N זוגות': ['Number of pairs (N)', 'عدد الأزواج (N)'],
    'יש לפרש את המתאם לפי תכנון המחקר והנחות הניתוח.': [
        'Interpret the correlation in light of the study design and analysis assumptions.',
        'فسّروا الارتباط في ضوء تصميم الدراسة وافتراضات التحليل.',
    ],
    'קירוב t לדירוגי Spearman. יש לדווח על התוצאה כקירוב.': [
        't approximation for Spearman ranks; report as approximate',
        'تقريب t لترتيبات سبيرمان. اعرضوا النتيجة بوصفها قيمة تقريبية.',
    ],
    'מבחנים ומתאמים שנבחרו וחושבו': ['Selected tests and correlations', 'الاختبارات والارتباطات المحسوبة'],
    'מבחן סטטיסטי': ['Statistical test', 'اختبار إحصائي'],
    'משתנה קבוצה: {group} · משתני תוצאה: {outcomes}': [
        'Grouping variable: {group} · Outcome variables: {outcomes}',
        'متغير التجميع: {group} · متغيرات النتائج: {outcomes}',
    ],
    'משתנים: {variables}': ['Variables: {variables}', 'المتغيرات: {variables}'],
    'תוצאה': ['Result', 'النتيجة'],
    'משתנה תוצאה: {name}': ['Outcome variable: {name}', 'متغير النتيجة: {name}'],
    'לא חושב: {reason}': ['Not calculated: {reason}', 'لم يُحسب: {reason}'],
    'יש לבדוק התאמת סולם, תכנון מדגם והנחות לפני דיווח.': [
        'Check the measurement scale, sampling design, and analysis assumptions before reporting.',
        'تحقّقوا من ملاءمة مقياس القياس وتصميم العينة وافتراضات التحليل قبل عرض النتائج.',
    ],
    'מהימנות פנימית — אלפא קרונבאך': [
        'Internal consistency — Cronbach’s alpha',
        'الاتساق الداخلي — معامل ألفا كرونباخ',
    ],
    'אלפא': ['Alpha', 'ألفا'],
    'מספר היגדים': ['Number of items', 'عدد البنود'],
    'N מלא': ['Complete cases (N)', 'عدد الحالات المكتملة (N)'],
    'היגד': ['Item', 'البند'],
    'מתאם פריט–סך מתוקן': ['Corrected item–total correlation', 'ارتباط البند بالدرجة الكلية بعد التصحيح'],
    'אלפא אם הוסר': ['Alpha if item deleted', 'ألفا عند حذف البند'],
    'שינוי באלפא': ['Change in alpha', 'التغير في ألفا'],
    'בדיקה': ['Review', 'المراجعة'],
    'כדאי לבדוק': ['Review item', 'تُستحسن المراجعة'],
    'אלפא היא כלי להערכת עקביות פנימית ואינה מוכיחה חד־ממדיות או תוקף.': [
        'Alpha assesses internal consistency and does not establish unidimensionality or validity.',
        'يقيس معامل ألفا الاتساق الداخلي، ولا يثبت أحادية البعد أو الصدق.',
    ],
    'השוואה בין מדדים על אותם נבדקים': [
        'Comparison of measures for the same participants',
        'مقارنة المقاييس لدى المشاركين أنفسهم',
    ],
    'צמד מדדים': ['Pair of measures', 'زوج المقاييس'],
    'N מזווג': ['Paired N', 'عدد الأزواج (N)'],
    'הפרש ממוצעים': ['Mean difference', 'متوسط الفروق'],
    't מזווג': ['Paired t', 'اختبار t للعينات المترابطة'],
    'יש לבדוק את הנחות מבחן t על ציוני ההפרש ואת הנחות Pearson, לרבות קשר לינארי וחריגים.': [
        'Check the paired t-test assumptions on difference scores and Pearson’s assumptions, including linearity and outliers.',
        'تحقّقوا من افتراضات اختبار t للعينات المترابطة على درجات الفروق ومن افتراضات ارتباط بيرسون، بما فيها الخطية والقيم المتطرفة.',
    ],
    '{first} מול {second}': ['{first} vs {second}', '{first} مقابل {second}'],
    'ANOVA חד־כיוונית': ['One-way ANOVA', 'تحليل التباين أحادي الاتجاه'],
    'קבוצות תקפות': ['Valid groups', 'المجموعات الصالحة'],
    'כל משתנה תוצאה נותח בנפרד מול משתנה הקבוצה. נדרשות לפחות שלוש קבוצות עם שתי תצפיות תקפות לפחות בכל קבוצה. בדקו עצמאות תצפיות, שונות דומה והתפלגות שאריות. כשמריצים כמה מבחנים, יש לשקול תיקון לריבוי בדיקות.': [
        'Each outcome was analyzed separately by group. At least three groups with two valid observations per group are required. Check independent observations, similar variances, and the distribution of residuals. Consider adjusting for multiple testing.',
        'حُلّل كل متغير نتيجة على حدة بحسب المجموعة. يلزم وجود ثلاث مجموعات على الأقل وملاحظتين صالحتين على الأقل في كل مجموعة. تحقّقوا من استقلال المشاهدات وتقارب التباينات وتوزيع البواقي. انظروا في تصحيح تعدد الاختبارات عند إجراء عدة اختبارات.',
    ],
    'ANOVA חד־כיוונית דורשת לפחות שלוש קבוצות, ולפחות שתי תצפיות תקינות בכל קבוצה': [
        'One-way ANOVA requires at least three groups and at least two valid observations per group.',
        'يتطلب تحليل التباين أحادي الاتجاه ثلاث مجموعات على الأقل وملاحظتين صالحتين على الأقل في كل مجموعة.',
    ],
    'לא ניתן לחשב ANOVA כאשר אין שונות בתוך הקבוצות': [
        'ANOVA cannot be calculated when there is no within-group variation.',
        'يتعذر حساب تحليل التباين عند انعدام التباين داخل المجموعات.',
    ],
    'מבחן t מזווג': ['Paired t-test', 'اختبار t للعينات المترابطة'],
    'מספר זוגות תקפים': ['Number of valid pairs', 'عدد الأزواج الصالحة'],
    'דרגות חופש': ['Degrees of freedom', 'درجات الحرية'],
    'רווח סמך 95% להפרש': ['95% confidence interval for the difference', 'فترة الثقة 95٪ للفرق'],
    '{lower} עד {upper}': ['{lower} to {upper}', '{lower} إلى {upper}'],
    'מתאים לאותם נבדקים בשתי מדידות; בדקו את התפלגות ציוני ההפרש ואת התאמת הסולמות.': [
        'Suitable for two measurements on the same participants. Check the distribution of difference scores and the suitability of the scales.',
        'يناسب قياسين لدى المشاركين أنفسهم. تحقّقوا من توزيع درجات الفروق وملاءمة المقاييس.',
    ],
    'מתאם Pearson': ['Pearson correlation', 'ارتباط بيرسون'],
    'זוגות תקפים': ['Valid pairs', 'الأزواج الصالحة'],
    'לא זמין': ['Unavailable', 'غير متاح'],
    'בדקו קשר לינארי וחריגים; מתאם אינו מוכיח סיבתיות.': [
        'Check for a linear association and outliers. Correlation does not establish causation.',
        'تحقّقوا من خطية العلاقة ومن القيم المتطرفة. الارتباط لا يثبت السببية.',
    ],
    'מתאים לקשר מונוטוני ולנתונים סדריים; ערך p מקורב ויש לפרש בהתאם.': [
        'Suitable for monotonic associations and ordinal data. Interpret the approximate p-value accordingly.',
        'يناسب العلاقات الرتيبة والبيانات الرتبية. فسّروا قيمة p بوصفها تقديرًا تقريبيًا.',
    ],
    'מבחן חי־בריבוע לאי־תלות': ['Chi-square test of independence', 'اختبار كاي تربيع للاستقلال'],
    'תאים עם שכיחות צפויה מתחת ל־5': [
        'Cells with expected counts below 5',
        'الخلايا ذات التكرار المتوقع الأقل من 5',
    ],
    'כאשר תאים רבים בעלי שכיחות צפויה נמוכה, קירוב חי־בריבוע עלול להיות לא מתאים; יש לשקול איחוד קטגוריות מוצדק או מבחן מדויק.': [
        'When many cells have low expected counts, the chi-square approximation may be unsuitable. Consider justified category pooling or an exact test.',
        'عندما تكون التكرارات المتوقعة منخفضة في خلايا كثيرة، فقد لا يكون تقريب كاي تربيع ملائمًا. انظروا في دمج الفئات عندما يكون مبرَّرًا أو في استخدام اختبار دقيق.',
    ],
    'רגרסיה לינארית פשוטה': ['Simple linear regression', 'الانحدار الخطي البسيط'],
    'משוואת המודל': ['Model equation', 'معادلة النموذج'],
    'p למודל': ['Model p-value', 'قيمة p للنموذج'],
    'רגרסיה פשוטה מתארת קשר לינארי ואינה מוכיחה סיבתיות; בדקו לינאריות, עצמאות, הומוסקדסטיות וחריגים.': [
        'Simple regression describes linear association and does not establish causation. Check linearity, independence, homoscedasticity, and outliers.',
        'يصف الانحدار البسيط العلاقة الخطية ولا يثبت السببية. تحقّقوا من الخطية والاستقلال وتجانس التباين والقيم المتطرفة.',
    ],
    'מקדם R (Pearson)': ['R coefficient (Pearson)', 'معامل R (بيرسون)'],
    'R מוצג כאן כמתאם Pearson בין שני משתנים; R² הוא שיעור השונות המשותפת במודל לינארי פשוט. מתאם אינו מוכיח סיבתיות.': [
        'R is the Pearson correlation between two variables. R² is the proportion of shared variance in a simple linear model. Correlation does not establish causation.',
        'يمثل R هنا ارتباط بيرسون بين متغيرين. ويمثل R² نسبة التباين المشترك في نموذج خطي بسيط. الارتباط لا يثبت السببية.',
    ],
    'האלפא נמוכה מ־.70 (כלל אצבע בלבד). כדאי לבדוק במיוחד:': [
        'Alpha is below .70 (a rule of thumb). Pay particular attention to:',
        'ألفا أقل من ‎.70 (قاعدة تقريبية). يُستحسن التركيز في المراجعة على:',
    ],
    'האלפא נמוכה מ־.70 (כלל אצבע בלבד), אך לא נמצא היגד יחיד שבולט במדדי האבחון. בדקו אם המדד כולל כמה ממדים והאם ההיגדים אכן שייכים יחד.': [
        'Alpha is below .70 (a rule of thumb). No single item stands out in the diagnostics. Review whether the measure has several dimensions and whether the items belong together.',
        'ألفا أقل من ‎.70 (قاعدة تقريبية). لم يبرز بند معين في المؤشرات التشخيصية. تحقّقوا مما إذا كان المقياس يتضمن عدة أبعاد وما إذا كانت البنود تنتمي إلى المقياس نفسه.',
    ],
    'האלפא אינה נמוכה מכלל האצבע .70, אך כדאי לבדוק את ההיגדים המסומנים לפני הסרה:': [
        'Alpha meets the .70 rule of thumb. Review the flagged items before removing any:',
        'تبلغ ألفا الحد التقريبي ‎.70 أو تتجاوزه. راجعوا البنود المشار إليها قبل حذف أي منها:',
    ],
    'לא סומנו היגדים לבדיקה לפי כללי האבחון המוצגים.': [
        'The displayed diagnostic rules flagged no items for review.',
        'لم تحدد القواعد التشخيصية المعروضة أي بنود للمراجعة.',
    ],
    'אלפא חושבה על שורות מלאות בלבד, לאחר היפוך הפריטים שסומנו. „אלפא אם הוסר” ומתאם פריט–סך מתוקן הם סימני אבחון ולא הוראה למחוק היגד. אלפא אינה מוכיחה חד־ממדיות או תוקף; יש לבדוק את הניסוח, את מפתח השאלון ואת המבנה התאורטי.': [
        'Alpha uses complete cases after reverse-scoring the marked items. “Alpha if item deleted” and corrected item–total correlation are diagnostic indicators. Alpha does not establish unidimensionality or validity. Review the wording, the questionnaire key, and the theoretical structure.',
        'حُسبت ألفا باستخدام الحالات المكتملة بعد عكس درجات البنود المحددة. تُستخدم ألفا عند حذف البند وارتباط البند بالدرجة الكلية بعد التصحيح كمؤشرين تشخيصيين. ألفا لا تثبت أحادية البعد أو الصدق. راجعوا الصياغة ومفتاح الاستبيان والبنية النظرية.',
    ],
};
const locales = {
    he: { tag: 'he-IL', rtl: true, font: 'David' },
    en: { tag: 'en-US', rtl: false, font: 'Times New Roman' },
    ar: { tag: 'ar', rtl: true, font: 'Arial' },
};
module.exports = function analysisReportCopy(language = 'he') {
    if (!Object.hasOwn(locales, language))
        throw Error('שפת הדוח אינה נתמכת.');
    const template = (key) => (language === 'he' ? key : copy[key][language === 'en' ? 0 : 1]);
    function text(key) {
        return template(key);
    }
    function format(key, values) {
        return template(key).replace(/\{(\w+)\}/g, (_, field) => String(values[field]));
    }
    function known(value) {
        return Object.hasOwn(copy, value) && !value.includes('{') ? text(value) : value;
    }
    function missingRule(value) {
        const minimum = /^לפחות (\d+) תשובות תקפות$/.exec(value);
        if (minimum?.[1] === '1')
            return text('לפחות תשובה תקפה אחת');
        return minimum ? format('לפחות {count} תשובות תקפות', { count: minimum[1] }) : known(value);
    }
    function reliabilityInterpretation(value) {
        for (const key of [
            'האלפא נמוכה מ־.70 (כלל אצבע בלבד). כדאי לבדוק במיוחד:',
            'האלפא אינה נמוכה מכלל האצבע .70, אך כדאי לבדוק את ההיגדים המסומנים לפני הסרה:',
        ]) {
            for (const source of [key, ...copy[key]]) {
                if (value.startsWith(source + ' '))
                    return text(key) + value.slice(source.length);
            }
        }
        return known(value);
    }
    return { ...locales[language], text, format, known, missingRule, reliabilityInterpretation };
};
