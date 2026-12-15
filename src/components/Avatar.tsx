// Profile pictures and party symbols. (Owned by the parties and profiles feature.)
// A person's own photo comes first; without one, their office's party symbol; without that, their initial.
// Party badges are drawn here (plain circles in the party's colours with a simple line drawing); no party artwork is used.
import { useMemo, useState, type ReactNode } from 'react';
import { Check, ChevronDown, PenLine, Search, UserRound, X } from 'lucide-react';
import { INDEPENDENT, PARTIES, PARTY, resolveParty } from '../../shared/library/parties';
import { T, type Lang, type Party } from '../../shared/library/types';
import { useSession } from '../lib/session';
import { Modal } from './ui';

// ---------- The symbol set: generic line drawings on a 24 x 24 grid ----------
const GLYPHS: Record<string, ReactNode> = {
  broom: <><path d="M18.5 2.5 10 13.2" /><path d="M8.3 11.8l3.6 2.8L9.6 21l-6.3-2.4z" /><path d="M6.9 17.2l3.4-2.6M8.6 19.6l2.2-3.6" /></>,
  elephant: <><path d="M17.5 13.2c0-3.6-2.4-6.2-6-6.2H8.2C5.3 7 3.2 9.2 3.2 12.2V19h2.6v-3h5v3h2.6v-4" /><path d="M17.5 13.2c0 2.6 1 4.4 2.8 5.3.6.3 1-.4.6-.9-.9-1.1-1.1-2.6-1.1-4.4V11c0-2.4-1.6-4-3.6-4" /><path d="M13.6 8.2c-1.5.6-1.8 3.2.4 4" /><circle cx="17.2" cy="10" r=".45" fill="currentColor" /><path d="M3.2 12.6 2 15" /></>,
  lotus: <><path d="M12 4.5c2.6 3 2.6 7.4 0 10.5-2.6-3.1-2.6-7.5 0-10.5z" /><path d="M12 15c-3-.5-5.6-2.6-6.6-6 3 .5 5.2 2.6 6.6 6zM12 15c3-.5 5.6-2.6 6.6-6-3 .5-5.2 2.6-6.6 6z" /><path d="M12 16.3c-4 0-7.4-1.5-9-4M12 16.3c4 0 7.4-1.5 9-4" /><path d="M7.5 19.5h9" /></>,
  hammer_sickle_star: <><path d="M14.6 5.6a6.6 6.6 0 1 1-8.5 9.8" /><path d="M7.2 14.6 4.4 18" /><path d="M9.4 9.4l8 8" /><path d="M6.8 10.6l3.8-3.8" strokeWidth="2.6" /><path d="M19 1.9l.62 1.26 1.38.2-1 .98.24 1.38L19 5.07l-1.24.65.24-1.38-1-.98 1.38-.2z" fill="currentColor" strokeWidth=".6" /></>,
  hand: <path d="M8.5 14.5V5.5a1.25 1.25 0 0 1 2.5 0V11m0 0V4.2a1.25 1.25 0 0 1 2.5 0V11m0 0V5a1.25 1.25 0 0 1 2.5 0v6.5m0 0V7a1.25 1.25 0 0 1 2.5 0v7c0 4-2.5 7-6 7h-1c-2 0-3.3-1-4.5-2.7l-2.4-3.7c-.6-.9-.3-2 .6-2.4.8-.4 1.8-.1 2.3.7l1 1.6" />,
  book: <><path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5c-3.5-.5-6.5 0-8.5 1.5z" /><path d="M12 6.5v13" /></>,
  engine: <><path d="M3 16v-5h10V7h6.5v9z" /><path d="M5.5 11V7.6H8V11" /><path d="M15 9h2.6v2.4H15z" /><circle cx="6" cy="18.2" r="1.9" /><circle cx="11.2" cy="18.2" r="1.9" /><circle cx="16.8" cy="18.2" r="1.9" /><path d="M3 16l-1.2 2.4" /></>,
  clock: <><circle cx="12" cy="11.5" r="7.8" /><path d="M12 7v4.5l3 2" /><path d="M7.6 18.2 6.4 20.6M16.4 18.2l1.2 2.4" /></>,
  turha: <><circle cx="7" cy="6.6" r="2" /><path d="M7 8.8v7.4M7 16.2l-2 4.8M7 16.2l2 4.8M7 11l3.2-1.4" /><path d="M9 6.8c3.4.2 6.4-.9 8.8-3.4" /><path d="M16.3 2.2l3.6 3.4" /><path d="M10.2 9.6c2.2-.2 4.4-1 6.2-2.6" /></>,
  bow_arrow: <><path d="M8 3c6 3.5 6 14.5 0 18" /><path d="M8 3v18" /><path d="M3 12h18" /><path d="M18 9l3 3-3 3" /><path d="M3 12 1.8 10.4M3 12l-1.2 1.6" /></>,
  torch: <><path d="M12 22v-8.6" strokeWidth="2.6" /><path d="M8.4 13.4h7.2l-1.3-2.7H9.7z" fill="currentColor" /><path d="M12 9.6C8.6 8.2 8.3 5.2 10.5 1.8c.5 1.9 1.6 2.6 2.3 1.3 2.6 2.2 2.8 5.3-.8 6.5z" fill="currentColor" /></>,
  kite: <><path d="M12 2.5 18 9l-6 8-6-8z" /><path d="M12 2.5V17M6 9h12" /><path d="M12 17c-1.2 1.6 1 2.4 0 4.5" /></>,
  corn_sickle: <><path d="M15.2 6.4a6.4 6.4 0 1 1-8.6 9.4" /><path d="M7.6 15 4.6 18.4" /><path d="M9.5 21c-.2-5.2 1-9.6 3.6-13.6" /><path d="M10.4 14.2 8.3 13M10.9 11.6 9 10.2M11.8 9.2l-1.6-1.6M10.4 14.2l2-.9M10.9 11.6l2-.8M11.8 9.2l1.9-.5" /></>,
  bicycle: <><circle cx="6" cy="16" r="3.6" /><circle cx="18" cy="16" r="3.6" /><path d="M6 16l4-7h6l2 7M10 9l2.5 7H6M16 9l-3.5 7" /><path d="M8.8 7.4h2.6M15.4 6.8h2.2L16 9" /></>,
};

const lum = (hex: string) => {
  const n = parseInt(hex.replace('#', ''), 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
/** Letters for a badge without a drawing: the English short name, at most 4 letters. */
const lettersOf = (p: Party) => p.abbr.en.replace(/\s*\(.*\)\s*/g, '').replace(/[^A-Za-z]/g, '').slice(0, 4).toUpperCase() || p.abbr.en.slice(0, 3);

/** Round badge for a party from the ready list. Nothing for an unknown id. */
export function PartyLogo({ id, size = 36, className = '' }: { id?: string | null; size?: number; className?: string }) {
  const p = id ? PARTY[id] : undefined;
  if (!p) return null;
  const fg = lum(p.color) > 0.45 ? '#1f2937' : '#ffffff';
  const glyph = p.glyph ? GLYPHS[p.glyph] : undefined;
  const letters = lettersOf(p);
  return (
    <svg viewBox="0 0 48 48" width={size} height={size} className={`shrink-0 ${className}`} role="img" aria-label={p.name.en}>
      <circle cx="24" cy="24" r="24" fill={p.color2} />
      <circle cx="24" cy="24" r="21" fill={p.color} />
      {glyph ? (
        // Thicker lines on small badges, so the drawing stays clear in a list or the top bar.
        <g transform="translate(9 9) scale(1.25)" fill="none" stroke={fg} color={fg} strokeWidth={size <= 30 ? 2.2 : size <= 44 ? 1.85 : 1.55} strokeLinecap="round" strokeLinejoin="round">{glyph}</g>
      ) : (
        <text x="24" y="24" dy=".35em" textAnchor="middle" fill={fg} fontFamily="system-ui, sans-serif" fontWeight="700" fontSize={letters.length >= 4 ? 12 : letters.length === 3 ? 14 : 17} letterSpacing=".02em">{letters}</text>
      )}
    </svg>
  );
}

/** A person's picture: own photo, else the office's party badge, else the first letter of the name. Always round. */
export function Avatar({ name, photo, partyId, size = 36, className = '' }: { name?: string | null; photo?: string | null; partyId?: string | null; size?: number; className?: string }) {
  const [broken, setBroken] = useState<string | null>(null);
  if (photo && broken !== photo) {
    return <img src={photo} alt="" width={size} height={size} onError={() => setBroken(photo)} className={`shrink-0 rounded-full bg-slate-100 object-cover ${className}`} style={{ width: size, height: size }} />;
  }
  if (partyId && PARTY[partyId]) return <PartyLogo id={partyId} size={size} className={`rounded-full ${className}`} />;
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-800 ${className}`} style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {Array.from((name ?? '?').trim() || '?')[0].toUpperCase()}
    </span>
  );
}

// ---------- Picking a party ----------
const PX = {
  choose: T('Choose party', 'पक्ष निवडा', 'पार्टी चुनें'),
  none: T('No party chosen', 'पक्ष निवडलेला नाही', 'कोई पार्टी नहीं चुनी'),
  search: T('Search party or symbol', 'पक्ष किंवा चिन्ह शोधा', 'पार्टी या चिह्न खोजें'),
  national: T('National parties', 'राष्ट्रीय पक्ष', 'राष्ट्रीय पार्टियाँ'),
  state: T('State parties of Maharashtra', 'महाराष्ट्रातील राज्यस्तरीय पक्ष', 'महाराष्ट्र की राज्य पार्टियाँ'),
  other: T('Other parties in Maharashtra', 'महाराष्ट्रातील इतर पक्ष', 'महाराष्ट्र की अन्य पार्टियाँ'),
  independent: T('Not in a party', 'कोणत्याही पक्षात नाही', 'किसी पार्टी में नहीं'),
  typeOwn: T('Other: type the name', 'इतर: नाव लिहा', 'अन्य: नाम लिखें'),
  typeHint: T('Party name', 'पक्षाचे नाव', 'पार्टी का नाम'),
  use: T('Use this name', 'हे नाव वापरा', 'यह नाम रखें'),
  clear: T('Remove party', 'पक्ष हटवा', 'पार्टी हटाएँ'),
  clearSearch: T('Clear search', 'शोध पुसा', 'खोज मिटाएँ'),
  nothing: T('No party matches. Type the name below.', 'असा पक्ष सापडला नाही. खाली नाव लिहा.', 'ऐसी कोई पार्टी नहीं मिली. नीचे नाम लिखें.'),
  symbol: T('Symbol', 'चिन्ह', 'चिह्न'),
  note: T('Names and symbols belong to the parties. The badge is a simple drawing so your office can show its party.', 'नावे व चिन्हे त्या त्या पक्षांची आहेत. तुमच्या कार्यालयाचा पक्ष दाखवण्यासाठी हे साधे चित्र आहे.', 'नाम और चिह्न संबंधित पार्टियों के हैं. आपके कार्यालय की पार्टी दिखाने के लिए यह सादा चित्र है.'),
};
const uiL = (lang: string): Lang => (lang === 'mr' || lang === 'hi' ? lang : 'en');

/** Pick a party from the ready list, or type another name. `value` is the party id, or the typed name. */
export function PartyPicker({ value, onChange, disabled }: { value: string; onChange: (v: { id: string | null; name: string }) => void; disabled?: boolean }) {
  const { lang } = useSession();
  const L = uiL(lang);
  const [open, setOpen] = useState(false);
  const cur = resolveParty(value);
  return (
    <>
      <button type="button" disabled={disabled} onClick={() => setOpen(true)} aria-haspopup="dialog"
        className="input flex min-h-11 items-center gap-2.5 text-left disabled:cursor-not-allowed disabled:opacity-70">
        {cur.party ? <PartyLogo id={cur.party.id} size={28} /> : <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-400"><UserRound size={16} /></span>}
        <span className="min-w-0 flex-1">
          <span className={`block truncate ${cur.text ? 'text-slate-900' : 'text-slate-400'}`}>{cur.party ? cur.party.name[L] : cur.independent ? INDEPENDENT.name[L] : cur.text || PX.choose[L]}</span>
          {cur.party && <span className="block truncate text-xs text-slate-500">{cur.party.abbr[L]}{cur.party.glyph ? ` · ${PX.symbol[L]}: ${cur.party.symbol[L]}` : ''}</span>}
        </span>
        {!disabled && <ChevronDown size={16} className="shrink-0 text-slate-400" />}
      </button>
      {open && <PartySheet L={L} value={value} onClose={() => setOpen(false)} onPick={(v) => { onChange(v); setOpen(false); }} />}
    </>
  );
}

function PartySheet({ L, value, onClose, onPick }: { L: Lang; value: string; onClose: () => void; onPick: (v: { id: string | null; name: string }) => void }) {
  const cur = resolveParty(value);
  const [q, setQ] = useState('');
  const [own, setOwn] = useState(!cur.party && !cur.independent ? cur.text : '');
  const hits = useMemo(() => {
    const s = q.trim().toLowerCase();
    if (!s) return PARTIES;
    return PARTIES.filter((p) => [p.name, p.abbr, p.symbol].some((x) => Object.values(x).some((t) => t.toLowerCase().includes(s))));
  }, [q]);
  const groups = (['national', 'state', 'other'] as const).map((k) => ({ k, items: hits.filter((p) => p.scope === k) })).filter((g) => g.items.length);
  const indHit = !q.trim() || Object.values(INDEPENDENT.name).some((t) => t.toLowerCase().includes(q.trim().toLowerCase()));
  const row = (key: string, selected: boolean, onClick: () => void, icon: ReactNode, title: string, sub?: string) => (
    <button key={key} type="button" onClick={onClick}
      className={`flex min-h-14 w-full items-center gap-3 rounded-xl px-2.5 py-2 text-left ${selected ? 'bg-brand-50 ring-1 ring-brand-200' : 'hover:bg-slate-50'}`}>
      {icon}
      <span className="min-w-0 flex-1"><span className="block text-sm font-medium leading-snug text-slate-900">{title}</span>{sub && <span className="block text-xs leading-snug text-slate-500">{sub}</span>}</span>
      {selected && <Check size={18} className="shrink-0 text-brand-600" />}
    </button>
  );
  return (
    <Modal title={PX.choose[L]} onClose={onClose}>
      <div className="relative mb-3">
        <Search size={16} className="absolute left-3 top-3 text-slate-400" />
        <input className="input pl-9" value={q} onChange={(e) => setQ(e.target.value)} placeholder={PX.search[L]} aria-label={PX.search[L]} />
        {q && <button type="button" className="absolute right-1 top-1 flex h-9 w-9 items-center justify-center text-slate-400" onClick={() => setQ('')} aria-label={PX.clearSearch[L]}><X size={16} /></button>}
      </div>
      <div className="space-y-4">
        {groups.map((g) => (
          <div key={g.k}>
            <div className="mb-1 px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{PX[g.k][L]}</div>
            {g.items.map((p) => row(p.id, cur.party?.id === p.id, () => onPick({ id: p.id, name: p.name.en }), <PartyLogo id={p.id} size={40} />,
              p.name[L], [p.abbr[L] !== p.name[L] ? p.abbr[L] : '', p.glyph ? `${PX.symbol[L]}: ${p.symbol[L]}` : ''].filter(Boolean).join(' · ')))}
          </div>
        ))}
        {indHit && row('ind', !!cur.independent, () => onPick({ id: INDEPENDENT.id, name: INDEPENDENT.name.en }),
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-500"><UserRound size={20} /></span>, INDEPENDENT.name[L], PX.independent[L])}
        {!groups.length && !indHit && <p className="px-1 text-sm text-slate-500">{PX.nothing[L]}</p>}
        <form className="rounded-xl border border-slate-200 p-3" onSubmit={(e) => { e.preventDefault(); e.stopPropagation(); if (own.trim()) onPick({ id: null, name: own.trim().slice(0, 120) }); }}>
          <label className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-slate-700"><PenLine size={15} /> {PX.typeOwn[L]}</label>
          <div className="flex gap-2">
            <input className="input min-w-0 flex-1" value={own} maxLength={120} onChange={(e) => setOwn(e.target.value)} placeholder={PX.typeHint[L]} />
            <button className="btn-primary shrink-0" disabled={!own.trim()}>{PX.use[L]}</button>
          </div>
        </form>
        {(cur.party || cur.independent || cur.text) && <button type="button" className="btn-ghost w-full text-slate-600" onClick={() => onPick({ id: null, name: '' })}><X size={15} /> {PX.clear[L]}</button>}
        <p className="px-1 text-[11px] leading-snug text-slate-400">{PX.note[L]}</p>
      </div>
    </Modal>
  );
}
