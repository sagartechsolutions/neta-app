import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Activity, Building2, Check, FileSignature, Hash, ImagePlus, KeyRound, Loader2, Palette, PanelLeft, Settings as SettingsIcon, ShieldCheck, Smartphone, Trash2, UserRound } from 'lucide-react';
import { api, fmtDateTime, label, uploadFile, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { LEVELS, STATES } from '../config';
import { PALETTES, applyTheme } from '../lib/theme';
import { levelTitle, type OfficeProfile } from '../lib/profile';
import { DATE_STYLES, formatDate, type Lang } from '../lib/format';
import { ErrorNote, Note, PageHeader, Segmented, Spinner, Tabs, toast } from '../components/ui';
import { Letterhead } from '../letters/Sheet';
import { Scaled, LANGS } from '../letters/Composer';
import { formatOutwardPreview } from './settingsUtil';
import { MobileWithCode } from '../components/Security';
import { InstallCard } from '../components/Offline';
import { UploadQualityCard } from '../components/UploadSettings';
import { VoiceSettingsCard } from '../components/Voice';

type Tab = 'theme' | 'letterhead' | 'numbers' | 'office' | 'me' | 'activity' | 'device';

export function SettingsPage() {
  const { can } = useOffice();
  const { t, lang } = useSession();
  const [sp, setSp] = useSearchParams();
  const tab = (sp.get('tab') as Tab) || (can(['leader', 'pa']) ? 'theme' : 'me');
  const setTab = (k: Tab) => { sp.set('tab', k); setSp(sp, { replace: true }); };
  const items: { k: Tab; l: React.ReactNode }[] = [
    ...(can(['leader', 'pa']) ? [
      { k: 'theme' as Tab, l: <><Palette size={15} /> Theme & colours</> },
      { k: 'letterhead' as Tab, l: <><FileSignature size={15} /> Letterhead</> },
      { k: 'numbers' as Tab, l: <><Hash size={15} /> Inward / outward numbers</> },
    ] : []),
    { k: 'office', l: <><Building2 size={15} /> Office details</> },
    { k: 'me', l: <><UserRound size={15} /> My profile</> },
    { k: 'device', l: <><Smartphone size={15} /> {lang === 'mr' ? 'हा फोन' : lang === 'hi' ? 'यह फ़ोन' : 'This phone'}</> },
    ...(can(['leader', 'pa']) ? [{ k: 'activity' as Tab, l: <><Activity size={15} /> Activity log</> }] : []),
  ];
  return (
    <div>
      <PageHeader icon={<SettingsIcon size={22} />} title={t('Settings')} />
      <Tabs value={tab} onChange={setTab} items={items} />
      {tab === 'theme' && can(['leader', 'pa']) && <ThemeSettings />}
      {tab === 'letterhead' && can(['leader', 'pa']) && <LetterheadSettings />}
      {tab === 'numbers' && can(['leader', 'pa']) && <NumberSettings />}
      {tab === 'office' && <OfficeSettings />}
      {tab === 'me' && <MySettings />}
      {tab === 'device' && <DeviceSettings />}
      {tab === 'activity' && <ActivityLog />}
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
  const dirty = JSON.stringify(p) !== JSON.stringify(saved);
  useEffect(() => { applyTheme(p.theme); return () => applyTheme(saved.theme); }, [p.theme, saved.theme]);

  const lh = p.lh?.[lang] ?? {};
  const setLh = (k: string, v: string) => setP({ ...p, lh: { ...(p.lh ?? {}), [lang]: { ...lh, [k]: v } } });

  async function save() {
    setBusy(true);
    try { await api.patch(`${base}/info`, { profile: p }); await refresh(); toast('Letterhead saved'); } catch (e) { toast((e as Error).message, 'error'); } finally { setBusy(false); }
  }
  async function upload(kind: 'logo_key' | 'photo_key' | 'signature_key' | 'stamp_key', file: File | undefined, clean: boolean) {
    if (!file) return;
    setUpl(kind);
    try {
      const blob = clean ? await removeWhite(file) : file;
      const up = await uploadFile(base, blob, `${kind.replace('_key', '')}.${clean ? 'png' : (file.name.split('.').pop() || 'png')}`, { keep: true });
      setP((x) => ({ ...x, [kind]: up.file_key }));
    } catch (e) { toast((e as Error).message, 'error'); } finally { setUpl(null); }
  }

  const ph = {
    name: office.leader_name,
    designation: levelTitle(office.level, lang) || 'e.g. MLA',
    line2: [office.constituency, office.district].filter(Boolean).join(', ') || 'Constituency, district',
  };

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <div className="space-y-5">
        <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs text-sky-900"><ShieldCheck size={15} className="mt-px shrink-0" /> To protect the letterhead, signature and stamp, saving asks you to confirm it is you (a code on WhatsApp or SMS, or your password until codes are set up).</div>
        <div className="card space-y-4 p-5">
          <div>
            <h3 className="mb-2 font-semibold">Letterhead style</h3>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {(['classic', 'band', 'modern', 'minimal'] as const).map((s) => (
                <button key={s} onClick={() => setP({ ...p, letterhead_style: s })}
                  className={`rounded-lg border p-2 text-left text-sm capitalize ${(p.letterhead_style ?? 'classic') === s ? 'border-brand-600 bg-brand-50 ring-2 ring-brand-100' : 'border-slate-200 hover:border-slate-400'}`}>
                  <StyleThumb s={s} />
                  <div className="mt-1.5 font-medium">{s}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="card space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">Letterhead text</h3>
            <Segmented value={lang} onChange={setLang} items={LANGS} size="sm" />
          </div>
          <p className="text-xs text-slate-500">Write the letterhead in each language you send letters in. Empty lines use your office details.</p>
          <div><label className="label">Name on letterhead</label><input className="input" value={lh.name ?? ''} placeholder={ph.name} onChange={(e) => setLh('name', e.target.value)} /></div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label">Designation</label><input className="input" value={lh.designation ?? ''} placeholder={ph.designation} onChange={(e) => setLh('designation', e.target.value)} /></div>
            <div><label className="label">Second line (constituency, party…)</label><input className="input" value={lh.line2 ?? ''} placeholder={ph.line2} onChange={(e) => setLh('line2', e.target.value)} /></div>
          </div>
          <div><label className="label">Office address</label><input className="input" value={lh.address ?? ''} onChange={(e) => setLh('address', e.target.value)} placeholder="Office address for the letterhead" /></div>
          <div className="grid gap-3 sm:grid-cols-3">
            <div><label className="label">Phone</label><input className="input" value={p.phone ?? ''} onChange={(e) => setP({ ...p, phone: e.target.value })} /></div>
            <div><label className="label">Email</label><input className="input" value={p.email ?? ''} onChange={(e) => setP({ ...p, email: e.target.value })} /></div>
            <div><label className="label">Website / social</label><input className="input" value={p.website ?? ''} onChange={(e) => setP({ ...p, website: e.target.value })} /></div>
          </div>
          <div><label className="label">Footer line (optional)</label><input className="input" value={p.footer ?? ''} onChange={(e) => setP({ ...p, footer: e.target.value })} placeholder="e.g. Jansampark office: open Mon–Sat, 10 am to 6 pm" /></div>
        </div>

        <div className="card p-5">
          <h3 className="mb-3 font-semibold">Logo, photo, signature and stamp</h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {([
              ['logo_key', 'Logo / party symbol', false],
              ['photo_key', 'Leader photo', false],
              ['signature_key', 'Signature', true],
              ['stamp_key', 'Office stamp', true],
            ] as const).map(([k, l, clean]) => (
              <ImageSlot key={k} label={l} src={img(p[k])} busy={upl === k} hint={clean ? 'White background is removed' : undefined}
                onPick={(f) => upload(k, f, clean)} onClear={() => setP({ ...p, [k]: undefined })} />
            ))}
          </div>
          <p className="mt-3 text-xs text-slate-500">For the signature, sign in dark ink on plain white paper and take a clear photo. The signature is printed only when you tick “Add signature image” on a letter.</p>
        </div>

        <div className="card space-y-3 p-5">
          <h3 className="font-semibold">Letter defaults</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="label">Default letter language</label>
              <select className="input" value={p.default_lang ?? 'mr'} onChange={(e) => setP({ ...p, default_lang: e.target.value as Lang })}>
                {LANGS.map((l) => <option key={l.k} value={l.k}>{l.l}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Date style</label>
              <select className="input" value={p.date_style ?? 'dmy_slash'} onChange={(e) => setP({ ...p, date_style: e.target.value })}>
                {DATE_STYLES.map((s) => <option key={s.k} value={s.k}>{formatDate('2026-12-04', p.default_lang ?? 'mr', s.k, !!p.dev_digits)}</option>)}
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!p.dev_digits} onChange={(e) => setP({ ...p, dev_digits: e.target.checked })} /> Use Devanagari digits (०१२३) in Marathi and Hindi dates</label>
          <label className="flex items-start gap-2 text-sm"><input type="checkbox" className="mt-1" checked={p.print_letterhead !== false} onChange={(e) => setP({ ...p, print_letterhead: e.target.checked })} />
            <span>Print the letterhead on new letters<span className="block text-xs text-slate-500">Untick if the office prints on pre-printed letterhead paper. It can still be changed on each letter. Lists, reports and scheme sheets never use the letterhead.</span></span></label>
          <p className="text-xs text-slate-500">Outward and inward number formats are under <b>Inward / outward numbers</b>.</p>
        </div>
      </div>

      <div className="xl:sticky xl:top-4 xl:self-start">
        <div className="mb-2 flex items-center justify-between">
          <h3 className="font-semibold">Preview</h3>
          <button className="btn-primary" onClick={save} disabled={busy || !dirty}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} {dirty ? 'Save letterhead' : 'Saved'}</button>
        </div>
        <div className="overflow-hidden rounded-xl bg-slate-200/70">
          <Scaled>
            <div className="sheet" style={{ minHeight: 420 }}>
              <Letterhead profile={p} office={office} lang={lang} img={img} />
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
        {dirty && <div className="mt-3"><Note tone="warn">You have unsaved changes.</Note></div>}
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

function ImageSlot({ label: l, src, busy, hint, onPick, onClear }: { label: string; src?: string; busy: boolean; hint?: string; onPick: (f?: File) => void; onClear: () => void }) {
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
        {src && <button onClick={onClear} className="text-slate-400 hover:text-red-600" aria-label="Remove"><Trash2 size={13} /></button>}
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

function OfficeSettings() {
  const { base, can } = useOffice();
  const { refresh } = useSession();
  const [o, setO] = useState<Row | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => { api.get<{ office: Row }>(`${base}/info`).then((r) => setO(r.office)).catch((e) => setError(e.message)); }, [base]);
  async function saveOffice(e: React.FormEvent) {
    e.preventDefault();
    const keys = ['name', 'leader_name', 'level', 'state', 'district', 'constituency', 'party', 'phone'];
    try { await api.patch(`${base}/info`, Object.fromEntries(keys.map((k) => [k, o?.[k] ?? null]))); await refresh(); toast('Office details saved'); } catch (err) { setError((err as Error).message); }
  }
  if (!o) return error ? <ErrorNote error={error} /> : <Spinner />;
  const lead = can(['leader']);
  const field = (k: string, l: string) => (
    <div><label className="label">{l}</label><input className="input" disabled={!lead} value={String(o?.[k] ?? '')} onChange={(e) => setO({ ...o!, [k]: e.target.value })} /></div>
  );
  return (
    <form onSubmit={saveOffice} className="card grid max-w-3xl grid-cols-1 gap-3 p-5 sm:grid-cols-2">
      <ErrorNote error={error} />
      {!lead && <p className="text-xs text-slate-500 sm:col-span-2">Only the leader can change office details.</p>}
      <div className="sm:col-span-2">{field('name', 'Office name')}</div>
      {field('leader_name', "Leader's name")}
      <div><label className="label">Position</label>
        <select className="input" disabled={!lead} value={String(o.level)} onChange={(e) => setO({ ...o, level: e.target.value })}>
          {LEVELS.map((l) => <option key={l} value={l}>{label(l)}</option>)}
        </select>
      </div>
      <div><label className="label">State</label>
        <select className="input" disabled={!lead} value={String(o.state)} onChange={(e) => setO({ ...o, state: e.target.value })}>
          {STATES.map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>
      {field('district', 'District')}
      {field('constituency', 'Constituency / ward / village')}
      {field('party', 'Party')}
      {field('phone', 'Office phone')}
      <div className="text-xs text-slate-500 sm:col-span-2">Plan: <b className="capitalize">{String(o.plan ?? 'pilot')}</b>{o.plan_until ? ` · valid till ${o.plan_until}` : ''} · Verification: <b>{String(o.verification_status)}</b></div>
      {lead && <div className="sm:col-span-2"><button className="btn-primary">Save office</button></div>}
    </form>
  );
}

function MySettings() {
  const { me, refresh, lang } = useSession();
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
    try { await fn(); await refresh(); toast(ok); return true; } catch (err) { toast((err as Error).message, 'error'); return false; } finally { setBusy(null); }
  }
  const u = me?.user;
  return (
    <div className="grid max-w-4xl gap-4 lg:grid-cols-2">
      <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs text-sky-900 lg:col-span-2"><ShieldCheck size={15} className="mt-px shrink-0" /> Changing your name, mobile number or password asks you to confirm it is you{sms ? ' with a code on WhatsApp or SMS' : ' with your password'}.</div>
      <form className="card space-y-3 p-5" onSubmit={(e) => { e.preventDefault(); run('name', () => api.patch('/me', { full_name: name }), 'Name saved'); }}>
        <h3 className="flex items-center gap-2 font-semibold"><UserRound size={17} className="text-brand-600" /> Profile</h3>
        <div><label className="label">Full name</label><input className="input" value={name} onChange={(e) => setName(e.target.value)} /></div>
        <div className="text-xs text-slate-500">Email: <b className="text-slate-700">{u?.email}</b></div>
        <button className="btn-primary" disabled={busy === 'name' || !name.trim() || name === u?.full_name}>Save name</button>
      </form>
      <div className="card space-y-3 p-5">
        <h3 className="flex items-center gap-2 font-semibold"><Smartphone size={17} className="text-emerald-600" /> Mobile number</h3>
        <div className="flex items-center gap-2 text-sm">
          <span className="font-mono text-base text-slate-900">+91 {u?.phone}</span>
          {u?.phone_verified ? <span className="chip bg-emerald-100 text-emerald-800">Verified</span> : <span className="chip bg-amber-100 text-amber-800">{sms ? 'Not verified' : 'Saved'}</span>}
        </div>
        {!changing ? (
          <button className="btn-outline btn-sm" onClick={() => setChanging(true)}>{u?.phone_verified || !sms ? 'Change number' : 'Verify or change number'}</button>
        ) : (
          <form className="space-y-2" onSubmit={async (e) => { e.preventDefault(); if (await run('phone', () => api.post('/me/phone', { phone, otp_id: sent?.otp_id, code }), 'Mobile number saved')) { setChanging(false); setSent(null); setCode(''); setPhone(''); } }}>
            <MobileWithCode phone={phone} setPhone={setPhone} code={code} setCode={setCode} sms={sms} sent={sent}
              send={async (channel) => { const r = await api.post<NonNullable<typeof sent>>('/me/otp', { purpose: 'phone', phone, channel, lang }); setSent(r); setCode(''); return r; }} />
            <div className="flex gap-2"><button className="btn-primary btn-sm" disabled={busy === 'phone' || !/^[6-9]\d{9}$/.test(phone) || (sms && (!sent || code.length < 4))}>Save number</button><button type="button" className="btn-ghost btn-sm" onClick={() => setChanging(false)}>Cancel</button></div>
          </form>
        )}
      </div>
      <form className="card space-y-3 p-5" onSubmit={async (e) => { e.preventDefault(); if (pw.a !== pw.b) { toast('The two passwords do not match', 'error'); return; } if (await run('pw', () => api.post('/me/password', { new_password: pw.a }), 'Password changed. Other devices were logged out.')) setPw({ a: '', b: '' }); }}>
        <h3 className="flex items-center gap-2 font-semibold"><KeyRound size={17} className="text-violet-600" /> Password</h3>
        <div><label className="label">New password</label><input className="input" type="password" autoComplete="new-password" minLength={8} value={pw.a} onChange={(e) => setPw({ ...pw, a: e.target.value })} /></div>
        <div><label className="label">Type it again</label><input className="input" type="password" autoComplete="new-password" minLength={8} value={pw.b} onChange={(e) => setPw({ ...pw, b: e.target.value })} /></div>
        <button className="btn-primary" disabled={busy === 'pw' || pw.a.length < 8}>Change password</button>
      </form>
    </div>
  );
}

/** Office colour and menu style. Changes show at once; nothing here needs a confirmation. */
function ThemeSettings() {
  const { base } = useOffice();
  const { refresh } = useSession();
  const { profile: saved } = useBrand();
  const [theme, setTheme] = useState(saved.theme ?? 'teal');
  const [sidebar, setSidebar] = useState<'brand' | 'light'>(saved.sidebar ?? 'brand');
  const [busy, setBusy] = useState(false);
  useEffect(() => { applyTheme(theme); return () => applyTheme(saved.theme); }, [theme, saved.theme]);
  const dirty = theme !== (saved.theme ?? 'teal') || sidebar !== (saved.sidebar ?? 'brand');
  async function save() {
    setBusy(true);
    try { await api.patch(`${base}/info`, { profile: { ...saved, theme, sidebar } }); await refresh(); toast('Theme saved for the whole office'); } catch (e) { toast((e as Error).message, 'error'); } finally { setBusy(false); }
  }
  return (
    <div className="space-y-5">
      <div className="card p-5">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div><h3 className="font-semibold">Office colour</h3><p className="text-sm text-slate-500">Used across the app and on the letterhead. Many leaders pick their party or personal colour.</p></div>
          <button className="btn-primary" onClick={save} disabled={busy || !dirty}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} {dirty ? 'Save theme' : 'Saved'}</button>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {Object.entries(PALETTES).map(([k, v]) => (
            <button key={k} onClick={() => setTheme(k)} className={`overflow-hidden rounded-2xl border text-left transition ${theme === k ? 'border-transparent ring-2 ring-slate-900 ring-offset-2' : 'border-slate-200 hover:-translate-y-0.5 hover:shadow-md'}`}>
              <div className="relative h-16" style={{ background: `radial-gradient(8rem 5rem at 110% 120%, ${v.accent}, transparent 70%), linear-gradient(135deg, ${v.c[500]}, ${v.c[800]})` }}>
                {theme === k && <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-slate-900 shadow"><Check size={14} /></span>}
              </div>
              <div className="px-3 py-2"><div className="text-sm font-semibold text-slate-900">{v.name}</div><div className="text-[11px] text-slate-500">{v.hint}</div></div>
            </button>
          ))}
        </div>
      </div>
      <div className="card p-5">
        <h3 className="mb-1 flex items-center gap-2 font-semibold"><PanelLeft size={17} /> Side menu style</h3>
        <p className="mb-3 text-sm text-slate-500">Colour menu stands out; light menu is quieter. Each section keeps its own colour in both.</p>
        <div className="grid max-w-xl grid-cols-2 gap-3">
          {(['brand', 'light'] as const).map((m) => (
            <button key={m} onClick={() => setSidebar(m)} className={`rounded-2xl border p-2 text-left ${sidebar === m ? 'border-transparent ring-2 ring-slate-900 ring-offset-2' : 'border-slate-200 hover:border-slate-400'}`}>
              <div className="flex h-24 overflow-hidden rounded-xl border border-slate-200">
                <div className={`w-1/3 space-y-1.5 p-2 ${m === 'brand' ? 'sidebar-dark' : 'bg-white'}`}>
                  {['bg-sky-400', 'bg-amber-400', 'bg-violet-400', 'bg-emerald-400'].map((c, i) => <div key={c} className="flex items-center gap-1"><span className={`h-2 w-2 rounded-sm ${c}`} /><span className={`h-1 flex-1 rounded ${i === 0 ? (m === 'brand' ? 'bg-white' : 'bg-brand-500') : m === 'brand' ? 'bg-white/40' : 'bg-slate-200'}`} /></div>)}
                </div>
                <div className="bg-mesh flex-1 space-y-1.5 p-2"><div className="h-2 w-1/2 rounded bg-slate-300" /><div className="grid grid-cols-2 gap-1"><div className="h-6 rounded bg-white" /><div className="h-6 rounded bg-white" /></div></div>
              </div>
              <div className="mt-2 text-sm font-medium">{m === 'brand' ? 'Colour menu' : 'Light menu'}</div>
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
  const { profile: saved } = useBrand();
  type N = { format: string; reset: 'fy' | 'year' | 'never'; next: number; sample: string };
  const [cur, setCur] = useState<{ inward: N; outward: N } | null>(null);
  const [f, setF] = useState<{ inward: N; outward: N } | null>(null);
  const [busy, setBusy] = useState(false);
  const load = () => api.get<{ inward: N; outward: N }>(`${base}/numbering`).then((r) => { setCur(r); setF(r); });
  useEffect(() => { load(); }, [base]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!f || !cur) return <Spinner />;
  const KINDS = [
    { k: 'inward' as const, t: 'Inward number (आवक क्रमांक)', d: 'Given to every paper received, when it is entered or scanned.', c: 'from-sky-400 to-blue-600' },
    { k: 'outward' as const, t: 'Outward number (जावक क्रमांक)', d: 'Given when a letter is finalized, and to papers sent out.', c: 'from-violet-400 to-purple-600' },
  ];
  const PRESETS = ['{n}/{yyyy}', '{n}/{fy}', 'IN/{n}/{yyyy}', 'OUT/{nnn}/{fy}', 'MLA/{yyyy}/{nnnn}', '{n}/{mm}/{yyyy}'];
  async function save() {
    setBusy(true);
    try {
      const prof = { ...saved, inward_format: f!.inward.format, inward_reset: f!.inward.reset, outward_format: f!.outward.format, outward_reset: f!.outward.reset };
      if (JSON.stringify(prof) !== JSON.stringify(saved)) await api.patch(`${base}/info`, { profile: prof });
      await refresh();
      for (const k of ['inward', 'outward'] as const) {
        const n = await api.get<{ inward: N; outward: N }>(`${base}/numbering`);
        if (Number(f![k].next) !== n[k].next) await api.post(`${base}/numbering/next`, { kind: k, next: Number(f![k].next) });
      }
      await load();
      toast('Numbering saved');
    } catch (e) { toast((e as Error).message, 'error'); } finally { setBusy(false); }
  }
  const dirty = JSON.stringify(f) !== JSON.stringify(cur);
  return (
    <div className="max-w-4xl space-y-4">
      <div className="flex items-start gap-2 rounded-xl border border-sky-200 bg-sky-50 px-3 py-2.5 text-xs text-sky-900"><ShieldCheck size={15} className="mt-px shrink-0" /> Numbers are given by the app in order and are never reused, even when a letter or entry is cancelled. Saving changes here asks you to confirm it is you.</div>
      {KINDS.map(({ k, t, d, c }) => (
        <div key={k} className="card p-5">
          <div className="mb-3 flex items-center gap-3">
            <span className={`flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br text-white shadow-sm ${c}`}><Hash size={18} /></span>
            <div><h3 className="font-semibold">{t}</h3><p className="text-sm text-slate-500">{d}</p></div>
          </div>
          <div className="grid gap-3 sm:grid-cols-[2fr_1fr_1fr]">
            <div>
              <label className="label">Format</label>
              <input className="input font-mono" value={f[k].format} onChange={(e) => setF({ ...f, [k]: { ...f[k], format: e.target.value } })} />
              <div className="mt-1.5 flex flex-wrap gap-1">{PRESETS.map((x) => <button key={x} type="button" className="chip cursor-pointer bg-slate-100 font-mono text-slate-600 hover:bg-slate-200" onClick={() => setF({ ...f, [k]: { ...f[k], format: x } })}>{x}</button>)}</div>
            </div>
            <div>
              <label className="label">Start again from 1</label>
              <select className="input" value={f[k].reset} onChange={(e) => setF({ ...f, [k]: { ...f[k], reset: e.target.value as N['reset'] } })}>
                <option value="year">Every year (1 January)</option>
                <option value="fy">Every financial year (1 April)</option>
                <option value="never">Never</option>
              </select>
            </div>
            <div>
              <label className="label">Next number</label>
              <input className="input" type="number" min={1} value={f[k].next} onChange={(e) => setF({ ...f, [k]: { ...f[k], next: Number(e.target.value) } })} />
            </div>
          </div>
          <div className="mt-3 rounded-lg bg-slate-50 px-3 py-2 text-sm">Next one will look like: <b className="font-mono text-slate-900">{formatOutwardPreview(f[k].format, Number(f[k].next) || 1)}</b></div>
        </div>
      ))}
      <p className="text-xs text-slate-500">Use {'{n}'} for the number ({'{nnn}'} gives 001, {'{nnnn}'} gives 0001), {'{yyyy}'} year, {'{yy}'} short year, {'{fy}'} financial year like 2026-27, {'{mm}'} month, {'{dd}'} day. Set the next number when moving from a paper register.</p>
      <button className="btn-primary" disabled={busy || !dirty} onClick={save}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Check size={16} />} Save numbering</button>
    </div>
  );
}

function ActivityLog() {
  const { base } = useOffice();
  const [items, setItems] = useState<Row[] | null>(null);
  useEffect(() => { api.get<{ items: Row[] }>(`${base}/activity?limit=300`).then((r) => setItems(r.items)).catch(() => setItems([])); }, [base]);
  if (!items) return <Spinner />;
  return (
    <div className="card divide-y divide-slate-100">
      {items.length === 0 && <p className="p-6 text-center text-sm text-slate-500">No activity yet.</p>}
      {items.map((a, i) => (
        <div key={i} className="flex items-start gap-3 px-4 py-2.5 text-sm">
          <span className="w-32 shrink-0 text-xs text-slate-400">{fmtDateTime(String(a.created_at).replace(' ', 'T') + 'Z')}</span>
          <span className="min-w-0 flex-1"><b>{String(a.full_name ?? 'Someone')}</b> <span className="text-slate-500">{label(a.action)} · {label(a.resource)}</span> {a.summary ? <span className="text-slate-700">— {String(a.summary)}</span> : null}</span>
        </div>
      ))}
    </div>
  );
}
