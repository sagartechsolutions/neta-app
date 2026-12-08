// Panchayat Samiti member, Sabhapati (Chairman) and Upa-Sabhapati (Deputy Chairman): rights, powers and duties
// under the Maharashtra Zilla Parishads and Panchayat Samitis Act, 1961 (India Code text as on 15 April 2026; sections beyond 16
// checked from the India Code table of contents, Zilla Parishad websites and other copies, see sources).
import { T, type RightsDoc } from '../types';

export const PANCHAYAT_SAMITI: RightsDoc = {
  id: 'panchayat_samiti',
  levels: ['panchayat_samiti'],
  kind: 'position',
  title: T(
    'Panchayat Samiti member, Sabhapati and Upa-Sabhapati: rights and duties',
    'पंचायत समिती सदस्य, सभापती व उपसभापती: अधिकार आणि कर्तव्ये',
    'पंचायत समिति सदस्य, सभापति और उपसभापति: अधिकार और कर्तव्य',
  ),
  law: T(
    'Maharashtra Zilla Parishads and Panchayat Samitis Act, 1961 (as amended up to 2026) and Part IX of the Constitution',
    'महाराष्ट्र जिल्हा परिषद व पंचायत समित्या अधिनियम, 1961 (2026 पर्यंतच्या सुधारणांसह) आणि भारतीय संविधानाचा भाग 9',
    'महाराष्ट्र जिला परिषद और पंचायत समिति अधिनियम, 1961 (2026 तक के संशोधनों सहित) और संविधान का भाग 9',
  ),
  sections: [
    {
      heading: T('The post in brief', 'पदाची थोडक्यात माहिती', 'पद के बारे में संक्षेप में'),
      points: [
        T(
          'Every block (taluka) has a Panchayat Samiti. It is the panchayat between the Gram Panchayat and the Zilla Parishad. (Sections 56 and 57)',
          'प्रत्येक गटासाठी (तालुक्यासाठी) एक पंचायत समिती असते. ग्रामपंचायत आणि जिल्हा परिषद यांच्या मधल्या स्तरावरील ही पंचायत आहे. (कलम 56 व 57)',
          'हर ब्लॉक (तालुका) के लिए एक पंचायत समिति होती है। यह ग्राम पंचायत और जिला परिषद के बीच के स्तर की पंचायत है। (धारा 56 और 57)',
        ),
        T(
          'Members are elected directly by the voters, one from each electoral college (gan). (Section 57, Article 243C)',
          'सदस्य मतदारांकडून थेट निवडले जातात. प्रत्येक निर्वाचक गणातून एक सदस्य निवडला जातो. (कलम 57, अनुच्छेद 243C)',
          'सदस्य मतदाता सीधे चुनते हैं। हर निर्वाचक गण से एक सदस्य चुना जाता है। (धारा 57, अनुच्छेद 243C)',
        ),
        T(
          'The Samiti lasts five years from its first meeting, unless it is dissolved earlier under the law. (Section 59, Article 243E)',
          'कायद्यानुसार आधी विसर्जित झाली नाही तर पंचायत समितीचा कार्यकाळ तिच्या पहिल्या सभेपासून पाच वर्षांचा असतो. (कलम 59, अनुच्छेद 243E)',
          'पंचायत समिति का कार्यकाल उसकी पहली बैठक से पाँच वर्ष होता है, जब तक कानून के अनुसार पहले भंग न हो। (धारा 59, अनुच्छेद 243E)',
        ),
        T(
          'Since the 2026 amendment, the Collector also nominates members: 20 percent of the elected members, or at least one. They must have special knowledge or experience of Zilla Parishad or Panchayat Samiti work. (Sections 57 and 59A)',
          '2026 च्या सुधारणेनुसार जिल्हाधिकारी काही सदस्य नामनिर्देशित करतात. त्यांची संख्या निवडून आलेल्या सदस्यांच्या 20 टक्के किंवा किमान एक असते. त्यांना जिल्हा परिषद किंवा पंचायत समितीच्या कामकाजाचे विशेष ज्ञान किंवा अनुभव असावा लागतो. (कलम 57 व 59A)',
          '2026 के संशोधन के अनुसार कलेक्टर कुछ सदस्य नामित करते हैं। उनकी संख्या निर्वाचित सदस्यों की 20 प्रतिशत या कम से कम एक होती है। उन्हें जिला परिषद या पंचायत समिति के कामकाज का विशेष ज्ञान या अनुभव होना चाहिए। (धारा 57 और 59A)',
        ),
        T(
          'Nominated members are chosen after the Sabhapati election, in proportion to the strength of parties and groups. They cannot vote and cannot become Sabhapati, Upa-Sabhapati or a committee chairperson. (Sections 57 and 59A)',
          'सभापती निवडीनंतर पक्ष व गट यांच्या संख्याबळाच्या प्रमाणात नामनिर्देशन होते. नामनिर्देशित सदस्यांना मतदानाचा हक्क नसतो. ते सभापती, उपसभापती किंवा समितीचे अध्यक्ष होऊ शकत नाहीत. (कलम 57 व 59A)',
          'सभापति के चुनाव के बाद दलों और समूहों की संख्या के अनुपात में नामांकन होता है। नामित सदस्यों को मतदान का अधिकार नहीं होता। वे सभापति, उपसभापति या समिति अध्यक्ष नहीं बन सकते। (धारा 57 और 59A)',
        ),
        T(
          'The Sabhapati and Upa-Sabhapati are elected by, and from among, the elected members. Their term is two and a half years. (Sections 64 and 65, Article 243C(5))',
          'सभापती व उपसभापती यांची निवड निवडून आलेले सदस्य आपल्यामधून करतात. त्यांचा कार्यकाळ अडीच वर्षांचा असतो. (कलम 64 व 65, अनुच्छेद 243C(5))',
          'सभापति और उपसभापति का चुनाव निर्वाचित सदस्य अपने में से करते हैं। उनका कार्यकाल ढाई वर्ष का होता है। (धारा 64 और 65, अनुच्छेद 243C(5))',
        ),
        T(
          'The office of Sabhapati is reserved by rotation for Scheduled Castes, Scheduled Tribes, women and other classes, as the law provides. (Section 67, Article 243D(4))',
          'सभापती पद कायद्यातील तरतुदीनुसार अनुसूचित जाती, अनुसूचित जमाती, महिला व इतर प्रवर्गांसाठी आळीपाळीने (चक्रानुक्रमे) राखीव असते. (कलम 67, अनुच्छेद 243D(4))',
          'सभापति का पद कानून के प्रावधान के अनुसार अनुसूचित जाति, अनुसूचित जनजाति, महिलाओं और अन्य वर्गों के लिए बारी-बारी से आरक्षित होता है। (धारा 67, अनुच्छेद 243D(4))',
        ),
      ],
    },
    {
      heading: T('Powers of the Sabhapati and Upa-Sabhapati', 'सभापती व उपसभापतींचे अधिकार', 'सभापति और उपसभापति की शक्तियाँ'),
      points: [
        T(
          'The Sabhapati calls, presides over and conducts the meetings of the Panchayat Samiti. (Section 76)',
          'पंचायत समितीच्या सभा बोलावणे, त्यांचे अध्यक्षस्थान भूषवणे व कामकाज चालवणे हे सभापतींचे काम आहे. (कलम 76)',
          'पंचायत समिति की बैठकें बुलाना, उनकी अध्यक्षता करना और कार्यवाही चलाना सभापति का काम है। (धारा 76)',
        ),
        T(
          'The Sabhapati has access to the Samiti\'s records. He or she supervises and controls the Zilla Parishad officers and staff working in the block, so that the Samiti\'s resolutions are carried out. (Section 76)',
          'सभापतींना पंचायत समितीचे अभिलेख पाहण्याचा अधिकार असतो. समितीचे ठराव अमलात यावेत म्हणून गटात काम करणाऱ्या जिल्हा परिषदेच्या अधिकारी व कर्मचाऱ्यांवर त्यांचे पर्यवेक्षण व नियंत्रण असते. (कलम 76)',
          'सभापति को पंचायत समिति के अभिलेख देखने का अधिकार होता है। समिति के प्रस्ताव लागू हों, इसके लिए ब्लॉक में काम करने वाले जिला परिषद के अधिकारियों और कर्मचारियों पर उनका पर्यवेक्षण और नियंत्रण होता है। (धारा 76)',
        ),
        T(
          'The Sabhapati can call for any information, return, account or report from officers and staff working under the Samiti. (Section 76)',
          'समितीच्या अधिपत्याखाली काम करणाऱ्या अधिकारी व कर्मचाऱ्यांकडून सभापती कोणतीही माहिती, विवरणपत्र, हिशेब किंवा अहवाल मागवू शकतात. (कलम 76)',
          'समिति के अधीन काम करने वाले अधिकारियों और कर्मचारियों से सभापति कोई भी जानकारी, विवरण, हिसाब या रिपोर्ट मँगा सकते हैं। (धारा 76)',
        ),
        T(
          'The Sabhapati can enter and inspect Zilla Parishad or Samiti property in the block, and any work or scheme in progress there. (Section 76)',
          'गटातील जिल्हा परिषद किंवा पंचायत समितीच्या ताब्यातील मालमत्ता आणि तेथे सुरू असलेली कोणतीही कामे किंवा योजना सभापती प्रत्यक्ष जाऊन तपासू शकतात. (कलम 76)',
          'ब्लॉक में जिला परिषद या पंचायत समिति की संपत्ति और वहाँ चल रहे किसी भी कार्य या योजना का सभापति स्वयं जाकर निरीक्षण कर सकते हैं। (धारा 76)',
        ),
        T(
          'The Sabhapati is also a member (Councillor) of the Zilla Parishad. (Section 9(1)(b))',
          'सभापती हे जिल्हा परिषदेचेही सदस्य असतात. (कलम 9(1)(b))',
          'सभापति जिला परिषद के भी सदस्य होते हैं। (धारा 9(1)(b))',
        ),
        T(
          'The Upa-Sabhapati\'s powers and functions are set out in Section 77. Keep a copy of Sections 76 and 77 with you. (Section 77)',
          'उपसभापतींचे अधिकार व कार्ये कलम 77 मध्ये दिली आहेत. कलम 76 व 77 यांची प्रत जवळ ठेवा. (कलम 77)',
          'उपसभापति की शक्तियाँ और कार्य धारा 77 में दिए गए हैं। धारा 76 और 77 की प्रति अपने पास रखें। (धारा 77)',
        ),
        T(
          'A dispute about the validity of the election of the Sabhapati or Upa-Sabhapati is decided by the Commissioner. (Section 68A)',
          'सभापती किंवा उपसभापतींच्या निवडीच्या वैधतेबाबतचा वाद आयुक्त निकाली काढतात. (कलम 68A)',
          'सभापति या उपसभापति के चुनाव की वैधता का विवाद आयुक्त तय करते हैं। (धारा 68A)',
        ),
      ],
    },
    {
      heading: T('Meetings and your work as a member', 'सभा आणि सदस्य म्हणून तुमचे काम', 'बैठकें और सदस्य के रूप में आपका काम'),
      points: [
        T(
          'The Panchayat Samiti must meet at least once a month. (Section 117)',
          'पंचायत समितीची सभा किमान महिन्यातून एकदा झालीच पाहिजे. (कलम 117)',
          'पंचायत समिति की बैठक कम से कम महीने में एक बार होनी ही चाहिए। (धारा 117)',
        ),
        T(
          'The rules on Zilla Parishad meetings, informalities and written proposals (Sections 111, 112 and 115) also apply to Samiti meetings. (Section 118)',
          'जिल्हा परिषदेच्या सभा, अनौपचारिकता आणि लेखी प्रस्ताव यांबाबतची कलमे 111, 112 व 115 पंचायत समितीच्या सभांनाही लागू होतात. (कलम 118)',
          'जिला परिषद की बैठकों, अनौपचारिकता और लिखित प्रस्तावों से जुड़ी धाराएँ 111, 112 और 115 पंचायत समिति की बैठकों पर भी लागू होती हैं। (धारा 118)',
        ),
        T(
          'Read the agenda before each meeting. Raise the needs of your gan in the meeting and get your point written in the minutes.',
          'प्रत्येक सभेपूर्वी विषयपत्रिका वाचा. तुमच्या गणातील गरजा सभेत मांडा आणि तुमचे म्हणणे इतिवृत्तात नोंदवले जाईल याची खात्री करा.',
          'हर बैठक से पहले कार्यसूची पढ़ें। अपने गण की जरूरतें बैठक में रखें और सुनिश्चित करें कि आपकी बात कार्यवृत्त में दर्ज हो।',
        ),
        T(
          'The Act provides for a Committee of Sarpanchas at the Samiti. (Section 77A)',
          'पंचायत समिती स्तरावर सरपंचांच्या समितीची तरतूद अधिनियमात आहे. (कलम 77A)',
          'अधिनियम में पंचायत समिति स्तर पर सरपंचों की समिति का प्रावधान है। (धारा 77A)',
        ),
        T(
          'A copy of the minutes of every Gram Panchayat meeting comes to the Panchayat Samiti within seven days. Use it to know the problems of the villages in your gan. (Village Panchayats Meetings Rules, rule 40)',
          'प्रत्येक ग्रामपंचायत सभेच्या इतिवृत्ताची प्रत सात दिवसांत पंचायत समितीकडे येते. तुमच्या गणातील गावांच्या अडचणी समजून घेण्यासाठी तिचा उपयोग करा. (ग्रामपंचायत सभा नियम, नियम 40)',
          'हर ग्राम पंचायत बैठक के कार्यवृत्त की प्रति सात दिन में पंचायत समिति के पास आती है। अपने गण के गाँवों की समस्याएँ जानने के लिए इसका उपयोग करें। (ग्राम पंचायत बैठक नियम, नियम 40)',
        ),
      ],
    },
    {
      heading: T('Works, money and the Gram Panchayats', 'कामे, निधी आणि ग्रामपंचायती', 'कार्य, धन और ग्राम पंचायतें'),
      points: [
        T(
          'The Samiti\'s powers and functions are in Section 108. It is primarily responsible for certain subjects and can spend from the block grant. (Sections 101, 101A and 108)',
          'पंचायत समितीचे अधिकार व कार्ये कलम 108 मध्ये आहेत. काही विषयांची प्राथमिक जबाबदारी पंचायत समितीची असते आणि ती गट अनुदानातून खर्च करू शकते. (कलम 101, 101A व 108)',
          'पंचायत समिति की शक्तियाँ और कार्य धारा 108 में हैं। कुछ विषयों की प्राथमिक जिम्मेदारी समिति की होती है और वह ब्लॉक अनुदान से खर्च कर सकती है। (धारा 101, 101A और 108)',
        ),
        T(
          'The Zilla Parishad can get its works and development schemes carried out through the Panchayat Samiti. The Samiti must follow the Zilla Parishad\'s instructions. (Sections 108A and 124)',
          'जिल्हा परिषद आपली कामे व विकास योजना पंचायत समितीमार्फत राबवू शकते. पंचायत समितीने जिल्हा परिषदेच्या सूचनांचे पालन करावे लागते. (कलम 108A व 124)',
          'जिला परिषद अपने कार्य और विकास योजनाएँ पंचायत समिति के माध्यम से करवा सकती है। समिति को जिला परिषद के निर्देशों का पालन करना होता है। (धारा 108A और 124)',
        ),
        T(
          'Each Gram Panchayat\'s budget comes to the Panchayat Samiti, which must decide on it by 31 March. (Village Panchayats Act, Section 62)',
          'प्रत्येक ग्रामपंचायतीचे अंदाजपत्रक पंचायत समितीकडे येते. पंचायत समितीने त्यावर 31 मार्चपर्यंत निर्णय घ्यावा लागतो. (ग्रामपंचायत अधिनियम, कलम 62)',
          'हर ग्राम पंचायत का बजट पंचायत समिति के पास आता है। समिति को 31 मार्च तक उस पर निर्णय लेना होता है। (ग्राम पंचायत अधिनियम, धारा 62)',
        ),
        T(
          'An officer sent by the Panchayat Samiti may attend and speak at a Gram Sabha, but cannot vote. (Village Panchayats Act, Section 7(2))',
          'पंचायत समितीने पाठवलेला अधिकारी ग्रामसभेला उपस्थित राहून बोलू शकतो, पण मतदान करू शकत नाही. (ग्रामपंचायत अधिनियम, कलम 7(2))',
          'पंचायत समिति द्वारा भेजा गया अधिकारी ग्राम सभा में उपस्थित होकर बोल सकता है, पर मतदान नहीं कर सकता। (ग्राम पंचायत अधिनियम, धारा 7(2))',
        ),
        T(
          'Any work you ask for needs a Samiti resolution or a written proposal, a budget head and the sanctions required by the rules. Do not promise a work before it is sanctioned.',
          'तुम्ही मागितलेल्या कामासाठी समितीचा ठराव किंवा लेखी प्रस्ताव, अंदाजपत्रकातील तरतूद आणि नियमानुसार आवश्यक मान्यता लागतात. मंजुरी मिळण्यापूर्वी कामाचे आश्वासन देऊ नका.',
          'आपके माँगे गए कार्य के लिए समिति का प्रस्ताव या लिखित प्रस्ताव, बजट में प्रावधान और नियमों के अनुसार जरूरी मंजूरियाँ चाहिए। मंजूरी मिलने से पहले कार्य का वादा न करें।',
        ),
      ],
    },
    {
      heading: T('The Block Development Officer and officers', 'गटविकास अधिकारी आणि अधिकारी', 'खंड विकास अधिकारी और अधिकारी'),
      points: [
        T(
          'Every Panchayat Samiti has a Block Development Officer (BDO), appointed by the State Government. The BDO is the Secretary of the Samiti by virtue of office. (Sections 57 and 97)',
          'प्रत्येक पंचायत समितीसाठी राज्य शासनाने नेमलेले गटविकास अधिकारी असतात. ते पदसिद्ध नात्याने पंचायत समितीचे सचिव असतात. (कलम 57 व 97)',
          'हर पंचायत समिति के लिए राज्य सरकार द्वारा नियुक्त खंड विकास अधिकारी होते हैं। वे पद के नाते पंचायत समिति के सचिव होते हैं। (धारा 57 और 97)',
        ),
        T(
          'The BDO can grant leave to Class III and Class IV Zilla Parishad staff working under the Samiti, and call for information and explanations from them, under the CEO\'s general orders. (Section 98)',
          'मुख्य कार्यकारी अधिकाऱ्यांच्या सर्वसाधारण आदेशांच्या अधीन राहून, समितीखाली काम करणाऱ्या जिल्हा परिषदेच्या वर्ग 3 व वर्ग 4 कर्मचाऱ्यांना गटविकास अधिकारी रजा देऊ शकतात आणि त्यांच्याकडून माहिती व खुलासा मागवू शकतात. (कलम 98)',
          'मुख्य कार्यकारी अधिकारी के सामान्य आदेशों के अधीन, समिति के अधीन काम करने वाले जिला परिषद के वर्ग 3 और वर्ग 4 कर्मचारियों को खंड विकास अधिकारी छुट्टी दे सकते हैं और उनसे जानकारी व स्पष्टीकरण माँग सकते हैं। (धारा 98)',
        ),
        T(
          'Get work done through the BDO by resolutions of the Samiti and by written letters, so there is a record.',
          'पंचायत समितीचे ठराव आणि लेखी पत्रे यांद्वारे गटविकास अधिकाऱ्यांकडून कामे करून घ्या, म्हणजे त्याची नोंद राहते.',
          'समिति के प्रस्तावों और लिखित पत्रों के माध्यम से खंड विकास अधिकारी से काम करवाएँ, ताकि उसका रिकॉर्ड रहे।',
        ),
        T(
          'An irregularity reported by a Gram Sabha or Gram Panchayat goes to the BDO, who must act within three months. If not, it goes to the Zilla Parishad CEO. (Village Panchayats Act, Section 7(7))',
          'ग्रामसभा किंवा ग्रामपंचायतीने कळवलेल्या अनियमिततेवर गटविकास अधिकाऱ्यांनी तीन महिन्यांत कार्यवाही करावी लागते. तसे न झाल्यास प्रकरण जिल्हा परिषदेच्या मुख्य कार्यकारी अधिकाऱ्यांकडे जाते. (ग्रामपंचायत अधिनियम, कलम 7(7))',
          'ग्राम सभा या ग्राम पंचायत द्वारा बताई गई अनियमितता पर खंड विकास अधिकारी को तीन महीने में कार्रवाई करनी होती है। ऐसा न हो तो मामला जिला परिषद के मुख्य कार्यकारी अधिकारी के पास जाता है। (ग्राम पंचायत अधिनियम, धारा 7(7))',
        ),
        T(
          'If the offices of Sabhapati and Upa-Sabhapati are both vacant, the State Government can authorise an officer to carry on their work for a time. (Section 75B)',
          'सभापती व उपसभापती ही दोन्ही पदे रिक्त असल्यास राज्य शासन एखाद्या अधिकाऱ्याला काही काळ त्यांचे काम पाहण्यास प्राधिकृत करू शकते. (कलम 75B)',
          'सभापति और उपसभापति दोनों पद खाली हों तो राज्य सरकार किसी अधिकारी को कुछ समय के लिए उनका काम देखने हेतु अधिकृत कर सकती है। (धारा 75B)',
        ),
      ],
    },
    {
      heading: T('What can cost you the post', 'पद कशामुळे जाऊ शकते', 'पद किन कारणों से जा सकता है'),
      points: [
        T(
          'Members can bring a no-confidence motion against the Sabhapati or Upa-Sabhapati. The number of signatures, the majority needed and the time limits are fixed in Section 72. (Section 72)',
          'सभापती किंवा उपसभापतींविरुद्ध सदस्य अविश्वास ठराव आणू शकतात. किती सदस्यांच्या सह्या लागतात, किती बहुमत लागते आणि कोणत्या मुदती पाळाव्या लागतात हे कलम 72 मध्ये ठरवलेले आहे. (कलम 72)',
          'सदस्य सभापति या उपसभापति के विरुद्ध अविश्वास प्रस्ताव ला सकते हैं। कितने सदस्यों के हस्ताक्षर, कितना बहुमत और कौन सी समय-सीमाएँ, यह धारा 72 में तय है। (धारा 72)',
        ),
        T(
          'The Sabhapati or Upa-Sabhapati can be removed for misconduct (Section 73). A member can also be removed for misconduct (Section 61).',
          'गैरवर्तनासाठी सभापती किंवा उपसभापतींना पदावरून दूर करता येते (कलम 73). सदस्यालाही गैरवर्तनासाठी काढून टाकता येते (कलम 61).',
          'कदाचार के लिए सभापति या उपसभापति को पद से हटाया जा सकता है (धारा 73)। सदस्य को भी कदाचार के लिए हटाया जा सकता है (धारा 61)।',
        ),
        T(
          'The disqualifications for Zilla Parishad councillors in Section 16 also apply to Samiti members. A member who becomes disqualified during the term loses the seat. (Sections 16, 58 and 62)',
          'जिल्हा परिषद सदस्यांसाठी कलम 16 मधील अपात्रता पंचायत समिती सदस्यांनाही लागू होतात. कार्यकाळात अपात्र ठरलेल्या सदस्याचे सदस्यत्व जाते. (कलम 16, 58 व 62)',
          'जिला परिषद सदस्यों के लिए धारा 16 की अयोग्यताएँ पंचायत समिति सदस्यों पर भी लागू होती हैं। कार्यकाल के दौरान अयोग्य हुए सदस्य की सदस्यता चली जाती है। (धारा 16, 58 और 62)',
        ),
        T(
          'Main grounds: more than two children (with a saving for those who had them before the 2000 amendment, if the number does not grow); no toilet certificate; a share in a Zilla Parishad work or contract; Zilla Parishad or panchayat tax not paid within six months of the demand. (Section 16)',
          'अपात्रतेची मुख्य कारणे: दोनपेक्षा जास्त अपत्ये (2000 च्या सुधारणेपूर्वी ती असलेल्यांना, संख्या न वाढल्यास सूट आहे); शौचालय वापराचे प्रमाणपत्र न देणे; जिल्हा परिषदेच्या कामात किंवा कंत्राटात हिस्सा असणे; जिल्हा परिषद किंवा पंचायतीचा कर मागणीपासून सहा महिन्यांत न भरणे. (कलम 16)',
          'अयोग्यता के मुख्य कारण: दो से अधिक संतान (2000 के संशोधन से पहले संतान वालों को, संख्या न बढ़े तो छूट); शौचालय उपयोग का प्रमाणपत्र न देना; जिला परिषद के कार्य या ठेके में हिस्सा होना; जिला परिषद या पंचायत का कर माँग से छह महीने में न भरना। (धारा 16)',
        ),
        T(
          'The State Election Commission also has power to disqualify a member. (Section 62A)',
          'राज्य निवडणूक आयोगालाही सदस्याला अपात्र ठरवण्याचा अधिकार आहे. (कलम 62A)',
          'राज्य निर्वाचन आयोग को भी सदस्य को अयोग्य ठहराने का अधिकार है। (धारा 62A)',
        ),
        T(
          'A Sabhapati elected to a reserved office on a pending caste validity application must submit the validity certificate within six months, or the election ends from the start. Those elected in elections held from 9 February 2026 up to the August 2026 Ordinance were given twelve months. (Section 67(7A))',
          'राखीव सभापती पदावर जात वैधता प्रमाणपत्राचा अर्ज प्रलंबित असताना निवडून आल्यास सहा महिन्यांत वैधता प्रमाणपत्र द्यावे लागते. न दिल्यास निवड सुरुवातीपासून रद्द समजली जाते. 9 फेब्रुवारी 2026 पासून ऑगस्ट 2026 च्या अध्यादेशापर्यंत झालेल्या निवडणुकांत निवडून आलेल्यांना बारा महिन्यांची मुदत दिली आहे. (कलम 67(7A))',
          'आरक्षित सभापति पद पर जाति वैधता प्रमाणपत्र का आवेदन लंबित रहते चुने जाने पर छह महीने में वैधता प्रमाणपत्र देना होता है। न देने पर चुनाव शुरू से रद्द माना जाता है। 9 फरवरी 2026 से अगस्त 2026 के अध्यादेश तक हुए चुनावों में चुने गए लोगों को बारह महीने का समय दिया गया है। (धारा 67(7A))',
        ),
        T(
          'Absence without leave has legal consequences for the Sabhapati and Upa-Sabhapati. Refusing to hand over charge to a successor is a punishable offence. (Sections 74 and 75A)',
          'रजा न घेता गैरहजर राहिल्यास सभापती व उपसभापतींवर कायदेशीर परिणाम होतात. नव्या पदाधिकाऱ्याला कार्यभार सोपवण्यास नकार देणे हा दंडनीय अपराध आहे. (कलम 74 व 75A)',
          'बिना छुट्टी अनुपस्थित रहने पर सभापति और उपसभापति पर कानूनी परिणाम होते हैं। नए पदाधिकारी को कार्यभार सौंपने से इनकार करना दंडनीय अपराध है। (धारा 74 और 75A)',
        ),
      ],
    },
    {
      heading: T('Honorarium, allowances and leave', 'मानधन, भत्ते आणि रजा', 'मानदेय, भत्ते और छुट्टी'),
      points: [
        T(
          'The Sabhapati and Upa-Sabhapati get an honorarium and allowance under Section 69, at the rates fixed by the State Government. (Section 69)',
          'सभापती व उपसभापतींना कलम 69 नुसार राज्य शासनाने ठरवलेल्या दराने मानधन व भत्ता मिळतो. (कलम 69)',
          'सभापति और उपसभापति को धारा 69 के अनुसार राज्य सरकार द्वारा तय दर से मानदेय और भत्ता मिलता है। (धारा 69)',
        ),
        T(
          'Members\' travelling and meeting allowances are as fixed by Government order. Check the latest Rural Development Department GR with the BDO before quoting an amount.',
          'सदस्यांचे प्रवास व सभा भत्ते शासन आदेशानुसार असतात. रक्कम सांगण्यापूर्वी ग्रामविकास विभागाचा नवीनतम शासन निर्णय गटविकास अधिकाऱ्यांकडून तपासून घ्या.',
          'सदस्यों के यात्रा और बैठक भत्ते सरकारी आदेश के अनुसार होते हैं। राशि बताने से पहले ग्राम विकास विभाग का नवीनतम शासन निर्णय खंड विकास अधिकारी से जाँच लें।',
        ),
        T(
          'The Sabhapati and Upa-Sabhapati can take leave of absence as Section 70 provides. Take leave in writing before a long absence. (Section 70)',
          'सभापती व उपसभापती कलम 70 नुसार रजा घेऊ शकतात. दीर्घ काळ गैरहजर राहणार असल्यास आधी लेखी रजा घ्या. (कलम 70)',
          'सभापति और उपसभापति धारा 70 के अनुसार छुट्टी ले सकते हैं। लंबे समय तक अनुपस्थित रहना हो तो पहले लिखित छुट्टी लें। (धारा 70)',
        ),
        T(
          'The Sabhapati and Upa-Sabhapati can resign as Section 71 provides; a member can resign as Section 60 provides. (Sections 60 and 71)',
          'सभापती व उपसभापती कलम 71 नुसार राजीनामा देऊ शकतात. सदस्य कलम 60 नुसार राजीनामा देऊ शकतो. (कलम 60 व 71)',
          'सभापति और उपसभापति धारा 71 के अनुसार इस्तीफा दे सकते हैं। सदस्य धारा 60 के अनुसार इस्तीफा दे सकता है। (धारा 60 और 71)',
        ),
      ],
    },
    {
      heading: T('Good practice', 'चांगल्या कामकाजासाठी', 'अच्छे कामकाज के लिए'),
      points: [
        T(
          'Keep away from any decision on a work or contract in which you or your family has an interest.',
          'ज्या कामात किंवा कंत्राटात तुमचा किंवा कुटुंबाचा हितसंबंध आहे त्या निर्णयापासून दूर राहा.',
          'जिस कार्य या ठेके में आपका या परिवार का हित हो, उसके निर्णय से दूर रहें।',
        ),
        T(
          'Raise the needs of your gan in Samiti meetings and follow them up in writing with the BDO. Keep copies.',
          'तुमच्या गणातील गरजा पंचायत समितीच्या सभेत मांडा आणि गटविकास अधिकाऱ्यांकडे लेखी पाठपुरावा करा. प्रती जपून ठेवा.',
          'अपने गण की जरूरतें समिति की बैठक में रखें और खंड विकास अधिकारी के पास लिखित रूप से अनुवर्ती कार्रवाई करें। प्रतियाँ संभालकर रखें।',
        ),
        T(
          'Stay in touch with the Sarpanchs of your gan. Gram Panchayat budgets and minutes come to the Samiti, so you can help solve their problems early.',
          'तुमच्या गणातील सरपंचांशी संपर्क ठेवा. ग्रामपंचायतींची अंदाजपत्रके व इतिवृत्ते पंचायत समितीकडे येतात, त्यामुळे त्यांच्या अडचणी लवकर सोडवण्यास तुम्ही मदत करू शकता.',
          'अपने गण के सरपंचों से संपर्क में रहें। ग्राम पंचायतों के बजट और कार्यवृत्त समिति के पास आते हैं, इसलिए आप उनकी समस्याएँ जल्दी सुलझाने में मदद कर सकते हैं।',
        ),
        T(
          'File your election expenses account on time and keep the receipt. Pay your own taxes to the Gram Panchayat and Zilla Parishad on time.',
          'निवडणूक खर्चाचा हिशेब वेळेवर सादर करा आणि त्याची पोच जपून ठेवा. ग्रामपंचायत व जिल्हा परिषदेचे तुमचे स्वतःचे कर वेळेवर भरा.',
          'चुनाव खर्च का हिसाब समय पर जमा करें और उसकी पावती संभालकर रखें। ग्राम पंचायत और जिला परिषद के अपने कर समय पर भरें।',
        ),
      ],
    },
  ],
  sources: [
    { label: 'Maharashtra Zilla Parishads and Panchayat Samitis Act, 1961 (India Code, text as on 15 April 2026: contents list and sections 1 to 16)', url: 'https://www.indiacode.nic.in/bitstream/123456789/19697/1/zila.pdf' },
    { label: 'L.A. Bill XV of 2026: Zilla Parishads and Panchayat Samitis (Second Amendment), nominated members (bill as introduced)', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2026/Bill15of2026MH.pdf' },
    { label: 'L.A. Bill XV of 2026 as passed by the Legislative Council (Marathi, Maharashtra Legislature website)', url: 'https://mls.org.in/council-bill/2026/%E0%A4%B5%E0%A4%BF%E0%A4%A7%E0%A4%BE%E0%A4%A8%E0%A4%B8%E0%A4%AD%E0%A5%87%E0%A4%9A%E0%A5%80%20%E0%A4%B8%E0%A4%A8%20%E0%A5%A8%E0%A5%A6%E0%A5%A8%E0%A5%AC%20%E0%A4%9A%E0%A5%80%20%E0%A4%B5%E0%A4%BF%E0%A4%A7%E0%A4%BE%E0%A4%A8%E0%A4%AA%E0%A4%B0%E0%A4%BF%E0%A4%B7%E0%A4%A6%E0%A5%87%E0%A4%A8%E0%A5%87%20%E0%A4%B8%E0%A4%82%E0%A4%AE%E0%A4%A4%20%E0%A4%95%E0%A5%87%E0%A4%B2%E0%A5%87%E0%A4%B2%E0%A5%80%20%E0%A4%B5%E0%A4%BF%E0%A4%A7%E0%A5%87%E0%A4%AF%E0%A4%95%E0%A5%87/%E0%A4%B5%E0%A4%BF.%20%E0%A4%B8.%20%E0%A4%B5%E0%A4%BF.%20%E0%A4%95%E0%A5%8D%E0%A4%B0.%20%E0%A5%A7%E0%A5%AB/%E0%A4%B5%E0%A4%BF.%20%E0%A4%B8.%20%E0%A4%B5%E0%A4%BF.%20%E0%A4%95%E0%A5%8D%E0%A4%B0.%20%E0%A5%A7%E0%A5%AB%20-Marathi.pdf' },
    { label: 'Zilla Parishad Satara: introduction page quoting sections 57, 76, 97 and 98 of the Act', url: 'https://www.zpsatara.gov.in/?p=345' },
    { label: 'Zilla Parishad Jalgaon: committees page (Samiti meets monthly under section 117)', url: 'https://zpjalgaon.gov.in/?p=8386' },
    { label: 'Mah. Ordinance XI of 2024 (term of two and a half years for Sabhapati and Upa-Sabhapati, stated in the Statement)', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2024/Ord11of2024MH.pdf' },
    { label: 'Mah. Ordinance X of 2026 (twelve months for caste validity, section 67(7A))', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2026/Ord10of2026MH.pdf' },
    { label: 'Maharashtra Village Panchayats (Amendment) Act, 2020: section 62 budget (district website copy)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/2025021079046922.pdf' },
    { label: 'Maharashtra Village Panchayats Act, 1959 (India Code, consolidated text)', url: 'https://www.indiacode.nic.in/bitstream/123456789/19645/1/village.pdf' },
    { label: 'Constitution (Seventy-third Amendment) Act, 1992: Part IX (district website copy)', url: 'https://cdnbbsr.s3waas.gov.in/s31c6a0198177bfcc9bd93f6aab94aad3c/uploads/2022/05/2022051985.pdf' },
    { label: 'Section 58 of the Act (unofficial copy, Indian Kanoon): Zilla Parishad disqualifications applied to Samiti members', url: 'https://future.indiankanoon.org/doc/148040204/' },
    { label: 'Section 117 of the Act (unofficial copy, Indian Kanoon): monthly meeting', url: 'https://future.indiankanoon.org/doc/199232821/' },
  ],
  checkedOn: '2026-12-04',
};
