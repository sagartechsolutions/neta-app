// State grants for village works: "2515" works suggested by people's representatives, Jansuvidha and Nagari Suvidha.
// Every figure here was read on the official page named in sourceNote on the checkedOn date.
import { T, type FundScheme } from '../types';

const RDD = T('Rural Development Department', 'ग्रामविकास विभाग', 'ग्राम विकास विभाग');

export const CORE_RURAL_GRANTS: FundScheme[] = [
  {
    id: 'rdd_2515_people_rep_works',
    name: T(
      'Basic amenities in rural areas suggested by people\'s representatives (head 2515)',
      'लोकप्रतिनिधींनी सुचविलेल्या ग्रामीण भागातील मूलभूत सुविधांची कामे (लेखाशीर्ष 2515)',
      'जनप्रतिनिधियों द्वारा सुझाए गए ग्रामीण क्षेत्र के मूलभूत सुविधा कार्य (लेखा शीर्ष 2515)',
    ),
    short: T('2515', '2515 (पंचवीस पंधरा)', '2515 (पच्चीस पंद्रह)'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: RDD,
    area: ['rural'],
    works: ['internal_road', 'drainage'],
    about: T(
      'A State fund for village roads, drains and other basic amenities inside villages, taken up on the suggestion of people\'s representatives. The works are chosen and approved at the Government level in Mumbai. The approval order with the names of the works and the amounts is sent to the Zilla Parishad.',
      'लोकप्रतिनिधींनी सुचविल्यानुसार गावांतर्गत रस्ते, गटारे व इतर मूलभूत सुविधांची कामे घेण्यासाठी राज्य शासनाचा निधी. कामांची निवड व मान्यता शासन स्तरावर (मंत्रालय) होते. कामांची नावे व रक्कम असलेला प्रशासकीय मान्यता आदेश जिल्हा परिषदेकडे येतो.',
      'जनप्रतिनिधियों के सुझाव पर गाँव के भीतर सड़क, नाली और अन्य मूलभूत सुविधाओं के काम लेने के लिए राज्य सरकार की निधि. कामों का चयन और मंज़ूरी सरकार के स्तर पर (मंत्रालय) होती है. कामों के नाम और रकम वाला प्रशासनिक स्वीकृति आदेश जिला परिषद को भेजा जाता है.',
    ),
    notFor: T(
      'The work must be on land owned by the Gram Panchayat. A road must be entered in the Gram Panchayat road register (Form 26). If the cost goes above the sanctioned amount, the Gram Panchayat has to bear the extra. Upkeep after completion is the Gram Panchayat\'s job. News reports of February and July 2026 say that, under a Rural Development Department order, such works now get priority only in villages that have an approved cremation or burial ground. Check this with the Zilla Parishad.',
      'काम ग्रामपंचायतीच्या मालकीच्या जागेवरच घेता येते. रस्ता ग्रामपंचायतीच्या रस्ते नोंदवहीत (नमुना 26) नोंदलेला असावा. खर्च मंजूर रकमेपेक्षा वाढल्यास जादा खर्च ग्रामपंचायतीला करावा लागतो. काम पूर्ण झाल्यावर देखभाल ग्रामपंचायतीची जबाबदारी असते. फेब्रुवारी व जुलै 2026 च्या वृत्तांनुसार ग्रामविकास विभागाच्या आदेशामुळे आता मान्यताप्राप्त स्मशानभूमी किंवा दफनभूमी असलेल्या गावांतील कामांनाच प्राधान्य मिळते. याची जिल्हा परिषदेकडे खात्री करावी.',
      'काम ग्राम पंचायत की अपनी ज़मीन पर ही लिया जा सकता है. सड़क ग्राम पंचायत के सड़क रजिस्टर (नमूना 26) में दर्ज होनी चाहिए. खर्च मंज़ूर रकम से बढ़े तो अतिरिक्त खर्च ग्राम पंचायत को उठाना पड़ता है. काम पूरा होने पर रखरखाव ग्राम पंचायत की ज़िम्मेदारी है. फरवरी और जुलाई 2026 की खबरों के अनुसार ग्राम विकास विभाग के आदेश से अब मान्य श्मशान या कब्रिस्तान वाले गाँवों के कामों को ही प्राथमिकता मिलती है. इसकी पुष्टि जिला परिषद से कर लें.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'People\'s representatives of the area send the list of works to the Rural Development Department. A Sarpanch should give the demand, with the papers, to the people\'s representative of the area.',
      'त्या भागातील लोकप्रतिनिधी कामांची यादी ग्रामविकास विभागाकडे पाठवितात. सरपंचांनी आवश्यक कागदपत्रांसह मागणी आपल्या भागातील लोकप्रतिनिधींकडे द्यावी.',
      'क्षेत्र के जनप्रतिनिधि कामों की सूची ग्राम विकास विभाग को भेजते हैं. सरपंच ज़रूरी कागज़ों के साथ माँग अपने क्षेत्र के जनप्रतिनिधि को दें.',
    ),
    sanctionedBy: T(
      'State Government (Rural Development Department), which issues the administrative approval order. The Zilla Parishad then gets the work done.',
      'राज्य शासन (ग्रामविकास विभाग) प्रशासकीय मान्यता आदेश काढते. त्यानंतर जिल्हा परिषद काम करून घेते.',
      'राज्य सरकार (ग्राम विकास विभाग) प्रशासनिक स्वीकृति आदेश जारी करती है. उसके बाद जिला परिषद काम करवाती है.',
    ),
    steps: [
      T(
        'The Gram Panchayat passes a resolution for the work and collects the land paper and a site map.',
        'ग्रामपंचायत कामाचा ठराव करते आणि जागेचा उतारा व स्थळदर्शक नकाशा तयार ठेवते.',
        'ग्राम पंचायत काम का प्रस्ताव पारित करती है और ज़मीन का कागज़ तथा स्थल नक्शा तैयार रखती है.',
      ),
      T(
        'The demand is given to the people\'s representative, who recommends the work to the Rural Development Department.',
        'मागणी लोकप्रतिनिधींकडे दिली जाते. ते कामाची शिफारस ग्रामविकास विभागाकडे करतात.',
        'माँग जनप्रतिनिधि को दी जाती है. वे काम की सिफारिश ग्राम विकास विभाग को करते हैं.',
      ),
      T(
        'The Department issues a Government order approving the selected works and the amount for each.',
        'विभाग निवडलेल्या कामांना व प्रत्येक कामाच्या रकमेला मान्यता देणारा शासन आदेश काढतो.',
        'विभाग चुने गए कामों और हर काम की रकम को मंज़ूरी देने वाला शासन आदेश जारी करता है.',
      ),
      T(
        'The Zilla Parishad prepares the detailed estimate and plan, gives technical sanction, calls tenders and issues the work order.',
        'जिल्हा परिषद सविस्तर अंदाजपत्रक व आराखडा तयार करून तांत्रिक मान्यता देते, निविदा काढते व कार्यारंभ आदेश देते.',
        'जिला परिषद विस्तृत प्राक्कलन और नक्शा बनाकर तकनीकी स्वीकृति देती है, निविदा निकालती है और कार्यादेश (वर्क ऑर्डर) देती है.',
      ),
      T(
        'The work is to be finished in about 6 months and is then handed to the Gram Panchayat for upkeep.',
        'काम साधारणपणे 6 महिन्यांत पूर्ण करून देखभालीसाठी ग्रामपंचायतीकडे सोपविले जाते.',
        'काम लगभग 6 महीने में पूरा कर रखरखाव के लिए ग्राम पंचायत को सौंपा जाता है.',
      ),
    ],
    papers: [
      T('Recommendation letter of the people\'s representative', 'लोकप्रतिनिधींचे शिफारस पत्र', 'जनप्रतिनिधि का सिफारिश पत्र'),
      T('Gram Panchayat resolution for the work', 'कामाबाबत ग्रामपंचायतीचा ठराव', 'काम के बारे में ग्राम पंचायत का प्रस्ताव'),
      T('Extract showing the land is owned by the Gram Panchayat', 'जागा ग्रामपंचायतीच्या मालकीची असल्याचा उतारा', 'ज़मीन ग्राम पंचायत की होने का उतारा'),
      T('For a road: extract of Gram Panchayat Form 26 (road register) with the name of the road', 'रस्त्यासाठी: रस्त्याच्या नावासह ग्रामपंचायत नमुना 26 चा उतारा', 'सड़क के लिए: सड़क के नाम सहित ग्राम पंचायत नमूना 26 का उतारा'),
      T('Site map', 'स्थळदर्शक नकाशा', 'स्थल नक्शा'),
    ],
    sourceUrl: 'https://cdnbbsr.s3waas.gov.in/s387fc87983167155bc333219c2abf239f/uploads/2025/06/202506051214149722.pdf',
    sourceNote: 'District scheme note "2515-1238 works suggested by people\'s representatives" on a Maharashtra district website, and the Gram Panchayat Department page of Zilla Parishad Thane (conditions, 6 months, extra cost and upkeep by the Gram Panchayat). The base Government Resolution could not be opened, so no money ceiling is given here. Priority only for villages with an approved cremation or burial ground: PTI report of 25 February 2026 (Rural Development Minister\'s reply in the Assembly on a GR of 23 February 2026) and Free Press Journal of 20 July 2026; the GR itself was not opened.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'jansuvidha_special_grant',
    name: T(
      'Special grant to Gram Panchayats for public amenities (Jansuvidha)',
      'ग्रामपंचायतींना जनसुविधांसाठी विशेष अनुदान (जनसुविधा)',
      'ग्राम पंचायतों को जनसुविधाओं के लिए विशेष अनुदान (जनसुविधा)',
    ),
    short: T('Jansuvidha', 'जनसुविधा', 'जनसुविधा'),
    kind: 'district_plan',
    scope: 'maharashtra',
    department: T('Rural Development Department, under the District Annual Plan', 'ग्रामविकास विभाग, जिल्हा वार्षिक योजनेअंतर्गत', 'ग्राम विकास विभाग, जिला वार्षिक योजना के अंतर्गत'),
    area: ['rural'],
    works: ['crematorium', 'gp_office', 'compound_wall', 'market_shed', 'lake_river', 'solid_waste', 'drainage', 'borewell_handpump', 'water_purifier', 'internal_road', 'approach_road'],
    about: T(
      'A district plan grant to Gram Panchayats, first of all for crematorium and burial ground facilities and for the Gram Panchayat office building. Its scope was later widened to weekly market places, desilting of the village tank, solid waste management, underground drains, solar hand pumps and water purification (RO) plants, roads inside the village and roads joining one vasti or pada to another.',
      'जिल्हा वार्षिक योजनेतून ग्रामपंचायतींना मिळणारे अनुदान. प्रामुख्याने स्मशानभूमी व दफनभूमीतील सुविधा आणि ग्रामपंचायत कार्यालय इमारतीसाठी. नंतर योजनेची व्याप्ती वाढवून आठवडी बाजार, गाव तलावातील गाळ काढणे, घनकचरा व्यवस्थापन, भूमिगत गटारे, सौर दुहेरी हातपंप व जलशुद्धीकरण (आरओ) संयंत्र, गावांतर्गत रस्ते आणि एका वस्ती किंवा पाड्याला दुसऱ्या वस्तीशी जोडणारे रस्ते यांचा समावेश करण्यात आला.',
      'जिला वार्षिक योजना से ग्राम पंचायतों को मिलने वाला अनुदान. मुख्य रूप से श्मशान और कब्रिस्तान की सुविधाओं तथा ग्राम पंचायत कार्यालय भवन के लिए. बाद में योजना का दायरा बढ़ाकर साप्ताहिक बाज़ार, गाँव के तालाब से गाद निकालना, ठोस कचरा प्रबंधन, भूमिगत नालियाँ, सौर दोहरा हैंडपंप और जल शुद्धिकरण (आरओ) संयंत्र, गाँव की अंदरूनी सड़कें और एक बस्ती या पाड़ा को दूसरी से जोड़ने वाली सड़कें शामिल की गईं.',
    ),
    notFor: T(
      'The site must be owned by the Gram Panchayat. The same work must not be sanctioned under any other scheme. The Gram Panchayat must give an undertaking to maintain the asset.',
      'जागा ग्रामपंचायतीच्या मालकीची असावी. तेच काम इतर कोणत्याही योजनेतून मंजूर नसावे. मालमत्तेच्या देखभाल-दुरुस्तीचे हमीपत्र ग्रामपंचायतीने द्यावे लागते.',
      'जगह ग्राम पंचायत की होनी चाहिए. वही काम किसी अन्य योजना से मंज़ूर नहीं होना चाहिए. संपत्ति के रखरखाव का वचन पत्र ग्राम पंचायत को देना होता है.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Gram Panchayat proposes with a Gram Sabha resolution. The Block Development Officer forwards it to the Zilla Parishad (Panchayat Department). The Zilla Parishad general body recommends the list of works.',
      'ग्रामपंचायत ग्रामसभेच्या ठरावासह प्रस्ताव देते. गटविकास अधिकारी तो जिल्हा परिषदेकडे (पंचायत विभाग) पाठवितात. जिल्हा परिषदेची सर्वसाधारण सभा कामांच्या यादीची शिफारस करते.',
      'ग्राम पंचायत ग्राम सभा के प्रस्ताव के साथ प्रस्ताव देती है. खंड विकास अधिकारी उसे जिला परिषद (पंचायत विभाग) को भेजते हैं. जिला परिषद की आम सभा कामों की सूची की सिफारिश करती है.',
    ),
    sanctionedBy: T(
      'The District Planning Committee selects the works on the Zilla Parishad\'s recommendation. Technical sanction is given by the competent engineer.',
      'जिल्हा परिषदेच्या शिफारशीवरून जिल्हा नियोजन समिती कामांची निवड करते. तांत्रिक मान्यता सक्षम अभियंता देतात.',
      'जिला परिषद की सिफारिश पर जिला नियोजन समिति कामों का चयन करती है. तकनीकी स्वीकृति सक्षम अभियंता देते हैं.',
    ),
    limit: T(
      'As shown in the district plan scheme note (Government Resolution of 25 January 2018): up to ₹ 20 lakh for crematorium or burial ground works, ₹ 20 lakh for a Gram Panchayat office, ₹ 20 lakh for village roads, solid waste or solar hand pump with RO plant, and ₹ 15 lakh for a weekly market, tank desilting or underground drains. Confirm the present ceiling with the Zilla Parishad.',
      'जिल्हा वार्षिक योजनेच्या योजना टिपणीनुसार (शासन निर्णय 25 जानेवारी 2018): स्मशानभूमी किंवा दफनभूमीच्या कामांसाठी ₹ 20 लाखांपर्यंत, ग्रामपंचायत कार्यालयासाठी ₹ 20 लाख, गावांतर्गत रस्ते, घनकचरा व्यवस्थापन किंवा आरओ संयंत्रासह सौर हातपंपासाठी ₹ 20 लाख, आणि आठवडी बाजार, तलावातील गाळ काढणे किंवा भूमिगत गटारांसाठी ₹ 15 लाख. सध्याची मर्यादा जिल्हा परिषदेकडून खात्री करून घ्यावी.',
      'जिला वार्षिक योजना की योजना टिप्पणी के अनुसार (शासन निर्णय 25 जनवरी 2018): श्मशान या कब्रिस्तान के कामों के लिए ₹ 20 लाख तक, ग्राम पंचायत कार्यालय के लिए ₹ 20 लाख, गाँव की सड़कें, ठोस कचरा प्रबंधन या आरओ संयंत्र सहित सौर हैंडपंप के लिए ₹ 20 लाख, और साप्ताहिक बाज़ार, तालाब की गाद निकालने या भूमिगत नालियों के लिए ₹ 15 लाख. वर्तमान सीमा की पुष्टि जिला परिषद से कर लें.',
    ),
    steps: [
      T(
        'The Gram Sabha selects the work and passes a resolution.',
        'ग्रामसभा कामाची निवड करून ठराव करते.',
        'ग्राम सभा काम चुनकर प्रस्ताव पारित करती है.',
      ),
      T(
        'The Gram Panchayat gets the estimate and plan made and sends the proposal with the papers to the Block Development Officer.',
        'ग्रामपंचायत अंदाजपत्रक व आराखडा तयार करून घेते आणि कागदपत्रांसह प्रस्ताव गटविकास अधिकाऱ्यांकडे पाठविते.',
        'ग्राम पंचायत प्राक्कलन और नक्शा बनवाती है और कागज़ों के साथ प्रस्ताव खंड विकास अधिकारी को भेजती है.',
      ),
      T(
        'The Block Development Officer sends it with a recommendation to the Zilla Parishad.',
        'गटविकास अधिकारी शिफारशीसह प्रस्ताव जिल्हा परिषदेकडे पाठवितात.',
        'खंड विकास अधिकारी सिफारिश के साथ प्रस्ताव जिला परिषद को भेजते हैं.',
      ),
      T(
        'The Zilla Parishad general body recommends the works and the District Planning Committee approves the list.',
        'जिल्हा परिषदेची सर्वसाधारण सभा कामांची शिफारस करते आणि जिल्हा नियोजन समिती यादीस मान्यता देते.',
        'जिला परिषद की आम सभा कामों की सिफारिश करती है और जिला नियोजन समिति सूची को मंज़ूरी देती है.',
      ),
      T(
        'After approval and release of the grant, the work is done and then maintained by the Gram Panchayat.',
        'मान्यता व अनुदान मिळाल्यावर काम केले जाते. पुढील देखभाल ग्रामपंचायत करते.',
        'मंज़ूरी और अनुदान मिलने पर काम किया जाता है. आगे रखरखाव ग्राम पंचायत करती है.',
      ),
    ],
    papers: [
      T('Gram Panchayat demand and Gram Sabha resolution', 'ग्रामपंचायतीची मागणी व ग्रामसभेचा ठराव', 'ग्राम पंचायत की माँग और ग्राम सभा का प्रस्ताव'),
      T('Extract of the land owned by the Gram Panchayat (7/12 or Form 8)', 'ग्रामपंचायतीच्या मालकीच्या जागेचा उतारा (7/12 किंवा नमुना 8)', 'ग्राम पंचायत की ज़मीन का उतारा (7/12 या नमूना 8)'),
      T('For a road: extract of Gram Panchayat Form 26 with the name of the road', 'रस्त्यासाठी: रस्त्याच्या नावासह ग्रामपंचायत नमुना 26 चा उतारा', 'सड़क के लिए: सड़क के नाम सहित ग्राम पंचायत नमूना 26 का उतारा'),
      T('Estimate and plan with technical sanction, and a site map', 'तांत्रिक मान्यतेसह अंदाजपत्रक व आराखडा, आणि स्थळदर्शक नकाशा', 'तकनीकी स्वीकृति सहित प्राक्कलन और नक्शा, तथा स्थल नक्शा'),
      T('Undertaking of the Gram Panchayat to maintain the asset', 'देखभाल-दुरुस्तीबाबत ग्रामपंचायतीचे हमीपत्र', 'रखरखाव के बारे में ग्राम पंचायत का वचन पत्र'),
      T('Certificate that the work is not sanctioned under any other scheme', 'काम इतर योजनेतून मंजूर नसल्याचे प्रमाणपत्र', 'काम किसी अन्य योजना से मंज़ूर न होने का प्रमाणपत्र'),
    ],
    sourceUrl: 'https://cdnbbsr.s3waas.gov.in/s387fc87983167155bc333219c2abf239f/uploads/2025/06/202506051798228756.pdf',
    sourceNote: 'District Annual Plan scheme note "ग्रामपंचायतींना जनसुविधा पुरविणे" on a Maharashtra district website, citing Rural Development Department GRs dated 16 September 2010 and 25 January 2018. Works and papers cross-checked with the Gram Panchayat Department page of Zilla Parishad Thane.',
    checkedOn: '2026-12-04',
  },
];
