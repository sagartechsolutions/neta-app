import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Camera, Copy, Download, FilePlus2, FileText, ImageOff, Images, Loader2, MoreVertical, Paperclip, ScanLine, Trash2 } from 'lucide-react';
import { api, fileUrl, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { FX, isImage, isViewable, sendFile, smallerNote, uiL, uploadError, viewItem } from '../lib/uploads';
import { T } from '../../shared/library/types';
import { Menu, MenuItem, toast } from './ui';
import { QueuedMark } from './Offline';
import { openViewer } from './Viewer';
import { useRefresh } from '../lib/refresh';

type Job = { id: number; name: string; step: 'wait' | 'shrink' | 'send' };

/** Photos, scans and files attached to any record. Named photo places (PhotoStrip) are kept apart from this list. */
export function Attachments({ resource, recordId, canWrite = true, title }: { resource: string; recordId: string; canWrite?: boolean; title?: string }) {
  const { base, mayDo } = useOffice();
  const { lang } = useSession();
  const L = uiL(lang);
  const nav = useNavigate();
  const loc = useLocation();
  const [items, setItems] = useState<Row[] | null>(null);
  const [mayRemove, setMayRemove] = useState<boolean | null>(null);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [total, setTotal] = useState(0);
  const cam = useRef<HTMLInputElement>(null);
  const pics = useRef<HTMLInputElement>(null);
  const any = useRef<HTMLInputElement>(null);
  const load = useCallback(() => {
    api.get<{ items: Row[]; can_remove?: boolean }>(`${base}/attachments?resource=${resource}&record_id=${recordId}`).then((r) => {
      setItems(r.items.filter((a) => !a.tag)); // photos waiting on this phone for a photo place belong to that place
      if (typeof r.can_remove === 'boolean') setMayRemove(r.can_remove);
    }).catch(() => setItems((x) => x ?? []));
  }, [base, resource, recordId]);
  useEffect(() => { load(); }, [load]);
  useRefresh(load);
  const busy = jobs.length > 0;
  const canRemove = canWrite && (mayRemove ?? mayDo('files.remove'));

  async function add(list: FileList | null) {
    const files = Array.from(list ?? []);
    if (!files.length) return;
    let seq = Date.now();
    const queue: Job[] = files.map((f) => ({ id: seq++, name: f.name, step: 'wait' }));
    setJobs(queue);
    setTotal(queue.length);
    let before = 0, after = 0, changed = 0, ok = 0;
    for (let i = 0; i < files.length; i++) {
      const f = files[i], id = queue[i].id;
      try {
        const up = await sendFile(base, f, L, (step) => setJobs((js) => js.map((j) => (j.id === id ? { ...j, step } : j))));
        await api.post(`${base}/attachments`, { resource, record_id: recordId, file_key: up.file_key, file_name: up.file_name, mime: up.mime, size: up.after, kind: up.mime.startsWith('image/') ? 'photo' : 'file' });
        ok++;
        if (up.after < up.before) { before += up.before; after += up.after; changed++; }
      } catch (e) {
        const m = uploadError(e, L, f.name);
        toast(m.includes(f.name) ? m : `${f.name}: ${m}`, 'error');
      }
      setJobs((js) => js.filter((j) => j.id !== id));
      if (ok) load();
    }
    const note = smallerNote(before, after, changed, L);
    if (note) toast(note); else if (ok) toast(FX.added[L]);
  }
  async function remove(id: string) {
    if (!confirm(FX.removeOne[L])) return;
    try { await api.del(`${base}/attachments/${id}`); load(); toast(FX.removed[L]); } catch (e) { toast(uploadError(e, L), 'error'); }
  }
  function open(a: Row) {
    if (!isViewable(a)) { openViewer(viewItem(base, a)); return; } // downloads it
    const list = (items ?? []).filter(isViewable).map((r) => viewItem(base, r));
    openViewer(viewItem(base, a), list);
  }

  const heading = title ?? T('Photos & files', 'फोटो व फाईल', 'फोटो व फ़ाइलें')[L];
  const pick = (e: React.ChangeEvent<HTMLInputElement>) => { add(e.target.files); e.target.value = ''; };
  return (
    <div>
      <h4 className="mb-2 flex items-center gap-1.5 text-sm font-semibold text-slate-700"><Paperclip size={15} /> {heading} {items && items.length > 0 && <span className="text-slate-400">({items.length})</span>}</h4>
      {canWrite && (
        <div className="mb-3 flex flex-wrap gap-1.5">
          <input ref={cam} type="file" accept="image/*" capture="environment" className="hidden" onChange={pick} />
          <input ref={pics} type="file" accept="image/*" multiple className="hidden" onChange={pick} />
          <input ref={any} type="file" multiple className="hidden" onChange={pick} />
          <button type="button" className="btn-outline btn-sm" onClick={() => cam.current?.click()} disabled={busy}><Camera size={14} /> {FX.takePhoto[L]}</button>
          <button type="button" className="btn-outline btn-sm" onClick={() => pics.current?.click()} disabled={busy}><Images size={14} /> {FX.choosePhotos[L]}</button>
          <button type="button" className="btn-outline btn-sm" onClick={() => any.current?.click()} disabled={busy}><FilePlus2 size={14} /> {FX.addFile[L]}</button>
          <button type="button" className="btn-outline btn-sm" onClick={() => nav(`${base}/scan?attach=${resource}:${recordId}&return=${encodeURIComponent(loc.pathname + loc.search)}`)}><ScanLine size={14} /> {FX.scan[L]}</button>
        </div>
      )}
      {jobs.length > 0 && (
        <ul className="mb-3 space-y-1 rounded-lg border border-brand-100 bg-brand-50/60 px-3 py-2 text-xs" aria-live="polite">
          {total > 1 && <li className="font-medium text-brand-800">{T(`${total - jobs.length + 1} of ${total}`, `${total} पैकी ${total - jobs.length + 1}`, `${total} में से ${total - jobs.length + 1}`)[L]}</li>}
          {jobs.map((j) => (
            <li key={j.id} className="flex items-center gap-2">
              {j.step === 'wait' ? <span className="h-3.5 w-3.5 shrink-0 rounded-full border border-slate-300" /> : <Loader2 size={14} className="shrink-0 animate-spin text-brand-600" />}
              <span className="min-w-0 flex-1 truncate text-slate-700">{j.name}</span>
              <span className="shrink-0 text-slate-500">{j.step === 'wait' ? FX.waiting[L] : j.step === 'shrink' ? FX.shrinking[L] : FX.uploading[L]}</span>
            </li>
          ))}
        </ul>
      )}
      {!items ? <div className="text-xs text-slate-400">{FX.loading[L]}</div> : items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-400">{T('No files yet', 'अजून फाईल नाहीत', 'अभी कोई फ़ाइल नहीं')[L]}</div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(5.5rem,1fr))] gap-2">
          {items.map((a) => (
            <div key={a.id} className="relative overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              <button type="button" className="block w-full text-left" onClick={() => open(a)} title={String(a.file_name ?? '')}>
                {isImage(a) ? (
                  <div className="relative h-24 w-full">
                    <ImageOff size={22} className="absolute inset-0 m-auto text-slate-300" aria-hidden />
                    <img src={fileUrl(base, a.file_key, true)} alt="" loading="lazy" className="relative h-24 w-full object-cover" onError={(e) => { e.currentTarget.style.display = 'none'; }} />
                  </div>
                ) : (
                  <div className="flex h-24 flex-col items-center justify-center gap-1 text-slate-400"><FileText size={26} /><span className="text-[10px] uppercase">{String(a.file_name ?? '').split('.').pop()}</span></div>
                )}
                <div className="truncate border-t border-slate-200 bg-white px-1.5 py-1 text-[11px] text-slate-600">{String(a.caption || a.file_name)}</div>
              </button>
              {a._queued ? <div className="pointer-events-none absolute bottom-7 left-1 max-w-[calc(100%-0.5rem)] text-[11px]"><QueuedMark row={a} /></div> : null}
              <div className="absolute right-0.5 top-0.5">
                <Menu button={(o) => <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full bg-white/85 text-slate-600 shadow-sm hover:bg-white pointer-coarse:h-10 pointer-coarse:w-10" onClick={o} aria-label={FX.more[L]}><MoreVertical size={16} /></button>}>
                  {(close) => (<>
                    <MenuItem icon={<Download size={15} />} onClick={() => { close(); const el = document.createElement('a'); el.href = fileUrl(base, a.file_key); el.download = String(a.file_name ?? 'file'); el.click(); }}>{FX.download[L]}</MenuItem>
                    {a.ocr_text ? <MenuItem icon={<Copy size={15} />} onClick={() => { close(); navigator.clipboard?.writeText(String(a.ocr_text)).then(() => toast(FX.copied[L])).catch(() => {}); }}>{FX.copyText[L]}</MenuItem> : null}
                    {canRemove && <MenuItem danger icon={<Trash2 size={15} />} onClick={() => { close(); remove(a.id); }}>{FX.remove[L]}</MenuItem>}
                  </>)}
                </Menu>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
