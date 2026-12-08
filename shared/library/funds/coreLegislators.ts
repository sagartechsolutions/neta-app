// Own development funds of legislators: MLA / MLC (State) and MP (Centre).
// Every figure here was read on the official document named in sourceNote on the checkedOn date.
import { T, type FundScheme } from '../types';

export const CORE_LEGISLATORS: FundScheme[] = [
  {
    id: 'mla_lad',
    name: T('MLA Local Development Programme', 'आमदार स्थानिक विकास कार्यक्रम', 'विधायक स्थानीय विकास कार्यक्रम'),
    short: T('MLA fund', 'आमदार निधी', 'विधायक निधि'),
    kind: 'own_fund',
    scope: 'maharashtra',
    department: T('Planning Department', 'नियोजन विभाग', 'नियोजन विभाग'),
    area: ['rural', 'urban'],
    works: [
      'internal_road', 'bridge_culvert', 'drainage', 'street_light', 'drinking_water', 'water_tank', 'public_toilet', 'community_hall',
      'bus_shelter', 'crematorium', 'school_building', 'library_study', 'gym', 'ambulance_equipment', 'solar_project',
      'bandhara', 'divyang_senior', 'slum_improvement',
    ],
    about: T(
      'Every member of the Legislative Assembly and the Legislative Council can suggest public works of local need. The work must create a lasting asset of the Government or a local body. The District Collector approves it and gets it done through a government agency.',
      'विधानसभा व विधानपरिषदेच्या प्रत्येक सदस्याला स्थानिक गरजेची सार्वजनिक हिताची कामे सुचविता येतात. कामातून शासनाची किंवा स्थानिक स्वराज्य संस्थेची कायमस्वरूपी मालमत्ता निर्माण झाली पाहिजे. जिल्हाधिकारी मान्यता देतात आणि शासकीय यंत्रणेमार्फत काम करून घेतात.',
      'विधानसभा और विधान परिषद का हर सदस्य स्थानीय ज़रूरत के सार्वजनिक काम सुझा सकता है. काम से सरकार या स्थानीय निकाय की स्थायी संपत्ति बननी चाहिए. जिलाधिकारी मंज़ूरी देते हैं और सरकारी एजेंसी से काम करवाते हैं.',
    ),
    notFor: T(
      'Building work is allowed only on land of the Government or a local body, not on private land. One exception: in slums of municipal corporation and A class council areas, a public balwadi or gymnasium may be built on private land (clause 3.30.2). Aids for persons with disability are given as articles, never as cash. A work below ₹ 1 lakh is normally not taken. An approved work cannot be changed or cancelled without the member\'s own letter. The guideline also has a list of works that are not allowed (Annexure 2 of the GR dated 12 July 2016). Check it before promising a work.',
      'बांधकाम फक्त शासनाच्या किंवा स्थानिक स्वराज्य संस्थेच्या जागेवरच करता येते, खाजगी जागेवर नाही. अपवाद: महानगरपालिका व "अ" वर्ग नगरपरिषद क्षेत्रातील गलिच्छ वस्त्यांत खाजगी जागेवर सार्वजनिक उपयोगाची बालवाडी किंवा व्यायामशाळा बांधता येते (परिच्छेद 3.30.2). दिव्यांग व्यक्तींना साहित्य दिले जाते, रोख रक्कम नाही. ₹ 1 लाखापेक्षा कमी किमतीचे काम सहसा घेतले जात नाही. मंजूर काम सदस्यांच्या पत्राशिवाय बदलता किंवा रद्द करता येत नाही. अनुज्ञेय नसलेल्या कामांची यादी 12 जुलै 2016 च्या शासन निर्णयाच्या परिशिष्ट 2 मध्ये आहे. काम सुचविण्यापूर्वी ती पाहावी.',
      'निर्माण कार्य केवल सरकार या स्थानीय निकाय की ज़मीन पर हो सकता है, निजी ज़मीन पर नहीं. अपवाद: महानगरपालिका और "अ" वर्ग नगर परिषद क्षेत्र की झुग्गी बस्तियों में निजी ज़मीन पर सार्वजनिक उपयोग की बालवाड़ी या व्यायामशाला बनाई जा सकती है (परिच्छेद 3.30.2). दिव्यांग व्यक्तियों को उपकरण दिए जाते हैं, नकद नहीं. ₹ 1 लाख से कम का काम सामान्यतः नहीं लिया जाता. मंज़ूर काम सदस्य के पत्र के बिना बदला या रद्द नहीं किया जा सकता. जिन कामों की अनुमति नहीं है उनकी सूची 12 जुलाई 2016 के शासन निर्णय के परिशिष्ट 2 में है. काम सुझाने से पहले उसे देख लें.',
    ),
    ownFundOf: ['mla', 'mlc'],
    whoRecommends: T(
      'The MLA or MLC, on own letterhead in the set format, directly to the District Collector. An MLA suggests works in own constituency. An MLC works through the nodal district chosen by the member.',
      'आमदार (विधानसभा किंवा विधानपरिषद सदस्य) स्वतःच्या लेटरहेडवर विहित नमुन्यात थेट जिल्हाधिकाऱ्यांना शिफारस करतात. विधानसभा सदस्य आपल्या मतदारसंघातील कामे सुचवितात. विधानपरिषद सदस्य त्यांनी निवडलेल्या नोडल जिल्ह्यामार्फत कामे सुचवितात.',
      'विधायक (विधानसभा या विधान परिषद सदस्य) अपने लेटरहेड पर तय प्रारूप में सीधे जिलाधिकारी को सिफारिश करते हैं. विधानसभा सदस्य अपने निर्वाचन क्षेत्र के काम सुझाते हैं. विधान परिषद सदस्य अपने चुने हुए नोडल जिले के माध्यम से काम सुझाते हैं.',
    ),
    sanctionedBy: T(
      'District Collector (District Planning Officer\'s office), after the implementing agency gives the estimate with technical sanction.',
      'जिल्हाधिकारी (जिल्हा नियोजन अधिकारी कार्यालय). कार्यान्वयन यंत्रणेकडून तांत्रिक मान्यतेसह अंदाजपत्रक आल्यावर प्रशासकीय मान्यता दिली जाते.',
      'जिलाधिकारी (जिला नियोजन अधिकारी कार्यालय). कार्यान्वयन एजेंसी से तकनीकी स्वीकृति के साथ प्राक्कलन आने पर प्रशासनिक स्वीकृति दी जाती है.',
    ),
    limit: T(
      '₹ 5 crore per member per year. 10% of it is kept for works for the welfare of Scheduled Castes and Scheduled Tribes. The guideline fixes ceilings for some kinds of work (for example gym, sports events, aids for persons with disability). See the latest GR for the ceiling.',
      'प्रति सदस्य प्रति वर्ष ₹ 5 कोटी. त्यापैकी 10% निधी अनुसूचित जाती व अनुसूचित जमातींच्या कल्याणाच्या कामांसाठी राखीव आहे. काही कामांसाठी (उदा. व्यायामशाळा, क्रीडा स्पर्धा, दिव्यांगांसाठी साहित्य) मार्गदर्शक सूचनांमध्ये कमाल मर्यादा ठरविली आहे. मर्यादेसाठी अद्ययावत शासन निर्णय पाहावा.',
      'प्रति सदस्य प्रति वर्ष ₹ 5 करोड़. इसमें से 10% निधि अनुसूचित जाति और अनुसूचित जनजाति के कल्याण के कामों के लिए आरक्षित है. कुछ कामों (जैसे व्यायामशाला, खेल प्रतियोगिता, दिव्यांगों के उपकरण) के लिए मार्गदर्शक सूचनाओं में अधिकतम सीमा तय है. सीमा के लिए ताज़ा शासन निर्णय देखें.',
    ),
    steps: [
      T(
        'The member writes the recommendation in the set format (Annexure 1) to the District Collector. Works for the year should be suggested in the first 3 months of the financial year. The Government is moving this work to an online portal named "e-Samarth", starting in Pune district. Ask the District Planning Officer whether it is in use in your district.',
        'सदस्य विहित नमुन्यात (परिशिष्ट 1) जिल्हाधिकाऱ्यांना शिफारस पत्र देतात. वर्षाची कामे आर्थिक वर्षाच्या पहिल्या 3 महिन्यांत सुचवावीत. ही कार्यवाही "ई-समर्थ" या ऑनलाइन प्रणालीवर नेण्यात येत असून सुरुवात पुणे जिल्ह्यापासून होत आहे. आपल्या जिल्ह्यात ही प्रणाली सुरू आहे का, याची जिल्हा नियोजन अधिकाऱ्यांकडे खात्री करावी.',
        'सदस्य तय प्रारूप (परिशिष्ट 1) में जिलाधिकारी को सिफारिश पत्र देते हैं. वर्ष के काम वित्तीय वर्ष के पहले 3 महीनों में सुझाने चाहिए. यह काम "ई-समर्थ" नाम के ऑनलाइन पोर्टल पर ले जाया जा रहा है, शुरुआत पुणे जिले से हो रही है. आपके जिले में यह पोर्टल चालू है या नहीं, जिला नियोजन अधिकारी से पूछ लें.',
      ),
      T(
        'The Collector checks that the work is allowed and sends it to the implementing agency (for example Public Works, Zilla Parishad or the municipal body). The agency sends the estimate with technical sanction within 30 days.',
        'जिल्हाधिकारी काम अनुज्ञेय आहे का ते तपासून कार्यान्वयन यंत्रणेकडे (उदा. सार्वजनिक बांधकाम, जिल्हा परिषद किंवा नगरपालिका) पाठवितात. यंत्रणा 30 दिवसांत तांत्रिक मान्यतेसह अंदाजपत्रक सादर करते.',
        'जिलाधिकारी जाँचते हैं कि काम की अनुमति है या नहीं और उसे कार्यान्वयन एजेंसी (जैसे लोक निर्माण, जिला परिषद या नगर निकाय) को भेजते हैं. एजेंसी 30 दिन में तकनीकी स्वीकृति के साथ प्राक्कलन देती है.',
      ),
      T(
        'For building work, the land must be of the Government or a local body. The body that will own the asset gives a certificate that it will look after it (Annexure 3). Approval is not given without this certificate.',
        'बांधकामासाठी जागा शासनाची किंवा स्थानिक स्वराज्य संस्थेची असावी लागते. मालमत्ता ताब्यात घेणारी संस्था देखभाल-दुरुस्ती करण्याचे प्रमाणपत्र (परिशिष्ट 3) देते. या प्रमाणपत्राशिवाय मान्यता मिळत नाही.',
        'निर्माण कार्य के लिए ज़मीन सरकार या स्थानीय निकाय की होनी चाहिए. संपत्ति सँभालने वाली संस्था रखरखाव करने का प्रमाणपत्र (परिशिष्ट 3) देती है. इस प्रमाणपत्र के बिना मंज़ूरी नहीं मिलती.',
      ),
      T(
        'The Collector gives administrative approval within 45 days of a complete recommendation. If that is not possible, the member is told the reason within 30 days.',
        'परिपूर्ण शिफारस मिळाल्यापासून 45 दिवसांत जिल्हाधिकारी प्रशासकीय मान्यता देतात. ते शक्य नसल्यास 30 दिवसांत सदस्यांना कारण कळविले जाते.',
        'पूरी सिफारिश मिलने के 45 दिन के भीतर जिलाधिकारी प्रशासनिक स्वीकृति देते हैं. यह संभव न हो तो 30 दिन में सदस्य को कारण बताया जाता है.',
      ),
      T(
        'The agency calls tenders, gives the work order and finishes the work in the time written in the approval order, normally within 1 year.',
        'यंत्रणा निविदा काढून कार्यारंभ आदेश देते आणि मान्यता आदेशात दिलेल्या मुदतीत, साधारणपणे 1 वर्षात, काम पूर्ण करते.',
        'एजेंसी निविदा निकालकर कार्यादेश (वर्क ऑर्डर) देती है और मंज़ूरी आदेश में लिखी अवधि में, सामान्यतः 1 वर्ष में, काम पूरा करती है.',
      ),
    ],
    papers: [
      T('Recommendation letter of the member in the set format (Annexure 1)', 'सदस्यांचे विहित नमुन्यातील शिफारस पत्र (परिशिष्ट 1)', 'सदस्य का तय प्रारूप में सिफारिश पत्र (परिशिष्ट 1)'),
      T('Estimate and plan with technical sanction of the implementing agency', 'कार्यान्वयन यंत्रणेचे तांत्रिक मान्यतेसह अंदाजपत्रक व आराखडा', 'कार्यान्वयन एजेंसी का तकनीकी स्वीकृति सहित प्राक्कलन और नक्शा'),
      T('Proof that the land belongs to the Government or the local body (7/12 extract or property card)', 'जागा शासनाची किंवा स्थानिक स्वराज्य संस्थेची असल्याचा पुरावा (7/12 उतारा किंवा मिळकत पत्रिका)', 'ज़मीन सरकार या स्थानीय निकाय की होने का प्रमाण (7/12 उतारा या प्रॉपर्टी कार्ड)'),
      T('Certificate of the owning body that it will maintain the asset (Annexure 3)', 'मालमत्तेची देखभाल-दुरुस्ती करण्याबाबत संबंधित संस्थेचे प्रमाणपत्र (परिशिष्ट 3)', 'संपत्ति के रखरखाव के बारे में संबंधित संस्था का प्रमाणपत्र (परिशिष्ट 3)'),
      T('No-objection of the local body where the work is in its area', 'काम स्थानिक स्वराज्य संस्थेच्या हद्दीत असल्यास तिचे ना-हरकत प्रमाणपत्र', 'काम स्थानीय निकाय के क्षेत्र में हो तो उसका अनापत्ति प्रमाणपत्र'),
    ],
    sourceUrl: 'https://cdnbbsr.s3waas.gov.in/s3b427426b8acd2c2e53827970f2c2f526/uploads/2025/09/202509141446719410.pdf',
    sourceNote: 'Planning Department GR No. स्थानिका-0616/प्र.क्र.96/का.1482 dated 12 July 2016 (comprehensive guidelines; clause 3.16: works not in Annexure 2 are allowed). ₹ 5 crore per member from 2022-23: Planning Department Performance Budget 2025-26 and the planning note of the Divisional Commissioner, Pune. e-Samarth portal: news reports of January 2026 only. The item-wise list in Annexure 2 could not be read from the scanned pages, so street light, water tank, bus shelter, drinking water and culvert are listed as public-utility works not named in the GR text. Works in slums: clause 3.30 of the same GR (special repair works in municipal corporation and A class council areas): 3.30.2 allows a public balwadi or gymnasium on private land in a slum (गलिच्छ वस्ती), and 3.30.3 allows special repair of samaj mandirs in slum and Dalit localities, up to ₹ 15 lakh a work (re-read on 2026-12-08; 3.30.2 is an exception to the rule of clause 3.5 that building works be on Government or local body land).',
    checkedOn: '2026-12-04',
  },
  {
    id: 'mplads',
    name: T('Members of Parliament Local Area Development Scheme (MPLADS)', 'खासदार स्थानिक क्षेत्र विकास योजना (MPLADS)', 'सांसद स्थानीय क्षेत्र विकास योजना (MPLADS)'),
    short: T('MP fund', 'खासदार निधी', 'सांसद निधि'),
    kind: 'own_fund',
    scope: 'central',
    department: T(
      'Ministry of Statistics and Programme Implementation, Government of India. In Maharashtra the Planning Department is the nodal department.',
      'सांख्यिकी व कार्यक्रम अंमलबजावणी मंत्रालय, भारत सरकार. महाराष्ट्रात नियोजन विभाग हा समन्वय (नोडल) विभाग आहे.',
      'सांख्यिकी और कार्यक्रम कार्यान्वयन मंत्रालय, भारत सरकार. महाराष्ट्र में नियोजन विभाग नोडल विभाग है.',
    ),
    area: ['rural', 'urban'],
    works: [
      'internal_road', 'approach_road', 'bridge_culvert', 'footpath', 'drinking_water', 'water_tank', 'borewell_handpump', 'water_purifier',
      'drainage', 'public_toilet', 'solid_waste', 'street_light', 'electric_supply', 'solar_project',
      'community_hall', 'crematorium', 'compound_wall', 'bus_shelter', 'school_building', 'school_facilities', 'anganwadi', 'library_study',
      'health_centre', 'ambulance_equipment', 'veterinary', 'playground', 'gym', 'garden_park', 'bandhara', 'irrigation_canal',
      'lake_river', 'tree_plantation', 'cctv', 'fire_disaster', 'divyang_senior',
    ],
    about: T(
      'Each Member of Parliament can recommend works that create durable public assets for everyone\'s use. The district authority (Collector) sanctions the work and gets it done through a government agency.',
      'प्रत्येक खासदाराला सर्वांच्या उपयोगाची टिकाऊ सार्वजनिक मालमत्ता निर्माण करणारी कामे सुचविता येतात. जिल्हा प्राधिकारी (जिल्हाधिकारी) काम मंजूर करून शासकीय यंत्रणेमार्फत करून घेतात.',
      'हर सांसद ऐसे काम सुझा सकता है जिनसे सबके उपयोग की टिकाऊ सार्वजनिक संपत्ति बने. जिला प्राधिकारी (जिलाधिकारी) काम मंज़ूर कर सरकारी एजेंसी से करवाते हैं.',
    ),
    notFor: T(
      'Not allowed: operation and maintenance or any recurring cost. Works of a religious nature, inside places of worship or on land of a religious group. Works for commercial or private establishments. Government residential buildings. Buying land or paying land compensation. Grants, loans or gifts to relief funds. Assets for one person or family (except aids for persons with disability). Welcome gates. Works in unauthorised colonies. Naming an asset after any person. Paying for works already done.',
      'अनुज्ञेय नाही: देखभाल व चालविण्याचा किंवा कोणताही आवर्ती खर्च. धार्मिक स्वरूपाची कामे, प्रार्थनास्थळातील कामे किंवा धार्मिक गटाच्या जागेवरील कामे. व्यापारी किंवा खाजगी आस्थापनांची कामे. शासकीय निवासी इमारती. जमीन खरेदी किंवा जमिनीचा मोबदला. अनुदान, कर्ज किंवा मदत निधीला देणगी. एका व्यक्ती किंवा कुटुंबासाठी मालमत्ता (दिव्यांगांचे साहित्य वगळून). स्वागत कमानी. अनधिकृत वसाहतीतील कामे. मालमत्तेला कोणत्याही व्यक्तीचे नाव देणे. आधीच झालेल्या कामाचा खर्च देणे.',
      'अनुमति नहीं: संचालन और रखरखाव या कोई भी आवर्ती खर्च. धार्मिक स्वरूप के काम, पूजा स्थल के भीतर के काम या धार्मिक समूह की ज़मीन पर काम. व्यावसायिक या निजी प्रतिष्ठानों के काम. सरकारी आवासीय भवन. ज़मीन खरीद या ज़मीन का मुआवज़ा. अनुदान, ऋण या राहत कोष में दान. किसी एक व्यक्ति या परिवार के लिए संपत्ति (दिव्यांगों के उपकरण छोड़कर). स्वागत द्वार. अनधिकृत कॉलोनियों में काम. संपत्ति को किसी व्यक्ति का नाम देना. पहले हो चुके काम का भुगतान.',
    ),
    ownFundOf: ['mp'],
    whoRecommends: T(
      'The Member of Parliament, on the MPLADS web portal (e-SAKSHI). A Lok Sabha member recommends works in own constituency. An elected Rajya Sabha member recommends works anywhere in the State of election. A nominated member can recommend anywhere in the country.',
      'खासदार MPLADS वेब पोर्टलवर (ई-साक्षी) शिफारस करतात. लोकसभा सदस्य आपल्या मतदारसंघातील कामे सुचवितात. निवडून आलेले राज्यसभा सदस्य आपल्या राज्यात कोठेही कामे सुचवू शकतात. नामनियुक्त सदस्य देशात कोठेही कामे सुचवू शकतात.',
      'सांसद MPLADS वेब पोर्टल (ई-साक्षी) पर सिफारिश करते हैं. लोकसभा सदस्य अपने निर्वाचन क्षेत्र के काम सुझाते हैं. निर्वाचित राज्यसभा सदस्य अपने राज्य में कहीं भी काम सुझा सकते हैं. मनोनीत सदस्य देश में कहीं भी काम सुझा सकते हैं.',
    ),
    sanctionedBy: T(
      'Implementing District Authority, that is the District Collector (work handled by the District Planning Officer\'s office).',
      'कार्यान्वयन जिल्हा प्राधिकारी म्हणजे जिल्हाधिकारी (कामकाज जिल्हा नियोजन अधिकारी कार्यालयामार्फत).',
      'कार्यान्वयन जिला प्राधिकारी यानी जिलाधिकारी (कामकाज जिला नियोजन अधिकारी कार्यालय के माध्यम से).',
    ),
    limit: T(
      '₹ 5 crore per MP per year. At least 15% for areas where Scheduled Castes live and 7.5% for areas where Scheduled Tribes live. A work is normally not less than ₹ 2.5 lakh. Works outside own area: up to ₹ 25 lakh a year. Societies and trusts: up to ₹ 50 lakh a year in all, and not more than ₹ 1 crore to one society or trust in the whole term. Repair and renovation of buildings and other fixed assets: up to ₹ 50 lakh a year.',
      'प्रति खासदार प्रति वर्ष ₹ 5 कोटी. अनुसूचित जातींच्या वस्तीच्या भागासाठी किमान 15% आणि अनुसूचित जमातींच्या वस्तीच्या भागासाठी किमान 7.5%. एक काम साधारणपणे ₹ 2.5 लाखांपेक्षा कमी नसावे. आपल्या क्षेत्राबाहेरील कामे: वर्षाला ₹ 25 लाखांपर्यंत. संस्था व न्यास: सर्व मिळून वर्षाला ₹ 50 लाखांपर्यंत, आणि एका संस्थेला किंवा न्यासाला संपूर्ण कार्यकाळात ₹ 1 कोटीपेक्षा जास्त नाही. इमारती व इतर स्थावर मालमत्तेची दुरुस्ती व नूतनीकरण: वर्षाला ₹ 50 लाखांपर्यंत.',
      'प्रति सांसद प्रति वर्ष ₹ 5 करोड़. अनुसूचित जाति की बस्ती वाले क्षेत्रों के लिए कम से कम 15% और अनुसूचित जनजाति की बस्ती वाले क्षेत्रों के लिए कम से कम 7.5%. एक काम सामान्यतः ₹ 2.5 लाख से कम का नहीं. अपने क्षेत्र के बाहर के काम: साल में ₹ 25 लाख तक. संस्थाएँ और ट्रस्ट: सब मिलाकर साल में ₹ 50 लाख तक, और एक संस्था या ट्रस्ट को पूरे कार्यकाल में ₹ 1 करोड़ से अधिक नहीं. भवन और अन्य अचल संपत्ति की मरम्मत और नवीनीकरण: साल में ₹ 50 लाख तक.',
    ),
    steps: [
      T(
        'The MP recommends the work on the MPLADS portal, with the place and the amount.',
        'खासदार कामाचे ठिकाण व रक्कम नमूद करून MPLADS पोर्टलवर शिफारस करतात.',
        'सांसद काम की जगह और रकम बताकर MPLADS पोर्टल पर सिफारिश करते हैं.',
      ),
      T(
        'The district authority checks that the work is allowed and that the land is Government-owned, and takes the estimate from the implementing agency.',
        'जिल्हा प्राधिकारी काम अनुज्ञेय आहे का व जागा शासकीय मालकीची आहे का ते तपासतात आणि कार्यान्वयन यंत्रणेकडून अंदाजपत्रक घेतात.',
        'जिला प्राधिकारी जाँचते हैं कि काम की अनुमति है और ज़मीन सरकारी है, और कार्यान्वयन एजेंसी से प्राक्कलन लेते हैं.',
      ),
      T(
        'The work is sanctioned or refused within 45 days of the recommendation. Days under the election code of conduct are not counted.',
        'शिफारस मिळाल्यापासून 45 दिवसांत काम मंजूर किंवा नामंजूर केले जाते. निवडणूक आचारसंहितेचा काळ यात धरला जात नाही.',
        'सिफारिश मिलने के 45 दिन के भीतर काम मंज़ूर या नामंज़ूर किया जाता है. चुनाव आचार संहिता की अवधि इसमें नहीं गिनी जाती.',
      ),
      T(
        'The implementing agency does the work, normally within 1 year. Money moves through the portal.',
        'कार्यान्वयन यंत्रणा साधारणपणे 1 वर्षात काम पूर्ण करते. निधीचा व्यवहार पोर्टलमार्फत होतो.',
        'कार्यान्वयन एजेंसी सामान्यतः 1 वर्ष में काम पूरा करती है. निधि का लेन-देन पोर्टल के माध्यम से होता है.',
      ),
      T(
        'The finished asset is handed to the user agency (for example the Gram Panchayat or the municipal body), which pays for its running and upkeep.',
        'पूर्ण झालेली मालमत्ता वापरकर्त्या संस्थेकडे (उदा. ग्रामपंचायत किंवा नगरपालिका) हस्तांतरित होते. चालविण्याचा व देखभालीचा खर्च ती संस्था करते.',
        'पूरी हुई संपत्ति उपयोगकर्ता संस्था (जैसे ग्राम पंचायत या नगर निकाय) को सौंपी जाती है. उसे चलाने और रखरखाव का खर्च वही संस्था उठाती है.',
      ),
    ],
    papers: [
      T('Recommendation of the MP on the MPLADS portal', 'MPLADS पोर्टलवरील खासदारांची शिफारस', 'MPLADS पोर्टल पर सांसद की सिफारिश'),
      T('Estimate and plan of the implementing agency', 'कार्यान्वयन यंत्रणेचे अंदाजपत्रक व आराखडा', 'कार्यान्वयन एजेंसी का प्राक्कलन और नक्शा'),
      T('Proof that the land is Government-owned', 'जागा शासकीय मालकीची असल्याचा पुरावा', 'ज़मीन सरकारी होने का प्रमाण'),
      T('Consent of the user agency to take over, run and maintain the asset', 'मालमत्ता ताब्यात घेऊन चालविण्यास व देखभाल करण्यास वापरकर्त्या संस्थेची संमती', 'संपत्ति लेकर चलाने और रखरखाव करने के लिए उपयोगकर्ता संस्था की सहमति'),
      T('For a society or trust: registration papers showing at least 3 years of existence', 'संस्था किंवा न्यास असल्यास: किमान 3 वर्षे अस्तित्वात असल्याची नोंदणी कागदपत्रे', 'संस्था या ट्रस्ट हो तो: कम से कम 3 वर्ष से अस्तित्व में होने के पंजीकरण कागज़'),
    ],
    sourceUrl: 'https://cdnbbsr.s3waas.gov.in/s323af4b45f1e166141a790d1a3126e77a/uploads/2026/04/20260424927593571.pdf',
    sourceNote: 'MPLADS Guidelines 2023 (Ministry of Statistics and Programme Implementation, in force from 1 April 2023), with the list of works in Annexure VIII, copy on the Maharashtra Planning Department site. ₹ 5 crore per MP per year and the eSAKSHI portal confirmed in the Standing Committee on Finance 35th Report presented on 17 March 2026.',
    checkedOn: '2026-12-04',
  },
];
