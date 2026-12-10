// Plan and billing (worker/billing.ts): where the office's plan stands, choose a plan for a month or a year, extra team
// logins, a coupon, and pay with Razorpay (UPI, card, net banking). Paid receipts can be printed. Only the leader and PA pay.
import { useCallback, useEffect, useRef, useState } from 'react';
import { CalendarClock, Check, CreditCard, FileText, HardDrive, Lock, Loader2, Minus, Plus, Printer, Receipt, Sparkles, Tag, Users } from 'lucide-react';
import { api, fmtDate } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { ErrorNote, Modal, PageHeader, Spinner, toast } from '../components/ui';
import { T, type L3, type Lang } from '../../shared/library/types';

type PlanRow = { id: string; name: string; who: string | null; price_month: number; price_year: number; seats: number; ai_daily: number };
type Pay = { id: string; plan_id: string; period: string; extra_seats: number; amount: number; method: string; receipt_no: string | null; starts: string | null; ends: string | null; paid_at: string | null };
type Info = {
  state: 'free' | 'trial' | 'active' | 'grace' | 'expired'; daysLeft: number | null; planId: string | null; planName: string; until: string | null; extraSeats: number;
  seats: number | null; seatsUsed: number; aiDaily: number; suggested: string; graceDays: number; plans: PlanRow[]; extraPrice: number; gstPercent: number;
  online: boolean; canPay: boolean; payments: Pay[];
  locked: string[]; limits: { posts: number; storage_gb: number }; storageUsed: number;
  features: { features: { id: string; label: L3; plan: string }[]; limits: Record<string, { posts: number; storage_gb: number }> };
};
type Quote = { plan_id: string; plan_name: string; period: string; extra_seats: number; base: number; credit: number; discount: number; gst: number; amount: number; coupon: string | null; coupon_note: string | null; starts: string; ends: string; kind: string };

const W = {
  storage: T('File storage', 'फाइल जागा', 'फ़ाइल जगह'),
  postsN: T('posts / letterheads', 'पदे / लेटरहेड', 'पद / लेटरहेड'),
  storageN: T('GB file storage', 'GB फाइल जागा', 'GB फ़ाइल जगह'),
  includes: T('What each plan includes', 'कोणत्या प्लॅनमध्ये काय', 'किस प्लान में क्या'),
  includesSub: T('Everyday work (issues, Darbar, citizens, letters, inward/outward, scan, projects, scheme finder, cash book) is in every plan.', 'रोजचे काम (तक्रारी, दरबार, नागरिक, पत्रे, आवक/जावक, स्कॅन, प्रकल्प, योजना शोध, रोकड वही) सर्व प्लॅनमध्ये आहे.', 'रोज़ का काम (शिकायतें, दरबार, नागरिक, पत्र, आवक/जावक, स्कैन, परियोजनाएँ, योजना खोज, कैश बुक) हर प्लान में है.'),
  trialAll: T('During the free trial everything is open. After it, on the {p} plan, these close (what you saved stays readable):', 'मोफत ट्रायलमध्ये सर्व चालू आहे. नंतर {p} प्लॅनवर हे बंद होईल (जतन केलेले पाहता येईल):', 'मुफ़्त ट्रायल में सब खुला है. बाद में {p} प्लान पर ये बंद होंगे (सहेजा हुआ देख सकेंगे):'),
  lockedNow: T('Not in your plan', 'तुमच्या प्लॅनमध्ये नाही', 'आपके प्लान में नहीं'),
  title: T('Plan and billing', 'प्लॅन आणि बिल', 'प्लान और बिल'),
  sub: T('Your plan, team logins and payments', 'तुमचा प्लॅन, टीम लॉगिन आणि पेमेंट', 'आपका प्लान, टीम लॉगिन और भुगतान'),
  now: T('Your plan now', 'तुमचा सध्याचा प्लॅन', 'आपका अभी का प्लान'),
  validTill: T('Valid till', 'पर्यंत चालू', 'तक चालू'),
  daysLeft: T('days left', 'दिवस बाकी', 'दिन बाकी'),
  logins: T('Team logins', 'टीम लॉगिन', 'टीम लॉगिन'),
  inUse: T('in use', 'वापरात', 'उपयोग में'),
  aiDay: T('AI uses a day', 'दररोज AI वापर', 'रोज़ AI उपयोग'),
  noEnd: T('No end date', 'शेवटची तारीख नाही', 'कोई अंतिम तारीख नहीं'),
  free: T('Free', 'मोफत', 'मुफ़्त'),
  trial: T('Free trial', 'मोफत ट्रायल', 'मुफ़्त ट्रायल'),
  active: T('Active', 'चालू', 'चालू'),
  grace: T('Ended, please renew', 'संपला, कृपया नूतनीकरण करा', 'खत्म, कृपया नवीनीकरण करें'),
  expired: T('Ended', 'संपला', 'खत्म'),
  graceNote: T('Everything works for a few more days. Renew now to keep adding work.', 'आणखी काही दिवस सर्व चालू राहील. काम जोडत राहण्यासाठी आताच नूतनीकरण करा.', 'कुछ और दिन सब चलेगा. काम जोड़ते रहने के लिए अभी नवीनीकरण करें.'),
  expiredNote: T('You can open and read everything, but cannot add or change anything until you renew. Nothing is deleted.', 'तुम्ही सर्व पाहू शकता, पण नूतनीकरण होईपर्यंत नवीन काही जोडता किंवा बदलता येणार नाही. काहीही हटवले जात नाही.', 'आप सब देख सकते हैं, पर नवीनीकरण तक कुछ जोड़ या बदल नहीं सकते. कुछ भी हटाया नहीं जाता.'),
  trialNote: T('Choose a plan any time. Your remaining free days are kept: the paid plan starts after them.', 'कधीही प्लॅन निवडा. उरलेले मोफत दिवस वाया जात नाहीत: पैसे भरलेला प्लॅन त्यानंतर सुरू होतो.', 'कभी भी प्लान चुनें. बचे मुफ़्त दिन बेकार नहीं जाते: भुगतान वाला प्लान उसके बाद शुरू होता है.'),
  choose: T('Choose a plan', 'प्लॅन निवडा', 'प्लान चुनें'),
  month: T('Monthly', 'मासिक', 'मासिक'),
  year: T('Yearly (2 months free)', 'वार्षिक (2 महिने मोफत)', 'वार्षिक (2 महीने मुफ़्त)'),
  perMonth: T('/ month', '/ महिना', '/ महीना'),
  perYear: T('/ year', '/ वर्ष', '/ साल'),
  forYou: T('For your post', 'तुमच्या पदासाठी', 'आपके पद के लिए'),
  current: T('Current plan', 'सध्याचा प्लॅन', 'अभी का प्लान'),
  loginsN: T('team logins', 'टीम लॉगिन', 'टीम लॉगिन'),
  extra: T('Extra team logins', 'जास्तीचे टीम लॉगिन', 'अतिरिक्त टीम लॉगिन'),
  each: T('each, per month', 'प्रत्येकी, दरमहा', 'हर एक, प्रति माह'),
  coupon: T('Coupon code', 'कूपन कोड', 'कूपन कोड'),
  apply: T('Apply', 'लागू करा', 'लागू करें'),
  summary: T('To pay', 'भरायची रक्कम', 'भुगतान राशि'),
  price: T('Plan price', 'प्लॅनची किंमत', 'प्लान की कीमत'),
  off: T('Coupon', 'कूपन', 'कूपन'),
  left: T('Unused part of current plan', 'सध्याच्या प्लॅनचा न वापरलेला भाग', 'अभी के प्लान का बचा हिस्सा'),
  gst: T('GST', 'जीएसटी', 'जीएसटी'),
  total: T('Total', 'एकूण', 'कुल'),
  period: T('Plan period', 'प्लॅनचा कालावधी', 'प्लान की अवधि'),
  pay: T('Pay', 'पैसे भरा', 'भुगतान करें'),
  activate: T('Start plan', 'प्लॅन सुरू करा', 'प्लान शुरू करें'),
  payWays: T('UPI, card or net banking through Razorpay', 'Razorpay द्वारे UPI, कार्ड किंवा नेट बँकिंग', 'Razorpay से UPI, कार्ड या नेट बैंकिंग'),
  onlyLeader: T('Only the leader or PA can pay for the plan.', 'फक्त नेते किंवा स्वीय सहाय्यक पैसे भरू शकतात.', 'सिर्फ नेता या निजी सहायक भुगतान कर सकते हैं.'),
  offline: T('Online payment is not switched on yet. Please contact Neta App support to pay.', 'ऑनलाइन पेमेंट अजून सुरू नाही. पैसे भरण्यासाठी Neta App सहाय्य केंद्राशी संपर्क करा.', 'ऑनलाइन भुगतान अभी चालू नहीं है. भुगतान के लिए Neta App सहायता से संपर्क करें.'),
  paid: T('Payment received. Your plan is active.', 'पैसे मिळाले. तुमचा प्लॅन चालू झाला.', 'भुगतान मिला. आपका प्लान चालू है.'),
  history: T('Payments and receipts', 'पेमेंट आणि पावत्या', 'भुगतान और रसीदें'),
  none: T('No payments yet.', 'अजून कोणतेही पेमेंट नाही.', 'अभी कोई भुगतान नहीं.'),
  receipt: T('Receipt', 'पावती', 'रसीद'),
  check: T('Check payment', 'पेमेंट तपासा', 'भुगतान जाँचें'),
  notYet: T('Payment not received yet. If money was taken, it will show here within a few minutes.', 'पेमेंट अजून मिळाले नाही. पैसे कापले गेले असतील तर काही मिनिटांत येथे दिसेल.', 'भुगतान अभी नहीं मिला. पैसे कटे हों तो कुछ मिनट में यहाँ दिखेगा.'),
} satisfies Record<string, L3>;
const rs = (n: number) => '₹' + n.toLocaleString('en-IN');

let checkoutJs: Promise<void> | null = null;
function loadCheckout() {
  checkoutJs ??= new Promise<void>((ok, fail) => {
    const s = document.createElement('script');
    s.src = 'https://checkout.razorpay.com/v1/checkout.js';
    s.onload = () => ok();
    s.onerror = () => { checkoutJs = null; fail(new Error('Could not open the payment window. Check the internet and try again.')); };
    document.head.appendChild(s);
  });
  return checkoutJs;
}

export function BillingPage() {
  const { lang, refresh } = useSession();
  const { office } = useOffice()!;
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const w = (k: keyof typeof W) => W[k][L];
  const [info, setInfo] = useState<Info | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [planId, setPlanId] = useState('');
  const [period, setPeriod] = useState<'month' | 'year'>('month');
  const [extra, setExtra] = useState(0);
  const [coupon, setCoupon] = useState('');
  const [applied, setApplied] = useState('');
  const [q, setQ] = useState<Quote | null>(null);
  const [qError, setQError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [pending, setPending] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<string | null>(null);

  const load = useCallback(() => api.get<Info>(`/o/${office.id}/billing`).then((r) => {
    setInfo(r);
    setPlanId((p) => p || (r.planId && r.plans.some((x) => x.id === r.planId) ? r.planId : r.suggested));
    setExtra((e) => e || r.extraSeats);
  }).catch((e) => setError(e.message)), [office.id]);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    if (!planId || !info) return;
    let live = true;
    setQError(null);
    api.post<Quote>(`/o/${office.id}/billing/quote`, { plan_id: planId, period, extra_seats: extra, coupon: applied || undefined })
      .then((r) => { if (live) setQ(r); })
      .catch((e) => { if (!live) return; setQError(e.message); if (applied) setApplied(''); });
    return () => { live = false; };
  }, [office.id, planId, period, extra, applied, info]);

  const done = async () => { toast(w('paid')); setPending(null); await load(); await refresh(); };

  async function pay() {
    if (!q) return;
    setBusy(true); setError(null);
    try {
      const o = await api.post<{ paid: boolean; payment_id: string; order_id?: string; key_id?: string; amount?: number; currency?: string; name?: string; description?: string; prefill?: Record<string, string | undefined>; office_name?: string }>(
        `/o/${office.id}/billing/order`, { plan_id: q.plan_id, period: q.period, extra_seats: q.extra_seats, coupon: q.coupon || undefined });
      if (o.paid) { await done(); return; }
      await loadCheckout();
      setPending(o.payment_id);
      const R = (window as unknown as { Razorpay: new (opts: Record<string, unknown>) => { open: () => void; on: (e: string, f: (x: unknown) => void) => void } }).Razorpay;
      const rp = new R({
        key: o.key_id, order_id: o.order_id, amount: o.amount, currency: o.currency, name: o.name, description: o.description,
        prefill: o.prefill, notes: { office: o.office_name }, theme: { color: '#1e3a8a' },
        handler: async (res: Record<string, string>) => {
          try { await api.post(`/o/${office.id}/billing/verify`, { payment_id: o.payment_id, ...res }); await done(); } catch (e) { setError((e as Error).message); }
        },
        modal: { ondismiss: () => setBusy(false) },
      });
      rp.on('payment.failed', (x) => setError(((x as { error?: { description?: string } }).error?.description) || 'Payment failed. Please try again.'));
      rp.open();
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }
  async function check() {
    if (!pending) return;
    try { const r = await api.post<{ paid: boolean }>(`/o/${office.id}/billing/check/${pending}`); if (r.paid) await done(); else toast(w('notYet')); } catch (e) { toast((e as Error).message, 'error'); }
  }

  if (error && !info) return <ErrorNote error={error} />;
  if (!info) return <Spinner />;
  const stateWord = { free: w('free'), trial: w('trial'), active: w('active'), grace: w('grace'), expired: w('expired') }[info.state];
  const tone = info.state === 'expired' ? 'border-red-200 bg-red-50' : info.state === 'grace' || (info.state === 'trial' && (info.daysLeft ?? 99) <= 7) ? 'border-amber-200 bg-amber-50' : 'border-emerald-200 bg-emerald-50';
  const months = period === 'year' ? 12 : 1;
  return (
    <div className="mx-auto max-w-5xl">
      <PageHeader icon={<CreditCard size={20} />} title={w('title')} subtitle={w('sub')} />
      <ErrorNote error={error} />

      <section className={`card mb-5 border p-4 ${tone}`}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs font-medium uppercase tracking-wide text-slate-500">{w('now')}</div>
            <div className="mt-0.5 text-xl font-semibold text-slate-900">{info.state === 'trial' ? w('trial') : info.planName}</div>
            <div className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-white/80 px-2.5 py-0.5 text-sm font-medium text-slate-700">{stateWord}</div>
          </div>
          <div className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-4">
            <div><div className="text-slate-500"><CalendarClock size={14} className="mr-1 inline" />{w('validTill')}</div><div className="font-semibold">{info.until ? fmtDate(info.until) : w('noEnd')}</div>{info.daysLeft !== null && (info.state === 'trial' || info.state === 'active') ? <div className="text-xs text-slate-500">{info.daysLeft} {w('daysLeft')}</div> : null}</div>
            <div><div className="text-slate-500"><Users size={14} className="mr-1 inline" />{w('logins')}</div><div className="font-semibold">{info.seatsUsed} / {info.seats ?? '∞'}</div><div className="text-xs text-slate-500">{w('inUse')}</div></div>
            <div><div className="text-slate-500"><Sparkles size={14} className="mr-1 inline" />{w('aiDay')}</div><div className="font-semibold">{info.aiDaily}</div></div>
            <div><div className="text-slate-500"><HardDrive size={14} className="mr-1 inline" />{w('storage')}</div><div className="font-semibold">{gb(info.storageUsed)} / {info.limits.storage_gb} GB</div></div>
          </div>
        </div>
        {info.state === 'trial' && <p className="mt-3 text-sm text-slate-700">{w('trialNote')}</p>}
        {info.state === 'grace' && <p className="mt-3 text-sm font-medium text-amber-800">{w('graceNote')}</p>}
        {info.state === 'expired' && <p className="mt-3 text-sm font-medium text-red-700">{w('expiredNote')}</p>}
      </section>

      {info.state !== 'free' && (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">{w('choose')}</h2>
            <div className="inline-flex rounded-xl bg-slate-100 p-1 text-sm">
              {(['month', 'year'] as const).map((p) => (
                <button key={p} className={`rounded-lg px-3 py-1.5 font-medium ${period === p ? 'bg-white text-brand-700 shadow-sm' : 'text-slate-600'}`} onClick={() => setPeriod(p)}>{p === 'month' ? w('month') : w('year')}</button>
              ))}
            </div>
          </div>
          <div className="mb-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {info.plans.map((p) => {
              const on = planId === p.id;
              return (
                <button key={p.id} onClick={() => setPlanId(p.id)} className={`card relative p-4 text-left transition ${on ? 'ring-2 ring-brand-600' : 'hover:ring-1 hover:ring-brand-300'}`}>
                  <div className="flex flex-wrap gap-1">
                    {p.id === info.suggested && <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-semibold text-brand-700">{w('forYou')}</span>}
                    {p.id === info.planId && <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700">{w('current')}</span>}
                  </div>
                  <div className="mt-1 flex items-center justify-between"><span className="text-base font-semibold">{p.name}</span>{on && <Check size={18} className="text-brand-600" />}</div>
                  <div className="mt-1 text-2xl font-bold text-slate-900">{rs(period === 'year' ? p.price_year : p.price_month)}<span className="text-sm font-normal text-slate-500"> {period === 'year' ? w('perYear') : w('perMonth')}</span></div>
                  {p.who && <div className="mt-1 text-xs text-slate-500">{p.who}</div>}
                  <div className="mt-2 space-y-0.5 text-sm text-slate-700">
                    <div><Users size={13} className="mr-1 inline text-slate-400" />{p.seats} {w('loginsN')}</div>
                    <div><Sparkles size={13} className="mr-1 inline text-slate-400" />{p.ai_daily} {w('aiDay')}</div>
                    {info.features.limits[p.id] && <div><FileText size={13} className="mr-1 inline text-slate-400" />{info.features.limits[p.id].posts} {w('postsN')}</div>}
                    {info.features.limits[p.id] && <div><HardDrive size={13} className="mr-1 inline text-slate-400" />{info.features.limits[p.id].storage_gb} {w('storageN')}</div>}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="card space-y-4 p-4">
              <div>
                <div className="label">{w('extra')}</div>
                <div className="flex items-center gap-3">
                  <button className="btn-outline h-10 w-10 p-0" onClick={() => setExtra(Math.max(0, extra - 1))} aria-label="-"><Minus size={16} /></button>
                  <span className="w-8 text-center text-lg font-semibold">{extra}</span>
                  <button className="btn-outline h-10 w-10 p-0" onClick={() => setExtra(extra + 1)} aria-label="+"><Plus size={16} /></button>
                  <span className="text-sm text-slate-500">{rs(info.extraPrice)} {w('each')}</span>
                </div>
              </div>
              <div>
                <div className="label">{w('coupon')}</div>
                <div className="flex gap-2">
                  <div className="relative flex-1"><Tag size={15} className="absolute left-3 top-3 text-slate-400" /><input className="input pl-9 uppercase" value={coupon} onChange={(e) => setCoupon(e.target.value)} /></div>
                  <button className="btn-outline" disabled={!coupon.trim()} onClick={() => setApplied(coupon.trim())}>{w('apply')}</button>
                </div>
              </div>
            </div>
            <div className="card p-4">
              <h3 className="mb-2 font-semibold">{w('summary')}</h3>
              {qError && <ErrorNote error={qError} />}
              {!q ? <Spinner /> : (
                <div className="space-y-1.5 text-sm">
                  <Line k={`${w('price')} (${q.plan_name}${q.extra_seats ? ` + ${q.extra_seats} ${w('loginsN')}` : ''})`} v={rs(q.base)} />
                  {q.discount > 0 && <Line k={`${w('off')} ${q.coupon} (${q.coupon_note})`} v={'− ' + rs(q.discount)} green />}
                  {q.credit > 0 && <Line k={w('left')} v={'− ' + rs(q.credit)} green />}
                  {q.gst > 0 && <Line k={`${w('gst')} ${info.gstPercent}%`} v={rs(q.gst)} />}
                  <div className="flex justify-between border-t border-slate-200 pt-2 text-base font-bold"><span>{w('total')}</span><span>{rs(q.amount)}</span></div>
                  <div className="text-xs text-slate-500">{w('period')}: {fmtDate(q.starts)} – {fmtDate(q.ends)} ({months === 12 ? '12' : '1'} {months === 12 ? (L === 'en' ? 'months' : L === 'mr' ? 'महिने' : 'महीने') : (L === 'en' ? 'month' : L === 'mr' ? 'महिना' : 'महीना')})</div>
                  {!info.canPay ? <p className="pt-2 text-sm text-slate-600">{w('onlyLeader')}</p>
                    : !info.online && q.amount > 0 ? <p className="pt-2 text-sm text-amber-700">{w('offline')}</p>
                    : (
                      <>
                        <button className="btn-primary mt-3 w-full py-3 text-base" disabled={busy} onClick={pay}>
                          {busy ? <Loader2 size={18} className="animate-spin" /> : <CreditCard size={18} />} {q.amount > 0 ? `${w('pay')} ${rs(q.amount)}` : w('activate')}
                        </button>
                        {q.amount > 0 && <p className="text-center text-xs text-slate-500">{w('payWays')}</p>}
                        {pending && <button className="btn-ghost btn-sm w-full" onClick={check}>{w('check')}</button>}
                      </>
                    )}
                </div>
              )}
            </div>
          </div>
        </>
      )}

      <Includes info={info} L={L} />

      <section className="card mt-5 p-4">
        <h3 className="mb-2 flex items-center gap-2 font-semibold"><Receipt size={16} /> {w('history')}</h3>
        {info.payments.length === 0 ? <p className="text-sm text-slate-500">{w('none')}</p> : (
          <div className="divide-y divide-slate-100">
            {info.payments.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2 text-sm">
                <div><b>{info.plans.find((x) => x.id === p.plan_id)?.name ?? p.plan_id}</b> · {p.starts ? fmtDate(p.starts) : ''} – {p.ends ? fmtDate(p.ends) : ''}<div className="text-xs text-slate-500">{p.receipt_no ?? ''} · {fmtDate(p.paid_at)}</div></div>
                <div className="flex items-center gap-2"><b>{rs(p.amount)}</b>{p.receipt_no && <button className="btn-outline btn-sm" onClick={() => setReceipt(p.id)}><Printer size={14} /> {w('receipt')}</button>}</div>
              </div>
            ))}
          </div>
        )}
      </section>
      {receipt && <ReceiptView officeId={office.id} id={receipt} title={w('receipt')} onClose={() => setReceipt(null)} />}
    </div>
  );
}

function Line({ k, v, green }: { k: string; v: string; green?: boolean }) {
  return <div className={`flex justify-between gap-3 ${green ? 'text-emerald-700' : ''}`}><span>{k}</span><span className="shrink-0">{v}</span></div>;
}

type RData = { payment: Pay & { plan_name: string; base: number; credit: number; discount: number; gst: number; coupon: string | null; rz_payment_id: string | null }; office: Record<string, string | null>; seller: { name: string; gstin: string; address: string }; gstPercent: number };
function ReceiptView({ officeId, id, title, onClose }: { officeId: string; id: string; title: string; onClose: () => void }) {
  const [d, setD] = useState<RData | null>(null);
  const box = useRef<HTMLDivElement>(null);
  // Printed from its own window with the app's styles: the app screen itself is hidden when printing.
  const print = () => {
    const win = window.open('', '_blank', 'width=800,height=900');
    if (!win || !box.current) return;
    const css = Array.from(document.querySelectorAll('link[rel="stylesheet"],style')).map((e) => e.outerHTML).join('');
    win.document.write(`<!DOCTYPE html><html><head><title>${d?.payment.receipt_no ?? 'Receipt'}</title>${css}</head><body style="padding:24px;background:#fff">${box.current.outerHTML}</body></html>`);
    win.document.close();
    setTimeout(() => { win.focus(); win.print(); }, 400);
  };
  useEffect(() => { api.get<RData>(`/o/${officeId}/billing/receipt/${id}`).then(setD).catch((e) => { toast(e.message, 'error'); onClose(); }); }, [officeId, id, onClose]);
  return (
    <Modal title={title} onClose={onClose} footer={<button className="btn-primary" onClick={print}><Printer size={16} /> Print</button>}>
      {!d ? <Spinner /> : (
        <div ref={box} className="space-y-3 text-sm">
          <div className="flex justify-between border-b pb-2"><div><div className="text-lg font-bold">{d.seller.name}</div>{d.seller.address && <div className="text-xs text-slate-500">{d.seller.address}</div>}{d.seller.gstin && <div className="text-xs">GSTIN: {d.seller.gstin}</div>}</div>
            <div className="text-right"><div className="font-semibold">Payment receipt</div><div>{d.payment.receipt_no}</div><div className="text-xs text-slate-500">{fmtDate(d.payment.paid_at)}</div></div></div>
          <div><div className="text-xs text-slate-500">Received from</div><div className="font-medium">{d.office.name}</div><div className="text-xs">{[d.office.leader_name, d.office.constituency, d.office.district, d.office.state].filter(Boolean).join(', ')}</div></div>
          <div className="space-y-1">
            <Line k={`Neta App ${d.payment.plan_name} plan${d.payment.extra_seats ? ` + ${d.payment.extra_seats} extra logins` : ''} (${fmtDate(d.payment.starts)} – ${fmtDate(d.payment.ends)})`} v={rs(d.payment.base)} />
            {d.payment.discount > 0 && <Line k={`Coupon ${d.payment.coupon ?? ''}`} v={'− ' + rs(d.payment.discount)} />}
            {d.payment.credit > 0 && <Line k="Unused part of earlier plan" v={'− ' + rs(d.payment.credit)} />}
            {d.payment.gst > 0 && <Line k={`GST ${d.gstPercent}%`} v={rs(d.payment.gst)} />}
            <div className="flex justify-between border-t pt-1 font-bold"><span>Total paid</span><span>{rs(d.payment.amount)}</span></div>
          </div>
          <div className="text-xs text-slate-500">Paid by: {d.payment.method === 'razorpay' ? `Razorpay${d.payment.rz_payment_id ? ' · ' + d.payment.rz_payment_id : ''}` : d.payment.method.replace('admin_', '')}{d.gstPercent === 0 ? ' · Price includes all taxes' : ''}</div>
        </div>
      )}
    </Modal>
  );
}

const gb = (n: number) => (n / 1024 ** 3).toFixed(n < 10 * 1024 ** 3 ? 1 : 0) + ' GB';
const ORDER = ['gram', 'taluka', 'city', 'mla', 'mp'];
/** The features table (shared/features.ts): which plan opens what; in the trial, what the suggested plan would close. */
function Includes({ info, L }: { info: Info; L: Lang }) {
  const plans = info.plans.filter((p) => ORDER.includes(p.id));
  const opens = (f: { plan: string }, pid: string) => ORDER.indexOf(pid) >= ORDER.indexOf(f.plan);
  const lose = info.state === 'trial' ? info.features.features.filter((f) => !opens(f, info.suggested)) : [];
  const sug = info.plans.find((p) => p.id === info.suggested)?.name ?? info.suggested;
  return (
    <section className="card mt-5 p-4">
      <h3 className="mb-1 font-semibold">{W.includes[L]}</h3>
      <p className="mb-3 text-sm text-slate-600">{W.includesSub[L]}</p>
      {lose.length > 0 && (
        <div className="mb-3 rounded-xl bg-amber-50 p-3 text-sm text-amber-900">
          {W.trialAll[L].replace('{p}', sug)} <span className="font-medium">{lose.map((f) => f.label[L]).join(', ')}</span>
        </div>
      )}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-sm">
          <thead><tr className="text-left text-slate-500"><th className="py-1.5 pr-2 font-medium" />{plans.map((p) => <th key={p.id} className={`px-1 py-1.5 text-center font-medium ${p.id === info.planId ? 'text-brand-700' : ''}`}>{p.name}</th>)}</tr></thead>
          <tbody className="divide-y divide-slate-100">
            {info.features.features.map((f) => (
              <tr key={f.id}>
                <td className="py-1.5 pr-2">{info.locked.includes(f.id) && <Lock size={12} className="mr-1 inline text-slate-400" aria-label={W.lockedNow[L]} />}{f.label[L]}</td>
                {plans.map((p) => <td key={p.id} className="px-1 py-1.5 text-center">{opens(f, p.id) ? <Check size={15} className="inline text-emerald-600" /> : <span className="text-slate-300">–</span>}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
