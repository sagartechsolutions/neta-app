// A small row of photos for one purpose on a record, e.g. up to 3 completion photos of a work. (Owned by the files feature.)
import { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, ImageOff, ImagePlus, Images, Loader2, MoreVertical, RefreshCw, Trash2 } from 'lucide-react';
import { api, fileUrl, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { T } from '../../shared/library/types';
import { Menu, MenuItem, toast } from './ui';
import { QueuedMark } from './Offline';
import { openViewer } from './Viewer';
import { FX, sendFile, smallerNote, uiL, uploadError, viewItem } from '../lib/uploads';

// Every strip showing the same place reloads when one of them changes (a page may show a place twice).
const CHANGED = 'neta:photos';
const keyOf = (resource: string, recordId: string, tag: string) => `${resource}/${recordId}/${tag}`;

export function PhotoStrip({ resource, recordId, tag, label, max = 3, canWrite = true, hint }: {
  resource: string;
  recordId: string;
  /** What the photos are of: 'status', 'completion', 'inauguration', 'event'. Stored on the attachment. */
  tag: string;
  label: string;
  /** Most photos allowed for this purpose. */
  max?: number;
  canWrite?: boolean;
  hint?: string;
}) {
  const { base, can } = useOffice();
  const { lang } = useSession();
  const L = uiL(lang);
  const [items, setItems] = useState<Row[] | null>(null);
  const [mayRemove, setMayRemove] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const cam = useRef<HTMLInputElement>(null);
  const gal = useRef<HTMLInputElement>(null);
  const replacing = useRef<string | null>(null);
  const key = keyOf(resource, recordId, tag);
  const load = useCallback(() => {
    api.get<{ items: Row[]; can_remove?: boolean }>(`${base}/attachments?resource=${resource}&record_id=${recordId}&tag=${encodeURIComponent(tag)}`)
      .then((r) => {
        setItems(r.items.filter((a) => a.tag === tag)); // photos waiting on this phone come back for every place: keep this place's
        if (typeof r.can_remove === 'boolean') setMayRemove(r.can_remove);
      }).catch(() => setItems((x) => x ?? []));
  }, [base, resource, recordId, tag]);
  useEffect(() => { load(); }, [load]);
  useEffect(() => {
    const h = (e: Event) => { if ((e as CustomEvent<string>).detail === key) load(); };
    window.addEventListener(CHANGED, h);
    return () => window.removeEventListener(CHANGED, h);
  }, [key, load]);
  const changed = () => window.dispatchEvent(new CustomEvent(CHANGED, { detail: key }));

  const n = items?.length ?? 0;
  const canRemove = canWrite && (mayRemove ?? can(['leader', 'pa', 'staff', 'accountant']));

  function choose(src: 'camera' | 'gallery', replace: string | null = null) {
    replacing.current = replace;
    (src === 'camera' ? cam : gal).current?.click();
  }
  async function add(list: FileList | null) {
    const replace = replacing.current;
    replacing.current = null;
    let files = Array.from(list ?? []).filter((f) => f.type.startsWith('image/') || /\.(jpe?g|png|webp|heic|heif)$/i.test(f.name));
    if (!files.length) return;
    const room = replace ? 1 : Math.max(0, max - n);
    if (files.length > room) {
      toast(room
        ? T(`Only ${max} photos fit here. Adding ${room} of the ${files.length} you chose.`, `इथे फक्त ${max} फोटो ठेवता येतात. निवडलेल्या ${files.length} पैकी ${room} जोडत आहोत.`, `यहाँ केवल ${max} फोटो रखे जा सकते हैं. चुने गए ${files.length} में से ${room} जोड़ रहे हैं.`)[L]
        : T(`Only ${max} photos fit here. Remove one to add another.`, `इथे फक्त ${max} फोटो ठेवता येतात. नवीन जोडण्यासाठी एक काढा.`, `यहाँ केवल ${max} फोटो रखे जा सकते हैं. नया जोड़ने के लिए एक हटाएँ.`)[L], room ? 'ok' : 'error');
      files = files.slice(0, room);
      if (!files.length) return;
    }
    setBusy(true);
    let before = 0, after = 0, count = 0;
    try {
      for (const f of files) {
        const up = await sendFile(base, f, L);
        await api.post(`${base}/attachments`, { resource, record_id: recordId, tag, max, replace, file_key: up.file_key, file_name: up.file_name, mime: up.mime, size: up.after, kind: 'photo' });
        if (up.after < up.before) { before += up.before; after += up.after; count++; }
      }
      const note = smallerNote(before, after, count, L);
      toast(note ?? FX.added[L]);
    } catch (e) {
      toast(uploadError(e, L), 'error');
    } finally {
      setBusy(false);
      load(); changed();
    }
  }
  async function remove(id: string) {
    if (!confirm(FX.removePhoto[L])) return;
    try { await api.del(`${base}/attachments/${id}`); toast(FX.removed[L]); } catch (e) { toast(uploadError(e, L), 'error'); }
    load(); changed();
  }
  const pick = (e: React.ChangeEvent<HTMLInputElement>) => { add(e.target.files); e.target.value = ''; };
  const list = (items ?? []).map((r) => viewItem(base, r));

  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-2">
        <h4 className="min-w-0 text-sm font-semibold text-slate-700">{label}</h4>
        {items && <span className={`shrink-0 text-xs ${n >= max ? 'font-medium text-emerald-700' : 'text-slate-500'}`}>{T(`${n} of ${max}`, `${max} पैकी ${n}`, `${max} में से ${n}`)[L]}</span>}
      </div>
      {hint && <p className="-mt-1 mb-1.5 text-xs text-slate-500">{hint}</p>}
      <input ref={cam} type="file" accept="image/*" capture="environment" className="hidden" onChange={pick} />
      <input ref={gal} type="file" accept="image/*" multiple className="hidden" onChange={pick} />
      {!items ? <div className="text-xs text-slate-400">{FX.loading[L]}</div> : (
        <div className="grid grid-cols-3 gap-2 sm:max-w-md">
          {items.map((a, i) => (
            <div key={a.id} className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
              <button type="button" className="relative block h-full w-full" onClick={() => openViewer(list[i], list)} aria-label={`${label} ${i + 1}`}>
                <ImageOff size={22} className="absolute inset-0 m-auto text-slate-300" aria-hidden />
                <img src={fileUrl(base, a.file_key, true)} alt="" loading="lazy" className="relative h-full w-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
              </button>
              {a._queued ? <div className="pointer-events-none absolute bottom-1 left-1 max-w-[calc(100%-0.5rem)] text-[11px]"><QueuedMark row={a} /></div> : null}
              {canRemove && (
                <div className="absolute right-0.5 top-0.5">
                  <Menu button={(o) => <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-slate-600 shadow-sm hover:bg-white pointer-coarse:h-10 pointer-coarse:w-10" onClick={o} disabled={busy} aria-label={FX.more[L]}><MoreVertical size={16} /></button>}>
                    {(close) => (<>
                      <MenuItem icon={<Camera size={15} />} onClick={() => { close(); choose('camera', a.id); }}>{T('Replace: take a new photo', 'बदला: नवीन फोटो काढा', 'बदलें: नया फोटो लें')[L]}</MenuItem>
                      <MenuItem icon={<RefreshCw size={15} />} onClick={() => { close(); choose('gallery', a.id); }}>{T('Replace: choose from gallery', 'बदला: गॅलरीतून निवडा', 'बदलें: गैलरी से चुनें')[L]}</MenuItem>
                      <MenuItem danger icon={<Trash2 size={15} />} onClick={() => { close(); remove(a.id); }}>{FX.remove[L]}</MenuItem>
                    </>)}
                  </Menu>
                </div>
              )}
            </div>
          ))}
          {canWrite && n < max && (
            <Menu align="left" button={(o) => (
              <button type="button" onClick={o} disabled={busy}
                className="flex aspect-square w-full flex-col items-center justify-center gap-1 rounded-xl border-2 border-dashed border-slate-300 bg-white px-1 text-center text-xs font-medium text-slate-600 hover:border-brand-400 hover:text-brand-700 disabled:opacity-60">
                {busy ? <Loader2 size={22} className="animate-spin text-brand-600" /> : <ImagePlus size={22} />}
                <span className="leading-tight">{busy ? FX.uploading[L] : T('Add photo', 'फोटो जोडा', 'फोटो जोड़ें')[L]}</span>
              </button>
            )}>
              {(close) => (<>
                <MenuItem icon={<Camera size={15} />} onClick={() => { close(); choose('camera'); }}>{FX.takePhoto[L]}</MenuItem>
                <MenuItem icon={<Images size={15} />} onClick={() => { close(); choose('gallery'); }}>{FX.fromGallery[L]}</MenuItem>
              </>)}
            </Menu>
          )}
          {!canWrite && n === 0 && <div className="col-span-3 rounded-lg border border-dashed border-slate-200 px-3 py-3 text-center text-xs text-slate-400">{T('No photos yet', 'अजून फोटो नाहीत', 'अभी कोई फोटो नहीं')[L]}</div>}
        </div>
      )}
    </div>
  );
}
