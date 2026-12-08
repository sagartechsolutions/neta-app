// Mayor (महापौर) and Deputy Mayor of a municipal corporation: how chosen, powers, removal.
// Main law: Maharashtra Municipal Corporations Act, 1949 (Section 19 and others); Mumbai: Mumbai Municipal Corporation Act, 1888 (Section 37).
import { T, type RightsDoc } from '../types';

export const MAYOR: RightsDoc = {
  id: 'mayor',
  levels: ['mayor'],
  kind: 'position',
  title: T(
    'Mayor and Deputy Mayor of a municipal corporation',
    'महानगरपालिकेचे महापौर व उपमहापौर',
    'नगर निगम के महापौर और उप महापौर',
  ),
  law: T(
    'Maharashtra Municipal Corporations Act, 1949 (Sections 19, 19A, 19-IA, 19-IAA and others); for Mumbai: Mumbai Municipal Corporation Act, 1888 (Section 37); Constitution Article 243T',
    'महाराष्ट्र महानगरपालिका अधिनियम, 1949 (कलम 19, 19A, 19-IA, 19-IAA व इतर); मुंबईसाठी: मुंबई महानगरपालिका अधिनियम, 1888 (कलम 37); संविधान अनुच्छेद 243T',
    'महाराष्ट्र नगर निगम अधिनियम, 1949 (धारा 19, 19A, 19-IA, 19-IAA और अन्य); मुंबई के लिए: मुंबई नगर निगम अधिनियम, 1888 (धारा 37); संविधान अनुच्छेद 243T',
  ),
  sections: [
    {
      heading: T('The post in brief', 'पद थोडक्यात', 'पद संक्षेप में'),
      points: [
        T(
          'At its first meeting after the general election, the corporation elects one councillor as Mayor and another as Deputy Mayor (Section 19). The people do not elect the Mayor directly.',
          'सार्वत्रिक निवडणुकीनंतरच्या पहिल्या सभेत महानगरपालिका एका नगरसेवकाची महापौर म्हणून आणि दुसऱ्याची उपमहापौर म्हणून निवड करते (कलम 19). महापौराची निवड थेट जनतेतून होत नाही.',
          'आम चुनाव के बाद पहली बैठक में नगर निगम एक पार्षद को महापौर और दूसरे को उप महापौर चुनता है (धारा 19)। महापौर का चुनाव सीधे जनता से नहीं होता।',
        ),
        T(
          'The term of the Mayor and Deputy Mayor is two and a half years. So the Mayor is elected twice in one five-year term of the corporation (Section 19).',
          'महापौर व उपमहापौरांचा कार्यकाळ अडीच वर्षांचा असतो. त्यामुळे महानगरपालिकेच्या पाच वर्षांच्या मुदतीत महापौरपदाची निवडणूक दोनदा होते (कलम 19).',
          'महापौर और उप महापौर का कार्यकाल ढाई वर्ष होता है। इसलिए नगर निगम के पाँच वर्ष के कार्यकाल में महापौर का चुनाव दो बार होता है (धारा 19)।',
        ),
        T(
          'The office of Mayor is reserved by rotation for Scheduled Castes, Scheduled Tribes, women and Backward Classes, as prescribed by the Government (Section 19; Article 243T).',
          'महापौरपद अनुसूचित जाती, अनुसूचित जमाती, महिला आणि मागासवर्गासाठी शासनाने ठरवलेल्या पद्धतीने चक्राकार आरक्षित असते (कलम 19; अनुच्छेद 243T).',
          'महापौर पद अनुसूचित जाति, अनुसूचित जनजाति, महिलाओं और पिछड़ा वर्ग के लिए सरकार द्वारा तय तरीके से बारी बारी से आरक्षित होता है (धारा 19; अनुच्छेद 243T)।',
        ),
        T(
          'A Mayor elected to a reserved office who has not yet produced the caste validity certificate must give it within the time in the undertaking, or the election ends and the person is disqualified as Mayor (Section 19(1B)).',
          'आरक्षित महापौरपदावर निवडून आलेल्या व्यक्तीने जात वैधता प्रमाणपत्र अजून दिले नसेल, तर हमीपत्रातील मुदतीत ते द्यावे लागते. नाहीतर निवड रद्द होऊन ती व्यक्ती महापौरपदासाठी अपात्र ठरते (कलम 19(1B)).',
          'आरक्षित महापौर पद पर चुने गए व्यक्ति ने जाति वैधता प्रमाणपत्र अभी नहीं दिया हो, तो वचनपत्र की अवधि में देना होगा। वरना चुनाव समाप्त होकर वह व्यक्ति महापौर पद के लिए अयोग्य हो जाता है (धारा 19(1B))।',
        ),
        T(
          'Nominated councillors cannot be elected Mayor (Section 2).',
          'स्वीकृत (नामनिर्देशित) नगरसेवक महापौर म्हणून निवडले जाऊ शकत नाहीत (कलम 2).',
          'मनोनीत पार्षद महापौर नहीं चुने जा सकते (धारा 2)।',
        ),
        T(
          'The Mayor and Deputy Mayor stay in office until the successors are elected, and may be elected again (Section 19).',
          'उत्तराधिकारी निवडले जाईपर्यंत महापौर व उपमहापौर पदावर राहतात आणि त्यांची पुन्हा निवड होऊ शकते (कलम 19).',
          'उत्तराधिकारी चुने जाने तक महापौर और उप महापौर पद पर रहते हैं और उन्हें फिर से चुना जा सकता है (धारा 19)।',
        ),
        T(
          'The Deputy Mayor resigns by writing to the Mayor. The Mayor resigns by writing to the corporation. A vacancy is filled for the rest of the term (Section 19).',
          'उपमहापौर महापौरांना लेखी कळवून राजीनामा देतात. महापौर महानगरपालिकेला लेखी कळवून राजीनामा देतात. रिक्त पद उरलेल्या कालावधीसाठी भरले जाते (कलम 19).',
          'उप महापौर महापौर को लिखकर इस्तीफा देते हैं। महापौर नगर निगम को लिखकर इस्तीफा देते हैं। रिक्त पद शेष अवधि के लिए भरा जाता है (धारा 19)।',
        ),
      ],
    },
    {
      heading: T('Your powers and role', 'तुमचे अधिकार आणि भूमिका', 'आपकी शक्तियाँ और भूमिका'),
      points: [
        T(
          'The Mayor presides over the meetings of the corporation (the general body) and keeps order in the house.',
          'महापौर महानगरपालिकेच्या सर्वसाधारण सभांचे अध्यक्षस्थान भूषवतात आणि सभागृहात शिस्त राखतात.',
          'महापौर नगर निगम की आम सभा की अध्यक्षता करते हैं और सदन में व्यवस्था बनाए रखते हैं।',
        ),
        T(
          'You recognise the leader of the largest party as Leader of the House and the leader of the largest opposition party as Leader of Opposition. Your recognition is final where parties are equal (Sections 19-IA and 19-IAA).',
          'सर्वात मोठ्या पक्षाच्या नेत्याला सभागृह नेता आणि सर्वात मोठ्या विरोधी पक्षाच्या नेत्याला विरोधी पक्षनेता म्हणून तुम्ही मान्यता देता. पक्षांचे संख्याबळ समान असल्यास तुमची मान्यता अंतिम असते (कलम 19-IA व 19-IAA).',
          'सबसे बड़े दल के नेता को सदन नेता और सबसे बड़े विपक्षी दल के नेता को विपक्ष के नेता के रूप में आप मान्यता देते हैं। दलों की संख्या बराबर हो तो आपकी मान्यता अंतिम होती है (धारा 19-IA और 19-IAA)।',
        ),
        T(
          'The Mayor does not hold executive power. The executive power of the corporation is with the Municipal Commissioner, appointed by the State Government (Section 67).',
          'महापौरांकडे कार्यकारी सत्ता नसते. महानगरपालिकेची कार्यकारी सत्ता राज्य शासनाने नेमलेल्या महानगरपालिका आयुक्तांकडे असते (कलम 67).',
          'महापौर के पास कार्यकारी शक्ति नहीं होती। नगर निगम की कार्यकारी शक्ति राज्य सरकार द्वारा नियुक्त नगर आयुक्त के पास होती है (धारा 67)।',
        ),
        T(
          'Emergency action under the Act is taken by the Commissioner, who must report it to the Standing Committee and the corporation (Section 67).',
          'अधिनियमानुसार आपत्कालीन कारवाई आयुक्त करतात आणि त्याचा अहवाल स्थायी समिती व महानगरपालिकेला देतात (कलम 67).',
          'अधिनियम के तहत आपात कार्रवाई आयुक्त करते हैं और उसकी रिपोर्ट स्थायी समिति और नगर निगम को देते हैं (धारा 67)।',
        ),
        T(
          'Your real strength is the house: through its resolutions, and its power to call for any document or report from the Commissioner, you can steer the administration (Section 71).',
          'तुमची खरी ताकद सभागृह आहे. त्याच्या ठरावांतून आणि आयुक्तांकडून कोणतेही कागदपत्र किंवा अहवाल मागवण्याच्या अधिकारातून तुम्ही प्रशासनाला दिशा देऊ शकता (कलम 71).',
          'आपकी असली ताकत सदन है। उसके प्रस्तावों और आयुक्त से कोई भी दस्तावेज़ या रिपोर्ट मँगाने के अधिकार से आप प्रशासन को दिशा दे सकते हैं (धारा 71)।',
        ),
        T(
          'In Mumbai, the Mayor disallows a question that breaks the rules of the Act, and that decision is final (Mumbai Act, Section 66A).',
          'मुंबईत अधिनियमाच्या नियमांविरुद्ध असलेला प्रश्न महापौर नाकारतात आणि तो निर्णय अंतिम असतो (मुंबई अधिनियम, कलम 66A).',
          'मुंबई में अधिनियम के नियमों के विरुद्ध प्रश्न को महापौर अस्वीकार करते हैं और वह निर्णय अंतिम होता है (मुंबई अधिनियम, धारा 66A)।',
        ),
      ],
    },
    {
      heading: T('Running the house', 'सभागृहाचे कामकाज', 'सदन का संचालन'),
      points: [
        T(
          'Call the meetings of the corporation that the Act requires, on time. Failing to call them can cost you the post (Section 19).',
          'अधिनियमानुसार आवश्यक असलेल्या महानगरपालिकेच्या सभा वेळेवर बोलवा. त्या न बोलावल्यास पद जाऊ शकते (कलम 19).',
          'अधिनियम के अनुसार ज़रूरी नगर निगम की बैठकें समय पर बुलाएँ। न बुलाने पर पद जा सकता है (धारा 19)।',
        ),
        T(
          'Meetings follow the rules of business in the Act and its schedule. Conduct them by those rules, not by your own choice (Section 43).',
          'सभा अधिनियम व त्याच्या अनुसूचीतील कामकाज नियमांनुसार चालतात. त्या नियमांनुसारच चालवा, स्वतःच्या मर्जीने नाही (कलम 43).',
          'बैठकें अधिनियम और उसकी अनुसूची के कामकाज नियमों से चलती हैं। उन्हें इन्हीं नियमों से चलाएँ, अपनी मर्ज़ी से नहीं (धारा 43)।',
        ),
        T(
          'Give fair time to every party, including the opposition and first-time councillors.',
          'विरोधी पक्ष आणि पहिल्यांदा निवडून आलेल्या नगरसेवकांसह प्रत्येक पक्षाला बोलण्यासाठी योग्य वेळ द्या.',
          'विपक्ष और पहली बार चुने गए पार्षदों सहित हर दल को बोलने का उचित समय दें।',
        ),
        T(
          'Councillors may ask questions on the administration under the rules (Section 44). See that the Commissioner answers them in the house.',
          'नगरसेवक नियमांनुसार प्रशासनाबद्दल प्रश्न विचारू शकतात (कलम 44). आयुक्त सभागृहात त्यांची उत्तरे देतील याची काळजी घ्या.',
          'पार्षद नियमों के अनुसार प्रशासन पर प्रश्न पूछ सकते हैं (धारा 44)। ध्यान रखें कि आयुक्त सदन में उनके उत्तर दें।',
        ),
      ],
    },
    {
      heading: T('Money, budget and the Standing Committee', 'निधी, अर्थसंकल्प आणि स्थायी समिती', 'धन, बजट और स्थायी समिति'),
      points: [
        T(
          'The Commissioner prepares the estimates. The Standing Committee frames the budget. The general body that you preside over finally adopts it (Sections 95, 96 and 100).',
          'आयुक्त अंदाज तयार करतात. स्थायी समिती अर्थसंकल्प तयार करते. तुम्ही अध्यक्ष असलेली सर्वसाधारण सभा तो अंतिम मंजूर करते (कलम 95, 96 व 100).',
          'आयुक्त अनुमान तैयार करते हैं। स्थायी समिति बजट बनाती है। आपकी अध्यक्षता वाली आम सभा उसे अंतिम मंज़ूरी देती है (धारा 95, 96 और 100)।',
        ),
        T(
          'The Standing Committee is appointed by the corporation from among councillors, in proportion to party strength (Sections 20 and 31A).',
          'स्थायी समितीची नेमणूक महानगरपालिका नगरसेवकांमधून पक्षीय संख्याबळाच्या प्रमाणात करते (कलम 20 व 31A).',
          'स्थायी समिति की नियुक्ति नगर निगम पार्षदों में से दलों की संख्या के अनुपात में करता है (धारा 20 और 31A)।',
        ),
        T(
          'The Standing Committee elects its own chairman every year. The chairman leads the committee that frames the budget and approves large contracts (Sections 21, 73 and 96).',
          'स्थायी समिती दरवर्षी आपला अध्यक्ष (सभापती) निवडते. अर्थसंकल्प तयार करणाऱ्या आणि मोठ्या करारांना मान्यता देणाऱ्या समितीचे नेतृत्व सभापती करतात (कलम 21, 73 व 96).',
          'स्थायी समिति हर वर्ष अपना अध्यक्ष चुनती है। बजट बनाने और बड़े अनुबंधों को मंज़ूरी देने वाली समिति का नेतृत्व अध्यक्ष करते हैं (धारा 21, 73 और 96)।',
        ),
        T(
          'Contracts above the limit notified by the State Government need prior approval of the Standing Committee (Section 73).',
          'राज्य शासनाने अधिसूचित केलेल्या मर्यादेपेक्षा मोठ्या करारांना स्थायी समितीची पूर्वमान्यता लागते (कलम 73).',
          'राज्य सरकार द्वारा अधिसूचित सीमा से बड़े अनुबंधों के लिए स्थायी समिति की पूर्व मंज़ूरी चाहिए (धारा 73)।',
        ),
        T(
          'Any spending needs a budget provision sanctioned by the corporation (Section 72).',
          'कोणत्याही खर्चासाठी महानगरपालिकेने मंजूर केलेली अर्थसंकल्पीय तरतूद आवश्यक असते (कलम 72).',
          'किसी भी खर्च के लिए नगर निगम द्वारा मंज़ूर बजट प्रावधान ज़रूरी है (धारा 72)।',
        ),
      ],
    },
    {
      heading: T('Your duties', 'तुमची कर्तव्ये', 'आपके कर्तव्य'),
      points: [
        T(
          'Act as the head of the whole house, not only of your party.',
          'फक्त तुमच्या पक्षाचे नव्हे तर संपूर्ण सभागृहाचे प्रमुख म्हणून वागा.',
          'केवल अपने दल के नहीं, पूरे सदन के प्रमुख के रूप में व्यवहार करें।',
        ),
        T(
          'See that the budget is taken up and adopted before the financial year begins, so that city works do not stop.',
          'शहरातील कामे थांबू नयेत म्हणून आर्थिक वर्ष सुरू होण्यापूर्वी अर्थसंकल्पावर चर्चा होऊन तो मंजूर होईल याची काळजी घ्या.',
          'शहर के काम न रुकें, इसलिए वित्त वर्ष शुरू होने से पहले बजट पर चर्चा होकर वह मंज़ूर हो, इसका ध्यान रखें।',
        ),
        T(
          'Your duties as a councillor continue: attend meetings, declare interests and do not vote where you have an interest (Section 11).',
          'नगरसेवक म्हणून तुमची कर्तव्ये कायम राहतात: सभांना हजर राहा, हितसंबंध जाहीर करा आणि हितसंबंध असलेल्या विषयावर मतदान करू नका (कलम 11).',
          'पार्षद के रूप में आपके कर्तव्य बने रहते हैं: बैठकों में आएँ, हित बताएँ और जिस विषय में हित हो उस पर मत न दें (धारा 11)।',
        ),
        T(
          'Hand over charge and records to your successor at the end of your term.',
          'कार्यकाळ संपल्यावर कार्यभार आणि नोंदी तुमच्या उत्तराधिकाऱ्याकडे सुपूर्द करा.',
          'कार्यकाल समाप्त होने पर कार्यभार और रिकॉर्ड अपने उत्तराधिकारी को सौंपें।',
        ),
      ],
    },
    {
      heading: T('What can cost you the post', 'पद कशामुळे जाऊ शकते', 'पद किन कारणों से जा सकता है'),
      points: [
        T(
          'The State Government can remove the Mayor or Deputy Mayor who fails to call two meetings in a row that the Act requires, after giving a fair chance to explain. The person cannot be elected to that office again in the same term, but stays a councillor (Section 19).',
          'अधिनियमानुसार आवश्यक असलेल्या लागोपाठच्या दोन सभा न बोलावणाऱ्या महापौर किंवा उपमहापौरांना, खुलासा करण्याची योग्य संधी देऊन, राज्य शासन पदावरून दूर करू शकते. त्याच मुदतीत ती व्यक्ती पुन्हा त्या पदावर निवडली जाऊ शकत नाही, पण नगरसेवक म्हणून कायम राहते (कलम 19).',
          'अधिनियम के अनुसार ज़रूरी लगातार दो बैठकें न बुलाने वाले महापौर या उप महापौर को, सफ़ाई का उचित अवसर देकर, राज्य सरकार पद से हटा सकती है। उसी अवधि में वह व्यक्ति फिर उस पद पर नहीं चुना जा सकता, पर पार्षद बना रहता है (धारा 19)।',
        ),
        T(
          'If found guilty of misconduct or disgraceful conduct as Mayor or Deputy Mayor, after a hearing, the State Government can disqualify the person from being a councillor (Section 10).',
          'महापौर किंवा उपमहापौर म्हणून गैरवर्तन किंवा लज्जास्पद वर्तनासाठी दोषी आढळल्यास, सुनावणी देऊन, राज्य शासन त्या व्यक्तीला नगरसेवक म्हणून अपात्र ठरवू शकते (कलम 10).',
          'महापौर या उप महापौर के रूप में दुराचार या लज्जाजनक आचरण का दोषी पाए जाने पर, सुनवाई देकर, राज्य सरकार उस व्यक्ति को पार्षद के रूप में अयोग्य कर सकती है (धारा 10)।',
        ),
        T(
          'If you lose your seat as a councillor for any reason (illegal construction, contract interest, dues, absence, defection), you lose the post of Mayor too (Sections 10 and 11).',
          'कोणत्याही कारणाने (अनधिकृत बांधकाम, कंत्राटातील हितसंबंध, थकबाकी, गैरहजेरी, पक्षांतर) नगरसेवकपद गेल्यास महापौरपदही जाते (कलम 10 व 11).',
          'किसी भी कारण से (अनधिकृत निर्माण, अनुबंध में हित, बकाया, अनुपस्थिति, दलबदल) पार्षद पद जाने पर महापौर पद भी जाता है (धारा 10 और 11)।',
        ),
        T(
          'On a reserved office, failure to produce the caste validity certificate in time ends the election as Mayor (Section 19(1B)).',
          'आरक्षित पदावर वेळेत जात वैधता प्रमाणपत्र न दिल्यास महापौर म्हणून झालेली निवड रद्द होते (कलम 19(1B)).',
          'आरक्षित पद पर समय पर जाति वैधता प्रमाणपत्र न देने पर महापौर के रूप में चुनाव समाप्त हो जाता है (धारा 19(1B))।',
        ),
      ],
    },
    {
      heading: T('Pay, allowances and facilities', 'मानधन, भत्ते आणि सुविधा', 'मानदेय, भत्ते और सुविधाएँ'),
      points: [
        T(
          'The corporation pays the Mayor a sumptuary allowance of the amount fixed by State Government order (Section 19A).',
          'महानगरपालिका महापौरांना राज्य शासनाच्या आदेशाने ठरलेल्या रकमेचा सत्कार भत्ता देते (कलम 19A).',
          'नगर निगम महापौर को राज्य सरकार के आदेश से तय राशि का सत्कार भत्ता देता है (धारा 19A)।',
        ),
        T(
          'You also get the councillor honorarium fixed with the sanction of the State Government (Section 19A).',
          'राज्य शासनाच्या मंजुरीने ठरलेले नगरसेवक मानधनही तुम्हाला मिळते (कलम 19A).',
          'राज्य सरकार की मंज़ूरी से तय पार्षद मानदेय भी आपको मिलता है (धारा 19A)।',
        ),
        T(
          'Amounts and facilities (office, vehicle, staff) are fixed by Government orders and corporation rules, and change from time to time. Check the current order with the corporation secretary.',
          'रक्कम आणि सुविधा (कार्यालय, वाहन, कर्मचारी) शासन आदेश व महानगरपालिकेच्या नियमांनुसार ठरतात आणि वेळोवेळी बदलतात. सध्याचा आदेश नगरसचिवांकडून तपासा.',
          'राशि और सुविधाएँ (कार्यालय, वाहन, कर्मचारी) सरकारी आदेशों और नगर निगम के नियमों से तय होती हैं और समय समय पर बदलती हैं। वर्तमान आदेश नगर सचिव से देखें।',
        ),
      ],
    },
    {
      heading: T('Mumbai and good practice', 'मुंबई आणि चांगल्या सवयी', 'मुंबई और अच्छी आदतें'),
      points: [
        T(
          'In Mumbai, the Mayor and Deputy Mayor are chosen under Section 37 of the Mumbai Municipal Corporation Act, 1888, in the same way: elected by councillors for two and a half years, reserved by rotation, removable by the State Government for not calling required meetings.',
          'मुंबईत महापौर व उपमहापौरांची निवड मुंबई महानगरपालिका अधिनियम, 1888 च्या कलम 37 नुसार याच पद्धतीने होते: नगरसेवकांकडून अडीच वर्षांसाठी निवड, चक्राकार आरक्षण, आवश्यक सभा न बोलावल्यास राज्य शासनाकडून पदावरून दूर करण्याची तरतूद.',
          'मुंबई में महापौर और उप महापौर का चुनाव मुंबई नगर निगम अधिनियम, 1888 की धारा 37 के अनुसार इसी तरह होता है: पार्षदों द्वारा ढाई वर्ष के लिए चुनाव, बारी बारी से आरक्षण, ज़रूरी बैठकें न बुलाने पर राज्य सरकार द्वारा हटाने का प्रावधान।',
        ),
        T(
          'Keep the dignity of the chair. Decide points of order by the rules and record your reasons.',
          'अध्यक्षपदाची प्रतिष्ठा राखा. हरकतीचे मुद्दे नियमांनुसार निकाली काढा आणि कारणे नोंदवा.',
          'अध्यक्ष पद की गरिमा बनाए रखें। व्यवस्था के प्रश्न नियमों से तय करें और कारण दर्ज करें।',
        ),
        T(
          'Work with the Commissioner through written letters and house resolutions, and keep copies.',
          'आयुक्तांशी लेखी पत्रे आणि सभागृहाच्या ठरावांद्वारे काम करा आणि त्यांच्या प्रती ठेवा.',
          'आयुक्त के साथ लिखित पत्रों और सदन के प्रस्तावों के ज़रिए काम करें और उनकी प्रतियाँ रखें।',
        ),
        T(
          'Use the official vehicle, staff and allowance only for official work.',
          'शासकीय वाहन, कर्मचारी आणि भत्ता फक्त शासकीय कामासाठीच वापरा.',
          'सरकारी वाहन, कर्मचारी और भत्ता केवल सरकारी काम के लिए ही उपयोग करें।',
        ),
      ],
    },
  ],
  sources: [
    { label: 'Maharashtra Municipal Corporations Act, 1949, Government print as modified up to 8 June 2018 (arrangement of sections)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/2025021039910564.pdf' },
    { label: 'CAG Report No. 3 of 2022: implementation of the 74th Amendment in Maharashtra (Mayor: term, election, no executive powers)', url: 'https://cag.gov.in/en/audit-report/details/117101' },
    { label: 'Mah. Act XLIX of 2025: caste validity certificate for reserved Mayor office (Section 19(1B); Mumbai Section 37(2A))', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2026/02/202602251022334960.pdf' },
    { label: 'Mah. Ordinance IX of 2026: twelve months for Mayors elected from 15 January 2026 (Gazette copy)', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2026/Ord9of2026MH.pdf' },
    { label: 'L.A. Bill XXXVIII of 2026 (Maharashtra Municipal Laws (Amendment)), replacing Ordinance IX of 2026; passed by both Houses on 29 June and 7 July 2026', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2026/Bill38of2026MH.pdf' },
    { label: 'Mah. Bill LVIII of 2018: Standing Committee approval of contracts (Section 73)', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2018/Bill%20no%2058%20of%202018%20MH.pdf' },
    { label: 'Constitution (Seventy-fourth Amendment) Act, 1992 (Ministry of Housing and Urban Affairs)', url: 'https://mohua.gov.in/upload/uploadfiles/files/ConsAct74.pdf' },
  ],
  checkedOn: '2026-12-04',
};
