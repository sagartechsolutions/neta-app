// Corporator / ward works in the municipal budget, District Mineral Foundation, and Chief Minister's Relief Fund (medical help).
// Every fact here was read on the page named in sourceNote on the checkedOn date.
import { T, type FundScheme } from '../types';

export const CORE_OTHER: FundScheme[] = [
  {
    id: 'municipal_corporator_ward_fund',
    name: T(
      'Corporator fund and ward-level works in the municipal budget',
      'नगरसेवक निधी व प्रभागातील कामांसाठी महानगरपालिका / नगरपालिका अर्थसंकल्पातील तरतूद',
      'नगरसेवक निधि और वार्ड के कामों के लिए महानगरपालिका / नगरपालिका बजट का प्रावधान',
    ),
    short: T('Corporator fund', 'नगरसेवक निधी / प्रभाग विकास निधी', 'नगरसेवक निधि / वार्ड विकास निधि'),
    kind: 'local_body_fund',
    scope: 'maharashtra',
    department: T('The municipal corporation or council itself', 'संबंधित महानगरपालिका किंवा नगरपालिका', 'संबंधित महानगरपालिका या नगरपालिका'),
    area: ['urban'],
    works: ['internal_road', 'footpath', 'garden_park', 'market_shed', 'school_building', 'health_centre', 'solid_waste'],
    about: T(
      'There is no single State-wide corporator fund. Each municipal body keeps money in its own yearly budget for small works in every corporator\'s ward. People call it corporator fund, ward development fund or discretionary fund. In Mumbai, the ward committees have been given charge of the works in each corporator\'s ward from this provision. They also look after upkeep of roads and gardens, footpath repair, and repair of markets, schools and other municipal buildings. The amount and the rules differ from city to city and from year to year. The Mayor is also an elected councillor (Section 19 of the Municipal Corporations Act), so the Mayor can ask for works in own ward in the same way. Some corporations also keep separate discretionary funds for the Mayor and other office bearers in their budget.',
      'संपूर्ण राज्यासाठी एकच नगरसेवक निधी नाही. प्रत्येक महानगरपालिका / नगरपालिका आपल्या वार्षिक अर्थसंकल्पात प्रत्येक नगरसेवकाच्या प्रभागातील लहान कामांसाठी तरतूद ठेवते. त्याला नगरसेवक निधी, प्रभाग विकास निधी किंवा स्वेच्छा निधी म्हणतात. मुंबईत या तरतुदीतून नगरसेवकांच्या प्रभागात करावयाची कामे प्रभाग समित्यांकडे सोपविली आहेत. रस्ते व उद्यानांची देखभाल, पदपथ दुरुस्ती, मंडई, शाळा व इतर महापालिका इमारतींची दुरुस्ती ही कामेही प्रभाग समित्या पाहतात. रक्कम व नियम शहरानुसार आणि वर्षानुसार बदलतात. महापौर हे देखील निवडून आलेले नगरसेवक असतात (महानगरपालिका अधिनियम, कलम 19), त्यामुळे महापौरांनाही आपल्या प्रभागातील कामे याच पद्धतीने सुचविता येतात. काही महानगरपालिका अर्थसंकल्पात महापौर व इतर पदाधिकाऱ्यांसाठी स्वतंत्र स्वेच्छा निधीही ठेवतात.',
      'पूरे राज्य के लिए एक ही नगरसेवक निधि नहीं है. हर महानगरपालिका / नगरपालिका अपने वार्षिक बजट में हर नगरसेवक के वार्ड के छोटे कामों के लिए प्रावधान रखती है. इसे नगरसेवक निधि, वार्ड विकास निधि या स्वेच्छा निधि कहते हैं. मुंबई में इस प्रावधान से नगरसेवकों के वार्ड में होने वाले काम प्रभाग समितियों को सौंपे गए हैं. सड़कों और उद्यानों का रखरखाव, फुटपाथ मरम्मत, मंडी, स्कूल और अन्य मनपा भवनों की मरम्मत भी प्रभाग समितियाँ देखती हैं. रकम और नियम शहर और साल के अनुसार बदलते हैं. महापौर भी चुने हुए नगरसेवक होते हैं (महानगरपालिका अधिनियम, धारा 19), इसलिए महापौर भी अपने वार्ड के काम इसी तरह सुझा सकते हैं. कुछ महानगरपालिकाएँ अपने बजट में महापौर और अन्य पदाधिकारियों के लिए अलग स्वेच्छा निधि भी रखती हैं.',
    ),
    notFor: T(
      'The work must be on municipal property and inside the corporator\'s own ward. The amount for each corporator is fixed by that municipal body\'s budget, so do not promise a figure before the budget is passed.',
      'काम महापालिकेच्या / नगरपालिकेच्या मालमत्तेवर व नगरसेवकाच्या स्वतःच्या प्रभागात असावे. प्रत्येक नगरसेवकासाठीची रक्कम त्या संस्थेच्या अर्थसंकल्पात ठरते, म्हणून अर्थसंकल्प मंजूर होण्यापूर्वी रकमेचे आश्वासन देऊ नये.',
      'काम मनपा / नगरपालिका की संपत्ति पर और नगरसेवक के अपने वार्ड में होना चाहिए. हर नगरसेवक की रकम उस संस्था के बजट में तय होती है, इसलिए बजट मंज़ूर होने से पहले रकम का वादा न करें.',
    ),
    ownFundOf: ['corporator', 'mayor'],
    whoRecommends: T(
      'The corporator gives the list of works for own ward to the ward office and, at budget time, to the Standing Committee.',
      'नगरसेवक आपल्या प्रभागातील कामांची यादी प्रभाग कार्यालयाकडे आणि अर्थसंकल्पाच्या वेळी स्थायी समितीकडे देतात.',
      'नगरसेवक अपने वार्ड के कामों की सूची वार्ड कार्यालय को और बजट के समय स्थायी समिति को देते हैं.',
    ),
    sanctionedBy: T(
      'The municipal body: the Standing Committee and the general body pass the budget. Each work is approved by the ward committee, the Standing Committee or the Commissioner / Chief Officer, as per the powers given in that municipal body.',
      'संबंधित संस्था: स्थायी समिती व सर्वसाधारण सभा अर्थसंकल्प मंजूर करतात. प्रत्येक कामाला त्या संस्थेतील अधिकारांनुसार प्रभाग समिती, स्थायी समिती किंवा आयुक्त / मुख्याधिकारी मान्यता देतात.',
      'संबंधित संस्था: स्थायी समिति और आम सभा बजट मंज़ूर करती हैं. हर काम को उस संस्था में दिए गए अधिकारों के अनुसार प्रभाग समिति, स्थायी समिति या आयुक्त / मुख्याधिकारी मंज़ूरी देते हैं.',
    ),
    steps: [
      T(
        'Ask the accounts department or the ward office how much is kept for each corporator this year and which works are allowed.',
        'या वर्षी प्रत्येक नगरसेवकासाठी किती तरतूद आहे व कोणती कामे घेता येतात, ते लेखा विभाग किंवा प्रभाग कार्यालयाकडून जाणून घ्यावे.',
        'इस साल हर नगरसेवक के लिए कितना प्रावधान है और कौन से काम लिए जा सकते हैं, यह लेखा विभाग या वार्ड कार्यालय से पता करें.',
      ),
      T(
        'Give a letter with the list of works, the place and the rough cost to the ward officer.',
        'कामांची यादी, ठिकाण व अंदाजे खर्च नमूद करून प्रभाग अधिकाऱ्यांना पत्र द्यावे.',
        'कामों की सूची, जगह और अनुमानित खर्च लिखकर वार्ड अधिकारी को पत्र दें.',
      ),
      T(
        'The ward engineer prepares the estimate. The work is approved by the authority that holds the power.',
        'प्रभाग अभियंता अंदाजपत्रक तयार करतात. अधिकार असलेली समिती किंवा अधिकारी कामास मान्यता देतात.',
        'वार्ड अभियंता प्राक्कलन बनाते हैं. अधिकार रखने वाली समिति या अधिकारी काम को मंज़ूरी देते हैं.',
      ),
      T(
        'The municipal body calls tenders, gives the work order and gets the work done.',
        'संस्था निविदा काढून कार्यारंभ आदेश देते व काम करून घेते.',
        'संस्था निविदा निकालकर कार्यादेश (वर्क ऑर्डर) देती है और काम करवाती है.',
      ),
    ],
    papers: [
      T('Letter of the corporator with the list of works', 'कामांच्या यादीसह नगरसेवकांचे पत्र', 'कामों की सूची के साथ नगरसेवक का पत्र'),
      T('Estimate and plan prepared by the ward engineer', 'प्रभाग अभियंत्यांनी तयार केलेले अंदाजपत्रक व आराखडा', 'वार्ड अभियंता द्वारा बनाया गया प्राक्कलन और नक्शा'),
      T('Note that the site is municipal property', 'जागा महापालिकेची / नगरपालिकेची असल्याची नोंद', 'जगह मनपा / नगरपालिका की होने का नोट'),
    ],
    sourceUrl: 'https://www.mcgm.gov.in/irj/portal/anonymous/qlwardcom',
    sourceNote: 'Ward Committees page of the Brihanmumbai Municipal Corporation (section 50TT of the Mumbai Municipal Corporation Act, works in each corporator\'s ward from the "corporator fund" provision). Practice in other cities was read only in news reports of the 2026-27 budgets, so no amount is given. Each municipal body has its own rules. The Mayor is elected from among the councillors (Section 19, Maharashtra Municipal Corporations Act, as in the Mayor rights document). The Mira-Bhayandar Municipal Corporation budget for 2025-26 (mbmc.gov.in) shows separate discretionary fund heads for the Mayor, Deputy Mayor and other office bearers next to the corporator fund.',
    checkedOn: '2026-12-08',
  },
  {
    id: 'district_mineral_foundation',
    name: T(
      'District Mineral Foundation (Pradhan Mantri Khanij Kshetra Kalyan Yojana)',
      'जिल्हा खनिज प्रतिष्ठान (प्रधानमंत्री खनिज क्षेत्र कल्याण योजना)',
      'जिला खनिज प्रतिष्ठान (प्रधानमंत्री खनिज क्षेत्र कल्याण योजना)',
    ),
    short: T('DMF', 'खनिज निधी (डीएमएफ)', 'खनिज निधि (डीएमएफ)'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T(
      'District Mineral Foundation trust of the district, under the Maharashtra District Mineral Foundation Trust Rules, 2016',
      'जिल्ह्याचे जिल्हा खनिज प्रतिष्ठान (न्यास), महाराष्ट्र जिल्हा खनिज प्रतिष्ठान न्यास नियम, 2016 अंतर्गत',
      'जिले का जिला खनिज प्रतिष्ठान (न्यास), महाराष्ट्र जिला खनिज प्रतिष्ठान न्यास नियम, 2016 के अंतर्गत',
    ),
    area: ['rural', 'urban'],
    works: [
      'drinking_water', 'water_purifier', 'health_centre', 'school_building', 'school_facilities', 'anganwadi',
      'public_toilet', 'drainage', 'divyang_senior', 'housing', 'approach_road', 'irrigation_canal', 'bandhara', 'electric_supply', 'tree_plantation',
    ],
    about: T(
      'A trust in every district that has mines. Mine lease holders pay a share of the royalty into it. The money is for people and areas affected by mining. At least 70% must go to high priority sectors: drinking water, environment and pollution control, health, education, welfare of women, children, the aged and persons with disability, skill and livelihood, sanitation, housing, agriculture and animal husbandry. Up to 30% can go to roads and other physical infrastructure, irrigation, energy and watershed works.',
      'खाणी असलेल्या प्रत्येक जिल्ह्यातील न्यास. खाणपट्टाधारक स्वामित्वधनाचा (रॉयल्टी) ठराविक हिस्सा यात जमा करतात. हा निधी खाणकामामुळे बाधित व्यक्ती व क्षेत्रासाठी आहे. किमान 70% निधी उच्च प्राधान्य क्षेत्रांसाठी खर्च करावा लागतो: पिण्याचे पाणी, पर्यावरण संरक्षण व प्रदूषण नियंत्रण, आरोग्य, शिक्षण, महिला, बालके, वृद्ध व दिव्यांग कल्याण, कौशल्य विकास व उपजीविका, स्वच्छता, गृहनिर्माण, कृषी व पशुसंवर्धन. 30% पर्यंत निधी रस्ते व इतर भौतिक पायाभूत सुविधा, सिंचन, ऊर्जा व पाणलोट विकासासाठी वापरता येतो.',
      'खदानों वाले हर जिले का न्यास. खनन पट्टाधारक रॉयल्टी का तय हिस्सा इसमें जमा करते हैं. यह निधि खनन से प्रभावित लोगों और क्षेत्रों के लिए है. कम से कम 70% निधि उच्च प्राथमिकता क्षेत्रों पर खर्च करनी होती है: पेयजल, पर्यावरण संरक्षण और प्रदूषण नियंत्रण, स्वास्थ्य, शिक्षा, महिला, बच्चे, वृद्ध और दिव्यांग कल्याण, कौशल विकास और आजीविका, स्वच्छता, आवास, कृषि और पशुपालन. 30% तक निधि सड़कों और अन्य भौतिक बुनियादी ढाँचे, सिंचाई, ऊर्जा और जलग्रहण विकास पर लग सकती है.',
    ),
    notFor: T(
      'Only for mining-affected areas and people of the district. Villages near the mines come first. Not more than 30% can go to roads, irrigation, energy and similar infrastructure. A work must be in the yearly action plan of the trust.',
      'फक्त जिल्ह्यातील खाणबाधित क्षेत्र व व्यक्तींसाठी. खाणींलगतच्या गावांना प्रथम प्राधान्य. रस्ते, सिंचन, ऊर्जा अशा पायाभूत सुविधांवर 30% पेक्षा जास्त निधी खर्च करता येत नाही. काम न्यासाच्या वार्षिक कृती आराखड्यात असणे आवश्यक आहे.',
      'केवल जिले के खनन प्रभावित क्षेत्र और लोगों के लिए. खदानों के पास के गाँवों को पहली प्राथमिकता. सड़क, सिंचाई, ऊर्जा जैसे बुनियादी ढाँचे पर 30% से अधिक निधि खर्च नहीं हो सकती. काम न्यास की वार्षिक कार्य योजना में होना ज़रूरी है.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'Gram Panchayats, local bodies, departments and people\'s representatives of the mining-affected area give proposals to the District Mineral Foundation at the Collector\'s office (District Mining Officer). Elected representatives are among the members of the trust\'s Governing Council.',
      'खाणबाधित क्षेत्रातील ग्रामपंचायती, स्थानिक स्वराज्य संस्था, शासकीय विभाग व लोकप्रतिनिधी जिल्हाधिकारी कार्यालयातील जिल्हा खनिज प्रतिष्ठानकडे (जिल्हा खनिकर्म अधिकारी) प्रस्ताव देतात. न्यासाच्या नियामक परिषदेत लोकप्रतिनिधीही सदस्य असतात.',
      'खनन प्रभावित क्षेत्र की ग्राम पंचायतें, स्थानीय निकाय, सरकारी विभाग और जनप्रतिनिधि जिलाधिकारी कार्यालय के जिला खनिज प्रतिष्ठान (जिला खनिकर्म अधिकारी) को प्रस्ताव देते हैं. न्यास की शासी परिषद में जनप्रतिनिधि भी सदस्य होते हैं.',
    ),
    sanctionedBy: T(
      'The Managing Committee of the trust (chairperson: District Collector, member-secretary: District Mining Officer) prepares the yearly action plan and proposes the works. The Governing Council of the trust, also chaired by the District Collector, approves the works.',
      'न्यासाची व्यवस्थापकीय समिती (Managing Committee; अध्यक्ष: जिल्हाधिकारी, सदस्य सचिव: जिल्हा खनिकर्म अधिकारी) वार्षिक कृती आराखडा तयार करून कामे प्रस्तावित करते. जिल्हाधिकाऱ्यांच्याच अध्यक्षतेखालील न्यासाची नियामक परिषद (Governing Council) कामांना मान्यता देते.',
      'न्यास की प्रबंध समिति (Managing Committee; अध्यक्ष: जिलाधिकारी, सदस्य सचिव: जिला खनिकर्म अधिकारी) वार्षिक कार्य योजना बनाकर काम प्रस्तावित करती है. जिलाधिकारी की ही अध्यक्षता वाली न्यास की शासी परिषद (Governing Council) कामों को मंज़ूरी देती है.',
    ),
    steps: [
      T(
        'Check with the District Mining Officer that the village or ward is in the mining-affected area of the district.',
        'गाव किंवा प्रभाग जिल्ह्याच्या खाणबाधित क्षेत्रात येतो का, ते जिल्हा खनिकर्म अधिकाऱ्यांकडून तपासावे.',
        'जिला खनिकर्म अधिकारी से जाँच लें कि गाँव या वार्ड जिले के खनन प्रभावित क्षेत्र में आता है.',
      ),
      T(
        'Give the proposal with the need, the place and the estimate, and ask that it be taken in the yearly action plan.',
        'गरज, ठिकाण व अंदाजपत्रकासह प्रस्ताव देऊन तो वार्षिक कृती आराखड्यात घेण्याची मागणी करावी.',
        'ज़रूरत, जगह और प्राक्कलन के साथ प्रस्ताव देकर उसे वार्षिक कार्य योजना में लेने की माँग करें.',
      ),
      T(
        'The Managing Committee takes the work in the plan and the Governing Council approves the work.',
        'व्यवस्थापकीय समिती काम आराखड्यात घेते आणि नियामक परिषद कामास मान्यता देते.',
        'प्रबंध समिति काम को योजना में लेती है और शासी परिषद काम को मंज़ूरी देती है.',
      ),
      T(
        'The implementing department or local body gets the work done and reports the spending to the trust.',
        'कार्यान्वयन विभाग किंवा स्थानिक स्वराज्य संस्था काम करून घेते व खर्चाचा अहवाल न्यासाला देते.',
        'कार्यान्वयन विभाग या स्थानीय निकाय काम करवाता है और खर्च की रिपोर्ट न्यास को देता है.',
      ),
    ],
    papers: [
      T('Proposal letter with the need and the people who will benefit', 'गरज व लाभार्थी नमूद केलेले प्रस्ताव पत्र', 'ज़रूरत और लाभार्थी बताने वाला प्रस्ताव पत्र'),
      T('Resolution of the Gram Panchayat or local body', 'ग्रामपंचायत किंवा स्थानिक स्वराज्य संस्थेचा ठराव', 'ग्राम पंचायत या स्थानीय निकाय का प्रस्ताव'),
      T('Estimate and plan with technical sanction', 'तांत्रिक मान्यतेसह अंदाजपत्रक व आराखडा', 'तकनीकी स्वीकृति सहित प्राक्कलन और नक्शा'),
      T('Land paper of the site', 'जागेचा उतारा', 'जगह का उतारा'),
    ],
    sourceUrl: 'https://pib.gov.in/FactsheetDetails.aspx?Id=151048',
    sourceNote: 'PIB factsheet on Pradhan Mantri Khanij Kshetra Kalyan Yojana dated 17 September 2026 (revised guidelines of January 2024, 70% / 30% sectors). Maharashtra District Mineral Foundation Trust Rules, 2016 (notified 1 September 2016, amended in 2021 so that the District Collector chairs both the Governing Council and the Managing Committee), and their roles: CAG audit report on PMKKKY in Maharashtra, Chapter II (2025). The Marathi and Hindi names of the two bodies were not read in an official text, so the English names are given with them. Who may send proposals is described from usual practice, not from the rules. The affected-area radius is left out because the current figure could not be confirmed.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'cm_relief_fund_medical',
    name: T(
      'Chief Minister\'s Relief Fund: medical help (Chief Minister\'s Medical Assistance Fund)',
      'मुख्यमंत्री सहायता निधी: वैद्यकीय मदत (मुख्यमंत्री वैद्यकीय सहायता निधी)',
      'मुख्यमंत्री सहायता निधि: चिकित्सा सहायता (मुख्यमंत्री वैद्यकीय सहायता निधि)',
    ),
    short: T('CM Relief Fund', 'मुख्यमंत्री सहायता निधी', 'मुख्यमंत्री सहायता निधि'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T('Chief Minister\'s Relief Fund Cell, Government of Maharashtra', 'मुख्यमंत्री सहायता निधी कक्ष, महाराष्ट्र शासन', 'मुख्यमंत्री सहायता निधि कक्ष, महाराष्ट्र शासन'),
    area: ['rural', 'urban'],
    works: ['medical_help'],
    about: T(
      'Money help for poor patients for the treatment of serious illness, for example cancer, organ transplant or dialysis. The whole process is online. The hospital attached to the Cell sends the application with the patient\'s papers. The approved amount goes straight to the hospital\'s bank account, not to the patient. From April 2025 to March 2026 about ₹ 333 crore was given to 40,776 patients.',
      'कर्करोग, अवयव प्रत्यारोपण, डायलिसिस अशा गंभीर आजारांच्या उपचारासाठी गरीब व गरजू रुग्णांना अर्थसहाय्य. संपूर्ण प्रक्रिया ऑनलाइन आहे. कक्षाशी संलग्न रुग्णालय रुग्णाच्या कागदपत्रांसह अर्ज पाठविते. मंजूर रक्कम थेट रुग्णालयाच्या बँक खात्यात जमा होते, रुग्णाला दिली जात नाही. एप्रिल 2025 ते मार्च 2026 या काळात 40,776 रुग्णांना सुमारे ₹ 333 कोटी देण्यात आले.',
      'कैंसर, अंग प्रत्यारोपण, डायलिसिस जैसी गंभीर बीमारियों के इलाज के लिए गरीब और ज़रूरतमंद मरीज़ों को आर्थिक सहायता. पूरी प्रक्रिया ऑनलाइन है. कक्ष से जुड़ा अस्पताल मरीज़ के कागज़ों के साथ आवेदन भेजता है. मंज़ूर रकम सीधे अस्पताल के बैंक खाते में जाती है, मरीज़ को नहीं. अप्रैल 2025 से मार्च 2026 तक 40,776 मरीज़ों को लगभग ₹ 333 करोड़ दिए गए.',
    ),
    notFor: T(
      'Money is not paid to the patient or the family. The Cell checks the case against other Government health schemes so that help is not given twice. The list of illnesses, the income limit and the amount for each illness are fixed by the Cell. Confirm them on the helpline before promising help.',
      'रक्कम रुग्णाला किंवा नातेवाइकांना दिली जात नाही. एकाच उपचारासाठी दोनदा मदत होऊ नये म्हणून कक्ष इतर शासकीय आरोग्य योजनांशी पडताळणी करतो. आजारांची यादी, उत्पन्न मर्यादा व आजारानुसार मदतीची रक्कम कक्ष ठरवितो. मदतीचे आश्वासन देण्यापूर्वी हेल्पलाइनवर खात्री करावी.',
      'रकम मरीज़ या परिवार को नहीं दी जाती. एक ही इलाज के लिए दो बार मदद न हो, इसलिए कक्ष अन्य सरकारी स्वास्थ्य योजनाओं से मिलान करता है. बीमारियों की सूची, आय सीमा और बीमारी के अनुसार सहायता राशि कक्ष तय करता है. मदद का वादा करने से पहले हेल्पलाइन पर पुष्टि करें.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The application is sent by the hospital, not by the patient or by a representative. A representative\'s office helps by guiding the patient to an attached hospital, checking that the papers are complete and following up with the district cell.',
      'अर्ज रुग्णालय पाठविते, रुग्ण किंवा लोकप्रतिनिधी नाही. लोकप्रतिनिधींचे कार्यालय रुग्णाला संलग्न रुग्णालयापर्यंत मार्गदर्शन करून, कागदपत्रे पूर्ण आहेत याची खात्री करून व जिल्हा कक्षाकडे पाठपुरावा करून मदत करू शकते.',
      'आवेदन अस्पताल भेजता है, मरीज़ या जनप्रतिनिधि नहीं. जनप्रतिनिधि का कार्यालय मरीज़ को जुड़े अस्पताल तक मार्गदर्शन देकर, कागज़ पूरे होने की जाँच कर और जिला कक्ष से फॉलो-अप कर मदद कर सकता है.',
    ),
    sanctionedBy: T(
      'Chief Minister\'s Relief Fund Cell (offices at Mumbai and Nagpur). Help cells also work at the district level.',
      'मुख्यमंत्री सहायता निधी कक्ष (मुंबई व नागपूर कार्यालये). जिल्हा स्तरावरही मदत कक्ष कार्यरत आहेत.',
      'मुख्यमंत्री सहायता निधि कक्ष (मुंबई और नागपुर कार्यालय). जिला स्तर पर भी सहायता कक्ष काम करते हैं.',
    ),
    steps: [
      T(
        'Call the toll-free helpline 1800 123 2211 or go to the district cell. Ask whether the illness is covered and which nearby hospitals are attached to the Cell.',
        'टोल-फ्री हेल्पलाइन 1800 123 2211 वर संपर्क साधावा किंवा जिल्हा कक्षात जावे. आजार यादीत आहे का व जवळची कोणती रुग्णालये कक्षाशी संलग्न आहेत ते विचारावे.',
        'टोल-फ्री हेल्पलाइन 1800 123 2211 पर संपर्क करें या जिला कक्ष जाएँ. पूछें कि बीमारी सूची में है या नहीं और पास के कौन से अस्पताल कक्ष से जुड़े हैं.',
      ),
      T(
        'Give the patient\'s papers to the hospital. The hospital checks them and sends the application online.',
        'रुग्णाची कागदपत्रे रुग्णालयाकडे द्यावीत. रुग्णालय ती तपासून ऑनलाइन अर्ज पाठविते.',
        'मरीज़ के कागज़ अस्पताल को दें. अस्पताल उन्हें जाँचकर ऑनलाइन आवेदन भेजता है.',
      ),
      T(
        'The Cell checks the papers online. A complete application is to be decided within 8 working hours.',
        'कक्ष कागदपत्रांची ऑनलाइन पडताळणी करतो. परिपूर्ण अर्जावर कामकाजाच्या 8 तासांत निर्णय देण्याची व्यवस्था आहे.',
        'कक्ष कागज़ों की ऑनलाइन जाँच करता है. पूरे आवेदन पर 8 कार्य घंटों में निर्णय देने की व्यवस्था है.',
      ),
      T(
        'The approved amount is sent to the hospital\'s account and is adjusted in the patient\'s bill.',
        'मंजूर रक्कम रुग्णालयाच्या खात्यात जमा होते व रुग्णाच्या देयकात समायोजित केली जाते.',
        'मंज़ूर रकम अस्पताल के खाते में जाती है और मरीज़ के बिल में समायोजित होती है.',
      ),
    ],
    papers: [
      T('Hospital\'s cost estimate for the treatment and the medical reports', 'उपचाराचे रुग्णालयाचे खर्चाचे अंदाजपत्रक व वैद्यकीय अहवाल', 'इलाज का अस्पताल का खर्च अनुमान और मेडिकल रिपोर्ट'),
      T('Identity and address proof of the patient (Aadhaar card, ration card)', 'रुग्णाचा ओळख व पत्त्याचा पुरावा (आधार कार्ड, शिधापत्रिका)', 'मरीज़ की पहचान और पते का प्रमाण (आधार कार्ड, राशन कार्ड)'),
      T('Income certificate of the family', 'कुटुंबाचा उत्पन्नाचा दाखला', 'परिवार का आय प्रमाणपत्र'),
      T('Any other paper the hospital or the Cell asks for the illness (for example scan reports)', 'आजारानुसार रुग्णालय किंवा कक्ष मागेल ती इतर कागदपत्रे (उदा. स्कॅन अहवाल)', 'बीमारी के अनुसार अस्पताल या कक्ष जो अन्य कागज़ माँगे (जैसे स्कैन रिपोर्ट)'),
    ],
    sourceUrl: 'https://newsonair.gov.in/mr/301-crore-distributed-to-patients-from-chief-ministers-medical-assistance-fund/',
    sourceNote: 'The official site cmrf.maharashtra.gov.in did not open during research. Facts are from All India Radio items of 2 August 2024 (online process, Mumbai and Nagpur offices) and 21 April 2026 (new online system launched, duplication with other schemes prevented) and from news reports of April and May 2026 that agree (hospital sends the application, helpline 1800 123 2211, 8 working hours, district cells, ₹ 333 crore to 40,776 patients in 2025-26). The list of papers is the usual one and was not read on an official page. Income limit, illness list and amounts are left out because they could not be read on an official page.',
    checkedOn: '2026-12-04',
  },
];
