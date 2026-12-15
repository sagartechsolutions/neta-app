// Political parties an office can pick. Names and election symbols are shown only so an office can display its own party.
// No party artwork is copied: the app draws its own plain round badge (party colours + a generic line drawing, see src/components/Avatar.tsx).
//
// Checked on 2026-12-05 against:
// - ECI notifications of 23 March 2024 (republished in the Tamil Nadu Gazette Extraordinary No. 132 and 133, 26 March 2024):
//   recognised National Parties with reserved symbols, and recognised State Parties (Maharashtra: MNS, Shiv Sena, Shiv Sena (UBT),
//   NCP, NCP - Sharadchandra Pawar; the last two marked "pending final order of the Supreme Court"). ECI prints "Thackrey"; the party writes "Thackeray".
// - ECI order republished by Dadra and Nagar Haveli and Daman and Diu (Extraordinary Gazette No. 135, 10 October 2025): same six National Parties.
// - Maharashtra State Election Commission list of November 2025 (as reported): 5 recognised state parties, 9 parties of other states, 416 registered.
// - Other states' recognised parties that contest in Maharashtra, with their reserved symbols (same ECI notification): Samajwadi Party (Bicycle),
//   AIMIM (Kite), Communist Party of India (Ears of Corn and Sickle).
// - Registered parties holding seats in the Maharashtra Assembly after the 2024 election, or in local bodies after the 2025-26 local polls.
// - Re-checked 2026-12-05: NCP and NCP (SP) are still two separate parties (news of 26 October 2026: no merger);
//   Shiv Sena (UBT) and MNS are still two separate parties.
// - Re-checked 2026-12-16: same six National Parties and five Maharashtra state parties. NCP (now led by Sunetra Pawar) and
//   NCP (SP) still separate (merger reports denied, Nov 2026). MNS recognition was at risk after 2024 but no ECI order found.
//   Registered but unrecognised parties have no reserved symbol: a symbol is given to them at each election, so none is shown.
// Order: national parties A to Z, then Maharashtra state parties A to Z, then others A to Z (by English name). No ranking of any kind.
import { T, type Lang, type Party } from './types';

const NO_SYMBOL = T('No reserved symbol (given at each election)', 'राखीव चिन्ह नाही (प्रत्येक निवडणुकीत मिळते)', 'आरक्षित चिह्न नहीं (हर चुनाव में मिलता है)');
// Colours for parties whose colours could not be checked: plain and neutral.
const PLAIN = { color: '#475569', color2: '#e2e8f0' };

export const PARTIES: Party[] = [
  // ---------- National parties (ECI) ----------
  { id: 'aap', abbr: T('AAP', 'आप', 'आप'), name: T('Aam Aadmi Party', 'आम आदमी पार्टी', 'आम आदमी पार्टी'), symbol: T('Broom', 'झाडू', 'झाड़ू'), color: '#0a62a8', color2: '#ffffff', glyph: 'broom', scope: 'national' },
  { id: 'bsp', abbr: T('BSP', 'बसपा', 'बसपा'), name: T('Bahujan Samaj Party', 'बहुजन समाज पार्टी', 'बहुजन समाज पार्टी'), symbol: T('Elephant', 'हत्ती', 'हाथी'), color: '#22409a', color2: '#ffffff', glyph: 'elephant', scope: 'national' },
  { id: 'bjp', abbr: T('BJP', 'भाजप', 'भाजपा'), name: T('Bharatiya Janata Party', 'भारतीय जनता पार्टी', 'भारतीय जनता पार्टी'), symbol: T('Lotus', 'कमळ', 'कमल'), color: '#f47216', color2: '#138808', glyph: 'lotus', scope: 'national' },
  { id: 'cpim', abbr: T('CPI(M)', 'माकप', 'माकपा'), name: T('Communist Party of India (Marxist)', 'भारतीय कम्युनिस्ट पक्ष (मार्क्सवादी)', 'भारतीय कम्युनिस्ट पार्टी (मार्क्सवादी)'), symbol: T('Hammer, Sickle and Star', 'हातोडा, विळा आणि तारा', 'हथौड़ा, हँसिया और तारा'), color: '#cc1f1f', color2: '#ffffff', glyph: 'hammer_sickle_star', scope: 'national' },
  { id: 'inc', abbr: T('INC', 'काँग्रेस', 'कांग्रेस'), name: T('Indian National Congress', 'भारतीय राष्ट्रीय काँग्रेस', 'भारतीय राष्ट्रीय कांग्रेस'), symbol: T('Hand', 'हात', 'हाथ'), color: '#138808', color2: '#ff9933', glyph: 'hand', scope: 'national' },
  { id: 'npp', abbr: T('NPP', 'एनपीपी', 'एनपीपी'), name: T("National People's Party", 'नॅशनल पीपल्स पार्टी', 'नेशनल पीपुल्स पार्टी'), symbol: T('Book', 'पुस्तक', 'किताब'), ...PLAIN, glyph: 'book', scope: 'national' },

  // ---------- State parties of Maharashtra (ECI) ----------
  { id: 'mns', abbr: T('MNS', 'मनसे', 'मनसे'), name: T('Maharashtra Navnirman Sena', 'महाराष्ट्र नवनिर्माण सेना', 'महाराष्ट्र नवनिर्माण सेना'), symbol: T('Railway Engine', 'रेल्वे इंजिन', 'रेल इंजन'), color: '#e8641b', color2: '#1f3c88', glyph: 'engine', scope: 'state' },
  { id: 'ncp', abbr: T('NCP', 'राष्ट्रवादी', 'एनसीपी'), name: T('Nationalist Congress Party', 'राष्ट्रवादी काँग्रेस पार्टी', 'राष्ट्रवादी कांग्रेस पार्टी'), symbol: T('Clock', 'घड्याळ', 'घड़ी'), color: '#0f8a8a', color2: '#ffffff', glyph: 'clock', scope: 'state' },
  { id: 'ncp_sp', abbr: T('NCP (SP)', 'राष्ट्रवादी (शप)', 'एनसीपी (एसपी)'), name: T('Nationalist Congress Party - Sharadchandra Pawar', 'राष्ट्रवादी काँग्रेस पार्टी - शरदचंद्र पवार', 'राष्ट्रवादी कांग्रेस पार्टी - शरदचंद्र पवार'), symbol: T('Man Blowing Turha', 'तुतारी वाजवणारा माणूस', 'तुतारी बजाता हुआ आदमी'), color: '#1c4f9c', color2: '#ffffff', glyph: 'turha', scope: 'state' },
  { id: 'shs', abbr: T('Shiv Sena', 'शिवसेना', 'शिवसेना'), name: T('Shiv Sena', 'शिवसेना', 'शिवसेना'), symbol: T('Bow and Arrow', 'धनुष्यबाण', 'धनुष-बाण'), color: '#f26522', color2: '#ffffff', glyph: 'bow_arrow', scope: 'state' },
  { id: 'shs_ubt', abbr: T('Shiv Sena (UBT)', 'शिवसेना (UBT)', 'शिवसेना (UBT)'), name: T('Shiv Sena (Uddhav Balasaheb Thackeray)', 'शिवसेना (उद्धव बाळासाहेब ठाकरे)', 'शिवसेना (उद्धव बालासाहेब ठाकरे)'), symbol: T('Flaming Torch', 'मशाल', 'मशाल'), color: '#f26522', color2: '#7a1f0b', glyph: 'torch', scope: 'state' },

  // ---------- Others that contest in Maharashtra and hold seats there ----------
  { id: 'aimim', abbr: T('AIMIM', 'एमआयएम', 'एआईएमआईएम'), name: T('All India Majlis-E-Ittehadul Muslimeen', 'ऑल इंडिया मजलिस-ए-इत्तेहादुल मुस्लिमीन', 'ऑल इंडिया मजलिस-ए-इत्तेहादुल मुस्लिमीन'), symbol: T('Kite', 'पतंग', 'पतंग'), color: '#0b7a3e', color2: '#ffffff', glyph: 'kite', scope: 'other' },
  { id: 'bva', abbr: T('BVA', 'बविआ', 'बविआ'), name: T('Bahujan Vikas Aaghadi', 'बहुजन विकास आघाडी', 'बहुजन विकास आघाड़ी'), symbol: NO_SYMBOL, ...PLAIN, scope: 'other' },
  { id: 'cpi', abbr: T('CPI', 'भाकप', 'भाकपा'), name: T('Communist Party of India', 'भारतीय कम्युनिस्ट पक्ष', 'भारतीय कम्युनिस्ट पार्टी'), symbol: T('Ears of Corn and Sickle', 'कणसे आणि विळा', 'बालियाँ और हँसिया'), color: '#d62828', color2: '#ffffff', glyph: 'corn_sickle', scope: 'other' },
  { id: 'jss', abbr: T('JSS', 'जनसुराज्य', 'जनसुराज्य'), name: T('Jan Surajya Shakti', 'जनसुराज्य शक्ती', 'जनसुराज्य शक्ति'), symbol: NO_SYMBOL, ...PLAIN, scope: 'other' },
  { id: 'pwpi', abbr: T('PWPI', 'शेकाप', 'शेकाप'), name: T('Peasants and Workers Party of India', 'शेतकरी कामगार पक्ष', 'शेतकरी कामगार पक्ष'), symbol: NO_SYMBOL, color: '#b91c1c', color2: '#ffffff', scope: 'other' },
  { id: 'rpi_a', abbr: T('RPI (A)', 'रिपाइं (आठवले)', 'आरपीआई (आठवले)'), name: T('Republican Party of India (Athawale)', 'रिपब्लिकन पार्टी ऑफ इंडिया (आठवले)', 'रिपब्लिकन पार्टी ऑफ इंडिया (आठवले)'), symbol: NO_SYMBOL, color: '#1e3a8a', color2: '#ffffff', scope: 'other' },
  { id: 'rsp', abbr: T('RSP', 'रासप', 'रासप'), name: T('Rashtriya Samaj Paksha', 'राष्ट्रीय समाज पक्ष', 'राष्ट्रीय समाज पक्ष'), symbol: NO_SYMBOL, ...PLAIN, scope: 'other' },
  { id: 'rysp', abbr: T('RYSP', 'युवा स्वाभिमान', 'युवा स्वाभिमान'), name: T('Rashtriya Yuva Swabhiman Party', 'राष्ट्रीय युवा स्वाभिमान पार्टी', 'राष्ट्रीय युवा स्वाभिमान पार्टी'), symbol: NO_SYMBOL, ...PLAIN, scope: 'other' },
  { id: 'sp', abbr: T('SP', 'सपा', 'सपा'), name: T('Samajwadi Party', 'समाजवादी पार्टी', 'समाजवादी पार्टी'), symbol: T('Bicycle', 'सायकल', 'साइकिल'), color: '#d7262b', color2: '#0b8f3b', glyph: 'bicycle', scope: 'other' },
  { id: 'vba', abbr: T('VBA', 'वंचित', 'वंचित'), name: T('Vanchit Bahujan Aaghadi', 'वंचित बहुजन आघाडी', 'वंचित बहुजन आघाड़ी'), symbol: NO_SYMBOL, ...PLAIN, scope: 'other' },
];
export const PARTY = Object.fromEntries(PARTIES.map((p) => [p.id, p]));

/** Not a party: shown as its own choice in the picker. Saved as party_id 'independent'; no badge is drawn for it. */
export const INDEPENDENT = { id: 'independent', name: T('Independent', 'अपक्ष', 'निर्दलीय') };

// Other common ways of writing a party's name, for offices that typed it before the list existed. Used only to find the badge;
// what the office typed is never changed. Only names that point to one party (a bare "RPI" could be several, so it is not here).
const ALIASES: Record<string, string[]> = {
  aap: ['Aam Aadmi', 'आम आदमी पक्ष'],
  bsp: ['बहुजन समाज पक्ष'],
  bjp: ['B.J.P.', 'भाजपा', 'Bhajap', 'Bhartiya Janata Party', 'Bharatiya Janta Party', 'Bhartiya Janta Party', 'Bharatiya Janata Paksha'],
  cpim: ['CPM', 'CPIM', 'CPI (Marxist)', 'माकपा', 'मार्क्सवादी कम्युनिस्ट पक्ष', 'भारतीय कम्युनिस्ट पक्ष (मार्क्सवादी)'],
  inc: ['Congress', 'Congress (I)', 'Indian Congress', 'Cong', 'काँग्रेस (आय)', 'राष्ट्रीय काँग्रेस', 'भारतीय राष्ट्रीय काँग्रेस पक्ष'],
  mns: ['M.N.S.', 'Maharashtra Navanirman Sena', 'Manase'],
  ncp: ['N.C.P.', 'NCP (Ajit Pawar)', 'Rashtrawadi', 'Rashtravadi', 'Rashtrawadi Congress', 'Rashtravadi Congress', 'राष्ट्रवादी काँग्रेस', 'राष्ट्रवादी (अजित पवार)', 'राष्ट्रवादी काँग्रेस (अजित पवार)'],
  ncp_sp: ['NCP-SP', 'NCP (SCP)', 'NCP-SCP', 'NCP (Sharad Pawar)', 'NCP Sharad Pawar', 'NCP (Sharadchandra Pawar)', 'Nationalist Congress Party (Sharadchandra Pawar)', 'Nationalist Congress Party (Sharad Pawar)',
    'राष्ट्रवादी (शरद पवार)', 'राष्ट्रवादी काँग्रेस (शरद पवार)', 'राष्ट्रवादी काँग्रेस पार्टी (शरदचंद्र पवार)', 'राष्ट्रवादी शरदचंद्र पवार'],
  shs: ['Shivsena', 'SHS', 'Shiv Sena (Shinde)', 'Shivsena (Shinde)', 'शिवसेना (शिंदे)'],
  shs_ubt: ['SS (UBT)', 'Shivsena (UBT)', 'Shiv Sena UBT', 'Shivsena UBT', 'Shiv Sena (Uddhav Thackeray)', 'Shivsena (Uddhav Balasaheb Thackeray)', 'शिवसेना (उबाठा)', 'शिवसेना (उद्धव ठाकरे)', 'शिवसेना (ठाकरे)'],
  aimim: ['MIM', 'A.I.M.I.M.', 'एमआयएम', 'मजलिस', 'एमआईएम'],
  bva: ['Bahujan Vikas Aghadi', 'बविआ'],
  cpi: ['भाकपा', 'भारतीय कम्युनिस्ट पार्टी'],
  jss: ['Jansurajya Shakti', 'Jan Surajya', 'जनसुराज्य शक्ति', 'जन सुराज्य शक्ती'],
  pwpi: ['PWP', 'Shetkari Kamgar Paksha', 'Shekap', 'शेतकरी कामगार पार्टी'],
  rpi_a: ['RPI (Athawale)', 'RPI Athawale', 'RPI-A', 'रिपाइं (ए)', 'आरपीआय (आठवले)', 'रिपब्लिकन पक्ष (आठवले)'],
  rsp: ['Rashtriya Samaj Party', 'राष्ट्रीय समाज पार्टी'],
  rysp: ['Yuva Swabhiman', 'Yuva Swabhiman Party', 'युवा स्वाभिमान पक्ष'],
  sp: ['Samajwadi', 'S.P.', 'समाजवादी पक्ष', 'सपा'],
  vba: ['Vanchit', 'Vanchit Bahujan Aghadi', 'वंचित बहुजन आघाडी'],
};
/**
 * A name reduced to its letters, so common spellings meet: small letters, no spaces, dots, brackets or dashes, without the
 * word "party" / "paksha" (पक्ष, पार्टी), and with the Marathi and Hindi ways of writing the same sound made one (काँग्रेस = कॉंग्रेस = कांग्रेस).
 */
const squash = (s: string) => s.normalize('NFC').toLowerCase()
  .replace(/\b(party|paksha|paksh)\b/g, ' ').replace(/पार्टी|पक्ष/g, ' ')
  .replace(/[ँं़]/g, '').replace(/ॉ/g, 'ा').replace(/ॅ/g, 'े')
  .replace(/[^\p{L}\p{M}\p{N}]+/gu, '');
let NAMES: Map<string, Party> | null = null;
/** Every name of every party, squashed. Built on first use. */
function names() {
  if (NAMES) return NAMES;
  NAMES = new Map();
  for (const p of PARTIES) {
    for (const n of [p.name.en, p.name.mr, p.name.hi, p.abbr.en, p.abbr.mr, p.abbr.hi, ...(ALIASES[p.id] ?? [])]) {
      const k = squash(n);
      if (k && !NAMES.has(k)) NAMES.set(k, p);
    }
  }
  return NAMES;
}

/** The party a typed name points to (for offices that typed their party before the list existed). Nothing when it is unclear. */
export function partyByName(text: string | null | undefined): Party | undefined {
  const k = squash(text ?? '');
  return k ? names().get(k) : undefined;
}

/** What a saved value means: a party from the list, Independent, a typed name, or nothing. `value` is a party id or a name. */
export function resolveParty(value: string | null | undefined): { party?: Party; independent?: boolean; text: string } {
  const v = (value ?? '').trim();
  if (!v) return { text: '' };
  if (PARTY[v]) return { party: PARTY[v], text: PARTY[v].name.en };
  if (v === INDEPENDENT.id || Object.values(INDEPENDENT.name).includes(v)) return { independent: true, text: INDEPENDENT.name.en };
  const p = partyByName(v);
  return p ? { party: p, text: p.name.en } : { text: v };
}

/** Party name for screens, in the person's language: from the list when an id was picked, else the saved text. */
export function partyLabel(partyId: string | null | undefined, text: string | null | undefined, L: Lang): string {
  if (partyId && PARTY[partyId]) return PARTY[partyId].name[L];
  if (partyId === INDEPENDENT.id) return INDEPENDENT.name[L];
  return text ?? '';
}
