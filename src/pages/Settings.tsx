import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Activity, Building2, Camera, Check, FileSignature, Hash, ImagePlus, KeyRound, Loader2, Palette, PanelLeft, Settings as SettingsIcon, ShieldCheck, Smartphone, Trash2, UserRound, ZoomIn, ZoomOut } from 'lucide-react';
import { api, ApiError, fmtDateTime, label, uploadFile, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { PALETTES, applyTheme } from '../lib/theme';
import { areaLine, levelTitle, livePosts, parseProfile, mainPosition, paperOf, postTitle, postsOf, profileSave, type OfficeProfile } from '../lib/profile';
import { placeError } from '../lib/area';
import type { Paper, Position } from '../../shared/positions';
import { PaperCard } from './settings/Paper';
import { OfficeAndPosts } from './settings/Posts';
import { DATE_STYLES, formatDate, type Lang } from '../lib/format';
import { resourceName } from '../lib/offline';
import { ErrorNote, Modal, Note, PageHeader, Segmented, Spinner, Tabs, toast } from '../components/ui';
import { Avatar } from '../components/Avatar';
import { Letterhead } from '../letters/Sheet';
import { Scaled, LANGS } from '../letters/Composer';
import { formatOutwardPreview } from './settingsUtil';
import { MobileWithCode } from '../components/Security';
import { said, PHONE_LINK } from '../lib/codeWords';
import { DeleteAccountCard } from '../components/DeleteAccount';
import { LegalLinks, NotGovernment } from '../components/NotGovernment';
import { InstallCard } from '../components/Offline';
import { UploadQualityCard } from '../components/UploadSettings';
import { VoiceSettingsCard } from '../components/Voice';
import { T } from '../../shared/library/types';

const uiL = (lang: string): Lang => (lang === 'mr' || lang === 'hi' ? lang : 'en');
/** The person's language, and a three-language text picker. */
const useL = () => { const { lang } = useSession(); const L = uiL(lang); return { L, tr: (en: string, mr: string, hi: string) => T(en, mr, hi)[L] }; };

const PALETTE_W: Record<string, [string, string, string, string, string, string]> = {
  teal: ['Teal', 'हिरवट निळा', 'हरा-नीला', 'Calm and trustworthy', 'शांत आणि विश्वासाचा', 'शांत और भरोसेमंद'],
  saffron: ['Saffron', 'भगवा', 'केसरिया', 'Warm and energetic', 'उबदार आणि उत्साही', 'गर्म और ऊर्जावान'],
  green: ['Green', 'हिरवा', 'हरा', 'Growth and nature', 'प्रगती आणि निसर्ग', 'प्रगति और प्रकृति'],
  blue: ['Blue', 'निळा', 'नीला', 'Clear and modern', 'स्वच्छ आणि आधुनिक', 'साफ़ और आधुनिक'],
  navy: ['Navy', 'गडद निळा', 'गहरा नीला', 'Formal and serious', 'औपचारिक आणि गंभीर', 'औपचारिक और गंभीर'],
  indigo: ['Indigo', 'जांभळट निळा', 'नील', 'Bold and creative', 'ठळक आणि कल्पक', 'साहसी और रचनात्मक'],
  maroon: ['Maroon', 'मरून', 'मैरून', 'Traditional and rich', 'पारंपरिक आणि भारदस्त', 'पारंपरिक और भव्य'],
  purple: ['Purple', 'जांभळा', 'बैंगनी', 'Royal and vibrant', 'शाही आणि चैतन्यपूर्ण', 'शाही और जीवंत'],
  sky: ['Sky blue', 'आकाशी', 'आसमानी', 'Fresh and light', 'ताजा आणि हलका', 'ताज़ा और हल्का'],
  slate: ['Graphite', 'राखाडी', 'स्लेटी', 'Neutral and quiet', 'साधा आणि शांत', 'सादा और शांत'],
};
const ACTION_W: Record<string, [string, string, string]> = {
  create: ['added', 'जोडले', 'जोड़ा'], update: ['changed', 'बदलले', 'बदला'], delete: ['deleted', 'काढून टाकले', 'हटाया'], cancel: ['cancelled', 'रद्द केले', 'रद्द किया'],
  finalize: ['finalised', 'अंतिम केले', 'अंतिम किया'], stage: ['moved to a new stage', 'पुढच्या टप्प्यावर नेले', 'अगले चरण में ले गए'], attach: ['added a file to', 'फाईल जोडली', 'फ़ाइल जोड़ी'],
  // Team (worker/team.ts)
  member_invite: ['sent a link to join', 'सामील होण्याची लिंक पाठवली', 'जुड़ने का लिंक भेजा'], member_add: ['approved', 'मंजुरी दिली', 'मंज़ूरी दी'],
  member_update: ['changed', 'बदलले', 'बदला'], member_remove: ['removed', 'काढले', 'हटाया'], member_join: ['joined', 'सामील झाले', 'जुड़े'],
  member_request: ['asked to join', 'सामील होण्याची विनंती केली', 'जुड़ने का अनुरोध किया'], handover: ['handed over charge', 'पदभार सोपवला', 'पदभार सौंपा'],
};
const wordOf = (m: Record<string, string[]>, v: unknown, L: Lang) => m[String(v ?? '')]?.[L === 'mr' ? 1 : L === 'hi' ? 2 : 0] ?? label(v);
const levelName = (l: string, L: Lang) => levelTitle(l, L) || T('Other', 'इतर', 'अन्य')[L];

type Tab = 'theme' | 'letterhead' | 'numbers' | 'office' | 'me' | 'activity' | 'device';

export function SettingsPage() {
  const { mayDo } = useOffice();
  const { t } = useSession();
  const { L, tr } = useL();
  const [sp, setSp] = useSearchParams();
  const tab = (sp.get('tab') as Tab) || (mayDo('office.settings') ? 'theme' : 'me');
  const setTab = (k: Tab) => { sp.set('tab', k); setSp(sp, { replace: true }); };
  const items: { k: Tab; l: React.ReactNode }[] = [
    ...(mayDo('office.settings') ? [
      { k: 'theme' as Tab, l: <><Palette size={15} /> {tr('Theme & colours', 'रंग व थीम', 'थीम और रंग')}</> },
      { k: 'letterhead' as Tab, l: <><FileSignature size={15} /> {tr('Letterhead', 'लेटरहेड', 'लेटरहेड')}</> },
    ] : []),
    ...(mayDo('papers.numbering') ? [
      { k: 'numbers' as Tab, l: <><Hash size={15} /> {tr('Inward / outward numbers', 'आवक / जावक क्रमांक', 'आवक / जावक क्रमांक')}</> },
    ] : []),
    { k: 'office', l: <><Building2 size={15} /> {tr('Office and posts', 'कार्यालय व पदे', 'कार्यालय और पद')}</> },
    { k: 'me', l: <><UserRound size={15} /> {tr('My profile', 'माझी माहिती', 'मेरी प्रोफ़ाइल')}</> },
    { k: 'device', l: <><Smartphone size={15} /> {tr('This phone', 'हा फोन', 'यह फ़ोन')}</> },
    ...(mayDo('office.activity') ? [{ k: 'activity' as Tab, l: <><Activity size={15} /> {tr('Activity log', 'कामकाजाची नोंद', 'गतिविधि रिकॉर्ड')}</> }] : []),
  ];
  return (
    <div>
      <PageHeader icon={<SettingsIcon size={22} />} title={t('Settings')} />
      <Tabs value={tab} onChange={setTab} items={items} />
      {tab === 'theme' && mayDo('office.settings') && <ThemeSettings />}
      {tab === 'letterhead' && mayDo('office.settings') && <LetterheadSettings />}
      {tab === 'numbers' && mayDo('papers.numbering') && <NumberSettings />}
      {tab === 'office' && <OfficeAndPosts L={L} />}
      {tab === 'me' && <MySettings />}
      {tab === 'device' && <DeviceSettings />}
      {tab === 'activity' && mayDo('office.activity') && <ActivityLog />}
    </div>
  );
}

// Settings kept on this phone or computer only: upload size, install as an app, voice.
// Each card belongs to its feature (files, offline, voice) and is filled in there.
function DeviceSettings() {
  return (
    <div className="grid max-w-3xl gap-4">
      <InstallCard />
      <UploadQualityCard />
      <VoiceSettingsCard />
    </div>
  );
}

function LetterheadSettings() {
  const { base } = useOffice();
  const { refresh } = useSession();
  const { profile: saved, img, office } = useBrand();
  const [p, setP] = useState<OfficeProfile>(saved);
  const [lang, setLang] = useState<Lang>(saved.default_lang ?? 'mr');
  const [busy, setBusy] = useState(false);
  const [upl, setUpl] = useState<string | null>(null);
  const [sp, setSp] = useSearchParams();
  const { L, tr } = useL();
  const dirty = JSON.stringify(p) !== JSON.stringify(saved);
  useEffect(() => { applyTheme(p.theme); return () => applyTheme(saved.theme); }, [p.theme, saved.theme]);
  // After a save the server's copy (cleaned) is what is shown.
  const savedJson = JSON.stringify(saved);
  const [shown, setShown] = useState(savedJson);
  if (shown !== savedJson) { setShown(savedJson); setP(saved); }

  // The post whose letterhead and paper are shown (with 2+ posts, chips; ?post= from Office and posts).
  const posts = livePosts(office, p);
  const post = posts.find((x) => x.id === sp.get('post')) ?? mainPosition(office, p);
  const pickPost = (id: string) => { sp.set('post', id); setSp(sp, { replace: true }); };
  const paper = paperOf(p, post.id);
  const setPaper = (np: Paper) => setP({ ...p, paper: { ...(p.paper ?? {}), [post.id]: np } });
  const plh = post.lh?.[lang] ?? {};
  const setPost = (patch: (x: Position) => Position) => setP({ ...p, positions: postsOf(office, p).map((x) => (x.id === post.id ? patch(x) : x)) });
  const setPostLh = (k: 'designation' | 'line2' | 'address', v: string) => setPost((x) => {
    const lines = { ...(x.lh?.[lang] ?? {}), [k]: v };
    if (!v) delete lines[k];
    const lh = { ...(x.lh ?? {}), [lang]: lines };
    if (!Object.keys(lines).length) delete lh[lang];
    return { ...x, lh };
  });

  const lh = p.lh?.[lang] ?? {};
  const setLh = (k: string, v: string) => setP({ ...p, lh: { ...(p.lh ?? {}), [lang]: { ...lh, [k]: v } } });

  async function save() {
    setBusy(true);
    try { await api.patch(`${base}/info`, profileSave(office, saved, p)); await refresh(); toast(tr('Letterhead saved', 'लेटरहेड जतन केले', 'लेटरहेड सहेजा गया')); } catch (e) { toast(placeError(e, L), 'error'); } finally { setBusy(false); }
  }
  async function upload(kind: 'logo_key' | 'photo_key' | 'signature_key' | 'stamp_key' | 'post_logo', file: File | undefined, clean: boolean) {
    if (!file) return;
    setUpl(kind);
    try {
      const blob = clean ? await removeWhite(file) : file;
      const up = await uploadFile(base, blob, `${kind.replace('_key', '')}.${clean ? 'png' : (file.name.split('.').pop() || 'png')}`, { keep: true });
      if (kind === 'post_logo') setPost((x) => ({ ...x, logo_key: up.file_key }));
      else setP((x) => ({ ...x, [kind]: up.file_key }));
    } catch (e) { toast((e as Error).message, 'error'); } finally { setUpl(null); }
  }

  const ph = {
    name: office.leader_name,
    designation: postTitle(post, lang) || tr('e.g. MLA', 'उदा. आमदार', 'जैसे विधायक'),
    line2: areaLine(post, lang) || tr('Constituency, district', 'मतदारसंघ, जिल्हा', 'निर्वाचन क्षेत्र, जिला'),
  };
  const postName = postTitle(post, L) || levelName(post.kind, L);
  const postText = (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs text-slate-500">{tr('Empty lines use the post and its area.', 'रिकाम्या ओळींसाठी पद व त्याचे क्षेत्र वापरले जाते.', 'खाली पंक्तियों में पद और उसका क्षेत्र लिया जाता है.')}</span>
        <Segmented value={lang} onChange={setLang} items={LANGS} size="sm" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><label className="label" htmlFor="lh-desig">{tr('Designation', 'पद', 'पद')}</label><input id="lh-desig" className="input" maxLength={150} value={plh.designation ?? ''} placeholder={ph.designation} onChange={(e) => setPostLh('designation', e.target.value)} /></div>
        <div><label className="label" htmlFor="lh-line2">{tr('Second line (constituency, party…)', 'दुसरी ओळ (मतदारसंघ, पक्ष…)', 'दूसरी पंक्ति (क्षेत्र, पार्टी…)')}</label><input id="lh-line2" className="input" maxLength={150} value={plh.line2 ?? ''} placeholder={ph.line2} onChange={(e) => setPostLh('line2', e.target.value)} /></div>
      </div>
      <div><label className="label" htmlFor="lh-paddr">{tr('Address for this post (optional)', 'या पदाचा पत्ता (हवा असल्यास)', 'इस पद का पता (चाहें तो)')}</label><input id="lh-paddr" className="input" maxLength={150} value={plh.address ?? ''} placeholder={lh.address || undefined} onChange={(e) => setPostLh('address', e.target.value)} /></div>
      <div className="max-w-[12rem]">
        <ImageSlot label={tr('Logo for this post (optional, e.g. party symbol)', 'या पदाचा लोगो (हवा असल्यास, उदा. पक्ष चिन्ह)', 'इस पद का लोगो (चाहें तो, जैसे पार्टी चिह्न)')} src={img(post.logo_key)} busy={upl === 'post_logo'} removeLabel={tr('Remove', 'काढा', 'हटाएँ')}
          onPick={(f) => upload('post_logo', f, false)} onClear={() => setPost((x) => { const y = { ...x }; delete y.logo_key; return y; })} />
      </div>
    </div>
  );

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="min-w-0 space-y-5">
        <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs text-sky-900"><ShieldCheck size={15} className="mt-px shrink-0" /> {tr('To protect the letterhead, signature and stamp, saving them asks you to confirm it is you (a code on WhatsApp or SMS, or your password until codes are set up). The paper needs no code.', 'लेटरहेड, सही आणि शिक्का सुरक्षित ठेवण्यासाठी, ते जतन करताना तुम्हीच आहात याची खात्री विचारली जाते (WhatsApp किंवा SMS वर कोड, किंवा कोड सुरू होईपर्यंत तुमचा पासवर्ड). कागदासाठी कोड लागत नाही.', 'लेटरहेड, हस्ताक्षर और मुहर सुरक्षित रखने के लिए, इन्हें सहेजते समय पूछा जाता है कि आप ही हैं (WhatsApp या SMS पर कोड, या कोड शुरू होने तक आपका पासवर्ड). काग़ज़ के लिए कोड नहीं लगता.')}</div>
        {posts.length > 1 && (
          <div>
            <div className="label">{tr('Letterhead for', 'लेटरहेड कोणत्या पदाचे', 'लेटरहेड किस पद का')}</div>
            <div className="flex flex-wrap gap-2" role="tablist">
              {posts.map((x) => (
                <button key={x.id} role="tab" aria-selected={x.id === post.id} onClick={() => pickPost(x.id)}
                  className={`min-h-10 rounded-full border px-3.5 py-1.5 text-sm font-medium ${x.id === post.id ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white text-slate-700 hover:border-slate-400'}`}>
                  {postTitle(x, L) || levelName(x.kind, L)}
                </button>
              ))}
            </div>
          </div>
        )}
        <PaperCard paper={paper} onChange={setPaper} L={L} title={posts.length > 1 ? postName : undefined} />

        <div className="card space-y-3 p-4 sm:p-5">
          {paper.printed ? (
            <details>
              <summary className="flex min-h-11 cursor-pointer items-center font-semibold">{tr('Letterhead the app prints (for plain paper and PDF copies)', 'ॲप छापत असलेले लेटरहेड (साध्या कागदासाठी व PDF प्रतींसाठी)', 'ऐप जो लेटरहेड छापता है (सादे काग़ज़ और PDF प्रतियों के लिए)')}</summary>
              <div className="pt-2">{postText}</div>
            </details>
          ) : (
            <>
              <h3 className="font-semibold">{tr('Letterhead text for this post', 'या पदाचा लेटरहेड मजकूर', 'इस पद का लेटरहेड पाठ')}{posts.length > 1 ? <span className="font-normal text-slate-500"> · {postName}</span> : null}</h3>
              {postText}
            </>
          )}
        </div>

        <div className="card space-y-4 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">{tr('Same on every letterhead', 'प्रत्येक लेटरहेडवर सारखे', 'हर लेटरहेड पर एक जैसा')}</h3>
            <Segmented value={lang} onChange={setLang} items={LANGS} size="sm" />
          </div>
          <div>
            <div className="label">{tr('Letterhead style', 'लेटरहेडची रचना', 'लेटरहेड की बनावट')}</div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(['classic', 'band', 'modern', 'minimal'] as const).map((s) => (
                <button key={s} onClick={() => setP({ ...p, letterhead_style: s })}
                  className={`rounded-lg border p-2 text-left text-sm capitalize ${(p.letterhead_style ?? 'classic') === s ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-100' : 'border-slate-200 hover:border-slate-400'}`}>
                  <StyleThumb s={s} />
                  <div className="mt-1.5 font-medium">{STYLE_W[s][L === 'mr' ? 1 : L === 'hi' ? 2 : 0]}</div>
                </button>
              ))}
            </div>
          </div>
          <p className="text-xs text-slate-500">{tr('Write the letterhead in each language you send letters in. Empty lines use your office details.', 'ज्या ज्या भाषेत पत्रे पाठवता त्या प्रत्येक भाषेत लेटरहेड लिहा. रिकाम्या ओळींसाठी कार्यालयाची माहिती वापरली जाते.', 'जिस भी भाषा में पत्र भेजते हैं, उसमें लेटरहेड लिखें. खाली पंक्तियों में कार्यालय की जानकारी ली जाती है.')}</p>
          <div><label className="label" htmlFor="lh-name">{tr('Name on letterhead', 'लेटरहेडवरील नाव', 'लेटरहेड पर नाम')}</label><input id="lh-name" className="input" value={lh.name ?? ''} placeholder={ph.name} onChange={(e) => setLh('name', e.target.value)} /></div>
          <div><label className="label" htmlFor="lh-addr">{tr('Office address', 'कार्यालयाचा पत्ता', 'कार्यालय का पता')}</label><input id="lh-addr" className="input" value={lh.address ?? ''} onChange={(e) => setLh('address', e.target.value)} placeholder={tr('Office address for the letterhead', 'लेटरहेडसाठी कार्यालयाचा पत्ता', 'लेटरहेड के लिए कार्यालय का पता')} /></div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div><label className="label" htmlFor="lh-phone">{tr('Phone', 'फोन', 'फ़ोन')}</label><input id="lh-phone" className="input" value={p.phone ?? ''} onChange={(e) => setP({ ...p, phone: e.target.value })} /></div>
            <div><label className="label" htmlFor="lh-email">{tr('Email', 'ईमेल', 'ईमेल')}</label><input id="lh-email" className="input" value={p.email ?? ''} onChange={(e) => setP({ ...p, email: e.target.value })} /></div>
            <div><label className="label" htmlFor="lh-web">{tr('Website / social', 'वेबसाइट / सोशल मीडिया', 'वेबसाइट / सोशल मीडिया')}</label><input id="lh-web" className="input" value={p.website ?? ''} onChange={(e) => setP({ ...p, website: e.target.value })} /></div>
          </div>
          <div><label className="label" htmlFor="lh-footer">{tr('Footer line (optional)', 'तळटीप (हवी असल्यास)', 'नीचे की पंक्ति (चाहें तो)')}</label><input id="lh-footer" className="input" value={p.footer ?? ''} onChange={(e) => setP({ ...p, footer: e.target.value })} placeholder={tr('e.g. Jansampark office: open Mon to Sat, 10 am to 6 pm', 'उदा. जनसंपर्क कार्यालय: सोमवार ते शनिवार, सकाळी 10 ते सायं. 6', 'जैसे जनसंपर्क कार्यालय: सोमवार से शनिवार, सुबह 10 से शाम 6')} /></div>
          <div>
            <div className="label">{tr('Logo, photo, signature and stamp', 'लोगो, फोटो, सही आणि शिक्का', 'लोगो, फ़ोटो, हस्ताक्षर और मुहर')}</div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {([
                ['logo_key', tr('Logo / party symbol', 'लोगो / पक्ष चिन्ह', 'लोगो / पार्टी चिह्न'), false],
                ['photo_key', tr('Leader photo', 'नेत्यांचा फोटो', 'नेता की फ़ोटो'), false],
                ['signature_key', tr('Signature', 'सही', 'हस्ताक्षर'), true],
                ['stamp_key', tr('Office stamp', 'कार्यालयाचा शिक्का', 'कार्यालय की मुहर'), true],
              ] as const).map(([k, l, clean]) => (
                <ImageSlot key={k} label={l} src={img(p[k])} busy={upl === k} hint={clean ? tr('White background is removed', 'पांढरी पार्श्वभूमी काढली जाते', 'सफ़ेद पृष्ठभूमि हटाई जाती है') : undefined} removeLabel={tr('Remove', 'काढा', 'हटाएँ')}
                  onPick={(f) => upload(k, f, clean)} onClear={() => setP({ ...p, [k]: undefined })} />
              ))}
            </div>
            <p className="mt-3 text-xs text-slate-500">{tr('For the signature, sign in dark ink on plain white paper and take a clear photo. The signature is printed only when you tick “Add signature image” on a letter.', 'सहीसाठी साध्या पांढऱ्या कागदावर गडद शाईने सही करून स्पष्ट फोटो काढा. पत्रावर “सहीचे चित्र जोडा” निवडल्यावरच सही छापली जाते.', 'हस्ताक्षर के लिए सादे सफ़ेद काग़ज़ पर गहरी स्याही से हस्ताक्षर करके साफ़ फ़ोटो लें. पत्र पर “हस्ताक्षर की छवि जोड़ें” चुनने पर ही हस्ताक्षर छपता है.')}</p>
          </div>
        </div>

        <div className="card space-y-3 p-4 sm:p-5">
          <h3 className="font-semibold">{tr('Letter defaults', 'पत्रांसाठी नेहमीची निवड', 'पत्रों की सामान्य पसंद')}</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label" htmlFor="lh-lang">{tr('Default letter language', 'पत्राची नेहमीची भाषा', 'पत्र की सामान्य भाषा')}</label>
              <select id="lh-lang" className="input" value={p.default_lang ?? 'mr'} onChange={(e) => setP({ ...p, default_lang: e.target.value as Lang })}>
                {LANGS.map((l) => <option key={l.k} value={l.k}>{l.l}</option>)}
              </select>
            </div>
            <div>
              <label className="label" htmlFor="lh-date">{tr('Date style', 'तारखेची पद्धत', 'तारीख़ का ढंग')}</label>
              <select id="lh-date" className="input" value={p.date_style ?? 'dmy_slash'} onChange={(e) => setP({ ...p, date_style: e.target.value })}>
                {DATE_STYLES.map((s) => <option key={s.k} value={s.k}>{formatDate('2026-12-04', p.default_lang ?? 'mr', s.k, !!p.dev_digits)}</option>)}
              </select>
            </div>
          </div>
          <label className="flex min-h-10 items-center gap-2 text-sm"><input type="checkbox" checked={!!p.dev_digits} onChange={(e) => setP({ ...p, dev_digits: e.target.checked })} /> {tr('Use Devanagari digits (०१२३) in Marathi and Hindi dates', 'मराठी व हिंदी तारखांमध्ये देवनागरी अंक (०१२३) वापरा', 'मराठी और हिंदी तारीख़ों में देवनागरी अंक (०१२३) लिखें')}</label>
          <p className="text-xs text-slate-500">{tr('Outward and inward number formats are under', 'आवक व जावक क्रमांकांची पद्धत येथे आहे:', 'आवक और जावक क्रमांक का ढंग यहाँ है:')} <b>{tr('Inward / outward numbers', 'आवक / जावक क्रमांक', 'आवक / जावक क्रमांक')}</b>.</p>
        </div>
      </div>

      <div className="min-w-0 xl:sticky xl:top-4 xl:self-start">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="font-semibold">{tr('Preview', 'नमुना', 'नमूना')}</h3>
          <button className="btn-primary min-h-11" onClick={save} disabled={busy || !dirty}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} {dirty ? tr('Save letterhead', 'लेटरहेड जतन करा', 'लेटरहेड सहेजें') : tr('Saved', 'जतन केले', 'सहेजा गया')}</button>
        </div>
        <div className="overflow-hidden rounded-xl bg-slate-200/70">
          <Scaled>
            <div className="sheet" style={{ minHeight: 420 }}>
              {paper.printed
                ? <div style={{ height: `${paper.top_mm - 14}mm`, margin: '0 -18mm', background: 'repeating-linear-gradient(135deg,#e2e8f0 0 8px,#f1f5f9 8px 16px)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', paddingBottom: '3mm', color: '#64748b', fontSize: '11pt', fontFamily: 'var(--font-sans)' }}>{tr('Your printed letterhead', 'तुमचे छापील लेटरहेड', 'आपका छपा लेटरहेड')} ({(paper.top_mm / 10).toFixed(1)} {tr('cm', 'सेमी', 'सेमी')})</div>
                : <Letterhead profile={p} office={office} lang={lang} img={img} postIds={[post.id]} />}
              <div style={{ fontSize: '12pt', lineHeight: 1.7, color: '#555', fontFamily: 'var(--font-serif)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}><span>{lang === 'en' ? 'Ref. No.' : lang === 'hi' ? 'पत्रांक' : 'जा.क्र.'}: {formatOutwardPreview(p.outward_format)}</span><span>{lang === 'en' ? 'Date' : 'दिनांक'}: {formatDate('2026-12-04', lang, (p.date_style as 'dmy_slash') ?? 'dmy_slash', !!p.dev_digits)}</span></div>
                <div style={{ marginTop: 24, height: 10, background: '#eef2f7', borderRadius: 4, width: '70%' }} />
                <div style={{ marginTop: 10, height: 10, background: '#eef2f7', borderRadius: 4 }} />
                <div style={{ marginTop: 10, height: 10, background: '#eef2f7', borderRadius: 4, width: '90%' }} />
                <div style={{ marginTop: 10, height: 10, background: '#eef2f7', borderRadius: 4, width: '80%' }} />
              </div>
            </div>
          </Scaled>
        </div>
        {paper.printed && paper.pdf_lh !== false && <p className="mt-2 text-xs text-slate-500">{tr('PDF and WhatsApp copies get the letterhead the app prints.', 'PDF व WhatsApp प्रतींवर ॲप छापत असलेले लेटरहेड येते.', 'PDF और WhatsApp प्रतियों पर ऐप वाला लेटरहेड आता है.')}</p>}
        {dirty && <div className="mt-3"><Note tone="warn">{tr('You have changes that are not saved yet.', 'काही बदल अजून जतन केलेले नाहीत.', 'कुछ बदलाव अभी सहेजे नहीं गए हैं.')}</Note></div>}
      </div>
    </div>
  );
}

function StyleThumb({ s }: { s: string }) {
  const c = 'var(--color-brand-600)';
  return (
    <div className="h-14 rounded border border-slate-200 bg-white p-1.5">
      {s === 'band' && <div className="h-5 rounded-sm" style={{ background: c }} />}
      {s === 'classic' && <><div className="mx-auto h-1.5 w-2/3 rounded" style={{ background: c }} /><div className="mx-auto mt-1 h-1 w-1/2 rounded bg-slate-300" /><div className="mt-1.5 h-0.5" style={{ background: c }} /></>}
      {s === 'modern' && <div className="flex gap-1"><div className="h-5 w-5 rounded bg-slate-200" /><div className="flex-1"><div className="h-1.5 w-2/3 rounded" style={{ background: c }} /><div className="mt-1 h-1 w-1/2 rounded bg-slate-300" /></div><div className="w-1/4 space-y-0.5"><div className="h-0.5 bg-slate-300" /><div className="h-0.5 bg-slate-300" /></div></div>}
      {s === 'minimal' && <><div className="h-1.5 w-1/2 rounded bg-slate-700" /><div className="mt-1 h-1 w-1/3 rounded bg-slate-300" /><div className="mt-1.5 h-px" style={{ background: c }} /></>}
      <div className="mt-1.5 space-y-0.5"><div className="h-0.5 bg-slate-100" /><div className="h-0.5 bg-slate-100" /></div>
    </div>
  );
}

const STYLE_W: Record<string, [string, string, string]> = { classic: ['Classic', 'पारंपरिक', 'पारंपरिक'], band: ['Colour band', 'रंगीत पट्टा', 'रंगीन पट्टी'], modern: ['Modern', 'आधुनिक', 'आधुनिक'], minimal: ['Simple', 'साधे', 'सादा'] };

function ImageSlot({ label: l, src, busy, hint, removeLabel, onPick, onClear }: { label: string; src?: string; busy: boolean; hint?: string; removeLabel: string; onPick: (f?: File) => void; onClear: () => void }) {
  const ref = useRef<HTMLInputElement>(null);
  return (
    <div>
      <div className="mb-1 text-xs font-medium text-slate-600">{l}</div>
      <button onClick={() => ref.current?.click()} className="relative flex h-24 w-full items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-[repeating-conic-gradient(#f1f5f9_0_25%,white_0_50%)] bg-[length:14px_14px] hover:border-brand-400">
        {busy ? <Loader2 className="animate-spin text-slate-400" /> : src ? <img src={src} alt="" className="max-h-20 max-w-[90%] object-contain" /> : <ImagePlus className="text-slate-400" />}
      </button>
      <input ref={ref} type="file" accept="image/*" className="hidden" onChange={(e) => { onPick(e.target.files?.[0]); e.target.value = ''; }} />
      <div className="mt-1 flex items-center justify-between gap-1">
        <span className="truncate text-[10.5px] text-slate-400">{hint}</span>
        {src && <button type="button" onClick={onClear} className="-m-2 flex h-9 w-9 items-center justify-center text-slate-400 hover:text-red-600" aria-label={removeLabel} title={removeLabel}><Trash2 size={15} /></button>}
      </div>
    </div>
  );
}

/** Make the white paper behind a signature or stamp transparent, and crop to the ink. */
async function removeWhite(file: File): Promise<Blob> {
  const bmp = await createImageBitmap(file, { imageOrientation: 'from-image' });
  const s = Math.min(1, 1200 / Math.max(bmp.width, bmp.height));
  const c = document.createElement('canvas');
  c.width = Math.round(bmp.width * s); c.height = Math.round(bmp.height * s);
  const ctx = c.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(bmp, 0, 0, c.width, c.height);
  const im = ctx.getImageData(0, 0, c.width, c.height);
  const d = im.data;
  // Paper brightness: 90th percentile of luminance
  const hist = new Uint32Array(256);
  for (let i = 0; i < d.length; i += 4) hist[(0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2]) | 0]++;
  let acc = 0, paper = 230;
  for (let i = 0; i < 256; i++) { acc += hist[i]; if (acc > (d.length / 4) * 0.9) { paper = i; break; } }
  let minX = c.width, minY = c.height, maxX = 0, maxY = 0;
  for (let y = 0; y < c.height; y++) for (let x = 0; x < c.width; x++) {
    const i = (y * c.width + x) * 4;
    const L = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    const a = Math.max(0, Math.min(1, (paper - 12 - L) / 60));
    d[i + 3] = Math.round(a * 255);
    if (a > 0.3) { if (x < minX) minX = x; if (x > maxX) maxX = x; if (y < minY) minY = y; if (y > maxY) maxY = y; }
  }
  ctx.putImageData(im, 0, 0);
  const pad = 8;
  const w = maxX > minX ? maxX - minX + pad * 2 : c.width, h = maxY > minY ? maxY - minY + pad * 2 : c.height;
  const out = document.createElement('canvas');
  out.width = w; out.height = h;
  out.getContext('2d')!.drawImage(c, maxX > minX ? minX - pad : 0, maxY > minY ? minY - pad : 0, w, h, 0, 0, w, h);
  return new Promise((res, rej) => out.toBlob((b) => (b ? res(b) : rej(new Error('Image error'))), 'image/png'));
}

function MySettings() {
  const { me, refresh, lang } = useSession();
  const { L, tr } = useL();
  const { office } = useOffice();
  const sms = !!me?.sms;
  const [name, setName] = useState(me?.user?.full_name ?? '');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [sent, setSent] = useState<{ otp_id: string; test_code?: string; channel?: 'whatsapp' | 'sms'; sms_backup?: boolean } | null>(null);
  const [changing, setChanging] = useState(false);
  const [pw, setPw] = useState({ a: '', b: '' });
  const [busy, setBusy] = useState<string | null>(null);
  async function run(k: string, fn: () => Promise<unknown>, ok: string) {
    setBusy(k);
    try { await fn(); await refresh(); toast(ok); return true; } catch (err) { toast(said(err, L), 'error'); return false; } finally { setBusy(null); }
  }
  const u = me?.user;
  return (
    <div className="grid max-w-4xl gap-4 lg:grid-cols-2">
      <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs text-sky-900 lg:col-span-2"><ShieldCheck size={15} className="mt-px shrink-0" />
        {sms ? tr('Changing your name, mobile number or password asks you to confirm it is you with a code on WhatsApp or SMS. Your photo can be changed any time.', 'नाव, मोबाईल नंबर किंवा पासवर्ड बदलताना WhatsApp किंवा SMS वरील कोडने तुम्हीच आहात याची खात्री विचारली जाते. फोटो कधीही बदलता येतो.', 'नाम, मोबाइल नंबर या पासवर्ड बदलते समय WhatsApp या SMS पर कोड से पूछा जाता है कि आप ही हैं. फ़ोटो कभी भी बदल सकते हैं.')
          : tr('Changing your name, mobile number or password asks you to confirm it is you with your password. Your photo can be changed any time.', 'नाव, मोबाईल नंबर किंवा पासवर्ड बदलताना पासवर्डने तुम्हीच आहात याची खात्री विचारली जाते. फोटो कधीही बदलता येतो.', 'नाम, मोबाइल नंबर या पासवर्ड बदलते समय पासवर्ड से पूछा जाता है कि आप ही हैं. फ़ोटो कभी भी बदल सकते हैं.')}</div>
      <div className="card space-y-4 p-4 sm:p-5">
        <h3 className="flex items-center gap-2 font-semibold"><UserRound size={17} className="text-brand-600" /> {tr('Profile', 'प्रोफाइल', 'प्रोफ़ाइल')}</h3>
        <PhotoCard name={u?.full_name} photo={u?.avatar ?? null} partyId={parseProfile(office).party_id} onSaved={refresh} />
        <form className="space-y-3" onSubmit={(e) => { e.preventDefault(); run('name', () => api.patch('/me', { full_name: name }), tr('Name saved', 'नाव जतन केले', 'नाम सहेजा गया')); }}>
          <div><label className="label">{tr('Full name', 'पूर्ण नाव', 'पूरा नाम')}</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></div>
          {u?.email && <div className="break-all text-xs text-slate-500">{tr('Email', 'ईमेल', 'ईमेल')}: <b className="text-slate-700">{u.email}</b></div>}
          <button className="btn-primary" disabled={busy === 'name' || !name.trim() || name === u?.full_name}>{tr('Save name', 'नाव जतन करा', 'नाम सहेजें')}</button>
        </form>
      </div>
      <div className="card space-y-3 p-4 sm:p-5">
        <h3 className="flex items-center gap-2 font-semibold"><Smartphone size={17} className="text-emerald-600" /> {tr('Mobile number', 'मोबाईल नंबर', 'मोबाइल नंबर')}</h3>
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <span className="font-mono text-base text-slate-900">+91 {u?.phone}</span>
          {u?.phone_verified ? <span className="chip bg-emerald-100 text-emerald-800">{tr('Verified', 'पडताळला', 'सत्यापित')}</span> : <span className="chip bg-amber-100 text-amber-800">{sms ? tr('Not verified', 'पडताळला नाही', 'सत्यापित नहीं') : tr('Saved', 'जतन केला', 'सहेजा गया')}</span>}
        </div>
        {/* An account made from an office link (no email) logs in by this number: without codes it cannot be changed. */}
        {!sms && u && !u.email ? <p className="text-xs text-slate-600">{tr(...PHONE_LINK)}</p> : !changing ? (
          <button className="btn-outline btn-sm" onClick={() => setChanging(true)}>{u?.phone_verified || !sms ? tr('Change number', 'नंबर बदला', 'नंबर बदलें') : tr('Verify or change number', 'नंबर पडताळा किंवा बदला', 'नंबर सत्यापित करें या बदलें')}</button>
        ) : (
          <form className="space-y-2" onSubmit={async (e) => { e.preventDefault(); if (await run('phone', () => api.post('/me/phone', { phone, otp_id: sent?.otp_id, code }), tr('Mobile number saved', 'मोबाईल नंबर जतन केला', 'मोबाइल नंबर सहेजा गया'))) { setChanging(false); setSent(null); setCode(''); setPhone(''); } }}>
            <MobileWithCode phone={phone} setPhone={setPhone} code={code} setCode={setCode} sms={sms} sent={sent}
              send={async (channel) => { const r = await api.post<NonNullable<typeof sent>>('/me/otp', { purpose: 'phone', phone, channel, lang }); setSent(r); setCode(''); return r; }} />
            <div className="flex gap-2"><button className="btn-primary btn-sm" disabled={busy === 'phone' || !/^[6-9]\d{9}$/.test(phone) || (sms && (!sent || code.length < 4))}>{tr('Save number', 'नंबर जतन करा', 'नंबर सहेजें')}</button><button type="button" className="btn-ghost btn-sm" onClick={() => setChanging(false)}>{tr('Cancel', 'रद्द करा', 'रद्द करें')}</button></div>
          </form>
        )}
      </div>
      <form className="card space-y-3 p-4 sm:p-5" onSubmit={async (e) => { e.preventDefault(); if (pw.a !== pw.b) { toast(tr('The two passwords do not match', 'दोन्ही पासवर्ड जुळत नाहीत', 'दोनों पासवर्ड मेल नहीं खाते'), 'error'); return; } if (await run('pw', () => api.post('/me/password', { new_password: pw.a }), tr('Password changed. Other devices were logged out.', 'पासवर्ड बदलला. इतर फोन व संगणकांवरून बाहेर काढले.', 'पासवर्ड बदल गया. दूसरे फ़ोन और कंप्यूटर से लॉग आउट किया गया.'))) setPw({ a: '', b: '' }); }}>
        <h3 className="flex items-center gap-2 font-semibold"><KeyRound size={17} className="text-violet-600" /> {tr('Password', 'पासवर्ड', 'पासवर्ड')}</h3>
        <div><label className="label">{tr('New password', 'नवीन पासवर्ड', 'नया पासवर्ड')}</label><input className="input" type="password" autoComplete="new-password" minLength={8} value={pw.a} onChange={(e) => setPw({ ...pw, a: e.target.value })} /></div>
        <div><label className="label">{tr('Type it again', 'पुन्हा लिहा', 'फिर से लिखें')}</label><input className="input" type="password" autoComplete="new-password" minLength={8} value={pw.b} onChange={(e) => setPw({ ...pw, b: e.target.value })} /></div>
        <p className="text-xs text-slate-500">{tr('At least 8 letters or numbers.', 'किमान 8 अक्षरे किंवा अंक.', 'कम से कम 8 अक्षर या अंक.')}</p>
        <button className="btn-primary" disabled={busy === 'pw' || pw.a.length < 8}>{tr('Change password', 'पासवर्ड बदला', 'पासवर्ड बदलें')}</button>
      </form>
      <DeleteAccountCard />
      <div className="space-y-1 px-1 lg:col-span-2"><NotGovernment className="text-center" /><LegalLinks /></div>
    </div>
  );
}

// ---------- Profile photo ----------
const PH = {
  title: T('Profile photo', 'प्रोफाइल फोटो', 'प्रोफ़ाइल फ़ोटो'),
  none: T('No photo yet. Your party badge or first letter is shown instead.', 'अजून फोटो नाही. त्याऐवजी पक्षाचे चिन्ह किंवा नावाचे पहिले अक्षर दिसते.', 'अभी फ़ोटो नहीं है. इसकी जगह पार्टी का चिह्न या नाम का पहला अक्षर दिखता है.'),
  has: T('Shown to your team and at the top of the app.', 'तुमच्या टीमला आणि ॲपच्या वरच्या भागात दिसतो.', 'आपकी टीम को और ऐप में ऊपर दिखती है.'),
  camera: T('Take photo', 'फोटो काढा', 'फ़ोटो लें'),
  gallery: T('Choose from gallery', 'गॅलरीतून निवडा', 'गैलरी से चुनें'),
  remove: T('Remove photo', 'फोटो हटवा', 'फ़ोटो हटाएँ'),
  removeAsk: T('Remove your profile photo?', 'तुमचा प्रोफाइल फोटो हटवायचा?', 'अपनी प्रोफ़ाइल फ़ोटो हटाएँ?'),
  removed: T('Photo removed', 'फोटो हटवला', 'फ़ोटो हटाई गई'),
  saved: T('Photo saved', 'फोटो जतन केला', 'फ़ोटो सहेजी गई'),
  crop: T('Fit your photo', 'फोटो जुळवा', 'फ़ोटो ठीक करें'),
  cropHint: T('Drag to move. Use the slider or two fingers to zoom.', 'हलवण्यासाठी ओढा. मोठा-लहान करण्यासाठी पट्टी किंवा दोन बोटे वापरा.', 'खिसकाने के लिए खींचें. बड़ा-छोटा करने के लिए पट्टी या दो उँगलियाँ इस्तेमाल करें.'),
  zoom: T('Zoom', 'मोठा / लहान', 'बड़ा / छोटा'),
  use: T('Use this photo', 'हा फोटो वापरा', 'यह फ़ोटो रखें'),
  cancel: T('Cancel', 'रद्द करा', 'रद्द करें'),
  bad: T('This photo could not be opened. Please choose another photo (JPEG or PNG).', 'हा फोटो उघडला नाही. कृपया दुसरा फोटो निवडा (JPEG किंवा PNG).', 'यह फ़ोटो नहीं खुली. कृपया दूसरी फ़ोटो चुनें (JPEG या PNG).'),
  saving: T('Saving…', 'जतन होत आहे…', 'सहेज रहे हैं…'),
};

function PhotoCard({ name, photo, partyId, onSaved }: { name?: string | null; photo: string | null; partyId?: string; onSaved: () => Promise<void> }) {
  const { L } = useL();
  const cam = useRef<HTMLInputElement>(null);
  const gal = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  async function save(avatar: string | null) {
    setBusy(true);
    try { await api.patch('/me', { avatar }); await onSaved(); toast(avatar ? PH.saved[L] : PH.removed[L]); setFile(null); }
    catch (e) { toast(e instanceof ApiError && e.status === 400 ? PH.bad[L] : (e as Error).message, 'error'); } finally { setBusy(false); }
  }
  const pick = (e: React.ChangeEvent<HTMLInputElement>) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) setFile(f); };
  return (
    <div className="flex flex-wrap items-center gap-4">
      <div className="relative">
        <Avatar name={name} photo={photo} partyId={partyId} size={88} className="ring-2 ring-white shadow" />
        {busy && <span className="absolute inset-0 flex items-center justify-center rounded-full bg-white/70"><Loader2 className="animate-spin text-brand-600" /></span>}
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <p className="text-xs text-slate-500">{photo ? PH.has[L] : PH.none[L]}</p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn-soft btn-sm min-h-10" disabled={busy} onClick={() => cam.current?.click()}><Camera size={15} /> {PH.camera[L]}</button>
          <button type="button" className="btn-outline btn-sm min-h-10" disabled={busy} onClick={() => gal.current?.click()}><ImagePlus size={15} /> {PH.gallery[L]}</button>
          {photo && <button type="button" className="btn-ghost btn-sm min-h-10 text-red-600 hover:bg-red-50" disabled={busy} onClick={() => { if (confirm(PH.removeAsk[L])) save(null); }}><Trash2 size={15} /> {PH.remove[L]}</button>}
        </div>
        <input ref={cam} type="file" accept="image/*" capture="user" className="hidden" onChange={pick} />
        <input ref={gal} type="file" accept="image/*" className="hidden" onChange={pick} />
      </div>
      {file && <PhotoCrop file={file} busy={busy} onClose={() => setFile(null)} onDone={save} />}
    </div>
  );
}

/** Square crop with drag and zoom (slider, pinch or mouse wheel). Gives a 256 x 256 JPEG data URL, small enough for the account. */
function PhotoCrop({ file, busy, onClose, onDone }: { file: File; busy: boolean; onClose: () => void; onDone: (dataUrl: string) => void }) {
  const { L } = useL();
  const [url] = useState(() => URL.createObjectURL(file));
  useEffect(() => () => URL.revokeObjectURL(url), [url]);
  const img = useRef<HTMLImageElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const [nat, setNat] = useState<{ w: number; h: number } | null>(null);
  const [bad, setBad] = useState(false);
  const [V, setV] = useState(280);
  const [zoom, setZoom] = useState(1);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d: number; z: number } | null>(null);
  useEffect(() => { const w = box.current?.parentElement?.clientWidth ?? 300; setV(Math.max(200, Math.min(320, w - 8))); }, []);
  const base = nat ? V / Math.min(nat.w, nat.h) : 1;
  const sc = base * zoom;
  const clamp = (p: { x: number; y: number }, s = sc) => nat ? { x: Math.min(0, Math.max(V - nat.w * s, p.x)), y: Math.min(0, Math.max(V - nat.h * s, p.y)) } : p;
  function onLoad() {
    const el = img.current!;
    const n = { w: el.naturalWidth, h: el.naturalHeight };
    if (!n.w || !n.h) { setBad(true); return; }
    setNat(n);
    const s = V / Math.min(n.w, n.h);
    setPos({ x: (V - n.w * s) / 2, y: (V - n.h * s) / 2 });
  }
  /** Zoom keeping the point (cx, cy) of the frame still. */
  function zoomTo(z: number, cx = V / 2, cy = V / 2) {
    const nz = Math.min(4, Math.max(1, z));
    const ns = base * nz;
    setPos((p) => clamp({ x: cx - ((cx - p.x) / sc) * ns, y: cy - ((cy - p.y) / sc) * ns }, ns));
    setZoom(nz);
  }
  const down = (e: RPointerEvent) => { (e.target as Element).setPointerCapture?.(e.pointerId); pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (pts.current.size === 2) { const [a, b] = [...pts.current.values()]; pinch.current = { d: Math.hypot(a.x - b.x, a.y - b.y), z: zoom }; } };
  const move = (e: RPointerEvent) => {
    const prev = pts.current.get(e.pointerId);
    if (!prev) return;
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pts.current.size === 2 && pinch.current) {
      const [a, b] = [...pts.current.values()];
      const r = box.current!.getBoundingClientRect();
      zoomTo(pinch.current.z * (Math.hypot(a.x - b.x, a.y - b.y) / pinch.current.d), (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
    } else if (pts.current.size === 1) {
      setPos((p) => clamp({ x: p.x + e.clientX - prev.x, y: p.y + e.clientY - prev.y }));
    }
  };
  const up = (e: RPointerEvent) => { pts.current.delete(e.pointerId); if (pts.current.size < 2) pinch.current = null; };
  function done() {
    if (!nat || !img.current) return;
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const ctx = c.getContext('2d')!;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, 256, 256);
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img.current, -pos.x / sc, -pos.y / sc, V / sc, V / sc, 0, 0, 256, 256);
    // Keep it well under the account limit (60 KB): lower the quality step by step if needed.
    let out = '';
    for (const q of [0.86, 0.76, 0.64, 0.5, 0.38]) { out = c.toDataURL('image/jpeg', q); if (out.length < 56_000) break; }
    onDone(out);
  }
  return (
    <Modal title={PH.crop[L]} onClose={onClose}
      footer={<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>{PH.cancel[L]}</button><button type="button" className="btn-primary" disabled={!nat || busy} onClick={done}>{busy ? <><Loader2 size={16} className="animate-spin" /> {PH.saving[L]}</> : <><Check size={16} /> {PH.use[L]}</>}</button></div>}>
      {bad ? <ErrorNote error={PH.bad[L]} /> : (
        <div className="flex flex-col items-center gap-3">
          <div ref={box} className="relative cursor-grab touch-none select-none overflow-hidden rounded-2xl bg-slate-900 active:cursor-grabbing" style={{ width: V, height: V }}
            onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
            onWheel={(e) => { const r = box.current!.getBoundingClientRect(); zoomTo(zoom * (e.deltaY < 0 ? 1.08 : 1 / 1.08), e.clientX - r.left, e.clientY - r.top); }}>
            <img ref={img} src={url} alt="" draggable={false} onLoad={onLoad} onError={() => setBad(true)} className="pointer-events-none absolute left-0 top-0 max-w-none origin-top-left"
              style={{ transform: `translate(${pos.x}px, ${pos.y}px) scale(${sc})`, visibility: nat ? 'visible' : 'hidden' }} />
            {/* The round part is what people see; the corners are dimmed. */}
            <div className="pointer-events-none absolute inset-0 rounded-full" style={{ boxShadow: '0 0 0 999px rgba(15,23,42,.55)' }} />
            <div className="pointer-events-none absolute inset-0 rounded-full ring-2 ring-white/80" />
            {!nat && <span className="absolute inset-0 flex items-center justify-center text-white/70"><Loader2 className="animate-spin" /></span>}
          </div>
          <p className="text-center text-xs text-slate-500">{PH.cropHint[L]}</p>
          <div className="flex w-full max-w-xs items-center gap-2">
            <button type="button" className="btn-ghost h-10 w-10 shrink-0 p-0" onClick={() => zoomTo(zoom / 1.25)} aria-label={PH.zoom[L]}><ZoomOut size={18} /></button>
            <input type="range" min={1} max={4} step={0.01} value={zoom} onChange={(e) => zoomTo(Number(e.target.value))} className="h-10 min-w-0 flex-1 accent-[var(--color-brand-600)]" aria-label={PH.zoom[L]} />
            <button type="button" className="btn-ghost h-10 w-10 shrink-0 p-0" onClick={() => zoomTo(zoom * 1.25)} aria-label={PH.zoom[L]}><ZoomIn size={18} /></button>
          </div>
        </div>
      )}
    </Modal>
  );
}

/** Office colour and menu style. Changes show at once; nothing here needs a confirmation. */
function ThemeSettings() {
  const { base } = useOffice();
  const { refresh } = useSession();
  const { profile: saved, office } = useBrand();
  const [theme, setTheme] = useState(saved.theme ?? 'teal');
  const [sidebar, setSidebar] = useState<'brand' | 'light'>(saved.sidebar ?? 'brand');
  const [busy, setBusy] = useState(false);
  const { L, tr } = useL();
  const li = L === 'mr' ? 1 : L === 'hi' ? 2 : 0;
  useEffect(() => { applyTheme(theme); return () => applyTheme(saved.theme); }, [theme, saved.theme]);
  const dirty = theme !== (saved.theme ?? 'teal') || sidebar !== (saved.sidebar ?? 'brand');
  async function save() {
    setBusy(true);
    try { await api.patch(`${base}/info`, profileSave(office, saved, { ...saved, theme, sidebar })); await refresh(); toast(tr('Theme saved for the whole office', 'संपूर्ण कार्यालयासाठी थीम जतन केली', 'पूरे कार्यालय के लिए थीम सहेजी गई')); } catch (e) { toast((e as Error).message, 'error'); } finally { setBusy(false); }
  }
  return (
    <div className="space-y-5">
      <div className="card p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div><h3 className="font-semibold">{tr('Office colour', 'कार्यालयाचा रंग', 'कार्यालय का रंग')}</h3><p className="text-sm text-slate-500">{tr('Used across the app and on the letterhead. Many leaders pick their party or personal colour.', 'संपूर्ण ॲपमध्ये आणि लेटरहेडवर वापरला जातो. अनेक नेते आपल्या पक्षाचा किंवा आवडीचा रंग निवडतात.', 'पूरे ऐप में और लेटरहेड पर इस्तेमाल होता है. कई नेता अपनी पार्टी का या पसंद का रंग चुनते हैं.')}</p></div>
          <button className="btn-primary" onClick={save} disabled={busy || !dirty}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} {dirty ? tr('Save theme', 'थीम जतन करा', 'थीम सहेजें') : tr('Saved', 'जतन केले', 'सहेजा गया')}</button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Object.entries(PALETTES).map(([k, v]) => (
            <button key={k} onClick={() => setTheme(k)} className={`overflow-hidden rounded-2xl border text-left transition ${theme === k ? 'border-transparent ring-2 ring-slate-900 ring-offset-2' : 'border-slate-200 hover:-translate-y-0.5 hover:shadow-md'}`}>
              <div className="relative h-16" style={{ background: `radial-gradient(8rem 5rem at 110% 120%, ${v.accent}, transparent 70%), linear-gradient(135deg, ${v.c[500]}, ${v.c[800]})` }}>
                {theme === k && <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-slate-900 shadow"><Check size={14} /></span>}
              </div>
              <div className="px-3 py-2"><div className="text-sm font-semibold text-slate-900">{PALETTE_W[k]?.[li] ?? v.name}</div><div className="text-[11px] text-slate-500">{PALETTE_W[k]?.[li + 3] ?? v.hint}</div></div>
            </button>
          ))}
        </div>
      </div>
      <div className="card p-5">
        <h3 className="mb-1 flex items-center gap-2 font-semibold"><PanelLeft size={17} /> {tr('Side menu style', 'बाजूच्या मेनूची रचना', 'बगल के मेनू की बनावट')}</h3>
        <p className="mb-3 text-sm text-slate-500">{tr('Colour menu stands out; light menu is quieter. Each section keeps its own colour in both.', 'रंगीत मेनू उठून दिसतो; फिका मेनू शांत दिसतो. दोन्हीत प्रत्येक विभागाचा रंग तसाच राहतो.', 'रंगीन मेनू उभरकर दिखता है; हल्का मेनू शांत दिखता है. दोनों में हर भाग का अपना रंग रहता है.')}</p>
        <div className="grid max-w-xl grid-cols-2 gap-3">
          {(['brand', 'light'] as const).map((m) => (
            <button key={m} onClick={() => setSidebar(m)} className={`rounded-2xl border p-2 text-left ${sidebar === m ? 'border-transparent ring-2 ring-slate-900 ring-offset-2' : 'border-slate-200 hover:border-slate-400'}`}>
              <div className="flex h-24 overflow-hidden rounded-xl border border-slate-200">
                <div className={`w-1/3 space-y-1.5 p-2 ${m === 'brand' ? 'sidebar-dark' : 'bg-white'}`}>
                  {['bg-sky-400', 'bg-amber-400', 'bg-violet-400', 'bg-emerald-400'].map((c, i) => <div key={c} className="flex items-center gap-1"><span className={`h-2 w-2 rounded-sm ${c}`} /><span className={`h-1 flex-1 rounded ${i === 0 ? (m === 'brand' ? 'bg-white' : 'bg-brand-500') : m === 'brand' ? 'bg-white/40' : 'bg-slate-200'}`} /></div>)}
                </div>
                <div className="bg-mesh flex-1 space-y-1.5 p-2"><div className="h-2 w-1/2 rounded bg-slate-300" /><div className="grid grid-cols-2 gap-1"><div className="h-6 rounded bg-white" /><div className="h-6 rounded bg-white" /></div></div>
              </div>
              <div className="mt-2 text-sm font-medium">{m === 'brand' ? tr('Colour menu', 'रंगीत मेनू', 'रंगीन मेनू') : tr('Light menu', 'फिका मेनू', 'हल्का मेनू')}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Inward and outward register numbers: format, when they restart, and the next number. */
function NumberSettings() {
  const { base } = useOffice();
  const { refresh } = useSession();
  const { profile: saved, office } = useBrand();
  type N = { format: string; reset: 'fy' | 'year' | 'never'; next: number; sample: string };
  const [cur, setCur] = useState<{ inward: N; outward: N } | null>(null);
  const [f, setF] = useState<{ inward: N; outward: N } | null>(null);
  const [busy, setBusy] = useState(false);
  const { tr } = useL();
  const load = () => api.get<{ inward: N; outward: N }>(`${base}/numbering`).then((r) => { setCur(r); setF(r); });
  useEffect(() => { load(); }, [base]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!f || !cur) return <Spinner />;
  const KINDS = [
    { k: 'inward' as const, t: tr('Inward number', 'आवक क्रमांक', 'आवक क्रमांक'), d: tr('Given to every paper received, when it is entered or scanned.', 'आलेल्या प्रत्येक कागदाला, नोंद करताना किंवा स्कॅन करताना दिला जातो.', 'आए हुए हर काग़ज़ को, दर्ज करते या स्कैन करते समय दिया जाता है.'), c: 'from-sky-400 to-blue-600' },
    { k: 'outward' as const, t: tr('Outward number', 'जावक क्रमांक', 'जावक क्रमांक'), d: tr('Given when a letter is finalized, and to papers sent out.', 'पत्र अंतिम केल्यावर, आणि बाहेर पाठवलेल्या कागदांना दिला जातो.', 'पत्र अंतिम करने पर, और बाहर भेजे गए काग़ज़ों को दिया जाता है.'), c: 'from-violet-400 to-purple-600' },
  ];
  const PRESETS = ['{n}/{yyyy}', '{n}/{fy}', 'IN/{n}/{yyyy}', 'OUT/{nnn}/{fy}', 'MLA/{yyyy}/{nnnn}', '{n}/{mm}/{yyyy}'];
  async function save() {
    setBusy(true);
    try {
      const prof = { ...saved, inward_format: f!.inward.format, inward_reset: f!.inward.reset, outward_format: f!.outward.format, outward_reset: f!.outward.reset };
      if (JSON.stringify(prof) !== JSON.stringify(saved)) await api.patch(`${base}/info`, profileSave(office, saved, prof));
      await refresh();
      for (const k of ['inward', 'outward'] as const) {
        const n = await api.get<{ inward: N; outward: N }>(`${base}/numbering`);
        if (Number(f![k].next) !== n[k].next) await api.post(`${base}/numbering/next`, { kind: k, next: Number(f![k].next) });
      }
      await load();
      toast(tr('Numbering saved', 'क्रमांक पद्धत जतन केली', 'क्रमांक का ढंग सहेजा गया'));
    } catch (e) { toast((e as Error).message, 'error'); } finally { setBusy(false); }
  }
  const dirty = JSON.stringify(f) !== JSON.stringify(cur);
  return (
    <div className="max-w-4xl space-y-4">
      <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs text-sky-900"><ShieldCheck size={15} className="mt-px shrink-0" /> {tr('Numbers are given by the app in order and are never reused, even when a letter or entry is cancelled. Saving changes here asks you to confirm it is you.', 'क्रमांक ॲप क्रमाने देते आणि पत्र किंवा नोंद रद्द झाली तरी ते पुन्हा वापरले जात नाहीत. येथील बदल जतन करताना तुम्हीच आहात याची खात्री विचारली जाते.', 'क्रमांक ऐप क्रम से देता है और पत्र या प्रविष्टि रद्द होने पर भी दोबारा इस्तेमाल नहीं होते. यहाँ बदलाव सहेजते समय पूछा जाता है कि आप ही हैं.')}</div>
      {KINDS.map(({ k, t, d, c }) => (
        <div key={k} className="card p-5">
          <div className="mb-3 flex items-center gap-3">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm ${c}`}><Hash size={18} /></span>
            <div><h3 className="font-semibold">{t}</h3><p className="text-sm text-slate-500">{d}</p></div>
          </div>
          <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
            <div>
              <label className="label">{tr('Format', 'पद्धत', 'ढंग')}</label>
              <input className="input font-mono" value={f[k].format} onChange={(e) => setF({ ...f, [k]: { ...f[k], format: e.target.value } })} />
              <div className="mt-1.5 flex flex-wrap gap-1">{PRESETS.map((x) => <button key={x} type="button" className="chip cursor-pointer bg-slate-100 font-mono text-slate-600 hover:bg-slate-200" onClick={() => setF({ ...f, [k]: { ...f[k], format: x } })}>{x}</button>)}</div>
            </div>
            <div>
              <label className="label">{tr('Start again from 1', 'पुन्हा 1 पासून सुरू', 'फिर से 1 से शुरू')}</label>
              <select className="input" value={f[k].reset} onChange={(e) => setF({ ...f, [k]: { ...f[k], reset: e.target.value as N['reset'] } })}>
                <option value="year">{tr('Every year (1 January)', 'दर वर्षी (1 जानेवारी)', 'हर साल (1 जनवरी)')}</option>
                <option value="fy">{tr('Every financial year (1 April)', 'दर आर्थिक वर्षी (1 एप्रिल)', 'हर वित्त वर्ष (1 अप्रैल)')}</option>
                <option value="never">{tr('Never', 'कधीच नाही', 'कभी नहीं')}</option>
              </select>
            </div>
            <div>
              <label className="label">{tr('Next number', 'पुढचा क्रमांक', 'अगला क्रमांक')}</label>
              <input className="input" type="number" min={1} value={f[k].next} onChange={(e) => setF({ ...f, [k]: { ...f[k], next: Number(e.target.value) } })} />
            </div>
          </div>
          <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm">{tr('Next one will look like:', 'पुढचा असा दिसेल:', 'अगला ऐसा दिखेगा:')} <b className="font-mono text-slate-900">{formatOutwardPreview(f[k].format, Number(f[k].next) || 1)}</b></div>
        </div>
      ))}
      <p className="text-xs text-slate-500">{tr(
        'Use {n} for the number ({nnn} gives 001, {nnnn} gives 0001), {yyyy} year, {yy} short year, {fy} financial year like 2026-27, {mm} month, {dd} day. Set the next number when moving from a paper register.',
        'क्रमांकासाठी {n} वापरा ({nnn} म्हणजे 001, {nnnn} म्हणजे 0001), {yyyy} वर्ष, {yy} वर्षाचे शेवटचे दोन अंक, {fy} आर्थिक वर्ष जसे 2026-27, {mm} महिना, {dd} दिवस. कागदी रजिस्टरवरून सुरू करताना पुढचा क्रमांक भरा.',
        'क्रमांक के लिए {n} लिखें ({nnn} यानी 001, {nnnn} यानी 0001), {yyyy} साल, {yy} साल के आख़िरी दो अंक, {fy} वित्त वर्ष जैसे 2026-27, {mm} महीना, {dd} दिन. काग़ज़ी रजिस्टर से शुरू करते समय अगला क्रमांक भरें.')}</p>
      <button className="btn-primary" disabled={busy || !dirty} onClick={save}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} {tr('Save numbering', 'क्रमांक पद्धत जतन करा', 'क्रमांक का ढंग सहेजें')}</button>
    </div>
  );
}

function ActivityLog() {
  const { base } = useOffice();
  const { L, tr } = useL();
  const [items, setItems] = useState<Row[] | null>(null);
  useEffect(() => { api.get<{ items: Row[] }>(`${base}/activity?limit=300`).then((r) => setItems(r.items)).catch(() => setItems([])); }, [base]);
  if (!items) return <Spinner />;
  const what = (r: unknown) => String(r) === 'office_profile' ? tr('Letterhead / office profile', 'लेटरहेड / कार्यालय माहिती', 'लेटरहेड / कार्यालय जानकारी') : String(r) === 'area' ? tr('Constituency & area', 'मतदारसंघ व क्षेत्र', 'निर्वाचन क्षेत्र और इलाका') : resourceName(String(r ?? ''), L);
  return (
    <div className="card divide-y divide-slate-100">
      {items.length === 0 && <p className="p-6 text-center text-sm text-slate-500">{tr('No activity yet.', 'अजून काही नोंद नाही.', 'अभी कोई गतिविधि नहीं.')}</p>}
      {items.map((a, i) => (
        <div key={i} className="flex flex-col gap-0.5 px-4 py-2.5 text-sm sm:flex-row sm:items-start sm:gap-3">
          <span className="shrink-0 text-xs text-slate-400 sm:w-32">{fmtDateTime(String(a.created_at).replace(' ', 'T') + 'Z')}</span>
          <span className="min-w-0 flex-1 break-words"><b>{String(a.full_name ?? tr('Someone', 'कोणीतरी', 'किसी ने'))}</b> <span className="text-slate-500">{wordOf(ACTION_W, a.action, L)} · {what(a.resource)}</span> {a.summary ? <span className="text-slate-700">: {String(a.summary)}</span> : null}</span>
        </div>
      ))}
    </div>
  );
}
