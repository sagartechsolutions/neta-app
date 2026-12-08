// Councillor (नगरसेवक) of a municipal council (नगरपरिषद) or nagar panchayat (नगरपंचायत): rights, powers, duties.
// Main law: Maharashtra Municipal Councils, Nagar Panchayats and Industrial Townships Act, 1965; Constitution Part IX-A.
import { T, type RightsDoc } from '../types';

export const MUNICIPAL_COUNCIL_MEMBER: RightsDoc = {
  id: 'municipal_council_member',
  levels: ['corporator'],
  kind: 'position',
  title: T(
    'Councillor of a municipal council or nagar panchayat',
    'नगरपरिषद किंवा नगरपंचायतीचे नगरसेवक',
    'नगर परिषद या नगर पंचायत के पार्षद',
  ),
  law: T(
    'Maharashtra Municipal Councils, Nagar Panchayats and Industrial Townships Act, 1965; Constitution Part IX-A (Articles 243P to 243ZG); Maharashtra Local Authority Members\' Disqualification Act, 1986',
    'महाराष्ट्र नगरपरिषदा, नगरपंचायती व औद्योगिक नगरी अधिनियम, 1965; संविधान भाग IX-A (अनुच्छेद 243P ते 243ZG); महाराष्ट्र स्थानिक प्राधिकरण सदस्य अनर्हता अधिनियम, 1986',
    'महाराष्ट्र नगर परिषद, नगर पंचायत और औद्योगिक नगरी अधिनियम, 1965; संविधान भाग IX-A (अनुच्छेद 243P से 243ZG); महाराष्ट्र स्थानीय प्राधिकरण सदस्य अनर्हता अधिनियम, 1986',
  ),
  sections: [
    {
      heading: T('The post in brief', 'पद थोडक्यात', 'पद संक्षेप में'),
      points: [
        T(
          'A municipal council runs a smaller town. A nagar panchayat runs an area changing from village to town. Both work under the same 1965 Act (Article 243Q).',
          'नगरपरिषद लहान शहराचा कारभार पाहते. नगरपंचायत गावातून शहराकडे वाटचाल करणाऱ्या भागाचा कारभार पाहते. दोन्ही एकाच 1965 च्या अधिनियमाखाली काम करतात (अनुच्छेद 243Q).',
          'नगर परिषद छोटे शहर का कामकाज देखती है। नगर पंचायत गाँव से शहर बन रहे क्षेत्र का कामकाज देखती है। दोनों एक ही 1965 के अधिनियम के तहत काम करती हैं (अनुच्छेद 243Q)।',
        ),
        T(
          'You are elected by the voters of your ward (prabhag). The council and your term last five years from its first meeting, unless it is dissolved earlier (Article 243U; Sections 40 and 41).',
          'तुम्ही तुमच्या प्रभागातील मतदारांकडून निवडून आला आहात. परिषद आधी विसर्जित झाली नाही तर परिषदेची आणि तुमची मुदत पहिल्या सभेपासून पाच वर्षांची असते (अनुच्छेद 243U; कलम 40 व 41).',
          'आप अपने वार्ड (प्रभाग) के मतदाताओं द्वारा चुने गए हैं। परिषद की और आपकी अवधि पहली बैठक से पाँच वर्ष होती है, जब तक उसे पहले भंग न किया जाए (अनुच्छेद 243U; धारा 40 और 41)।',
        ),
        T(
          'Seats are reserved for SC and ST in proportion to population, and at least one-third of all seats are for women. Seats can also be reserved for Backward Classes (Article 243T; Section 10).',
          'अनुसूचित जाती व जमातींसाठी लोकसंख्येच्या प्रमाणात जागा राखीव असतात आणि एकूण जागांपैकी किमान एक-तृतीयांश जागा महिलांसाठी असतात. मागासवर्गासाठीही जागा राखीव ठेवता येतात (अनुच्छेद 243T; कलम 10).',
          'अनुसूचित जाति और जनजाति के लिए जनसंख्या के अनुपात में सीटें आरक्षित होती हैं और कुल सीटों में से कम से कम एक तिहाई महिलाओं के लिए होती हैं। पिछड़ा वर्ग के लिए भी सीटें आरक्षित की जा सकती हैं (अनुच्छेद 243T; धारा 10)।',
        ),
        T(
          'If you won a reserved seat without a caste validity certificate, you must give it within the time in your undertaking, or your election ends (Section 9A).',
          'राखीव जागेवर जात वैधता प्रमाणपत्राशिवाय निवडून आला असाल, तर हमीपत्रातील मुदतीत ते सादर करावे लागते, नाहीतर तुमची निवड रद्द होते (कलम 9A).',
          'आरक्षित सीट पर जाति वैधता प्रमाणपत्र के बिना चुने गए हों, तो वचनपत्र की अवधि में उसे देना होगा, वरना आपका चुनाव समाप्त हो जाता है (धारा 9A)।',
        ),
        T(
          'The general rule is six months from the result. A 2026 amendment gave twelve months to those elected in council elections held between 2 December 2025 and 17 June 2026. Confirm your own date with the council office.',
          'सर्वसाधारण नियम निकालापासून सहा महिन्यांचा आहे. 2026 च्या सुधारणेने 2 डिसेंबर 2025 ते 17 जून 2026 या काळात झालेल्या निवडणुकीत निवडून आलेल्यांना बारा महिने दिले. तुमची नेमकी मुदत नगरपरिषद कार्यालयाकडून खात्री करून घ्या.',
          'सामान्य नियम परिणाम से छह महीने का है। 2026 के संशोधन ने 2 दिसंबर 2025 से 17 जून 2026 के बीच हुए चुनाव में चुने गए लोगों को बारह महीने दिए। अपनी सही तारीख परिषद कार्यालय से पक्की कर लें।',
        ),
        T(
          'The President (नगराध्यक्ष) is now elected directly by the voters, along with the councillors. The Vice-President is elected by the councillors from among themselves (Sections 51A-1A and 51A).',
          'नगराध्यक्षांची निवड आता नगरसेवकांच्या निवडणुकीसोबतच थेट मतदारांमधून होते. उपनगराध्यक्षांची निवड नगरसेवक आपल्यातून करतात (कलम 51A-1A व 51A).',
          'अध्यक्ष (नगराध्यक्ष) का चुनाव अब पार्षदों के साथ सीधे मतदाताओं द्वारा होता है। उपाध्यक्ष को पार्षद अपने में से चुनते हैं (धारा 51A-1A और 51A)।',
        ),
        T(
          'A few nominated councillors (स्वीकृत सदस्य) also sit in the council, but they cannot vote at its meetings (Section 81).',
          'परिषदेत काही स्वीकृत (नामनिर्देशित) सदस्यही असतात, पण त्यांना सभेत मतदानाचा हक्क नसतो (कलम 81).',
          'परिषद में कुछ मनोनीत (स्वीकृत) सदस्य भी होते हैं, पर उन्हें बैठक में मत देने का अधिकार नहीं होता (धारा 81)।',
        ),
      ],
    },
    {
      heading: T('Your rights and powers', 'तुमचे हक्क आणि अधिकार', 'आपके अधिकार और शक्तियाँ'),
      points: [
        T(
          'The council decides on the duties given to it by the Act: water, drainage, roads, lights, health, sanitation and more (Section 49; Twelfth Schedule).',
          'पाणी, मलनिःसारण, रस्ते, दिवाबत्ती, आरोग्य, स्वच्छता अशा अधिनियमाने दिलेल्या कर्तव्यांबाबत परिषद निर्णय घेते (कलम 49; बारावी अनुसूची).',
          'पानी, जल निकासी, सड़कें, रोशनी, स्वास्थ्य, स्वच्छता जैसे अधिनियम द्वारा दिए गए कर्तव्यों पर परिषद निर्णय लेती है (धारा 49; बारहवीं अनुसूची)।',
        ),
        T(
          'You can give written notice of a motion (प्रस्ताव) for the agenda, within the notice time fixed in the Act. Agenda items carry the detailed remarks of the Chief Officer (Section 81).',
          'अधिनियमात ठरलेल्या मुदतीत तुम्ही विषयपत्रिकेसाठी प्रस्तावाची लेखी सूचना देऊ शकता. विषयपत्रिकेतील विषयांवर मुख्याधिकाऱ्यांचा सविस्तर अभिप्राय असतो (कलम 81).',
          'अधिनियम में तय समय सीमा में आप कार्यसूची के लिए प्रस्ताव की लिखित सूचना दे सकते हैं। कार्यसूची के विषयों पर मुख्य अधिकारी की विस्तृत टिप्पणी होती है (धारा 81)।',
        ),
        T(
          'When the number of councillors fixed in the Act ask in writing, the President must call a special meeting. If the President does not, they can ask the Collector to call it (Section 81).',
          'अधिनियमात ठरलेल्या संख्येतील नगरसेवकांनी लेखी मागणी केल्यास नगराध्यक्षांना विशेष सभा बोलवावी लागते. त्यांनी न बोलावल्यास नगरसेवक जिल्हाधिकाऱ्यांकडे सभा बोलावण्याची मागणी करू शकतात (कलम 81).',
          'अधिनियम में तय संख्या में पार्षद लिखित माँग करें तो अध्यक्ष को विशेष बैठक बुलानी होती है। वे न बुलाएँ तो पार्षद कलेक्टर से बैठक बुलाने की माँग कर सकते हैं (धारा 81)।',
        ),
        T(
          'You can be nominated to the subjects committees (विषय समित्या) and the Standing Committee. Seats are shared in proportion to party strength (Sections 62 to 66).',
          'तुमची विषय समित्यांवर आणि स्थायी समितीवर नियुक्ती होऊ शकते. समित्यांमधील जागा पक्षांच्या संख्याबळाच्या प्रमाणात वाटल्या जातात (कलम 62 ते 66).',
          'आपको विषय समितियों और स्थायी समिति में नियुक्त किया जा सकता है। समितियों की सीटें दलों की संख्या के अनुपात में बँटती हैं (धारा 62 से 66)।',
        ),
        T(
          'The council or a committee can require the Chief Officer to give information, documents and records (Section 84). Use this through the meeting when you need papers.',
          'परिषद किंवा समिती मुख्याधिकाऱ्यांकडून माहिती, कागदपत्रे आणि नोंदी मागवू शकते (कलम 84). कागदपत्रे हवी असतील तर सभेमार्फत हा मार्ग वापरा.',
          'परिषद या समिति मुख्य अधिकारी से जानकारी, दस्तावेज़ और रिकॉर्ड माँग सकती है (धारा 84)। कागज़ चाहिए तो बैठक के ज़रिए यह रास्ता अपनाएँ।',
        ),
        T(
          'Minutes of meetings are open to inspection by any resident, and resolutions must be put on the council website (Section 81).',
          'सभेचे इतिवृत्त कोणत्याही रहिवाशाला पाहण्यासाठी खुले असते आणि ठराव नगरपरिषदेच्या संकेतस्थळावर प्रसिद्ध करावे लागतात (कलम 81).',
          'बैठक का कार्यवृत्त कोई भी निवासी देख सकता है और प्रस्ताव परिषद की वेबसाइट पर डालने होते हैं (धारा 81)।',
        ),
      ],
    },
    {
      heading: T('In council meetings and committees', 'परिषदेच्या सभा आणि समित्यांमध्ये', 'परिषद की बैठकों और समितियों में'),
      points: [
        T(
          'The President fixes the dates of the ordinary meetings and presides over them. If the President does not call a meeting, the Collector can call it (Section 81).',
          'सर्वसाधारण सभांच्या तारखा नगराध्यक्ष ठरवतात आणि सभेचे अध्यक्षस्थान भूषवतात. नगराध्यक्षांनी सभा न बोलावल्यास जिल्हाधिकारी ती बोलावू शकतात (कलम 81).',
          'साधारण बैठकों की तारीखें अध्यक्ष तय करते हैं और उनकी अध्यक्षता करते हैं। अध्यक्ष बैठक न बुलाएँ तो कलेक्टर उसे बुला सकते हैं (धारा 81)।',
        ),
        T(
          'Decisions are taken by majority of members present and voting. On a tie, the person presiding has a casting vote. A meeting without quorum is adjourned (Section 81).',
          'निर्णय उपस्थित राहून मतदान करणाऱ्या सदस्यांच्या बहुमताने होतात. मते समान पडल्यास अध्यक्षस्थानी असलेल्या व्यक्तीला निर्णायक मत असते. गणपूर्ती नसल्यास सभा तहकूब होते (कलम 81).',
          'निर्णय उपस्थित और मत देने वाले सदस्यों के बहुमत से होते हैं। मत बराबर हों तो अध्यक्षता करने वाले को निर्णायक मत होता है। कोरम न हो तो बैठक स्थगित होती है (धारा 81)।',
        ),
        T(
          'The President chairs the Standing Committee. Its members include the chairmen of the subjects committees (Sections 64 and 66).',
          'स्थायी समितीचे अध्यक्ष नगराध्यक्ष असतात. विषय समित्यांचे सभापती या समितीचे सदस्य असतात (कलम 64 व 66).',
          'स्थायी समिति के अध्यक्ष नगराध्यक्ष होते हैं। विषय समितियों के अध्यक्ष इस समिति के सदस्य होते हैं (धारा 64 और 66)।',
        ),
        T(
          'Each subjects committee elects its own chairman (सभापती), except the one the Vice-President chairs. A councillor can chair only one subjects committee (Section 63).',
          'उपनगराध्यक्ष ज्या समितीचे पदसिद्ध सभापती असतात ती वगळता प्रत्येक विषय समिती आपला सभापती निवडते. एक नगरसेवक एकाच विषय समितीचा सभापती होऊ शकतो (कलम 63).',
          'उपाध्यक्ष जिस समिति के पदेन अध्यक्ष होते हैं उसे छोड़कर हर विषय समिति अपना अध्यक्ष चुनती है। एक पार्षद केवल एक विषय समिति का अध्यक्ष बन सकता है (धारा 63)।',
        ),
        T(
          'Most members of the Women and Child Welfare Committee are women councillors, and its chairperson and deputy chairperson are women (Section 63).',
          'महिला व बालकल्याण समितीचे बहुतेक सदस्य महिला नगरसेविका असतात आणि तिच्या सभापती व उपसभापती महिलाच असतात (कलम 63).',
          'महिला एवं बाल कल्याण समिति के अधिकतर सदस्य महिला पार्षद होती हैं और उसकी अध्यक्ष और उपाध्यक्ष महिलाएँ ही होती हैं (धारा 63)।',
        ),
        T(
          'All committees work under the control of the council (Section 73).',
          'सर्व समित्या परिषदेच्या नियंत्रणाखाली काम करतात (कलम 73).',
          'सभी समितियाँ परिषद के नियंत्रण में काम करती हैं (धारा 73)।',
        ),
      ],
    },
    {
      heading: T('Money and works', 'निधी आणि कामे', 'धन और काम'),
      points: [
        T(
          'The Chief Officer prepares the yearly budget estimates. The Standing Committee considers them and sends them to the council. The council adopts the budget, with or without changes (Section 101).',
          'मुख्याधिकारी दरवर्षी अर्थसंकल्पीय अंदाज तयार करतात. स्थायी समिती त्यावर विचार करून ते परिषदेकडे पाठवते. परिषद बदलांसह किंवा बदलांशिवाय अर्थसंकल्प मंजूर करते (कलम 101).',
          'मुख्य अधिकारी हर वर्ष बजट अनुमान तैयार करते हैं। स्थायी समिति उन पर विचार करके परिषद को भेजती है। परिषद बदलाव के साथ या बिना बदलाव के बजट मंज़ूर करती है (धारा 101)।',
        ),
        T(
          'The Act fixes dates for each step. If the council does not adopt the budget in time, it goes to the Collector for approval. So raise your ward works in the budget meeting itself (Section 101).',
          'प्रत्येक टप्प्यासाठी अधिनियमात तारखा ठरलेल्या आहेत. परिषदेने वेळेत अर्थसंकल्प मंजूर न केल्यास तो मंजुरीसाठी जिल्हाधिकाऱ्यांकडे जातो. म्हणून तुमच्या प्रभागाची कामे अर्थसंकल्पाच्या सभेतच मांडा (कलम 101).',
          'हर चरण के लिए अधिनियम में तारीखें तय हैं। परिषद समय पर बजट मंज़ूर न करे तो वह मंज़ूरी के लिए कलेक्टर के पास जाता है। इसलिए अपने वार्ड के काम बजट की बैठक में ही रखें (धारा 101)।',
        ),
        T(
          'The council can change the sanctioned budget later in the year when needed (Section 101).',
          'गरज पडल्यास वर्षादरम्यानही परिषद मंजूर अर्थसंकल्पात बदल करू शकते (कलम 101).',
          'ज़रूरत हो तो साल के बीच में भी परिषद मंज़ूर बजट में बदलाव कर सकती है (धारा 101)।',
        ),
        T(
          'The Act sets limits on how much the committees and the council can sanction for spending (Section 72).',
          'समित्या आणि परिषद किती रकमेपर्यंत खर्चाला मंजुरी देऊ शकतात याच्या मर्यादा अधिनियमात ठरलेल्या आहेत (कलम 72).',
          'समितियाँ और परिषद कितनी राशि तक खर्च को मंज़ूरी दे सकती हैं, इसकी सीमाएँ अधिनियम में तय हैं (धारा 72)।',
        ),
        T(
          'The directly elected President can give financial sanction for some development works, as prescribed by the State Government (Section 58).',
          'थेट निवडून आलेले नगराध्यक्ष राज्य शासनाने ठरवलेल्या काही विकासकामांना वित्तीय मंजुरी देऊ शकतात (कलम 58).',
          'सीधे चुने गए अध्यक्ष राज्य सरकार द्वारा तय कुछ विकास कार्यों को वित्तीय मंज़ूरी दे सकते हैं (धारा 58)।',
        ),
        T(
          'For a work, follow it through these steps: budget provision, estimate (अंदाजपत्रक), technical sanction, administrative approval, tender, and work order (कार्यारंभ आदेश).',
          'कामाचा पाठपुरावा या टप्प्यांनी करा: अर्थसंकल्पीय तरतूद, अंदाजपत्रक, तांत्रिक मान्यता, प्रशासकीय मान्यता, निविदा आणि कार्यारंभ आदेश.',
          'काम के लिए ये चरण देखें: बजट प्रावधान, प्राक्कलन (एस्टिमेट), तकनीकी स्वीकृति, प्रशासकीय स्वीकृति, निविदा और कार्य आदेश।',
        ),
      ],
    },
    {
      heading: T('Your duties', 'तुमची कर्तव्ये', 'आपके कर्तव्य'),
      points: [
        T(
          'Attend council and committee meetings regularly. If you cannot, apply to the council for leave in writing (Section 44).',
          'परिषद व समित्यांच्या सभांना नियमित हजर राहा. हजर राहता येत नसेल तर परिषदेकडे लेखी रजेचा अर्ज द्या (कलम 44).',
          'परिषद और समितियों की बैठकों में नियमित रूप से उपस्थित रहें। न आ सकें तो परिषद को लिखित छुट्टी का आवेदन दें (धारा 44)।',
        ),
        T(
          'Do not vote on any matter in which you have a share or interest, directly or through someone else (Section 44).',
          'ज्या विषयात तुमचा प्रत्यक्ष किंवा अप्रत्यक्ष हिस्सा किंवा हितसंबंध आहे त्यावर मतदान करू नका (कलम 44).',
          'जिस विषय में आपका प्रत्यक्ष या अप्रत्यक्ष हिस्सा या हित हो, उस पर मत न दें (धारा 44)।',
        ),
        T(
          'File your election expense account with the authority and within the time fixed by the State Election Commission (Section 16).',
          'तुमचा निवडणूक खर्चाचा हिशेब राज्य निवडणूक आयोगाने ठरवलेल्या प्राधिकाऱ्याकडे आणि मुदतीत सादर करा (कलम 16).',
          'अपना चुनाव खर्च का हिसाब राज्य निर्वाचन आयोग द्वारा तय प्राधिकारी को और समय सीमा में जमा करें (धारा 16)।',
        ),
        T(
          'Pay your own property tax, water charges and other dues to the council on time (Sections 16 and 45).',
          'तुमचा स्वतःचा मालमत्ता कर, पाणीपट्टी आणि परिषदेची इतर देणी वेळेवर भरा (कलम 16 व 45).',
          'अपना संपत्ति कर, पानी का शुल्क और परिषद के अन्य बकाये समय पर चुकाएँ (धारा 16 और 45)।',
        ),
        T(
          'Take citizens\' complaints to the Chief Officer in writing and follow them up. Use the council\'s Citizen\'s Charter (नागरिकांची सनद) of services when you do (Section 78A).',
          'नागरिकांच्या तक्रारी लेखी स्वरूपात मुख्याधिकाऱ्यांकडे द्या आणि पाठपुरावा करा. त्यासाठी परिषदेच्या सेवांविषयीच्या नागरिकांच्या सनदेचा आधार घ्या (कलम 78A).',
          'नागरिकों की शिकायतें लिखित में मुख्य अधिकारी को दें और उन पर हुई कार्रवाई की जानकारी लेते रहें। इसके लिए परिषद की सेवाओं के नागरिक घोषणापत्र का सहारा लें (धारा 78A)।',
        ),
        T(
          'Before any building work at your home or your family\'s, get the council\'s building permission.',
          'तुमच्या किंवा कुटुंबाच्या घरी कोणतेही बांधकाम करण्यापूर्वी नगरपरिषदेची बांधकाम परवानगी घ्या.',
          'अपने या परिवार के घर में कोई भी निर्माण करने से पहले परिषद की भवन अनुमति लें।',
        ),
      ],
    },
    {
      heading: T('What can cost you the seat', 'पद कशामुळे जाऊ शकते', 'पद किन कारणों से जा सकता है'),
      points: [
        T(
          'An illegal or unauthorised construction by you, your spouse or your dependant, helping one, or obstructing its demolition (Section 44). The Supreme Court upheld the disqualification of a councillor for her husband\'s unauthorised construction.',
          'तुम्ही, तुमचा पती/पत्नी किंवा तुमच्यावर अवलंबून असलेल्या व्यक्तीने केलेले बेकायदा किंवा अनधिकृत बांधकाम, त्याला मदत, किंवा ते पाडण्यात अडथळा (कलम 44). पतीच्या अनधिकृत बांधकामामुळे नगरसेविकेची अपात्रता सर्वोच्च न्यायालयाने कायम ठेवली आहे.',
          'आपके, आपके पति/पत्नी या आश्रित द्वारा किया गया अवैध या अनधिकृत निर्माण, उसमें मदद, या उसे गिराने में बाधा (धारा 44)। पति के अनधिकृत निर्माण के कारण पार्षद की अयोग्यता को सर्वोच्च न्यायालय ने सही ठहराया है।',
        ),
        T(
          'A direct or indirect share or interest in a contract with the council or in work done by its order, or voting on a matter in which you have an interest (Sections 16 and 44).',
          'परिषदेच्या कंत्राटात किंवा तिच्या आदेशाने झालेल्या कामात प्रत्यक्ष किंवा अप्रत्यक्ष हिस्सा किंवा हितसंबंध, किंवा हितसंबंध असलेल्या विषयावर मतदान (कलम 16 व 44).',
          'परिषद के अनुबंध में या उसके आदेश से हुए काम में प्रत्यक्ष या अप्रत्यक्ष हिस्सा या हित, या जिस विषय में हित हो उस पर मतदान (धारा 16 और 44)।',
        ),
        T(
          'Staying away from council meetings for a long continuous period without the council\'s leave (Section 44).',
          'परिषदेच्या रजेशिवाय सलग दीर्घकाळ परिषदेच्या सभांना गैरहजर राहणे (कलम 44).',
          'परिषद की छुट्टी के बिना लगातार लंबे समय तक परिषद की बैठकों से अनुपस्थित रहना (धारा 44)।',
        ),
        T(
          'Not paying council dues after the bill is served, and having more than two children (with exceptions for older cases, twins and adopted children) (Section 16).',
          'देयक बजावल्यानंतरही परिषदेची थकबाकी न भरणे, आणि दोनपेक्षा जास्त अपत्ये असणे (जुनी प्रकरणे, जुळी मुले व दत्तक अपत्ये याबाबत अपवाद आहेत) (कलम 16).',
          'बिल तामील होने के बाद भी परिषद का बकाया न चुकाना, और दो से अधिक संतान होना (पुराने मामलों, जुड़वाँ और गोद लिए बच्चों के लिए अपवाद हैं) (धारा 16)।',
        ),
        T(
          'Not filing your election expense account without good reason: the State Election Commission can disqualify you for 3 years (Section 16).',
          'योग्य कारणाशिवाय निवडणूक खर्चाचा हिशेब सादर न केल्यास राज्य निवडणूक आयोग तुम्हाला 3 वर्षांसाठी अपात्र ठरवू शकतो (कलम 16).',
          'उचित कारण के बिना चुनाव खर्च का हिसाब जमा न करने पर राज्य निर्वाचन आयोग आपको 3 वर्ष के लिए अयोग्य कर सकता है (धारा 16)।',
        ),
        T(
          'Disqualification during your term is decided by the Collector, after hearing you, on the Chief Officer\'s report, a voter\'s application or on his own. You can appeal to the State Government within the time in the Act (Section 44).',
          'कार्यकाळात आलेल्या अपात्रतेचा निर्णय जिल्हाधिकारी तुमची सुनावणी घेऊन, मुख्याधिकाऱ्यांच्या अहवालावरून, मतदाराच्या अर्जावरून किंवा स्वतःहून घेतात. त्याविरुद्ध अधिनियमातील मुदतीत राज्य शासनाकडे अपील करता येते (कलम 44).',
          'कार्यकाल में आई अयोग्यता का निर्णय कलेक्टर आपकी सुनवाई करके, मुख्य अधिकारी की रिपोर्ट, मतदाता के आवेदन या स्वयं लेते हैं। उसके विरुद्ध अधिनियम की समय सीमा में राज्य सरकार के पास अपील हो सकती है (धारा 44)।',
        ),
        T(
          'Leaving your party, or voting or staying away against its direction, can disqualify you under the 1986 Act. For a council or nagar panchayat member the Collector decides within 90 days, and an appeal lies to the State Government within 30 days.',
          'पक्ष सोडणे किंवा पक्षाच्या आदेशाविरुद्ध मतदान करणे किंवा गैरहजर राहणे यामुळे 1986 च्या अधिनियमानुसार अपात्र ठरू शकता. नगरपरिषद किंवा नगरपंचायत सदस्याबाबत जिल्हाधिकारी 90 दिवसांत निर्णय देतात आणि त्याविरुद्ध 30 दिवसांत राज्य शासनाकडे अपील करता येते.',
          'दल छोड़ना या दल के निर्देश के विरुद्ध मत देना या अनुपस्थित रहना 1986 के अधिनियम के तहत अयोग्य बना सकता है। नगर परिषद या नगर पंचायत सदस्य के मामले में कलेक्टर 90 दिनों में निर्णय देते हैं और उसके विरुद्ध 30 दिनों में राज्य सरकार के पास अपील हो सकती है।',
        ),
        T(
          'The State Government can also remove a councillor for misconduct or disgraceful conduct, after giving a chance to explain. A removed person cannot contest again for some years (Section 42).',
          'गैरवर्तन किंवा लज्जास्पद वर्तनासाठी, खुलासा करण्याची संधी देऊन, राज्य शासन नगरसेवकाला पदावरून दूरही करू शकते. अशा व्यक्तीला काही वर्षे पुन्हा निवडणूक लढवता येत नाही (कलम 42).',
          'दुराचार या लज्जाजनक आचरण के लिए, सफ़ाई का अवसर देकर, राज्य सरकार पार्षद को पद से हटा भी सकती है। ऐसा व्यक्ति कुछ वर्षों तक फिर चुनाव नहीं लड़ सकता (धारा 42)।',
        ),
      ],
    },
    {
      heading: T('Pay, allowances and facilities', 'मानधन, भत्ते आणि सुविधा', 'मानदेय, भत्ते और सुविधाएँ'),
      points: [
        T(
          'The council pays every councillor, including the President, a meeting allowance (सभा भत्ता) for each meeting of the council, the Standing Committee, a subjects committee or a special committee attended (Section 61).',
          'परिषद, स्थायी समिती, विषय समिती किंवा विशेष समितीच्या प्रत्येक सभेला हजर राहिल्याबद्दल परिषद नगराध्यक्षांसह प्रत्येक नगरसेवकाला सभा भत्ता देते (कलम 61).',
          'परिषद, स्थायी समिति, विषय समिति या विशेष समिति की हर बैठक में उपस्थित रहने पर परिषद अध्यक्ष सहित हर पार्षद को बैठक भत्ता देती है (धारा 61)।',
        ),
        T(
          'The rate per meeting is fixed by the State Government and changes from time to time. Ask the Chief Officer for the current rate.',
          'प्रत्येक सभेचा दर राज्य शासन ठरवते आणि तो वेळोवेळी बदलतो. सध्याचा दर मुख्याधिकाऱ्यांकडून जाणून घ्या.',
          'हर बैठक की दर राज्य सरकार तय करती है और वह समय समय पर बदलती है। वर्तमान दर मुख्य अधिकारी से पूछें।',
        ),
        T(
          'Receiving this allowance does not disqualify you (Section 61).',
          'हा भत्ता घेतल्याने तुम्ही अपात्र ठरत नाही (कलम 61).',
          'यह भत्ता लेने से आप अयोग्य नहीं होते (धारा 61)।',
        ),
        T(
          'The President gets the honorarium and allowances fixed by order of the State Government (Section 61).',
          'नगराध्यक्षांना राज्य शासनाच्या आदेशाने ठरलेले मानधन व भत्ते मिळतात (कलम 61).',
          'अध्यक्ष को राज्य सरकार के आदेश से तय मानदेय और भत्ते मिलते हैं (धारा 61)।',
        ),
      ],
    },
    {
      heading: T('Officers and the public', 'अधिकारी आणि नागरिक', 'अधिकारी और नागरिक'),
      points: [
        T(
          'The Chief Officer (मुख्याधिकारी) supervises the financial and executive administration of the council and controls all its officers and staff (Section 77).',
          'मुख्याधिकारी परिषदेच्या वित्तीय व कार्यकारी प्रशासनावर देखरेख ठेवतात आणि सर्व अधिकारी व कर्मचाऱ्यांवर नियंत्रण ठेवतात (कलम 77).',
          'मुख्य अधिकारी परिषद के वित्तीय और कार्यकारी प्रशासन की देखरेख करते हैं और सभी अधिकारियों व कर्मचारियों पर नियंत्रण रखते हैं (धारा 77)।',
        ),
        T(
          'The Chief Officer is also the Government\'s representative for carrying out Government schemes and directions (Section 77).',
          'शासनाच्या योजना व निर्देश राबवण्यासाठी मुख्याधिकारी हे शासनाचे प्रतिनिधीही असतात (कलम 77).',
          'सरकारी योजनाएँ और निर्देश लागू करने के लिए मुख्य अधिकारी सरकार के प्रतिनिधि भी होते हैं (धारा 77)।',
        ),
        T(
          'The Chief Officer carries out council resolutions. A resolution that breaks the law or Government policy must be sent by him to the Collector within three days (Sections 77 and 308).',
          'परिषदेच्या ठरावांची अंमलबजावणी मुख्याधिकारी करतात. कायदा किंवा शासन धोरणाविरुद्ध असलेला ठराव त्यांनी तीन दिवसांत जिल्हाधिकाऱ्यांकडे पाठवावा लागतो (कलम 77 व 308).',
          'परिषद के प्रस्तावों पर अमल मुख्य अधिकारी करते हैं। कानून या सरकारी नीति के विरुद्ध प्रस्ताव उन्हें तीन दिनों में कलेक्टर को भेजना होता है (धारा 77 और 308)।',
        ),
        T(
          'You get work done through resolutions of the council and committees, and by written letters to the Chief Officer. You cannot give orders to staff yourself.',
          'तुम्ही कामे परिषद व समित्यांच्या ठरावांतून आणि मुख्याधिकाऱ्यांना लेखी पत्रांतून करून घेता. कर्मचाऱ्यांना थेट आदेश देण्याचा अधिकार नगरसेवकाला नाही.',
          'आप काम परिषद और समितियों के प्रस्तावों से और मुख्य अधिकारी को लिखित पत्रों से करवाते हैं। कर्मचारियों को सीधे आदेश देने का अधिकार पार्षद को नहीं है।',
        ),
        T(
          'The Collector and the Director of Municipal Administration oversee councils. A council resolution can be suspended on the grounds in the Act, and the State Government can dissolve a council in serious cases (Sections 74, 308 and 313).',
          'जिल्हाधिकारी आणि नगरपरिषद प्रशासन संचालक परिषदांवर देखरेख ठेवतात. अधिनियमातील कारणांवरून परिषदेचा ठराव निलंबित होऊ शकतो आणि गंभीर प्रकरणी राज्य शासन परिषद विसर्जित करू शकते (कलम 74, 308 व 313).',
          'कलेक्टर और नगर परिषद प्रशासन निदेशक परिषदों की निगरानी करते हैं। अधिनियम के आधारों पर परिषद का प्रस्ताव निलंबित हो सकता है और गंभीर मामलों में राज्य सरकार परिषद को भंग कर सकती है (धारा 74, 308 और 313)।',
        ),
        T(
          'In law every councillor is a public servant (Section 302). Laws against bribery and misuse of office apply to you.',
          'कायद्याने प्रत्येक नगरसेवक लोकसेवक असतो (कलम 302). लाचलुचपत आणि पदाचा गैरवापर याविरुद्धचे कायदे तुम्हालाही लागू होतात.',
          'कानून में हर पार्षद लोक सेवक होता है (धारा 302)। रिश्वत और पद के दुरुपयोग के विरुद्ध कानून आप पर भी लागू होते हैं।',
        ),
      ],
    },
    {
      heading: T('Good practice', 'चांगल्या सवयी', 'अच्छी आदतें'),
      points: [
        T(
          'Keep a file of every letter, motion and resolution you move, with dates and the replies received.',
          'तुम्ही दिलेले प्रत्येक पत्र, प्रस्ताव आणि ठराव, तारखा व आलेल्या उत्तरांसह एका फाईलमध्ये ठेवा.',
          'अपने हर पत्र, प्रस्ताव और संकल्प को तारीख और मिले उत्तरों के साथ एक फ़ाइल में रखें।',
        ),
        T(
          'Declare your interest openly and stay out of any decision where you, your family or your business gains.',
          'तुमचे हितसंबंध उघडपणे जाहीर करा आणि ज्या निर्णयात तुमचा, कुटुंबाचा किंवा व्यवसायाचा फायदा आहे त्यापासून दूर राहा.',
          'अपना हित खुलकर बताएँ और जिस निर्णय में आपका, परिवार का या व्यवसाय का लाभ हो, उससे दूर रहें।',
        ),
        T(
          'Read the agenda and the Chief Officer\'s remarks before every meeting, and raise your questions in the meeting.',
          'प्रत्येक सभेपूर्वी विषयपत्रिका आणि मुख्याधिकाऱ्यांचा अभिप्राय वाचा आणि तुमचे प्रश्न सभेत मांडा.',
          'हर बैठक से पहले कार्यसूची और मुख्य अधिकारी की टिप्पणी पढ़ें और अपने प्रश्न बैठक में रखें।',
        ),
        T(
          'Speak about officers in the meeting only on their official work, never on their personal life.',
          'सभेत अधिकाऱ्यांबद्दल फक्त त्यांच्या शासकीय कामाबद्दल बोला, वैयक्तिक आयुष्याबद्दल नाही.',
          'बैठक में अधिकारियों के बारे में केवल उनके सरकारी काम पर बोलें, निजी जीवन पर नहीं।',
        ),
        T(
          'Hold regular open meetings in your ward and tell people which works are sanctioned and which are pending.',
          'तुमच्या प्रभागात नियमित खुल्या बैठका घ्या आणि कोणती कामे मंजूर झाली व कोणती प्रलंबित आहेत ते लोकांना सांगा.',
          'अपने वार्ड में नियमित खुली बैठकें करें और लोगों को बताएँ कि कौन से काम मंज़ूर हुए और कौन से बाकी हैं।',
        ),
      ],
    },
  ],
  sources: [
    { label: 'Maharashtra Municipal Councils, Nagar Panchayats and Industrial Townships Act, 1965 (India Code, text as on 4 April 2025, arrangement of sections)', url: 'https://www.indiacode.nic.in/bitstream/123456789/16073/3/maharashtra_municipa.pdf' },
    { label: 'Mah. Ordinance IV of 2022: direct election of President of councils and nagar panchayats, five-year term', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2022/Ordinance%20No.%204%20of%202022%20MH.pdf' },
    { label: 'Mah. Ordinance IV of 2018: President\'s financial sanction (Section 58) and Chief Officer\'s duties (Section 77)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/2025021129727850.pdf' },
    { label: 'Mah. Act XLIX of 2025 (Gazette, 26 December 2025): caste validity certificate within six months of being declared elected (Sections 9A and 51-1B)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2026/02/202602251022334960.pdf' },
    { label: 'L.A. Bill XXXVIII of 2026 (Maharashtra Municipal Laws (Amendment)), replacing Ordinance IX of 2026: twelve months for those elected between 2 December 2025 and 17 June 2026; passed by both Houses on 29 June and 7 July 2026', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2026/Bill38of2026MH.pdf' },
    { label: 'Supreme Court judgment of 22 April 2019 (Civil Appeal 4056 of 2019): disqualification for unauthorised construction by spouse (Section 44(1)(e))', url: 'https://api.sci.gov.in/supremecourt/2018/17505/17505_2018_Judgement_22-Apr-2019.pdf' },
    { label: 'Maharashtra Local Authority Members\' Disqualification Act, 1986 (India Code)', url: 'https://www.indiacode.nic.in/bitstream/123456789/21409/1/maharashtra_local_authority.pdf' },
    { label: 'Constitution (Seventy-fourth Amendment) Act, 1992: Part IX-A and Twelfth Schedule (Ministry of Housing and Urban Affairs)', url: 'https://mohua.gov.in/upload/uploadfiles/files/ConsAct74.pdf' },
    { label: 'CAG Annual Technical Inspection Report on Local Bodies, Maharashtra, 2021-22, Chapter II (Chief Officer, committees, budget)', url: 'https://saiindia.gov.in/uploads/download_audit_report/2025/4.Chapter-II-0687f7b54dcb105.27073192.pdf' },
  ],
  checkedOn: '2026-12-04',
};
