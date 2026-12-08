// Other village schemes: basic amenities suggested by representatives (2515-1238), Anganwadi works from the
// district plan, and solar power for farm feeders.
// Every fact here was read on the source named in sourceNote on 2026-12-04.
import { T, type FundScheme } from '../types';

export const RURAL_OTHER: FundScheme[] = [
  {
    id: 'gramin_mulbhut_suvidha_2515',
    name: T(
      'Basic amenities inside villages suggested by people\'s representatives (head 2515-1238)',
      'मा. लोकप्रतिनिधींनी सुचविलेल्या ग्रामीण भागातील गावांतर्गत मूलभूत सुविधा पुरविणे (लेखाशीर्ष 2515-1238)',
      'जनप्रतिनिधियों द्वारा सुझाई गई ग्रामीण क्षेत्र के गाँवों की अंदरूनी मूलभूत सुविधाएँ (लेखाशीर्ष 2515-1238)',
    ),
    short: T('2515', '2515 (पंचवीस पंधरा) मूलभूत सुविधा', '2515 (पच्चीस पंद्रह) मूलभूत सुविधा'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T('Rural Development and Panchayat Raj Department', 'ग्रामविकास आणि पंचायत राज विभाग', 'ग्राम विकास और पंचायत राज विभाग'),
    area: ['rural'],
    works: [
      'internal_road', 'drainage', 'crematorium', 'compound_wall', 'gp_office', 'market_shed', 'solid_waste', 'tree_plantation',
      'community_hall', 'gym', 'bus_shelter', 'library_study', 'lake_river', 'garden_park', 'street_light', 'memorial_statue',
    ],
    about: T(
      'State scheme, running since 2008-09, that gives money for basic amenities inside villages when a people\'s representative asks for them. People call it "2515". The present procedure is from the Government Resolution of 27 March 2015, with later orders. Works are chosen and approved by the Government in Mumbai. The order with the names of the works and the amount for each is sent to the Zilla Parishad or the Public Works Department, which gets the work done. Works include village roads and paver blocks, drains, crematorium and burial ground improvement, compound wall, Gram Panchayat office, weekly market facilities, garbage depot, tree plantation, community hall or samaj mandir, gymnasium, passenger shelter, library, river ghat, garden, street lights and chowk beautification.',
      'लोकप्रतिनिधींनी मागणी केलेल्या गावांतर्गत मूलभूत सुविधांसाठी निधी देणारी, सन 2008-09 पासून सुरू असलेली राज्य योजना. तिला "2515" म्हणून ओळखले जाते. सध्याची कार्यपद्धती 27 मार्च 2015 च्या शासन निर्णयानुसार व त्यानंतरच्या आदेशांनुसार आहे. कामांची निवड व मान्यता शासन स्तरावर (मंत्रालय) होते. कामांची नावे व प्रत्येक कामाची रक्कम असलेला आदेश जिल्हा परिषद किंवा सार्वजनिक बांधकाम विभागाकडे येतो व ती यंत्रणा काम करून घेते. यात गावांतर्गत रस्ते व पेव्हर ब्लॉक, गटारे, स्मशानभूमी व दफनभूमी सुधारणा, संरक्षक भिंत, ग्रामपंचायत कार्यालय, आठवडी बाजार सुविधा, कचरा डेपो, वृक्षारोपण, सामाजिक सभागृह किंवा समाज मंदिर, व्यायामशाळा, प्रवासी निवारा, वाचनालय, नदीघाट, बगीचा, पथदिवे आणि चौक सुशोभीकरण अशी कामे घेता येतात.',
      'जनप्रतिनिधियों की माँग पर गाँव की अंदरूनी मूलभूत सुविधाओं के लिए पैसा देने वाली, वर्ष 2008-09 से चल रही राज्य योजना. इसे "2515" के नाम से जाना जाता है. मौजूदा प्रक्रिया 27 मार्च 2015 के शासन निर्णय और उसके बाद के आदेशों के अनुसार है. कामों का चयन और मंजूरी सरकार के स्तर पर (मंत्रालय) होती है. कामों के नाम और हर काम की रकम वाला आदेश जिला परिषद या सार्वजनिक निर्माण विभाग को आता है और वही एजेंसी काम करवाती है. इसमें गाँव की अंदरूनी सड़कें और पेवर ब्लॉक, नालियाँ, श्मशान और कब्रिस्तान सुधार, चारदीवारी, ग्राम पंचायत कार्यालय, साप्ताहिक बाजार सुविधा, कचरा डिपो, वृक्षारोपण, सामुदायिक भवन या समाज मंदिर, व्यायामशाला, यात्री प्रतीक्षालय, पुस्तकालय, नदी घाट, बगीचा, स्ट्रीट लाइट और चौक सौंदर्यीकरण जैसे काम लिए जा सकते हैं.',
    ),
    notFor: T(
      'This is not a fixed yearly fund of any representative. Works are sanctioned only within the budget provision of the year. The work must be on land owned by the Gram Panchayat. For a road, an extract of Gram Panchayat Form No. 26 in which the road is recorded is needed. If the cost goes above the sanctioned amount, the Gram Panchayat bears the extra. Upkeep after completion is the Gram Panchayat\'s job. News reports of February and July 2026 say that, under a Rural Development Department order, such works now get priority only in villages that have an approved cremation or burial ground. One report adds that other works may not be approved until work on a cremation ground starts. Check this with the Zilla Parishad.',
      'हा कोणत्याही लोकप्रतिनिधीचा ठरावीक वार्षिक निधी नाही. कामे त्या वर्षाच्या उपलब्ध अर्थसंकल्पीय तरतुदीच्या मर्यादेतच मंजूर होतात. काम ग्रामपंचायतीच्या मालकीच्या जागेवरच घेता येते. रस्त्याचे काम असल्यास त्या रस्त्याची नोंद असलेला ग्रामपंचायत नमुना नं. 26 चा उतारा लागतो. खर्च मंजूर रकमेपेक्षा वाढल्यास जादा खर्च ग्रामपंचायतीला करावा लागतो. काम पूर्ण झाल्यावर देखभाल व दुरुस्ती ग्रामपंचायतीची जबाबदारी असते. फेब्रुवारी व जुलै 2026 च्या वृत्तांनुसार ग्रामविकास विभागाच्या आदेशामुळे आता मान्यताप्राप्त स्मशानभूमी किंवा दफनभूमी असलेल्या गावांतील कामांनाच प्राधान्य मिळते. स्मशानभूमीचे काम सुरू होईपर्यंत इतर कामांना मान्यता मिळणार नाही, असेही एका वृत्तात म्हटले आहे. याची जिल्हा परिषदेकडे खात्री करावी.',
      'यह किसी जनप्रतिनिधि की तय वार्षिक निधि नहीं है. काम उस वर्ष के उपलब्ध बजट प्रावधान के भीतर ही मंजूर होते हैं. काम ग्राम पंचायत की अपनी ज़मीन पर ही लिया जा सकता है. सड़क के काम के लिए ग्राम पंचायत नमूना नं. 26 का वह उतारा चाहिए जिसमें सड़क दर्ज हो. खर्च मंज़ूर रकम से बढ़े तो अतिरिक्त खर्च ग्राम पंचायत को उठाना पड़ता है. काम पूरा होने पर रखरखाव ग्राम पंचायत की ज़िम्मेदारी है. फरवरी और जुलाई 2026 की खबरों के अनुसार ग्राम विकास विभाग के आदेश से अब मान्य श्मशान या कब्रिस्तान वाले गाँवों के कामों को ही प्राथमिकता मिलती है. एक खबर में यह भी कहा गया है कि श्मशान का काम शुरू होने तक दूसरे कामों को मंज़ूरी नहीं मिलेगी. इसकी पुष्टि जिला परिषद से कर लें.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'A Member of Parliament, a Member of the Legislature, or a member of the Zilla Parishad, Panchayat Samiti or Gram Panchayat, by a written letter to the Government. A Sarpanch gives the demand, with the papers, to such a representative.',
      'खासदार, आमदार किंवा जिल्हा परिषद, पंचायत समिती व ग्रामपंचायत सदस्य, शासनाकडे लेखी निवेदनाद्वारे. सरपंचांनी आवश्यक कागदपत्रांसह मागणी अशा लोकप्रतिनिधींकडे द्यावी.',
      'सांसद, विधायक या जिला परिषद, पंचायत समिति और ग्राम पंचायत के सदस्य, शासन को लिखित निवेदन द्वारा. सरपंच ज़रूरी कागज़ों के साथ माँग ऐसे जनप्रतिनिधि को दें.',
    ),
    sanctionedBy: T(
      'Rural Development Department, with the approval of the Minister (Rural Development), within the budget provision. It issues the administrative approval order naming the works.',
      'ग्रामविकास विभाग, मा. मंत्री (ग्रामविकास) यांच्या मान्यतेने, उपलब्ध अर्थसंकल्पीय तरतुदीच्या मर्यादेत. विभाग कामांची नावे असलेला प्रशासकीय मान्यता आदेश काढतो.',
      'ग्राम विकास विभाग, मंत्री (ग्राम विकास) की मंजूरी से, उपलब्ध बजट प्रावधान के भीतर. विभाग कामों के नाम वाला प्रशासनिक स्वीकृति आदेश जारी करता है.',
    ),
    steps: [
      T(
        'The Gram Panchayat passes a resolution for the work and keeps ready the land extract, the site map and a rough estimate. For a road, also the Form No. 26 extract.',
        'ग्रामपंचायत कामाचा ठराव करते आणि जागेचा उतारा, स्थळदर्शक नकाशा व ढोबळ अंदाजपत्रक तयार ठेवते. रस्त्यासाठी नमुना नं. 26 चा उताराही.',
        'ग्राम पंचायत काम का प्रस्ताव पारित करती है और ज़मीन का उतारा, स्थल नक्शा और मोटा प्राक्कलन तैयार रखती है. सड़क के लिए नमूना नं. 26 का उतारा भी.',
      ),
      T(
        'The representative gives a written letter to the Minister (Rural Development) or the Rural Development Department, naming the village, the work and the amount.',
        'लोकप्रतिनिधीने गाव, काम व रक्कम नमूद करून मा. मंत्री (ग्रामविकास) किंवा ग्रामविकास विभागाकडे लेखी निवेदन द्यावे.',
        'जनप्रतिनिधि गाँव, काम और राशि बताकर मंत्री (ग्राम विकास) या ग्राम विकास विभाग को लिखित निवेदन दें.',
      ),
      T(
        'The department sanctions the works within the budget provision by a Government order that names each work, its amount and the executing agency: the Zilla Parishad or the Public Works Department.',
        'विभाग उपलब्ध तरतुदीच्या मर्यादेत शासन आदेशाद्वारे कामे मंजूर करतो. आदेशात प्रत्येक काम, त्याची रक्कम व कार्यान्वयन यंत्रणा (जिल्हा परिषद किंवा सार्वजनिक बांधकाम विभाग) नमूद असते.',
        'विभाग उपलब्ध प्रावधान के भीतर शासन आदेश से काम मंजूर करता है. आदेश में हर काम, उसकी रकम और कार्यान्वयन एजेंसी (जिला परिषद या सार्वजनिक निर्माण विभाग) लिखी होती है.',
      ),
      T(
        'The agency prepares the detailed estimate, gets technical sanction, tenders the work and gives the work order.',
        'यंत्रणा सविस्तर अंदाजपत्रक तयार करून तांत्रिक मान्यता घेते, निविदा काढते आणि कार्यारंभ आदेश देते.',
        'एजेंसी विस्तृत प्राक्कलन बनाकर तकनीकी स्वीकृति लेती है, निविदा निकालती है और कार्यारंभ आदेश देती है.',
      ),
      T(
        'The work is to be finished in about 6 months and is then handed to the Gram Panchayat for upkeep.',
        'काम साधारणपणे 6 महिन्यांत पूर्ण करून देखभालीसाठी ग्रामपंचायतीकडे सोपविले जाते.',
        'काम लगभग 6 महीने में पूरा कर रखरखाव के लिए ग्राम पंचायत को सौंपा जाता है.',
      ),
    ],
    papers: [
      T('Letter of the representative naming the village, the work and the amount', 'गाव, काम व रक्कम नमूद केलेले लोकप्रतिनिधीचे शिफारस पत्र', 'गाँव, काम और राशि बताने वाला जनप्रतिनिधि का सिफारिश पत्र'),
      T('Gram Panchayat resolution for the work', 'कामाबाबत ग्रामपंचायतीचा ठराव', 'काम के बारे में ग्राम पंचायत का प्रस्ताव'),
      T('Extract showing the land is owned by the Gram Panchayat', 'जागा ग्रामपंचायतीच्या मालकीची असल्याचा उतारा', 'ज़मीन ग्राम पंचायत की होने का उतारा'),
      T('For a road: extract of Gram Panchayat Form No. 26 in which the road is recorded', 'रस्त्यासाठी: रस्त्याची नोंद असलेला ग्रामपंचायत नमुना नं. 26 चा उतारा', 'सड़क के लिए: ग्राम पंचायत नमूना नं. 26 का उतारा, जिसमें सड़क दर्ज हो'),
      T('Site map, rough estimate and photographs of the site', 'स्थळदर्शक नकाशा, ढोबळ अंदाजपत्रक व जागेची छायाचित्रे', 'स्थल नक्शा, मोटा प्राक्कलन और जगह की तस्वीरें'),
    ],
    sourceUrl: 'https://rdd.maharashtra.gov.in/scheme/%e0%a4%ae%e0%a4%be-%e0%a4%b2%e0%a5%8b%e0%a4%95%e0%a4%aa%e0%a5%8d%e0%a4%b0%e0%a4%a4%e0%a4%bf%e0%a4%a8%e0%a4%bf%e0%a4%a7%e0%a5%80%e0%a4%82%e0%a4%a8%e0%a5%80-%e0%a4%b8%e0%a5%81%e0%a4%9a%e0%a4%b5/',
    sourceNote: 'Rural Development Department scheme page for head 2515-1238 (updated 29 January 2025), citing GR No. Vikas-2015/Pra.Kra.52/Yo-6 dated 27 March 2015 (since 2008-09, who recommends, Minister\'s approval, ZP or PWD as agency, list of works). Gram Panchayat land, extract of G.P. Form No. 26 recording the road, site map and the order sent to the Zilla Parishad: district scheme note "2515-1238 works suggested by people\'s representatives" (cdnbbsr.s3waas.gov.in, June 2025). Six months, extra cost and upkeep by the Gram Panchayat: Gram Panchayat Department page of Zilla Parishad Thane (April 2025). Cremation-ground priority: PTI report of 25 February 2026 (Minister\'s written reply in the Assembly on a GR of 23 February 2026) and Free Press Journal of 20 July 2026 (no administrative approval for other works until a cremation ground work starts); the GR itself was not found. This entry joins two earlier entries for the same scheme.',
    checkedOn: '2026-12-08',
  },
  {
    id: 'dpc_women_child_3pc_anganwadi',
    name: T(
      'District Annual Plan: 3% reserved for the women and child empowerment scheme (Anganwadi building and repairs)',
      'जिल्हा वार्षिक योजना (सर्वसाधारण): महिला व बाल सशक्तीकरण योजनेसाठी राखीव 3% निधी (अंगणवाडी इमारत व दुरुस्ती)',
      'जिला वार्षिक योजना (सामान्य): महिला एवं बाल सशक्तिकरण योजना के लिए आरक्षित 3% निधि (आंगनवाड़ी भवन और मरम्मत)',
    ),
    short: T('Anganwadi from district plan 3%', 'अंगणवाडी: जिल्हा नियोजन 3% निधी', 'आंगनवाड़ी: जिला योजना 3% निधि'),
    kind: 'district_plan',
    scope: 'maharashtra',
    department: T('Women and Child Development Department, with the District Planning Committee', 'महिला व बाल विकास विभाग, जिल्हा नियोजन समितीसह', 'महिला एवं बाल विकास विभाग, जिला नियोजन समिति के साथ'),
    area: ['rural', 'urban'],
    works: ['anganwadi'],
    about: T(
      'By the Women and Child Development Department Government Resolution of 31 January 2022, at least 3% of the District Annual Plan (General) is kept every year for the women and child empowerment scheme. For Anganwadi centres it covers new building, extension, special repairs, water supply, electricity, modern kitchen, a separate waiting room for mothers and a compound wall.',
      'महिला व बाल विकास विभागाच्या 31 जानेवारी 2022 च्या शासन निर्णयानुसार जिल्हा वार्षिक योजना (सर्वसाधारण) मधील किमान 3% निधी दरवर्षी महिला व बाल सशक्तीकरण योजनेसाठी राखून ठेवला जातो. अंगणवाडी केंद्रांसाठी यात नवीन इमारत बांधकाम, इमारतीचे विस्तारीकरण, विशेष दुरुस्ती, पाणीपुरवठा, वीजपुरवठा, स्वयंपाकघराचे आधुनिकीकरण, मातांसाठी स्वतंत्र प्रतीक्षागृह आणि संरक्षक भिंत ही कामे येतात.',
      'महिला एवं बाल विकास विभाग के 31 जनवरी 2022 के शासन निर्णय के अनुसार जिला वार्षिक योजना (सामान्य) का कम से कम 3% हर वर्ष महिला एवं बाल सशक्तिकरण योजना के लिए रखा जाता है। आंगनवाड़ी केंद्रों के लिए इसमें नया भवन, विस्तार, विशेष मरम्मत, जल आपूर्ति, बिजली, रसोई का आधुनिकीकरण, माताओं के लिए अलग प्रतीक्षा कक्ष और चारदीवारी के काम आते हैं।',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The District Programme Officer (Integrated Child Development Services) prepares the proposal, with the approval of the Commissioner, Integrated Child Development Services, and places it before the District Planning Committee. Representatives and the Gram Panchayat give their demand to that officer.',
      'जिल्हा कार्यक्रम अधिकारी (एकात्मिक बाल विकास सेवा योजना) आयुक्त, एकात्मिक बाल विकास सेवा योजना यांच्या मान्यतेने प्रस्ताव तयार करून जिल्हा नियोजन समितीकडे सादर करतात. लोकप्रतिनिधी व ग्रामपंचायत यांनी आपली मागणी त्या अधिकाऱ्यांकडे द्यावी.',
      'जिला कार्यक्रम अधिकारी (एकीकृत बाल विकास सेवा योजना) आयुक्त, एकीकृत बाल विकास सेवा योजना की मंजूरी से प्रस्ताव बनाकर जिला नियोजन समिति के सामने रखते हैं। जनप्रतिनिधि और ग्राम पंचायत अपनी माँग उस अधिकारी को दें।',
    ),
    sanctionedBy: T(
      'The District Collector gives administrative approval. The competent engineer of the Public Works Department gives technical sanction.',
      'प्रशासकीय मान्यता जिल्हाधिकारी देतात. तांत्रिक मान्यता सार्वजनिक बांधकाम विभागाचे सक्षम अधिकारी देतात.',
      'प्रशासकीय स्वीकृति जिलाधिकारी देते हैं। तकनीकी स्वीकृति सार्वजनिक निर्माण विभाग के सक्षम अधिकारी देते हैं।',
    ),
    limit: T(
      'At least 3% of the District Annual Plan (General) of the district in a year, for all works of the women and child empowerment scheme together.',
      'जिल्ह्याच्या जिल्हा वार्षिक योजना (सर्वसाधारण) च्या किमान 3% निधी, महिला व बाल सशक्तीकरण योजनेतील सर्व कामांसाठी मिळून.',
      'जिले की जिला वार्षिक योजना (सामान्य) का कम से कम 3%, महिला एवं बाल सशक्तिकरण योजना के सभी कामों के लिए मिलाकर।',
    ),
    steps: [
      T(
        'Pass a Gram Panchayat resolution for the Anganwadi building or repair and keep the site ready.',
        'अंगणवाडी इमारत किंवा दुरुस्तीसाठी ग्रामपंचायतीचा ठराव करा आणि जागा तयार ठेवा.',
        'आंगनवाड़ी भवन या मरम्मत के लिए ग्राम पंचायत का प्रस्ताव करें और जगह तैयार रखें।',
      ),
      T(
        'Give the demand to the Child Development Project Officer of the taluka and the District Programme Officer at the Zilla Parishad.',
        'मागणी तालुक्याचे बाल विकास प्रकल्प अधिकारी व जिल्हा परिषदेतील जिल्हा कार्यक्रम अधिकारी यांच्याकडे द्या.',
        'माँग तालुका के बाल विकास परियोजना अधिकारी और जिला परिषद के जिला कार्यक्रम अधिकारी को दें।',
      ),
      T(
        'The District Programme Officer puts the work in the yearly proposal to the District Planning Committee. Members of the committee can press for it there.',
        'जिल्हा कार्यक्रम अधिकारी हे काम जिल्हा नियोजन समितीकडील वार्षिक प्रस्तावात घेतात. समितीचे सदस्य तेथे त्याचा पाठपुरावा करू शकतात.',
        'जिला कार्यक्रम अधिकारी यह काम जिला नियोजन समिति के वार्षिक प्रस्ताव में लेते हैं। समिति के सदस्य वहाँ इसके लिए जोर दे सकते हैं।',
      ),
      T(
        'After technical sanction and the administrative approval of the Collector, the work is carried out through the Public Works Department.',
        'तांत्रिक मान्यता व जिल्हाधिकाऱ्यांची प्रशासकीय मान्यता मिळाल्यानंतर काम सार्वजनिक बांधकाम विभागामार्फत केले जाते.',
        'तकनीकी स्वीकृति और जिलाधिकारी की प्रशासकीय स्वीकृति के बाद काम सार्वजनिक निर्माण विभाग के माध्यम से होता है।',
      ),
    ],
    papers: [
      T('Gram Panchayat resolution', 'ग्रामपंचायतीचा ठराव', 'ग्राम पंचायत का प्रस्ताव'),
      T('Proof of the site for the Anganwadi (Gram Panchayat or government land)', 'अंगणवाडीसाठीच्या जागेचा पुरावा (ग्रामपंचायतीची किंवा शासकीय जागा)', 'आंगनवाड़ी की जगह का प्रमाण (ग्राम पंचायत या सरकारी जमीन)'),
      T('Anganwadi centre number and the number of children enrolled', 'अंगणवाडी केंद्र क्रमांक व पटावरील बालकांची संख्या', 'आंगनवाड़ी केंद्र क्रमांक और नामांकित बच्चों की संख्या'),
      T('Photographs of the present building or site', 'सध्याच्या इमारतीची किंवा जागेची छायाचित्रे', 'मौजूदा भवन या जगह की तस्वीरें'),
    ],
    sourceUrl: 'https://cdnbbsr.s3waas.gov.in/s323af4b45f1e166141a790d1a3126e77a/uploads/2025/08/20250812776657335.pdf',
    sourceNote: 'Women and Child Development Department GR dated 31 January 2022 on keeping at least 3% of the District Annual Plan (General) for the women and child empowerment scheme (district website copy, uploaded August 2025)',
    checkedOn: '2026-12-04',
  },
  {
    id: 'mskvy_2',
    name: T('Mukhyamantri Saur Krushi Vahini Yojana 2.0 (solar power for farm feeders)', 'मुख्यमंत्री सौर कृषी वाहिनी योजना 2.0', 'मुख्यमंत्री सौर कृषि वाहिनी योजना 2.0 (कृषि फीडरों के लिए सौर ऊर्जा)'),
    short: T('MSKVY 2.0', 'सौर कृषी वाहिनी 2.0', 'सौर कृषि वाहिनी 2.0'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T(
      'Maharashtra State Electricity Distribution Company Limited (Mahavitaran), under the Energy Department of the State',
      'महाराष्ट्र राज्य विद्युत वितरण कंपनी मर्यादित (महावितरण), राज्य शासनाच्या ऊर्जा विभागांतर्गत',
      'महाराष्ट्र राज्य विद्युत वितरण कंपनी (महावितरण), राज्य शासन के ऊर्जा विभाग के अंतर्गत',
    ),
    area: ['rural'],
    works: ['solar_project'],
    about: T(
      'Solar power plants are set up by developers near farm load sub-stations, within about 5 to 10 km, so that farm pumps get power in the day. Land is taken on lease. The Gram Panchayat in whose area a plant comes up gets a yearly grant. The scheme is tied to the central PM-KUSUM scheme (component C).',
      'शेतीपंपांना दिवसा वीज मिळावी यासाठी कृषी भार असलेल्या उपकेंद्रांजवळ, साधारण 5 ते 10 किलोमीटरच्या परिघात, विकासकांमार्फत सौर ऊर्जा प्रकल्प उभारले जातात. जमीन भाडेपट्ट्याने घेतली जाते. ज्या ग्रामपंचायतीच्या हद्दीत प्रकल्प उभा राहतो तिला दरवर्षी अनुदान मिळते. ही योजना केंद्राच्या पीएम-कुसुम योजनेच्या घटक "क" शी जोडलेली आहे.',
      'कृषि पंपों को दिन में बिजली मिले इसके लिए कृषि भार वाले उपकेंद्रों के पास, लगभग 5 से 10 किलोमीटर के दायरे में, डेवलपर कंपनियों के माध्यम से सौर ऊर्जा संयंत्र लगाए जाते हैं। जमीन पट्टे पर ली जाती है। जिस ग्राम पंचायत के क्षेत्र में संयंत्र लगता है उसे हर वर्ष अनुदान मिलता है। यह योजना केंद्र की पीएम-कुसुम योजना के घटक "सी" से जुड़ी है।',
    ),
    notFor: T(
      'This is not a fund for solar lights or solar panels on village buildings. A representative cannot sanction a plant. The plants are given to developers by Mahavitaran.',
      'हा गावातील इमारतींवरील सौर पॅनल किंवा सौर दिव्यांसाठीचा निधी नाही. लोकप्रतिनिधी प्रकल्प मंजूर करू शकत नाही. प्रकल्प महावितरणमार्फत विकासकांना दिले जातात.',
      'यह गाँव के भवनों पर सोलर पैनल या सोलर लाइट की निधि नहीं है। जनप्रतिनिधि संयंत्र मंजूर नहीं कर सकता। संयंत्र महावितरण के माध्यम से डेवलपर कंपनियों को दिए जाते हैं।',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'Farmers and land owners near the sub-station offer land on lease. Government or public land can also be leased for the plant.',
      'उपकेंद्राजवळील शेतकरी व जमीनमालक जमीन भाडेपट्ट्याने देतात. शासकीय किंवा सार्वजनिक जमीनही प्रकल्पासाठी भाडेपट्ट्याने देता येते.',
      'उपकेंद्र के पास के किसान और जमीन मालिक जमीन पट्टे पर देते हैं। सरकारी या सार्वजनिक जमीन भी संयंत्र के लिए पट्टे पर दी जा सकती है।',
    ),
    sanctionedBy: T(
      'Maharashtra State Electricity Distribution Company Limited (Mahavitaran) and its nodal agency for the scheme',
      'महाराष्ट्र राज्य विद्युत वितरण कंपनी मर्यादित (महावितरण) व योजनेसाठीची तिची नोडल यंत्रणा',
      'महाराष्ट्र राज्य विद्युत वितरण कंपनी (महावितरण) और योजना के लिए उसकी नोडल एजेंसी',
    ),
    limit: T(
      'Gram Panchayat: grant of ₹ 5 lakh a year for 3 years from the start of the plant. Private land: lease rent of ₹ 1,25,000 per hectare a year or 6% of the ready reckoner rate, whichever is more, with a 3% rise every year.',
      'ग्रामपंचायत: प्रकल्प कार्यान्वित झाल्यापासून 3 वर्षे दरवर्षी ₹ 5 लाख अनुदान. खासगी जमीन: प्रति हेक्टर दरवर्षी ₹ 1,25,000 किंवा रेडी रेकनर दराच्या 6%, यापैकी जे जास्त असेल ते भाडे, दरवर्षी 3% वाढीसह.',
      'ग्राम पंचायत: संयंत्र चालू होने से 3 वर्ष तक हर वर्ष ₹ 5 लाख अनुदान। निजी जमीन: प्रति हेक्टेयर हर वर्ष ₹ 1,25,000 या रेडी रेकनर दर का 6%, जो अधिक हो वह किराया, हर वर्ष 3% वृद्धि के साथ।',
    ),
    steps: [
      T(
        'Ask the Mahavitaran sub-division office whether the sub-station of the village is taken up under the scheme and how much land is needed.',
        'गावाचे उपकेंद्र योजनेत घेतले आहे का आणि किती जमीन लागणार आहे, हे महावितरणच्या उपविभागीय कार्यालयाकडून माहीत करून घ्या.',
        'महावितरण के उपविभागीय कार्यालय से पता करें कि गाँव का उपकेंद्र योजना में लिया गया है या नहीं और कितनी जमीन चाहिए।',
      ),
      T(
        'Help farmers and land owners near the sub-station who are willing to lease land. Where public land is to be given, pass a Gram Panchayat resolution and follow the revenue office procedure.',
        'उपकेंद्राजवळील जमीन भाड्याने देण्यास तयार असलेल्या शेतकऱ्यांना मदत करा. सार्वजनिक जमीन द्यायची असल्यास ग्रामपंचायतीचा ठराव करा आणि महसूल कार्यालयाची कार्यपद्धती पूर्ण करा.',
        'उपकेंद्र के पास जमीन पट्टे पर देने को तैयार किसानों की मदद करें। सार्वजनिक जमीन देनी हो तो ग्राम पंचायत का प्रस्ताव करें और राजस्व कार्यालय की प्रक्रिया पूरी करें।',
      ),
      T(
        'The developer chosen by Mahavitaran takes the land on lease and builds the plant. Help to sort out local problems of land, road and line route.',
        'महावितरणने निवडलेला विकासक जमीन भाडेपट्ट्याने घेऊन प्रकल्प उभारतो. जमीन, रस्ता व वाहिनीच्या मार्गाबाबतच्या स्थानिक अडचणी सोडवण्यास मदत करा.',
        'महावितरण द्वारा चुनी गई डेवलपर कंपनी जमीन पट्टे पर लेकर संयंत्र बनाती है। जमीन, रास्ते और लाइन के मार्ग की स्थानीय अड़चनें सुलझाने में मदद करें।',
      ),
      T(
        'After the plant starts, the Gram Panchayat is due the yearly grant for 3 years. Follow up with Mahavitaran for it.',
        'प्रकल्प कार्यान्वित झाल्यानंतर ग्रामपंचायतीला 3 वर्षे वार्षिक अनुदान देय आहे. त्यासाठी महावितरणकडे पाठपुरावा करा.',
        'संयंत्र चालू होने के बाद ग्राम पंचायत को 3 वर्ष तक वार्षिक अनुदान देय है। इसके लिए महावितरण से लगातार संपर्क बनाए रखें।',
      ),
    ],
    papers: [
      T('7/12 extract and map of the land offered', 'देऊ केलेल्या जमिनीचा 7/12 उतारा व नकाशा', 'दी जा रही जमीन का 7/12 उतारा और नक्शा'),
      T('Consent of all the holders of the land', 'जमिनीच्या सर्व खातेदारांची संमती', 'जमीन के सभी खातेदारों की सहमति'),
      T('Gram Panchayat resolution, where public land is involved', 'सार्वजनिक जमीन असल्यास ग्रामपंचायतीचा ठराव', 'सार्वजनिक जमीन हो तो ग्राम पंचायत का प्रस्ताव'),
      T('For the grant: Gram Panchayat bank account details and proof that the plant is in its area', 'अनुदानासाठी: ग्रामपंचायतीच्या बँक खात्याचा तपशील व प्रकल्प तिच्या हद्दीत असल्याचा पुरावा', 'अनुदान के लिए: ग्राम पंचायत के बैंक खाते का विवरण और संयंत्र उसके क्षेत्र में होने का प्रमाण'),
    ],
    sourceUrl: 'https://mahadiscom.in/solar-mskvy/faq.php',
    sourceNote: 'Mahavitaran (MSEDCL) official pages for Mukhyamantri Saur Krushi Vahini Yojana 2.0: frequently asked questions and key features',
    checkedOn: '2026-12-04',
  },
];
