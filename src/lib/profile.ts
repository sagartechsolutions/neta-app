import type { Lang } from './format';
import type { OfficeRef } from './api';
import { partyByName } from '../../shared/library/parties';
import { positionsOf, type Paper, type Position } from '../../shared/positions';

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
  /** The leader's posts (Round 5, positions part; at most 5). Absent: one post made from the office columns (positionsOf). */
  positions?: Position[];
  /** The printed letterhead paper, by post id (Round 5, positions part). */
  paper?: Record<string, Paper>;
};

/** The office's main post: the post marked main, else the first one that is not removed (shared/positions.ts positionsOf). */
export function mainPosition(office: Pick<OfficeRef, 'level' | 'constituency' | 'district'>, profile?: OfficeProfile | null): Position {
  const posts = positionsOf(office, profile);
  return posts.find((p) => p.main && !p.archived) ?? posts.find((p) => !p.archived) ?? posts[0];
}

/**
 * The name of the leader's area (constituency, ward or village) in a language, for headings like "Works in <area>".
 * For now the office's constituency as typed, or ''; the positions part fills in the ready-list names per language.
 */
export function areaName(office: Pick<OfficeRef, 'constituency'>, _profile?: OfficeProfile | null, _lang?: Lang): string {
  return office.constituency ?? '';
}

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

// State names as people say them. The English name is what is saved.
const STATE_W: Record<string, [string, string]> = {
  Maharashtra: ['महाराष्ट्र', 'महाराष्ट्र'], 'Andhra Pradesh': ['आंध्र प्रदेश', 'आंध्र प्रदेश'], 'Arunachal Pradesh': ['अरुणाचल प्रदेश', 'अरुणाचल प्रदेश'],
  Assam: ['आसाम', 'असम'], Bihar: ['बिहार', 'बिहार'], Chhattisgarh: ['छत्तीसगड', 'छत्तीसगढ़'], Goa: ['गोवा', 'गोवा'], Gujarat: ['गुजरात', 'गुजरात'],
  Haryana: ['हरियाणा', 'हरियाणा'], 'Himachal Pradesh': ['हिमाचल प्रदेश', 'हिमाचल प्रदेश'], Jharkhand: ['झारखंड', 'झारखंड'], Karnataka: ['कर्नाटक', 'कर्नाटक'],
  Kerala: ['केरळ', 'केरल'], 'Madhya Pradesh': ['मध्य प्रदेश', 'मध्य प्रदेश'], Manipur: ['मणिपूर', 'मणिपुर'], Meghalaya: ['मेघालय', 'मेघालय'],
  Mizoram: ['मिझोराम', 'मिज़ोरम'], Nagaland: ['नागालँड', 'नागालैंड'], Odisha: ['ओडिशा', 'ओडिशा'], Punjab: ['पंजाब', 'पंजाब'], Rajasthan: ['राजस्थान', 'राजस्थान'],
  Sikkim: ['सिक्कीम', 'सिक्किम'], 'Tamil Nadu': ['तमिळनाडू', 'तमिलनाडु'], Telangana: ['तेलंगणा', 'तेलंगाना'], Tripura: ['त्रिपुरा', 'त्रिपुरा'],
  'Uttar Pradesh': ['उत्तर प्रदेश', 'उत्तर प्रदेश'], Uttarakhand: ['उत्तराखंड', 'उत्तराखंड'], 'West Bengal': ['पश्चिम बंगाल', 'पश्चिम बंगाल'],
  'Andaman and Nicobar Islands': ['अंदमान आणि निकोबार बेटे', 'अंडमान और निकोबार द्वीपसमूह'], Chandigarh: ['चंदीगड', 'चंडीगढ़'],
  'Dadra and Nagar Haveli and Daman and Diu': ['दादरा आणि नगर हवेली आणि दमण आणि दीव', 'दादरा और नगर हवेली और दमन और दीव'], Delhi: ['दिल्ली', 'दिल्ली'],
  'Jammu and Kashmir': ['जम्मू आणि काश्मीर', 'जम्मू और कश्मीर'], Ladakh: ['लडाख', 'लद्दाख'], Lakshadweep: ['लक्षद्वीप', 'लक्षद्वीप'], Puducherry: ['पुदुच्चेरी', 'पुडुचेरी'],
};
/** A state's name in the person's language (the saved value is the English name). */
export const stateName = (st: string, lang: Lang) => (lang === 'en' ? st : STATE_W[st]?.[lang === 'mr' ? 0 : 1] ?? st);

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
