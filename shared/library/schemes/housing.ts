// Citizen schemes: Housing. Each entry has a comment with the official source opened and the date it was checked.
// Rural state housing schemes (Ramai, Shabari, Modi Awas, Yashwantrao Chavan, Ahilyadevi Holkar) share the same rules on the ZP Satara pages
// (last updated Sep 2025): ₹ 1.20 lakh grant by DBT, plus 90 days of MGNREGA wages and ₹ 12,000 for a toilet if not given before. Wage rates change, so totals are left out.
// MGNREGA was replaced by the VB-G RAM G Act from 1 Jul 2026, so the texts say "rural job guarantee (earlier MGNREGA)" and do not give a number of days.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

const RURAL_WHERE = T('Gram Panchayat (Gram Sabha resolution), then Panchayat Samiti (BDO)', 'ग्रामपंचायत (ग्रामसभेचा ठराव), नंतर पंचायत समिती (गटविकास अधिकारी)', 'ग्राम पंचायत (ग्राम सभा का प्रस्ताव), फिर पंचायत समिति (BDO)');
const GHARKUL_WORDS = ['gharkul', 'घरकुल', 'ghar', 'घर', 'awas', 'आवास', 'makan', 'मकान', 'house', 'kutcha ghar', 'कच्चे घर', 'स्वतःचे घर नाही', 'घरकुल हप्ता', 'gharkul hapta'];

export const HOUSING: Scheme[] = [
  // Source: PIB 9 Aug 2024 (PMAY-G FY 2024-25 to 2028-29, 2 crore more houses, ₹ 1.20 lakh in plain areas, Awaas+ list) https://www.pib.gov.in/PressReleasePage.aspx?PRID=2043921 ;
  // ZP Satara PMAY-G page https://www.zpsatara.gov.in/?p=9006 (MGNREGA 90 days, toilet ₹ 12,000, apply via Gram Panchayat). Checked 2026-12-04.
  // MGNREGA was replaced from 1 Jul 2026 by the VB-G RAM G Act 2025 (Act 36 of 2025, https://www.indiacode.nic.in/bitstream/123456789/22478/1/a2025-36.pdf), whose Schedule I
  // allows housing-related works under PMAY-G; the number of wage days under the new Act was not confirmed, so the text no longer says 90 days.
  { id: 'pmay_g', cat: 'housing', scope: 'central', name: T('PM Awas Yojana, Gramin', 'प्रधानमंत्री आवास योजना, ग्रामीण', 'प्रधानमंत्री आवास योजना, ग्रामीण'),
    who: T('Rural families who are houseless or live in a kutcha house and are on the Awaas+ / survey list. ₹ 1.20 lakh per house in instalments, plus wages under the rural job guarantee (earlier MGNREGA) for work on the house, and toilet help. Running till March 2029.',
      'बेघर किंवा कच्च्या घरात राहणारी व आवास प्लस / सर्वेक्षण यादीत नाव असलेली ग्रामीण कुटुंबे. प्रति घर ₹ 1.20 लाख हप्त्यांमध्ये, शिवाय घराच्या कामासाठी ग्रामीण रोजगार हमीची (पूर्वीचा मनरेगा) मजुरी व शौचालयासाठी मदत. मार्च 2029 पर्यंत सुरू.',
      'बेघर या कच्चे मकान में रहने वाले और आवास प्लस / सर्वे सूची में नाम वाले ग्रामीण परिवार. प्रति मकान ₹ 1.20 लाख किस्तों में, साथ में घर के काम के लिए ग्रामीण रोजगार गारंटी (पहले मनरेगा) की मजदूरी व शौचालय सहायता. मार्च 2029 तक चालू.'),
    docs: ['aadhaar', 'job_card', 'bank', 'ration', 'property'], where: RURAL_WHERE, url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2043921',
    keywords: [...GHARKUL_WORDS, 'pmay', 'pmay g', 'pmayg', 'pradhan mantri awas', 'प्रधानमंत्री आवास', 'pm awas gramin', 'awas plus', 'आवास प्लस', 'awaas', 'gramin gharkul', 'ग्रामीण घरकुल', 'indira awas'] },

  // Source: PMAY-U 2.0 FAQ https://pmaymis.gov.in/PMAYMIS2_2024/faq.html (EWS up to ₹ 3 lakh, LIG 3 to 6 lakh, MIG 6 to 9 lakh; no pucca house anywhere in India;
  // no housing benefit in last 20 years; BLC ₹ 1.50 lakh Centre + at least ₹ 1 lakh State; interest subsidy up to ₹ 1.80 lakh; apply on the Unified Web Portal, CSC or ULB). Checked 2026-12-04.
  { id: 'pmay_u', cat: 'housing', scope: 'central', name: T('PM Awas Yojana, Urban 2.0', 'प्रधानमंत्री आवास योजना, शहरी 2.0', 'प्रधानमंत्री आवास योजना, शहरी 2.0'),
    who: T('Urban families with yearly income up to ₹ 9 lakh (EWS up to ₹ 3 lakh, LIG ₹ 3 to 6 lakh, MIG ₹ 6 to 9 lakh) who have no pucca house anywhere in India and took no housing benefit in the last 20 years. Help to build on own plot, buy a house, or interest subsidy on a home loan.',
      'वार्षिक उत्पन्न ₹ 9 लाखांपर्यंत (आर्थिक दुर्बल ₹ 3 लाखांपर्यंत, अल्प उत्पन्न ₹ 3 ते 6 लाख, मध्यम उत्पन्न ₹ 6 ते 9 लाख) असलेली शहरी कुटुंबे, ज्यांचे देशात कोठेही पक्के घर नाही व मागील 20 वर्षांत घरकुल लाभ घेतलेला नाही. स्वतःच्या जागेवर बांधकाम, घर खरेदी किंवा गृहकर्जावर व्याज अनुदान.',
      'वार्षिक आय ₹ 9 लाख तक (EWS ₹ 3 लाख तक, LIG ₹ 3 से 6 लाख, MIG ₹ 6 से 9 लाख) वाले शहरी परिवार, जिनका देश में कहीं पक्का मकान नहीं और पिछले 20 वर्षों में आवास लाभ नहीं लिया. अपने भूखंड पर निर्माण, मकान खरीद या गृह ऋण पर ब्याज सब्सिडी.'),
    docs: ['aadhaar', 'income', 'bank', 'photo', 'no_house', 'property'], where: T('PMAY-U 2.0 Unified Web Portal, CSC centre, or the municipal corporation / council', 'पीएमएवाय-शहरी 2.0 युनिफाइड वेब पोर्टल, सीएससी केंद्र किंवा महानगरपालिका / नगरपरिषद', 'PMAY-U 2.0 यूनिफाइड वेब पोर्टल, CSC केंद्र या नगर निगम / परिषद'), url: 'https://pmaymis.gov.in/PMAYMIS2_2024/faq.html',
    keywords: [...GHARKUL_WORDS, 'pmay urban', 'pmay u', 'pmay 2.0', 'pradhan mantri awas shahri', 'शहरी आवास', 'प्रधानमंत्री आवास शहरी', 'home loan subsidy', 'गृहकर्ज अनुदान', 'clss', 'flat', 'फ्लॅट', 'shahari gharkul', 'शहरी घरकुल', 'भाड्याने राहतो', 'भाड्याच्या घरात', 'भाड्याचे घर', 'किराये का मकान', 'kirayache ghar', 'rented house'] },

  // Source: ZP Satara Ramai page https://www.zpsatara.gov.in/?p=9134 (SC and Neo-Buddhist, rural income limit ₹ 1.20 lakh, own plot, 15 years in Maharashtra,
  // Gram Sabha resolution, ₹ 1.20 lakh + MGNREGA 90 days + toilet ₹ 12,000; last updated 25 Sep 2025). Also listed in Rural Development GR 1 Jan 2025 (Maha Awas Abhiyan). Checked 2026-12-04.
  { id: 'ramai', cat: 'housing', scope: 'maharashtra', name: T('Ramai Awas Yojana', 'रमाई आवास योजना', 'रमाई आवास योजना'),
    who: T('Houseless or kutcha-house Scheduled Caste and Neo-Buddhist families with their own plot and 15 years in Maharashtra. Rural income limit ₹ 1.20 lakh a year; ₹ 1.20 lakh grant plus rural job guarantee wages (earlier MGNREGA) and toilet help. Urban families apply to the municipal body.',
      'बेघर किंवा कच्च्या घरात राहणारी, स्वतःची जागा असलेली व 15 वर्षे महाराष्ट्रात रहिवासी अनुसूचित जाती व नवबौद्ध कुटुंबे. ग्रामीण भागात उत्पन्न मर्यादा वार्षिक ₹ 1.20 लाख; ₹ 1.20 लाख अनुदान, शिवाय ग्रामीण रोजगार हमीची (पूर्वीचा मनरेगा) मजुरी व शौचालय मदत. शहरी कुटुंबांनी नगरपालिकेकडे अर्ज करावा.',
      'बेघर या कच्चे मकान वाले, अपना भूखंड रखने वाले और 15 वर्ष से महाराष्ट्र निवासी अनुसूचित जाति व नवबौद्ध परिवार. ग्रामीण आय सीमा ₹ 1.20 लाख वार्षिक; ₹ 1.20 लाख अनुदान, साथ में ग्रामीण रोजगार गारंटी (पहले मनरेगा) की मजदूरी व शौचालय सहायता. शहरी परिवार नगर निकाय में आवेदन करें.'),
    docs: ['aadhaar', 'caste', 'income', 'domicile', 'property', 'gram_sabha', 'bank', 'ration'], where: T('Gram Panchayat and Panchayat Samiti (rural); municipal body (urban)', 'ग्रामपंचायत व पंचायत समिती (ग्रामीण); नगरपालिका / महानगरपालिका (शहरी)', 'ग्राम पंचायत व पंचायत समिति (ग्रामीण); नगर निकाय (शहरी)'), url: 'https://www.zpsatara.gov.in/?p=9134',
    keywords: [...GHARKUL_WORDS, 'ramai', 'रमाई', 'ramai awas', 'रमाई आवास', 'ramai gharkul', 'रमाई घरकुल', 'sc gharkul', 'dalit gharkul', 'अनुसूचित जाती घरकुल', 'navbauddha', 'नवबौद्ध', 'ambedkar gharkul', 'आंबेडकर घरकुल', 'दलित घरकुल', 'बौद्ध घरकुल'] },

  // Source: ZP Satara Shabari page https://www.zpsatara.gov.in/?p=9130 (ST, income ₹ 1.20 lakh, own plot, 15 years, Gram Sabha, ₹ 1.20 lakh + MGNREGA + toilet; updated 30 Sep 2025). Checked 2026-12-04.
  { id: 'shabari', cat: 'housing', scope: 'maharashtra', name: T('Shabari Adivasi Gharkul Yojana', 'शबरी आदिवासी घरकुल योजना', 'शबरी आदिवासी घरकुल योजना'),
    who: T('Houseless or kutcha-house Scheduled Tribe families with their own plot, income up to ₹ 1.20 lakh a year and 15 years in Maharashtra. ₹ 1.20 lakh grant plus rural job guarantee wages (earlier MGNREGA) and toilet help.',
      'बेघर किंवा कच्च्या घरात राहणारी, स्वतःची जागा असलेली, वार्षिक उत्पन्न ₹ 1.20 लाखांपर्यंत व 15 वर्षे महाराष्ट्रात रहिवासी अनुसूचित जमातीची कुटुंबे. ₹ 1.20 लाख अनुदान, शिवाय ग्रामीण रोजगार हमीची (पूर्वीचा मनरेगा) मजुरी व शौचालय मदत.',
      'बेघर या कच्चे मकान वाले, अपना भूखंड रखने वाले, वार्षिक आय ₹ 1.20 लाख तक और 15 वर्ष से महाराष्ट्र निवासी अनुसूचित जनजाति परिवार. ₹ 1.20 लाख अनुदान, साथ में ग्रामीण रोजगार गारंटी (पहले मनरेगा) की मजदूरी व शौचालय सहायता.'),
    docs: ['aadhaar', 'caste', 'income', 'domicile', 'property', 'gram_sabha', 'bank', 'ration'], where: T('Gram Panchayat; Integrated Tribal Development Project (ITDP) office / Panchayat Samiti', 'ग्रामपंचायत; एकात्मिक आदिवासी विकास प्रकल्प कार्यालय / पंचायत समिती', 'ग्राम पंचायत; एकीकृत आदिवासी विकास परियोजना कार्यालय / पंचायत समिति'), url: 'https://www.zpsatara.gov.in/?p=9130',
    keywords: [...GHARKUL_WORDS, 'shabari', 'शबरी', 'shabri', 'shabari awas', 'शबरी आवास', 'adivasi gharkul', 'आदिवासी घरकुल', 'st gharkul', 'अनुसूचित जमाती', 'tribal house'] },

  // Source: ZP Satara Modi Awas page https://www.zpsatara.gov.in/en/scheme/modi-awas-gharkul-yojana/ (OBC, SBC, NT, DNT; income ₹ 1.20 lakh; own plot; 15 years; ₹ 1.20 lakh + MGNREGA + toilet; updated 30 Sep 2025). Checked 2026-12-04.
  { id: 'modi_awas', cat: 'housing', scope: 'maharashtra', name: T('Modi Awas Gharkul Yojana (OBC)', 'मोदी आवास घरकुल योजना', 'मोदी आवास घरकुल योजना'),
    who: T('Houseless or kutcha-house families of OBC, SBC, NT and DNT categories with their own plot, income up to ₹ 1.20 lakh a year and 15 years in Maharashtra. ₹ 1.20 lakh grant plus rural job guarantee wages (earlier MGNREGA) and toilet help.',
      'बेघर किंवा कच्च्या घरात राहणारी, स्वतःची जागा असलेली, वार्षिक उत्पन्न ₹ 1.20 लाखांपर्यंत व 15 वर्षे महाराष्ट्रात रहिवासी इतर मागास वर्ग, विशेष मागास प्रवर्ग, भटक्या व विमुक्त जमातीची कुटुंबे. ₹ 1.20 लाख अनुदान, शिवाय ग्रामीण रोजगार हमीची (पूर्वीचा मनरेगा) मजुरी व शौचालय मदत.',
      'बेघर या कच्चे मकान वाले, अपना भूखंड रखने वाले, वार्षिक आय ₹ 1.20 लाख तक और 15 वर्ष से महाराष्ट्र निवासी OBC, SBC, घुमंतू व विमुक्त जाति के परिवार. ₹ 1.20 लाख अनुदान, साथ में ग्रामीण रोजगार गारंटी (पहले मनरेगा) की मजदूरी व शौचालय सहायता.'),
    docs: ['aadhaar', 'caste', 'income', 'domicile', 'property', 'gram_sabha', 'bank', 'ration'], where: RURAL_WHERE, url: 'https://www.zpsatara.gov.in/en/scheme/modi-awas-gharkul-yojana/',
    keywords: [...GHARKUL_WORDS, 'modi awas', 'मोदी आवास', 'modi gharkul', 'मोदी घरकुल', 'obc gharkul', 'ओबीसी घरकुल', 'इतर मागास घरकुल'] },

  // Source: ZP Satara https://www.zpsatara.gov.in/?p=9117 (Yashwantrao Chavan Mukta Vasahat: DNT and NT except Dhangar, same conditions and amounts; updated 30 Sep 2025). Checked 2026-12-04.
  { id: 'yashwantrao_mukta_vasahat', cat: 'housing', scope: 'maharashtra', name: T('Yashwantrao Chavan Mukta Vasahat Yojana (VJNT)', 'यशवंतराव चव्हाण मुक्त वसाहत योजना', 'यशवंतराव चव्हाण मुक्त वसाहत योजना'),
    who: T('Houseless or kutcha-house families of Vimukta Jati and Nomadic Tribes (except Dhangar) with their own plot, income up to ₹ 1.20 lakh and 15 years in Maharashtra. ₹ 1.20 lakh grant plus rural job guarantee wages (earlier MGNREGA) and toilet help.',
      'बेघर किंवा कच्च्या घरात राहणारी, स्वतःची जागा असलेली, उत्पन्न ₹ 1.20 लाखांपर्यंत व 15 वर्षे महाराष्ट्रात रहिवासी विमुक्त जाती व भटक्या जमातीची (धनगर वगळून) कुटुंबे. ₹ 1.20 लाख अनुदान, शिवाय ग्रामीण रोजगार हमीची (पूर्वीचा मनरेगा) मजुरी व शौचालय मदत.',
      'बेघर या कच्चे मकान वाले, अपना भूखंड रखने वाले, आय ₹ 1.20 लाख तक और 15 वर्ष से महाराष्ट्र निवासी विमुक्त जाति व घुमंतू जनजाति (धनगर छोड़कर) परिवार. ₹ 1.20 लाख अनुदान, साथ में ग्रामीण रोजगार गारंटी (पहले मनरेगा) की मजदूरी व शौचालय सहायता.'),
    docs: ['aadhaar', 'caste', 'income', 'domicile', 'property', 'gram_sabha', 'bank', 'ration'], where: RURAL_WHERE, url: 'https://www.zpsatara.gov.in/?p=9117',
    keywords: [...GHARKUL_WORDS, 'yashwantrao chavan', 'यशवंतराव चव्हाण', 'mukta vasahat', 'मुक्त वसाहत', 'vjnt gharkul', 'विजाभज घरकुल', 'भटक्या घरकुल', 'विमुक्त घरकुल', 'बंजारा घरकुल', 'banjara gharkul', 'bhatkya gharkul', 'vimukta gharkul'] },

  // Source: ZP Satara https://www.zpsatara.gov.in/?p=9019 (Punyashlok Ahilyadevi Holkar Gharkul: NT-C Dhangar only, same conditions and amounts; updated 30 Sep 2025). Checked 2026-12-04.
  { id: 'ahilyadevi_holkar_gharkul', cat: 'housing', scope: 'maharashtra', name: T('Punyashlok Ahilyadevi Holkar Gharkul Yojana (Dhangar)', 'पुण्यश्लोक अहिल्यादेवी होळकर घरकुल योजना', 'पुण्यश्लोक अहिल्यादेवी होलकर घरकुल योजना'),
    who: T('Houseless or kutcha-house Dhangar (NT-C) families with their own plot, income up to ₹ 1.20 lakh and 15 years in Maharashtra. ₹ 1.20 lakh grant plus rural job guarantee wages (earlier MGNREGA) and toilet help.',
      'बेघर किंवा कच्च्या घरात राहणारी, स्वतःची जागा असलेली, उत्पन्न ₹ 1.20 लाखांपर्यंत व 15 वर्षे महाराष्ट्रात रहिवासी धनगर (भज-क) समाजाची कुटुंबे. ₹ 1.20 लाख अनुदान, शिवाय ग्रामीण रोजगार हमीची (पूर्वीचा मनरेगा) मजुरी व शौचालय मदत.',
      'बेघर या कच्चे मकान वाले, अपना भूखंड रखने वाले, आय ₹ 1.20 लाख तक और 15 वर्ष से महाराष्ट्र निवासी धनगर (NT-C) परिवार. ₹ 1.20 लाख अनुदान, साथ में ग्रामीण रोजगार गारंटी (पहले मनरेगा) की मजदूरी व शौचालय सहायता.'),
    docs: ['aadhaar', 'caste', 'income', 'domicile', 'property', 'gram_sabha', 'bank', 'ration'], where: RURAL_WHERE, url: 'https://www.zpsatara.gov.in/?p=9019',
    keywords: [...GHARKUL_WORDS, 'ahilyadevi', 'अहिल्यादेवी', 'ahilyabai holkar', 'अहिल्याबाई होळकर', 'dhangar gharkul', 'धनगर घरकुल', 'dhangar', 'धनगर'] },

  // Source: ZP Satara https://www.zpsatara.gov.in/en/scheme/pandit-deendayal-upadhyay-assisted-in-the-purchase-of-shelter-space/ (help to buy a plot for approved rural
  // housing beneficiaries; amount garbled on the page, so left out; apply to Gram Panchayat; updated 10 Apr 2025). Also in Rural Development GR 1 Jan 2025. Checked 2026-12-04.
  { id: 'pdu_jaga_kharedi', cat: 'housing', scope: 'maharashtra', name: T('Pandit Deendayal Upadhyay help to buy a house plot', 'पंडित दीनदयाळ उपाध्याय घरकुल जागा खरेदी अर्थसहाय्य योजना', 'पंडित दीनदयाल उपाध्याय घरकुल भूखंड खरीद सहायता योजना'),
    who: T('Rural families approved for a central or state housing scheme who have no land of their own get help to buy a small plot for the house, up to a limit fixed by the Government.',
      'केंद्र किंवा राज्य घरकुल योजनेत मंजूर पण स्वतःची जागा नसलेल्या ग्रामीण लाभार्थ्यांना घरासाठी लहान जागा खरेदीसाठी शासनाने ठरवलेल्या मर्यादेत अर्थसहाय्य.',
      'केंद्र या राज्य आवास योजना में स्वीकृत पर अपनी जमीन न रखने वाले ग्रामीण लाभार्थियों को मकान के लिए छोटा भूखंड खरीदने हेतु सरकार द्वारा तय सीमा तक सहायता.'),
    docs: ['aadhaar', 'income', 'property', 'gram_sabha', 'bank'], where: RURAL_WHERE, url: 'https://www.zpsatara.gov.in/en/scheme/pandit-deendayal-upadhyay-assisted-in-the-purchase-of-shelter-space/',
    keywords: [...GHARKUL_WORDS, 'jaga kharedi', 'जागा खरेदी', 'plot kharedi', 'प्लॉट खरेदी', 'deendayal', 'दीनदयाळ', 'दीनदयाल', 'gharkul jaga', 'घरकुल जागा', 'bhumihin', 'भूमिहीन', 'घरकुल जमीन', 'gharkul jamin', 'घरासाठी जागा', 'gharasathi jaga', 'घर बांधायला जागा'] },

  // Source: New India Samachar (PIB) 1-15 Feb 2026 https://newindiasamachar.pib.gov.in/WriteReadData/flipbook/2026/Feb/1st/English/files/basic-html/page35.html
  // (₹ 30,000 per kW for the first 2 kW, ₹ 18,000 for each further kW, limited to 3 kW per household; apply on https://pmsuryaghar.gov.in with consumer number and mobile;
  // after DISCOM approval install through a registered vendor, net meter, subsidy credited within 30 days; a 3 kW system makes over 300 units a month).
  // PIB note 13 Mar 2025 https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/mar/doc2025313520001.pdf (₹ 78,000 above 3 kW; own house with suitable roof,
  // valid electricity connection, no other solar subsidy; collateral-free bank loans; target 1 crore homes by 2026-27). Loan interest rates differ between the two notes, so left out.
  // pmsuryaghar.gov.in did not open from here. Checked 2026-12-04.
  { id: 'pm_surya_ghar', cat: 'housing', scope: 'central', name: T('Rooftop solar for homes (PM Surya Ghar Muft Bijli Yojana)', 'घराच्या छतावर सौर ऊर्जा (प्रधानमंत्री सूर्य घर मोफत वीज योजना)', 'घर की छत पर सौर ऊर्जा (प्रधानमंत्री सूर्य घर मुफ्त बिजली योजना)'),
    who: T('Families with their own house, a roof that can take solar panels and a valid electricity connection get a subsidy for rooftop solar: ₹ 30,000 per kW for the first 2 kW and ₹ 18,000 for the 3rd kW, up to ₹ 78,000. A 3 kW system makes about 300 units a month. Not if any other solar subsidy was taken. Bank loans without collateral are available.',
      'स्वतःचे घर, सौर पॅनल बसवता येईल असे छत व वैध वीज जोडणी असलेल्या कुटुंबांना छतावरील सौर संचासाठी अनुदान: पहिल्या 2 किलोवॅटसाठी प्रति किलोवॅट ₹ 30,000 व तिसऱ्या किलोवॅटसाठी ₹ 18,000, कमाल ₹ 78,000. 3 किलोवॅटचा संच दरमहा सुमारे 300 युनिट वीज तयार करतो. आधी इतर सौर अनुदान घेतले असल्यास लाभ नाही. तारणाशिवाय बँक कर्ज उपलब्ध.',
      'अपना घर, सोलर पैनल लगाने लायक छत और वैध बिजली कनेक्शन वाले परिवारों को छत पर सोलर के लिए सब्सिडी: पहले 2 किलोवॉट के लिए प्रति किलोवॉट ₹ 30,000 और तीसरे किलोवॉट के लिए ₹ 18,000, अधिकतम ₹ 78,000. 3 किलोवॉट का सिस्टम हर माह लगभग 300 यूनिट बिजली बनाता है. पहले कोई अन्य सोलर सब्सिडी ली हो तो लाभ नहीं. बिना गिरवी बैंक ऋण उपलब्ध.'),
    docs: ['electricity_bill', 'aadhaar', 'property', 'bank', 'mobile'], where: T('Apply on the PM Surya Ghar national portal with your electricity consumer number. After approval from the power company (Mahavitaran in most areas), get it fitted by a registered vendor and apply for a net meter. Subsidy comes to the bank account', 'वीज ग्राहक क्रमांक वापरून पीएम सूर्य घर राष्ट्रीय पोर्टलवर अर्ज. वीज वितरण कंपनीच्या (बहुतेक भागात महावितरण) मंजुरीनंतर नोंदणीकृत विक्रेत्याकडून संच बसवा व नेट मीटरसाठी अर्ज करा. अनुदान बँक खात्यात जमा', 'बिजली उपभोक्ता क्रमांक से पीएम सूर्य घर राष्ट्रीय पोर्टल पर आवेदन. बिजली वितरण कंपनी (अधिकांश क्षेत्रों में महावितरण) की मंजूरी के बाद पंजीकृत विक्रेता से सिस्टम लगवाएं और नेट मीटर के लिए आवेदन करें. सब्सिडी बैंक खाते में'), url: 'https://newindiasamachar.pib.gov.in/WriteReadData/flipbook/2026/Feb/1st/English/files/basic-html/page35.html',
    keywords: ['surya ghar', 'सूर्य घर', 'pm surya ghar', 'पीएम सूर्य घर', 'muft bijli', 'मुफ्त बिजली', 'mofat vij', 'मोफत वीज', 'rooftop solar', 'रूफटॉप सोलर', 'chhatavar solar', 'छतावर सोलर', 'छत पर सोलर', 'solar panel', 'सोलर पॅनल', 'सोलर पैनल', 'saur urja', 'सौर ऊर्जा', 'solar subsidy', 'सोलर अनुदान', 'सोलर सब्सिडी', 'net meter', 'नेट मीटर', 'vij bill', 'वीज बिल', 'bijli bill', 'बिजली बिल', '300 unit', '78000', 'mahavitaran', 'महावितरण', 'घरावर सोलर', 'gharavar solar', 'छतावरील सोलर', 'roof solar', 'solar on roof', 'सौर पॅनल', 'सौर पॅनेल', 'सोलर पॅनेल', 'छतावर सौर', 'घरावर सौर', 'घराच्या छतावर', 'लाईट बिल जास्त', 'वीज बिल जास्त'] },
];
