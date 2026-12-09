// Add a team member (an invitation link), change one, or approve someone waiting. Name and mobile come first; the post, the
// staff type and the role follow; what they can see is folded under "Change what they can see".
import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { Modal, ErrorNote } from '../../components/ui';
import { api } from '../../lib/api';
import { said } from '../../lib/codeWords';
import { ROLES_BY_LEADER, ROLES_BY_OTHERS, roleLevel, startAccess, type Access, type Role, type StaffType, type Who } from '../../../shared/access';
import type { Lang } from '../../../shared/library/types';
import { AccessEditor } from './AccessEditor';
import { LinkNote, MobileBox } from './Parts';
import { ceilingOf, changedParts, clampAccess, levelIn, validMobile } from './rules';
import { LEVEL_W, PART_W, POSTS, ROLE_ABOUT, ROLE_W, STAFF_W, W } from './words';

/** A member row as /members gives it to people who manage the team. */
export type Member = {
  user_id: string; full_name: string; avatar: string | null; role: Role; area: string | null; active: number; designation: string | null;
  staff_type: StaffType | null; added_by_admin: number; levels: Record<string, number>;
  email?: string | null; phone?: string | null; access?: Access | null; access_bad?: number; since?: string; invite_name?: string | null; can_edit?: number;
};

type Props = {
  base: string; officeName: string; editor: Who; mayGiveAccountant: boolean; L: Lang; onClose: () => void; onDone: () => void;
  /** Change this member, or approve them when they are waiting. No member: add someone new. */
  member?: Member;
  /** Mobile numbers of people already in the team (from the list on screen): adding one says so here, not by the server. */
  taken?: string[];
};

export function MemberSheet({ base, officeName, editor, mayGiveAccountant, L, onClose, onDone, member, taken }: Props) {
  const mode: 'add' | 'edit' | 'approve' = !member ? 'add' : member.active ? 'edit' : 'approve';
  const roles = editor.role === 'leader' && mayGiveAccountant ? ROLES_BY_LEADER : ROLES_BY_OTHERS;
  const cap = ceilingOf(editor);
  const firstRole: Role = member && roles.includes(member.role) ? member.role : 'staff';
  // People added before staff types existed have none until someone chooses one.
  const firstType: StaffType | null = member ? member.staff_type : 'private';
  const [name, setName] = useState(member?.full_name ?? '');
  const [phone, setPhone] = useState(member?.phone ?? '');
  const [post, setPost] = useState(member?.designation ?? '');
  const [type, setType] = useState<StaffType | null>(firstType);
  const [typeTouched, setTypeTouched] = useState(false);
  const [role, setRole] = useState<Role>(firstRole);
  const [roleTouched, setRoleTouched] = useState(mode === 'edit');
  const start = (r: Role, t: StaffType | null, extra?: Access) => clampAccess(r, { ...(startAccess(r, t) ?? {}), ...(extra ?? {}) }, cap);
  // Approving starts from what the invitation gave (or the role's usual), within what the editor may give.
  const [access, setAccess] = useState<Access | null>(() => (mode === 'add' ? start(firstRole, firstType)
    : mode === 'approve' ? (member?.access ? clampAccess(firstRole, member.access, cap) : start(firstRole, firstType)) : member?.access ?? null));
  // Access is sent only when it was set here (an unreadable stored access stays as it is until changed).
  const [accessDirty, setAccessDirty] = useState(mode !== 'edit');
  const [open, setOpen] = useState(false);
  const [area, setArea] = useState(member?.area ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [link, setLink] = useState<string | null>(null);

  const reset = (r: Role, t: StaffType | null, extra?: Access) => { setAccess(start(r, t, extra)); setAccessDirty(true); };
  function pickPost(i: number) {
    const p = POSTS[i];
    setPost(p.w[L]);
    if (!roleTouched && roles.includes(p.role)) { setRole(p.role); reset(p.role, type, p.access); }
    else if (p.access && role === p.role) reset(role, type, p.access);
  }
  const changeRole = (r: Role) => { setRole(r); setRoleTouched(true); reset(r, type); };
  const changeType = (t: StaffType) => { setType(t); setTypeTouched(true); reset(role, t); };
  const changed = changedParts(role, access);
  // Parts set lower than usual only because the editor does not have them (a Government PA and party work, say).
  const held = cap ? changed.filter((p) => levelIn(role, access, p) === cap[p] && roleLevel(role, p) > cap[p]) : [];

  async function save(e: React.FormEvent) {
    e.preventDefault();
    if (mode === 'add' && (!name.trim() || !validMobile(phone))) { setError(W.required[L]); return; }
    if (mode === 'add' && taken?.includes(phone)) { setError(W.inTeam[L]); return; }
    setBusy(true); setError(null);
    const what: Record<string, unknown> = { designation: post.trim() || null, role, area: area.trim() || null };
    if (type && (mode !== 'edit' || typeTouched)) what.staff_type = type;
    if (accessDirty || mode !== 'edit') what.access = access && Object.keys(access).length ? access : null;
    try {
      if (mode === 'add') {
        const r = await api.post<{ id: string; token: string }>(`${base}/invites`, { ...what, full_name: name.trim(), phone });
        setLink(r.token);
        onDone();
      } else {
        await api.patch(`${base}/members/${member!.user_id}`, mode === 'approve' ? { ...what, active: true } : what);
        onDone();
        onClose();
      }
    } catch (err) { setError(said(err, L)); } finally { setBusy(false); }
  }

  const title = mode === 'add' ? W.addTitle[L] : mode === 'edit' ? W.editTitle(member!.full_name)[L] : W.approveTitle(member!.full_name)[L];
  if (link) {
    return (
      <Modal title={title} onClose={onClose} footer={<button type="button" className="btn-primary min-h-10" onClick={onClose}>{W.close[L]}</button>}>
        <LinkNote name={name.trim()} phone={phone} token={link} office={officeName} L={L} />
      </Modal>
    );
  }
  return (
    <Modal title={title} onClose={onClose} footer={
      <div className="flex justify-end gap-2">
        <button type="button" className="btn-ghost min-h-10" onClick={onClose}>{W.cancel[L]}</button>
        <button type="submit" form="member-sheet" className="btn-primary min-h-10" disabled={busy}>{busy ? W.wait[L] : mode === 'add' ? W.addBtn[L] : mode === 'approve' ? W.approve[L] : W.save[L]}</button>
      </div>
    }>
      <form id="member-sheet" onSubmit={save} className="space-y-4">
        <ErrorNote error={error} />
        <div>
          <label className="label" htmlFor="m-name">{W.name[L]}{mode === 'add' && ' *'}</label>
          <input id="m-name" className="input" required={mode === 'add'} readOnly={mode !== 'add'} autoComplete="off" value={name} onChange={(e) => setName(e.target.value)} />
        </div>
        {(mode === 'add' || phone) && <div>
          <MobileBox id="m-phone" label={W.mobile[L]} value={phone} onChange={setPhone} fixed={mode !== 'add'} />
          {mode !== 'add' && <p className="mt-1 text-xs text-slate-500">{W.mobileFixed[L]}</p>}
        </div>}
        <div>
          <label className="label" htmlFor="m-post">{W.post[L]}</label>
          <input id="m-post" className="input" maxLength={60} placeholder={W.postHint[L]} value={post} onChange={(e) => setPost(e.target.value)} />
          <div className="mt-2 flex flex-wrap gap-1.5">
            {POSTS.map((p, i) => (
              <button key={i} type="button" onClick={() => pickPost(i)} aria-pressed={post === p.w[L]}
                className={`min-h-10 rounded-full border px-3 text-sm transition ${post === p.w[L] ? 'border-brand-300 bg-brand-50 text-brand-800' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}>{p.w[L]}</button>
            ))}
          </div>
        </div>
        <div role="radiogroup" aria-label={W.staffType[L]}>
          <div className="label">{W.staffType[L]}</div>
          <div className="grid grid-cols-2 gap-2">
            {(['govt', 'private'] as StaffType[]).map((t) => (
              <button key={t} type="button" role="radio" aria-checked={type === t} onClick={() => changeType(t)}
                className={`min-h-11 rounded-xl border px-3 py-2 text-sm font-medium leading-tight transition ${type === t ? 'border-brand-400 bg-brand-50 text-brand-800 ring-2 ring-brand-100' : 'border-slate-200 bg-white text-slate-600'}`}>{STAFF_W[t].name[L]}</button>
            ))}
          </div>
        </div>
        <div>
          <label className="label" htmlFor="m-role">{W.role[L]}</label>
          <select id="m-role" className="input" value={role} onChange={(e) => changeRole(e.target.value as Role)}>
            {roles.map((r) => <option key={r} value={r}>{ROLE_W[r][L]}</option>)}
          </select>
          <p className="mt-1 text-xs text-slate-500">{ROLE_ABOUT[role][L]}</p>
        </div>
        <div className="rounded-xl border border-slate-200 p-3">
          <div className="text-xs font-medium text-slate-500">{W.canSee[L]}</div>
          {member?.access_bad && !accessDirty ? <div className="mt-0.5 text-sm text-amber-800">{W.accessBad[L]}</div> : changed.length === 0
            ? <div className="mt-0.5 text-sm font-medium text-slate-800">{W.usualFor(ROLE_W[role][L])[L]}</div>
            : <div className="mt-0.5 text-sm text-slate-800"><b className="font-medium">{W.changedFor[L]}:</b> {changed.map((p) => `${PART_W[p].name[L]} ${LEVEL_W[levelIn(role, access, p)].name[L]}`).join(' · ')}</div>}
          {held.length > 0 && <p className="mt-1.5 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs leading-relaxed text-amber-900">{W.heldBack(held.map((p) => PART_W[p].name[L]).join(', '))[L]}</p>}
          <button type="button" className="btn-soft mt-2 min-h-10 w-full justify-between" aria-expanded={open} onClick={() => setOpen(!open)}>
            {open ? W.hideChange[L] : W.change[L]} <ChevronDown size={16} className={`transition ${open ? 'rotate-180' : ''}`} />
          </button>
          {open && <div className="mt-3"><AccessEditor role={role} value={access} usual={start(role, type)} cap={cap} govt={type === 'govt'} L={L}
            onChange={(a) => { setAccess(a); setAccessDirty(true); }} /></div>}
        </div>
        <details className="rounded-xl border border-slate-200 p-3" open={!!member?.area}>
          <summary className="flex min-h-8 cursor-pointer items-center text-sm font-medium text-slate-700">{W.moreOptions[L]}</summary>
          <div className="mt-2">
            <label className="label" htmlFor="m-area">{W.area[L]}</label>
            <input id="m-area" className="input" maxLength={120} placeholder={W.areaHint[L]} value={area} onChange={(e) => setArea(e.target.value)} />
          </div>
        </details>
      </form>
    </Modal>
  );
}
