// GRs on the District Annual Plan, Gram Panchayat works and Finance Commission grants.
// Every entry was opened on an official site on the date in checkedOn.
import { T, type LibGr } from '../types';

const PLAN = T('Planning Department', 'नियोजन विभाग', 'नियोजन विभाग');
const RDD = T('Rural Development Department', 'ग्राम विकास विभाग', 'ग्राम विकास विभाग');

export const GRS_PLAN_RURAL: LibGr[] = [
  {
    id: 'dap_fund_allocation_2014', doc_type: 'gr', topic: 'district_plan', department: PLAN,
    title: T(
      'Allocation of funds within the District Annual Plan: innovative schemes, monitoring, and urgent works for heavy rain, flood, hailstorm and drought',
      'जिल्हा वार्षिक योजनेतील निधी वाटपाबाबत',
      'जिला वार्षिक योजना में निधि के बंटवारे के बारे में',
    ),
    gr_date: '2014-08-27', unique_code: '201408271504267716',
    summary: T(
      'Base GR on how the District Annual Plan money is divided. It keeps a share for innovative schemes (नाविन्यपूर्ण योजना), given administrative approval by the Collector with the consent of the District Planning Committee. It also lets the district spend a part of the plan on urgent works after heavy rain, flood, hailstorm or drought, with the Guardian Minister sanctioning and the DPC ratifying later.',
      'जिल्हा वार्षिक योजनेचा निधी कसा वाटायचा याबाबतचा मूळ शासन निर्णय. नाविन्यपूर्ण योजनांसाठी हिस्सा राखून ठेवला आहे. त्यांना जिल्हा नियोजन समितीच्या संमतीने जिल्हाधिकारी प्रशासकीय मान्यता देतात. अतिवृष्टी, पूर, गारपीट किंवा दुष्काळात तातडीच्या कामांसाठी योजनेतील काही निधी खर्च करण्याची मुभा आहे. पालकमंत्री मंजुरी देतात आणि नंतर जिल्हा नियोजन समिती कार्योत्तर मान्यता देते.',
      'जिला वार्षिक योजना की निधि कैसे बांटी जाए, इस पर मूल शासन निर्णय. नवोन्मेषी (नाविन्यपूर्ण) योजनाओं के लिए हिस्सा रखा गया है. इन्हें जिला नियोजन समिति की सहमति से जिलाधिकारी प्रशासकीय मान्यता देते हैं. भारी बारिश, बाढ़, ओलावृष्टि या सूखे में तत्काल कामों के लिए योजना की कुछ निधि खर्च करने की छूट है. पालक मंत्री मंजूरी देते हैं और बाद में जिला नियोजन समिति कार्योत्तर मान्यता देती है.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s323af4b45f1e166141a790d1a3126e77a/uploads/2025/08/202508121089278416.pdf',
    verifiedFrom: 'PDF opened from the Planning Department site (plan.maharashtra.gov.in file store); date, code and shares read from it. Current 2025-26 shares read from the Planning Department programme page.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'This GR said its terms apply up to 31 March 2019 unless extended. The Planning Department website gives the shares for 2025-26: 95% for ongoing schemes, 3.5% for innovative schemes, 0.5% for monitoring, evaluation and data entry, and 1% for district-level sustainable development goals. Out of the 95% for ongoing schemes, up to 5% may be used for heavy rain, flood or hailstorm and up to 5% for drought or water scarcity. From 2025-26 at least 25% of the general district plan is to go to sectors in the district development plan. Ask the District Planning Officer for the latest GR.',
      'या शासन निर्णयातील तरतुदी 31 मार्च 2019 पर्यंत (मुदतवाढ न दिल्यास) लागू होत्या. नियोजन विभागाच्या संकेतस्थळावर 2025-26 साठी हिस्से असे दिले आहेत: चालू योजनांसाठी 95%, नाविन्यपूर्ण योजनांसाठी 3.5%, सनियंत्रण, मूल्यमापन व डेटा एंट्रीसाठी 0.5% आणि जिल्हास्तरीय शाश्वत विकास ध्येयांसाठी 1%. चालू योजनांच्या 95% नियतव्ययापैकी आवश्यकतेनुसार 5% पर्यंत अतिवृष्टी, पूर, गारपीटीसाठी आणि 5% पर्यंत टंचाई परिस्थितीसाठी निधी वापरता येतो. 2025-26 पासून सर्वसाधारण जिल्हा योजनेपैकी किमान 25% निधी जिल्हा विकास आराखड्यातील क्षेत्रांसाठी द्यायचा आहे. नवीनतम शासन निर्णयासाठी जिल्हा नियोजन अधिकाऱ्यांकडे विचारणा करावी.',
      'इस शासन निर्णय की शर्तें 31 मार्च 2019 तक (अवधि न बढ़ाने पर) लागू थीं. नियोजन विभाग की वेबसाइट पर 2025-26 के हिस्से इस तरह दिए हैं: चालू योजनाओं के लिए 95%, नवोन्मेषी योजनाओं के लिए 3.5%, निगरानी, मूल्यांकन और डेटा एंट्री के लिए 0.5% और जिला स्तर के सतत विकास लक्ष्यों के लिए 1%. चालू योजनाओं के 95% परिव्यय में से जरूरत के अनुसार 5% तक भारी बारिश, बाढ़, ओलावृष्टि के लिए और 5% तक सूखे या पानी की कमी के लिए निधि उपयोग की जा सकती है. 2025-26 से सामान्य जिला योजना की कम से कम 25% निधि जिला विकास योजना के क्षेत्रों को देनी है. नवीनतम शासन निर्णय के लिए जिला नियोजन अधिकारी से पूछें.',
    ),
  },
  {
    id: 'rgsa_gp_building_2025', doc_type: 'gr', topic: 'rural_development', department: RDD,
    title: T(
      'Rashtriya Gram Swaraj Abhiyan: new Gram Panchayat buildings and Citizen Service Centre rooms sanctioned for 2025-26',
      'पुनर्रचित राष्ट्रीय ग्राम स्वराज अभियानांतर्गत सन 2025-26 मध्ये मंजूर नवीन ग्रामपंचायत इमारत व नागरी सुविधा केंद्र खोली बांधकामाबाबत',
      'पुनर्गठित राष्ट्रीय ग्राम स्वराज अभियान में 2025-26 के लिए मंजूर नए ग्राम पंचायत भवन और नागरिक सुविधा केंद्र कक्ष निर्माण के बारे में',
    ),
    gr_date: '2025-07-18', unique_code: '202507181651046520',
    summary: T(
      'Sanctions new office buildings for 500 Gram Panchayats in 2025-26, with ₹ 20 lakh for the building and ₹ 5 lakh for a Citizen Service Centre room in each. Meant for Gram Panchayats with more than 3,000 people (2011 census) that have no building or an unsafe one. Cost is shared 60% Centre and 40% State. The land must be the Gram Panchayat\'s own and free of dispute. The list of villages is in the annexure.',
      '2025-26 मध्ये 500 ग्रामपंचायतींना नवीन कार्यालय इमारत मंजूर. प्रत्येकी इमारतीसाठी ₹ 20 लाख आणि नागरी सुविधा केंद्र खोलीसाठी ₹ 5 लाख. 2011 च्या जनगणनेनुसार 3,000 पेक्षा जास्त लोकसंख्या असलेल्या आणि स्वतःची इमारत नसलेल्या किंवा धोकादायक इमारत असलेल्या ग्रामपंचायतींसाठी. खर्च केंद्र 60% व राज्य 40%. जागा ग्रामपंचायतीच्या मालकीची आणि वादमुक्त असावी. गावांची यादी परिशिष्टात आहे.',
      '2025-26 में 500 ग्राम पंचायतों को नया कार्यालय भवन मंजूर. हर एक में भवन के लिए ₹ 20 लाख और नागरिक सुविधा केंद्र कक्ष के लिए ₹ 5 लाख. 2011 की जनगणना के अनुसार 3,000 से अधिक आबादी वाली और अपना भवन न होने या जर्जर भवन वाली ग्राम पंचायतों के लिए. खर्च केंद्र 60% और राज्य 40%. जमीन ग्राम पंचायत की अपनी और विवाद रहित हो. गांवों की सूची परिशिष्ट में है.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s3e6c2dc3dee4a51dcec3a876aa2339a78/uploads/2025/07/202507282066857389.pdf',
    verifiedFrom: 'PDF opened from the Rural Development Department site file store; date, code, amounts and conditions read from it (GR number not legible in the copy, so left out)',
    checkedOn: '2026-12-04',
  },
  {
    id: 'fc16_rlb_operational_guidelines_2026', doc_type: 'scheme_guideline', topic: 'rural_development',
    department: T('Ministry of Panchayati Raj / Ministry of Finance, Government of India', 'पंचायती राज मंत्रालय / वित्त मंत्रालय, भारत सरकार', 'पंचायती राज मंत्रालय / वित्त मंत्रालय, भारत सरकार'),
    title: T(
      'Operational guidelines for grants to Rural Local Bodies recommended by the 16th Finance Commission (2026-27 to 2030-31)',
      'सोळाव्या वित्त आयोगाने शिफारस केलेल्या ग्रामीण स्थानिक स्वराज्य संस्थांच्या अनुदानासाठी कार्यान्वयन मार्गदर्शक सूचना (2026-27 ते 2030-31)',
      '16वें वित्त आयोग द्वारा अनुशंसित ग्रामीण स्थानीय निकायों के अनुदान के लिए परिचालन दिशानिर्देश (2026-27 से 2030-31)',
    ),
    summary: T(
      'The central rules for Finance Commission money to Gram Panchayats, Panchayat Samitis and Zilla Parishads for 2026-31. They replace the 15th Finance Commission guidelines that ran up to 2025-26. They cover how grants are released, the conditions a panchayat must meet, and how the money is to be used. Read them with the State GR that divides the money among Gram Panchayat, Panchayat Samiti and Zilla Parishad.',
      'ग्रामपंचायत, पंचायत समिती आणि जिल्हा परिषदेला 2026-31 या काळात मिळणाऱ्या वित्त आयोग निधीची केंद्राची नियमावली. 2025-26 पर्यंत लागू असलेल्या पंधराव्या वित्त आयोगाच्या सूचनांच्या जागी या आहेत. अनुदान कसे वितरित होईल, पंचायतींनी कोणत्या अटी पूर्ण करायच्या आणि निधी कसा वापरायचा हे यात आहे. ग्रामपंचायत, पंचायत समिती व जिल्हा परिषद यांच्यात निधी वाटपाच्या राज्य शासन निर्णयासोबत या वाचाव्यात.',
      'ग्राम पंचायत, पंचायत समिति और जिला परिषद को 2026-31 में मिलने वाली वित्त आयोग निधि की केंद्र की नियमावली. 2025-26 तक लागू 15वें वित्त आयोग के दिशानिर्देशों की जगह ये हैं. अनुदान कैसे जारी होगा, पंचायतों को कौन सी शर्तें पूरी करनी हैं और निधि कैसे उपयोग करनी है, यह इसमें है. ग्राम पंचायत, पंचायत समिति और जिला परिषद में निधि बंटवारे के राज्य शासन निर्णय के साथ इन्हें पढ़ें.',
    ),
    url: 'https://panchayat.gov.in/?p=18335',
    verifiedFrom: 'Document page opened on panchayat.gov.in (title, award period, published 2 July 2026); PIB release of 2 July 2026 on the national workshop confirms the 2026-31 period and that the guidelines were issued by the Department of Expenditure. PDF is a scan, contents not read.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'matoshree_gp_building_2018', doc_type: 'gr', topic: 'rural_development', department: RDD,
    title: T(
      'Balasaheb Thackeray Smruti Matoshree Gram Panchayat Building Scheme',
      'मा. बाळासाहेब ठाकरे स्मृती मातोश्री ग्रामपंचायत बांधणी योजना',
      'मा. बालासाहेब ठाकरे स्मृति मातोश्री ग्राम पंचायत भवन निर्माण योजना',
    ),
    gr_no: 'ग्रापंई-2017/प्र.क्र.246/बांधकाम-4', gr_date: '2018-01-23',
    summary: T(
      'State scheme to build an office for Gram Panchayats that have no separate building of their own. A Zilla Parishad scheme note gives the grant as ₹ 20 lakh where the population is up to 2,000 and ₹ 25 lakh above that, for a building of 77.99 sq m. The Government sanctions buildings village by village through separate GRs. Ask the Zilla Parishad for the current conditions and papers before promising a building.',
      'स्वतःच्या कार्यालयासाठी स्वतंत्र इमारत नसलेल्या ग्रामपंचायतींना इमारत बांधण्यासाठी राज्य योजना. जिल्हा परिषदेच्या योजना माहितीनुसार 2,000 पर्यंत लोकसंख्येसाठी ₹ 20 लाख आणि त्यापेक्षा जास्त लोकसंख्येसाठी ₹ 25 लाख अनुदान मिळते, इमारतीचे क्षेत्रफळ 77.99 चौ. मी. आहे. शासन स्वतंत्र शासन निर्णयांद्वारे गावनिहाय इमारतींना मंजुरी देते. इमारतीचे आश्वासन देण्यापूर्वी चालू अटी व आवश्यक कागदपत्रे जिल्हा परिषदेकडून जाणून घ्यावीत.',
      'जिन ग्राम पंचायतों के कार्यालय के लिए अपना अलग भवन नहीं है, उनके भवन निर्माण के लिए राज्य योजना. जिला परिषद की योजना जानकारी के अनुसार 2,000 तक आबादी पर ₹ 20 लाख और उससे अधिक आबादी पर ₹ 25 लाख अनुदान मिलता है, भवन का क्षेत्रफल 77.99 वर्ग मीटर है. शासन अलग शासन निर्णयों से गांववार भवनों को मंजूरी देता है. भवन का वादा करने से पहले मौजूदा शर्तें और जरूरी कागजात जिला परिषद से जान लें.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s387fc87983167155bc333219c2abf239f/uploads/2025/06/202506051893677590.pdf',
    verifiedFrom: 'Base GR number and date, the ₹ 20 lakh / ₹ 25 lakh grants by population and the building area read in a Zilla Parishad scheme note (district S3WaaS file store, linked). The same number and date were also seen cited in a Rural Development Department sanction GR of September 2025, whose PDF gave a server error when re-checked. Base GR copy itself not opened.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'Sanctions for each village come as separate Rural Development Department GRs. Later GRs may have changed the amounts or conditions of the 2018 scheme, so ask the Zilla Parishad for the latest GR before writing a proposal.',
      'प्रत्येक गावासाठी मंजुरी ग्राम विकास विभागाच्या स्वतंत्र शासन निर्णयांनी दिली जाते. 2018 च्या योजनेतील रक्कम किंवा अटी नंतरच्या शासन निर्णयांनी बदललेल्या असू शकतात, त्यामुळे प्रस्ताव पाठवण्यापूर्वी नवीनतम शासन निर्णय जिल्हा परिषदेकडून घ्यावा.',
      'हर गांव की मंजूरी ग्राम विकास विभाग के अलग शासन निर्णयों से दी जाती है. 2018 की योजना की राशि या शर्तें बाद के शासन निर्णयों से बदली हो सकती हैं, इसलिए प्रस्ताव भेजने से पहले नवीनतम शासन निर्णय जिला परिषद से लें.',
    ),
  },
  {
    id: 'fc15_tied_grant_release_2026', doc_type: 'gr', topic: 'rural_development', department: RDD,
    title: T(
      '15th Finance Commission: release of tied grants for 2022-23 to rural local bodies, with the sharing and use rules',
      'पंधराव्या वित्त आयोगांतर्गत सन 2022-23 च्या बंधित अनुदानाचे ग्रामीण स्थानिक स्वराज्य संस्थांना वितरण',
      '15वें वित्त आयोग के तहत 2022-23 के बंधित अनुदान का ग्रामीण स्थानीय निकायों को वितरण',
    ),
    gr_date: '2026-03-23', unique_code: '202603231215547520',
    summary: T(
      'Releases ₹ 224.65 crore of pending 15th Finance Commission tied grants to duly constituted rural local bodies. It restates the State rules: money is shared Zilla Parishad 10%, Panchayat Samiti 10%, Gram Panchayat 80%. Tied grants go about half to sanitation and open-defecation-free upkeep and half to drinking water, rainwater harvesting and water recycling. The Zilla Parishad must pass the money on within 3 working days, and about half must be spent by 30 April 2026 for the next instalment.',
      'पंधराव्या वित्त आयोगाचे प्रलंबित बंधित अनुदान ₹ 224.65 कोटी रीतसर स्थापन ग्रामीण स्थानिक स्वराज्य संस्थांना वितरित. राज्याचे नियम पुन्हा दिले आहेत: निधीचे वाटप जिल्हा परिषद 10%, पंचायत समिती 10%, ग्रामपंचायत 80%. बंधित अनुदानापैकी साधारण निम्मे स्वच्छता व हागणदारीमुक्त स्थिती टिकवण्यासाठी आणि निम्मे पिण्याचे पाणी, पावसाचे पाणी साठवण व पाण्याच्या पुनर्वापरासाठी. जिल्हा परिषदेने 3 कामकाजाच्या दिवसांत निधी पुढे द्यायचा आहे, आणि पुढील हप्त्यासाठी 30 एप्रिल 2026 पर्यंत साधारण निम्मा निधी खर्च व्हायला हवा.',
      '15वें वित्त आयोग का लंबित बंधित अनुदान ₹ 224.65 करोड़ विधिवत गठित ग्रामीण स्थानीय निकायों को जारी. राज्य के नियम दोहराए गए हैं: निधि का बंटवारा जिला परिषद 10%, पंचायत समिति 10%, ग्राम पंचायत 80%. बंधित अनुदान का लगभग आधा स्वच्छता और खुले में शौच मुक्त स्थिति बनाए रखने पर और आधा पेयजल, वर्षा जल संचयन और पानी के पुनर्चक्रण पर. जिला परिषद को 3 कार्य दिवसों में निधि आगे देनी है, और अगली किस्त के लिए 30 अप्रैल 2026 तक लगभग आधी निधि खर्च होनी चाहिए.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s3e6c2dc3dee4a51dcec3a876aa2339a78/uploads/2026/03/20260323346342686.pdf',
    verifiedFrom: 'GR PDF opened from the Rural Development Department site (listed there under important GRs, dated 23/03/2026); date, code, split and conditions read from it (GR number not clearly legible, left out).',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'It rests on the State GRs on 15th Finance Commission grants of 26 June 2020, 4 December 2020, 18 November 2022 and 6 April 2023. From 2026-27 the 16th Finance Commission guidelines apply; watch for the new State GR on sharing.',
      'हा शासन निर्णय पंधराव्या वित्त आयोगाबाबतच्या 26 जून 2020, 4 डिसेंबर 2020, 18 नोव्हेंबर 2022 आणि 6 एप्रिल 2023 च्या राज्य शासन निर्णयांवर आधारित आहे. 2026-27 पासून सोळाव्या वित्त आयोगाच्या सूचना लागू; वाटपाबाबतच्या नवीन राज्य शासन निर्णयाकडे लक्ष ठेवावे.',
      'यह शासन निर्णय 15वें वित्त आयोग पर 26 जून 2020, 4 दिसंबर 2020, 18 नवंबर 2022 और 6 अप्रैल 2023 के राज्य शासन निर्णयों पर आधारित है. 2026-27 से 16वें वित्त आयोग के दिशानिर्देश लागू; बंटवारे पर नए राज्य शासन निर्णय पर नजर रखें.',
    ),
  },
];
