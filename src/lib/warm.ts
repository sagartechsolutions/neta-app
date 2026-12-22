// What the main screens ask the server for when they open, word for word (the saved copy is found by its address).
// Checked by `node scripts/dev/check-warm.mjs` against the real screens: run it after changing what a screen loads first.
import { MODULES } from '../../shared/modules';

/** On a very slow or metered network: home and what every screen needs. */
export const WARM_BASICS = ['/info', '/members', '/summary', '/followups'];

export function warmPaths(now = new Date()): string[] {
  const y = now.getFullYear(), m = now.getMonth(), two = (n: number) => String(n).padStart(2, '0');
  const month = `${y}-${two(m + 1)}`, last = new Date(y, m + 1, 0).getDate();
  const list = (r: string, first = '') => `/r/${r}?${first}&limit=50&offset=0`;
  return [
    ...WARM_BASICS, '/pending', '/projects/stats?side=ours', '/departments/overview', '/r/departments?limit=500', '/r/funds?limit=500',
    '/r/issues?open=1&limit=50&offset=0', '/r/works?side=ours&open=1&limit=50&offset=0', '/r/rti?open=1&limit=50&offset=0', '/r/rti?open=1&limit=500', '/r/karyakartas?limit=2000',
    `/r/events?from=${month}-01&to=${month}-${two(last)}&limit=500`, '/r/letters?limit=50&offset=0', '/r/letter_templates?limit=200', '/library/saved-grs',
    ...['citizens', 'tasks', 'grs', 'documents', 'karyakartas', 'officers', 'ledger'].map((r) => list(r)),
    // For searching without network: more than the first page of what people look up in the field.
    '/r/citizens?limit=500', '/r/issues?limit=300',
    ...MODULES.map((x) => list(x.id)),
  ];
}
