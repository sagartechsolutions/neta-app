import { todayIso } from '../lib/format';

/** Same rules as the server's register numbering, for previews. */
export function formatOutwardPreview(fmt?: string, n = 27, date = todayIso()) {
  const f = fmt && /\{n+\}/.test(fmt) ? fmt : '{n}/{yyyy}';
  const y = Number(date.slice(0, 4)), m = Number(date.slice(5, 7));
  const s = m >= 4 ? y : y - 1;
  const fy = `${s}-${String((s + 1) % 100).padStart(2, '0')}`;
  return f.replace(/\{(n+)\}/g, (_, x: string) => String(n).padStart(x.length, '0')).replaceAll('{yyyy}', date.slice(0, 4)).replaceAll('{yy}', date.slice(2, 4))
    .replaceAll('{fy}', fy).replaceAll('{mm}', date.slice(5, 7)).replaceAll('{dd}', date.slice(8, 10));
}
