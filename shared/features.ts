// Features each plan opens (approved by Sagar on 2026-12-10). Everyday work (issues, Darbar, citizens, tasks, letters,
// inward/outward, scan, projects, scheme finder, ledger, reports...) is open on every plan; these are the ones that open from
// a plan upwards. Locked means: the screen still opens and old entries can be read and exported, but nothing new is added.
// The free trial, a free plan and the demo office open everything. Admin can change the plan of each feature (billing_settings
// 'feature_plans') and the posts and storage of each plan ('plan_limits'), and give one office extra features or limits
// (offices.plan_extras).
import { T, type L3 } from './library/types';

export const PLAN_ORDER = ['gram', 'taluka', 'city', 'mla', 'mp'] as const;
export const PLAN_NAME: Record<string, string> = { gram: 'Gram', taluka: 'Taluka / Zilla', city: 'City', mla: 'MLA / MLC', mp: 'MP / Minister' };

export type FeatureId = 'letter_formats' | 'merge_posts' | 'followup_chain' | 'opponent' | 'rti' | 'constituency' | 'tijori' | 'staff_finance'
  | 'election' | 'outreach' | 'assembly' | 'team_roles' | 'pa_handover' | 'reports_period' | 'excel';

export const FEATURES: { id: FeatureId; plan: string; label: L3 }[] = [
  { id: 'letter_formats', plan: 'taluka', label: T('All letter formats', 'सर्व पत्र नमुने', 'सभी पत्र प्रारूप') },
  { id: 'merge_posts', plan: 'mla', label: T('Several posts on one letter', 'एका पत्रावर अनेक पदे', 'एक पत्र पर कई पद') },
  { id: 'followup_chain', plan: 'taluka', label: T('Follow-up letter chain and escalation', 'पाठपुरावा पत्र साखळी व वरिष्ठांकडे', 'फॉलो-अप पत्र श्रृंखला और वरिष्ठों तक') },
  { id: 'opponent', plan: 'city', label: T("Opponent's works and inquiries", 'विरोधकांची कामे व चौकशी', 'विरोधियों के काम और पूछताछ') },
  { id: 'rti', plan: 'taluka', label: T('RTI', 'माहिती अधिकार', 'RTI') },
  { id: 'constituency', plan: 'taluka', label: T('Whole constituency and census figures', 'संपूर्ण मतदारसंघ व जनगणना आकडे', 'पूरा क्षेत्र और जनगणना आंकड़े') },
  { id: 'tijori', plan: 'taluka', label: T('Tijori and donations', 'तिजोरी व देणग्या', 'तिजोरी और दान') },
  { id: 'staff_finance', plan: 'city', label: T('Staff salaries and vehicles', 'कर्मचारी पगार व वाहने', 'कर्मचारी वेतन और वाहन') },
  { id: 'election', plan: 'taluka', label: T('Election (booths, expenses, surveys)', 'निवडणूक (बूथ, खर्च, सर्वेक्षण)', 'चुनाव (बूथ, खर्च, सर्वेक्षण)') },
  { id: 'outreach', plan: 'taluka', label: T('Camps, media, hoardings, relief', 'शिबिरे, माध्यमे, फलक, मदत', 'शिविर, मीडिया, होर्डिंग, राहत') },
  { id: 'assembly', plan: 'mla', label: T('Assembly / Parliament work', 'विधानसभा / संसद कामकाज', 'विधानसभा / संसद कार्य') },
  { id: 'team_roles', plan: 'taluka', label: T('Team roles and access settings', 'टीम भूमिका व परवानग्या', 'टीम भूमिका और अनुमतियाँ') },
  { id: 'pa_handover', plan: 'mla', label: T('Government PA handover', 'शासकीय स्वीय सहायक हस्तांतर', 'सरकारी PA हस्तांतरण') },
  { id: 'reports_period', plan: 'taluka', label: T('Reports for any period (Gram: one month at a time)', 'कोणत्याही कालावधीचे अहवाल (ग्राम: एका वेळी एक महिना)', 'किसी भी अवधि की रिपोर्ट (ग्राम: एक बार में एक महीना)') },
  { id: 'excel', plan: 'city', label: T('Excel export of reports and lists', 'अहवाल व याद्या Excel मध्ये', 'रिपोर्ट और सूचियाँ Excel में') },
];
export const FEATURE_IDS = FEATURES.map((f) => f.id);

/** Posts (letterheads) and file storage of each plan. */
export type PlanLimits = { posts: number; storage_gb: number };
export const PLAN_LIMITS: Record<string, PlanLimits> = {
  gram: { posts: 1, storage_gb: 2 }, taluka: { posts: 2, storage_gb: 10 }, city: { posts: 3, storage_gb: 25 }, mla: { posts: 5, storage_gb: 50 }, mp: { posts: 5, storage_gb: 100 },
};
/** Without "All letter formats": the 10 letters a village office writes most. */
export const BASIC_LETTERS = new Set(['recommend_work', 'forward_complaint', 'fund_demand', 'road_repair', 'water_supply', 'electricity', 'reminder', 'residence_cert', 'thank_you', 'reply_ack']);

/** Record types (worker resources and module ids) that need a feature to add or change entries. */
export const RESOURCE_FEATURE: Record<string, FeatureId> = {
  rti: 'rti', inquiries: 'opponent', donations: 'tijori', payroll: 'staff_finance', vehicles: 'staff_finance',
  'election-expenses': 'election', booths: 'election', surveys: 'election', camps: 'outreach', media: 'outreach', hoardings: 'outreach',
  relief: 'outreach', assembly: 'assembly',
};
/** Menu screens (address under the office) that show a lock when their feature is closed. */
export const ROUTE_FEATURE: Record<string, FeatureId> = {
  rti: 'rti', tijori: 'tijori', 'm/donations': 'tijori', 'm/payroll': 'staff_finance', 'm/vehicles': 'staff_finance', 'm/election-expenses': 'election',
  'm/booths': 'election', 'm/surveys': 'election', 'm/camps': 'outreach', 'm/media': 'outreach', 'm/hoardings': 'outreach', 'm/relief': 'outreach', 'm/assembly': 'assembly',
};

/** One office's extras given by admin (offices.plan_extras), till an optional date. */
export type PlanExtras = { features?: string[]; posts?: number; storage_gb?: number; ai_daily?: number; until?: string | null; note?: string };
export function readExtras(raw: unknown, today: string): PlanExtras {
  let x: unknown = raw;
  if (typeof raw === 'string') { try { x = JSON.parse(raw); } catch { return {}; } }
  if (!x || typeof x !== 'object' || Array.isArray(x)) return {};
  const e = x as PlanExtras;
  if (e.until && String(e.until).slice(0, 10) < today) return {};
  return e;
}

export type Unlocks = { all: boolean; locked: FeatureId[]; limits: PlanLimits; aiDaily?: number };
/**
 * What an office may use. `planId`: the plan whose features apply (null for trial, free or demo: everything opens).
 * `featurePlans` / `planLimits`: admin's changes to the defaults.
 */
export function unlocks(planId: string | null, featurePlans: Record<string, string> = {}, planLimits: Record<string, Partial<PlanLimits>> = {}, extras: PlanExtras = {}): Unlocks {
  const top: PlanLimits = { posts: 5, storage_gb: 100 };
  if (!planId || !PLAN_ORDER.includes(planId as (typeof PLAN_ORDER)[number])) {
    return { all: true, locked: [], limits: { posts: Math.max(top.posts, extras.posts ?? 0), storage_gb: Math.max(top.storage_gb, extras.storage_gb ?? 0) }, aiDaily: extras.ai_daily };
  }
  const rank = PLAN_ORDER.indexOf(planId as (typeof PLAN_ORDER)[number]);
  const given = new Set(extras.features ?? []);
  const locked = FEATURES.filter((f) => {
    const need = PLAN_ORDER.indexOf((featurePlans[f.id] ?? f.plan) as (typeof PLAN_ORDER)[number]);
    return need > rank && !given.has(f.id);
  }).map((f) => f.id);
  const base = { ...PLAN_LIMITS[planId], ...(planLimits[planId] ?? {}) };
  return {
    all: false, locked,
    limits: { posts: Math.max(base.posts, extras.posts ?? 0), storage_gb: Math.max(base.storage_gb, extras.storage_gb ?? 0) },
    aiDaily: extras.ai_daily,
  };
}
/** The plan a feature opens from (after admin's changes). */
export const featurePlan = (id: string, featurePlans: Record<string, string> = {}) => featurePlans[id] ?? FEATURES.find((f) => f.id === id)?.plan ?? 'mp';
