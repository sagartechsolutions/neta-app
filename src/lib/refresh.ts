import { useEffect, useRef } from 'react';
import { REFRESH_EVENT } from './offline';

/**
 * Keeps a screen in step with the office: `again` runs when the person comes back to the app, when the network is back, and
 * every few minutes while the screen stays open (lib/offline.ts decides when). It must only replace what is shown, never what
 * is being typed.
 */
export function useRefresh(again: () => void) {
  const now = useRef(again);
  useEffect(() => { now.current = again; });
  useEffect(() => {
    const h = () => now.current();
    window.addEventListener(REFRESH_EVENT, h);
    return () => window.removeEventListener(REFRESH_EVENT, h);
  }, []);
}
