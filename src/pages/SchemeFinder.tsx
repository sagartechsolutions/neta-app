// "Which scheme can this work come under?" (Owned by the scheme finder feature.)
// The answer comes from rules over the bundled lists (shared/library/finder.ts): instant, and it works without internet.
// AI is an extra the person may tap; its answer is shown apart and marked to be checked.
import { useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  BookOpenCheck, Check, ChevronDown, ChevronRight, Copy, ExternalLink, FileText, Lightbulb, Loader2, MapPin, Search, Send, Sparkles, X,
} from 'lucide-react';
import { Note, Segmented, Spinner, toast } from '../components/ui';
import { NotGovernment } from '../components/NotGovernment';
import { ReportAnswer } from '../components/ReportAnswer';
import { MicButton } from '../components/Voice';
import { api, ApiError } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useLibrary } from '../lib/library';
import { formatDate, todayIso, waLink } from '../lib/format';
import { fyOf } from '../projects/stages';
import { prefillLetter, uiLang } from '../projects/common';
import { T, type AreaType, type Community, type FundScheme, type L3, type Lang, type Level, type WorkGroup, type WorkType } from '../../shared/library/types';
import { WORK_GROUPS, WORK_TYPES, WORK_TYPE } from '../../shared/library/workTypes';
import { schemeText, type Scheme } from '../../shared/library/citizenSchemes';
import {
  COMMUNITY_NAMES, FINDER_CAUTION, LEVEL_NAMES, areaOfLevel, findSchemes, fundShareText, shortWorkName, type FinderInput, type FundHit,
} from '../../shared/library/finder';

// ---------------------------------------------------------------------------------------------------------------------
// Words on the screen
// ---------------------------------------------------------------------------------------------------------------------

const W = {
  title: T('Which scheme can this work come under?', 'हे काम कोणत्या योजनेतून होईल?', 'यह काम किस योजना से हो सकता है?'),
  help: T(
    'Type or say the work. You will see which funds and schemes it can come under, your own fund first.',
    'काम लिहा किंवा बोला. ते कोणत्या निधीतून व योजनेतून होऊ शकते ते दिसेल, आधी तुमचा स्वतःचा निधी.',
    'काम लिखें या बोलें. यह किस निधि या योजना से हो सकता है, यह दिखेगा. सबसे पहले आपकी अपनी निधि.',
  ),
  box: T('What work is needed?', 'कोणते काम हवे आहे?', 'कौन सा काम चाहिए?'),
  placeholder: T('e.g. cement road in the village, open gym, crematorium shed', 'उदा. गावात सिमेंट रस्ता, ओपन जिम, स्मशानभूमी शेड', 'जैसे: गाँव में सीमेंट सड़क, ओपन जिम, श्मशान शेड'),
  find: T('Find', 'शोधा', 'खोजें'),
  clear: T('Clear', 'पुसा', 'मिटाएँ'),
  examples: T('Try:', 'उदाहरणे:', 'उदाहरण:'),
  where: T('Where', 'कुठे', 'कहाँ'),
  village: T('Village', 'गाव', 'गाँव'),
  city: T('Town / city', 'शहर', 'शहर'),
  both: T('Both', 'दोन्ही', 'दोनों'),
  locality: T('Locality', 'वस्ती', 'बस्ती'),
  notChosen: T('Not chosen (all)', 'निवडलेली नाही (सर्व)', 'नहीं चुनी (सभी)'),
  fromWords: T('read from your words', 'तुमच्या शब्दांवरून', 'आपके शब्दों से'),
  pick: T('Or pick the kind of work', 'किंवा कामाचा प्रकार निवडा', 'या काम का प्रकार चुनें'),
  pickHelp: T('Tap a group, then the work.', 'आधी गट निवडा, मग काम.', 'पहले समूह चुनें, फिर काम.'),
  understood: T('We understood:', 'आम्हाला समजले:', 'हमने समझा:'),
  remove: T('Remove', 'काढा', 'हटाएँ'),
  details: T('Details and steps', 'सविस्तर माहिती व पायऱ्या', 'पूरी जानकारी और चरण'),
  dept: T('Department', 'विभाग', 'विभाग'),
  rec: T('Who recommends', 'शिफारस कोण करते', 'सिफारिश कौन करता है'),
  ok: T('Who approves', 'मंजुरी कोण देते', 'मंजूरी कौन देता है'),
  limit: T('Limit', 'मर्यादा', 'सीमा'),
  notFor: T('Cannot be used for', 'यासाठी वापरता येत नाही', 'इसके लिए उपयोग नहीं हो सकता'),
  steps: T('Steps', 'पायऱ्या', 'चरण'),
  papers: T('Papers needed', 'लागणारी कागदपत्रे', 'ज़रूरी कागज़ात'),
  source: T('Official source', 'अधिकृत माहिती', 'आधिकारिक जानकारी'),
  checked: T('Checked on', 'माहिती तपासली', 'जानकारी जाँची गई'),
  wa: T('Share on WhatsApp', 'WhatsApp वर पाठवा', 'WhatsApp पर भेजें'),
  copy: T('Copy', 'कॉपी करा', 'कॉपी करें'),
  copied: T('Copied', 'कॉपी झाले', 'कॉपी हो गया'),
  copyFail: T('Could not copy on this phone', 'या फोनवर कॉपी करता आले नाही', 'इस फोन पर कॉपी नहीं हो सका'),
  letter: T('Write the letter', 'पत्र तयार करा', 'पत्र बनाएँ'),
  citizen: T('Schemes for a person or family', 'व्यक्ती किंवा कुटुंबासाठी योजना', 'व्यक्ति या परिवार के लिए योजनाएँ'),
  apply: T('Where to apply', 'अर्ज कुठे करावा', 'आवेदन कहाँ करें'),
  guide: T('Scheme guide', 'योजना मार्गदर्शक', 'योजना मार्गदर्शिका'),
  general: T(
    'We could not recognise the exact work. Here are the usual routes for your office. Pick the kind of work above, or ask AI.',
    'नेमके काम ओळखता आले नाही. तुमच्या कार्यालयासाठी नेहमीचे मार्ग खाली दिले आहेत. वर कामाचा प्रकार निवडा किंवा AI ला विचारा.',
    'ठीक-ठीक काम पहचाना नहीं जा सका. आपके कार्यालय के सामान्य रास्ते नीचे दिए हैं. ऊपर काम का प्रकार चुनें या AI से पूछें.',
  ),
  noMatch: T(
    'No fund in the list names this kind of work for this place and locality. Here are the usual routes for your office. Change the place or locality above, or ask AI.',
    'या ठिकाणासाठी व वस्तीसाठी या प्रकारचे काम यादीतील कोणत्याही निधीत नाही. तुमच्या कार्यालयासाठी नेहमीचे मार्ग खाली दिले आहेत. वर ठिकाण किंवा वस्ती बदला, किंवा AI ला विचारा.',
    'इस जगह और बस्ती के लिए यह काम सूची की किसी निधि में नहीं है. आपके कार्यालय के सामान्य रास्ते नीचे दिए हैं. ऊपर जगह या बस्ती बदलें, या AI से पूछें.',
  ),
  usual: T('Usual routes for your office', 'तुमच्या कार्यालयाचे नेहमीचे मार्ग', 'आपके कार्यालय के सामान्य रास्ते'),
  funds: T('Funds and schemes', 'निधी व योजना', 'निधि और योजनाएँ'),
  noFund: T(
    'No fund in the list allows this work for this place and locality. Choose "Both" for the place, change the locality, or ask AI.',
    'या ठिकाणासाठी व वस्तीसाठी हे काम करता येईल असा निधी यादीत नाही. "दोन्ही" निवडा, वस्ती बदला किंवा AI ला विचारा.',
    'इस जगह और बस्ती के लिए यह काम करने वाली कोई निधि सूची में नहीं है. "दोनों" चुनें, बस्ती बदलें या AI से पूछें.',
  ),
  emptyList: T(
    'The list of funds is not on this phone yet. Open this page again when the internet is on.',
    'निधींची यादी अजून या फोनवर आलेली नाही. इंटरनेट चालू असताना हे पान पुन्हा उघडा.',
    'निधियों की सूची अभी इस फोन पर नहीं आई है. इंटरनेट चालू होने पर यह पेज फिर खोलें.',
  ),
  more: (n: number) => T(`Show ${n} more`, `आणखी ${n} दाखवा`, `${n} और दिखाएँ`),
  ask: T('Ask AI', 'AI ला विचारा', 'AI से पूछें'),
  askHint: T('AI reads your words and picks from the same list. Uses one AI request.', 'AI तुमचे शब्द वाचून याच यादीतून निवडते. एक AI विनंती वापरली जाते.', 'AI आपके शब्द पढ़कर इसी सूची से चुनता है. एक AI अनुरोध लगता है.'),
  asking: T('Asking AI…', 'AI ला विचारत आहे…', 'AI से पूछ रहे हैं…'),
  aiHead: T('AI answer: check it before you use it', 'AI चे उत्तर: वापरण्यापूर्वी खात्री करा', 'AI का उत्तर: उपयोग से पहले जाँच लें'),
  aiNone: T('AI did not find a matching fund in the list.', 'AI ला यादीत जुळणारा निधी सापडला नाही.', 'AI को सूची में मिलती-जुलती निधि नहीं मिली.'),
  aiOff: T('AI is not available right now. The answer from the rules, above, still holds.', 'AI आत्ता उपलब्ध नाही. वर दिलेले नियमांवर आधारित उत्तर कायम आहे.', 'AI अभी उपलब्ध नहीं है. ऊपर दिया नियमों पर आधारित उत्तर मान्य है.'),
  aiLimit: T("Today's AI limit for this office is used up. Try again tomorrow.", 'या कार्यालयाची आजची AI मर्यादा संपली आहे. उद्या पुन्हा प्रयत्न करा.', 'इस कार्यालय की आज की AI सीमा समाप्त हो गई है. कल फिर कोशिश करें.'),
  aiNet: T('No internet right now. The answer above works without internet; ask AI when the internet is back.', 'आत्ता इंटरनेट नाही. वरचे उत्तर इंटरनेटशिवाय चालते; इंटरनेट आल्यावर AI ला विचारा.', 'अभी इंटरनेट नहीं है. ऊपर का उत्तर बिना इंटरनेट के चलता है; इंटरनेट आने पर AI से पूछें.'),
  aiLeft: (n: number) => T(`${n} AI requests left today`, `आज ${n} AI विनंत्या शिल्लक`, `आज ${n} AI अनुरोध बाकी`),
  typeFirst: T('Type the work first', 'आधी काम लिहा', 'पहले काम लिखें'),
  start: T('Type the work above, or tap an example. The answer appears as you type.', 'वर काम लिहा किंवा उदाहरणावर टॅप करा. लिहिता लिहिताच उत्तर दिसेल.', 'ऊपर काम लिखें या किसी उदाहरण पर टैप करें. लिखते-लिखते उत्तर दिखेगा.'),
  named: T('You named it', 'तुम्ही नाव लिहिले', 'आपने नाम लिखा'),
};

const EXAMPLES: Record<Lang, string[]> = {
  mr: ['गावात सिमेंट रस्ता', 'ओपन जिम', 'स्मशानभूमी शेड', 'वॉर्डमध्ये गटार', 'पाण्याची टाकी', 'समाज मंदिर', 'विधवा पेन्शन'],
  hi: ['गाँव में सीमेंट सड़क', 'ओपन जिम', 'श्मशान घाट शेड', 'वार्ड में नाली', 'पानी की टंकी', 'स्ट्रीट लाइट', 'विधवा पेंशन'],
  en: ['Cement road in the village', 'Open gym', 'Crematorium shed', 'Gutter in the ward', 'Water tank', 'Street lights', 'Widow pension'],
};

const LOCALITIES: { k: Community; t: L3 }[] = [
  { k: 'general', t: T('General', 'सर्वसाधारण', 'सामान्य') },
  { k: 'sc', t: T('SC vasti', 'अनुसूचित जाती वस्ती', 'अनुसूचित जाति बस्ती') },
  { k: 'st', t: T('Tribal pada', 'आदिवासी पाडा', 'आदिवासी पाड़ा') },
  { k: 'vjnt', t: T('Tanda', 'तांडा', 'तांडा') },
  { k: 'minority', t: T('Minority area', 'अल्पसंख्याक बहुल', 'अल्पसंख्यक बहुल') },
];

const KIND_TAG: Record<FundScheme['kind'], { t: L3; c: string }> = {
  own_fund: { t: T("Representative's fund", 'लोकप्रतिनिधी निधी', 'जनप्रतिनिधि निधि'), c: 'bg-violet-50 text-violet-700 ring-violet-200' },
  district_plan: { t: T('District plan', 'जिल्हा नियोजन', 'जिला योजना'), c: 'bg-sky-50 text-sky-700 ring-sky-200' },
  local_body_fund: { t: T('Local body fund', 'स्थानिक संस्थेचा निधी', 'स्थानीय निकाय निधि'), c: 'bg-teal-50 text-teal-700 ring-teal-200' },
  state_scheme: { t: T('State scheme', 'राज्य योजना', 'राज्य योजना'), c: 'bg-orange-50 text-orange-700 ring-orange-200' },
  central_scheme: { t: T('Central scheme', 'केंद्र योजना', 'केंद्रीय योजना'), c: 'bg-indigo-50 text-indigo-700 ring-indigo-200' },
};

function tagOf(h: FundHit): { t: L3; c: string } {
  if (h.own) return { t: T('Your own fund', 'तुमचा स्वतःचा निधी', 'आपकी अपनी निधि'), c: 'bg-emerald-50 text-emerald-700 ring-emerald-200' };
  const n = h.via ? LEVEL_NAMES[h.via] : undefined;
  if (n) return { t: T(`Through your ${n.en}`, `${n.mr} यांच्यामार्फत`, `${n.hi} के माध्यम से`), c: KIND_TAG.own_fund.c };
  return KIND_TAG[h.fund.kind] ?? KIND_TAG.state_scheme;
}

const chip = 'inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-sm font-medium transition active:scale-[0.98]';
const chipOff = 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50';
const chipOn = 'border-brand-600 bg-brand-600 text-white shadow-sm';
const chipWords = 'border-brand-300 bg-brand-50 text-brand-800 ring-1 ring-brand-200';

type AiAnswer = { picks: { id: string; why: string }[]; advice: string; left?: number };

// ---------------------------------------------------------------------------------------------------------------------
// The page
// ---------------------------------------------------------------------------------------------------------------------

export function SchemeFinderPage() {
  const { base, office, mayRes } = useOffice();
  const { lang } = useSession();
  const lib = useLibrary();
  const nav = useNavigate();
  const [sp, setSp] = useSearchParams();
  // The page follows the app's language; the person may switch it here (handy for sharing in Marathi from an English app).
  const [chosenL, setL] = useState<Lang | null>(null);
  const L: Lang = chosenL ?? uiLang(lang);

  // Everything the person chose lives in the address, so a search can be shared and comes back with the back button.
  const level = (LEVEL_NAMES[office.level as Level] ? office.level : undefined) as Level | undefined;
  const [text, setText] = useState(() => sp.get('q') ?? '');
  const picked = useMemo(() => (sp.get('w') ?? '').split(',').filter((id) => WORK_TYPE[id]), [sp]);
  const skipped = useMemo(() => (sp.get('x') ?? '').split(',').filter((id) => WORK_TYPE[id]), [sp]);
  const place = sp.get('a'); // 'rural' | 'urban' | 'any' | null (not chosen)
  const comm = LOCALITIES.some((l) => l.k === sp.get('c')) ? (sp.get('c') as Community) : undefined;
  const setParams = (patch: Record<string, string | null>) => {
    const next = new URLSearchParams(sp);
    for (const [k, v] of Object.entries(patch)) { if (v) next.set(k, v); else next.delete(k); }
    setSp(next, { replace: true });
  };
  // Typing updates the address too, without filling the back history with every letter.
  useEffect(() => {
    const t = setTimeout(() => { if ((sp.get('q') ?? '') !== text.trim()) setParams({ q: text.trim() || null }); }, 350);
    return () => clearTimeout(t);
  }, [text]); // eslint-disable-line react-hooks/exhaustive-deps

  const typed = useDeferredValue(text);
  const input: FinderInput = useMemo(() => ({
    text: typed, level, lang: L, works: picked, skip: skipped,
    ...(place === 'rural' || place === 'urban' ? { area: place as AreaType } : place === 'any' ? { anyArea: true } : {}),
    ...(comm ? { community: comm } : {}),
  }), [typed, level, L, picked, skipped, place, comm]);
  const asked = !!(typed.trim() || picked.length || comm);
  const res = useMemo(() => findSchemes(input, { funds: lib.funds, schemes: lib.schemes }), [input, lib.funds, lib.schemes]);

  // The place shown as chosen: the person's choice, else what the words or the office level say.
  const shownPlace = place === 'rural' || place === 'urban' || place === 'any' ? place : res.used?.area ?? (asked ? 'any' : areaOfLevel(level) ?? 'any');
  const placeFromWords = !place && !!res.detected?.area;

  // Requests the rules did not understand are kept (without your name) so the word lists can improve.
  const sentMiss = useRef(new Set<string>());
  function find() {
    const q = text.trim();
    setParams({ q: q || null });
    if (!q) { toast(W.typeFirst[L], 'error'); return; }
    const r = findSchemes({ ...input, text: q }, { funds: lib.funds, schemes: lib.schemes });
    if (r.general && !sentMiss.current.has(q)) {
      sentMiss.current.add(q);
      api.post(`${base}/scheme-finder/miss`, { text: q.slice(0, 200), level, area: r.used?.area }).catch(() => {});
    }
    document.getElementById('finder-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  // Voice: the words heard are added after what was already typed.
  const voiceBase = useRef<string | null>(null);
  const onVoice = (heard: string, interim: boolean) => {
    if (voiceBase.current === null) voiceBase.current = text.trim();
    setText([voiceBase.current, heard.trim()].filter(Boolean).join(' '));
    if (!interim) voiceBase.current = null;
  };

  const toggleWork = (w: WorkType) => {
    if (picked.includes(w.id)) setParams({ w: picked.filter((x) => x !== w.id).join(',') || null });
    else setParams({ w: [...picked, w.id].join(','), x: skipped.filter((x) => x !== w.id).join(',') || null });
  };
  const removeWork = (w: WorkType) => {
    if (picked.includes(w.id)) setParams({ w: picked.filter((x) => x !== w.id).join(',') || null });
    else setParams({ x: [...skipped, w.id].join(',') });
  };

  // AI, only on tap
  const [ai, setAi] = useState<{ for: string; busy?: boolean; answer?: AiAnswer; error?: L3 } | null>(null);
  async function askAi() {
    const q = text.trim() || res.works.map((w) => shortWorkName(w, L)).join(', ');
    if (!q) { toast(W.typeFirst[L], 'error'); return; }
    setAi({ for: q, busy: true });
    try {
      const answer = await api.post<AiAnswer>(`${base}/scheme-finder/ask`, { text: q, level, area: res.used?.area, community: res.used?.community, lang: L });
      setAi({ for: q, answer });
    } catch (e) {
      // No network: the app's request helper says so with code 'offline' (status 0).
      const offline = (e instanceof ApiError && (e.code === 'offline' || e.status === 0)) || (typeof navigator !== 'undefined' && navigator.onLine === false);
      const err = offline ? W.aiNet : e instanceof ApiError && e.status === 429 ? W.aiLimit : W.aiOff;
      setAi({ for: q, error: err });
    }
  }
  const aiHits: FundHit[] = useMemo(() => {
    const byId = new Map(lib.funds.map((f) => [f.id, f]));
    return (ai?.answer?.picks ?? []).flatMap((p) => {
      const f = byId.get(p.id);
      if (!f) return [];
      const owners = f.ownFundOf ?? [];
      const own = !!level && owners.includes(level);
      const why = p.why ? [{ en: p.why, mr: p.why, hi: p.why }] : [];
      return [{ fund: f, score: 0, works: [], reasons: why, own, ...(!own && owners[0] ? { via: owners[0] } : {}) } as FundHit];
    });
  }, [ai, lib.funds, level]);

  // "Show more" holds for this search only
  const searchKey = [typed, picked.join(), skipped.join(), place, comm].join('|');
  const [allFor, setAllFor] = useState<string | null>(null);
  const showAll = allFor === searchKey;
  const setShowAll = () => setAllFor(searchKey);
  const funds = res.funds;
  const visible = showAll ? funds : funds.slice(0, 6);
  const workName = text.trim().length > 0 && text.trim().length <= 90 ? text.trim() : res.works[0] ? shortWorkName(res.works[0], L) : text.trim().slice(0, 90);
  const writable = mayRes('letters', 'write'); // writes a recommendation or request letter
  const writeLetter = (h: FundHit) => {
    const scheme = h.fund.short?.[L] || h.fund.name[L];
    // The recommendation letter (to the Collector) is for an MLA / MP fund of one's own; any other fund gets a request letter.
    const recommend = h.own && h.fund.kind === 'own_fund';
    prefillLetter({ work_name: workName, scheme, ...(recommend ? { financial_year: fyOf(todayIso()) } : {}) });
    nav(`${base}/letters/new?tpl=${recommend ? 'fund_recommend' : 'fund_demand'}&lang=${L}`);
  };

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex min-w-0 items-start gap-3">
          <div className="icon-badge mt-0.5 hidden h-11 w-11 sm:flex"><Lightbulb size={20} /></div>
          <div className="min-w-0">
            <h1 className="text-xl font-semibold leading-snug tracking-tight text-slate-900 sm:text-2xl">{W.title[L]}</h1>
            <p className="mt-1 text-sm leading-relaxed text-slate-500">{W.help[L]}</p>
          </div>
        </div>
        <div className="shrink-0 pt-1"><Segmented size="sm" value={L} onChange={setL} items={[{ k: 'mr', l: 'मराठी' }, { k: 'hi', l: 'हिंदी' }, { k: 'en', l: 'EN' }]} /></div>
      </div>

      {/* The box to type in, the examples and the two small choices */}
      <div className="card p-3 sm:p-4">
        <label htmlFor="finder-q" className="label">{W.box[L]}</label>
        <div className="relative">
          <textarea id="finder-q" rows={2} value={text} onChange={(e) => setText(e.target.value)} placeholder={W.placeholder[L]} maxLength={500}
            onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); find(); } }}
            className="input min-h-[76px] resize-none pr-[5.5rem] text-base leading-snug" enterKeyHint="search" />
          <div className="absolute bottom-2 right-2 flex items-center gap-1">
            {text && <button type="button" onClick={() => { setText(''); setParams({ q: null, w: null, x: null }); }} aria-label={W.clear[L]} title={W.clear[L]}
              className="flex h-10 w-10 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-600"><X size={18} /></button>}
            <MicButton lang={L} onText={onVoice} size={20} />
          </div>
        </div>
        <div className="mt-2 flex gap-2">
          <button type="button" className="btn-primary min-h-11 flex-1 text-base sm:flex-none sm:px-8" onClick={find}><Search size={18} /> {W.find[L]}</button>
        </div>
        {!text.trim() && (
          <div className="mt-3">
            <div className="mb-1.5 text-xs font-medium text-slate-500">{W.examples[L]}</div>
            <div className="no-scrollbar -mx-3 flex gap-2 overflow-x-auto px-3 pb-1 sm:mx-0 sm:flex-wrap sm:px-0">
              {EXAMPLES[L].map((x) => (
                <button key={x} type="button" className={`${chip} ${chipOff}`} onClick={() => { setText(x); setParams({ q: x, x: null }); }}>{x}</button>
              ))}
            </div>
          </div>
        )}
        <div className="mt-3 space-y-2.5 border-t border-slate-100 pt-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <span className="w-14 shrink-0 text-xs font-medium text-slate-500">{W.where[L]}</span>
            <div className="flex gap-1.5">
              {([['rural', W.village], ['urban', W.city], ['any', W.both]] as [string, L3][]).map(([k, t]) => (
                <button key={k} type="button" aria-pressed={shownPlace === k}
                  className={`${chip} px-3 ${shownPlace === k ? (placeFromWords ? chipWords : chipOn) : chipOff}`}
                  onClick={() => setParams({ a: k })}>
                  {k !== 'any' && <MapPin size={14} />}{t[L]}
                </button>
              ))}
            </div>
            {placeFromWords && <span className="text-xs text-brand-700">({W.fromWords[L]})</span>}
          </div>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5">
            <label htmlFor="finder-c" className="w-14 shrink-0 text-xs font-medium text-slate-500">{W.locality[L]}</label>
            <select id="finder-c" value={comm ?? ''} onChange={(e) => setParams({ c: e.target.value || null })}
              className={`input min-h-10 w-auto min-w-0 flex-1 py-1.5 text-sm ${comm ? 'border-brand-500 font-medium text-brand-800' : ''}`}>
              <option value="">{res.detected?.community && !comm ? `${LOCALITIES.find((l) => l.k === res.detected?.community)?.t[L] ?? COMMUNITY_NAMES[res.detected.community][L]} (${W.fromWords[L]})` : W.notChosen[L]}</option>
              {LOCALITIES.map((l) => <option key={l.k} value={l.k}>{l.t[L]}</option>)}
            </select>
          </div>
        </div>
      </div>

      <WorkPicker L={L} picked={picked} onToggle={toggleWork} />

      <div id="finder-results" className="scroll-mt-20" />
      {lib.loading ? <Spinner /> : lib.funds.length === 0 ? (
        <div className="mt-4"><Note tone="warn">{W.emptyList[L]}</Note></div>
      ) : !asked ? (
        <p className="mt-5 px-1 text-center text-sm text-slate-500">{W.start[L]}</p>
      ) : (
        <div className="mt-4 space-y-3">
          {res.works.length > 0 && (
            <div className="card p-3">
              <div className="mb-2 text-sm font-medium text-slate-700">{W.understood[L]}</div>
              <div className="flex flex-wrap gap-2">
                {res.works.map((w) => (
                  <span key={w.id} className="inline-flex min-h-10 items-center gap-1 rounded-full bg-brand-50 pl-3.5 text-sm font-medium text-brand-800 ring-1 ring-brand-200">
                    {shortWorkName(w, L)}
                    <button type="button" onClick={() => removeWork(w)} aria-label={`${W.remove[L]}: ${shortWorkName(w, L)}`} title={W.remove[L]}
                      className="flex h-10 w-10 items-center justify-center rounded-full text-brand-500 hover:bg-brand-100 hover:text-brand-800"><X size={16} /></button>
                  </span>
                ))}
              </div>
              {(res.used?.area || (res.used?.community && res.used.community !== 'general')) && (
                <p className="mt-2 text-xs text-slate-500">
                  {[res.used?.area === 'rural' ? W.village[L] : res.used?.area === 'urban' ? W.city[L] : '', res.used?.community && res.used.community !== 'general' ? COMMUNITY_NAMES[res.used.community][L] : '']
                    .filter(Boolean).join(' · ')}
                </p>
              )}
            </div>
          )}

          {res.general && (
            <Note tone="warn">
              <p>{(res.noMatch ? W.noMatch : W.general)[L]}</p>
              <button type="button" className="btn-ai btn-sm mt-2 min-h-10" onClick={() => { askAi(); document.getElementById('finder-ai')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); }} disabled={!!ai?.busy}>
                <Sparkles size={14} /> {W.ask[L]}
              </button>
            </Note>
          )}

          {res.citizen.length > 0 && <CitizenList L={L} hits={res.citizen.map((c) => c.scheme)} onGuide={() => nav(`${base}/scheme-guide?q=${encodeURIComponent(res.citizen[0].scheme.name[L])}`)} />}

          {(funds.length > 0 || !res.citizen.length) && (
            <h2 className="px-1 pt-1 text-base font-semibold text-slate-900">{res.general ? W.usual[L] : W.funds[L]} {funds.length > 0 && <span className="text-sm font-normal text-slate-500">({funds.length})</span>}</h2>
          )}
          {funds.length === 0 && !res.citizen.length && <Note tone="warn">{W.noFund[L]}</Note>}
          {visible.map((h) => <FundCard key={h.fund.id} hit={h} L={L} work={workName} onLetter={writable ? () => writeLetter(h) : undefined} />)}
          {funds.length > visible.length && (
            <button type="button" className="btn-outline min-h-11 w-full" onClick={setShowAll}><ChevronDown size={16} /> {W.more(funds.length - visible.length)[L]}</button>
          )}

          {/* AI: only when the person taps */}
          <div id="finder-ai" className="card scroll-mt-20 p-3">
            <div className="flex flex-wrap items-center gap-3">
              <button type="button" className="btn-ai min-h-11" onClick={askAi} disabled={!!ai?.busy}>
                {ai?.busy ? <Loader2 size={16} className="animate-spin" /> : <Sparkles size={16} />} {ai?.busy ? W.asking[L] : W.ask[L]}
              </button>
              <p className="min-w-0 flex-1 text-xs text-slate-500">{W.askHint[L]}</p>
            </div>
            {ai?.error && <div className="mt-3"><Note tone="warn">{ai.error[L]}</Note></div>}
            {ai?.answer && (
              <div className="mt-3 space-y-3">
                <div className="rounded-xl border border-violet-200 bg-violet-50/60 p-3">
                  <div className="mb-1 flex items-center gap-1.5 text-sm font-semibold text-violet-900"><Sparkles size={15} /> {W.aiHead[L]}</div>
                  <p className="text-xs text-violet-700">“{ai.for}”</p>
                  {ai.answer.advice && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-800">{ai.answer.advice}</p>}
                  {!aiHits.length && <p className="mt-2 text-sm text-slate-600">{W.aiNone[L]}</p>}
                  <div className="mt-1"><ReportAnswer className="btn-ghost btn-sm -ml-2 text-slate-500" text={[ai.answer.advice, ...aiHits.map((h) => h.fund.name[L])].filter(Boolean).join('\n') || ai.for} /></div>
                  {typeof ai.answer.left === 'number' && <p className="mt-2 text-xs text-slate-500">{W.aiLeft(ai.answer.left)[L]}</p>}
                </div>
                {aiHits.map((h) => <FundCard key={'ai-' + h.fund.id} hit={h} L={L} work={workName} ai onLetter={writable ? () => writeLetter(h) : undefined} />)}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="mt-4 mb-2"><Note tone="warn">{FINDER_CAUTION[L]}</Note><NotGovernment sources /></div>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Pick the kind of work by hand
// ---------------------------------------------------------------------------------------------------------------------

function WorkPicker({ L, picked, onToggle }: { L: Lang; picked: string[]; onToggle: (w: WorkType) => void }) {
  const [open, setOpen] = useState(picked.length > 0);
  const [group, setGroup] = useState<WorkGroup | null>(picked.length ? WORK_TYPE[picked[0]]?.group ?? null : null);
  const list = WORK_TYPES.filter((w) => w.group === group);
  return (
    <div className="card mt-3">
      <button type="button" className="flex min-h-12 w-full items-center justify-between gap-2 px-3 py-2 text-left sm:px-4" onClick={() => setOpen(!open)} aria-expanded={open}>
        <span className="text-sm font-medium text-slate-800">{W.pick[L]}{picked.length > 0 && <span className="ml-2 rounded-full bg-brand-600 px-2 py-0.5 text-xs text-white">{picked.length}</span>}</span>
        <ChevronDown size={18} className={`shrink-0 text-slate-400 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="border-t border-slate-100 px-3 pb-3 pt-2 sm:px-4">
          <p className="mb-2 text-xs text-slate-500">{W.pickHelp[L]}</p>
          <div className="flex flex-wrap gap-2">
            {WORK_GROUPS.map((g) => {
              const n = picked.filter((id) => WORK_TYPE[id]?.group === g.k).length;
              return (
                <button key={g.k} type="button" aria-pressed={group === g.k} className={`${chip} ${group === g.k ? 'border-slate-800 bg-slate-800 text-white' : chipOff}`} onClick={() => setGroup(group === g.k ? null : g.k)}>
                  {g.t[L]}{n > 0 && <span className={`rounded-full px-1.5 text-xs ${group === g.k ? 'bg-white/20' : 'bg-brand-100 text-brand-800'}`}>{n}</span>}
                </button>
              );
            })}
          </div>
          {group && (
            <div className="mt-3 rounded-xl bg-slate-50 p-2">
              <div className="flex flex-wrap gap-2">
                {list.map((w) => (
                  <button key={w.id} type="button" aria-pressed={picked.includes(w.id)} className={`${chip} h-auto min-h-10 max-w-full whitespace-normal py-1.5 text-left ${picked.includes(w.id) ? chipOn : chipOff}`} onClick={() => onToggle(w)}>
                    {picked.includes(w.id) && <Check size={14} className="shrink-0" />}{w.name[L]}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// One fund: collapsed it says what it is and why it fits; opened it says how
// ---------------------------------------------------------------------------------------------------------------------

function FundCard({ hit, L, work, ai, onLetter }: { hit: FundHit; L: Lang; work: string; ai?: boolean; onLetter?: () => void }) {
  const [open, setOpen] = useState(false);
  const [ticks, setTicks] = useState<Set<number>>(new Set());
  const f = hit.fund;
  const tag = tagOf(hit);
  const share = () => fundShareText(f, L, { work });
  async function copy() {
    try { await navigator.clipboard.writeText(share()); toast(W.copied[L]); } catch { toast(W.copyFail[L], 'error'); }
  }
  const name = f.name?.[L] ?? f.name?.en ?? '';
  const short = f.short?.[L] && !name.includes(f.short[L]) ? f.short[L] : '';
  return (
    <div className={`card overflow-hidden ${hit.own ? 'ring-1 ring-emerald-200' : ''}`}>
      <button type="button" className="block w-full p-3 text-left sm:p-4" onClick={() => setOpen(!open)} aria-expanded={open}>
        <div className="mb-1.5 flex flex-wrap items-center gap-1.5">
          <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${tag.c}`}>{tag.t[L]}</span>
          {hit.own && f.kind !== 'own_fund' && <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ${KIND_TAG[f.kind].c}`}>{KIND_TAG[f.kind].t[L]}</span>}
          {hit.named && <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">{W.named[L]}</span>}
          {ai && <span className="inline-flex items-center gap-1 rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-800"><Sparkles size={11} /> AI</span>}
        </div>
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h3 className="font-semibold leading-snug text-slate-900">{name}{short && <span className="font-normal text-slate-500"> ({short})</span>}</h3>
            <p className="mt-0.5 line-clamp-2 text-sm text-slate-600">{f.about?.[L]}</p>
          </div>
          <ChevronRight size={18} className={`mt-0.5 shrink-0 text-slate-400 transition ${open ? 'rotate-90' : ''}`} />
        </div>
        {hit.reasons.length > 0 && (
          <ul className="mt-2 space-y-1">
            {hit.reasons.slice(0, open ? 8 : 3).map((r, i) => (
              <li key={i} className={`flex gap-1.5 text-[13px] leading-snug ${/^(Only for|Ask your)/.test(r.en) ? 'text-amber-800' : 'text-slate-700'}`}>
                <Check size={14} className={`mt-0.5 shrink-0 ${/^(Only for|Ask your)/.test(r.en) ? 'text-amber-600' : 'text-emerald-600'}`} />{r[L]}
              </li>
            ))}
          </ul>
        )}
        {!open && <span className="mt-2 inline-block text-xs font-medium text-brand-700">{W.details[L]}</span>}
      </button>
      {open && (
        <div className="space-y-3 border-t border-slate-100 bg-slate-50/50 p-3 text-sm sm:p-4">
          <dl className="grid gap-2 sm:grid-cols-2">
            {f.whoRecommends?.[L] && <Row k={W.rec[L]} v={f.whoRecommends[L]} />}
            {f.sanctionedBy?.[L] && <Row k={W.ok[L]} v={f.sanctionedBy[L]} />}
            {f.department?.[L] && <Row k={W.dept[L]} v={f.department[L]} />}
            {f.limit?.[L] && <Row k={W.limit[L]} v={f.limit[L]} />}
            {f.notFor?.[L] && <Row k={W.notFor[L]} v={f.notFor[L]} warn />}
          </dl>
          {f.steps?.length > 0 && (
            <div>
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{W.steps[L]}</div>
              <ol className="space-y-1.5">
                {f.steps.map((s, i) => (
                  <li key={i} className="flex gap-2"><span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 text-xs font-semibold text-brand-800">{i + 1}</span><span className="pt-0.5 text-slate-800">{s[L]}</span></li>
                ))}
              </ol>
            </div>
          )}
          {f.papers?.length > 0 && (
            <div>
              <div className="mb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{W.papers[L]}</div>
              <ul className="space-y-0.5">
                {f.papers.map((p, i) => (
                  <li key={i}>
                    <label className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg px-1 hover:bg-white">
                      <input type="checkbox" className="h-5 w-5 shrink-0 accent-[var(--color-brand-600)]" checked={ticks.has(i)}
                        onChange={() => { const n = new Set(ticks); if (n.has(i)) n.delete(i); else n.add(i); setTicks(n); }} />
                      <span className={ticks.has(i) ? 'text-slate-400 line-through' : 'text-slate-800'}>{p[L]}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="text-xs text-slate-500">
            {f.sourceUrl && (
              <a href={f.sourceUrl} target="_blank" rel="noreferrer" className="inline-flex min-h-10 items-center gap-1 font-medium text-brand-700 hover:underline">
                <ExternalLink size={13} /> {W.source[L]}
              </a>
            )}
            {f.sourceNote && <p className="mb-1 line-clamp-2 break-words text-[11px] leading-snug text-slate-400" title={f.sourceNote}>{f.sourceNote}</p>}
            {f.checkedOn && <div>{W.checked[L]}: {formatDate(f.checkedOn, L)}</div>}
          </div>
          <div className="flex flex-wrap gap-2 border-t border-slate-100 pt-3">
            <a className="btn-wa min-h-10" href={waLink('', share())} target="_blank" rel="noreferrer"><Send size={15} /> {W.wa[L]}</a>
            <button type="button" className="btn-outline min-h-10" onClick={copy}><Copy size={15} /> {W.copy[L]}</button>
            {onLetter && <button type="button" className="btn-soft min-h-10" onClick={onLetter}><FileText size={15} /> {W.letter[L]}</button>}
          </div>
        </div>
      )}
    </div>
  );
}

function Row({ k, v, warn }: { k: string; v: string; warn?: boolean }) {
  return (
    <div className={`rounded-lg px-2.5 py-1.5 ${warn ? 'bg-amber-50' : 'bg-white'}`}>
      <dt className="text-[11px] font-medium text-slate-500">{k}</dt>
      <dd className={`text-sm leading-snug ${warn ? 'text-amber-900' : 'text-slate-800'}`}>{v}</dd>
    </div>
  );
}

// ---------------------------------------------------------------------------------------------------------------------
// Schemes for a person or a family
// ---------------------------------------------------------------------------------------------------------------------

function CitizenList({ L, hits, onGuide }: { L: Lang; hits: Scheme[]; onGuide: () => void }) {
  return (
    <div className="card p-3 sm:p-4">
      <h2 className="mb-2 text-base font-semibold text-slate-900">{W.citizen[L]}</h2>
      <ul className="divide-y divide-slate-100">
        {hits.map((s) => (
          <li key={s.id} className="py-2.5 first:pt-0 last:pb-0">
            <div className="font-medium leading-snug text-slate-900">{s.name[L]}</div>
            <p className="mt-0.5 text-sm text-slate-600">{s.who[L]}</p>
            <p className="mt-1 text-xs text-slate-500"><span className="font-medium text-slate-600">{W.apply[L]}:</span> {s.where[L]}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <a className="btn-wa btn-sm min-h-10" href={waLink('', schemeText(s, L))} target="_blank" rel="noreferrer"><Send size={14} /> {W.wa[L]}</a>
              {s.url && <a className="btn-ghost btn-sm min-h-10" href={s.url} target="_blank" rel="noreferrer"><ExternalLink size={14} /> {W.source[L]}</a>}
            </div>
          </li>
        ))}
      </ul>
      <button type="button" className="btn-soft btn-sm mt-3 min-h-10" onClick={onGuide}><BookOpenCheck size={14} /> {W.guide[L]}</button>
    </div>
  );
}
