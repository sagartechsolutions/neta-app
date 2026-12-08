// Local-body laws: Village Panchayats, Zilla Parishads and Panchayat Samitis.
// Every entry was checked against the source named in `verifiedFrom`.
import { T, type LibGr } from '../types';

const RDD = T('Rural Development Department', 'ग्रामविकास विभाग', 'ग्रामीण विकास विभाग');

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
      'GR PDF of 30 July 2019 opened on gr.maharashtra.gov.in (number, date, slabs, 75:25 share, in force from 1 July 2019). 14 August 2019 GR read in a copy on a private GR website. 2024 doubling: State Cabinet decision of 23 September 2024 reported with the same slab amounts by Deshdoot (25 September 2024), Mahabharti and Majhi Grampanchayat (citing Mahasamvad); the 2024 GR itself was not found.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'Amounts under this GR (from 1 July 2019): Sarpanch ₹ 3,000, ₹ 4,000, ₹ 5,000 and Upa-Sarpanch ₹ 1,000, ₹ 1,500, ₹ 2,000 a month. The State Cabinet doubled them on 23 September 2024: Sarpanch ₹ 6,000, ₹ 8,000, ₹ 10,000 and Upa-Sarpanch ₹ 2,000, ₹ 3,000, ₹ 4,000 a month. Get the number and date of the 2024 GR, and the share the Gram Panchayat now pays, from the Block Development Officer before quoting it.',
      'या शासन निर्णयानुसार रक्कम (1 जुलै 2019 पासून): सरपंच दरमहा ₹ 3,000, ₹ 4,000, ₹ 5,000 आणि उपसरपंच ₹ 1,000, ₹ 1,500, ₹ 2,000. राज्य मंत्रिमंडळाने दिनांक 23 सप्टेंबर 2024 रोजी हे मानधन दुप्पट केले: सरपंच दरमहा ₹ 6,000, ₹ 8,000, ₹ 10,000 आणि उपसरपंच ₹ 2,000, ₹ 3,000, ₹ 4,000. 2024 च्या शासन निर्णयाचा क्रमांक, दिनांक आणि ग्रामपंचायतीचा हिस्सा गटविकास अधिकाऱ्यांकडून घेऊनच तो उद्धृत करावा.',
      'इस शासन निर्णय के अनुसार राशि (1 जुलाई 2019 से): सरपंच हर महीने ₹ 3,000, ₹ 4,000, ₹ 5,000 और उपसरपंच ₹ 1,000, ₹ 1,500, ₹ 2,000. राज्य मंत्रिमंडल ने दिनांक 23 सितंबर 2024 को यह मानदेय दोगुना किया: सरपंच हर महीने ₹ 6,000, ₹ 8,000, ₹ 10,000 और उपसरपंच ₹ 2,000, ₹ 3,000, ₹ 4,000. 2024 के शासन निर्णय का क्रमांक, दिनांक और ग्राम पंचायत का हिस्सा खंड विकास अधिकारी से लेकर ही उसका हवाला दें.',
    ),
  },
];
