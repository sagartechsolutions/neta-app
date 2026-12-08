import type { Lang } from './format';
import type { OfficeRef } from './api';
import { partyByName } from '../../shared/library/parties';

// Letterhead, signature and branding for an office. Stored as JSON on the office.
export type LhLines = { name?: string; designation?: string; line2?: string; address?: string };
export type OfficeProfile = {
  theme?: string;
  sidebar?: 'brand' | 'light';
  print_letterhead?: boolean;
  inward_format?: string;
  inward_reset?: 'fy' | 'year' | 'never';
  outward_reset?: 'fy' | 'year' | 'never';
  letterhead_style?: 'classic' | 'band' | 'modern' | 'minimal';
  lh?: Partial<Record<Lang, LhLines>>;
  phone?: string; email?: string; website?: string;
  logo_key?: string; photo_key?: string; signature_key?: string; stamp_key?: string;
  outward_format?: string;
  default_lang?: Lang;
  date_style?: string;
  dev_digits?: boolean;
  footer?: string;
  greeting_sign?: string;
  /** Id of the office's party from the ready list (shared/library/parties.ts), when one was picked (or, from parseProfile, when the typed name matches one). The party's name stays in `office.party`. */
  party_id?: string;
};

/**
 * The office profile. When the office typed its party before the ready list existed (no `party_id` saved), `party_id` is
 * filled in from the typed name when it clearly names a party, so its badge shows. Nothing is saved by this.
 * Pass only `{ profile }` to read what is saved, without that.
 */
export function parseProfile(o?: Pick<OfficeRef, 'profile'> & { party?: string | null } | null): OfficeProfile {
  let p: OfficeProfile = {};
  try { const v: unknown = o?.profile ? JSON.parse(o.profile) : {}; if (v && typeof v === 'object' && !Array.isArray(v)) p = v as OfficeProfile; } catch { /* unreadable: defaults */ }
  if (!p.party_id && o?.party) { const m = partyByName(o.party); if (m) p = { ...p, party_id: m.id }; }
  return p;
}

const LEVEL_TITLES: Record<string, Record<Lang, string>> = {
  sarpanch: { en: 'Sarpanch', mr: 'सरपंच', hi: 'सरपंच' },
  gram_panchayat_member: { en: 'Member, Gram Panchayat', mr: 'सदस्य, ग्रामपंचायत', hi: 'सदस्य, ग्राम पंचायत' },
  panchayat_samiti: { en: 'Member, Panchayat Samiti', mr: 'सदस्य, पंचायत समिती', hi: 'सदस्य, पंचायत समिति' },
  zilla_parishad: { en: 'Member, Zilla Parishad', mr: 'सदस्य, जिल्हा परिषद', hi: 'सदस्य, जिला परिषद' },
  corporator: { en: 'Corporator', mr: 'नगरसेवक', hi: 'पार्षद' },
  mayor: { en: 'Mayor', mr: 'महापौर', hi: 'महापौर' },
  mla: { en: 'Member of Legislative Assembly', mr: 'आमदार, विधानसभा', hi: 'विधायक' },
  mlc: { en: 'Member of Legislative Council', mr: 'आमदार, विधान परिषद', hi: 'विधान परिषद सदस्य' },
  mp: { en: 'Member of Parliament', mr: 'खासदार', hi: 'सांसद' },
  minister: { en: 'Minister', mr: 'मंत्री', hi: 'मंत्री' },
  party_office_bearer: { en: 'Office Bearer', mr: 'पदाधिकारी', hi: 'पदाधिकारी' },
  other: { en: '', mr: '', hi: '' },
};

export function levelTitle(level: string, lang: Lang) {
  return LEVEL_TITLES[level]?.[lang] ?? '';
}

/** Letterhead lines for a language, falling back to office details. */
export function lhFor(p: OfficeProfile, o: { leader_name?: string; level?: string; constituency?: string | null; district?: string | null }, lang: Lang): Required<LhLines> {
  const l = p.lh?.[lang] ?? {};
  const en = p.lh?.en ?? {};
  return {
    name: l.name || (lang === 'en' ? en.name : '') || o.leader_name || '',
    designation: l.designation || levelTitle(o.level ?? '', lang),
    line2: l.line2 || [o.constituency, o.district].filter(Boolean).join(', '),
    address: l.address || en.address || '',
  };
}
