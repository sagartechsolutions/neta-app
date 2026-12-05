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
      'This GR said its terms apply up to 31 March 2019 unless extended. The Planning Department website gives the shares for 2025-26: 95% for ongoing schemes, 3.5% for innovative schemes, 0.5% for monitoring, evaluation and data entry, and 1% for district-level sustainable development goals. Up to 5% may go to heavy rain, flood or hailstorm and 5% to drought. From 2025-26 at least 25% of the general district plan is to go to sectors in the district development plan. Ask the District Planning Officer for the latest GR.',
      'या शासन निर्णयातील तरतुदी 31 मार्च 2019 पर्यंत (मुदतवाढ न दिल्यास) लागू होत्या. नियोजन विभागाच्या संकेतस्थळावर 2025-26 साठी हिस्से असे दिले आहेत: चालू योजनांसाठी 95%, नाविन्यपूर्ण योजनांसाठी 3.5%, सनियंत्रण, मूल्यमापन व डेटा एंट्रीसाठी 0.5% आणि जिल्हास्तरीय शाश्वत विकास ध्येयांसाठी 1%. अतिवृष्टी, पूर, गारपीटीसाठी 5% आणि दुष्काळासाठी 5% पर्यंत निधी वापरता येतो. 2025-26 पासून सर्वसाधारण जिल्हा योजनेपैकी किमान 25% निधी जिल्हा विकास आराखड्यातील क्षेत्रांसाठी द्यायचा आहे. नवीनतम शासन निर्णयासाठी जिल्हा नियोजन अधिकाऱ्यांकडे विचारणा करावी.',
      'इस शासन निर्णय की शर्तें 31 मार्च 2019 तक (अवधि न बढ़ाने पर) लागू थीं. नियोजन विभाग की वेबसाइट पर 2025-26 के हिस्से इस तरह दिए हैं: चालू योजनाओं के लिए 95%, नवोन्मेषी योजनाओं के लिए 3.5%, निगरानी, मूल्यांकन और डेटा एंट्री के लिए 0.5% और जिला स्तर के सतत विकास लक्ष्यों के लिए 1%. भारी बारिश, बाढ़, ओलावृष्टि के लिए 5% और सूखे के लिए 5% तक निधि उपयोग की जा सकती है. 2025-26 से सामान्य जिला योजना की कम से कम 25% निधि जिला विकास योजना के क्षेत्रों को देनी है. नवीनतम शासन निर्णय के लिए जिला नियोजन अधिकारी से पूछें.',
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
];
