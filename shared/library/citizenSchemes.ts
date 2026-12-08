// A short guide to common government schemes: who they are for, documents usually asked, and where to apply.
// Rules and limits change, so the screen always points to the official site. An amount is given only where it was checked on an official page
// (or two reliable sources); each entry in ./schemes/ has a source comment with the date it was checked.
import { T, type L3, type Lang } from './types';
import { FARMERS } from './schemes/farmers';
import { HOUSING } from './schemes/housing';
import { HEALTH } from './schemes/health';
import { WOMEN } from './schemes/women';
import { PENSION } from './schemes/pension';
import { INSURANCE } from './schemes/insurance';
import { STUDENTS } from './schemes/students';
import { BUSINESS } from './schemes/business';
import { WORKERS } from './schemes/workers';
import { DOCUMENTS } from './schemes/documents';
import { DISABILITY } from './schemes/disability';
import { SENIORS } from './schemes/seniors';
import { YOUTH } from './schemes/youth';

export const DOCS: Record<string, L3> = {
  aadhaar: T('Aadhaar card', 'आधार कार्ड', 'आधार कार्ड'),
  ration: T('Ration card', 'रेशन कार्ड', 'राशन कार्ड'),
  bank: T('Bank passbook (Aadhaar-linked account)', 'बँक पासबुक (आधार लिंक खाते)', 'बैंक पासबुक (आधार से जुड़ा खाता)'),
  photo: T('Passport-size photo', 'पासपोर्ट आकाराचा फोटो', 'पासपोर्ट साइज फोटो'),
  mobile: T('Mobile number linked to Aadhaar', 'आधारशी लिंक मोबाईल नंबर', 'आधार से जुड़ा मोबाइल नंबर'),
  income: T('Income certificate (Tahsildar)', 'उत्पन्नाचा दाखला (तहसीलदार)', 'आय प्रमाणपत्र (तहसीलदार)'),
  caste: T('Caste certificate', 'जातीचा दाखला', 'जाति प्रमाणपत्र'),
  domicile: T('Domicile / residence certificate', 'अधिवास / रहिवासी दाखला', 'निवास प्रमाणपत्र'),
  age: T('Age proof (birth certificate / school leaving)', 'वयाचा पुरावा (जन्म दाखला / शाळा सोडल्याचा दाखला)', 'आयु प्रमाण (जन्म प्रमाणपत्र / स्कूल छोड़ने का प्रमाणपत्र)'),
  land: T('7/12 extract and 8-A (land record)', '७/१२ उतारा व ८-अ', '7/12 उतारा व 8-अ (भू-अभिलेख)'),
  sowing: T('Sowing declaration / crop details', 'पेरणी स्वयंघोषणापत्र / पीक तपशील', 'बुवाई घोषणा / फसल विवरण'),
  job_card: T('Rural job guarantee job card (earlier MGNREGA)', 'ग्रामीण रोजगार हमी जॉब कार्ड (पूर्वीचे मनरेगा)', 'ग्रामीण रोजगार गारंटी जॉब कार्ड (पहले मनरेगा)'),
  no_house: T('Self-declaration of no pucca house', 'पक्के घर नसल्याचे स्वयंघोषणापत्र', 'पक्का मकान न होने का स्व-घोषणा पत्र'),
  no_lpg: T('Declaration of no LPG connection in the family', 'कुटुंबात गॅस जोडणी नसल्याचे घोषणापत्र', 'परिवार में LPG कनेक्शन न होने का घोषणा पत्र'),
  death: T("Spouse's death certificate (for widows)", 'पतीचा मृत्यू दाखला (विधवांसाठी)', 'पति का मृत्यु प्रमाणपत्र (विधवाओं के लिए)'),
  disability: T('Disability certificate (UDID)', 'दिव्यांग प्रमाणपत्र (UDID)', 'दिव्यांग प्रमाणपत्र (UDID)'),
  pan: T('PAN card', 'पॅन कार्ड', 'पैन कार्ड'),
  birth_girl: T("Girl's birth certificate", 'मुलीचा जन्म दाखला', 'बालिका का जन्म प्रमाणपत्र'),
  vending: T('Vending certificate or recommendation letter from the municipal body', 'फेरीवाला प्रमाणपत्र किंवा नगरपालिकेचे शिफारस पत्र', 'वेंडिंग प्रमाणपत्र या नगर निकाय का अनुशंसा पत्र'),
  business: T('Business proof and quotation of items to buy', 'व्यवसायाचा पुरावा व खरेदीचे कोटेशन', 'व्यवसाय प्रमाण व खरीद का कोटेशन'),
  bank_statement: T('Bank statement (last 6 months)', 'बँक स्टेटमेंट (मागील ६ महिने)', 'बैंक स्टेटमेंट (पिछले 6 महीने)'),
  work_90: T('Certificate of 90 days of construction work in the last year', 'मागील वर्षात ९० दिवस बांधकाम केल्याचे प्रमाणपत्र', 'पिछले वर्ष 90 दिन निर्माण कार्य का प्रमाणपत्र'),
  marksheet: T('Previous year marksheet', 'मागील वर्षाची गुणपत्रिका', 'पिछले वर्ष की अंकसूची'),
  fees: T('Admission / fee receipt', 'प्रवेश / फी पावती', 'प्रवेश / शुल्क रसीद'),
  declaration: T('Self-declaration form', 'स्वयंघोषणापत्र', 'स्व-घोषणा पत्र'),
  property: T('Property / plot document', 'जागेचा / मालमत्तेचा पुरावा', 'भूखंड / संपत्ति दस्तावेज'),
  farmer_id: T('AgriStack Farmer ID', 'ॲग्रिस्टॅक शेतकरी ओळख क्रमांक (फार्मर आयडी)', 'एग्रीस्टैक किसान आईडी (फार्मर आईडी)'),
  gram_sabha: T('Gram Sabha resolution / recommendation', 'ग्रामसभेचा ठराव / शिफारस', 'ग्राम सभा का प्रस्ताव / अनुशंसा'),
  hospital_estimate: T('Hospital estimate of treatment cost', 'रुग्णालयाचे उपचार खर्चाचे अंदाजपत्रक', 'अस्पताल का इलाज खर्च का अनुमान पत्र'),
  medical_reports: T('Medical reports and doctor certificate', 'वैद्यकीय अहवाल व डॉक्टरांचे प्रमाणपत्र', 'मेडिकल रिपोर्ट व डॉक्टर का प्रमाणपत्र'),
  family_planning: T('Family planning (sterilisation) certificate, where asked', 'कुटुंब नियोजन शस्त्रक्रिया प्रमाणपत्र (लागू असल्यास)', 'परिवार नियोजन (नसबंदी) प्रमाणपत्र, जहां लागू हो'),
  mcp_card: T('Pregnancy registration / mother and child (MCP) card', 'गर्भधारणा नोंदणी / माता-बाल संरक्षण (MCP) कार्ड', 'गर्भावस्था पंजीकरण / मातृ-शिशु सुरक्षा (MCP) कार्ड'),
  death_cert: T('Death certificate', 'मृत्यू दाखला', 'मृत्यु प्रमाणपत्र'),
  accident_papers: T('Police FIR / panchnama and post-mortem report (for accidental death)', 'पोलीस एफआयआर / पंचनामा व शवविच्छेदन अहवाल (अपघाती मृत्यूसाठी)', 'पुलिस FIR / पंचनामा व पोस्टमार्टम रिपोर्ट (दुर्घटना में मृत्यु हेतु)'),
  bpl: T('Extract showing the family in the BPL list', 'दारिद्र्यरेषेखालील (बीपीएल) यादीतील नावाचा उतारा', 'बीपीएल सूची में नाम का उद्धरण'),
  e_peek: T('e-Pik Pahani crop entry for the season', 'हंगामाची ई-पीक पाहणी नोंद', 'मौसम की ई-पीक पाहणी (फसल) प्रविष्टि'),
  address: T('Address proof (electricity bill, rent agreement or similar)', 'पत्त्याचा पुरावा (वीज बिल, भाडेकरार इ.)', 'पते का प्रमाण (बिजली बिल, किराया अनुबंध आदि)'),
  electricity_bill: T('Latest electricity bill (consumer number)', 'अलीकडील वीज बिल (ग्राहक क्रमांक)', 'हाल का बिजली बिल (उपभोक्ता क्रमांक)'),
  college_noc: T('No-objection certificate from the college (final-year students)', 'महाविद्यालयाचे ना-हरकत प्रमाणपत्र (अंतिम वर्षाचे विद्यार्थी)', 'कॉलेज का अनापत्ति प्रमाणपत्र (अंतिम वर्ष के विद्यार्थी)'),
  marriage_cert: T('Marriage registration certificate', 'विवाह नोंदणी प्रमाणपत्र', 'विवाह पंजीकरण प्रमाणपत्र'),
  birth_child: T("Child's birth certificate", 'मुलाचा जन्म दाखला', 'बच्चे का जन्म प्रमाणपत्र'),
  rc_removal: T('Proof that names were removed from any old ration card', 'जुन्या शिधापत्रिकेतून नाव कमी केल्याचा दाखला (असल्यास)', 'पुराने राशन कार्ड से नाम हटाने का प्रमाण (यदि हो)'),
};

export type SchemeCat = 'farmers' | 'housing' | 'health' | 'women' | 'pension' | 'insurance' | 'students' | 'business' | 'workers' | 'disability' | 'seniors' | 'youth' | 'documents';
export const SCHEME_CATS: { k: SchemeCat; t: L3 }[] = [
  { k: 'farmers', t: T('Farmers', 'शेतकरी', 'किसान') },
  { k: 'housing', t: T('Housing', 'घरकुल', 'आवास') },
  { k: 'health', t: T('Health', 'आरोग्य', 'स्वास्थ्य') },
  { k: 'women', t: T('Women & girls', 'महिला व मुली', 'महिला व बालिका') },
  { k: 'pension', t: T('Pension & support', 'निवृत्तिवेतन व अर्थसहाय्य', 'पेंशन व सहायता') },
  { k: 'insurance', t: T('Insurance', 'विमा', 'बीमा') },
  { k: 'students', t: T('Students', 'विद्यार्थी', 'विद्यार्थी') },
  { k: 'business', t: T('Self-employment', 'स्वयंरोजगार', 'स्वरोजगार') },
  { k: 'workers', t: T('Workers', 'कामगार', 'श्रमिक') },
  { k: 'disability', t: T('Persons with disability', 'दिव्यांग', 'दिव्यांगजन') },
  { k: 'seniors', t: T('Senior citizens', 'ज्येष्ठ नागरिक', 'वरिष्ठ नागरिक') },
  { k: 'youth', t: T('Youth & skills', 'युवक व कौशल्य', 'युवा व कौशल') },
  { k: 'documents', t: T('Ration & documents', 'रेशन व दाखले', 'राशन व दस्तावेज') },
];

export type Scheme = {
  id: string; cat: SchemeCat; scope: 'central' | 'maharashtra'; name: L3; who: L3; docs: string[]; where: L3; url?: string;
  /** Extra words people use when asking for this help (lower case; English, Marathi, Hindi, and Marathi/Hindi in English letters). Used by the scheme finder. */
  keywords?: string[];
};

export const SCHEMES: Scheme[] = [
  ...FARMERS, ...HOUSING, ...HEALTH, ...WOMEN, ...PENSION, ...INSURANCE, ...STUDENTS, ...BUSINESS, ...WORKERS, ...DISABILITY, ...SENIORS, ...YOUTH, ...DOCUMENTS,
];

/** The checklist as plain text for WhatsApp. */
export function schemeText(s: Scheme, L: Lang) {
  const h = L === 'mr' ? ['लागणारी कागदपत्रे', 'अर्ज कुठे करावा', 'अधिकृत माहिती'] : L === 'hi' ? ['आवश्यक दस्तावेज़', 'आवेदन कहाँ करें', 'आधिकारिक जानकारी'] : ['Documents usually needed', 'Where to apply', 'Official site'];
  return [`*${s.name[L]}*`, s.who[L], '', `${h[0]}:`, ...s.docs.map((d, i) => `${i + 1}. ${DOCS[d]?.[L] ?? d}`), '', `${h[1]}: ${s.where[L]}`, s.url ? `${h[2]}: ${s.url}` : ''].filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n').trim();
}
