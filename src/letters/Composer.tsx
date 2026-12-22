import { planLine } from '../lib/phone';
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft, BookmarkPlus, Check, ChevronDown, Copy, FileDown, FileText, Hash, LayoutTemplate, Loader2, MoreHorizontal, Printer,
  RotateCcw, Send, Sparkles, UserRound, Users, Wand2, Files, MailCheck, HardHat, AtSign, Ban, History, Eye, Lock,
} from 'lucide-react';
import { api, label, type ApiError, type Row } from '../lib/api';
import { addDays as addDaysIso } from '../../shared/rti';
import { useOffice, useSession } from '../lib/session';
import { BASIC_LETTERS } from '../../shared/features';
import { useBrand } from '../lib/brand';
import { DATE_STYLES, formatDate, todayIso, type Lang, type DateStyle } from '../lib/format';
import { Chip, Drawer, Empty, ErrorNote, Menu, MenuItem, Modal, Segmented, Spinner, printContent, toast } from '../components/ui';
import { PickModal } from '../components/Pickers';
import { CATEGORIES, TEMPLATES, fieldLabel, tplById, type Template } from './templates';
import { applyTemplate, blanksIn, docToRow, newDoc, parseDoc, plainText, switchLang, switchPosts, type CustomTpl, type LetterDoc } from './model';
import { LetterFrom, PaperHint } from './LetterFrom';
import { copyDoc, postLogoKeys } from '../lib/profile';
import { LetterSheet } from './Sheet';
// ---- Round 5, work part: follow-up letters, references and the letter chain ----
import { FollowMenu, LetterChain } from './Chain';
import { linkInquiry, loadFollow, nextAfter, replyStageLink } from './followUp';
import { RefBlock } from './Refs';
// ---- end work part ----
import { downloadWord, inlineImages } from './word';
import { sheetToPdf, safeFileName } from '../lib/pdf';
import { WaIcon, WhatsAppShare } from '../components/WhatsApp';
import { T, type L3 } from '../../shared/library/types';
import { dateIn, dateTimeIn } from '../projects/dates';
import { LETTER_W, word } from '../lib/words';

export const LANGS: { k: Lang; l: string }[] = [{ k: 'mr', l: 'मराठी' }, { k: 'hi', l: 'हिंदी' }, { k: 'en', l: 'English' }];
const uiLang = (l: string): Lang => (l === 'mr' || l === 'hi' ? l : 'en');
// Two boxes side by side, or one under the other when the person's text size leaves half the width too narrow for a date or
// "Yours faithfully," (on a 360 px phone from Large up, on 390 px from Larger up). A box needs about 6rem of text at that
// size plus 3rem of edges; a desktop keeps two.
const PAIR = 'grid gap-3 grid-cols-[repeat(auto-fit,minmax(min(100%,max(calc(6rem*var(--ts)_+_3rem),calc(50%_-_0.375rem))),1fr))]';

// Words of the letter screen (not the letter itself) in English, Marathi and Hindi.
const CX = {
  locked: T('This letter is cancelled. Make a copy to change it.', 'हे पत्र रद्द केले आहे. बदल करण्यासाठी त्याची प्रत बनवा.', 'यह पत्र रद्द है. बदलने के लिए इसकी प्रति बनाएँ.'),
  saved: T('Saved', 'जतन केले', 'सहेजा गया'),
  draftSaved: T('Draft saved', 'मसुदा जतन केला', 'मसौदा सहेजा गया'),
  markedSent: T('Marked as sent', 'पाठवल्याची नोंद केली', 'भेजा गया, दर्ज किया'),
  markedReplied: T('Marked as replied', 'उत्तर आल्याची नोंद केली', 'जवाब आया, दर्ज किया'),
  copied: T('Copy made. You are now editing the copy.', 'प्रत बनवली. आता तुम्ही ती प्रत बदलत आहात.', 'प्रति बन गई. अब आप वह प्रति बदल रहे हैं.'),
  formatName: T('Name for this format (it will appear under "My formats"):', 'या नमुन्याचे नाव ("माझे नमुने" मध्ये दिसेल):', 'इस प्रारूप का नाम ("मेरे प्रारूप" में दिखेगा):'),
  formatSaved: T('Saved to My formats', '"माझे नमुने" मध्ये जतन केले', '"मेरे प्रारूप" में सहेजा'),
  aiAsk: T('Send the letter text to AI to correct language and tone? Facts, names and numbers are kept. This uses 1 AI request from today\'s limit.',
    'भाषा व मांडणी सुधारण्यासाठी पत्राचा मजकूर AI ला पाठवायचा? तथ्ये, नावे व आकडे तसेच राहतील. आजच्या मर्यादेतील 1 AI विनंती वापरली जाईल.',
    'भाषा और लहजा सुधारने के लिए पत्र का मजमून AI को भेजें? तथ्य, नाम और आँकड़े वैसे ही रहेंगे. आज की सीमा में से 1 AI अनुरोध लगेगा.'),
  aiLimit: T('The office has used today\'s AI requests. Please try again tomorrow. The letter is unchanged.', 'कार्यालयाच्या आजच्या AI विनंत्या संपल्या. उद्या पुन्हा प्रयत्न करा. पत्र जसे होते तसेच आहे.', 'कार्यालय के आज के AI अनुरोध पूरे हो गए. कल फिर कोशिश करें. पत्र जैसा था वैसा ही है.'),
  aiDown: T('AI is not available right now. The letter is unchanged; please try again in a little while.', 'आत्ता AI उपलब्ध नाही. पत्र जसे होते तसेच आहे; थोड्या वेळाने पुन्हा प्रयत्न करा.', 'अभी AI उपलब्ध नहीं है. पत्र जैसा था वैसा ही है; थोड़ी देर बाद फिर कोशिश करें.'),
  textCopied: T('Letter text copied', 'पत्राचा मजकूर कॉपी केला', 'पत्र का मजमून कॉपी किया'),
  cancelledToast: T('Letter cancelled', 'पत्र रद्द केले', 'पत्र रद्द किया'),
  myFormat: T('My format', 'माझा नमुना', 'मेरा प्रारूप'),
  letter: T('Letter', 'पत्र', 'पत्र'),
  back: T('Back to letters', 'पत्रांच्या यादीकडे', 'पत्रों की सूची पर'),
  saving: T('Saving…', 'जतन होत आहे…', 'सहेज रहे हैं…'),
  unsaved: T('Unsaved changes', 'बदल अजून जतन व्हायचे आहेत', 'बदलाव अभी सहेजे नहीं गए'),
  notSaved: T('Not saved yet', 'अजून जतन केले नाही', 'अभी सहेजा नहीं'),
  newLetter: T('New letter', 'नवीन पत्र', 'नया पत्र'),
  no: T('No.', 'जा.क्र.', 'क्र.'),
  save: T('Save', 'जतन करा', 'सहेजें'),
  finalize: T('Finalize', 'अंतिम करा', 'अंतिम करें'),
  finalizeTitle: T('Gives an outward number and enters the letter in the outward register', 'जावक क्रमांक देऊन पत्र जावक नोंदवहीत नोंदवते', 'जावक क्रमांक देकर पत्र जावक रजिस्टर में दर्ज करता है'),
  markSent: T('Mark sent', 'पाठवले म्हणून नोंदवा', 'भेजा हुआ दर्ज करें'),
  replyReceived: T('Reply received', 'उत्तर आले', 'जवाब आया'),
  project: T('Project', 'प्रकल्प', 'परियोजना'),
  waPdf: T('Send the letter as a PDF on WhatsApp', 'पत्र PDF म्हणून WhatsApp वर पाठवा', 'पत्र PDF के रूप में WhatsApp पर भेजें'),
  print: T('Print / PDF', 'प्रिंट / PDF', 'प्रिंट / PDF'),
  more: T('More', 'आणखी', 'और'),
  word: T('Download Word file', 'Word फाईल डाउनलोड करा', 'Word फ़ाइल डाउनलोड करें'),
  copyText: T('Copy text', 'मजकूर कॉपी करा', 'मजमून कॉपी करें'),
  pdf: T('Download PDF', 'PDF डाउनलोड करा', 'PDF डाउनलोड करें'),
  waText: T('WhatsApp the letter text', 'पत्राचा मजकूर WhatsApp वर पाठवा', 'पत्र का मजमून WhatsApp पर भेजें'),
  email: T('Send by email', 'ईमेलने पाठवा', 'ईमेल से भेजें'),
  makeCopy: T('Make a copy', 'प्रत बनवा', 'प्रति बनाएँ'),
  saveFormat: T('Save as my format', 'माझा नमुना म्हणून जतन करा', 'मेरे प्रारूप के रूप में सहेजें'),
  improveMenu: T('Improve language with AI', 'AI ने भाषा सुधारा', 'AI से भाषा सुधारें'),
  history: T('History of changes', 'बदलांचा इतिहास', 'बदलावों का इतिहास'),
  cancelLetter: T('Cancel letter', 'पत्र रद्द करा', 'पत्र रद्द करें'),
  cancelled: T('Cancelled', 'रद्द', 'रद्द'),
  viewOnly: T('You can read, print and share this letter. Changing letters is not open for you.', 'तुम्ही हे पत्र वाचू, छापू व पाठवू शकता. पत्रांमध्ये बदल करणे तुमच्यासाठी उघडलेले नाही.', 'आप यह पत्र पढ़, छाप और भेज सकते हैं. पत्रों में बदलाव आपके लिए खुला नहीं है.'),
  noWrite: T('Writing letters is not open for you. Ask the office head if you need it.', 'पत्र लिहिणे तुमच्यासाठी उघडलेले नाही. हवे असल्यास कार्यालय प्रमुखांना विचारा.', 'पत्र लिखना आपके लिए खुला नहीं है. ज़रूरत हो तो कार्यालय प्रमुख से पूछें.'),
  lockedNote: T('The letter stays in the records and its number is not used again. Changes are locked.', 'पत्र नोंदीत राहते आणि त्याचा क्रमांक पुन्हा वापरला जात नाही. बदल करता येत नाहीत.', 'पत्र रिकॉर्ड में रहता है और उसका क्रमांक दोबारा इस्तेमाल नहीं होता. बदलाव बंद हैं.'),
  copyAgain: T('Make a copy to send again', 'पुन्हा पाठवण्यासाठी प्रत बनवा', 'दोबारा भेजने के लिए प्रति बनाएँ'),
  waTitle: T('Send the letter on WhatsApp', 'पत्र WhatsApp वर पाठवा', 'पत्र WhatsApp पर भेजें'),
  fill: T('Fill details', 'तपशील भरा', 'विवरण भरें'),
  preview: T('Letter preview', 'पत्र पाहा', 'पत्र देखें'),
  format: T('Format', 'नमुना', 'प्रारूप'),
  change: T('Change', 'बदला', 'बदलें'),
  letterLang: T('Letter language', 'पत्राची भाषा', 'पत्र की भाषा'),
  details: T('Details', 'तपशील', 'विवरण'),
  fromCitizens: T('From citizens', 'नागरिकांमधून', 'नागरिकों से'),
  useFormat: T('Use the format again', 'नमुना पुन्हा वापरा', 'प्रारूप फिर से इस्तेमाल करें'),
  numDate: T('Number, date and place', 'क्रमांक, दिनांक व ठिकाण', 'क्रमांक, तारीख व स्थान'),
  outwardNo: T('Outward no.', 'जावक क्रमांक', 'जावक क्रमांक'),
  givenOnFinal: T('Given on Finalize', 'अंतिम केल्यावर मिळेल', 'अंतिम करने पर मिलेगा'),
  letterDate: T('Letter date (any date)', 'पत्राचा दिनांक (कोणताही)', 'पत्र की तारीख (कोई भी)'),
  dateStyle: T('Date style', 'दिनांक लिहिण्याची पद्धत', 'तारीख लिखने का तरीका'),
  place: T('Place', 'ठिकाण', 'स्थान'),
  placeEg: T('e.g. Shirur', 'उदा. शिरूर', 'जैसे शिरूर'),
  devDigits: T('Devanagari digits in date (०४/१२/२०२६)', 'दिनांकात देवनागरी अंक (०४/१२/२०२६)', 'तारीख में देवनागरी अंक (०४/१२/२०२६)'),
  to: T('To', 'प्रति', 'प्रति'),
  officers: T('Officers', 'अधिकारी', 'अधिकारी'),
  toPh: T('Name / designation, office, address', 'नाव / पद, कार्यालय, पत्ता', 'नाम / पद, कार्यालय, पता'),
  subjectText: T('Subject, text and signature', 'विषय, मजकूर व सही', 'विषय, मजमून व हस्ताक्षर'),
  subject: T('Subject', 'विषय', 'विषय'),
  reference: T('Reference (optional)', 'संदर्भ (असल्यास)', 'संदर्भ (यदि हो)'),
  referenceEg: T('e.g. Your letter no. 123 dated 01/11/2026', 'उदा. आपले पत्र क्र. 123 दि. 01/11/2026', 'जैसे आपका पत्र क्र. 123 दि. 01/11/2026'),
  heading: T('Heading', 'शीर्षक', 'शीर्षक'),
  salutation: T('Salutation', 'संबोधन', 'संबोधन'),
  closing: T('Closing', 'समारोप', 'समापन'),
  body: T('Letter text', 'पत्राचा मजकूर', 'पत्र का मजमून'),
  replaceAsk: T('Replace your edits with the format text?', 'तुमचे बदल काढून नमुन्याचा मजकूर परत आणायचा?', 'अपने बदलाव हटाकर प्रारूप का मजमून वापस लाएँ?'),
  signedBy: T('Signed by', 'सही करणारे', 'हस्ताक्षरकर्ता'),
  designation: T('Designation', 'पद', 'पद'),
  enclosures: T('Enclosures (optional)', 'सोबत जोडलेले (असल्यास)', 'संलग्न (यदि हो)'),
  enclosuresEg: T('e.g. Copy of application, photos', 'उदा. अर्जाची प्रत, फोटो', 'जैसे आवेदन की प्रति, फोटो'),
  cc: T('Copy to (optional, one per line)', 'प्रत माहितीसाठी (असल्यास, प्रत्येक ओळीत एक)', 'प्रतिलिपि (यदि हो, हर पंक्ति में एक)'),
  printing: T('Printing', 'छपाई', 'छपाई'),
  letterhead: T('Print letterhead', 'लेटरहेड छापा', 'लेटरहेड छापें'),
  letterheadHint: T('Turn off when printing on pre-printed letterhead paper', 'आधीच छापलेल्या लेटरहेड कागदावर छापताना बंद करा', 'पहले से छपे लेटरहेड काग़ज़ पर छापते समय बंद करें'),
  sign: T('Add signature image', 'सहीचे चित्र जोडा', 'हस्ताक्षर की तस्वीर जोड़ें'),
  signHint: T('Only for letters the leader has approved', 'फक्त नेत्यांनी मंजूर केलेल्या पत्रांसाठी', 'केवल नेता द्वारा स्वीकृत पत्रों के लिए'),
  signNone: T('Add a signature in Settings › Letterhead', 'सेटिंग्ज › लेटरहेड मध्ये सही जोडा', 'सेटिंग्स › लेटरहेड में हस्ताक्षर जोड़ें'),
  stamp: T('Add office stamp', 'कार्यालयाचा शिक्का जोडा', 'कार्यालय की मुहर जोड़ें'),
  stampNone: T('Add a stamp in Settings › Letterhead', 'सेटिंग्ज › लेटरहेड मध्ये शिक्का जोडा', 'सेटिंग्स › लेटरहेड में मुहर जोड़ें'),
  textSize: T('Text size', 'अक्षरांचा आकार', 'अक्षरों का आकार'),
  editLh: T('Edit letterhead, logo and signature →', 'लेटरहेड, लोगो व सही बदला →', 'लेटरहेड, लोगो व हस्ताक्षर बदलें →'),
  tapHint: T('Tap any text on the page to change it. Yellow marks are blanks to fill.', 'पानावरील कोणत्याही मजकुरावर टॅप करून तो बदला. पिवळ्या खुणा म्हणजे भरायच्या रिकाम्या जागा.', 'पन्ने पर किसी भी मजमून को छूकर बदलें. पीले निशान भरने वाली खाली जगहें हैं.'),
  improve: T('Improve with AI', 'AI ने सुधारा', 'AI से सुधारें'),
  sentTitle: T('Letter sent', 'पत्र पाठवले', 'पत्र भेजा'),
  noFollow: T('No follow-up needed', 'पाठपुरावा नको', 'अनुवर्तन की ज़रूरत नहीं'),
  sentAsk: T('When should the office check for their reply? It will show in Pending and on the dashboard on that day.',
    'त्यांचे उत्तर आले का, हे कार्यालयाने कधी पाहावे? त्या दिवशी ते प्रलंबित यादीत व मुख्यपानावर दिसेल.',
    'कार्यालय उनका जवाब कब देखे? उस दिन यह लंबित सूची और होम पर दिखेगा.'),
  chooseOfficer: T('Choose officer', 'अधिकारी निवडा', 'अधिकारी चुनें'),
  fromCitizen: T('Fill from a citizen', 'नागरिकाची माहिती भरा', 'नागरिक की जानकारी भरें'),
  useFormatText: T('Use format text', 'नमुन्याचा मजकूर वापरा', 'प्रारूप का मजमून लें'),
  // format gallery
  formatLocked: T('This format is in the Taluka / Zilla plan and above. Upgrade on the Plan and billing page.', 'हा नमुना तालुका / जिल्हा प्लॅन व त्यावरील प्लॅनमध्ये आहे. प्लॅन आणि बिल पानावर अपग्रेड करा.', 'यह प्रारूप तालुका / जिला प्लान और उससे ऊपर में है. प्लान और बिल पेज पर अपग्रेड करें.'),
  gallery: T('Choose a letter format', 'पत्राचा नमुना निवडा', 'पत्र का प्रारूप चुनें'),
  galleryFind: T('Search formats (English / मराठी / हिंदी)', 'नमुने शोधा (मराठी / हिंदी / English)', 'प्रारूप खोजें (हिंदी / मराठी / English)'),
  noMine: T('No saved formats yet. Open any letter and choose "Save as my format" from the ⋯ menu.', 'अजून जतन केलेले नमुने नाहीत. कोणतेही पत्र उघडा आणि ⋯ मेनूतून "माझा नमुना म्हणून जतन करा" निवडा.', 'अभी कोई सहेजा प्रारूप नहीं. कोई भी पत्र खोलें और ⋯ मेनू से "मेरे प्रारूप के रूप में सहेजें" चुनें.'),
  builtIn: T('All formats are built in and work without AI. Every word stays editable.', 'सर्व नमुने ॲपमध्येच आहेत आणि AI शिवाय चालतात. प्रत्येक शब्द बदलता येतो.', 'सभी प्रारूप ऐप में ही हैं और AI के बिना चलते हैं. हर शब्द बदला जा सकता है.'),
  // cancel
  cancelTitle: T('Cancel this letter', 'हे पत्र रद्द करा', 'यह पत्र रद्द करें'),
  keep: T('Keep it', 'रद्द करू नका', 'रद्द न करें'),
  cancelling: T('Cancelling…', 'रद्द होत आहे…', 'रद्द हो रहा है…'),
  why: T('Why is it cancelled? *', 'रद्द का केले? *', 'रद्द क्यों किया? *'),
  whyEg: T('e.g. Wrong officer address; a corrected letter was sent as No. 28/2026', 'उदा. अधिकाऱ्यांचा पत्ता चुकीचा; दुरुस्त पत्र जा.क्र. 28/2026 ने पाठवले', 'जैसे अधिकारी का पता गलत; सुधरा पत्र क्र. 28/2026 से भेजा'),
  // history
  historySub: T('Kept for every letter. It cannot be edited.', 'प्रत्येक पत्रासाठी ठेवला जातो. तो बदलता येत नाही.', 'हर पत्र के लिए रखा जाता है. इसे बदला नहीं जा सकता.'),
  noChanges: T('No changes recorded yet.', 'अजून कोणताही बदल नोंदलेला नाही.', 'अभी कोई बदलाव दर्ज नहीं.'),
  admin: T('Platform admin', 'प्लॅटफॉर्म प्रशासन', 'प्लेटफ़ॉर्म प्रशासन'),
  earlier: T('Earlier versions of the numbered letter', 'क्रमांक दिलेल्या पत्राच्या आधीच्या आवृत्त्या', 'क्रमांक वाले पत्र के पुराने रूप'),
  hide: T('Hide', 'लपवा', 'छिपाएँ'),
  showText: T('Show text', 'मजकूर दाखवा', 'मजमून दिखाएँ'),
};
const blanksText = (n: number, L: Lang) => (n === 1 ? T('1 blank to fill', '1 रिकामी जागा भरायची', '1 खाली जगह भरनी है') : T(`${n} blanks to fill`, `${n} रिकाम्या जागा भरायच्या`, `${n} खाली जगहें भरनी हैं`))[L];
const inDays = (d: number, L: Lang) => T(`In ${d} days`, `${d} दिवसांनी`, `${d} दिन बाद`)[L];
const finalText = (no: string, L: Lang) => T(`Final. Outward no. ${no} entered in the register`, `अंतिम केले. जावक क्र. ${no} नोंदवहीत नोंदवला`, `अंतिम किया. जावक क्र. ${no} रजिस्टर में दर्ज`)[L];
const sentFollowText = (d: string, L: Lang) => T(`Marked as sent. Follow-up on ${d}`, `पाठवल्याची नोंद केली. पाठपुरावा ${d} रोजी`, `भेजा गया, दर्ज किया. अनुवर्तन ${d} को`)[L];
const improvedText = (n: number, L: Lang) => T(`Improved. ${n} AI requests left today.`, `सुधारले. आज ${n} AI विनंत्या बाकी.`, `सुधार दिया. आज ${n} AI अनुरोध बाकी.`)[L];
const followOn = (d: string, L: Lang) => T(`Follow-up on ${d}`, `पाठपुरावा: ${d}`, `अनुवर्तन: ${d}`)[L];
const editedText = (body: boolean, L: Lang) => (body
  ? T('You edited the letter text by hand, so these details no longer change it.', 'तुम्ही पत्राचा मजकूर स्वतः बदलला आहे, त्यामुळे हे तपशील आता त्यात बदल करत नाहीत.', 'आपने पत्र का मजमून खुद बदला है, इसलिए ये विवरण अब उसे नहीं बदलते.')
  : T('You edited the subject by hand, so these details no longer change it.', 'तुम्ही विषय स्वतः बदलला आहे, त्यामुळे हे तपशील आता त्यात बदल करत नाहीत.', 'आपने विषय खुद बदला है, इसलिए ये विवरण अब उसे नहीं बदलते.'))[L];
const cancelledOn = (d: string, L: Lang) => T(` on ${d}`, `, ${d} रोजी`, `, ${d} को`)[L];
/** Notes written to the project's history, in the language of the person writing them. */
const sentNote = (no: string, subject: string, L: Lang) => T(`Letter sent${no ? ` (No. ${no})` : ''}: ${subject}`, `पत्र पाठवले${no ? ` (जा.क्र. ${no})` : ''}: ${subject}`, `पत्र भेजा${no ? ` (क्र. ${no})` : ''}: ${subject}`)[L];
const replyNote = (no: string, subject: string, L: Lang) => T(`Reply received to letter${no ? ` No. ${no}` : ''}: ${subject}`, `पत्राला उत्तर आले${no ? ` (जा.क्र. ${no})` : ''}: ${subject}`, `पत्र का जवाब आया${no ? ` (क्र. ${no})` : ''}: ${subject}`)[L];
/** A kind message for a failed AI request. */
function aiError(err: unknown, L: Lang) {
  const e = err as ApiError;
  if (e?.code === 'offline' || e?.status === 0) return e.message;
  return (e?.status === 429 ? CX.aiLimit : CX.aiDown)[L];
}

export function LetterComposer() {
  const { letterId: param } = useParams();
  const letterId = param === 'new' ? undefined : param;
  const created = useRef<string | null>(null);
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const { base, mayDo, mayRes } = useOffice();
  // Letters at View (the office set the person's Papers part to View): the letter opens read-only, like a cancelled one.
  const readOnly = !mayRes('letters', 'write');
  const { lang: ui } = useSession();
  const L = uiLang(ui);
  const { profile, img, office } = useBrand();
  const [doc, setDoc] = useState<LetterDoc | null>(null);
  const [row, setRow] = useState<Row | null>(null);
  const [id, setId] = useState<string | null>(letterId ?? null);
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [custom, setCustom] = useState<CustomTpl[]>([]);
  const [gallery, setGallery] = useState(false);
  const [pick, setPick] = useState<null | 'officer' | 'citizen'>(null);
  const [tab, setTab] = useState<'details' | 'letter'>('details');
  const [aiBusy, setAiBusy] = useState(false);
  const [sending, setSending] = useState<string | null>(null);
  const [follow, setFollow] = useState('');
  const [wa, setWa] = useState<null | 'pdf' | 'text'>(null);
  const [cancelling, setCancelling] = useState(false);
  const [history, setHistory] = useState(false);
  const dateRef = useRef<HTMLInputElement>(null);
  const inquiryFor = useRef<string | null>(null); // Round 5, work part: the inquiry a new letter is written for (?inq=)
  const worksW = useOffice().mayRes('works', 'write'); // Round 5, work part: a reply on a subject's letter moves its stage

  // Load an existing letter, or start a new one (optionally from an issue, an OCR text, or a template).
  useEffect(() => {
    let live = true;
    if (letterId && letterId === created.current) return; // just saved this new letter; keep editing as is
    if (!letterId && readOnly) return; // no new letters at View
    (async () => {
      try {
        api.get<{ items: CustomTpl[] }>(`${base}/r/letter_templates?limit=200`).then((r) => live && setCustom(r.items)).catch(() => {});
        if (letterId) {
          setDoc(null);
          const r = await api.get<{ item: Row }>(`${base}/r/letters/${letterId}`);
          if (!live) return;
          setId(letterId);
          setDirty(false);
          setRow(r.item);
          setDoc(parseDoc(r.item, office, profile));
          return;
        }
        setId(null); setRow(null); setDirty(false); created.current = null;
        const tpl = sp.get('tpl') || 'general';
        const lang = (sp.get('lang') as Lang) || profile.default_lang || 'mr';
        let values: Record<string, string> = {};
        let issueId: string | null = null;
        let extra: Partial<LetterDoc> = {};
        const issue = sp.get('issue');
        if (issue) {
          const r = await api.get<{ item: Row }>(`${base}/r/issues/${issue}`);
          const i = r.item;
          issueId = i.id;
          const t0 = String(i.title ?? '').trim(), d0 = String(i.description ?? '').trim();
          const detail = !d0 || d0 === t0 ? t0 : d0.startsWith(t0) ? d0 : `${t0}\n${d0}`;
          values = {
            citizen_name: String(i.citizen_name ?? ''), citizen_address: String(i.area ?? ''), issue_ref: String(i.ref_no ?? ''),
            complaint: detail, work_detail: detail,
            area: String(i.area ?? ''), problem: String(i.description || i.title || ''),
          };
          if (i.department) extra = { to: String(i.department), to_auto: false };
        }
        // A letter for a project: fill the work details and send it to the project's department.
        const project = sp.get('project');
        let deptTo = '';
        if (project) {
          const r = await api.get<{ item: Row }>(`${base}/r/works/${project}`).catch(() => null);
          const w = r?.item;
          if (w) {
            let scheme = String(w.fund_source ?? '');
            if (w.fund_id) scheme = String((await api.get<{ item: Row }>(`${base}/r/funds/${w.fund_id}`).catch(() => null))?.item?.name ?? scheme);
            const detail = String(w.description ?? '').trim();
            values = {
              ...values,
              work_name: String(w.title ?? ''), location: String([w.location, w.village_ward].filter(Boolean).join(', ')), scheme, financial_year: String(w.financial_year ?? ''),
              estimated_cost: w.estimated_cost ? String(w.estimated_cost) : '', sanctioned_amount: w.sanctioned_amount ? String(w.sanctioned_amount) : '',
              sanction_no: String(w.sanction_no ?? ''), sanction_date: String(w.sanction_date ?? ''), work_order_no: String(w.work_order_no ?? ''), work_order_date: String(w.work_order_date ?? ''),
              contractor: String(w.contractor ?? ''), justification: detail, problem: detail, work_detail: detail || String(w.title ?? ''), area: String(w.village_ward ?? ''),
              earlier_subject: String(w.title ?? ''),
            };
            for (const k of Object.keys(values)) if (!values[k]) delete values[k];
            extra = { ...extra, project_id: w.id, department: (w.department as string) ?? null };
            deptTo = String(w.department ?? '');
          }
        }
        // A reply to a paper received: fill their letter's details.
        const docId = sp.get('doc');
        if (docId) {
          const r = await api.get<{ item: Row }>(`${base}/r/documents/${docId}`).catch(() => null);
          const x = r?.item;
          if (x) {
            values = { ...values, their_subject: String(x.subject ?? ''), their_ref: String(x.ref_no ?? ''), their_date: String(x.doc_date ?? ''), earlier_subject: String(x.subject ?? ''), earlier_ref: String(x.ref_no ?? ''), earlier_date: String(x.doc_date ?? '') };
            for (const k of Object.keys(values)) if (!values[k]) delete values[k];
            if (x.from_to) extra = { ...extra, to: String(x.from_to), to_auto: false };
            if (x.project_id && !extra.project_id) extra = { ...extra, project_id: String(x.project_id) };
            if (x.department && !extra.department) extra = { ...extra, department: String(x.department) };
          }
        }
        // RTI application or appeal.
        const rtiId = sp.get('rti');
        if (rtiId) {
          const r = await api.get<{ item: Row }>(`${base}/r/rti/${rtiId}`).catch(() => null);
          const x = r?.item;
          if (x) {
            const fee = Number(x.bpl) ? (lang === 'en' ? 'I belong to the BPL category; a copy of the BPL card is enclosed, so no fee is payable.' : lang === 'hi' ? 'मैं गरीबी रेखा से नीचे (BPL) श्रेणी में हूँ; BPL कार्ड की प्रति संलग्न है, अतः शुल्क देय नहीं है।' : 'मी दारिद्र्य रेषेखालील (BPL) असून BPL कार्डची प्रत सोबत जोडली आहे, त्यामुळे शुल्क लागू नाही.')
              : x.fee_amount ? (lang === 'en' ? `Fee of ₹${x.fee_amount} paid by ${x.fee_mode || 'court fee stamp'}${x.postal_no ? ` (No. ${x.postal_no})` : ''}.` : lang === 'hi' ? `₹${x.fee_amount} शुल्क ${x.fee_mode || 'कोर्ट फी स्टांप'} द्वारा जमा${x.postal_no ? ` (क्र. ${x.postal_no})` : ''}।` : `₹${x.fee_amount} शुल्क ${x.fee_mode || 'कोर्ट फी स्टॅम्प'} द्वारे भरले आहे${x.postal_no ? ` (क्र. ${x.postal_no})` : ''}.`) : '';
            values = {
              ...values,
              public_authority: String([x.public_authority, x.pio_address].filter(Boolean).join(',\n')), applicant_name: String(x.applicant_name ?? ''),
              rti_subject: String(x.subject ?? ''), period: String(x.period ?? ''), information_sought: String(x.information_sought ?? ''), fee_detail: fee,
              rti_date: String(x.application_date ?? ''), pio_reply: String(x.reply_summary ?? ''), first_appeal_date: String(x.first_appeal_date ?? ''), faa_order: String(x.first_appeal_result ?? ''),
            };
            for (const k of Object.keys(values)) if (!values[k]) delete values[k];
            if (x.project_id) extra = { ...extra, project_id: String(x.project_id) };
            if (x.department) extra = { ...extra, department: String(x.department) };
          }
        }
        // ---- Round 5, work part: a follow-up of an earlier letter (?follow=<id>); an inquiry to link once saved (?inq=<id>) ----
        const followId = sp.get('follow');
        const followUp = followId ? await loadFollow(base, followId, tpl, office, profile).catch(() => null) : null;
        inquiryFor.current = sp.get('inq');
        // ---- end work part ----
        const pre = sessionStorage.getItem('neta_prefill');
        if (pre) {
          sessionStorage.removeItem('neta_prefill');
          try { const p = JSON.parse(pre) as { values?: Record<string, string>; doc?: Partial<LetterDoc> }; values = { ...values, ...(p.values ?? {}) }; extra = { ...extra, ...(p.doc ?? {}) }; } catch { /* ignore */ }
        }
        if (!live) return;
        let d = newDoc(office, profile, { template_id: tpl.startsWith('custom:') ? 'general' : tpl, lang, values, issue_id: issueId });
        d = applyTemplate({ ...d, ...extra }, office, profile);
        if (followUp) d = followUp(d); // Round 5, work part
        // Address an open "The Executive Engineer," line to the project's department.
        if (deptTo && d.to_auto && (d.to === '' || /,\s*$/.test(d.to.trim()))) d = { ...d, to: `${d.to.trim()}\n${deptTo}`.trim(), to_auto: false };
        setDoc(d);
        if (tpl.startsWith('custom:')) {
          const r = await api.get<{ item: CustomTpl }>(`${base}/r/letter_templates/${tpl.slice(7)}`).catch(() => null);
          if (r && live) setDoc(fromCustom(d, r.item));
        }
        if (!sp.get('tpl') && !issue && !pre && !project && !docId && !rtiId) setGallery(true);
      } catch (e) { setError((e as Error).message); }
    })();
    return () => { live = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base, letterId, letterId ? '' : sp.toString()]);

  const locked = useRef(false);
  const set = useCallback((patch: Partial<LetterDoc>) => {
    if (locked.current) { toast(CX.locked[L], 'error'); return; }
    // Round 5, work part: typing the reference by hand stops it following the earlier letters.
    if ('reference' in patch && !('reference_auto' in patch)) patch = { ...patch, reference_auto: false };
    setDoc((d) => (d ? applyTemplate({ ...d, ...patch }, office, profile) : d));
    setDirty(true);
  }, [office, profile, L]);

  const save = useCallback(async (quiet = false): Promise<string | null> => {
    if (!doc || locked.current) return null;
    setSaving(true); setError(null);
    try {
      const payload = docToRow(doc);
      if (id) {
        await api.patch(`${base}/r/letters/${id}`, payload);
        setDirty(false);
        if (!quiet) toast(CX.saved[L]);
        return id;
      }
      const r = await api.post<{ id: string }>(`${base}/r/letters`, { ...payload, status: 'draft' });
      created.current = r.id;
      linkInquiry(base, inquiryFor.current, r.id); inquiryFor.current = null; // Round 5, work part
      setId(r.id);
      setRow({ id: r.id, status: 'draft' });
      setDirty(false);
      nav(`${base}/letters/${r.id}`, { replace: true });
      if (!quiet) toast(CX.draftSaved[L]);
      return r.id;
    } catch (e) { setError((e as Error).message); return null; } finally { setSaving(false); }
  }, [doc, id, base, nav, L]);

  // Autosave an existing letter a moment after each change.
  useEffect(() => {
    if (!dirty || !id) return;
    const h = setTimeout(() => save(true), 1500);
    return () => clearTimeout(h);
  }, [dirty, id, doc, save]);

  useEffect(() => {
    const k = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); save(); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [save]);

  useEffect(() => {
    if (!dirty || id) return;
    const h = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener('beforeunload', h);
    return () => window.removeEventListener('beforeunload', h);
  }, [dirty, id]);

  const tpl = useMemo(() => tplById(doc?.template_id), [doc?.template_id]);

  if (!letterId && readOnly) return <Empty icon={<Lock size={22} />} action={<button className="btn-outline" onClick={() => nav(`${base}/letters`)}><ArrowLeft size={16} /> {CX.back[L]}</button>}>{CX.noWrite[L]}</Empty>;
  if (error && !doc) return <ErrorNote error={error} />;
  if (!doc) return <Spinner />;

  const status = String(row?.status ?? 'draft');
  locked.current = status === 'cancelled' || readOnly;
  const blanks = blanksIn(doc);
  const sheet = (mode: 'edit' | 'preview' | 'print', imgFn = img, d = doc) => (
    <LetterSheet d={d} profile={profile} office={office} img={imgFn} mode={mode} set={mode === 'edit' ? set : undefined} ui={L}
      onDateClick={mode === 'edit' ? () => { try { dateRef.current?.showPicker(); } catch { dateRef.current?.focus(); } } : undefined} />
  );

  async function finalize() {
    const lid = id && !dirty ? id : await save(true);
    if (!lid) return;
    try {
      const r = await api.post<{ ref_no: string; status: string }>(`${base}/letters/${lid}/finalize`, { ref_no: doc!.ref_no || undefined });
      setDoc((d) => d && { ...d, ref_no: r.ref_no });
      setRow((x) => ({ ...(x ?? { id: lid }), status: r.status, ref_no: r.ref_no }));
      setDirty(true);
      toast(finalText(r.ref_no, L));
    } catch (e) { setError((e as Error).message); }
  }
  async function markSent() {
    const lid = id && !dirty ? id : await save(true);
    if (!lid) return;
    setFollow(addDaysIso(todayIso(), 15));
    setSending(lid);
  }
  async function confirmSent(lid: string, followup: string | null) {
    try {
      await api.patch(`${base}/r/letters/${lid}`, { status: 'sent', followup_date: followup });
      setRow((x) => ({ ...(x ?? { id: lid }), status: 'sent', followup_date: followup }));
      if (doc!.project_id) await api.post(`${base}/r/project_updates`, { project_id: doc!.project_id, kind: 'letter_sent', note: sentNote(doc!.ref_no, doc!.subject, L), update_date: todayIso() }).catch(() => {});
      setSending(null);
      toast(followup ? sentFollowText(dateIn(followup, L), L) : CX.markedSent[L]);
    } catch (e) { toast((e as Error).message, 'error'); }
  }
  async function markReplied() {
    if (!id) return;
    await api.patch(`${base}/r/letters/${id}`, { status: 'replied', followup_date: null });
    setRow((x) => ({ ...(x ?? { id }), status: 'replied', followup_date: null }));
    // ---- Round 5, work part: a follow-up subject opens its stage dialog at Reply received (Cancel keeps the stage; the reply stays in its history) ----
    const toStage = await replyStageLink(base, doc!.project_id, replyNote(doc!.ref_no, doc!.subject, L), worksW);
    if (toStage) { toast(CX.markedReplied[L]); nav(toStage); return; }
    // ---- end work part ----
    if (doc!.project_id) await api.post(`${base}/r/project_updates`, { project_id: doc!.project_id, kind: 'reply_received', note: replyNote(doc!.ref_no, doc!.subject, L), update_date: todayIso() }).catch(() => {});
    toast(CX.markedReplied[L]);
  }
  async function wordFile() {
    const fn = await inlineImages([profile.logo_key, profile.photo_key, doc!.show_signature ? profile.signature_key : undefined, doc!.show_stamp ? profile.stamp_key : undefined, ...postLogoKeys(doc!, office, profile)], (k) => img(k)!);
    await downloadWord(doc!.subject || CX.letter[L], sheet('print', fn), { bottomMm: copyDoc(doc!, profile, false).bottomMm });
  }
  async function duplicate() {
    const lid = id ?? (await save(true));
    if (!lid) return;
    const r = await api.post<{ id: string }>(`${base}/letters/${lid}/duplicate`);
    toast(CX.copied[L]);
    nav(`${base}/letters/${r.id}`);
  }
  async function pdfFile() {
    const fn = await inlineImages([profile.logo_key, profile.photo_key, doc!.show_signature ? profile.signature_key : undefined, doc!.show_stamp ? profile.stamp_key : undefined, ...postLogoKeys(doc!, office, profile)], (k) => img(k)!);
    const copy = copyDoc(doc!, profile);
    return sheetToPdf(sheet('print', fn, copy.d), safeFileName(`${doc!.ref_no ? doc!.ref_no.replace(/\//g, '-') + ' ' : ''}${doc!.subject || CX.letter[L]}`) + '.pdf', { bottomMm: copy.bottomMm });
  }
  async function downloadPdf() {
    try {
      const f = await pdfFile();
      const a = document.createElement('a');
      a.href = URL.createObjectURL(f); a.download = f.name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 30000);
    } catch (e) { toast((e as Error).message, 'error'); }
  }
  const waText = (l: Lang) => {
    const no = doc!.ref_no ? (l === 'en' ? ` (No. ${doc!.ref_no})` : ` (जा.क्र. ${doc!.ref_no})`) : '';
    return l === 'en' ? `Namaskar,\nPlease find attached the letter regarding "${doc!.subject}"${no}.\n\n- ${office.name}`
      : l === 'hi' ? `नमस्कार,\n"${doc!.subject}" के संबंध में पत्र${no} संलग्न है।\n\n- ${office.name}`
      : `नमस्कार,\n"${doc!.subject}" बाबतचे पत्र${no} सोबत जोडले आहे.\n\n- ${office.name}`;
  };
  async function saveAsFormat() {
    const name = prompt(CX.formatName[L], doc!.subject.slice(0, 60));
    if (!name) return;
    await api.post(`${base}/r/letter_templates`, { name, category: 'custom', lang: doc!.lang, subject: doc!.subject, body: doc!.body });
    const r = await api.get<{ items: CustomTpl[] }>(`${base}/r/letter_templates?limit=200`);
    setCustom(r.items);
    toast(CX.formatSaved[L]);
  }
  async function improve() {
    if (!confirm(CX.aiAsk[L])) return;
    setAiBusy(true);
    try {
      const r = await api.post<{ text: string; left: number }>(`${base}/ai`, { task: 'improve', lang: doc!.lang, input: doc!.body });
      if (r.text) set({ body: r.text, body_auto: false });
      toast(improvedText(r.left, L));
    } catch (e) { toast(aiError(e, L), 'error'); } finally { setAiBusy(false); }
  }

  const tplTitle = doc.template_id?.startsWith('custom:')
    ? custom.find((c) => 'custom:' + c.id === doc.template_id)?.name ?? CX.myFormat[L]
    : tpl?.title[L] ?? CX.letter[L];

  return (
    <div className="-mx-4 -mt-4 sm:-mx-6 sm:-mt-6">
      {/* Toolbar */}
      <div className="no-print sticky top-0 z-20 flex flex-wrap items-center gap-2 border-b border-slate-200 bg-white/95 px-3 py-2 backdrop-blur sm:px-5">
        <button className="btn-ghost px-2" onClick={() => nav(`${base}/letters`)} aria-label={CX.back[L]} title={CX.back[L]}><ArrowLeft size={18} /></button>
        <div className="mr-auto min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate text-sm font-semibold text-slate-900">{doc.subject || tplTitle}</span>
            <Chip value={status} text={word(LETTER_W, status, L)} />
          </div>
          <div className="flex items-center gap-1 text-xs text-slate-500">
            {saving ? <><Loader2 size={12} className="animate-spin" /> {CX.saving[L]}</> : dirty ? (id ? CX.unsaved[L] : CX.notSaved[L]) : id ? <><Check size={12} /> {CX.saved[L]}</> : CX.newLetter[L]}
            {doc.ref_no && <span>· {CX.no[L]} {doc.ref_no}</span>}
          </div>
        </div>
        {blanks.length > 0 && <span className="chip hidden bg-amber-100 text-amber-800 md:inline-flex" title={blanks.join(', ')}>{blanksText(blanks.length, L)}</span>}
        {status !== 'cancelled' && !readOnly && <button className="btn-outline btn-sm" onClick={() => save()} disabled={saving}><Check size={15} /> {CX.save[L]}</button>}
        {readOnly ? null : status === 'draft' ? (
          <button className="btn-soft btn-sm" onClick={finalize} title={CX.finalizeTitle[L]}><Hash size={15} /> {CX.finalize[L]}</button>
        ) : status === 'final' ? (
          <button className="btn-soft btn-sm" onClick={markSent}><Send size={15} /> {CX.markSent[L]}</button>
        ) : status === 'sent' ? (
          <button className="btn-soft btn-sm" onClick={markReplied} title={row?.followup_date ? followOn(dateIn(row.followup_date, L), L) : undefined}><MailCheck size={15} /> {CX.replyReceived[L]}</button>
        ) : null}
        {/* Round 5, work part: write the next letter of the chain */}
        {status === 'sent' && id && !readOnly && <FollowMenu base={base} followId={id} lang={doc.lang} next={nextAfter(doc.template_id)} L={L} />}
        {doc.project_id && <button className="btn-ghost btn-sm hidden md:inline-flex" onClick={() => nav(`${base}/projects/${doc.project_id}`)}><HardHat size={15} /> {CX.project[L]}</button>}
        <button className="btn-wa btn-sm" onClick={() => setWa('pdf')} title={CX.waPdf[L]} aria-label={CX.waPdf[L]}><WaIcon size={15} /> <span className="hidden sm:inline">WhatsApp</span></button>
        <button className="btn-primary btn-sm" onClick={() => printContent(sheet('print'))}><Printer size={15} /> {CX.print[L]}</button>
        <Menu button={(o) => <button className="btn-outline btn-sm px-2" onClick={o} aria-label={CX.more[L]} title={CX.more[L]}><MoreHorizontal size={16} /></button>}>
          {(close) => (
            <>
              <MenuItem icon={<FileDown size={16} />} onClick={() => { close(); wordFile(); }}>{CX.word[L]}</MenuItem>
              <MenuItem icon={<Copy size={16} />} onClick={() => { close(); navigator.clipboard.writeText(plainText(doc)); toast(CX.textCopied[L]); }}>{CX.copyText[L]}</MenuItem>
              <MenuItem icon={<FileDown size={16} />} onClick={() => { close(); downloadPdf(); }}>{CX.pdf[L]}</MenuItem>
              <MenuItem icon={<Send size={16} />} onClick={() => { close(); setWa('text'); }}>{CX.waText[L]}</MenuItem>
              <MenuItem icon={<AtSign size={16} />} href={`mailto:?subject=${encodeURIComponent(doc.subject)}&body=${encodeURIComponent(plainText(doc))}`} onClick={close}>{CX.email[L]}</MenuItem>
              {!readOnly && <MenuItem icon={<Files size={16} />} onClick={() => { close(); duplicate(); }}>{CX.makeCopy[L]}</MenuItem>}
              {mayRes('letter_templates', 'write') && <MenuItem icon={<BookmarkPlus size={16} />} onClick={() => { close(); saveAsFormat(); }}>{CX.saveFormat[L]}</MenuItem>}
              {!readOnly && <MenuItem icon={<Sparkles size={16} />} onClick={() => { close(); improve(); }}>{CX.improveMenu[L]}</MenuItem>}
              {id && <MenuItem icon={<History size={16} />} onClick={() => { close(); setHistory(true); }}>{CX.history[L]}</MenuItem>}
              {id && status !== 'cancelled' && mayDo('papers.cancel') && <MenuItem danger icon={<Ban size={16} />} onClick={() => { close(); setCancelling(true); }}>{CX.cancelLetter[L]}</MenuItem>}
            </>
          )}
        </Menu>
      </div>
      {error && <div className="px-4 pt-3"><ErrorNote error={error} /></div>}
      <LetterChain base={base} id={id} followOf={doc.follow_of} L={L} />{/* Round 5, work part */}
      {status === 'cancelled' && (
        <div className="no-print flex flex-wrap items-center gap-2 border-b border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-800">
          <Ban size={16} /> <b>{CX.cancelled[L]}</b>{row?.cancelled_at ? cancelledOn(dateIn(String(row.cancelled_at).slice(0, 10), L), L) : ''}{row?.cancel_reason ? `: ${String(row.cancel_reason)}` : ''}.
          <span className="text-red-700/80">{CX.lockedNote[L]}</span>
          {!readOnly && <button className="btn-outline btn-sm ml-auto" onClick={duplicate}><Files size={14} /> {CX.copyAgain[L]}</button>}
        </div>
      )}
      {readOnly && status !== 'cancelled' && (
        <div className="no-print flex items-start gap-2 border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-sm text-slate-700"><Eye size={16} className="mt-0.5 shrink-0" /> {CX.viewOnly[L]}</div>
      )}
      {wa && (
        <WhatsAppShare title={CX.waTitle[L]} defaultLang={doc.lang}
          messages={wa === 'pdf' ? { mr: waText('mr'), hi: waText('hi'), en: waText('en') } : plainText(doc)}
          file={wa === 'pdf' ? pdfFile : undefined} onClose={() => setWa(null)} />
      )}
      {cancelling && id && <CancelLetter base={base} id={id} refNo={doc.ref_no} L={L} onClose={() => setCancelling(false)}
        onDone={(reason) => { setCancelling(false); setRow((x) => ({ ...(x ?? { id }), status: 'cancelled', cancel_reason: reason, cancelled_at: new Date().toISOString() })); toast(CX.cancelledToast[L]); }} />}
      {history && id && <LetterHistory base={base} id={id} L={L} onClose={() => setHistory(false)} />}

      {/* At View: the letter only, nothing to fill in. */}
      {readOnly ? <div className="bg-slate-200/70"><Scaled>{sheet('preview')}</Scaled></div> : <>
      <div className="no-print flex border-b border-slate-200 bg-white px-3 lg:hidden">
        {(['details', 'letter'] as const).map((k) => (
          <button key={k} onClick={() => setTab(k)} className={`flex-1 border-b-2 py-2 text-sm font-medium ${tab === k ? 'border-brand-600 text-brand-700' : 'border-transparent text-slate-500'}`}>
            {k === 'details' ? CX.fill[L] : CX.preview[L]}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[400px_1fr] xl:grid-cols-[430px_1fr]">
        {/* Form */}
        <div className={`${tab === 'details' ? 'block' : 'hidden'} border-r border-slate-200 bg-white lg:block lg:h-[calc(100vh-7.5rem)] lg:overflow-y-auto`}>
          <div className="space-y-5 p-4 sm:p-5">
            <Section title={CX.format[L]}>
              <button className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-left text-sm hover:border-brand-400" onClick={() => setGallery(true)}>
                <span className="flex min-w-0 items-center gap-2"><LayoutTemplate size={16} className="shrink-0 text-brand-600" /><span className="truncate font-medium">{tplTitle}</span></span>
                <span className="shrink-0 text-xs text-brand-700">{CX.change[L]}</span>
              </button>
              <div className="mt-3 flex items-center justify-between gap-2">
                <span className="label mb-0">{CX.letterLang[L]}</span>
                <Segmented value={doc.lang} onChange={(l) => { setDoc(switchLang(doc, l, office, profile)); setDirty(true); }} items={LANGS} />
              </div>
            </Section>

            {tpl && tpl.fields.length > 0 && !doc.template_id?.startsWith('custom:') && (
              <Section title={CX.details[L]} right={
                tpl.fields.some((f) => /name/.test(f.key)) ? <button className="btn-ghost btn-sm" onClick={() => setPick('citizen')}><UserRound size={14} /> {CX.fromCitizens[L]}</button> : undefined
              }>
                {tpl.hint && <p className="mb-2 rounded-md bg-amber-50 px-2 py-1 text-xs text-amber-800">{tpl.hint[L]}</p>}
                <div className="grid grid-cols-2 gap-3">
                  {tpl.fields.map((f) => (
                    <div key={f.key} className={f.wide || f.type === 'textarea' ? 'col-span-2' : 'col-span-2 sm:col-span-1'}>
                      <label className="label">{fieldLabel(f.key, L)}{L !== doc.lang ? <span className="text-slate-400"> · {fieldLabel(f.key, doc.lang)}</span> : null}</label>
                      {f.type === 'textarea' ? (
                        <textarea className="input min-h-20" value={doc.values[f.key] ?? ''} onChange={(e) => set({ values: { ...doc.values, [f.key]: e.target.value } })} />
                      ) : (
                        <input className="input" type={f.type ?? 'text'} value={doc.values[f.key] ?? ''} onChange={(e) => set({ values: { ...doc.values, [f.key]: e.target.value } })} />
                      )}
                    </div>
                  ))}
                </div>
                {(!doc.body_auto || !doc.subject_auto) && (
                  <p className="mt-2 text-xs text-slate-500">
                    {editedText(!doc.body_auto, L)}{' '}
                    <button className="font-medium text-brand-700 hover:underline" onClick={() => set({ body_auto: true, subject_auto: true })}>{CX.useFormat[L]}</button>
                  </p>
                )}
              </Section>
            )}

            <Section title={CX.numDate[L]}>
              <div className={PAIR}>
                <div>
                  <label className="label">{CX.outwardNo[L]}</label>
                  <input className="input" value={doc.ref_no} placeholder={CX.givenOnFinal[L]} onChange={(e) => set({ ref_no: e.target.value })} />
                </div>
                <div>
                  <label className="label">{CX.letterDate[L]}</label>
                  <input ref={dateRef} className="input" type="date" value={doc.date} onChange={(e) => e.target.value && set({ date: e.target.value })} />
                </div>
                <div>
                  <label className="label">{CX.dateStyle[L]}</label>
                  <select className="input" value={doc.date_style} onChange={(e) => set({ date_style: e.target.value as DateStyle })}>
                    {DATE_STYLES.map((s) => <option key={s.k} value={s.k}>{formatDate('2026-12-04', doc.lang, s.k, doc.dev_digits)}</option>)}
                  </select>
                </div>
                <div>
                  <label className="label">{CX.place[L]}</label>
                  <input className="input" value={doc.place} onChange={(e) => set({ place: e.target.value })} placeholder={CX.placeEg[L]} />
                </div>
                {doc.lang !== 'en' && (
                  <label className="col-span-full flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={doc.dev_digits} onChange={(e) => set({ dev_digits: e.target.checked })} />
                    {CX.devDigits[L]}
                  </label>
                )}
              </div>
            </Section>

            <LetterFrom doc={doc} office={office} profile={profile} L={L} locked={status !== 'draft'} onChange={(ids) => { if (!locked.current) { setDoc(switchPosts(doc, ids, office, profile)); setDirty(true); } }} />
            <Section title={CX.to[L]} right={
              <div className="flex gap-1">
                <button className="btn-ghost btn-sm" onClick={() => setPick('officer')}><Users size={14} /> {CX.officers[L]}</button>
              </div>
            }>
              <textarea className="input min-h-20" value={doc.to} placeholder={CX.toPh[L]} onChange={(e) => set({ to: e.target.value, to_auto: false })} />
            </Section>

            <Section title={CX.subjectText[L]}>
              <div className="space-y-3">
                <Labeled L={L} l={CX.subject[L]} reset={!doc.subject_auto && !!tpl ? () => set({ subject_auto: true }) : undefined}>
                  <input className="input" value={doc.subject} onChange={(e) => set({ subject: e.target.value, subject_auto: false })} />
                </Labeled>
                {/* Round 5, work part: earlier letters and the reference written from them (the plain box when there are none) */}
                <RefBlock doc={doc} set={set} L={L} letterId={id} />
                {doc.kind !== 'letter' && (
                  <Labeled L={L} l={CX.heading[L]} reset={!doc.heading_auto ? () => set({ heading_auto: true }) : undefined}>
                    <input className="input" value={doc.heading} onChange={(e) => set({ heading: e.target.value, heading_auto: false })} />
                  </Labeled>
                )}
                <div className={PAIR}>
                  <Labeled L={L} l={CX.salutation[L]}><input className="input" value={doc.salutation} onChange={(e) => set({ salutation: e.target.value, salutation_auto: false })} /></Labeled>
                  <Labeled L={L} l={CX.closing[L]}><input className="input" value={doc.closing} onChange={(e) => set({ closing: e.target.value, closing_auto: false })} /></Labeled>
                </div>
                <Labeled L={L} l={CX.body[L]} reset={!doc.body_auto && !!tpl ? () => { if (confirm(CX.replaceAsk[L])) set({ body_auto: true }); } : undefined}>
                  <textarea className="input min-h-56 font-serif leading-relaxed" value={doc.body} onChange={(e) => set({ body: e.target.value, body_auto: false })} />
                </Labeled>
                <div className={PAIR}>
                  <Labeled L={L} l={CX.signedBy[L]}><input className="input" value={doc.sign_name} onChange={(e) => set({ sign_name: e.target.value })} /></Labeled>
                  <Labeled L={L} l={CX.designation[L]}><textarea className="input min-h-11 resize-y" rows={Math.max(1, doc.sign_designation.split('\n').length)} value={doc.sign_designation} onChange={(e) => set({ sign_designation: e.target.value })} /></Labeled>
                </div>
                <Labeled L={L} l={CX.enclosures[L]}><input className="input" value={doc.enclosures} onChange={(e) => set({ enclosures: e.target.value })} placeholder={CX.enclosuresEg[L]} /></Labeled>
                <Labeled L={L} l={CX.cc[L]}><textarea className="input min-h-16" value={doc.cc} onChange={(e) => set({ cc: e.target.value })} /></Labeled>
              </div>
            </Section>

            <Section title={CX.printing[L]}>
              <div className="space-y-2 text-sm">
                <Toggle checked={doc.show_letterhead} onChange={(v) => set({ show_letterhead: v })} label={CX.letterhead[L]} hint={CX.letterheadHint[L]} />
                <PaperHint doc={doc} profile={profile} office={office} L={L} canChange={mayDo('office.settings')} />
                <Toggle checked={doc.show_signature} disabled={!profile.signature_key} onChange={(v) => set({ show_signature: v })} label={CX.sign[L]} hint={profile.signature_key ? CX.signHint[L] : CX.signNone[L]} />
                <Toggle checked={doc.show_stamp} disabled={!profile.stamp_key} onChange={(v) => set({ show_stamp: v })} label={CX.stamp[L]} hint={profile.stamp_key ? undefined : CX.stampNone[L]} />
                <div className="flex items-center gap-3 pt-1">
                  <span className="w-24 text-slate-600">{CX.textSize[L]}</span>
                  <input type="range" min={10.5} max={14.5} step={0.5} value={doc.font_size} onChange={(e) => set({ font_size: Number(e.target.value) })} className="flex-1 accent-[var(--color-brand-600)]" />
                  <span className="w-10 text-right text-xs text-slate-500">{doc.font_size}pt</span>
                </div>
                {mayDo('office.settings') && <button className="text-xs font-medium text-brand-700 hover:underline" onClick={() => nav(`${base}/settings?tab=letterhead`)}>{CX.editLh[L]}</button>}
              </div>
            </Section>
          </div>
        </div>

        {/* Preview */}
        <div className={`${tab === 'letter' ? 'block' : 'hidden'} bg-slate-200/70 lg:block lg:h-[calc(100vh-7.5rem)] lg:overflow-y-auto`}>
          <div className="no-print flex flex-wrap items-center justify-between gap-2 px-4 pt-3 text-xs text-slate-600">
            <span className="flex items-center gap-1.5"><Wand2 size={14} className="shrink-0 text-brand-600" /> {CX.tapHint[L]}</span>
            <button className="btn-ghost btn-sm" onClick={improve} disabled={aiBusy}>{aiBusy ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />} {CX.improve[L]}</button>
          </div>
          <Scaled>{sheet('edit')}</Scaled>
        </div>
      </div>
      </>}

      {sending && (
        <Modal title={CX.sentTitle[L]} onClose={() => setSending(null)}
          footer={<div className="flex justify-end gap-2">
            <button className="btn-ghost" onClick={() => confirmSent(sending, null)}>{CX.noFollow[L]}</button>
            <button className="btn-primary" onClick={() => confirmSent(sending, follow || null)}>{CX.save[L]}</button>
          </div>}>
          <p className="mb-3 text-sm text-slate-600">{CX.sentAsk[L]}</p>
          <div className="flex flex-wrap items-center gap-2">
            {[7, 15, 30].map((d) => <button key={d} type="button" className={`btn-sm ${follow === addDaysIso(todayIso(), d) ? 'btn-soft' : 'btn-outline'}`} onClick={() => setFollow(addDaysIso(todayIso(), d))}>{inDays(d, L)}</button>)}
            <input type="date" className="input w-auto" value={follow} onChange={(e) => setFollow(e.target.value)} />
          </div>
        </Modal>
      )}
      {gallery && (
        <TemplateGallery
          lang={L} custom={custom}
          onClose={() => setGallery(false)}
          onPick={(t) => {
            if (typeof t === 'string') {
              const next = applyTemplate({ ...doc, template_id: t, kind: tplById(t)?.kind ?? 'letter', subject_auto: true, body_auto: true, to_auto: doc.to_auto, heading_auto: true, salutation_auto: true, closing_auto: true }, office, profile);
              setDoc(next);
            } else setDoc(fromCustom(doc, t));
            setDirty(true);
            setGallery(false);
          }}
        />
      )}
      {pick === 'officer' && (
        <PickModal resource="officers" title={CX.chooseOfficer[L]} onClose={() => setPick(null)}
          onPick={(r) => {
            const pre = doc.lang === 'en' ? '' : 'मा. ';
            const to = [r.name ? `${pre}${r.name}` : '', r.designation ? (r.name ? '' : pre) + String(r.designation) + ',' : '', r.department ? String(r.department) : ''].filter(Boolean).join('\n');
            set({ to, to_auto: false });
          }} />
      )}
      {pick === 'citizen' && (
        <PickModal resource="citizens" title={CX.fromCitizen[L]} onClose={() => setPick(null)}
          onPick={(r) => {
            const name = String(r.name ?? ''), addr = [r.address, r.village_ward].filter(Boolean).join(', ');
            const v = { ...doc.values };
            for (const f of tpl?.fields ?? []) {
              if (/(^|_)name$/.test(f.key) && !/(event|scheme|work|road|meeting|deceased|parent|relation)/.test(f.key)) v[f.key] = name;
              if (/address$/.test(f.key) || f.key === 'address') v[f.key] = addr;
            }
            set({ values: v });
          }} />
      )}
    </div>
  );
}

function fromCustom(d: LetterDoc, t: CustomTpl): LetterDoc {
  return { ...d, template_id: 'custom:' + t.id, kind: 'letter', lang: (t.lang as Lang) || d.lang, subject: t.subject ?? '', body: t.body, subject_auto: false, body_auto: false };
}

function Section({ title, right, children }: { title: string; right?: ReactNode; children: ReactNode }) {
  return (
    <section>
      <div className="mb-2 flex items-center justify-between gap-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</h3>
        {right}
      </div>
      {children}
    </section>
  );
}

function Labeled({ l, reset, children, L }: { l: string; reset?: () => void; children: ReactNode; L: Lang }) {
  return (
    <div>
      <div className="flex items-center justify-between">
        <label className="label">{l}</label>
        {reset && <button className="mb-1 flex items-center gap-1 text-[11px] font-medium text-brand-700 hover:underline" onClick={reset}><RotateCcw size={11} /> {CX.useFormatText[L]}</button>}
      </div>
      {children}
    </div>
  );
}

function Toggle({ checked, onChange, label, hint, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; disabled?: boolean }) {
  return (
    <label className={`flex items-start gap-3 ${disabled ? 'opacity-60' : 'cursor-pointer'}`}>
      <input type="checkbox" className="mt-1" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
      <span><span className="text-slate-800">{label}</span>{hint && <span className="block text-xs text-slate-500">{hint}</span>}</span>
    </label>
  );
}

/** Shows the A4 page scaled to the available width. */
export function Scaled({ children }: { children: ReactNode }) {
  const outer = useRef<HTMLDivElement>(null);
  const inner = useRef<HTMLDivElement>(null);
  const [s, setS] = useState(1);
  const [h, setH] = useState(1123);
  useLayoutEffect(() => {
    const o = outer.current, i = inner.current;
    if (!o || !i) return;
    const ro = new ResizeObserver(() => {
      const w = o.clientWidth - 32;
      const sc = Math.min(1, w / 794);
      setS(sc);
      setH(i.offsetHeight * sc);
    });
    ro.observe(o); ro.observe(i);
    return () => ro.disconnect();
  }, []);
  return (
    <div ref={outer} className="px-4 py-4">
      <div style={{ height: h, width: 794 * s }} className="mx-auto">
        <div ref={inner} style={{ transform: `scale(${s})`, transformOrigin: 'top left', width: 794 }} className="shadow-xl ring-1 ring-slate-300/60">
          {children}
        </div>
      </div>
    </div>
  );
}

export function TemplateGallery({ lang, custom, onPick, onClose }: { lang: Lang; custom: CustomTpl[]; onPick: (t: string | CustomTpl) => void; onClose: () => void }) {
  const L = lang;
  const [q, setQ] = useState('');
  const [cat, setCat] = useState<string>('all');
  const ql = q.trim().toLowerCase();
  const match = (t: Template) => !ql || Object.values(t.title).some((x) => x.toLowerCase().includes(ql));
  const list = TEMPLATES.filter((t) => (cat === 'all' || t.cat === cat) && match(t));
  // Gram plan: the 10 common formats; the rest show a lock (shared/features.ts 'letter_formats').
  const { office } = useOffice();
  const shut = (id: string) => !!office?.locked?.includes('letter_formats') && !BASIC_LETTERS.has(id);
  const mine = custom.filter((c) => (cat === 'all' || cat === 'mine') && (!ql || c.name.toLowerCase().includes(ql)));
  return (
    <Modal title={CX.gallery[L]} onClose={onClose} size="xl">
      <div className="mb-3 flex flex-wrap gap-2">
        <input autoFocus className="input max-w-xs" placeholder={CX.galleryFind[L]} value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="no-scrollbar mb-4 flex gap-1.5 overflow-x-auto">
        {[{ k: 'all', t: { en: 'All', mr: 'सर्व', hi: 'सभी' } }, ...CATEGORIES, { k: 'mine', t: { en: 'My formats', mr: 'माझे नमुने', hi: 'मेरे प्रारूप' } }].map((c) => (
          <button key={c.k} onClick={() => setCat(c.k)} className={`chip shrink-0 cursor-pointer px-3 py-1 ${cat === c.k ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'}`}>{c.t[lang]}</button>
        ))}
      </div>
      <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
        {cat !== 'mine' && list.map((t) => (
          <button key={t.id} onClick={() => (shut(t.id) ? toast(planLine(CX.formatLocked[L]), 'error') : onPick(t.id))} className={`group rounded-xl border border-slate-200 p-3 text-left transition hover:border-brand-400 hover:bg-brand-50/60 ${shut(t.id) ? 'opacity-60' : ''}`}>
            <div className="flex items-start gap-2.5">
              {shut(t.id) ? <Lock size={18} className="mt-0.5 shrink-0 text-slate-400" /> : <FileText size={18} className="mt-0.5 shrink-0 text-brand-600" />}
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-900">{t.title[lang]}</div>
                {lang === 'en' && <div className="mt-0.5 truncate text-xs text-slate-500">{t.title.mr}</div>}
                <div className="mt-1 text-[11px] text-slate-400">{CATEGORIES.find((c) => c.k === t.cat)?.t[lang]} · मराठी · हिंदी · English</div>
              </div>
            </div>
          </button>
        ))}
        {mine.map((c) => (
          <button key={c.id} onClick={() => onPick(c)} className="rounded-xl border border-dashed border-brand-300 p-3 text-left transition hover:bg-brand-50/60">
            <div className="flex items-start gap-2.5">
              <BookmarkPlus size={18} className="mt-0.5 shrink-0 text-brand-600" />
              <div className="min-w-0">
                <div className="text-sm font-medium text-slate-900">{c.name}</div>
                <div className="mt-0.5 truncate text-xs text-slate-500">{c.subject}</div>
                <div className="mt-1 text-[11px] text-slate-400">{CX.myFormat[L]} · {LANGS.find((l) => l.k === c.lang)?.l ?? ''}</div>
              </div>
            </div>
          </button>
        ))}
      </div>
      {cat === 'mine' && mine.length === 0 && <p className="py-8 text-center text-sm text-slate-500">{CX.noMine[L]}</p>}
      <p className="mt-4 flex items-center gap-1 text-xs text-slate-500"><ChevronDown size={12} className="shrink-0" /> {CX.builtIn[L]}</p>
    </Modal>
  );
}

/** Cancel instead of delete: the letter and its number stay in the register, with the reason. */
function CancelLetter({ base, id, refNo, L, onClose, onDone }: { base: string; id: string; refNo?: string | null; L: Lang; onClose: () => void; onDone: (reason: string) => void }) {
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function go(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try { await api.post(`${base}/letters/${id}/cancel`, { reason }); onDone(reason); } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }
  return (
    <Modal title={CX.cancelTitle[L]} onClose={onClose}
      footer={<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>{CX.keep[L]}</button><button className="btn-primary bg-none bg-red-600 hover:bg-red-700" form="cancel-letter" disabled={busy || reason.trim().length < 3}>{busy ? CX.cancelling[L] : CX.cancelLetter[L]}</button></div>}>
      <form id="cancel-letter" onSubmit={go} className="space-y-3">
        <ErrorNote error={error} />
        <p className="text-sm text-slate-600">{cancelInfo(refNo, L)}</p>
        <div>
          <label className="label">{CX.why[L]}</label>
          <textarea className="input min-h-20" autoFocus value={reason} onChange={(e) => setReason(e.target.value)} placeholder={CX.whyEg[L]} />
        </div>
      </form>
    </Modal>
  );
}

const cancelInfo = (refNo: string | null | undefined, L: Lang): ReactNode => (L === 'mr'
  ? <>पत्रे कधीही काढून टाकली जात नाहीत, त्यामुळे कार्यालयाकडे पूर्ण नोंद राहते. रद्द केलेले पत्र यादीत राहते आणि {refNo ? <>त्याचा जावक क्रमांक <b>{refNo}</b> नोंदवहीत "रद्द" म्हणून राहतो</> : 'त्यावर "रद्द" अशी खूण होते'}. यानंतर कोणालाही ते बदलता येणार नाही.</>
  : L === 'hi'
    ? <>पत्र कभी हटाए नहीं जाते, ताकि कार्यालय के पास पूरा रिकॉर्ड रहे. रद्द पत्र सूची में रहता है और {refNo ? <>उसका जावक क्रमांक <b>{refNo}</b> रजिस्टर में "रद्द" के रूप में रहता है</> : 'उस पर "रद्द" का निशान लगता है'}. इसके बाद कोई उसे बदल नहीं सकेगा.</>
    : <>Letters are never deleted, so the office keeps a full record. A cancelled letter stays in the list and{refNo ? <> its outward number <b>{refNo}</b> stays in the register marked cancelled</> : ' is marked cancelled'}. Nobody can edit it after this.</>);

/** Who created, numbered, changed, sent or cancelled the letter, and the earlier text of a numbered letter. */
function LetterHistory({ base, id, L, onClose }: { base: string; id: string; L: Lang; onClose: () => void }) {
  const [d, setD] = useState<{ activity: Row[]; revisions: Row[] } | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  useEffect(() => { api.get<{ activity: Row[]; revisions: Row[] }>(`${base}/letters/${id}/history`).then(setD).catch(() => setD({ activity: [], revisions: [] })); }, [base, id]);
  const when = (s: unknown) => dateTimeIn(String(s).replace(' ', 'T') + 'Z', L);
  return (
    <Drawer title={CX.history[L]} subtitle={CX.historySub[L]} onClose={onClose}>
      {!d ? <Spinner /> : (
        <div className="space-y-5">
          <ol className="relative space-y-3 border-l-2 border-slate-100 pl-4">
            {d.activity.length === 0 && <li className="text-sm text-slate-500">{CX.noChanges[L]}</li>}
            {d.activity.map((a, i) => (
              <li key={i} className="text-sm">
                <span className="absolute -left-[5px] mt-1.5 h-2 w-2 rounded-full bg-brand-500" />
                <div className="text-xs text-slate-400">{when(a.created_at)}</div>
                <div><b>{String(a.full_name ?? CX.admin[L])}</b> <span className="text-slate-600">{BY[L]}{ACTION_L[String(a.action)]?.[L] ?? label(a.action)}</span></div>
                {a.summary ? <div className="text-xs text-slate-500">{String(a.summary)}</div> : null}
              </li>
            ))}
          </ol>
          {d.revisions.length > 0 && (
            <div>
              <h4 className="mb-2 text-sm font-semibold">{CX.earlier[L]}</h4>
              <div className="space-y-2">
                {d.revisions.map((r) => (
                  <div key={r.id} className="rounded-xl border border-slate-200">
                    <button className="flex w-full items-center justify-between gap-2 px-3 py-2 text-left text-sm" onClick={() => setOpen(open === r.id ? null : r.id)}>
                      <span>{beforeChange(when(r.created_at), String(r.full_name ?? ''), L)}</span>
                      <span className="shrink-0 text-xs text-brand-700">{open === r.id ? CX.hide[L] : CX.showText[L]}</span>
                    </button>
                    {open === r.id && <div className="whitespace-pre-wrap border-t border-slate-100 bg-slate-50 px-3 py-2 text-[13px] text-slate-700"><b>{String(r.subject ?? '')}</b>{'\n'}{String(r.addressed_to ?? '')}{'\n\n'}{String(r.body ?? '')}</div>}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </Drawer>
  );
}
const ACTION_L: Record<string, L3> = {
  create: T('created the letter', 'पत्र तयार केले', 'पत्र बनाया'), update: T('changed the letter', 'पत्र बदलले', 'पत्र बदला'),
  finalize: T('gave the outward number', 'जावक क्रमांक दिला', 'जावक क्रमांक दिया'), cancel: T('cancelled the letter', 'पत्र रद्द केले', 'पत्र रद्द किया'),
  admin_delete: T('deleted the letter', 'पत्र काढून टाकले', 'पत्र हटाया'),
};
// "<name> यांनी पत्र बदलले", "<name> ने पत्र बदला".
const BY: L3 = { en: '', mr: 'यांनी ', hi: 'ने ' };
const beforeChange = (when: string, who: string, L: Lang): ReactNode => (L === 'mr' ? <><b>{when}</b> रोजी {who} यांनी बदल करण्यापूर्वी</>
  : L === 'hi' ? <><b>{when}</b> को {who} द्वारा बदलाव से पहले</> : <>Before the change on <b>{when}</b> by {who}</>);
