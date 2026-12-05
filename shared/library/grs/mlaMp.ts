// GRs on the MLA Local Development Programme and MPLADS. Every entry was opened on the official site on the date in checkedOn.
import { T, type LibGr } from '../types';

const PLAN = T('Planning Department', 'नियोजन विभाग', 'नियोजन विभाग');

export const GRS_MLA_MP: LibGr[] = [
  {
    id: 'mla_lad_guidelines_2016', doc_type: 'gr', topic: 'mla_mp_funds', department: PLAN,
    title: T(
      'MLA Local Development Programme: revised comprehensive guidelines',
      'आमदार स्थानिक विकास कार्यक्रम - सुधारित सर्वसमावेशक मार्गदर्शक सूचना',
      'आमदार स्थानिक विकास कार्यक्रम: संशोधित सर्वसमावेशक मार्गदर्शक सूचनाएं',
    ),
    gr_no: 'स्थाविका-0616/प्र.क्र.96/का.1482', gr_date: '2016-07-12', unique_code: '201607051539392716',
    summary: T(
      'The base rule book for the MLA fund (MLAs and MLCs). Its annexures list the works that are allowed and not allowed. The Collector gives administrative approval, to be decided within 45 days of the member\'s recommendation in the set form. A work should normally cost at least ₹ 1 lakh and be finished within one year.',
      'आमदार निधीची (विधानसभा व विधानपरिषद सदस्य) मूळ नियमावली. अनुज्ञेय व अनुज्ञेय नसलेल्या कामांची यादी परिशिष्टांत दिली आहे. सदस्याने विहित नमुन्यात काम सुचविल्यानंतर जिल्हाधिकारी 45 दिवसांत प्रशासकीय मान्यतेचा निर्णय घेतात. काम साधारणपणे किमान ₹ 1 लाखाचे असावे आणि एका वर्षात पूर्ण व्हावे.',
      'विधायक निधि (विधानसभा और विधान परिषद सदस्य) की मूल नियमावली. किन कामों की अनुमति है और किनकी नहीं, यह सूची परिशिष्टों में है. सदस्य के निर्धारित प्रपत्र में काम सुझाने के बाद जिलाधिकारी 45 दिनों में प्रशासकीय मान्यता का निर्णय लेते हैं. काम सामान्यतः कम से कम ₹ 1 लाख का हो और एक वर्ष में पूरा हो.',
    ),
    url: 'https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/Marathi/201607051539392716.pdf',
    verifiedFrom: 'PDF opened on gr.maharashtra.gov.in (number, date, code read from it); number and date also printed on the Planning Department programme page (plan.maharashtra.gov.in)',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'The GR itself gave ₹ 2 crore per member per year. The Planning Department website says the amount became ₹ 3 crore from 2020-21, ₹ 4 crore from 2021-22 and ₹ 5 crore from 2022-23. A circular of 16 September 2024 fixed who gives technical sanction for sports proposals. A GR of 30 September 2025 moved the process to the e-Samarth online system. A GR of 20 April 2026 set up a Cabinet sub-committee to revise these guidelines, so check for newer orders.',
      'मूळ शासन निर्णयात प्रति सदस्य वार्षिक ₹ 2 कोटी निधी होता. नियोजन विभागाच्या संकेतस्थळानुसार हा निधी 2020-21 पासून ₹ 3 कोटी, 2021-22 पासून ₹ 4 कोटी आणि 2022-23 पासून ₹ 5 कोटी झाला. 16 सप्टेंबर 2024 च्या परिपत्रकाने क्रीडाविषयक प्रस्तावांना तांत्रिक मान्यता देणारे सक्षम प्राधिकारी ठरवले. 30 सप्टेंबर 2025 च्या शासन निर्णयाने सर्व प्रक्रिया "ई-समर्थ" प्रणालीवर ऑनलाईन केली. 20 एप्रिल 2026 च्या शासन निर्णयाने मार्गदर्शक तत्त्वांत सुधारणेसाठी मंत्रिमंडळ उपसमिती नेमली आहे, त्यामुळे नवीन आदेश आले आहेत का ते तपासावे.',
      'मूल शासन निर्णय में प्रति सदस्य सालाना ₹ 2 करोड़ निधि थी. नियोजन विभाग की वेबसाइट के अनुसार यह निधि 2020-21 से ₹ 3 करोड़, 2021-22 से ₹ 4 करोड़ और 2022-23 से ₹ 5 करोड़ हुई. 16 सितंबर 2024 के परिपत्र ने खेल संबंधी प्रस्तावों को तकनीकी मान्यता देने वाले सक्षम प्राधिकारी तय किए. 30 सितंबर 2025 के शासन निर्णय ने पूरी प्रक्रिया "ई-समर्थ" प्रणाली पर ऑनलाइन की. 20 अप्रैल 2026 के शासन निर्णय ने मार्गदर्शक तत्वों में सुधार के लिए मंत्रिमंडल उपसमिति बनाई है, इसलिए नए आदेश आए हैं या नहीं, यह जांच लें.',
    ),
  },
  {
    id: 'mla_lad_sports_technical_sanction_2024', doc_type: 'circular', topic: 'mla_mp_funds', department: PLAN,
    title: T(
      'MLA Local Development Programme: competent authority for technical sanction of sports proposals',
      'आमदार स्थानिक विकास कार्यक्रम - क्रीडा क्षेत्रासंबंधित प्राप्त प्रस्तावांना तांत्रिक मान्यता देण्यासाठी सक्षम प्राधिकारी घोषित करणेबाबत',
      'आमदार स्थानिक विकास कार्यक्रम: खेल क्षेत्र के प्रस्तावों को तकनीकी मान्यता देने के लिए सक्षम प्राधिकारी घोषित करने के बारे में',
    ),
    gr_no: 'स्थाविका-0724/प्र.क्र.118/का.1482', gr_date: '2024-09-16', unique_code: '202409161603503516',
    summary: T(
      'Says who gives technical sanction when the MLA fund is used for sports competitions or sports material. District Sports Officer: district-level competitions and sports material for registered sports bodies, up to ₹ 5 lakh. Divisional Deputy Director of Sports: state-level competitions up to ₹ 10 lakh. Commissioner of Sports, Pune: national (up to ₹ 12 lakh), international (up to ₹ 15 lakh) and anything above these limits. The Collector still gives administrative approval.',
      'आमदार निधीतून क्रीडा स्पर्धा किंवा क्रीडा साहित्यासाठी निधी देताना तांत्रिक मान्यता कोण देणार ते यात ठरवले आहे. जिल्हा क्रीडा अधिकारी: जिल्हास्तरीय स्पर्धा आणि नोंदणीकृत क्रीडा मंडळांचे क्रीडा साहित्य, ₹ 5 लाखांपर्यंत. विभागीय उपसंचालक, क्रीडा व युवक सेवा: राज्यस्तरीय स्पर्धा, ₹ 10 लाखांपर्यंत. आयुक्त, क्रीडा व युवक सेवा, पुणे: राष्ट्रीय (₹ 12 लाखांपर्यंत), आंतरराष्ट्रीय (₹ 15 लाखांपर्यंत) आणि या मर्यादेपेक्षा जास्त रकमेचे प्रस्ताव. प्रशासकीय मान्यता जिल्हाधिकारीच देतात.',
      'विधायक निधि से खेल प्रतियोगिता या खेल सामग्री के लिए राशि देते समय तकनीकी मान्यता कौन देगा, यह इसमें तय है. जिला क्रीड़ा अधिकारी: जिला स्तर की प्रतियोगिता और पंजीकृत क्रीड़ा मंडलों की खेल सामग्री, ₹ 5 लाख तक. विभागीय उपसंचालक, क्रीड़ा व युवक सेवा: राज्य स्तर की प्रतियोगिता, ₹ 10 लाख तक. आयुक्त, क्रीड़ा व युवक सेवा, पुणे: राष्ट्रीय (₹ 12 लाख तक), अंतरराष्ट्रीय (₹ 15 लाख तक) और इन सीमाओं से ऊपर के प्रस्ताव. प्रशासकीय मान्यता जिलाधिकारी ही देते हैं.',
    ),
    url: 'https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/Marathi/202409161603503516.pdf',
    verifiedFrom: 'PDF opened on gr.maharashtra.gov.in and the same PDF on the Planning Department site (plan.maharashtra.gov.in)',
    checkedOn: '2026-12-04',
  },
  {
    id: 'mla_lad_e_samarth_2025', doc_type: 'gr', topic: 'mla_mp_funds', department: PLAN,
    title: T(
      'Starting the "e-Samarth" computer system to carry out all steps of the MLA Local Development Programme and the Hill Area Development Programme online',
      'आमदार स्थानिक विकास कार्यक्रम आणि डोंगरी विकास कार्यक्रमांतर्गत सर्व प्रक्रिया ऑनलाईन पद्धतीने पार पाडण्यासाठी "ई-समर्थ" ही संगणक प्रणाली लागू करण्याबाबत',
      'आमदार स्थानिक विकास कार्यक्रम और डोंगरी विकास कार्यक्रम की पूरी प्रक्रिया ऑनलाइन करने के लिए "ई-समर्थ" कंप्यूटर प्रणाली लागू करने के बारे में',
    ),
    gr_no: 'स्थाविका-0825/प्र.क्र.113/का.1482', gr_date: '2025-09-30', unique_code: '202509301442194916',
    summary: T(
      'Recommending a work, administrative approval, execution and release of money under the MLA fund and the Hill Area (Dongri) programme are to be done online on the e-Samarth system. It started as a pilot in Pune district and was then to be used across the State. The GR also records the current amount of up to ₹ 5 crore per member per year.',
      'आमदार निधी आणि डोंगरी विकास कार्यक्रमातील काम सुचविणे, प्रशासकीय मान्यता, अंमलबजावणी आणि निधी वितरण ही सर्व प्रक्रिया "ई-समर्थ" प्रणालीवर ऑनलाईन करायची आहे. सुरुवात पुणे जिल्ह्यात प्रायोगिक तत्त्वावर झाली आणि त्यानंतर संपूर्ण राज्यात लागू करण्याचे ठरले. प्रति सदस्य वार्षिक ₹ 5 कोटीपर्यंत निधी असल्याचेही या शासन निर्णयात नमूद आहे.',
      'विधायक निधि और डोंगरी विकास कार्यक्रम में काम सुझाना, प्रशासकीय मान्यता, अमल और निधि वितरण की पूरी प्रक्रिया "ई-समर्थ" प्रणाली पर ऑनलाइन करनी है. शुरुआत पुणे जिले में प्रायोगिक तौर पर हुई और उसके बाद पूरे राज्य में लागू करना तय हुआ. प्रति सदस्य सालाना ₹ 5 करोड़ तक निधि होने का उल्लेख भी इस शासन निर्णय में है.',
    ),
    url: 'https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/Marathi/202509301442194916.pdf',
    verifiedFrom: 'PDF opened on gr.maharashtra.gov.in and the same PDF on the Planning Department site (plan.maharashtra.gov.in)',
    checkedOn: '2026-12-04',
  },
  {
    id: 'mla_lad_cabinet_subcommittee_2026', doc_type: 'gr', topic: 'mla_mp_funds', department: PLAN,
    title: T(
      'Cabinet sub-committee to take the final decision on guidelines so that works under the MLA Local Development Programme are done faster',
      'आमदार स्थानिक विकास कार्यक्रमांतर्गत गतिमान पद्धतीने कामे होण्याकरिता मार्गदर्शक तत्त्वांबाबत अंतिम निर्णय घेण्यासाठी मंत्रिमंडळ उपसमिती गठीत करणेबाबत',
      'आमदार स्थानिक विकास कार्यक्रम के काम तेज गति से हों, इसके लिए मार्गदर्शक तत्वों पर अंतिम निर्णय लेने हेतु मंत्रिमंडल उपसमिति गठित करने के बारे में',
    ),
    gr_no: 'स्थाविका-0425/प्र.क्र.42/ई-1582003/का.1482', gr_date: '2026-04-20', unique_code: '202604201700498416',
    summary: T(
      'Sets up a Cabinet sub-committee, chaired by the Chief Minister (Finance and Planning), to decide on changes to the MLA fund guidelines and on adding new kinds of works. This GR does not itself change any rule or amount. It tells an office that a revision of the 2016 guidelines is under way.',
      'आमदार निधीच्या मार्गदर्शक तत्त्वांत सुधारणा करणे आणि नवीन बाबींचा समावेश करणे यावर निर्णय घेण्यासाठी मुख्यमंत्री (वित्त व नियोजन) यांच्या अध्यक्षतेखाली मंत्रिमंडळ उपसमिती नेमली आहे. या शासन निर्णयाने कोणताही नियम किंवा रक्कम बदललेली नाही. 2016 च्या मार्गदर्शक सूचनांची फेररचना सुरू आहे, हे कार्यालयाने लक्षात ठेवावे.',
      'विधायक निधि के मार्गदर्शक तत्वों में सुधार और नए कामों को शामिल करने पर निर्णय के लिए मुख्यमंत्री (वित्त व नियोजन) की अध्यक्षता में मंत्रिमंडल उपसमिति बनाई गई है. इस शासन निर्णय ने खुद कोई नियम या राशि नहीं बदली. 2016 की मार्गदर्शक सूचनाओं का पुनरीक्षण चल रहा है, यह कार्यालय ध्यान में रखे.',
    ),
    url: 'https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/Marathi/202604201700498416.pdf',
    verifiedFrom: 'PDF opened on gr.maharashtra.gov.in and the same PDF on the Planning Department site (plan.maharashtra.gov.in)',
    checkedOn: '2026-12-04',
  },
  {
    id: 'mplads_guidelines_2023', doc_type: 'scheme_guideline', topic: 'mla_mp_funds',
    department: T(
      'Ministry of Statistics and Programme Implementation, Government of India',
      'सांख्यिकी व कार्यक्रम अंमलबजावणी मंत्रालय, भारत सरकार',
      'सांख्यिकी और कार्यक्रम कार्यान्वयन मंत्रालय, भारत सरकार',
    ),
    title: T(
      'Members of Parliament Local Area Development Scheme (MPLADS) Guidelines, 2023',
      'खासदार स्थानिक क्षेत्र विकास योजना (MPLADS) - मार्गदर्शक सूचना, 2023',
      'सांसद स्थानीय क्षेत्र विकास योजना (MPLADS) - दिशानिर्देश, 2023',
    ),
    gr_date: '2023-04-01',
    summary: T(
      'The rule book for the MP fund, in force from 1 April 2023. Each MP may recommend works up to ₹ 5 crore a year on the e-SAKSHI portal. The district authority (Collector) sanctions or rejects within 45 days. A work should normally cost at least ₹ 2.5 lakh. Each year at least 15% of the amount is to be recommended for Scheduled Caste areas and 7.5% for Scheduled Tribe areas.',
      'खासदार निधीची नियमावली, 1 एप्रिल 2023 पासून लागू. प्रत्येक खासदार दरवर्षी ₹ 5 कोटीपर्यंतची कामे ई-साक्षी (e-SAKSHI) पोर्टलवर सुचवू शकतात. जिल्हा प्राधिकारी (जिल्हाधिकारी) 45 दिवसांत मंजुरी किंवा नकार कळवतात. काम साधारणपणे किमान ₹ 2.5 लाखाचे असावे. दरवर्षी किमान 15% रकमेची कामे अनुसूचित जातींच्या वस्तीसाठी आणि 7.5% रकमेची कामे अनुसूचित जमातींच्या क्षेत्रासाठी सुचवायची आहेत.',
      'सांसद निधि की नियमावली, 1 अप्रैल 2023 से लागू. हर सांसद साल में ₹ 5 करोड़ तक के काम ई-साक्षी (e-SAKSHI) पोर्टल पर सुझा सकते हैं. जिला प्राधिकारी (जिलाधिकारी) 45 दिनों में मंजूरी या अस्वीकृति देते हैं. काम सामान्यतः कम से कम ₹ 2.5 लाख का हो. हर साल कम से कम 15% राशि के काम अनुसूचित जाति क्षेत्रों के लिए और 7.5% राशि के काम अनुसूचित जनजाति क्षेत्रों के लिए सुझाने हैं.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s323af4b45f1e166141a790d1a3126e77a/uploads/2026/04/20260424927593571.pdf',
    verifiedFrom: 'Guidelines PDF opened from the Maharashtra Planning Department site (plan.maharashtra.gov.in); ₹ 5 crore entitlement and e-SAKSHI fund flow also confirmed in PIB releases of 11 August 2025 and 6 March 2026',
    checkedOn: '2026-12-04',
  },
];
