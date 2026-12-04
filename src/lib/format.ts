// Dates, numbers and words in English, Marathi and Hindi, done in the browser without AI.
export type Lang = 'en' | 'mr' | 'hi';

const DEV = '०१२३४५६७८९';
export const toDevanagariDigits = (s: string) => s.replace(/\d/g, (d) => DEV[Number(d)]);

const MONTHS: Record<Lang, string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  mr: ['जानेवारी', 'फेब्रुवारी', 'मार्च', 'एप्रिल', 'मे', 'जून', 'जुलै', 'ऑगस्ट', 'सप्टेंबर', 'ऑक्टोबर', 'नोव्हेंबर', 'डिसेंबर'],
  hi: ['जनवरी', 'फ़रवरी', 'मार्च', 'अप्रैल', 'मई', 'जून', 'जुलाई', 'अगस्त', 'सितंबर', 'अक्टूबर', 'नवंबर', 'दिसंबर'],
};
const DAYS: Record<Lang, string[]> = {
  en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  mr: ['रविवार', 'सोमवार', 'मंगळवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
  hi: ['रविवार', 'सोमवार', 'मंगलवार', 'बुधवार', 'गुरुवार', 'शुक्रवार', 'शनिवार'],
};

export type DateStyle = 'dmy_slash' | 'dmy_dot' | 'dmy_dash' | 'long' | 'long_day';
export const DATE_STYLES: { k: DateStyle; l: string }[] = [
  { k: 'dmy_slash', l: '04/12/2026' },
  { k: 'dmy_dot', l: '04.12.2026' },
  { k: 'dmy_dash', l: '04-12-2026' },
  { k: 'long', l: '4 December 2026' },
  { k: 'long_day', l: 'Friday, 4 December 2026' },
];

/** Format a YYYY-MM-DD (or ISO) date. Any date can be passed, past or future. */
export function formatDate(iso: string | null | undefined, lang: Lang = 'en', style: DateStyle = 'dmy_slash', devDigits = false): string {
  if (!iso) return '';
  const [y, m, d] = String(iso).slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return String(iso);
  const dd = String(d).padStart(2, '0'), mm = String(m).padStart(2, '0');
  let out: string;
  switch (style) {
    case 'dmy_dot': out = `${dd}.${mm}.${y}`; break;
    case 'dmy_dash': out = `${dd}-${mm}-${y}`; break;
    case 'long': out = `${d} ${MONTHS[lang][m - 1]} ${y}`; break;
    case 'long_day': {
      const wd = new Date(Date.UTC(y, m - 1, d)).getUTCDay();
      out = `${DAYS[lang][wd]}, ${d} ${MONTHS[lang][m - 1]} ${y}`;
      break;
    }
    default: out = `${dd}/${mm}/${y}`;
  }
  return devDigits && lang !== 'en' ? toDevanagariDigits(out) : out;
}

export const todayIso = () => {
  const d = new Date();
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 10);
};

export const daysBetween = (a: string, b: string) => Math.round((Date.parse(b.slice(0, 10)) - Date.parse(a.slice(0, 10))) / 864e5);

// Indian number words (lakh / crore) for receipts and vouchers.
const ONES = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'];
const TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty', 'seventy', 'eighty', 'ninety'];
function two(n: number) { return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? '-' + ONES[n % 10] : ''); }
function three(n: number) { return (n >= 100 ? ONES[Math.floor(n / 100)] + ' hundred' + (n % 100 ? ' ' : '') : '') + (n % 100 ? two(n % 100) : ''); }
export function rupeesInWords(amount: number): string {
  const n = Math.floor(Math.abs(amount));
  const paise = Math.round((Math.abs(amount) - n) * 100);
  if (n === 0 && !paise) return 'Rupees zero only';
  const parts: string[] = [];
  const crore = Math.floor(n / 1e7), lakh = Math.floor((n % 1e7) / 1e5), thousand = Math.floor((n % 1e5) / 1e3), rest = n % 1e3;
  if (crore) parts.push((crore >= 100 ? three(crore) : two(crore)) + ' crore');
  if (lakh) parts.push(two(lakh) + ' lakh');
  if (thousand) parts.push(two(thousand) + ' thousand');
  if (rest) parts.push(three(rest));
  const w = 'Rupees ' + parts.join(' ') + (paise ? ` and ${two(paise)} paise` : '') + ' only';
  return w.charAt(0).toUpperCase() + w.slice(1);
}

export const phone10 = (p: unknown) => String(p ?? '').replace(/\D/g, '').slice(-10);
export const waLink = (phone: unknown, text: string) => {
  const p = phone10(phone);
  return `https://wa.me/${p.length === 10 ? '91' + p : ''}?text=${encodeURIComponent(text)}`;
};

export function downloadText(name: string, text: string, mime = 'text/plain;charset=utf-8') {
  const blob = new Blob([text], { type: mime });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}

/** CSV that opens correctly in Excel (UTF-8 BOM keeps Marathi/Hindi readable). */
export function toCsv(rows: Record<string, unknown>[], cols: { key: string; label: string; value?: (r: Record<string, unknown>) => unknown }[]) {
  const esc = (v: unknown) => {
    const s = v === null || v === undefined ? '' : String(v);
    return /[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s;
  };
  return '﻿' + [cols.map((c) => esc(c.label)).join(','), ...rows.map((r) => cols.map((c) => esc(c.value ? c.value(r) : r[c.key])).join(','))].join('\r\n');
}

export function parseCsv(text: string): string[][] {
  const out: string[][] = [];
  let row: string[] = [], cur = '', q = false;
  const t = text.replace(/^﻿/, '');
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) {
      if (ch === '"' && t[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') q = false;
      else cur += ch;
    } else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && t[i + 1] === '\n') i++;
      row.push(cur); cur = '';
      if (row.some((x) => x.trim())) out.push(row);
      row = [];
    } else cur += ch;
  }
  row.push(cur);
  if (row.some((x) => x.trim())) out.push(row);
  return out;
}
