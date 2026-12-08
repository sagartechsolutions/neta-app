// Local-body laws: Village Panchayats, Zilla Parishads, Panchayat Samitis, Municipal Councils and Corporations.
// Every entry was checked against the source named in `verifiedFrom`.
import { T, type LibGr } from '../types';

const RDD = T('Rural Development Department', 'ग्रामविकास विभाग', 'ग्रामीण विकास विभाग');
const UDD = T('Urban Development Department', 'नगर विकास विभाग', 'नगर विकास विभाग');

export const GRS_WELFARE_LOCALBODY: LibGr[] = [
  {
    id: 'village_panchayats_act_1959',
    doc_type: 'act_rule',
    topic: 'rural_development',
    department: RDD,
    title: T('Maharashtra Village Panchayats Act, 1959', 'महाराष्ट्र ग्रामपंचायत अधिनियम, 1959', 'महाराष्ट्र ग्राम पंचायत अधिनियम, 1959'),
    gr_no: 'Act No. III of 1959',
    summary: T(
      'The main law for every Gram Panchayat: election of members and Sarpanch, meetings, duties, taxes, funds and the Gram Sabha. At least 4 Gram Sabha meetings must be held every financial year (section 7), the first within 2 months of the year starting (section 8). A meeting of the women members is held before every Gram Sabha. A Sarpanch who fails without good reason to hold the Gram Sabha meetings can be disqualified.',
      'प्रत्येक ग्रामपंचायतीचा मुख्य कायदा: सदस्य व सरपंच निवडणूक, सभा, कर्तव्ये, कर, निधी आणि ग्रामसभा. प्रत्येक आर्थिक वर्षात ग्रामसभेच्या किमान 4 सभा घ्याव्या लागतात (कलम 7), त्यापैकी पहिली सभा वर्ष सुरू झाल्यापासून 2 महिन्यांत (कलम 8). प्रत्येक ग्रामसभेपूर्वी महिला सदस्यांची सभा घेतली जाते. पुरेशा कारणाशिवाय ग्रामसभा न घेणारा सरपंच अपात्र ठरू शकतो.',
      'हर ग्राम पंचायत का मुख्य कानून: सदस्य और सरपंच चुनाव, बैठकें, कर्तव्य, कर, निधि और ग्राम सभा. हर वित्तीय वर्ष में ग्राम सभा की कम से कम 4 बैठकें करनी होती हैं (धारा 7), पहली बैठक वर्ष शुरू होने के 2 महीने में (धारा 8). हर ग्राम सभा से पहले महिला सदस्यों की बैठक होती है. बिना उचित कारण ग्राम सभा न बुलाने वाला सरपंच अयोग्य हो सकता है.',
    ),
    url: 'https://www.indiacode.nic.in/bitstream/123456789/19645/1/village.pdf',
    verifiedFrom:
      'Consolidated Act text (as on 4 April 2025) opened on indiacode.nic.in; sections 1, 7 and 8 read there. Amendment Act XLII of 2022 opened on a district website file store (cdnbbsr.s3waas.gov.in): three-fourths majority, special Gram Sabha within 15 days, vacancy filled within 6 months, in force from 27 July 2022.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'Maharashtra Act XLII of 2022 (in force from 27 July 2022) made the Sarpanch directly elected by the voters. A no-confidence motion against such a Sarpanch needs a three-fourths majority of members and must then be confirmed by a special Gram Sabha called within 15 days. A vacancy of the Sarpanch post is filled by election within 6 months.',
      'महाराष्ट्र अधिनियम क्रमांक 42, 2022 (दिनांक 27 जुलै 2022 पासून लागू) याने सरपंचाची निवड थेट मतदारांमधून करण्याची तरतूद केली. अशा सरपंचाविरुद्धचा अविश्वास ठराव सदस्यांच्या तीन चतुर्थांश बहुमताने मंजूर व्हावा लागतो आणि 15 दिवसांत बोलावलेल्या विशेष ग्रामसभेने त्याला मान्यता द्यावी लागते. सरपंचपद रिक्त झाल्यास 6 महिन्यांत निवडणुकीने भरले जाते.',
      'महाराष्ट्र अधिनियम क्रमांक 42, 2022 (दिनांक 27 जुलाई 2022 से लागू) ने सरपंच का चुनाव सीधे मतदाताओं से करने का प्रावधान किया. ऐसे सरपंच के विरुद्ध अविश्वास प्रस्ताव सदस्यों के तीन चौथाई बहुमत से पारित होना चाहिए और 15 दिन में बुलाई गई विशेष ग्राम सभा से उसकी पुष्टि होनी चाहिए. सरपंच पद खाली होने पर 6 महीने में चुनाव से भरा जाता है.',
    ),
  },
  {
    id: 'zp_ps_act_1961',
    doc_type: 'act_rule',
    topic: 'rural_development',
    department: RDD,
    title: T(
      'Maharashtra Zilla Parishads and Panchayat Samitis Act, 1961',
      'महाराष्ट्र जिल्हा परिषदा व पंचायत समित्या अधिनियम, 1961',
      'महाराष्ट्र जिला परिषद और पंचायत समिति अधिनियम, 1961',
    ),
    gr_no: 'Maharashtra Act No. V of 1962',
    summary: T(
      'The law that sets up a Zilla Parishad for each rural district and a Panchayat Samiti for each block: their members, President and Chairman, committees, powers, staff and funds. Notifications made under it (reservation of President and Chairman posts, appointment of administrators, service rules) are listed on the same India Code page.',
      'प्रत्येक ग्रामीण जिल्ह्यासाठी जिल्हा परिषद आणि प्रत्येक तालुक्यासाठी पंचायत समिती स्थापन करणारा कायदा: सदस्य, अध्यक्ष व सभापती, समित्या, अधिकार, कर्मचारी आणि निधी. त्याखालील अधिसूचना (अध्यक्ष व सभापती पदांचे आरक्षण, प्रशासक नेमणूक, सेवा नियम) याच India Code पानावर दिल्या आहेत.',
      'हर ग्रामीण जिले के लिए जिला परिषद और हर तालुका के लिए पंचायत समिति बनाने वाला कानून: सदस्य, अध्यक्ष और सभापति, समितियां, अधिकार, कर्मचारी और निधि. इसके तहत अधिसूचनाएं (अध्यक्ष और सभापति पदों का आरक्षण, प्रशासक नियुक्ति, सेवा नियम) इसी India Code पृष्ठ पर दी गई हैं.',
    ),
    url: 'https://www.indiacode.nic.in/handle/123456789/19697',
    verifiedFrom:
      'India Code record opened: list of notifications (latest: 9 September 2025 reservation of President and Chairman posts; 15 April 2026 amendment on nominated members). Act text on India Code (indiacode.nic.in/bitstream/123456789/19697/1/zila.pdf, text as on 15 April 2026) opened: Act V of 1962, section 6 (Zilla Parishad for every district), sections 42, 56, 57, 64, 79 and 80. L.A. Bill XV of 2026 (passed 17 and 23 March 2026) opened on mls.org.in.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'The Second Amendment Act of 2026 (Bill passed in March 2026, listed on India Code on 15 April 2026) lets the Collector nominate members with special knowledge of local administration: up to 10% of elected councillors (at least 5) in a Zilla Parishad and up to 20% of elected members (at least 1) in a Panchayat Samiti, in proportion to party strength. Nominated members cannot vote and cannot become President, Chairman or a committee chairperson.',
      'सन 2026 च्या दुसऱ्या सुधारणा अधिनियमानुसार (विधेयक मार्च 2026 मध्ये संमत, India Code वर दिनांक 15 एप्रिल 2026 ला नोंद) स्थानिक प्रशासनाचे विशेष ज्ञान असलेले सदस्य जिल्हाधिकारी नामनिर्देशित करतात: जिल्हा परिषदेत निवडून आलेल्या सदस्यांच्या 10 टक्क्यांपर्यंत (किमान 5) आणि पंचायत समितीत 20 टक्क्यांपर्यंत (किमान 1), पक्षीय बलाबलानुसार. नामनिर्देशित सदस्यांना मतदानाचा अधिकार नाही आणि ते अध्यक्ष, सभापती किंवा समिती सभापती होऊ शकत नाहीत.',
      'सन 2026 के दूसरे संशोधन अधिनियम के अनुसार (विधेयक मार्च 2026 में पारित, India Code पर दिनांक 15 अप्रैल 2026 को दर्ज) स्थानीय प्रशासन का विशेष ज्ञान रखने वाले सदस्य जिलाधिकारी नामित करते हैं: जिला परिषद में निर्वाचित सदस्यों के 10 प्रतिशत तक (कम से कम 5) और पंचायत समिति में 20 प्रतिशत तक (कम से कम 1), दलीय संख्या बल के अनुसार. नामित सदस्यों को मतदान का अधिकार नहीं है और वे अध्यक्ष, सभापति या समिति अध्यक्ष नहीं बन सकते.',
    ),
  },
  {
    id: 'sarpanch_honorarium_gr_2019',
    doc_type: 'gr',
    topic: 'rural_development',
    department: RDD,
    title: T(
      'Honorarium of Sarpanch and Upa-Sarpanch of Gram Panchayats, by population of the village',
      'महाराष्ट्रातील ग्रामपंचायतींच्या सरपंचांच्या मानधनात वाढ करणे व उपसरपंचांना मानधन देणे',
      'महाराष्ट्र की ग्राम पंचायतों के सरपंचों के मानदेय में वृद्धि और उपसरपंचों को मानदेय',
    ),
    gr_no: 'व्हीपीएम 2019/प्र.क्र.255/पंरा-3',
    gr_date: '2019-07-30',
    unique_code: '201907301542549220',
    summary: T(
      'Base GR for the monthly honorarium of the Sarpanch and Upa-Sarpanch, in 3 slabs by the population of the Gram Panchayat (up to 2,000; 2,001 to 8,000; above 8,000). Under it the State pays 75% and the Gram Panchayat pays 25% from its own fund. A GR of 14 August 2019 made the honorarium and the members\' meeting allowance payable online straight into bank accounts.',
      'सरपंच व उपसरपंच यांच्या मासिक मानधनाचा मूळ शासन निर्णय. ग्रामपंचायतीच्या लोकसंख्येनुसार 3 गट (2,000 पर्यंत; 2,001 ते 8,000; 8,000 पेक्षा जास्त). यानुसार 75% खर्च शासन करते व उर्वरित 25% रक्कम ग्रामपंचायत स्वनिधीतून दिली जाते. दिनांक 14 ऑगस्ट 2019 च्या शासन निर्णयानुसार मानधन व सदस्य बैठक भत्ता ऑनलाईन पद्धतीने थेट बँक खात्यात जमा होतो.',
      'सरपंच और उपसरपंच के मासिक मानदेय का मूल शासन निर्णय. ग्राम पंचायत की जनसंख्या के अनुसार 3 वर्ग (2,000 तक; 2,001 से 8,000; 8,000 से अधिक). इसके अनुसार 75% खर्च शासन करता है और शेष 25% ग्राम पंचायत अपनी निधि से देती है. दिनांक 14 अगस्त 2019 के शासन निर्णय से मानदेय और सदस्य बैठक भत्ता ऑनलाइन सीधे बैंक खाते में जमा होता है.',
    ),
    url: 'https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/Marathi/201907301542549220.pdf',
    verifiedFrom:
      'GR PDF of 30 July 2019 opened on gr.maharashtra.gov.in (number, date, slabs, 75:25 share, in force from 1 July 2019). 14 August 2019 GR (online payment) opened on gr.maharashtra.gov.in (code 201907301543123320). 2024 doubling: State Cabinet decision of 23 September 2024 reported by ANI (The News Mill, 23 September 2024) and Lokmat Times (24 September 2024); slab amounts in Mahabharti (24 September 2024) and Deshdoot, and they are exactly double the 2019 amounts. The 2024 GR itself was not found.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'Amounts under this GR (from 1 July 2019): Sarpanch ₹ 3,000, ₹ 4,000, ₹ 5,000 and Upa-Sarpanch ₹ 1,000, ₹ 1,500, ₹ 2,000 a month. The State Cabinet doubled them on 23 September 2024: Sarpanch ₹ 6,000, ₹ 8,000, ₹ 10,000 and Upa-Sarpanch ₹ 2,000, ₹ 3,000, ₹ 4,000 a month. Get the number and date of the 2024 GR, and the share the Gram Panchayat now pays, from the Block Development Officer before quoting it.',
      'या शासन निर्णयानुसार रक्कम (1 जुलै 2019 पासून): सरपंच दरमहा ₹ 3,000, ₹ 4,000, ₹ 5,000 आणि उपसरपंच ₹ 1,000, ₹ 1,500, ₹ 2,000. राज्य मंत्रिमंडळाने दिनांक 23 सप्टेंबर 2024 रोजी हे मानधन दुप्पट केले: सरपंच दरमहा ₹ 6,000, ₹ 8,000, ₹ 10,000 आणि उपसरपंच ₹ 2,000, ₹ 3,000, ₹ 4,000. 2024 च्या शासन निर्णयाचा क्रमांक, दिनांक आणि ग्रामपंचायतीचा हिस्सा गटविकास अधिकाऱ्यांकडून घेऊनच तो उद्धृत करावा.',
      'इस शासन निर्णय के अनुसार राशि (1 जुलाई 2019 से): सरपंच हर महीने ₹ 3,000, ₹ 4,000, ₹ 5,000 और उपसरपंच ₹ 1,000, ₹ 1,500, ₹ 2,000. राज्य मंत्रिमंडल ने दिनांक 23 सितंबर 2024 को यह मानदेय दोगुना किया: सरपंच हर महीने ₹ 6,000, ₹ 8,000, ₹ 10,000 और उपसरपंच ₹ 2,000, ₹ 3,000, ₹ 4,000. 2024 के शासन निर्णय का क्रमांक, दिनांक और ग्राम पंचायत का हिस्सा खंड विकास अधिकारी से लेकर ही उसका हवाला दें.',
    ),
  },
  {
    id: 'municipal_councils_act_1965',
    doc_type: 'act_rule',
    topic: 'urban_development',
    department: UDD,
    title: T(
      'Maharashtra Municipal Councils, Nagar Panchayats and Industrial Townships Act, 1965',
      'महाराष्ट्र नगरपरिषदा, नगरपंचायती व औद्योगिक नगरी अधिनियम, 1965',
      'महाराष्ट्र नगर परिषद, नगर पंचायत और औद्योगिक नगरी अधिनियम, 1965',
    ),
    gr_no: 'Maharashtra Act No. XL of 1965',
    gr_date: '1965-09-10',
    summary: T(
      'The law for every Municipal Council and Nagar Panchayat in Maharashtra: councillors, the President and Vice-President, committees, duties, property tax, budget and staff. Section 51-1A is on reservation of the President\'s post and section 51A-1A on direct election of the President by the voters. Section 40 is on the duration of the Council.',
      'महाराष्ट्रातील प्रत्येक नगरपरिषद व नगरपंचायतीचा कायदा: नगरसेवक, नगराध्यक्ष व उपाध्यक्ष, समित्या, कर्तव्ये, मालमत्ता कर, अर्थसंकल्प आणि कर्मचारी. कलम 51-1अ नगराध्यक्ष पदाच्या आरक्षणाबाबत, तर कलम 51अ-1अ मतदारांमधून नगराध्यक्षाच्या थेट निवडणुकीबाबत आहे. कलम 40 परिषदेच्या कालावधीबाबत आहे.',
      'महाराष्ट्र की हर नगर परिषद और नगर पंचायत का कानून: पार्षद, नगराध्यक्ष और उपाध्यक्ष, समितियां, कर्तव्य, संपत्ति कर, बजट और कर्मचारी. धारा 51-1अ नगराध्यक्ष पद के आरक्षण पर, और धारा 51अ-1अ मतदाताओं द्वारा नगराध्यक्ष के सीधे चुनाव पर है. धारा 40 परिषद की अवधि पर है.',
    ),
    url: 'https://www.indiacode.nic.in/handle/123456789/16073',
    verifiedFrom:
      'India Code record opened (Act 40 of 1965, enacted 10 September 1965, Urban Development Department) and the consolidated text as on 4 April 2025 (contents list: sections 40, 51-1A, 51A-1A). Act XXXI of 2025 and Act XXXII of 2025 opened on a district file store (cdnbbsr.s3waas.gov.in). L.A. Bill I of 2026 and L.A. Bill XXXVIII of 2026 (Municipal Laws Amendment), as passed by both Houses, opened on mls.org.in; Bill XXXVIII also on prsindia.org.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'Maharashtra Act XXXI of 2025 (in force from 15 April 2025): councillors can remove a Nagar Panchayat President by a two-thirds majority at a special meeting called by the Collector, but not in the first year. Maharashtra Act XXXII of 2025 (in force from 30 April 2025): a Council, with State approval, can give a rebate in the 2% a month penalty on unpaid property tax. Amendment Act of 2026 (passed 25 and 27 February 2026, in force from 26 December 2025): a person elected as both President and councillor holds both posts, with one vote and a casting vote on a tie. Municipal Laws (Amendment) Act 2026 (in force from 17 June 2026): a councillor or President elected on or after 2 December 2025 to a seat reserved for SC, ST or Backward Classes gets 12 months, instead of 6, to submit the caste Validity Certificate, or the election ends.',
      'महाराष्ट्र अधिनियम क्रमांक 31, 2025 (दिनांक 15 एप्रिल 2025 पासून लागू): नगरसेवक जिल्हाधिकाऱ्यांनी बोलावलेल्या विशेष सभेत दोन तृतीयांश बहुमताने नगरपंचायत अध्यक्षाला पदावरून दूर करू शकतात, मात्र निवडीनंतर पहिल्या वर्षात नाही. महाराष्ट्र अधिनियम क्रमांक 32, 2025 (दिनांक 30 एप्रिल 2025 पासून लागू): थकीत मालमत्ता करावरील दरमहा 2 टक्के शास्तीत परिषद शासनाच्या मान्यतेने सूट देऊ शकते. सन 2026 चा सुधारणा अधिनियम (दिनांक 25 व 27 फेब्रुवारी 2026 रोजी संमत, दिनांक 26 डिसेंबर 2025 पासून लागू): नगराध्यक्ष व नगरसेवक अशा दोन्ही पदांवर निवडून आलेली व्यक्ती दोन्ही पदे धारण करते, तिला एकच मत आणि समान मते पडल्यास निर्णायक मत. नगरपालिका कायद्यांचा सन 2026 चा सुधारणा अधिनियम (Maharashtra Municipal Laws (Amendment) Act, 2026, दिनांक 17 जून 2026 पासून लागू): दिनांक 2 डिसेंबर 2025 रोजी किंवा नंतर अनुसूचित जाती, जमाती किंवा मागास प्रवर्गासाठी राखीव जागेवर निवडून आलेल्या नगरसेवक किंवा नगराध्यक्षाला जात वैधता प्रमाणपत्र सादर करण्यासाठी 6 ऐवजी 12 महिने मिळतात, अन्यथा निवड रद्द होते.',
      'महाराष्ट्र अधिनियम क्रमांक 31, 2025 (दिनांक 15 अप्रैल 2025 से लागू): पार्षद जिलाधिकारी द्वारा बुलाई गई विशेष बैठक में दो तिहाई बहुमत से नगर पंचायत अध्यक्ष को हटा सकते हैं, लेकिन चुनाव के बाद पहले वर्ष में नहीं. महाराष्ट्र अधिनियम क्रमांक 32, 2025 (दिनांक 30 अप्रैल 2025 से लागू): बकाया संपत्ति कर पर हर महीने 2 प्रतिशत दंड में परिषद शासन की मंजूरी से छूट दे सकती है. सन 2026 का संशोधन अधिनियम (दिनांक 25 और 27 फरवरी 2026 को पारित, दिनांक 26 दिसंबर 2025 से लागू): नगराध्यक्ष और पार्षद दोनों पदों पर चुना गया व्यक्ति दोनों पद रखता है, उसे एक ही मत और बराबर मत होने पर निर्णायक मत. नगरपालिका कानूनों का सन 2026 का संशोधन अधिनियम (Maharashtra Municipal Laws (Amendment) Act, 2026, दिनांक 17 जून 2026 से लागू): दिनांक 2 दिसंबर 2025 को या उसके बाद अनुसूचित जाति, जनजाति या पिछड़ा वर्ग के लिए आरक्षित सीट पर चुने गए पार्षद या नगराध्यक्ष को जाति वैधता प्रमाणपत्र जमा करने के लिए 6 के बजाय 12 महीने मिलते हैं, अन्यथा चुनाव रद्द होता है.',
    ),
  },
  {
    id: 'municipal_corporations_act_1949',
    doc_type: 'act_rule',
    topic: 'urban_development',
    department: UDD,
    title: T('Maharashtra Municipal Corporations Act, 1949', 'महाराष्ट्र महानगरपालिका अधिनियम, 1949', 'महाराष्ट्र महानगरपालिका अधिनियम, 1949'),
    gr_no: 'Act No. 59 of 1949',
    gr_date: '1949-12-29',
    summary: T(
      'The law under which the Municipal Corporations of Maharashtra work: corporators, the Mayor and Deputy Mayor, the Standing Committee and ward committees, the Municipal Commissioner, taxes, budget and civic duties. Earlier known as the Bombay Provincial Municipal Corporations Act.',
      'महाराष्ट्रातील महानगरपालिकांचा कायदा: नगरसेवक, महापौर व उपमहापौर, स्थायी समिती व प्रभाग समित्या, महापालिका आयुक्त, कर, अर्थसंकल्प आणि नागरी कर्तव्ये. पूर्वी मुंबई प्रांतिक महानगरपालिका अधिनियम या नावाने ओळखला जात असे.',
      'महाराष्ट्र की महानगरपालिकाओं का कानून: पार्षद, महापौर और उपमहापौर, स्थायी समिति और प्रभाग समितियां, महानगरपालिका आयुक्त, कर, बजट और नागरिक कर्तव्य. पहले बॉम्बे प्रांतीय महानगरपालिका अधिनियम के नाम से जाना जाता था.',
    ),
    url: 'https://www.indiacode.nic.in/handle/123456789/16071',
    verifiedFrom:
      'India Code record opened: short title, Act 59 of 1949, enacted 29 December 1949, Urban Development Department. Government text as modified up to 8 June 2018 opened on a district file store (cdnbbsr.s3waas.gov.in): old name replaced by Mah. 23 of 2012; contents list Mayor and Deputy Mayor (s. 19), Standing Committee (s. 20), Ward Committees (s. 29A), Commissioner (s. 36). Maharashtra Municipal Laws (Amendment) Bill XXXVIII of 2026, as passed (29 June and 7 July 2026), opened on mls.org.in and prsindia.org.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'Maharashtra Municipal Laws (Amendment) Act, 2026 (in force from 17 June 2026): a corporator or Mayor elected on or after 15 January 2026 to a seat reserved for SC, ST or Backward Classes gets 12 months from being declared elected, instead of 6, to submit the caste Validity Certificate from the Scrutiny Committee. If it is not submitted in time, the election ends and the person is disqualified.',
      'नगरपालिका कायद्यांचा सन 2026 चा सुधारणा अधिनियम (Maharashtra Municipal Laws (Amendment) Act, 2026, दिनांक 17 जून 2026 पासून लागू): दिनांक 15 जानेवारी 2026 रोजी किंवा नंतर अनुसूचित जाती, जमाती किंवा मागास प्रवर्गासाठी राखीव जागेवर निवडून आलेल्या नगरसेवक किंवा महापौराला पडताळणी समितीचे जात वैधता प्रमाणपत्र सादर करण्यासाठी निवड घोषित झाल्यापासून 6 ऐवजी 12 महिने मिळतात. मुदतीत सादर न केल्यास निवड रद्द होते व ती व्यक्ती अपात्र ठरते.',
      'नगरपालिका कानूनों का सन 2026 का संशोधन अधिनियम (Maharashtra Municipal Laws (Amendment) Act, 2026, दिनांक 17 जून 2026 से लागू): दिनांक 15 जनवरी 2026 को या उसके बाद अनुसूचित जाति, जनजाति या पिछड़ा वर्ग के लिए आरक्षित सीट पर चुने गए पार्षद या महापौर को जांच समिति का जाति वैधता प्रमाणपत्र जमा करने के लिए चुनाव घोषित होने से 6 के बजाय 12 महीने मिलते हैं. समय पर जमा न करने पर चुनाव रद्द होता है और वह व्यक्ति अयोग्य होता है.',
    ),
  },
];
