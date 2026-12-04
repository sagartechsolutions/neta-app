import { useEffect, useState } from 'react';
import { api, type Row } from './api';
import { useOffice } from './session';

const cache = new Map<string, Promise<Row[]>>();

/** Active team members of the current office (cached per page load). */
export function useMembers() {
  const { base } = useOffice();
  const [items, setItems] = useState<Row[]>([]);
  useEffect(() => {
    if (!cache.has(base)) cache.set(base, api.get<{ items: Row[] }>(`${base}/members`).then((r) => r.items.filter((m) => Number(m.active))).catch(() => []));
    cache.get(base)!.then(setItems);
  }, [base]);
  return items;
}

let publicCache: { base: string; p: Promise<{ code: string | null; enabled: boolean }> } | null = null;
/** The office's public complaint link code, if switched on. */
export function usePublicLink() {
  const { base } = useOffice();
  const [link, setLink] = useState<string | null>(null);
  useEffect(() => {
    if (publicCache?.base !== base) {
      publicCache = { base, p: api.get<{ office: Row }>(`${base}/info`).then((r) => ({ code: (r.office.public_code as string) ?? null, enabled: !!Number(r.office.public_enabled) })).catch(() => ({ code: null, enabled: false })) };
    }
    publicCache.p.then((x) => setLink(x.enabled && x.code ? `${location.origin}/p/${x.code}` : null));
  }, [base]);
  return link;
}
