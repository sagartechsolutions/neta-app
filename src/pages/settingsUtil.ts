import { todayIso } from '../lib/format';

/** Same rules as the server's outward numbering, for previews. */
export function formatOutwardPreview(fmt?: string, n = 27, date = todayIso()) {
  const f = fmt && fmt.includes('{n}') ? fmt : '{n}/{yyyy}';
  const y = Number(date.slice(0, 4)), m = Number(date.slice(5, 7));
  const s = m >= 4 ? y : y - 1;
  const fy = `${s}-${String((s + 1) % 100).padStart(2, '0')}`;
  return f.replace('{n}', String(n)).replace('{yyyy}', date.slice(0, 4)).replace('{yy}', date.slice(2, 4)).replace('{fy}', fy).replace('{mm}', date.slice(5, 7));
}
