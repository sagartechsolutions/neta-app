import { useEffect, useState } from 'react';
import { api, type Row } from './api';
import { useOffice } from './session';
import { RESOURCE_PART, mayRes, roleLevel, type AccessPart, type Role } from '../../shared/access';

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

/**
 * For "assign to" lists: may this member (as /members gives them: role, and the level in each part) see this kind of
 * record? A level that differs from the role's usual one was set by the office for the person. The person already
 * chosen (`keep`) always stays in the list.
 */
export const canTake = (resource: string, keep?: unknown) => (m: Row) => {
  if (keep !== undefined && keep !== null && keep !== '' && String(m.user_id) === String(keep)) return true;
  const role = String(m.role) as Role;
  const part: AccessPart | undefined = Object.hasOwn(RESOURCE_PART, resource) ? RESOURCE_PART[resource] : undefined;
  const lv = part ? (m.levels as Record<string, number> | undefined)?.[part] : undefined;
  const own = part && (lv === 0 || lv === 1 || lv === 2) && lv !== roleLevel(role, part) ? { [part]: lv } : null;
  return mayRes({ role, access: own }, resource, 'read');
};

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
