// Offline and install pieces shown in the app shell. (Owned by the offline feature.)
import { Component, useEffect, useState, type ReactNode } from 'react';
import { CheckCircle2, CloudUpload, Download, Loader2, RefreshCw, Settings2, Share, SquarePlus, Trash2, TriangleAlert, WifiOff, X } from 'lucide-react';
import { ApiError, type Row } from '../lib/api';
import { useSession } from '../lib/session';
import { T, type Lang } from '../../shared/library/types';
import {
  QUEUED_EVENT, UPLOADED_EVENT, applyUpdate, discard, flush, isIos, offlineLang, promptInstall, resourceName, useOfflineState, type QueuedItem,
} from '../lib/offline';
import { androidApp } from '../lib/phone';
import { MenuItem, Modal, toast } from './ui';
import { uploadError } from '../lib/uploads';
import { ClashChoice } from './Clash';

const TX = {
  noNet: T('No network', 'नेटवर्क नाही', 'नेटवर्क नहीं'),
  noNetSignIn: T('No network. Logging in needs the network.', 'नेटवर्क नाही. लॉग इन करण्यासाठी नेटवर्क लागते.', 'नेटवर्क नहीं है। लॉग इन के लिए नेटवर्क चाहिए।'),
  keepWorking: T('No network: you can keep working, entries will upload later.', 'नेटवर्क नाही: काम चालू ठेवा, नोंदी नेटवर्क आल्यावर अपलोड होतील.', 'नेटवर्क नहीं है: काम जारी रखें, प्रविष्टियाँ नेटवर्क आने पर अपलोड होंगी।'),
  savedFrom: T('Showing saved data from {t}.', '{t} ला जतन केलेली माहिती दिसत आहे.', '{t} की सहेजी गई जानकारी दिख रही है।'),
  weak: T('Weak network. Showing saved data from {t}.', 'नेटवर्क कमजोर आहे. {t} ला जतन केलेली माहिती दिसत आहे.', 'नेटवर्क कमज़ोर है। {t} की सहेजी गई जानकारी दिख रही है।'),
  waiting: T('{n} waiting to upload', '{n} अपलोड बाकी', '{n} अपलोड बाकी'),
  uploading: T('Uploading…', 'अपलोड होत आहे…', 'अपलोड हो रहा है…'),
  uploadNow: T('Upload now', 'आता अपलोड करा', 'अभी अपलोड करें'),
  discard: T('Discard', 'काढून टाका', 'हटाएँ'),
  discardAsk: T('Discard this entry? It has not reached the office yet, so it will be lost.', 'ही नोंद काढून टाकायची? ती अजून कार्यालयापर्यंत पोहोचलेली नाही, त्यामुळे ती कायमची जाईल.', 'यह प्रविष्टि हटाएँ? यह अभी कार्यालय तक नहीं पहुँची है, इसलिए यह हमेशा के लिए हट जाएगी।'),
  savedHere: T('Saved on this phone. It will upload when the network is back.', 'या फोनवर जतन केले. नेटवर्क आल्यावर अपलोड होईल.', 'इस फ़ोन पर सहेजा गया। नेटवर्क आने पर अपलोड होगा।'),
  uploadedOne: T('Entry saved on this phone is now uploaded.', 'फोनवर जतन केलेली नोंद अपलोड झाली.', 'फ़ोन पर सहेजी गई प्रविष्टि अपलोड हो गई।'),
  uploadedN: T('{n} entries saved on this phone are now uploaded.', 'फोनवर जतन केलेल्या {n} नोंदी अपलोड झाल्या.', 'फ़ोन पर सहेजी गई {n} प्रविष्टियाँ अपलोड हो गईं।'),
  newVersion: T('A new version of the app is ready.', 'ॲपची नवीन आवृत्ती तयार आहे.', 'ऐप का नया संस्करण तैयार है।'),
  update: T('Update', 'अपडेट करा', 'अपडेट करें'),
  waitingTitle: T('Waiting to upload', 'अपलोड बाकी', 'अपलोड बाकी'),
  nothingWaits: T('Nothing is waiting to upload. Everything has reached the office.', 'अपलोडसाठी काहीही बाकी नाही. सर्व नोंदी कार्यालयापर्यंत पोहोचल्या आहेत.', 'अपलोड के लिए कुछ भी बाकी नहीं है। सब कुछ कार्यालय तक पहुँच गया है।'),
  offlineNote: T('There is no network right now. These entries are safe on this phone and will upload by themselves when the network is back.', 'सध्या नेटवर्क नाही. या नोंदी या फोनवर सुरक्षित आहेत आणि नेटवर्क आल्यावर आपोआप अपलोड होतील.', 'अभी नेटवर्क नहीं है। ये प्रविष्टियाँ इस फ़ोन पर सुरक्षित हैं और नेटवर्क आने पर अपने आप अपलोड हो जाएँगी।'),
  onlineNote: T('These entries upload by themselves. If one was not accepted, read the reason and discard it or add it again.', 'या नोंदी आपोआप अपलोड होतात. एखादी नोंद स्वीकारली गेली नसेल तर कारण वाचा आणि ती काढून टाका किंवा पुन्हा जोडा.', 'ये प्रविष्टियाँ अपने आप अपलोड होती हैं। कोई प्रविष्टि स्वीकार न हुई हो तो कारण पढ़ें और उसे हटाएँ या फिर से जोड़ें।'),
  kindCreate: T('New', 'नवीन', 'नई प्रविष्टि'),
  kindEdit: T('Change', 'बदल', 'बदलाव'),
  kindFile: T('Photo or file', 'फोटो / फाइल', 'फ़ोटो / फ़ाइल'),
  kindAttach: T('Photo added to an entry', 'नोंदीला जोडलेला फोटो', 'प्रविष्टि में जोड़ी गई फ़ोटो'),
  refused: T('Not accepted', 'स्वीकारले नाही', 'स्वीकार नहीं हुआ'),
  noRole: T('Your role in this office cannot do this.', 'कार्यालयातील तुमच्या भूमिकेला हे करता येत नाही.', 'कार्यालय में आपकी भूमिका यह नहीं कर सकती।'),
  mobile: T('The mobile number is missing or not right (10 digits, starting with 6, 7, 8 or 9).', 'मोबाईल नंबर दिलेला नाही किंवा चुकीचा आहे (10 अंकी, 6, 7, 8 किंवा 9 ने सुरू होणारा).', 'मोबाइल नंबर नहीं दिया या गलत है (10 अंकों का, 6, 7, 8 या 9 से शुरू होने वाला).'),
  badData: T('Some details are missing or not right. Discard it and add it again.', 'काही माहिती राहिली आहे किंवा चुकीची आहे. ही नोंद काढून टाका आणि पुन्हा जोडा.', 'कुछ जानकारी छूट गई है या गलत है। इसे हटाएँ और फिर से जोड़ें।'),
  gone: T('This entry is no longer in the office. Someone may have removed it.', 'ही नोंद आता कार्यालयात नाही. कोणीतरी ती काढून टाकली असावी.', 'यह प्रविष्टि अब कार्यालय में नहीं है। शायद किसी ने इसे हटा दिया है।'),
  blocked: T('Waits for the entry it belongs to, which was not accepted.', 'ज्या नोंदीसोबत आहे ती स्वीकारली गेली नाही, म्हणून थांबले आहे.', 'जिस प्रविष्टि के साथ है वह स्वीकार नहीं हुई, इसलिए रुका है।'),
  changedToo: T('Changed by two people', 'दोघांनी बदलले', 'दो लोगों ने बदला'),
  choose: T('{n} changed in the office too. Choose which is right.', '{n} कार्यालयातही बदलले आहे. कोणते बरोबर ते निवडा.', '{n} कार्यालय में भी बदला गया। सही कौन सा है, चुनें।'),
  chooseNow: T('Choose', 'निवडा', 'चुनें'),
  queuedMark: T('Waiting to upload', 'अपलोड बाकी', 'अपलोड बाकी'),
  installApp: T('Install app', 'ॲप इन्स्टॉल करा', 'ऐप इंस्टॉल करें'),
  install: T('Install', 'इन्स्टॉल करा', 'इंस्टॉल करें'),
  bannerText: T('Install {app} on this phone. It opens like an app and works without network.', '{app} या फोनवर इन्स्टॉल करा. ते ॲपसारखे उघडते आणि नेटवर्क नसतानाही चालते.', '{app} इस फ़ोन पर इंस्टॉल करें। यह ऐप की तरह खुलता है और बिना नेटवर्क के भी चलता है।'),
  notNow: T('Not now', 'आत्ता नको', 'अभी नहीं'),
  iosTitle: T('Install on iPhone or iPad', 'iPhone / iPad वर इन्स्टॉल करा', 'iPhone / iPad पर इंस्टॉल करें'),
  ios1: T('In Safari, tap the Share button (a square with an arrow) at the bottom of the screen.', 'Safari मध्ये स्क्रीनच्या खाली Share बटण (बाण असलेला चौकोन) दाबा.', 'Safari में स्क्रीन के नीचे Share बटन (तीर वाला चौकोर) दबाएँ।'),
  ios2: T('Scroll down and tap "Add to Home Screen".', 'खाली सरकवा आणि "Add to Home Screen" दाबा.', 'नीचे स्क्रॉल करें और "Add to Home Screen" दबाएँ।'),
  ios3: T('Tap "Add" at the top right. The app now opens from your home screen.', 'वर उजवीकडे "Add" दाबा. आता ॲप होम स्क्रीनवरून उघडेल.', 'ऊपर दाईं ओर "Add" दबाएँ। अब ऐप होम स्क्रीन से खुलेगा।'),
  ok: T('OK', 'ठीक आहे', 'ठीक है'),
  cardTitle: T('App on this phone', 'या फोनवरील ॲप', 'इस फ़ोन पर ऐप'),
  installed: T('Installed on this phone', 'या फोनवर इन्स्टॉल केलेले आहे', 'इस फ़ोन पर इंस्टॉल है'),
  installedHint: T('Open it from the home screen icon.', 'होम स्क्रीनवरील चिन्हावरून उघडा.', 'होम स्क्रीन के आइकन से खोलें।'),
  cantInstall: T('If you do not see an Install button: open this site in Chrome on your Android phone, tap the menu (three dots) and choose "Install app" or "Add to Home screen".', 'इन्स्टॉल बटण दिसत नसेल तर: Android फोनवर Chrome मध्ये ही साइट उघडा, मेनू (तीन ठिपके) दाबा आणि "Install app" किंवा "Add to Home screen" निवडा.', 'इंस्टॉल बटन न दिखे तो: Android फ़ोन पर Chrome में यह साइट खोलें, मेनू (तीन बिंदु) दबाएँ और "Install app" या "Add to Home screen" चुनें।'),
  appSettings: T('Reminders, app lock and widget', 'आठवणी, ॲप लॉक व विजेट', 'याद दिलाना, ऐप लॉक और विजेट'),
  worksTitle: T('Without network', 'नेटवर्क नसताना', 'बिना नेटवर्क के'),
  works1: T('The app opens, and shows the main lists and everything you opened before. Search works in what is on this phone.', 'ॲप उघडते, आणि मुख्य याद्या व आधी उघडलेली माहिती दिसते. या फोनवर असलेल्या माहितीत शोधताही येते.', 'ऐप खुलता है, और मुख्य सूचियाँ व पहले खोली गई जानकारी दिखती है। इस फ़ोन पर मौजूद जानकारी में खोज भी होती है।'),
  works2: T('You can add issues, tasks, citizens and other entries, and photos. They wait on this phone and upload by themselves when the network is back.', 'तक्रारी, कामे, नागरिक व इतर नोंदी आणि फोटो जोडू शकता. त्या या फोनवर थांबतात आणि नेटवर्क आल्यावर आपोआप अपलोड होतात.', 'शिकायतें, कार्य, नागरिक व अन्य प्रविष्टियाँ और फ़ोटो जोड़ सकते हैं। ये इस फ़ोन पर रुकती हैं और नेटवर्क आने पर अपने आप अपलोड हो जाती हैं।'),
  works3: T('These need the network: letter and register numbers, Darbar tokens, cash book, AI, deleting, settings and log in.', 'यासाठी नेटवर्क लागते: पत्र व आवक-जावक क्रमांक, दरबार टोकन, रोख वही, AI, काढून टाकणे, सेटिंग्ज आणि लॉग इन.', 'इनके लिए नेटवर्क चाहिए: पत्र व आवक-जावक क्रमांक, दरबार टोकन, कैश बुक, AI, हटाना, सेटिंग्स और लॉग इन।'),
  waitingNow: T('Waiting to upload: {n}', 'अपलोड बाकी: {n}', 'अपलोड बाकी: {n}'),
  seeList: T('See the list', 'यादी पाहा', 'सूची देखें'),
  close: T('Close', 'बंद करा', 'बंद करें'),
};
const fill = (s: string, v: Record<string, string | number>) => s.replace(/\{(\w+)\}/g, (_, k: string) => String(v[k] ?? ''));
function useL(): Lang { const { lang } = useSession(); return lang === 'mr' || lang === 'hi' ? lang : 'en'; }
const when = (ms: number) => {
  const d = new Date(ms), now = new Date();
  const time = d.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' });
  return d.toDateString() === now.toDateString() ? time : `${d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}, ${time}`;
};

// Phones: a small strip above the bottom bar, clear of its raised "+" button (the bar is hidden from lg up). Hidden while typing.
const STRIP = 'no-print hide-on-kb fixed inset-x-0 z-bar flex justify-center px-3 bottom-[calc(var(--bar-b)+var(--safe-b)+2.75rem)] lg:inset-x-auto lg:right-5 lg:bottom-5 lg:px-0';
function Strip({ tone, icon, children, action, onClose }: { tone: 'dark' | 'amber' | 'brand'; icon: ReactNode; children: ReactNode; action?: ReactNode; onClose?: () => void }) {
  const L = useL();
  const c = tone === 'amber' ? 'bg-amber-50 text-amber-900 ring-amber-200' : tone === 'brand' ? 'bg-white text-slate-800 ring-brand-200' : 'bg-slate-900 text-white ring-slate-900';
  return (
    <div className={STRIP} role="status">
      <div className={`anim-fade flex w-full max-w-md items-center gap-2 rounded-xl py-1.5 pl-3 pr-1.5 text-[13px] leading-snug shadow-lg ring-1 ${c}`}>
        <span className="shrink-0">{icon}</span>
        <span className="min-w-0 flex-1 py-1">{children}</span>
        {action}
        {onClose && <button className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg opacity-70 hover:opacity-100" onClick={onClose} aria-label={TX.close[L]}><X size={16} /></button>}
      </div>
    </div>
  );
}

// The iPhone steps open from the account menu, which closes on the next tap; so OfflineHost shows them.
const IOS_EVENT = 'neta:ios-steps';
const showIosSteps = () => window.dispatchEvent(new Event(IOS_EVENT));

/** Opens the list of waiting entries (the chip in the top bar shows it). */
const LIST_EVENT = 'neta:waiting-list';

const DISMISS_KEY = 'neta:install-dismissed';
const DISMISS_DAYS = 14;
const dismissedRecently = () => Date.now() - Number(localStorage.getItem(DISMISS_KEY) || 0) < DISMISS_DAYS * 864e5;
const isPhone = () => { try { return matchMedia('(max-width: 1023px)').matches && matchMedia('(pointer: coarse)').matches; } catch { return false; } };
/** "Upload now": without network, say so instead of doing nothing. */
const uploadNow = (L: Lang) => { if (navigator.onLine === false) toast(TX.offlineNote[L]); else flush(); };

/** Mounted once in App: offline banner, upload-on-reconnect, "new version" prompt. */
export function OfflineHost() {
  const L = useL();
  const { me, loading } = useSession();
  const s = useOfflineState();
  const [hidden, setHidden] = useState<string | null>(null);
  const [installAway, setInstallAway] = useState(dismissedRecently);
  const [steps, setSteps] = useState(false);
  useEffect(() => {
    const h = () => setSteps(true);
    window.addEventListener(IOS_EVENT, h);
    return () => window.removeEventListener(IOS_EVENT, h);
  }, []);

  useEffect(() => {
    let last = 0;
    const queued = () => { if (Date.now() - last > 2500) { last = Date.now(); toast(TX.savedHere[L]); } };
    const uploaded = (e: Event) => {
      const n = (e as CustomEvent<{ count: number }>).detail?.count ?? 0;
      if (n) toast(n === 1 ? TX.uploadedOne[L] : fill(TX.uploadedN[L], { n }));
    };
    // Buttons elsewhere that need the network and do not show their own error: say why nothing happened.
    const unhandled = (e: PromiseRejectionEvent) => {
      if (e.reason instanceof ApiError && (e.reason.code === 'offline' || e.reason.code === 'waiting')) { e.preventDefault(); toast(e.reason.message, 'error'); }
    };
    window.addEventListener(QUEUED_EVENT, queued);
    window.addEventListener(UPLOADED_EVENT, uploaded);
    window.addEventListener('unhandledrejection', unhandled);
    return () => {
      window.removeEventListener(QUEUED_EVENT, queued);
      window.removeEventListener(UPLOADED_EVENT, uploaded);
      window.removeEventListener('unhandledrejection', unhandled);
    };
  }, [L]);

  // What the strip shows, most important first. Closing one hides it until the situation changes.
  const savedText = s.savedAt ? fill((s.online ? TX.weak : TX.savedFrom)[L], { t: when(s.savedAt) }) : '';
  const clashes = s.items.filter((i) => i.clash);
  let strip: ReactNode = null;
  if (!s.online) {
    const id = 'offline' + (s.savedAt ?? '');
    if (hidden !== id && !loading) { // while loading, who is logged in is not known yet
      strip = (
        <Strip tone="dark" icon={<WifiOff size={16} className="text-amber-300" />} onClose={() => setHidden(id)}>
          {me?.user ? TX.keepWorking[L] : TX.noNetSignIn[L]}
          {savedText && me?.user ? <span className="block text-xs text-slate-300">{savedText}</span> : null}
        </Strip>
      );
    }
  } else if (clashes.length && hidden !== 'clash' + clashes.length) {
    strip = (
      <Strip tone="amber" icon={<TriangleAlert size={16} />} onClose={() => setHidden('clash' + clashes.length)}
        action={<button className="btn-primary btn-sm shrink-0" onClick={() => window.dispatchEvent(new Event(LIST_EVENT))}>{TX.chooseNow[L]}</button>}>{fill(TX.choose[L], { n: clashes.length })}</Strip>
    );
  } else if (s.updateReady && hidden !== 'update') {
    strip = (
      <Strip tone="brand" icon={<RefreshCw size={16} className="text-brand-600" />} onClose={() => setHidden('update')}
        action={<button className="btn-primary btn-sm shrink-0" onClick={() => applyUpdate()}>{TX.update[L]}</button>}>{TX.newVersion[L]}</Strip>
    );
  } else if (s.savedAt && hidden !== 'saved' + s.savedAt) {
    strip = <Strip tone="amber" icon={<WifiOff size={16} />} onClose={() => setHidden('saved' + s.savedAt)}>{savedText}</Strip>;
  } else if (me?.user && !installAway && !s.installed && (s.canInstall || isIos()) && isPhone()) {
    strip = <InstallButton variant="banner" onDone={() => { localStorage.setItem(DISMISS_KEY, String(Date.now())); setInstallAway(true); }} />;
  }
  return <>{strip}{steps && <IosSteps onClose={() => setSteps(false)} />}</>;
}

/** Small chip for the top bar: shows "Offline" or "3 waiting to upload", opens the list. Renders nothing when all is well. */
export function SyncBadge() {
  const L = useL();
  const s = useOfflineState();
  const [open, setOpen] = useState(false);
  const n = s.items.length;
  const refused = s.items.some((i) => i.error || i.blocked);
  useEffect(() => {
    const h = () => setOpen(true);
    window.addEventListener(LIST_EVENT, h);
    return () => window.removeEventListener(LIST_EVENT, h);
  }, []);
  if (s.online && !n && !s.syncing) return open ? <OutboxSheet onClose={() => setOpen(false)} /> : null;
  const label = !s.online ? TX.noNet[L] : s.syncing ? TX.uploading[L] : fill(TX.waiting[L], { n });
  const tone = refused ? 'bg-red-50 text-red-700 ring-red-200' : !s.online ? 'bg-amber-50 text-amber-800 ring-amber-200' : 'bg-sky-50 text-sky-800 ring-sky-200';
  return (
    <>
      <button onClick={() => setOpen(true)} title={label} aria-label={label}
        className={`flex h-9 min-w-0 shrink items-center gap-1.5 rounded-full px-2.5 text-[12.5px] font-semibold ring-1 ring-inset ${tone}`}>
        {s.syncing ? <Loader2 size={16} className="shrink-0 animate-spin" /> : !s.online ? <WifiOff size={16} className="shrink-0" /> : <CloudUpload size={16} className="shrink-0" />}
        {n > 0 && <span className="shrink-0 tabular-nums">{n}</span>}
        <span className="hidden truncate sm:inline">{n > 0 ? TX.waitingTitle[L] : label}</span>
      </button>
      {open && <OutboxSheet onClose={() => setOpen(false)} />}
    </>
  );
}

/** The list of entries waiting on this phone, with Upload now and Discard. */
export function OutboxSheet({ onClose }: { onClose: () => void }) {
  const L = useL();
  const s = useOfflineState();
  const kind = (i: QueuedItem) => (i.kind === 'create' ? TX.kindCreate : i.kind === 'edit' ? TX.kindEdit : i.kind === 'file' ? TX.kindFile : TX.kindAttach)[L];
  const what = (i: QueuedItem) => (i.kind === 'file' ? i.fileName : i.title) || resourceName(i.resource, L);
  // Photos and files: the reason in the person's language where the app knows it (full photo place, too big, role).
  const why = (i: QueuedItem) => {
    if ((i.kind === 'file' || i.kind === 'attach') && i.status && i.error) return uploadError(new ApiError(i.status, i.error, i.code), L, i.fileName);
    if (i.code === 'mobile_required' || i.code === 'mobile_invalid') return TX.mobile[L];
    if (i.status === 403) return TX.noRole[L];
    if (i.status === 404) return TX.gone[L];
    // Other reasons: the server's own words in English, plain words in Marathi and Hindi.
    return L === 'en' && i.error && !/^Not accepted \(/.test(i.error) ? i.error : TX.badData[L];
  };
  return (
    <Modal title={TX.waitingTitle[L]} onClose={onClose} footer={
      <div className="flex flex-wrap items-center justify-end gap-2">
        <button className="btn-outline" onClick={onClose}>{TX.close[L]}</button>
        {s.items.some((i) => !i.error && !i.blocked) && (
          <button className="btn-primary" disabled={s.syncing} onClick={() => uploadNow(L)}>
            {s.syncing ? <Loader2 size={16} className="animate-spin" /> : <CloudUpload size={16} />} {s.syncing ? TX.uploading[L] : TX.uploadNow[L]}
          </button>
        )}
      </div>
    }>
      {!s.online && s.items.length > 0 && <div className="mb-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900"><WifiOff size={16} className="mt-0.5 shrink-0" />{TX.offlineNote[L]}</div>}
      {s.items.length === 0 ? (
        <div className="flex items-center gap-2 py-6 text-sm text-slate-600"><CheckCircle2 size={18} className="shrink-0 text-emerald-600" /> {TX.nothingWaits[L]}</div>
      ) : (
        <>
          {s.online && <p className="mb-3 text-sm text-slate-600">{TX.onlineNote[L]}</p>}
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200">
            {s.items.map((i) => (
              <li key={i.id} className="flex items-start gap-3 px-3 py-2.5">
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-medium text-slate-500">{[kind(i), i.kind === 'file' ? '' : resourceName(i.resource, L), when(i.createdAt)].filter(Boolean).join(' · ')}</div>
                  <div className="break-words text-sm font-medium text-slate-900">{what(i)}</div>
                  {i.clash ? <ClashChoice item={i} L={L} /> : i.error && <div className="mt-1 flex items-start gap-1.5 text-xs text-red-700"><TriangleAlert size={14} className="mt-px shrink-0" /><span><b>{TX.refused[L]}:</b> {why(i)}</span></div>}
                  {!i.error && i.blocked && <div className="mt-1 text-xs text-amber-800">{TX.blocked[L]}</div>}
                </div>
                {!i.clash && <button className="btn-danger btn-sm shrink-0" onClick={() => { if (confirm(TX.discardAsk[L])) discard(i.id); }}><Trash2 size={14} /> {TX.discard[L]}</button>}
              </li>
            ))}
          </ul>
        </>
      )}
    </Modal>
  );
}

/** "Waiting to upload" mark on a list row made without network (lib/offline.ts adds `_queued` to such rows). */
export function QueuedMark({ row }: { row: Row }) {
  const L = useL();
  if (!row._queued) return null;
  if (row._code === 'changed') return <span className="chip bg-amber-100 text-amber-800" title={TX.changedToo[L]}><TriangleAlert size={12} /> {TX.changedToo[L]}</span>;
  return row._error
    ? <span className="chip bg-red-100 text-red-700" title={String(row._error)}><TriangleAlert size={12} /> {TX.refused[L]}</span>
    : <span className="chip bg-amber-100 text-amber-800"><CloudUpload size={12} /> {TX.queuedMark[L]}</span>;
}

/** "Install app" for the account menu and the phone banner. Renders nothing when already installed or not possible. */
export function InstallButton({ variant = 'menu', onDone }: { variant?: 'menu' | 'banner'; onDone?: () => void }) {
  const L = useL();
  const { me } = useSession();
  const s = useOfflineState();
  if (s.installed || (!s.canInstall && !isIos())) return null;
  const go = async () => {
    onDone?.();
    if (s.canInstall) await promptInstall(); else showIosSteps();
  };
  if (variant === 'banner') {
    return (
      <Strip tone="brand" icon={<img src="/icon-192.png" alt="" className="h-8 w-8 rounded-lg" />} onClose={onDone}
        action={<button className="btn-primary btn-sm shrink-0" onClick={go}><Download size={14} /> {TX.install[L]}</button>}>
        {fill(TX.bannerText[L], { app: me?.appName || 'Neta App' })}
      </Strip>
    );
  }
  return <MenuItem icon={<Download size={16} />} onClick={go}>{TX.installApp[L]}</MenuItem>;
}

function IosSteps({ onClose }: { onClose: () => void }) {
  const L = useL();
  const steps: [ReactNode, string][] = [[<Share key="s" size={18} />, TX.ios1[L]], [<SquarePlus key="a" size={18} />, TX.ios2[L]], [<CheckCircle2 key="d" size={18} />, TX.ios3[L]]];
  return (
    <Modal title={TX.iosTitle[L]} onClose={onClose} footer={<div className="flex justify-end"><button className="btn-primary" onClick={onClose}>{TX.ok[L]}</button></div>}>
      <ol className="grid gap-3">
        {steps.map(([icon, text], i) => (
          <li key={i} className="flex items-start gap-3">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-brand-50 text-brand-700">{icon}</span>
            <span className="pt-1.5 text-sm text-slate-700"><b className="mr-1">{i + 1}.</b>{text}</span>
          </li>
        ))}
      </ol>
    </Modal>
  );
}

/** Card on Settings › This phone: install the app, see what is waiting to upload, and how offline use works. */
export function InstallCard() {
  const L = useL();
  const s = useOfflineState();
  const [list, setList] = useState(false);
  const n = s.items.length;
  return (
    <div className="card p-4 sm:p-5">
      <h3 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-900"><img src="/icon-192.png" alt="" className="h-7 w-7 rounded-lg" /> {TX.cardTitle[L]}</h3>
      {s.installed ? (
        <div className="flex items-start gap-2 rounded-lg bg-emerald-50 px-3 py-2.5 text-sm text-emerald-900">
          <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" />
          <span><b>{TX.installed[L]}</b><span className="block text-emerald-800">{TX.installedHint[L]}</span></span>
        </div>
      ) : s.canInstall || isIos() ? (
        <button className="btn-primary" onClick={() => (s.canInstall ? promptInstall() : showIosSteps())}><Download size={16} /> {TX.installApp[L]}</button>
      ) : (
        <p className="text-sm text-slate-600">{TX.cantInstall[L]}</p>
      )}
      {androidApp() && <button className="btn-outline mt-3" onClick={() => androidApp()?.settings()}><Settings2 size={16} /> {TX.appSettings[L]}</button>}
      <div className="mt-4 border-t border-slate-100 pt-4">
        <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-800"><WifiOff size={15} /> {TX.worksTitle[L]}</h4>
        <ul className="grid list-disc gap-1.5 pl-5 text-sm text-slate-600 marker:text-slate-400">
          <li>{TX.works1[L]}</li>
          <li>{TX.works2[L]}</li>
          <li>{TX.works3[L]}</li>
        </ul>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-slate-100 pt-4">
        <span className={`mr-auto flex items-center gap-1.5 text-sm font-medium ${n ? 'text-sky-800' : 'text-slate-600'}`}>
          {n ? <CloudUpload size={16} /> : <CheckCircle2 size={16} className="text-emerald-600" />} {n ? fill(TX.waitingNow[L], { n }) : TX.nothingWaits[L]}
        </span>
        {n > 0 && <button className="btn-outline btn-sm" onClick={() => setList(true)}>{TX.seeList[L]}</button>}
        {s.items.some((i) => !i.error && !i.blocked) && (
          <button className="btn-primary btn-sm" disabled={s.syncing} onClick={() => uploadNow(L)}>
            {s.syncing ? <Loader2 size={14} className="animate-spin" /> : <CloudUpload size={14} />} {s.syncing ? TX.uploading[L] : TX.uploadNow[L]}
          </button>
        )}
      </div>
      {list && <OutboxSheet onClose={() => setList(false)} />}
    </div>
  );
}

// ---------- Safety net for the whole app ----------
const GX = {
  notHere: T('This screen has not been opened on this phone before, so it needs the network. Go back, or try again when you are back in range.',
    'ही स्क्रीन या फोनवर आधी उघडलेली नाही, त्यामुळे तिला नेटवर्क लागते. मागे जा, किंवा नेटवर्क आल्यावर पुन्हा प्रयत्न करा.',
    'यह स्क्रीन इस फ़ोन पर पहले नहीं खोली गई, इसलिए इसके लिए नेटवर्क चाहिए। पीछे जाएँ, या नेटवर्क आने पर फिर से कोशिश करें।'),
  broke: T('This screen could not open. Entries saved on this phone are safe.', 'ही स्क्रीन उघडता आली नाही. या फोनवर जतन केलेल्या नोंदी सुरक्षित आहेत.', 'यह स्क्रीन नहीं खुल सकी। इस फ़ोन पर सहेजी गई प्रविष्टियाँ सुरक्षित हैं।'),
  again: T('Try again', 'पुन्हा प्रयत्न करा', 'फिर से कोशिश करें'),
  home: T('Go to home', 'मुख्यपानावर जा', 'होम पर जाएँ'),
};
/**
 * Wraps the whole app (main.tsx): if anything on a screen fails to load or crashes (for example a screen never opened
 * before, opened without network), show a kind message with a way out instead of a blank white page.
 * The phone's Back button clears it and shows the screen before.
 */
export class AppGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  private back = () => { if (this.state.failed) this.setState({ failed: false }); };
  componentDidMount() { window.addEventListener('popstate', this.back); }
  componentWillUnmount() { window.removeEventListener('popstate', this.back); }
  render() {
    if (!this.state.failed) return this.props.children;
    const L: Lang = offlineLang();
    return (
      <div className="flex min-h-dvh items-center justify-center bg-slate-50 p-6">
        <div className="card w-full max-w-sm p-5 text-center">
          <span className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-amber-50 text-amber-600">
            {navigator.onLine === false ? <WifiOff size={22} /> : <TriangleAlert size={22} />}
          </span>
          <p className="text-sm leading-relaxed text-slate-700">{(navigator.onLine === false ? GX.notHere : GX.broke)[L]}</p>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            <button className="btn-outline" onClick={() => { location.href = '/'; }}>{GX.home[L]}</button>
            <button className="btn-primary" onClick={() => location.reload()}><RefreshCw size={16} /> {GX.again[L]}</button>
          </div>
        </div>
      </div>
    );
  }
}
