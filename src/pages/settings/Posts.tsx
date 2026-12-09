// Settings › Office and posts (Round 5, positions part): the office card (name, leader, party, state, phone) and the
// leader's posts (at most 5), each with its area. The leader adds, changes and removes posts; saving asks for the code.
// The PA sees the posts and opens their letterheads; everyone else reads.
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Check, ChevronRight, Loader2, MapPinned, Pencil, Plus, ShieldCheck, Star, Trash2 } from 'lucide-react';
import { api, label, type Row } from '../../lib/api';
import { useOffice, useSession } from '../../lib/session';
import { useBrand } from '../../lib/brand';
import { STATES } from '../../config';
import { areaLine, parseProfile, postTitle, postsOf, profileSave, stateName } from '../../lib/profile';
import { addReadyPlaces, num, placeError } from '../../lib/area';
import { ErrorNote, Modal, Spinner, toast } from '../../components/ui';
import { PartyPicker } from '../../components/Avatar';
import { AreaPicker, type AreaPick } from '../../components/AreaPicker';
import { T, type L3, type Lang } from '../../../shared/library/types';
import { AREA_KIND, MAX_POSTS, NEEDS_WORDS, POST_KINDS, mainOf, newPostId, type PostKind, type Position } from '../../../shared/positions';
import { AREA_LABEL, PW, kindName } from './postWords';

const W = {
  office: T('Office', 'कार्यालय', 'कार्यालय'),
  officeName: T('Office name', 'कार्यालयाचे नाव', 'कार्यालय का नाम'),
  leader: T("Leader's name", 'नेत्यांचे नाव', 'नेता का नाम'),
  party: T('Party', 'पक्ष', 'पार्टी'),
  partyHint: T('The party badge shows as the profile picture of people who have not added their own photo.', 'ज्यांनी स्वतःचा फोटो लावलेला नाही, त्यांच्या प्रोफाइल फोटोच्या जागी पक्षाचे चिन्ह दिसते.', 'जिन्होंने अपनी फ़ोटो नहीं लगाई है, उनकी प्रोफ़ाइल फ़ोटो की जगह पार्टी का चिह्न दिखता है.'),
  state: T('State', 'राज्य', 'राज्य'),
  phone: T('Office phone', 'कार्यालयाचा फोन', 'कार्यालय का फ़ोन'),
  saveOffice: T('Save office details', 'कार्यालयाची माहिती जतन करा', 'कार्यालय की जानकारी सहेजें'),
  officeSaved: T('Office details saved', 'कार्यालयाची माहिती जतन केली', 'कार्यालय की जानकारी सहेजी गई'),
  onlyLeader: T('Only the leader can change office details and posts.', 'कार्यालयाची माहिती व पदे फक्त नेतेच बदलू शकतात.', 'कार्यालय की जानकारी और पद केवल नेता ही बदल सकते हैं.'),
  code: T('Changing office details or posts asks you to confirm it is you.', 'कार्यालयाची माहिती किंवा पदे बदलताना तुम्हीच आहात याची खात्री विचारली जाते.', 'कार्यालय की जानकारी या पद बदलते समय पूछा जाता है कि आप ही हैं.'),
  plan: T('Plan', 'योजना', 'प्लान'), validTill: T('valid till', 'पर्यंत वैध', 'तक मान्य'), verification: T('Verification', 'पडताळणी', 'सत्यापन'),
  posts: T('My posts', 'माझी पदे', 'मेरे पद'),
  leaderPosts: T("Leader's posts", 'नेत्यांची पदे', 'नेता के पद'),
  postsHelp: T(
    'Many leaders hold more than one post. Add each one. A letter can be written as one post, or as two or three together on one letterhead.',
    'अनेक नेत्यांकडे एकापेक्षा जास्त पदे असतात. प्रत्येक पद जोडा. पत्र एका पदाने, किंवा दोन-तीन पदे मिळून एकाच लेटरहेडवर लिहिता येते.',
    'कई नेताओं के पास एक से ज़्यादा पद होते हैं. हर पद जोड़ें. पत्र एक पद से, या दो-तीन पद मिलाकर एक ही लेटरहेड पर लिखा जा सकता है.',
  ),
  postsRead: T(
    'A letter can be written as one of these posts, or as two or three together on one letterhead.',
    'पत्र यापैकी एका पदाने, किंवा दोन-तीन पदे मिळून एकाच लेटरहेडवर लिहिता येते.',
    'पत्र इनमें से एक पद से, या दो-तीन पद मिलाकर एक ही लेटरहेड पर लिखा जा सकता है.',
  ),
  addPost: T('Add a post', 'पद जोडा', 'पद जोड़ें'),
  maxPosts: T('An office can have at most 5 posts.', 'एका कार्यालयात जास्तीत जास्त 5 पदे असू शकतात.', 'एक कार्यालय में अधिकतम 5 पद हो सकते हैं.'),
  edit: T('Edit', 'बदला', 'बदलें'),
  letterhead: T('Letterhead for this post', 'या पदाचे लेटरहेड', 'इस पद का लेटरहेड'),
  area: T('Area', 'क्षेत्र', 'क्षेत्र'),
  addVillages: T('Add villages', 'गावे जोडा', 'गाँव जोड़ें'),
  seeArea: T('See the area', 'क्षेत्र पाहा', 'क्षेत्र देखें'),
  separateQ: T(
    'Does a post have its own staff and its own registers (for example a minister\'s office)? Make a separate office for it.',
    'एखाद्या पदाचा स्वतंत्र कर्मचारी वर्ग व स्वतंत्र नोंदवह्या आहेत का (उदा. मंत्री कार्यालय)? त्यासाठी वेगळे कार्यालय सुरू करा.',
    'क्या किसी पद का अपना स्टाफ़ और अपने रजिस्टर हैं (जैसे मंत्री कार्यालय)? उसके लिए अलग कार्यालय बनाएँ.',
  ),
  separate: T('Create a separate office', 'वेगळे कार्यालय सुरू करा', 'अलग कार्यालय बनाएँ'),
  // Post editor
  newPost: T('New post', 'नवीन पद', 'नया पद'),
  otherLangs: T('Write the post in other languages', 'पद इतर भाषांत लिहा', 'पद दूसरी भाषाओं में लिखें'),
  otherLangsHint: T('Empty boxes use the words above.', 'रिकाम्या जागी वरचेच शब्द वापरले जातात.', 'खाली जगह पर ऊपर वाले शब्द लिए जाते हैं.'),
  save: T('Save', 'जतन करा', 'सहेजें'),
  cancel: T('Cancel', 'रद्द करा', 'रद्द करें'),
  makeMain: T('Make this the main post', 'मुख्य पद करा', 'मुख्य पद बनाएँ'),
  mainHint: T('The main post is the office\'s post everywhere else (menu, reports, the public page).', 'मुख्य पद हेच कार्यालयाचे पद म्हणून इतर सर्व ठिकाणी दिसते (मेनू, अहवाल, सार्वजनिक पान).', 'मुख्य पद ही कार्यालय का पद बनकर बाक़ी सब जगह दिखता है (मेनू, रिपोर्ट, सार्वजनिक पेज).'),
  remove: T('Remove this post', 'हे पद काढा', 'यह पद हटाएँ'),
  removeAsk: T('Remove this post? Old letters written as this post will still print the same.', 'हे पद काढायचे? या पदाने लिहिलेली जुनी पत्रे पूर्वीसारखीच छापली जातील.', 'यह पद हटाएँ? इस पद से लिखे पुराने पत्र पहले जैसे ही छपेंगे.'),
  saved: T('Post saved', 'पद जतन केले', 'पद सहेजा गया'),
  removed: T('Post removed', 'पद काढले', 'पद हटाया गया'),
  mainSaved: T('Main post changed', 'मुख्य पद बदलले', 'मुख्य पद बदला'),
  villagesAdded: T('villages and population figures added', 'गावे व लोकसंख्येची आकडेवारी जोडली', 'गाँव और जनसंख्या के आँकड़े जोड़े गए'),
};

const LANG_NAME: Record<Lang, string> = { en: 'English', mr: 'मराठी', hi: 'हिंदी' };

/** "2 talukas, 118 villages" for a post, from the place counts. */
function areaCountText(rows: { kind: string; n: number }[], L: Lang): string {
  const n = (k: string) => rows.filter((r) => r.kind === k).reduce((a, r) => a + Number(r.n), 0);
  const W2: [string, L3, L3][] = [
    ['taluka', T('talukas', 'तालुके', 'तहसीलें'), T('taluka', 'तालुका', 'तहसील')], ['village', T('villages', 'गावे', 'गाँव'), T('village', 'गाव', 'गाँव')],
    ['town', T('towns', 'शहरे', 'शहर'), T('town', 'शहर', 'शहर')], ['ward', T('wards', 'प्रभाग', 'वार्ड'), T('ward', 'प्रभाग', 'वार्ड')],
    ['locality', T('localities', 'भाग / वस्त्या', 'मोहल्ले'), T('locality', 'भाग / वस्ती', 'मोहल्ला')],
  ];
  return W2.filter(([k]) => n(k) > 0).map(([k, w, w1]) => `${num(n(k))} ${(n(k) === 1 ? w1 : w)[L]}`).join(', ');
}

export function OfficeAndPosts({ L }: { L: Lang }) {
  return (
    <div className="grid max-w-3xl gap-4">
      <PostsCard L={L} />
      <OfficeCard L={L} />
    </div>
  );
}

function PostsCard({ L }: { L: Lang }) {
  const { base, mayDo, mayRes } = useOffice();
  const { office } = useBrand();
  const lead = mayDo('office.details');
  const pa = !lead && mayDo('office.settings');
  const raw = parseProfile({ profile: office.profile });
  const all = postsOf(office, raw);
  const live = all.filter((p) => !p.archived);
  const [edit, setEdit] = useState<Position | 'new' | null>(null);
  const [counts, setCounts] = useState<{ position_id: string; kind: string; n: number }[] | null>(null);
  const canArea = mayRes('works', 'read');
  useEffect(() => {
    if (!canArea) return;
    api.get<{ counts: { position_id: string; kind: string; n: number }[] }>(`${base}/areas?counts=1`).then((r) => setCounts(r.counts)).catch(() => setCounts(null));
  }, [base, canArea, office.profile]);
  return (
    <div className="card p-4 sm:p-5">
      <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
        <h3 className="font-semibold">{(lead ? W.posts : W.leaderPosts)[L]}</h3>
        {lead && live.length < MAX_POSTS && <button className="btn-soft min-h-10" onClick={() => setEdit('new')}><Plus size={16} /> {W.addPost[L]}</button>}
      </div>
      <p className="mb-3 text-xs text-slate-500">{(lead ? W.postsHelp : W.postsRead)[L]}</p>
      <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
        {live.map((p) => {
          const cnt = counts ? areaCountText(counts.filter((c) => c.position_id === p.id), L) : '';
          const line = areaLine(p, L);
          return (
            <li key={p.id} className="flex flex-wrap items-start gap-x-3 gap-y-2 px-3 py-3">
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="break-words font-medium text-slate-900">{postTitle(p, L) || kindName(p.kind, L)}</span>
                  {p.main && <span className="chip bg-brand-100 text-brand-800"><Star size={11} className="mr-0.5" /> {PW.mainPost[L]}</span>}
                </div>
                {line && <div className="break-words text-sm text-slate-600">{line}</div>}
                {canArea && (p.area || cnt) && (
                  <Link to={`/o/${office.id}/area?post=${p.id}`} className="mt-1 inline-flex min-h-10 items-center gap-1 text-sm text-brand-700 hover:underline">
                    <MapPinned size={14} /> {cnt ? `${W.area[L]}: ${cnt}` : mayDo('area.edit') ? W.addVillages[L] : W.seeArea[L]} <ChevronRight size={14} />
                  </Link>
                )}
              </div>
              <div className="flex shrink-0 flex-wrap gap-1.5">
                {lead && <button className="btn-outline btn-sm min-h-10" onClick={() => setEdit(p)}><Pencil size={14} /> {W.edit[L]}</button>}
                {pa && <Link className="btn-outline btn-sm min-h-10" to={`?tab=letterhead&post=${p.id}`}>{W.letterhead[L]} <ChevronRight size={14} /></Link>}
              </div>
            </li>
          );
        })}
      </ul>
      {lead && live.length >= MAX_POSTS && <p className="mt-2 text-xs text-slate-500">{W.maxPosts[L]}</p>}
      {!lead && !pa && <p className="mt-2 text-xs text-slate-500">{W.onlyLeader[L]}</p>}
      {lead && (
        <div className="mt-4 rounded-xl bg-slate-50 p-3 text-sm text-slate-600">
          <p>{W.separateQ[L]}</p>
          <Link to="/start" className="btn-outline btn-sm mt-2 min-h-10"><Building2 size={14} /> {W.separate[L]}</Link>
        </div>
      )}
      {edit && <PostEditor post={edit === 'new' ? null : edit} all={all} L={L} counts={counts} onClose={() => setEdit(null)} />}
    </div>
  );
}

/** Add or change one post (leader). Saving sends the whole posts list; the server keeps removed posts for old letters. */
function PostEditor({ post, all, L, counts, onClose }: { post: Position | null; all: Position[]; L: Lang; counts: { position_id: string; kind: string; n: number }[] | null; onClose: () => void }) {
  const { base } = useOffice();
  const { refresh } = useSession();
  const { office } = useBrand();
  const [kind, setKind] = useState<PostKind | ''>(post?.kind ?? '');
  const [title, setTitle] = useState<Partial<Record<Lang, string>>>(post?.title ?? {});
  const [area, setArea] = useState<AreaPick>({ text: post?.area ?? '', code: post?.area_code, names: post?.area_names as AreaPick['names'] });
  const [district, setDistrict] = useState(post?.district ?? '');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const first = L;
  const others = (['mr', 'hi', 'en'] as Lang[]).filter((l) => l !== first);
  const areaKind = kind ? AREA_KIND[kind] : undefined;

  async function send(posts: Position[], ok: string, newId?: string) {
    setBusy(true); setError(null);
    try {
      const raw = parseProfile({ profile: office.profile });
      // A new post prints on the same paper as the main post until its own paper is set.
      const mainPaper = newId ? raw.paper?.[mainOf(all).id] : undefined;
      const paper = mainPaper ? { paper: { ...raw.paper, [newId!]: { ...mainPaper } } } : {};
      // With what this page read, so a post changed on another phone meanwhile stays as that phone saved it.
      await api.patch(`${base}/info`, profileSave(office, raw, { ...raw, positions: posts, ...paper }));
      await refresh();
      toast(ok);
      onClose();
      return true;
    } catch (e) { setError(placeError(e, L)); return false; } finally { setBusy(false); }
  }
  async function save() {
    if (!kind) { setError(PW.postNeeded[L]); return; }
    const words = Object.fromEntries(Object.entries(title).map(([k, v]) => [k, (v ?? '').trim()]).filter(([, v]) => v));
    if (NEEDS_WORDS.includes(kind) && !Object.keys(words).length) { setError(PW.wordsNeeded[L]); return; }
    const id = post?.id ?? newPostId(all.map((p) => p.id));
    const fromList = !!area.code && !!area.text.trim();
    const next: Position = {
      ...(post ?? {}), id, kind,
      title: Object.keys(words).length ? words : undefined,
      area: area.text.trim() || undefined,
      area_code: fromList ? area.code : undefined,
      area_names: fromList ? area.names : undefined,
      district: district.trim() || undefined,
      main: post?.main || undefined,
    };
    for (const k of Object.keys(next) as (keyof Position)[]) if (next[k] === undefined) delete next[k];
    const posts = post ? all.map((p) => (p.id === id ? next : p)) : [...all, next];
    if (!(await send(posts, W.saved[L], post ? undefined : id))) return;
    // A constituency picked from the ready list: its villages and figures, in the background, when the post has none yet.
    const had = counts?.some((c) => c.position_id === id && Number(c.n) > 0);
    if (next.area_code && next.area_code !== post?.area_code && !had) {
      addReadyPlaces(base, id, next.area_code, L).then((plan) => { if (plan) toast(`${next.area}: ${W.villagesAdded[L]}`); }).catch(() => { /* the area page offers it again */ });
    }
  }
  const makeMain = () => post && send(all.map((p) => ({ ...p, main: p.id === post.id ? true : undefined })), W.mainSaved[L]);
  const remove = () => post && confirm(W.removeAsk[L]) && send(all.map((p) => (p.id === post.id ? { ...p, archived: true, main: undefined } : p)), W.removed[L]);
  const setWords = (l: Lang, v: string) => setTitle({ ...title, [l]: v });
  const eg = kind === 'party_office_bearer' ? PW.wordsEgParty : kind === 'minister' ? PW.wordsEgMinister : PW.wordsEgOther;

  return (
    <Modal title={post ? postTitle(post, L) || kindName(post.kind, L) : W.newPost[L]} onClose={onClose}
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            {post && !post.main && <button className="btn-outline min-h-11" disabled={busy} onClick={makeMain}><Star size={15} /> {W.makeMain[L]}</button>}
            {post && !post.main && <button className="btn-ghost min-h-11 text-red-600" disabled={busy} onClick={remove}><Trash2 size={15} /> {W.remove[L]}</button>}
          </div>
          <button className="btn-primary min-h-11" disabled={busy} onClick={save}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} {W.save[L]}</button>
        </div>
      }>
      <div className="space-y-3">
        <ErrorNote error={error} />
        <div>
          <label className="label" htmlFor="pe-kind">{PW.post[L]} *</label>
          <select id="pe-kind" className="input" value={kind} onChange={(e) => { setKind(e.target.value as PostKind); if (area.code) setArea({ text: '' }); setError(null); }}>
            <option value="" disabled>{PW.choosePost[L]}</option>
            {POST_KINDS.map((k) => <option key={k} value={k}>{kindName(k, L)}</option>)}
          </select>
        </div>
        {kind && (
          <div>
            <label className="label" htmlFor="pe-words">{NEEDS_WORDS.includes(kind) ? `${PW.words[L]} *` : PW.wordsOpt[L]}</label>
            <input id="pe-words" className="input" maxLength={120} value={title[first] ?? ''} placeholder={eg[L]} onChange={(e) => setWords(first, e.target.value)} />
            <details className="mt-1 text-sm">
              <summary className="flex min-h-10 cursor-pointer items-center text-slate-600">{W.otherLangs[L]}</summary>
              <div className="space-y-2 pb-1">
                <p className="text-xs text-slate-500">{W.otherLangsHint[L]}</p>
                {others.map((l) => (
                  <div key={l}><label className="label" htmlFor={`pe-w-${l}`}>{LANG_NAME[l]}</label><input id={`pe-w-${l}`} className="input" maxLength={120} lang={l} value={title[l] ?? ''} onChange={(e) => setWords(l, e.target.value)} /></div>
                ))}
              </div>
            </details>
          </div>
        )}
        {kind && (
          <div>
            <label className="label" htmlFor="pe-area">{AREA_LABEL[kind][L]}</label>
            <AreaPicker id="pe-area" kinds={areaKind ? [areaKind] : []} value={area.text} code={area.code} placeholder={areaKind ? PW.areaEg[L] : undefined}
              onChange={(v) => { setArea(v); if (v.district) setDistrict(v.district); }} />
          </div>
        )}
        {kind && (
          <div>
            <label className="label" htmlFor="pe-district">{PW.district[L]}</label>
            <AreaPicker id="pe-district" kinds={(office.state ?? 'Maharashtra') === 'Maharashtra' ? ['district'] : []} value={district} onChange={(v) => setDistrict(v.text)} />
          </div>
        )}
        {post?.main && <p className="text-xs text-slate-500">{W.mainHint[L]}</p>}
        {post && <Link to={`?tab=letterhead&post=${post.id}`} onClick={onClose} className="inline-flex min-h-10 items-center gap-1 text-sm text-brand-700 hover:underline">{W.letterhead[L]} <ChevronRight size={14} /></Link>}
      </div>
    </Modal>
  );
}

/** Office name, leader, party, state and phone. Also sends the main post's district and constituency, as they are. */
function OfficeCard({ L }: { L: Lang }) {
  const { base, mayDo } = useOffice();
  const { refresh } = useSession();
  const [o, setO] = useState<Row | null>(null);
  const [partyId, setPartyId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    api.get<{ office: Row }>(`${base}/info`).then((r) => { setO(r.office); setPartyId(parseProfile({ profile: r.office.profile as string | null }).party_id ?? null); }).catch((e) => setError(e.message));
  }, [base]);
  async function saveOffice(e: React.FormEvent) {
    e.preventDefault();
    const keys = ['name', 'leader_name', 'state', 'party', 'phone', 'district', 'constituency'];
    setBusy(true); setError(null);
    try {
      // The main post's district and constituency are not on this card: they go as stored now, so a card opened before
      // another phone changed the main post does not put the old ones back.
      const now = (await api.get<{ office: Row }>(`${base}/info`)).office;
      const from = (k: string) => (k === 'district' || k === 'constituency' ? now : o);
      // The party picked from the list goes with the office details, so both follow the same confirmation rule.
      await api.patch(`${base}/info`, { ...Object.fromEntries(keys.map((k) => [k, from(k)?.[k] ?? null])), party_id: partyId });
      await refresh();
      toast(W.officeSaved[L]);
    } catch (err) { setError(placeError(err, L)); } finally { setBusy(false); }
  }
  if (!o) return error ? <ErrorNote error={error} /> : <Spinner />;
  const lead = mayDo('office.details');
  const field = (k: string, l: string, type = 'text') => (
    <div><label className="label" htmlFor={`oc-${k}`}>{l}</label><input id={`oc-${k}`} className="input" type={type} disabled={!lead} value={String(o?.[k] ?? '')} onChange={(e) => setO({ ...o!, [k]: e.target.value })} /></div>
  );
  const status: Record<string, L3> = {
    pending: T('Pending', 'प्रलंबित', 'लंबित'), verified: T('Verified', 'पडताळले', 'सत्यापित'), rejected: T('Not accepted', 'स्वीकारले नाही', 'स्वीकार नहीं'),
    pilot: T('Pilot', 'पायलट', 'पायलट'), free: T('Free', 'मोफत', 'मुफ़्त'), basic: T('Basic', 'बेसिक', 'बेसिक'), pro: T('Pro', 'प्रो', 'प्रो'),
  };
  const word = (v: unknown) => status[String(v ?? '')]?.[L] ?? label(v);
  return (
    <form onSubmit={saveOffice} className="card grid grid-cols-1 gap-3 p-4 sm:grid-cols-2 sm:p-5">
      <h3 className="font-semibold sm:col-span-2">{W.office[L]}</h3>
      <div className="sm:col-span-2"><ErrorNote error={error} /></div>
      {lead && <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs text-sky-900 sm:col-span-2"><ShieldCheck size={15} className="mt-px shrink-0" /> {W.code[L]}</div>}
      <div className="sm:col-span-2">{field('name', W.officeName[L])}</div>
      {field('leader_name', W.leader[L])}
      {field('phone', W.phone[L], 'tel')}
      <div className="sm:col-span-2"><label className="label">{W.party[L]}</label>
        <PartyPicker disabled={!lead} value={partyId || String(o.party ?? '')} onChange={(v) => { setPartyId(v.id); setO({ ...o, party: v.name }); }} />
        <p className="mt-1 text-xs text-slate-500">{W.partyHint[L]}</p>
      </div>
      <div><label className="label" htmlFor="oc-state">{W.state[L]}</label>
        <select id="oc-state" className="input" disabled={!lead} value={String(o.state)} onChange={(e) => setO({ ...o, state: e.target.value })}>
          {STATES.map((st) => <option key={st} value={st}>{stateName(st, L)}</option>)}
        </select>
      </div>
      <div className="text-xs text-slate-500 sm:col-span-2">{W.plan[L]}: <b>{word(o.plan ?? 'pilot')}</b>{o.plan_until ? ` · ${W.validTill[L]} ${o.plan_until}` : ''} · {W.verification[L]}: <b>{word(o.verification_status)}</b></div>
      {lead && <div className="sm:col-span-2"><button className="btn-primary min-h-11" disabled={busy}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} {W.saveOffice[L]}</button></div>}
    </form>
  );
}

