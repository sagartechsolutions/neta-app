// Certificates people come to the office for: caste and validity, non-creamy layer, EWS, Kunbi / Maratha, SEBC.
// Every entry was checked against the source named in `verifiedFrom`.
import { T, type LibGr } from '../types';

const GAD = T('General Administration Department', 'सामान्य प्रशासन विभाग', 'सामान्य प्रशासन विभाग');

export const GRS_WELFARE_CERTIFICATES: LibGr[] = [
  {
    id: 'caste_certificate_act_2000',
    doc_type: 'act_rule',
    topic: 'revenue_certificates',
    department: T('Social Justice and Special Assistance Department', 'सामाजिक न्याय व विशेष सहाय्य विभाग', 'सामाजिक न्याय और विशेष सहायता विभाग'),
    title: T(
      'Caste Certificate Act, 2000 (issue and verification of caste certificates for SC, ST, VJ/DT, NT, OBC and SBC) and the Rules of 2012',
      'जात प्रमाणपत्र अधिनियम, 2000 (अनुसूचित जाती, जमाती, विमुक्त जाती, भटक्या जमाती, इतर मागासवर्ग व विशेष मागास प्रवर्ग यांच्या जात प्रमाणपत्रांचे वितरण व पडताळणी) आणि नियम, 2012',
      'जाति प्रमाणपत्र अधिनियम, 2000 (अनुसूचित जाति, जनजाति, विमुक्त जाति, घुमंतू जनजाति, अन्य पिछड़ा वर्ग और विशेष पिछड़ा प्रवर्ग के जाति प्रमाणपत्र जारी करना और सत्यापन) और नियम, 2012',
    ),
    gr_no: 'Maharashtra Act No. XXIII of 2001',
    summary: T(
      'Only the notified Competent Authority can issue a caste certificate. It becomes fully valid only after the Caste Certificate Scrutiny Committee verifies it and gives a validity certificate. Getting benefits on a false certificate can bring 6 months to 2 years of rigorous imprisonment, a fine, or both, and the benefits, admission, job or local-body seat are taken back. Applications to the district verification committees are made online on the BARTI portal (ccvis.barti.in).',
      'जात प्रमाणपत्र फक्त अधिसूचित सक्षम प्राधिकारीच देऊ शकतात. जात प्रमाणपत्र पडताळणी समितीने तपासून वैधता प्रमाणपत्र दिल्यानंतरच ते पूर्णपणे वैध ठरते. खोट्या प्रमाणपत्रावर लाभ घेतल्यास 6 महिने ते 2 वर्षे सश्रम कारावास, दंड किंवा दोन्ही शिक्षा होऊ शकतात, आणि लाभ, प्रवेश, नोकरी किंवा स्थानिक स्वराज्य संस्थेतील पद रद्द होते. जिल्हा जात प्रमाणपत्र पडताळणी समित्यांकडे अर्ज बार्टीच्या पोर्टलवर (ccvis.barti.in) ऑनलाइन करावा लागतो.',
      'जाति प्रमाणपत्र केवल अधिसूचित सक्षम प्राधिकारी ही दे सकते हैं. जाति प्रमाणपत्र जांच समिति के सत्यापन और वैधता प्रमाणपत्र के बाद ही यह पूरी तरह वैध होता है. झूठे प्रमाणपत्र पर लाभ लेने पर 6 महीने से 2 वर्ष तक सश्रम कारावास, जुर्माना या दोनों हो सकते हैं, और लाभ, प्रवेश, नौकरी या स्थानीय निकाय का पद रद्द होता है. जिला सत्यापन समितियों में आवेदन बार्टी के पोर्टल (ccvis.barti.in) पर ऑनलाइन होता है.',
    ),
    url: 'https://indiacode.nic.in/bitstream/123456789/19293/3/the_maharashtra_scheduled_castes.pdf',
    verifiedFrom:
      'Act text (as on 20 August 2024) opened on indiacode.nic.in; sections 4, 6, 7, 10 and 11 read there. BARTI page barti.in/department/cast-certificate-verification opened (36 district committees, 2012 Rules, online applications since 1 August 2020, Rule 18(5): decision in 3 months, extendable by 2). Amendment Bill text opened on mls.org.in and prsindia.org. Court challenge to the amendment and the 10 August 2026 notification: Bar and Bench, 9 September 2026.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'Under the 2012 Rules the Scrutiny Committee should decide within 3 months, or 2 more months in special cases. An amendment Bill (L.A. Bill LXI of 2026) was passed by the Assembly on 9 July 2026 and the Council on 10 July 2026. It adds an appeal against Scrutiny Committee orders within 90 days, police FIRs for fake or false certificates, and fines of ₹ 20,000 to ₹ 50,000. It applies from the date the Government notifies. A petition filed in the High Court in September 2026 challenges this amendment and a Government notification of 10 August 2026, so ask the Scrutiny Committee whether the new rules are already in force.',
      '2012 च्या नियमांनुसार पडताळणी समितीने 3 महिन्यांत, आणि अपवादात्मक प्रकरणी आणखी 2 महिन्यांत निर्णय द्यावा. सुधारणा विधेयक (वि.स. विधेयक क्रमांक 61, 2026) विधानसभेने 9 जुलै 2026 रोजी व विधान परिषदेने 10 जुलै 2026 रोजी संमत केले. त्यात पडताळणी समितीच्या आदेशाविरुद्ध 90 दिवसांत अपील, बनावट किंवा खोट्या प्रमाणपत्रासाठी पोलिसांत गुन्हा नोंद, आणि ₹ 20,000 ते ₹ 50,000 दंडाची तरतूद आहे. शासन अधिसूचना काढेल त्या दिनांकापासून ते लागू होते. या सुधारणेला व दिनांक 10 ऑगस्ट 2026 च्या शासन अधिसूचनेला सप्टेंबर 2026 मध्ये उच्च न्यायालयात याचिकेद्वारे आव्हान दिले आहे. त्यामुळे नवीन तरतुदी लागू झाल्या आहेत का ते पडताळणी समितीकडे विचारावे.',
      '2012 के नियमों के अनुसार जांच समिति 3 महीने में, और विशेष मामलों में 2 महीने और में निर्णय दे. संशोधन विधेयक (वि.स. विधेयक क्रमांक 61, 2026) विधानसभा ने 9 जुलाई 2026 को और विधान परिषद ने 10 जुलाई 2026 को पारित किया. इसमें जांच समिति के आदेश के विरुद्ध 90 दिन में अपील, नकली या झूठे प्रमाणपत्र पर पुलिस में मामला दर्ज करना और ₹ 20,000 से ₹ 50,000 जुर्माने का प्रावधान है. सरकार की अधिसूचना की तारीख से यह लागू होता है. सितंबर 2026 में उच्च न्यायालय में याचिका दायर कर इस संशोधन और दिनांक 10 अगस्त 2026 की सरकारी अधिसूचना को चुनौती दी गई है. इसलिए नए प्रावधान लागू हुए हैं या नहीं, यह जांच समिति से पूछें.',
    ),
  },
  {
    id: 'non_creamy_layer_limit_2017',
    doc_type: 'gr',
    topic: 'revenue_certificates',
    department: T(
      'VJNT, OBC and SBC Welfare Department (now Other Backward Bahujan Welfare Department)',
      'विमुक्त जाती, भटक्या जमाती, इतर मागासवर्ग व विशेष मागास प्रवर्ग कल्याण विभाग (आताचा इतर मागास बहुजन कल्याण विभाग)',
      'विमुक्त जाति, घुमंतू जनजाति, अन्य पिछड़ा वर्ग और विशेष पिछड़ा प्रवर्ग कल्याण विभाग (अब अन्य पिछड़ा बहुजन कल्याण विभाग)',
    ),
    title: T(
      'Income limit for the creamy layer (non-creamy layer certificate) raised to ₹ 8 lakh a year',
      'उन्नत व प्रगत गटात (क्रिमीलेअर) मोडणाऱ्यांसाठी उत्पन्न मर्यादा वार्षिक ₹ 8 लाख करण्याबाबत',
      'क्रीमी लेयर (नॉन क्रीमी लेयर प्रमाणपत्र) की आय सीमा ₹ 8 लाख प्रति वर्ष करने के बारे में',
    ),
    gr_no: 'सीबीसी-10/2008/प्र.क्र.697/विजाभज-1',
    gr_date: '2017-12-16',
    unique_code: '201712161510425022',
    summary: T(
      'Raises the creamy-layer income limit for VJ, NT and SBC from ₹ 6 lakh to ₹ 8 lakh a year. For OBC it records the ₹ 8 lakh limit fixed by the Central Government order of 13 September 2017. A person whose family income was above ₹ 8 lakh in each of the last 3 years is in the creamy layer and does not get the reservation benefit. In force from 1 September 2017. This is the limit used for the non-creamy layer certificate.',
      'विमुक्त जाती, भटक्या जमाती व विशेष मागास प्रवर्गासाठी उन्नत व प्रगत गटाची (क्रिमीलेअर) उत्पन्न मर्यादा वार्षिक ₹ 6 लाखांवरून ₹ 8 लाख केली. इतर मागासवर्गासाठी केंद्र शासनाच्या दिनांक 13 सप्टेंबर 2017 च्या आदेशाने ठरलेली ₹ 8 लाख मर्यादा नमूद केली आहे. मागील सलग 3 वर्षे कुटुंबाचे वार्षिक उत्पन्न ₹ 8 लाखांपेक्षा जास्त असल्यास ती व्यक्ती उन्नत व प्रगत गटात मोडते आणि तिला आरक्षणाचा लाभ मिळत नाही. 1 सप्टेंबर 2017 पासून लागू. नॉन क्रिमीलेअर प्रमाणपत्रासाठी हीच मर्यादा पाहिली जाते.',
      'विमुक्त जाति, घुमंतू जनजाति और विशेष पिछड़ा प्रवर्ग के लिए क्रीमी लेयर की आय सीमा ₹ 6 लाख से बढ़ाकर ₹ 8 लाख प्रति वर्ष की गई. अन्य पिछड़ा वर्ग के लिए केंद्र सरकार के दिनांक 13 सितंबर 2017 के आदेश से तय ₹ 8 लाख सीमा दर्ज की गई है. पिछले लगातार 3 वर्ष परिवार की वार्षिक आय ₹ 8 लाख से अधिक हो तो वह व्यक्ति क्रीमी लेयर में आता है और उसे आरक्षण का लाभ नहीं मिलता. 1 सितंबर 2017 से लागू. नॉन क्रीमी लेयर प्रमाणपत्र के लिए यही सीमा देखी जाती है.',
    ),
    url: 'https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/Marathi/201712161510425022.pdf',
    verifiedFrom:
      'GR PDF opened on gr.maharashtra.gov.in (number, date, ₹ 6 lakh raised to ₹ 8 lakh for VJ, NT and SBC, Central ₹ 8 lakh for OBC, from 1 September 2017). Still ₹ 8 lakh as of May 2026 per The Hitavada report on the Cabinet sub-committee recommendation.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'In May 2026 a State Cabinet sub-committee on OBCs recommended raising the limit to ₹ 15 lakh. As last reported this was only a recommendation. Check for a newer GR before quoting the limit.',
      'मे 2026 मध्ये इतर मागासवर्गांविषयीच्या मंत्रिमंडळ उपसमितीने ही मर्यादा ₹ 15 लाख करण्याची शिफारस केली. उपलब्ध माहितीनुसार ती फक्त शिफारस आहे. मर्यादा सांगण्यापूर्वी नवीन शासन निर्णय आला आहे का ते तपासावे.',
      'मई 2026 में अन्य पिछड़ा वर्ग पर मंत्रिमंडल उपसमिति ने यह सीमा ₹ 15 लाख करने की सिफारिश की. उपलब्ध जानकारी के अनुसार यह केवल सिफारिश है. सीमा बताने से पहले नया शासन निर्णय आया है या नहीं, जांच लें.',
    ),
  },
  {
    id: 'ews_reservation_gr_2019',
    doc_type: 'gr',
    topic: 'revenue_certificates',
    department: GAD,
    title: T(
      '10% reservation for Economically Weaker Sections (EWS) in education and government posts, and the EWS certificate',
      'आर्थिकदृष्ट्या दुर्बल घटकांसाठी (EWS) शैक्षणिक संस्थांतील प्रवेश व शासकीय सेवेतील नियुक्त्यांमध्ये 10 टक्के आरक्षण',
      'आर्थिक रूप से कमजोर वर्ग (EWS) के लिए शिक्षण संस्थानों में प्रवेश और सरकारी नौकरियों में 10 प्रतिशत आरक्षण',
    ),
    gr_no: 'राआधो-4019/प्र.क्र.31/16-अ',
    gr_date: '2019-02-12',
    unique_code: '201902121415021407',
    summary: T(
      'For people not covered by any other reservation (SC, ST, VJ, NT, SBC, OBC, SEBC). Family income from all sources must be below ₹ 8 lakh a year, and the family must have lived in Maharashtra on or before 13 October 1967. The Tahsildar issues the EWS certificate within 30 days. First appeal to an officer of Deputy Collector rank named by the Collector, then to the Collector.',
      'इतर कोणत्याही आरक्षणात (अनुसूचित जाती, जमाती, विमुक्त जाती, भटक्या जमाती, विशेष मागास प्रवर्ग, इतर मागासवर्ग, एसईबीसी) न येणाऱ्यांसाठी. कुटुंबाचे सर्व मार्गांनी मिळणारे एकत्रित वार्षिक उत्पन्न ₹ 8 लाखांच्या आत असावे, आणि कुटुंब 13 ऑक्टोबर 1967 रोजी किंवा त्यापूर्वीपासून महाराष्ट्राचे रहिवासी असावे. तहसीलदार 30 दिवसांत पात्रता प्रमाणपत्र देतात. प्रथम अपील जिल्हाधिकाऱ्यांनी नेमलेल्या उपजिल्हाधिकारी दर्जाच्या अधिकाऱ्याकडे, नंतर जिल्हाधिकाऱ्यांकडे.',
      'जो किसी अन्य आरक्षण (अनुसूचित जाति, जनजाति, विमुक्त जाति, घुमंतू जनजाति, विशेष पिछड़ा प्रवर्ग, अन्य पिछड़ा वर्ग, एसईबीसी) में नहीं आते, उनके लिए. परिवार की सभी स्रोतों से कुल वार्षिक आय ₹ 8 लाख से कम हो, और परिवार 13 अक्टूबर 1967 को या उससे पहले से महाराष्ट्र का निवासी हो. तहसीलदार 30 दिन में पात्रता प्रमाणपत्र देते हैं. पहली अपील जिलाधिकारी द्वारा नामित उपजिलाधिकारी स्तर के अधिकारी के पास, फिर जिलाधिकारी के पास.',
    ),
    url: 'https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/Marathi/201902121415021407.pdf',
    verifiedFrom: 'GR PDF opened on gr.maharashtra.gov.in; number, date, ₹ 8 lakh limit, 13 October 1967 residence, Tahsildar as issuing authority, 30 days and the two appeals read there. Same GR also on mahatransco.in.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'kunbi_records_shinde_committee_gr_2023',
    doc_type: 'gr',
    topic: 'revenue_certificates',
    department: GAD,
    title: T(
      'Kunbi records found by the Justice Sandeep Shinde (retd.) Committee: issue of Kunbi, Maratha-Kunbi and Kunbi-Maratha caste certificates',
      'न्यायमूर्ती संदीप शिंदे (निवृत्त) समितीला आढळलेल्या कुणबी नोंदी: कुणबी, मराठा-कुणबी, कुणबी-मराठा जात प्रमाणपत्रे देण्याबाबत कार्यवाही',
      'न्यायमूर्ति संदीप शिंदे (सेवानिवृत्त) समिति को मिले कुणबी रिकॉर्ड: कुणबी, मराठा-कुणबी, कुणबी-मराठा जाति प्रमाणपत्र देने के बारे में कार्यवाही',
    ),
    gr_no: 'मआसं-2023/प्र.क्र.03/16-क',
    gr_date: '2023-10-31',
    unique_code: '202310311856594707',
    summary: T(
      'Accepts the report of the Shinde Committee on old Kunbi entries (revenue, school, police, jail, excise, registration and land records of the Nizam period). The Competent Authority is to start issuing Kunbi caste certificates to persons whose old entries were found. A GR of 3 November 2023 (code 202311032231049607) extended the Committee\'s work to the whole State.',
      'जुन्या कुणबी नोंदींबाबत (निजामकालीन महसूल, शाळा, पोलीस, कारागृह, उत्पादन शुल्क, दस्त नोंदणी व जमिनीच्या नोंदी) शिंदे समितीचा अहवाल स्वीकारला आहे. ज्यांच्या जुन्या नोंदी सापडल्या त्यांना सक्षम प्राधिकाऱ्यांनी कुणबी जात प्रमाणपत्र देण्याची कार्यवाही सुरू करावी. दिनांक 3 नोव्हेंबर 2023 च्या शासन निर्णयाने (सांकेतांक 202311032231049607) समितीचे कार्यक्षेत्र संपूर्ण राज्यात वाढवले.',
      'पुराने कुणबी रिकॉर्ड (निजाम काल के राजस्व, स्कूल, पुलिस, जेल, आबकारी, दस्तावेज पंजीकरण और जमीन के रिकॉर्ड) पर शिंदे समिति की रिपोर्ट स्वीकार की गई है. जिनके पुराने रिकॉर्ड मिले, उन्हें सक्षम प्राधिकारी कुणबी जाति प्रमाणपत्र देने की कार्यवाही शुरू करें. दिनांक 3 नवंबर 2023 के शासन निर्णय (संकेतांक 202311032231049607) से समिति का कार्यक्षेत्र पूरे राज्य में बढ़ाया गया.',
    ),
    url: 'https://www.mahapolice.gov.in/uploads/742d70e95f7cd283648a2b92959be1da.pdf',
    verifiedFrom: 'Both GRs (31 October 2023 and 3 November 2023) opened in one PDF on mahapolice.gov.in; numbers, dates and codes read there (scanned copy, some letters unclear).',
    checkedOn: '2026-12-04',
  },
  {
    id: 'maratha_demands_kunbi_gr_2025',
    doc_type: 'gr',
    topic: 'revenue_certificates',
    department: GAD,
    title: T(
      'Action on the demands of the Maratha community (Kunbi records, caste validity in 90 days)',
      'मराठा समाजाच्या मागण्यांबाबत करावयाची कार्यवाही',
      'मराठा समाज की मांगों के बारे में की जाने वाली कार्यवाही',
    ),
    gr_no: 'बीसीसी-1125/प्र.क्र.74/आरक्षण-5',
    gr_date: '2025-09-02',
    unique_code: '202509031125178507',
    summary: T(
      'The 58 lakh Kunbi records found so far are to be put up on Gram Panchayat notice boards, under the Collector. Caste certificate verification is to be finished within 90 days of the application. The Justice Shinde Committee was extended up to 31 December 2025. On the same day the Social Justice Department issued a separate GR on the Hyderabad Gazetteer for Marathwada. Under it a village committee (Talathi, Gram Panchayat officer and Assistant Agriculture Officer) checks old land records. A person without land records can give an affidavit that the family lived in the area before 13 October 1967.',
      'आतापर्यंत सापडलेल्या 58 लाख कुणबी नोंदी जिल्हाधिकाऱ्यांच्या जबाबदारीवर ग्रामपंचायतीच्या सूचना फलकावर लावाव्यात. जात प्रमाणपत्र पडताळणी अर्ज केल्यापासून 90 दिवसांत पूर्ण करावी. न्यायमूर्ती शिंदे समितीला 31 डिसेंबर 2025 पर्यंत मुदतवाढ दिली. त्याच दिवशी सामाजिक न्याय विभागाने मराठवाड्यासाठी हैदराबाद गॅझेटियरबाबत स्वतंत्र शासन निर्णय काढला. त्यानुसार तलाठी, ग्रामपंचायत अधिकारी व सहायक कृषी अधिकारी यांची ग्रामस्तरीय समिती जमिनीच्या जुन्या नोंदी तपासते. जमिनीच्या नोंदी नसल्यास 13 ऑक्टोबर 1967 पूर्वीपासून त्या भागात राहत असल्याचे प्रतिज्ञापत्र देता येते.',
      'अब तक मिले 58 लाख कुणबी रिकॉर्ड जिलाधिकारी की जिम्मेदारी पर ग्राम पंचायत के सूचना फलक पर लगाए जाएं. जाति प्रमाणपत्र सत्यापन आवेदन से 90 दिन में पूरा हो. न्यायमूर्ति शिंदे समिति को 31 दिसंबर 2025 तक बढ़ाया गया. उसी दिन सामाजिक न्याय विभाग ने मराठवाड़ा के लिए हैदराबाद गजेटियर पर अलग शासन निर्णय जारी किया. उसके अनुसार तलाठी, ग्राम पंचायत अधिकारी और सहायक कृषि अधिकारी की ग्राम स्तरीय समिति जमीन के पुराने रिकॉर्ड जांचती है. जमीन के रिकॉर्ड न हों तो 13 अक्टूबर 1967 से पहले से उस क्षेत्र में रहने का शपथपत्र दिया जा सकता है.',
    ),
    url: 'https://www.mahapolice.gov.in/uploads/882c14ec3b3206d41c8393d8d75d4344.pdf',
    verifiedFrom:
      'GAD GR of 2 September 2025 opened on mahapolice.gov.in (number, code, 58 lakh records, 90 days, Shinde Committee to 31.12.2025). The Hyderabad Gazetteer GR of the Social Justice Department was not opened (BARTI link redirects); its content (village committee, affidavit of residence before 13 October 1967) is from India TV News (2 September 2025) and Drishti IAS (4 September 2025), which agree. High Court status: Free Press Journal (7 October 2025) and Telangana Today. Later extensions of the Shinde Committee: PTI reports of 31 December 2025 (Devdiscourse, Newsdrum) and The Pioneer, 30 August 2026.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'On 7 October 2025 the Bombay High Court refused an interim stay on the Hyderabad Gazetteer GR and asked the State to reply. The petitions were still pending as last reported, so certificates issued under it depend on the final decision. The Shinde Committee was later extended to 30 June 2026 (GR of 31 December 2025), and news of August 2026 reports one more extension. Ask the Collector office for its current term.',
      'दिनांक 7 ऑक्टोबर 2025 रोजी मुंबई उच्च न्यायालयाने हैदराबाद गॅझेटियर शासन निर्णयाला अंतरिम स्थगिती देण्यास नकार दिला व शासनाला उत्तर देण्यास सांगितले. उपलब्ध माहितीनुसार याचिका प्रलंबित आहेत, त्यामुळे त्याखाली दिलेली प्रमाणपत्रे अंतिम निकालाच्या अधीन आहेत. शिंदे समितीला नंतर 30 जून 2026 पर्यंत मुदतवाढ मिळाली (दिनांक 31 डिसेंबर 2025 चा शासन निर्णय), आणि ऑगस्ट 2026 च्या बातम्यांनुसार पुन्हा मुदतवाढ दिली आहे. समितीची सध्याची मुदत जिल्हाधिकारी कार्यालयाकडून जाणून घ्यावी.',
      'दिनांक 7 अक्टूबर 2025 को बॉम्बे उच्च न्यायालय ने हैदराबाद गजेटियर शासन निर्णय पर अंतरिम रोक लगाने से इनकार किया और सरकार से जवाब मांगा. उपलब्ध जानकारी के अनुसार याचिकाएं लंबित हैं, इसलिए इसके तहत दिए गए प्रमाणपत्र अंतिम निर्णय के अधीन हैं. शिंदे समिति को बाद में 30 जून 2026 तक बढ़ाया गया (दिनांक 31 दिसंबर 2025 का शासन निर्णय), और अगस्त 2026 की खबरों के अनुसार फिर से बढ़ाया गया है. समिति की वर्तमान अवधि जिलाधिकारी कार्यालय से पूछें.',
    ),
  },
  {
    id: 'sebc_reservation_act_2024',
    doc_type: 'act_rule',
    topic: 'revenue_certificates',
    department: GAD,
    title: T(
      'Maharashtra State Reservation for Socially and Educationally Backward Classes (SEBC) Act, 2024',
      'महाराष्ट्र राज्य सामाजिक व शैक्षणिकदृष्ट्या मागास वर्गांकरिता (एसईबीसी) आरक्षण अधिनियम, 2024',
      'महाराष्ट्र राज्य सामाजिक और शैक्षणिक रूप से पिछड़े वर्गों (एसईबीसी) के लिए आरक्षण अधिनियम, 2024',
    ),
    gr_no: 'Maharashtra Act No. XVI of 2024',
    gr_date: '2024-02-26',
    summary: T(
      'Gives the Maratha community, as SEBC, 10% of seats in educational institutions and 10% of direct recruitment posts under the State (section 5). The creamy layer rule applies, so an SEBC certificate needs a non-creamy layer check. Jobs in local bodies are covered, but it gives no reservation of elected seats.',
      'मराठा समाजाला सामाजिक व शैक्षणिकदृष्ट्या मागास वर्ग म्हणून शैक्षणिक संस्थांतील 10 टक्के जागा आणि राज्याच्या सेवेतील सरळसेवा भरतीच्या 10 टक्के जागा राखीव (कलम 5). उन्नत व प्रगत गटाचे (क्रिमीलेअर) तत्त्व लागू आहे, त्यामुळे एसईबीसी प्रमाणपत्रासाठी नॉन क्रिमीलेअर तपासणी लागते. स्थानिक स्वराज्य संस्थांतील नोकऱ्यांना हे आरक्षण लागू आहे, पण निवडणुकीतील जागांसाठी नाही.',
      'मराठा समाज को सामाजिक और शैक्षणिक रूप से पिछड़ा वर्ग मानकर शिक्षण संस्थानों में 10 प्रतिशत सीटें और राज्य सेवा की सीधी भर्ती में 10 प्रतिशत पद आरक्षित (धारा 5). क्रीमी लेयर का सिद्धांत लागू है, इसलिए एसईबीसी प्रमाणपत्र के लिए नॉन क्रीमी लेयर जांच होती है. स्थानीय निकायों की नौकरियों पर यह आरक्षण लागू है, लेकिन चुनाव की सीटों पर नहीं.',
    ),
    url: 'https://www.sndt.ac.in/pdf/special-cell/admission/2024/sebc-reservation-act-2024.pdf',
    verifiedFrom:
      'Gazette text of the Act opened on the SNDT Women\'s University website (assent 26 February 2024; sections 1, 2, 4 and 5 read; local authority posts are within "public services and posts"). The India Code record could not be opened from here. Court status from SCC Online (order of 16 April 2024) and LiveLaw (10 November 2026).',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'Petitions against the Act are being heard by a Full Bench of the Bombay High Court (hearing continued in November 2026). By the order of 16 April 2024, admissions and recruitment under it are subject to the final decision. No stay was reported.',
      'या अधिनियमाविरुद्धच्या याचिकांची सुनावणी मुंबई उच्च न्यायालयाच्या पूर्णपीठासमोर सुरू आहे (नोव्हेंबर 2026 मध्येही सुनावणी सुरू). दिनांक 16 एप्रिल 2024 च्या आदेशानुसार त्याखालील प्रवेश व भरती अंतिम निकालाच्या अधीन आहेत. स्थगिती दिल्याचे वृत्त नाही.',
      'इस अधिनियम के विरुद्ध याचिकाओं की सुनवाई बॉम्बे उच्च न्यायालय की पूर्ण पीठ के सामने चल रही है (नवंबर 2026 में भी सुनवाई जारी). दिनांक 16 अप्रैल 2024 के आदेश के अनुसार इसके तहत प्रवेश और भर्ती अंतिम निर्णय के अधीन हैं. रोक लगाने की कोई खबर नहीं है.',
    ),
  },
];
