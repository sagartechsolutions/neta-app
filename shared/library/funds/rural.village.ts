// Gram Panchayat office buildings and rural pilgrimage (yatra) places.
// Every fact here was read on the source named in sourceNote on 2026-12-04.
import { T, type FundScheme } from '../types';

export const RURAL_VILLAGE: FundScheme[] = [
  {
    id: 'matoshri_gp_bandhani',
    name: T(
      'Balasaheb Thackeray Smruti Matoshri Gram Panchayat Bandhani Yojana (Gram Panchayat office building)',
      'मा. बाळासाहेब ठाकरे स्मृती मातोश्री ग्रामपंचायत बांधणी योजना',
      'मा. बालासाहेब ठाकरे स्मृति मातोश्री ग्राम पंचायत बांधणी योजना (ग्राम पंचायत कार्यालय भवन)',
    ),
    short: T('Matoshri Gram Panchayat building scheme', 'मातोश्री ग्रामपंचायत बांधणी', 'मातोश्री ग्राम पंचायत भवन योजना'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T('Rural Development and Panchayat Raj Department, through the Zilla Parishad', 'ग्रामविकास आणि पंचायत राज विभाग, जिल्हा परिषदेमार्फत', 'ग्राम विकास और पंचायत राज विभाग, जिला परिषद के माध्यम से'),
    area: ['rural'],
    works: ['gp_office'],
    about: T(
      'State grant to build an office for a Gram Panchayat that has no separate building of its own. The scheme began with the Rural Development Department Government Resolution of 23 January 2018.',
      'स्वतःची स्वतंत्र कार्यालय इमारत नसलेल्या ग्रामपंचायतीला कार्यालय बांधण्यासाठी राज्य शासनाचे अनुदान. ही योजना ग्रामविकास विभागाच्या 23 जानेवारी 2018 च्या शासन निर्णयाने सुरू झाली.',
      'जिस ग्राम पंचायत के पास अपना अलग कार्यालय भवन नहीं है, उसे कार्यालय बनाने के लिए राज्य शासन का अनुदान। यह योजना ग्राम विकास विभाग के 23 जनवरी 2018 के शासन निर्णय से शुरू हुई।',
    ),
    notFor: T(
      'Not for a Gram Panchayat that already has its own separate office building.',
      'ज्या ग्रामपंचायतीकडे आधीच स्वतःची स्वतंत्र कार्यालय इमारत आहे, तिच्यासाठी नाही.',
      'जिस ग्राम पंचायत के पास पहले से अपना अलग कार्यालय भवन है, उसके लिए नहीं।',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Gram Panchayat by resolution, through the Panchayat Samiti to the Zilla Parishad (Gram Panchayat department)',
      'ग्रामपंचायत ठरावाने, पंचायत समितीमार्फत जिल्हा परिषदेकडे (ग्रामपंचायत विभाग)',
      'ग्राम पंचायत प्रस्ताव से, पंचायत समिति के माध्यम से जिला परिषद (ग्राम पंचायत विभाग) को',
    ),
    sanctionedBy: T(
      'As laid down in the scheme orders of the Rural Development Department. The Gram Panchayat department of the Zilla Parishad handles the proposals and can tell you the procedure in force.',
      'ग्रामविकास विभागाच्या योजनेच्या आदेशांनुसार. प्रस्ताव जिल्हा परिषदेच्या ग्रामपंचायत विभागामार्फत जातात. सध्याची कार्यपद्धती तेथून समजून घ्या.',
      'ग्राम विकास विभाग की योजना के आदेशों के अनुसार। प्रस्ताव जिला परिषद के ग्राम पंचायत विभाग के माध्यम से जाते हैं। अभी की प्रक्रिया वहीं से समझ लें।',
    ),
    limit: T(
      'Gram Panchayat with a population up to 2,000: ₹ 20 lakh. Population above 2,000: ₹ 25 lakh. More money can be added from other State or Central schemes, the District Village Development Fund and the MLA or MP local development funds.',
      '2,000 पर्यंत लोकसंख्येची ग्रामपंचायत: ₹ 20 लाख. 2,000 पेक्षा जास्त लोकसंख्या: ₹ 25 लाख. जादा निधी इतर राज्य किंवा केंद्र योजना, जिल्हा ग्रामविकास निधी आणि आमदार / खासदार स्थानिक विकास निधीतून जोडता येतो.',
      '2,000 तक आबादी की ग्राम पंचायत: ₹ 20 लाख। 2,000 से अधिक आबादी: ₹ 25 लाख। अतिरिक्त पैसा अन्य राज्य या केंद्र योजनाओं, जिला ग्राम विकास निधि और विधायक / सांसद स्थानीय विकास निधि से जोड़ा जा सकता है।',
    ),
    steps: [
      T(
        'Pass a Gram Panchayat resolution that the Panchayat has no office building of its own and asks for one under this scheme.',
        'ग्रामपंचायतीकडे स्वतःची कार्यालय इमारत नाही आणि या योजनेतून इमारत हवी आहे, असा ग्रामपंचायतीचा ठराव करा.',
        'ग्राम पंचायत का प्रस्ताव पारित करें कि पंचायत के पास अपना कार्यालय भवन नहीं है और इस योजना से भवन चाहिए।',
      ),
      T(
        'Keep the site ready in the name of the Gram Panchayat and get the plan and estimate prepared.',
        'ग्रामपंचायतीच्या नावावरील जागा तयार ठेवा आणि आराखडा व अंदाजपत्रक तयार करून घ्या.',
        'ग्राम पंचायत के नाम की जगह तैयार रखें और नक्शा व प्राक्कलन बनवाएँ।',
      ),
      T(
        'Send the proposal through the Block Development Officer to the Gram Panchayat department of the Zilla Parishad.',
        'प्रस्ताव गट विकास अधिकाऱ्यांमार्फत जिल्हा परिषदेच्या ग्रामपंचायत विभागाकडे पाठवा.',
        'प्रस्ताव खंड विकास अधिकारी के माध्यम से जिला परिषद के ग्राम पंचायत विभाग को भेजें।',
      ),
      T(
        'After sanction, the work goes through technical sanction, tender and work order, and the building is handed over to the Gram Panchayat.',
        'मंजुरीनंतर तांत्रिक मान्यता, निविदा व कार्यारंभ आदेश होऊन काम केले जाते आणि इमारत ग्रामपंचायतीच्या ताब्यात दिली जाते.',
        'मंजूरी के बाद तकनीकी स्वीकृति, निविदा और कार्यारंभ आदेश होकर काम होता है और भवन ग्राम पंचायत को सौंपा जाता है।',
      ),
    ],
    papers: [
      T('Gram Panchayat resolution', 'ग्रामपंचायतीचा ठराव', 'ग्राम पंचायत का प्रस्ताव'),
      T('Certificate that the Gram Panchayat has no office building of its own', 'ग्रामपंचायतीकडे स्वतःची कार्यालय इमारत नसल्याचा दाखला', 'ग्राम पंचायत के पास अपना कार्यालय भवन न होने का प्रमाणपत्र'),
      T('Proof that the site is in the name of the Gram Panchayat (property extract or 7/12)', 'जागा ग्रामपंचायतीच्या नावे असल्याचा पुरावा (मिळकत उतारा किंवा 7/12)', 'जगह ग्राम पंचायत के नाम होने का प्रमाण (संपत्ति उतारा या 7/12)'),
      T('Population of the Gram Panchayat as per the census', 'जनगणनेनुसार ग्रामपंचायतीची लोकसंख्या', 'जनगणना के अनुसार ग्राम पंचायत की आबादी'),
      T('Plan and estimate', 'आराखडा व अंदाजपत्रक', 'नक्शा और प्राक्कलन'),
    ],
    sourceUrl: 'https://cdnbbsr.s3waas.gov.in/s387fc87983167155bc333219c2abf239f/uploads/2025/06/202506051893677590.pdf',
    sourceNote: 'Zilla Parishad Kolhapur (Gram Panchayat department) scheme note on the Matoshri Gram Panchayat Bandhani Yojana, citing the Rural Development Department GR of 23 January 2018 (₹ 20 lakh and ₹ 25 lakh, other funds that can be added); Lokmat Times report of 10 December 2023 (same amounts)',
    checkedOn: '2026-12-04',
  },
  {
    id: 'rgsa_gp_bhavan',
    name: T(
      'Rashtriya Gram Swaraj Abhiyan (revamped): Gram Panchayat office buildings with citizen service centre room, 2025-26 list',
      'पुनर्रचित राष्ट्रीय ग्राम स्वराज अभियान: नागरी सुविधा केंद्र खोलीसह ग्रामपंचायत कार्यालय इमारती, 2025-26 ची यादी',
      'पुनर्गठित राष्ट्रीय ग्राम स्वराज अभियान: नागरिक सुविधा केंद्र कक्ष सहित ग्राम पंचायत कार्यालय भवन, 2025-26 की सूची',
    ),
    short: T('RGSA Gram Panchayat building', 'राष्ट्रीय ग्राम स्वराज अभियान इमारत', 'आरजीएसए पंचायत भवन'),
    kind: 'central_scheme',
    scope: 'central',
    department: T(
      'Ministry of Panchayati Raj, Government of India. In Maharashtra, the Rural Development and Panchayat Raj Department through the Zilla Parishad',
      'पंचायती राज मंत्रालय, भारत सरकार. महाराष्ट्रात ग्रामविकास आणि पंचायत राज विभाग, जिल्हा परिषदेमार्फत',
      'पंचायती राज मंत्रालय, भारत सरकार। महाराष्ट्र में ग्राम विकास और पंचायत राज विभाग, जिला परिषद के माध्यम से',
    ),
    area: ['rural'],
    works: ['gp_office'],
    about: T(
      'Under the yearly action plan of the Rashtriya Gram Swaraj Abhiyan the Centre sanctioned new Gram Panchayat office buildings. For 2025-26, the State Government Resolution of 18 July 2025 sanctioned 500 buildings with a citizen service centre room, for Gram Panchayats with a population above 3,000 (Census 2011) that have no building or have a broken one. The Gram Panchayats are named in the list with the Resolution. The scheme period of the Abhiyan ended on 31 March 2026. The components announced for the new Pradhan Mantri Viksit Gram Swaraj Yojana (2026-27 to 2030-31) do not mention buildings, so this entry is mainly for the Gram Panchayats already on the 2025-26 list.',
      'राष्ट्रीय ग्राम स्वराज अभियानाच्या वार्षिक कृती आराखड्यात केंद्र शासनाने नवीन ग्रामपंचायत कार्यालय इमारती मंजूर केल्या. सन 2025-26 साठी राज्य शासनाच्या 18 जुलै 2025 च्या शासन निर्णयाने नागरी सुविधा केंद्र खोलीसह 500 इमारती मंजूर झाल्या. त्या 3,000 पेक्षा जास्त लोकसंख्येच्या (जनगणना 2011), स्वतःची इमारत नसलेल्या किंवा इमारत मोडकळीस आलेल्या ग्रामपंचायतींसाठी आहेत. ग्रामपंचायतींची नावे शासन निर्णयासोबतच्या यादीत आहेत. अभियानाचा योजना कालावधी 31 मार्च 2026 रोजी संपला. नवीन "प्रधानमंत्री विकसित ग्राम स्वराज योजने"च्या (2026-27 ते 2030-31) जाहीर घटकांमध्ये इमारतींचा उल्लेख नाही. त्यामुळे ही माहिती मुख्यतः 2025-26 च्या यादीतील ग्रामपंचायतींसाठी आहे.',
      'राष्ट्रीय ग्राम स्वराज अभियान की वार्षिक कार्य योजना में केंद्र ने नए ग्राम पंचायत कार्यालय भवन मंजूर किए। वर्ष 2025-26 के लिए राज्य शासन के 18 जुलाई 2025 के शासन निर्णय से नागरिक सुविधा केंद्र कक्ष सहित 500 भवन मंजूर हुए। ये 3,000 से अधिक आबादी (जनगणना 2011) वाली, बिना भवन या जर्जर भवन वाली ग्राम पंचायतों के लिए हैं। ग्राम पंचायतों के नाम शासन निर्णय के साथ की सूची में हैं। अभियान की योजना अवधि 31 मार्च 2026 को समाप्त हो गई। नई "प्रधानमंत्री विकसित ग्राम स्वराज योजना" (2026-27 से 2030-31) के घोषित घटकों में भवनों का उल्लेख नहीं है, इसलिए यह जानकारी मुख्य रूप से 2025-26 की सूची वाली ग्राम पंचायतों के लिए है।',
    ),
    notFor: T(
      'Only for the Gram Panchayats named in the sanctioned list. Do not promise a new building under this Abhiyan to a Gram Panchayat that is not on the list. The amount for the citizen service centre room cannot be spent unless that room is built.',
      'फक्त मंजूर यादीत नाव असलेल्या ग्रामपंचायतींसाठी. यादीत नसलेल्या ग्रामपंचायतीला या अभियानातून नवीन इमारतीचे आश्वासन देऊ नका. नागरी सुविधा केंद्राची खोली बांधल्याशिवाय त्यासाठीची रक्कम खर्च करता येत नाही.',
      'केवल मंजूर सूची में नाम वाली ग्राम पंचायतों के लिए। सूची में न होने वाली ग्राम पंचायत को इस अभियान से नए भवन का वादा न करें। नागरिक सुविधा केंद्र का कक्ष बनाए बिना उसकी राशि खर्च नहीं की जा सकती।',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'Proposals of eligible Gram Panchayats were called in 2024-25. The State put them in the 2025-26 action plan sent to the Ministry of Panchayati Raj.',
      'पात्र ग्रामपंचायतींचे प्रस्ताव 2024-25 मध्ये मागवण्यात आले. राज्य शासनाने ते पंचायती राज मंत्रालयाकडे पाठवलेल्या 2025-26 च्या कृती आराखड्यात घेतले.',
      'पात्र ग्राम पंचायतों के प्रस्ताव 2024-25 में मँगाए गए। राज्य शासन ने उन्हें पंचायती राज मंत्रालय को भेजी गई 2025-26 की कार्य योजना में लिया।',
    ),
    sanctionedBy: T(
      'The Central Empowered Committee of the Ministry of Panchayati Raj approved the 2025-26 plan. The Rural Development Department then issued the Government Resolution with the list of Gram Panchayats. For each building, the competent authority at the district level gives technical and administrative approval.',
      'पंचायती राज मंत्रालयाच्या केंद्रीय अधिकार प्राप्त समितीने 2025-26 च्या आराखड्याला मान्यता दिली. त्यानंतर ग्रामविकास विभागाने ग्रामपंचायतींच्या यादीसह शासन निर्णय काढला. प्रत्येक इमारतीला जिल्हास्तरावरील सक्षम प्राधिकारी तांत्रिक व प्रशासकीय मान्यता देतात.',
      'पंचायती राज मंत्रालय की केंद्रीय अधिकार प्राप्त समिति ने 2025-26 की योजना को मंजूरी दी। उसके बाद ग्राम विकास विभाग ने ग्राम पंचायतों की सूची के साथ शासन निर्णय जारी किया। हर भवन को जिला स्तर का सक्षम प्राधिकारी तकनीकी और प्रशासकीय स्वीकृति देता है।',
    ),
    limit: T(
      '₹ 25 lakh for a Gram Panchayat: ₹ 20 lakh for the office building and ₹ 5 lakh for the citizen service centre room. Centre and State share the cost 60:40.',
      'एका ग्रामपंचायतीसाठी ₹ 25 लाख: कार्यालय इमारतीसाठी ₹ 20 लाख आणि नागरी सुविधा केंद्र खोलीसाठी ₹ 5 लाख. खर्चात केंद्र व राज्याचा वाटा 60:40.',
      'एक ग्राम पंचायत के लिए ₹ 25 लाख: कार्यालय भवन के लिए ₹ 20 लाख और नागरिक सुविधा केंद्र कक्ष के लिए ₹ 5 लाख। खर्च में केंद्र और राज्य का हिस्सा 60:40।',
    ),
    steps: [
      T(
        'Check whether your Gram Panchayat is in the list with the Government Resolution of 18 July 2025.',
        '18 जुलै 2025 च्या शासन निर्णयासोबतच्या यादीत आपल्या ग्रामपंचायतीचे नाव आहे का ते तपासा.',
        'देखें कि 18 जुलाई 2025 के शासन निर्णय के साथ की सूची में आपकी ग्राम पंचायत का नाम है या नहीं।',
      ),
      T(
        'If it is, keep the site ready. It must belong to the Gram Panchayat and be free of any charge or dispute.',
        'नाव असल्यास जागा तयार ठेवा. जागा ग्रामपंचायतीच्या मालकीची, बोजाविरहित व वादविरहित असावी.',
        'नाम हो तो जगह तैयार रखें। जगह ग्राम पंचायत की हो और उस पर कोई बोझ या विवाद न हो।',
      ),
      T(
        'The building and the service centre room are built to the approved type plan, after technical and administrative approval at the district level and a work order.',
        'जिल्हास्तरावर तांत्रिक व प्रशासकीय मान्यता आणि कार्यारंभ आदेश मिळाल्यानंतर इमारत व सुविधा केंद्राची खोली मंजूर नमुना आराखड्यानुसार बांधली जाते.',
        'जिला स्तर पर तकनीकी और प्रशासकीय स्वीकृति तथा कार्यारंभ आदेश के बाद भवन और सुविधा केंद्र का कक्ष मंजूर नमूना नक्शे के अनुसार बनता है।',
      ),
      T(
        'When the work is finished, the Zilla Parishad certifies it and reports to the Director of Panchayat Raj, Pune.',
        'काम पूर्ण झाल्यावर जिल्हा परिषद तसे प्रमाणित करून संचालक, पंचायत राज, पुणे यांना अहवाल पाठवते.',
        'काम पूरा होने पर जिला परिषद उसे प्रमाणित कर निदेशक, पंचायत राज, पुणे को रिपोर्ट भेजती है।',
      ),
      T(
        'If your Gram Panchayat is not on the list, look at the other schemes for a Gram Panchayat office building, such as the Matoshri Gram Panchayat Bandhani Yojana.',
        'आपली ग्रामपंचायत यादीत नसल्यास ग्रामपंचायत कार्यालय इमारतीसाठी इतर योजना पाहा, उदा. मातोश्री ग्रामपंचायत बांधणी योजना.',
        'आपकी ग्राम पंचायत सूची में न हो तो ग्राम पंचायत कार्यालय भवन के लिए अन्य योजनाएँ देखें, जैसे मातोश्री ग्राम पंचायत बांधणी योजना।',
      ),
    ],
    papers: [
      T('Gram Panchayat resolution', 'ग्रामपंचायतीचा ठराव', 'ग्राम पंचायत का प्रस्ताव'),
      T('Proof that the site belongs to the Gram Panchayat and is free of any charge or dispute', 'जागा ग्रामपंचायतीच्या मालकीची व बोजाविरहित, वादविरहित असल्याचा पुरावा', 'जगह ग्राम पंचायत की होने और बोझ व विवाद से मुक्त होने का प्रमाण'),
      T('Plan and estimate as per the approved type plan', 'मंजूर नमुना आराखड्यानुसार आराखडा व अंदाजपत्रक', 'मंजूर नमूना नक्शे के अनुसार नक्शा और प्राक्कलन'),
    ],
    sourceUrl: 'https://cdnbbsr.s3waas.gov.in/s3e6c2dc3dee4a51dcec3a876aa2339a78/uploads/2025/07/202507282066857389.pdf',
    sourceNote: 'Rural Development Department GR dated 18 July 2025 on 500 Gram Panchayat office buildings with citizen service centre room under the RGSA annual action plan 2025-26 (district website copy); PIB release of 13 April 2022 (RGSA from 1 April 2022 to 31 March 2026); Cabinet decision of 28 October 2026 on the Pradhan Mantri Viksit Gram Swaraj Yojana on pmindia.gov.in',
    checkedOn: '2026-12-04',
  },
  {
    id: 'gramin_yatrasthal_b_varg',
    name: T(
      'Punyashlok Ahilyadevi Holkar Gramin Yatrasthal Yojana (class B rural pilgrimage places)',
      'पुण्यश्लोक अहिल्यादेवी होळकर ग्रामीण यात्रास्थळ योजना (ब वर्ग)',
      'पुण्यश्लोक अहिल्यादेवी होळकर ग्रामीण यात्रास्थल योजना (ब वर्ग)',
    ),
    short: T('Rural pilgrimage place scheme (class B)', 'ग्रामीण तीर्थक्षेत्र / यात्रास्थळ विकास (ब वर्ग)', 'ग्रामीण तीर्थक्षेत्र / यात्रास्थल विकास (ब वर्ग)'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T('Rural Development and Panchayat Raj Department, through the Zilla Parishad', 'ग्रामविकास आणि पंचायत राज विभाग, जिल्हा परिषदेमार्फत', 'ग्राम विकास और पंचायत राज विभाग, जिला परिषद के माध्यम से'),
    area: ['rural'],
    works: ['pilgrimage'],
    about: T(
      'State grant to local bodies for facilities for devotees at rural pilgrimage and yatra places, because a Gram Panchayat cannot pay for them from its own income. It is also known as the rural pilgrimage place development programme (Gramin Tirthkshetra Vikas). Works sanctioned under it include bhakt niwas, parking, paver blocks, protection wall, dining hall and kitchen shed.',
      'ग्रामीण भागातील तीर्थक्षेत्रे व यात्रास्थळांवर भाविकांसाठी सुविधा देण्यासाठी स्थानिक स्वराज्य संस्थांना राज्य शासनाचे अनुदान. ग्रामपंचायतीला स्वतःच्या उत्पन्नातून या सुविधा देणे शक्य होत नाही, म्हणून ही योजना आहे. ती ग्रामीण तीर्थक्षेत्र विकास कार्यक्रम या नावानेही ओळखली जाते. यात भक्त निवास, वाहनतळ, पेव्हर ब्लॉक, संरक्षक भिंत, भोजन कक्ष व स्वयंपाकगृह शेड अशी कामे मंजूर झाली आहेत.',
      'ग्रामीण क्षेत्र के तीर्थ और यात्रा स्थलों पर श्रद्धालुओं की सुविधाओं के लिए स्थानीय निकायों को राज्य शासन का अनुदान। ग्राम पंचायत अपनी आय से ये सुविधाएँ नहीं दे पाती, इसलिए यह योजना है। इसे ग्रामीण तीर्थक्षेत्र विकास कार्यक्रम के नाम से भी जाना जाता है। इसमें भक्त निवास, पार्किंग, पेवर ब्लॉक, सुरक्षा दीवार, भोजन कक्ष और रसोई शेड जैसे काम मंजूर हुए हैं।',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Zilla Parishad sends the proposal for the place to the Rural Development Department. The Gram Panchayat, the temple trust and the local representatives ask the Zilla Parishad and the department to take up the place.',
      'तीर्थक्षेत्राचा प्रस्ताव जिल्हा परिषद ग्रामविकास विभागाकडे पाठवते. ग्रामपंचायत, देवस्थान ट्रस्ट व स्थानिक लोकप्रतिनिधी जिल्हा परिषद व विभागाकडे त्यासाठी मागणी करतात.',
      'तीर्थ स्थल का प्रस्ताव जिला परिषद ग्राम विकास विभाग को भेजती है। ग्राम पंचायत, देवस्थान ट्रस्ट और स्थानीय जनप्रतिनिधि जिला परिषद और विभाग से इसकी माँग करते हैं।',
    ),
    sanctionedBy: T(
      'Rural Development Department, Government of Maharashtra, by Government Resolution. The money is released to the Chief Executive Officer of the Zilla Parishad.',
      'ग्रामविकास विभाग, महाराष्ट्र शासन, शासन निर्णयाद्वारे प्रशासकीय मान्यता देतो. निधी मुख्य कार्यकारी अधिकारी, जिल्हा परिषद यांना वितरित होतो.',
      'ग्राम विकास विभाग, महाराष्ट्र शासन, शासन निर्णय द्वारा प्रशासकीय स्वीकृति देता है। पैसा मुख्य कार्यकारी अधिकारी, जिला परिषद को जारी होता है।',
    ),
    steps: [
      T(
        'Find out from the Zilla Parishad whether the place is counted as a class B pilgrimage place under this scheme, and what the present rules for it are.',
        'हे स्थळ या योजनेत "ब" वर्ग तीर्थक्षेत्र म्हणून गणले जाते का आणि त्यासाठीचे सध्याचे निकष काय आहेत, हे जिल्हा परिषदेकडून माहीत करून घ्या.',
        'जिला परिषद से पता करें कि स्थल इस योजना में "ब" वर्ग तीर्थक्षेत्र गिना जाता है या नहीं और उसके मौजूदा मानदंड क्या हैं।',
      ),
      T(
        'Pass a Gram Panchayat resolution listing the works needed for devotees, and get the estimates made by the Zilla Parishad works division.',
        'भाविकांसाठी आवश्यक कामांची यादी असलेला ग्रामपंचायतीचा ठराव करा आणि जिल्हा परिषद बांधकाम विभागाकडून अंदाजपत्रके तयार करून घ्या.',
        'श्रद्धालुओं के लिए जरूरी कामों की सूची वाला ग्राम पंचायत का प्रस्ताव करें और जिला परिषद निर्माण विभाग से प्राक्कलन बनवाएँ।',
      ),
      T(
        'The Zilla Parishad sends the proposal to the Rural Development Department. Follow it up there.',
        'जिल्हा परिषद प्रस्ताव ग्रामविकास विभागाकडे पाठवते. तेथे पाठपुरावा करा.',
        'जिला परिषद प्रस्ताव ग्राम विकास विभाग को भेजती है। वहाँ लगातार संपर्क बनाए रखें।',
      ),
      T(
        'After administrative approval by Government Resolution, the first part of the money is released and the Zilla Parishad gets the work done.',
        'शासन निर्णयाद्वारे प्रशासकीय मान्यता मिळाल्यानंतर निधीचा पहिला हिस्सा वितरित होतो आणि जिल्हा परिषद काम करून घेते.',
        'शासन निर्णय से प्रशासकीय स्वीकृति के बाद पैसे का पहला हिस्सा जारी होता है और जिला परिषद काम कराती है।',
      ),
      T(
        'The rest is released after the work is complete, on the demand of the Zilla Parishad. A utilisation certificate has to be sent.',
        'काम पूर्ण झाल्यावर जिल्हा परिषदेच्या मागणीनुसार उर्वरित निधी मिळतो. उपयोगिता प्रमाणपत्र पाठवावे लागते.',
        'काम पूरा होने पर जिला परिषद की माँग पर बाकी पैसा मिलता है। उपयोगिता प्रमाणपत्र भेजना होता है।',
      ),
    ],
    papers: [
      T('Gram Panchayat resolution', 'ग्रामपंचायतीचा ठराव', 'ग्राम पंचायत का प्रस्ताव'),
      T('Paper showing the class of the pilgrimage place, if there is one', 'तीर्थक्षेत्राचा वर्ग दाखवणारा कागद, असल्यास', 'तीर्थक्षेत्र का वर्ग दिखाने वाला कागज़, यदि हो'),
      T('Proof of ownership of the site and consent of the temple trust or Gram Panchayat', 'जागेच्या मालकीचा पुरावा आणि देवस्थान ट्रस्ट किंवा ग्रामपंचायतीची संमती', 'जगह के स्वामित्व का प्रमाण और देवस्थान ट्रस्ट या ग्राम पंचायत की सहमति'),
      T('Plans and estimates of the works', 'कामांचे आराखडे व अंदाजपत्रके', 'कामों के नक्शे और प्राक्कलन'),
      T('Note on who will maintain the facilities', 'सुविधांची देखभाल कोण करणार याची टिप्पणी', 'सुविधाओं का रखरखाव कौन करेगा इसका नोट'),
    ],
    sourceUrl: 'https://cdnbbsr.s3waas.gov.in/s3e6c2dc3dee4a51dcec3a876aa2339a78/uploads/2025/09/2025091159254053.pdf',
    sourceNote: 'Rural Development Department GRs dated 11 September 2025 releasing funds for class B pilgrimage places in Sangli district under the scheme (head 2515), which cite the sanction GR of 13 March 2024; Rural Development Department scheme page "तीर्थक्षेत्र विकास कार्यक्रम"',
    checkedOn: '2026-12-04',
  },
];
