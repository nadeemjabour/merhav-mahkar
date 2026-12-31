/// <reference path="../contracts/statistics.d.ts" />
import type { DocumentLibrary, ZipLibrary } from '../contracts/documents.js';
declare const JSZip: ZipLibrary | undefined;
interface ReportItem extends WorkDescription {
  name: string;
  missing: number;
  variance: number | null;
  median: number | null;
  mode: number | null;
  range: number | null;
}
interface AnalysisReport {
  reportLanguage?: AnalysisReportLanguage;
  paperTitle?: string;
  fileName?: string;
  rowCount?: number;
  columnCount?: number;
  createdAt?: string;
  paragraphContext?: { chapterTitle?: string; excerpt: string };
  measures?: (MeasureResult & { itemsTable?: ReportItem[]; paragraph?: string })[];
  group?: Extract<WorkOutput['group'], { groupName: string }>;
  correlation?: Extract<WorkOutput['correlation'], { xName: string }>;
  inferentialResult?: WorkInference;
  inferentialResults?: WorkInference[];
  reliabilityResults?: WorkReliability[];
  comparisons?: {
    pair: string;
    measures?: [string, string];
    n: number;
    meanDifference: number | null;
    t: number | string | null;
    tP: number | null;
    r: number | null;
    rP: number | null;
  }[];
}
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  ShadingType,
  PageOrientation,
}: DocumentLibrary = require('./document-libraries.cjs').docx;
const reportCopy: typeof import('./analysis-report-copy.cjs') = require('./analysis-report-copy.cjs');

export = async function analysisReport(data: AnalysisReport) {
  const { tag, rtl, font, text, format, known, missingRule, reliabilityInterpretation } = reportCopy(
    data.reportLanguage,
  );
  // Results saved before the scale was recorded list only the item names.
  const reversedItems = ({ reverse, reverseRanges }: MeasureResult) =>
    reverse
      .map((item, i) => {
        const range = reverseRanges?.[i];
        return range ? format('{item} (סולם {low} עד {high})', { item, low: range[0], high: range[1] }) : item;
      })
      .join(', ');
  const blue = '384968',
    berry = '9D5068',
    border = { style: 'single', size: 1, color: 'CBD6E5' };
  // Preserve the original layout for callers that omit the language.
  const explicitLayout = data.reportLanguage !== undefined;
  const paragraphDirection = rtl
    ? { bidirectional: true, alignment: explicitLayout ? AlignmentType.START : AlignmentType.RIGHT }
    : { alignment: AlignmentType.LEFT };
  const runDirection = {
    font,
    language: { value: tag, eastAsia: tag, bidirectional: tag },
    ...(rtl ? { rightToLeft: true } : {}),
  };
  // David may substitute dots for Arabic in mixed-script Hebrew headings.
  const runFor = (value: unknown) => data.reportLanguage === 'he' && /\p{Script=Arabic}/u.test(String(value))
    ? { ...runDirection, font: 'Arial' }
    : runDirection;
  const p = (
    text: unknown,
    {
      heading,
      bold = false,
      size = 24,
      color = '29364B',
    }: { heading?: string; bold?: boolean; size?: number; color?: string } = {},
  ) =>
    new Paragraph({
      ...paragraphDirection,
      heading,
      spacing: { after: 120, line: 360 },
      children: [
        new TextRun({
          text: String(text ?? '—'),
          ...runFor(text),
          size,
          bold,
          color,
        }),
      ],
    });
  const table = (headers: string[], rows: unknown[][]) =>
    new Table({
      width: { size: 100, type: WidthType.PERCENTAGE },
      ...(rtl ? { visuallyRightToLeft: true } : {}),
      rows: [headers, ...rows].map(
        (row, i) =>
          new TableRow({
            tableHeader: i === 0,
            children: row.map(
              (value) =>
                new TableCell({
                  shading: i === 0 ? { fill: blue, type: ShadingType.CLEAR } : undefined,
                  borders: { top: border, bottom: border, left: border, right: border },
                  children: [
                    new Paragraph({
                      ...paragraphDirection,
                      spacing: { after: 40, line: 300 },
                      children: [
                        new TextRun({
                          text: String(value ?? '—'),
                          ...runFor(value),
                          size: explicitLayout && headers.length >= 8 ? 18 : i === 0 ? 22 : 20,
                          ...(explicitLayout && headers.length >= 8 ? { sizeComplexScript: 18 } : {}),
                          bold: i === 0,
                          color: i === 0 ? 'FFFFFF' : '29364B',
                        }),
                      ],
                    }),
                  ],
                }),
            ),
          }),
      ),
    });
  const f = (x: unknown) => (Number.isFinite(Number(x)) ? Number(x).toFixed(2) : '—');
  const n = (x: number | null) => (Number.isFinite(x) ? f(x) : text('לא חושב'));
  const study = data.paperTitle || text('לא משויך');
  const date = data.createdAt || '';
  const generatedDate = /^\d{4}-\d{2}-\d{2}T/.test(date) ? new Date(date) : null;
  const displayDate =
    generatedDate && Number.isFinite(generatedDate.getTime())
      ? generatedDate.toLocaleDateString(tag, { timeZone: 'UTC' })
      : date;
  const statRows = (rows: (string | number)[][]) =>
    rows.map(([label, ...values]) => [
      typeof label === 'string' ? known(label) : label,
      ...values.map((value) => {
        if (value === 'לא זמין') return text('לא זמין');
        if (
          data.reportLanguage &&
          typeof value === 'string' &&
          (label === '95% CI' || label === 'רווח סמך 95% להפרש')
        ) {
          const interval = /^(-?\d+(?:\.\d+)?|—) (?:עד|to|إلى) (-?\d+(?:\.\d+)?|—)$/.exec(value);
          if (interval) return format('{lower} עד {upper}', { lower: interval[1], upper: interval[2] });
        }
        return value;
      }),
    ]);
  const draft = (
    measure: NonNullable<AnalysisReport['measures']>[number],
    context: NonNullable<AnalysisReport['paragraphContext']>,
  ) => {
    const focus = context.excerpt
      ? context.chapterTitle
        ? format('בפרק „{chapter}” נכתב: „{quote}”. ', {
            chapter: context.chapterTitle,
            quote: context.excerpt,
          })
        : format('בתיאור המחקר נכתב: „{quote}”. ', { quote: context.excerpt })
      : text(
          'לא נמצא עדיין תוכן שמור בפרקי המחקר מעבר לפרטי הכותרת; לכן ההתאמה כאן מוגבלת לשם המחקר ולשם המדד. ',
        );
    return (
      format('במחקר „{study}”, ', { study }) +
      focus +
      format(
        'במדגם נכללו {n} ציונים תקפים במדד „{name}” (ממוצע {mean}, חציון {median}, סטיית תקן מדגמית {sd}, שונות מדגמית {variance}, וטווח {range}). ',
        {
          n: measure.valid,
          name: measure.name,
          mean: n(measure.mean),
          median: n(measure.median),
          sd: n(measure.sd),
          variance: n(measure.variance),
          range: n(measure.range),
        },
      ) +
      format('המדד חושב כ{rule} {items}{reversed}, עם כלל חסרים: {missing}. ', {
        rule:
          measure.rule === 'sum'
            ? text('סכום הפריטים')
            : measure.rule === 'mean'
              ? text('ממוצע הפריטים')
              : known(measure.rule || 'לא צוין'),
        items: (measure.items || []).join(', '),
        reversed: measure.reverse?.length
          ? format(
              measure.reverseRanges
                ? '; הפריטים ההפוכים קודדו כסכום קצות הסולם פחות הערך המקורי: {items}'
                : '; הפריטים ההפוכים קודדו כ־6 פחות הערך המקורי ({items})',
              { items: reversedItems(measure) },
            )
          : '',
        missing: measure.missingRule ? missingRule(measure.missingRule) : text('לא צוין'),
      }) +
      text(
        'התוצאות מתארות את המדגם ואפשר לדון בהן בזיקה למוקד המאמר; הן אינן מוכיחות כשלעצמן קשר או השפעה סיבתית. יש לוודא שהפריטים אכן מודדים את המושג שנדון בפרק וששיטת הניתוח מתאימה לשאלת המחקר.',
      )
    );
  };
  const children = [
    p(text('דוח ניתוח נתונים'), { heading: HeadingLevel.TITLE, size: 28, bold: true, color: blue }),
    p(format('מחקר: {name}', { name: study }), { bold: true }),
    p(
      format('קובץ: {name} · {rows} שורות · {columns} משתנים', {
        name: data.fileName || text('לא ידוע'),
        rows: data.rowCount || 0,
        columns: data.columnCount || 0,
      }),
    ),
    p(format('תאריך הפקה: {date}', { date: displayDate })),
    p(
      text(
        'הדוח מסכם חישובים שבוצעו לפי בחירות החוקר. יש לאמת התאמת פריטים, קידוד והנחות לפני שילוב התוצאות במאמר. תוצאות תיאוריות אינן מוכיחות סיבתיות.',
      ),
      { color: berry },
    ),
  ];
  children.push(
    p(text('סיכום המדדים'), { heading: HeadingLevel.HEADING_1, bold: true, size: 28, color: berry }),
  );
  children.push(
    table(
      (
        [
          'מדד',
          'N תקף',
          'חסרים',
          'ממוצע',
          'חציון',
          'סטיית תקן',
          'שונות מדגמית',
          'מינימום',
          'מקסימום',
          'טווח',
        ] as const
      ).map(text),
      (data.measures || []).map((x) => [
        x.name,
        x.valid,
        x.missing,
        f(x.mean),
        f(x.median),
        f(x.sd),
        f(x.variance),
        f(x.min),
        f(x.max),
        f(x.range),
      ]),
    ),
  );
  for (const measure of data.measures || []) {
    children.push(p(measure.name, { heading: HeadingLevel.HEADING_2, bold: true, size: 28, color: blue }));
    children.push(
      p(
        format('כלל ציון: {rule} · טיפול בחסרים: {missing} · פריטים: {items}', {
          rule: measure.rule ? known(measure.rule) : text('לא צוין'),
          missing: measure.missingRule ? missingRule(measure.missingRule) : text('לא צוין'),
          items: (measure.items || []).join(', ') || text('לא צוין'),
        }) +
          (measure.reverse?.length
            ? format(' · פריטים הפוכים: {items}', { items: reversedItems(measure) })
            : ''),
      ),
    );
    if (measure.itemsTable?.length)
      children.push(
        table(
          [
            '#',
            ...(
              [
                'משתנה',
                'N תקף',
                'חסרים',
                'ממוצע',
                'סטיית תקן',
                'שונות',
                'חציון',
                'שכיח',
                'מינימום',
                'מקסימום',
                'טווח',
              ] as const
            ).map(text),
          ],
          measure.itemsTable.map((x, i) => [
            i + 1,
            x.name,
            x.n,
            x.missing,
            f(x.mean),
            f(x.sd),
            f(x.variance),
            f(x.median),
            f(x.mode),
            f(x.min),
            f(x.max),
            f(x.range),
          ]),
        ),
      );
    children.push(
      p(text('טיוטה תיאורית לשילוב במאמר'), {
        heading: HeadingLevel.HEADING_3,
        bold: true,
        size: 28,
        color: berry,
      }),
    );
    children.push(
      p(
        measure.paragraph ||
          (measure.paragraph === undefined && data.paragraphContext
            ? draft(measure, data.paragraphContext)
            : text('לא נוצרה טיוטה תיאורית.')),
      ),
    );
  }
  if (data.group?.rows?.length) {
    children.push(
      p(text('תיאור לפי קבוצות'), { heading: HeadingLevel.HEADING_1, bold: true, size: 30, color: berry }),
    );
    children.push(
      p(
        format('קבוצות לפי {group}; המשתנה לתיאור: {variable}', {
          group: data.group.groupName,
          variable: data.group.variableName,
        }),
      ),
    );
    children.push(
      table(
        [text('קבוצה'), 'N', text('ממוצע'), text('סטיית תקן')],
        [
          ...data.group.rows.map((x) => [x.name, x.n, f(x.mean), f(x.sd)]),
          [text('סך הכול'), data.group.total?.n, f(data.group.total?.mean), f(data.group.total?.sd)],
        ],
      ),
    );
  }
  if (data.correlation) {
    children.push(
      p(text('מתאם Spearman'), { heading: HeadingLevel.HEADING_1, bold: true, size: 30, color: berry }),
    );
    children.push(
      table(
        [text('משתנה 1'), text('משתנה 2'), text('N זוגות'), 'ρ', 'p'],
        [
          [
            data.correlation.xName,
            data.correlation.yName,
            data.correlation.n,
            f(data.correlation.rho),
            data.correlation.p! < 0.001 ? '< .001' : f(data.correlation.p),
          ],
        ],
      ),
    );
    const method = data.correlation.pMethod;
    children.push(
      p(
        method === 't approximation for Spearman ranks; report as approximate' && data.reportLanguage
          ? text('קירוב t לדירוגי Spearman. יש לדווח על התוצאה כקירוב.')
          : method || text('יש לפרש את המתאם לפי תכנון המחקר והנחות הניתוח.'),
      ),
    );
  }
  const inferentialResults = (
    data.inferentialResults ||
    (data.inferentialResult && !data.inferentialResult.error ? [data.inferentialResult] : [])
  ).filter((x) => x && !x.error);
  if (inferentialResults.length) {
    children.push(
      p(text('מבחנים ומתאמים שנבחרו וחושבו'), {
        heading: HeadingLevel.HEADING_1,
        bold: true,
        size: 28,
        color: berry,
      }),
    );
    for (const result of inferentialResults) {
      children.push(
        p(result.title ? known(result.title) : text('מבחן סטטיסטי'), {
          heading: HeadingLevel.HEADING_2,
          bold: true,
          size: 28,
          color: blue,
        }),
      );
      if (result.variables) {
        const v = result.variables;
        children.push(
          p(
            v.group
              ? format('משתנה קבוצה: {group} · משתני תוצאה: {outcomes}', {
                  group: v.group,
                  outcomes: (v.outcomes || []).join(', '),
                })
              : format('משתנים: {variables}', { variables: [v.x, v.y].filter(Boolean).join(' · ') }),
          ),
        );
      }
      if (result.stats?.length) children.push(table([text('מדד'), text('תוצאה')], statRows(result.stats)));
      for (const outcome of result.outcomes || []) {
        children.push(p(format('משתנה תוצאה: {name}', { name: outcome.name }), { bold: true }));
        if (outcome.error) {
          children.push(
            p(format('לא חושב: {reason}', { reason: known(outcome.error) }), { color: '813C55' }),
          );
          continue;
        }
        if (outcome.stats?.length)
          children.push(table([text('מדד'), text('תוצאה')], statRows(outcome.stats)));
        if (outcome.groups?.length)
          children.push(
            table(
              [text('קבוצה'), 'N', text('ממוצע'), text('סטיית תקן')],
              outcome.groups.map((g) => [g.name, g.n, f(g.mean), f(g.sd)]),
            ),
          );
      }
      children.push(
        p(result.note ? known(result.note) : text('יש לבדוק התאמת סולם, תכנון מדגם והנחות לפני דיווח.')),
      );
    }
  }
  const reliabilityResults = (data.reliabilityResults || []).filter((x) => x && !x.error);
  if (reliabilityResults.length) {
    children.push(
      p(text('מהימנות פנימית — אלפא קרונבאך'), {
        heading: HeadingLevel.HEADING_1,
        bold: true,
        size: 28,
        color: berry,
      }),
    );
    for (const result of reliabilityResults) {
      children.push(p(result.name, { heading: HeadingLevel.HEADING_2, bold: true, size: 28, color: blue }));
      children.push(
        table(
          [text('אלפא'), text('מספר היגדים'), text('N מלא')],
          [[f(result.alpha), result.itemCount, result.validN]],
        ),
      );
      if (result.interpretation) children.push(p(reliabilityInterpretation(result.interpretation)));
      if (result.items?.length)
        children.push(
          table(
            (['היגד', 'מתאם פריט–סך מתוקן', 'אלפא אם הוסר', 'שינוי באלפא', 'בדיקה'] as const).map(text),
            result.items.map((x) => [
              x.name,
              f(x.correctedItemTotal),
              f(x.alphaIfDeleted),
              f(x.alphaChange),
              x.review ? text('כדאי לבדוק') : '—',
            ]),
          ),
        );
      children.push(
        p(
          result.note
            ? known(result.note)
            : text('אלפא היא כלי להערכת עקביות פנימית ואינה מוכיחה חד־ממדיות או תוקף.'),
        ),
      );
    }
  }
  if (data.comparisons?.length) {
    children.push(
      p(text('השוואה בין מדדים על אותם נבדקים'), {
        heading: HeadingLevel.HEADING_1,
        bold: true,
        size: 28,
        color: berry,
      }),
    );
    children.push(
      table(
        [text('צמד מדדים'), text('N מזווג'), text('הפרש ממוצעים'), text('t מזווג'), 'p', 'Pearson r', 'p'],
        data.comparisons.map((x) => [
          x.measures
            ? format('{first} מול {second}', { first: x.measures[0], second: x.measures[1] })
            : x.pair,
          x.n,
          f(x.meanDifference),
          x.t,
          fP(x.tP),
          f(x.r),
          fP(x.rP),
        ]),
      ),
    );
    children.push(
      p(text('יש לבדוק את הנחות מבחן t על ציוני ההפרש ואת הנחות Pearson, לרבות קשר לינארי וחריגים.')),
    );
  }
  const doc = new Document({
    styles: {
      default: {
        document: {
          run: { ...runDirection, size: 24 },
          paragraph: { ...paragraphDirection, spacing: { line: 360 } },
        },
      },
      paragraphStyles: [
        {
          id: 'Title',
          name: 'Title',
          basedOn: 'Normal',
          paragraph: paragraphDirection,
          run: { ...runDirection, size: 28, bold: true, color: blue },
        },
        {
          id: 'Heading1',
          name: 'Heading 1',
          basedOn: 'Normal',
          paragraph: paragraphDirection,
          run: { ...runDirection, size: 28, bold: true, color: berry },
        },
        {
          id: 'Heading2',
          name: 'Heading 2',
          basedOn: 'Normal',
          paragraph: paragraphDirection,
          run: { ...runDirection, size: 28, bold: true, color: blue },
        },
        {
          id: 'Heading3',
          name: 'Heading 3',
          basedOn: 'Normal',
          paragraph: paragraphDirection,
          run: { ...runDirection, size: 28, bold: true, color: berry },
        },
      ],
    },
    sections: [
      {
        properties: {
          page: {
            ...(explicitLayout ? { size: { orientation: PageOrientation.LANDSCAPE } } : {}),
            margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 },
          },
        },
        children,
      },
    ],
  });
  const buffer = await Packer.toBuffer(doc);
  if (!rtl) return buffer;
  const JSZipLibrary: ZipLibrary =
    typeof JSZip !== 'undefined' ? JSZip : require('./document-libraries.cjs').JSZip;
  const zip = await JSZipLibrary.loadAsync(buffer);
  let xml = await zip.file('word/document.xml')!.async('string');
  xml = xml.replace(/<w:sectPr([^>]*)>([\s\S]*?)<\/w:sectPr>/g, (full, attrs, body) => {
    if (/<w:bidi\b/.test(body)) return full;
    const bidi = '<w:bidi/>';
    const anchor = body.search(/<w:(?:rtlGutter|docGrid|printerSettings)\b/);
    return `<w:sectPr${attrs}>${anchor >= 0 ? body.slice(0, anchor) + bidi + body.slice(anchor) : body + bidi}</w:sectPr>`;
  });
  if (!/<w:bidi\b/.test(xml) || !/<w:rtl\b/.test(xml) || !/<w:bidiVisual\b/.test(xml))
    throw new Error('Word report is missing required right-to-left paragraph, text, or table settings.');
  zip.file('word/document.xml', xml);
  return zip.generateAsync({ type: 'nodebuffer' });
};
function fP(x: unknown) {
  return Number.isFinite(Number(x)) ? (Number(x) < 0.001 ? '< .001' : Number(x).toFixed(3)) : '—';
}
