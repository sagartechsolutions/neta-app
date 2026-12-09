// Words about the leader's posts, shared by onboarding, Settings › Office and posts, and the area page (Round 5, positions).
import { T, type L3, type Lang } from '../../../shared/library/types';
import { NEEDS_WORDS, POST_KIND_W, type PostKind } from '../../../shared/positions';

/** The post kind's name in the pickers ("Party leader (party post)"). */
export const kindName = (k: PostKind, L: Lang) => POST_KIND_W[k]?.[L === 'mr' ? 1 : L === 'hi' ? 2 : 0] ?? k;

/** The label of the area box, by post. */
export const AREA_LABEL: Record<PostKind, L3> = {
  mla: T('Constituency', 'मतदारसंघ', 'निर्वाचन क्षेत्र'),
  mp: T('Lok Sabha constituency', 'लोकसभा मतदारसंघ', 'लोकसभा क्षेत्र'),
  mlc: T('Constituency (optional)', 'मतदारसंघ (असल्यास)', 'निर्वाचन क्षेत्र (यदि हो)'),
  minister: T('Area of the post (optional)', 'पदाचे कार्यक्षेत्र (असल्यास)', 'पद का कार्यक्षेत्र (यदि हो)'),
  mayor: T('City', 'शहर', 'शहर'),
  corporator: T('Ward / prabhag', 'प्रभाग', 'वार्ड'),
  zilla_parishad: T('Gat', 'गट', 'गट'),
  panchayat_samiti: T('Gan', 'गण', 'गण'),
  sarpanch: T('Village', 'गाव', 'गाँव'),
  gram_panchayat_member: T('Village', 'गाव', 'गाँव'),
  party_office_bearer: T('Area of the post (optional)', 'पदाचे कार्यक्षेत्र (असल्यास)', 'पद का कार्यक्षेत्र (यदि हो)'),
  other: T('Area of the post (optional)', 'पदाचे कार्यक्षेत्र (असल्यास)', 'पद का कार्यक्षेत्र (यदि हो)'),
};

export const PW = {
  post: T('Post', 'पद', 'पद'),
  choosePost: T('Choose your post', 'तुमचे पद निवडा', 'अपना पद चुनें'),
  words: T('Your post in words', 'तुमचे पद शब्दांत', 'आपका पद शब्दों में'),
  wordsOpt: T('The post in words (optional)', 'पद शब्दांत (हवे असल्यास)', 'पद शब्दों में (चाहें तो)'),
  wordsEgParty: T('e.g. District President, BJP Pune', 'उदा. जिल्हाध्यक्ष, भाजप पुणे', 'जैसे ज़िला अध्यक्ष, भाजपा पुणे'),
  wordsEgOther: T('e.g. Chairman, Market Committee Shirur', 'उदा. सभापती, कृषी उत्पन्न बाजार समिती, शिरूर', 'जैसे सभापति, कृषि उपज मंडी समिति, शिरूर'),
  wordsEgMinister: T('e.g. Minister, Rural Development', 'उदा. मंत्री, ग्रामविकास', 'जैसे मंत्री, ग्रामीण विकास'),
  wordsNeeded: T('Please write your post in words.', 'पद शब्दांत लिहा.', 'पद शब्दों में लिखें.'),
  postNeeded: T('Please choose your post.', 'कृपया तुमचे पद निवडा.', 'कृपया अपना पद चुनें.'),
  district: T('District', 'जिल्हा', 'जिला'),
  areaEg: T('Type a few letters, e.g. Shirur', 'काही अक्षरे लिहा, उदा. शिरूर', 'कुछ अक्षर लिखें, जैसे शिरूर'),
  mainPost: T('Main post', 'मुख्य पद', 'मुख्य पद'),
  paperQ: T('How do you print letters?', 'पत्रे कशावर छापता?', 'पत्र किस पर छापते हैं?'),
  paperPrinted: T('On my printed letterhead paper', 'माझ्या छापील लेटरहेड कागदावर', 'मेरे छपे हुए लेटरहेड काग़ज़ पर'),
  paperPrintedHint: T('The app leaves space at the top. You can set the space later with a test page.', 'ॲप वर जागा मोकळी ठेवेल. ही जागा नंतर चाचणी पान छापून ठरवता येईल.', 'ऐप ऊपर जगह खाली छोड़ेगा. यह जगह बाद में जाँच पेज छापकर तय कर सकते हैं.'),
  paperPlain: T('On plain paper: the app prints the letterhead', 'साध्या कागदावर: ॲप लेटरहेड छापेल', 'सादे काग़ज़ पर: ऐप लेटरहेड छापेगा'),
  paperPlainHint: T('Your name, post and office details are printed at the top of every letter.', 'प्रत्येक पत्राच्या वर तुमचे नाव, पद व कार्यालयाची माहिती छापली जाईल.', 'हर पत्र के ऊपर आपका नाम, पद और कार्यालय की जानकारी छपेगी.'),
};

/** The office name filled in from the post and the area, in the screen's language. */
export function officeNameFor(kind: PostKind | '', words: string, area: string, L: Lang): string {
  if (!kind) return '';
  const a = area.trim() ? `, ${area.trim()}` : '';
  if (kind === 'mla') return T(`MLA Jansampark Office${a}`, `आमदार जनसंपर्क कार्यालय${a}`, `विधायक जनसंपर्क कार्यालय${a}`)[L];
  if (kind === 'mp') return T(`MP Jansampark Office${a}`, `खासदार जनसंपर्क कार्यालय${a}`, `सांसद जनसंपर्क कार्यालय${a}`)[L];
  if (NEEDS_WORDS.includes(kind) && !words.trim()) return '';
  const post = words.trim() || kindName(kind, L);
  return T(`Office of ${post}${a}`, `${post} कार्यालय${a}`, `${post} कार्यालय${a}`)[L];
}
