// More GRs and official guidelines on how works are tracked and on protocol for public functions.
// Every entry was checked against an official page on the date in checkedOn.
import { T, type LibGr } from '../types';

const PLAN = T('Planning Department', 'नियोजन विभाग', 'नियोजन विभाग');
const UDD = T('Urban Development Department', 'नगर विकास विभाग', 'नगर विकास विभाग');
const PWD = T('Public Works Department', 'सार्वजनिक बांधकाम विभाग', 'लोक निर्माण विभाग');
const SWC = T('Soil and Water Conservation Department', 'मृद व जलसंधारण विभाग', 'मृदा एवं जल संरक्षण विभाग');

export const GRS_WORKS_MORE: LibGr[] = [
  {
    id: 'infra_unique_id_2025', doc_type: 'gr', topic: 'office_procedure', department: PLAN,
    title: T(
      'Unique Infrastructure ID (Infra ID) portal for every infrastructure work in the State',
      'राज्यातील प्रत्येक पायाभूत विकास प्रकल्पासाठी युनिक पायाभूत सुविधा आयडी पोर्टल कार्यान्वित करण्याबाबत',
      'राज्य में हर बुनियादी ढांचा परियोजना के लिए यूनिक इन्फ्रा आईडी पोर्टल शुरू करना',
    ),
    summary: T(
      'Every public infrastructure work in Maharashtra gets one unique ID, like an Aadhaar number for the work. IDs were to be given from 1 October 2025. The ID is given once administrative approval is granted and is then used as the main reference for that work. It has 13 letters and digits: the State, the year of sanction, the scheme code, the district (LGD code), the type of asset and a serial number (the format table shows M25MMGS490RD1). Works are geo-tagged on the Maharashtra Remote Sensing Application Centre (MRSAC) platform, so the same work is not sanctioned twice from two funds.',
      'राज्यातील प्रत्येक सार्वजनिक पायाभूत सुविधेच्या कामाला आधार क्रमांकासारखा एक युनिक आयडी दिला जातो. 1 ऑक्टोबर 2025 पासून हे आयडी देण्याचे ठरले. कामाला प्रशासकीय मान्यता मिळाल्यानंतर हा आयडी मिळतो आणि पुढे त्या कामाचा मुख्य संदर्भ क्रमांक म्हणून वापरला जातो. तो 13 अक्षरे व अंकांचा असतो: राज्य, मंजुरीचे वर्ष, योजनेचा संकेत, जिल्ह्याचा एलजीडी कोड, मालमत्तेचा प्रकार आणि अनुक्रमांक (नमुना तक्त्यात: M25MMGS490RD1). कामांचे महाराष्ट्र सुदूर संवेदन उपयोजन केंद्राच्या (MRSAC) प्रणालीवर जिओ-टॅगिंग होते, त्यामुळे एकच काम दोन निधींतून दुबार मंजूर होत नाही.',
      'राज्य में हर सार्वजनिक बुनियादी ढांचे के काम को आधार नंबर जैसा एक यूनिक आईडी दिया जाता है. 1 अक्टूबर 2025 से ये आईडी देना तय हुआ. काम को प्रशासकीय मान्यता मिलने के बाद यह आईडी मिलता है और आगे उस काम का मुख्य संदर्भ नंबर बनता है. यह 13 अक्षरों और अंकों का होता है: राज्य, मंजूरी का वर्ष, योजना का कोड, जिले का एलजीडी कोड, संपत्ति का प्रकार और क्रमांक (नमूना तालिका में: M25MMGS490RD1). कामों की महाराष्ट्र रिमोट सेंसिंग एप्लिकेशन सेंटर (MRSAC) प्रणाली पर जियो-टैगिंग होती है, ताकि एक ही काम दो निधियों से दोबारा मंजूर न हो.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s323af4b45f1e166141a790d1a3126e77a/uploads/2025/08/202508121165645106.pdf',
    verifiedFrom: 'Listed under "other GRs of the department" on plan.maharashtra.gov.in; the PDF is a scan except the ID format table, so GR number and date could not be read and are left out. Purpose, geo-tagging, 13-character length, start date and use after administrative approval read on newsonair.gov.in (3 Jan 2025 reports of the Cabinet decision of 2 Jan 2025, and 10 Jun 2025 report).',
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
      'Before this GR the scheme ran as the Maharashtra Suvarna Jayanti Nagarotthan Mahabhiyan (name used in the Urban Development GR of 14 July 2022 on AMRUT 2.0). The share of cost and other conditions are in the 2024 GR; get its copy from the Urban Development Department before writing a proposal.',
      'या शासन निर्णयापूर्वी ही योजना महाराष्ट्र सुवर्ण जयंती नगरोत्थान महाअभियान या नावाने राबवली जात होती (अमृत 2.0 बाबतच्या नगर विकास विभागाच्या 14 जुलै 2022 च्या शासन निर्णयात हे नाव आहे). खर्चाचा हिस्सा व इतर अटी 2024 च्या शासन निर्णयात आहेत; प्रस्ताव पाठवण्यापूर्वी त्याची प्रत नगर विकास विभागाकडून घ्यावी.',
      'इस शासन निर्णय से पहले यह योजना महाराष्ट्र सुवर्ण जयंती नगरोत्थान महाअभियान नाम से चलती थी (अमृत 2.0 पर नगर विकास विभाग के 14 जुलाई 2022 के शासन निर्णय में यह नाम है). खर्च का हिस्सा और बाकी शर्तें 2024 के शासन निर्णय में हैं; प्रस्ताव भेजने से पहले उसकी प्रति नगर विकास विभाग से लें.',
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
  {
    id: 'dopt_official_dealings_mps_2022', doc_type: 'circular', topic: 'protocol_legislators',
    department: T('Department of Personnel and Training, Government of India', 'कार्मिक व प्रशिक्षण विभाग, भारत सरकार', 'कार्मिक एवं प्रशिक्षण विभाग, भारत सरकार'),
    title: T(
      'Consolidated guidelines on official dealings between the Administration and Members of Parliament and State Legislatures',
      'प्रशासन आणि संसद सदस्य व राज्य विधानमंडळ सदस्य यांच्यातील शासकीय व्यवहाराबाबत एकत्रित मार्गदर्शक सूचना (केंद्र शासन)',
      'प्रशासन और संसद सदस्यों व राज्य विधानमंडल सदस्यों के बीच सरकारी व्यवहार पर समेकित दिशानिर्देश (केंद्र सरकार)',
    ),
    gr_no: 'F. No. 11013/14/2022-Estt.A-III', gr_date: '2022-09-13',
    summary: T(
      'For offices of the Government of India. The MP of the area must always be invited to public functions organised by a Government office, with proper seating on the dais as per the order of precedence. Names of MPs of the constituency who have confirmed may be printed on the invitation card. A letter from an MP is acknowledged within 15 days and answered within the next 15 days; letters from MPs and MLAs must be acknowledged and answered promptly.',
      'हे भारत सरकारच्या कार्यालयांसाठी आहे. शासकीय कार्यालयाने आयोजित सार्वजनिक कार्यक्रमाला त्या भागाच्या खासदारांना नेहमी निमंत्रित करावे आणि राजशिष्टाचार क्रमानुसार व्यासपीठावर योग्य आसनव्यवस्था करावी. उपस्थिती निश्चित केलेल्या मतदारसंघातील खासदारांची नावे निमंत्रण पत्रिकेत छापता येतात. खासदारांच्या पत्राची पोच 15 दिवसांत आणि पुढील 15 दिवसांत उत्तर द्यावे; खासदार व आमदारांच्या पत्रांना तत्परतेने पोच व उत्तर द्यावे.',
      'यह भारत सरकार के कार्यालयों के लिए है. सरकारी कार्यालय द्वारा आयोजित सार्वजनिक कार्यक्रम में उस क्षेत्र के सांसद को हमेशा आमंत्रित करें और वरीयता क्रम के अनुसार मंच पर उचित बैठने की व्यवस्था करें. उपस्थिति की पुष्टि करने वाले क्षेत्र के सांसदों के नाम निमंत्रण पत्र में छापे जा सकते हैं. सांसद के पत्र की पावती 15 दिन में और उसके बाद के 15 दिन में उत्तर दें; सांसदों और विधायकों के पत्रों की तुरंत पावती और उत्तर दें.',
    ),
    url: 'https://dopt.gov.in/sites/default/files/Official_dealing_consolidation13092022_0.pdf',
    verifiedFrom: 'Office Memorandum PDF opened on dopt.gov.in; number, date and paragraphs 4(vii), 5(B)(i) and 5(C)(i) read from it. It does not itself cover Maharashtra State offices; the State GAD courtesy circulars (latest reported in November 2025) could not be opened on an official site. A DoPT OM of 12 January 2026 re-issuing the consolidated guidelines was seen forwarded in a CAG office circular of 10 February 2026 (cag.gov.in).',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'DoPT issued the consolidated guidelines again by an Office Memorandum of 12 January 2026, repeating the earlier instructions (for example, acknowledge an MP\'s letter within 15 days). Quote the latest OM when writing to a central office.',
      'कार्मिक व प्रशिक्षण विभागाने 12 जानेवारी 2026 च्या कार्यालयीन ज्ञापनाद्वारे ही एकत्रित मार्गदर्शक सूचना पुन्हा जारी केली असून आधीच्या सूचनांचा पुनरुच्चार केला आहे (उदा. खासदारांच्या पत्राची पोच 15 दिवसांत). केंद्र शासनाच्या कार्यालयाला पत्र लिहिताना नवीनतम ज्ञापनाचा संदर्भ द्यावा.',
      'कार्मिक एवं प्रशिक्षण विभाग ने 12 जनवरी 2026 के कार्यालय ज्ञापन से ये समेकित दिशानिर्देश फिर से जारी किए हैं और पहले के निर्देश दोहराए हैं (जैसे सांसद के पत्र की पावती 15 दिन में). केंद्र सरकार के कार्यालय को पत्र लिखते समय नवीनतम ज्ञापन का संदर्भ दें.',
    ),
  },
  {
    id: 'pwd_road_safety_audit_2019', doc_type: 'circular', topic: 'roads_works', department: PWD,
    title: T(
      'Road Safety Audit and works arising from it',
      'रस्ता सुरक्षा लेखापरीक्षण (रोड सेफ्टी ऑडिट) आणि त्यानुसार करावयाची कामे',
      'सड़क सुरक्षा ऑडिट और उसके अनुसार किए जाने वाले काम',
    ),
    gr_no: 'Misc-2019/CR-01/Plan-3', gr_date: '2019-01-11', unique_code: '201901111741331018',
    summary: T(
      'Every road project of 5 km or more and every bridge project must keep 1% of the project cost in the estimate for Road Safety Audit, whatever the total cost (earlier only works of ₹ 10 crore and above). The audit is done at five stages: design, technical sanction, execution, within 6 months of completion, and at the end of the defect liability period. The officer giving technical sanction must certify the audit provision under his own signature.',
      '5 किमी किंवा अधिक लांबीच्या प्रत्येक रस्ते प्रकल्पाच्या आणि प्रत्येक पुलाच्या अंदाजपत्रकात एकूण किमतीचा विचार न करता प्रकल्प खर्चाच्या 1% रक्कम रस्ता सुरक्षा लेखापरीक्षणासाठी ठेवावी (आधी फक्त ₹ 10 कोटी व त्याहून अधिक कामांसाठी). लेखापरीक्षण पाच टप्प्यांवर होते: आराखडा, तांत्रिक मान्यता, अंमलबजावणी, काम पूर्ण झाल्यावर 6 महिन्यांत, आणि दोष दायित्व कालावधी संपताना. तांत्रिक मान्यता देणाऱ्या अधिकाऱ्याने ही तरतूद स्वतःच्या स्वाक्षरीने प्रमाणित करावी.',
      '5 किमी या अधिक लंबाई की हर सड़क परियोजना और हर पुल के अंदाजपत्रक में कुल लागत चाहे जितनी हो, परियोजना लागत का 1% सड़क सुरक्षा ऑडिट के लिए रखें (पहले केवल ₹ 10 करोड़ और उससे अधिक के कामों के लिए). ऑडिट पांच चरणों में होता है: डिजाइन, तांत्रिक मान्यता, निर्माण, काम पूरा होने के 6 महीने के भीतर, और दोष दायित्व अवधि के अंत में. तांत्रिक मान्यता देने वाले अधिकारी को यह प्रावधान अपने हस्ताक्षर से प्रमाणित करना है.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s35dec707028b05bcbd3a1db5640f842c5/uploads/2025/03/202503101167485657.pdf',
    verifiedFrom: 'Circular PDF (English) opened on a district S3WaaS file store; number, date, code and the 1% and five-stage rules read from it.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'Later changes to this circular were not found; ask the PWD division office if a newer one applies.',
      'या परिपत्रकात नंतर झालेले बदल आढळले नाहीत; नवीन परिपत्रक लागू आहे का, हे सार्वजनिक बांधकाम विभागीय कार्यालयाकडून तपासावे.',
      'इस परिपत्र में बाद के बदलाव नहीं मिले; नया परिपत्र लागू है या नहीं, यह लोक निर्माण विभाग के मंडल कार्यालय से जांचें.',
    ),
  },
  {
    id: 'jalyukt_shivar_third_party_2025', doc_type: 'circular', topic: 'water', department: SWC,
    title: T(
      'Jalyukt Shivar Abhiyan 2.0: third-party evaluation of completed works',
      'जलयुक्त शिवार अभियान 2.0 योजनेंतर्गत समाविष्ट असलेल्या कामांचे त्रयस्थ मूल्यमापन करण्याबाबत',
      'जलयुक्त शिवार अभियान 2.0 के तहत मंजूर कामों का तृतीय पक्ष द्वारा मूल्यांकन',
    ),
    gr_date: '2025-08-22',
    summary: T(
      'Every completed work under Jalyukt Shivar Abhiyan 2.0 must be evaluated by a third party: a government engineering college or polytechnic, an ISO-certified engineering college, or a voluntary organisation working in water conservation. The Collector, as chairman of the district committee, selects the agency. The check list covers geo-tagging, Gram Sabha resolution, technical and administrative approval, work order, completion certificate and water status before and after. Up to 1% of the spending on works can be used for this.',
      'जलयुक्त शिवार अभियान 2.0 मधील प्रत्येक पूर्ण कामाचे त्रयस्थ पक्षामार्फत मूल्यमापन बंधनकारक आहे: शासकीय अभियांत्रिकी महाविद्यालय किंवा तंत्रनिकेतन, आयएसओ प्रमाणित अभियांत्रिकी महाविद्यालय, किंवा जलसंधारणात काम करणारी स्वयंसेवी संस्था. जिल्हास्तरीय समितीचे अध्यक्ष म्हणून जिल्हाधिकारी संस्था निवडतात. तपासणी सूचीत जिओ-टॅगिंग, ग्रामसभा ठराव, तांत्रिक व प्रशासकीय मान्यता, कार्यारंभ आदेश, काम पूर्णत्वाचा दाखला आणि आधी व नंतरची पाण्याची स्थिती यांचा समावेश आहे. यासाठी कामांवरील खर्चाच्या 1% पर्यंत रक्कम वापरता येते.',
      'जलयुक्त शिवार अभियान 2.0 के हर पूरे हुए काम का तृतीय पक्ष से मूल्यांकन अनिवार्य है: सरकारी इंजीनियरिंग कॉलेज या पॉलिटेक्निक, आईएसओ प्रमाणित इंजीनियरिंग कॉलेज, या जल संरक्षण में काम करने वाली स्वयंसेवी संस्था. जिला स्तरीय समिति के अध्यक्ष के रूप में जिलाधिकारी संस्था चुनते हैं. जांच सूची में जियो-टैगिंग, ग्राम सभा प्रस्ताव, तांत्रिक व प्रशासकीय मान्यता, कार्यारंभ आदेश, कार्य पूर्णता प्रमाणपत्र और पहले व बाद की पानी की स्थिति शामिल है. इसके लिए कामों पर खर्च का 1% तक इस्तेमाल किया जा सकता है.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s301a0683665f38d8e5e567b3b15ca98bf/uploads/2025/01/202508291908378350.pdf',
    verifiedFrom: 'Department letter to all Collectors (PDF) opened on a district S3WaaS file store; date, agencies, check list, the rule that every completed work is evaluated, and the 1% limit read from it. It is a Government letter, not a GR, and has no सांकेतांक; its number is not clearly legible, so it is left out.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'It carries out the Soil and Water Conservation Department GR of 3 January 2023 on Jalyukt Shivar Abhiyan 2.0.',
      'हा जलयुक्त शिवार अभियान 2.0 बाबतच्या मृद व जलसंधारण विभागाच्या 3 जानेवारी 2023 च्या शासन निर्णयाची अंमलबजावणी करतो.',
      'यह जलयुक्त शिवार अभियान 2.0 पर मृदा एवं जल संरक्षण विभाग के 3 जनवरी 2023 के शासन निर्णय को लागू करता है.',
    ),
  },
  {
    id: 'minority_rural_amenities_2015', doc_type: 'gr', topic: 'minority_obc',
    department: T('Minority Development Department', 'अल्पसंख्याक विकास विभाग', 'अल्पसंख्यक विकास विभाग'),
    title: T(
      'Basic infrastructure facilities in minority-dominated rural areas',
      'अल्पसंख्याक बहुल ग्रामीण क्षेत्रात मूलभूत / पायाभूत सुविधा पुरविणे',
      'अल्पसंख्यक बहुल ग्रामीण क्षेत्रों में बुनियादी सुविधाएं देना',
    ),
    gr_date: '2015-09-22',
    summary: T(
      'A Gram Panchayat with at least 100 people from minority communities can get basic works: a protective wall for a graveyard or burial ground, a public or wedding hall, drinking water, electricity, Idgah, drainage, internal roads, street lights and public toilets. The Gram Sabha chooses the work by resolution. A district committee chaired by the Collector recommends, and the Government gives final approval.',
      'किमान 100 अल्पसंख्याक लोकसंख्या असलेल्या ग्रामपंचायतीला मूलभूत कामे मिळू शकतात: कब्रस्तान / स्मशानभूमीला संरक्षक भिंत, सार्वजनिक सभागृह / शादीखाना, पिण्याचे पाणी, वीज, ईदगाह, गटार, अंतर्गत रस्ते, पथदिवे आणि सार्वजनिक शौचालय. काम ग्रामसभा ठरावाने निवडते. जिल्हाधिकारी अध्यक्ष असलेली जिल्हा समिती शिफारस करते आणि अंतिम मान्यता शासन देते.',
      'कम से कम 100 अल्पसंख्यक आबादी वाली ग्राम पंचायत को बुनियादी काम मिल सकते हैं: कब्रिस्तान / श्मशान की सुरक्षा दीवार, सामुदायिक / शादी हॉल, पेयजल, बिजली, ईदगाह, नाली, अंदरूनी सड़कें, स्ट्रीट लाइट और सार्वजनिक शौचालय. काम ग्राम सभा प्रस्ताव से चुनती है. जिलाधिकारी की अध्यक्षता वाली जिला समिति सिफारिश करती है और अंतिम मंजूरी शासन देता है.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s387fc87983167155bc333219c2abf239f/uploads/2025/06/202506051480496444.pdf',
    verifiedFrom: 'Scheme note of a Zilla Parishad (district S3WaaS file store, uploaded 2025) that cites the Minority Development Department GR of 22.09.2015 (number given only in English letters, so left out). GR copy not opened; no amount limits stated, so none given.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'urban_challenge_fund_guidelines', doc_type: 'scheme_guideline', topic: 'urban_development',
    department: T('Ministry of Housing and Urban Affairs, Government of India', 'गृहनिर्माण व नागरी कार्य मंत्रालय, भारत सरकार', 'आवास एवं शहरी कार्य मंत्रालय, भारत सरकार'),
    title: T(
      'Urban Challenge Fund (UCF): scheme guidelines',
      'अर्बन चॅलेंज फंड (नागरी आव्हान निधी): योजनेच्या मार्गदर्शक सूचना',
      'अर्बन चैलेंज फंड (शहरी चुनौती कोष): योजना के दिशानिर्देश',
    ),
    summary: T(
      'Central scheme approved by the Union Cabinet in February 2026 for FY 2025-26 to 2030-31 (can be extended to 2033-34). Central assistance is at most 25% of the cost of a bankable city project; at least 50% must be raised from bonds, bank loans or PPP. Three verticals: cities as growth hubs, creative redevelopment of cities, and water and sanitation. The State shortlists projects; a National Apex Committee selects them by scoring.',
      'फेब्रुवारी 2026 मध्ये केंद्रीय मंत्रिमंडळाने मंजूर केलेली केंद्र योजना; कालावधी 2025-26 ते 2030-31 (2033-34 पर्यंत वाढवता येतो). बँकेकडून कर्ज घेता येईल अशा शहर प्रकल्पाच्या खर्चाच्या जास्तीत जास्त 25% केंद्रीय सहाय्य; किमान 50% रक्कम रोखे, बँक कर्ज किंवा सार्वजनिक-खासगी भागीदारीतून उभारावी. तीन घटक: विकास केंद्र म्हणून शहरे, शहरांचा सर्जनशील पुनर्विकास, आणि पाणी व स्वच्छता. राज्य प्रकल्पांची प्राथमिक निवड करते; राष्ट्रीय सर्वोच्च समिती गुणांकनाने अंतिम निवड करते.',
      'फरवरी 2026 में केंद्रीय मंत्रिमंडल द्वारा मंजूर केंद्रीय योजना; अवधि 2025-26 से 2030-31 (2033-34 तक बढ़ सकती है). बैंक से कर्ज लेने योग्य शहरी परियोजना की लागत का अधिकतम 25% केंद्रीय सहायता; कम से कम 50% राशि बॉन्ड, बैंक कर्ज या सार्वजनिक-निजी भागीदारी से जुटानी है. तीन घटक: विकास केंद्र के रूप में शहर, शहरों का रचनात्मक पुनर्विकास, और जल व स्वच्छता. राज्य परियोजनाओं की प्रारंभिक सूची बनाता है; राष्ट्रीय शीर्ष समिति अंकों के आधार पर चयन करती है.',
    ),
    url: 'https://www.mohua.gov.in/static/uploads/2026/04/7950afb9b2d5cb773ba3d6c64bde9726.pdf',
    verifiedFrom: 'Guidelines PDF opened on mohua.gov.in (no issue date printed); Cabinet approval, period and 25% / 50% rule also read in PIB release of 14 Feb 2026 (PRID 2227986).',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'Maharashtra issued its own GR for the State in July 2026 (reported in the press); the official copy could not be opened, so ask the Urban Development Department for it.',
      'महाराष्ट्राने राज्यासाठी जुलै 2026 मध्ये स्वतंत्र शासन निर्णय काढल्याचे वृत्त आहे; त्याची अधिकृत प्रत उघडता आली नाही, ती नगर विकास विभागाकडून घ्यावी.',
      'महाराष्ट्र ने राज्य के लिए जुलाई 2026 में अलग शासन निर्णय जारी किया, ऐसा समाचारों में है; उसकी आधिकारिक प्रति नहीं खुल सकी, उसे नगर विकास विभाग से लें.',
    ),
  },
];
