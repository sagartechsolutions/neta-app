// A short guide to common government schemes: who they are for, documents usually asked, and where to apply.
// Rules and limits change, so the screen always points to the official site. Amounts are left out on purpose.
import { T, type L3, type Lang } from './types';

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
  job_card: T('MGNREGA job card', 'मनरेगा जॉब कार्ड', 'मनरेगा जॉब कार्ड'),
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
};

export type SchemeCat = 'farmers' | 'housing' | 'health' | 'women' | 'pension' | 'insurance' | 'students' | 'business' | 'workers';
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
];

export type Scheme = {
  id: string; cat: SchemeCat; scope: 'central' | 'maharashtra'; name: L3; who: L3; docs: string[]; where: L3; url?: string;
  /** Extra words people use when asking for this help (lower case; English, Marathi, Hindi, and Marathi/Hindi in English letters). Used by the scheme finder. */
  keywords?: string[];
};

export const SCHEMES: Scheme[] = [
  { id: 'pm_kisan', cat: 'farmers', scope: 'central', name: T('PM-KISAN income support', 'पीएम किसान सन्मान निधी', 'पीएम किसान सम्मान निधि'),
    who: T('Farmer families owning cultivable land; money comes in instalments to the bank account.', 'लागवडीयोग्य जमीन असलेली शेतकरी कुटुंबे; रक्कम हप्त्यांमध्ये थेट बँक खात्यात.', 'खेती योग्य भूमि वाले किसान परिवार; राशि किश्तों में सीधे बैंक खाते में.'),
    docs: ['aadhaar', 'land', 'bank', 'mobile'], where: T('PM-KISAN portal, CSC centre, or Talathi / agriculture assistant', 'पीएम किसान पोर्टल, सीएससी केंद्र किंवा तलाठी / कृषी सहाय्यक', 'पीएम किसान पोर्टल, CSC केंद्र या पटवारी / कृषि सहायक'), url: 'https://pmkisan.gov.in' },
  { id: 'pmfby', cat: 'farmers', scope: 'central', name: T('PM Fasal Bima (crop insurance)', 'प्रधानमंत्री पीक विमा योजना', 'प्रधानमंत्री फसल बीमा योजना'),
    who: T('Farmers growing notified crops; enrol before the season deadline. Report crop loss quickly.', 'अधिसूचित पिके घेणारे शेतकरी; हंगामाच्या मुदतीपूर्वी नोंदणी. नुकसान झाल्यास लगेच कळवा.', 'अधिसूचित फसलें उगाने वाले किसान; मौसम की अंतिम तिथि से पहले पंजीकरण. नुकसान तुरंत बताएं.'),
    docs: ['aadhaar', 'land', 'sowing', 'bank'], where: T('Bank, CSC centre or the crop insurance portal', 'बँक, सीएससी केंद्र किंवा पीक विमा पोर्टल', 'बैंक, CSC केंद्र या फसल बीमा पोर्टल'), url: 'https://pmfby.gov.in' },
  { id: 'mahadbt_farmer', cat: 'farmers', scope: 'maharashtra', name: T('MahaDBT farmer schemes (drip, machinery, etc.)', 'महाडीबीटी शेतकरी योजना (ठिबक, यंत्रे इ.)', 'महाडीबीटी किसान योजनाएं (ड्रिप, मशीनरी आदि)'),
    who: T('Farmers in Maharashtra applying for subsidy on irrigation, machinery and other inputs, chosen by lottery.', 'ठिबक, यंत्रसामग्री व इतर बाबींवर अनुदानासाठी अर्ज करणारे महाराष्ट्रातील शेतकरी; सोडतीद्वारे निवड.', 'सिंचाई, मशीनरी आदि पर अनुदान हेतु आवेदन करने वाले महाराष्ट्र के किसान; लॉटरी से चयन.'),
    docs: ['aadhaar', 'land', 'bank', 'caste'], where: T('MahaDBT portal or CSC / Aaple Sarkar centre', 'महाडीबीटी पोर्टल किंवा सीएससी / आपले सरकार केंद्र', 'महाडीबीटी पोर्टल या CSC / आपले सरकार केंद्र'), url: 'https://mahadbt.maharashtra.gov.in' },
  { id: 'pmay_g', cat: 'housing', scope: 'central', name: T('PM Awas Yojana – Gramin', 'प्रधानमंत्री आवास योजना – ग्रामीण', 'प्रधानमंत्री आवास योजना – ग्रामीण'),
    who: T('Rural families without a house or living in a kutcha house, as per the survey list.', 'घर नसलेली किंवा कच्च्या घरात राहणारी ग्रामीण कुटुंबे (सर्वेक्षण यादीनुसार).', 'बिना मकान या कच्चे मकान में रहने वाले ग्रामीण परिवार (सर्वेक्षण सूची अनुसार).'),
    docs: ['aadhaar', 'job_card', 'bank', 'ration'], where: T('Gram Panchayat and Panchayat Samiti (BDO)', 'ग्रामपंचायत व पंचायत समिती (गटविकास अधिकारी)', 'ग्राम पंचायत व पंचायत समिति (BDO)'), url: 'https://pmayg.nic.in' },
  { id: 'pmay_u', cat: 'housing', scope: 'central', name: T('PM Awas Yojana – Urban', 'प्रधानमंत्री आवास योजना – शहरी', 'प्रधानमंत्री आवास योजना – शहरी'),
    who: T('Urban families of the eligible income groups who do not own a pucca house anywhere in India.', 'देशात कोठेही पक्के घर नसलेली पात्र उत्पन्न गटातील शहरी कुटुंबे.', 'देश में कहीं पक्का मकान न रखने वाले पात्र आय वर्ग के शहरी परिवार.'),
    docs: ['aadhaar', 'income', 'bank', 'photo', 'no_house'], where: T('Municipal corporation / council or the PMAY-Urban portal', 'महानगरपालिका / नगरपरिषद किंवा पीएमएवाय-शहरी पोर्टल', 'नगर निगम / परिषद या PMAY-शहरी पोर्टल'), url: 'https://pmay-urban.gov.in' },
  { id: 'ramai', cat: 'housing', scope: 'maharashtra', name: T('Ramai Awas Yojana', 'रमाई आवास योजना', 'रमाई आवास योजना'),
    who: T('Houseless Scheduled Caste and Neo-Buddhist families in Maharashtra within the income limit.', 'उत्पन्न मर्यादेतील बेघर अनुसूचित जाती व नवबौद्ध कुटुंबे (महाराष्ट्र).', 'आय सीमा के भीतर बेघर अनुसूचित जाति व नवबौद्ध परिवार (महाराष्ट्र).'),
    docs: ['aadhaar', 'caste', 'income', 'property', 'bank', 'ration'], where: T('Panchayat Samiti (rural) or municipal body (urban)', 'पंचायत समिती (ग्रामीण) किंवा नगरपालिका (शहरी)', 'पंचायत समिति (ग्रामीण) या नगर निकाय (शहरी)') },
  { id: 'pmjay', cat: 'health', scope: 'central', name: T('Ayushman Bharat PM-JAY (health card)', 'आयुष्मान भारत – प्रधानमंत्री जन आरोग्य योजना', 'आयुष्मान भारत – प्रधानमंत्री जन आरोग्य योजना'),
    who: T('Eligible families get cashless treatment at empanelled hospitals. Make the Ayushman card in advance.', 'पात्र कुटुंबांना अंगीकृत रुग्णालयांत कॅशलेस उपचार. आयुष्मान कार्ड आधीच काढून ठेवा.', 'पात्र परिवारों को सूचीबद्ध अस्पतालों में कैशलेस इलाज. आयुष्मान कार्ड पहले से बनवाएं.'),
    docs: ['aadhaar', 'ration', 'mobile'], where: T('Arogya Mitra at an empanelled hospital, CSC centre or the beneficiary portal', 'अंगीकृत रुग्णालयातील आरोग्य मित्र, सीएससी केंद्र किंवा लाभार्थी पोर्टल', 'सूचीबद्ध अस्पताल में आरोग्य मित्र, CSC केंद्र या लाभार्थी पोर्टल'), url: 'https://beneficiary.nha.gov.in' },
  { id: 'mjpjay', cat: 'health', scope: 'maharashtra', name: T('Mahatma Jyotirao Phule Jan Arogya Yojana', 'महात्मा ज्योतिराव फुले जन आरोग्य योजना', 'महात्मा ज्योतिराव फुले जन आरोग्य योजना'),
    who: T('Families in Maharashtra get cashless treatment for listed illnesses at empanelled hospitals.', 'महाराष्ट्रातील कुटुंबांना यादीतील आजारांवर अंगीकृत रुग्णालयांत कॅशलेस उपचार.', 'महाराष्ट्र के परिवारों को सूचीबद्ध बीमारियों का सूचीबद्ध अस्पतालों में कैशलेस इलाज.'),
    docs: ['ration', 'aadhaar'], where: T('Arogya Mitra at an empanelled hospital', 'अंगीकृत रुग्णालयातील आरोग्य मित्र', 'सूचीबद्ध अस्पताल में आरोग्य मित्र'), url: 'https://www.jeevandayee.gov.in' },
  { id: 'ladki_bahin', cat: 'women', scope: 'maharashtra', name: T('Mukhyamantri Majhi Ladki Bahin Yojana', 'मुख्यमंत्री माझी लाडकी बहीण योजना', 'मुख्यमंत्री माझी लाडकी बहीण योजना'),
    who: T('Women of Maharashtra within the age and family income limits get monthly help in their bank account.', 'वय व कौटुंबिक उत्पन्न मर्यादेतील महाराष्ट्रातील महिलांना दरमहा बँक खात्यात मदत.', 'आयु व पारिवारिक आय सीमा के भीतर महाराष्ट्र की महिलाओं को हर माह बैंक खाते में सहायता.'),
    docs: ['aadhaar', 'domicile', 'income', 'bank', 'photo', 'declaration'], where: T('Ladki Bahin portal / app, Anganwadi worker or ward office', 'लाडकी बहीण पोर्टल / ॲप, अंगणवाडी सेविका किंवा प्रभाग कार्यालय', 'लाडकी बहीण पोर्टल / ऐप, आंगनवाड़ी कार्यकर्ता या वार्ड कार्यालय'), url: 'https://ladakibahin.maharashtra.gov.in' },
  { id: 'ujjwala', cat: 'women', scope: 'central', name: T('PM Ujjwala Yojana (LPG connection)', 'प्रधानमंत्री उज्ज्वला योजना (गॅस जोडणी)', 'प्रधानमंत्री उज्ज्वला योजना (LPG कनेक्शन)'),
    who: T('Adult women of poor households that have no LPG connection.', 'गॅस जोडणी नसलेल्या गरीब कुटुंबातील प्रौढ महिला.', 'बिना LPG कनेक्शन वाले गरीब परिवारों की वयस्क महिलाएं.'),
    docs: ['aadhaar', 'ration', 'bank', 'photo', 'no_lpg'], where: T('Nearest LPG distributor or the Ujjwala portal', 'जवळचा गॅस वितरक किंवा उज्ज्वला पोर्टल', 'निकटतम LPG वितरक या उज्ज्वला पोर्टल'), url: 'https://www.pmuy.gov.in' },
  { id: 'sukanya', cat: 'women', scope: 'central', name: T('Sukanya Samriddhi account', 'सुकन्या समृद्धी खाते', 'सुकन्या समृद्धि खाता'),
    who: T('Savings account for a girl child below 10 years, opened by a parent.', '१० वर्षांखालील मुलीसाठी पालकांनी उघडायचे बचत खाते.', '10 वर्ष से कम आयु की बालिका के लिए अभिभावक द्वारा खोला जाने वाला बचत खाता.'),
    docs: ['birth_girl', 'aadhaar', 'pan', 'photo'], where: T('Post office or bank', 'पोस्ट ऑफिस किंवा बँक', 'डाकघर या बैंक'), url: 'https://www.indiapost.gov.in' },
  { id: 'sgnay', cat: 'pension', scope: 'maharashtra', name: T('Sanjay Gandhi Niradhar Anudan Yojana', 'संजय गांधी निराधार अनुदान योजना', 'संजय गांधी निराधार अनुदान योजना'),
    who: T('Destitute persons within the income limit: widows, disabled, orphans, people with serious illness and others.', 'उत्पन्न मर्यादेतील निराधार व्यक्ती: विधवा, दिव्यांग, अनाथ, गंभीर आजारी व इतर.', 'आय सीमा के भीतर निराश्रित: विधवा, दिव्यांग, अनाथ, गंभीर रोगी आदि.'),
    docs: ['aadhaar', 'age', 'income', 'domicile', 'bank', 'ration', 'death', 'disability'], where: T('Tahsil office (Sanjay Gandhi Yojana branch) or Aaple Sarkar centre', 'तहसील कार्यालय (संजय गांधी योजना शाखा) किंवा आपले सरकार केंद्र', 'तहसील कार्यालय (संजय गांधी योजना शाखा) या आपले सरकार केंद्र'), url: 'https://sjsa.maharashtra.gov.in' },
  { id: 'shravanbal', cat: 'pension', scope: 'maharashtra', name: T('Shravanbal Seva State Pension Yojana', 'श्रावणबाळ सेवा राज्य निवृत्तिवेतन योजना', 'श्रावणबाळ सेवा राज्य पेंशन योजना'),
    who: T('Senior citizens aged 65 and above within the income limit.', 'उत्पन्न मर्यादेतील ६५ वर्षे व त्यावरील ज्येष्ठ नागरिक.', 'आय सीमा के भीतर 65 वर्ष व अधिक आयु के वरिष्ठ नागरिक.'),
    docs: ['aadhaar', 'age', 'income', 'domicile', 'bank', 'ration'], where: T('Tahsil office or Aaple Sarkar centre', 'तहसील कार्यालय किंवा आपले सरकार केंद्र', 'तहसील कार्यालय या आपले सरकार केंद्र'), url: 'https://sjsa.maharashtra.gov.in' },
  { id: 'apy', cat: 'pension', scope: 'central', name: T('Atal Pension Yojana', 'अटल निवृत्तिवेतन योजना', 'अटल पेंशन योजना'),
    who: T('Savings-linked pension for people aged 18 to 40 with a bank or post office account.', 'बँक किंवा पोस्ट खाते असलेल्या १८ ते ४० वयोगटासाठी बचतीवर आधारित निवृत्तिवेतन.', 'बैंक या डाकघर खाते वाले 18 से 40 आयु वर्ग के लिए बचत आधारित पेंशन.'),
    docs: ['aadhaar', 'bank', 'mobile'], where: T('Bank or post office where the account is', 'खाते असलेली बँक किंवा पोस्ट ऑफिस', 'खाते वाला बैंक या डाकघर'), url: 'https://jansuraksha.gov.in' },
  { id: 'pmjjby', cat: 'insurance', scope: 'central', name: T('PM Jeevan Jyoti Bima (life cover)', 'प्रधानमंत्री जीवन ज्योती विमा योजना', 'प्रधानमंत्री जीवन ज्योति बीमा योजना'),
    who: T('Low-cost yearly life insurance for bank account holders aged 18 to 50, paid by auto-debit.', '१८ ते ५० वयोगटातील खातेदारांसाठी कमी हप्त्याचा वार्षिक जीवन विमा (खात्यातून आपोआप कपात).', '18 से 50 आयु के खाताधारकों के लिए कम प्रीमियम का वार्षिक जीवन बीमा (ऑटो-डेबिट).'),
    docs: ['aadhaar', 'bank'], where: T('Bank or post office', 'बँक किंवा पोस्ट ऑफिस', 'बैंक या डाकघर'), url: 'https://jansuraksha.gov.in' },
  { id: 'pmsby', cat: 'insurance', scope: 'central', name: T('PM Suraksha Bima (accident cover)', 'प्रधानमंत्री सुरक्षा विमा योजना', 'प्रधानमंत्री सुरक्षा बीमा योजना'),
    who: T('Very low-cost yearly accident insurance for bank account holders aged 18 to 70.', '१८ ते ७० वयोगटातील खातेदारांसाठी अतिशय कमी हप्त्याचा वार्षिक अपघात विमा.', '18 से 70 आयु के खाताधारकों के लिए बहुत कम प्रीमियम का वार्षिक दुर्घटना बीमा.'),
    docs: ['aadhaar', 'bank'], where: T('Bank or post office', 'बँक किंवा पोस्ट ऑफिस', 'बैंक या डाकघर'), url: 'https://jansuraksha.gov.in' },
  { id: 'post_matric', cat: 'students', scope: 'maharashtra', name: T('Post-matric scholarships (MahaDBT)', 'मॅट्रिकोत्तर शिष्यवृत्ती (महाडीबीटी)', 'मैट्रिकोत्तर छात्रवृत्ति (महाडीबीटी)'),
    who: T('College students of SC, ST, OBC, VJNT, SBC and other eligible categories within the income limit.', 'उत्पन्न मर्यादेतील अनुसूचित जाती, जमाती, इतर मागास, विजाभज, विमाप्र व इतर पात्र प्रवर्गातील महाविद्यालयीन विद्यार्थी.', 'आय सीमा के भीतर SC, ST, OBC, VJNT, SBC व अन्य पात्र वर्गों के कॉलेज विद्यार्थी.'),
    docs: ['aadhaar', 'caste', 'income', 'domicile', 'marksheet', 'fees', 'bank'], where: T('MahaDBT portal; the college verifies the form', 'महाडीबीटी पोर्टल; महाविद्यालय अर्ज तपासते', 'महाडीबीटी पोर्टल; कॉलेज आवेदन सत्यापित करता है'), url: 'https://mahadbt.maharashtra.gov.in' },
  { id: 'mudra', cat: 'business', scope: 'central', name: T('PM Mudra loan', 'प्रधानमंत्री मुद्रा कर्ज', 'प्रधानमंत्री मुद्रा ऋण'),
    who: T('Loans without collateral for small shops, services, trades and micro units.', 'लहान दुकाने, सेवा, व्यवसाय व सूक्ष्म उद्योगांसाठी तारणाशिवाय कर्ज.', 'छोटी दुकानों, सेवाओं, व्यापार व सूक्ष्म इकाइयों के लिए बिना गारंटी ऋण.'),
    docs: ['aadhaar', 'pan', 'business', 'bank_statement', 'photo'], where: T('Any bank branch or the Udyamimitra portal', 'कोणतीही बँक शाखा किंवा उद्यममित्र पोर्टल', 'कोई भी बैंक शाखा या उद्यमीमित्र पोर्टल'), url: 'https://www.mudra.org.in' },
  { id: 'svanidhi', cat: 'business', scope: 'central', name: T('PM SVANidhi (street vendors)', 'पीएम स्वनिधी (फेरीवाले)', 'पीएम स्वनिधि (रेहड़ी-पटरी विक्रेता)'),
    who: T('Street vendors in towns and cities get small working-capital loans, with higher loans on timely repayment.', 'शहरी फेरीवाल्यांना खेळत्या भांडवलासाठी लहान कर्ज; वेळेवर परतफेडीनंतर मोठे कर्ज.', 'शहरी रेहड़ी-पटरी विक्रेताओं को कार्यशील पूंजी हेतु छोटा ऋण; समय पर चुकाने पर बड़ा ऋण.'),
    docs: ['aadhaar', 'vending', 'bank', 'mobile'], where: T('Municipal office, bank or the SVANidhi portal', 'नगरपालिका कार्यालय, बँक किंवा स्वनिधी पोर्टल', 'नगर निकाय कार्यालय, बैंक या स्वनिधि पोर्टल'), url: 'https://pmsvanidhi.mohua.gov.in' },
  { id: 'vishwakarma', cat: 'business', scope: 'central', name: T('PM Vishwakarma (artisans)', 'पीएम विश्वकर्मा (कारागीर)', 'पीएम विश्वकर्मा (कारीगर)'),
    who: T('Traditional artisans and craftspeople in the listed trades: training, toolkit help and loans.', 'यादीतील पारंपरिक कारागीर व कलाकार: प्रशिक्षण, अवजारे व कर्ज.', 'सूचीबद्ध व्यवसायों के पारंपरिक कारीगर: प्रशिक्षण, टूलकिट व ऋण.'),
    docs: ['aadhaar', 'mobile', 'bank', 'ration'], where: T('CSC centre; verified by Gram Panchayat / municipal body', 'सीएससी केंद्र; ग्रामपंचायत / नगरपालिका पडताळणी करते', 'CSC केंद्र; ग्राम पंचायत / नगर निकाय सत्यापन करते'), url: 'https://pmvishwakarma.gov.in' },
  { id: 'bocw', cat: 'workers', scope: 'maharashtra', name: T('Construction workers welfare board (registration)', 'बांधकाम कामगार कल्याण मंडळ (नोंदणी)', 'भवन निर्माण श्रमिक कल्याण बोर्ड (पंजीकरण)'),
    who: T('Construction workers aged 18 to 60 with 90 days of work in the past year; registered workers get welfare benefits.', 'मागील वर्षात ९० दिवस काम केलेले १८ ते ६० वयोगटातील बांधकाम कामगार; नोंदणीकृत कामगारांना कल्याणकारी लाभ.', 'पिछले वर्ष 90 दिन काम करने वाले 18 से 60 आयु के निर्माण श्रमिक; पंजीकृत श्रमिकों को कल्याण लाभ.'),
    docs: ['aadhaar', 'work_90', 'age', 'bank', 'photo'], where: T('Board portal or the district labour office', 'मंडळाचे पोर्टल किंवा जिल्हा कामगार कार्यालय', 'बोर्ड पोर्टल या जिला श्रम कार्यालय'), url: 'https://mahabocw.in' },
];

/** The checklist as plain text for WhatsApp. */
export function schemeText(s: Scheme, L: Lang) {
  const h = L === 'mr' ? ['लागणारी कागदपत्रे', 'अर्ज कुठे करावा', 'अधिकृत माहिती'] : L === 'hi' ? ['आवश्यक दस्तावेज़', 'आवेदन कहाँ करें', 'आधिकारिक जानकारी'] : ['Documents usually needed', 'Where to apply', 'Official site'];
  return [`*${s.name[L]}*`, s.who[L], '', `${h[0]}:`, ...s.docs.map((d, i) => `${i + 1}. ${DOCS[d]?.[L] ?? d}`), '', `${h[1]}: ${s.where[L]}`, s.url ? `${h[2]}: ${s.url}` : ''].filter((x, i, a) => x !== '' || a[i - 1] !== '').join('\n').trim();
}
