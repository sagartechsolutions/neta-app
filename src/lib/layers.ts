// What is open on top of the page (dialogs, side panels, sheets) and how the phone treats it:
// the on-screen keyboard must not cover their buttons, and the phone's Back button closes the top one.
import { useEffect, useRef } from 'react';

// ---------- The on-screen keyboard ----------
// On most phones the keyboard covers the bottom of the page without making the page smaller, so a Save button at the
// bottom of a dialog ends up under it. We measure how much is covered and keep it in the CSS variable --kb; dialogs,
// side panels and bottom sheets leave that much room (classes pb-kb and max-h-screen-kb in index.css).
const isField = (el: Element | null) => !!el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || (el as HTMLElement).isContentEditable);
function watchKeyboard() {
  const root = document.documentElement;
  const vv = window.visualViewport;
  let tall = window.innerHeight, wide = window.innerWidth, last = 0;
  const measure = () => {
    if (window.innerWidth !== wide) { wide = window.innerWidth; tall = window.innerHeight; }
    tall = Math.max(tall, window.innerHeight);
    const covered = vv && vv.scale < 1.02 ? Math.round(window.innerHeight - vv.height - vv.offsetTop) : 0;
    const kb = covered > 80 ? covered : 0;
    root.style.setProperty('--kb', `${kb}px`);
    // Some browsers shrink the page instead; either way the bottom bar steps aside while someone is typing.
    if (kb > 0 || (isField(document.activeElement) && window.innerHeight < tall - 150)) root.dataset.kb = '1'; else delete root.dataset.kb;
    if (kb > 0 && last === 0 && isField(document.activeElement)) {
      const el = document.activeElement as HTMLElement;
      setTimeout(() => el.scrollIntoView({ block: 'nearest' }), 60);
    }
    last = kb;
  };
  vv?.addEventListener('resize', measure);
  vv?.addEventListener('scroll', measure);
  window.addEventListener('resize', measure);
  document.addEventListener('focusout', () => setTimeout(measure, 120));
  measure();
}
if (typeof window !== 'undefined') watchKeyboard();

// ---------- The phone's Back button closes what is open ----------
// Every open dialog, side panel or sheet adds one step to the browser history. Back removes that step and we close the
// top one, so the person stays on the page they were on. Closing it any other way removes the step again.
type Layer = { close: () => void };
const layers: Layer[] = [];
let owned = 0;      // history steps of ours that are on top right now
let selfPops = 0;   // "go back" calls we made ourselves and are waiting for
let turns = 0;      // counts those calls, so that an old timer does not end the wait for a newer one
let timer = 0;
const depthNow = () => Number((history.state as { netaLayer?: number } | null)?.netaLayer ?? 0);
const plan = () => { if (!timer) timer = window.setTimeout(settle, 0); };
function settle() {
  timer = 0;
  if (selfPops > 0) return; // settle again when our own "go back" has landed
  owned = depthNow();       // the app may have moved to another page meanwhile; then none of ours is on top
  while (owned < layers.length) {
    const st = (history.state ?? {}) as Record<string, unknown>;
    owned++;
    // Same address, one step further: the router's own fields (usr, key, idx) are kept in step.
    history.pushState({ ...st, idx: typeof st.idx === 'number' ? st.idx + 1 : st.idx, key: `layer${Date.now().toString(36)}${owned}`, netaLayer: owned }, '');
  }
  if (owned > layers.length) goBack(owned - layers.length);
}
function goBack(n: number) {
  owned -= n;
  selfPops++;
  history.go(-n);
  // If the browser never answers (nothing to go back to), stop waiting. A busy, slow phone can take more than a second to
  // answer, so wait well beyond that, and never go back a second time: that would leave the page the person is on.
  const turn = ++turns;
  window.setTimeout(() => { if (selfPops > 0 && turn === turns) { selfPops = 0; if (layers.length > depthNow()) plan(); } }, 5000);
}
if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    if (selfPops > 0) { selfPops--; plan(); return; }
    const d = depthNow();
    owned = d;
    if (d > layers.length) { goBack(d - layers.length); return; } // came forward onto a step whose sheet is closed: step over it
    // Back was pressed: close what was opened after this step. If something refuses to close, Back still works next time.
    for (const l of layers.splice(d)) { try { l.close(); } catch { /* keep going */ } }
  });
}
/** True while a step of ours is the current history entry (a sheet is open); links chosen from the sheet should then replace it. */
export const backStepOnTop = () => depthNow() > 0;

// ---------- A quick double tap ----------
// When a dialog, side panel or sheet opens or closes under a finger, a second quick tap would press whatever is now
// at that spot (the bottom bar after Save, an item of the sheet the "+" just opened). Taps are ignored for a moment
// (index.css: html[data-shield]).
let shieldTimer = 0;
function shieldTaps() {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.shield = '';
  window.clearTimeout(shieldTimer);
  shieldTimer = window.setTimeout(() => { delete document.documentElement.dataset.shield; }, 350);
}

/** Close this dialog / panel / sheet when the phone's Back button is pressed. */
export function useBackClose(onClose: () => void, active = true) {
  const fn = useRef(onClose);
  useEffect(() => { fn.current = onClose; });
  useEffect(() => {
    if (!active) return;
    const layer: Layer = { close: () => fn.current() };
    layers.push(layer);
    plan();
    shieldTaps();
    return () => { const i = layers.indexOf(layer); if (i >= 0) { layers.splice(i, 1); plan(); } shieldTaps(); };
  }, [active]);
}
/** Close on the Escape key. */
export function useEscape(onClose: () => void) {
  useEffect(() => {
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose]);
}
