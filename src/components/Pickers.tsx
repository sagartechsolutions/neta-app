import { useEffect, useState, type ReactNode } from 'react';
import { Search } from 'lucide-react';
import { api, type Row } from '../lib/api';
import { useOffice } from '../lib/session';
import { Modal, Spinner } from './ui';

/** Pick a record (citizen, officer, karyakarta…) with search. */
export function PickModal({ resource, title, onPick, onClose, render, extra }: {
  resource: string; title: string; onPick: (r: Row) => void; onClose: () => void;
  render?: (r: Row) => ReactNode; extra?: ReactNode;
}) {
  const { base } = useOffice();
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<Row[] | null>(null);
  useEffect(() => {
    const h = setTimeout(() => {
      api.get<{ items: Row[] }>(`${base}/r/${resource}?limit=60${q ? '&q=' + encodeURIComponent(q) : ''}`).then((r) => setRows(r.items)).catch(() => setRows([]));
    }, q ? 250 : 0);
    return () => clearTimeout(h);
  }, [base, resource, q]);
  return (
    <Modal title={title} onClose={onClose}>
      <div className="relative mb-3">
        <Search size={16} className="absolute left-3 top-2.5 text-slate-400" />
        <input autoFocus className="input pl-9" placeholder="Search by name, mobile, place…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {extra}
      {!rows ? <Spinner /> : rows.length === 0 ? <p className="py-6 text-center text-sm text-slate-500">Nothing found.</p> : (
        <ul className="-mx-2 max-h-[55vh] divide-y divide-slate-100 overflow-y-auto">
          {rows.map((r) => (
            <li key={r.id}>
              <button className="w-full rounded-lg px-2 py-2 text-left text-sm hover:bg-brand-50" onClick={() => { onPick(r); onClose(); }}>
                {render ? render(r) : (
                  <>
                    <div className="font-medium text-slate-900">{String(r.name ?? r.title ?? '')}</div>
                    <div className="text-xs text-slate-500">{[r.designation, r.department, r.phone, r.village_ward].filter(Boolean).join(' · ')}</div>
                  </>
                )}
              </button>
            </li>
          ))}
        </ul>
      )}
    </Modal>
  );
}
