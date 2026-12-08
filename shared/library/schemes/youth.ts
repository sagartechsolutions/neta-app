// Citizen schemes: Youth and skills. Each entry has a comment with the official source opened and the date it was checked.
// Self-employment loans (Mudra, PMEGP, CMEGP, Annasaheb Patil) are in business.ts.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

const YOUTH_WORDS = ['yuva', 'युवा', 'yuvak', 'युवक', 'tarun', 'तरुण', 'berojgar', 'बेरोजगार', 'unemployed', 'naukri', 'नोकरी', 'नौकरी', 'job', 'kaushalya', 'कौशल्य', 'कौशल', 'skill', 'training', 'प्रशिक्षण', 'prashikshan'];

export const YOUTH: Scheme[] = [
  // Source: News On AIR 22 Apr 2026 https://www.newsonair.gov.in/government-expands-eligibility-of-pm-internship-scheme-to-include-final-year-students/ (final-year graduate and
  // post-graduate students aged 18 to 25 can now apply with an NOC from their institution; apply on the PMIS portal). Delhi Government (AUD) PMIS 2026 note
  // https://aud.delhi.gov.in/sites/default/files/2026-06/prime_minister_internship_scheme_pmis_2026.pdf (age 18 to 25; 10th, 12th, ITI, diploma, graduates; ₹ 9,000 a month,
  // ₹ 8,100 by DBT from the government and ₹ 900 from the company; portal pminternship.mca.gov.in). Business Standard 17 Mar 2026 (stipend raised from ₹ 5,000 to ₹ 9,000 from
  // March 2026). Duration (6 to 9 vs 12 months) and the income limit differ between sources, so they are left out. Checked 2026-12-04.
  { id: 'pm_internship', cat: 'youth', scope: 'central', name: T('PM Internship Scheme (paid internship in top companies)', 'प्रधानमंत्री इंटर्नशिप योजना (मोठ्या कंपन्यांमध्ये सशुल्क इंटर्नशिप)', 'प्रधानमंत्री इंटर्नशिप योजना (बड़ी कंपनियों में सवेतन इंटर्नशिप)'),
    who: T('Young people aged 18 to 25 who have passed 10th, 12th, ITI, diploma or a degree can apply for an internship with large companies. Final-year students can also apply with an NOC from their college. Stipend ₹ 9,000 a month (from March 2026). Family income and other conditions as per the scheme rules.',
      '18 ते 25 वयोगटातील, दहावी, बारावी, आयटीआय, पदविका किंवा पदवी उत्तीर्ण तरुण मोठ्या कंपन्यांमधील इंटर्नशिपसाठी अर्ज करू शकतात. अंतिम वर्षाचे विद्यार्थीही महाविद्यालयाच्या ना-हरकत प्रमाणपत्रासह अर्ज करू शकतात. मानधन दरमहा ₹ 9,000 (मार्च 2026 पासून). कौटुंबिक उत्पन्न व इतर अटी योजनेच्या नियमांनुसार.',
      '18 से 25 वर्ष के, 10वीं, 12वीं, ITI, डिप्लोमा या डिग्री पास युवा बड़ी कंपनियों में इंटर्नशिप के लिए आवेदन कर सकते हैं. अंतिम वर्ष के विद्यार्थी भी कॉलेज के अनापत्ति प्रमाणपत्र के साथ आवेदन कर सकते हैं. मानदेय हर माह ₹ 9,000 (मार्च 2026 से). पारिवारिक आय व अन्य शर्तें योजना के नियमों के अनुसार.'),
    docs: ['aadhaar', 'marksheet', 'bank', 'photo', 'mobile', 'college_noc'], where: T('Online on the PM Internship portal of the Ministry of Corporate Affairs (pminternship.mca.gov.in)', 'कंपनी व्यवहार मंत्रालयाच्या पीएम इंटर्नशिप पोर्टलवर ऑनलाईन (pminternship.mca.gov.in)', 'कॉर्पोरेट कार्य मंत्रालय के पीएम इंटर्नशिप पोर्टल पर ऑनलाइन (pminternship.mca.gov.in)'), url: 'https://www.newsonair.gov.in/government-expands-eligibility-of-pm-internship-scheme-to-include-final-year-students/',
    keywords: [...YOUTH_WORDS, 'internship', 'इंटर्नशिप', 'pm internship', 'पीएम इंटर्नशिप', 'pmis', 'internship yojana', 'company internship', 'stipend', 'विद्यावेतन', '9000', 'top 500 company', 'apprentice', 'शिकाऊ उमेदवारी', 'अप्रेंटिसशिप', 'अप्रेंटिस', 'apprenticeship', 'शिकाऊ', 'कंपनीत इंटर्नशिप', 'इंटर्नशिप मानधन'] },

  // Source: PIB 29 Jul 2026 https://www.pib.gov.in/PressReleasePage.aspx?PRID=2291102 (PMKVY 4.0 implemented since FY 2022-23; short-term training and up-skilling / re-skilling
  // through Recognition of Prior Learning; candidate lifecycle on the Skill India Digital Hub with Aadhaar authentication; assessment and certification SOP).
  // PIB note 14 Jul 2025 https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/jul/doc2025714585701.pdf (free short-duration skill training).
  // News On AIR 25 Mar 2026 (boarding, lodging and transport support for special groups including women and persons with disability). Age limits not confirmed, left out.
  // Checked 2026-12-04.
  { id: 'pmkvy', cat: 'youth', scope: 'central', name: T('Free skill training and certificate (PM Kaushal Vikas Yojana 4.0)', 'मोफत कौशल्य प्रशिक्षण व प्रमाणपत्र (प्रधानमंत्री कौशल विकास योजना 4.0)', 'मुफ्त कौशल प्रशिक्षण व प्रमाणपत्र (प्रधानमंत्री कौशल विकास योजना 4.0)'),
    who: T('Young people get free short-term job skill training at approved training centres, with a test and a certificate. Workers who already know a trade can get their skill certified (Recognition of Prior Learning). Women and persons with disability can get help for boarding, lodging and travel.',
      'तरुणांना मान्यताप्राप्त प्रशिक्षण केंद्रांत अल्पमुदतीचे रोजगारक्षम कौशल्य प्रशिक्षण मोफत, परीक्षा व प्रमाणपत्रासह. आधीपासून एखादे काम येणाऱ्या कामगारांना त्या कौशल्याचे प्रमाणपत्र (पूर्व अनुभवाची मान्यता) मिळू शकते. महिला व दिव्यांगांना निवास, भोजन व प्रवासासाठी मदत मिळू शकते.',
      'युवाओं को मान्यता प्राप्त प्रशिक्षण केंद्रों में अल्पकालीन रोजगार कौशल प्रशिक्षण मुफ्त, परीक्षा व प्रमाणपत्र के साथ. पहले से कोई काम जानने वाले श्रमिकों को उस कौशल का प्रमाणपत्र (पूर्व अनुभव की मान्यता) मिल सकता है. महिलाओं व दिव्यांगजनों को आवास, भोजन व यात्रा के लिए सहायता मिल सकती है.'),
    docs: ['aadhaar', 'mobile', 'bank', 'marksheet', 'photo'], where: T('Register on the Skill India Digital Hub with Aadhaar and choose a course at a nearby PMKVY training centre', 'आधारसह स्किल इंडिया डिजिटल हबवर नोंदणी करून जवळच्या पीएमकेव्हीवाय प्रशिक्षण केंद्रातील अभ्यासक्रम निवडा', 'आधार के साथ स्किल इंडिया डिजिटल हब पर पंजीकरण कर नजदीकी PMKVY प्रशिक्षण केंद्र का कोर्स चुनें'), url: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2291102',
    keywords: [...YOUTH_WORDS, 'pmkvy', 'पीएमकेव्हीवाय', 'kaushal vikas', 'कौशल विकास', 'kaushalya vikas', 'कौशल्य विकास', 'skill india', 'स्किल इंडिया', 'sidh', 'skill certificate', 'कौशल्य प्रमाणपत्र', 'rpl', 'mofat prashikshan', 'मोफत प्रशिक्षण', 'मुफ्त प्रशिक्षण', 'free course', 'course', 'कोर्स', 'iti', 'आयटीआय', 'कौशल्य प्रशिक्षण', 'मोफत कौशल्य प्रशिक्षण', 'kaushalya prashikshan', 'कौशल प्रशिक्षण'] },
];
