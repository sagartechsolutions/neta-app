// Citizen schemes: Insurance. Each entry has a comment with the official source opened and the date it was checked.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

const INSURANCE_WORDS = ['vima', 'विमा', 'bima', 'बीमा', 'insurance', 'jan suraksha', 'जन सुरक्षा', 'bank vima', 'बँक विमा', 'auto debit', 'ऑटो डेबिट'];

export const INSURANCE: Scheme[] = [
  // Source: PIB release 9 May 2026 https://www.pib.gov.in/PressReleasePage.aspx?PRID=2259251 (PMJJBY: age 18 to 50, ₹ 2 lakh on death from any cause, premium ₹ 436 a year,
  // cover 1 June to 31 May, auto-debit from bank / post office account; pro-rata premium if joining late). Checked 2026-12-04.
  { id: 'pmjjby', cat: 'insurance', scope: 'central', name: T('PM Jeevan Jyoti Bima Yojana (life cover)', 'प्रधानमंत्री जीवन ज्योती विमा योजना', 'प्रधानमंत्री जीवन ज्योति बीमा योजना'),
    who: T('Bank or post office account holders aged 18 to 50 get life cover of ₹ 2 lakh (death from any cause) for a premium of ₹ 436 a year, cut from the account automatically. Cover runs 1 June to 31 May and is renewed every year.',
      'बँक किंवा पोस्ट खाते असलेल्या 18 ते 50 वयोगटातील व्यक्तींना वर्षाला ₹ 436 हप्त्यात ₹ 2 लाखांचा जीवन विमा (कोणत्याही कारणाने मृत्यू). हप्ता खात्यातून आपोआप कापला जातो. विमा 1 जून ते 31 मे या कालावधीसाठी असतो व दरवर्षी नूतनीकरण होते.',
      'बैंक या डाकघर खाते वाले 18 से 50 आयु के लोगों को साल में ₹ 436 प्रीमियम पर ₹ 2 लाख का जीवन बीमा (किसी भी कारण से मृत्यु). प्रीमियम खाते से अपने आप कटता है. बीमा 1 जून से 31 मई तक रहता है व हर साल नवीनीकृत होता है.'),
    docs: ['aadhaar', 'bank', 'mobile'], where: T('Bank or post office where the account is, or the Jan Suraksha portal', 'खाते असलेली बँक किंवा पोस्ट ऑफिस, किंवा जन सुरक्षा पोर्टल', 'खाते वाला बैंक या डाकघर, या जन सुरक्षा पोर्टल'), url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2259251',
    keywords: [...INSURANCE_WORDS, 'pmjjby', 'jeevan jyoti', 'जीवन ज्योती', 'जीवन ज्योति', 'jivan jyoti', 'life insurance', 'जीवन विमा', 'जीवन बीमा', '436', '2 lakh vima', '2 लाख विमा', 'mrutyu vima', 'मृत्यू विमा', 'चारशे छत्तीस', '436 रुपये', '436 rupaye'] },

  // Source: PIB release 9 May 2026 https://www.pib.gov.in/PressReleasePage.aspx?PRID=2259251 (PMSBY: age 18 to 70, ₹ 2 lakh accidental death, ₹ 2 lakh or ₹ 1 lakh for
  // specified disability, premium ₹ 20 a year, cover 1 June to 31 May, auto-debit, one account only). Checked 2026-12-04.
  { id: 'pmsby', cat: 'insurance', scope: 'central', name: T('PM Suraksha Bima Yojana (accident cover)', 'प्रधानमंत्री सुरक्षा विमा योजना', 'प्रधानमंत्री सुरक्षा बीमा योजना'),
    who: T('Bank or post office account holders aged 18 to 70 get accident cover for a premium of ₹ 20 a year: ₹ 2 lakh on accidental death or full disability, ₹ 1 lakh on partial disability. Only one account can be enrolled.',
      'बँक किंवा पोस्ट खाते असलेल्या 18 ते 70 वयोगटातील व्यक्तींना वर्षाला फक्त ₹ 20 हप्त्यात अपघात विमा: अपघाती मृत्यू किंवा पूर्ण अपंगत्वास ₹ 2 लाख, अंशतः अपंगत्वास ₹ 1 लाख. एकाच खात्यातून नोंदणी करता येते.',
      'बैंक या डाकघर खाते वाले 18 से 70 आयु के लोगों को साल में केवल ₹ 20 प्रीमियम पर दुर्घटना बीमा: दुर्घटना में मृत्यु या पूर्ण दिव्यांगता पर ₹ 2 लाख, आंशिक दिव्यांगता पर ₹ 1 लाख. केवल एक खाते से नामांकन.'),
    docs: ['aadhaar', 'bank', 'mobile'], where: T('Bank or post office where the account is, or the Jan Suraksha portal', 'खाते असलेली बँक किंवा पोस्ट ऑफिस, किंवा जन सुरक्षा पोर्टल', 'खाते वाला बैंक या डाकघर, या जन सुरक्षा पोर्टल'), url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2259251',
    keywords: [...INSURANCE_WORDS, 'pmsby', 'suraksha bima', 'सुरक्षा विमा', 'सुरक्षा बीमा', 'accident insurance', 'अपघात विमा', 'दुर्घटना बीमा', 'apghat vima', 'durghatna bima', '20 rupaye vima', '20 रुपये', '12 rupaye', 'died in accident', 'accident death', 'accidental death', 'अपघाती मृत्यू', 'अपघातात मृत्यू', 'apghati mrutyu', 'दुर्घटना में मौत', 'दुर्घटना में मृत्यु', 'वीस रुपये', 'वीस रुपयांचा विमा', 'वीस रुपयात विमा', 'bees rupaye bima', 'बीस रुपये बीमा', '20 रुपयांचा विमा', 'अपघातात गेला', 'अपघातात गेले', 'अपघातात वारला', 'अपघातात वारले', 'apghatat gela', 'accident me mar gaya'] },
];
