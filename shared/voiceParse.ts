// "Speak to add": reads one spoken or typed sentence (Marathi, Hindi, English, mixed, or Marathi/Hindi in English letters)
// into a task, event or meeting for the person to check before saving. Pure rules, no AI, works without network.
// The server's "Improve with AI" answer is cleaned into the same shape with normalizeParse().
// Dates are worked out from the `today` given (India date, YYYY-MM-DD). A date that was not said is never guessed.

export type VoiceItemKind = 'task' | 'event' | 'meeting';
export type VoiceField = 'kind' | 'title' | 'date' | 'time' | 'place' | 'person' | 'priority';
export type DayPart = 'morning' | 'afternoon' | 'evening' | 'night';
/** Event types the app stores on `events.kind`. */
export const EVENT_TYPES = ['meeting', 'janata_darbar', 'program', 'inauguration', 'wedding', 'funeral', 'festival', 'visit', 'party', 'other'] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export type VoiceParse = {
  /** What was said: a task (or reminder), an event (programme) or a meeting. Falls back to the screen's kind when not said. */
  kind: VoiceItemKind;
  /** Event type for `events.kind` ('meeting' for meetings). */
  eventType: EventType;
  title: string;
  /** YYYY-MM-DD or null when no day was said. */
  date: string | null;
  /** True when only "next week" was said: the date is the Monday of that week, to be checked. */
  dateApprox: boolean;
  /** HH:MM (24 hours) or null. */
  time: string | null;
  /** "Morning", "evening"... when that was said without a clock time. */
  dayPart: DayPart | null;
  place: string | null;
  person: string | null;
  /** The person was named as the one to do the work ("tell Ramesh to...", "assign to..."). */
  assignee: boolean;
  priority: 'urgent' | 'high' | null;
  found: VoiceField[];
  missing: VoiceField[];
  /** The words as heard. */
  text: string;
};

export type ParseOpts = { today: string; kind?: 'any' | 'task' | 'event' | VoiceItemKind };

// ---------- Text helpers ----------
const W = '\\p{L}\\p{M}\\p{N}';
/** Spelling differences that do not change the word: nukta, chandrabindu, eyelash ra. */
const n = (x: string) => x.normalize('NFC').replace(/\u093C/g, '').replace(/\u0901/g, '\u0902').replace(/\u0931/g, '\u0930');
type Hit = { start: number; end: number; g: Record<string, string | undefined> };
const cache = new Map<string, RegExp>();
/** A whole-word pattern (Devanagari-safe). `open` leaves the end free for attached endings. */
function R(body: string, open = false): RegExp {
  const key = (open ? '1' : '0') + body;
  let re = cache.get(key);
  if (!re) { re = new RegExp(`(^|[^${W}])(?:${n(body)})${open ? '' : `(?![${W}])`}`, 'gu'); cache.set(key, re); }
  return re;
}
function scan(re: RegExp, s: string): Hit[] {
  const out: Hit[] = [];
  re.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = re.exec(s))) {
    const start = m.index + m[1].length, end = m.index + m[0].length;
    out.push({ start, end, g: m.groups ?? {} });
    re.lastIndex = end > m.index ? end : m.index + 1;
  }
  return out;
}
const first = (re: RegExp, s: string): Hit | null => scan(re, s)[0] ?? null;
const alt = (list: string[]) => [...list].sort((a, b) => b.length - a.length).map((x) => x.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');

// ---------- Numbers ----------
const NUM: Record<string, number> = {
  // Marathi
  'एक': 1, 'एका': 1, 'दोन': 2, 'तीन': 3, 'चार': 4, 'पाच': 5, 'सहा': 6, 'सात': 7, 'आठ': 8, 'नऊ': 9, 'दहा': 10, 'अकरा': 11, 'बारा': 12,
  'तेरा': 13, 'चौदा': 14, 'पंधरा': 15, 'सोळा': 16, 'सतरा': 17, 'अठरा': 18, 'एकोणीस': 19, 'वीस': 20, 'एकवीस': 21, 'बावीस': 22, 'तेवीस': 23,
  'चोवीस': 24, 'पंचवीस': 25, 'सव्वीस': 26, 'सत्तावीस': 27, 'अठ्ठावीस': 28, 'अठ्ठाविस': 28, 'एकोणतीस': 29, 'तीस': 30, 'एकतीस': 31,
  // Hindi
  'दो': 2, 'पांच': 5, 'छह': 6, 'छः': 6, 'नौ': 9, 'दस': 10, 'ग्यारह': 11, 'बारह': 12, 'तेरह': 13, 'चौदह': 14, 'पंद्रह': 15, 'सोलह': 16,
  'सत्रह': 17, 'अठारह': 18, 'उन्नीस': 19, 'बीस': 20, 'इक्कीस': 21, 'बाईस': 22, 'तेईस': 23, 'चौबीस': 24, 'पच्चीस': 25, 'छब्बीस': 26,
  'सत्ताईस': 27, 'अट्ठाईस': 28, 'उनतीस': 29, 'इकतीस': 31,
  // English
  one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12,
  // In English letters
  ek: 1, don: 2, teen: 3, tin: 3, char: 4, chaar: 4, pach: 5, paach: 5, panch: 5, paanch: 5, saha: 6, chhah: 6, saat: 7, aath: 8,
  nau: 9, daha: 10, das: 10, akra: 11, akara: 11, gyarah: 11, gyara: 11, bara: 12, barah: 12, baara: 12, pandhra: 15, pandrah: 15,
};
const NUMW = alt(Object.keys(NUM).map(n));
const numOf = (x: string | undefined) => (x === undefined ? NaN : /^\d+$/.test(x) ? Number(x) : NUM[x] ?? NUM[n(x)] ?? NaN);
const HOUR = `(?:\\d{1,2}|(?:${NUMW})(?![${W}]))`;
/** An hour, also with the Marathi "at" endings attached: दहाला, सातच्या (सुमारास). */
const HOURX = `(?:\\d{1,2}|(?:${NUMW})(?=ला|च्या|(?![${W}])))`;
const AT_END = '(?:\\s*ला|च्या\\s+(?:सुमारास|दरम्यान)|\\s+च्या\\s+(?:सुमारास|दरम्यान))';

// ---------- Dates ----------
const pad = (x: number) => String(x).padStart(2, '0');
const ymd = (t: string) => [Number(t.slice(0, 4)), Number(t.slice(5, 7)), Number(t.slice(8, 10))] as const;
const isoOf = (y: number, m: number, d: number) => `${y}-${pad(m)}-${pad(d)}`;
const validDay = (y: number, m: number, d: number) => { const x = new Date(Date.UTC(y, m - 1, d)); return d >= 1 && x.getUTCFullYear() === y && x.getUTCMonth() === m - 1 && x.getUTCDate() === d; };
export function addDays(t: string, k: number) { const [y, m, d] = ymd(t); return new Date(Date.UTC(y, m - 1, d + k)).toISOString().slice(0, 10); }
const dow = (t: string) => { const [y, m, d] = ymd(t); return new Date(Date.UTC(y, m - 1, d)).getUTCDay(); };

const MONTHS: [number, string[]][] = [
  [1, ['january', 'jan', 'जानेवारी', 'जनवरी']], [2, ['february', 'feb', 'फेब्रुवारी', 'फरवरी']], [3, ['march', 'मार्च']],
  [4, ['april', 'apr', 'एप्रिल', 'अप्रैल']], [5, ['may', 'मे', 'मई']], [6, ['june', 'jun', 'जून']], [7, ['july', 'jul', 'जुलै', 'जुलाई']],
  [8, ['august', 'aug', 'ऑगस्ट', 'ओगस्ट', 'अगस्त']], [9, ['september', 'sept', 'sep', 'सप्टेंबर', 'सितंबर', 'सितम्बर']],
  [10, ['october', 'oct', 'ऑक्टोबर', 'अक्टूबर', 'अक्तूबर']], [11, ['november', 'nov', 'नोव्हेंबर', 'नवंबर', 'नवम्बर']],
  [12, ['december', 'dec', 'डिसेंबर', 'दिसंबर', 'दिसम्बर']],
];
const MONTH_OF = new Map<string, number>(MONTHS.flatMap(([k, l]) => l.map((w) => [n(w), k] as [string, number])));
const MONTHW = alt(MONTHS.flatMap(([, l]) => l).map(n));
const MR_END = '(?:ला|च्या|ची|चा|चे|ना|स|पासून|रोजी)?';

const WEEKDAYS: [number, string[]][] = [
  [0, ['sunday', 'रविवार', 'इतवार', 'ravivar', 'raviwar', 'itvar', 'itwar']],
  [1, ['monday', 'सोमवार', 'somvar', 'somwar', 'somvaar']],
  [2, ['tuesday', 'मंगळवार', 'मंगलवार', 'mangalvar', 'mangalwar', 'mangalvaar']],
  [3, ['wednesday', 'बुधवार', 'budhvar', 'budhwar', 'budhvaar']],
  [4, ['thursday', 'गुरुवार', 'गुरूवार', 'बृहस्पतिवार', 'guruvar', 'guruwar', 'guruvaar']],
  [5, ['friday', 'शुक्रवार', 'shukravar', 'shukrawar', 'sukravar', 'shukravaar']],
  [6, ['saturday', 'शनिवार', 'shanivar', 'shaniwar', 'shanivaar']],
];
const SHORT_DAYS: [number, string][] = [[0, 'sun'], [1, 'mon'], [2, 'tue|tues'], [3, 'wed'], [4, 'thu|thur|thurs'], [5, 'fri'], [6, 'sat']];
const WD_OF = new Map<string, number>(WEEKDAYS.flatMap(([k, l]) => l.map((w) => [n(w), k] as [string, number])));
for (const [k, s] of SHORT_DAYS) for (const w of s.split('|')) WD_OF.set(w, k);
const WDW = alt(WEEKDAYS.flatMap(([, l]) => l).map(n));
const WD_MOD = 'येत्या|येता|ह्या|या|पुढच्या|पुढील|पुढल्या|पुढचा|पुढचे|next|this|coming|on|इस|अगले|अगली|अगला|आने\\s+वाले|yetya|yeta|pudhchya|pudhcha|pudhil|pudhalya|agle|agla|agli|is|ya|hya';
const NEXT_WEEK = 'पुढच्या\\s+आठवड्यात|पुढच्या\\s+आठवड्याच्या|पुढच्या\\s+आठवड्यातील|पुढील\\s+आठवड्यात|पुढच्या\\s+आठवड्यात|पुढल्या\\s+आठवड्यात|पुढच्या\\s+आठवड्यामध्ये|पुढील\\s+आठवड्याच्या|next\\s+week(?:\\s+on)?|अगले\\s+हफ्ते|अगले\\s+सप्ताह|अगले\\s+हफ्ते\\s+के|agle\\s+hafte|pudhchya\\s+athavdyat|pudhchya\\s+aathvadyat';

// ---------- Times ----------
const POD: [DayPart, string][] = [
  ['morning', 'सकाळी|सकाळच्या|सकाळचे|सकाळची|सकाळ|सुबह|प्रातः|sakali|sakaali|sakal|subah|subha|(?:in\\s+the\\s+)?morning'],
  ['afternoon', 'दुपारी|दुपारच्या|दुपारचे|दुपार|दोपहर|dupari|dupaari|dupar|dopahar|dopahar|dophar|(?:in\\s+the\\s+)?afternoon|noon'],
  ['evening', 'संध्याकाळी|संध्याकाळच्या|संध्याकाळचे|संध्याकाळ|सायंकाळी|सायंकाळ|सायं|शाम|sandhyakali|sandhyakaali|sandhyakal|sayankali|sham|shaam|(?:in\\s+the\\s+)?evening'],
  ['night', 'रात्री|रात्रीच्या|रात्रीचे|रात्र|रात|ratri|raatri|raat|(?:at\\s+)?night|tonight'],
];
const PODW = `(?:${POD.map(([, r]) => r).join('|')})(?:\\s+(?:को|ko))?`;
const podOf = (x: string | undefined): DayPart | null => {
  if (!x) return null;
  for (const [k, r] of POD) if (new RegExp(`^(?:${n(r)})`, 'u').test(x)) return k;
  return null;
};
const MARK = 'वाजता|वाजत|वाजेपर्यंत|वाजल्यापासून|वाजे|वाजण्याच्या\\s+सुमारास|vajta|vajata|wajta|vaajta|vajta|vajeparyant|baje|bje|बजे|o\\s?\'?\\s?clock|hrs|a\\.?\\s?m\\.?|p\\.?\\s?m\\.?';
const FRAC = 'साडे|साढे|sade|saade|sadhe|saadhe|सव्वा|सवा|sawa|savva|sava|पावणे|पौने|pavne|paune|paavne|half\\s+past|quarter\\s+past|quarter\\s+to';

// ---------- Kinds ----------
const MEETING_W = 'ग्रामसभा|ग्राम\\s+सभा|gram\\s*sabha|चर्चा|संवाद|discussion|बातचीत|बैठक|मीटिंग|मिटिंग|meeting|मुलाकात|mulakat|मुलाखत|भेट(?!वस्तू)|भेटायच|भेटायला|भेटणे|मिलना|मिलने|baithak|baithak|bhet|meet';
const EVENT_W = 'कार्यक्रम|karyakram|programme|program|event|function|समारंभ|सोहळा|उद्घाटन|लोकार्पण|भूमिपूजन|शिलान्यास|inauguration|inaugurate|opening|लग्न|विवाह|शादी|wedding|marriage|अंत्यविधी|अंत्यसंस्कार|अंतिम\\s+संस्कार|funeral|दशक्रिया|श्रद्धांजली|शोकसभा|जयंती|पुण्यतिथी|महोत्सव|उत्सव|सण|festival|त्योहार|जत्रा|यात्रा|दौरा|daura|visit|tour|जनता\\s+दरबार|janata\\s+darbar|darbar|(?<!ग्राम\\s)सभा(?![\\p{L}\\p{M}])|सभेला|सभेत|सभेच|पत्रकार\\s+परिषद|press\\s+conference|प्रेस\\s+कॉन्फ्रेंस|प्रेस\\s+वार्ता|पत्रकार\\s+वार्ता|मोहीम|अभियान|campaign|जेवण|स्नेहभोजन|भोजन|भंडारा|dinner(?!\\s+meeting)|lunch(?!\\s+meeting)|स्पर्धा|प्रतियोगिता|competition|tournament|फेरी|पदयात्रा|मोर्चा|ध्वजारोहण|झेंडावंदन|flag\\s+hoisting|शिविर|समारोह|सम्मेलन|संमेलन|conference|convention|rally|रॅली|रैली|मेळावा|melava|सत्कार|felicitation|कीर्तन|शिबिर|camp|हळद';
const TASK_STRONG = 'आठवण|athavan|aathvan|remind|reminder|रिमाइंडर|याद\\s+दिला|याद\\s+दिलाना|yaad|task|टास्क|todo|to-do|to\\s+do';
const TASK_WEAK = 'फोन|call|कॉल|पाठव|send|पाठपुरावा|follow|भरायच|भरणे|भरा(?![\\p{L}\\p{M}])|pay|submit|जमा(?![\\p{L}\\p{M}])|पत्र|letter|अर्ज|application|करायच|करणे|करना|करनी|करा(?![\\p{L}\\p{M}])|check|तपास|भेजना|भेजो|भेज|सांगा(?![\\p{L}\\p{M}])|सांगायच|लिहा(?![\\p{L}\\p{M}])|लिहायच|write|email|ईमेल|मेसेज|message|बात\\s+करनी|kaam|काम|कार्य(?!क्रम)';
const ABOUT_AFTER = /^(?:\S*?(?:बद्दल|विषयी|संदर्भात|बाबत|साठी))|^\S*\s+(?:बद्दल|विषयी|संदर्भात|बाबत|के\s+बारे|के\s+लिए|about|regarding)/u;
const ABOUT_BEFORE = /(?:about|regarding|for)(?:\s+the)?\s*$/u;

const EVENT_TYPE_W: [EventType, string][] = [
  ['janata_darbar', 'जनता\\s+दरबार|janata\\s+darbar|darbar|दरबार'],
  ['inauguration', 'उद्घाटन|लोकार्पण|भूमिपूजन|शिलान्यास|inaugurat|opening|foundation\\s+stone'],
  ['wedding', 'लग्न|विवाह|शादी|wedding|marriage|हळद|साखरपुडा|engagement'],
  ['funeral', 'अंत्य|अंतिम\\s+संस्कार|funeral|दशक्रिया|श्रद्धांजली|शोकसभा|तेरावा|तेरहवीं|condolence|prayer\\s+meet'],
  ['festival', 'महोत्सव|उत्सव|सण|festival|त्योहार|जयंती|पुण्यतिथी|जत्रा|यात्रा|गणपती|दिवाळी|दिवाली|होळी|होली|holi|diwali|ganesh'],
  ['visit', 'दौरा|daura|visit|tour|पाहणी|inspection'],
  ['party', 'पक्षाच|पक्ष\\s|पार्टी|party|कार्यकर्ता\\s+मेळावा|बूथ'],
];

const URGENT = 'तातडीचे|तातडीचा|तातडीची|तातडीने|तातडीनं|तातडी|तात्काळ|तत्काळ|तत्काल|ताबडतोब|अर्जंट|अर्जेंट|urgent|urgently|asap|immediately|जरूरी|ज़रूरी|अति\\s+आवश्यक|अत्यावश्यक|तुरंत|फौरन|tatdiche|tatdicha|tatdine|tatkal|tatkaal|tabadtob|jaruri|zaruri|jaroori|zaroori|turant|foran|fauran';
const HIGH = 'महत्त्वाचे|महत्त्वाचा|महत्त्वाची|महत्वाचे|महत्वाचा|महत्वाची|important|महत्वपूर्ण|महत्त्वपूर्ण|अहम|mahatvache|mahatvacha|mahatvachi|mahatwache';

// ---------- Places and people ----------
/** Marathi place words with the endings that mean "at / in": [as written in the place, the forms heard]. */
const PLACE_NOUNS: [string, string][] = [
  ['कार्यालय', 'कार्यालयात|कार्यालयामध्ये'], ['ऑफिस', 'ऑफिसमध्ये|ऑफिसात|ऑफिसला|ऑफिसवर'],
  ['सभागृह', 'सभागृहात|सभागृहामध्ये'], ['हॉल', 'हॉलमध्ये|हॉलवर|हॉलला'], ['मंदिर', 'मंदिरात|मंदिरामध्ये|मंदिराजवळ'],
  ['शाळा', 'शाळेत|शाळेमध्ये'], ['मैदान', 'मैदानात|मैदानावर'], ['गाव', 'गावात'], ['ग्रामपंचायत', 'ग्रामपंचायतीत|ग्रामपंचायतीमध्ये'],
  ['पंचायत', 'पंचायतीत|पंचायतीमध्ये'], ['समिती', 'समितीत|समितीमध्ये'], ['परिषद', 'परिषदेत|परिषदेमध्ये'], ['भवन', 'भवनात|भवनामध्ये'],
  ['मंत्रालय', 'मंत्रालयात'], ['चौक', 'चौकात'], ['बाजार', 'बाजारात'], ['रुग्णालय', 'रुग्णालयात'], ['हॉस्पिटल', 'हॉस्पिटलमध्ये|हॉस्पिटलला'],
  ['दवाखाना', 'दवाखान्यात'], ['स्टेशन', 'स्टेशनवर|स्टेशनला'], ['निवासस्थान', 'निवासस्थानी'], ['घरी', 'घरी'], ['लॉन्स', 'लॉन्सवर|लॉन्समध्ये'],
  ['हॉटेल', 'हॉटेलमध्ये|हॉटेलला'], ['कॉलेज', 'कॉलेजमध्ये'], ['महाविद्यालय', 'महाविद्यालयात'], ['तहसील', 'तहसीलमध्ये'], ['कचेरी', 'कचेरीत'],
  ['विश्रामगृह', 'विश्रामगृहात'], ['मंडप', 'मंडपात'], ['बंगला', 'बंगल्यावर'], ['सभामंडप', 'सभामंडपात'],
  ['नगरपालिका', 'नगरपालिकेत|नगरपालिकेमध्ये'], ['महानगरपालिका', 'महानगरपालिकेत|महानगरपालिकेमध्ये'], ['नगरपरिषद', 'नगरपरिषदेत|नगरपरिषदेमध्ये'],
];
const PLACE_FORMS = alt(PLACE_NOUNS.flatMap(([, f]) => f.split('|')).map(n));
const PLACE_WORD = new RegExp(`^(?:${PLACE_FORMS})$`, 'u');
/** Nouns that only look like they end in the Marathi "to" (ला). */
const LA_NOUN = /^(?:जिला|महिला|किला|मोहल्ला|बंगला|शाला|पाठशाला|कला|माला|गल्ला)$/u;
const placeBase = (form: string) => { const f = n(form); for (const [b, l] of PLACE_NOUNS) if (l.split('|').some((x) => new RegExp(`^${n(x)}$`, 'u').test(f))) return b; return form; };
const HI_PLACE = 'चौक|स्टेशन|मैदान|ऑफिस|कार्यालय|बाजार|मंदिर|घाट';

/** Words that end a run of place or name words. */
const STOP = new Set([
  ...['आणि', 'व', 'की', 'आहे', 'आहेत', 'करा', 'करणे', 'मध्ये', 'येथे', 'इथे', 'ला', 'ना', 'नंतर', 'आधी', 'साठी', 'पासून', 'पर्यंत', 'मला', 'आपण', 'आम्ही', 'त्यांना', 'तिथे', 'उद्या', 'आज', 'परवा', 'वेळ'],
  ...['और', 'तथा', 'से', 'को', 'ने', 'है', 'हैं', 'था', 'के', 'का', 'लिए', 'में', 'पर', 'मुझे', 'हम', 'उन्हें', 'वहाँ', 'कल', 'आज', 'परसों'],
  ...['and', 'or', 'on', 'at', 'in', 'to', 'for', 'by', 'from', 'with', 'about', 'regarding', 'tomorrow', 'today', 'tonight', 'next', 'this', 'that',
    'me', 'us', 'him', 'her', 'them', 'everyone', 'all', 'is', 'are', 'was', 'be', 'please', 'before', 'after', 'sharp', 'am', 'pm', 'of', 'a', 'an',
    'morning', 'evening', 'afternoon', 'night', 'week', 'day', 'days', 'regarding', 'it', 'up', 'so', 'then', 'urgent', 'important'],
  ...['kara', 'karaycha', 'karaychi', 'karayche', 'karaych', 'karayla', 'karave', 'karne', 'karna', 'karni', 'karo', 'kar', 'kare', 'sanga', 'sangaa', 'sangayche',
    'bola', 'bolo', 'kaho', 'kaha', 'dya', 'de', 'do', 'dena', 'ghya', 'ghe', 'lena', 'pathva', 'pathvayche', 'bhejna', 'bhejo', 'aahe', 'ahe', 'hai', 'hain', 'aaj', 'udya', 'kal'],
]);
const KIND_ANY = new RegExp(`^(?:${n(`${MEETING_W}|${EVENT_W}|${TASK_STRONG}`)})`, 'u');
const PRONOUN = /^(?:त्य|त्यां|त्या|मल|मला|आम्ह|आम्हां|तुम्ह|तुम्हां|सर्व|सर्वां|सगळ्य|सगळ्यां|लोक|लोकां|ह्य|ह्यां|यां|य|me|him|her|them|us)$/u;
/** Groups of people ("to the beneficiaries"), not one person to meet or call. */
const GROUP = /^(?:लाभार्थ्य|लाभार्थ|नागरिक|शेतकर्य|विद्यार्थ्य|महिल|ग्रामस्थ|गावकर्य|कार्यकर्त्य|सदस्य|लोक|मुल|पालक|नागरीक|कर्मचार्य)$/u;
const POSTPOS = /(?:साठी|बद्दल|विषयी|बाबत|संदर्भात|ने|शी|मुळे|कडून|चे|ची|चा|च्या|ला)$/u;
const ROLE_STEMS: Record<string, string> = {
  'जिल्हाधिकार्य': 'जिल्हाधिकारी', 'अधिकार्य': 'अधिकारी', 'अभियंत्य': 'अभियंता', 'मंत्र्य': 'मंत्री', 'कर्मचार्य': 'कर्मचारी', 'शिक्षक': 'शिक्षक',
  'साहेब': 'साहेब', 'आयुक्त': 'आयुक्त', 'तहसीलदार': 'तहसीलदार', 'ग्रामसेवक': 'ग्रामसेवक', 'सरपंच': 'सरपंच', 'आमदार': 'आमदार', 'खासदार': 'खासदार',
  'दाद': 'दादा', 'काक': 'काका', 'माम': 'मामा', 'नान': 'नाना', 'आब': 'आबा', 'अण्ण': 'अण्णा', 'आप्प': 'आप्पा', 'बाब': 'बाबा', 'पाटल': 'पाटील',
  'नगरसेवक': 'नगरसेवक', 'सचिव': 'सचिव', 'ठेकेदार': 'ठेकेदार', 'कंत्राटदार': 'कंत्राटदार', 'डॉक्टर': 'डॉक्टर', 'पत्रकार': 'पत्रकार', 'ताई': 'ताई', 'भाऊ': 'भाऊ', 'दादा': 'दादा',
};

/** A role word in its plain form, also from the form before ला (ठेकेदारा → ठेकेदार, अभियंत्या → अभियंता). */
function roleBase(x: string): string | null {
  if (ROLE_STEMS[x]) return ROLE_STEMS[x];
  if (x.endsWith('ा') && ROLE_STEMS[x.slice(0, -1)]) return ROLE_STEMS[x.slice(0, -1)];
  return null;
}

// ---------- The parser ----------
type Work = { s: string; low: string; cuts: [number, number][] };
function cut(w: Work, a: number, b: number) {
  w.cuts.push([a, b]);
  w.low = w.low.slice(0, a) + ' '.repeat(b - a) + w.low.slice(b);
}
const DEV_DIGITS = '०१२३४५६७८९';
// Letters with a dot below (ज़, ड़, फ़...) as one character each, so the words heard keep their spelling on screen.
const NUKTA: Record<string, string> = { 'क': '\u0958', 'ख': '\u0959', 'ग': '\u095A', 'ज': '\u095B', 'ड': '\u095C', 'ढ': '\u095D', 'फ': '\u095E', 'य': '\u095F' };
const PLAIN: Record<string, string> = Object.fromEntries(Object.entries(NUKTA).map(([a, b]) => [b, a]));

/** Words before position `at` that may belong to a place or name: up to `max`, stopping at a removed part, a stop word or a kind word. */
function wordsBefore(w: Work, at: number, max: number, opts: { allowPostpos?: boolean; person?: boolean; genitive?: boolean } = {}): number {
  let i = at, start = at, count = 0;
  while (count < max) {
    let j = i;
    while (j > 0 && w.low[j - 1] === ' ') j--;
    if (i - j > 1 || j === 0) break; // a removed part or the start
    let k = j;
    while (k > 0 && w.low[k - 1] !== ' ') k--;
    const word = w.low.slice(k, j).replace(/[,.;:!?]+$/u, '');
    if (!word || /[,.;:!?]$/.test(w.low.slice(k, j)) || STOP.has(word) || KIND_ANY.test(word) || /^\d/.test(word)) break;
    if (!opts.allowPostpos && POSTPOS.test(word) && !/^(?:यांच्या|यांचे|यांची)$/u.test(word) && !LA_NOUN.test(word) && !(opts.genitive && /च्या$/u.test(word))) break;
    if (opts.person && PLACE_WORD.test(word)) break;
    start = k; i = k; count++;
  }
  return start;
}
/** Words after position `at` (English "at the Collector office", "with Ramesh Patil"). */
function wordsAfter(w: Work, at: number, max: number): number {
  let i = at, end = at, count = 0;
  while (count < max) {
    let j = i;
    while (j < w.low.length && w.low[j] === ' ') j++;
    if (j - i > 1 && count > 0) break;
    let k = j;
    while (k < w.low.length && w.low[k] !== ' ') k++;
    const raw = w.low.slice(j, k), word = raw.replace(/[,.;:!?]+$/u, '');
    const numbered = /^\d+$/.test(word) && /(?:^|\s)(?:ward|booth|no\.?|number|sector|plot|room|gate|प्रभाग|वार्ड|वॉर्ड|बूथ|क्रमांक|नंबर)\s*$/u.test(w.low.slice(0, j));
    if (!word || STOP.has(word) || (/^\d/.test(word) && !numbered) || (count > 0 && KIND_ANY.test(word))) break;
    end = j + word.length; i = k; count++;
    if (raw !== word) break; // punctuation ends the run
  }
  return end;
}
const clean = (x: string) => x.replace(/^[\s,.;:!?'"-]+|[\s,.;:!?'"-]+$/gu, '').replace(/\s+/g, ' ');

export function parseVoice(text: string, opts: ParseOpts): VoiceParse {
  const today = /^\d{4}-\d{2}-\d{2}$/.test(opts.today) ? opts.today : new Date().toISOString().slice(0, 10);
  const s = String(text ?? '').normalize('NFC').replace(/([कखगजडढफय])\u093C/g, (_m, c: string) => NUKTA[c] ?? c).replace(/[\u093C\u200C\u200D]/g, '')
    .replace(/[०-९]/g, (d) => String(DEV_DIGITS.indexOf(d))).replace(/[।॥]/g, '.').replace(/\s+/g, ' ').trim().slice(0, 600);
  const low = s.replace(/[A-Z]/g, (c) => c.toLowerCase()).replace(/\u0931/g, '\u0930').replace(/\u0901/g, '\u0902').replace(/[\u0958-\u095F]/g, (c) => PLAIN[c] ?? c);
  const w: Work = { s, low, cuts: [] };
  const found = new Set<VoiceField>();

  // ---- Kind (nothing is cut: "बैठक" stays in the title) ----
  let kind: VoiceItemKind | null = null;
  const hits = (body: string) => scan(R(body, true), w.low).filter((h) => !ABOUT_AFTER.test(w.low.slice(h.start)) && !ABOUT_BEFORE.test(w.low.slice(Math.max(0, h.start - 12), h.start)));
  const latin = !/[\u0900-\u097F]/.test(s);
  const pick = (l: Hit[]) => (l.length ? (latin ? l[0] : l[l.length - 1]) : null);
  const strong = hits(TASK_STRONG), meet = hits(MEETING_W), ev = hits(EVENT_W), weak = hits(TASK_WEAK);
  if (strong.length) kind = 'task';
  else if (meet.length || ev.length) {
    const m = pick(meet), e = pick(ev);
    kind = !e ? 'meeting' : !m ? 'event' : (latin ? m.start < e.start : m.start > e.start) ? 'meeting' : 'event';
    // "call the collector about the programme": the call is the work
    if (weak.length && kind && latin && weak[0].start < (m ?? e)!.start && /^(?:call|send|pay|submit|write|email|check|follow)/.test(w.low.slice(weak[0].start))) kind = 'task';
  } else if (weak.length) kind = 'task';
  if (kind) found.add('kind');
  let eventType: EventType = 'program';
  for (const [t, r] of EVENT_TYPE_W) if (scan(R(r, true), w.low).length) { eventType = t; break; }

  // ---- Priority ----
  let priority: VoiceParse['priority'] = null;
  for (const h of scan(R(URGENT), w.low)) { priority = 'urgent'; cut(w, h.start, h.end); }
  if (!priority) for (const h of scan(R(HIGH), w.low)) { priority = 'high'; cut(w, h.start, h.end); }
  if (priority) found.add('priority');

  // ---- Date ----
  let date: string | null = null, dateApprox = false;
  const [ty, tm] = ymd(today);
  const setDate = (d: string | null, h: Hit) => { if (!d) return false; date = d; cut(w, h.start, h.end); return true; };
  const dayOfMonth = (d: number) => {
    if (!(d >= 1 && d <= 31)) return null;
    for (let k = 0; k < 3; k++) {
      const y = ty + Math.floor((tm - 1 + k) / 12), m = ((tm - 1 + k) % 12) + 1;
      if (validDay(y, m, d) && isoOf(y, m, d) >= today) return isoOf(y, m, d);
    }
    return null;
  };
  const dayMonth = (d: number, m: number, y?: number) => {
    if (y !== undefined) return validDay(y, m, d) ? isoOf(y, m, d) : null;
    if (validDay(ty, m, d) && isoOf(ty, m, d) >= today) return isoOf(ty, m, d);
    return validDay(ty + 1, m, d) ? isoOf(ty + 1, m, d) : null;
  };
  const year = (x: string | undefined) => (x ? (x.length === 2 ? 2000 + Number(x) : Number(x)) : undefined);
  // 12/12, 12-12-2026, 05.01.2027
  const DATE_WORD = '(?:(?:दिनांक|दि\\.|तारीख|date|dated)\\s*:?\\s*)?';
  let h = first(R(`${DATE_WORD}(?<d>\\d{1,2})[/-](?<m>\\d{1,2})(?:[/-](?<y>\\d{4}|\\d{2}))?|(?<d2>\\d{1,2})\\.(?<m2>\\d{1,2})\\.(?<y2>\\d{4}|\\d{2})`), w.low);
  // "7/12" is the land record (सातबारा), not a date
  if (h && /^\s*(?:उतारा|उतार|utara|extract|चा|ची|चे|च्या|वर|वरील)/u.test(w.low.slice(h.end)) && w.low.slice(h.start, h.end) === '7/12') h = null;
  if (h) { const g = h.g; const d = Number(g.d ?? g.d2), m = Number(g.m ?? g.m2); if (m >= 1 && m <= 12) setDate(dayMonth(d, m, year(g.y ?? g.y2)), h); }
  // 5 डिसेंबर, ५ डिसेंबरला, 5th December 2026, December 5
  if (!date) {
    h = first(R(`${DATE_WORD}(?<d>\\d{1,2}|${NUMW})(?:st|nd|rd|th)?\\s*(?:of\\s+)?(?<mo>${MONTHW})${MR_END}(?:\\s*,?\\s*(?<y>20\\d\\d))?(?:\\s+(?:रोजी|ला|को|ko))?`), w.low)
      ?? first(R(`(?:on\\s+)?(?<mo>${MONTHW})\\s+(?<d>\\d{1,2})(?:st|nd|rd|th)?(?:\\s*,?\\s*(?<y>20\\d\\d))?`), w.low);
    if (h) { const m = MONTH_OF.get(h.g.mo ?? ''); const d = numOf(h.g.d); if (m && d) setDate(dayMonth(d, m, year(h.g.y)), h); }
  }
  // १५ तारखेला, 15 तारीख को, on 12th, the 3rd
  if (!date) {
    h = first(R(`(?<d>\\d{1,2}|${NUMW})\\s*(?:तारखेला|तारखेस|तारखेच्या|तारखेचा|तारखेची|तारखेपर्यंत|तारखेपासून|तारखे|तारीखला|तारीख(?:\\s+(?:को|ko|रोजी|ला))?|tarkhela|tarkhe|tarikhela|tarikh(?:\\s+ko)?|tareekh(?:\\s+ko)?)`), w.low)
      ?? first(R(`(?:on\\s+)?(?:the\\s+)?(?<d>\\d{1,2})(?:st|nd|rd|th)(?:\\s+of\\s+(?:this|the)\\s+month)?`), w.low)
      ?? first(R(`on\\s+(?:the\\s+)?(?<d>\\d{1,2})(?!\\s*(?:am|pm|a\\.m|p\\.m|:|\\.\\d|baje|बजे|वाजता|o'?clock))`), w.low);
    if (h) setDate(dayOfMonth(numOf(h.g.d)), h);
  }
  // ३ दिवसांनी, in 3 days, 2 दिन बाद, एका आठवड्याने
  if (!date) {
    h = first(R(`(?<k>\\d{1,2}|${NUMW}|a)\\s*(?:दिवसांनी|दिवसानंतर|दिवसांत|दिवसात|दिवसांच्या\\s+आत|दिन\\s+बाद|दिनों\\s+बाद|दिन\\s+में|दिनों\\s+में|days?\\s+later|divsani|divasani|din\\s+baad|din\\s+bad)|(?:in|after)\\s+(?<k2>\\d{1,2}|${NUMW}|a)\\s+days?`), w.low);
    if (h) { const k = h.g.k === 'a' || h.g.k2 === 'a' ? 1 : numOf(h.g.k ?? h.g.k2); if (k > 0 && k < 100) setDate(addDays(today, k), h); }
    if (!date && (h = first(R('(?:एका\\s+|एक\\s+)?(?:आठवड्याने|आठवड्यानंतर|हफ्ते\\s+बाद|सप्ताह\\s+बाद)|(?:in|after)\\s+(?:a|one)\\s+week|a\\s+week\\s+later'), w.low))) setDate(addDays(today, 7), h);
  }
  // येत्या सोमवारी, next Friday, अगले मंगलवार को, पुढच्या आठवड्यात गुरुवारी
  if (!date) {
    const nw = first(R(NEXT_WEEK), w.low);
    h = first(R(`(?:(?<mod>${WD_MOD})\\s+)?(?<wd>${WDW})(?:ी|ला|च्या|ीच|ीला|i|la)?(?:\\s+(?:को|ko|रोजी|दिवशी|के\\s+दिन))?`), w.low)
      ?? first(R(`(?<mod>next|this|on|coming)\\s+(?<wd>sun|mon|tues|tue|wed|thurs|thur|thu|fri|sat)\\.?`), w.low);
    if (h) {
      const wd = WD_OF.get(h.g.wd ?? '') ?? -1, t = dow(today);
      if (wd >= 0) {
        if (nw) { const mon = addDays(today, ((1 - t + 7) % 7) || 7); date = addDays(mon, (wd + 6) % 7); cut(w, nw.start, nw.end); cut(w, h.start, h.end); }
        else setDate(addDays(today, ((wd - t + 7) % 7) || 7), h);
      }
    } else if (nw) {
      const t = dow(today);
      date = addDays(today, ((1 - t + 7) % 7) || 7); dateApprox = true; cut(w, nw.start, nw.end);
    }
  }
  // आज, उद्या, परवा, कल, परसों, tomorrow, day after tomorrow
  if (!date) {
    const rel: [number, string][] = [
      [2, 'परवाच्या|परवा|परवाला|परवाच|parva|parwa|parvaa|परसों|परसो|parso|parson|parsoon|day\\s+after\\s+tomorrow|day\\s+after'],
      [1, 'उद्याच्या|उद्याचा|उद्याची|उद्याचे|उद्या|उद्याला|उद्याच|उद्यापासून|udya|udyaa|udyala|कल|kal|kaal|tomorrow|tmrw|tomorow|tommorow'],
      [0, 'आजच्या|आजचा|आजची|आजचे|आज|आजच|आजला|आजपासून|aaj|aj|aajch|today|tonight|आज\\s+रात'],
    ];
    for (const [k, r] of rel) {
      h = first(R(r), w.low);
      if (h) { const tonight = /tonight/.test(w.low.slice(h.start, h.end)); date = addDays(today, k); if (!tonight) cut(w, h.start, h.end); break; }
    }
  }
  if (date) found.add('date');

  // ---- Time ----
  let time: string | null = null, dayPart: DayPart | null = null;
  const pre = `(?:(?<p1>${PODW})\\s+)?(?:(?:ठीक|बरोबर|exactly|ठीक\\s+समय\\s+पर)\\s+)?`, post = `(?:\\s+sharp)?(?:\\s+(?<p2>${PODW}))?`;
  const T: [string, (g: Record<string, string | undefined>) => [number, number] | null][] = [
    [`${pre}(?<h>${HOUR})\\s*(?:वाजून|बजकर|vajun|bajkar)\\s*(?<m>\\d{1,2})\\s*(?:मिनिटांनी|मिनिटे|मिनिट|मिनट|minutes?|min)?${post}`, (g) => [numOf(g.h), Number(g.m)]],
    [`${pre}(?<f>${FRAC})\\s*(?<h>${HOURX})(?:\\s*(?:${MARK})|${AT_END})?(?:ला)?${post}`, (g) => {
      const hh = numOf(g.h), f = (g.f ?? '').replace(/\s+/g, ' ');
      if (/^(?:सव्वा|सवा|sawa|savva|sava|quarter past)/.test(f)) return [hh, 15];
      if (/^(?:पावणे|पौने|pavne|paune|paavne|quarter to)/.test(f)) return [hh === 1 ? 12 : hh - 1, 45];
      return [hh, 30];
    }],
    [`(?:(?<p1>${PODW})\\s+(?<fx>दीड|अडीच|डेढ|ढाई|dedh|adich|adhich|dhai|dhaai)(?:\\s*(?:${MARK}))?|(?<fy>दीड|अडीच|डेढ|ढाई|dedh|adich|adhich|dhai|dhaai)\\s*(?:${MARK}))${post}`, (g) => [/^(?:दीड|डेढ|dedh)/.test(g.fx ?? g.fy ?? '') ? 1 : 2, 30]],
    [`${pre}(?:at\\s+|@\\s*)?(?<h>\\d{1,2})(?::(?<m>\\d{2})|\\.(?<m2>\\d{2})(?![.\\d]))(?:\\s*(?<mk>${MARK}))?${post}`, (g) => [Number(g.h), Number(g.m ?? g.m2)]],
    [`${pre}(?:at\\s+|@\\s*)?(?<h>${HOUR})\\s*(?<mk>${MARK})${post}`, (g) => [numOf(g.h), 0]],
    [`(?:at|@)\\s*(?<h>\\d{1,2})(?!\\s*(?:st|nd|rd|th|[/\\-]|\\d))${post}`, (g) => [Number(g.h), 0]],
    // दहाला, ११ ला, सातच्या सुमारास: an hour of the clock (1 to 12); "एक" alone only after सकाळी / दुपारी...
    [`${pre}(?<h>${HOURX})${AT_END}${post}`, (g) => {
      const hh = numOf(g.h);
      return hh >= 1 && hh <= 12 && (g.p1 || g.p2 || !/^(?:एक|एका|ek|one)$/.test(g.h ?? '')) ? [hh, 0] : null;
    }],
    [`(?<p1>${PODW})\\s+(?<h>\\d{1,2}|(?:${NUMW})(?![${W}]))`, (g) => (/^(?:एक|एका|ek|one)$/.test(g.h ?? '') ? null : [numOf(g.h), 0])],
  ];
  for (const [body, fn] of T) {
    const hit = first(R(body), w.low);
    if (!hit) continue;
    const hm = fn(hit.g);
    if (!hm) continue;
    let [hh, mm] = hm;
    if (!(hh >= 0 && hh <= 23 && mm >= 0 && mm <= 59)) continue;
    const mk = (hit.g.mk ?? '').replace(/[\s.]/g, '');
    let part = podOf(hit.g.p1) ?? podOf(hit.g.p2);
    if (!part) {
      const ph = first(R(PODW), w.low.slice(0, hit.start) + ' '.repeat(hit.end - hit.start) + w.low.slice(hit.end));
      if (ph) { part = podOf(w.low.slice(ph.start, ph.end)); cut(w, ph.start, ph.end); }
    }
    if (/^am$/.test(mk)) hh = hh % 12;
    else if (/^pm$/.test(mk)) hh = (hh % 12) + 12;
    else if (hh <= 12) {
      if (part === 'morning') hh = hh === 12 ? 12 : hh;
      else if (part === 'afternoon') hh = hh === 12 ? 12 : hh <= 6 ? hh + 12 : hh;
      else if (part === 'evening') hh = hh === 12 ? 12 : hh + 12;
      else if (part === 'night') hh = hh === 12 ? 0 : hh <= 4 ? hh : hh + 12;
      else if (hh >= 1 && hh <= 6) hh += 12;
    }
    time = `${pad(hh)}:${pad(mm)}`;
    dayPart = part;
    cut(w, hit.start, hit.end);
    const tail = first(R(`^\\s*(?:(?:ते|से|to|till|until|-)\\s*(?:${HOURX})(?:\\s*(?:${MARK})|${AT_END})?|के\\s+बाद|नंतर|च्या\\s+नंतर|onwards)`), w.low.slice(hit.end));
    if (tail) cut(w, hit.end, hit.end + tail.end);
    break;
  }
  if (!time) {
    const ph = first(R(PODW), w.low);
    if (ph) { dayPart = podOf(w.low.slice(ph.start, ph.end)); cut(w, ph.start, ph.end); }
  }
  if (time) found.add('time');

  // ---- Person ----
  let person: string | null = null, assignee = false, personCut: [number, number] | null = null;
  const setPerson = (p: string, asg: boolean, range?: [number, number]) => {
    const v = clean(p);
    if (!v || STOP.has(v.toLowerCase()) || PRONOUN.test(n(v)) || v.length > 60) return false;
    person = v; assignee = asg; personCut = range ?? null;
    return true;
  };
  const S = (a: number, b: number) => w.s.slice(a, b);
  // English: assign to X, ask X to, tell X to, with X, call X, meet X
  for (const hit of scan(R('(?<v>assign(?:\\s+it)?\\s+to|give\\s+(?:it\\s+|this\\s+)?to|ask|tell|with|call|phone|ring|meet|remind)\\s+(?:(?:mr|mrs|ms|dr|shri|smt|shrimati)\\.?\\s+)?(?:the\\s+)?', true), w.low)) {
    const v = w.low.slice(hit.start, hit.end).split(/\s+/)[0];
    const end = wordsAfter(w, hit.end, 3);
    if (end <= hit.end) continue;
    const toFollows = /^\s+to\s/u.test(w.low.slice(end, end + 4));
    const asg = /^(?:assign|give)/.test(v) || (/^(?:ask|tell)$/.test(v) && toFollows);
    if (setPerson(S(hit.end, end), asg, asg ? [hit.start, toFollows ? end + 3 : end] : undefined)) break;
  }
  // Marathi / Hindi: "X यांना", "X सोबत", "शर्मा जी के साथ"
  if (!person) {
    const sep = first(R('(?<w>यांना|यांच्याशी|यांच्यासोबत|यांच्या\\s+सोबत|यांच्याबरोबर|यांच्या\\s+बरोबर|यांची\\s+भेट|यांच्याकडे|सोबत|बरोबर|जी\\s+के\\s+साथ|के\\s+साथ|के\\s+संग|जी\\s+से|जी\\s+को|yanna|yana|yaanna|sobat|barobar|ke\\s+saath|ke\\s+sath|ji\\s+se)'), w.low);
    if (sep) {
      const a = wordsBefore(w, sep.start, 3, { person: true });
      if (a < sep.start) {
        const sw = w.low.slice(sep.start, sep.end);
        const hon = /^जी/.test(sw) ? ' जी' : /^ji/.test(sw) ? ' ji' : '';
        const asg = /कडे/.test(sw) && /^\s*(?:सोपव|द्या|दे)/u.test(w.low.slice(sep.end));
        setPerson(clean(S(a, sep.start)) + hon, asg);
      }
    }
  }
  // Attached endings: पाटील साहेबांना, तहसीलदारांशी, जिल्हाधिकाऱ्यांसोबत
  if (!person) {
    for (const at of scan(R('(?<stem>[\\p{L}\\p{M}]+?)(?<end>ांना|ांशी|ांसोबत|ांबरोबर|ांच्याशी|ांच्यासोबत|ांकडे|ांची(?=\\s+(?:भेट|मुलाखत))|(?<=[ईीऊूेो])(?:ंना|ंशी|ंसोबत|ंबरोबर|ंच्याशी|ंच्यासोबत|ंकडे|ंची(?=\\s+(?:भेट|मुलाखत))))'), w.low)) {
      const stemLow = at.g.stem ?? '';
      if (stemLow.length < 2 || PRONOUN.test(stemLow) || GROUP.test(stemLow)) continue;
      const a = wordsBefore(w, at.start, 2, { person: true });
      const raw = S(at.start, at.start + stemLow.length);
      const stem = ROLE_STEMS[stemLow] ?? (/्य$/.test(stemLow) ? raw.replace(/्य$/, 'ी').replace(/ऱी$/, 'री') : raw);
      const after = w.low.slice(at.end);
      const tell = /ना$/.test(at.g.end ?? '') && /^\s*(?:सांग|सोपव)/u.test(after);
      const asg = tell || (/कडे/.test(at.g.end ?? '') && /^\s*(?:सोपव|द्या|दे)/u.test(after));
      const vEnd = at.end + (tell ? (after.match(/^\s*[^\s,.]*/u)?.[0].length ?? 0) : 0);
      if (setPerson((a < at.start ? S(a, at.start) : '') + stem, asg, tell ? [a, vEnd] : undefined)) break;
    }
  }
  // रमेशला सांगा, कलेक्टरला फोन करा, रमेश को बोलो, Ramesh la sanga
  if (!person) {
    const la = first(R('(?<nm>[\\p{L}\\p{M}]+?)(?:ला|ना)\\s+(?<v>सांग|फोन|कॉल|कळव|निरोप|विचार|मेसेज|सोपव)|(?<nm2>[\\p{L}\\p{M}]+)\\s+(?:जी\\s+)?(?:को|ko|la|ला)\\s+(?<v2>बोल|कह|बता|फोन|कॉल|याद|सौंप|सांग|कळव|सोपव|bol|kah|bata|phone|call|sang)', true), w.low);
    const nmLow = la ? la.g.nm ?? la.g.nm2 ?? '' : '';
    if (la && nmLow.length >= 2 && !STOP.has(nmLow) && !KIND_ANY.test(nmLow) && !PRONOUN.test(nmLow)) {
      const a = wordsBefore(w, la.start, 1, { person: true });
      const v = la.g.v ?? la.g.v2 ?? '';
      const asg = /^(?:सांग|सोपव|बोल|कह|सौंप|bol|kah|sang)/.test(v);
      const vEnd = la.end + (w.low.slice(la.end).match(/^[^\s,.]*/)?.[0].length ?? 0);
      const role = roleBase(nmLow);
      setPerson((a < la.start ? S(a, la.start) : '') + (role ?? S(la.start, la.start + nmLow.length)), asg, asg ? [a, vEnd] : undefined);
    }
  }
  // Hindi "कलेक्टर से मिलना", in English letters "collector se milna"
  if (!person) {
    const se = first(R('(?:से|se)\\s+(?=मिल|बात|मुलाकात|मीटिंग|बैठक|milna|milne|baat|meeting)', true), w.low);
    if (se) { const a = wordsBefore(w, se.start, 2, { person: true }); if (a < se.start) setPerson(S(a, se.start), false); }
  }
  if (person) found.add('person');
  const pc = personCut as [number, number] | null;
  if (pc) cut(w, pc[0], Math.min(pc[1], w.low.length));

  // ---- Place ----
  let place: string | null = null, placeCut: [number, number] | null = null;
  // "X येथे", "X मध्ये", "X ठिकाणी", "X yethe/madhye"
  let ph = first(R('(?<mk>येथे|इथे|येथील|ठिकाणी|मध्ये|yethe|ithe|madhye|madhe)'), w.low);
  if (ph) {
    const a = wordsBefore(w, ph.start, 3);
    if (a < ph.start) { place = clean(S(a, ph.start)); placeCut = [a, ph.end]; }
  }
  // कार्यालयात, शाळेत, हॉलमध्ये, with up to two words before: तहसील कार्यालयात
  if (!place && (ph = first(R(`(?<f>${PLACE_FORMS})`), w.low))) {
    const home = placeBase(w.low.slice(ph.start, ph.end)) === 'घरी';
    const a = wordsBefore(w, ph.start, 2, { allowPostpos: home, genitive: true });
    const before = a < ph.start ? S(a, ph.start) : '';
    place = clean(`${before}${before && !/\s$/.test(before) ? ' ' : ''}${placeBase(w.low.slice(ph.start, ph.end))}`);
    placeCut = [a, ph.end];
  }
  // Hindi: "तहसील कार्यालय में", "शर्मा जी के घर", "चौक पर", "X mein"
  if (!place && (ph = first(R('(?<mk>में|mein|के\\s+यहां|के\\s+घर)'), w.low))) {
    const a = wordsBefore(w, ph.start, 3);
    if (a < ph.start) {
      const home = /घर|यहा/.test(w.low.slice(ph.start, ph.end));
      place = clean(S(a, ph.start) + (home ? ` ${S(ph.start, ph.end)}` : ''));
      placeCut = [a, ph.end];
    }
  }
  if (!place && (ph = first(R(`(?<hp>${HI_PLACE})\\s+पर`), w.low))) {
    const a = wordsBefore(w, ph.start, 2);
    place = clean(S(a, ph.start + (ph.g.hp ?? '').length));
    placeCut = [a, ph.end];
  }
  // English: "at the Collector office", "in Shivaji hall", "venue: town hall"
  if (!place) {
    for (const hit of scan(R('(?:at|in|venue\\s*:?)\\s+(?:the\\s+)?', true), w.low)) {
      const end = wordsAfter(w, hit.end, 4);
      if (end > hit.end) { place = clean(S(hit.end, end)); placeCut = [hit.start, end]; break; }
    }
  }
  const pp = person as string | null;
  if (place && pp && (place === pp || pp.includes(place))) { place = null; placeCut = null; }
  if (place) found.add('place');

  // ---- Title ----
  const fallback: VoiceItemKind = opts.kind === 'event' ? 'event' : opts.kind === 'meeting' ? 'meeting' : 'task';
  const finalKind: VoiceItemKind = kind ?? fallback;
  const pcut = placeCut as [number, number] | null;
  if (pcut && finalKind !== 'task') cut(w, pcut[0], pcut[1]);
  const title = makeTitle(w);
  if (title) found.add('title');
  if (finalKind === 'meeting') eventType = 'meeting';

  const out: VoiceParse = {
    kind: finalKind, eventType, title, date, dateApprox, time, dayPart, place, person, assignee, priority,
    found: [], missing: [], text: s,
  };
  return withLists(out, found);
}

const ALL_FIELDS: VoiceField[] = ['kind', 'title', 'date', 'time', 'place', 'person', 'priority'];
function withLists(p: VoiceParse, found: Set<VoiceField>): VoiceParse {
  p.found = ALL_FIELDS.filter((f) => found.has(f));
  p.missing = ALL_FIELDS.filter((f) => !found.has(f));
  return p;
}

// Marathi "करायचा आहे" → "करणे": the title reads like a to-do, not like a sentence.
const VERB_FIX: Record<string, string> = { 'घ्य': 'घेणे', 'द्य': 'देणे', 'ज': 'जाणे', 'य': 'येणे', 'लिह': 'लिहिणे', 'कर': 'करणे', 'ने': 'नेणे', 'खा': 'खाणे', 'प्य': 'पिणे' };
const LEAD = /^(?:(?:please|pls|kindly|कृपया|i\s+have\s+to|i\s+need\s+to|we\s+need\s+to|need\s+to|have\s+to|we\s+have\s+to|remind\s+me\s+to|remind\s+me\s+about|remind\s+me\s+of|remind\s+me|remind\s+to|reminder\s+to|reminder\s+for|reminder|set\s+a\s+reminder\s+(?:to|for)|add\s+(?:a\s+|an\s+)?(?:new\s+)?(?:task|reminder|event|meeting)\s*(?:to|for|:)?|create\s+(?:a\s+|an\s+)?(?:task|event|meeting)\s*(?:to|for|:)?|schedule\s+(?:a\s+|an\s+)?|book\s+(?:a\s+)?|मला|मुझे|हमें|and|to|at|on|for|the|of|by|ला|ना|को|की|के|का|ची|चा|चे|च्या|व|आणि|और|रोजी)\s+|[,.;:!?'"-]+\s*)+/iu;
const TRAIL = /(?:\s+(?:please|pls|kindly|कृपया|आहे|आहेत|हे|है|हैं|hai|hain|aahe|ahe|ahet|आहे\s+ना|बरं|ठेवा|ठेव|नोंद\s+करा|नोंद\s+कर|लिहून\s+ठेवा|याद\s+दिला(?:ना|ओ|एं|ना\s+है|\s+देना)?|आठवण\s+करून\s+(?:द्या|दे|देणे|ठेवा)|ची\s+आठवण|आठवण\s+ठेवा|आठवण|याद\s+रखना|रखें|रखना|ला|ना|को|की|के|का|ची|चा|चे|च्या|and|to|at|on|for|the|of|by|in|रोजी|वाजता|बजे|from|this|that)|[\s,.;:!?'"-]+)+$/iu;
function makeTitle(w: Work): string {
  const cuts = [...w.cuts].sort((a, b) => a[0] - b[0]);
  let out = '', at = 0;
  for (const [a, b] of cuts) { if (a > at) out += w.s.slice(at, a); out += ' \uE000 '; at = Math.max(at, b); }
  out += w.s.slice(at);
  let t = out.replace(/\uE000\s*(?:तक|पर्यंत|पासून|पूर्वी|के\s+पहले|से\s+पहले|रोजी)(?![\p{L}\p{M}])/gu, '\uE000')
    .replace(/\uE000\s*(?:है|आहे|hai|ahe)\s*[,:.!]/gu, '\uE000')
    .replace(/\uE000/g, ' ').replace(/\s+/g, ' ').trim();
  // Command words around the thing itself
  t = t.replace(/^(?:मला\s+)?आठवण\s+करून\s+(?:द्या|दे)[\s,:]+(?:की\s+)?/u, '').replace(/^(?:मुझे\s+)?याद\s+दिला(?:ना|ओ|एं|\s+देना)\s+(?:कि\s+)?/u, '');
  t = t.replace(/\s*(?:अशी|असे)?\s*(?:आठवण\s+करून\s+(?:द्या|दे|देणे)|आठवण\s+ठेवा|नोंद\s+करा|याद\s+दिला(?:ना|ओ|एं|\s+देना)(?:\s+है)?)\s*$/u, '');
  for (let i = 0; i < 3; i++) { t = t.replace(LEAD, '').replace(TRAIL, ''); }
  // Verb endings
  t = t.replace(/([\p{L}\p{M}]+?)ायच(?:ा|ी|े|ं)(?:\s+(?:आहे|आहेत|होते|होता|होती))?(?=$|[\s,.])/gu, (_m, st: string) => VERB_FIX[st] ?? `${st}णे`);
  t = t.replace(/(\S+(?:ना|नी|ने))\s+(?:है|हैं|था|थी)(?=$|[\s,.])/gu, '$1');
  for (let i = 0; i < 2; i++) { t = t.replace(LEAD, '').replace(TRAIL, ''); }
  t = t.replace(/\s+([,.])/g, '$1').replace(/\s+/g, ' ').trim();
  if (/^[a-z]/.test(t) && !/[\u0900-\u097F]/.test(t)) t = t[0].toUpperCase() + t.slice(1);
  return t.slice(0, 200);
}

// ---------- Cleaning an answer from the server (Improve with AI) ----------
const KINDS: VoiceItemKind[] = ['task', 'event', 'meeting'];
const PARTS: DayPart[] = ['morning', 'afternoon', 'evening', 'night'];
const txt = (v: unknown, max: number) => (typeof v === 'string' || typeof v === 'number' ? String(v).replace(/[—–]/g, '-').replace(/\s+/g, ' ').trim().slice(0, max) : '');
/** Takes any object (from the AI or elsewhere) and returns a safe VoiceParse: unknown values become null, dates and times are checked. */
export function normalizeParse(raw: unknown, text: string, fallbackKind: VoiceItemKind = 'task'): VoiceParse {
  const r = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const found = new Set<VoiceField>();
  const kindRaw = txt(r.kind, 20).toLowerCase();
  const kind = (KINDS as string[]).includes(kindRaw) ? (kindRaw as VoiceItemKind) : fallbackKind;
  if ((KINDS as string[]).includes(kindRaw)) found.add('kind');
  const et = txt(r.eventType ?? r.event_type, 20).toLowerCase();
  let eventType: EventType = (EVENT_TYPES as readonly string[]).includes(et) ? (et as EventType) : 'program';
  if (kind === 'meeting') eventType = 'meeting';
  const title = txt(r.title, 200);
  if (title) found.add('title');
  const d = txt(r.date, 10);
  const date = /^\d{4}-\d{2}-\d{2}$/.test(d) && validDay(...ymd(d)) && d >= '2020-01-01' && d <= '2100-12-31' ? d : null;
  if (date) found.add('date');
  const tm = txt(r.time, 5);
  const time = /^([01]\d|2[0-3]):[0-5]\d$/.test(tm) ? tm : null;
  if (time) found.add('time');
  const dp = txt(r.dayPart ?? r.day_part, 12).toLowerCase();
  const place = txt(r.place, 120) || null;
  if (place) found.add('place');
  const person = txt(r.person, 80) || null;
  if (person) found.add('person');
  const pr = txt(r.priority, 10).toLowerCase();
  const priority = pr === 'urgent' || pr === 'high' ? pr : null;
  if (priority) found.add('priority');
  return withLists({
    kind, eventType, title, date, dateApprox: false, time, dayPart: (PARTS as string[]).includes(dp) ? (dp as DayPart) : null,
    place, person, assignee: r.assignee === true, priority, found: [], missing: [], text: txt(text, 600),
  }, found);
}

// ---------- Matching a spoken name to a team member ----------
const DEV_MAP: Record<string, string> = {
  'क': 'k', 'ख': 'k', 'ग': 'g', 'घ': 'g', 'ङ': 'n', 'च': 'c', 'छ': 'c', 'ज': 'j', 'झ': 'j', 'ञ': 'n', 'ट': 't', 'ठ': 't', 'ड': 'd', 'ढ': 'd', 'ण': 'n',
  'त': 't', 'थ': 't', 'द': 'd', 'ध': 'd', 'न': 'n', 'प': 'p', 'फ': 'p', 'ब': 'b', 'भ': 'b', 'म': 'm', 'य': 'y', 'र': 'r', 'ल': 'l', 'ळ': 'l', 'व': 'v',
  'श': 's', 'ष': 's', 'स': 's', 'ह': '', 'ं': 'n', 'ः': '',
};
const HONOR = /^(?:saheb|sahab|sir|ji|jee|tai|bhau|dada|rao|shri|shree|smt|mr|mrs|ms|dr|sau|kumar|madam|mam|bai|anna|appa|nana|sheth|seth)$/;
/** A rough sound key: the consonants of a name, the same for "रमेश पाटील" and "Ramesh Patil". */
export function nameKey(word: string): string {
  let x = n(String(word)).toLowerCase();
  x = x.replace(/(?:यांना|यांच्याशी|यांच्यासोबत|यांच्या|ांना|ांशी|ांसोबत|ाला|ला|ना|शी|ची|चा|चे|जी)$/u, '');
  if (/[\u0900-\u097F]/.test(x)) {
    x = x.replace(/क्ष/g, 'ks').replace(/ज्ञ/g, 'gy');
    x = [...x].map((ch) => DEV_MAP[ch] ?? (/[a-z]/.test(ch) ? ch : '')).join('');
  } else {
    x = x.replace(/[^a-z]/g, '').replace(/chh|ch/g, 'c').replace(/sh/g, 's').replace(/kh/g, 'k').replace(/gh/g, 'g').replace(/th/g, 't').replace(/dh/g, 'd')
      .replace(/ph|f/g, 'p').replace(/bh/g, 'b').replace(/jh/g, 'j').replace(/w/g, 'v').replace(/z/g, 'j').replace(/q/g, 'k').replace(/x/g, 'ks').replace(/ck/g, 'k')
      .replace(/[aeiouh]/g, '');
  }
  return x.replace(/(.)\1+/g, '$1');
}
const keysOf = (name: string) => name.split(/[\s.,]+/).filter((p) => p && !HONOR.test(p.toLowerCase()) && !/^(?:साहेब|सर|जी|ताई|भाऊ|दादा|राव|श्री|सौ|डॉ|मॅडम|मैडम|बाई|अण्णा|सेठ|शेठ)$/u.test(n(p))).map(nameKey).filter((k) => k.length >= 2);
/** The team member whose name sounds like the person said, or null when none or more than one fit. */
export function matchMember<T>(person: string | null | undefined, members: T[], nameOf: (m: T) => string): T | null {
  if (!person) return null;
  const want = keysOf(person);
  if (!want.length) return null;
  let best: T | null = null, bestScore = 0, tie = false;
  for (const m of members) {
    const have = keysOf(nameOf(m));
    const score = want.filter((k) => have.includes(k)).length;
    if (!score) continue;
    const full = score === want.length ? 1 : 0;
    const sc = score * 2 + full;
    if (sc > bestScore) { best = m; bestScore = sc; tie = false; } else if (sc === bestScore) tie = true;
  }
  return tie ? null : best;
}
