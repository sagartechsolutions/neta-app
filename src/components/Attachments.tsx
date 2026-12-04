import { useCallback, useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { FileText, ImagePlus, Loader2, Paperclip, ScanLine, Trash2, Eye } from 'lucide-react';
import { api, fileUrl, uploadFile, type Row } from '../lib/api';
import { useOffice } from '../lib/session';
import { toast } from './ui';

/** Photos, scans and files attached to any record. */
export function Attachments({ resource, recordId, canWrite = true, title = 'Photos & files' }: { resource: string; recordId: string; canWrite?: boolean; title?: string }) {
  const { base, can } = useOffice();
  const nav = useNavigate();
  const loc = useLocation();
  const [items, setItems] = useState<Row[] | null>(null);
  const [busy, setBusy] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const load = useCallback(() => {
    api.get<{ items: Row[] }>(`${base}/attachments?resource=${resource}&record_id=${recordId}`).then((r) => setItems(r.items)).catch(() => setItems([]));
  }, [base, resource, recordId]);
  useEffect(() => { load(); }, [load]);

  async function add(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true);
    try {
      for (const f of Array.from(files)) {
        if (f.size > 15 * 1024 * 1024) { toast(`${f.name} is larger than 15 MB`, 'error'); continue; }
        const up = await uploadFile(base, f);
        await api.post(`${base}/attachments`, { resource, record_id: recordId, file_key: up.file_key, file_name: up.file_name, mime: f.type, size: f.size, kind: f.type.startsWith('image/') ? 'photo' : 'file' });
      }
      load();
    } catch (e) { toast((e as Error).message, 'error'); } finally { setBusy(false); }
  }
  async function remove(id: string) {
    if (!confirm('Remove this file?')) return;
    try { await api.del(`${base}/attachments/${id}`); load(); } catch (e) { toast((e as Error).message, 'error'); }
  }
  const isImg = (r: Row) => String(r.mime ?? '').startsWith('image/') || /\.(jpe?g|png|webp|gif)$/i.test(String(r.file_name ?? ''));

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h4 className="flex items-center gap-1.5 text-sm font-semibold text-slate-700"><Paperclip size={15} /> {title} {items && items.length > 0 && <span className="text-slate-400">({items.length})</span>}</h4>
        {canWrite && (
          <div className="flex gap-1.5">
            <input ref={ref} type="file" multiple className="hidden" accept="image/*,application/pdf,.doc,.docx,.xls,.xlsx" onChange={(e) => { add(e.target.files); e.target.value = ''; }} />
            <button className="btn-outline btn-sm" onClick={() => ref.current?.click()} disabled={busy}>{busy ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />} Add</button>
            <button className="btn-outline btn-sm" onClick={() => nav(`${base}/scan?attach=${resource}:${recordId}&return=${encodeURIComponent(loc.pathname + loc.search)}`)}><ScanLine size={14} /> Scan</button>
          </div>
        )}
      </div>
      {!items ? <div className="text-xs text-slate-400">Loading…</div> : items.length === 0 ? (
        <div className="rounded-lg border border-dashed border-slate-200 px-3 py-4 text-center text-xs text-slate-400">No files yet</div>
      ) : (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
          {items.map((a) => (
            <div key={a.id} className="group relative overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
              <a href={fileUrl(base, a.file_key, true)} target="_blank" rel="noreferrer" className="block">
                {isImg(a) ? <img src={fileUrl(base, a.file_key, true)} alt="" loading="lazy" className="h-24 w-full object-cover" /> : (
                  <div className="flex h-24 flex-col items-center justify-center gap-1 text-slate-400"><FileText size={26} /><span className="text-[10px] uppercase">{String(a.file_name ?? '').split('.').pop()}</span></div>
                )}
              </a>
              <div className="truncate border-t border-slate-200 bg-white px-1.5 py-1 text-[11px] text-slate-600" title={String(a.caption || a.file_name)}>{String(a.caption || a.file_name)}</div>
              <div className="absolute right-1 top-1 hidden gap-1 group-hover:flex">
                {a.ocr_text ? <button title="Text read from scan" className="rounded bg-white/90 p-1 text-slate-600 shadow" onClick={() => { navigator.clipboard.writeText(String(a.ocr_text)); toast('Scan text copied'); }}><Eye size={13} /></button> : null}
                {canWrite && can(['leader', 'pa', 'staff']) && <button className="rounded bg-white/90 p-1 text-red-600 shadow" onClick={() => remove(a.id)} aria-label="Remove"><Trash2 size={13} /></button>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
