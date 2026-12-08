// Picks a constituency, district or taluka from the ready list of places (public/geo/<state>/index.json, types in
// shared/geoTypes.ts), and falls back to plain typing: the box always keeps what was typed. Without the ready list (no
// network, file missing) it is a plain text box.
import { useEffect, useMemo, useState } from 'react';
import { Check, MapPin } from 'lucide-react';
import type { GeoArea, GeoIndex, GeoKind, GeoNames } from '../../shared/geoTypes';
import { T, type Lang } from '../../shared/library/types';
import { geoName, loadGeoIndex } from '../lib/area';
import { useSession } from '../lib/session';

/** What the picker gives back: the text as shown, and when picked from the ready list its id, names and district. */
export type AreaPick = { text: string; code?: string; names?: GeoNames; district?: string };

const W = {
  notFound: T('Not in the ready list? Just type the name.', 'तयार यादीत नाही? नाव लिहा.', 'तैयार सूची में नहीं? नाम लिखें.'),
  picked: T('From the ready list', 'तयार यादीतून', 'तैयार सूची से'),
  district: T('district', 'जिल्हा', 'जिला'),
  taluka: T('taluka', 'तालुका', 'तहसील'),
  lokSabha: T('Lok Sabha', 'लोकसभा', 'लोकसभा'),
};

/** How a ready-list row reads in the picker: "198 शिरूर (पुणे जिल्हा)". */
export function geoLabel(a: GeoArea, byId: Map<string, GeoArea>, L: Lang): string {
  const dist = typeof a.d === 'string' ? byId.get(a.d) : undefined;
  const dn = dist ? `${geoName(dist.n, L)} ${W.district[L]}` : '';
  if (a.k === 'ac') return `${a.no} ${geoName(a.n, L)}${dn ? ` (${dn})` : ''}`;
  if (a.k === 'pc') return `${a.no} ${geoName(a.n, L)} (${W.lokSabha[L]})`;
  if (a.k === 'district') return `${geoName(a.n, L)} ${W.district[L]}`;
  if (a.k === 'taluka') return `${geoName(a.n, L)} ${W.taluka[L]}${dist ? ` (${geoName(dist.n, L)})` : ''}`;
  return geoName(a.n, L);
}

const norm = (s: string) => s.toLowerCase().normalize('NFC').replace(/[\s.()-]+/g, '');

/** Ready-list rows of these kinds that match what was typed (name in any language, other names, or number). */
export function searchGeo(index: GeoIndex, kinds: GeoKind[], q: string, max = 8): GeoArea[] {
  const s = norm(q);
  if (!s) return [];
  const hits: [number, GeoArea][] = [];
  for (const a of index.areas) {
    if (!kinds.includes(a.k)) continue;
    const names = [a.n.en, a.n.mr, a.n.hi ?? '', ...(a.alt ?? [])].map(norm);
    let score = -1;
    if (a.no !== undefined && String(a.no) === s) score = 0;
    else if (names.some((n) => n === s)) score = 1;
    else if (names.some((n) => n.startsWith(s))) score = 2;
    else if (s.length >= 2 && names.some((n) => n.includes(s))) score = 3;
    if (score >= 0) hits.push([score, a]);
  }
  return hits.sort((x, y) => x[0] - y[0] || (x[1].no ?? 0) - (y[1].no ?? 0)).slice(0, max).map((h) => h[1]);
}

export function AreaPicker({ kinds, value, onChange, placeholder, code, id }: {
  /** Kinds of place to offer from the ready list, for example ['ac'] for an MLA. */
  kinds: GeoKind[];
  value: string;
  onChange: (v: AreaPick) => void;
  placeholder?: string;
  /** The ready-list id of the current value, when it was picked from the list (shows a tick). */
  code?: string;
  id?: string;
}) {
  const { lang } = useSession();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const [index, setIndex] = useState<GeoIndex | null>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => { if (kinds.length) loadGeoIndex().then(setIndex); }, [kinds.length]);
  const byId = useMemo(() => new Map((index?.areas ?? []).map((a) => [a.id, a])), [index]);
  const hits = useMemo(() => (index && open && !code ? searchGeo(index, kinds, value) : []), [index, kinds, value, open, code]);
  function pick(a: GeoArea) {
    const dist = typeof a.d === 'string' ? byId.get(a.d) : undefined;
    onChange({ text: geoName(a.n, L), code: a.id, names: { en: a.n.en, mr: a.n.mr, ...(a.n.hi ? { hi: a.n.hi } : {}) }, district: dist ? geoName(dist.n, L) : undefined });
    setOpen(false);
  }
  return (
    <div>
      <div className="relative">
        <input id={id} className={`input ${code ? 'pr-9' : ''}`} value={value} placeholder={placeholder} autoComplete="off"
          onFocus={() => setOpen(true)} onChange={(e) => { setOpen(true); onChange({ text: e.target.value }); }} />
        {code && <span className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-emerald-600" title={W.picked[L]}><Check size={18} /></span>}
      </div>
      {hits.length > 0 && (
        <div className="mt-1 overflow-hidden rounded-lg border border-slate-200 bg-white shadow-sm" role="listbox">
          {hits.map((a) => (
            <button type="button" key={a.id} role="option" aria-selected={false} onClick={() => pick(a)}
              className="flex min-h-11 w-full items-center gap-2 border-b border-slate-100 px-3 py-2 text-left text-sm last:border-0 hover:bg-brand-50">
              <MapPin size={15} className="shrink-0 text-brand-600" /> <span className="min-w-0 break-words">{geoLabel(a, byId, L)}</span>
            </button>
          ))}
        </div>
      )}
      {code ? <p className="mt-1 text-xs text-emerald-700">{W.picked[L]}</p>
        : index && open && value.trim().length >= 2 && hits.length === 0 ? <p className="mt-1 text-xs text-slate-500">{W.notFound[L]}</p> : null}
    </div>
  );
}
