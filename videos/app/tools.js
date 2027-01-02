// Small tools shared by the pupil's pages (study.js) and the teacher's pages (class.js): dates, marks, codes to send, Excel files.
window.TOOL = (() => {
  const { MATH, WORD } = window, two = n => String(n).padStart(2, '0');

  // ---- dates are kept as 2027-06-13, in local time; noon keeps clear of the hour changes
  const iso = d => `${d.getFullYear()}-${two(d.getMonth() + 1)}-${two(d.getDate())}`, date = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d, 12); };
  const isDay = s => typeof s === 'string' && /^\d{4}-\d\d-\d\d$/.test(s) && iso(date(s)) === s, today = () => iso(new Date());
  const add = (s, n) => { const d = date(s); d.setDate(d.getDate() + n); return iso(d); }, diff = (a, b) => Math.round((date(b) - date(a)) / 864e5), sunday = s => add(s, -date(s).getDay());
  const MONTH = ['جانفي', 'فيفري', 'مارس', 'أفريل', 'ماي', 'جوان', 'جويلية', 'أوت', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'], WEEK = ['الأحد', 'الاثنين', 'الثلاثاء', 'الأربعاء', 'الخميس', 'الجمعة', 'السبت'];
  const short = s => { const d = date(s); return `${d.getDate()} ${MONTH[d.getMonth()]}`; }, say = s => { const d = date(s); return `${WEEK[d.getDay()]} ${short(s)} ${d.getFullYear()}`; };
  const span = (a, b) => a.slice(0, 7) === b.slice(0, 7) ? `${date(a).getDate()} إلى ${short(b)}` : `${short(a)} إلى ${short(b)}`;

  // ---- marks: 12,5 and 12.5 and ١٢,٥ are the same mark. '' gives null, anything else that is not a mark gives undefined
  const mark = (t, max = 20) => { const s = String(t ?? '').replace(/[٠-٩]/g, d => d.charCodeAt(0) - 0x660).replace(/[,،٫]/g, '.').trim(); if (!s) return null; const n = Number(s); return /^\d*\.?\d*$/.test(s) && n >= 0 && n <= max ? Math.round(n * 100) / 100 : undefined; };
  const isMark = (v, max = 20) => typeof v === 'number' && v >= 0 && v <= max, fmt = (n, d = 2) => n == null ? '' : String(+n.toFixed(d)).replace('.', ',');
  // ministry circular 522 of 24 October 2026: (continuous assessment + test [+ practical work or oral] + exam x 2) / 4 [or 5]
  const term = (cc, test, extra, exam, five) => [cc, test, exam].some(x => x == null) || five && extra == null ? null : five ? (cc + test + extra + exam * 2) / 5 : (cc + test + exam * 2) / 4;
  const word = a => a == null ? '' : a >= 18 ? 'ممتاز' : a >= 16 ? 'جيد جدا' : a >= 14 ? 'جيد' : a >= 12 ? 'قريب من الجيد' : a >= 10 ? 'مقبول' : a >= 8 ? 'قريب من المعدل' : 'دون المعدل';
  const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;

  // ---- codes: a short text to copy in a message. Two letters after the name tell if a piece of it is missing
  const sum = s => { let h = 7; for (const c of s) h = (h * 31 + c.charCodeAt(0)) % 1296; return h.toString(36).padStart(2, '0'); };
  const pack = (name, v) => { const b = btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(v)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); return `${name}-${sum(b)}${b}`; };
  // every code of that name found in a text, one message or a whole conversation
  const unpack = (name, text) => [...String(text).matchAll(new RegExp(`${name}-([\\w-]{3,})`, 'g'))].flatMap(([, s]) => { try { const b = s.slice(2); if (sum(b) !== s.slice(0, 2)) return []; return [JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(b.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))))]; } catch { return []; } });
  const copy = async (area, note, done = 'تم النسخ. ألصقه في رسالة.') => { area.select(); let ok = false; try { await navigator.clipboard.writeText(area.value); ok = true; } catch { try { ok = document.execCommand('copy'); } catch { } } note.textContent = ok ? done : 'النص محدد. انسخه بيدك.'; };
  const id = () => Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36);
  const text = (v, n) => typeof v === 'string' ? v.trim().slice(0, n) : '', list = v => Array.isArray(v) ? v : [], obj = v => v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  // names written with or without hamza, in any order of the words, are the same person
  const same = s => text(s, 90).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f\u064b-\u0655]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').split(/\s+/).sort().join(' ');

  // ---- Excel file. sheets: [{name, w: [widths], rows: [[cell]]}], cell = text | number | {b: title} | {f: formula, v: value}
  const xml = s => MATH.esc(String(s)).replace(/[\x00-\x08\x0b\x0c\x0e-\x1f]/g, ''), col = i => (i > 25 ? String.fromCharCode(64 + Math.floor(i / 26)) : '') + String.fromCharCode(65 + i % 26);
  const xlsx = sheets => { const X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006', T = 'application/vnd.openxmlformats-officedocument.spreadsheetml.', enc = s => new TextEncoder().encode(X + s);
    const cell = (c, r, i) => { const at = `r="${col(i)}${r}"`; if (c == null || c === '') return `<c ${at} s="2"/>`; if (typeof c === 'number') return `<c ${at} s="3"><v>${c}</v></c>`; if (c.f) return `<c ${at} s="4"><f>${xml(c.f)}</f>${c.v == null ? '' : `<v>${c.v}</v>`}</c>`; return `<c ${at} s="${c.b ? 1 : 2}" t="inlineStr"><is><t xml:space="preserve">${xml(c.b || c)}</t></is></c>`; };
    const sheet = s => enc(`<worksheet xmlns="${M}"><sheetViews><sheetView rightToLeft="1" workbookViewId="0"/></sheetViews><sheetFormatPr defaultRowHeight="18"/><cols>${s.w.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${s.rows.map((r, k) => `<row r="${k + 1}">${r.map((c, i) => cell(c, k + 1, i)).join('')}</row>`).join('')}</sheetData></worksheet>`);
    const edge = '<border><left style="thin"/><right style="thin"/><top style="thin"/><bottom style="thin"/><diagonal/></border>', mid = '<alignment horizontal="center" vertical="center"/>';
    return new Blob([WORD.zip([
      ['[Content_Types].xml', enc(`<Types xmlns="${P}/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${T}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${T}styles+xml"/>${sheets.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${T}worksheet+xml"/>`).join('')}</Types>`)],
      ['_rels/.rels', enc(`<Relationships xmlns="${P}/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`)],
      ['xl/workbook.xml', enc(`<workbook xmlns="${M}" xmlns:r="${R}"><sheets>${sheets.map((s, i) => `<sheet name="${xml(s.name.replace(/[\\/?*[\]:]/g, ' ').slice(0, 31) || i + 1)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets><calcPr fullCalcOnLoad="1"/></workbook>`)],
      ['xl/_rels/workbook.xml.rels', enc(`<Relationships xmlns="${P}/relationships">${sheets.map((_, i) => `<Relationship Id="rId${i + 1}" Type="${R}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length + 1}" Type="${R}/styles" Target="styles.xml"/></Relationships>`)],
      ['xl/styles.xml', enc(`<styleSheet xmlns="${M}"><numFmts count="1"><numFmt numFmtId="164" formatCode="0.00"/></numFmts><fonts count="2"><font><sz val="12"/><name val="Arial"/></font><font><b/><sz val="12"/><name val="Arial"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFE9EFF3"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>${edge}</borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="5"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1">${mid}</xf><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1"/><xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1">${mid}</xf><xf numFmtId="164" fontId="1" fillId="0" borderId="1" xfId="0" applyNumberFormat="1" applyFont="1" applyBorder="1" applyAlignment="1">${mid}</xf></cellXfs></styleSheet>`)],
      ...sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheet(s)])])], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }); };

  return { today, add, diff, sunday, isDay, date, short, say, span, mark, isMark, fmt, term, word, mean, pack, unpack, copy, id, text, list, obj, same, xlsx };
})();
