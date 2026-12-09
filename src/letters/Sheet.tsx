import { useEffect, useRef, type CSSProperties, type ReactNode } from 'react';
import { formatDate, type Lang } from '../lib/format';
import type { OfficeRef } from '../lib/api';
import { lhFor, paperOf, type OfficeProfile } from '../lib/profile';
import { brandHex } from '../lib/theme';
import { PARTS } from './templates';
import type { LetterDoc } from './model';

// The letter is drawn with inline styles so the same markup prints, exports to Word, and previews identically.
export const SERIF = "'Noto Serif Devanagari', 'Mangal', 'Kokila', 'Times New Roman', Georgia, serif";
export const SANS = "'Inter Variable', 'Noto Sans Devanagari Variable', 'Nirmala UI', Arial, sans-serif";

export type ImgSrc = (key?: string) => string | undefined;

/**
 * Plain heading for printed lists, reports, scheme sheets and slips: office name and the page title, no letterhead.
 * The letterhead is only for letters.
 */
export function ReportHeader({ office, title, sub, center }: { office: OfficeRef; title?: ReactNode; sub?: ReactNode; center?: boolean }) {
  return (
    <div style={{ fontFamily: SANS, marginBottom: 10, textAlign: center ? 'center' : 'left' }}>
      <div style={{ fontSize: 10, color: '#666', letterSpacing: 0.3 }}>{[office.name, [office.constituency, office.district].filter(Boolean).join(', ')].filter(Boolean).join(' · ')}</div>
      {title ? <div style={{ fontSize: 15, fontWeight: 700, color: '#111', marginTop: 2 }}>{title}</div> : null}
      {sub ? <div style={{ fontSize: 10.5, color: '#555', marginTop: 1 }}>{sub}</div> : null}
      <div style={{ borderBottom: '1px solid #bbb', marginTop: 6 }} />
    </div>
  );
}

/**
 * Office letterhead in one of four styles. Used on letters, receipts, slips and reports. `postIds`: the posts a letter is
 * written as (none: the office's first post, exactly as before); with two or three, the name once and one line per post.
 */
export function Letterhead({ profile, office, lang, img, compact, postIds }: { profile: OfficeProfile; office: OfficeRef; lang: Lang; img: ImgSrc; compact?: boolean; postIds?: string[] | null }) {
  const lh = lhFor(profile, office, lang, postIds);
  const many = lh.posts.length > 1;
  const c = brandHex(profile.theme, '700');
  const c50 = brandHex(profile.theme, '50');
  const logo = img(lh.logo_key || profile.logo_key);
  const photo = img(profile.photo_key);
  const contact = [lh.address, profile.phone || office.phone ? `☎ ${profile.phone || office.phone}` : '', profile.email ? `✉ ${profile.email}` : '', profile.website || '']
    .filter(Boolean);
  const nameSize = compact ? 18 : 24;
  const logoBox = (src?: string, round?: boolean) => src
    ? <img src={src} alt="" style={{ width: compact ? 48 : 70, height: compact ? 48 : 70, objectFit: round ? 'cover' : 'contain', borderRadius: round ? '50%' : 4 }} />
    : null;
  const style = profile.letterhead_style ?? 'classic';

  if (style === 'band') {
    return (
      <div style={{ margin: compact ? '0 0 10px' : '0 0 18px', fontFamily: SANS, borderRadius: 6, overflow: 'hidden' }}>
        <div style={{ background: c, color: '#fff', padding: compact ? '10px 14px' : '6mm 7mm', display: 'flex', alignItems: 'center', gap: 16 }}>
          {logo && <div style={{ background: '#fff', borderRadius: 6, padding: 4, display: 'flex' }}>{logoBox(logo)}</div>}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: nameSize, fontWeight: 700, letterSpacing: 0.2, lineHeight: 1.25 }}>{lh.name}</div>
            {many ? lh.posts.map((x, i) => <div key={i} style={{ fontSize: compact ? 11.5 : 13, opacity: 0.95, marginTop: i ? 0 : 2 }}>{[x.designation, x.line2].filter(Boolean).join(' · ')}</div>)
              : <div style={{ fontSize: compact ? 12 : 14, opacity: 0.95, marginTop: 2 }}>{[lh.designation, lh.line2].filter(Boolean).join(' · ')}</div>}
          </div>
          {photo && logoBox(photo, true)}
        </div>
        {contact.length > 0 && <div style={{ background: c50, color: c, padding: compact ? '5px 14px' : '2.5mm 7mm', fontSize: 11, display: 'flex', flexWrap: 'wrap', gap: '4px 14px' }}>{contact.map((x, i) => <span key={i}>{x}</span>)}</div>}
      </div>
    );
  }

  if (style === 'modern') {
    return (
      <div style={{ marginBottom: compact ? 10 : 18, fontFamily: SANS }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}>
          {logoBox(logo)}
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: nameSize, fontWeight: 700, color: c, lineHeight: 1.2 }}>{lh.name}</div>
            {many ? lh.posts.map((x, i) => <div key={i} style={{ fontSize: compact ? 11.5 : 12.5, color: '#333', marginTop: i ? 0 : 3 }}><b>{x.designation}</b>{x.line2 ? <span style={{ color: '#555' }}>, {x.line2}</span> : null}</div>) : <>
              <div style={{ fontSize: compact ? 12 : 13.5, color: '#333', marginTop: 3, fontWeight: 600 }}>{lh.designation}</div>
              {lh.line2 && <div style={{ fontSize: 12, color: '#555' }}>{lh.line2}</div>}
            </>}
          </div>
          <div style={{ textAlign: 'right', fontSize: 10.5, color: '#444', lineHeight: 1.55, maxWidth: '42%' }}>
            {contact.map((x, i) => <div key={i}>{x}</div>)}
          </div>
        </div>
        <div style={{ display: 'flex', marginTop: 10 }}>
          <div style={{ height: 3, background: c, width: '32%' }} />
          <div style={{ height: 1, background: '#cbd5e1', flex: 1, marginTop: 1 }} />
        </div>
      </div>
    );
  }

  if (style === 'minimal') {
    return (
      <div style={{ marginBottom: compact ? 10 : 16, fontFamily: SANS, borderBottom: `1px solid ${c}`, paddingBottom: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12 }}>
        <div>
          <div style={{ fontSize: compact ? 16 : 19, fontWeight: 700, color: '#111' }}>{lh.name}</div>
          {(many ? lh.posts : [lh]).map((x, i) => <div key={i} style={{ fontSize: 12, color: '#444' }}>{[x.designation, x.line2].filter(Boolean).join(', ')}</div>)}
        </div>
        <div style={{ fontSize: 10.5, color: '#555', textAlign: 'right' }}>{contact.map((x, i) => <div key={i}>{x}</div>)}</div>
      </div>
    );
  }

  // classic
  return (
    <div style={{ marginBottom: compact ? 10 : 16, fontFamily: SERIF }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div style={{ width: compact ? 48 : 74, display: 'flex', justifyContent: 'flex-start' }}>{logoBox(logo)}</div>
        <div style={{ flex: 1, textAlign: 'center', minWidth: 0 }}>
          <div style={{ fontSize: nameSize + 2, fontWeight: 700, color: c, lineHeight: 1.25 }}>{lh.name}</div>
          {many ? lh.posts.map((x, i) => <div key={i} style={{ fontSize: compact ? 12 : 13.5, color: '#222', marginTop: i ? 0 : 2 }}><span style={{ fontWeight: 600 }}>{x.designation}</span>{x.line2 ? `, ${x.line2}` : ''}</div>) : <>
            <div style={{ fontSize: compact ? 13 : 15, fontWeight: 600, color: '#222', marginTop: 2 }}>{lh.designation}</div>
            {lh.line2 && <div style={{ fontSize: compact ? 12 : 13, color: '#333' }}>{lh.line2}</div>}
          </>}
        </div>
        <div style={{ width: compact ? 48 : 74, display: 'flex', justifyContent: 'flex-end' }}>{logoBox(photo, true)}</div>
      </div>
      <div style={{ borderTop: `3px solid ${c}`, borderBottom: `1px solid ${c}`, height: 3, marginTop: 8 }} />
      {contact.length > 0 && <div style={{ textAlign: 'center', fontSize: 11, color: '#333', marginTop: 4, fontFamily: SANS }}>{contact.join('  |  ')}</div>}
    </div>
  );
}

/** Text block that can be edited right on the page. Unfilled [blanks] are highlighted on screen. */
function Block({ value, onChange, style, placeholder, mode }: { value: string; onChange?: (v: string) => void; style?: CSSProperties; placeholder?: string; mode: Mode }) {
  const ref = useRef<HTMLDivElement>(null);
  const editable = mode === 'edit' && !!onChange;
  useEffect(() => {
    const el = ref.current;
    if (!el || !editable) return;
    if (document.activeElement === el) return;
    el.innerHTML = esc(value).replace(/\[[^\]\n]{1,60}\]/g, (m) => `<mark style="background:#fef08a;color:inherit;border-radius:2px;padding:0 1px">${m}</mark>`);
  }, [value, editable]);
  const st: CSSProperties = { whiteSpace: 'pre-wrap', ...style };
  if (editable) {
    return (
      <div
        ref={ref}
        className="lt-edit"
        data-ph={placeholder}
        style={st}
        contentEditable={'plaintext-only' as unknown as boolean}
        suppressContentEditableWarning
        spellCheck={false}
        onBlur={(e) => { const v = e.currentTarget.innerText.replace(/ /g, ' ').replace(/\n+$/, ''); if (v !== value) onChange!(v); }}
      />
    );
  }
  if (!value) return null;
  return <div style={st}>{mode === 'preview' ? highlight(value) : value}</div>;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);
function highlight(s: string): ReactNode {
  const parts = s.split(/(\[[^\]\n]{1,60}\])/g);
  return parts.map((p, i) => (i % 2 ? <mark key={i} style={{ background: '#fef08a', color: 'inherit' }}>{p}</mark> : p));
}

type Mode = 'edit' | 'preview' | 'print';

// Hints shown in the empty places of the page while it is edited (never printed), in the letter's language.
const PH: Record<Lang, { to: string; opt: string; cc: string; heading: string; name: string; designation: string }> = {
  en: { to: 'Recipient name, designation, office, address', opt: '(optional)', cc: '1. ... (optional)', heading: 'Heading', name: 'Name', designation: 'Designation' },
  mr: { to: 'प्राप्तकर्त्याचे नाव, पद, कार्यालय, पत्ता', opt: '(असल्यास)', cc: '१. ... (असल्यास)', heading: 'शीर्षक', name: 'नाव', designation: 'पद' },
  hi: { to: 'प्राप्तकर्ता का नाम, पद, कार्यालय, पता', opt: '(यदि हो)', cc: '१. ... (यदि हो)', heading: 'शीर्षक', name: 'नाम', designation: 'पद' },
};
const CHANGE_DATE: Record<Lang, string> = { en: 'Change date', mr: 'दिनांक बदला', hi: 'तारीख बदलें' };

export function LetterSheet({ d, profile, office, img, mode, set, onDateClick, ui }: {
  d: LetterDoc; profile: OfficeProfile; office: OfficeRef; img: ImgSrc; mode: Mode;
  set?: (patch: Partial<LetterDoc>) => void;
  onDateClick?: () => void;
  /** Language of the screen, for the few screen hints (defaults to the letter's language). */
  ui?: Lang;
}) {
  const P = PARTS[d.lang];
  const ph = PH[d.lang] ?? PH.en;
  const date = formatDate(d.date, d.lang, d.date_style, d.dev_digits);
  const sig = d.show_signature ? img(profile.signature_key) : undefined;
  const stamp = d.show_stamp ? img(profile.stamp_key) : undefined;
  const ed = (k: keyof LetterDoc, auto?: keyof LetterDoc) => set ? (v: string) => set({ [k]: v, ...(auto ? { [auto]: false } : {}) } as Partial<LetterDoc>) : undefined;
  const isLetter = d.kind === 'letter';
  const fs = d.font_size || 12.5;
  const brand = brandHex(profile.theme, '700');
  // Printed letterhead paper: the space its printed part takes (old letters: the first post's paper, 42 mm as before).
  const paper = paperOf(profile, d.post_ids?.[0] ?? 'p0');
  // Letters made before posts existed keep today's footer; new ones print it only with the letterhead (printed paper has its own).
  const isNew = !!d.post_ids?.length;

  return (
    <div className="sheet" style={{ fontFamily: SERIF, fontSize: `${fs}pt`, lineHeight: 1.62, color: '#111', display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
      {d.show_letterhead ? <Letterhead profile={profile} office={office} lang={d.lang} img={img} postIds={d.post_ids} /> : <div style={{ height: `${Math.max(0, paper.top_mm - 14)}mm` }} />}
      {mode === 'print' && !d.show_letterhead && paper.bottom_mm !== 14 && <style>{`@media print { @page { margin-bottom: ${paper.bottom_mm}mm } }`}</style>}

      {(isLetter || d.ref_no) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, fontSize: `${fs - 0.5}pt`, marginBottom: 14 }}>
          <div style={{ display: 'flex', gap: 6 }}>
            <span>{P.ref}:</span>
            <Block mode={mode} value={d.ref_no || (mode === 'print' ? '' : '')} onChange={ed('ref_no')} placeholder="________" style={{ minWidth: 90 }} />
          </div>
          <div style={{ display: 'flex', gap: 6, cursor: onDateClick ? 'pointer' : undefined }} onClick={onDateClick} title={onDateClick ? CHANGE_DATE[ui ?? d.lang] : undefined}>
            <span>{P.date}:</span><span style={onDateClick ? { borderBottom: '1px dashed #94a3b8' } : undefined}>{date}</span>
          </div>
        </div>
      )}

      {(d.heading || (mode === 'edit' && d.kind !== 'letter')) && (
        <Block mode={mode} value={d.heading} onChange={ed('heading', 'heading_auto')} placeholder={ph.heading}
          style={{ textAlign: 'center', fontWeight: 700, fontSize: `${fs + 3.5}pt`, textDecoration: 'underline', textUnderlineOffset: 5, margin: '6px 0 18px', color: d.kind === 'press' ? brand : '#111', letterSpacing: d.lang === 'en' ? 1 : 0 }} />
      )}

      {(d.to || (mode === 'edit' && isLetter)) && (
        <div style={{ marginBottom: 12 }}>
          <div>{P.to}</div>
          <Block mode={mode} value={d.to} onChange={ed('to', 'to_auto')} placeholder={ph.to} style={{ paddingLeft: 28 }} />
        </div>
      )}

      {d.kind !== 'certificate' && (d.subject || mode === 'edit') && (
        <div style={{ display: 'flex', gap: 6, marginBottom: d.reference ? 2 : 12, fontWeight: 600, paddingLeft: d.kind === 'press' ? 0 : 28 }}>
          {d.kind !== 'press' && <span style={{ whiteSpace: 'nowrap' }}>{P.subject}:</span>}
          <Block mode={mode} value={d.subject} onChange={ed('subject', 'subject_auto')} placeholder="..." style={{ flex: 1, fontSize: d.kind === 'press' ? `${fs + 2}pt` : undefined }} />
        </div>
      )}
      {(d.reference || (mode === 'edit' && isLetter)) && (
        <div style={{ display: 'flex', gap: 6, marginBottom: 12, paddingLeft: 28, fontSize: `${fs - 0.5}pt` }}>
          <span style={{ whiteSpace: 'nowrap' }}>{P.reference}:</span>
          <Block mode={mode} value={d.reference} onChange={ed('reference')} placeholder={ph.opt} style={{ flex: 1 }} />
        </div>
      )}

      {(d.salutation || (mode === 'edit' && isLetter)) && <Block mode={mode} value={d.salutation} onChange={ed('salutation', 'salutation_auto')} placeholder="..." style={{ marginBottom: 8 }} />}

      <Block mode={mode} value={d.body} onChange={ed('body', 'body_auto')} placeholder="..." style={{ textAlign: 'justify', textIndent: 0, minHeight: 60 }} />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginTop: 26, gap: 16, breakInside: 'avoid' }}>
        <div style={{ fontSize: `${fs - 0.5}pt` }}>
          {!isLetter && (
            <>
              <div style={{ display: 'flex', gap: 6 }}><span>{P.place}:</span><Block mode={mode} value={d.place} onChange={ed('place')} placeholder="________" /></div>
              <div style={{ cursor: onDateClick ? 'pointer' : undefined }} onClick={onDateClick}>{P.date}: {date}</div>
            </>
          )}
        </div>
        <div style={{ textAlign: 'center', minWidth: '42%', position: 'relative' }}>
          {(d.closing || (mode === 'edit' && isLetter)) && <Block mode={mode} value={d.closing} onChange={ed('closing', 'closing_auto')} placeholder="..." style={{ marginBottom: 4 }} />}
          <div style={{ height: 64, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', position: 'relative' }}>
            {stamp && <img src={stamp} alt="" style={{ height: 78, position: 'absolute', left: -10, bottom: -14, opacity: 0.9 }} />}
            {sig && <img src={sig} alt="" style={{ maxHeight: 60, maxWidth: 190, position: 'relative' }} />}
          </div>
          <Block mode={mode} value={d.sign_name} onChange={ed('sign_name')} placeholder={ph.name} style={{ fontWeight: 700 }} />
          <Block mode={mode} value={d.sign_designation} onChange={ed('sign_designation')} placeholder={ph.designation} style={{ fontSize: `${fs - 1}pt` }} />
        </div>
      </div>

      {(d.enclosures || (mode === 'edit' && isLetter)) && (
        <div style={{ display: 'flex', gap: 6, marginTop: 16, fontSize: `${fs - 1}pt` }}>
          <span style={{ whiteSpace: 'nowrap' }}>{P.enclosures}:</span>
          <Block mode={mode} value={d.enclosures} onChange={ed('enclosures')} placeholder={ph.opt} style={{ flex: 1 }} />
        </div>
      )}
      {(d.cc || (mode === 'edit' && isLetter)) && (
        <div style={{ marginTop: 10, fontSize: `${fs - 1}pt` }}>
          <div>{P.cc}:</div>
          <Block mode={mode} value={d.cc} onChange={ed('cc')} placeholder={ph.cc} style={{ paddingLeft: 20 }} />
        </div>
      )}

      {profile.footer && (!isNew || d.show_letterhead) && (
        <div style={{ marginTop: 'auto', paddingTop: 18 }}>
          <div style={{ borderTop: `1px solid ${brand}`, paddingTop: 4, textAlign: 'center', fontSize: 9.5, color: '#444', fontFamily: SANS }}>{profile.footer}</div>
        </div>
      )}
    </div>
  );
}
