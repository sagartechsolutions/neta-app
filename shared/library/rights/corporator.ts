// Corporator (नगरसेवक) of a municipal corporation: rights, powers, duties.
// Main law: Maharashtra Municipal Corporations Act, 1949 (Mumbai: Mumbai Municipal Corporation Act, 1888), Part IX-A of the Constitution.
import { T, type RightsDoc } from '../types';

export const CORPORATOR: RightsDoc = {
  id: 'corporator',
  levels: ['corporator'],
  kind: 'position',
  title: T(
    'Corporator (municipal corporation councillor)',
    'नगरसेवक (महानगरपालिका सदस्य)',
    'पार्षद (नगर निगम सदस्य)',
  ),
  law: T(
    'Maharashtra Municipal Corporations Act, 1949 (for Mumbai: Mumbai Municipal Corporation Act, 1888); Constitution Part IX-A (Articles 243P to 243ZG); Maharashtra Local Authority Members\' Disqualification Act, 1986',
    'महाराष्ट्र महानगरपालिका अधिनियम, 1949 (मुंबईसाठी: मुंबई महानगरपालिका अधिनियम, 1888); संविधान भाग IX-A (अनुच्छेद 243P ते 243ZG); महाराष्ट्र स्थानिक प्राधिकरण सदस्य अनर्हता अधिनियम, 1986',
    'महाराष्ट्र नगर निगम अधिनियम, 1949 (मुंबई के लिए: मुंबई नगर निगम अधिनियम, 1888); संविधान भाग IX-A (अनुच्छेद 243P से 243ZG); महाराष्ट्र स्थानीय प्राधिकरण सदस्य अनर्हता अधिनियम, 1986',
  ),
  sections: [
    {
      heading: T('The post in brief', 'पद थोडक्यात', 'पद संक्षेप में'),
      points: [
        T(
          'You are elected by the voters of your ward (prabhag) to the municipal corporation.',
          'तुम्ही तुमच्या प्रभागातील मतदारांकडून महानगरपालिकेवर निवडून आला आहात.',
          'आप अपने वार्ड (प्रभाग) के मतदाताओं द्वारा नगर निगम में चुने गए हैं।',
        ),
        T(
          'The corporation, and so your term, lasts five years from its first meeting, unless it is dissolved earlier (Article 243U; Sections 6 and 6A).',
          'महानगरपालिकेची मुदत, म्हणजे तुमचीही मुदत, पहिल्या सभेपासून पाच वर्षे असते, ती आधी विसर्जित झाली नाही तर (अनुच्छेद 243U; कलम 6 व 6A).',
          'नगर निगम की अवधि, यानी आपकी अवधि भी, पहली बैठक से पाँच वर्ष होती है, जब तक उसे पहले भंग न किया जाए (अनुच्छेद 243U; धारा 6 और 6A)।',
        ),
        T(
          'A few nominated councillors with knowledge of municipal work also sit in the house, but they cannot vote and cannot become Mayor (Section 5; Section 2).',
          'महानगरपालिका प्रशासनाचे ज्ञान असलेले काही स्वीकृत (नामनिर्देशित) नगरसेवकही सभागृहात असतात, पण त्यांना मतदानाचा हक्क नसतो आणि ते महापौर होऊ शकत नाहीत (कलम 5; कलम 2).',
          'नगर प्रशासन का ज्ञान रखने वाले कुछ मनोनीत पार्षद भी सदन में होते हैं, पर उन्हें मत देने का अधिकार नहीं होता और वे महापौर नहीं बन सकते (धारा 5; धारा 2)।',
        ),
        T(
          'If you won a seat reserved for SC, ST or Backward Classes without a caste validity certificate, you must give it within the time in your undertaking, or your election ends (Section 5B).',
          'अनुसूचित जाती, जमाती किंवा मागासवर्गासाठी राखीव जागेवर जात वैधता प्रमाणपत्राशिवाय निवडून आला असाल, तर हमीपत्रातील मुदतीत ते सादर करावे लागते, नाहीतर तुमची निवड रद्द होते (कलम 5B).',
          'अनुसूचित जाति, जनजाति या पिछड़ा वर्ग के लिए आरक्षित सीट पर जाति वैधता प्रमाणपत्र के बिना चुने गए हों, तो वचनपत्र की अवधि में उसे देना होगा, वरना आपका चुनाव समाप्त हो जाता है (धारा 5B)।',
        ),
        T(
          'The general rule is six months from the result. A 2026 amendment gave twelve months to those elected in corporation elections held between 15 January 2026 and 17 June 2026. Confirm your own date with the corporation office.',
          'सर्वसाधारण नियम निकालापासून सहा महिन्यांचा आहे. 2026 च्या सुधारणेने 15 जानेवारी 2026 ते 17 जून 2026 या काळात झालेल्या महानगरपालिका निवडणुकीत निवडून आलेल्यांना बारा महिने दिले. तुमची नेमकी मुदत महानगरपालिका कार्यालयाकडून खात्री करून घ्या.',
          'सामान्य नियम परिणाम से छह महीने का है। 2026 के संशोधन ने 15 जनवरी 2026 से 17 जून 2026 के बीच हुए नगर निगम चुनाव में चुने गए लोगों को बारह महीने दिए। अपनी सही तारीख नगर निगम कार्यालय से पक्की कर लें।',
        ),
        T(
          'To resign, write to the Municipal Commissioner (Section 7).',
          'राजीनामा द्यायचा असल्यास महानगरपालिका आयुक्तांना लेखी कळवावे (कलम 7).',
          'इस्तीफा देना हो तो नगर आयुक्त को लिखित में दें (धारा 7)।',
        ),
        T(
          'In Mumbai the same matters are covered by the Mumbai Municipal Corporation Act, 1888, with its own section numbers.',
          'मुंबईत हेच विषय मुंबई महानगरपालिका अधिनियम, 1888 मध्ये आहेत, त्यांचे कलम क्रमांक वेगळे आहेत.',
          'मुंबई में यही विषय मुंबई नगर निगम अधिनियम, 1888 में हैं, उसकी धारा संख्या अलग है।',
        ),
      ],
    },
    {
      heading: T('Your rights and powers', 'तुमचे हक्क आणि अधिकार', 'आपके अधिकार और शक्तियाँ'),
      points: [
        T(
          'The municipal government of the city rests with the corporation, that is, the general body of all councillors (Section 67).',
          'शहराचा नगरपालिका कारभार महानगरपालिकेकडे, म्हणजे सर्व नगरसेवकांच्या सर्वसाधारण सभेकडे असतो (कलम 67).',
          'शहर का नगर शासन नगर निगम, यानी सभी पार्षदों की आम सभा के पास होता है (धारा 67)।',
        ),
        T(
          'You may ask questions about the administration of the corporation, following the rules on notice and form (Section 44).',
          'महानगरपालिकेच्या कारभाराबद्दल तुम्ही प्रश्न विचारू शकता, सूचना व स्वरूपाचे नियम पाळून (कलम 44).',
          'आप नगर निगम के प्रशासन पर प्रश्न पूछ सकते हैं, सूचना और प्रारूप के नियमों का पालन करते हुए (धारा 44)।',
        ),
        T(
          'You sit on the ward committee of your area, which hears common complaints of citizens and recommends works and budget for the ward (Section 29A).',
          'तुमच्या भागाच्या प्रभाग समितीचे तुम्ही सदस्य असता. ही समिती नागरिकांच्या सामूहिक तक्रारी ऐकते आणि प्रभागासाठी कामे व अर्थसंकल्प सुचवते (कलम 29A).',
          'आप अपने क्षेत्र की वार्ड समिति के सदस्य होते हैं। यह समिति नागरिकों की सामूहिक शिकायतें सुनती है और वार्ड के लिए काम और बजट सुझाती है (धारा 29A)।',
        ),
        T(
          'You can be appointed to the Standing Committee, the special committees (such as Women and Child Welfare) and other committees. Seats are shared in proportion to party strength (Sections 20, 30 and 31A).',
          'तुमची स्थायी समिती, विशेष समित्या (उदा. महिला व बालकल्याण समिती) आणि इतर समित्यांवर नेमणूक होऊ शकते. जागा पक्षांच्या संख्याबळाच्या प्रमाणात वाटल्या जातात (कलम 20, 30 व 31A).',
          'आपको स्थायी समिति, विशेष समितियों (जैसे महिला एवं बाल कल्याण समिति) और अन्य समितियों में नियुक्त किया जा सकता है। सीटें दलों की संख्या के अनुपात में बँटती हैं (धारा 20, 30 और 31A)।',
        ),
        T(
          'The general body can require the Commissioner to produce any document, return or report (Section 71). Use this through a resolution when you need records.',
          'सर्वसाधारण सभा आयुक्तांना कोणतेही कागदपत्र, विवरण किंवा अहवाल सादर करण्यास सांगू शकते (कलम 71). नोंदी हव्या असतील तर ठरावाद्वारे हा मार्ग वापरा.',
          'आम सभा आयुक्त से कोई भी दस्तावेज़, विवरण या रिपोर्ट माँग सकती है (धारा 71)। रिकॉर्ड चाहिए तो प्रस्ताव के ज़रिए यह रास्ता अपनाएँ।',
        ),
        T(
          'The leader of the largest party is recognised by the Mayor as Leader of the House, and the leader of the largest opposition party as Leader of Opposition (Sections 19-IA and 19-IAA).',
          'सर्वात मोठ्या पक्षाच्या नेत्याला महापौर सभागृह नेता म्हणून आणि सर्वात मोठ्या विरोधी पक्षाच्या नेत्याला विरोधी पक्षनेता म्हणून मान्यता देतात (कलम 19-IA व 19-IAA).',
          'सबसे बड़े दल के नेता को महापौर सदन नेता और सबसे बड़े विपक्षी दल के नेता को विपक्ष के नेता के रूप में मान्यता देते हैं (धारा 19-IA और 19-IAA)।',
        ),
      ],
    },
    {
      heading: T('In the general body and committees', 'सर्वसाधारण सभा आणि समित्यांमध्ये', 'आम सभा और समितियों में'),
      points: [
        T(
          'The Mayor presides over meetings of the general body. Bring your matter as a written question or a proposal for a resolution, within the notice time in the meeting rules.',
          'सर्वसाधारण सभेचे अध्यक्षस्थान महापौर भूषवतात. तुमचा विषय लेखी प्रश्न किंवा ठरावाचा प्रस्ताव म्हणून, सभा नियमांतील सूचना मुदतीत द्या.',
          'आम सभा की अध्यक्षता महापौर करते हैं। अपना विषय लिखित प्रश्न या प्रस्ताव के रूप में, बैठक नियमों की सूचना अवधि के भीतर दें।',
        ),
        T(
          'Meetings of the corporation and its committees follow the rules of business in the Act and its schedule (Section 43).',
          'महानगरपालिका व तिच्या समित्यांच्या सभा अधिनियम आणि त्याच्या अनुसूचीतील कामकाज नियमांनुसार चालतात (कलम 43).',
          'नगर निगम और उसकी समितियों की बैठकें अधिनियम और उसकी अनुसूची के कामकाज नियमों से चलती हैं (धारा 43)।',
        ),
        T(
          'Every councillor gets a printed copy of the budget before the general body takes it up (Section 96). Read it and move your changes in that meeting.',
          'सर्वसाधारण सभा अर्थसंकल्पावर विचार करण्यापूर्वी प्रत्येक नगरसेवकाला त्याची छापील प्रत मिळते (कलम 96). ती वाचा आणि त्याच सभेत तुमच्या सूचना मांडा.',
          'आम सभा बजट पर विचार करे, उससे पहले हर पार्षद को उसकी छपी प्रति मिलती है (धारा 96)। उसे पढ़ें और उसी बैठक में अपने सुझाव रखें।',
        ),
        T(
          'The Standing Committee elects its own chairman every year from among its members (Section 21).',
          'स्थायी समिती दरवर्षी आपल्या सदस्यांमधून अध्यक्ष (सभापती) निवडते (कलम 21).',
          'स्थायी समिति हर वर्ष अपने सदस्यों में से अध्यक्ष चुनती है (धारा 21)।',
        ),
        T(
          'The ward committee meets at the ward office. Its chairperson is elected by the councillors on it (Section 29A).',
          'प्रभाग समितीच्या सभा प्रभाग कार्यालयात होतात. तिचा अध्यक्ष त्या समितीतील नगरसेवक निवडतात (कलम 29A).',
          'वार्ड समिति की बैठकें वार्ड कार्यालय में होती हैं। उसके अध्यक्ष को उस समिति के पार्षद चुनते हैं (धारा 29A)।',
        ),
        T(
          'Do not vote or take part when you or your partner has an interest in the matter. It can cost you your seat (Section 11).',
          'ज्या विषयात तुमचे किंवा तुमच्या भागीदाराचे हितसंबंध आहेत त्यावर मतदान करू नका, चर्चेत भाग घेऊ नका. त्यामुळे पद जाऊ शकते (कलम 11).',
          'जिस विषय में आपका या आपके साझेदार का हित हो, उस पर मत न दें, चर्चा में भाग न लें। इससे पद जा सकता है (धारा 11)।',
        ),
      ],
    },
    {
      heading: T('Money and works', 'निधी आणि कामे', 'धन और काम'),
      points: [
        T(
          'The Commissioner prepares the yearly estimates of income and expenditure (Section 95). The Standing Committee frames the budget from them (Section 96).',
          'आयुक्त दरवर्षी जमा व खर्चाचे अंदाज तयार करतात (कलम 95). त्यावरून स्थायी समिती अर्थसंकल्प तयार करते (कलम 96).',
          'आयुक्त हर वर्ष आय और व्यय के अनुमान तैयार करते हैं (धारा 95)। उनसे स्थायी समिति बजट बनाती है (धारा 96)।',
        ),
        T(
          'The general body fixes the tax rates and finally adopts the budget. It can send it back or change it (Sections 99 and 100).',
          'करांचे दर ठरवणे आणि अर्थसंकल्प अंतिम मंजूर करणे हे सर्वसाधारण सभेचे काम आहे. ती तो परत पाठवू शकते किंवा बदलू शकते (कलम 99 व 100).',
          'कर की दरें तय करना और बजट को अंतिम मंज़ूरी देना आम सभा का काम है। वह उसे वापस भेज सकती है या बदल सकती है (धारा 99 और 100)।',
        ),
        T(
          'No work can be done without money provided for it in the budget. Get your ward works into the budget heads first (Section 72).',
          'अर्थसंकल्पात तरतूद नसल्यास काम करता येत नाही. आधी तुमच्या प्रभागाची कामे अर्थसंकल्पातील लेखाशीर्षात घ्या (कलम 72).',
          'बजट में प्रावधान न हो तो काम नहीं हो सकता। पहले अपने वार्ड के काम बजट के मदों में शामिल करवाएँ (धारा 72)।',
        ),
        T(
          'Many corporations keep a ward-wise or councillor-recommended provision in the budget. Its amount and rules are decided in your own corporation budget, not in the Act.',
          'अनेक महानगरपालिका अर्थसंकल्पात प्रभागनिहाय किंवा नगरसेवकांनी सुचवलेल्या कामांसाठी तरतूद ठेवतात. त्याची रक्कम आणि नियम अधिनियमात नसून तुमच्या महानगरपालिकेच्या अर्थसंकल्पात ठरतात.',
          'कई नगर निगम बजट में वार्डवार या पार्षदों द्वारा सुझाए कामों के लिए प्रावधान रखते हैं। उसकी राशि और नियम अधिनियम में नहीं, आपके नगर निगम के बजट में तय होते हैं।',
        ),
        T(
          'The Commissioner signs contracts for the corporation. Contracts above the limit notified by the State Government need prior approval of the Standing Committee (Section 73).',
          'महानगरपालिकेच्या वतीने करार आयुक्त करतात. राज्य शासनाने अधिसूचित केलेल्या मर्यादेपेक्षा मोठ्या करारांना स्थायी समितीची पूर्वमान्यता लागते (कलम 73).',
          'नगर निगम की ओर से अनुबंध आयुक्त करते हैं। राज्य सरकार द्वारा अधिसूचित सीमा से बड़े अनुबंधों के लिए स्थायी समिति की पूर्व मंज़ूरी चाहिए (धारा 73)।',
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
          'Help the corporation do its duties under the Act, such as water supply, drainage, roads, street lights, health and waste (Section 63; Twelfth Schedule).',
          'पाणीपुरवठा, मलनिःसारण, रस्ते, पथदिवे, आरोग्य व कचरा व्यवस्थापन अशी अधिनियमातील कर्तव्ये पार पाडण्यात महानगरपालिकेला मदत करा (कलम 63; बारावी अनुसूची).',
          'पानी आपूर्ति, जल निकासी, सड़कें, स्ट्रीट लाइट, स्वास्थ्य और कचरा प्रबंधन जैसे अधिनियम के कर्तव्यों में नगर निगम की मदद करें (धारा 63; बारहवीं अनुसूची)।',
        ),
        T(
          'Attend the general body and your committee meetings regularly. Apply for leave when you cannot attend (Section 11).',
          'सर्वसाधारण सभा आणि तुमच्या समितीच्या सभांना नियमित हजर राहा. हजर राहता येत नसेल तर रजेचा अर्ज द्या (कलम 11).',
          'आम सभा और अपनी समिति की बैठकों में नियमित रूप से उपस्थित रहें। न आ सकें तो छुट्टी का आवेदन दें (धारा 11)।',
        ),
        T(
          'File your election expense account with the authority and within the time fixed by the State Election Commission.',
          'तुमचा निवडणूक खर्चाचा हिशेब राज्य निवडणूक आयोगाने ठरवलेल्या प्राधिकाऱ्याकडे आणि मुदतीत सादर करा.',
          'अपना चुनाव खर्च का हिसाब राज्य निर्वाचन आयोग द्वारा तय प्राधिकारी को और समय सीमा में जमा करें।',
        ),
        T(
          'At nomination you filed an affidavit about your assets, liabilities, education and criminal cases, and a declaration on unauthorised construction. Keep a copy with you.',
          'उमेदवारी अर्जासोबत तुम्ही मालमत्ता, देणी, शिक्षण आणि फौजदारी गुन्हे याबाबत शपथपत्र आणि अनधिकृत बांधकामाबाबत घोषणा दिली आहे. त्याची प्रत जवळ ठेवा.',
          'नामांकन के साथ आपने संपत्ति, देनदारी, शिक्षा और आपराधिक मामलों पर शपथपत्र और अनधिकृत निर्माण पर घोषणा दी है। उसकी प्रति अपने पास रखें।',
        ),
        T(
          'Pay your own property tax, water charges and other dues to the corporation on time.',
          'तुमचा स्वतःचा मालमत्ता कर, पाणीपट्टी आणि महानगरपालिकेची इतर देणी वेळेवर भरा.',
          'अपना संपत्ति कर, पानी का शुल्क और नगर निगम के अन्य बकाये समय पर चुकाएँ।',
        ),
        T(
          'Take citizens\' complaints to the ward committee and the ward officer, and follow them up in writing.',
          'नागरिकांच्या तक्रारी प्रभाग समिती आणि प्रभाग अधिकाऱ्यांकडे न्या आणि लेखी पाठपुरावा करा.',
          'नागरिकों की शिकायतें वार्ड समिति और वार्ड अधिकारी तक ले जाएँ और लिखित में उनकी प्रगति पूछते रहें।',
        ),
      ],
    },
    {
      heading: T('What can cost you the seat', 'पद कशामुळे जाऊ शकते', 'पद किन कारणों से जा सकता है'),
      points: [
        T(
          'An illegal or unauthorised construction by you, your spouse or your dependant, helping one as a councillor, or obstructing its demolition (Section 10(1D)). The Bombay High Court has held that such construction made before your election also counts.',
          'तुम्ही, तुमचा पती/पत्नी किंवा तुमच्यावर अवलंबून असलेल्या व्यक्तीने केलेले बेकायदा किंवा अनधिकृत बांधकाम, नगरसेवक म्हणून त्याला मदत, किंवा ते पाडण्यात अडथळा (कलम 10(1D)). निवडणुकीपूर्वी केलेले असे बांधकामही यात येते, असे मुंबई उच्च न्यायालयाने म्हटले आहे.',
          'आपके, आपके पति/पत्नी या आश्रित द्वारा किया गया अवैध या अनधिकृत निर्माण, पार्षद के रूप में उसमें मदद, या उसे गिराने में बाधा (धारा 10(1D))। बॉम्बे उच्च न्यायालय ने माना है कि चुनाव से पहले किया गया ऐसा निर्माण भी इसमें आता है।',
        ),
        T(
          'A direct or indirect share or interest in a contract or employment with the corporation (Section 10).',
          'महानगरपालिकेच्या कोणत्याही कंत्राटात किंवा नोकरीत प्रत्यक्ष किंवा अप्रत्यक्ष हिस्सा किंवा हितसंबंध (कलम 10).',
          'नगर निगम के किसी अनुबंध या रोज़गार में प्रत्यक्ष या अप्रत्यक्ष हिस्सा या हित (धारा 10)।',
        ),
        T(
          'Not paying corporation dues within the time allowed after a special notice is served on you (Section 10).',
          'विशेष नोटीस बजावल्यानंतर अधिनियमातील मुदतीत महानगरपालिकेची थकबाकी न भरणे (कलम 10).',
          'विशेष नोटिस तामील होने के बाद अधिनियम में तय अवधि में नगर निगम का बकाया न चुकाना (धारा 10)।',
        ),
        T(
          'Having more than two children, with some exceptions for older cases, twins born in one delivery, and adopted children not counted (Section 10).',
          'दोनपेक्षा जास्त अपत्ये असणे. जुनी प्रकरणे, एकाच प्रसूतीतील जुळी मुले आणि दत्तक अपत्ये याबाबत काही अपवाद आहेत (कलम 10).',
          'दो से अधिक संतान होना। पुराने मामलों, एक ही प्रसव में जुड़वाँ बच्चों और गोद लिए बच्चों के लिए कुछ अपवाद हैं (धारा 10)।',
        ),
        T(
          'Long absence from meetings without leave of the corporation (Section 11).',
          'महानगरपालिकेच्या परवानगीशिवाय दीर्घकाळ सभांना गैरहजर राहणे (कलम 11).',
          'नगर निगम की अनुमति के बिना लंबे समय तक बैठकों से अनुपस्थित रहना (धारा 11)।',
        ),
        T(
          'Leaving your party, or voting or staying away against its direction, can disqualify you under the 1986 Act. For a corporator, the Divisional Commissioner decides within 90 days, and an appeal lies to the State Government within 30 days.',
          'पक्ष सोडणे किंवा पक्षाच्या आदेशाविरुद्ध मतदान करणे किंवा गैरहजर राहणे यामुळे 1986 च्या अधिनियमानुसार अपात्र ठरू शकता. नगरसेवकाबाबत विभागीय आयुक्त 90 दिवसांत निर्णय देतात आणि त्याविरुद्ध 30 दिवसांत राज्य शासनाकडे अपील करता येते.',
          'दल छोड़ना या दल के निर्देश के विरुद्ध मत देना या अनुपस्थित रहना 1986 के अधिनियम के तहत अयोग्य बना सकता है। पार्षद के मामले में संभागीय आयुक्त 90 दिनों में निर्णय देते हैं और उसके विरुद्ध 30 दिनों में राज्य सरकार के पास अपील हो सकती है।',
        ),
        T(
          'Not filing your election expense account without good reason: the State Election Commission can disqualify you for 3 years (Section 10(1E)).',
          'योग्य कारणाशिवाय निवडणूक खर्चाचा हिशेब सादर न केल्यास राज्य निवडणूक आयोग तुम्हाला 3 वर्षांसाठी अपात्र ठरवू शकतो (कलम 10(1E)).',
          'उचित कारण के बिना चुनाव खर्च का हिसाब जमा न करने पर राज्य निर्वाचन आयोग आपको 3 वर्ष के लिए अयोग्य कर सकता है (धारा 10(1E))।',
        ),
        T(
          'Questions of disqualification under the Act are decided by the Judge named in it (the Small Causes Court in Pune, the Civil Judge Senior Division elsewhere) (Section 12). The State Government can also remove a councillor for misconduct after a hearing (Section 13).',
          'अधिनियमातील अपात्रतेचे प्रश्न त्यात नमूद न्यायाधीश ठरवतात (पुण्यात लघुवाद न्यायालय, इतरत्र दिवाणी न्यायाधीश वरिष्ठ स्तर) (कलम 12). गैरवर्तनासाठी सुनावणी देऊन राज्य शासन नगरसेवकाला पदावरून दूरही करू शकते (कलम 13).',
          'अधिनियम के तहत अयोग्यता के प्रश्न उसमें बताए न्यायाधीश तय करते हैं (पुणे में लघुवाद न्यायालय, अन्यत्र दीवानी न्यायाधीश वरिष्ठ श्रेणी) (धारा 12)। दुराचार के लिए सुनवाई देकर राज्य सरकार पार्षद को पद से हटा भी सकती है (धारा 13)।',
        ),
      ],
    },
    {
      heading: T('Pay, allowances and facilities', 'मानधन, भत्ते आणि सुविधा', 'मानदेय, भत्ते और सुविधाएँ'),
      points: [
        T(
          'With the prior sanction of the State Government, the corporation pays councillors an honorarium, fees or allowances under its rules (Section 19A).',
          'राज्य शासनाच्या पूर्वमंजुरीने महानगरपालिका आपल्या नियमांनुसार नगरसेवकांना मानधन, शुल्क किंवा भत्ते देते (कलम 19A).',
          'राज्य सरकार की पूर्व मंज़ूरी से नगर निगम अपने नियमों के अनुसार पार्षदों को मानदेय, शुल्क या भत्ते देता है (धारा 19A)।',
        ),
        T(
          'The amount is fixed under Government orders and changes from time to time. Ask your corporation secretary for the current rate.',
          'ही रक्कम शासन आदेशानुसार ठरते आणि वेळोवेळी बदलते. सध्याचा दर नगरसचिवांकडून जाणून घ्या.',
          'यह राशि सरकारी आदेशों के अनुसार तय होती है और समय समय पर बदलती है। वर्तमान दर नगर सचिव से पूछें।',
        ),
        T(
          'Receiving this honorarium does not disqualify you (Section 19A).',
          'हे मानधन घेतल्याने तुम्ही अपात्र ठरत नाही (कलम 19A).',
          'यह मानदेय लेने से आप अयोग्य नहीं होते (धारा 19A)।',
        ),
        T(
          'The Leader of the House and Leader of Opposition get the honorarium and facilities fixed by the corporation regulations (Sections 19-IA and 19-IAA).',
          'सभागृह नेता आणि विरोधी पक्षनेता यांना महानगरपालिकेच्या विनियमांनुसार ठरलेले मानधन व सुविधा मिळतात (कलम 19-IA व 19-IAA).',
          'सदन नेता और विपक्ष के नेता को नगर निगम के विनियमों में तय मानदेय और सुविधाएँ मिलती हैं (धारा 19-IA और 19-IAA)।',
        ),
      ],
    },
    {
      heading: T('Officers and the public', 'अधिकारी आणि नागरिक', 'अधिकारी और नागरिक'),
      points: [
        T(
          'The Municipal Commissioner, appointed by the State Government, holds the executive power of the corporation and controls its officers (Sections 36 and 67).',
          'राज्य शासनाने नेमलेले महानगरपालिका आयुक्त महानगरपालिकेची कार्यकारी सत्ता वापरतात आणि अधिकाऱ्यांवर नियंत्रण ठेवतात (कलम 36 व 67).',
          'राज्य सरकार द्वारा नियुक्त नगर आयुक्त नगर निगम की कार्यकारी शक्ति रखते हैं और अधिकारियों पर नियंत्रण रखते हैं (धारा 36 और 67)।',
        ),
        T(
          'You get work done through resolutions of the general body and committees, and by written letters to the Commissioner and ward officer. You cannot give orders to staff yourself.',
          'तुम्ही कामे सर्वसाधारण सभा व समित्यांच्या ठरावांतून आणि आयुक्त व प्रभाग अधिकाऱ्यांना लेखी पत्रांतून करून घेता. कर्मचाऱ्यांना थेट आदेश देण्याचा अधिकार नगरसेवकाला नाही.',
          'आप काम आम सभा और समितियों के प्रस्तावों से और आयुक्त व वार्ड अधिकारी को लिखित पत्रों से करवाते हैं। कर्मचारियों को सीधे आदेश देने का अधिकार पार्षद को नहीं है।',
        ),
        T(
          'In an emergency the Commissioner can act at once and must report it to the Standing Committee and the corporation (Section 67).',
          'आपत्कालीन परिस्थितीत आयुक्त तात्काळ कारवाई करू शकतात आणि त्याचा अहवाल स्थायी समिती व महानगरपालिकेला द्यावा लागतो (कलम 67).',
          'आपात स्थिति में आयुक्त तुरंत कार्रवाई कर सकते हैं और उसकी रिपोर्ट स्थायी समिति और नगर निगम को देनी होती है (धारा 67)।',
        ),
        T(
          'The ward committee also has up to three members from recognised NGOs or community groups. Work with them on local problems (Section 29A).',
          'प्रभाग समितीत मान्यताप्राप्त स्वयंसेवी संस्था किंवा समुदाय संघटनांचे जास्तीत जास्त तीन सदस्यही असतात. स्थानिक प्रश्नांवर त्यांच्यासोबत काम करा (कलम 29A).',
          'वार्ड समिति में मान्यता प्राप्त स्वयंसेवी संस्थाओं या सामुदायिक संगठनों के अधिकतम तीन सदस्य भी होते हैं। स्थानीय समस्याओं पर उनके साथ काम करें (धारा 29A)।',
        ),
        T(
          'The corporation must keep a Citizens\' Charter of its services. Use it when you follow up complaints (Section 72A).',
          'महानगरपालिकेने आपल्या सेवांची नागरिकांची सनद ठेवणे आवश्यक आहे. तक्रारींचा पाठपुरावा करताना तिचा आधार घ्या (कलम 72A).',
          'नगर निगम को अपनी सेवाओं का नागरिक घोषणापत्र रखना होता है। शिकायतों पर कार्रवाई करवाते समय उसका सहारा लें (धारा 72A)।',
        ),
        T(
          'The State Government can suspend or cancel a resolution of the corporation that breaks the law, and in serious cases can dissolve the corporation (Sections 451 and 452).',
          'कायद्याविरुद्ध असलेला महानगरपालिकेचा ठराव राज्य शासन निलंबित किंवा रद्द करू शकते आणि गंभीर प्रकरणी महानगरपालिका विसर्जितही करू शकते (कलम 451 व 452).',
          'कानून के विरुद्ध नगर निगम के प्रस्ताव को राज्य सरकार निलंबित या रद्द कर सकती है और गंभीर मामलों में नगर निगम को भंग भी कर सकती है (धारा 451 और 452)।',
        ),
      ],
    },
    {
      heading: T('Good practice', 'चांगल्या सवयी', 'अच्छी आदतें'),
      points: [
        T(
          'Keep a file of every letter, question and resolution you move, with dates and the replies received.',
          'तुम्ही दिलेले प्रत्येक पत्र, प्रश्न आणि ठराव, तारखा व आलेल्या उत्तरांसह एका फाईलमध्ये ठेवा.',
          'आपके हर पत्र, प्रश्न और प्रस्ताव को तारीख और मिले उत्तरों के साथ एक फ़ाइल में रखें।',
        ),
        T(
          'Declare your interest openly and stay out of any decision where you, your family or your business gains.',
          'तुमचे हितसंबंध उघडपणे जाहीर करा आणि ज्या निर्णयात तुमचा, कुटुंबाचा किंवा व्यवसायाचा फायदा आहे त्यापासून दूर राहा.',
          'अपना हित खुलकर बताएँ और जिस निर्णय में आपका, परिवार का या व्यवसाय का लाभ हो, उससे दूर रहें।',
        ),
        T(
          'Before any building work at your home or your family\'s, get the corporation\'s building permission.',
          'तुमच्या किंवा कुटुंबाच्या घरी कोणतेही बांधकाम करण्यापूर्वी महानगरपालिकेची बांधकाम परवानगी घ्या.',
          'अपने या परिवार के घर में कोई भी निर्माण करने से पहले नगर निगम की भवन अनुमति लें।',
        ),
        T(
          'Speak about officers in the house only on their official work, never on their personal life.',
          'सभागृहात अधिकाऱ्यांबद्दल फक्त त्यांच्या शासकीय कामाबद्दल बोला, वैयक्तिक आयुष्याबद्दल नाही.',
          'सदन में अधिकारियों के बारे में केवल उनके सरकारी काम पर बोलें, निजी जीवन पर नहीं।',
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
    { label: 'Maharashtra Municipal Corporations Act, 1949, Government print as modified up to 8 June 2018 (arrangement of sections)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/2025021039910564.pdf' },
    { label: 'Mah. Act XLIX of 2025: caste validity certificate within six months (Mumbai, Corporations and Councils Acts)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2026/02/202602251022334960.pdf' },
    { label: 'Mah. Ordinance IX of 2026 (17 June 2026): twelve months for those elected in corporation elections from 15 January 2026 and council elections from 2 December 2025 (Gazette copy)', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2026/Ord9of2026MH.pdf' },
    { label: 'L.A. Bill XXXVIII of 2026 (Maharashtra Municipal Laws (Amendment)), replacing Ordinance IX of 2026; passed by both Houses on 29 June and 7 July 2026', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2026/Bill38of2026MH.pdf' },
    { label: 'Mah. Bill LVIII of 2018: Standing Committee approval of contracts above the limit notified by Government (Section 73)', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2018/Bill%20no%2058%20of%202018%20MH.pdf' },
    { label: 'Maharashtra Local Authority Members\' Disqualification Act, 1986 (India Code)', url: 'https://www.indiacode.nic.in/bitstream/123456789/21409/1/maharashtra_local_authority.pdf' },
    { label: 'Constitution (Seventy-fourth Amendment) Act, 1992: Part IX-A and Twelfth Schedule (Ministry of Housing and Urban Affairs)', url: 'https://mohua.gov.in/upload/uploadfiles/files/ConsAct74.pdf' },
    { label: 'CAG Report No. 3 of 2022: implementation of the 74th Amendment in Maharashtra', url: 'https://cag.gov.in/en/audit-report/details/117101' },
  ],
  checkedOn: '2026-12-04',
};
