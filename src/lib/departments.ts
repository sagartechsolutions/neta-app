import { useEffect, useState } from 'react';
import { api, type Row } from './api';
import { useOffice } from './session';

// Common government departments a public representative's office deals with (Maharashtra names first, they work elsewhere too).
export const COMMON_DEPARTMENTS: { name: string; short: string; level: string; head: string }[] = [
  { name: 'Public Works Department (PWD)', short: 'PWD', level: 'state', head: 'Executive Engineer' },
  { name: 'Zilla Parishad', short: 'ZP', level: 'district', head: 'Chief Executive Officer' },
  { name: 'Panchayat Samiti (BDO)', short: 'BDO', level: 'block', head: 'Block Development Officer' },
  { name: 'Gram Panchayat', short: 'GP', level: 'village', head: 'Gram Sevak' },
  { name: 'Collector office', short: 'Collector', level: 'district', head: 'District Collector' },
  { name: 'Tahsil office', short: 'Tahsil', level: 'block', head: 'Tahsildar' },
  { name: 'Sub-Divisional Office (SDO / Prant)', short: 'SDO', level: 'district', head: 'Sub-Divisional Officer' },
  { name: 'Land records (Bhumi Abhilekh)', short: 'Land records', level: 'block', head: 'Taluka Inspector of Land Records' },
  { name: 'MSEDCL (electricity)', short: 'MSEDCL', level: 'state', head: 'Executive Engineer' },
  { name: 'Water Resources / Irrigation', short: 'Irrigation', level: 'state', head: 'Executive Engineer' },
  { name: 'Water supply (MJP / Jal Jeevan)', short: 'Water supply', level: 'state', head: 'Executive Engineer' },
  { name: 'Municipal Corporation / Council', short: 'Municipal', level: 'city', head: 'Commissioner / Chief Officer' },
  { name: 'Police', short: 'Police', level: 'district', head: 'Superintendent of Police' },
  { name: 'Health department', short: 'Health', level: 'district', head: 'District Health Officer' },
  { name: 'Civil hospital', short: 'Civil hospital', level: 'district', head: 'Civil Surgeon' },
  { name: 'Education department', short: 'Education', level: 'district', head: 'Education Officer' },
  { name: 'Social Welfare', short: 'Social Welfare', level: 'district', head: 'Assistant Commissioner, Social Welfare' },
  { name: 'Tribal Development', short: 'Tribal', level: 'district', head: 'Project Officer' },
  { name: 'Women & Child Development', short: 'WCD', level: 'district', head: 'District Programme Officer' },
  { name: 'Agriculture department', short: 'Agriculture', level: 'district', head: 'District Superintending Agriculture Officer' },
  { name: 'Soil & Water Conservation', short: 'Soil conservation', level: 'district', head: 'District Soil Conservation Officer' },
  { name: 'Forest department', short: 'Forest', level: 'district', head: 'Deputy Conservator of Forests' },
  { name: 'Animal Husbandry', short: 'Animal Husbandry', level: 'district', head: 'District Animal Husbandry Officer' },
  { name: 'Food & Civil Supplies', short: 'Supply', level: 'district', head: 'District Supply Officer' },
  { name: 'Transport (RTO)', short: 'RTO', level: 'district', head: 'Regional Transport Officer' },
  { name: 'State Transport (MSRTC)', short: 'ST', level: 'district', head: 'Divisional Controller' },
  { name: 'Registration & Stamps', short: 'Registration', level: 'district', head: 'Joint District Registrar' },
  { name: 'Cooperation department', short: 'Cooperation', level: 'district', head: 'District Deputy Registrar' },
  { name: 'District Planning (DPDC)', short: 'DPDC', level: 'district', head: 'District Planning Officer' },
  { name: 'Rural Development (DRDA)', short: 'DRDA', level: 'district', head: 'Project Director' },
  { name: 'Employment / Skill Development', short: 'Skill', level: 'district', head: 'Assistant Commissioner' },
  { name: 'Labour department', short: 'Labour', level: 'district', head: 'Government Labour Officer' },
  { name: 'National Highways (NHAI)', short: 'NHAI', level: 'central', head: 'Project Director' },
  { name: 'Railways', short: 'Railways', level: 'central', head: 'Divisional Railway Manager' },
  { name: 'Post office', short: 'Post', level: 'central', head: 'Superintendent of Post Offices' },
  { name: 'Lead bank / banks', short: 'Bank', level: 'district', head: 'Lead District Manager' },
];

export const DEPT_LEVELS = ['village', 'block', 'city', 'district', 'division', 'state', 'central'];

let cache: { base: string; p: Promise<string[]> } | null = null;
let listeners: (() => void)[] = [];

/** Department names of this office, for suggestions in any department field. */
export function useDepartments() {
  const { base } = useOffice();
  const [names, setNames] = useState<string[]>([]);
  useEffect(() => {
    const load = () => {
      if (cache?.base !== base) {
        cache = { base, p: api.get<{ items: Row[] }>(`${base}/r/departments?limit=500`).then((r) => r.items.map((d) => String(d.name))).catch(() => []) };
      }
      cache.p.then((n) => setNames(n.length ? n : COMMON_DEPARTMENTS.map((d) => d.name)));
    };
    load();
    listeners.push(load);
    return () => { listeners = listeners.filter((l) => l !== load); };
  }, [base]);
  return names;
}

/** Call after adding or renaming a department so suggestions refresh. */
export function refreshDepartments() {
  cache = null;
  listeners.forEach((l) => l());
}
