// Central scheme for urban forests. Checked against the guideline and the Lok Sabha reply named in sourceNote.
import { T, type FundScheme } from '../types';

export const SECTOR_ENVIRONMENT: FundScheme[] = [
  {
    id: 'nagar_van_yojana',
    name: T(
      'Nagar Van Yojana (urban forests and urban gardens)',
      'नगर वन योजना (शहरी वन व नगर वाटिका)',
      'नगर वन योजना (शहरी वन और नगर वाटिका)',
    ),
    short: T('Nagar Van', 'नगर वन', 'नगर वन'),
    kind: 'central_scheme',
    scope: 'central',
    department: T(
      'Ministry of Environment, Forest and Climate Change, through the State Forest Department (money from the CAMPA fund)',
      'पर्यावरण, वन व हवामान बदल मंत्रालय, भारत सरकार. राज्य वन विभागामार्फत (कॅम्पा निधीतून)',
      'पर्यावरण, वन और जलवायु परिवर्तन मंत्रालय, भारत सरकार. राज्य वन विभाग के माध्यम से (कैम्पा निधि से)',
    ),
    area: ['urban'],
    works: ['tree_plantation', 'garden_park'],
    about: T(
      'Central grant to create an urban forest (Nagar Van, 10 to 50 hectares) or an urban garden (Nagar Vatika, 1 to 10 hectares) in or near a town that has a municipal corporation or council. Allowed: fencing, tree cover with local species, theme plantations, medicinal and fruit plants, irrigation and rainwater harvesting, and simple visitor facilities such as toilets, drinking water, benches, walking and cycling tracks, and signboards. At least two-thirds of a Nagar Van must be under trees.',
      'महानगरपालिका किंवा नगरपरिषद असलेल्या शहरात किंवा शहराजवळ नगर वन (10 ते 50 हेक्टर) किंवा नगर वाटिका (1 ते 10 हेक्टर) तयार करण्यासाठी केंद्र शासनाचे अनुदान. मान्य कामे: कुंपण, स्थानिक प्रजातींची वृक्ष लागवड, संकल्पनेवर आधारित लागवड, औषधी व फळझाडे, सिंचन व पावसाचे पाणी साठवण, तसेच प्रसाधनगृह, पिण्याचे पाणी, बाके, चालण्याचे व सायकल मार्ग, माहिती फलक अशा साध्या सुविधा. नगर वनाचे किमान दोन-तृतीयांश क्षेत्र झाडांखाली असावे.',
      'महानगरपालिका या नगर परिषद वाले शहर में या शहर के पास नगर वन (10 से 50 हेक्टेयर) या नगर वाटिका (1 से 10 हेक्टेयर) बनाने के लिए केंद्र सरकार का अनुदान. मान्य काम: बाड़, स्थानीय प्रजातियों का वृक्षारोपण, थीम आधारित रोपण, औषधीय और फलदार पौधे, सिंचाई और वर्षा जल संचयन, साथ ही शौचालय, पेयजल, बेंच, पैदल और साइकिल पथ, सूचना बोर्ड जैसी सरल सुविधाएँ. नगर वन का कम से कम दो-तिहाई क्षेत्र पेड़ों से ढका होना चाहिए.',
    ),
    notFor: T(
      'Central money covers the first two years only. After that the implementing body must meet the upkeep from its own income. Land must be forest land or vacant public land within or about 5 km around the town; it is not for private land.',
      'केंद्राचा निधी फक्त पहिल्या दोन वर्षांसाठी आहे. त्यानंतरची देखभाल अंमलबजावणी संस्थेने स्वतःच्या उत्पन्नातून करायची असते. जागा वनजमीन किंवा शहराच्या हद्दीत अथवा सुमारे 5 कि.मी. परिसरातील रिकामी सार्वजनिक जागा असावी. खाजगी जागेसाठी ही योजना नाही.',
      'केंद्र की राशि केवल पहले दो वर्षों के लिए है. उसके बाद रखरखाव कार्यान्वयन संस्था को अपनी आय से करना होता है. ज़मीन वन भूमि या शहर की सीमा में या लगभग 5 कि.मी. के भीतर की खाली सार्वजनिक ज़मीन होनी चाहिए. निजी ज़मीन के लिए यह योजना नहीं है.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The implementing body (Forest Department division, municipal body, educational institution or other agency) prepares the proposal with the municipal body. Corporators and the mayor or council president can push the municipal body to identify land and propose it.',
      'अंमलबजावणी करणारी संस्था (वन विभाग, नगरपालिका, शैक्षणिक संस्था किंवा इतर यंत्रणा) नगरपालिकेसोबत प्रस्ताव तयार करते. नगरसेवक व महापौर किंवा नगराध्यक्ष जागा निश्चित करून प्रस्ताव पाठविण्यासाठी पाठपुरावा करू शकतात.',
      'कार्यान्वयन संस्था (वन विभाग, नगर निकाय, शैक्षणिक संस्था या अन्य एजेंसी) नगर निकाय के साथ प्रस्ताव बनाती है. पार्षद और महापौर या नगर अध्यक्ष ज़मीन तय कर प्रस्ताव भेजने के लिए नगर निकाय से पैरवी कर सकते हैं.',
    ),
    sanctionedBy: T(
      'The State Forest Department checks the proposal and sends it to the National Afforestation and Eco-Development Board of the Ministry. Money is released by the National CAMPA Authority, 70 percent first and 30 percent later.',
      'राज्य वन विभाग प्रस्ताव तपासून केंद्र मंत्रालयाच्या राष्ट्रीय वनीकरण व परिस्थितिकी विकास मंडळाकडे पाठवतो. निधी राष्ट्रीय कॅम्पा प्राधिकरण देते, आधी 70 टक्के व नंतर 30 टक्के.',
      'राज्य वन विभाग प्रस्ताव जाँचकर मंत्रालय के राष्ट्रीय वनीकरण और पारिस्थितिकी विकास बोर्ड को भेजता है. राशि राष्ट्रीय कैम्पा प्राधिकरण देता है, पहले 70 प्रतिशत और बाद में 30 प्रतिशत.',
    ),
    limit: T(
      'Up to ₹ 4 lakh per hectare, at most ₹ 2 crore for one Nagar Van, given once. The implementing body bears any cost above this.',
      'प्रति हेक्टर ₹ 4 लाखांपर्यंत, एका नगर वनासाठी जास्तीत जास्त ₹ 2 कोटी, एकदाच. यापेक्षा जास्त खर्च अंमलबजावणी संस्थेने करायचा असतो.',
      'प्रति हेक्टेयर ₹ 4 लाख तक, एक नगर वन के लिए अधिकतम ₹ 2 करोड़, एक बार. इससे अधिक खर्च कार्यान्वयन संस्था को उठाना होता है.',
    ),
    steps: [
      T(
        'Find suitable forest or vacant public land of 1 to 50 hectares in or near the town, and get the consent of its owner department.',
        'शहरात किंवा शहराजवळ 1 ते 50 हेक्टर वनजमीन किंवा रिकामी सार्वजनिक जागा शोधा व मालक विभागाची संमती घ्या.',
        'शहर में या शहर के पास 1 से 50 हेक्टेयर वन भूमि या खाली सार्वजनिक ज़मीन खोजें और स्वामी विभाग की सहमति लें.',
      ),
      T(
        'Meet the Deputy Conservator of Forests of the division and decide who will implement and maintain it.',
        'वन विभागाच्या उपवनसंरक्षकांना भेटून अंमलबजावणी व देखभाल कोण करणार हे ठरवा.',
        'वन विभाग के उप वन संरक्षक से मिलकर तय करें कि कार्यान्वयन और रखरखाव कौन करेगा.',
      ),
      T(
        'Prepare the project proposal with a map of the land (KML file) and a development and management plan.',
        'जागेचा नकाशा (KML फाईल) व विकास आणि व्यवस्थापन आराखड्यासह प्रकल्प प्रस्ताव तयार करा.',
        'ज़मीन के नक्शे (KML फ़ाइल) और विकास व प्रबंधन योजना सहित परियोजना प्रस्ताव तैयार करें.',
      ),
      T(
        'Send it through the State Forest Department to the Ministry. After approval, the first 70 percent is released; the rest comes after use and progress reports.',
        'तो राज्य वन विभागामार्फत केंद्र मंत्रालयाकडे पाठवा. मंजुरीनंतर पहिला 70 टक्के हप्ता मिळतो. उरलेला निधी वापर व प्रगती अहवालानंतर मिळतो.',
        'इसे राज्य वन विभाग के माध्यम से मंत्रालय को भेजें. मंजूरी के बाद पहली 70 प्रतिशत किस्त मिलती है. बाकी राशि उपयोग और प्रगति रिपोर्ट के बाद मिलती है.',
      ),
    ],
    papers: [
      T('Land ownership papers and consent of the land-owning department', 'जागेच्या मालकीची कागदपत्रे व मालक विभागाची संमती', 'ज़मीन के स्वामित्व के कागज़ात और स्वामी विभाग की सहमति'),
      T('Map of the site (KML file, scale 1:10,000 or larger)', 'स्थळाचा नकाशा (KML फाईल, 1:10,000 किंवा मोठ्या प्रमाणात)', 'स्थल का नक्शा (KML फ़ाइल, 1:10,000 या बड़े पैमाने पर)'),
      T('Development and management plan with cost estimate', 'खर्चाच्या अंदाजासह विकास व व्यवस्थापन आराखडा', 'लागत अनुमान सहित विकास और प्रबंधन योजना'),
      T('If the municipal body implements it: its resolution for the project', 'नगरपालिका अंमलबजावणी करणार असल्यास: प्रकल्पाबाबत तिचा ठराव', 'यदि नगर निकाय कार्यान्वयन करे: परियोजना के बारे में उसका प्रस्ताव'),
    ],
    sourceUrl: 'https://nationalcampa.nic.in/dashboard/GuidelinesPDF/6696472e95f81.pdf',
    sourceNote: 'Nagar Van Yojana guidelines of the Ministry of Environment, Forest and Climate Change on the National CAMPA website (₹ 4 lakh per hectare, ₹ 2 crore ceiling, process), and Lok Sabha Unstarred Question 936 of 10 February 2025 (scheme in operation up to 2026-27; 9 projects approved in Maharashtra). The guideline itself gives the period 2020-21 to 2024-25.',
    checkedOn: '2026-12-04',
  },
];
