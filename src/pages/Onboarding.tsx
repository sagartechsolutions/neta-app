import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, Building2, ChevronDown, FileText, LogIn, Printer } from 'lucide-react';
import { api, ApiError } from '../lib/api';
import { useSession } from '../lib/session';
import { stateName } from '../lib/profile';
import { ErrorNote, toast } from '../components/ui';
import { PartyPicker } from '../components/Avatar';
import { AreaPicker, type AreaPick } from '../components/AreaPicker';
import { addReadyPlaces as addReadyPlacesTo, placeError } from '../lib/area';
import { APP_NAME, STATES } from '../config';
import { BrandMark, MadeBy } from '../components/Brand';
import { T, type Lang } from '../../shared/library/types';
import { AREA_KIND, NEEDS_WORDS, POST_KINDS, type PostKind } from '../../shared/positions';
import { AREA_LABEL, PW, kindName, officeNameFor } from './settings/postWords';

const LANG_BTNS: [Lang, string][] = [['mr', 'मराठी'], ['hi', 'हिंदी'], ['en', 'English']];

const OW = {
  more: T('More details', 'आणखी माहिती', 'और जानकारी'),
  leaderNeeded: T("Please write the leader's name.", 'नेत्यांचे नाव लिहा.', 'नेता का नाम लिखें.'),
  nameNeeded: T('Please write the office name.', 'कार्यालयाचे नाव लिहा.', 'कार्यालय का नाम लिखें.'),
  moreHint: T('State, district, office phone', 'राज्य, जिल्हा, कार्यालयाचा फोन', 'राज्य, जिला, कार्यालय का फ़ोन'),
  laterPosts: T('Hold more than one post? Add the others later in Settings › Office and posts.', 'एकापेक्षा जास्त पदे आहेत? बाकीची नंतर सेटिंग्ज › कार्यालय व पदे येथे जोडा.', 'एक से ज़्यादा पद हैं? बाकी बाद में सेटिंग्स › कार्यालय और पद में जोड़ें.'),
  backTo: T('Back to', 'परत जा:', 'वापस जाएँ:'),
  added: T('villages and population figures added', 'गावे व लोकसंख्येची आकडेवारी जोडली', 'गाँव और जनसंख्या के आँकड़े जोड़े'),
  addedPart: T('talukas and population figures added. Tick your villages on the Constituency & area page.', 'तालुके व लोकसंख्येची आकडेवारी जोडली. तुमची गावे "मतदारसंघ व क्षेत्र" पानावर निवडा.', 'तहसीलें और जनसंख्या के आँकड़े जोड़े. अपने गाँव "निर्वाचन क्षेत्र और इलाका" पेज पर चुनें.'),
};

export function Onboarding() {
  const { me, refresh, lang, setLang } = useSession();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  const nav = useNavigate();
  const [tab, setTab] = useState<'create' | 'join'>('create');
  const [f, setF] = useState({ name: '', leader_name: me?.user?.full_name ?? '', state: 'Maharashtra', district: '', party: '', phone: me?.user?.phone ?? '' });
  const [kind, setKind] = useState<PostKind | ''>('');
  const [words, setWords] = useState('');
  const [area, setArea] = useState<AreaPick>({ text: '' });
  const [printed, setPrinted] = useState(true);
  const [nameEdited, setNameEdited] = useState(false);
  const [more, setMore] = useState(false);
  const [partyId, setPartyId] = useState<string | null>(null);
  const [code, setCode] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [joined, setJoined] = useState<string | null>(null);
  const pending = me?.offices?.filter((o) => !o.active) ?? [];
  const current = me?.offices?.find((o) => o.active);
  const officeName = nameEdited ? f.name : officeNameFor(kind, words, area.text, L);

  async function create(e: React.FormEvent) {
    e.preventDefault();
    // Checked here (the form has noValidate) so every message is in the person's language, top field first.
    if (!f.leader_name.trim()) { setError(OW.leaderNeeded[L]); return; }
    if (!kind) { setError(PW.postNeeded[L]); return; }
    if (NEEDS_WORDS.includes(kind) && !words.trim()) { setError(PW.wordsNeeded[L]); return; }
    if (!officeName.trim()) { setError(OW.nameNeeded[L]); return; }
    setBusy(true); setError(null);
    try {
      const r = await api.post<{ id: string }>('/offices', {
        ...f, name: officeName, level: kind, constituency: area.text, party_id: partyId, paper: printed ? 'printed' : 'plain',
        ...(words.trim() ? { title: { [L]: words.trim() } } : {}),
        ...(area.code ? { area_code: area.code, area_names: area.names } : {}),
      });
      await refresh();
      nav(`/o/${r.id}`);
      // The constituency's places and figures from the ready list, in the background. If it fails nothing breaks:
      // the area page offers the same thing later.
      if (area.code) void addReadyPlaces(r.id, area.code, area.text);
    } catch (err) { setError(placeError(err, L)); } finally { setBusy(false); }
  }

  async function addReadyPlaces(officeId: string, areaCode: string, areaText: string) {
    try {
      const plan = await addReadyPlacesTo(`/o/${officeId}`, 'p0', areaCode, L, true);
      if (plan) toast(`${areaText}: ${(plan.partTalukas.length ? OW.addedPart : OW.added)[L]}`);
    } catch { /* the area page offers it again */ }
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
  const areaKind = kind ? AREA_KIND[kind] : undefined;

  return (
    <div className="mx-auto max-w-2xl px-4 pb-[max(2.5rem,var(--safe-b))] pt-[max(1.5rem,var(--safe-t))] sm:py-10">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <BrandMark size={32} className="rounded-lg" />
          <span className="font-semibold">{APP_NAME}</span>
          <MadeBy />
        </div>
        <div className="flex items-center gap-1">
          {LANG_BTNS.map(([k, l]) => <button key={k} type="button" onClick={() => setLang(k)} className={`min-h-10 rounded-lg px-2.5 text-sm ${L === k ? 'bg-brand-600 font-semibold text-white' : 'text-slate-600 hover:bg-slate-100'}`}>{l}</button>)}
          <button className="btn-ghost min-h-10" onClick={async () => { await api.post('/auth/logout'); await refresh(); }}>{tr('Log out', 'बाहेर पडा', 'लॉग आउट')}</button>
        </div>
      </div>
      {current && <Link to={`/o/${current.id}`} className="btn-outline mb-4 min-h-11"><ArrowLeft size={16} /> {OW.backTo[L]} {current.name}</Link>}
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
        {tab !== 'create' && <ErrorNote error={error} />}
        {tab === 'create' ? (
          <form onSubmit={create} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label" htmlFor="ob-leader">{tr("Leader's name", 'नेत्यांचे नाव', 'नेता का नाम')} *</label>
              <input id="ob-leader" className="input" required value={f.leader_name} onChange={set('leader_name')} />
            </div>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="ob-post">{PW.post[L]} *</label>
              <select id="ob-post" className="input" value={kind} onChange={(e) => { setKind(e.target.value as PostKind); setArea({ text: area.code ? '' : area.text }); setError(null); }}>
                <option value="" disabled>{PW.choosePost[L]}</option>
                {POST_KINDS.map((k) => <option key={k} value={k}>{kindName(k, L)}</option>)}
              </select>
            </div>
            {kind && NEEDS_WORDS.includes(kind) && (
              <div className="sm:col-span-2">
                <label className="label" htmlFor="ob-words">{PW.words[L]} *</label>
                <input id="ob-words" className="input" maxLength={120} value={words} placeholder={(kind === 'other' ? PW.wordsEgOther : PW.wordsEgParty)[L]} onChange={(e) => setWords(e.target.value)} />
              </div>
            )}
            {kind && (
              <div className="sm:col-span-2">
                <label className="label" htmlFor="ob-area">{AREA_LABEL[kind][L]}</label>
                <AreaPicker id="ob-area" kinds={areaKind ? [areaKind] : []} value={area.text} code={area.code} placeholder={areaKind ? PW.areaEg[L] : undefined}
                  onChange={(v) => { setArea(v); if (v.district) setF((x) => ({ ...x, district: v.district! })); }} />
              </div>
            )}
            <div className="sm:col-span-2">
              <label className="label">{tr('Party (optional)', 'पक्ष (हवा असल्यास)', 'पार्टी (चाहें तो)')}</label>
              <PartyPicker value={partyId || f.party} onChange={(v) => { setPartyId(v.id); setF({ ...f, party: v.name }); }} />
            </div>
            <fieldset className="sm:col-span-2">
              <legend className="label">{PW.paperQ[L]}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {([[true, PW.paperPrinted, PW.paperPrintedHint, FileText], [false, PW.paperPlain, PW.paperPlainHint, Printer]] as const).map(([v, t, h, Icon]) => (
                  <label key={String(v)} className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-xl border p-3 text-sm ${printed === v ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-100' : 'border-slate-200 hover:border-slate-400'}`}>
                    <input type="radio" name="paper" className="mt-1" checked={printed === v} onChange={() => setPrinted(v)} />
                    <span className="min-w-0"><span className="flex items-center gap-1.5 font-medium text-slate-900"><Icon size={15} className="shrink-0 text-brand-600" /> {t[L]}</span><span className="mt-0.5 block text-xs text-slate-500">{h[L]}</span></span>
                  </label>
                ))}
              </div>
            </fieldset>
            <div className="sm:col-span-2">
              <label className="label" htmlFor="ob-name">{tr('Office name', 'कार्यालयाचे नाव', 'कार्यालय का नाम')} *</label>
              <input id="ob-name" className="input" required value={officeName} placeholder={tr('e.g. Office of Sarpanch, Gram Panchayat Wadgaon', 'उदा. सरपंच कार्यालय, ग्रामपंचायत वडगाव', 'जैसे सरपंच कार्यालय, ग्राम पंचायत वडगाँव')}
                onChange={(e) => { setNameEdited(true); setF({ ...f, name: e.target.value }); }} />
            </div>
            <div className="sm:col-span-2">
              <button type="button" className="flex min-h-11 w-full items-center justify-between gap-2 rounded-lg px-1 text-left text-sm font-medium text-slate-700" aria-expanded={more} onClick={() => setMore(!more)}>
                <span>{OW.more[L]} <span className="font-normal text-slate-500">({OW.moreHint[L]})</span></span><ChevronDown size={16} className={`shrink-0 transition ${more ? 'rotate-180' : ''}`} />
              </button>
              {more && (
                <div className="mt-2 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="label" htmlFor="ob-state">{tr('State', 'राज्य', 'राज्य')}</label>
                    <select id="ob-state" className="input" value={f.state} onChange={set('state')}>
                      {STATES.map((s) => <option key={s} value={s}>{stateName(s, L)}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="label" htmlFor="ob-district">{PW.district[L]}</label>
                    <AreaPicker id="ob-district" kinds={f.state === 'Maharashtra' ? ['district'] : []} value={f.district} onChange={(v) => setF({ ...f, district: v.text })} />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label" htmlFor="ob-phone">{tr('Office phone', 'कार्यालयाचा फोन', 'कार्यालय का फ़ोन')}</label>
                    <input id="ob-phone" className="input" type="tel" inputMode="tel" value={f.phone} onChange={set('phone')} />
                  </div>
                </div>
              )}
            </div>
            <div className="sm:col-span-2">
              {/* Next to the button: on a phone the top of the form is out of sight when it is tapped. */}
              <ErrorNote error={error} />
              <button className="btn-primary min-h-11" disabled={busy}>{busy ? tr('Creating…', 'सुरू करत आहे…', 'बना रहे हैं…') : tr('Create office', 'कार्यालय सुरू करा', 'कार्यालय बनाएँ')}</button>
              <p className="mt-2 text-xs text-slate-500">{OW.laterPosts[L]}</p>
              <p className="mt-1 text-xs text-slate-500">{tr('Your office is private. Only people you approve can see its data.', 'तुमचे कार्यालय खाजगी आहे. तुम्ही मंजुरी दिलेल्या लोकांनाच त्याची माहिती दिसते.', 'आपका कार्यालय निजी है. केवल आपके मंज़ूर किए लोग ही इसकी जानकारी देख सकते हैं.')}</p>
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
