// Rights, powers and duties of the leader's position, and what the party asks of them. (Owned by the library feature.)
// Opens on the office's own post; any other post can be picked. Sections open on tap, can be searched, shared and printed.
import { useMemo, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { BookOpenText, ChevronDown, ChevronsDownUp, ChevronsUpDown, ExternalLink, Printer, Scale, Search, Send, Users, X } from 'lucide-react';
import { Empty, Note, PageHeader, Segmented, Tabs, printContent } from '../components/ui';
import { NotGovernment } from '../components/NotGovernment';
import { SpeakButton } from '../components/Voice';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { formatDate, waLink, type Lang } from '../lib/format';
import { ReportHeader } from '../letters/Sheet';
import { uiLang } from '../projects/common';
import { hasAll, searchKey, useLibrary } from '../lib/library';
import { LEVELS } from '../config';
import { T, type L3, type Level, type RightsDoc } from '../../shared/library/types';

const LEVEL_W: Record<Level, L3> = {
  sarpanch: T('Sarpanch', 'सरपंच', 'सरपंच'),
  gram_panchayat_member: T('Gram Panchayat member', 'ग्रामपंचायत सदस्य', 'ग्राम पंचायत सदस्य'),
  panchayat_samiti: T('Panchayat Samiti member', 'पंचायत समिती सदस्य', 'पंचायत समिति सदस्य'),
  zilla_parishad: T('Zilla Parishad member', 'जिल्हा परिषद सदस्य', 'जिला परिषद सदस्य'),
  corporator: T('Corporator / councillor', 'नगरसेवक', 'पार्षद'),
  mayor: T('Mayor', 'महापौर', 'महापौर'),
  mla: T('MLA (Legislative Assembly)', 'आमदार (विधानसभा)', 'विधायक (विधानसभा)'),
  mlc: T('MLC (Legislative Council)', 'आमदार (विधान परिषद)', 'विधान परिषद सदस्य'),
  mp: T('Member of Parliament', 'खासदार', 'सांसद'),
  minister: T('Minister', 'मंत्री', 'मंत्री'),
  party_office_bearer: T('Party office bearer', 'पक्ष पदाधिकारी', 'पार्टी पदाधिकारी'),
  other: T('Other representative', 'इतर लोकप्रतिनिधी', 'अन्य जनप्रतिनिधि'),
};

const W = {
  title: T('Rights & duties', 'अधिकार व कर्तव्ये', 'अधिकार व कर्तव्य'),
  sub: T(
    'What the law gives your post and what it asks of you, in plain words. Pick any other post to see its guide.',
    'तुमच्या पदाला कायद्याने दिलेले अधिकार आणि अपेक्षित कर्तव्ये, सोप्या शब्दांत. दुसऱ्या कोणत्याही पदाची माहिती पाहण्यासाठी ते पद निवडा.',
    'आपके पद को कानून से मिले अधिकार और अपेक्षित कर्तव्य, आसान शब्दों में. किसी और पद की जानकारी देखने के लिए वह पद चुनें.',
  ),
  position: T('Post', 'पद', 'पद'),
  yours: T('(your office)', '(तुमचे कार्यालय)', '(आपका कार्यालय)'),
  myPost: T('My post', 'माझे पद', 'मेरा पद'),
  thisPost: T('This post', 'हे पद', 'यह पद'),
  party: T('Party and the law', 'पक्ष व कायदा', 'पार्टी और कानून'),
  docsFor: T('Guides for this post', 'या पदासाठी माहिती', 'इस पद के लिए जानकारी'),
  law: T('Law', 'कायदा', 'कानून'),
  find: T('Search in this guide…', 'या माहितीत शोधा…', 'इस जानकारी में खोजें…'),
  clear: T('Clear', 'पुसा', 'मिटाएँ'),
  found: T('{n} places found', '{n} ठिकाणी सापडले', '{n} जगह मिला'),
  notFound: T('Not found in this guide. Try another word.', 'या माहितीत सापडले नाही. दुसरा शब्द वापरून पाहा.', 'इस जानकारी में नहीं मिला. दूसरा शब्द आज़माएँ.'),
  openAll: T('Open all', 'सर्व उघडा', 'सभी खोलें'),
  closeAll: T('Close all', 'सर्व बंद करा', 'सभी बंद करें'),
  points: T('{n} points', '{n} मुद्दे', '{n} बिंदु'),
  wa: T('Share on WhatsApp', 'WhatsApp वर पाठवा', 'WhatsApp पर भेजें'),
  print: T('Print', 'छापा', 'प्रिंट करें'),
  sources: T('Sources', 'स्रोत', 'स्रोत'),
  checked: T('Checked on', 'माहिती तपासल्याची तारीख', 'जानकारी जाँचने की तारीख'),
  textIn: T('Language of the guide', 'माहितीची भाषा', 'जानकारी की भाषा'),
  caution: T(
    'This is a plain-language guide, not legal advice. The Act, the rules and official government orders always prevail.',
    'ही सोप्या भाषेतील माहिती आहे, कायदेशीर सल्ला नाही. अधिनियम, नियम व शासनाचे अधिकृत आदेश हेच अंतिम मानावेत.',
    'यह आसान भाषा में जानकारी है, कानूनी सलाह नहीं. अधिनियम, नियम और सरकार के आधिकारिक आदेश ही अंतिम माने जाएँ.',
  ),
  noPost: T(
    'The guide for {post} is being prepared. It will appear here with an update of the app. Meanwhile, open "Party and the law" or pick another post.',
    '{post} या पदाची माहिती तयार होत आहे. ॲपच्या अपडेटसोबत ती इथे दिसेल. तोपर्यंत "पक्ष व कायदा" उघडा किंवा दुसरे पद निवडा.',
    '{post} पद की जानकारी तैयार हो रही है. ऐप के अपडेट के साथ यह यहाँ दिखेगी. तब तक "पार्टी और कानून" खोलें या कोई और पद चुनें.',
  ),
  noPostOnly: T(
    'The guide for {post} is being prepared. It will appear here with an update of the app. Meanwhile, pick another post.',
    '{post} या पदाची माहिती तयार होत आहे. ॲपच्या अपडेटसोबत ती इथे दिसेल. तोपर्यंत दुसरे पद निवडा.',
    '{post} पद की जानकारी तैयार हो रही है. ऐप के अपडेट के साथ यह यहाँ दिखेगी. तब तक कोई और पद चुनें.',
  ),
  noParty: T(
    'What the party and the law ask of a {post} is being prepared. It will appear here with an update of the app.',
    '{post} यांच्याकडून पक्ष व कायदा काय अपेक्षा करतो, याची माहिती तयार होत आहे. ॲपच्या अपडेटसोबत ती इथे दिसेल.',
    '{post} से पार्टी और कानून क्या अपेक्षा करते हैं, इसकी जानकारी तैयार हो रही है. ऐप के अपडेट के साथ यह यहाँ दिखेगी.',
  ),
  seeParty: T('Open Party and the law', '"पक्ष व कायदा" उघडा', '"पार्टी और कानून" खोलें'),
  backMine: T('Show my post', 'माझे पद दाखवा', 'मेरा पद दिखाएँ'),
};

type Tab = 'post' | 'party';
/** Name of a post, also for one added to the app later that this screen has no name for yet. */
const levelName = (k: string, L: Lang) => LEVEL_W[k as Level]?.[L] ?? k.replace(/_/g, ' ');
const isLevel = (v: unknown): v is Level => LEVELS.includes(String(v));

/** Shows the words of the search in yellow. */
function Marked({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return <>{text}</>;
  const low = text.toLowerCase();
  const hits: [number, number][] = [];
  for (const w of words) for (let i = low.indexOf(w); w && i >= 0; i = low.indexOf(w, i + w.length)) hits.push([i, i + w.length]);
  if (!hits.length) return <>{text}</>;
  hits.sort((a, b) => a[0] - b[0]);
  const out: ReactNode[] = [];
  let at = 0;
  for (const [a, b] of hits) {
    if (a < at) continue;
    if (a > at) out.push(text.slice(at, a));
    out.push(<mark key={a} className="rounded bg-yellow-200 px-0.5 text-inherit">{text.slice(a, b)}</mark>);
    at = b;
  }
  out.push(text.slice(at));
  return <>{out}</>;
}

function sectionText(d: RightsDoc, i: number, L: Lang) {
  const s = d.sections[i];
  return [`*${d.title[L]}: ${s.heading[L]}*`, ...s.points.map((p) => `• ${p[L]}`), '', `_${W.law[L]}: ${d.law[L]}_`, W.caution[L]].join('\n');
}

export function RightsPage() {
  const { office } = useOffice();
  const { lang } = useSession();
  const brand = useBrand();
  const lib = useLibrary();
  const [sp, setSp] = useSearchParams();
  const UL = uiLang(lang);
  const [L, setL] = useState<Lang>(UL);
  const own: Level = isLevel(office.level) ? office.level : 'other';
  const level: Level = isLevel(sp.get('level')) ? (sp.get('level') as Level) : own;
  const tab: Tab = sp.get('tab') === 'party' ? 'party' : 'post';
  const set = (k: string, v: string | null) => { const n = new URLSearchParams(sp); if (v) n.set(k, v); else n.delete(k); n.delete('doc'); setSp(n, { replace: true }); };

  const postDocs = lib.rights.filter((d) => d.kind !== 'party' && d.levels.includes(level));
  const partyDocs = lib.rights.filter((d) => d.kind === 'party' && d.levels.includes(level));
  const docs = tab === 'party' ? partyDocs : postDocs;
  const doc = docs.find((d) => d.id === sp.get('doc')) ?? docs[0];
  const post = levelName(level, UL);

  function printDoc(d: RightsDoc) {
    printContent(
      <div className="sheet" style={{ fontFamily: 'var(--font-sans)', fontSize: '10.5pt', lineHeight: 1.5 }}>
        <ReportHeader office={brand.office} title={d.title[L]} sub={`${W.law[L]}: ${d.law[L]}`} />
        {d.sections.map((s, i) => (
          <div key={i} style={{ breakInside: 'avoid', marginBottom: 10 }}>
            <div style={{ fontWeight: 700, margin: '8px 0 2px' }}>{i + 1}. {s.heading[L]}</div>
            <ul style={{ margin: '0 0 0 18px', listStyle: 'disc' }}>{s.points.map((p, j) => <li key={j} style={{ padding: '1px 0' }}>{p[L]}</li>)}</ul>
          </div>
        ))}
        <div style={{ marginTop: 14, fontSize: '9pt', color: '#444' }}>
          <b>{W.sources[L]}:</b> {d.sources.map((s) => `${s.label} (${s.url})`).join('; ')}<br />
          {W.checked[L]}: {formatDate(d.checkedOn, L)}
        </div>
        <p style={{ fontSize: '9pt', color: '#666', marginTop: 8 }}>{W.caution[L]}</p>
      </div>,
    );
  }

  return (
    <div>
      <PageHeader icon={<Scale size={22} />} title={W.title[UL]} subtitle={W.sub[UL]}
        actions={doc ? <button className="btn-outline" onClick={() => printDoc(doc)}><Printer size={16} /> {W.print[UL]}</button> : undefined} />
      <div className="mb-3 flex flex-wrap items-end gap-2">
        <label className="min-w-0 flex-1 basis-56 sm:max-w-xs">
          <span className="label">{W.position[UL]}</span>
          <select className="input" value={level} onChange={(e) => set('level', e.target.value === own ? null : e.target.value)}>
            {(LEVELS as Level[]).map((k) => <option key={k} value={k}>{levelName(k, UL)}{k === own ? ` ${W.yours[UL]}` : ''}</option>)}
          </select>
        </label>
        {level !== own && <button className="btn-ghost btn-sm" onClick={() => set('level', null)}>{W.backMine[UL]}</button>}
      </div>
      <Tabs value={tab} onChange={(t) => set('tab', t === 'party' ? 'party' : null)} items={[
        { k: 'post', l: <><BookOpenText size={15} /> {level === own ? W.myPost[UL] : W.thisPost[UL]}</>, n: postDocs.length },
        { k: 'party', l: <><Users size={15} /> {W.party[UL]}</>, n: partyDocs.length },
      ]} />
      {docs.length > 1 && (
        <div className="mb-3">
          <div className="label">{W.docsFor[UL]}</div>
          <div className="flex flex-wrap gap-1.5">
            {docs.map((d) => (
              <button key={d.id} className={`chip cursor-pointer whitespace-normal text-left ${d.id === doc?.id ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}
                onClick={() => { const n = new URLSearchParams(sp); n.set('doc', d.id); setSp(n, { replace: true }); }}>{d.title[L]}</button>
            ))}
          </div>
        </div>
      )}
      {!doc ? (
        <Empty icon={<Scale size={22} />} action={tab === 'post' && partyDocs.length ? <button className="btn-outline" onClick={() => set('tab', 'party')}><Users size={16} /> {W.seeParty[UL]}</button> : undefined}>
          {(tab === 'party' ? W.noParty : partyDocs.length ? W.noPost : W.noPostOnly)[UL].replace('{post}', post)}
        </Empty>
      ) : <DocView key={doc.id} doc={doc} L={L} UL={UL} setL={setL} />}
      <div className="mt-4"><Note tone="warn">{W.caution[UL]}</Note></div>
      <NotGovernment sources />
    </div>
  );
}

function DocView({ doc, L, UL, setL }: { doc: RightsDoc; L: Lang; UL: Lang; setL: (l: Lang) => void }) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Set<number>>(() => new Set([0]));
  const sq = searchKey(q);
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  // Search: keys made once per document and language.
  const keys = useMemo(() => doc.sections.map((s) => ({ head: searchKey([s.heading.en, s.heading.mr, s.heading.hi].join(' ')), points: s.points.map((p) => searchKey([p.en, p.mr, p.hi].join(' '))) })), [doc]);
  const shown = doc.sections.map((s, i) => {
    if (!sq) return { i, points: s.points.map((_, j) => j) };
    if (hasAll(keys[i].head, sq)) return { i, points: s.points.map((_, j) => j) };
    return { i, points: s.points.map((_, j) => j).filter((j) => hasAll(keys[i].points[j], sq)) };
  }).filter((x) => !sq || x.points.length);
  const hits = sq ? shown.reduce((a, x) => a + x.points.length, 0) : 0;
  const allOpen = shown.every((x) => open.has(x.i));
  const toggle = (i: number) => setOpen((o) => { const n = new Set(o); if (n.has(i)) n.delete(i); else n.add(i); return n; });

  return (
    <div className="card p-3 sm:p-5">
      <h2 className="text-lg font-semibold leading-snug text-slate-900">{doc.title[L]}</h2>
      <p className="mt-1 text-sm text-slate-600"><span className="font-medium text-slate-700">{W.law[L]}:</span> {doc.law[L]}</p>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        <div className="relative min-w-0 flex-1 basis-56 sm:max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input pl-9 pr-10" type="text" enterKeyHint="search" data-lib-search placeholder={W.find[UL]} value={q} onChange={(e) => setQ(e.target.value)} aria-label={W.find[UL]} />
          {q && <button className="btn-ghost absolute right-0.5 top-1/2 h-9 w-9 -translate-y-1/2 p-0" onClick={() => setQ('')} aria-label={W.clear[UL]}><X size={16} /></button>}
        </div>
        {!sq && doc.sections.length > 1 && (
          <button className="btn-ghost btn-sm" onClick={() => setOpen(allOpen ? new Set() : new Set(doc.sections.map((_, i) => i)))}>
            {allOpen ? <ChevronsDownUp size={15} /> : <ChevronsUpDown size={15} />} {allOpen ? W.closeAll[UL] : W.openAll[UL]}
          </button>
        )}
        {sq && <span className="text-xs text-slate-500">{hits ? W.found[UL].replace('{n}', String(hits)) : ''}</span>}
        <span className="ml-auto" title={W.textIn[UL]}><Segmented size="sm" value={L} onChange={setL} items={[{ k: 'mr', l: 'मराठी' }, { k: 'hi', l: 'हिंदी' }, { k: 'en', l: 'EN' }]} /></span>
      </div>
      {sq && !hits && <p className="py-6 text-center text-sm text-slate-500">{W.notFound[UL]}</p>}
      <div className="mt-3 space-y-2">
        {shown.map(({ i, points }) => {
          const s = doc.sections[i];
          const on = !!sq || open.has(i);
          return (
            <section key={i} className="overflow-hidden rounded-xl border border-slate-200">
              <button type="button" className={`flex w-full items-center gap-2 px-3 py-2.5 text-left pointer-coarse:min-h-12 ${on ? 'bg-brand-50/60' : 'bg-white hover:bg-slate-50'}`} onClick={() => toggle(i)} aria-expanded={on}>
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800">{i + 1}</span>
                <span className="min-w-0 flex-1 font-medium leading-snug text-slate-900"><Marked text={s.heading[L]} words={words} /></span>
                <span className="shrink-0 text-xs text-slate-400">{W.points[UL].replace('{n}', String(s.points.length))}</span>
                <ChevronDown size={18} className={`shrink-0 text-slate-400 transition ${on ? 'rotate-180' : ''}`} />
              </button>
              {on && (
                <div className="border-t border-slate-100 px-3 pb-3 pt-2">
                  <ul className="space-y-1.5">
                    {points.map((j) => (
                      <li key={j} className="flex gap-2 text-sm leading-relaxed text-slate-700">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                        <span className="min-w-0"><Marked text={s.points[j][L]} words={words} /></span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <a className="btn-wa btn-sm" href={waLink('', sectionText(doc, i, L))} target="_blank" rel="noreferrer"><Send size={14} /> {W.wa[UL]}</a>
                    <SpeakButton text={[s.heading[L], ...s.points.map((p) => p[L])].join('. ')} lang={L} className="btn-ghost btn-sm" />
                  </div>
                </div>
              )}
            </section>
          );
        })}
      </div>
      <div className="mt-5 border-t border-slate-100 pt-3 text-sm">
        <div className="font-medium text-slate-700">{W.sources[UL]}</div>
        <ul className="mt-1 space-y-0.5">
          {doc.sources.map((s, i) => (
            <li key={i}><a className="inline-flex min-h-9 items-center gap-1.5 break-all text-brand-700 hover:underline" href={s.url} target="_blank" rel="noreferrer" data-no-viewer><ExternalLink size={13} className="shrink-0" /> {s.label}</a></li>
          ))}
        </ul>
        <div className="mt-2 text-xs text-slate-400">{W.checked[UL]}: {formatDate(doc.checkedOn, UL)}</div>
      </div>
    </div>
  );
}
