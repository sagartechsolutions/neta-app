// Small rules of the team screens: what an editor may give, and how a person's access compares with their role's usual.
import { ACCESS_PARTS, roleLevel, type Access, type AccessLevel, type AccessPart, type Role, type Who } from '../../../shared/access';

/** The most an editor may give in each part (null: no limit, the leader). */
export function ceilingOf(editor: Who): Record<AccessPart, AccessLevel> | null {
  if (editor.role === 'leader') return null;
  return Object.fromEntries(ACCESS_PARTS.map((p) => [p, editor.access?.[p] ?? roleLevel(editor.role, p, 'all')])) as Record<AccessPart, AccessLevel>;
}
/** Access limited to what the editor may give: a part whose usual level is above the editor's own is set to the editor's. */
export function clampAccess(role: Role, a: Access | null, cap: Record<AccessPart, AccessLevel> | null): Access | null {
  if (!cap) return a;
  const out: Access = { ...(a ?? {}) };
  for (const p of ACCESS_PARTS) {
    const now = out[p] ?? roleLevel(role, p);
    if (now > cap[p]) out[p] = cap[p];
  }
  return Object.keys(out).length ? out : null;
}
export const levelIn = (role: Role, a: Access | null, p: AccessPart): AccessLevel => a?.[p] ?? roleLevel(role, p);
/** Parts where this access differs from the role's usual. */
export const changedParts = (role: Role, a: Access | null) => ACCESS_PARTS.filter((p) => levelIn(role, a, p) !== roleLevel(role, p));

export const validMobile = (v: string) => /^[6-9]\d{9}$/.test(v);
