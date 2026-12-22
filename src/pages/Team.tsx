// Team page: who works in the office, what each person can see, adding people by an invitation link, handing over charge,
// removing, and the former members. Sheets and words: pages/team/*. Server: worker/team.ts.
import { useCallback, useEffect, useState } from 'react';
import { Copy, History, KeyRound, LifeBuoy, MoreVertical, Pencil, RefreshCw, Repeat2, Send, ShieldQuestion, UserMinus, UserPlus, UsersRound, X } from 'lucide-react';
import { ErrorNote, Menu, MenuItem, Modal, PageHeader, Spinner, toast } from '../components/ui';
import { Avatar } from '../components/Avatar';
import { api } from '../lib/api';
import { said } from '../lib/codeWords';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import type { Role, StaffType } from '../../shared/access';
import { MemberSheet, type Member } from './team/MemberSheet';
import { HandoverSheet, RemoveSheet } from './team/Handover';
import { LinkNote } from './team/Parts';
import { ROLE_ABOUT, ROLE_W, STAFF_W, W, fmtDay, uiLang } from './team/words';
import { useRefresh } from '../lib/refresh';

type Invite = {
  id: string; full_name: string; phone: string; designation: string | null; staff_type: StaffType | null; role: Role; area: string | null;
  by_admin: number; from_name: string | null; created_at: string; expires_at: string; expired: number; waiting_office: number;
};
type Former = { id: string; user_id: string; full_name: string; designation: string | null; role: Role; from_at: string | null; to_at: string; reason: 'removed' | 'handed_over'; handed_to_name: string | null; order_note: string | null };
type Line = { action: string; resource: string | null; summary: string; created_at: string };
type Sheet = { kind: 'add' } | { kind: 'edit'; m: Member } | { kind: 'handover'; m: Member } | { kind: 'remove'; m: Member } | { kind: 'link'; name: string; phone: string; token: string };

export function TeamPage() {
  const { base, mayDo, office, who } = useOffice();
  const { me, lang } = useSession();
  const { profile } = useBrand();
  const L = uiLang(lang);
  const [items, setItems] = useState<Member[] | null>(null);
  const [invites, setInvites] = useState<Invite[]>([]);
  const [support, setSupport] = useState<Line[]>([]);
  const [former, setFormer] = useState<Former[] | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [sheet, setSheet] = useState<Sheet | null>(null);
  const [error, setError] = useState<string | null>(null);
  const manage = mayDo('team.manage');
  const full = mayDo('team.full');

  const load = useCallback(async () => {
    try {
      const [m, i] = await Promise.all([api.get<{ items: Member[] }>(`${base}/members`), api.get<{ office: Record<string, unknown> }>(`${base}/info`)]);
      setItems(m.items);
      setCode((i.office.join_code as string) ?? null);
      if (manage) setInvites((await api.get<{ items: Invite[] }>(`${base}/invites`)).items);
      // What Neta App support changed in this team in the last 30 days (they never see the links or the records).
      if (mayDo('office.activity')) {
        const a = await api.get<{ items: Line[] }>(`${base}/activity?limit=200`);
        const since = new Date(Date.now() - 30 * 864e5).toISOString().slice(0, 10);
        setSupport(a.items.filter((x) => x.resource === 'team' && x.summary?.startsWith('Neta App support: ') && x.created_at >= since));
      }
    } catch (e) { setError(said(e, L)); }
  }, [base, manage, mayDo, L]);
  useEffect(() => { load(); }, [load]);
  useRefresh(load);
  const loadFormer = () => { if (!former && manage) api.get<{ items: Former[] }>(`${base}/members?former=1`).then((r) => setFormer(r.items), (e) => setError(said(e, L))); };
  const done = () => { setFormer(null); load(); };

  async function decline(m: Member) {
    if (!confirm(W.declineAsk[L])) return;
    try { await api.del(`${base}/members/${m.user_id}`); load(); } catch (e) { setError(said(e, L)); }
  }
  async function sendAgain(i: Invite) {
    try {
      const r = await api.post<{ token: string }>(`${base}/invites/${i.id}/link`);
      setSheet({ kind: 'link', name: i.full_name, phone: i.phone, token: r.token });
      if (i.waiting_office) toast(W.approved[L]);
      load();
    } catch (e) { setError(said(e, L)); }
  }
  async function cancelInvite(i: Invite) {
    if (!confirm(W.cancelAsk[L])) return;
    try { await api.del(`${base}/invites/${i.id}`); load(); } catch (e) { setError(said(e, L)); }
  }
  async function newCode() {
    if (!confirm(W.newCodeAsk[L])) return;
    try { const r = await api.post<{ join_code: string }>(`${base}/join-code`); setCode(r.join_code); } catch (e) { setError(said(e, L)); }
  }
  async function copyInvite() {
    const text = {
      en: `Join ${office.name} on the app: sign up at ${location.origin} and enter office code ${code}`,
      mr: `${office.name} च्या ॲपमध्ये सामील व्हा: ${location.origin} वर नोंदणी करा आणि कार्यालय कोड ${code} टाका`,
      hi: `${office.name} के ऐप से जुड़ें: ${location.origin} पर साइन अप करें और कार्यालय कोड ${code} डालें`,
    }[L];
    try { await navigator.clipboard.writeText(text); toast(W.copied[L]); } catch { toast(text); }
  }

  const waiting = items?.filter((i) => !Number(i.active)) ?? [];
  const active = items?.filter((i) => Number(i.active)) ?? [];
  const officeWaits = invites.filter((i) => i.waiting_office);
  const sent = invites.filter((i) => !i.waiting_office);
  const contact = (m: Member) => [m.phone, m.email].filter(Boolean).join(' · ');
  const postOf = (m: { designation: string | null; role: Role }) => m.designation || ROLE_W[m.role][L];

  return (
    <div>
      <PageHeader icon={<UsersRound size={22} />} title={W.team[L]} subtitle={W.subtitle[L]}
        actions={manage && <button className="btn-primary min-h-10" onClick={() => setSheet({ kind: 'add' })}><UserPlus size={16} /> {W.add[L]}</button>} />
      <ErrorNote error={error} />
      {!items ? <Spinner /> : (
        <div className="space-y-4">
          {support.length > 0 && (
            <div className="card border-sky-200 p-4">
              <h3 className="mb-1 flex items-center gap-2 font-semibold"><LifeBuoy size={16} className="text-sky-600" /> {W.support[L]}</h3>
              {support.map((x, k) => <div key={k} className="border-t border-slate-100 py-1.5 text-sm text-slate-700 first:border-0">{x.summary.replace(/^Neta App support: /, '')} <span className="text-xs text-slate-500">· {fmtDay(x.created_at, L)}</span></div>)}
            </div>
          )}

          {manage && (waiting.length > 0 || officeWaits.length > 0) && (
            <div className="card border-amber-200 p-4">
              <h3 className="mb-1 font-semibold">{W.waiting[L]}</h3>
              {officeWaits.map((i) => (
                <div key={i.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 py-2.5 text-sm first:border-0">
                  <div className="min-w-0">
                    <b className="break-words">{i.full_name}</b> <span className="text-slate-500">· {postOf(i)}</span>
                    <div className="text-xs text-sky-700">{W.bySupport[L]}{i.from_name ? ` · ${W.handoverTo(i.from_name)[L]}` : ''}</div>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button className="btn-primary min-h-10" onClick={() => sendAgain(i)}><Send size={15} /> {W.approveSend[L]}</button>
                    <button className="btn-danger min-h-10" onClick={() => cancelInvite(i)}>{W.decline[L]}</button>
                  </div>
                </div>
              ))}
              {waiting.map((p) => (
                <div key={p.user_id} className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 py-2.5 text-sm first:border-0">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar name={p.full_name} photo={p.avatar} size={40} />
                    <div className="min-w-0">
                      <b className="break-words">{p.full_name}</b>
                      <div className="break-all text-xs text-slate-500">{contact(p)}</div>
                      <div className="text-xs text-amber-800">{p.invite_name ? `${W.waitingLink[L]} · ${W.invitedAs(p.invite_name)[L]}` : W.waitingCode[L]}</div>
                    </div>
                  </div>
                  {!!p.can_edit && <div className="flex flex-wrap gap-2">
                    <button className="btn-primary min-h-10" onClick={() => setSheet({ kind: 'edit', m: p })}>{W.approve[L]}</button>
                    <button className="btn-danger min-h-10" onClick={() => decline(p)}>{W.decline[L]}</button>
                  </div>}
                </div>
              ))}
            </div>
          )}

          {manage && sent.length > 0 && (
            <div className="card p-4">
              <h3 className="mb-1 font-semibold">{W.invites[L]}</h3>
              {sent.map((i) => (
                <div key={i.id} className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 py-2.5 text-sm first:border-0">
                  <div className="min-w-0">
                    <b className="break-words">{i.full_name}</b> <span className="text-slate-500">· {postOf(i)}</span>
                    <div className="text-xs text-slate-500">******{i.phone.slice(-4)} · {i.expired ? <span className="text-amber-700">{W.expired[L]}</span> : W.validTill(fmtDay(i.expires_at, L))[L]}{i.from_name ? ` · ${W.handoverTo(i.from_name)[L]}` : ''}</div>
                  </div>
                  <div className="flex flex-wrap gap-1">
                    <button className="btn-soft min-h-10" onClick={() => sendAgain(i)}><Send size={15} /> {W.sendAgain[L]}</button>
                    <button className="btn-ghost min-h-10" onClick={() => cancelInvite(i)} aria-label={W.cancelInvite[L]} title={W.cancelInvite[L]}><X size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          )}

          {manage && active.length <= 1 && sent.length === 0 && (
            <div className="card flex flex-col items-center gap-3 px-6 py-8 text-center text-sm text-slate-600">
              <p className="max-w-md">{W.empty[L]}</p>
              <button className="btn-primary min-h-10" onClick={() => setSheet({ kind: 'add' })}><UserPlus size={16} /> {W.add[L]}</button>
            </div>
          )}

          <div className="card divide-y divide-slate-100">
            {active.map((m) => {
              const self = m.user_id === me?.user?.id;
              const editable = manage && !!m.can_edit && !self;
              return (
                <div key={m.user_id} className="flex items-start gap-3 px-4 py-3">
                  <Avatar name={m.full_name} photo={m.avatar} partyId={profile.party_id} size={44} />
                  <div className="min-w-0 flex-1">
                    <div className="break-words font-medium">{m.full_name}{self && <span className="text-slate-500"> ({W.you[L]})</span>}</div>
                    <div className="break-words text-sm text-slate-600">{postOf(m)}</div>
                    <div className="mt-1 flex flex-wrap gap-1">
                      {m.designation && <span className="chip bg-slate-100 text-slate-700">{ROLE_W[m.role][L]}</span>}
                      {m.staff_type && <span className={`chip ${m.staff_type === 'govt' ? 'bg-sky-50 text-sky-800' : 'bg-violet-50 text-violet-800'}`}>{STAFF_W[m.staff_type].chip[L]}</span>}
                      {manage && m.access && <span className="chip bg-emerald-50 text-emerald-800">{W.ownAccess[L]}</span>}
                      {manage && !!m.access_bad && <span className="chip bg-amber-100 text-amber-900"><ShieldQuestion size={12} /> {W.accessBad[L]}</span>}
                      {m.area && <span className="chip bg-slate-50 text-slate-600">{m.area}</span>}
                    </div>
                    {manage && contact(m) && <div className="mt-1 break-all text-xs text-slate-500">{contact(m)}</div>}
                    {editable && full && m.staff_type === 'govt' && (
                      <button className="btn-soft btn-sm mt-2 min-h-10" onClick={() => setSheet({ kind: 'handover', m })}><Repeat2 size={14} /> {W.handover[L]}</button>
                    )}
                  </div>
                  {editable && (
                    <Menu button={(open) => <button type="button" className="btn-ghost h-10 w-10 shrink-0 p-0" onClick={open} aria-label={W.more[L]}><MoreVertical size={18} /></button>}>
                      {(close) => (
                        <div className="min-w-48">
                          <MenuItem icon={<Pencil size={16} />} onClick={() => { close(); setSheet({ kind: 'edit', m }); }}>{W.edit[L]}</MenuItem>
                          {full && <MenuItem icon={<Repeat2 size={16} />} onClick={() => { close(); setSheet({ kind: 'handover', m }); }}>{W.handover[L]}</MenuItem>}
                          {full && <MenuItem danger icon={<UserMinus size={16} />} onClick={() => { close(); setSheet({ kind: 'remove', m }); }}>{W.remove[L]}</MenuItem>}
                        </div>
                      )}
                    </Menu>
                  )}
                </div>
              );
            })}
          </div>

          {manage && (
            <details className="card p-4" onToggle={(e) => (e.currentTarget as HTMLDetailsElement).open && loadFormer()}>
              <summary className="flex min-h-8 cursor-pointer items-center gap-2 font-semibold"><History size={16} className="text-slate-500" /> {W.former[L]}</summary>
              {!former ? <Spinner /> : former.length === 0 ? <p className="mt-2 text-sm text-slate-500">{W.formerNone[L]}</p> : former.map((f) => (
                <div key={f.id} className="border-t border-slate-100 py-2.5 text-sm first:mt-2">
                  <b className="break-words">{f.full_name}</b> <span className="text-slate-500">· {postOf(f)}</span>
                  {f.from_at && <div className="text-xs text-slate-500">{W.fromTo(fmtDay(f.from_at, L), fmtDay(f.to_at, L))[L]}</div>}
                  <div className="text-xs text-slate-600">{f.reason === 'handed_over' && f.handed_to_name ? W.handedOver(f.handed_to_name, fmtDay(f.to_at, L), f.order_note)[L] : W.removedOn(fmtDay(f.to_at, L))[L]}</div>
                </div>
              ))}
            </details>
          )}

          {code && (
            <details className="card p-4">
              <summary className="flex min-h-8 cursor-pointer items-center gap-2 font-semibold"><KeyRound size={16} className="text-slate-500" /> {W.joinCode[L]}</summary>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-xs text-slate-500">{W.joinCodeAbout[L]}</div>
                  <div className="font-mono text-2xl tracking-[0.3em] text-brand-700">{code}</div>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button className="btn-outline min-h-10" onClick={copyInvite}><Copy size={15} /> {W.copyInvite[L]}</button>
                  {full && <button className="btn-ghost min-h-10" onClick={newCode}><RefreshCw size={15} /> {W.newCode[L]}</button>}
                </div>
              </div>
            </details>
          )}

          <details className="card p-4">
            <summary className="flex min-h-8 cursor-pointer items-center font-semibold">{W.rolesAbout[L]}</summary>
            <div className="mt-2 grid gap-1 text-sm text-slate-600">{(Object.keys(ROLE_W) as Role[]).map((k) => <div key={k}>• <b className="font-medium text-slate-700">{ROLE_W[k][L]}</b>: {ROLE_ABOUT[k][L]}</div>)}</div>
          </details>
        </div>
      )}

      {sheet?.kind === 'add' && <MemberSheet base={base} officeName={office.name} editor={who} mayGiveAccountant={mayDo('team.accountant')} L={L} onClose={() => setSheet(null)} onDone={load}
        taken={(items ?? []).filter((m) => m.active && m.phone).map((m) => String(m.phone).replace(/\D/g, '').slice(-10))} />}
      {sheet?.kind === 'edit' && <MemberSheet base={base} officeName={office.name} editor={who} mayGiveAccountant={mayDo('team.accountant')} L={L} member={sheet.m} onClose={() => setSheet(null)} onDone={load} />}
      {sheet?.kind === 'handover' && <HandoverSheet base={base} officeName={office.name} member={sheet.m} L={L} onClose={() => setSheet(null)} onDone={done} />}
      {sheet?.kind === 'remove' && <RemoveSheet base={base} member={sheet.m} others={active.filter((x) => x.user_id !== sheet.m.user_id)} L={L} onClose={() => setSheet(null)} onDone={done} />}
      {sheet?.kind === 'link' && (
        <Modal title={W.sendAgain[L]} onClose={() => setSheet(null)} footer={<button type="button" className="btn-primary min-h-10" onClick={() => setSheet(null)}>{W.close[L]}</button>}>
          <LinkNote name={sheet.name} phone={sheet.phone} token={sheet.token} office={office.name} L={L} />
        </Modal>
      )}
    </div>
  );
}
