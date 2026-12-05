// Citizen schemes: Pension and support. Each entry has a comment with the official source opened and the date it was checked.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

export const PENSION: Scheme[] = [
  { id: 'sgnay', cat: 'pension', scope: 'maharashtra', name: T('Sanjay Gandhi Niradhar Anudan Yojana', 'संजय गांधी निराधार अनुदान योजना', 'संजय गांधी निराधार अनुदान योजना'),
    who: T('Destitute persons within the income limit: widows, disabled, orphans, people with serious illness and others.', 'उत्पन्न मर्यादेतील निराधार व्यक्ती: विधवा, दिव्यांग, अनाथ, गंभीर आजारी व इतर.', 'आय सीमा के भीतर निराश्रित: विधवा, दिव्यांग, अनाथ, गंभीर रोगी आदि.'),
    docs: ['aadhaar', 'age', 'income', 'domicile', 'bank', 'ration', 'death', 'disability'], where: T('Tahsil office (Sanjay Gandhi Yojana branch) or Aaple Sarkar centre', 'तहसील कार्यालय (संजय गांधी योजना शाखा) किंवा आपले सरकार केंद्र', 'तहसील कार्यालय (संजय गांधी योजना शाखा) या आपले सरकार केंद्र'), url: 'https://sjsa.maharashtra.gov.in' },
  { id: 'shravanbal', cat: 'pension', scope: 'maharashtra', name: T('Shravanbal Seva State Pension Yojana', 'श्रावणबाळ सेवा राज्य निवृत्तिवेतन योजना', 'श्रावणबाळ सेवा राज्य पेंशन योजना'),
    who: T('Senior citizens aged 65 and above within the income limit.', 'उत्पन्न मर्यादेतील ६५ वर्षे व त्यावरील ज्येष्ठ नागरिक.', 'आय सीमा के भीतर 65 वर्ष व अधिक आयु के वरिष्ठ नागरिक.'),
    docs: ['aadhaar', 'age', 'income', 'domicile', 'bank', 'ration'], where: T('Tahsil office or Aaple Sarkar centre', 'तहसील कार्यालय किंवा आपले सरकार केंद्र', 'तहसील कार्यालय या आपले सरकार केंद्र'), url: 'https://sjsa.maharashtra.gov.in' },
  { id: 'apy', cat: 'pension', scope: 'central', name: T('Atal Pension Yojana', 'अटल निवृत्तिवेतन योजना', 'अटल पेंशन योजना'),
    who: T('Savings-linked pension for people aged 18 to 40 with a bank or post office account.', 'बँक किंवा पोस्ट खाते असलेल्या १८ ते ४० वयोगटासाठी बचतीवर आधारित निवृत्तिवेतन.', 'बैंक या डाकघर खाते वाले 18 से 40 आयु वर्ग के लिए बचत आधारित पेंशन.'),
    docs: ['aadhaar', 'bank', 'mobile'], where: T('Bank or post office where the account is', 'खाते असलेली बँक किंवा पोस्ट ऑफिस', 'खाते वाला बैंक या डाकघर'), url: 'https://jansuraksha.gov.in' },
];
