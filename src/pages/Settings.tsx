import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Activity, Building2, Check, ImagePlus, Loader2, Palette, Settings as SettingsIcon, Trash2, UserRound } from 'lucide-react';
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

type Tab = 'letterhead' | 'office' | 'me' | 'activity';

export function SettingsPage() {
  const { can } = useOffice();
  const { t } = useSession();
  const [sp, setSp] = useSearchParams();
  const tab = (sp.get('tab') as Tab) || (can(['leader', 'pa']) ? 'letterhead' : 'me');
  const setTab = (k: Tab) => { sp.set('tab', k); setSp(sp, { replace: true }); };
  const items: { k: Tab; l: React.ReactNode }[] = [
    ...(can(['leader', 'pa']) ? [{ k: 'letterhead' as Tab, l: <><Palette size={15} /> Letterhead & look</> }] : []),
    { k: 'office', l: <><Building2 size={15} /> Office details</> },
    { k: 'me', l: <><UserRound size={15} /> My profile</> },
    ...(can(['leader', 'pa']) ? [{ k: 'activity' as Tab, l: <><Activity size={15} /> Activity log</> }] : []),
  ];
  return (
    <div>
      <PageHeader icon={<SettingsIcon size={22} />} title={t('Settings')} />
      <Tabs value={tab} onChange={setTab} items={items} />
      {tab === 'letterhead' && can(['leader', 'pa']) && <LetterheadSettings />}
      {tab === 'office' && <OfficeSettings />}
      {tab === 'me' && <MySettings />}
      {tab === 'activity' && <ActivityLog />}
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
      const up = await uploadFile(base, blob, `${kind.replace('_key', '')}.${clean ? 'png' : (file.name.split('.').pop() || 'png')}`);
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
        <div className="card space-y-4 p-5">
          <h3 className="font-semibold">Colour</h3>
          <div className="flex flex-wrap gap-2">
            {Object.entries(PALETTES).map(([k, v]) => (
              <button key={k} onClick={() => setP({ ...p, theme: k })} title={v.name}
                className={`flex h-10 items-center gap-2 rounded-lg border px-2.5 text-sm ${(p.theme ?? 'teal') === k ? 'border-slate-900 ring-2 ring-slate-900/10' : 'border-slate-200 hover:border-slate-400'}`}>
                <span className="h-5 w-5 rounded-full" style={{ background: v.c[600] }} />{v.name}
              </button>
            ))}
          </div>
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
          <div>
            <label className="label">Outward number format</label>
            <input className="input font-mono" value={p.outward_format ?? '{n}/{yyyy}'} onChange={(e) => setP({ ...p, outward_format: e.target.value })} />
            <p className="mt-1 text-xs text-slate-500">
              Use {'{n}'} for the running number, {'{yyyy}'} year, {'{yy}'} short year, {'{fy}'} financial year, {'{mm}'} month. Example: <span className="font-mono">{formatOutwardPreview(p.outward_format)}</span>.
              Numbering restarts every year (or financial year when {'{fy}'} is used).
            </p>
          </div>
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
    try { await api.patch(`${base}/info`, o); await refresh(); toast('Office details saved'); } catch (err) { setError((err as Error).message); }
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
  const { me, refresh } = useSession();
  const [p, setP] = useState({ full_name: me?.user?.full_name ?? '', phone: me?.user?.phone ?? '' });
  async function saveMe(e: React.FormEvent) {
    e.preventDefault();
    try { await api.patch('/me', p); await refresh(); toast('Profile saved'); } catch (err) { toast((err as Error).message, 'error'); }
  }
  return (
    <form onSubmit={saveMe} className="card max-w-lg space-y-3 p-5">
      <div><label className="label">Name</label><input className="input" value={p.full_name} onChange={(e) => setP({ ...p, full_name: e.target.value })} /></div>
      <div><label className="label">Mobile</label><input className="input" value={p.phone} onChange={(e) => setP({ ...p, phone: e.target.value })} /></div>
      <div className="text-xs text-slate-500">Email: {me?.user?.email}</div>
      <button className="btn-primary">Save profile</button>
    </form>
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
