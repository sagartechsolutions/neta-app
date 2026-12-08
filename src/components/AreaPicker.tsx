// Picks a constituency, ward or village (Round 5, positions part). Later: a search over the ready list of places
// (public/geo/<state>/index.json, types in shared/geoTypes.ts) that falls back to plain typing. For now a stub that is
// only the plain text box; nothing uses it yet.
import type { GeoKind, GeoNames } from '../../shared/geoTypes';

/** What the picker gives back: the text as shown, and when picked from the ready list its id, names and district. */
export type AreaPick = { text: string; code?: string; names?: GeoNames; district?: string };

export function AreaPicker({ kinds: _kinds, value, onChange, placeholder }: {
  /** Kinds of place to offer from the ready list, for example ['ac'] for an MLA. */
  kinds: GeoKind[];
  value: string;
  onChange: (v: AreaPick) => void;
  placeholder?: string;
}) {
  return <input className="input" value={value} placeholder={placeholder} onChange={(e) => onChange({ text: e.target.value })} />;
}
