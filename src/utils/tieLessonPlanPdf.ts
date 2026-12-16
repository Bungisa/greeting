import { jsPDF } from 'jspdf';

export interface TieLessonPlanPdfStage {
  label: string;
  minutes: number;
  teachingActivities: string;
  learningActivities: string;
  assessmentCriteria: string;
}

export interface TieLessonPlanPdfInput {
  isSwahili: boolean;
  isPrimary?: boolean;
  schoolName: string;
  teacherName: string;
  formLabel: string;
  subject: string;
  timeSlotText: string;
  lessonDate: string;
  regGirls: number;
  regBoys: number;
  regTotal: number;
  presGirls: number;
  presBoys: number;
  presTotal: number;
  mainCompetence: string;
  specificCompetence: string;
  mainActivity: string;
  specificActivity: string;
  resources: string;
  references: string;
  stages: TieLessonPlanPdfStage[];
  remarksText: string;
}

/**
 * Normalizes smart punctuation and Unicode symbols so jsPDF's built-in Times font
 * (WinAnsi encoding) always renders crisp, legible text without garbled glyphs.
 */
function sanitizePdfText(raw: string): string {
  return String(raw ?? '')
    .replace(/[\u2018\u2019\u201A]/g, "'")
    .replace(/[\u201C\u201D\u201E]/g, '"')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2022/g, '-')
    .replace(/\u2026/g, '...')
    .replace(/\u00A0/g, ' ')
    .replace(/[\r\t]+/g, ' ')
    .replace(/ +/g, ' ')
    .trim();
}

/**
 * Generates an official A4 Portrait TIE Lesson Plan (or Andalio la Somo) binary PDF.
 * Runs synchronously so mobile tap handlers preserve user gesture activation.
 */
export function generateTieLessonPlanPdfBytes(input: TieLessonPlanPdfInput): Uint8Array {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidth = doc.internal.pageSize.getWidth(); // 210mm
  const pageHeight = doc.internal.pageSize.getHeight(); // 297mm
  const marginX = 14;
  const marginTop = 14;
  const marginBottom = 14;
  const contentWidth = pageWidth - marginX * 2; // 182mm
  const maxY = pageHeight - marginBottom;

  let y = marginTop;

  const ensureSpace = (neededHeight: number) => {
    if (y + neededHeight > maxY) {
      doc.addPage();
      y = marginTop;
    }
  };

  doc.setDrawColor(0, 0, 0);
  doc.setTextColor(0, 0, 0);

  // 1. Official Document Title
  doc.setFont('times', 'bold');
  doc.setFontSize(14);
  const titleText = input.isSwahili ? 'ANDALIO LA SOMO' : 'LESSON PLAN';
  doc.text(titleText, pageWidth / 2, y + 4, { align: 'center' });
  y += 10;

  // 2. Two-Column Metadata Header Grid
  const metaRows: Array<[string, string, string, string]> = [
    [
      input.isSwahili ? 'Jina la Shule:' : 'Name of School:',
      sanitizePdfText(input.schoolName || '-'),
      input.isSwahili ? 'Jina la Mwalimu:' : "Teacher's Name:",
      sanitizePdfText(input.teacherName || '-'),
    ],
    [
      input.isSwahili
        ? input.isPrimary
          ? 'Darasa:'
          : 'Kidato:'
        : input.isPrimary
        ? 'Class:'
        : 'Form:',
      sanitizePdfText(input.formLabel || '-'),
      input.isSwahili ? 'Somo:' : 'Subject:',
      sanitizePdfText(input.subject || '-'),
    ],
    [
      input.isSwahili ? 'Muda:' : 'Time:',
      sanitizePdfText(input.timeSlotText || '-'),
      input.isSwahili ? 'Tarehe:' : 'Date:',
      sanitizePdfText(input.lessonDate || '-'),
    ],
  ];

  const colGap = 6;
  const halfW = (contentWidth - colGap) / 2;
  doc.setFontSize(10.5);

  const drawMetaCell = (x: number, yPos: number, width: number, label: string, value: string): number => {
    doc.setFont('times', 'bold');
    const labelW = doc.getTextWidth(`${label} `);
    doc.text(label, x, yPos);

    doc.setFont('times', 'normal');
    const availW = Math.max(20, width - labelW - 1);
    const valLines = doc.splitTextToSize(value || '-', availW) as string[];
    const firstLine = valLines[0] || '-';
    doc.text(firstLine, x + labelW, yPos);

    // Subtle baseline underline for the value field
    doc.setDrawColor(120, 120, 120);
    doc.setLineWidth(0.2);
    doc.line(x + labelW, yPos + 1.1, x + width, yPos + 1.1);
    doc.setDrawColor(0, 0, 0);

    if (valLines.length > 1) {
      for (let i = 1; i < valLines.length; i += 1) {
        doc.text(valLines[i], x + labelW, yPos + i * 4.4);
      }
      return valLines.length * 4.4 + 1.6;
    }
    return 6.2;
  };

  for (const [l1, v1, l2, v2] of metaRows) {
    const h1 = drawMetaCell(marginX, y + 3.5, halfW, l1, v1);
    const h2 = drawMetaCell(marginX + halfW + colGap, y + 3.5, halfW, l2, v2);
    y += Math.max(h1, h2);
  }
  y += 2;

  // 3. Official 6-Column Attendance Table (Number of students)
  const colW6 = contentWidth / 6;
  const rowH = 6.2;
  doc.setLineWidth(0.28);
  doc.setFontSize(9.5);

  // Header Row 1: Number of students
  doc.setFillColor(241, 245, 249);
  doc.rect(marginX, y, contentWidth, rowH, 'FD');
  doc.setFont('times', 'bold');
  doc.text(
    input.isSwahili
      ? 'Idadi ya Wanafunzi'
      : input.isPrimary
      ? 'Number of pupils'
      : 'Number of students',
    marginX + contentWidth / 2,
    y + 4.3,
    { align: 'center' }
  );
  y += rowH;

  // Header Row 2: Registered | Present
  doc.setFillColor(241, 245, 249);
  doc.rect(marginX, y, contentWidth / 2, rowH, 'FD');
  doc.rect(marginX + contentWidth / 2, y, contentWidth / 2, rowH, 'FD');
  doc.text(input.isSwahili ? 'Waliosajiliwa' : 'Registered', marginX + contentWidth / 4, y + 4.3, {
    align: 'center',
  });
  doc.text(
    input.isSwahili ? 'Waliohudhuria' : 'Present',
    marginX + (contentWidth * 3) / 4,
    y + 4.3,
    { align: 'center' }
  );
  y += rowH;

  // Header Row 3: Girls | Boys | Total | Girls | Boys | Total
  const attSubHeaders = input.isSwahili
    ? ['Wasichana', 'Wavulana', 'Jumla', 'Wasichana', 'Wavulana', 'Jumla']
    : ['Girls', 'Boys', 'Total', 'Girls', 'Boys', 'Total'];
  attSubHeaders.forEach((lbl, idx) => {
    const cx = marginX + idx * colW6;
    doc.setFillColor(248, 250, 252);
    doc.rect(cx, y, colW6, rowH, 'FD');
    doc.setFont('times', 'bold');
    doc.text(lbl, cx + colW6 / 2, y + 4.3, { align: 'center' });
  });
  y += rowH;

  // Data Row: counts
  const attVals = [
    String(input.regGirls),
    String(input.regBoys),
    String(input.regTotal),
    String(input.presGirls),
    String(input.presBoys),
    String(input.presTotal),
  ];
  attVals.forEach((val, idx) => {
    const cx = marginX + idx * colW6;
    doc.rect(cx, y, colW6, rowH, 'S');
    doc.setFont('times', idx === 2 || idx === 5 ? 'bold' : 'normal');
    doc.text(val, cx + colW6 / 2, y + 4.3, { align: 'center' });
  });
  y += rowH + 4;

  // 4. Competence, Activities, Resources & References Block
  const compItems: Array<[string, string]> = [
    [input.isSwahili ? 'Umahiri Mkuu:' : 'Main Competence:', sanitizePdfText(input.mainCompetence)],
    [input.isSwahili ? 'Umahiri Mahususi:' : 'Specific Competence:', sanitizePdfText(input.specificCompetence)],
    [input.isSwahili ? 'Shughuli Kuu ya Ujifunzaji:' : 'Main Activity:', sanitizePdfText(input.mainActivity)],
    [input.isSwahili ? 'Shughuli Mahususi ya Ujifunzaji:' : 'Specific Activity:', sanitizePdfText(input.specificActivity)],
    [
      input.isSwahili ? 'Zana za Kufundishia na Kujifunzia:' : 'Teaching and Learning Resources:',
      sanitizePdfText(input.resources),
    ],
    [input.isSwahili ? 'Rejea:' : 'References:', sanitizePdfText(input.references)],
  ];

  doc.setFontSize(10.5);
  const lineH = 4.6;

  for (const [label, value] of compItems) {
    doc.setFont('times', 'bold');
    const labelWithSpace = `${label} `;
    const labelW = doc.getTextWidth(labelWithSpace);
    const valText = value || '-';

    doc.setFont('times', 'normal');
    // Wrap first line beside bold label when it fits cleanly, otherwise flow onto lines below
    if (labelW < contentWidth * 0.55) {
      const firstLineMaxW = contentWidth - labelW;
      const firstPass = doc.splitTextToSize(valText, firstLineMaxW) as string[];
      const firstLine = firstPass[0] || '';
      const remainder = valText.slice(firstLine.length).trim();
      const restLines = remainder ? (doc.splitTextToSize(remainder, contentWidth) as string[]) : [];
      const totalLines = 1 + restLines.length;
      const blockH = totalLines * lineH + 1.2;

      ensureSpace(blockH);
      doc.setFont('times', 'bold');
      doc.text(labelWithSpace, marginX, y + 3.6);
      doc.setFont('times', 'normal');
      doc.text(firstLine, marginX + labelW, y + 3.6);
      restLines.forEach((ln, idx) => {
        doc.text(ln, marginX, y + 3.6 + (idx + 1) * lineH);
      });
      y += blockH;
    } else {
      const valLines = doc.splitTextToSize(valText, contentWidth) as string[];
      const blockH = (1 + valLines.length) * lineH + 1.2;
      ensureSpace(blockH);
      doc.setFont('times', 'bold');
      doc.text(label, marginX, y + 3.6);
      doc.setFont('times', 'normal');
      valLines.forEach((ln, idx) => {
        doc.text(ln, marginX, y + 3.6 + (idx + 1) * lineH);
      });
      y += blockH;
    }
  }

  y += 2.5;

  // 5. Teaching and Learning Process Heading & 5-Column Stage Table
  ensureSpace(26);
  doc.setFont('times', 'bold');
  doc.setFontSize(11.5);
  doc.text(
    input.isSwahili ? 'Mchakato wa Ufundishaji na Ujifunzaji' : 'Teaching and Learning Process',
    pageWidth / 2,
    y + 4,
    { align: 'center' }
  );
  y += 7;

  // Column widths sum to 182mm
  const colWidths = [27, 17, 48, 48, 42];
  const colHeaders = input.isSwahili
    ? [
        'Hatua',
        'Muda\n(Dakika)',
        'Shughuli za\nUfundishaji',
        'Shughuli za\nUjifunzaji',
        'Vigezo vya\nUpimaji',
      ]
    : [
        'Stages',
        'Time\n(Minutes)',
        'Teaching\nActivities',
        'Learning\nActivities',
        'Assessment\nCriteria',
      ];

  const drawProcessTableHeader = () => {
    const headerH = 10.5;
    doc.setLineWidth(0.28);
    doc.setFont('times', 'bold');
    doc.setFontSize(9.5);

    let cx = marginX;
    colHeaders.forEach((hdr, i) => {
      const cw = colWidths[i];
      doc.setFillColor(241, 245, 249);
      doc.rect(cx, y, cw, headerH, 'FD');
      const lines = hdr.split('\n');
      const startY = lines.length === 1 ? y + 6.4 : y + 4.4;
      lines.forEach((ln, li) => {
        doc.text(ln, cx + cw / 2, startY + li * 4.1, { align: 'center' });
      });
      cx += cw;
    });
    y += headerH;
  };

  drawProcessTableHeader();

  const cellPadX = 1.8;
  const cellPadY = 2.0;
  const tableLineH = 4.2;

  for (const st of input.stages) {
    doc.setFontSize(9.5);
    const cellsText = [
      sanitizePdfText(st.label),
      String(st.minutes),
      sanitizePdfText(st.teachingActivities),
      sanitizePdfText(st.learningActivities),
      sanitizePdfText(st.assessmentCriteria),
    ];

    const wrappedCols: string[][] = cellsText.map((txt, idx) => {
      doc.setFont('times', idx === 0 ? 'bold' : 'normal');
      const maxW = Math.max(8, colWidths[idx] - cellPadX * 2);
      const lines = doc.splitTextToSize(txt || '-', maxW) as string[];
      return lines.length > 0 ? lines : ['-'];
    });

    const maxLines = Math.max(...wrappedCols.map((lines) => lines.length));
    const neededRowH = Math.max(11, maxLines * tableLineH + cellPadY * 2);

    // Move to new page and repeat header if this stage won't fit cleanly
    if (y + neededRowH > maxY) {
      doc.addPage();
      y = marginTop;
      drawProcessTableHeader();
    }

    // Clamp extremely tall rows to available page space if ever needed
    const finalRowH = Math.min(neededRowH, maxY - y);

    let cx = marginX;
    wrappedCols.forEach((lines, idx) => {
      const cw = colWidths[idx];
      doc.setLineWidth(0.28);
      doc.rect(cx, y, cw, finalRowH, 'S');
      doc.setFont('times', idx === 0 ? 'bold' : 'normal');
      doc.setFontSize(9.5);

      const maxPrintableLines = Math.max(1, Math.floor((finalRowH - cellPadY * 2) / tableLineH));
      const printable = lines.slice(0, maxPrintableLines);

      printable.forEach((ln, li) => {
        const textY = y + cellPadY + 3.1 + li * tableLineH;
        if (idx === 1) {
          doc.text(ln, cx + cw / 2, textY, { align: 'center' });
        } else {
          doc.text(ln, cx + cellPadX, textY);
        }
      });

      cx += cw;
    });

    y += finalRowH;
  }

  y += 6;

  // 6. Remarks / Maoni Section
  const remarksClean = sanitizePdfText(input.remarksText);
  doc.setFontSize(10.5);

  if (remarksClean) {
    doc.setFont('times', 'normal');
    const remLines = doc.splitTextToSize(remarksClean, contentWidth) as string[];
    const remBlockH = 6 + remLines.length * 4.8 + 4;
    ensureSpace(remBlockH);

    doc.setFont('times', 'bold');
    doc.text(input.isSwahili ? 'Maoni:' : 'Remarks:', marginX, y + 3.5);
    y += 6;

    doc.setFont('times', 'normal');
    remLines.forEach((ln) => {
      doc.text(ln, marginX, y + 3.2);
      y += 4.8;
    });
  } else {
    ensureSpace(28);
    doc.setFont('times', 'bold');
    doc.text(input.isSwahili ? 'Maoni:' : 'Remarks:', marginX, y + 3.5);
    y += 9;

    doc.setDrawColor(60, 60, 60);
    doc.setLineWidth(0.25);
    for (let i = 0; i < 3; i += 1) {
      // Draw dotted writing line for teacher handwriting
      for (let dx = marginX; dx < marginX + contentWidth; dx += 2.2) {
        doc.line(dx, y, Math.min(dx + 0.9, marginX + contentWidth), y);
      }
      y += 7;
    }
    doc.setDrawColor(0, 0, 0);
  }

  return new Uint8Array(doc.output('arraybuffer'));
}
