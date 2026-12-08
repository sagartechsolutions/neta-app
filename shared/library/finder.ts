// The scheme finder: from what a person types ("गावात काँक्रीट रस्ता", "open gym", "widow pension") to the funds and
// schemes the work or the help can come under. Rules and data only: no AI, works offline. (Owned by the scheme finder feature.)
//
// How it works, in short:
//  1. The words are cleaned (spelling variants of Devanagari and of Marathi / Hindi typed in English letters are brought to one form).
//  2. Word endings are peeled off ("रस्त्याचे", "रस्त्यासाठी", "raste", "roads" all become the word for road).
//  3. The words are matched against the keyword lists of the work types (whole phrases first, rarer words count more).
//  4. Hints for village / city and for the kind of locality are read from the same words.
//  5. Funds that allow the understood work are ranked: own fund first, then local and district routes, then large programmes.
import { T, type AreaType, type Community, type FundScheme, type L3, type Lang, type Level, type WorkType } from './types';
import { SCHEMES, type Scheme } from './citizenSchemes';
import { FUND_SCHEMES } from './fundSchemes';
import { WORK_TYPES, WORK_TYPE } from './workTypes';

export type FinderInput = {
  text: string;
  /** The office's level, so its own fund comes first. */
  level?: Level;
  area?: AreaType;
  community?: Community;
  lang?: Lang;
  /** True when the person chose "village and city both": the place is then not guessed from the words or the office level. */
  anyArea?: boolean;
  /** Work types the person picked by hand (ids). They are always part of the answer. */
  works?: string[];
  /** Work types the person removed from the answer (ids). */
  skip?: string[];
};
export type FundHit = {
  fund: FundScheme;
  score: number;
  /** The kinds of work that matched, among those this fund allows. */
  works: WorkType[];
  /** Why it fits, in plain words. */
  reasons: L3[];
  /** True when it is this office's own fund. */
  own: boolean;
  /** When the fund belongs to another position: whose recommendation starts it. */
  via?: Level;
  /** Set when the fund is only for some localities and the person has not chosen one. */
  onlyFor?: Community[];
  /** True when the person typed the name of this fund. */
  named?: boolean;
};
export type CitizenHit = { scheme: Scheme; score: number };
export type FinderResult = {
  /** Kinds of work understood from the text, best first. */
  works: WorkType[];
  funds: FundHit[];
  /** Schemes for a person or family (pension, house, medical help...). */
  citizen: CitizenHit[];
  /** True when the words were not recognised and the general routes for this office are shown instead. */
  general: boolean;
  /** True when kinds of work were understood but no fund in the list allows them for this place and locality: `general` is then set too. */
  noMatch?: boolean;
  /** What was read from the words themselves (only when the person did not choose it). */
  detected?: { area?: AreaType; community?: Community };
  /** The place and locality the answer was made for: chosen by the person, else read from the words, else from the office level. */
  used?: { area?: AreaType; community?: Community };
};

/** The lists to search. Leave out to use the lists that ship with the app; pass the merged lists (see src/lib/library.ts) to include what the admin added. */
export type FinderData = { funds?: FundScheme[]; schemes?: Scheme[] };

// ---------------------------------------------------------------------------------------------------------------------
// 1. Cleaning the words
// ---------------------------------------------------------------------------------------------------------------------

const DEV = /[\u0900-\u097f]/;
const NASAL = /[ङञणनम]्(?=[कखगघचछजझटठडढतथदधपफबभशषस])/g;

/** One spelling for the many ways the same word is typed. Returns lower-case words separated by single spaces. */
function clean(raw: string): string {
  let s = String(raw ?? '').normalize('NFC').toLowerCase();
  s = s.replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x966));
  s = s.replace(/[\u200b-\u200d\u2060\ufeff\u00ad]/g, '');                       // joiners that do not change the word
  s = s.replace(/ऱ/g, 'र').replace(/ऴ/g, 'ळ').replace(/ऩ/g, 'न').replace(/\u093c/g, ''); // nukta forms: ड़ → ड, ज़ → ज, ऱ्य → र्य
  s = s.replace(/ँ/g, 'ं').replace(/ॲ|अॅ|ऍ/g, 'ए');
  s = s.replace(/ृ/g, '्रु').replace(/ऋ/g, 'रु');                                 // गृह = ग्रुह
  s = s.replace(NASAL, 'ं');                                                     // सिमेन्ट = सिमेंट, पम्प = पंप
  s = s.replace(/ी/g, 'ि').replace(/ू/g, 'ु').replace(/ई/g, 'इ').replace(/ऊ/g, 'उ'); // long and short i / u are mixed up all the time
  s = s.replace(/ष/g, 'श').replace(/ंं+/g, 'ं');
  s = s.replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ');
  // "१५वा", "CCTVकॅमेरा": split where the script changes
  s = s.replace(/([a-z])(?=[\u0900-\u097f0-9])|([0-9])(?=[\u0900-\u097fa-z])|([\u0900-\u097f])(?=[a-z0-9])/g, '$& ');
  return s.trim();
}

/** Marathi / Hindi typed in English letters: "paani" = "pani", "viheer" = "vihir", "wadi" = "vadi". */
function roman(t: string): string {
  let s = t.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  s = s.replace(/w/g, 'v').replace(/ee/g, 'i').replace(/oo/g, 'u').replace(/ph/g, 'f').replace(/ck/g, 'k');
  s = s.replace(/([aeiou])\1+/g, '$1').replace(/([a-z])\1{2,}/g, '$1$1');
  return s;
}
/** "galli" = "gali", "gutter" = "guter". Not done for a few English words that would then read as a Hindi word. */
const single = (t: string) => t.replace(/([a-z])\1/g, '$1');
const NO_SINGLE = new Set(['hall', 'vell', 'vall']);

function words(raw: string): string[] {
  const s = clean(raw);
  if (!s) return [];
  return s.split(' ').map((t) => (DEV.test(t) ? t.replace(/्$/, '') : roman(t))).filter(Boolean);
}

// Word endings that are peeled off a Devanagari word (already in cleaned spelling: ी is ि, ू is ु).
const DEV_LOC_ENDS = ['जवळिल', 'जवळ', 'समोरिल', 'समोर', 'शेजारि', 'लगत', 'पर्यंत', 'पासुन', 'कडिल', 'कडुन', 'कडे', 'खालि', 'वरिल', 'वरुन', 'वर'];
const DEV_ENDS = [...DEV_LOC_ENDS, 'करिता', 'साठि', 'मध्ये', 'मधिल', 'मधुन', 'मधे', 'बाबत', 'विशयि', 'तिल', 'तुन', 'तले', 'तला', 'तलि',
  'च्या', 'चा', 'चि', 'चे', 'ला', 'ना', 'ने', 'नि', 'शि', 'हुन', 'हि', 'त', 'च'].sort((a, b) => b.length - a.length);
const ROM_LOC_ENDS = ['javal', 'samor', 'paryant', 'pasun', 'kadun', 'kade', 'varil', 'var'];
const ROM_ENDS = [...ROM_LOC_ENDS, 'sathi', 'karita', 'madhye', 'madhe', 'madhil', 'madhun', 'babat', 'til', 'tun', 'chya', 'cha', 'chi', 'che', 'la', 'na', 'ne', 'ni', 'shi', 'hun', 'es', 't', 's']
  .sort((a, b) => b.length - a.length);
const LOC_ENDS = new Set([...DEV_LOC_ENDS, ...ROM_LOC_ENDS]);
const PUR_ENDS = new Set(['साठि', 'करिता', 'sathi', 'karita']);

type QTok = {
  s: string; dev: boolean; num: boolean;
  /** The word itself and the word with endings peeled off. */
  bases: string[];
  /** True when the word only says where and the mark comes after it ("शाळेजवळ", "पुलावर", "school ke paas"): it counts for less. */
  loc: boolean;
  /** The same when the mark comes before it ("near the school", "on the road"). */
  locB?: boolean;
  /** True when the word says for whom or what the work is ("शाळेसाठी", "PHC के लिए"): the work itself is the other word. */
  pur?: boolean;
  /** The same when the mark comes before it ("for the school"). */
  purB?: boolean;
  /** True when the word is a place hint ("nagar", "gav"): it is never read as a typing mistake of a work word. */
  nf?: boolean;
  /** True when "and" comes right before the word ("पेन्शन आणि आयुष्मान कार्ड"): a second need may start here. */
  and?: boolean;
  /** True when "to go" comes right after the word ("शाळेत जायला", "शाळेत जाणाऱ्या मुली"): the place is where someone goes, not a work. */
  go?: boolean;
};

function makeTok(s: string): QTok {
  const dev = DEV.test(s);
  const num = /^\d+$/.test(s);
  const bases = new Set<string>([s]);
  let loc = false, pur = false;
  if (!num) {
    const ends = dev ? DEV_ENDS : ROM_ENDS;
    const min = dev ? 2 : 3;
    let layer = [s];
    for (let depth = 0; depth < 2; depth++) {
      const next: string[] = [];
      for (const w of layer) for (const e of ends) {
        if (w.length - e.length >= min && w.endsWith(e)) {
          const b = w.slice(0, -e.length);
          if (LOC_ENDS.has(e)) loc = true;
          if (depth === 0 && PUR_ENDS.has(e)) pur = true;
          if (!bases.has(b)) { bases.add(b); next.push(b); }
        }
      }
      layer = next;
    }
    if (!dev) for (const b of [...bases]) { const c = single(b); if (c !== b) bases.add(c); }
  }
  return { s, dev, num, bases: [...bases], loc, pur };
}

// Words that carry no meaning for the search: "करायचा आहे", "पाहिजे", "chahiye", "want", "need", "for our village"...
const STOP = new Set(words(`
आहे आहेत होते होता होती नाही नाहीत करायचा करायची करायचे करायचं करायला करायचाय करायचंय करावा करावी करावे करावं करणे करणेबाबत करून कर करा करावयाचे करावयाचा करावयाची करता करिता
बांधायचा बांधायची बांधायचे बांधायचं बांधणे बांधून बांधावा बांधावी बांधावे बांधकाम बांधकामाचे बांधकामासाठी बांधकामाला बनवायचा बनवायची बनवायचे बनवणे बसवायचे बसवायचा बसवायची बसवणे बसवावे बसवा
टाकायचे टाकायचा टाकायची टाकणे उभारणे उभारायचे उभारायचा उभारायची पाहिजे पाहिजेत हवा हवी हवे हवं हवंय हवाय हवीय हवेत द्या द्यावा द्यावी द्यावे द्यायचा द्यायचे द्यायची
मिळावा मिळावी मिळावे मिळेल मिळणे मिळवायचा मिळवून मिळणेबाबत मंजूर मंजुरी काम कामे कामाचे कामाची कामाचा कामासाठी कामाला कामांची कामांसाठी कामाबाबत
काय कसे कशी कसा कुठे कुठल्या कोणत्या कोणती कोणता कोणते कुठून योजनेतून योजनेत निधीतून होईल होऊ शकते शकतो शकेल येईल येते येतो येत
आमच्या आमचे आमची आमचा आपल्या आपले माझ्या माझे माझी माझा या ही हे हा तो ती ते त्या एक दोन नवीन नवा नवी नवे आणि व किंवा पण तसेच
साठी मध्ये मधे वर खाली च्या चा ची चे ला ना श्री साहेब कृपया विनंती बाबत संदर्भात येथे इथे तिथे येथील मोठा मोठी मोठे छोटा छोटी लहान जुना जुनी जुने खराब
झाला झाली झाले झालेला झालेली आणायचा आणायची लावायचे लावायचा लावायची लावणे घ्यायचे घ्यायचा घ्यायची करणार होणार असलेल्या असलेला असलेली असून खूप फार
दुरुस्ती दुरुस्तीचे दुरुस्तीसाठी दुरुस्तीची दुरुस्त दुरुस्तीला वा व्या वे वी जाणारा जाणारी जाणारे जाणाऱ्या
है हैं था थी थे नहीं करना करनी करने करवाना कराना करानी करवानी बनाना बनानी बनाने बनवाना बनवानी बनवाने लगाना लगानी लगाने लगवाना लगवानी लगवाने चाहिए चाहिये
होना होनी हो होगा होगी सकता सकती सकते का की के को में से पर लिए लिये हेतु यह वह ये वो इस उस हमारे हमारी हमारा हमें अपने मेरे मेरी मेरा
नया नई नयी नए और तथा कौन कौनसी कौनसा किस कैसे क्या कहाँ कार्य निर्माण मरम्मत जी श्रीमान बड़ा बड़ी छोटा छोटी पुराना पुरानी
दो देना दीजिए दिलाना मिलना मिलेगा मिलेगी मिले स्वीकृत बहुत वाला वाली वाले
a an the of for in at on by with and or our my we i me us is are was be it this that these those there need needs needed want wants wanted
require required requires please kindly get give make making made do doing done build built construct construction constructed constructing new work works
repair repairs repairing repaired how what which who where when can could should would will shall under have has had not no also so if then as about into very some any th
ahe aahe ahet hota hoti nahi karaycha karaychi karayche karaychay karava karavi karave karne karun kara bandhaycha bandhaychi bandhayche bandhne bandhkam
banvaycha banvaychi banvayche banavaycha basvaycha basvayche basvaychi takaycha takayche pahije pahijet hava havi have havay dya dyava dyave milava milave milel
manjur manjuri kam kaam kame kamache kay kase kashi kasa kuthe kuthlya kontya konti konta konte yojnetun yojanetun nidhitun hoil hou shakte shakto yeil
amchya aamchya amche amchi amcha aplya aaplya mazya maze majha mazi ya hi he ha ti te tya ek don navin nava navi nave ani kinva tasech sathi saathi madhe madhye
var khali chya cha chi che la na krupaya vinanti babat ithe tithe motha mothi mothe chota choti lahan juna juni june kharab zala zali zale lavayche lavaycha lavaychi
ghyayche karnar honar khup far durusti durust va vya janara janari lavne lavane lavnyasathi lavnar lavla lavli lavle basavne basavnyasathi
hai hain tha thi nahin karna karni karvana karana banana banani banane banvana banvani lagana lagani lagvana chahiye chahie chaiye chahiya hona honi ho hoga hogi
sakta sakti sakte ka ki ke ko mein se par liye lie hetu yah vah ye vo hamare hamari hamara hame apne mere meri mera naya nayi nai naye aur tatha
kaun kaunsi kaunsa konsi konsa kis kaise kya kahan karya nirman marammat kripya ji bada badi purana purani dena dijiye dilana milna milega milegi mile bahut vala vali vale
`));
/** Small joining words: a "near" word may sit one of these away from its noun ("शाळेच्या जवळ", "school ke paas"). */
const PARTICLE = new Set(words('च्या चा ची चे के की का chya cha chi che ke ki ka the of'));
/** "Near", "in front of", "up to": the word before (or after) only tells where the work is. */
const LOC_AFTER = new Set(words('जवळ जवळील जवळच्या समोर समोरील शेजारी लगत पर्यंत पासून कडे कडून वर वरील पास सामने तक पर नजदीक निकट javal javalil samor shejari lagat paryant pasun kade kadun var varil pas paas samne saamne tak par najdik nazdik'));
const LOC_BEFORE = new Set(words('near opposite behind beside towards upto till to from on at in along inside outside'));
/** "To go": "शाळेत जायला सायकल" is a bicycle to go to school, not a school work. */
const GO = new Set(words('जायला जाण्यासाठी जाण्याकरिता जाणाऱ्या जाणारे जाणारी जाणारा जाताना जाने jayla janyasathi janarya janare'));
/** "And": two needs in one request are joined by it. */
const AND = new Set(words('आणि व तसेच और तथा एवं and also ani aani tasech aur tatha'));
/** "For": the word after (English) or before (Hindi "के लिए") says for whom the work is. */
const PUR_BEFORE = new Set(words('for'));
const PUR_AFTER = new Set(words('लिए लिये हेतु साठी करिता liye lie hetu sathi saathi karita'));
/** "The road to the farm" is still a farm road: for these words a place mark does not break the phrase. */
const ROAD_TO = new Set(words('शेत शेता शेती खेत शिवार शिवारा shet sheta kheta khet shivar farm field'));
/** "बसचा पास", "एसटी पास": right after these words "पास" is a bus pass, not Hindi "पास" (near). */
const PASS_OF = new Set(words('बस एसटी st रेल्वे'));
const passAfter = (s: string, prev?: string) => s === 'पास' && !!prev && makeTok(prev).bases.some((b) => PASS_OF.has(b));

function analyse(text: string): QTok[] {
  const out: QTok[] = [];
  let locNext = false, purNext = false, andNext = false, sinceLast = 9, prev = '';
  const H = hints();
  for (const s of words(String(text ?? '').slice(0, 600))) {
    const before = prev;
    prev = s;
    if (LOC_BEFORE.has(s)) { locNext = true; continue; }
    if (PUR_BEFORE.has(s)) { purNext = true; continue; }
    if (LOC_AFTER.has(s) && !passAfter(s, before)) { if (out.length && sinceLast === 0) out[out.length - 1].loc = true; locNext = purNext = false; sinceLast = 9; continue; }
    if (PUR_AFTER.has(s)) { if (out.length && sinceLast === 0) out[out.length - 1].pur = true; locNext = purNext = false; sinceLast = 9; continue; }
    if (AND.has(s)) andNext = true;
    if (GO.has(s) && out.length && sinceLast === 0) out[out.length - 1].go = true;
    if (STOP.has(s)) { if (!PARTICLE.has(s)) { sinceLast++; locNext = purNext = false; } continue; }
    const t = makeTok(s);
    if (andNext) t.and = true;
    andNext = false;
    // "road to the farm" is still a farm road
    if (locNext && !t.bases.some((b) => ROAD_TO.has(b))) t.locB = true;
    if (purNext) t.purB = true;
    if (!t.num && H.has(s)) t.nf = true;
    locNext = purNext = false; sinceLast = 0;
    out.push(t);
    if (out.length >= 40) break;
  }
  return out;
}

// ---------------------------------------------------------------------------------------------------------------------
// 2. Word forms: the ways a keyword shows up in a sentence
// ---------------------------------------------------------------------------------------------------------------------

/** Words matched only as they are (their other forms mean something else: "पुरा", "dama", "gaale", "चावला" is "bit"). */
const EXACT = new Set(words('पूर pur dam गाळ pol चावल chawal'));
/** Words where ॉ must stay ("हॉल" is a hall, "हाल" is not). */
const NO_ALT = new Set(words('हॉल'));
const DEV_CONS = /[क-ह]$/;
const ROM_CONS = /[bcdfghjklmnpqrstvxz]$/;

function formsOf(tok: string): string[] {
  if (/^\d+$/.test(tok) || EXACT.has(tok)) return [tok];
  const out = new Set<string>();
  if (DEV.test(tok)) {
    // "वॉर्ड" is also typed "वार्ड", "कॅमेरा" also "केमेरा" / "कैमेरा"
    const variants = new Set([tok]);
    if (!NO_ALT.has(tok) && /ॉ|ऑ|ॅ/.test(tok)) {
      variants.add(tok.replace(/ॉ/g, 'ा').replace(/ऑ/g, 'आ').replace(/ॅ/g, 'े'));
      variants.add(tok.replace(/ॉ/g, 'ा').replace(/ऑ/g, 'आ').replace(/ॅ/g, 'ै'));
    }
    for (const v of variants) {
      out.add(v);
      const last = v[v.length - 1], stem = v.slice(0, -1);
      if (v.length >= 3 && last === 'ा') for (const e of ['े', '्या', '्यां', 'ां', 'ों', 'ो', 'ें', 'ाओं', 'ाएं']) out.add(stem + e);          // रस्ता: रस्ते, रस्त्या-, रस्त्यां-
      else if (v.length >= 3 && last === 'ि') for (const e of ['्या', '्यां', 'िं', 'ियां', 'ियों', 'िया']) out.add(stem + e);               // नाली: नाल्या, नाल्यां-, नालियों
      else if (v.length >= 3 && last === 'े') for (const e of ['ा', '्या', '्यां', 'ां', 'ें', 'ों']) out.add(stem + e);                      // पथदिवे: पथदिवा, पथदिव्यां-
      else if (DEV_CONS.test(v)) for (const e of ['ा', 'ां', 'े', 'ें', 'ि', 'िं', 'ों', 'ो']) out.add(v + e);                               // गटार: गटारा-, गटारी, गटारे; सडक: सडकें, सडकों
    }
    return [...out];
  }
  const variants = new Set([tok]);
  if (!NO_SINGLE.has(tok)) variants.add(single(tok));
  for (const v of variants) {
    out.add(v);
    const n = v.length, last = v[n - 1], stem = v.slice(0, -1);
    if (n >= 4 && last === 'a') for (const e of ['e', 'ya', 'yan', 'o', 'on', 'an']) out.add(stem + e);                                        // rasta: raste, rastya-, raston
    else if (n >= 4 && (last === 'i' || last === 'y')) for (const e of ['i', 'y', 'ya', 'yan', 'iya', 'iyan', 'iyon', 'ie', 'ies']) out.add(stem + e); // nali: nalya, naliyan
    else if (n >= 4 && last === 'e') for (const e of ['a', 'ya', 'yan']) out.add(stem + e);                                                    // pathdive: pathdiva
    else if (n >= 4 && ROM_CONS.test(v)) for (const e of ['a', 'an', 'e', 'i', 'o', 'on', 'en']) out.add(v + e);                               // gatar: gatara-, gatari; sadak: sadakon
    else if (n === 3 && ROM_CONS.test(v)) for (const e of ['a', 'an']) out.add(v + e);                                                         // pul: pula-
  }
  return [...out];
}

/** True when the two words differ by one letter typed wrong, left out, added, or two letters swapped. */
function oneOff(a: string, b: string): boolean {
  const la = a.length, lb = b.length;
  if (Math.abs(la - lb) > 1 || a === b) return a === b;
  let i = 0;
  while (i < la && i < lb && a[i] === b[i]) i++;
  if (la === lb) {
    if (a.slice(i + 1) === b.slice(i + 1)) return true;                                        // one letter wrong
    return i + 1 < la && a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2); // two letters swapped
  }
  return la > lb ? a.slice(i + 1) === b.slice(i) : a.slice(i) === b.slice(i + 1);                 // one letter extra or missing
}

// Common English words that sit one letter away from a keyword and must not be read as a typing mistake of it.
const NO_FUZZY = new Set(words('paper papers later place plant there where their about would could should state start people person money rupees small large right other again after before month years today letter matter order number office district taluka village thing things think thank thanks every never still while being since water waste house horse store stone point print light night might power tower lower table cable below above staff stuff level local total since under until often early clean clear close cover cross doubt entry extra final first focus given going great green group guide happy heavy human ideas issue items known large least leave limit lines lists major maybe means meant needs noted notes offer older other owner party phone photo piece plans price prior proof quick quite ready reply right round rules share short shown sides sorry south north space spend spent stage stand steps still story study style sugar taken taxes terms these those three times title today total touch track trade train treat trust truth twice under union unity until upper urban usage usual value video visit voice votes wages watch whole whose women worth write wrong young youth'));

// ---------------------------------------------------------------------------------------------------------------------
// 3. A list of phrases that can be searched: one for work types, one for hints, one for citizen schemes, one for fund names
// ---------------------------------------------------------------------------------------------------------------------

type Match = { target: number; w: number; idx: number[]; loc?: boolean };
type Entry = { target: number; toks: number[]; mult: number; fixed?: number; from?: number; w: number };

class Lexicon {
  private ids = new Map<string, number>();
  private strs: string[] = [];
  private owners: Set<number>[] = [];
  private ents: Entry[] = [];
  private seen = new Set<string>();
  private starts: number[][] = [];
  private forms = new Map<string, number[]>();
  private near = new Map<string, number[]>();
  private n: number;
  /** When set, a word typed exactly as a keyword spells it ("छतावर", "parivar") is not read as a place mark. */
  private keepEnds: boolean;
  constructor(n: number, keepEnds = false) { this.n = Math.max(n, 2); this.keepEnds = keepEnds; }

  private tok(s: string, target: number): number {
    let id = this.ids.get(s);
    if (id === undefined) { id = this.strs.length; this.ids.set(s, id); this.strs.push(s); this.owners.push(new Set()); }
    this.owners[id].add(target);
    return id;
  }

  /** Adds a keyword or phrase for a target. `mult` makes it count more or less; `fixed` sets its weight outright. */
  add(target: number, phrase: string, mult = 1, fixed?: number): void {
    // the same words are left out as when reading a request ("road to the farm" is kept as "road farm")
    const raw = words(phrase);
    const ws = raw.filter((w, i) => passAfter(w, raw[i - 1]) || (!STOP.has(w) && !LOC_BEFORE.has(w) && !LOC_AFTER.has(w) && !PUR_BEFORE.has(w) && !PUR_AFTER.has(w)));
    if (!ws.length || ws.length > 6) return;
    const key = target + '|' + ws.join(' ');
    if (this.seen.has(key)) return;
    this.seen.add(key);
    const at = this.ents.length;
    this.ents.push({ target, toks: ws.map((w) => this.tok(w, target)), mult, fixed, w: 0 });
    // "street light" is also typed "streetlight", "पथ दिवे" also "पथदिवे"
    if (ws.length >= 2 && ws.length <= 3 && !ws.some((w) => /^\d+$/.test(w)) && ws.every((w) => DEV.test(w) === DEV.test(ws[0]))) {
      const joined = ws.join('');
      const jk = target + '|' + joined;
      if (!this.seen.has(jk)) {
        this.seen.add(jk);
        let id = this.ids.get(joined);
        if (id === undefined) { id = this.strs.length; this.ids.set(joined, id); this.strs.push(joined); this.owners.push(new Set()); }
        this.ents.push({ target, toks: [id], mult, fixed, from: at, w: 0 });
      }
    }
  }

  /** Call once after the last add(). */
  done(): this {
    const idf = this.strs.map((_, i) => 1 + Math.log(this.n / Math.max(1, this.owners[i].size)));
    this.starts = this.strs.map(() => []);
    this.ents.forEach((e, i) => {
      const src = e.from === undefined ? e : this.ents[e.from];
      e.w = e.fixed ?? e.mult * src.toks.reduce((a, t) => a + idf[t], 0);
      this.starts[e.toks[0]].push(i);
    });
    this.strs.forEach((s, id) => {
      for (const f of formsOf(s)) { const a = this.forms.get(f); if (a) a.push(id); else this.forms.set(f, [id]); }
      if (!DEV.test(s) && s.length >= 5 && !/\d/.test(s)) {
        const put = (k: string) => { const a = this.near.get(k); if (a) { if (!a.includes(id)) a.push(id); } else this.near.set(k, [id]); };
        put(s);
        for (let i = 0; i < s.length; i++) put(s.slice(0, i) + s.slice(i + 1));
      }
    });
    return this;
  }

  /** True when the word (in any of its forms) is one of the keywords here. */
  has(word: string): boolean { return makeTok(word).bases.some((b) => this.forms.has(b)); }

  private lookup(t: QTok, fuzzy: boolean): Map<number, number> {
    const hit = new Map<number, number>();
    for (const b of t.bases) { const ids = this.forms.get(b); if (ids) for (const id of ids) hit.set(id, 1); }
    // A typing mistake in a word of five or more English letters
    if (fuzzy && !hit.size && !t.dev && !t.num && !t.nf && t.s.length >= 5 && !NO_FUZZY.has(t.s) && !STOP.has(t.s)) {
      for (const b of t.bases) {
        if (b.length < 5) continue;
        const tryKey = (k: string) => { for (const id of this.near.get(k) ?? []) { const s = this.strs[id]; if (s[0] === b[0] && oneOff(b, s)) hit.set(id, 0.6); } };
        tryKey(b);
        for (let i = 0; i < b.length; i++) tryKey(b.slice(0, i) + b.slice(i + 1));
      }
    }
    return hit;
  }

  /** Every keyword and phrase found in the words. A phrase may have one other word in between ("सिमेंट काँक्रीट रस्ता"). */
  match(q: QTok[]): Match[] {
    const hits = q.map((t) => this.lookup(t, true));
    const out: Match[] = [];
    const LOC = 0.4, PUR = 0.85;
    // A place mark that is part of the keyword itself ("छतावर सोलर") is not a place mark
    const locAt = (k: number, tid: number) => q[k].loc && !(this.keepEnds && this.forms.get(q[k].s)?.includes(tid));
    for (let i = 0; i < q.length; i++) {
      for (const [tid, q0] of hits[i]) {
        for (const ei of this.starts[tid]) {
          const e = this.ents[ei];
          let qual = q0, cur = i, gaps = 0, ok = true;
          const idx = [i];
          for (let p = 1; p < e.toks.length; p++) {
            let found = -1;
            for (let g = 1; g <= 2; g++) {
              const h = hits[cur + g]?.get(e.toks[p]);
              if (h !== undefined) { found = cur + g; qual = Math.min(qual, h); if (g > 1) gaps++; break; }
            }
            if (found < 0) { ok = false; break; }
            idx.push(found); cur = found;
          }
          if (!ok) continue;
          // A place word in the middle of a phrase ("शाळेजवळ शौचालय" is not a school toilet) breaks it.
          const last = idx[idx.length - 1];
          if (idx.some((k, p) => k !== last && locAt(k, e.toks[p]) && !q[k].bases.some((b) => ROAD_TO.has(b)))) continue;
          const loc = locAt(last, e.toks[e.toks.length - 1]) || !!q[i].locB;
          const pur = !!(q[last].pur || q[i].purB);
          out.push({ target: e.target, w: e.w * qual * (gaps ? 0.9 : 1) * (loc ? LOC : 1) * (pur ? PUR : 1), idx, loc });
        }
      }
      // two words typed apart that are one keyword: "पथ दिवे", "vyayam shala"
      const a = q[i], b = q[i + 1];
      if (b && a.dev === b.dev && !a.num && !b.num && !a.loc) {
        const j = makeTok(a.s + b.s);
        const loc = b.loc || !!a.locB;
        const pur = !!(b.pur || a.purB);
        for (const base of j.bases) for (const tid of this.forms.get(base) ?? []) for (const ei of this.starts[tid]) {
          const e = this.ents[ei];
          if (e.toks.length === 1) out.push({ target: e.target, w: e.w * (loc ? LOC : 1) * (pur ? PUR : 1), idx: [i, i + 1], loc });
        }
      }
    }
    return out;
  }
}

/**
 * Adds up what was found for each target. Matches of one target may not use the same word twice, and a match that sits
 * inside a longer phrase of another target counts for little ("पाणी" inside "पाण्याची टाकी", "school" inside "school toilet").
 */
function tally(matches: Match[], n: number, insideOnly?: boolean[], fair?: boolean): number[] {
  const by: Match[][] = Array.from({ length: n }, () => []);
  for (const m of matches) by[m.target].push(m);
  const chosen: Match[] = [];
  for (const list of by) {
    if (!list.length) continue;
    list.sort((a, b) => b.w - a.w || b.idx.length - a.idx.length);
    const used = new Set<number>();
    for (const m of list) {
      if (m.idx.some((i) => used.has(i))) continue;
      m.idx.forEach((i) => used.add(i));
      chosen.push(m);
    }
  }
  const score = new Array<number>(n).fill(0);
  // `insideOnly` (when asked for) marks the targets found only inside a longer phrase of another target
  const free = new Set<number>();
  for (const m of chosen) {
    // `fair` (schemes for a person): not when the target itself has a phrase over the same words ("घरकुल योजना" for every housing scheme)
    const inside = chosen.some((o) => o.target !== m.target && !o.loc && o.idx.length > m.idx.length && m.idx.every((i) => o.idx.includes(i))
      && !(fair && by[m.target].some((x) => o.idx.every((i) => x.idx.includes(i)))));
    score[m.target] += inside ? m.w * 0.25 : m.w;
    if (!inside) free.add(m.target);
  }
  if (insideOnly) for (let i = 0; i < n; i++) insideOnly[i] = score[i] > 0 && !free.has(i);
  return score;
}

// ---------------------------------------------------------------------------------------------------------------------
// 4. The lists
// ---------------------------------------------------------------------------------------------------------------------

/** Everyday words that say little on their own ("घर", "पाणी", "नदी"): they count, but less than a clear work word. */
const WEAK = new Set(words('घर ghar house home पाणी पानी pani water नदी nadi river well street अपघात accident medical यात्रा yatra study'));
const WEAK_FORMS = new Set([...WEAK].flatMap(formsOf));

let workLex: Lexicon | null = null;
function works(): Lexicon {
  if (workLex) return workLex;
  const lx = new Lexicon(WORK_TYPES.length);
  WORK_TYPES.forEach((w, i) => {
    for (const k of w.keywords) {
      const ws = words(k).filter((x) => !STOP.has(x));
      lx.add(i, k, ws.length === 1 && WEAK.has(ws[0]) ? 0.4 : 1);
    }
  });
  return (workLex = lx.done());
}

// Hints: 0 village, 1 city, then the localities.
const HINT_COMM: Community[] = ['sc', 'st', 'vjnt', 'minority', 'obc'];
const HINTS: [number, number, string][] = [
  [0, 2, 'गाव|गावात|खेडे|खेडेगाव|ग्रामपंचायत|ग्राम पंचायत|ग्रामीण|वाडी|पाडा|तांडा|शिवार|सरपंच|ग्रामसभा|गाँव|गांव|देहात|ग्राम|village|gaon|gav|gaav|ganv|gram panchayat|grampanchayat|gp|rural|vadi|pada|tanda|sarpanch|khede|shivar'],
  [0, 1, 'वस्ती|जिल्हा परिषद|पंचायत समिती|शेत|vasti|zp|zilla parishad|panchayat samiti|shet|तालुका'],
  [1, 2, 'शहर|शहरी|नगरपालिका|नगरपरिषद|नगर परिषद|नगरपंचायत|नगर पंचायत|महानगरपालिका|मनपा|महापालिका|वॉर्ड|प्रभाग|नगरसेवक|नगरसेविका|नगर निगम|नगर पालिका|city|town|urban|municipal|municipality|corporation|ward|prabhag|nagar palika|nagarpalika|nagar parishad|nagarparishad|mahanagarpalika|manpa|shahar|shahr|sheher|shehar|nagarsevak|corporator'],
  [1, 2, 'झोपडपट्टी|गलिच्छ वस्ती|मलिन बस्ती|झुग्गी|slum|slums|zopadpatti|jhopadpatti|jhuggi|galichh vasti|malin basti'],
  [1, 1, 'नगर|कॉलनी|सोसायटी|मोहल्ला|चाळ|colony|society|nagar|council|mohalla|chawl'],
  [2, 2, 'दलित|दलित वस्ती|बौद्ध|बौद्ध वस्ती|नवबौद्ध|बौद्ध विहार|बुद्ध विहार|अनुसूचित जाती|अनुसूचित जाति|मागासवर्गीय|मागासवर्गीय वस्ती|आंबेडकर|भीमनगर|मातंग|चर्मकार|हरिजन|sc|dalit|bauddha|baudh|boudh|bauddh|buddha vihar|navbauddha|scheduled caste|ambedkar|bhimnagar|harijan'],
  [3, 2, 'आदिवासी|आदिवासी पाडा|पाडा|अनुसूचित जमाती|अनुसूचित जनजाति|जनजाति|ठक्कर बाप्पा|पेसा|कातकरी|tribal|adivasi|pada|scheduled tribe|thakkar bappa|pesa|janjati|katkari'],
  [3, 1, 'st'],
  [4, 2, 'तांडा|बंजारा|लमाण|भटक्या|भटके|विमुक्त|धनगर वाडा|धनगरवाडा|वसंतराव नाईक|विजाभज|घुमंतू|पारधी|vjnt|tanda|banjara|nomadic|laman|lamani|dhangar vada|dhangarvada|bhatkya|vimukt|vimukta|ghumantu|denotified'],
  [5, 2, 'अल्पसंख्याक|अल्पसंख्यक|अल्पसंख्यांक|मुस्लिम|मुसलमान|कब्रस्तान|कब्रिस्तान|ईदगाह|इदगाह|शादीखाना|उर्दू|मदरसा|मशीद|मस्जिद|ख्रिश्चन|minority|minorities|muslim|kabristan|kabrastan|qabristan|idgah|eidgah|shadikhana|urdu|madrasa|madarsa|masjid|christian|alpsankhyak|alpasankhyak'],
  [5, 1, 'दर्गा|दरगाह|dargah|darga'],
  [6, 2, 'ओबीसी|इतर मागास|इतर मागासवर्ग|अन्य पिछड़ा वर्ग|obc'],
];
let hintLex: Lexicon | null = null;
function hints(): Lexicon {
  if (hintLex) return hintLex;
  const lx = new Lexicon(7);
  for (const [target, weight, list] of HINTS) for (const k of list.split('|')) lx.add(target, k, 1, weight);
  return (hintLex = lx.done());
}

// Words people use when they ask for help for a person. By scheme id (the schemes that ship with the app) and by category
// (so a scheme added later by the admin is still found by "pension", "घरकुल", "loan"...).
const CAT_WORDS: Record<string, string> = {
  farmers: 'शेतकरी|शेतकऱ्यांसाठी योजना|शेती अनुदान|किसान|farmer|farmers|shetkari|kisan|कृषी अनुदान|subsidy for farmers',
  housing: 'घरकुल|घरकुल योजना|आवास योजना|बेघर|पक्के घर|gharkul|awas yojana|avas yojna|housing scheme|house for poor|pakka ghar|घर नाही|मकान नहीं|आवास|beghar|homeless',
  health: 'मोफत उपचार|उपचार|ऑपरेशन|शस्त्रक्रिया|आरोग्य कार्ड|आरोग्य योजना|वैद्यकीय मदत|इलाज|मुफ्त इलाज|free treatment|treatment|operation|surgery|health card|medical help|upchar|ilaj|hospital bill|कॅशलेस उपचार|cashless',
  women: 'महिला योजना|महिलांसाठी योजना|महिला|मुलगी|मुलींसाठी योजना|women scheme|scheme for women|girl child|mahila yojana|महिला योजना|बेटी|लड़की|mulgi|mahila',
  pension: 'पेन्शन|निवृत्तिवेतन|निवृत्ती वेतन|अनुदान योजना|पेंशन|pension|penshan|monthly pension|दरमहा मदत|मासिक मदत',
  insurance: 'विमा|विमा योजना|बीमा|बीमा योजना|insurance|vima|bima',
  students: 'शिष्यवृत्ती|विद्यार्थी|विद्यार्थ्यांसाठी योजना|छात्रवृत्ति|scholarship|student|students|shishyavrutti|chhatravritti|fee concession|फी सवलत|शैक्षणिक मदत',
  business: 'कर्ज|व्यवसायासाठी कर्ज|स्वयंरोजगार|रोजगार|लोन|ऋण|स्वरोजगार|loan|business loan|self employment|karj|rojgar|swayamrojgar|धंद्यासाठी कर्ज|व्यवसाय',
  workers: 'कामगार|कामगार योजना|मजूर|श्रमिक|मजदूर|worker|workers|labour|labourer|kamgar|majdur|majur|shramik',
  disability: 'दिव्यांग योजना|अपंग योजना|विकलांग योजना|divyang yojana|apang yojana|disability scheme|scheme for disabled|दिव्यांगांसाठी योजना|अपंगांसाठी योजना',
  seniors: 'ज्येष्ठ नागरिक|वरिष्ठ नागरिक|senior citizen|jeshtha nagrik|jyeshtha nagrik|बुजुर्ग|buzurg',
  youth: 'युवक|युवा|बेरोजगार|नोकरी|नौकरी|कौशल्य प्रशिक्षण|skill training|yuva|yuvak|berojgar|naukri|unemployed youth',
  documents: 'रेशन|राशन|ration|rashan|reshan|शिधापत्रिका|shidhapatrika',
};
const SCHEME_WORDS: Record<string, string> = {
  pm_kisan: 'पीएम किसान|किसान सन्मान|किसान सम्मान|सन्मान निधी|pm kisan|kisan samman|kisan sanman|शेतकरी सन्मान|सहा हजार|किसान निधी|pmkisan',
  pmfby: 'पीक विमा|पिक विमा|फसल बीमा|crop insurance|pik vima|peek vima|fasal bima|पीक नुकसान|crop loss|pmfby',
  mahadbt_farmer: 'ठिबक|ठिबक सिंचन|तुषार सिंचन|ट्रॅक्टर अनुदान|ट्रॅक्टर|कृषी यंत्र|यंत्र अनुदान|अवजारे|ड्रिप|drip|drip irrigation|sprinkler|tractor subsidy|tractor|farm machinery|thibak|mahadbt farmer|शेततळे अनुदान|कृषी यांत्रिकीकरण|कांदा चाळ अनुदान',
  pmay_g: 'घरकुल|प्रधानमंत्री आवास|पंतप्रधान आवास|पीएम आवास|आवास योजना ग्रामीण|gharkul|pm awas|pradhan mantri awas|pmay|pmay g|घरकुल ग्रामीण|ग्रामीण घरकुल',
  pmay_u: 'घरकुल|प्रधानमंत्री आवास|पंतप्रधान आवास|पीएम आवास|आवास योजना शहरी|gharkul|pm awas|pradhan mantri awas|pmay|pmay u|शहरी घरकुल',
  ramai: 'रमाई|रमाई आवास|रमाई घरकुल|ramai|ramai awas|ramai gharkul|घरकुल|gharkul',
  pmjay: 'आयुष्मान|आयुष्मान भारत|आयुष्मान कार्ड|गोल्डन कार्ड|ayushman|ayushman bharat|ayushman card|golden card|pmjay|पाच लाख उपचार|जन आरोग्य',
  mjpjay: 'महात्मा फुले|महात्मा फुले जन आरोग्य|फुले जन आरोग्य|जीवनदायी|राजीव गांधी जीवनदायी|mahatma phule|phule jan arogya|jeevandayee|jivandayi|mjpjay|जन आरोग्य योजना|मोफत ऑपरेशन|मोफत शस्त्रक्रिया',
  ladki_bahin: 'लाडकी बहीण|लाडकी बहिण|माझी लाडकी बहीण|लाडली बहना|ladki bahin|ladaki bahin|majhi ladki bahin|ladli behna|ladki bahin yojana|लाडक्या बहिणी|महिलांना दरमहा',
  ujjwala: 'उज्ज्वला|उज्वला|गॅस जोडणी|गॅस कनेक्शन|मोफत गॅस|गॅस सिलेंडर|ujjwala|ujwala|gas connection|free gas|lpg|lpg connection|गैस कनेक्शन|रसोई गैस',
  sukanya: 'सुकन्या|सुकन्या समृद्धी|sukanya|sukanya samriddhi|मुलीच्या नावे खाते|मुलीसाठी बचत|बेटी के लिए बचत',
  sgnay: 'संजय गांधी|संजय गांधी निराधार|निराधार|निराधार योजना|निराधार अनुदान|विधवा|विधवा पेन्शन|विधवा पेंशन|विधवा महिला|परित्यक्ता|घटस्फोटित|अनाथ|अपंग पेन्शन|दिव्यांग पेन्शन|sanjay gandhi|sanjay gandhi niradhar|niradhar|widow|widow pension|vidhva|vidhwa|vidhva pension|orphan|destitute|disabled pension|divyang pension|विधवा निवृत्तिवेतन|निराश्रित',
  shravanbal: 'श्रावणबाळ|श्रावण बाळ|वृद्धापकाळ|वृद्धापकाळ पेन्शन|वृद्ध पेन्शन|म्हातारपण पेन्शन|ज्येष्ठ नागरिक पेन्शन|वृद्धावस्था पेंशन|बुजुर्ग पेंशन|shravanbal|shravan bal|old age pension|senior citizen pension|vruddhapkal|vridha pension|ज्येष्ठ नागरिक|म्हातारी|म्हातारे|वृद्ध',
  apy: 'अटल पेन्शन|अटल पेंशन|atal pension|apy',
  pmjjby: 'जीवन ज्योती|जीवन ज्योति|जीवन विमा|जीवन बीमा|jeevan jyoti|jivan jyoti|life insurance|pmjjby|jivan vima|jeevan bima',
  pmsby: 'सुरक्षा विमा|सुरक्षा बीमा|अपघात विमा|दुर्घटना बीमा|suraksha bima|suraksha vima|accident insurance|pmsby|apghat vima',
  post_matric: 'मॅट्रिकोत्तर|मॅट्रिकोत्तर शिष्यवृत्ती|शिष्यवृत्ती|महाडीबीटी शिष्यवृत्ती|कॉलेज शिष्यवृत्ती|छात्रवृत्ति|post matric|scholarship|mahadbt scholarship|shishyavrutti|college scholarship|फ्रीशिप|freeship',
  mudra: 'मुद्रा|मुद्रा कर्ज|मुद्रा लोन|mudra|mudra loan|mudra karj|व्यवसायासाठी कर्ज|दुकानासाठी कर्ज|business loan|shop loan|बिना गारंटी लोन',
  svanidhi: 'स्वनिधी|स्वनिधि|फेरीवाले|फेरीवाला|फेरीवाल्यांना कर्ज|हातगाडी|पथविक्रेता|रेहड़ी|ठेला|svanidhi|swanidhi|street vendor|street vendors|hawker|hawkers|feriwala|pheriwala|हॉकर',
  vishwakarma: 'विश्वकर्मा|पीएम विश्वकर्मा|कारागीर|कारीगर|सुतार|लोहार|कुंभार|चांभार|शिंपी|नाभिक|सोनार|vishwakarma|pm vishwakarma|artisan|artisans|karagir|karigar|carpenter|blacksmith|potter|tailor|barber|toolkit|अवजारे संच',
  bocw: 'बांधकाम कामगार|बांधकाम कामगार नोंदणी|इमारत बांधकाम कामगार|गवंडी|मिस्त्री|बिगारी|निर्माण श्रमिक|भवन निर्माण श्रमिक|मजदूर कार्ड|construction worker|construction workers|bandhkam kamgar|bocw|labour card|mason|kamgar nondani|कामगार कार्ड|कामगार नोंदणी',
};
const NAME_STOP = new Set(words(`योजना yojana yojna scheme schemes pm प्रधानमंत्री पीएम pradhan mantri मुख्यमंत्री mukhyamantri cm chief minister state राज्य maharashtra महाराष्ट्र sarkar government सरकार national राष्ट्रीय mission मिशन abhiyan अभियान programme program कार्यक्रम etc इ आदि seva सेवा support income help helps aid assistance madat मदत सहायता sahayata सहाय्य please kripya कृपया family परिवार कुटुंब parivar kutumb benefit लाभ labh विकसित viksit developed भारत bharat india इंडिया विकास vikas development निधी निधि nidhi fund गरीब garib poor डॉ dr भारतरत्न bharatratna पुण्यश्लोक punyashlok राजर्षी rajarshi छत्रपती chhatrapati क्रांतिज्योती krantijyoti पंडित pandit महाराज maharaj श्री shri मोफत मुफ्त free mofat muft अनुदान anudan
majhi mazhi maji majha mazha maza mazi maze majhe mazhe mazya majhya mera meri मानधन maandhan mandhan मान धन dhan`));
const WHO_STOP = new Set(words(`family families people persons person eligible within income limit limits age aged years year account accounts bank holder holders get gets monthly help money listed list above below their they them from into
through other others also must make made card advance treatment loans loan cover low cost yearly paid auto debit linked based opened parent child girl women woman house houses living poor adult adults small higher timely repayment
कुटुंब कुटुंबे कुटुंबांना पात्र उत्पन्न मर्यादेतील मर्यादा वय वर्षे वर्षांखालील खाते खात्यात बँक मदत रक्कम थेट इतर व्यक्ती असलेली असलेले असलेल्या नसलेली नसलेल्या घेणारे करणारे महाराष्ट्रातील देशात कोठेही यादीतील यादीनुसार
परिवार परिवारों पात्र आय सीमा भीतर आयु वर्ष खाता खाते बैंक सहायता राशि सीधे अन्य वाले वाली वालों हेतु करने द्वारा
children boys boy son sons daughter daughters मुले मुलांना मुलांची मुलांचे मुलगा मुलगी मुली मुलींना बच्चे बच्चों बच्चा लड़की लड़कियों लड़के खर्च costs cost parents parent पालक आई वडील माता पिता
जास्त स्वतःचे स्वतःची स्वतःचा स्वतः मिळते मिळतात मिळतो मिळतील मिळणार मिळाले मिळाला मिळाली सरकारी शासकीय सरकार दुसरे दुसरी दुसऱ्या दुसरा आता नंतर पहिल्या पहिले
असल्यास झाल्यास शकतात जाते जातो आधीच सर्व फक्त केवळ प्रत्येक किमान कमाल सुमारे मिलता मिलती मिलते पहले बाद केवल हर अपना अपनी
more than after before every only own first second`));

/**
 * Words that only say who: kinds of people, and the names of leaders that schemes, places and statues are named after
 * ("संजय गांधी नगरात रस्ता", "महात्मा फुले उद्यान"). With a public work in the other words they bring no scheme for a person.
 */
const PEOPLE = `शेतकरी शेतकऱ्यांना शेतकरी बांधव किसान farmer farmers shetkari kisan महिला महिलांना स्त्री women woman mahila मुलगी मुली मुलींना girl girls बेटी लड़की
विद्यार्थी students student vidyarthi छात्र मुले मुलांना बच्चे children कामगार मजूर मजदूर श्रमिक worker workers labour kamgar majur majdur
ज्येष्ठ नागरिक वृद्ध बुजुर्ग senior citizen citizens दिव्यांग अपंग विकलांग divyang apang viklang vikalang divyanga disabled handicapped युवक युवा तरुण youth yuva
लोक लोकांना नागरिक ग्रामस्थ people villagers समाज samaj धनगर dhangar मराठा maratha
संजय गांधी इंदिरा राजीव महात्मा फुले ज्योतिराव सावित्रीबाई बाबासाहेब आंबेडकर शाहू अहिल्यादेवी अहिल्याबाई होळकर गोपीनाथ मुंडे बिरसा मुंडा पंजाबराव
देशमुख यशवंतराव चव्हाण अण्णासाहेब पाटील दीनदयाळ दीनदयाल उपाध्याय वसंतराव नाईक अटल मोदी शबरी रमाई श्रावणबाळ शिवाजी
sanjay gandhi indira rajiv mahatma phule jyotirao savitribai babasaheb ambedkar shahu ahilyadevi ahilyabai holkar gopinath munde birsa munda panjabrao
deshmukh yashwantrao chavan annasaheb patil deendayal upadhyay vasantrao naik atal modi shabari ramai shravanbal shivaji`;
let peopleLex: Lexicon | null = null;
function people(): Lexicon {
  if (peopleLex) return peopleLex;
  const lx = new Lexicon(1);
  for (const w of words(PEOPLE)) if (!STOP.has(w)) lx.add(0, w);
  // and the words for a kind of locality ("दलित", "आदिवासी", "banjara")
  for (const [target, , list] of HINTS) if (target >= 2) for (const k of list.split('|')) for (const w of words(k)) if (!STOP.has(w)) lx.add(0, w);
  return (peopleLex = lx.done());
}

type CitLex = { lx: Lexicon; n: number; comms: Set<Community>[] };
const citCache = new WeakMap<Scheme[], CitLex>();
function citizens(list: Scheme[]): CitLex {
  const c = citCache.get(list);
  if (c) return c;
  const lx = new Lexicon(list.length, true);
  const W = works(), H = hints();
  // An everyday word alone ("घर" in "घरातील कमावता माणूस") counts for less than a clear word
  const weak = (k: string) => { const ws = words(k).filter((x) => !STOP.has(x)); return ws.length === 1 && WEAK.has(ws[0]) ? 0.6 : 1; };
  const plain = (w: string) => w.length >= 4 && !/^\d+$/.test(w) && !NAME_STOP.has(w) && !STOP.has(w) && !W.has(w) && !H.has(w);
  // The kinds of locality a scheme is made for, read from its own words ("sc gharkul", "आदिवासी शेतकरी", "(SC, ST, OBC...)")
  const comms = list.map((s) => {
    const out = new Set<Community>();
    for (const k of [...(s.keywords ?? []), s.name?.en ?? '', s.name?.mr ?? '', s.name?.hi ?? '']) {
      const sc = tally(H.match(analyse(k)), 7);
      HINT_COMM.forEach((c, j) => { if (sc[2 + j] >= 2) out.add(c); });
    }
    return out;
  });
  list.forEach((s, i) => {
    for (const k of s.keywords ?? []) lx.add(i, k, 1.4 * weak(k));
    for (const k of (SCHEME_WORDS[s.id] ?? '').split('|')) lx.add(i, k, 1.4 * weak(k));
    for (const k of (CAT_WORDS[s.cat] ?? '').split('|')) lx.add(i, k, weak(k));
    for (const L of ['en', 'mr', 'hi'] as const) {
      const nm = words(s.name?.[L] ?? '').filter((w) => !NAME_STOP.has(w) && !STOP.has(w) && !LOC_BEFORE.has(w) && !LOC_AFTER.has(w) && !PUR_BEFORE.has(w) && !PUR_AFTER.has(w));
      if (nm.length >= 2 && nm.length <= 6) lx.add(i, nm.join(' '), 1.2);
      // pairs of name words ("Class 9 to 12" gives no pair "12"; "VB-G RAM G" gives no pair "g ram" that reads as "gram")
      const pairable = (w: string) => w.length >= 2 && !/^\d+$/.test(w);
      for (let k = 0; k + 1 < nm.length; k++) if (pairable(nm[k]) && pairable(nm[k + 1])) lx.add(i, nm[k] + ' ' + nm[k + 1], 1);
      for (const w of nm) if (plain(w)) lx.add(i, w, 0.9);
      for (const w of words(s.who?.[L] ?? '')) if (plain(w) && !WHO_STOP.has(w)) lx.add(i, w, 0.4);
    }
  });
  const out = { lx: lx.done(), n: list.length, comms };
  citCache.set(list, out);
  return out;
}

const nameCache = new WeakMap<FundScheme[], Lexicon>();
function fundNames(list: FundScheme[]): Lexicon {
  const c = nameCache.get(list);
  if (c) return c;
  const lx = new Lexicon(list.length);
  list.forEach((f, i) => {
    for (const L of ['en', 'mr', 'hi'] as const) {
      if (f.short?.[L]) lx.add(i, f.short[L], 1, 1);
      if (f.name?.[L]) lx.add(i, f.name[L], 1, 1);
    }
  });
  lx.done();
  nameCache.set(list, lx);
  return lx;
}

// ---------------------------------------------------------------------------------------------------------------------
// 5. Understanding a request
// ---------------------------------------------------------------------------------------------------------------------

export type Understood = { work: WorkType; score: number };

/** Kinds of work that are help for a person or a family (a house, a patient): their words are the person's words too. */
const PERSON_WORKS = new Set(['housing', 'medical_help']);

/** Kinds of work that only say what kind of locality it is ("दलित वस्ती", "तांडा"): the actual work, when named, goes first. */
const UMBRELLA = new Set(['sc_vasti_amenities', 'tribal_amenities', 'tanda_amenities', 'minority_amenities']);

/** Aids for one person: the work "facilities for the disabled" lists them too, but "viklang ko tricycle" asks for help for a person. */
const AIDS = new Set(words('tricycle wheelchair wheel chair hearing aid artificial limb crutches तीनचाकी सायकल ट्रायसिकल ट्राइसाइकिल व्हीलचेअर व्हीलचेयर श्रवणयंत्र श्रवण यंत्र कृत्रिम अवयव अंग कुबड्या कुबडी साहित्य traysikal vhilcheyar'));
/** A building asked for some people ("शेतकरी भवन", "बचत गटासाठी इमारत", "रेशन दुकानासाठी गोडाऊन") is a public work. */
const BUILT = new Set(words('भवन इमारत सभागृह हॉल गोडाऊन गोदाम कक्ष bhavan building hall godown'));
/** Family words: with a need named in the other words they say who needs it, not what ("आजीच्या डोळ्याचे ऑपरेशन"). */
const FAMILY = new Set(words(`आई वडील आजी आजोबा पती पत्नी नवरा बायको मुलगा मुलगी भाऊ बहीण सासू सासरे सून माणूस बाई व्यक्ती
माँ पिता पिताजी दादा दादी नाना नानी बेटा बेटी भाई बहन aai vadil aaji ajji ajoba aajoba navra bayko mulga mulgi bhau father mother grandmother grandfather husband wife son daughter brother sister`));

function understandTokens(q: QTok[]): Understood[] {
  if (!q.length) return [];
  const inside: boolean[] = [];
  const score = tally(works().match(q), WORK_TYPES.length, inside);
  const all = score.map((s, i) => ({ work: WORK_TYPES[i], score: s, inside: inside[i] })).filter((x) => x.score > 0).sort((a, b) => b.score - a.score);
  if (!all.length) return [];
  // Keep what is close to the best, and anything that matched a clear, rare word of its own ("CCTV and high mast").
  // A locality word ("आदिवासी पाडा") does not push out the work itself, even a plain one ("पाड्यात पाणी"),
  // unless that word is only part of the locality's own phrase ("मैदान" in "ईदगाह मैदान").
  const ref = all.find((x) => !UMBRELLA.has(x.work.id) && !x.inside)?.score ?? all[0].score;
  const floor = Math.max(1, Math.min(ref * 0.5, 4.5));
  const keep = all.filter((x) => x.score >= floor);
  // Only faint matches ("died in accident": a weak word after a place mark): nothing understood (this used to throw)
  if (!keep.length) return [];
  // "दलित वस्तीत रस्ता": the road is the work, the locality says where
  const i = UMBRELLA.has(keep[0].work.id) ? keep.findIndex((x) => !UMBRELLA.has(x.work.id)) : -1;
  if (i > 0) keep.unshift(...keep.splice(i, 1));
  return keep.slice(0, 4).map(({ work, score }) => ({ work, score }));
}

/** The kinds of work the words point to, best first, with a score. Mostly for tests and for showing what was understood. */
export function understand(text: string): Understood[] { return understandTokens(analyse(text)); }

/** Place and locality read from the words. `weak` is true when the place rests only on words that can mean either ("वस्ती", "नगर"). */
function readHints(q: QTok[]): { area?: AreaType; community?: Community; weak?: boolean } {
  if (!q.length) return {};
  const s = tally(hints().match(q), 7);
  const out: { area?: AreaType; community?: Community; weak?: boolean } = {};
  if (s[0] > 0 && s[0] >= s[1] * 1.5) out.area = 'rural';
  else if (s[1] > 0 && s[1] >= s[0] * 1.5) out.area = 'urban';
  if (out.area && Math.max(s[0], s[1]) < 2) out.weak = true;
  let best = -1;
  for (let i = 0; i < HINT_COMM.length; i++) if (s[2 + i] > 0 && (best < 0 || s[2 + i] > s[2 + best])) best = i;
  if (best >= 0) out.community = HINT_COMM[best];
  return out;
}

const LEVEL_AREA: Partial<Record<Level, AreaType>> = { sarpanch: 'rural', gram_panchayat_member: 'rural', panchayat_samiti: 'rural', zilla_parishad: 'rural', corporator: 'urban', mayor: 'urban' };
/** The place an office level usually works in: village for Gram Panchayat, Panchayat Samiti and Zilla Parishad; city for a corporator or mayor. */
export const areaOfLevel = (level?: Level | string | null): AreaType | undefined => LEVEL_AREA[level as Level];

/** The work type that stands for basic amenities in a kind of locality. */
const COMMUNITY_WORK: Partial<Record<Community, string>> = { sc: 'sc_vasti_amenities', st: 'tribal_amenities', vjnt: 'tanda_amenities', minority: 'minority_amenities' };

export const LEVEL_NAMES: Record<Level, L3 & { mrTo: string }> = {
  sarpanch: { en: 'Sarpanch', mr: 'सरपंच', mrTo: 'सरपंचांना', hi: 'सरपंच' },
  gram_panchayat_member: { en: 'Gram Panchayat member', mr: 'ग्रामपंचायत सदस्य', mrTo: 'ग्रामपंचायत सदस्यांना', hi: 'ग्राम पंचायत सदस्य' },
  panchayat_samiti: { en: 'Panchayat Samiti member', mr: 'पंचायत समिती सदस्य', mrTo: 'पंचायत समिती सदस्यांना', hi: 'पंचायत समिति सदस्य' },
  zilla_parishad: { en: 'Zilla Parishad member', mr: 'जिल्हा परिषद सदस्य', mrTo: 'जिल्हा परिषद सदस्यांना', hi: 'जिला परिषद सदस्य' },
  corporator: { en: 'corporator', mr: 'नगरसेवक', mrTo: 'नगरसेवकांना', hi: 'पार्षद' },
  mayor: { en: 'Mayor', mr: 'महापौर', mrTo: 'महापौरांना', hi: 'महापौर' },
  mla: { en: 'MLA', mr: 'आमदार', mrTo: 'आमदारांना', hi: 'विधायक' },
  mlc: { en: 'MLC', mr: 'विधान परिषद सदस्य', mrTo: 'विधान परिषद सदस्यांना', hi: 'विधान परिषद सदस्य' },
  mp: { en: 'MP', mr: 'खासदार', mrTo: 'खासदारांना', hi: 'सांसद' },
  minister: { en: 'Minister', mr: 'मंत्री', mrTo: 'मंत्र्यांना', hi: 'मंत्री' },
  party_office_bearer: { en: 'party office bearer', mr: 'पक्ष पदाधिकारी', mrTo: 'पक्ष पदाधिकाऱ्यांना', hi: 'पार्टी पदाधिकारी' },
  other: { en: 'elected representative', mr: 'लोकप्रतिनिधी', mrTo: 'लोकप्रतिनिधींना', hi: 'जनप्रतिनिधि' },
};
export const COMMUNITY_NAMES: Record<Community, L3> = {
  general: T('General', 'सर्वसाधारण', 'सामान्य'),
  sc: T('Scheduled Caste / Nav-Bauddha localities', 'अनुसूचित जाती / नवबौद्ध वस्त्या', 'अनुसूचित जाति / नवबौद्ध बस्तियाँ'),
  st: T('tribal villages and padas', 'आदिवासी गावे व पाडे', 'आदिवासी गाँव व पाड़े'),
  vjnt: T('tandas and nomadic (VJNT) localities', 'तांडे व भटक्या-विमुक्त वस्त्या', 'तांडे व घुमंतू-विमुक्त बस्तियाँ'),
  minority: T('minority-concentrated areas', 'अल्पसंख्याक बहुल भाग', 'अल्पसंख्यक बहुल क्षेत्र'),
  obc: T('OBC localities', 'इतर मागासवर्ग वस्त्या', 'अन्य पिछड़ा वर्ग बस्तियाँ'),
};

/** A work type's name without the examples in brackets: good for a chip or a short line. */
export function shortWorkName(w: WorkType, L: Lang): string {
  return (w.name[L] ?? w.name.en).split(/\s*[(:]/)[0].trim();
}

const joinL3 = (parts: L3[], sep = ', '): L3 => ({ en: parts.map((p) => p.en).join(sep), mr: parts.map((p) => p.mr).join(sep), hi: parts.map((p) => p.hi).join(sep) });
const KIND_RANK: Record<FundScheme['kind'], number> = { local_body_fund: 30, own_fund: 28, district_plan: 26, state_scheme: 16, central_scheme: 10 };
/** For an office above the local bodies (MLA, MP, minister...), a Gram Panchayat's or a municipal body's own fund comes after the district plan. */
const rankOf = (f: FundScheme, level?: Level) =>
  f.kind === 'local_body_fund' && level && !LEVEL_AREA[level] && !(f.ownFundOf ?? []).includes(level) ? 22 : KIND_RANK[f.kind];

/** The main entry: what was understood, the funds that fit (best first), schemes for a person, and whether it fell back to the general routes. */
export function findSchemes(input: FinderInput, data: FinderData = {}): FinderResult {
  const funds = data.funds ?? FUND_SCHEMES;
  const schemes = data.schemes ?? SCHEMES;
  const q = analyse(input?.text ?? '');
  const level = input?.level;

  // What the words say about the place and the locality; what the person chose always wins.
  const read = readHints(q);
  // A clear word ("गावात", "ward") wins over the office level; a word that can mean either ("वस्ती") only helps when the level says nothing.
  const levelArea = areaOfLevel(level);
  const detected: { area?: AreaType; community?: Community } = {};
  if (read.area && (!read.weak || !levelArea)) detected.area = read.area;
  if (read.community) detected.community = read.community;
  const area: AreaType | undefined = input.area ?? (input.anyArea ? undefined : detected.area ?? levelArea);
  const community: Community | undefined = input.community ?? detected.community;
  const comm = community && community !== 'general' ? community : undefined;

  // Kinds of work: from the words, plus what the person picked, minus what they removed.
  const skip = new Set(input.skip ?? []);
  let found = understandTokens(q).filter((u) => !skip.has(u.work.id));
  const top = found[0]?.score ?? 1;
  const picked = (input.works ?? []).map((id) => WORK_TYPE[id]).filter((w): w is WorkType => !!w && !skip.has(w.id));
  found = [...picked.map((work) => ({ work, score: top })), ...found.filter((u) => !picked.some((p) => p.id === u.work.id))];
  const rel = new Map<string, number>(found.map((u) => [u.work.id, Math.min(1, u.score / top)]));
  // A chosen locality brings its own "basic amenities" kind of work along, so funds listed only under it are still found.
  const cw = comm ? WORK_TYPE[COMMUNITY_WORK[comm] ?? ''] : undefined;
  if (cw && !rel.has(cw.id) && !skip.has(cw.id) && (found.length || input.community === comm)) { found.push({ work: cw, score: top * 0.6 }); rel.set(cw.id, 0.6); }
  const understood = found.map((u) => u.work);

  // Funds the person named ("आमदार निधी", "2515", "MPLADS")
  const named = new Set<number>();
  if (q.length) for (const m of fundNames(funds).match(q)) if (m.w >= 0.9) named.add(m.target);

  // Schemes for a person or a family
  const citizen: CitizenHit[] = [];
  if (q.length && schemes.length) {
    const { lx, n, comms } = citizens(schemes);
    // A word that is only part of a longer public work ("रुग्णालय" in "जिल्हा रुग्णालय इमारत", "अंगणवाडी" in "अंगणवाडी इमारत")
    // is about the work, not about a person: it counts for little here.
    const wm = works().match(q).filter((m) => !m.loc && m.idx.length > 1 && !PERSON_WORKS.has(WORK_TYPES[m.target].id));
    // When the words ask for a public work, words that only say for whom it is ("शेतकऱ्यांसाठी शेत रस्ता", "महिलांसाठी शौचालय")
    // do not bring schemes for a person.
    // (Only when the other words name a public work: "ज्येष्ठ नागरिकांसाठी योजना" and "सौर पंपासाठी अर्ज" ask for help for a person.)
    const workElse = new Map<string, boolean>();
    // A public work: not help for a person, not only a kind of locality, and not an aid for one person ("viklang ko tricycle")
    const isWork = (ts: QTok[]) => understandTokens(ts).some((u) => !PERSON_WORKS.has(u.work.id) && !UMBRELLA.has(u.work.id)
      && !(u.work.id === 'divyang_senior' && ts.every((t) => people().has(t.s) || t.bases.some((b) => AIDS.has(b)))));
    // The words of a match are only a public work when the work words account for every one of them
    // ("वीज बिल" is the light bill of a house even though "वीज" alone is an electricity work)
    const allWork = (ts: QTok[]) => {
      if (!isWork(ts)) return false;
      const used = new Set<number>();
      for (const m of works().match(ts)) if (!PERSON_WORKS.has(WORK_TYPES[m.target].id)) m.idx.forEach((i) => used.add(i));
      return ts.every((_, i) => used.has(i));
    };
    const built = (t?: QTok) => !!t && !t.loc && !t.locB && t.bases.some((b) => BUILT.has(b));
    const forWork = (m: Match) => {
      const ts = m.idx.map((i) => q[i]);
      const e = m.idx[m.idx.length - 1];
      // "शेतकरी भवन", "बचत गटासाठी इमारत", "रेशन दुकानासाठी गोडाऊन": the words name the building's users
      if (built(q[e + 1]) || (q[e + 1]?.pur && built(q[e + 2]))) return true;
      const only = (m.idx.length === 1 && WEAK.has(ts[0].s)) || ts.every((t) => people().has(t.s))
        || !!(q[e].pur || q[m.idx[0]].purB) || allWork(ts);
      if (!only) return false;
      const key = m.idx.join(' ');
      let v = workElse.get(key);
      if (v === undefined) {
        const rest = q.filter((t, i) => !m.idx.includes(i) && !t.pur && !t.purB && !t.go && !people().has(t.s));
        v = !!rest.length && isWork(rest);
        workElse.set(key, v);
      }
      return v;
    };
    const cm = lx.match(q).filter((m) => !forWork(m))
      .map((m) => (wm.some((o) => o.idx.length > m.idx.length && m.idx.every((i) => o.idx.includes(i))) ? { ...m, w: m.w * 0.25 } : m));
    const s = tally(cm, n, undefined, true);
    const all = s.map((score, i) => {
      const sch = schemes[i];
      // "घरकुल" in a village points to the rural scheme first, in a city to the urban one
      const side = /\b(urban)\b/i.test(sch.name.en) ? 'urban' : /\b(gramin|rural)\b/i.test(sch.name.en) ? 'rural' : undefined;
      const base = area && side && side !== area ? score * 0.5 : score;
      // "दलित कुटुंबाला घरकुल": among the schemes that fit the words, the one made for that kind of locality comes first,
      // and one made only for another kind comes later ("आदिवासी विद्यार्थ्यांना वसतिगृह" is not Swadhar, which is for SC students)
      return { i, scheme: sch, base, score: !comm || !comms[i].size ? base : comms[i].has(comm) ? base * 1.5 : base * 0.6 };
    }).filter((x) => x.base >= 2.2).sort((a, b) => b.score - a.score);
    if (all.length) {
      const main = all.filter((x) => x.score >= all[0].score * 0.55).slice(0, 4);
      // Two needs in one request ("आईला पेन्शन आणि वडिलांना आयुष्मान कार्ड"): schemes found only by the words on the other side
      // of an "and", one of which says what is needed (not only who: "आजी आणि आजोबांचे ऑपरेशन" is not a pension), keep a place
      // among the first three.
      const by = new Map<number, Set<number>>();
      for (const m of cm) { const u = by.get(m.target) ?? new Set<number>(); m.idx.forEach((k) => u.add(k)); by.set(m.target, u); }
      const idx = (i: number) => [...(by.get(i) ?? [])];
      const used = new Set(main.flatMap((x) => idx(x.i)));
      const need = (i: number) => idx(i).some((k) => !people().has(q[k].s) && !q[k].bases.some((b) => FAMILY.has(b) || WEAK_FORMS.has(b)));
      const lo = Math.min(...used), hi = Math.max(...used);
      const apart = (i: number) => { const ks = idx(i); const a = Math.min(...ks), b = Math.max(...ks); return q.some((t, k) => t.and && ((hi < k && a >= k) || (b < k && lo >= k))); };
      const more = all.filter((x) => !main.includes(x) && idx(x.i).every((k) => !used.has(k)) && need(x.i) && apart(x.i));
      const second = more.filter((x) => x.score >= more[0]?.score * 0.55);
      const out = second.length ? [...main.slice(0, 2), second[0], ...main.slice(2), ...second.slice(1)] : main;
      citizen.push(...out.slice(0, 4).map(({ scheme, score }) => ({ scheme, score })));
    }
  }

  let general = !understood.length && !named.size && !citizen.length;
  const hits: FundHit[] = [];
  const collect = (general: boolean) => funds.forEach((f, fi) => {
    // An entry added by hand that lacks its lists is left out rather than breaking the page
    if (!f?.name || !Array.isArray(f.works) || !Array.isArray(f.area)) return;
    const isNamed = named.has(fi);
    if (area && !f.area.includes(area) && !isNamed) return;
    const only = (f.community ?? []).filter((c) => c !== 'general');
    // A locality fund is dropped when the person chose another kind of locality ("General" included)
    if (only.length && (comm ? !only.includes(comm) : community === 'general')) return;
    const owners = f.ownFundOf ?? [];
    const own = !!level && owners.includes(level);
    const matched = f.works.map((id) => WORK_TYPE[id]).filter((w): w is WorkType => !!w && rel.has(w.id));
    let score = 0;
    const reasons: L3[] = [];
    if (general) {
      // The usual routes: own fund, local body funds, the district plan, and the funds of the MLA / MP.
      if (f.kind === 'state_scheme' || f.kind === 'central_scheme') return;
      if (only.length && !comm) return;
      // Funds kept for one narrow purpose (a share for persons with disability, for women and children...) are not "usual routes".
      if (f.works.length < 6) return;
      score = rankOf(f, level);
      if (!own) reasons.push(T('A usual route for local works', 'स्थानिक कामांसाठी नेहमीचा मार्ग', 'स्थानीय कामों के लिए सामान्य रास्ता'));
    } else {
      if (!matched.length && !isNamed) return;
      const cover = matched.reduce((a, w) => Math.max(a, rel.get(w.id) ?? 0), 0);
      score = 100 * cover + 6 * Math.min(Math.max(matched.length - 1, 0), 2) + rankOf(f, level) + (f.scope === 'maharashtra' ? 1 : 0)
        + 8 * Math.min(1, matched.length / Math.max(1, f.works.length));
      if (isNamed) { score += 2000; reasons.push(T('You named this fund', 'तुम्ही या निधीचे नाव लिहिले आहे', 'आपने इस निधि का नाम लिखा है')); }
      if (matched.length) {
        const names = joinL3(matched.slice(0, 2).map((w) => ({ en: shortWorkName(w, 'en'), mr: shortWorkName(w, 'mr'), hi: shortWorkName(w, 'hi') })));
        reasons.push(T(`Can be done from this fund: ${names.en}`, `या निधीतून करता येते: ${names.mr}`, `इस निधि से हो सकता है: ${names.hi}`));
      } else if (understood.length) {
        reasons.push(T('This kind of work is not in the list for this fund. Check before proposing it.', 'या प्रकारचे काम या निधीच्या यादीत नाही. प्रस्ताव देण्यापूर्वी खात्री करा.', 'इस तरह का काम इस निधि की सूची में नहीं है. प्रस्ताव देने से पहले पुष्टि करें.'));
      }
    }
    const hit: FundHit = { fund: f, score, works: matched, reasons, own };
    if (own) {
      hit.score += 1000;
      reasons.push(T('This is your own fund: your letter starts it', 'हा तुमचा स्वतःचा निधी आहे: तुमच्या पत्राने काम सुरू होते', 'यह आपकी अपनी निधि है: आपके पत्र से काम शुरू होता है'));
    } else if (owners.length) {
      const via = owners[0];
      const n = LEVEL_NAMES[via];
      hit.via = via;
      if (n) reasons.push(T(`Ask your ${n.en} to recommend it`, `तुमच्या ${n.mrTo} शिफारस करायला सांगा`, `अपने ${n.hi} से सिफारिश करने को कहें`));
    }
    if (only.length) {
      const who = joinL3(only.map((c) => COMMUNITY_NAMES[c]), '; ');
      if (comm) { hit.score += 45; reasons.push(T(`Made for: ${who.en}`, `खास यासाठी: ${who.mr}`, `खास इनके लिए: ${who.hi}`)); }
      else { hit.score -= 100; hit.onlyFor = only; reasons.push(T(`Only for: ${who.en}`, `फक्त यासाठी: ${who.mr}`, `केवल इनके लिए: ${who.hi}`)); }
    }
    if (f.area.length === 1) {
      if (area) hit.score += 3;
      else reasons.push(f.area[0] === 'rural' ? T('Only for villages (rural areas)', 'फक्त ग्रामीण भागासाठी', 'केवल ग्रामीण क्षेत्र के लिए') : T('Only for towns and cities', 'फक्त शहरी भागासाठी', 'केवल शहरी क्षेत्र के लिए'));
    }
    if (isNamed) hit.named = true;
    hits.push(hit);
  });
  collect(general);
  // Always answer: when the kind of work was understood but no fund in the list names it, show the usual routes instead.
  let noMatch = false;
  if (!general && !hits.length && !citizen.length) { general = noMatch = true; collect(true); }
  hits.sort((a, b) => b.score - a.score);

  const res: FinderResult = { works: understood, funds: general ? hits.slice(0, 8) : hits, citizen, general };
  if (noMatch) res.noMatch = true;
  if (detected.area || detected.community) res.detected = detected;
  if (area || community) res.used = { ...(area ? { area } : {}), ...(community ? { community } : {}) };
  return res;
}

// ---------------------------------------------------------------------------------------------------------------------
// 6. A neat text of one fund, for WhatsApp or copying
// ---------------------------------------------------------------------------------------------------------------------

const dmy = (iso: string) => (/^\d{4}-\d{2}-\d{2}$/.test(iso) ? `${iso.slice(8, 10)}/${iso.slice(5, 7)}/${iso.slice(0, 4)}` : iso);

export const FINDER_CAUTION: L3 = T(
  'Rules and amounts change. Check with the office concerned before promising a work.',
  'नियम आणि रकमा बदलत असतात. काम कबूल करण्यापूर्वी संबंधित कार्यालयात खात्री करा.',
  'नियम और राशियाँ बदलती रहती हैं. काम का वादा करने से पहले संबंधित कार्यालय से पुष्टि करें.',
);

/** One fund as plain text in the chosen language: what it is, who recommends and approves, the steps and the papers. */
export function fundShareText(f: FundScheme, L: Lang, opts: { work?: string; reasons?: L3[] } = {}): string {
  const h = {
    work: T('Work', 'काम', 'काम'), dept: T('Department', 'विभाग', 'विभाग'), rec: T('Who recommends', 'शिफारस कोण करते', 'सिफारिश कौन करता है'),
    ok: T('Who approves', 'मंजुरी कोण देते', 'मंजूरी कौन देता है'), limit: T('Limit', 'मर्यादा', 'सीमा'), not: T('Cannot be used for', 'यासाठी वापरता येत नाही', 'इसके लिए उपयोग नहीं हो सकता'),
    steps: T('Steps', 'काय करायचे (पायऱ्या)', 'क्या करना है (चरण)'), papers: T('Papers needed', 'लागणारी कागदपत्रे', 'ज़रूरी कागज़ात'),
    src: T('Official source', 'अधिकृत माहिती', 'आधिकारिक जानकारी'), checked: T('Checked on', 'माहिती तपासली', 'जानकारी जाँची गई'),
  };
  const name = f.name?.[L] ?? '';
  const short = f.short?.[L] && !name.includes(f.short[L]) ? ` (${f.short[L]})` : '';
  const lines: string[] = [`*${name}*${short}`];
  if (opts.work?.trim()) lines.push(`${h.work[L]}: ${opts.work.trim()}`);
  lines.push(f.about?.[L] ?? '', '');
  if (f.department?.[L]) lines.push(`${h.dept[L]}: ${f.department[L]}`);
  if (f.whoRecommends?.[L]) lines.push(`${h.rec[L]}: ${f.whoRecommends[L]}`);
  if (f.sanctionedBy?.[L]) lines.push(`${h.ok[L]}: ${f.sanctionedBy[L]}`);
  if (f.limit?.[L]) lines.push(`${h.limit[L]}: ${f.limit[L]}`);
  if (f.notFor?.[L]) lines.push(`${h.not[L]}: ${f.notFor[L]}`);
  if (f.steps?.length) lines.push('', `${h.steps[L]}:`, ...f.steps.map((s, i) => `${i + 1}. ${s[L]}`));
  if (f.papers?.length) lines.push('', `${h.papers[L]}:`, ...f.papers.map((p) => `• ${p[L]}`));
  lines.push('', `${h.src[L]}: ${f.sourceUrl}`, `${h.checked[L]}: ${dmy(f.checkedOn)}`, '', FINDER_CAUTION[L]);
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

/** For the test script: keyword forms that point to more than one work type (worth a look when tuning keywords). */
export function sharedForms(): { form: string; works: string[] }[] {
  const seen = new Map<string, Set<string>>();
  for (const w of WORK_TYPES) for (const k of w.keywords) {
    const ws = words(k).filter((x) => !STOP.has(x));
    if (ws.length !== 1) continue;
    for (const f of formsOf(ws[0])) { const s = seen.get(f) ?? new Set<string>(); s.add(w.id); seen.set(f, s); }
  }
  return [...seen].filter(([, s]) => s.size > 1).map(([form, s]) => ({ form, works: [...s] }));
}
