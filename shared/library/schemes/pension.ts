// Citizen schemes: Pension and support. Each entry has a comment with the official source opened and the date it was checked.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

const PENSION_WORDS = ['pension', 'पेन्शन', 'पेंशन', 'niradhar', 'निराधार', 'mahina paise', 'दरमहा', 'masik', 'मासिक', 'tahsil', 'तहसील', 'sanjay gandhi shakha', 'संजय गांधी शाखा'];

export const PENSION: Scheme[] = [
  // Source: Maharashtra social assistance portal https://sas.mahait.org/ (SGNAY: 15 years residence, age below 65, BPL or family income up to ₹ 21,000, ₹ 50,000 for disabled;
  // ₹ 1,500 a month; apply at Tahsildar / Sanjay Gandhi Yojana branch; age, income and residence proofs). Linked from sjsa.maharashtra.gov.in "विशेष सहाय्य योजना" page (updated 18.03.2025).
  // Gadchiroli district page https://gadchiroli.gov.in/sanjay-gandhi-yojana/ (₹ 1,500, income ₹ 21,000, lists GR of 27 Mar 2026). Higher ₹ 2,500 for disabled beneficiaries from Oct 2025:
  // Cabinet decision reported by FPJ 4 Sep 2025 and Lokmat Times 10 Sep 2025 (official GR not opened, so the text says "higher amount"). Checked 2026-12-04.
  { id: 'sgnay', cat: 'pension', scope: 'maharashtra', name: T('Sanjay Gandhi Niradhar Anudan Yojana', 'संजय गांधी निराधार अनुदान योजना', 'संजय गांधी निराधार अनुदान योजना'),
    who: T('Destitute persons below 65 years (widows, divorced or deserted women, disabled persons, orphans, people with serious illness and others) who have lived in Maharashtra for 15 years, with family income up to ₹ 21,000 a year or in the BPL list (₹ 50,000 for disabled persons), get ₹ 1,500 a month. Disabled beneficiaries get a higher amount decided in 2025.',
      '65 वर्षांखालील निराधार व्यक्ती (विधवा, घटस्फोटित किंवा परित्यक्ता महिला, दिव्यांग, अनाथ, गंभीर आजारी व इतर), ज्या 15 वर्षे महाराष्ट्रात राहतात व ज्यांचे कौटुंबिक वार्षिक उत्पन्न ₹ 21,000 पर्यंत आहे किंवा नाव दारिद्र्यरेषेखालील यादीत आहे (दिव्यांगांसाठी ₹ 50,000), त्यांना दरमहा ₹ 1,500. दिव्यांग लाभार्थ्यांना 2025 मध्ये ठरलेली वाढीव रक्कम मिळते.',
      '65 वर्ष से कम आयु के निराश्रित (विधवा, तलाकशुदा या परित्यक्ता महिला, दिव्यांग, अनाथ, गंभीर रोगी आदि), जो 15 वर्ष से महाराष्ट्र में रहते हैं और जिनकी पारिवारिक वार्षिक आय ₹ 21,000 तक है या नाम बीपीएल सूची में है (दिव्यांगों के लिए ₹ 50,000), उन्हें हर माह ₹ 1,500. दिव्यांग लाभार्थियों को 2025 में तय बढ़ी हुई राशि मिलती है.'),
    docs: ['aadhaar', 'age', 'income', 'domicile', 'bank', 'ration', 'death', 'disability'], where: T('Tahsil office (Sanjay Gandhi Yojana branch), Talathi, or Aaple Sarkar centre', 'तहसील कार्यालय (संजय गांधी योजना शाखा), तलाठी किंवा आपले सरकार केंद्र', 'तहसील कार्यालय (संजय गांधी योजना शाखा), तलाठी या आपले सरकार केंद्र'), url: 'https://sas.mahait.org/',
    keywords: [...PENSION_WORDS, 'sanjay gandhi', 'संजय गांधी', 'sanjay gandhi yojana', 'संजय गांधी योजना', 'sgnay', 'sgny', 'vidhva pension', 'विधवा पेन्शन', 'विधवा पेंशन', 'widow pension', 'parityakta', 'परित्यक्ता', 'ghatasphotit', 'घटस्फोटित', 'anath', 'अनाथ', 'divyang pension', 'दिव्यांग पेन्शन', 'apang', 'अपंग', '1500', '2500', 'निराधार मानधन', 'संजय गांधी मानधन', 'niradhar mandhan', 'विधवा मानधन', 'परित्यक्ता महिला', 'नवरा वारला', 'पती वारले', 'पतीचे निधन', 'navra varla', 'पति की मृत्यु', 'अपंग पेन्शन', 'apang pension'] },

  // Source: https://sas.mahait.org/ (Shravanbal: age 65+, 15 years residence, BPL or family income up to ₹ 21,000; ₹ 1,500 a month in total; for BPL persons part comes from the central
  // Indira Gandhi old-age pension). Gadchiroli page https://gadchiroli.gov.in/sanjay-gandhi-yojana/ (65+, income ₹ 21,000, ₹ 1,500). Checked 2026-12-04.
  { id: 'shravanbal', cat: 'pension', scope: 'maharashtra', name: T('Shravanbal Seva State Pension Yojana', 'श्रावणबाळ सेवा राज्य निवृत्तिवेतन योजना', 'श्रावणबाळ सेवा राज्य पेंशन योजना'),
    who: T('Senior citizens aged 65 and above who have lived in Maharashtra for 15 years, with family income up to ₹ 21,000 a year or in the BPL list, get ₹ 1,500 a month in all. For BPL persons, part of this comes from the central old-age pension.',
      '15 वर्षे महाराष्ट्रात राहणाऱ्या, 65 वर्षे व त्यावरील, कौटुंबिक वार्षिक उत्पन्न ₹ 21,000 पर्यंत किंवा दारिद्र्यरेषेखालील यादीत नाव असलेल्या ज्येष्ठ नागरिकांना दरमहा एकूण ₹ 1,500. दारिद्र्यरेषेखालील व्यक्तींना यातील काही रक्कम केंद्राच्या वृद्धापकाळ निवृत्तिवेतन योजनेतून मिळते.',
      '15 वर्ष से महाराष्ट्र में रहने वाले, 65 वर्ष व अधिक आयु के, पारिवारिक वार्षिक आय ₹ 21,000 तक या बीपीएल सूची में नाम वाले वरिष्ठ नागरिकों को हर माह कुल ₹ 1,500. बीपीएल व्यक्तियों को इसमें से कुछ राशि केंद्र की वृद्धावस्था पेंशन से मिलती है.'),
    docs: ['aadhaar', 'age', 'income', 'domicile', 'bank', 'ration', 'bpl'], where: T('Tahsil office (Sanjay Gandhi Yojana branch), Talathi, or Aaple Sarkar centre', 'तहसील कार्यालय (संजय गांधी योजना शाखा), तलाठी किंवा आपले सरकार केंद्र', 'तहसील कार्यालय (संजय गांधी योजना शाखा), तलाठी या आपले सरकार केंद्र'), url: 'https://sas.mahait.org/',
    keywords: [...PENSION_WORDS, 'shravanbal', 'श्रावणबाळ', 'shravan bal', 'श्रावण बाळ', 'shravanbal yojana', 'old age pension', 'वृद्धापकाळ', 'vruddh pension', 'वृद्ध पेन्शन', 'बुढ़ापा पेंशन', 'budhapa pension', 'jeshtha nagrik pension', 'ज्येष्ठ नागरिक पेन्शन', 'senior citizen pension', '65 varsh', '1500', 'आजी', 'आजोबा', 'aaji', 'ajji', 'ajoba', 'म्हातारा', 'म्हातारी', 'म्हातारे', 'वृद्ध', 'vrudh', 'vruddha', 'बुजुर्ग', 'बूढ़े', 'बुढ़ापा', 'वयस्कर', 'vayaskar', 'वृद्ध आई', 'वृद्ध वडील', 'ज्येष्ठ नागरिक'] },

  // Source: https://sas.mahait.org/ (central IGNOAPS, IGNWPS, IGNDPS for BPL families, run with the state schemes through the Tahsil). Gadchiroli page
  // https://gadchiroli.gov.in/sanjay-gandhi-yojana/ (old age 65+ BPL ₹ 1,500; widow 40 to 79 BPL ₹ 1,500; disability 80%+ age 18 to 79 BPL ₹ 2,500, certificate from Civil Surgeon). Checked 2026-12-04.
  // Checker 2026-12-08: same page re-opened (GRs listed up to 27 Mar 2026); the monthly amounts are now given in the text.
  { id: 'indira_gandhi_pensions', cat: 'pension', scope: 'central', name: T('Indira Gandhi national pensions (old age, widow, disability)', 'इंदिरा गांधी राष्ट्रीय वृद्धापकाळ, विधवा व दिव्यांग निवृत्तिवेतन योजना', 'इंदिरा गांधी राष्ट्रीय वृद्धावस्था, विधवा व दिव्यांग पेंशन योजना'),
    who: T('For families in the BPL list. Old age: 65 and above. Widow: widows aged 40 to 79. Disability: 80% or more disability, age 18 to 79. In Maharashtra the state adds its share: ₹ 1,500 a month for old age and widow pension, ₹ 2,500 a month for disability pension.',
      'दारिद्र्यरेषेखालील यादीतील कुटुंबांसाठी. वृद्धापकाळ: 65 वर्षे व त्यावरील. विधवा: 40 ते 79 वयोगटातील विधवा. दिव्यांग: 80% किंवा अधिक दिव्यांगत्व, वय 18 ते 79. महाराष्ट्रात राज्य आपला हिस्सा जोडते: वृद्धापकाळ व विधवा निवृत्तिवेतन दरमहा ₹ 1,500, दिव्यांग निवृत्तिवेतन दरमहा ₹ 2,500.',
      'बीपीएल सूची वाले परिवारों के लिए. वृद्धावस्था: 65 वर्ष व अधिक. विधवा: 40 से 79 आयु की विधवाएं. दिव्यांग: 80% या अधिक दिव्यांगता, आयु 18 से 79. महाराष्ट्र में राज्य अपना हिस्सा जोड़ता है: वृद्धावस्था व विधवा पेंशन हर माह ₹ 1,500, दिव्यांग पेंशन हर माह ₹ 2,500.'),
    docs: ['aadhaar', 'age', 'bpl', 'domicile', 'bank', 'death', 'disability'], where: T('Tahsil office (Sanjay Gandhi Yojana branch) or Talathi', 'तहसील कार्यालय (संजय गांधी योजना शाखा) किंवा तलाठी', 'तहसील कार्यालय (संजय गांधी योजना शाखा) या तलाठी'), url: 'https://gadchiroli.gov.in/sanjay-gandhi-yojana/',
    keywords: [...PENSION_WORDS, 'indira gandhi', 'इंदिरा गांधी', 'indira gandhi pension', 'इंदिरा गांधी पेन्शन', 'ignoaps', 'ignwps', 'igndps', 'nsap', 'bpl pension', 'बीपीएल', 'vidhva', 'विधवा', 'widow', 'वृद्धापकाळ', 'old age', 'divyang', 'दिव्यांग', 'viklang', 'विकलांग'] },

  // Source: https://sas.mahait.org/ (Rashtriya Kutumb Labh Yojana: one-time ₹ 20,000) and Gadchiroli page https://gadchiroli.gov.in/sanjay-gandhi-yojana/
  // (earning member of a BPL family aged 18 to 59 dies by accident or natural cause; one-time ₹ 20,000; Tahsil / Talathi office). Checked 2026-12-04.
  { id: 'nfbs', cat: 'pension', scope: 'central', name: T('National Family Benefit Scheme', 'राष्ट्रीय कुटुंब लाभ योजना', 'राष्ट्रीय परिवार लाभ योजना'),
    who: T('If the main earning member (age 18 to 59) of a BPL family dies by accident or natural causes, the family gets a one-time help of ₹ 20,000.',
      'दारिद्र्यरेषेखालील कुटुंबातील कमावत्या मुख्य व्यक्तीचा (वय 18 ते 59) अपघाती किंवा नैसर्गिक मृत्यू झाल्यास कुटुंबाला एकरकमी ₹ 20,000 अर्थसहाय्य.',
      'बीपीएल परिवार के मुख्य कमाने वाले सदस्य (आयु 18 से 59) की दुर्घटना या प्राकृतिक कारण से मृत्यु होने पर परिवार को एकमुश्त ₹ 20,000 सहायता.'),
    docs: ['death_cert', 'age', 'bpl', 'aadhaar', 'bank', 'ration'], where: T('Tahsil office (Sanjay Gandhi Yojana branch) or Talathi', 'तहसील कार्यालय (संजय गांधी योजना शाखा) किंवा तलाठी', 'तहसील कार्यालय (संजय गांधी योजना शाखा) या तलाठी'), url: 'https://gadchiroli.gov.in/sanjay-gandhi-yojana/',
    keywords: ['kutumb labh', 'कुटुंब लाभ', 'parivar labh', 'परिवार लाभ', 'nfbs', '20000', '20 हजार', 'death help', 'मृत्यू मदत', 'कमावता व्यक्ती मृत्यू', 'kamavta', 'घरातील कर्ता मृत्यू', 'family benefit', 'अर्थसहाय्य', 'arthsahayya', 'कमावता', 'कमावती', 'कमावणारा', 'कर्ता पुरुष', 'घरातील कर्ता', 'karta purush', 'कमाने वाला', 'कमाऊ सदस्य', 'breadwinner', 'earning member', 'कुटुंबप्रमुख', 'कुटुंब प्रमुख मृत्यू'] },

  // Source: PIB release 9 May 2026 https://www.pib.gov.in/PressReleasePage.aspx?PRID=2259251 (APY: age 18 to 40, bank account holders who do not pay income tax,
  // guaranteed pension ₹ 1,000 to ₹ 5,000 a month after 60; contribution depends on the pension chosen; Jan Suraksha portal). Checked 2026-12-04.
  { id: 'apy', cat: 'pension', scope: 'central', name: T('Atal Pension Yojana', 'अटल पेन्शन योजना', 'अटल पेंशन योजना'),
    who: T('People aged 18 to 40 with a bank or post office account, who do not pay income tax, save a small amount regularly and get a fixed pension of ₹ 1,000 to ₹ 5,000 a month after age 60. The amount saved depends on the joining age and the pension chosen.',
      'बँक किंवा पोस्ट खाते असलेल्या, आयकर न भरणाऱ्या 18 ते 40 वयोगटातील व्यक्तींनी नियमित थोडी बचत केल्यास 60 वर्षांनंतर दरमहा ₹ 1,000 ते ₹ 5,000 ठराविक पेन्शन. बचतीची रक्कम वय व निवडलेल्या पेन्शनवर ठरते.',
      'बैंक या डाकघर खाते वाले, आयकर न देने वाले 18 से 40 आयु के लोग नियमित थोड़ी बचत करें तो 60 वर्ष के बाद हर माह ₹ 1,000 से ₹ 5,000 तय पेंशन. बचत की राशि आयु व चुनी गई पेंशन पर निर्भर.'),
    docs: ['aadhaar', 'bank', 'mobile'], where: T('Bank or post office where the account is, or the Jan Suraksha portal', 'खाते असलेली बँक किंवा पोस्ट ऑफिस, किंवा जन सुरक्षा पोर्टल', 'खाते वाला बैंक या डाकघर, या जन सुरक्षा पोर्टल'), url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2259251',
    keywords: ['atal pension', 'अटल पेन्शन', 'अटल पेंशन', 'apy', 'pension yojana', 'पेन्शन योजना', 'old age saving', 'mhatarpan', 'म्हातारपण', 'बुढ़ापा', '60 nantar pension', '5000 pension', 'unorganised pension', 'असंघटित'] },

  // Source: Navbharat 12 Jun 2026 https://navbharatlive.com/maharashtra/mumbai/krantijyoti-savitribai-phule-bal-sangopan-yojana-benefits-and-application-process-1792141.html
  // (DGIPR appeal: Krantijyoti Savitribai Phule Bal Sangopan Yojana for orphan, destitute or homeless children aged 0 to 18 and children whose parents are in jail or have an
  // incurable illness; ₹ 2,500 a month, of which ₹ 2,250 for the child by DBT and ₹ 250 to the institution; contact the district Women and Child Development Officer).
  // Nagpur Today 8 Jun 2026 https://www.nagpurtoday.in/maharashtras-child-welfare-scheme-mired-in-delays-lost-files-and-red-tape/ (₹ 2,250 a month below 18; orphans,
  // children of single parents, parents in jail; Child Welfare Committee approves; income certificate asked). No official page with the rules was opened, so no url.
  // Checked 2026-12-04. Checker 2026-12-08: single-parent children and Child Welfare Committee approval rest on Nagpur Today alone (the DGIPR appeal does not list them),
  // so the text now says "such as" and no longer names the approving body. Swarajya 22 Oct 2026: the scheme continues and will move to MahaDBT.
  { id: 'bal_sangopan', cat: 'pension', scope: 'maharashtra', name: T('Bal Sangopan Yojana (monthly help for children without parental care)', 'क्रांतिज्योती सावित्रीबाई फुले बाल संगोपन योजना', 'क्रांतिज्योति सावित्रीबाई फुले बाल संगोपन योजना'),
    who: T('Children up to 18 years who need care and are looked after in a family, such as orphans, destitute children, or children whose parents are in jail or have an incurable illness, get ₹ 2,250 a month in the bank account.',
      'कुटुंबात सांभाळ होत असलेली, काळजी व संरक्षणाची गरज असलेली 18 वर्षांपर्यंतची मुले, उदा. अनाथ, निराधार, किंवा ज्यांचे पालक तुरुंगात आहेत अथवा दुर्धर आजाराने ग्रस्त आहेत. मुलाच्या बँक खात्यात दरमहा ₹ 2,250.',
      'परिवार में पल रहे, देखभाल व संरक्षण की जरूरत वाले 18 वर्ष तक के बच्चे, जैसे अनाथ, बेसहारा, या जिनके माता-पिता जेल में हैं अथवा असाध्य रोग से पीड़ित हैं. बच्चे के बैंक खाते में हर माह ₹ 2,250.'),
    docs: ['aadhaar', 'age', 'death_cert', 'income', 'ration', 'bank', 'photo'], where: T('Office of the District Women and Child Development Officer', 'जिल्हा महिला व बाल विकास अधिकारी कार्यालय', 'जिला महिला व बाल विकास अधिकारी कार्यालय'),
    keywords: ['bal sangopan', 'बाल संगोपन', 'bal sangopan yojana', 'बाल संगोपन योजना', 'anath', 'अनाथ', 'anath mul', 'अनाथ मुले', 'orphan', 'ek palak', 'एक पालक', 'single parent', 'vidhva mulga', 'विधवेची मुले', '2250', '2500', 'mahila bal vikas', 'महिला व बाल विकास', 'bal kalyan samiti', 'बाल कल्याण समिती', 'cwc', 'savitribai phule', 'सावित्रीबाई फुले', 'अनाथ बालक', 'anath bachche', 'अनाथ बच्चे', 'आई वडील नसलेले', 'आईवडील नसलेले', 'पालक नसलेले', 'बिना माता पिता', 'माता पिता नहीं', 'no parents', 'parents died', 'aai vadil nasleli'] },
];
