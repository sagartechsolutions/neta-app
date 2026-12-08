// More GRs and official guidelines on how works are tracked and on protocol for public functions.
// Every entry was checked against an official page on the date in checkedOn.
import { T, type LibGr } from '../types';

const PLAN = T('Planning Department', 'नियोजन विभाग', 'नियोजन विभाग');
const UDD = T('Urban Development Department', 'नगर विकास विभाग', 'नगर विकास विभाग');

export const GRS_WORKS_MORE: LibGr[] = [
  {
    id: 'infra_unique_id_2025', doc_type: 'gr', topic: 'office_procedure', department: PLAN,
    title: T(
      'Unique Infrastructure ID (Infra ID) portal for every infrastructure work in the State',
      'राज्यातील प्रत्येक पायाभूत विकास प्रकल्पासाठी युनिक पायाभूत सुविधा आयडी पोर्टल कार्यान्वित करण्याबाबत',
      'राज्य में हर बुनियादी ढांचा परियोजना के लिए यूनिक इन्फ्रा आईडी पोर्टल शुरू करना',
    ),
    summary: T(
      'Every public infrastructure work in Maharashtra gets one unique ID, like an Aadhaar number for the work. The ID is given once administrative approval is granted and is then used as the main reference for that work. It shows the State, the year of sanction, the scheme code, the district (LGD code), the type of asset and a serial number (example printed in the GR: M25MMGS490RD1). Works are geo-tagged on the Maharashtra Remote Sensing Application Centre (MRSAC) platform, so the same work is not sanctioned twice from two funds.',
      'राज्यातील प्रत्येक सार्वजनिक पायाभूत सुविधेच्या कामाला आधार क्रमांकासारखा एक युनिक आयडी दिला जातो. कामाला प्रशासकीय मान्यता मिळाल्यानंतर हा आयडी मिळतो आणि पुढे त्या कामाचा मुख्य संदर्भ क्रमांक म्हणून वापरला जातो. त्यात राज्य, मंजुरीचे वर्ष, योजनेचा संकेत, जिल्ह्याचा एलजीडी कोड, मालमत्तेचा प्रकार आणि अनुक्रमांक असतो (शासन निर्णयातील उदाहरण: M25MMGS490RD1). कामांचे महाराष्ट्र सुदूर संवेदन उपयोजन केंद्राच्या (MRSAC) प्रणालीवर जिओ-टॅगिंग होते, त्यामुळे एकच काम दोन निधींतून दुबार मंजूर होत नाही.',
      'राज्य में हर सार्वजनिक बुनियादी ढांचे के काम को आधार नंबर जैसा एक यूनिक आईडी दिया जाता है. काम को प्रशासकीय मान्यता मिलने के बाद यह आईडी मिलता है और आगे उस काम का मुख्य संदर्भ नंबर बनता है. इसमें राज्य, मंजूरी का वर्ष, योजना का कोड, जिले का एलजीडी कोड, संपत्ति का प्रकार और क्रमांक होता है (शासन निर्णय में उदाहरण: M25MMGS490RD1). कामों की महाराष्ट्र रिमोट सेंसिंग एप्लिकेशन सेंटर (MRSAC) प्रणाली पर जियो-टैगिंग होती है, ताकि एक ही काम दो निधियों से दोबारा मंजूर न हो.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s323af4b45f1e166141a790d1a3126e77a/uploads/2025/08/202508121165645106.pdf',
    verifiedFrom: 'Listed under "other GRs of the department" on plan.maharashtra.gov.in; the PDF is a scan except the ID format table, so GR number and date could not be read and are left out. Purpose, geo-tagging and use after administrative approval read on newsonair.gov.in (3 Jan 2025 and 10 Jun 2025 reports of the Cabinet decision of 2 Jan 2025).',
    checkedOn: '2026-12-04',
  },
  {
    id: 'nagarotthan_mahabhiyan_2024', doc_type: 'gr', topic: 'urban_development', department: UDD,
    title: T(
      'Nagarotthan Mahabhiyan: revised scheme for infrastructure in all urban local bodies',
      'नगरोत्थान महाअभियान: सर्व नागरी स्थानिक स्वराज्य संस्थांमध्ये पायाभूत सुविधांसाठी सुधारित योजना',
      'नगरोत्थान महाअभियान: सभी शहरी स्थानीय निकायों में बुनियादी ढांचे के लिए संशोधित योजना',
    ),
    gr_date: '2024-02-22',
    summary: T(
      'The State scheme for infrastructure in municipal corporations, municipal councils and nagar panchayats (running since 2010) now follows the GR of 22 February 2024. In all urban bodies it funds water supply, sewerage, storm water drains, railway over bridges, and land acquisition for national highways and for main roads to major airports and railway stations. Class D municipal corporations, municipal councils and nagar panchayats may also take urban transport, solar energy and social amenities works.',
      'महानगरपालिका, नगरपरिषदा व नगरपंचायतींमध्ये पायाभूत सुविधांसाठीची ही राज्य योजना 2010 पासून सुरू असून आता 22 फेब्रुवारी 2024 च्या शासन निर्णयानुसार राबवली जाते. सर्व नागरी संस्थांमध्ये पाणीपुरवठा, मलनिःसारण, पावसाळी पाण्याचा निचरा, रेल्वे उड्डाणपूल, तसेच राष्ट्रीय महामार्ग व मोठी विमानतळे आणि रेल्वे स्थानकांकडे जाणाऱ्या मुख्य रस्त्यांसाठी भूसंपादन ही कामे घेता येतात. ड वर्ग महानगरपालिका, नगरपरिषदा व नगरपंचायतींना यासोबत नागरी परिवहन, सौर ऊर्जा आणि सामाजिक सुविधांची कामेही घेता येतात.',
      'महानगरपालिका, नगर परिषद और नगर पंचायतों में बुनियादी ढांचे की यह राज्य योजना 2010 से चल रही है और अब 22 फरवरी 2024 के शासन निर्णय के अनुसार लागू है. सभी शहरी निकायों में जल आपूर्ति, सीवरेज, बरसाती पानी की निकासी, रेलवे ओवरब्रिज, और राष्ट्रीय राजमार्ग तथा बड़े हवाई अड्डों व रेलवे स्टेशनों तक जाने वाली मुख्य सड़कों के लिए भूमि अधिग्रहण के काम लिए जा सकते हैं. ड वर्ग महानगरपालिका, नगर परिषद और नगर पंचायत इनके साथ शहरी परिवहन, सौर ऊर्जा और सामाजिक सुविधाओं के काम भी ले सकते हैं.',
    ),
    url: 'https://urban.maharashtra.gov.in/scheme/%e0%a4%a8%e0%a4%97%e0%a4%b0%e0%a5%8b%e0%a4%a4%e0%a5%8d%e0%a4%a5%e0%a4%be%e0%a4%a8-%e0%a4%ae%e0%a4%b9%e0%a4%be%e0%a4%ad%e0%a4%bf%e0%a4%af%e0%a4%be%e0%a4%a8/',
    verifiedFrom: 'Scheme page opened on urban.maharashtra.gov.in (GR date and works). A Nagpur Municipal Corporation resolution of 12 Feb 2025 (nmcnagpur.gov.in) cites the same GR as "नगरो-2023/प्र.क्र.389" of 22.02.2024; the desk part of the number was garbled, so the number is left out. GR copy itself not found.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'It revised the Maharashtra Suvarna Jayanti Nagarotthan Mahabhiyan of 2018 (GR of 4 May 2018). Share of cost between the State and the urban body depends on the class of the body; check the GR copy with the Urban Development Department before writing a proposal.',
      'याने 2018 च्या महाराष्ट्र सुवर्ण जयंती नगरोत्थान महाअभियानात (4 मे 2018 चा शासन निर्णय) सुधारणा केली. राज्य व नागरी संस्थेचा खर्चाचा हिस्सा संस्थेच्या वर्गानुसार ठरतो; प्रस्ताव पाठवण्यापूर्वी नगर विकास विभागाकडून शासन निर्णयाची प्रत तपासावी.',
      'इसने 2018 के महाराष्ट्र सुवर्ण जयंती नगरोत्थान महाअभियान (4 मई 2018 का शासन निर्णय) में संशोधन किया. राज्य और शहरी निकाय का खर्च में हिस्सा निकाय के वर्ग के अनुसार तय होता है; प्रस्ताव भेजने से पहले नगर विकास विभाग से शासन निर्णय की प्रति जांचें.',
    ),
  },
  {
    id: 'vaishishtyapurna_namo_udyan_2025', doc_type: 'gr', topic: 'urban_development', department: UDD,
    title: T(
      'Special grant for distinctive works (Vaishishtyapurna): Namo Udyan park in every municipal council and nagar panchayat',
      'वैशिष्ट्यपूर्ण योजनेअंतर्गत नगरपरिषद / नगरपंचायत क्षेत्रात नमो उद्यान विकसित करण्यास मान्यता',
      'वैशिष्ट्यपूर्ण योजना के तहत नगर परिषद / नगर पंचायत क्षेत्र में नमो उद्यान विकसित करने की मंजूरी',
    ),
    gr_date: '2025-09-17', unique_code: '202509171306543025',
    summary: T(
      '₹ 1 crore is sanctioned to each municipal council and nagar panchayat to develop one park named "Namo Udyan" under the special grant for distinctive works. The best three parks in each division get ₹ 5 crore, ₹ 3 crore and ₹ 2 crore more for works. The Collector gives administrative approval; the work must be on public land, not repair; each work of ₹ 10 lakh or more needs its own approval; small works are tendered as packages by e-tender; third-party audit is compulsory; no extra money for cost overrun.',
      'वैशिष्ट्यपूर्ण कामांसाठीच्या विशेष अनुदानातून प्रत्येक नगरपरिषद व नगरपंचायतीला "नमो उद्यान" नावाचे एक उद्यान विकसित करण्यासाठी ₹ 1 कोटी मंजूर. प्रत्येक महसूल विभागातील उत्कृष्ट तीन उद्यानांना कामांसाठी अनुक्रमे ₹ 5 कोटी, ₹ 3 कोटी व ₹ 2 कोटी जादा निधी. प्रशासकीय मान्यता जिल्हाधिकारी देतात; काम सार्वजनिक जागेवर असावे, दुरुस्तीचे नसावे; ₹ 10 लाख व त्याहून अधिक प्रत्येक कामाला स्वतंत्र मान्यता; लहान कामांचे पॅकेज करून ई-निविदा; त्रयस्थ लेखापरीक्षण बंधनकारक; खर्च वाढल्यास जादा अनुदान नाही.',
      'वैशिष्ट्यपूर्ण कामों के विशेष अनुदान से हर नगर परिषद और नगर पंचायत को "नमो उद्यान" नाम का एक उद्यान बनाने के लिए ₹ 1 करोड़ मंजूर. हर संभाग के सबसे अच्छे तीन उद्यानों को कामों के लिए क्रमशः ₹ 5 करोड़, ₹ 3 करोड़ और ₹ 2 करोड़ अतिरिक्त. प्रशासकीय मान्यता जिलाधिकारी देते हैं; काम सार्वजनिक जमीन पर हो, मरम्मत का न हो; ₹ 10 लाख या उससे अधिक के हर काम को अलग मंजूरी; छोटे कामों का पैकेज बनाकर ई-निविदा; तृतीय पक्ष ऑडिट अनिवार्य; लागत बढ़ने पर अतिरिक्त अनुदान नहीं.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s3524e7ce0a1c6e07eab12cfa2ff7d8865/uploads/2025/09/202509221710805325.pdf',
    verifiedFrom: 'GR PDF opened from the document page on urban.maharashtra.gov.in; date, code, amounts and conditions read from it. The desk part of the GR number is garbled in the PDF text, so the number is left out (use the code to find it).',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'The base rules of the special grant to municipal councils for distinctive works are in the Urban Development GRs of 17 November 2017 and 30 September 2020 (cited in this GR); their other conditions still apply.',
      'नगरपरिषदांना वैशिष्ट्यपूर्ण कामांसाठी विशेष अनुदानाचे मूळ निकष नगर विकास विभागाच्या 17 नोव्हेंबर 2017 व 30 सप्टेंबर 2020 च्या शासन निर्णयांत आहेत (या शासन निर्णयात संदर्भ); त्यातील इतर अटी कायम आहेत.',
      'नगर परिषदों को वैशिष्ट्यपूर्ण कामों के विशेष अनुदान के मूल नियम नगर विकास विभाग के 17 नवंबर 2017 और 30 सितंबर 2020 के शासन निर्णयों में हैं (इस शासन निर्णय में संदर्भ); उनकी बाकी शर्तें लागू हैं.',
    ),
  },
];
