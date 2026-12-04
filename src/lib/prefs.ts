// Small personal settings that follow the person: pinned shortcuts, voice choices and the like.
// (Owned by the profiles feature, which also keeps them on the server so they follow the person to another phone.)
// Keys in use: 'shortcuts' (phone layout), 'voice' (voice). Keep values small.

const KEY = 'neta_prefs';
const read = (): Record<string, unknown> => { try { return JSON.parse(localStorage.getItem(KEY) || '{}') as Record<string, unknown>; } catch { return {}; } };

export function getPref<T>(key: string, fallback: T): T {
  const v = read()[key];
  return v === undefined ? fallback : (v as T);
}
export function setPref(key: string, value: unknown) {
  localStorage.setItem(KEY, JSON.stringify({ ...read(), [key]: value }));
  window.dispatchEvent(new CustomEvent('neta:prefs', { detail: { key } }));
}
