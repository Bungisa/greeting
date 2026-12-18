import { jsPDF } from 'jspdf';

export type SchemePdfRowSpanMap = {
  mainComp: number;
  specComp: number;
  mainAct: number;
  specAct: number;
  month: number;
  week?: number;
  methods: number;
  resources: number;
  assessment: number;
  ref: number;
};

export type SchemePdfItem =
  | { type: 'banner'; text: string }
  | {
      type: 'data';
      isRevision: boolean;
      mainComp: string;
      specComp: string;
      mainAct: string;
      specAct: string;
      month: string;
      week: string;
      periods: number;
      methods: string;
      resources: string;
      assessment: string;
      ref: string;
      remarks: string;
      _spans: SchemePdfRowSpanMap;
    };

export interface TieSchemePdfInput {
  isSwahili: boolean;
  isPrimary?: boolean;
  schoolName: string;
  teacherName: string;
  subject: string;
  classLabel: string;
  effectiveYear: string;
  items: SchemePdfItem[];
}

function sanitizePdfText(raw: string): string {
  return String(raw ?? '')
    .replace(/[\u2018\u2019\u201A]/g, "'")
    .replace(/[\u201C\u201D\u201E]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[\r\t]+/g, ' ')
    .trim();
}

function formatVerticalMonthLines(month: string): string[] {
  const clean = sanitizePdfText(month).toUpperCase().replace(/\s+/g, '');
  if (!clean) return ['-'];
  return clean.split('');
}

/**
 * Generates an official A4 Landscape 12-column TIE Scheme of Work / Azimio la Kazi binary PDF.
 * Runs synchronously so mobile browsers preserve user gesture activation.
 */
export function generateTieSchemePdfBytes(input: TieSchemePdfInput): Uint8Array {
  const doc = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 297mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 210mm
  const marginX = 10;
  const marginTop = 10;
  const marginBottom = 10;
  const contentWidth = pageWidth - marginX * 2; // 277mm
  const maxY = pageHeight - marginBottom;

  let y = marginTop;

  // 12 column widths summing to exactly 277mm
  const colWidths = [28, 28, 30, 37, 7.5, 9.5, 10, 32, 30, 26, 24, 15];
  const headers = input.isSwahili
    ? [
        'Umahiri Mkuu',
        'Umahiri Mahususi',
        'Shughuli Kuu za Ujifunzaji',
        'Shughuli Ndogo za Ujifunzaji',
        'Mwezi',
        'Wiki',
        'Idadi ya Vipindi',
        'Mbinu za Ufundishaji na Ujifunzaji',
        'Zana za Ufundishaji na Ujifunzaji',
        'Zana za Upimaji',
        'Rejea',
        'Maoni',
      ]
    : [
        'Main Competence',
        'Specific Competence',
        'Main Learning Activities',
        'Specific Learning Activities',
        'Month',
        'Week',
        'No. of Periods',
        'Teaching and Learning Methods',
        'Teaching and Learning Resources',
        'Assessment Tools',
        'References',
        'Remarks',
      ];

  doc.setTextColor(0, 0, 0);
  doc.setDrawColor(0, 0, 0);

  // 1. Official Header Title
  doc.setFont('times', 'bold');
  doc.setFontSize(11);
  doc.text(
    input.isSwahili
      ? 'OFISI YA RAIS - TAWALA ZA MIKOA NA SERIKALI ZA MITAA (TAMISEMI)'
      : "PRESIDENT'S OFFICE - REGIONAL ADMINISTRATION AND LOCAL GOVERNMENT",
    pageWidth / 2,
    y + 3.5,
    { align: 'center' }
  );
  y += 5;
  doc.text(
    `${input.isSwahili ? 'AZIMIO LA KAZI' : 'SCHEME OF WORK'} - ${sanitizePdfText(input.effectiveYear)}`,
    pageWidth / 2,
    y + 3.5,
    { align: 'center' }
  );
  y += 7;

  // 2. Metadata Strip (2 rows x 3 columns)
  doc.setFont('times', 'bold');
  doc.setFontSize(9.5);
  const c1x = marginX;
  const c2x = marginX + contentWidth * 0.36;
  const c3x = marginX + contentWidth * 0.72;

  doc.text(
    `${input.isSwahili ? 'JINA LA SHULE' : 'NAME OF SCHOOL'}: ${sanitizePdfText(input.schoolName)}`,
    c1x,
    y + 3
  );
  doc.text(
    `${input.isSwahili ? 'JINA LA MWALIMU' : "TEACHER'S NAME"}: ${sanitizePdfText(input.teacherName)}`,
    c2x,
    y + 3
  );
  doc.text(
    `${input.isSwahili ? 'SOMO' : 'SUBJECT'}: ${sanitizePdfText(input.subject)}`,
    c3x,
    y + 3
  );
  y += 5;

  doc.text(
    `${input.isSwahili ? (input.isPrimary ? 'DARASA' : 'KIDATO') : 'CLASS'}: ${sanitizePdfText(input.classLabel)}`,
    c1x,
    y + 3
  );
  doc.text(`${input.isSwahili ? 'MUHULA' : 'TERM'}: I & II`, c2x, y + 3);
  doc.text(
    `${input.isSwahili ? 'MWAKA' : 'YEAR'}: ${sanitizePdfText(input.effectiveYear)}`,
    c3x,
    y + 3
  );
  y += 6.5;

  const drawTableHeader = () => {
    const hdrFontSize = 7.8;
    const hdrLineH = 3.2;
    doc.setFont('times', 'bold');
    doc.setFontSize(hdrFontSize);
    doc.setLineWidth(0.24);

    const wrappedHeaders = headers.map((h, i) => {
      if (i === 4) {
        return [h];
      }
      return doc.splitTextToSize(h, Math.max(6, colWidths[i] - 2)) as string[];
    });

    const maxHdrLines = Math.max(...wrappedHeaders.map((l) => l.length));
    const hdrH = Math.max(9.5, maxHdrLines * hdrLineH + 3);

    let cx = marginX;
    wrappedHeaders.forEach((lines, i) => {
      const cw = colWidths[i];
      doc.setFillColor(241, 245, 249);
      doc.rect(cx, y, cw, hdrH, 'FD');

      if (i === 4) {
        doc.setFontSize(6.6);
        doc.text(lines[0], cx + cw / 2, y + hdrH / 2 + 1, { align: 'center' });
        doc.setFontSize(hdrFontSize);
      } else {
        const blockH = lines.length * hdrLineH;
        const startY = y + (hdrH - blockH) / 2 + 2.5;
        lines.forEach((ln, li) => {
          doc.text(ln, cx + cw / 2, startY + li * hdrLineH, { align: 'center' });
        });
      }
      cx += cw;
    });

    y += hdrH;
  };

  drawTableHeader();

  let isTopOfPage = true;
  const bodyFontSize = 7.6;
  const bodyLineH = 3.15;
  const padX = 1.2;
  const padY = 1.4;

  const mergeKeysByCol: Array<keyof SchemePdfRowSpanMap | null> = [
    'mainComp',
    'specComp',
    'mainAct',
    'specAct',
    'month',
    'week',
    null,
    'methods',
    'resources',
    'assessment',
    'ref',
    null,
  ];

  for (const item of input.items) {
    if (item.type === 'banner') {
      const bannerH = 6.5;
      if (y + bannerH > maxY) {
        if (!isTopOfPage) {
          doc.setLineWidth(0.22);
          doc.line(marginX, y, marginX + contentWidth, y);
        }
        doc.addPage();
        y = marginTop;
        drawTableHeader();
      }
      doc.setLineWidth(0.24);
      doc.setFillColor(226, 232, 240);
      doc.rect(marginX, y, contentWidth, bannerH, 'FD');
      doc.setFont('times', 'bold');
      doc.setFontSize(8.2);
      doc.text(sanitizePdfText(item.text), marginX + contentWidth / 2, y + 4.3, { align: 'center' });
      y += bannerH;
      isTopOfPage = false;
      continue;
    }

    const rawValues = [
      sanitizePdfText(item.mainComp),
      sanitizePdfText(item.specComp),
      sanitizePdfText(item.mainAct),
      sanitizePdfText(item.specAct),
      sanitizePdfText(item.month),
      sanitizePdfText(item.week),
      String(item.periods),
      sanitizePdfText(item.methods),
      sanitizePdfText(item.resources),
      sanitizePdfText(item.assessment),
      sanitizePdfText(item.ref),
      sanitizePdfText(item.remarks),
    ];

    const computeWrappedForRow = (forceAllText: boolean): string[][] => {
      return rawValues.map((val, colIdx) => {
        const spanKey = mergeKeysByCol[colIdx];
        const isContinuation = spanKey !== null && item._spans[spanKey] === 0;
        if (isContinuation && !forceAllText) {
          return [];
        }
        if (colIdx === 4) {
          return formatVerticalMonthLines(val);
        }
        doc.setFont('times', colIdx === 4 ? 'bold' : 'normal');
        doc.setFontSize(bodyFontSize);
        if (!val) return [];
        const lines: string[] = [];
        for (const para of val.split('\n')) {
          const split = doc.splitTextToSize(para.trim(), Math.max(5, colWidths[colIdx] - padX * 2)) as string[];
          lines.push(...split);
        }
        return lines;
      });
    };

    let wrappedCols = computeWrappedForRow(isTopOfPage);
    let maxLines = Math.max(
      1,
      ...wrappedCols.map((lines, i) => (i === 4 ? Math.ceil(lines.length * 0.85) : lines.length))
    );
    let rowH = Math.max(6.2, maxLines * bodyLineH + padY * 2);

    if (y + rowH > maxY) {
      if (!isTopOfPage) {
        doc.setLineWidth(0.22);
        doc.line(marginX, y, marginX + contentWidth, y);
      }
      doc.addPage();
      y = marginTop;
      drawTableHeader();
      isTopOfPage = true;
      wrappedCols = computeWrappedForRow(true);
      maxLines = Math.max(
        1,
        ...wrappedCols.map((lines, i) => (i === 4 ? Math.ceil(lines.length * 0.85) : lines.length))
      );
      rowH = Math.min(maxY - y, Math.max(6.2, maxLines * bodyLineH + padY * 2));
    } else {
      rowH = Math.min(maxY - y, rowH);
    }

    // Draw row background if revision
    if (item.isRevision) {
      doc.setFillColor(254, 252, 232);
      doc.rect(marginX, y, contentWidth, rowH, 'F');
    }

    doc.setLineWidth(0.22);
    let cx = marginX;
    wrappedCols.forEach((lines, colIdx) => {
      const cw = colWidths[colIdx];
      const spanKey = mergeKeysByCol[colIdx];
      const isContinuation = spanKey !== null && item._spans[spanKey] === 0 && !isTopOfPage;

      // Left and right cell borders always drawn
      doc.line(cx, y, cx, y + rowH);
      doc.line(cx + cw, y, cx + cw, y + rowH);
      // Top border drawn ONLY when not merged with the row directly above on this same page
      if (!isContinuation) {
        doc.line(cx, y, cx + cw, y);
      }

      if (lines.length > 0) {
        if (colIdx === 4) {
          doc.setFont('times', 'bold');
          doc.setFontSize(6.8);
          const letterStep = 2.65;
          const totalH = lines.length * letterStep;
          const startY = y + Math.max(padY + 2.2, (rowH - totalH) / 2 + 2.1);
          const maxLetters = Math.max(1, Math.floor((rowH - padY) / letterStep));
          lines.slice(0, maxLetters).forEach((ch, li) => {
            doc.text(ch, cx + cw / 2, startY + li * letterStep, { align: 'center' });
          });
        } else {
          doc.setFont('times', 'normal');
          doc.setFontSize(bodyFontSize);
          const maxPrintable = Math.max(1, Math.floor((rowH - padY * 2) / bodyLineH));
          lines.slice(0, maxPrintable).forEach((ln, li) => {
            const ty = y + padY + 2.4 + li * bodyLineH;
            if (colIdx === 5 || colIdx === 6) {
              doc.text(ln, cx + cw / 2, ty, { align: 'center' });
            } else {
              doc.text(ln, cx + padX, ty);
            }
          });
        }
      }

      cx += cw;
    });

    y += rowH;
    isTopOfPage = false;
  }

  // Close the bottom border of the final table row cleanly
  if (!isTopOfPage) {
    doc.setLineWidth(0.22);
    doc.line(marginX, y, marginX + contentWidth, y);
  }

  return new Uint8Array(doc.output('arraybuffer'));
}
