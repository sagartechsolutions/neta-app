// District-level sports grants for gymnasiums and playgrounds. Each entry was checked against the GR named in sourceNote,
// opened from the document list of the State Sports Department website (mahasports.maharashtra.gov.in).
import { T, type FundScheme } from '../types';

export const SECTOR_SPORTS: FundScheme[] = [
  {
    id: 'vyayamshala_vikas_anudan',
    name: T(
      'Gymnasium Development Grant (district level)',
      'व्यायामशाळा विकास अनुदान योजना (जिल्हास्तरीय)',
      'व्यायामशाला विकास अनुदान योजना (जिला स्तर)',
    ),
    short: T('Gym grant', 'व्यायामशाळा अनुदान', 'व्यायामशाला अनुदान'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T(
      'Sports Department (earlier School Education and Sports Department), through the District Sports Officer',
      'क्रीडा विभाग (पूर्वीचा शालेय शिक्षण व क्रीडा विभाग), जिल्हा क्रीडा अधिकारी यांच्यामार्फत',
      'खेल विभाग (पहले स्कूल शिक्षा और खेल विभाग), जिला खेल अधिकारी के माध्यम से',
    ),
    area: ['rural', 'urban'],
    works: ['gym'],
    about: T(
      'State grant for a gymnasium. It covers a new gym building of at least 500 sq ft carpet area, repair of an old gym, modern gym equipment, and an open gym. Gram Panchayats, municipal bodies, Zilla Parishads, government and recognised schools and colleges, hostels and government hospitals can apply.',
      'व्यायामशाळेसाठी राज्य शासनाचे अनुदान. किमान 500 चौ. फूट चटई क्षेत्राची नवीन व्यायामशाळा इमारत, जुन्या व्यायामशाळेचे नूतनीकरण व दुरुस्ती, आधुनिक व्यायाम साहित्य आणि खुली व्यायामशाळा (ओपन जिम) यासाठी अनुदान मिळते. ग्रामपंचायत, नगरपरिषद, नगरपंचायत, महानगरपालिका, जिल्हा परिषद, शासकीय व मान्यताप्राप्त शाळा-महाविद्यालये, वसतिगृहे व शासकीय रुग्णालये अर्ज करू शकतात.',
      'व्यायामशाला के लिए राज्य शासन का अनुदान. कम से कम 500 वर्ग फुट कारपेट क्षेत्र का नया व्यायामशाला भवन, पुरानी व्यायामशाला की मरम्मत, आधुनिक व्यायाम उपकरण और खुली व्यायामशाला (ओपन जिम) के लिए अनुदान मिलता है. ग्राम पंचायत, नगर परिषद, नगर पंचायत, महानगरपालिका, जिला परिषद, सरकारी और मान्यता प्राप्त स्कूल-कॉलेज, छात्रावास और सरकारी अस्पताल आवेदन कर सकते हैं.',
    ),
    notFor: T(
      'The gym cannot be used for any other purpose, and never for political programmes. Upkeep and any cost above the grant are borne by the institution. A building grant is given only once to an institution. Repair is allowed only for a gym building at least 15 years old that is in regular use. Equipment can be given again only after 5 years.',
      'व्यायामशाळेचा वापर इतर कोणत्याही कारणासाठी, विशेषतः राजकीय कार्यक्रमांसाठी करता येत नाही. देखभाल व अनुदानापेक्षा जास्त होणारा खर्च संस्थेने करायचा असतो. बांधकामाचे अनुदान एका संस्थेला एकदाच मिळते. नूतनीकरणाचे अनुदान किमान 15 वर्षे जुन्या व सतत वापरात असलेल्या इमारतीलाच मिळते. साहित्याचे अनुदान 5 वर्षांनंतरच पुन्हा मिळते.',
      'व्यायामशाला का उपयोग किसी अन्य काम के लिए, खासकर राजनीतिक कार्यक्रमों के लिए नहीं किया जा सकता. रखरखाव और अनुदान से अधिक खर्च संस्था को उठाना होता है. निर्माण का अनुदान एक संस्था को एक ही बार मिलता है. मरम्मत का अनुदान कम से कम 15 वर्ष पुराने और लगातार उपयोग में रहे भवन को ही मिलता है. उपकरण का अनुदान 5 वर्ष बाद ही फिर मिलता है.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The institution that owns the land (Gram Panchayat, municipal body, school, college) applies to the District Sports Officer. A representative can help prepare and follow up the proposal.',
      'जागा मालकीची असलेली संस्था (ग्रामपंचायत, नगरपरिषद, शाळा, महाविद्यालय) जिल्हा क्रीडा अधिकारी यांच्याकडे अर्ज करते. लोकप्रतिनिधी प्रस्ताव तयार करण्यास व पाठपुरावा करण्यास मदत करू शकतात.',
      'ज़मीन की मालिक संस्था (ग्राम पंचायत, नगर निकाय, स्कूल, कॉलेज) जिला खेल अधिकारी को आवेदन करती है. जनप्रतिनिधि प्रस्ताव तैयार करने और उसकी पैरवी करने में मदद कर सकते हैं.',
    ),
    sanctionedBy: T(
      'The District Collector gives administrative approval. The District Sports Officer checks the site, gives technical approval and releases the grant.',
      'जिल्हाधिकारी प्रशासकीय मान्यता देतात. जिल्हा क्रीडा अधिकारी स्थळपाहणी करून तांत्रिक मान्यता देतात व अनुदान वितरित करतात.',
      'जिला कलेक्टर प्रशासनिक मंजूरी देते हैं. जिला खेल अधिकारी स्थल निरीक्षण कर तकनीकी मंजूरी देते हैं और अनुदान जारी करते हैं.',
    ),
    limit: T(
      'Up to ₹ 7 lakh or the estimate, whichever is lower, given once (GR dated 8 January 2019). Equipment also up to ₹ 7 lakh; it is bought and supplied through the District Sports Officer\'s office (corrigendum dated 26 February 2019).',
      'अंदाजपत्रकीय रक्कम किंवा ₹ 7 लाख यापैकी कमी असेल ती रक्कम, एकरकमी (शासन निर्णय दि. 8 जानेवारी 2019). व्यायाम साहित्यासाठीही ₹ 7 लाखांच्या मर्यादेत. साहित्य जिल्हा क्रीडा अधिकारी कार्यालयामार्फत खरेदी करून पुरविले जाते (शुद्धिपत्रक दि. 26 फेब्रुवारी 2019).',
      'प्राक्कलन राशि या ₹ 7 लाख, जो कम हो, एकमुश्त (शासन निर्णय दि. 8 जनवरी 2019). व्यायाम उपकरण के लिए भी ₹ 7 लाख की सीमा में. उपकरण जिला खेल अधिकारी कार्यालय के माध्यम से खरीदकर दिए जाते हैं (शुद्धिपत्र दि. 26 फरवरी 2019).',
    ),
    steps: [
      T(
        'Get the application form and the current priority list from the District Sports Officer\'s office.',
        'जिल्हा क्रीडा अधिकारी कार्यालयातून विहित अर्ज व सध्याची प्राधान्य यादी याची माहिती घ्या.',
        'जिला खेल अधिकारी कार्यालय से निर्धारित आवेदन पत्र और वर्तमान प्राथमिकता सूची की जानकारी लें.',
      ),
      T(
        'Pass a resolution of the Gram Panchayat or institution asking for the grant and agreeing to bear any extra cost and the upkeep.',
        'अनुदान मागणी व जादा खर्च आणि देखभाल स्वतः करण्याची तयारी दर्शविणारा ग्रामपंचायत किंवा संस्थेचा ठराव करा.',
        'अनुदान की माँग और अतिरिक्त खर्च व रखरखाव स्वयं उठाने की तैयारी दर्शाने वाला ग्राम पंचायत या संस्था का प्रस्ताव पारित करें.',
      ),
      T(
        'Get the plan and estimate prepared and signed by a registered engineer or architect.',
        'नोंदणीकृत अभियंता किंवा वास्तुविशारद यांच्याकडून नकाशा व अंदाजपत्रक तयार करून प्रमाणित करून घ्या.',
        'पंजीकृत अभियंता या वास्तुविद से नक्शा और प्राक्कलन बनवाकर प्रमाणित कराएँ.',
      ),
      T(
        'Submit the proposal to the District Sports Officer. The officer visits the site, gives technical approval and puts it in the priority list. The Collector then gives administrative approval.',
        'प्रस्ताव जिल्हा क्रीडा अधिकारी यांच्याकडे सादर करा. ते स्थळपाहणी करून तांत्रिक मान्यता देतात व प्राधान्य यादीत समाविष्ट करतात. त्यानंतर जिल्हाधिकारी प्रशासकीय मान्यता देतात.',
        'प्रस्ताव जिला खेल अधिकारी को सौंपें. वे स्थल निरीक्षण कर तकनीकी मंजूरी देते हैं और प्राथमिकता सूची में शामिल करते हैं. इसके बाद कलेक्टर प्रशासनिक मंजूरी देते हैं.',
      ),
      T(
        'Finish the work within one year and give the utilisation certificate, completion certificate and photographs to the District Sports Officer.',
        'काम एका वर्षात पूर्ण करून उपयोगिता प्रमाणपत्र, पूर्णत्व प्रमाणपत्र व छायाचित्रे जिल्हा क्रीडा अधिकारी यांच्याकडे द्या.',
        'काम एक वर्ष में पूरा कर उपयोगिता प्रमाणपत्र, पूर्णता प्रमाणपत्र और फोटो जिला खेल अधिकारी को दें.',
      ),
    ],
    papers: [
      T('Application in the prescribed form', 'विहित नमुन्यातील अर्ज', 'निर्धारित प्रपत्र में आवेदन'),
      T('7/12 extract, or a registered lease of at least 30 years, or a registered gift deed for the land', 'जागेचा 7/12 उतारा, किंवा किमान 30 वर्षांचा नोंदणीकृत भाडेपट्टा, किंवा नोंदणीकृत बक्षीसपत्र', 'ज़मीन का 7/12 उतारा, या कम से कम 30 वर्ष का पंजीकृत पट्टा, या पंजीकृत दानपत्र'),
      T('Resolution and affidavit of the institution to bear extra cost', 'जादा खर्च करण्याबाबत संस्थेचा ठराव व प्रतिज्ञापत्र', 'अतिरिक्त खर्च उठाने के बारे में संस्था का प्रस्ताव और शपथपत्र'),
      T('Building permission of the Gram Panchayat or municipal body', 'ग्रामपंचायत किंवा नगरपालिकेची बांधकाम परवानगी', 'ग्राम पंचायत या नगर निकाय की निर्माण अनुमति'),
      T('Plan and estimate certified by a registered engineer or architect', 'नोंदणीकृत अभियंता किंवा वास्तुविशारद यांनी प्रमाणित केलेला नकाशा व अंदाजपत्रक', 'पंजीकृत अभियंता या वास्तुविद द्वारा प्रमाणित नक्शा और प्राक्कलन'),
      T('For equipment: list of items and estimate from an authorised supplier', 'साहित्यासाठी: साहित्याची यादी व अधिकृत पुरवठादाराचे अंदाजपत्रक', 'उपकरण के लिए: सामग्री की सूची और अधिकृत आपूर्तिकर्ता का प्राक्कलन'),
    ],
    sourceUrl: 'https://cdnbbsr.s3waas.gov.in/s30d6c487c4df2633198e0ae5ccb063a52/uploads/2025/06/202506251172416528.pdf',
    sourceNote: 'School Education and Sports Department GR No. क्रीडाधो-सांकीर्ण/प्र.क्र.49/क्रीयुसे-1 dated 8 January 2019 (revised rules of the Gymnasium Development Grant scheme) and its corrigendum No. Sankirna-2015/Pra.Kra.49/Kriyuse-1 dated 26 February 2019 (equipment supplied through the District Sports Officer), both listed on the State Sports Department website. The same site notes a notification of 14 August 2026 making Sports an independent department.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'kridangan_vikas_anudan',
    name: T(
      'Playground Development Grant (district level)',
      'क्रीडांगण विकास अनुदान योजना (जिल्हास्तरीय)',
      'खेल मैदान विकास अनुदान योजना (जिला स्तर)',
    ),
    short: T('Playground grant', 'क्रीडांगण अनुदान', 'खेल मैदान अनुदान'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T(
      'Sports Department (earlier School Education and Sports Department), through the District Sports Officer',
      'क्रीडा विभाग (पूर्वीचा शालेय शिक्षण व क्रीडा विभाग), जिल्हा क्रीडा अधिकारी यांच्यामार्फत',
      'खेल विभाग (पहले स्कूल शिक्षा और खेल विभाग), जिला खेल अधिकारी के माध्यम से',
    ),
    area: ['rural', 'urban'],
    works: ['playground'],
    about: T(
      'State grant to develop a playground. Allowed items: levelling the ground, a 200 m or 400 m running track, compound wall or wire fencing, game courts, toilet and changing room, water facility, flood lights, seating gallery with a shed, drainage around the ground, sprinklers and a roller, and sports equipment. Local bodies get the first priority, then schools and colleges.',
      'क्रीडांगण विकसित करण्यासाठी राज्य शासनाचे अनुदान. मान्य बाबी: मैदान सपाटीकरण, 200 मी. किंवा 400 मी. धावनमार्ग, संरक्षक भिंत किंवा तारेचे कुंपण, खेळांची मैदाने (कोर्ट), प्रसाधनगृह व कपडे बदलण्याची खोली, पाण्याची सुविधा, फ्लड लाईट, शेडसह प्रेक्षक गॅलरी, मैदानाभोवती गटार, स्प्रिंकलर व रोलर, तसेच क्रीडा साहित्य. स्थानिक स्वराज्य संस्थांना प्रथम प्राधान्य, त्यानंतर शाळा व महाविद्यालये.',
      'खेल मैदान विकसित करने के लिए राज्य शासन का अनुदान. मान्य काम: मैदान समतलीकरण, 200 मी. या 400 मी. दौड़ पथ, चारदीवारी या तार की बाड़, खेल कोर्ट, शौचालय और कपड़े बदलने का कमरा, पानी की सुविधा, फ्लड लाइट, शेड सहित दर्शक गैलरी, मैदान के चारों ओर नाली, स्प्रिंकलर और रोलर, और खेल सामग्री. स्थानीय निकायों को पहली प्राथमिकता, फिर स्कूल और कॉलेज.',
    ),
    notFor: T(
      'No building other than for sports can be put up on the ground later. The ground cannot be used for political programmes. It must be given free for government programmes. Upkeep and any cost above the grant are borne by the institution.',
      'अनुदानानंतर मैदानावर खेळाशिवाय इतर बांधकाम करता येत नाही. मैदानाचा वापर राजकीय कार्यक्रमांसाठी करता येत नाही. शासकीय कार्यक्रमांसाठी ते विनामूल्य द्यावे लागते. देखभाल व अनुदानापेक्षा जास्त खर्च संस्थेने करायचा असतो.',
      'अनुदान के बाद मैदान पर खेल के अलावा कोई निर्माण नहीं किया जा सकता. मैदान का उपयोग राजनीतिक कार्यक्रमों के लिए नहीं हो सकता. शासकीय कार्यक्रमों के लिए इसे निःशुल्क देना होता है. रखरखाव और अनुदान से अधिक खर्च संस्था को उठाना होता है.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The institution that owns the land (Gram Panchayat, municipal body, Zilla Parishad, school, college) applies to the District Sports Officer. A representative can help prepare and follow up the proposal.',
      'जागा मालकीची असलेली संस्था (ग्रामपंचायत, नगरपरिषद, जिल्हा परिषद, शाळा, महाविद्यालय) जिल्हा क्रीडा अधिकारी यांच्याकडे अर्ज करते. लोकप्रतिनिधी प्रस्ताव तयार करण्यास व पाठपुरावा करण्यास मदत करू शकतात.',
      'ज़मीन की मालिक संस्था (ग्राम पंचायत, नगर निकाय, जिला परिषद, स्कूल, कॉलेज) जिला खेल अधिकारी को आवेदन करती है. जनप्रतिनिधि प्रस्ताव तैयार करने और उसकी पैरवी करने में मदद कर सकते हैं.',
    ),
    sanctionedBy: T(
      'The District Collector gives administrative approval. The District Sports Officer checks the proposal, gives technical approval, makes the priority list and releases the grant.',
      'जिल्हाधिकारी प्रशासकीय मान्यता देतात. जिल्हा क्रीडा अधिकारी प्रस्ताव तपासून तांत्रिक मान्यता देतात, प्राधान्य यादी करतात व अनुदान वितरित करतात.',
      'जिला कलेक्टर प्रशासनिक मंजूरी देते हैं. जिला खेल अधिकारी प्रस्ताव जाँचकर तकनीकी मंजूरी देते हैं, प्राथमिकता सूची बनाते हैं और अनुदान जारी करते हैं.',
    ),
    limit: T(
      'Up to ₹ 7 lakh or the estimate, whichever is lower, for the ground works. Sports equipment up to ₹ 3 lakh, separately. Equipment can be given again after 5 years (durable) or 3 years (other). (GR dated 7 September 2019)',
      'मैदानाच्या कामांसाठी अंदाजपत्रकीय रक्कम किंवा ₹ 7 लाख यापैकी कमी असेल ती रक्कम. क्रीडा साहित्यासाठी स्वतंत्रपणे ₹ 3 लाखांपर्यंत. टिकाऊ साहित्याचे अनुदान 5 वर्षांनी व इतर साहित्याचे 3 वर्षांनी पुन्हा मिळू शकते. (शासन निर्णय दि. 7 सप्टेंबर 2019)',
      'मैदान के कामों के लिए प्राक्कलन राशि या ₹ 7 लाख, जो कम हो. खेल सामग्री के लिए अलग से ₹ 3 लाख तक. टिकाऊ सामग्री का अनुदान 5 वर्ष बाद और अन्य का 3 वर्ष बाद फिर मिल सकता है. (शासन निर्णय दि. 7 सितंबर 2019)',
    ),
    steps: [
      T(
        'Get the application form and the current priority list from the District Sports Officer\'s office.',
        'जिल्हा क्रीडा अधिकारी कार्यालयातून विहित अर्ज व सध्याची प्राधान्य यादी याची माहिती घ्या.',
        'जिला खेल अधिकारी कार्यालय से निर्धारित आवेदन पत्र और वर्तमान प्राथमिकता सूची की जानकारी लें.',
      ),
      T(
        'Pass a resolution of the Gram Panchayat or institution asking for the grant, agreeing to bear extra cost, and keeping the land for the playground.',
        'अनुदान मागणी, जादा खर्च स्वतः करण्याची तयारी व जागा क्रीडांगणासाठी राखीव ठेवण्याबाबत ग्रामपंचायत किंवा संस्थेचा ठराव करा.',
        'अनुदान की माँग, अतिरिक्त खर्च स्वयं उठाने और ज़मीन खेल मैदान के लिए आरक्षित रखने के बारे में ग्राम पंचायत या संस्था का प्रस्ताव पारित करें.',
      ),
      T(
        'Get the plan and estimate certified by an engineer or architect, and an equipment estimate from an authorised supplier.',
        'अभियंता किंवा वास्तुविशारद यांच्याकडून नकाशा व अंदाजपत्रक प्रमाणित करून घ्या. साहित्यासाठी अधिकृत पुरवठादाराचे अंदाजपत्रक घ्या.',
        'अभियंता या वास्तुविद से नक्शा और प्राक्कलन प्रमाणित कराएँ. सामग्री के लिए अधिकृत आपूर्तिकर्ता का प्राक्कलन लें.',
      ),
      T(
        'Submit the proposal to the District Sports Officer. After technical approval and the Collector\'s administrative approval, the grant is released and the work can be tendered.',
        'प्रस्ताव जिल्हा क्रीडा अधिकारी यांच्याकडे सादर करा. तांत्रिक मान्यता व जिल्हाधिकाऱ्यांची प्रशासकीय मान्यता मिळाल्यानंतर अनुदान मिळते व कामाची निविदा काढता येते.',
        'प्रस्ताव जिला खेल अधिकारी को सौंपें. तकनीकी मंजूरी और कलेक्टर की प्रशासनिक मंजूरी के बाद अनुदान मिलता है और काम की निविदा निकाली जा सकती है.',
      ),
      T(
        'Complete the work on time and send the completion papers and photographs to the District Sports Officer.',
        'काम वेळेत पूर्ण करून पूर्णत्वाची कागदपत्रे व छायाचित्रे जिल्हा क्रीडा अधिकारी यांच्याकडे पाठवा.',
        'काम समय पर पूरा कर पूर्णता के कागज़ात और फोटो जिला खेल अधिकारी को भेजें.',
      ),
    ],
    papers: [
      T('Application in the prescribed form', 'विहित नमुन्यातील अर्ज', 'निर्धारित प्रपत्र में आवेदन'),
      T('7/12 extract, or a registered lease of at least 30 years, or a gift deed for the land', 'जागेचा 7/12 उतारा, किंवा किमान 30 वर्षांचा नोंदणीकृत भाडेपट्टा, किंवा बक्षीसपत्र', 'ज़मीन का 7/12 उतारा, या कम से कम 30 वर्ष का पंजीकृत पट्टा, या दानपत्र'),
      T('Resolution to bear extra cost, and affidavit that the land is kept for the playground', 'जादा खर्चाबाबत ठराव व जागा क्रीडांगणासाठी राखीव असल्याचे प्रतिज्ञापत्र', 'अतिरिक्त खर्च के बारे में प्रस्ताव और ज़मीन खेल मैदान के लिए आरक्षित होने का शपथपत्र'),
      T('Permission of the local body, and plan and estimate certified by an engineer or architect', 'स्थानिक स्वराज्य संस्थेची परवानगी, अभियंता किंवा वास्तुविशारद प्रमाणित नकाशा व अंदाजपत्रक', 'स्थानीय निकाय की अनुमति, अभियंता या वास्तुविद द्वारा प्रमाणित नक्शा और प्राक्कलन'),
      T('Report of sports activity of the last two years', 'मागील दोन वर्षांतील क्रीडा सहभागाचा अहवाल', 'पिछले दो वर्षों की खेल गतिविधि की रिपोर्ट'),
    ],
    sourceUrl: 'https://cdnbbsr.s3waas.gov.in/s30d6c487c4df2633198e0ae5ccb063a52/uploads/2025/06/202506231952937423.pdf',
    sourceNote: 'School Education and Sports Department GR No. क्रीडाधो-3113/प्र.क्र.48/क्रीयुसे-1 dated 7 September 2019 (improved district-level Playground Development Grant scheme), listed on the State Sports Department website.',
    checkedOn: '2026-12-04',
  },
];
