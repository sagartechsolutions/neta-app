import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, LogIn } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { useSession } from '../lib/session';
import { levelTitle, stateName } from '../lib/profile';
import { ErrorNote } from '../components/ui';
import { PartyPicker } from '../components/Avatar';
import { APP_NAME, LEVELS, STATES } from '../config';
import { T, type Lang } from '../../shared/library/types';

const LANG_BTNS: [Lang, string][] = [['mr', 'मराठी'], ['hi', 'हिंदी'], ['en', 'English']];

export function Onboarding() {
  const { me, refresh, lang, setLang } = useSession();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  const nav = useNavigate();
  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [f, setF] = useState({ name: '', leader_name: me?.user?.full_name ?? '', level: 'sarpanch', state: 'Maharashtra', district: '', constituency: '', party: '', phone: me?.user?.phone ?? '' });
  const [partyId, setPartyId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [joined, setJoined] = useState<string | null>(null);
  const pending = me?.offices?.filter((o) => !o.active) ?? [];

  async function create(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const r = await api.post<{ id: string }>('/offices', { ...f, party_id: partyId });
      await refresh();
      nav(`/o/${r.id}`);
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  async function join(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const r = await api.post<{ name: string }>('/offices/join', { code });
      setJoined(r.name);
      await refresh();
    } catch (err) {
      const wrong = err instanceof ApiError && err.status === 400;
      setError(wrong ? tr('This office code is not right. Please check it with the leader or PA.', 'हा कार्यालय कोड बरोबर नाही. नेते किंवा स्वीय सहायकांकडून तपासून घ्या.', 'यह कार्यालय कोड सही नहीं है. नेता या निजी सहायक से जाँच लें.') : (err as Error).message);
    } finally { setBusy(false); }
  }

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF({ ...f, [k]: e.target.value });

  return (
    <div className="mx-auto max-w-2xl px-4 pb-[max(2.5rem,var(--safe-b))] pt-[max(1.5rem,var(--safe-t))] sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <img src="/favicon.svg" className="h-8 w-8" alt="" />
          <span className="font-semibold">{APP_NAME}</span>
        </div>
        <div className="flex items-center gap-1">
          {LANG_BTNS.map(([k, l]) => <button key={k} type="button" onClick={() => setLang(k)} className={`min-h-10 rounded-lg px-2.5 text-sm ${L === k ? 'bg-brand-600 font-semibold text-white' : 'text-slate-600 hover:bg-slate-100'}`}>{l}</button>)}
          <button className="btn-ghost min-h-10" onClick={async () => { await api.post('/auth/logout'); await refresh(); }}>{tr('Log out', 'बाहेर पडा', 'लॉग आउट')}</button>
        </div>
      </div>
      <h1 className="text-2xl font-semibold">{tr('Welcome', 'स्वागत आहे', 'स्वागत है')}, {me?.user?.full_name}</h1>
      <p className="mt-1 text-slate-600">{tr('Set up your office, or join an office you work for.', 'तुमचे कार्यालय सुरू करा, किंवा तुम्ही ज्या कार्यालयात काम करता त्यात सामील व्हा.', 'अपना कार्यालय बनाएँ, या जिस कार्यालय में काम करते हैं उसमें जुड़ें.')}</p>

      {pending.length > 0 && (
        <div className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          {tr('Waiting for approval from', 'मंजुरीची वाट पाहत आहे:', 'मंज़ूरी की प्रतीक्षा:')} {pending.map((o) => o.name).join(', ')}. {tr('Ask the leader or PA to approve you in their Team page.', 'नेते किंवा स्वीय सहायकांना त्यांच्या टीम पानावर तुम्हाला मंजुरी देण्यास सांगा.', 'नेता या निजी सहायक से उनके टीम पेज पर आपको मंज़ूरी देने को कहें.')}
        </div>
      )}

      <div className="mt-6 grid gap-2 sm:grid-cols-2">
        <button className={`${tab === 'create' ? 'btn-primary' : 'btn-outline'} min-h-11 justify-start text-left`} onClick={() => setTab('create')}><Building2 size={17} className="shrink-0" /> {tr('I am a leader: create my office', 'मी नेता आहे: माझे कार्यालय सुरू करा', 'मैं नेता हूँ: मेरा कार्यालय बनाएँ')}</button>
        <button className={`${tab === 'join' ? 'btn-primary' : 'btn-outline'} min-h-11 justify-start text-left`} onClick={() => setTab('join')}><LogIn size={17} className="shrink-0" /> {tr('I work for a leader: join', 'मी नेत्यांकडे काम करतो: सामील व्हा', 'मैं नेता के साथ काम करता हूँ: जुड़ें')}</button>
      </div>

      <div className="card mt-4 p-4 sm:p-6">
        <ErrorNote error={error} />
        {tab === 'create' ? (
          <form onSubmit={create} className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label">{tr('Office name', 'कार्यालयाचे नाव', 'कार्यालय का नाम')} *</label>
              <input className="input" required placeholder={tr('e.g. Office of Sarpanch, Gram Panchayat Wadgaon', 'उदा. सरपंच कार्यालय, ग्रामपंचायत वडगाव', 'जैसे सरपंच कार्यालय, ग्राम पंचायत वडगाँव')} value={f.name} onChange={set('name')} />
            </div>
            <div>
              <label className="label">{tr("Leader's name", 'नेत्यांचे नाव', 'नेता का नाम')} *</label>
              <input className="input" required value={f.leader_name} onChange={set('leader_name')} />
            </div>
            <div>
              <label className="label">{tr('Position', 'पद', 'पद')} *</label>
              <select className="input" value={f.level} onChange={set('level')}>
                {LEVELS.map((l) => <option key={l} value={l}>{levelTitle(l, L) || tr('Other', 'इतर', 'अन्य')}</option>)}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label className="label">{tr('Party (optional)', 'पक्ष (हवा असल्यास)', 'पार्टी (चाहें तो)')}</label>
              <PartyPicker value={partyId || f.party} onChange={(v) => { setPartyId(v.id); setF({ ...f, party: v.name }); }} />
            </div>
            <div>
              <label className="label">{tr('State', 'राज्य', 'राज्य')}</label>
              <select className="input" value={f.state} onChange={set('state')}>
                {STATES.map((s) => <option key={s} value={s}>{stateName(s, L)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">{tr('District', 'जिल्हा', 'जिला')}</label>
              <input className="input" value={f.district} onChange={set('district')} />
            </div>
            <div>
              <label className="label">{tr('Constituency / ward / village', 'मतदारसंघ / प्रभाग / गाव', 'निर्वाचन क्षेत्र / वार्ड / गाँव')}</label>
              <input className="input" value={f.constituency} onChange={set('constituency')} />
            </div>
            <div>
              <label className="label">{tr('Office phone', 'कार्यालयाचा फोन', 'कार्यालय का फ़ोन')}</label>
              <input className="input" type="tel" inputMode="tel" value={f.phone} onChange={set('phone')} />
            </div>
            <div className="sm:col-span-2">
              <button className="btn-primary min-h-11" disabled={busy}>{busy ? tr('Creating…', 'सुरू करत आहे…', 'बना रहे हैं…') : tr('Create office', 'कार्यालय सुरू करा', 'कार्यालय बनाएँ')}</button>
              <p className="mt-2 text-xs text-slate-500">{tr('Your office is private. Only people you approve can see its data.', 'तुमचे कार्यालय खाजगी आहे. तुम्ही मंजुरी दिलेल्या लोकांनाच त्याची माहिती दिसते.', 'आपका कार्यालय निजी है. केवल आपके मंज़ूर किए लोग ही इसकी जानकारी देख सकते हैं.')}</p>
            </div>
          </form>
        ) : joined ? (
          <p className="text-sm">{tr('Request sent to', 'विनंती पाठवली:', 'अनुरोध भेजा गया:')} <b>{joined}</b>. {tr("You'll get access once the leader or PA approves you.", 'नेते किंवा स्वीय सहायकांनी मंजुरी दिल्यावर तुम्हाला प्रवेश मिळेल.', 'नेता या निजी सहायक के मंज़ूरी देने पर आपको प्रवेश मिलेगा.')}</p>
        ) : (
          <form onSubmit={join} className="space-y-3">
            <div>
              <label className="label">{tr('Office code', 'कार्यालयाचा कोड', 'कार्यालय कोड')}</label>
              <input className="input max-w-xs uppercase tracking-widest" required placeholder={tr('8-character code', '8 अक्षरी कोड', '8 अक्षर का कोड')} value={code} onChange={(e) => setCode(e.target.value)} />
              <p className="mt-1 text-xs text-slate-500">{tr('The leader or PA can find this code on their Team page.', 'नेते किंवा स्वीय सहायकांना हा कोड त्यांच्या टीम पानावर मिळेल.', 'नेता या निजी सहायक को यह कोड उनके टीम पेज पर मिलेगा.')}</p>
            </div>
            <button className="btn-primary min-h-11" disabled={busy}>{tr('Request to join', 'सामील होण्याची विनंती करा', 'जुड़ने का अनुरोध करें')}</button>
          </form>
        )}
      </div>
    </div>
  );
}
