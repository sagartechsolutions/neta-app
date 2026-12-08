import { useCallback, useEffect, useState } from 'react';
import { Copy, KeyRound, RefreshCw, UsersRound } from 'lucide-react';
import { ErrorNote, PageHeader, Spinner, toast } from '../components/ui';
import { Avatar } from '../components/Avatar';
import { api, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { T, type Lang } from '../../shared/library/types';

const ROLE_W: Record<string, [string, string, string]> = {
  leader: ['Leader', 'नेते', 'नेता'], pa: ['PA / office head', 'स्वीय सहायक / कार्यालय प्रमुख', 'निजी सहायक / कार्यालय प्रमुख'], staff: ['Office staff', 'कार्यालय कर्मचारी', 'कार्यालय कर्मचारी'],
  associate: ['Field associate', 'क्षेत्रीय सहकारी', 'क्षेत्रीय सहयोगी'], accountant: ['Accountant', 'लेखापाल', 'लेखाकार'],
};
const ROLE_ABOUT: Record<string, [string, string, string]> = {
  leader: ['Full access, including the cash book', 'सर्व काही, रोख वहीसह', 'सब कुछ, रोकड़ बही सहित'],
  pa: ['Everything except the cash book', 'रोख वही सोडून सर्व काही', 'रोकड़ बही छोड़कर सब कुछ'],
  staff: ['Issues, darbar, works, papers, letters, events', 'तक्रारी, दरबार, कामे, कागदपत्रे, पत्रे, कार्यक्रम', 'शिकायतें, दरबार, काम, काग़ज़, पत्र, कार्यक्रम'],
  associate: ['Issues, darbar, citizens and tasks', 'तक्रारी, दरबार, नागरिक आणि कामे', 'शिकायतें, दरबार, नागरिक और कार्य'],
  accountant: ['Cash book plus office records', 'रोख वही आणि कार्यालयाच्या नोंदी', 'रोकड़ बही और कार्यालय के रिकॉर्ड'],
};
const ROLES = ['pa', 'staff', 'associate', 'accountant'];
const idx = (L: Lang) => (L === 'mr' ? 1 : L === 'hi' ? 2 : 0);

export function TeamPage() {
  const { base, mayDo, office } = useOffice();
  const { me, t, lang } = useSession();
  const { profile } = useBrand();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  const roleName = (r: unknown) => ROLE_W[String(r)]?.[idx(L)] ?? String(r ?? '');
  const [items, setItems] = useState<Row[] | null>(null);
  const [code, setCode] = useState<string | null>(null);
  const [pick, setPick] = useState<Record<string, string>>({});
  const [error, setError] = useState<string | null>(null);
  const manage = mayDo('team.manage');
  // Only the leader gives or changes the accountant role (the server refuses it from the PA).
  const roles = mayDo('team.accountant') ? ROLES : ROLES.filter((r) => r !== 'accountant');

  const load = useCallback(async () => {
    try {
      const [m, i] = await Promise.all([api.get<{ items: Row[] }>(`${base}/members`), api.get<{ office: Row }>(`${base}/info`)]);
      setItems(m.items);
      setCode((i.office.join_code as string) ?? null);
    } catch (e) { setError((e as Error).message); }
  }, [base]);
  useEffect(() => { load(); }, [load]);

  async function update(userId: string, patch: Record<string, unknown>, ok?: string) {
    try { await api.patch(`${base}/members/${userId}`, patch); load(); if (ok) toast(ok); } catch (e) { setError((e as Error).message); }
  }
  async function remove(userId: string, ask: string) {
    if (!confirm(ask)) return;
    try { await api.del(`${base}/members/${userId}`); load(); } catch (e) { setError((e as Error).message); }
  }
  async function newCode() {
    if (!confirm(tr('Make a new code? The old code will stop working.', 'नवीन कोड बनवायचा? जुना कोड चालणार नाही.', 'नया कोड बनाएँ? पुराना कोड काम नहीं करेगा.'))) return;
    try { const r = await api.post<{ join_code: string }>(`${base}/join-code`); setCode(r.join_code); } catch (e) { setError((e as Error).message); }
  }
  async function copyInvite() {
    const text = {
      en: `Join ${office.name} on the app: sign up at ${location.origin} and enter office code ${code}`,
      mr: `${office.name} च्या ॲपमध्ये सामील व्हा: ${location.origin} वर नोंदणी करा आणि कार्यालय कोड ${code} टाका`,
      hi: `${office.name} के ऐप से जुड़ें: ${location.origin} पर साइन अप करें और कार्यालय कोड ${code} डालें`,
    }[L];
    try { await navigator.clipboard.writeText(text); toast(tr('Invite message copied', 'आमंत्रण संदेश कॉपी केला', 'आमंत्रण संदेश कॉपी हुआ')); } catch { toast(text); }
  }

  const pending = items?.filter((i) => !Number(i.active)) ?? [];
  const active = items?.filter((i) => Number(i.active)) ?? [];
  const contact = (m: Row) => [m.email, m.phone].filter(Boolean).join(' · ');

  return (
    <div>
      <PageHeader icon={<UsersRound size={22} />} title={t('Team')} subtitle={tr('Your PA, staff, field associates and accountant. Each role sees only what it needs.', 'तुमचे स्वीय सहायक, कर्मचारी, क्षेत्रीय सहकारी आणि लेखापाल. प्रत्येक भूमिकेला गरजेपुरतेच दिसते.', 'आपके निजी सहायक, कर्मचारी, क्षेत्रीय सहयोगी और लेखाकार. हर भूमिका को उतना ही दिखता है जितना ज़रूरी है.')} />
      <ErrorNote error={error} />
      {code && (
        <div className="card mb-4 flex flex-wrap items-center justify-between gap-3 p-4">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs text-slate-500"><KeyRound size={13} /> {tr('Office code: share it with staff so they can ask to join', 'कार्यालय कोड: कर्मचाऱ्यांना द्या, म्हणजे ते सामील होण्याची विनंती करू शकतील', 'कार्यालय कोड: कर्मचारियों को दें, ताकि वे जुड़ने का अनुरोध कर सकें')}</div>
            <div className="font-mono text-2xl tracking-[0.3em] text-brand-700">{code}</div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn-outline min-h-10" onClick={copyInvite}><Copy size={15} /> {tr('Copy invite message', 'आमंत्रण संदेश कॉपी करा', 'आमंत्रण संदेश कॉपी करें')}</button>
            {mayDo('team.full') && <button className="btn-ghost min-h-10" onClick={newCode}><RefreshCw size={15} /> {tr('New code', 'नवीन कोड', 'नया कोड')}</button>}
          </div>
        </div>
      )}
      {!items ? <Spinner /> : (
        <>
          {manage && pending.length > 0 && (
            <div className="card mb-4 border-amber-200 p-4">
              <h3 className="mb-2 font-semibold">{tr('Waiting for approval', 'मंजुरीच्या प्रतीक्षेत', 'मंज़ूरी की प्रतीक्षा में')}</h3>
              {pending.map((p) => {
                const id = String(p.user_id);
                return (
                  <div key={id} className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 py-2.5 text-sm">
                    <div className="flex min-w-0 items-center gap-2.5">
                      <Avatar name={String(p.full_name ?? '')} photo={p.avatar as string | null} size={40} />
                      <div className="min-w-0"><b className="break-words">{String(p.full_name)}</b><div className="break-all text-xs text-slate-500">{contact(p)}</div></div>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <select className="input w-auto" value={pick[id] ?? 'staff'} onChange={(e) => setPick({ ...pick, [id]: e.target.value })} aria-label={tr('Role', 'भूमिका', 'भूमिका')}>
                        {roles.map((r) => <option key={r} value={r}>{roleName(r)}</option>)}
                      </select>
                      <button className="btn-primary" onClick={() => update(id, { active: true, role: pick[id] ?? 'staff' }, tr('Approved', 'मंजुरी दिली', 'मंज़ूरी दी'))}>{tr('Approve', 'मंजुरी द्या', 'मंज़ूरी दें')}</button>
                      <button className="btn-danger" onClick={() => remove(id, tr('Decline this request?', 'ही विनंती नाकारायची?', 'यह अनुरोध अस्वीकार करें?'))}>{tr('Decline', 'नाकारा', 'अस्वीकार करें')}</button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
          <div className="card divide-y divide-slate-100">
            <div className="hidden grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] gap-3 bg-slate-50 px-4 py-2 text-[11px] font-semibold uppercase tracking-wide text-slate-500 sm:grid">
              <span>{tr('Name', 'नाव', 'नाम')}</span><span>{tr('Role', 'भूमिका', 'भूमिका')}</span><span>{tr('Area', 'भाग', 'क्षेत्र')}</span><span />
            </div>
            {active.map((m) => {
              const id = String(m.user_id);
              const self = id === me?.user?.id;
              const editable = manage && m.role !== 'leader' && !self && roles.includes(String(m.role));
              return (
                <div key={id} className="grid grid-cols-1 gap-2 px-4 py-3 sm:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-center sm:gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <Avatar name={String(m.full_name ?? '')} photo={m.avatar as string | null} partyId={profile.party_id} size={44} />
                    <div className="min-w-0">
                      <div className="break-words font-medium">{String(m.full_name)}{self && <span className="text-slate-500"> ({tr('you', 'तुम्ही', 'आप')})</span>}</div>
                      <div className="break-all text-xs text-slate-500">{contact(m)}</div>
                    </div>
                  </div>
                  <div className="text-sm sm:pl-0 pl-14">
                    {editable ? (
                      <select className="input w-full sm:w-auto" value={String(m.role)} onChange={(e) => update(id, { role: e.target.value }, tr('Role changed', 'भूमिका बदलली', 'भूमिका बदली'))} aria-label={tr('Role', 'भूमिका', 'भूमिका')}>
                        {roles.map((r) => <option key={r} value={r}>{roleName(r)}</option>)}
                      </select>
                    ) : <span className="chip bg-slate-100 text-slate-700">{roleName(m.role)}</span>}
                  </div>
                  <div className={`text-sm sm:pl-0 pl-14 ${!editable && !m.area ? 'hidden sm:block' : ''}`}>
                    {editable
                      ? <input className="input w-full" defaultValue={String(m.area ?? '')} placeholder={tr('e.g. Ward 4', 'उदा. प्रभाग 4', 'जैसे वार्ड 4')} aria-label={tr('Area', 'भाग', 'क्षेत्र')} onBlur={(e) => e.target.value !== String(m.area ?? '') && update(id, { area: e.target.value }, tr('Saved', 'जतन केले', 'सहेजा गया'))} />
                      : <span className="text-slate-600">{String(m.area ?? '')}</span>}
                  </div>
                  <div className={`text-right ${editable && mayDo('team.full') ? '' : 'hidden sm:block'}`}>{editable && mayDo('team.full') && <button className="btn-danger btn-sm" onClick={() => remove(id, tr('Remove this person from the office? They will lose access immediately.', 'या व्यक्तीला कार्यालयातून काढायचे? त्यांचा प्रवेश लगेच बंद होईल.', 'इस व्यक्ति को कार्यालय से हटाएँ? उनका प्रवेश तुरंत बंद होगा.'))}>{tr('Remove', 'काढा', 'हटाएँ')}</button>}</div>
                </div>
              );
            })}
          </div>
          <div className="mt-4 grid gap-1 text-xs text-slate-500">{Object.keys(ROLE_W).map((k) => <div key={k}>• <b className="font-medium text-slate-600">{roleName(k)}</b>: {ROLE_ABOUT[k][idx(L)]}</div>)}</div>
        </>
      )}
    </div>
  );
}
