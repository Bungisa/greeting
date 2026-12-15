export interface SchemeExportRowInput {
  type: 'banner' | 'data';
  text?: string;
  isRevision?: boolean;
  mainComp?: string;
  specComp?: string;
  mainAct?: string;
  specAct?: string;
  month?: string;
  week?: string;
  periods?: number;
  methods?: string;
  resources?: string;
  assessment?: string;
  ref?: string;
  remarks?: string;
  _spans?: {
    mainComp: number;
    specComp: number;
    mainAct: number;
    specAct: number;
    month: number;
    methods: number;
    resources: number;
    assessment: number;
    ref: number;
  };
}

function escapeXml(str: string): string {
  return String(str ?? '')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g, '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function colIndexToLetter(colIdx0: number): string {
  let n = colIdx0 + 1;
  let s = '';
  while (n > 0) {
    const rem = (n - 1) % 26;
    s = String.fromCharCode(65 + rem) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

function cellRef(row1: number, col0: number): string {
  return `${colIndexToLetter(col0)}${row1}`;
}

// Standard CRC-32 for building a valid PKZIP (.xlsx) archive
const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes: Uint8Array): number {
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createZipArchive(files: { path: string; content: string }[]): Uint8Array {
  const encoder = new TextEncoder();
  const entries = files.map((f) => {
    const nameBytes = encoder.encode(f.path);
    const dataBytes = encoder.encode(f.content);
    const crc = crc32(dataBytes);
    return { nameBytes, dataBytes, crc };
  });

  let localTotalSize = 0;
  let centralTotalSize = 0;
  for (const e of entries) {
    localTotalSize += 30 + e.nameBytes.length + e.dataBytes.length;
    centralTotalSize += 46 + e.nameBytes.length;
  }

  const totalSize = localTotalSize + centralTotalSize + 22;
  const out = new Uint8Array(totalSize);
  const view = new DataView(out.buffer);

  let localOffset = 0;
  const localOffsets: number[] = [];

  for (const e of entries) {
    localOffsets.push(localOffset);
    view.setUint32(localOffset, 0x04034b50, true); // Local file header signature
    view.setUint16(localOffset + 4, 20, true); // Version needed (2.0)
    view.setUint16(localOffset + 6, 0, true); // General purpose bit flag
    view.setUint16(localOffset + 8, 0, true); // Store method (0 = uncompressed)
    view.setUint16(localOffset + 10, 0x0000, true); // Mod time
    view.setUint16(localOffset + 12, 0x5821, true); // Mod date
    view.setUint32(localOffset + 14, e.crc, true); // CRC-32
    view.setUint32(localOffset + 18, e.dataBytes.length, true); // Compressed size
    view.setUint32(localOffset + 22, e.dataBytes.length, true); // Uncompressed size
    view.setUint16(localOffset + 26, e.nameBytes.length, true); // Filename length
    view.setUint16(localOffset + 28, 0, true); // Extra field length
    out.set(e.nameBytes, localOffset + 30);
    out.set(e.dataBytes, localOffset + 30 + e.nameBytes.length);
    localOffset += 30 + e.nameBytes.length + e.dataBytes.length;
  }

  let centralOffset = localOffset;
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    view.setUint32(centralOffset, 0x02014b50, true); // Central directory signature
    view.setUint16(centralOffset + 4, 20, true); // Version made by
    view.setUint16(centralOffset + 6, 20, true); // Version needed
    view.setUint16(centralOffset + 8, 0, true); // General purpose bit flag
    view.setUint16(centralOffset + 10, 0, true); // Store method
    view.setUint16(centralOffset + 12, 0x0000, true); // Mod time
    view.setUint16(centralOffset + 14, 0x5821, true); // Mod date
    view.setUint32(centralOffset + 16, e.crc, true); // CRC-32
    view.setUint32(centralOffset + 20, e.dataBytes.length, true); // Compressed size
    view.setUint32(centralOffset + 24, e.dataBytes.length, true); // Uncompressed size
    view.setUint16(centralOffset + 28, e.nameBytes.length, true); // Filename length
    view.setUint16(centralOffset + 30, 0, true); // Extra field length
    view.setUint16(centralOffset + 32, 0, true); // Comment length
    view.setUint16(centralOffset + 34, 0, true); // Disk number
    view.setUint16(centralOffset + 36, 0, true); // Internal attrs
    view.setUint32(centralOffset + 38, 0, true); // External attrs
    view.setUint32(centralOffset + 42, localOffsets[i], true); // Relative offset
    out.set(e.nameBytes, centralOffset + 46);
    centralOffset += 46 + e.nameBytes.length;
  }

  // End of central directory record (EOCD)
  view.setUint32(centralOffset, 0x06054b50, true);
  view.setUint16(centralOffset + 4, 0, true);
  view.setUint16(centralOffset + 6, 0, true);
  view.setUint16(centralOffset + 8, entries.length, true);
  view.setUint16(centralOffset + 10, entries.length, true);
  view.setUint32(centralOffset + 12, centralTotalSize, true);
  view.setUint32(centralOffset + 16, localTotalSize, true);
  view.setUint16(centralOffset + 20, 0, true);

  return out;
}

/**
 * Generates a 100% genuine OpenXML (.xlsx) workbook binary with SharedStrings,
 * merged cells, Times New Roman styling, borders, shading, and landscape print setup.
 * Opens cleanly in Microsoft Excel (Android/iOS/Desktop), Google Sheets, WPS Office, and LibreOffice.
 */
export function generateGenuineSchemeXlsxBytes(params: {
  subject: string;
  formKey: string;
  schoolName: string;
  teacherName: string;
  effectiveYear: string;
  mergedItems: SchemeExportRowInput[];
  isSwahili?: boolean;
}): Uint8Array {
  const {
    subject,
    formKey,
    schoolName,
    teacherName,
    effectiveYear,
    mergedItems,
    isSwahili = false,
  } = params;

  const swFormMap: Record<string, string> = {
    'FORM ONE': 'KIDATO CHA KWANZA',
    'FORM TWO': 'KIDATO CHA PILI',
    'FORM THREE': 'KIDATO CHA TATU',
    'FORM FOUR': 'KIDATO CHA NNE',
    'FORM FIVE': 'KIDATO CHA TANO',
    'FORM SIX': 'KIDATO CHA SITA',
  };
  const displayClass = isSwahili ? swFormMap[formKey] || formKey : formKey;

  // Shared strings table (t="s") for universal compatibility across all mobile & desktop Excel viewers
  const sharedStringsList: string[] = [];
  const sharedStringsIndex = new Map<string, number>();
  let totalStringCount = 0;

  const getSharedStringIdx = (rawText: string): number => {
    const normalized = String(rawText ?? '');
    totalStringCount++;
    const existing = sharedStringsIndex.get(normalized);
    if (existing !== undefined) return existing;
    const nextIdx = sharedStringsList.length;
    sharedStringsList.push(normalized);
    sharedStringsIndex.set(normalized, nextIdx);
    return nextIdx;
  };

  const merges: string[] = [];
  const rowsXml: string[] = [];

  const makeStrCell = (r1: number, c0: number, text: string, styleIdx: number) => {
    if (!text) {
      return `<c r="${cellRef(r1, c0)}" s="${styleIdx}"/>`;
    }
    const sIdx = getSharedStringIdx(text);
    return `<c r="${cellRef(r1, c0)}" s="${styleIdx}" t="s"><v>${sIdx}</v></c>`;
  };

  const makeNumCell = (r1: number, c0: number, val: number, styleIdx: number) =>
    `<c r="${cellRef(r1, c0)}" s="${styleIdx}"><v>${Number(val) || 0}</v></c>`;

  // Row 1: Title line 1 (A1:L1)
  {
    const row1Cells: string[] = [];
    for (let c = 0; c < 12; c++) {
      row1Cells.push(
        makeStrCell(
          1,
          c,
          c === 0
            ? isSwahili
              ? 'OFISI YA RAIS – TAWALA ZA MIKOA NA SERIKALI ZA MITAA (TAMISEMI)'
              : 'PRESIDENT’S OFFICE – REGIONAL ADMINISTRATION AND LOCAL GOVERNMENT'
            : '',
          1
        )
      );
    }
    rowsXml.push(`<row r="1" spans="1:12" ht="20" customHeight="1">${row1Cells.join('')}</row>`);
    merges.push('A1:L1');
  }

  // Row 2: Title line 2 (A2:L2)
  {
    const row2Cells: string[] = [];
    for (let c = 0; c < 12; c++) {
      row2Cells.push(
        makeStrCell(
          2,
          c,
          c === 0
            ? isSwahili
              ? `AZIMIO LA KAZI – ${effectiveYear}`
              : `SCHEME OF WORK – ${effectiveYear}`
            : '',
          1
        )
      );
    }
    rowsXml.push(`<row r="2" spans="1:12" ht="20" customHeight="1">${row2Cells.join('')}</row>`);
    merges.push('A2:L2');
  }

  // Row 3: Meta line 1 (A3:D3, E3:H3, I3:L3)
  {
    const row3Cells: string[] = [];
    for (let c = 0; c < 12; c++) {
      const txt =
        c === 0
          ? isSwahili
            ? `JINA LA SHULE: ${schoolName}`
            : `NAME OF SCHOOL: ${schoolName}`
          : c === 4
          ? isSwahili
            ? `JINA LA MWALIMU: ${teacherName}`
            : `TEACHER'S NAME: ${teacherName}`
          : c === 8
          ? isSwahili
            ? `SOMO: ${subject}`
            : `SUBJECT: ${subject}`
          : '';
      row3Cells.push(makeStrCell(3, c, txt, 2));
    }
    rowsXml.push(`<row r="3" spans="1:12" ht="19" customHeight="1">${row3Cells.join('')}</row>`);
    merges.push('A3:D3', 'E3:H3', 'I3:L3');
  }

  // Row 4: Meta line 2 (A4:D4, E4:H4, I4:L4)
  {
    const row4Cells: string[] = [];
    for (let c = 0; c < 12; c++) {
      const txt =
        c === 0
          ? isSwahili
            ? `KIDATO: ${displayClass}`
            : `CLASS: ${displayClass}`
          : c === 4
          ? isSwahili
            ? 'MUHULA: I & II'
            : 'TERM: I & II'
          : c === 8
          ? isSwahili
            ? `MWAKA: ${effectiveYear}`
            : `YEAR: ${effectiveYear}`
          : '';
      row4Cells.push(makeStrCell(4, c, txt, 2));
    }
    rowsXml.push(`<row r="4" spans="1:12" ht="19" customHeight="1">${row4Cells.join('')}</row>`);
    merges.push('A4:D4', 'E4:H4', 'I4:L4');
  }

  // Row 5: 12-Column Header
  const headers = isSwahili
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
  rowsXml.push(
    `<row r="5" spans="1:12" ht="32" customHeight="1">${headers
      .map((h, cIdx) => makeStrCell(5, cIdx, h, 3))
      .join('')}</row>`
  );

  // Schedule rows start at Excel Row 6
  let currentRow1 = 6;
  const colSpanKeys: (
    | 'mainComp'
    | 'specComp'
    | 'mainAct'
    | 'specAct'
    | 'month'
    | null
    | 'methods'
    | 'resources'
    | 'assessment'
    | 'ref'
  )[] = [
    'mainComp',
    'specComp',
    'mainAct',
    'specAct',
    'month',
    null, // week
    null, // periods
    'methods',
    'resources',
    'assessment',
    'ref',
    null, // remarks
  ];

  for (const item of mergedItems) {
    const r1 = currentRow1++;
    if (item.type === 'banner') {
      const bannerCells: string[] = [];
      for (let c = 0; c < 12; c++) {
        bannerCells.push(makeStrCell(r1, c, c === 0 ? item.text || '' : '', 6));
      }
      rowsXml.push(
        `<row r="${r1}" spans="1:12" ht="24" customHeight="1">${bannerCells.join('')}</row>`
      );
      merges.push(`A${r1}:L${r1}`);
      continue;
    }

    const isRev = Boolean(item.isRevision);
    const leftStyle = isRev ? 7 : 4;
    const centerStyle = isRev ? 8 : 5;

    const values: (string | number)[] = [
      item.mainComp || '',
      item.specComp || '',
      item.mainAct || '',
      item.specAct || '',
      String(item.month || '')
        .trim()
        .replace(/\s+/g, '')
        .split('')
        .join('\n'),
      item.week || '',
      item.periods ?? 0,
      item.methods || '',
      item.resources || '',
      item.assessment || '',
      item.ref || '',
      item.remarks || '',
    ];

    const rowCells: string[] = [];
    for (let c = 0; c < 12; c++) {
      const spanKey = colSpanKeys[c];
      const spanCount = spanKey && item._spans ? item._spans[spanKey] : 1;

      if (spanKey && spanCount > 1) {
        merges.push(`${cellRef(r1, c)}:${cellRef(r1 + spanCount - 1, c)}`);
      }

      const styleIdx = c === 4 || c === 5 || c === 6 ? centerStyle : leftStyle;
      if (c === 6) {
        rowCells.push(makeNumCell(r1, c, Number(values[c]) || 0, styleIdx));
      } else {
        const cellText = spanKey && spanCount === 0 ? '' : String(values[c] ?? '');
        rowCells.push(makeStrCell(r1, c, cellText, styleIdx));
      }
    }

    rowsXml.push(`<row r="${r1}" spans="1:12" ht="42">${rowCells.join('')}</row>`);
  }

  const lastRow1 = currentRow1 - 1;
  const colWidths = [24, 24, 30, 32, 6, 10, 10, 24, 26, 22, 24, 14];
  const colsXml = `<cols>${colWidths
    .map((w, idx) => `<col min="${idx + 1}" max="${idx + 1}" width="${w}" customWidth="1"/>`)
    .join('')}</cols>`;

  const mergeCellsXml =
    merges.length > 0
      ? `<mergeCells count="${merges.length}">${merges
          .map((m) => `<mergeCell ref="${m}"/>`)
          .join('')}</mergeCells>`
      : '';

  const sheet1Xml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <dimension ref="A1:L${lastRow1}"/>
  <sheetViews>
    <sheetView tabSelected="1" workbookViewId="0"/>
  </sheetViews>
  <sheetFormatPr defaultRowHeight="18"/>
  ${colsXml}
  <sheetData>${rowsXml.join('')}</sheetData>
  ${mergeCellsXml}
  <pageMargins left="0.4" right="0.4" top="0.5" bottom="0.5" header="0.3" footer="0.3"/>
  <pageSetup paperSize="9" orientation="landscape"/>
</worksheet>`;

  const sharedStringsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" count="${totalStringCount}" uniqueCount="${sharedStringsList.length}">${sharedStringsList
    .map((str) => `<si><t xml:space="preserve">${escapeXml(str)}</t></si>`)
    .join('')}</sst>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="4">
    <font><sz val="10"/><color rgb="FF000000"/><name val="Times New Roman"/></font>
    <font><b/><sz val="12"/><color rgb="FF000000"/><name val="Times New Roman"/></font>
    <font><b/><sz val="11"/><color rgb="FF000000"/><name val="Times New Roman"/></font>
    <font><b/><sz val="10"/><color rgb="FF000000"/><name val="Times New Roman"/></font>
  </fonts>
  <fills count="5">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="gray125"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFF1F5F9"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFE2E8F0"/><bgColor indexed="64"/></patternFill></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFFEFCE8"/><bgColor indexed="64"/></patternFill></fill>
  </fills>
  <borders count="2">
    <border><left/><right/><top/><bottom/><diagonal/></border>
    <border>
      <left style="thin"><color rgb="FF000000"/></left>
      <right style="thin"><color rgb="FF000000"/></right>
      <top style="thin"><color rgb="FF000000"/></top>
      <bottom style="thin"><color rgb="FF000000"/></bottom>
      <diagonal/>
    </border>
  </borders>
  <cellStyleXfs count="1">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0"/>
  </cellStyleXfs>
  <cellXfs count="9">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>
    <xf numFmtId="0" fontId="1" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1" applyAlignment="1">
      <alignment horizontal="left" vertical="center" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="3" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="top" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyFont="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="3" fillId="3" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="left" vertical="top" wrapText="1"/>
    </xf>
    <xf numFmtId="0" fontId="0" fillId="4" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">
      <alignment horizontal="center" vertical="center" wrapText="1"/>
    </xf>
  </cellXfs>
  <cellStyles count="1">
    <cellStyle name="Normal" xfId="0" builtinId="0"/>
  </cellStyles>
  <dxfs count="0"/>
  <tableStyles count="0" defaultTableStyle="TableStyleMedium2" defaultPivotStyle="PivotStyleLight16"/>
</styleSheet>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <bookViews>
    <workbookView xWindow="0" yWindow="0" windowWidth="24000" windowHeight="12000"/>
  </bookViews>
  <sheets>
    <sheet name="${isSwahili ? 'Azimio la Kazi' : 'Scheme of Work'}" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/sharedStrings" Target="sharedStrings.xml"/>
</Relationships>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
  <Override PartName="/xl/sharedStrings.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sharedStrings+xml"/>
</Types>`;

  return createZipArchive([
    { path: '[Content_Types].xml', content: contentTypesXml },
    { path: '_rels/.rels', content: rootRelsXml },
    { path: 'xl/workbook.xml', content: workbookXml },
    { path: 'xl/_rels/workbook.xml.rels', content: workbookRelsXml },
    { path: 'xl/styles.xml', content: stylesXml },
    { path: 'xl/sharedStrings.xml', content: sharedStringsXml },
    { path: 'xl/worksheets/sheet1.xml', content: sheet1Xml },
  ]);
}
