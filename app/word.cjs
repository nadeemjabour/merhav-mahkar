// Generated from app/word.cts by npm run compile.
"use strict";
const { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType, PageNumber, Footer, Table, TableRow, TableCell, WidthType, } = require('./document-libraries.cjs').docx;
const layouts = {
    he: { rtl: true, font: 'David', tag: 'he-IL', empty: 'לא הוזן' },
    en: { rtl: false, font: 'Times New Roman', tag: 'en-US', empty: 'No text entered' },
    ar: { rtl: true, font: 'Arial', tag: 'ar', empty: 'لم يُدخَل نص' },
};
module.exports = async function word(p, chapters, language) {
    const output = language ?? (p.language === 'English' ? 'en' : p.language === 'العربية' ? 'ar' : 'he');
    if (!Object.hasOwn(layouts, output))
        throw Error('שפת המסמך אינה נתמכת.');
    const { rtl, font: defaultFont, tag, empty } = layouts[output];
    const font = p.font || defaultFont;
    const typography = {
        font,
        language: { value: tag, eastAsia: tag, bidirectional: tag },
        ...(rtl ? { rightToLeft: true } : {}),
    };
    const size = Math.min(36, Math.max(8, Number(p.fontSize) || 12)) * 2, line = Math.min(3, Math.max(1, Number(p.lineSpacing) || 1.5)) * 240, margin = Math.min(5, Math.max(1, Number(p.marginCm) || 2.54)) * 567;
    function runs(text) {
        return String(text || empty)
            .split(/(\*\*.*?\*\*)/g)
            .map((t) => new TextRun({
            text: t.startsWith('**') ? t.slice(2, -2) : t,
            bold: t.startsWith('**'),
            ...typography,
        }));
    }
    function para(text, heading) {
        return new Paragraph({
            ...(rtl ? { bidirectional: true } : {}),
            alignment: rtl ? AlignmentType.START : AlignmentType.LEFT,
            heading,
            spacing: { line, after: 120 },
            children: runs(text),
        });
    }
    function table(lines) {
        let rows = lines
            .filter((l) => !/^\s*\|?[\s:|-]+\|?\s*$/.test(l))
            .map((l) => l
            .trim()
            .replace(/^\||\|$/g, '')
            .split('|')
            .map((s) => s.trim()));
        return new Table({
            width: { size: 100, type: WidthType.PERCENTAGE },
            ...(rtl ? { visuallyRightToLeft: true } : {}),
            rows: rows.map((row, i) => new TableRow({
                tableHeader: i === 0,
                children: row.map((cell) => new TableCell({ shading: i === 0 ? { fill: 'E8F0F8' } : undefined, children: [para(cell)] })),
            })),
        });
    }
    const children = [para(p.title, HeadingLevel.TITLE)], byId = new Map(chapters.map((c) => [c.id, c]));
    for (let c of chapters) {
        let depth = 1, parent = c.parentId, seen = new Set([c.id]);
        while (parent && byId.has(parent) && !seen.has(parent)) {
            seen.add(parent);
            depth = Math.min(3, depth + 1);
            parent = byId.get(parent).parentId;
        }
        children.push(para(c.title, [null, HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3][depth]));
        let lines = (c.content || empty).split('\n');
        for (let i = 0; i < lines.length; i++) {
            if (lines[i].trim().startsWith('|')) {
                let group = [];
                while (i < lines.length && lines[i].trim().startsWith('|'))
                    group.push(lines[i++]);
                i--;
                children.push(table(group));
            }
            else {
                let match = lines[i].match(/^(#{1,3})\s+(.+)$/);
                children.push(para(match ? match[2] : lines[i], match
                    ? [HeadingLevel.HEADING_1, HeadingLevel.HEADING_2, HeadingLevel.HEADING_3][match[1].length - 1]
                    : undefined));
            }
        }
    }
    return Packer.toBuffer(new Document({
        styles: {
            default: { document: { run: { ...typography, size }, paragraph: { spacing: { line } } } },
            paragraphStyles: [
                {
                    id: 'Title',
                    name: 'Title',
                    basedOn: 'Normal',
                    run: { font, size: 32, color: '20344D', bold: true },
                },
                {
                    id: 'Heading1',
                    name: 'Heading 1',
                    basedOn: 'Normal',
                    run: { font, size: 32, color: '345B83', bold: true },
                },
                {
                    id: 'Heading2',
                    name: 'Heading 2',
                    basedOn: 'Normal',
                    run: { font, size: 28, color: '345B83', bold: true },
                },
                { id: 'Heading3', name: 'Heading 3', basedOn: 'Normal', run: { font, size: 28, color: '345B83' } },
            ],
        },
        sections: [
            {
                properties: { page: { margin: { top: margin, bottom: margin, left: margin, right: margin } } },
                footers: {
                    default: new Footer({
                        children: [
                            new Paragraph({
                                alignment: AlignmentType.CENTER,
                                children: [new TextRun({ children: [PageNumber.CURRENT] })],
                            }),
                        ],
                    }),
                },
                children,
            },
        ],
    }));
};
