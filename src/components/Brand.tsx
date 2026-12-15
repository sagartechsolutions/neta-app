// App logo: a rounded tile in the office's theme colour with the symbol chosen in config (BRAND_SYMBOL),
// plus the small "by STS" credit. The name text always comes from APP_NAME, so renaming needs no new artwork.
import namaste from '../brand/namaste.svg?raw';
import namasteSolid from '../brand/namaste-solid.svg?raw';
import topi from '../brand/topi.svg?raw';
import { BRAND_SYMBOL, MAKER_NAME, MAKER_SHORT } from '../config';

const SYMBOLS = { namaste, 'namaste-solid': namasteSolid, topi };
// Inner markup of the symbol, with its cut-out colour following the office theme.
const inner = SYMBOLS[BRAND_SYMBOL].replace(/^<svg[^>]*>|<\/svg>\s*$/g, '').replaceAll('#135d57', 'var(--color-brand-700)');

export function BrandMark({ size = 36, ring = false, className = '' }: { size?: number; ring?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true" className={`shrink-0 ${className}`}>
      <defs>
        <linearGradient id="brand-tile" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="var(--color-brand-500)" />
          <stop offset="1" stopColor="var(--color-brand-800)" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="14" fill="url(#brand-tile)" />
      {ring && <rect x="1" y="1" width="62" height="62" rx="13" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="2" />}
      <g dangerouslySetInnerHTML={{ __html: inner }} />
    </svg>
  );
}

// "by STS" credit: small but readable. `dark` is for use on the coloured sidebar or hero panel.
export function MadeBy({ dark = false, full = false, className = '' }: { dark?: boolean; full?: boolean; className?: string }) {
  return (
    <span className={`inline-flex items-center gap-1 text-[10px] leading-none ${dark ? 'text-white/65' : 'text-slate-500'} ${className}`} title={`by ${MAKER_NAME}`}>
      by
      <span className={`rounded-[5px] px-1.5 py-[3px] text-[9px] font-extrabold tracking-[0.12em] ${dark ? 'bg-white text-brand-800' : 'bg-brand-800 text-white'}`}>{MAKER_SHORT}</span>
      {full && <span>{MAKER_NAME}</span>}
    </span>
  );
}
