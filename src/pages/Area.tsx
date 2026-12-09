// Constituency and area page (Round 5, positions part): the public figures of each post's area, and its talukas,
// villages and towns. Everyone in the office reads it; the action 'area.edit' (leader and PA) changes it. Places come
// from the ready list (public/geo), a pasted list or one by one. Only public figures for whole villages and areas.
import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Check, ChevronDown, ClipboardPaste, Database, Loader2, MapPinned, Pencil, Plus, RotateCcw, Search, ShieldCheck, Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { areaLine, livePosts, mainPosition, postTitle } from '../lib/profile';
import {
  FIG_W, KIND_W, SOURCE_W, figureNum, geoLabel, geoName, loadGeoFile, searchGeo, loadGeoIndex, num, parsePasted, placeError, planFromGeo, rates, sendPlaces,
  useAreaPlaces, useShownNames, type Place, type PlaceGroup,
} from '../lib/area';
import { ErrorNote, Menu, MenuItem, Modal, PageHeader, Spinner, toast } from '../components/ui';
import { T, type L3, type Lang } from '../../shared/library/types';
import type { GeoArea, GeoIndex, GeoPlacesFile } from '../../shared/geoTypes';
import { LEAF_KINDS, ROOT_CODE, type PlaceFigures, type PlaceKind, type PlaceRow, type Position, type RootFigure } from '../../shared/positions';

const W = {
  title: T('Constituency & area', 'मतदारसंघ व क्षेत्र', 'निर्वाचन क्षेत्र और इलाका'),
  sub: T('Public figures and the villages of your area', 'तुमच्या क्षेत्राची सार्वजनिक आकडेवारी व गावे', 'आपके क्षेत्र के सार्वजनिक आँकड़े और गाँव'),
  figures: T('Figures', 'आकडेवारी', 'आँकड़े'),
  changeFigures: T('Change figures', 'आकडे बदला', 'आँकड़े बदलें'),
  noFigures: T('No figures yet. Add them from the Census book or the district website.', 'अजून आकडेवारी नाही. जनगणना पुस्तिका किंवा जिल्ह्याच्या संकेतस्थळावरून भरा.', 'अभी आँकड़े नहीं हैं. जनगणना पुस्तिका या ज़िले की वेबसाइट से भरें.'),
  addedUp: T('added up from', 'बेरीज:', 'जोड़:'),
  talukasN: (n: number): L3 => (n === 1 ? T('taluka', 'तालुका', 'तहसील') : T('talukas', 'तालुके', 'तहसीलें')),
  villagesN: (n: number): L3 => (n === 1 ? T('village or town', 'गाव / शहर', 'गाँव / शहर') : T('villages and towns', 'गावे / शहरे', 'गाँव / शहर')),
  districtOf: (d: string): L3 => T(`Figures of ${d} district`, `${d} जिल्ह्याची आकडेवारी`, `${d} ज़िले के आँकड़े`),
  addForOwn: T('Add the villages of your area to see its own figures.', 'तुमच्या क्षेत्राची गावे जोडल्यावर त्याची स्वतःची आकडेवारी दिसेल.', 'अपने क्षेत्र के गाँव जोड़ने पर उसके अपने आँकड़े दिखेंगे.'),
  and: T('and', 'व', 'और'),
  districtFig: T('district', 'जिल्हा', 'जिला'),
  office: T('Entered by the office', 'कार्यालयाने भरले', 'कार्यालय ने भरा'),
  places: T('Talukas and villages', 'तालुके व गावे', 'तहसीलें और गाँव'),
  search: T('Search a village', 'गाव शोधा', 'गाँव खोजें'),
  addPlaces: T('Add places', 'ठिकाणे जोडा', 'जगहें जोड़ें'),
  fromReady: T('From the ready list', 'तयार यादीतून', 'तैयार सूची से'),
  paste: T('Paste a list', 'यादी पेस्ट करा', 'सूची पेस्ट करें'),
  addOne: T('Add one', 'एक जोडा', 'एक जोड़ें'),
  emptyPlaces: T('No villages yet. Add them from the ready list, paste a list, or add them one by one.', 'अजून गावे नाहीत. तयार यादीतून जोडा, यादी पेस्ट करा किंवा एकेक जोडा.', 'अभी गाँव नहीं हैं. तैयार सूची से जोड़ें, सूची पेस्ट करें या एक-एक करके जोड़ें.'),
  emptyNoList: T('No villages yet. The ready list cannot be opened right now (it needs the network): paste a list, or add them one by one.', 'अजून गावे नाहीत. तयार यादी आत्ता उघडत नाही (नेटवर्क लागते): यादी पेस्ट करा किंवा एकेक जोडा.', 'अभी गाँव नहीं हैं. तैयार सूची अभी नहीं खुल रही (नेटवर्क चाहिए): सूची पेस्ट करें या एक-एक करके जोड़ें.'),
  emptyRead: T('No villages have been added yet.', 'अजून गावे जोडलेली नाहीत.', 'अभी गाँव नहीं जोड़े गए हैं.'),
  addAll: (n: string): L3 => T(`Add ${n}: villages and figures`, `${n}: गावे व आकडेवारी जोडा`, `${n}: गाँव और आँकड़े जोड़ें`),
  part: T('part', 'भाग', 'भाग'),
  partHint: T('Only part of this taluka is in the constituency.', 'या तालुक्याचा काही भागच मतदारसंघात आहे.', 'इस तहसील का कुछ भाग ही निर्वाचन क्षेत्र में है.'),
  tick: T('Tick the villages in your constituency', 'तुमच्या मतदारसंघातील गावे निवडा', 'अपने निर्वाचन क्षेत्र के गाँव चुनें'),
  tickMore: T('Tick more villages from the ready list', 'तयार यादीतून आणखी गावे निवडा', 'तैयार सूची से और गाँव चुनें'),
  removeTaluka: T('Remove this taluka', 'हा तालुका काढा', 'यह तहसील हटाएँ'),
  removeTalukaAsk: T('Remove this taluka and its villages from the list?', 'हा तालुका व त्यातील गावे यादीतून काढायची?', 'यह तहसील और इसके गाँव सूची से हटाएँ?'),
  others: T('Other places', 'इतर ठिकाणे', 'अन्य जगहें'),
  showMore: T('Show more', 'आणखी दाखवा', 'और दिखाएँ'),
  more: T('More options', 'आणखी पर्याय', 'और विकल्प'),
  startAgain: T('Start again', 'पुन्हा सुरुवात करा', 'फिर से शुरू करें'),
  startAgainAsk: T('Remove every village and figure of this post and start again? This cannot be undone.', 'या पदाची सर्व गावे व आकडेवारी काढून पुन्हा सुरुवात करायची? हे परत आणता येणार नाही.', 'इस पद के सभी गाँव और आँकड़े हटाकर फिर से शुरू करें? यह वापस नहीं होगा.'),
  privacy: T('Only public figures for whole villages and areas. No voter lists or names of people are kept here.', 'येथे फक्त गाव व क्षेत्राची सार्वजनिक आकडेवारी आहे. मतदार याद्या किंवा व्यक्तींची नावे येथे ठेवली जात नाहीत.', 'यहाँ केवल गाँव और क्षेत्र के सार्वजनिक आँकड़े हैं. मतदाता सूचियाँ या लोगों के नाम यहाँ नहीं रखे जाते.'),
  added: (n: number): L3 => (n === 1 ? T('1 place added', '1 ठिकाण जोडले', '1 जगह जोड़ी गई') : T(`${n} places added`, `${n} ठिकाणे जोडली`, `${n} जगहें जोड़ी गईं`)),
  nothingNew: T('These places are already in the list.', 'ही ठिकाणे आधीच यादीत आहेत.', 'ये जगहें पहले से सूची में हैं.'),
  saved: T('Saved', 'जतन केले', 'सहेजा गया'),
  removed: T('Removed', 'काढले', 'हटाया गया'),
  save: T('Save', 'जतन करा', 'सहेजें'),
  cancel: T('Cancel', 'रद्द करा', 'रद्द करें'),
  remove: T('Remove', 'काढा', 'हटाएँ'),
  removeAsk: T('Remove this place from the list?', 'हे ठिकाण यादीतून काढायचे?', 'यह जगह सूची से हटाएँ?'),
  name: T('Name', 'नाव', 'नाम'),
  kind: T('Kind', 'प्रकार', 'प्रकार'),
  taluka: T('Taluka', 'तालुका', 'तहसील'),
  noTaluka: T('Not in a taluka', 'तालुक्यात नाही', 'किसी तहसील में नहीं'),
  population: T('Population (optional)', 'लोकसंख्या (असल्यास)', 'जनसंख्या (यदि हो)'),
  pasteHint: T('One village per line. You may add the population after a comma: न्हावरे, 9876', 'एका ओळीत एक गाव. लोकसंख्या स्वल्पविरामानंतर लिहू शकता: न्हावरे, 9876', 'एक पंक्ति में एक गाँव. जनसंख्या अल्पविराम के बाद लिख सकते हैं: न्हावरे, 9876'),
  found: (n: number): L3 => (n === 1 ? T('1 place found', '1 ठिकाण सापडले', '1 जगह मिली') : T(`${n} places found`, `${n} ठिकाणे सापडली`, `${n} जगहें मिलीं`)),
  addN: (n: number): L3 => T(`Add ${n}`, `${n} जोडा`, `${n} जोड़ें`),
  searchTaluka: T('Search a taluka or district', 'तालुका किंवा जिल्हा शोधा', 'तहसील या ज़िला खोजें'),
  readyHint: T('Pick a taluka, then tick your villages.', 'तालुका निवडा, मग तुमची गावे निवडा.', 'तहसील चुनें, फिर अपने गाँव चुनें.'),
  noReady: T('The ready list cannot be opened right now (it needs the network). Paste a list or add places one by one.', 'तयार यादी आत्ता उघडत नाही (नेटवर्क लागते). यादी पेस्ट करा किंवा एकेक ठिकाण जोडा.', 'तैयार सूची अभी नहीं खुल रही (नेटवर्क चाहिए). सूची पेस्ट करें या एक-एक जगह जोड़ें.'),
  tickAll: T('Tick all', 'सर्व निवडा', 'सभी चुनें'),
  tickNone: T('Untick all', 'सर्व काढा', 'सभी हटाएँ'),
  ticked: (n: number): L3 => T(`${n} ticked`, `${n} निवडली`, `${n} चुने`),
  already: T('in the list', 'यादीत आहे', 'सूची में है'),
  figKey: T('Figure', 'आकडा', 'आँकड़ा'),
  figLabel: T('Name of the figure', 'आकड्याचे नाव', 'आँकड़े का नाम'),
  number: T('Number', 'संख्या', 'संख्या'),
  badNumber: T('Write only a number here, e.g. 12345', 'येथे फक्त संख्या लिहा, उदा. 12345', 'यहाँ केवल संख्या लिखें, जैसे 12345'),
  year: T('Year', 'वर्ष', 'वर्ष'),
  source: T('Source', 'स्रोत', 'स्रोत'),
  ownFigure: T('Another figure (write its name)', 'दुसरा आकडा (नाव लिहा)', 'दूसरा आँकड़ा (नाम लिखें)'),
  addFigure: T('Add a figure', 'आकडा जोडा', 'आँकड़ा जोड़ें'),
  otherSource: T('Other (write it)', 'इतर (लिहा)', 'अन्य (लिखें)'),
  figuresHint: T('Figures you enter here are shown instead of the added-up ones.', 'येथे भरलेले आकडे बेरजेऐवजी दाखवले जातात.', 'यहाँ भरे आँकड़े जोड़ की जगह दिखाए जाते हैं.'),
  noPosts: T('No post has an area yet.', 'अजून कोणत्याही पदाचे क्षेत्र नाही.', 'अभी किसी पद का क्षेत्र नहीं है.'),
  loadFail: T('The places could not be opened. Please try again.', 'ठिकाणे उघडता आली नाहीत. कृपया पुन्हा प्रयत्न करा.', 'जगहें नहीं खुल सकीं. कृपया फिर कोशिश करें.'),
};

const uiL = (l: string): Lang => (l === 'mr' || l === 'hi' ? l : 'en');
const sourceText = (s: string | null | undefined, L: Lang) => (s ? SOURCE_W[s]?.[L] ?? s : '');
const norm = (s: string) => s.toLowerCase().normalize('NFC').replace(/\s+/g, '');
const SHOW = 300;

export function AreaPage() {
  const { lang } = useSession();
  const L = uiL(lang);
  const { base, mayDo } = useOffice();
  const { office, profile } = useBrand();
  const posts = livePosts(office, profile);
  const [sp, setSp] = useSearchParams();
  const post = posts.find((p) => p.id === sp.get('post')) ?? mainPosition(office, profile);
  const area = useAreaPlaces(base, post.id);
  const canEdit = mayDo('area.edit');
  const [index, setIndex] = useState<GeoIndex | null | undefined>(undefined);
  useEffect(() => { loadGeoIndex().then(setIndex); }, []);
  // Saved places read in the screen's language: a ready-list place the office did not rename shows the ready list's name.
  const nameOf = useShownNames(area.places, index ?? null, post.area_code, L);
  const [modal, setModal] = useState<null | { k: 'paste' | 'one' | 'ready' | 'figures' } | { k: 'tick'; taluka: Place | GeoArea } | { k: 'edit'; place: Place }>(null);
  const [busy, setBusy] = useState(false);

  const fromList = post.area_code && index ? index.areas.find((a) => a.id === post.area_code) : undefined;
  async function addFromList() {
    if (!index || !fromList) return;
    setBusy(true);
    try {
      const plan = await planFromGeo(index, fromList.id, L);
      if (!plan) return;
      const r = await sendPlaces(base, post.id, plan.rows);
      toast(r.added ? W.added(r.added)[L] : W.nothingNew[L]);
      area.reload();
    } catch (e) { toast(placeError(e, L), 'error'); } finally { setBusy(false); }
  }
  async function startAgain() {
    if (!confirm(W.startAgainAsk[L])) return;
    try { await api.del(`${base}/areas?post=${post.id}`); toast(W.removed[L]); area.reload(); } catch (e) { toast(placeError(e, L), 'error'); }
  }
  const done = () => { setModal(null); area.reload(); };
  const addMenu = (big: boolean) => (
    <div className={big ? 'flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:justify-center' : 'flex flex-wrap gap-2'}>
      {fromList && <button className="btn-primary min-h-11" disabled={busy} onClick={addFromList}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Database size={16} />} {W.addAll(geoName(fromList.n, L))[L]}</button>}
      {index && !fromList && <button className="btn-outline min-h-11" onClick={() => setModal({ k: 'ready' })}><Database size={16} /> {W.fromReady[L]}</button>}
      <button className="btn-outline min-h-11" onClick={() => setModal({ k: 'paste' })}><ClipboardPaste size={16} /> {W.paste[L]}</button>
      <button className="btn-outline min-h-11" onClick={() => setModal({ k: 'one' })}><Plus size={16} /> {W.addOne[L]}</button>
    </div>
  );

  return (
    <div className="pb-6">
      <PageHeader title={W.title[L]} subtitle={W.sub[L]} icon={<MapPinned />} />
      {posts.length > 1 && (
        <div className="mb-4 flex flex-wrap gap-2" role="tablist">
          {posts.map((p) => (
            <button key={p.id} role="tab" aria-selected={p.id === post.id} onClick={() => { sp.set('post', p.id); setSp(sp, { replace: true }); }}
              className={`min-h-10 rounded-full border px-3.5 py-1.5 text-sm font-medium ${p.id === post.id ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'}`}>
              {postTitle(p, L) || W.title[L]}
            </button>
          ))}
        </div>
      )}
      {area.loading ? <Spinner /> : (
        <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)]">
          <FiguresCard post={post} area={area} index={index ?? null} L={L} nameOf={nameOf} canEdit={canEdit} onChange={() => setModal({ k: 'figures' })} />
          <div className="card min-w-0 p-4 sm:p-5">
            {!!area.error && <ErrorNote error={W.loadFail[L]} />}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h2 className="font-semibold text-slate-900">{W.places[L]}</h2>
                <CountsLine counts={area.totals.counts} L={L} />
              </div>
              {canEdit && (area.places?.length ?? 0) > 0 && (
                <Menu button={(o) => <button className="btn-soft min-h-10" onClick={o}><Plus size={16} /> {W.addPlaces[L]}</button>}>
                  {(close) => (
                    <>
                      {fromList && <MenuItem icon={<Database size={16} />} onClick={() => { close(); addFromList(); }}>{W.addAll(geoName(fromList.n, L))[L]}</MenuItem>}
                      {index && <MenuItem icon={<Database size={16} />} onClick={() => { close(); setModal({ k: 'ready' }); }}>{W.fromReady[L]}</MenuItem>}
                      <MenuItem icon={<ClipboardPaste size={16} />} onClick={() => { close(); setModal({ k: 'paste' }); }}>{W.paste[L]}</MenuItem>
                      <MenuItem icon={<Plus size={16} />} onClick={() => { close(); setModal({ k: 'one' }); }}>{W.addOne[L]}</MenuItem>
                    </>
                  )}
                </Menu>
              )}
            </div>
            {(area.places?.filter((p) => p.code !== ROOT_CODE).length ?? 0) === 0 ? (
              <div className="rounded-xl border border-dashed border-slate-300 px-4 py-8 text-center text-sm text-slate-500">
                <p className="mb-4">{!canEdit ? W.emptyRead[L] : index === null ? W.emptyNoList[L] : W.emptyPlaces[L]}</p>
                {canEdit && addMenu(true)}
              </div>
            ) : (
              <PlaceList groups={area.groups} L={L} nameOf={nameOf} canEdit={canEdit} index={index ?? null}
                onEdit={(p) => setModal({ k: 'edit', place: p })} onTick={(t) => setModal({ k: 'tick', taluka: t })}
                onRemoveTaluka={async (t) => {
                  if (!confirm(W.removeTalukaAsk[L])) return;
                  try { await api.del(`${base}/areas/${t.id}`); toast(W.removed[L]); area.reload(); } catch (e) { toast(placeError(e, L), 'error'); }
                }} />
            )}
            {canEdit && (area.places?.length ?? 0) > 0 && (
              <details className="mt-4 text-sm">
                <summary className="flex min-h-10 cursor-pointer items-center gap-1 text-slate-600">{W.more[L]}</summary>
                <button className="btn-danger mt-1 min-h-10" onClick={startAgain}><RotateCcw size={15} /> {W.startAgain[L]}</button>
              </details>
            )}
          </div>
        </div>
      )}
      <p className="mt-5 flex items-start gap-2 text-xs text-slate-500"><ShieldCheck size={14} className="mt-px shrink-0" /> {W.privacy[L]}</p>

      {modal?.k === 'paste' && <PasteModal base={base} post={post} groups={area.groups} root={area.root} L={L} nameOf={nameOf} onClose={() => setModal(null)} onDone={done} />}
      {modal?.k === 'one' && <PlaceModal base={base} post={post} groups={area.groups} root={area.root} L={L} nameOf={nameOf} onClose={() => setModal(null)} onDone={done} />}
      {modal?.k === 'edit' && <PlaceModal base={base} post={post} groups={area.groups} root={area.root} L={L} nameOf={nameOf} place={modal.place} onClose={() => setModal(null)} onDone={done} />}
      {modal?.k === 'figures' && <FiguresModal base={base} post={post} root={area.root} L={L} onClose={() => setModal(null)} onDone={done} />}
      {modal?.k === 'ready' && index && <ReadyModal index={index} L={L} onClose={() => setModal(null)} onPick={(t) => setModal({ k: 'tick', taluka: t })} />}
      {modal?.k === 'tick' && <TickModal base={base} post={post} root={area.root} places={area.places ?? []} taluka={modal.taluka} index={index ?? null} L={L} nameOf={nameOf} onClose={() => setModal(null)} onDone={done} />}
    </div>
  );
}

function CountsLine({ counts, L }: { counts: { talukas: number; villages: number; towns: number; wards: number; localities: number }; L: Lang }) {
  // One of a kind is said in the singular: "1 town", not "1 towns".
  const parts = ([
    ['talukas', T('talukas', 'तालुके', 'तहसीलें'), T('taluka', 'तालुका', 'तहसील')], ['villages', T('villages', 'गावे', 'गाँव'), T('village', 'गाव', 'गाँव')],
    ['towns', T('towns', 'शहरे', 'शहर'), T('town', 'शहर', 'शहर')], ['wards', T('wards', 'प्रभाग', 'वार्ड'), T('ward', 'प्रभाग', 'वार्ड')],
    ['localities', T('localities', 'भाग / वस्त्या', 'मोहल्ले / बस्तियाँ'), T('locality', 'भाग / वस्ती', 'मोहल्ला / बस्ती')],
  ] as const).filter(([k]) => counts[k] > 0).map(([k, w, w1]) => `${num(counts[k])} ${(counts[k] === 1 ? w1 : w)[L]}`);
  return parts.length ? <p className="text-sm text-slate-500">{parts.join(' · ')}</p> : null;
}

type Area = ReturnType<typeof useAreaPlaces>;
type NameOf = (p: Place) => string;

/** The area's figures: the office's own (root row), else added up from the places, else the district's. */
function FiguresCard({ post, area, index, L, nameOf, canEdit, onChange }: { post: Position; area: Area; index: GeoIndex | null; L: Lang; nameOf: NameOf; canEdit: boolean; onChange: () => void }) {
  const own = (Array.isArray(area.root?.figures) ? area.root!.figures : []) as RootFigure[];
  const t = area.totals;
  const summed = t.fromTalukas + t.fromPlaces > 0 && !!t.figures.population;
  // The post's district in the ready list: its figures are shown when nothing in the area has any, its name in the
  // screen's language.
  const distRow = useMemo(() => {
    if (!index) return null;
    const fromCode = post.area_code ? index.areas.find((a) => a.id === post.area_code) : undefined;
    const did = typeof fromCode?.d === 'string' ? fromCode.d : undefined;
    const n = norm(post.district ?? '');
    return index.areas.find((a) => a.k === 'district' && (a.id === did || (!!n && [a.n.en, a.n.mr, a.n.hi ?? '', ...(a.alt ?? [])].some((x) => norm(x) === n)))) ?? null;
  }, [index, post.area_code, post.district]);
  const dist = summed ? null : distRow;
  const base: PlaceFigures = summed ? { ...t.figures, ...rates(t.figures) } : dist?.f ?? {};
  // One line under the tiles says where the figures come from: "Census of India 2011, added up from 1 taluka and 41 villages",
  // or "Figures of Pune district, Census of India 2011". Figures the office entered carry their own source on the tile.
  const baseNote = summed
    ? `${sourceText(t.source || 'census2011', L)}, ${W.addedUp[L]} ${[t.fromTalukas ? `${t.fromTalukas} ${W.talukasN(t.fromTalukas)[L]}` : '', t.fromPlaces ? `${num(t.fromPlaces)} ${W.villagesN(t.fromPlaces)[L]}` : ''].filter(Boolean).join(` ${W.and[L]} `)}.`
    : dist ? `${W.districtOf(geoName(dist.n, L))[L]}, ${sourceText(dist.fs ?? 'census2011', L)}.` : '';
  type Tile = { k: string; label: string; value: string; hint: string };
  const tiles: Tile[] = [];
  const ownOf = (k: string) => own.find((f) => f.k === k);
  const hintOf = (f: RootFigure) => [sourceText(f.s, L) || W.office[L], f.y].filter(Boolean).join(', ');
  for (const k of ['population', 'households', 'sc', 'st', 'literacy_rate', 'sex_ratio'] as const) {
    const o = ownOf(k);
    const v = o ? o.v : base[k];
    if (v === undefined) continue;
    const pop = ownOf('population')?.v ?? base.population;
    const pct = (k === 'sc' || k === 'st') && pop ? ` (${Math.round((v / pop) * 1000) / 10}%)` : '';
    tiles.push({ k, label: FIG_W[k][L], value: k === 'literacy_rate' ? `${v}%` : num(v) + pct, hint: o ? hintOf(o) : '' });
  }
  if (t.counts.villages) tiles.push({ k: 'villages', label: FIG_W.villages[L], value: num(t.counts.villages), hint: '' });
  if (t.counts.towns) tiles.push({ k: 'towns', label: FIG_W.towns[L], value: num(t.counts.towns), hint: '' });
  for (const [i, f] of own.entries()) {
    if (f.k !== 'electors' && f.k !== 'custom') continue;
    tiles.push({ k: `o${i}`, label: f.k === 'custom' ? f.label ?? '' : FIG_W.electors[L], value: num(f.v), hint: hintOf(f) });
  }
  const distNote = !summed && !!dist && !!baseNote && tiles.some((x) => !x.hint);
  const title = area.root ? nameOf(area.root) : post.area || postTitle(post, L);
  const sub = [post.area_code ? areaLine(post, L) : '', post.district ? `${distRow ? geoName(distRow.n, L) : post.district} ${W.districtFig[L]}` : ''].filter((x) => x && x !== title).join(' · ');
  return (
    <div className="card min-w-0 self-start p-4 sm:p-5">
      <div className="mb-3 flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <h2 className="break-words text-lg font-semibold text-slate-900">{title || W.figures[L]}</h2>
          {sub && <p className="break-words text-sm text-slate-500">{sub}</p>}
        </div>
        {canEdit && <button className="btn-outline min-h-10" onClick={onChange}><Pencil size={15} /> {W.changeFigures[L]}</button>}
      </div>
      {/* The district's figures are said to be the district's before they are shown, not in small print after them. */}
      {distNote && <p className="mb-2.5 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">{baseNote}{canEdit ? ` ${W.addForOwn[L]}` : ''}</p>}
      {tiles.length === 0 ? <p className="rounded-lg bg-slate-50 px-3 py-3 text-sm text-slate-600">{W.noFigures[L]}</p> : (
        <div className="grid grid-cols-2 gap-2.5">
          {/* A figure wraps only at a space, never inside the number, and its size is held to the screen width. */}
          {tiles.map((x) => (
            <div key={x.k} className="rounded-xl bg-slate-50 px-3 py-2.5">
              <div className="text-xs font-medium leading-snug text-slate-500">{x.label}</div>
              <div className="mt-0.5 text-xl font-semibold tracking-tight text-slate-900" style={{ fontSize: 'min(var(--text-xl), 6vw)' }}>{x.value}</div>
              {x.hint && <div className="mt-0.5 text-[11px] leading-snug text-slate-500">{x.hint}</div>}
            </div>
          ))}
        </div>
      )}
      {summed && baseNote && tiles.some((x) => !x.hint) && <p className="mt-3 text-xs text-slate-600">{baseNote}</p>}
    </div>
  );
}

function PlaceList({ groups, L, nameOf, canEdit, index, onEdit, onTick, onRemoveTaluka }: {
  groups: PlaceGroup[]; L: Lang; nameOf: NameOf; canEdit: boolean; index: GeoIndex | null;
  onEdit: (p: Place) => void; onTick: (t: Place) => void; onRemoveTaluka: (t: Place) => void;
}) {
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [limit, setLimit] = useState<Record<string, number>>({});
  const s = norm(q);
  const readyFile = (t: Place) => !!index?.areas.find((a) => a.id === t.code.split('@')[0])?.file;
  return (
    <div>
      <div className="relative mb-3">
        <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
        <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder={W.search[L]} aria-label={W.search[L]} />
      </div>
      <div className="divide-y divide-slate-100 overflow-hidden rounded-xl border border-slate-200">
        {groups.map((g) => {
          const key = g.head?.code ?? '_';
          const items = s ? g.items.filter((p) => norm(nameOf(p)).includes(s) || norm(p.name).includes(s) || norm(p.name_en ?? '').includes(s)) : g.items;
          if (s && !items.length) return null;
          const isOpen = !!s || !!open[key];
          const max = limit[key] ?? SHOW;
          return (
            <div key={key}>
              <button className="flex min-h-12 w-full items-center gap-2 bg-white px-3 py-2 text-left hover:bg-slate-50" aria-expanded={isOpen} onClick={() => setOpen({ ...open, [key]: !open[key] })}>
                <ChevronDown size={16} className={`shrink-0 text-slate-400 transition ${isOpen ? '' : '-rotate-90'}`} />
                <span className="min-w-0 flex-1">
                  {g.segment && <span className="block truncate text-[11px] text-slate-500">{nameOf(g.segment)}</span>}
                  <span className="font-medium text-slate-900">{g.head ? nameOf(g.head) : W.others[L]}</span>
                  {g.head && <span className="text-slate-500"> {KIND_W.taluka[L]}</span>}
                  {g.head?.part ? <span className="chip ml-1.5 bg-amber-100 text-amber-800">{W.part[L]}</span> : null}
                </span>
                <span className="shrink-0 rounded-full bg-slate-100 px-2 text-xs text-slate-600">{num(items.length)}</span>
              </button>
              {isOpen && (
                <div className="bg-slate-50/60 px-3 pb-2">
                  {g.head?.part ? <p className="pt-1 text-xs text-amber-800">{W.partHint[L]}</p> : null}
                  {canEdit && g.head && !s && (
                    <div className="flex flex-wrap gap-2 py-2">
                      {readyFile(g.head) && <button className={`${g.head.part && !g.items.length ? 'btn-primary' : 'btn-outline'} btn-sm min-h-10`} onClick={() => onTick(g.head!)}><Check size={14} /> {(g.items.length ? W.tickMore : W.tick)[L]}</button>}
                      <button className="btn-ghost btn-sm min-h-10 text-red-600" onClick={() => onRemoveTaluka(g.head!)}><Trash2 size={14} /> {W.removeTaluka[L]}</button>
                    </div>
                  )}
                  <ul>
                    {items.slice(0, max).map((p) => {
                      const pop = p.figures && !Array.isArray(p.figures) ? p.figures.population : undefined;
                      const row = <><span className="min-w-0 flex-1 break-words">{nameOf(p)}{p.kind !== 'village' && <span className="text-xs text-slate-500"> · {KIND_W[p.kind][L]}</span>}</span><span className="shrink-0 text-xs tabular-nums text-slate-500">{num(pop)}</span></>;
                      return (
                        <li key={p.id} className="border-b border-slate-100 last:border-0">
                          {canEdit ? <button className="flex min-h-11 w-full items-center gap-2 py-1.5 text-left text-sm hover:text-brand-700" onClick={() => onEdit(p)}>{row}</button>
                            : <div className="flex min-h-10 items-center gap-2 py-1.5 text-sm">{row}</div>}
                        </li>
                      );
                    })}
                  </ul>
                  {items.length > max && <button className="btn-ghost btn-sm mt-1 min-h-10" onClick={() => setLimit({ ...limit, [key]: max + SHOW })}>{W.showMore[L]} ({num(items.length - max)})</button>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** The area's own row: made when the first place needs a parent and the post has none yet. */
const rootRow = (post: Position, L: Lang): PlaceRow => ({ code: ROOT_CODE, kind: 'area', name: post.area_names?.[L] || post.area || postTitle(post, L) || W.title[L], name_en: post.area_names?.en ?? null });

function TalukaSelect({ groups, value, onChange, L, nameOf }: { groups: PlaceGroup[]; value: string; onChange: (v: string) => void; L: Lang; nameOf: NameOf }) {
  const heads = groups.filter((g) => g.head).map((g) => g.head!);
  if (!heads.length) return null;
  return (
    <div>
      <label className="label" htmlFor="pl-taluka">{W.taluka[L]}</label>
      <select id="pl-taluka" className="input" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{W.noTaluka[L]}</option>
        {heads.map((h) => <option key={h.code} value={h.code}>{nameOf(h)}</option>)}
      </select>
    </div>
  );
}

function PasteModal({ base, post, groups, root, L, nameOf, onClose, onDone }: { base: string; post: Position; groups: PlaceGroup[]; root: Place | null; L: Lang; nameOf: NameOf; onClose: () => void; onDone: () => void }) {
  const [text, setText] = useState('');
  const [parent, setParent] = useState('');
  const [kind, setKind] = useState<PlaceKind>('village');
  const [busy, setBusy] = useState(false);
  const found = useMemo(() => parsePasted(text), [text]);
  async function save() {
    setBusy(true);
    try {
      const year = String(new Date().getFullYear());
      const rows: PlaceRow[] = [...(root ? [] : [rootRow(post, L)]), ...found.map((x) => ({
        kind, name: x.name, parent: parent || ROOT_CODE, ...(x.population !== undefined ? { figures: { population: x.population }, fig_source: 'office', fig_year: year } : {}),
      }))];
      const r = await sendPlaces(base, post.id, rows);
      toast(r.added ? W.added(r.added - (root ? 0 : 1))[L] : W.nothingNew[L]);
      onDone();
    } catch (e) { toast(placeError(e, L), 'error'); } finally { setBusy(false); }
  }
  return (
    <Modal title={W.paste[L]} onClose={onClose}
      footer={<div className="flex items-center justify-between gap-2"><span className="text-sm text-slate-600">{W.found(found.length)[L]}</span><button className="btn-primary min-h-11" disabled={busy || !found.length} onClick={save}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} {W.addN(found.length)[L]}</button></div>}>
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-2">
          <TalukaSelect groups={groups} value={parent} onChange={setParent} L={L} nameOf={nameOf} />
          <KindSelect value={kind} onChange={setKind} L={L} />
        </div>
        <div>
          <label className="label" htmlFor="pl-text">{W.pasteHint[L]}</label>
          <textarea id="pl-text" className="input min-h-48 font-mono text-sm" value={text} onChange={(e) => setText(e.target.value)} placeholder={'न्हावरे, 9876\nकरडे'} />
        </div>
      </div>
    </Modal>
  );
}

function KindSelect({ value, onChange, L }: { value: PlaceKind; onChange: (v: PlaceKind) => void; L: Lang }) {
  return (
    <div>
      <label className="label" htmlFor="pl-kind">{W.kind[L]}</label>
      <select id="pl-kind" className="input" value={value} onChange={(e) => onChange(e.target.value as PlaceKind)}>
        {LEAF_KINDS.map((k) => <option key={k} value={k}>{KIND_W[k][L]}</option>)}
      </select>
    </div>
  );
}

/** Add one place, or change or remove one. */
function PlaceModal({ base, post, groups, root, L, nameOf, place, onClose, onDone }: { base: string; post: Position; groups: PlaceGroup[]; root: Place | null; L: Lang; nameOf: NameOf; place?: Place; onClose: () => void; onDone: () => void }) {
  const f0 = place?.figures && !Array.isArray(place.figures) ? place.figures : {};
  // The name as the list shows it (English screens: as saved). It is sent only when changed, so a ready-list place that
  // is not renamed keeps following the ready list.
  const name0 = place ? (L === 'en' ? place.name : nameOf(place)) : '';
  const [name, setName] = useState(name0);
  const [kind, setKind] = useState<PlaceKind>(place && (LEAF_KINDS as string[]).includes(place.kind) ? place.kind : 'village');
  const [parent, setParent] = useState(place ? (place.parent && place.parent !== ROOT_CODE ? place.parent : '') : '');
  const [pop, setPop] = useState(f0.population !== undefined ? String(f0.population) : '');
  const [busy, setBusy] = useState(false);
  const leaf = !place || (LEAF_KINDS as string[]).includes(place.kind);
  const popBad = pop.trim() !== '' && !Number.isFinite(figureNum(pop));
  async function save() {
    if (!name.trim()) { toast(T('Every place needs a name.', 'प्रत्येक ठिकाणाला नाव हवे.', 'हर जगह का नाम चाहिए.')[L], 'error'); return; }
    if (popBad) { toast(W.badNumber[L], 'error'); return; }
    setBusy(true);
    try {
      const n = pop.trim() === '' ? undefined : figureNum(pop);
      const figures = { ...f0, ...(n !== undefined ? { population: n } : {}) };
      if (n === undefined) delete figures.population;
      if (place) {
        await api.patch(`${base}/areas/${place.id}`, { ...(name !== name0 ? { name } : {}), ...(leaf ? { kind, parent: parent || ROOT_CODE } : {}), figures, ...(n !== f0.population ? { fig_source: 'office', fig_year: String(new Date().getFullYear()) } : {}) });
        toast(W.saved[L]);
      } else {
        await sendPlaces(base, post.id, [...(root ? [] : [rootRow(post, L)]), { kind, name, parent: parent || ROOT_CODE, ...(n !== undefined ? { figures, fig_source: 'office', fig_year: String(new Date().getFullYear()) } : {}) }]);
        toast(W.added(1)[L]);
      }
      onDone();
    } catch (e) { toast(placeError(e, L), 'error'); } finally { setBusy(false); }
  }
  async function remove() {
    if (!place || !confirm(W.removeAsk[L])) return;
    setBusy(true);
    try { await api.del(`${base}/areas/${place.id}`); toast(W.removed[L]); onDone(); } catch (e) { toast(placeError(e, L), 'error'); } finally { setBusy(false); }
  }
  return (
    <Modal title={place ? nameOf(place) : W.addOne[L]} onClose={onClose}
      footer={<div className="flex flex-wrap items-center justify-between gap-2">
        {place ? <button className="btn-danger min-h-11" disabled={busy} onClick={remove}><Trash2 size={16} /> {W.remove[L]}</button> : <span />}
        <div className="flex gap-2"><button className="btn-ghost min-h-11" onClick={onClose}>{W.cancel[L]}</button><button className="btn-primary min-h-11" disabled={busy} onClick={save}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} {W.save[L]}</button></div>
      </div>}>
      <div className="grid gap-3 sm:grid-cols-2">
        <div className="sm:col-span-2"><label className="label" htmlFor="pl-name">{W.name[L]}</label><input id="pl-name" className="input" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} /></div>
        {leaf && <KindSelect value={kind} onChange={setKind} L={L} />}
        {leaf && <TalukaSelect groups={groups} value={parent} onChange={setParent} L={L} nameOf={nameOf} />}
        <div><label className="label" htmlFor="pl-pop">{W.population[L]}</label><input id="pl-pop" className="input" inputMode="numeric" aria-invalid={popBad || undefined} aria-describedby={popBad ? 'pl-pop-bad' : undefined} value={pop} onChange={(e) => setPop(e.target.value)} />
          {popBad && <p id="pl-pop-bad" className="mt-1 text-sm text-red-700">{W.badNumber[L]}</p>}</div>
        {place?.fig_source && <p className="self-end pb-2 text-xs text-slate-500">{sourceText(place.fig_source, L)}{place.fig_year ? `, ${place.fig_year}` : ''}</p>}
      </div>
    </Modal>
  );
}

/** Search the ready list for a taluka (or a district, to see its talukas). */
function ReadyModal({ index, L, onClose, onPick }: { index: GeoIndex; L: Lang; onClose: () => void; onPick: (t: GeoArea) => void }) {
  const [q, setQ] = useState('');
  const [district, setDistrict] = useState<GeoArea | null>(null);
  const byId = useMemo(() => new Map(index.areas.map((a) => [a.id, a])), [index]);
  const hits = district ? index.areas.filter((a) => a.k === 'taluka' && a.d === district.id) : searchGeo(index, ['taluka', 'district'], q, 12);
  return (
    <Modal title={W.fromReady[L]} onClose={onClose}>
      <p className="mb-2 text-sm text-slate-600">{W.readyHint[L]}</p>
      {district ? <button className="btn-ghost btn-sm mb-2 min-h-10" onClick={() => setDistrict(null)}>← {geoLabel(district, byId, L)}</button>
        : <input className="input mb-2" autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder={W.searchTaluka[L]} aria-label={W.searchTaluka[L]} />}
      <div className="overflow-hidden rounded-lg border border-slate-200">
        {hits.map((a) => (
          <button key={a.id} className="flex min-h-11 w-full items-center gap-2 border-b border-slate-100 px-3 py-2 text-left text-sm last:border-0 hover:bg-brand-50"
            onClick={() => (a.k === 'district' ? setDistrict(a) : onPick(a))}>
            <MapPinned size={15} className="shrink-0 text-brand-600" /> <span className="min-w-0 flex-1">{geoLabel(a, byId, L)}</span>
            {a.f?.population ? <span className="shrink-0 text-xs text-slate-500">{num(a.f.population)}</span> : null}
          </button>
        ))}
      </div>
    </Modal>
  );
}

/**
 * Tick villages and towns of one taluka from its ready file. Nothing is ticked to start; places already in the list show
 * as ticked. The taluka itself is added (as "part") when it is not in the list yet; all of it ticked makes it whole.
 */
function TickModal({ base, post, root, places, taluka, index, L, nameOf, onClose, onDone }: {
  base: string; post: Position; root: Place | null; places: Place[]; taluka: Place | GeoArea; index: GeoIndex | null; L: Lang; nameOf: NameOf; onClose: () => void; onDone: () => void;
}) {
  const isPlace = 'code' in taluka;
  const geoId = isPlace ? taluka.code.split('@')[0] : taluka.id;
  const geo = index?.areas.find((a) => a.id === geoId);
  const code = isPlace ? taluka.code : taluka.id;
  const [got, setGot] = useState<{ path: string; file: GeoPlacesFile | null } | null>(null);
  const [picked, setPicked] = useState<Set<string>>(new Set());
  const [q, setQ] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!geo?.file) return;
    let live = true;
    const path = geo.file;
    loadGeoFile(path).then((f) => { if (live) setGot({ path, file: f }); });
    return () => { live = false; };
  }, [geo?.file]);
  // undefined while the taluka's file is read; null when there is none.
  const file = !geo?.file ? null : got?.path === geo.file ? got.file : undefined;
  const have = useMemo(() => new Set(places.filter((p) => p.parent === code).map((p) => p.code)), [places, code]);
  const s = norm(q);
  const list = (file?.places ?? []).filter((v) => !s || norm(v.n.en).includes(s) || norm(v.n.mr ?? '').includes(s));
  const title = isPlace ? nameOf(taluka) : geoName(taluka.n, L);
  async function save() {
    if (!file || !geo) return;
    setBusy(true);
    try {
      const all = file.places.every((v) => picked.has(v.c) || have.has(v.c));
      const rows: PlaceRow[] = [];
      if (!root) rows.push(rootRow(post, L));
      if (!places.some((p) => p.code === code)) rows.push({ code, parent: ROOT_CODE, kind: 'taluka', name: geoName(geo.n, L), name_en: geo.n.en, figures: all ? geo.f ?? null : null, fig_year: geo.fy ?? '2011', fig_source: geo.fs ?? 'census2011', part: !all });
      for (const v of file.places) if (picked.has(v.c)) rows.push({ code: v.c, parent: code, kind: v.k, name: v.n.mr || v.n.en, name_en: v.n.en, figures: v.f ?? null, fig_year: file.fy, fig_source: file.fs });
      const r = await sendPlaces(base, post.id, rows);
      toast(W.added(picked.size)[L]);
      void r;
      onDone();
    } catch (e) { toast(placeError(e, L), 'error'); } finally { setBusy(false); }
  }
  return (
    <Modal title={`${title} ${KIND_W.taluka[L]}`} onClose={onClose}
      footer={<div className="flex items-center justify-between gap-2"><span className="text-sm text-slate-600">{W.ticked(picked.size)[L]}</span><button className="btn-primary min-h-11" disabled={busy || !picked.size} onClick={save}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} {W.addN(picked.size)[L]}</button></div>}>
      <p className="mb-2 text-sm font-medium text-slate-700">{W.tick[L]}</p>
      {file === undefined ? <Spinner /> : !file ? <p className="text-sm text-slate-600">{W.noReady[L]}</p> : (
        <>
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <input className="input min-w-0 flex-1" value={q} onChange={(e) => setQ(e.target.value)} placeholder={W.search[L]} aria-label={W.search[L]} />
            <button className="btn-outline btn-sm min-h-10" onClick={() => setPicked(new Set([...picked, ...list.filter((v) => !have.has(v.c)).map((v) => v.c)]))}>{W.tickAll[L]}</button>
            <button className="btn-ghost btn-sm min-h-10" onClick={() => setPicked(new Set())}>{W.tickNone[L]}</button>
          </div>
          <ul className="divide-y divide-slate-100 rounded-lg border border-slate-200">
            {list.map((v) => {
              const inList = have.has(v.c);
              return (
                <li key={v.c}>
                  <label className={`flex min-h-11 items-center gap-3 px-3 py-1.5 text-sm ${inList ? 'text-slate-400' : 'cursor-pointer'}`}>
                    <input type="checkbox" disabled={inList} checked={inList || picked.has(v.c)} onChange={(e) => { const n = new Set(picked); if (e.target.checked) n.add(v.c); else n.delete(v.c); setPicked(n); }} />
                    <span className="min-w-0 flex-1">{L === 'en' ? v.n.en : v.n.mr || v.n.en}{v.k === 'town' && <span className="text-xs text-slate-500"> · {KIND_W.town[L]}</span>}{inList && <span className="text-xs"> · {W.already[L]}</span>}</span>
                    <span className="shrink-0 text-xs tabular-nums text-slate-500">{num(v.f?.population)}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Modal>
  );
}

const ROOT_KEYS = ['population', 'households', 'sc', 'st', 'literacy_rate', 'sex_ratio', 'electors', 'custom'] as const;
/** The area's own figures (root row), each with its year and source. */
function FiguresModal({ base, post, root, L, onClose, onDone }: { base: string; post: Position; root: Place | null; L: Lang; onClose: () => void; onDone: () => void }) {
  type Row = { k: (typeof ROOT_KEYS)[number]; label: string; v: string; y: string; s: string; other: string };
  const own = (Array.isArray(root?.figures) ? root!.figures : []) as RootFigure[];
  const toRow = (f: RootFigure): Row => ({ k: f.k as Row['k'], label: f.label ?? '', v: String(f.v), y: f.y ?? '', s: f.s && SOURCE_W[f.s] ? f.s : f.s ? 'other' : 'office', other: f.s && !SOURCE_W[f.s] ? f.s : '' });
  const [rows, setRows] = useState<Row[]>(own.length ? own.map(toRow) : [{ k: 'population', label: '', v: '', y: '2011', s: 'census2011', other: '' }]);
  const [busy, setBusy] = useState(false);
  const setRow = (i: number, patch: Partial<Row>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...patch } : r)));
  const bad = (r: Row) => r.v.trim() !== '' && !Number.isFinite(figureNum(r.v));
  async function save() {
    if (rows.some(bad)) { toast(W.badNumber[L], 'error'); return; }
    setBusy(true);
    try {
      let rootId = root?.id;
      if (!rootId) {
        await sendPlaces(base, post.id, [rootRow(post, L)]);
        const r = await api.get<{ places: Place[] }>(`${base}/areas?post=${post.id}`);
        rootId = r.places.find((p) => p.code === ROOT_CODE)?.id;
      }
      const figures = rows.filter((r) => r.v.trim() !== '').map((r) => ({ k: r.k, ...(r.k === 'custom' ? { label: r.label } : {}), v: figureNum(r.v), y: r.y, s: r.s === 'other' ? r.other : r.s }));
      await api.patch(`${base}/areas/${rootId}`, { figures });
      toast(W.saved[L]);
      onDone();
    } catch (e) { toast(placeError(e, L), 'error'); } finally { setBusy(false); }
  }
  const keyLabel = (k: Row['k']) => (k === 'custom' ? W.ownFigure[L] : FIG_W[k][L]);
  return (
    <Modal title={W.changeFigures[L]} onClose={onClose}
      footer={<div className="flex justify-end gap-2"><button className="btn-ghost min-h-11" onClick={onClose}>{W.cancel[L]}</button><button className="btn-primary min-h-11" disabled={busy} onClick={save}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} {W.save[L]}</button></div>}>
      <p className="mb-3 text-sm text-slate-600">{W.figuresHint[L]}</p>
      <div className="space-y-3">
        {rows.map((r, i) => (
          <div key={i} className="rounded-xl border border-slate-200 p-3">
            <div className="grid grid-cols-2 gap-2">
              <div className="col-span-2 flex items-end gap-2">
                <div className="min-w-0 flex-1">
                  <label className="label" htmlFor={`fg-k${i}`}>{W.figKey[L]}</label>
                  <select id={`fg-k${i}`} className="input" value={r.k} onChange={(e) => setRow(i, { k: e.target.value as Row['k'] })}>
                    {ROOT_KEYS.map((k) => <option key={k} value={k}>{keyLabel(k)}</option>)}
                  </select>
                </div>
                <button className="btn-ghost h-10 w-10 shrink-0 p-0 text-red-600" aria-label={W.remove[L]} title={W.remove[L]} onClick={() => setRows(rows.filter((_, j) => j !== i))}><Trash2 size={16} /></button>
              </div>
              {r.k === 'custom' && <div className="col-span-2"><label className="label" htmlFor={`fg-l${i}`}>{W.figLabel[L]}</label><input id={`fg-l${i}`} className="input" maxLength={60} value={r.label} onChange={(e) => setRow(i, { label: e.target.value })} /></div>}
              <div><label className="label" htmlFor={`fg-v${i}`}>{W.number[L]}</label><input id={`fg-v${i}`} className="input" inputMode="decimal" aria-invalid={bad(r) || undefined} aria-describedby={bad(r) ? `fg-v${i}-bad` : undefined} value={r.v} onChange={(e) => setRow(i, { v: e.target.value })} />
                {bad(r) && <p id={`fg-v${i}-bad`} className="mt-1 text-sm text-red-700">{W.badNumber[L]}</p>}</div>
              <div><label className="label" htmlFor={`fg-y${i}`}>{W.year[L]}</label><input id={`fg-y${i}`} className="input" inputMode="numeric" maxLength={10} value={r.y} onChange={(e) => setRow(i, { y: e.target.value })} /></div>
              <div className="col-span-2">
                <label className="label" htmlFor={`fg-s${i}`}>{W.source[L]}</label>
                <select id={`fg-s${i}`} className="input" value={r.s} onChange={(e) => setRow(i, { s: e.target.value })}>
                  {Object.keys(SOURCE_W).map((k) => <option key={k} value={k}>{sourceText(k, L)}</option>)}
                  <option value="other">{W.otherSource[L]}</option>
                </select>
                {r.s === 'other' && <input className="input mt-2" maxLength={120} value={r.other} onChange={(e) => setRow(i, { other: e.target.value })} aria-label={W.source[L]} />}
              </div>
            </div>
          </div>
        ))}
        <button className="btn-outline min-h-11" onClick={() => setRows([...rows, { k: rows.length ? 'custom' : 'population', label: '', v: '', y: String(new Date().getFullYear()), s: 'office', other: '' }])}><Plus size={16} /> {W.addFigure[L]}</button>
      </div>
    </Modal>
  );
}
