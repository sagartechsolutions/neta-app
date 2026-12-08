// Text size, for people who read large letters. One choice per person: kept on this phone at once (it works signed out,
// on the log-in page too) and with the account (prefs key 'text'), so it follows the person to another phone.
// It works through CSS only: <html data-text="lg|xl|xxl"> sets --ts and index.css grows the text sizes by it. Spacing, widths
// and icons keep their size, so a small phone keeps its room. Letters and printouts (.sheet, print) never change size.
import { useSyncExternalStore } from 'react';
import { getPref, setPref } from './prefs';
import { T, type L3 } from '../../shared/library/types';

export type TextSize = 'normal' | 'lg' | 'xl' | 'xxl';
/** The four sizes, smallest first. `sample` is the size (px) the picker draws its letter at, so the buttons show the difference. */
export const TEXT_SIZES: { id: TextSize; label: L3; sample: number }[] = [
  { id: 'normal', label: T('Normal', 'नेहमीचा', 'सामान्य'), sample: 14 },
  { id: 'lg', label: T('Large', 'मोठा', 'बड़ा'), sample: 17 },
  { id: 'xl', label: T('Larger', 'आणखी मोठा', 'और बड़ा'), sample: 20 },
  { id: 'xxl', label: T('Largest', 'सर्वात मोठा', 'सबसे बड़ा'), sample: 24 },
];
export const TEXT_SIZE_WORD = T('Text size', 'अक्षरांचा आकार', 'अक्षरों का आकार');

const KEY = 'text';
const isSize = (v: unknown): v is TextSize => TEXT_SIZES.some((s) => s.id === v);
/** The size chosen on this phone (or brought from the account). Anything unknown counts as Normal. */
export function textSize(): TextSize {
  const v = getPref<unknown>(KEY, 'normal');
  return isSize(v) ? v : 'normal';
}
/** Changes the size at once; it is saved with the account a moment later when someone is signed in. */
export function setTextSize(v: TextSize) {
  // 'normal' is stored too (not removed), so a phone that still holds a bigger size does not bring it back to the account.
  if (isSize(v)) setPref(KEY, v);
}
/** Puts the chosen size on the page. */
export function applyTextSize() {
  const v = textSize(), html = document.documentElement;
  if ((html.dataset.text ?? 'normal') === v) return;
  if (v === 'normal') delete html.dataset.text; else html.dataset.text = v;
  // Things that measure the screen (an open menu keeping inside the screen, the letter preview's fit) measure again.
  requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));
}
/** Applies the size now and again whenever it changes: here, from the account, or in another window of the app. */
export function watchTextSize() {
  applyTextSize();
  window.addEventListener('neta:prefs', applyTextSize);
  window.addEventListener('storage', (e) => { if (e.key === null || e.key === 'neta_prefs') applyTextSize(); });
}

const subscribe = (fn: () => void) => {
  window.addEventListener('neta:prefs', fn);
  return () => window.removeEventListener('neta:prefs', fn);
};
/** The size in use, for pickers. */
export const useTextSize = (): TextSize => useSyncExternalStore(subscribe, textSize, () => 'normal');
