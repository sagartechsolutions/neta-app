// Zilla Parishad member (Councillor), President, Vice-President and subject committee chairmen: rights, powers and duties
// under the Maharashtra Zilla Parishads and Panchayat Samitis Act, 1961 (India Code text as on 15 April 2026; sections beyond 16
// checked from the India Code table of contents, Zilla Parishad websites, Ordinances and other copies, see sources).
import { T, type RightsDoc } from '../types';

export const ZILLA_PARISHAD: RightsDoc = {
  id: 'zilla_parishad',
  levels: ['zilla_parishad'],
  kind: 'position',
  title: T(
    'Zilla Parishad member, President, Vice-President and committee chairmen: rights and duties',
    'जिल्हा परिषद सदस्य, अध्यक्ष, उपाध्यक्ष व विषय समिती सभापती: अधिकार आणि कर्तव्ये',
    'जिला परिषद सदस्य, अध्यक्ष, उपाध्यक्ष और विषय समिति सभापति: अधिकार और कर्तव्य',
  ),
  law: T(
    'Maharashtra Zilla Parishads and Panchayat Samitis Act, 1961 (as amended up to 2026), Maharashtra District Planning Committees Act, 1998 and Part IX of the Constitution',
    'महाराष्ट्र जिल्हा परिषद व पंचायत समित्या अधिनियम, 1961 (2026 पर्यंतच्या सुधारणांसह), महाराष्ट्र जिल्हा नियोजन समिती अधिनियम, 1998 आणि भारतीय संविधानाचा भाग 9',
    'महाराष्ट्र जिला परिषद और पंचायत समिति अधिनियम, 1961 (2026 तक के संशोधनों सहित), महाराष्ट्र जिला योजना समिति अधिनियम, 1998 और संविधान का भाग 9',
  ),
  sections: [
    {
      heading: T('The post in brief', 'पदाची थोडक्यात माहिती', 'पद के बारे में संक्षेप में'),
      points: [
        T(
          'The Zilla Parishad is the panchayat at the district level. Its elected members (Councillors) are chosen directly by the voters of each electoral division (gat). The State Election Commission fixes the number of seats. (Section 9(1)(a), Article 243C)',
          'जिल्हा परिषद ही जिल्हा स्तरावरील पंचायत आहे. तिचे निवडून आलेले सदस्य प्रत्येक निवडणूक विभागातील (गटातील) मतदार थेट निवडतात. जागांची संख्या राज्य निवडणूक आयोग ठरवतो. (कलम 9(1)(a), अनुच्छेद 243C)',
          'जिला परिषद जिला स्तर की पंचायत है। इसके निर्वाचित सदस्य हर निर्वाचन विभाग (गट) के मतदाता सीधे चुनते हैं। सीटों की संख्या राज्य निर्वाचन आयोग तय करता है। (धारा 9(1)(a), अनुच्छेद 243C)',
        ),
        T(
          'The Sabhapati (Chairman) of every Panchayat Samiti in the district is also a member of the Zilla Parishad. (Section 9(1)(b))',
          'जिल्ह्यातील प्रत्येक पंचायत समितीचे सभापती हे जिल्हा परिषदेचेही सदस्य असतात. (कलम 9(1)(b))',
          'जिले की हर पंचायत समिति के सभापति जिला परिषद के भी सदस्य होते हैं। (धारा 9(1)(b))',
        ),
        T(
          'Since the 2026 amendment, the Collector also nominates Councillors: 10 percent of the elected Councillors, or at least five. They must have special knowledge or experience of Zilla Parishad work. (Sections 9(1)(c) and 10-1A)',
          '2026 च्या सुधारणेनुसार जिल्हाधिकारी काही सदस्य नामनिर्देशित करतात. त्यांची संख्या निवडून आलेल्या सदस्यांच्या 10 टक्के किंवा किमान पाच असते. त्यांना जिल्हा परिषदेच्या कामकाजाचे विशेष ज्ञान किंवा अनुभव असावा लागतो. (कलम 9(1)(c) व 10-1A)',
          '2026 के संशोधन के अनुसार कलेक्टर कुछ सदस्य नामित करते हैं। उनकी संख्या निर्वाचित सदस्यों की 10 प्रतिशत या कम से कम पाँच होती है। उन्हें जिला परिषद के कामकाज का विशेष ज्ञान या अनुभव होना चाहिए। (धारा 9(1)(c) और 10-1A)',
        ),
        T(
          'Nominated Councillors are chosen at a special meeting after the President\'s election, in proportion to the strength of parties and groups. They cannot vote in the Zilla Parishad or its committees, and cannot become President, Vice-President or a committee chairperson. (Sections 9(1)(c) and 10-1A)',
          'अध्यक्ष निवडीनंतर होणाऱ्या विशेष सभेत पक्ष व गट यांच्या संख्याबळाच्या प्रमाणात नामनिर्देशन होते. नामनिर्देशित सदस्यांना जिल्हा परिषद किंवा समित्यांच्या सभेत मतदानाचा हक्क नसतो. ते अध्यक्ष, उपाध्यक्ष किंवा समितीचे सभापती होऊ शकत नाहीत. (कलम 9(1)(c) व 10-1A)',
          'अध्यक्ष के चुनाव के बाद होने वाली विशेष बैठक में दलों और समूहों की संख्या के अनुपात में नामांकन होता है। नामित सदस्यों को जिला परिषद या समितियों की बैठक में मतदान का अधिकार नहीं होता। वे अध्यक्ष, उपाध्यक्ष या समिति सभापति नहीं बन सकते। (धारा 9(1)(c) और 10-1A)',
        ),
        T(
          'The term of the Zilla Parishad is five years. (Section 10(2), Article 243E)',
          'जिल्हा परिषदेचा कार्यकाळ पाच वर्षांचा असतो. (कलम 10(2), अनुच्छेद 243E)',
          'जिला परिषद का कार्यकाल पाँच वर्ष का होता है। (धारा 10(2), अनुच्छेद 243E)',
        ),
        T(
          'To stand for election you must be at least 21 years old and be on the voters\' list of an electoral division in the district. (Section 15)',
          'निवडणूक लढवण्यासाठी वय किमान 21 वर्षे असावे आणि जिल्ह्यातील एखाद्या निवडणूक विभागाच्या मतदार यादीत नाव असावे. (कलम 15)',
          'चुनाव लड़ने के लिए आयु कम से कम 21 वर्ष हो और जिले के किसी निर्वाचन विभाग की मतदाता सूची में नाम हो। (धारा 15)',
        ),
        T(
          'A Councillor elected to a reserved seat on a pending caste validity application must submit the validity certificate within six months of being declared elected, or the election ends from the start. (Section 12A)',
          'राखीव जागेवर जात वैधता प्रमाणपत्राचा अर्ज प्रलंबित असताना निवडून आलेल्या सदस्याने निवडून आल्याचे घोषित झाल्यापासून सहा महिन्यांत वैधता प्रमाणपत्र द्यावे लागते. न दिल्यास निवड सुरुवातीपासून रद्द समजली जाते. (कलम 12A)',
          'आरक्षित सीट पर जाति वैधता प्रमाणपत्र का आवेदन लंबित रहते चुने गए सदस्य को निर्वाचित घोषित होने से छह महीने में वैधता प्रमाणपत्र देना होता है। न देने पर चुनाव शुरू से रद्द माना जाता है। (धारा 12A)',
        ),
        T(
          'For those elected in elections held from 9 February 2026 up to the August 2026 Ordinance, the time for the validity certificate is twelve months. Check with the Collector\'s election office which rule applies to you. (Section 12A)',
          '9 फेब्रुवारी 2026 पासून ऑगस्ट 2026 च्या अध्यादेशापर्यंत झालेल्या निवडणुकांत निवडून आलेल्यांसाठी वैधता प्रमाणपत्राची मुदत बारा महिने आहे. तुम्हाला कोणता नियम लागू आहे ते जिल्हाधिकारी कार्यालयातील निवडणूक शाखेकडून तपासा. (कलम 12A)',
          '9 फरवरी 2026 से अगस्त 2026 के अध्यादेश तक हुए चुनावों में चुने गए लोगों के लिए वैधता प्रमाणपत्र की समय-सीमा बारह महीने है। आप पर कौन सा नियम लागू है, कलेक्टर कार्यालय की चुनाव शाखा से जाँच लें। (धारा 12A)',
        ),
      ],
    },
    {
      heading: T('President and Vice-President', 'अध्यक्ष व उपाध्यक्ष', 'अध्यक्ष और उपाध्यक्ष'),
      points: [
        T(
          'The President and Vice-President are elected by, and from among, the elected Councillors. Their term is two and a half years. (Sections 42 and 43, Article 243C(5))',
          'अध्यक्ष व उपाध्यक्ष यांची निवड निवडून आलेले सदस्य आपल्यामधून करतात. त्यांचा कार्यकाळ अडीच वर्षांचा असतो. (कलम 42 व 43, अनुच्छेद 243C(5))',
          'अध्यक्ष और उपाध्यक्ष का चुनाव निर्वाचित सदस्य अपने में से करते हैं। उनका कार्यकाल ढाई वर्ष का होता है। (धारा 42 और 43, अनुच्छेद 243C(5))',
        ),
        T(
          'The office of President is reserved by rotation for Scheduled Castes, Scheduled Tribes, women and other classes, as the law provides. A President on a reserved office has the same caste validity time limit as a Councillor. (Section 42, Article 243D(4))',
          'अध्यक्ष पद कायद्यातील तरतुदीनुसार अनुसूचित जाती, अनुसूचित जमाती, महिला व इतर प्रवर्गांसाठी आळीपाळीने (चक्रानुक्रमे) राखीव असते. राखीव पदावरील अध्यक्षांनाही जात वैधतेची तीच मुदत लागू आहे. (कलम 42, अनुच्छेद 243D(4))',
          'अध्यक्ष का पद कानून के प्रावधान के अनुसार अनुसूचित जाति, अनुसूचित जनजाति, महिलाओं और अन्य वर्गों के लिए बारी-बारी से आरक्षित होता है। आरक्षित पद पर अध्यक्ष के लिए भी जाति वैधता की वही समय-सीमा लागू है। (धारा 42, अनुच्छेद 243D(4))',
        ),
        T(
          'The President calls, presides over and conducts the meetings of the Zilla Parishad, and has access to its records. (Section 54(1))',
          'जिल्हा परिषदेच्या सभा बोलावणे, त्यांचे अध्यक्षस्थान भूषवणे व कामकाज चालवणे हे अध्यक्षांचे काम आहे. जिल्हा परिषदेचे अभिलेख पाहण्याचा अधिकार त्यांना असतो. (कलम 54(1))',
          'जिला परिषद की बैठकें बुलाना, उनकी अध्यक्षता करना और कार्यवाही चलाना अध्यक्ष का काम है। उन्हें जिला परिषद के अभिलेख देखने का अधिकार होता है। (धारा 54(1))',
        ),
        T(
          'The President watches over the financial and executive administration, and supervises and controls the Chief Executive Officer so that the resolutions of the Parishad, its committees and the Panchayat Samitis are carried out. (Section 54(1))',
          'अध्यक्ष जिल्हा परिषदेच्या आर्थिक व कार्यकारी प्रशासनावर लक्ष ठेवतात. जिल्हा परिषद, तिच्या समित्या आणि पंचायत समित्या यांचे ठराव अमलात यावेत म्हणून मुख्य कार्यकारी अधिकाऱ्यांवर त्यांचे प्रशासकीय पर्यवेक्षण व नियंत्रण असते. (कलम 54(1))',
          'अध्यक्ष जिला परिषद के वित्तीय और कार्यकारी प्रशासन पर नजर रखते हैं। जिला परिषद, उसकी समितियों और पंचायत समितियों के प्रस्ताव लागू हों, इसके लिए मुख्य कार्यकारी अधिकारी पर उनका प्रशासनिक पर्यवेक्षण और नियंत्रण होता है। (धारा 54(1))',
        ),
        T(
          'In an emergency, for public service or safety, the President can order a work to be done, suspended or stopped without waiting for sanction. He or she must report it at once to the Parishad, the Standing Committee and the subject committee, which can change or cancel the order. (Section 54(2) and (4))',
          'आणीबाणीच्या वेळी जनतेची सेवा किंवा सुरक्षितता यासाठी आवश्यक असल्यास अध्यक्ष मंजुरीची वाट न पाहता एखादे काम करण्याचा, थांबवण्याचा किंवा स्थगित करण्याचा आदेश देऊ शकतात. त्याचा अहवाल त्यांनी तत्काळ जिल्हा परिषद, स्थायी समिती व संबंधित विषय समितीला द्यावा लागतो. त्या हा आदेश बदलू किंवा रद्द करू शकतात. (कलम 54(2) व (4))',
          'आपातकाल में जनता की सेवा या सुरक्षा के लिए जरूरी हो तो अध्यक्ष मंजूरी की प्रतीक्षा किए बिना कोई कार्य करने, रोकने या स्थगित करने का आदेश दे सकते हैं। इसकी रिपोर्ट उन्हें तुरंत जिला परिषद, स्थायी समिति और संबंधित विषय समिति को देनी होती है, जो आदेश बदल या रद्द कर सकती हैं। (धारा 54(2) और (4))',
        ),
        T(
          'The Vice-President presides when the President is absent, uses the powers the President gives in writing, and acts as President when the office is vacant. (Section 55)',
          'अध्यक्ष गैरहजर असताना उपाध्यक्ष सभेचे अध्यक्षस्थान भूषवतात. अध्यक्षांनी लेखी सोपवलेले अधिकार ते वापरतात आणि अध्यक्ष पद रिक्त असताना अध्यक्षांचे काम पाहतात. (कलम 55)',
          'अध्यक्ष की अनुपस्थिति में उपाध्यक्ष बैठक की अध्यक्षता करते हैं। अध्यक्ष द्वारा लिखित में सौंपी गई शक्तियों का उपयोग करते हैं और अध्यक्ष पद खाली होने पर अध्यक्ष का काम देखते हैं। (धारा 55)',
        ),
      ],
    },
    {
      heading: T('Standing Committee and subject committees', 'स्थायी समिती व विषय समित्या', 'स्थायी समिति और विषय समितियाँ'),
      points: [
        T(
          'The Zilla Parishad has a Standing Committee and subject committees. Members of the committees are elected at a meeting of the Parishad by single transferable vote. (Sections 78, 79 and 80)',
          'जिल्हा परिषदेची एक स्थायी समिती आणि विषय समित्या असतात. समित्यांचे सदस्य जिल्हा परिषदेच्या सभेत एकल संक्रमणीय मतपद्धतीने निवडले जातात. (कलम 78, 79 व 80)',
          'जिला परिषद की एक स्थायी समिति और विषय समितियाँ होती हैं। समितियों के सदस्य जिला परिषद की बैठक में एकल संक्रमणीय मत पद्धति से चुने जाते हैं। (धारा 78, 79 और 80)',
        ),
        T(
          'The President chairs the Standing Committee. The Vice-President and the subject committee chairmen are its members by virtue of office.',
          'स्थायी समितीचे अध्यक्ष जिल्हा परिषद अध्यक्ष असतात. उपाध्यक्ष व विषय समित्यांचे सभापती तिचे पदसिद्ध सदस्य असतात.',
          'स्थायी समिति के अध्यक्ष जिला परिषद अध्यक्ष होते हैं। उपाध्यक्ष और विषय समितियों के सभापति उसके पदेन सदस्य होते हैं।',
        ),
        T(
          'Common subject committees: Finance, Works, Agriculture, Social Welfare, Education, Health, Women and Child Welfare, and Animal Husbandry and Dairy. There is also a committee for water conservation, drinking water and sanitation. (Sections 79A and 80)',
          'नेहमीच्या विषय समित्या: वित्त, बांधकाम, कृषी, समाजकल्याण, शिक्षण, आरोग्य, महिला व बालकल्याण आणि पशुसंवर्धन व दुग्धव्यवसाय. याशिवाय जलसंधारण, पिण्याचे पाणी व स्वच्छता यासाठी समिती असते. (कलम 79A व 80)',
          'सामान्य विषय समितियाँ: वित्त, निर्माण, कृषि, समाज कल्याण, शिक्षा, स्वास्थ्य, महिला एवं बाल कल्याण और पशुपालन एवं दुग्ध व्यवसाय। इसके अलावा जल संरक्षण, पेयजल और स्वच्छता के लिए समिति होती है। (धारा 79A और 80)',
        ),
        T(
          'The Standing Committee and subject committees meet at least once a month. The powers of the committees and of their chairmen are in Sections 91 and 109; the Finance Committee has special powers. (Sections 91, 109, 109A and 119)',
          'स्थायी समिती व विषय समित्यांची सभा किमान महिन्यातून एकदा होते. समित्यांचे व त्यांच्या सभापतींचे अधिकार कलम 91 व 109 मध्ये आहेत. वित्त समितीला विशेष अधिकार आहेत. (कलम 91, 109, 109A व 119)',
          'स्थायी समिति और विषय समितियों की बैठक कम से कम महीने में एक बार होती है। समितियों और उनके सभापतियों की शक्तियाँ धारा 91 और 109 में हैं। वित्त समिति को विशेष शक्तियाँ हैं। (धारा 91, 109, 109A और 119)',
        ),
        T(
          'A committee chairman can require Government officers to attend committee meetings, and can circulate written proposals. (Sections 120 and 121)',
          'समितीचे सभापती शासकीय अधिकाऱ्यांना समितीच्या सभेला उपस्थित राहण्यास सांगू शकतात आणि लेखी प्रस्ताव सदस्यांमध्ये फिरवू शकतात. (कलम 120 व 121)',
          'समिति के सभापति सरकारी अधिकारियों को समिति की बैठक में उपस्थित रहने को कह सकते हैं और लिखित प्रस्ताव सदस्यों में परिचालित कर सकते हैं। (धारा 120 और 121)',
        ),
        T(
          'Subject committee chairmen get an honorarium as the Government fixes. A no-confidence motion can be brought against a subject committee chairman. (Sections 84, 84A and 87)',
          'विषय समिती सभापतींना शासन ठरवेल त्याप्रमाणे मानधन मिळते. विषय समिती सभापतींविरुद्ध अविश्वास ठराव आणता येतो. (कलम 84, 84A व 87)',
          'विषय समिति सभापतियों को सरकार द्वारा तय मानदेय मिलता है। विषय समिति सभापति के विरुद्ध अविश्वास प्रस्ताव लाया जा सकता है। (धारा 84, 84A और 87)',
        ),
      ],
    },
    {
      heading: T('In the general body meeting', 'सर्वसाधारण सभेत', 'सामान्य सभा में'),
      points: [
        T(
          'The Zilla Parishad meets as often as needed, but not more than three months may pass between two meetings. (Section 111(1))',
          'जिल्हा परिषदेची सभा गरजेनुसार कितीही वेळा होऊ शकते, पण दोन सभांमध्ये तीन महिन्यांपेक्षा जास्त अंतर असू नये. (कलम 111(1))',
          'जिला परिषद की बैठक जरूरत के अनुसार कितनी भी बार हो सकती है, पर दो बैठकों के बीच तीन महीने से अधिक का अंतर नहीं होना चाहिए। (धारा 111(1))',
        ),
        T(
          'Two-fifths of the Councillors can ask the President in writing for a special meeting. As a rule, a special meeting is not called within 60 days of the last meeting, and its notice must fix a date within 30 days. (Section 111(3))',
          'एकूण सदस्यांपैकी दोन पंचमांश सदस्य अध्यक्षांकडे लेखी मागणी करून विशेष सभा मागू शकतात. साधारणपणे मागील सभेपासून 60 दिवसांच्या आत विशेष सभा बोलावली जात नाही. विशेष सभेच्या नोटिशीत 30 दिवसांच्या आतील तारीख द्यावी लागते. (कलम 111(3))',
          'कुल सदस्यों में से दो-पाँचवें सदस्य अध्यक्ष से लिखित माँग करके विशेष बैठक बुलवा सकते हैं। सामान्यतः पिछली बैठक से 60 दिन के भीतर विशेष बैठक नहीं बुलाई जाती। विशेष बैठक के नोटिस में 30 दिन के भीतर की तारीख देनी होती है। (धारा 111(3))',
        ),
        T(
          'The President can require a Government officer to attend a meeting, and can circulate written proposals to the Councillors. (Sections 114 and 115)',
          'अध्यक्ष एखाद्या शासकीय अधिकाऱ्याला सभेला उपस्थित राहण्यास सांगू शकतात आणि लेखी प्रस्ताव सदस्यांमध्ये फिरवू शकतात. (कलम 114 व 115)',
          'अध्यक्ष किसी सरकारी अधिकारी को बैठक में उपस्थित रहने को कह सकते हैं और लिखित प्रस्ताव सदस्यों में परिचालित कर सकते हैं। (धारा 114 और 115)',
        ),
        T(
          'Give your questions and proposed resolutions in writing to the Zilla Parishad office well before the meeting, as the meeting rules require. Ask for a copy of the meeting rules.',
          'तुमचे प्रश्न व प्रस्तावित ठराव सभेच्या नियमांनुसार सभेपूर्वी पुरेसे आधी जिल्हा परिषद कार्यालयात लेखी द्या. सभेच्या नियमांची प्रत मागून घ्या.',
          'अपने प्रश्न और प्रस्तावित प्रस्ताव बैठक के नियमों के अनुसार बैठक से काफी पहले जिला परिषद कार्यालय में लिखित दें। बैठक के नियमों की प्रति माँग लें।',
        ),
        T(
          'Read the agenda and papers before the meeting. Make sure your vote and your objection are written in the minutes.',
          'सभेपूर्वी विषयपत्रिका व कागदपत्रे वाचा. तुमचे मत व तुमचा आक्षेप इतिवृत्तात नोंदवला जाईल याची खात्री करा.',
          'बैठक से पहले कार्यसूची और कागजात पढ़ें। सुनिश्चित करें कि आपका मत और आपत्ति कार्यवृत्त में दर्ज हो।',
        ),
        T(
          'The Collector, as District Magistrate, can suspend the carrying out of certain orders, and the Commissioner can suspend an unlawful order or resolution. (Sections 267 and 267A)',
          'जिल्हा दंडाधिकारी म्हणून जिल्हाधिकारी काही आदेशांची अंमलबजावणी स्थगित करू शकतात. बेकायदेशीर आदेश किंवा ठरावाची अंमलबजावणी आयुक्त स्थगित करू शकतात. (कलम 267 व 267A)',
          'जिला मजिस्ट्रेट के रूप में कलेक्टर कुछ आदेशों का पालन स्थगित कर सकते हैं। गैरकानूनी आदेश या प्रस्ताव का पालन आयुक्त स्थगित कर सकते हैं। (धारा 267 और 267A)',
        ),
      ],
    },
    {
      heading: T('Money, works and district planning', 'निधी, कामे आणि जिल्हा नियोजन', 'धन, कार्य और जिला योजना'),
      points: [
        T(
          'The Zilla Parishad must make reasonable provision from its district fund for the subjects in the District List. Its powers include sanctioning works in the district. (Sections 100 and 106)',
          'जिल्हा सूचीतील विषयांसाठी जिल्हा परिषदेने आपल्या जिल्हा निधीतून वाजवी तरतूद करावी लागते. जिल्ह्यातील कामांना मंजुरी देणे हा तिच्या अधिकारांचा भाग आहे. (कलम 100 व 106)',
          'जिला सूची के विषयों के लिए जिला परिषद को अपनी जिला निधि से उचित प्रावधान करना होता है। जिले में कार्यों को मंजूरी देना उसके अधिकारों में शामिल है। (धारा 100 और 106)',
        ),
        T(
          'The Parishad passes the annual budget and can pass revised or supplementary budgets. No money is spent outside the budget except in a pressing emergency. (Sections 137, 138, 139 and 140)',
          'जिल्हा परिषद वार्षिक अंदाजपत्रक मंजूर करते आणि सुधारित किंवा पुरवणी अंदाजपत्रकही मंजूर करू शकते. अंदाजपत्रकात तरतूद नसलेला खर्च तातडीची आणीबाणी वगळता करता येत नाही. (कलम 137, 138, 139 व 140)',
          'जिला परिषद वार्षिक बजट पारित करती है और संशोधित या अनुपूरक बजट भी पारित कर सकती है। बजट से बाहर खर्च, अत्यावश्यक आपात स्थिति को छोड़कर, नहीं किया जाता। (धारा 137, 138, 139 और 140)',
        ),
        T(
          'The Finance Committee prepares the budget of the Zilla Parishad\'s own (cess) fund. Ask for the budget papers early and raise your area\'s works before the budget is passed.',
          'जिल्हा परिषदेच्या स्वनिधीचे (सेस निधीचे) अंदाजपत्रक वित्त समिती तयार करते. अंदाजपत्रकाची कागदपत्रे लवकर मागून घ्या आणि अंदाजपत्रक मंजूर होण्यापूर्वी तुमच्या भागातील कामे मांडा.',
          'जिला परिषद की अपनी (सेस) निधि का बजट वित्त समिति तैयार करती है। बजट के कागजात जल्दी माँग लें और बजट पारित होने से पहले अपने क्षेत्र के कार्य रखें।',
        ),
        T(
          'The State Government can entrust works and development schemes to the Zilla Parishad, which may carry them out through the Panchayat Samitis. Works need the sanction laid down in the Act. (Sections 123, 124 and 125)',
          'राज्य शासन कामे व विकास योजना जिल्हा परिषदेकडे सोपवू शकते. जिल्हा परिषद त्या पंचायत समित्यांमार्फत राबवू शकते. कामांना अधिनियमात दिलेली मंजुरी आवश्यक असते. (कलम 123, 124 व 125)',
          'राज्य सरकार कार्य और विकास योजनाएँ जिला परिषद को सौंप सकती है। जिला परिषद उन्हें पंचायत समितियों के माध्यम से करवा सकती है। कार्यों के लिए अधिनियम में दी गई मंजूरी जरूरी होती है। (धारा 123, 124 और 125)',
        ),
        T(
          'The District Planning Committee is chaired by the district\'s Minister-in-charge (Guardian Minister). The Zilla Parishad President is a member by virtue of office. (District Planning Committees Act, Section 3)',
          'जिल्हा नियोजन समितीचे अध्यक्ष जिल्ह्याचे प्रभारी मंत्री (पालकमंत्री) असतात. जिल्हा परिषद अध्यक्ष तिचे पदसिद्ध सदस्य असतात. (जिल्हा नियोजन समिती अधिनियम, कलम 3)',
          'जिला योजना समिति के अध्यक्ष जिले के प्रभारी मंत्री (पालक मंत्री) होते हैं। जिला परिषद अध्यक्ष उसके पदेन सदस्य होते हैं। (जिला योजना समिति अधिनियम, धारा 3)',
        ),
        T(
          'At least four-fifths of the District Planning Committee members are elected by, and from among, the elected members of the Zilla Parishad and the municipal bodies, in proportion to rural and urban population. Councillors can stand for this election. (District Planning Committees Act, Section 3)',
          'जिल्हा नियोजन समितीचे किमान चार पंचमांश सदस्य जिल्हा परिषद व नागरी स्थानिक संस्थांचे निवडून आलेले सदस्य आपल्यामधून, ग्रामीण व नागरी लोकसंख्येच्या प्रमाणात निवडतात. जिल्हा परिषद सदस्य या निवडणुकीत उभे राहू शकतात. (जिल्हा नियोजन समिती अधिनियम, कलम 3)',
          'जिला योजना समिति के कम से कम चार-पाँचवें सदस्य जिला परिषद और नगरीय निकायों के निर्वाचित सदस्य अपने में से, ग्रामीण और शहरी जनसंख्या के अनुपात में चुनते हैं। जिला परिषद सदस्य इस चुनाव में खड़े हो सकते हैं। (जिला योजना समिति अधिनियम, धारा 3)',
        ),
      ],
    },
    {
      heading: T('The Chief Executive Officer and officers', 'मुख्य कार्यकारी अधिकारी आणि अधिकारी', 'मुख्य कार्यकारी अधिकारी और अधिकारी'),
      points: [
        T(
          'The Chief Executive Officer (CEO) is appointed by the State Government. The executive power to carry out the Act rests with the CEO. (Sections 94 and 95)',
          'मुख्य कार्यकारी अधिकारी राज्य शासन नेमते. अधिनियमाची अंमलबजावणी करण्याचे कार्यकारी अधिकार मुख्य कार्यकारी अधिकाऱ्यांकडे असतात. (कलम 94 व 95)',
          'मुख्य कार्यकारी अधिकारी की नियुक्ति राज्य सरकार करती है। अधिनियम लागू करने की कार्यकारी शक्ति मुख्य कार्यकारी अधिकारी के पास होती है। (धारा 94 और 95)',
        ),
        T(
          'The CEO attends the meetings of the Zilla Parishad and works under the administrative supervision of the President. (Sections 54 and 95)',
          'मुख्य कार्यकारी अधिकारी जिल्हा परिषदेच्या सभांना उपस्थित राहतात आणि अध्यक्षांच्या प्रशासकीय पर्यवेक्षणाखाली काम करतात. (कलम 54 व 95)',
          'मुख्य कार्यकारी अधिकारी जिला परिषद की बैठकों में उपस्थित रहते हैं और अध्यक्ष के प्रशासनिक पर्यवेक्षण में काम करते हैं। (धारा 54 और 95)',
        ),
        T(
          'Each Panchayat Samiti has a Block Development Officer appointed by the State Government. Heads of departments of the Zilla Parishad have powers under Section 99. (Sections 97 and 99)',
          'प्रत्येक पंचायत समितीसाठी राज्य शासनाने नेमलेले गटविकास अधिकारी असतात. जिल्हा परिषदेच्या विभागप्रमुखांचे अधिकार कलम 99 मध्ये आहेत. (कलम 97 व 99)',
          'हर पंचायत समिति के लिए राज्य सरकार द्वारा नियुक्त खंड विकास अधिकारी होते हैं। जिला परिषद के विभाग प्रमुखों की शक्तियाँ धारा 99 में हैं। (धारा 97 और 99)',
        ),
        T(
          'A member gets work done through resolutions of the Parishad and its committees, and through written letters to the CEO or the head of department. Ask for a written reply and keep copies.',
          'सदस्य जिल्हा परिषद व समित्यांचे ठराव आणि मुख्य कार्यकारी अधिकारी किंवा विभागप्रमुखांना लेखी पत्रे यांद्वारे कामे करून घेतात. लेखी उत्तर मागा आणि प्रती जपून ठेवा.',
          'सदस्य जिला परिषद और समितियों के प्रस्तावों तथा मुख्य कार्यकारी अधिकारी या विभाग प्रमुख को लिखित पत्रों के माध्यम से काम करवाते हैं। लिखित उत्तर माँगें और प्रतियाँ संभालकर रखें।',
        ),
        T(
          'Officers act on the decisions of the Parishad and its committees, under the CEO. Treat them with respect and put complaints in writing to the CEO.',
          'अधिकारी मुख्य कार्यकारी अधिकाऱ्यांच्या अधिपत्याखाली जिल्हा परिषद व समित्यांच्या निर्णयांनुसार काम करतात. त्यांच्याशी आदराने वागा आणि तक्रारी मुख्य कार्यकारी अधिकाऱ्यांकडे लेखी द्या.',
          'अधिकारी मुख्य कार्यकारी अधिकारी के अधीन जिला परिषद और समितियों के निर्णयों के अनुसार काम करते हैं। उनसे सम्मान से पेश आएँ और शिकायतें मुख्य कार्यकारी अधिकारी को लिखित में दें।',
        ),
      ],
    },
    {
      heading: T('What can cost you the post', 'पद कशामुळे जाऊ शकते', 'पद किन कारणों से जा सकता है'),
      points: [
        T(
          'No-confidence in the President or Vice-President: a written requisition signed by Councillors goes to the Collector. The Collector calls a special meeting within 7 days, to be held within 30 days of the notice. (Section 49)',
          'अध्यक्ष किंवा उपाध्यक्षांवर अविश्वास: सदस्यांच्या सह्यांची लेखी मागणी जिल्हाधिकाऱ्यांकडे दिली जाते. जिल्हाधिकारी 7 दिवसांत विशेष सभा बोलावतात आणि ती नोटिशीपासून 30 दिवसांच्या आत घ्यावी लागते. (कलम 49)',
          'अध्यक्ष या उपाध्यक्ष पर अविश्वास: सदस्यों के हस्ताक्षर वाली लिखित माँग कलेक्टर को दी जाती है। कलेक्टर 7 दिन में विशेष बैठक बुलाते हैं, जो नोटिस से 30 दिन के भीतर होनी चाहिए। (धारा 49)',
        ),
        T(
          'The Collector, or an officer not below Deputy Collector, presides without a vote. No motion can be brought within six months of the election. It passes only by the special majority of all elected Councillors fixed in Section 49, not by a majority of those present. (Section 49)',
          'या सभेचे अध्यक्षस्थान जिल्हाधिकारी किंवा उपजिल्हाधिकाऱ्यापेक्षा कमी दर्जाचा नसलेला अधिकारी भूषवतात; त्यांना मत नसते. निवडीपासून सहा महिन्यांच्या आत अविश्वास ठराव आणता येत नाही. ठराव कलम 49 मध्ये ठरवलेल्या, एकूण निवडून आलेल्या सदस्यांच्या विशेष बहुमतानेच मंजूर होतो; केवळ उपस्थितांच्या बहुमताने नाही. (कलम 49)',
          'इस बैठक की अध्यक्षता कलेक्टर या उप-कलेक्टर से कम दर्जे का न हो ऐसा अधिकारी करते हैं; उन्हें मत नहीं होता। चुनाव से छह महीने के भीतर अविश्वास प्रस्ताव नहीं लाया जा सकता। प्रस्ताव धारा 49 में तय, कुल निर्वाचित सदस्यों के विशेष बहुमत से ही पारित होता है; केवल उपस्थित सदस्यों के बहुमत से नहीं। (धारा 49)',
        ),
        T(
          'The President or Vice-President can also be removed under Section 50. Absence without leave has consequences, and refusing to hand over charge to a successor is punishable. (Sections 50, 51 and 53)',
          'अध्यक्ष किंवा उपाध्यक्षांना कलम 50 नुसार पदावरून दूरही करता येते. रजा न घेता गैरहजर राहिल्यास परिणाम होतात आणि नव्या पदाधिकाऱ्याला कार्यभार न सोपवणे दंडनीय आहे. (कलम 50, 51 व 53)',
          'अध्यक्ष या उपाध्यक्ष को धारा 50 के अनुसार पद से हटाया भी जा सकता है। बिना छुट्टी अनुपस्थित रहने के परिणाम होते हैं और नए पदाधिकारी को कार्यभार न सौंपना दंडनीय है। (धारा 50, 51 और 53)',
        ),
        T(
          'A Councillor can be removed for misconduct. A person so removed cannot stand for election for five years, or a shorter period the Government notifies. (Sections 16(1)(d) and 39)',
          'गैरवर्तनासाठी सदस्याला पदावरून काढता येते. असे काढलेल्या व्यक्तीला पाच वर्षे, किंवा शासनाने अधिसूचित केलेल्या कमी कालावधीसाठी, निवडणूक लढवता येत नाही. (कलम 16(1)(d) व 39)',
          'कदाचार के लिए सदस्य को हटाया जा सकता है। इस तरह हटाया गया व्यक्ति पाँच वर्ष, या सरकार द्वारा अधिसूचित कम अवधि तक, चुनाव नहीं लड़ सकता। (धारा 16(1)(d) और 39)',
        ),
        T(
          'A Councillor who becomes disqualified during the term loses the seat. Main grounds: more than two children (with a saving for those who had them before the 2000 amendment, if the number does not grow); no toilet certificate; a share in a Zilla Parishad work or contract; tax or fee to a panchayat or the Zilla Parishad not paid within six months of the demand; an office of profit under the Government, the Zilla Parishad or a panchayat. (Sections 16 and 40)',
          'कार्यकाळात अपात्र ठरलेल्या सदस्याचे सदस्यत्व जाते. मुख्य कारणे: दोनपेक्षा जास्त अपत्ये (2000 च्या सुधारणेपूर्वी ती असलेल्यांना, संख्या न वाढल्यास सूट आहे); शौचालय वापराचे प्रमाणपत्र न देणे; जिल्हा परिषदेच्या कामात किंवा कंत्राटात हिस्सा; पंचायत किंवा जिल्हा परिषदेचा कर किंवा शुल्क मागणीपासून सहा महिन्यांत न भरणे; शासन, जिल्हा परिषद किंवा पंचायतीखाली लाभाचे पद. (कलम 16 व 40)',
          'कार्यकाल के दौरान अयोग्य हुए सदस्य की सदस्यता चली जाती है। मुख्य कारण: दो से अधिक संतान (2000 के संशोधन से पहले संतान वालों को, संख्या न बढ़े तो छूट); शौचालय उपयोग का प्रमाणपत्र न देना; जिला परिषद के कार्य या ठेके में हिस्सा; पंचायत या जिला परिषद का कर या शुल्क माँग से छह महीने में न भरना; सरकार, जिला परिषद या पंचायत के अधीन लाभ का पद। (धारा 16 और 40)',
        ),
        T(
          'If you do not file your election expenses account in time without good reason, the State Election Commission can disqualify you for five years. (Section 15B)',
          'निवडणूक खर्चाचा हिशेब योग्य कारणाशिवाय मुदतीत सादर न केल्यास राज्य निवडणूक आयोग पाच वर्षांसाठी अपात्र ठरवू शकतो. (कलम 15B)',
          'चुनाव खर्च का हिसाब बिना उचित कारण समय पर जमा न करने पर राज्य निर्वाचन आयोग पाँच वर्ष के लिए अयोग्य ठहरा सकता है। (धारा 15B)',
        ),
        T(
          'After an inquiry, the State Government has power to dissolve the Zilla Parishad. (Sections 258 and 260)',
          'चौकशीनंतर जिल्हा परिषद विसर्जित करण्याचा अधिकार राज्य शासनाला आहे. (कलम 258 व 260)',
          'जाँच के बाद जिला परिषद को भंग करने का अधिकार राज्य सरकार को है। (धारा 258 और 260)',
        ),
      ],
    },
    {
      heading: T('Honorarium, allowances and leave', 'मानधन, भत्ते आणि रजा', 'मानदेय, भत्ते और छुट्टी'),
      points: [
        T(
          'The President gets an honorarium, other facilities and a sumptuary allowance, at the rates fixed under the Act. (Sections 46, 46A and 46B)',
          'अध्यक्षांना अधिनियमानुसार ठरवलेल्या दराने मानधन, इतर सुविधा व आतिथ्य भत्ता मिळतो. (कलम 46, 46A व 46B)',
          'अध्यक्ष को अधिनियम के अनुसार तय दर से मानदेय, अन्य सुविधाएँ और आतिथ्य भत्ता मिलता है। (धारा 46, 46A और 46B)',
        ),
        T(
          'Subject committee chairmen get an honorarium, which the State Government can change by order. (Sections 84 and 84A)',
          'विषय समिती सभापतींना मानधन मिळते. राज्य शासन आदेशाद्वारे त्यात बदल करू शकते. (कलम 84 व 84A)',
          'विषय समिति सभापतियों को मानदेय मिलता है। राज्य सरकार आदेश द्वारा उसमें बदलाव कर सकती है। (धारा 84 और 84A)',
        ),
        T(
          'Councillors\' meeting and travelling allowances are as fixed by Government order. Check the latest Rural Development Department GR with the Zilla Parishad office before quoting an amount.',
          'सदस्यांचे सभा व प्रवास भत्ते शासन आदेशानुसार असतात. रक्कम सांगण्यापूर्वी ग्रामविकास विभागाचा नवीनतम शासन निर्णय जिल्हा परिषद कार्यालयाकडून तपासून घ्या.',
          'सदस्यों के बैठक और यात्रा भत्ते सरकारी आदेश के अनुसार होते हैं। राशि बताने से पहले ग्राम विकास विभाग का नवीनतम शासन निर्णय जिला परिषद कार्यालय से जाँच लें।',
        ),
        T(
          'The President can take leave of absence as Section 47 provides. A Councillor resigns under Section 38; the President and Vice-President under Section 48. (Sections 38, 47 and 48)',
          'अध्यक्ष कलम 47 नुसार रजा घेऊ शकतात. सदस्य कलम 38 नुसार, तर अध्यक्ष व उपाध्यक्ष कलम 48 नुसार राजीनामा देतात. (कलम 38, 47 व 48)',
          'अध्यक्ष धारा 47 के अनुसार छुट्टी ले सकते हैं। सदस्य धारा 38 के अनुसार, तथा अध्यक्ष और उपाध्यक्ष धारा 48 के अनुसार इस्तीफा देते हैं। (धारा 38, 47 और 48)',
        ),
      ],
    },
    {
      heading: T('Good practice', 'चांगल्या कामकाजासाठी', 'अच्छे कामकाज के लिए'),
      points: [
        T(
          'Keep away from any decision on a work or contract in which you or your family has an interest. A share in a Zilla Parishad contract can cost you the seat.',
          'ज्या कामात किंवा कंत्राटात तुमचा किंवा कुटुंबाचा हितसंबंध आहे त्या निर्णयापासून दूर राहा. जिल्हा परिषदेच्या कंत्राटात हिस्सा असल्यास सदस्यत्व जाऊ शकते.',
          'जिस कार्य या ठेके में आपका या परिवार का हित हो, उसके निर्णय से दूर रहें। जिला परिषद के ठेके में हिस्सा होने पर सदस्यता जा सकती है।',
        ),
        T(
          'Work with the Panchayat Samiti members and Sarpanchs of your gat, so that the needs of every village reach the Parishad and its committees.',
          'तुमच्या गटातील पंचायत समिती सदस्य व सरपंच यांच्याशी समन्वय ठेवा, म्हणजे प्रत्येक गावाच्या गरजा जिल्हा परिषद व समित्यांपर्यंत पोहोचतील.',
          'अपने गट के पंचायत समिति सदस्यों और सरपंचों से समन्वय रखें, ताकि हर गाँव की जरूरतें जिला परिषद और समितियों तक पहुँचें।',
        ),
        T(
          'Do not promise a work to a village before it has a budget provision and the required sanctions.',
          'अंदाजपत्रकात तरतूद आणि आवश्यक मंजुरी मिळण्यापूर्वी गावाला कामाचे आश्वासन देऊ नका.',
          'बजट में प्रावधान और जरूरी मंजूरी मिलने से पहले गाँव को कार्य का वादा न करें।',
        ),
        T(
          'File your election expenses account on time, pay your own taxes on time, and keep the receipts.',
          'निवडणूक खर्चाचा हिशेब वेळेवर सादर करा, तुमचे स्वतःचे कर वेळेवर भरा आणि पावत्या जपून ठेवा.',
          'चुनाव खर्च का हिसाब समय पर जमा करें, अपने कर समय पर भरें और रसीदें संभालकर रखें।',
        ),
      ],
    },
  ],
  sources: [
    { label: 'Maharashtra Zilla Parishads and Panchayat Samitis Act, 1961 (India Code, text as on 15 April 2026: contents list and sections 1 to 16)', url: 'https://www.indiacode.nic.in/bitstream/123456789/19697/1/zila.pdf' },
    { label: 'L.A. Bill XV of 2026: Zilla Parishads and Panchayat Samitis (Second Amendment), nominated members (bill as introduced)', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2026/Bill15of2026MH.pdf' },
    { label: 'Zilla Parishad Satara: introduction page quoting sections 94, 95, 100, 106 and 111 of the Act', url: 'https://www.zpsatara.gov.in/?p=345' },
    { label: 'Zilla Parishad Jalgaon: committees page (committees, sections 78, 111 and 119)', url: 'https://zpjalgaon.gov.in/?p=8386' },
    { label: 'Mah. Ordinance XI of 2024 (term of two and a half years for President, Vice-President and subject committee chairmen)', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2024/Ord11of2024MH.pdf' },
    { label: 'Mah. Ordinance X of 2026 (twelve months for caste validity, sections 12A and 42(6A))', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2026/Ord10of2026MH.pdf' },
    { label: 'Mah. Ordinance XXI of 2017 (special meeting on request of two-fifths of Councillors, section 111(3))', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2017/Ord21of2017MH.pdf' },
    { label: 'Maharashtra District Planning Committees (Constitution and Functions) Act, 1998 (India Code)', url: 'https://www.indiacode.nic.in/bitstream/123456789/19817/1/the_maharashtra_district_planning_committees_%28constitution_and_functions%29_act%2c_1998..pdf' },
    { label: 'Maharashtra Zilla Parishads and Panchayat Samitis Act, 1961: older text on a district website (sections 42, 49, 54 and 55)', url: 'https://cdnbbsr.s3waas.gov.in/s32c3ddf4bf13852db711dd1901fb517fa/uploads/2025/03/20250327308893660.pdf' },
    { label: 'Constitution (Seventy-third Amendment) Act, 1992: Part IX (district website copy)', url: 'https://cdnbbsr.s3waas.gov.in/s31c6a0198177bfcc9bd93f6aab94aad3c/uploads/2022/05/2022051985.pdf' },
    { label: 'Sections 49, 54 and 111 of the Act (unofficial copies, Indian Kanoon)', url: 'https://future.indiankanoon.org/doc/108590886/' },
  ],
  checkedOn: '2026-12-04',
};
