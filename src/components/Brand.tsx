// App logo: a rounded tile in the office's theme colour with the symbol chosen in config (BRAND_SYMBOL),
// plus the small "by STS" credit. The name text always comes from APP_NAME, so renaming needs no new artwork.
import netaJi from '../brand/neta-ji.svg?raw';
import namaste from '../brand/namaste.svg?raw';
import topi from '../brand/topi.svg?raw';
import { BRAND_SYMBOL, MAKER_NAME, MAKER_SHORT } from '../config';

const SYMBOLS = { 'neta-ji': netaJi, namaste, topi };
// Inner markup of the symbol (512 grid); its outline colour follows the office theme so it blends with the tile.
const inner = SYMBOLS[BRAND_SYMBOL].replace(/^<svg[^>]*>|<\/svg>\s*$/g, '').replace(/#17736B/gi, 'var(--color-brand-600)');

export function BrandMark({ size = 36, ring = false, className = '' }: { size?: number; ring?: boolean; className?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 512 512" aria-hidden="true" className={`shrink-0 ${className}`}>
      <rect width="512" height="512" rx="112" fill="var(--color-brand-600)" />
      {ring && <rect x="8" y="8" width="496" height="496" rx="104" fill="none" stroke="#fff" strokeOpacity=".3" strokeWidth="16" />}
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
