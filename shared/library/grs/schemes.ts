// GRs of State works schemes (hill areas, farm roads) known from Planning Department documents.
// Every entry was checked against an official page on the date in checkedOn.
import { T, type LibGr } from '../types';

const PLAN = T('Planning Department', 'नियोजन विभाग', 'नियोजन विभाग');
const RDD = T('Rural Development Department', 'ग्राम विकास विभाग', 'ग्राम विकास विभाग');

export const GRS_SCHEMES: LibGr[] = [
  {
    id: 'dongri_vikas_2024', doc_type: 'gr', topic: 'district_plan', department: PLAN,
    title: T(
      'Hill Area (Dongri) Development Programme: wider coverage of hill talukas and limit per work',
      'डोंगरी विभाग विकास कार्यक्रम: व्याप्ती वाढ व प्रति काम मर्यादा',
      'डोंगरी (पहाड़ी) क्षेत्र विकास कार्यक्रम: दायरा बढ़ाना और प्रति काम सीमा',
    ),
    gr_date: '2024-03-13',
    summary: T(
      'After a Cabinet sub-committee\'s report, this decision brought 77 full-group and 101 sub-group hill talukas in 28 districts under the Dongri programme, and set a limit of ₹ 25 lakh for each permitted work. Works are recommended by the district committee chaired by the Guardian Minister. The allocation is ₹ 2 crore for each full-group taluka and ₹ 1 crore for each sub-group taluka.',
      'मंत्रिमंडळ उपसमितीच्या शिफारशीनंतर या निर्णयाने 28 जिल्ह्यांतील 77 पूर्ण गट आणि 101 उपगट डोंगरी तालुके डोंगरी विकास कार्यक्रमात आले, आणि प्रत्येक अनुज्ञेय कामासाठी ₹ 25 लाखांची मर्यादा ठरली. कामांची शिफारस पालकमंत्र्यांच्या अध्यक्षतेखालील जिल्हास्तरीय समिती करते. पूर्ण गट तालुक्यासाठी ₹ 2 कोटी आणि उपगट तालुक्यासाठी ₹ 1 कोटी निधी अनुज्ञेय आहे.',
      'मंत्रिमंडल उपसमिति की सिफारिश के बाद इस निर्णय से 28 जिलों के 77 पूर्ण गट और 101 उपगट पहाड़ी तालुके डोंगरी विकास कार्यक्रम में आए, और हर अनुमत काम के लिए ₹ 25 लाख की सीमा तय हुई. कामों की सिफारिश पालक मंत्री की अध्यक्षता वाली जिला समिति करती है. पूर्ण गट तालुके के लिए ₹ 2 करोड़ और उपगट तालुके के लिए ₹ 1 करोड़ निधि अनुमत है.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s323af4b45f1e166141a790d1a3126e77a/uploads/2025/07/202507101352280654.pdf',
    verifiedFrom: 'Described with its date in two Planning Department documents (programme note PDF on plan.maharashtra.gov.in and the Department\'s programme web page); ₹ 2 crore / ₹ 1 crore also stated in the 30 September 2025 e-Samarth GR. GR copy itself not opened, so number left out.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'Earlier orders: GR of 1 November 2010 set up the Guardian Minister\'s committee. GR of 26 February 2021 (Donvika-2020/Pr.Kr.53/Ka.1481-A) raised the amount to ₹ 2 crore (full group) and ₹ 1 crore (sub group). GR of 22 December 2022 formed the Cabinet sub-committee. From 30 September 2025 the work process is moving to the e-Samarth online system.',
      'आधीचे आदेश: 1 नोव्हेंबर 2010 च्या शासन निर्णयाने पालकमंत्र्यांच्या अध्यक्षतेखाली समिती नेमली. 26 फेब्रुवारी 2021 च्या शासन निर्णयाने (डोंविका-2020/प्र.क्र.53/का.1481-अ) निधी पूर्ण गटासाठी ₹ 2 कोटी व उपगटासाठी ₹ 1 कोटी केला. 22 डिसेंबर 2022 च्या शासन निर्णयाने मंत्रिमंडळ उपसमिती नेमली. 30 सप्टेंबर 2025 पासून कामांची प्रक्रिया "ई-समर्थ" ऑनलाईन प्रणालीवर जात आहे.',
      'पहले के आदेश: 1 नवंबर 2010 के शासन निर्णय से पालक मंत्री की अध्यक्षता में समिति बनी. 26 फरवरी 2021 के शासन निर्णय (डोंविका-2020/प्र.क्र.53/का.1481-अ) से निधि पूर्ण गट के लिए ₹ 2 करोड़ और उपगट के लिए ₹ 1 करोड़ हुई. 22 दिसंबर 2022 के शासन निर्णय से मंत्रिमंडल उपसमिति बनी. 30 सितंबर 2025 से कामों की प्रक्रिया "ई-समर्थ" ऑनलाइन प्रणाली पर जा रही है.',
    ),
  },
  {
    id: 'matoshree_panand_raste_2021', doc_type: 'gr', topic: 'roads_works', department: PLAN,
    title: T(
      'Matoshree Gram Samruddhi Farm / Panand Roads Scheme',
      'मातोश्री ग्राम समृद्धी शेत/पाणंद रस्ते योजना',
      'मातोश्री ग्राम समृद्धि खेत/पाणंद सड़क योजना',
    ),
    gr_date: '2021-11-11',
    summary: T(
      'Scheme for farm and panand roads, done by joining MGNREGA (unskilled labour) with the State Employment Guarantee Scheme (skilled work and material). The labour-to-material ratio of 60:40 is kept. For each kilometre at least ₹ 3 lakh goes to unskilled labour and ₹ 2 lakh to skilled work under MGNREGA.',
      'शेत रस्ते व पाणंद रस्त्यांसाठी योजना. महात्मा गांधी राष्ट्रीय ग्रामीण रोजगार हमी योजना (अकुशल मजुरी) आणि राज्य रोजगार हमी योजना (कुशल काम व साहित्य) यांची सांगड घालून कामे होतात. अकुशल व कुशल खर्चाचे 60:40 प्रमाण राखले जाते. प्रति किलोमीटर किमान ₹ 3 लाख अकुशल मजुरीवर आणि ₹ 2 लाख कुशल कामावर मनरेगातून खर्च होतात.',
      'खेत सड़कों और पाणंद सड़कों के लिए योजना. मनरेगा (अकुशल मजदूरी) और राज्य रोजगार गारंटी योजना (कुशल काम और सामग्री) को जोड़कर काम होते हैं. अकुशल और कुशल खर्च का 60:40 अनुपात रखा जाता है. प्रति किलोमीटर कम से कम ₹ 3 लाख अकुशल मजदूरी पर और ₹ 2 लाख कुशल काम पर मनरेगा से खर्च होते हैं.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s323af4b45f1e166141a790d1a3126e77a/uploads/2025/07/2025071035435899.pdf',
    verifiedFrom: 'Described with dates in the Planning Department programme note (PDF on plan.maharashtra.gov.in) and in its Performance Budget 2025-26; GR copy itself not opened, so number left out. MGNREGA repeal from 1 July 2026 read in PIB release of 11 May 2026 (PRID 2259703).',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'A Government decision of 9 February 2024, on a State committee\'s advice, revised the cost limits for these roads (separate limits for roads with earthwork and stone pitching and for stone pitching only). From 1 July 2026 the central MGNREGA Act was repealed and replaced by the Viksit Bharat G RAM G Act, 2025 (PIB, 11 May 2026), so the MGNREGA part of this scheme may work differently now. Ask the Employment Guarantee Scheme officers for the current rules and limits before promising a road.',
      '9 फेब्रुवारी 2024 च्या शासन निर्णयाने राज्यस्तरीय समितीच्या शिफारशीनुसार या रस्त्यांच्या खर्चमर्यादा सुधारल्या (मातीकाम व खडीकरण असलेल्या रस्त्यांसाठी आणि केवळ खडीकरणासाठी वेगवेगळ्या मर्यादा). 1 जुलै 2026 पासून केंद्राचा मनरेगा कायदा रद्द होऊन त्याऐवजी विकसित भारत जी राम जी (VB-G RAM G) कायदा, 2025 लागू झाला आहे (पीआयबी, 11 मे 2026). त्यामुळे या योजनेतील मनरेगाचा भाग आता वेगळ्या पद्धतीने चालू शकतो. रस्त्याचे आश्वासन देण्यापूर्वी रोजगार हमी योजनेच्या अधिकाऱ्यांकडून चालू नियम व मर्यादा जाणून घ्याव्यात.',
      '9 फरवरी 2024 के शासन निर्णय से राज्य स्तरीय समिति की सिफारिश पर इन सड़कों की खर्च सीमाएं संशोधित हुईं (मिट्टी काम और पत्थर बिछाई वाली सड़कों और केवल पत्थर बिछाई के लिए अलग सीमाएं). 1 जुलाई 2026 से केंद्र का मनरेगा कानून रद्द होकर उसकी जगह विकसित भारत जी राम जी (VB-G RAM G) अधिनियम, 2025 लागू हुआ है (पीआईबी, 11 मई 2026). इसलिए इस योजना का मनरेगा वाला हिस्सा अब अलग तरीके से चल सकता है. सड़क का वादा करने से पहले रोजगार गारंटी योजना के अधिकारियों से मौजूदा नियम और सीमाएं जान लें.',
    ),
  },
  {
    id: 'tanda_samruddhi_2024', doc_type: 'gr', topic: 'minority_obc', department: RDD,
    title: T(
      'Sant Sevalal Maharaj Banjara / Labhana Tanda Samruddhi Yojana: basic amenities in tandas',
      'संत सेवालाल महाराज बंजारा/लभाणा तांडा समृद्धी योजना',
      'संत सेवालाल महाराज बंजारा/लभाणा तांडा समृद्धि योजना',
    ),
    gr_no: 'तांसुयो-2019/प्र.क्र.67/अस्था-5', gr_date: '2024-02-23',
    summary: T(
      'Rural Development Department scheme for basic amenities in Banjara and Labhana tandas, paid from budget head 2515 2753. The Government sanctions works tanda-wise; the Zilla Parishad carries them out, with its CEO as controlling officer. Money is released in parts (70%, then 30% after the utilisation certificate). A name board saying the work was done under this scheme must be put up at each site.',
      'बंजारा व लभाणा तांड्यांमध्ये मूलभूत सुविधा देण्यासाठी ग्राम विकास विभागाची योजना. खर्च लेखाशीर्ष 2515 2753 मधून होतो. शासन तांडानिहाय कामांना मंजुरी देते; कामे जिल्हा परिषद करते आणि मुख्य कार्यकारी अधिकारी नियंत्रण अधिकारी असतात. निधी टप्प्याने (आधी 70%, उपयोगिता प्रमाणपत्रानंतर 30%) मिळतो. काम या योजनेतून झाल्याचा नामफलक कामाच्या ठिकाणी ठळकपणे लावायचा आहे.',
      'बंजारा और लभाणा तांडों में बुनियादी सुविधाएं देने के लिए ग्राम विकास विभाग की योजना. खर्च लेखाशीर्ष 2515 2753 से होता है. शासन तांडावार कामों को मंजूरी देता है; काम जिला परिषद करती है और मुख्य कार्यकारी अधिकारी नियंत्रण अधिकारी होते हैं. निधि किस्तों में (पहले 70%, उपयोगिता प्रमाणपत्र के बाद 30%) मिलती है. काम इस योजना से हुआ, ऐसा नामफलक काम की जगह पर साफ दिखे ऐसा लगाना है.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s38a7c30f86cf0485f10ab51b351d9e6ba/uploads/2026/01/202601111214401581.pdf',
    verifiedFrom: 'Scheme GR number and date read as reference 1 in the Rural Development Department GR of 5 January 2026 (code 202601051116201720), opened on two district websites. The 2024 scheme GR itself was not opened.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'GR of 5 January 2026 (पुरक-2024/प्र.क्र.16/अस्था-5): ₹ 100 crore provided for 2025-26. Orders of 9 October 2024 sanctioned works in 1,348 tandas worth ₹ 139.35 crore. Each district keeps 2% of its sanction for administrative cost.',
      '5 जानेवारी 2026 चा शासन निर्णय (पुरक-2024/प्र.क्र.16/अस्था-5): 2025-26 साठी ₹ 100 कोटी तरतूद. 9 ऑक्टोबर 2024 च्या आदेशांनी 1,348 तांड्यांतील ₹ 139.35 कोटींच्या कामांना मंजुरी. प्रत्येक जिल्ह्याने मंजूर निधीच्या 2% प्रशासकीय खर्चासाठी राखून ठेवायचा.',
      '5 जनवरी 2026 का शासन निर्णय (पुरक-2024/प्र.क्र.16/अस्था-5): 2025-26 के लिए ₹ 100 करोड़ प्रावधान. 9 अक्टूबर 2024 के आदेशों से 1,348 तांडों में ₹ 139.35 करोड़ के कामों को मंजूरी. हर जिले को मंजूर निधि का 2% प्रशासकीय खर्च के लिए रखना है.',
    ),
  },
];
