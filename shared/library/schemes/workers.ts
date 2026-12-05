// Citizen schemes: Workers. Each entry has a comment with the official source opened and the date it was checked.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

const WORKER_WORDS = ['kamgar', 'कामगार', 'majdur', 'मजदूर', 'mazdoor', 'shramik', 'श्रमिक', 'labour', 'labor', 'worker', 'kamgar card', 'कामगार कार्ड', 'labour card', 'लेबर कार्ड'];

export const WORKERS: Scheme[] = [
  // Source: board site https://mahabocw.in (age 18 to 60, more than 90 days of work in the last 12 months, fee ₹ 1 and yearly subscription ₹ 1, Form V, age proof, 90-day certificate,
  // residence and identity proof, 3 photos; from 5 Feb 2025 registration, renewal and benefit claims are online, documents checked at the taluka facility centre on the chosen date).
  // Pension: Labour Dept GR 19 Jun 2025 https://mahabocw.in/wp-content/uploads/2025/07/Pension-SOP-GR-19.06.2025.pdf (age 60 and 10 / 15 / 20 years of continuous registration:
  // ₹ 6,000 / 9,000 / 12,000 a year; apply on Form-A at the district facilitation centre). Checked 2026-12-04.
  { id: 'bocw', cat: 'workers', scope: 'maharashtra', name: T('Construction workers welfare board (registration and benefits)', 'इमारत व इतर बांधकाम कामगार कल्याण मंडळ (नोंदणी व लाभ)', 'भवन व अन्य निर्माण श्रमिक कल्याण बोर्ड (पंजीकरण व लाभ)'),
    who: T('Construction workers aged 18 to 60 who worked more than 90 days in the last 12 months can register for ₹ 1 (and ₹ 1 a year). Registered workers can claim the board\'s welfare benefits. Workers aged 60 with at least 10 years of continuous registration get a pension of ₹ 6,000 to ₹ 12,000 a year.',
      'मागील 12 महिन्यांत 90 दिवसांपेक्षा जास्त काम केलेले 18 ते 60 वयोगटातील बांधकाम कामगार ₹ 1 शुल्कात (व वार्षिक ₹ 1 वर्गणी) नोंदणी करू शकतात. नोंदणीकृत कामगारांना मंडळाच्या कल्याणकारी योजनांचा लाभ मिळतो. सलग किमान 10 वर्षे नोंदणी असलेल्या 60 वर्षांवरील कामगारांना वर्षाला ₹ 6,000 ते ₹ 12,000 निवृत्तिवेतन.',
      'पिछले 12 महीनों में 90 दिन से अधिक काम करने वाले 18 से 60 आयु के निर्माण श्रमिक ₹ 1 शुल्क (व वार्षिक ₹ 1) पर पंजीकरण कर सकते हैं. पंजीकृत श्रमिकों को बोर्ड की कल्याण योजनाओं का लाभ मिलता है. लगातार कम से कम 10 वर्ष पंजीकृत 60 वर्ष से अधिक आयु के श्रमिकों को साल में ₹ 6,000 से ₹ 12,000 पेंशन.'),
    docs: ['aadhaar', 'work_90', 'age', 'domicile', 'bank', 'photo'], where: T('Online on the board portal; then take original papers to the taluka facility centre on the date you choose', 'मंडळाच्या पोर्टलवर ऑनलाईन अर्ज; नंतर निवडलेल्या तारखेला मूळ कागदपत्रे घेऊन तालुका सुविधा केंद्रात जा', 'बोर्ड पोर्टल पर ऑनलाइन आवेदन; फिर चुनी गई तारीख पर मूल दस्तावेज लेकर तालुका सुविधा केंद्र जाएं'), url: 'https://mahabocw.in',
    keywords: [...WORKER_WORDS, 'bandhkam kamgar', 'बांधकाम कामगार', 'bandhkam', 'बांधकाम', 'construction worker', 'निर्माण श्रमिक', 'bocw', 'mahabocw', 'kamgar nondani', 'कामगार नोंदणी', 'kamgar pension', 'कामगार पेन्शन', 'gavandi', 'गवंडी', 'mistri', 'मिस्त्री', 'bhandi set', 'भांडी संच', 'safety kit'] },

  // Source: PIB backgrounder on 5 years of e-Shram https://pib.gov.in/PressReleasePage.aspx?PRID=2303053 (unorganised workers aged 16+, not income tax payers, not EPFO / ESIC members;
  // free registration with Aadhaar and mobile; 12-digit UAN; online at register.eshram.gov.in, CSC or State Seva Kendra; links to PMSBY, PMJJBY, PM-SYM). Checked 2026-12-04.
  { id: 'eshram', cat: 'workers', scope: 'central', name: T('e-Shram card (unorganised workers)', 'ई-श्रम कार्ड (असंघटित कामगार)', 'ई-श्रम कार्ड (असंगठित श्रमिक)'),
    who: T('Workers in the unorganised sector aged 16 and above (labourers, farm workers, domestic workers, vendors, gig workers and others) who do not pay income tax and are not in EPF or ESIC can register free and get a 12-digit number (UAN). It links them to central welfare schemes.',
      'असंघटित क्षेत्रातील 16 वर्षांवरील कामगार (मजूर, शेतमजूर, घरकामगार, फेरीवाले, गिग कामगार इ.), जे आयकर भरत नाहीत व ईपीएफ किंवा ईएसआयसीचे सदस्य नाहीत, ते मोफत नोंदणी करून 12 अंकी क्रमांक (यूएएन) मिळवू शकतात. यातून केंद्राच्या कल्याणकारी योजनांशी जोडणी होते.',
      'असंगठित क्षेत्र के 16 वर्ष से अधिक आयु के श्रमिक (मजदूर, खेतिहर मजदूर, घरेलू कामगार, रेहड़ी वाले, गिग वर्कर आदि), जो आयकर नहीं देते और EPF या ESIC के सदस्य नहीं हैं, मुफ्त पंजीकरण कर 12 अंकों का नंबर (UAN) पा सकते हैं. इससे केंद्र की कल्याण योजनाओं से जुड़ाव होता है.'),
    docs: ['aadhaar', 'mobile', 'bank'], where: T('e-Shram portal (self registration), CSC centre or Aaple Sarkar centre', 'ई-श्रम पोर्टल (स्वतः नोंदणी), सीएससी केंद्र किंवा आपले सरकार केंद्र', 'ई-श्रम पोर्टल (स्वयं पंजीकरण), CSC केंद्र'), url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2303053',
    keywords: [...WORKER_WORDS, 'e shram', 'eshram', 'ई-श्रम', 'ई श्रम', 'e-shram card', 'shram card', 'श्रम कार्ड', 'uan', 'asanghatit', 'असंघटित', 'असंगठित', 'unorganised', 'gharkamgar', 'घरकामगार', 'shetmajur', 'शेतमजूर', 'gig worker', 'delivery boy'] },

  // Source: PIB release 4 Mar 2025 https://pib.gov.in/PressReleasePage.aspx?PRID=2108082 (PM-SYM: unorganised workers aged 18 to 40, income up to ₹ 15,000 a month, not in EPF / ESIC / NPS,
  // not income tax payers; ₹ 55 to ₹ 200 a month by entry age, matched 1:1 by the Government; ₹ 3,000 a month after 60; spouse gets 50%; enrol at CSC or maandhan.in; 1800 2676 888).
  // e-Shram backgrounder (PRID=2303053, Aug 2026) confirms PM-SYM is still offered. Checked 2026-12-04.
  { id: 'pm_sym', cat: 'workers', scope: 'central', name: T('PM Shram Yogi Maan-dhan (pension for unorganised workers)', 'प्रधानमंत्री श्रम योगी मानधन योजना', 'प्रधानमंत्री श्रम योगी मान-धन योजना'),
    who: T('Unorganised workers aged 18 to 40 earning up to ₹ 15,000 a month (not in EPF, ESIC or NPS, not paying income tax) pay ₹ 55 to ₹ 200 a month, depending on age. The Government pays the same amount. After 60 they get ₹ 3,000 a month; the spouse gets half after the worker\'s death.',
      'दरमहा ₹ 15,000 पर्यंत कमावणारे 18 ते 40 वयोगटातील असंघटित कामगार (ईपीएफ, ईएसआयसी, एनपीएस मध्ये नसलेले व आयकर न भरणारे) वयानुसार दरमहा ₹ 55 ते ₹ 200 भरतात. तेवढीच रक्कम शासन भरते. 60 वर्षांनंतर दरमहा ₹ 3,000 पेन्शन; कामगाराच्या मृत्यूनंतर पती / पत्नीला निम्मी रक्कम.',
      'हर माह ₹ 15,000 तक कमाने वाले 18 से 40 आयु के असंगठित श्रमिक (EPF, ESIC, NPS में न हों और आयकर न देते हों) आयु के अनुसार हर माह ₹ 55 से ₹ 200 जमा करते हैं. उतनी ही राशि सरकार देती है. 60 वर्ष के बाद हर माह ₹ 3,000 पेंशन; श्रमिक की मृत्यु के बाद पति / पत्नी को आधी राशि.'),
    docs: ['aadhaar', 'bank', 'mobile'], where: T('CSC centre (Aadhaar biometric) or the Maandhan portal; helpline 1800 2676 888', 'सीएससी केंद्र (आधार बायोमेट्रिक) किंवा मानधन पोर्टल; हेल्पलाईन 1800 2676 888', 'CSC केंद्र (आधार बायोमेट्रिक) या मानधन पोर्टल; हेल्पलाइन 1800 2676 888'), url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2108082',
    keywords: [...WORKER_WORDS, 'shram yogi', 'श्रम योगी', 'maandhan', 'मानधन', 'man dhan', 'मान-धन', 'pm sym', 'pmsym', '3000 pension', '3000 पेन्शन', 'majdur pension', 'मजदूर पेंशन', 'kamgar pension', 'असंघटित पेन्शन', 'pension 60'] },
];
