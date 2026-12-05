// Central (Government of India) schemes and grants for works in cities and towns, as run in Maharashtra.
// Every entry was checked against the official source named in sourceUrl / sourceNote.
import { T, type FundScheme } from '../types';

const MOHUA = T(
  'Ministry of Housing and Urban Affairs (Government of India); in the State, Urban Development Department',
  'केंद्रीय गृहनिर्माण व नागरी कार्य मंत्रालय; राज्यात नगर विकास विभाग',
  'केंद्रीय आवासन और शहरी कार्य मंत्रालय; राज्य में नगर विकास विभाग',
);

export const URBAN_CENTRAL: FundScheme[] = [
  {
    id: 'amrut_2',
    name: T('AMRUT 2.0 (Atal Mission for Rejuvenation and Urban Transformation)', 'अमृत 2.0 अभियान', 'अमृत 2.0 मिशन (अटल नवीकरण और शहरी परिवर्तन मिशन)'),
    short: T('AMRUT 2.0', 'अमृत 2.0', 'अमृत 2.0'),
    kind: 'central_scheme', scope: 'central', department: MOHUA, area: ['urban'],
    works: ['drinking_water', 'water_tank', 'drainage', 'lake_river', 'garden_park'],
    about: T(
      'Central mission started on 1 October 2021 in all urban local bodies. In Maharashtra it runs under the UDD GR of 14 July 2022. It funds tap water to every urban home, sewerage and sewage treatment, revival of lakes and water bodies, and green spaces and parks. The Union Budget 2026-27 still has ₹ 8,000 crore for AMRUT.',
      'केंद्र शासनाचे अभियान, 1 ऑक्टोबर 2021 पासून सर्व नागरी स्थानिक स्वराज्य संस्थांमध्ये. राज्यात 14 जुलै 2022 च्या शासन निर्णयानुसार राबविले जाते. प्रत्येक शहरी घराला नळजोडणी, मलनिस्सारण व सांडपाणी प्रक्रिया, तलाव / जलस्रोतांचे पुनरुज्जीवन, हरित क्षेत्र व उद्याने ही कामे. केंद्रीय अर्थसंकल्प 2026-27 मध्येही अमृतसाठी ₹ 8,000 कोटींची तरतूद आहे.',
      'केंद्र का मिशन, 1 अक्टूबर 2021 से सभी शहरी स्थानीय निकायों में. महाराष्ट्र में 14 जुलाई 2022 के शासन निर्णय के अनुसार. हर शहरी घर को नल कनेक्शन, सीवरेज और मलजल शोधन, तालाब / जल स्रोतों का पुनरुद्धार, हरित क्षेत्र और उद्यान. केंद्रीय बजट 2026-27 में भी अमृत के लिए ₹ 8,000 करोड़ का प्रावधान है.',
    ),
    notFor: T(
      'Land cost or land acquisition cannot be put in the project cost. The body must keep the asset and plan 5 years of operation and maintenance (through user charges).',
      'जमिनीची किंमत / भूसंपादन खर्च प्रकल्प किमतीत धरता येत नाही. मालमत्तेची देखभाल स्थानिक संस्थेची जबाबदारी; 5 वर्षांचा देखभाल-दुरुस्ती खर्च प्रकल्पात धरून तो उपभोक्ता शुल्कातून वसूल करावा.',
      'जमीन की कीमत / भूमि अधिग्रहण खर्च प्रकल्प लागत में नहीं जुड़ सकता. संपत्ति का रखरखाव निकाय की जिम्मेदारी; 5 वर्ष का संचालन-रखरखाव खर्च प्रकल्प में रखकर उपभोक्ता शुल्क से वसूलना होता है.',
    ),
    ownFundOf: [],
    whoRecommends: T('The urban local body prepares the project report and proposes it', 'संबंधित नागरी स्थानिक स्वराज्य संस्था (सविस्तर प्रकल्प अहवाल तयार करून)', 'संबंधित शहरी स्थानीय निकाय (विस्तृत प्रकल्प रिपोर्ट बनाकर)'),
    sanctionedBy: T(
      'State High Power Steering Committee chaired by the Chief Secretary, after appraisal by the State Level Technical Committee',
      'मुख्य सचिवांच्या अध्यक्षतेखालील राज्य उच्चाधिकार सुकाणू समिती (राज्यस्तरीय तांत्रिक समितीच्या छाननीनंतर)',
      'मुख्य सचिव की अध्यक्षता वाली राज्य उच्चाधिकार संचालन समिति (राज्य स्तरीय तकनीकी समिति की जांच के बाद)',
    ),
    limit: T(
      'Share of project cost, Centre / State / local body (state GR 2022): A+, A and B class corporations 25 / 25 / 50. C class corporations 25 / 45 / 30. D class corporations 33.33 / 36.67 / 30. A class councils 33.33 / 51.67 / 15. B class councils 50 / 40 / 10. C class councils and nagar panchayats 50 / 45 / 5.',
      'प्रकल्प खर्चाचा हिस्सा, केंद्र / राज्य / स्थानिक संस्था (शासन निर्णय 2022): अ+, अ व ब वर्ग महानगरपालिका 25 / 25 / 50. क वर्ग महानगरपालिका 25 / 45 / 30. ड वर्ग महानगरपालिका 33.33 / 36.67 / 30. अ वर्ग नगरपरिषद 33.33 / 51.67 / 15. ब वर्ग नगरपरिषद 50 / 40 / 10. क वर्ग नगरपरिषद व नगरपंचायती 50 / 45 / 5.',
      'प्रकल्प लागत का हिस्सा, केंद्र / राज्य / निकाय (शासन निर्णय 2022): अ+, अ और ब वर्ग महानगरपालिका 25 / 25 / 50. क वर्ग महानगरपालिका 25 / 45 / 30. ड वर्ग महानगरपालिका 33.33 / 36.67 / 30. अ वर्ग नगर परिषद 33.33 / 51.67 / 15. ब वर्ग नगर परिषद 50 / 40 / 10. क वर्ग नगर परिषद और नगर पंचायत 50 / 45 / 5.',
    ),
    steps: [
      T('The local body checks that the work is in the State Water Action Plan under AMRUT 2.0.',
        'काम अमृत 2.0 च्या राज्य जलकृती आराखड्यात आहे का, हे स्थानिक संस्था तपासते.',
        'निकाय जांचता है कि काम अमृत 2.0 की राज्य जल कार्य योजना में है या नहीं.'),
      T('The body prepares the detailed project report (with 5 years of upkeep cost) and gets technical sanction.',
        'स्थानिक संस्था सविस्तर प्रकल्प अहवाल (5 वर्षांच्या देखभाल खर्चासह) तयार करून तांत्रिक मान्यता घेते.',
        'निकाय विस्तृत प्रकल्प रिपोर्ट (5 वर्ष के रखरखाव खर्च सहित) बनाकर तकनीकी मंजूरी लेता है.'),
      T('The State Level Technical Committee appraises the report and tender papers.',
        'राज्यस्तरीय तांत्रिक समिती प्रकल्प अहवाल व निविदा कागदपत्रांची छाननी करते.',
        'राज्य स्तरीय तकनीकी समिति रिपोर्ट और निविदा कागजों की जांच करती है.'),
      T('The State High Power Steering Committee gives administrative approval. The body then tenders the work and pays its own share.',
        'राज्य उच्चाधिकार सुकाणू समिती प्रशासकीय मान्यता देते. नंतर स्थानिक संस्था निविदा काढते व स्वहिस्सा भरते.',
        'राज्य उच्चाधिकार संचालन समिति प्रशासनिक मंजूरी देती है. फिर निकाय निविदा करता है और अपना हिस्सा देता है.'),
    ],
    papers: [
      T('General body resolution of the local body', 'स्थानिक संस्थेच्या सर्वसाधारण सभेचा ठराव', 'निकाय की आम सभा का प्रस्ताव'),
      T('Detailed project report with estimate and technical sanction', 'तांत्रिक मान्यतेसह सविस्तर प्रकल्प अहवाल व अंदाजपत्रक', 'तकनीकी मंजूरी सहित विस्तृत प्रकल्प रिपोर्ट और अनुमान'),
      T('Proof that the land is available (land cost is not paid by the mission)', 'जागा उपलब्ध असल्याचा पुरावा (जमिनीचा खर्च अभियानातून मिळत नाही)', 'जमीन उपलब्ध होने का प्रमाण (जमीन का खर्च मिशन से नहीं मिलता)'),
      T('Undertaking for own share and 5 years of operation and maintenance', 'स्वहिस्सा व 5 वर्षांच्या देखभाल-दुरुस्तीचे हमीपत्र', 'अपना हिस्सा और 5 वर्ष के संचालन-रखरखाव का वचनपत्र'),
    ],
    sourceUrl: 'https://www.mbmc.gov.in/assets/uploads/file-3621.pdf',
    sourceNote: 'UDD GR dated 14 July 2022 on AMRUT 2.0 in Maharashtra (copy on Mira-Bhayandar MC site); UDD scheme page "अमृत २.० अभियान"; Union Budget 2026-27 Notes on Demands, MoHUA (indiabudget.gov.in/doc/eb/sbe60.pdf)',
    checkedOn: '2026-12-04',
  },
  {
    id: 'swachh_bharat_urban_2',
    name: T('Swachh Bharat Mission (Urban) 2.0 / Swachh Maharashtra Abhiyan (Urban) 2.0', 'स्वच्छ महाराष्ट्र अभियान (नागरी) 2.0 (स्वच्छ भारत अभियान नागरी 2.0)', 'स्वच्छ भारत मिशन (शहरी) 2.0 / स्वच्छ महाराष्ट्र अभियान (नागरी) 2.0'),
    short: T('SBM Urban 2.0', 'स्वच्छ भारत नागरी 2.0', 'स्वच्छ भारत शहरी 2.0'),
    kind: 'central_scheme', scope: 'central', department: MOHUA, area: ['urban'],
    works: ['solid_waste', 'public_toilet', 'drainage'],
    about: T(
      'Mission for garbage-free cities in all corporations, councils and nagar panchayats. Period 2021 to 2026 as per the State page; the Union Budget 2026-27 still has ₹ 2,500 crore for it. Covers waste processing plants, old dumpsite clean-up, community and public toilets, sewage treatment and nala tapping.',
      'सर्व महानगरपालिका, नगरपरिषदा व नगरपंचायतींसाठी "कचरामुक्त शहर" अभियान. राज्याच्या पृष्ठानुसार कालावधी 2021 ते 2026; केंद्रीय अर्थसंकल्प 2026-27 मध्येही ₹ 2,500 कोटींची तरतूद. घनकचरा प्रक्रिया प्रकल्प, जुन्या कचऱ्याचे बायोमायनिंग, सामुदायिक व सार्वजनिक शौचालये, सांडपाणी प्रक्रिया व नाला अडवणे-वळवणे ही कामे.',
      'सभी महानगरपालिकाओं, नगर परिषदों और नगर पंचायतों के लिए "कचरा मुक्त शहर" मिशन. राज्य पृष्ठ के अनुसार अवधि 2021 से 2026; केंद्रीय बजट 2026-27 में भी ₹ 2,500 करोड़ का प्रावधान. कचरा प्रसंस्करण संयंत्र, पुराने कचरे का बायोमाइनिंग, सामुदायिक व सार्वजनिक शौचालय, मलजल शोधन और नाला रोकना-मोड़ना.',
    ),
    notFor: T(
      'Household toilet help is not for families who already got it under the earlier Swachh Bharat Mission.',
      'पूर्वीच्या स्वच्छ भारत अभियानात लाभ घेतलेल्या कुटुंबांना वैयक्तिक शौचालयाचे अनुदान मिळत नाही.',
      'पिछले स्वच्छ भारत मिशन में लाभ ले चुके परिवारों को व्यक्तिगत शौचालय अनुदान नहीं मिलता.',
    ),
    ownFundOf: [],
    whoRecommends: T('The urban local body', 'संबंधित नागरी स्थानिक स्वराज्य संस्था', 'संबंधित शहरी स्थानीय निकाय'),
    sanctionedBy: T(
      'State Government, Urban Development Department (technical and administrative approval of project reports)',
      'राज्य शासन, नगर विकास विभाग (प्रकल्प अहवालांना तांत्रिक व प्रशासकीय मान्यता)',
      'राज्य सरकार, नगर विकास विभाग (प्रकल्प रिपोर्ट को तकनीकी व प्रशासनिक मंजूरी)',
    ),
    limit: T(
      'Household toilet: cost taken as ₹ 30,000; grant Centre ₹ 4,000 plus State ₹ 8,000 (in Brihanmumbai, State ₹ 1,000). A community or public toilet should be within 500 metres of every family without its own toilet.',
      'वैयक्तिक शौचालय: अंदाजित खर्च ₹ 30,000; अनुदान केंद्र ₹ 4,000 व राज्य ₹ 8,000 (बृहन्मुंबई महानगरपालिकेत राज्य ₹ 1,000). स्वतःचे शौचालय नसलेल्या प्रत्येक कुटुंबापासून 500 मीटरच्या आत सामुदायिक / सार्वजनिक शौचालय असावे.',
      'व्यक्तिगत शौचालय: अनुमानित खर्च ₹ 30,000; अनुदान केंद्र ₹ 4,000 और राज्य ₹ 8,000 (बृहन्मुंबई में राज्य ₹ 1,000). जिस परिवार के पास शौचालय नहीं, उससे 500 मीटर के भीतर सामुदायिक / सार्वजनिक शौचालय होना चाहिए.',
    ),
    steps: [
      T('The local body lists the need (waste plant, toilets, sewage treatment) in its city sanitation plan.',
        'स्थानिक संस्था गरज (कचरा प्रक्रिया, शौचालये, सांडपाणी प्रक्रिया) निश्चित करून शहर स्वच्छता आराखड्यात समाविष्ट करते.',
        'निकाय जरूरत (कचरा संयंत्र, शौचालय, मलजल शोधन) तय कर शहर स्वच्छता योजना में शामिल करता है.'),
      T('A detailed project report is prepared (for used water, by agencies the State has appointed).',
        'सविस्तर प्रकल्प अहवाल तयार केला जातो (सांडपाण्यासाठी राज्याने नेमलेल्या संस्थांमार्फत).',
        'विस्तृत प्रकल्प रिपोर्ट बनती है (मलजल के लिए राज्य द्वारा नियुक्त एजेंसियों से).'),
      T('The report gets technical and then administrative approval from the State.',
        'अहवालाला राज्य स्तरावर तांत्रिक व नंतर प्रशासकीय मान्यता मिळते.',
        'रिपोर्ट को राज्य स्तर पर तकनीकी और फिर प्रशासनिक मंजूरी मिलती है.'),
      T('The body tenders the work, pays its share and keeps the asset running.',
        'स्थानिक संस्था निविदा काढून काम करते, स्वहिस्सा भरते व मालमत्ता चालू ठेवते.',
        'निकाय निविदा कर काम करता है, अपना हिस्सा देता है और संपत्ति चालू रखता है.'),
    ],
    papers: [
      T('Resolution of the local body', 'स्थानिक संस्थेचा ठराव', 'निकाय का प्रस्ताव'),
      T('Detailed project report and estimate', 'सविस्तर प्रकल्प अहवाल व अंदाजपत्रक', 'विस्तृत प्रकल्प रिपोर्ट और अनुमान'),
      T('Proof that the site is available', 'जागा उपलब्ध असल्याचा पुरावा', 'स्थल उपलब्ध होने का प्रमाण'),
      T('For a household toilet: application of the family to the municipal body', 'वैयक्तिक शौचालयासाठी: कुटुंबाचा नगरपालिकेकडे अर्ज', 'व्यक्तिगत शौचालय के लिए: परिवार का नगर निकाय को आवेदन'),
    ],
    sourceUrl: 'https://urban.maharashtra.gov.in/scheme/%e0%a4%b8%e0%a5%8d%e0%a4%b5%e0%a4%9a%e0%a5%8d%e0%a4%9b-%e0%a4%ae%e0%a4%b9%e0%a4%be%e0%a4%b0%e0%a4%be%e0%a4%b7%e0%a5%8d%e0%a4%9f%e0%a5%8d%e0%a4%b0-%e0%a4%85%e0%a4%ad%e0%a4%bf%e0%a4%af%e0%a4%be%e0%a4%a8/',
    sourceNote: 'UDD scheme page "स्वच्छ महाराष्ट्र अभियान (नागरी) २.०" (period 2021 to 2026, components, toilet grant); Union Budget 2026-27 Notes on Demands, MoHUA',
    checkedOn: '2026-12-04',
  },
];
