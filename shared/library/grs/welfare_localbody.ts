// Local-body laws: Village Panchayats, Zilla Parishads and Panchayat Samitis.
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
      'Consolidated Act text (as on 4 April 2025) opened on indiacode.nic.in; sections 1, 7 and 8 read there. Amendment Act XLII of 2022 opened on a district website file store (cdnbbsr.s3waas.gov.in).',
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
    summary: T(
      'The law that sets up a Zilla Parishad for each rural district and a Panchayat Samiti for each block: their members, President and Chairman, committees, powers, staff and funds. Notifications made under it (reservation of President and Chairman posts, appointment of administrators, service rules) are listed on the same India Code page.',
      'प्रत्येक ग्रामीण जिल्ह्यासाठी जिल्हा परिषद आणि प्रत्येक तालुक्यासाठी पंचायत समिती स्थापन करणारा कायदा: सदस्य, अध्यक्ष व सभापती, समित्या, अधिकार, कर्मचारी आणि निधी. त्याखालील अधिसूचना (अध्यक्ष व सभापती पदांचे आरक्षण, प्रशासक नेमणूक, सेवा नियम) याच India Code पानावर दिल्या आहेत.',
      'हर ग्रामीण जिले के लिए जिला परिषद और हर तालुका के लिए पंचायत समिति बनाने वाला कानून: सदस्य, अध्यक्ष और सभापति, समितियां, अधिकार, कर्मचारी और निधि. इसके तहत अधिसूचनाएं (अध्यक्ष और सभापति पदों का आरक्षण, प्रशासक नियुक्ति, सेवा नियम) इसी India Code पृष्ठ पर दी गई हैं.',
    ),
    url: 'https://www.indiacode.nic.in/handle/123456789/19697',
    verifiedFrom:
      'India Code record opened: title and year of the Act, and its list of notifications (latest: 9 September 2025 reservation of President and Chairman posts; 15 April 2026 amendment on nominated members). The Act text PDF itself was not opened.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'The India Code record lists an amendment of 15 April 2026 on nominating members to Zilla Parishads and Panchayat Samitis. Read the amendment itself before relying on it.',
      'India Code नोंदीत जिल्हा परिषद व पंचायत समित्यांवर सदस्य नामनिर्देशित करण्याबाबत दिनांक 15 एप्रिल 2026 ची सुधारणा नमूद आहे. त्यावर अवलंबून राहण्यापूर्वी ती सुधारणा प्रत्यक्ष वाचावी.',
      'India Code रिकॉर्ड में जिला परिषद और पंचायत समितियों में सदस्य नामित करने के बारे में दिनांक 15 अप्रैल 2026 का संशोधन दर्ज है. उस पर भरोसा करने से पहले वह संशोधन स्वयं पढ़ें.',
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
      'GR PDF of 30 July 2019 opened on gr.maharashtra.gov.in (number, date, slabs, 75:25 share, in force from 1 July 2019). 14 August 2019 GR (online payment) opened on gr.maharashtra.gov.in (code 201907301543123320). 2024 doubling: State Cabinet decision of 23 September 2024 reported with the same slab amounts by Deshdoot (25 September 2024), Mahabharti and Majhi Grampanchayat (citing Mahasamvad); the 2024 GR itself was not found.',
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
      'India Code record opened (Act 40 of 1965, enacted 10 September 1965, Urban Development Department) and the consolidated text as on 4 April 2025 (contents list: sections 40, 51-1A, 51A-1A). 2025 and 2026 amendment Bills opened on prsindia.org.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'An Ordinance of 30 April 2025 let a Council, with State approval, give a rebate in the 2% a month penalty on unpaid property tax (Bill LXII of 2025 to replace it). An Ordinance of 26 December 2025 lets a directly elected President also hold a councillor seat, with only one vote and a casting vote on a tie (Bill I of 2026, introduced on 24 February 2026, to replace it). Check the passed Acts before quoting.',
      'दिनांक 30 एप्रिल 2025 च्या अध्यादेशाने थकीत मालमत्ता करावरील दरमहा 2 टक्के शास्तीत शासनाच्या मान्यतेने सूट देण्याचा अधिकार परिषदेला दिला (तो बदलण्यासाठी विधेयक क्र. 62, 2025). दिनांक 26 डिसेंबर 2025 च्या अध्यादेशानुसार थेट निवडून आलेला नगराध्यक्ष नगरसेवक पदही धारण करू शकतो, त्याला एकच मत आणि समान मते पडल्यास निर्णायक मत (तो बदलण्यासाठी विधेयक क्र. 1, 2026, दिनांक 24 फेब्रुवारी 2026 रोजी मांडले). उद्धृत करण्यापूर्वी संमत अधिनियम पाहावा.',
      'दिनांक 30 अप्रैल 2025 के अध्यादेश ने बकाया संपत्ति कर पर हर महीने 2 प्रतिशत दंड में शासन की मंजूरी से छूट देने का अधिकार परिषद को दिया (उसे बदलने के लिए विधेयक क्र. 62, 2025). दिनांक 26 दिसंबर 2025 के अध्यादेश के अनुसार सीधे चुना गया नगराध्यक्ष पार्षद पद भी रख सकता है, उसे एक ही मत और बराबर मत होने पर निर्णायक मत (उसे बदलने के लिए विधेयक क्र. 1, 2026, दिनांक 24 फरवरी 2026 को पेश). हवाला देने से पहले पारित अधिनियम देखें.',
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
      'India Code record opened: short title, Act 59 of 1949, enacted 29 December 1949, Urban Development Department. Government text as modified up to 8 June 2018 opened on a district file store (cdnbbsr.s3waas.gov.in): old name replaced by Mah. 23 of 2012; contents list Mayor and Deputy Mayor (s. 19), Standing Committee (s. 20), Ward Committees (s. 29A), Commissioner (s. 36).',
    checkedOn: '2026-12-04',
  },
];
