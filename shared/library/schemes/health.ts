// Citizen schemes: Health. Each entry has a comment with the official source opened and the date it was checked.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

const HOSPITAL_WORDS = ['hospital', 'दवाखाना', 'रुग्णालय', 'अस्पताल', 'operation', 'ऑपरेशन', 'upchar', 'उपचार', 'इलाज', 'ilaj', 'free treatment', 'मोफत उपचार', 'मुफ्त इलाज'];

export const HEALTH: Scheme[] = [
  // Source: NHA page https://nha.gov.in/PM-JAY (₹ 5 lakh per family per year, SECC 2011 based, no limit on family size, cashless, 3 days before / 15 days after, helpline 14555).
  // Integration with MJPJAY in Maharashtra from 1 Jul 2024: ZP Yavatmal page https://zpyavatmal.gov.in/?p=7617 . Checked 2026-12-04.
  { id: 'pmjay', cat: 'health', scope: 'central', name: T('Ayushman Bharat PM-JAY (Ayushman card)', 'आयुष्मान भारत, प्रधानमंत्री जन आरोग्य योजना (आयुष्मान कार्ड)', 'आयुष्मान भारत, प्रधानमंत्री जन आरोग्य योजना (आयुष्मान कार्ड)'),
    who: T('Eligible families get cashless treatment up to ₹ 5 lakh per family per year at empanelled hospitals anywhere in India, with no limit on family size. In Maharashtra it runs together with the Mahatma Phule Jan Arogya Yojana. Make the Ayushman card in advance. Helpline 14555.',
      'पात्र कुटुंबांना देशभरातील अंगीकृत रुग्णालयांत प्रति कुटुंब दरवर्षी ₹ 5 लाखांपर्यंत कॅशलेस उपचार; कुटुंबाच्या सदस्यसंख्येची मर्यादा नाही. महाराष्ट्रात ही योजना महात्मा फुले जन आरोग्य योजनेसोबत एकत्रित राबवली जाते. आयुष्मान कार्ड आधीच काढून ठेवा. हेल्पलाईन 14555.',
      'पात्र परिवारों को देश भर के सूचीबद्ध अस्पतालों में प्रति परिवार प्रति वर्ष ₹ 5 लाख तक कैशलेस इलाज; परिवार के आकार की कोई सीमा नहीं. महाराष्ट्र में यह महात्मा फुले जन आरोग्य योजना के साथ मिलकर चलती है. आयुष्मान कार्ड पहले से बनवाएं. हेल्पलाइन 14555.'),
    docs: ['aadhaar', 'ration', 'mobile'], where: T('Arogya Mitra at an empanelled hospital, CSC / Aaple Sarkar centre, ASHA worker, or the Ayushman app', 'अंगीकृत रुग्णालयातील आरोग्य मित्र, सीएससी / आपले सरकार केंद्र, आशा सेविका किंवा आयुष्मान ॲप', 'सूचीबद्ध अस्पताल में आरोग्य मित्र, CSC केंद्र, आशा कार्यकर्ता या आयुष्मान ऐप'), url: 'https://nha.gov.in/PM-JAY',
    keywords: [...HOSPITAL_WORDS, 'ayushman', 'आयुष्मान', 'ayushman card', 'आयुष्मान कार्ड', 'ayushman bharat', 'आयुष्मान भारत', 'pmjay', 'pm jay', 'golden card', 'गोल्डन कार्ड', '5 lakh', '5 लाख', 'health card', 'हेल्थ कार्ड', 'aayushman', 'ayushyaman'] },

  // Source: ZP Yavatmal https://zpyavatmal.gov.in/?p=7617 (integrated MJPJAY and PM-JAY from 1 Jul 2024: ₹ 5 lakh per family per year, universal for all citizens of Maharashtra,
  // paperless, Arogya Mitra at each network hospital); jeevandayee.gov.in opened (toll-free 155 388 and 1800 233 2200). FPJ 5 Nov 2025: list to grow from 1,356 to 2,399 treatments in phases. Checked 2026-12-04.
  { id: 'mjpjay', cat: 'health', scope: 'maharashtra', name: T('Mahatma Jyotirao Phule Jan Arogya Yojana', 'महात्मा ज्योतिराव फुले जन आरोग्य योजना', 'महात्मा ज्योतिराव फुले जन आरोग्य योजना'),
    who: T('All families in Maharashtra get cashless treatment up to ₹ 5 lakh per family per year for listed surgeries and treatments at empanelled government and private hospitals. Toll-free 155388 or 1800 233 2200.',
      'महाराष्ट्रातील सर्व कुटुंबांना यादीतील शस्त्रक्रिया व उपचारांसाठी अंगीकृत शासकीय व खासगी रुग्णालयांत प्रति कुटुंब दरवर्षी ₹ 5 लाखांपर्यंत कॅशलेस उपचार. टोल फ्री 155388 किंवा 1800 233 2200.',
      'महाराष्ट्र के सभी परिवारों को सूचीबद्ध सर्जरी व इलाज के लिए सूचीबद्ध सरकारी व निजी अस्पतालों में प्रति परिवार प्रति वर्ष ₹ 5 लाख तक कैशलेस इलाज. टोल फ्री 155388 या 1800 233 2200.'),
    docs: ['ration', 'aadhaar', 'domicile'], where: T('Arogya Mitra at the empanelled hospital (show ration card and Aadhaar at admission)', 'अंगीकृत रुग्णालयातील आरोग्य मित्र (दाखल होताना रेशन कार्ड व आधार दाखवा)', 'सूचीबद्ध अस्पताल में आरोग्य मित्र (भर्ती के समय राशन कार्ड व आधार दिखाएं)'), url: 'https://www.jeevandayee.gov.in',
    keywords: [...HOSPITAL_WORDS, 'jan arogya', 'जन आरोग्य', 'mahatma phule', 'महात्मा फुले', 'mjpjay', 'mpjay', 'jeevandayee', 'जीवनदायी', 'rajiv gandhi jeevandayee', 'phule yojana', 'फुले योजना', 'arogya mitra', 'आरोग्य मित्र', 'surgery free', 'शस्त्रक्रिया'] },

  // Source: NHA FAQ for senior citizens https://www.nha.gov.in/img/resources/English_FAQs_related_to_the_benefits_for_senior_citizens.pdf (70+ regardless of income; separate card;
  // extra ₹ 5 lakh for 70+ members, shared if more than one; Aadhaar only; enrol on beneficiary portal or Ayushman app; CGHS users must choose one). Checked 2026-12-04.
  { id: 'ayushman_vay_vandana', cat: 'health', scope: 'central', name: T('Ayushman Vay Vandana card (age 70+)', 'आयुष्मान वय वंदना कार्ड (70 वर्षांवरील)', 'आयुष्मान वय वंदना कार्ड (70 वर्ष से अधिक)'),
    who: T('Every person aged 70 or above, whatever the income, gets free treatment up to ₹ 5 lakh a year under Ayushman Bharat. If the family is already covered, the senior gets an extra ₹ 5 lakh (shared if there are two seniors). Only Aadhaar is needed.',
      '70 वर्षे व त्यावरील प्रत्येक व्यक्तीला, उत्पन्न कितीही असले तरी, आयुष्मान भारत अंतर्गत वर्षाला ₹ 5 लाखांपर्यंत मोफत उपचार. कुटुंब आधीच योजनेत असल्यास ज्येष्ठ व्यक्तीला अतिरिक्त ₹ 5 लाख (दोन ज्येष्ठ असल्यास विभागून). फक्त आधार लागते.',
      '70 वर्ष या अधिक आयु के हर व्यक्ति को, आय कुछ भी हो, आयुष्मान भारत में साल में ₹ 5 लाख तक मुफ्त इलाज. परिवार पहले से योजना में हो तो वरिष्ठ को अतिरिक्त ₹ 5 लाख (दो वरिष्ठ हों तो साझा). केवल आधार चाहिए.'),
    docs: ['aadhaar', 'mobile'], where: T('Ayushman app or beneficiary portal (Aadhaar eKYC), or with help at an empanelled hospital / CSC', 'आयुष्मान ॲप किंवा लाभार्थी पोर्टल (आधार ई-केवायसी), किंवा अंगीकृत रुग्णालय / सीएससी केंद्राच्या मदतीने', 'आयुष्मान ऐप या लाभार्थी पोर्टल (आधार ई-केवाईसी), या सूचीबद्ध अस्पताल / CSC की मदद से'), url: 'https://www.nha.gov.in/img/resources/English_FAQs_related_to_the_benefits_for_senior_citizens.pdf',
    keywords: [...HOSPITAL_WORDS, 'vay vandana', 'वय वंदना', 'vaya vandana', 'ayushman 70', 'ज्येष्ठ नागरिक आयुष्मान', 'senior citizen health', 'jyeshtha nagrik', 'ज्येष्ठ नागरिक', 'वरिष्ठ नागरिक', 'old age health card', '70 varsh', '70 वर्ष'] },

  // Source: News On AIR 21 Apr 2026 (CM Medical Assistance Cell online system, war room, duplication check) https://newsonair.gov.in/chief-ministers-medical-assistance-cell-becomes-unified-platform-for-patients-hospitals-and-govt-cm-devendra-fadnavis/ ;
  // FPJ 12 Apr 2026 (application sent by the empanelled hospital, paperless) and 17 Apr 2026 (about 20 serious conditions: transplants, cancer, dialysis, neuro, cochlear implants). Toll-free number in one source only, left out. Checked 2026-12-04.
  { id: 'cm_relief_fund', cat: 'health', scope: 'maharashtra', name: T("Chief Minister's Relief Fund (medical help)", 'मुख्यमंत्री सहायता निधी (वैद्यकीय मदत)', 'मुख्यमंत्री सहायता निधि (चिकित्सा सहायता)'),
    who: T('Needy patients get money for costly treatment of about 20 serious illnesses (organ transplant, cancer, dialysis, brain and nerve diseases, cochlear implant for children and others), mainly when other schemes do not cover it. Since 2026 the hospital sends the application online.',
      'गरजू रुग्णांना सुमारे 20 गंभीर आजारांवरील (अवयव प्रत्यारोपण, कर्करोग, डायलिसिस, मेंदू व मज्जासंस्थेचे आजार, लहान मुलांचे कॉक्लियर इम्प्लांट इ.) महागड्या उपचारांसाठी आर्थिक मदत, मुख्यतः इतर योजनांत न बसणाऱ्या उपचारांसाठी. 2026 पासून अर्ज रुग्णालयामार्फत ऑनलाईन पाठवला जातो.',
      'जरूरतमंद मरीजों को लगभग 20 गंभीर बीमारियों (अंग प्रत्यारोपण, कैंसर, डायलिसिस, मस्तिष्क व तंत्रिका रोग, बच्चों का कॉक्लियर इम्प्लांट आदि) के महंगे इलाज के लिए आर्थिक सहायता, मुख्यतः जो अन्य योजनाओं में न आए. 2026 से आवेदन अस्पताल के माध्यम से ऑनलाइन भेजा जाता है.'),
    docs: ['aadhaar', 'ration', 'income', 'hospital_estimate', 'medical_reports', 'photo'], where: T('The treating hospital (empanelled), or the district-level Chief Minister Relief Fund help centre', 'उपचार करणारे अंगीकृत रुग्णालय, किंवा जिल्हास्तरीय मुख्यमंत्री सहायता निधी मदत केंद्र', 'इलाज करने वाला सूचीबद्ध अस्पताल, या जिला स्तरीय मुख्यमंत्री सहायता निधि सहायता केंद्र'),
    url: 'https://newsonair.gov.in/chief-ministers-medical-assistance-cell-becomes-unified-platform-for-patients-hospitals-and-govt-cm-devendra-fadnavis/',
    keywords: [...HOSPITAL_WORDS, 'cm relief fund', 'cmrf', 'मुख्यमंत्री सहायता निधी', 'मुख्यमंत्री सहायता निधि', 'mukhyamantri sahayata nidhi', 'cm fund', 'सीएम फंड', 'vaidyakiya madat', 'वैद्यकीय मदत', 'medical help', 'cancer', 'कॅन्सर', 'कर्करोग', 'dialysis', 'डायलिसिस', 'transplant', 'प्रत्यारोपण', 'cochlear'] },
];
