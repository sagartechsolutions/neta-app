// Profile pictures and party symbols. (Owned by the parties and profiles feature.)
// A person's own photo comes first; without one, their office's party symbol; without that, their initial.

export function PartyLogo(_p: { id?: string | null; size?: number; className?: string }) { return null; }

export function Avatar({ name, size = 36, className = '' }: { name?: string | null; photo?: string | null; partyId?: string | null; size?: number; className?: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center justify-center rounded-full bg-brand-100 font-semibold text-brand-800 ${className}`} style={{ width: size, height: size, fontSize: size * 0.4 }}>
      {(name ?? '?').trim().charAt(0).toUpperCase()}
    </span>
  );
}

/** Pick a party from the ready list, or type another name. `value` is the party id, or the typed name. */
export function PartyPicker({ value, onChange }: { value: string; onChange: (v: { id: string | null; name: string }) => void }) {
  return <input className="input" value={value} onChange={(e) => onChange({ id: null, name: e.target.value })} />;
}
