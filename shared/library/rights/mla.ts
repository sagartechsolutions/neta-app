// Rights and duties of a Member of the Maharashtra Legislative Assembly (MLA).
// Every number, article, section and rule number here was read on the source listed in `sources` on the checkedOn date.
import { T, type RightsDoc } from '../types';

export const RIGHTS_MLA: RightsDoc = {
  id: 'mla',
  levels: ['mla'],
  kind: 'position',
  title: T('Member of the Legislative Assembly (MLA)', 'विधानसभा सदस्य (आमदार)', 'विधानसभा सदस्य (विधायक)'),
  law: T(
    'Constitution of India (Articles 168 to 212), Representation of the People Act 1951, Maharashtra Legislative Assembly Rules',
    'भारताचे संविधान (अनुच्छेद 168 ते 212), लोकप्रतिनिधित्व अधिनियम 1951, महाराष्ट्र विधानसभा नियम',
    'भारत का संविधान (अनुच्छेद 168 से 212), लोक प्रतिनिधित्व अधिनियम 1951, महाराष्ट्र विधानसभा नियम',
  ),
  sections: [
    {
      heading: T('The post in brief', 'पदाची थोडक्यात माहिती', 'पद की संक्षिप्त जानकारी'),
      points: [
        T(
          'The Maharashtra Legislative Assembly has 288 members. Each is elected directly by the voters of one constituency.',
          'महाराष्ट्र विधानसभेत 288 सदस्य असतात. प्रत्येक सदस्य एका मतदारसंघातील मतदारांकडून थेट निवडला जातो.',
          'महाराष्ट्र विधानसभा में 288 सदस्य होते हैं. हर सदस्य एक निर्वाचन क्षेत्र के मतदाताओं द्वारा सीधे चुना जाता है.',
        ),
        T(
          'To be a member you must be a citizen of India and at least 25 years old. (Article 173)',
          'सदस्य होण्यासाठी आपण भारताचे नागरिक असणे आणि वय किमान 25 वर्षे असणे आवश्यक आहे. (अनुच्छेद 173)',
          'सदस्य बनने के लिए आपका भारत का नागरिक होना और आयु कम से कम 25 वर्ष होना ज़रूरी है. (अनुच्छेद 173)',
        ),
        T(
          'The Assembly lasts five years from the date fixed for its first meeting, unless it is dissolved earlier. (Article 172)',
          'विधानसभा आधी विसर्जित झाली नाही तर तिचा कार्यकाल पहिल्या बैठकीसाठी ठरलेल्या दिनांकापासून पाच वर्षे असतो. (अनुच्छेद 172)',
          'विधानसभा पहले भंग न हो तो उसका कार्यकाल पहली बैठक के लिए तय तारीख से पाँच वर्ष होता है. (अनुच्छेद 172)',
        ),
        T(
          'Before taking your seat you must take the oath or affirmation before the Governor or a person appointed by the Governor. (Article 188)',
          'सभागृहात जागा घेण्यापूर्वी राज्यपाल किंवा त्यांनी नेमलेल्या व्यक्तीसमोर शपथ किंवा प्रतिज्ञा घ्यावी लागते. (अनुच्छेद 188)',
          'सदन में स्थान ग्रहण करने से पहले राज्यपाल या उनके द्वारा नियुक्त व्यक्ति के सामने शपथ या प्रतिज्ञान लेना होता है. (अनुच्छेद 188)',
        ),
        T(
          'Sitting or voting before the oath, or when not qualified, carries a penalty of ₹ 500 for each day. (Article 193)',
          'शपथ घेण्यापूर्वी किंवा पात्र नसताना सभागृहात बसल्यास किंवा मतदान केल्यास प्रत्येक दिवसासाठी ₹ 500 दंड भरावा लागतो. (अनुच्छेद 193)',
          'शपथ से पहले या योग्य न होते हुए सदन में बैठने या मत देने पर हर दिन के लिए ₹ 500 का दंड वसूला जाता है. (अनुच्छेद 193)',
        ),
        T(
          'No one can be a member of both the Assembly and the Legislative Council at the same time. (Article 190)',
          'एकच व्यक्ती एकाच वेळी विधानसभा आणि विधानपरिषद या दोन्ही सभागृहांची सदस्य राहू शकत नाही. (अनुच्छेद 190)',
          'एक ही व्यक्ति एक साथ विधानसभा और विधान परिषद दोनों का सदस्य नहीं रह सकता. (अनुच्छेद 190)',
        ),
        T(
          'You may resign by a letter in your own hand to the Speaker. The Speaker will not accept it if satisfied that it is not voluntary or genuine. (Article 190)',
          'आपण स्वहस्ते लिहिलेल्या पत्राने अध्यक्षांकडे राजीनामा देऊ शकता. राजीनामा स्वेच्छेने किंवा खरा नाही असे वाटल्यास अध्यक्ष तो स्वीकारत नाहीत. (अनुच्छेद 190)',
          'आप अपने हाथ से लिखे पत्र द्वारा अध्यक्ष को त्यागपत्र दे सकते हैं. त्यागपत्र स्वेच्छा से या वास्तविक नहीं लगे तो अध्यक्ष उसे स्वीकार नहीं करते. (अनुच्छेद 190)',
        ),
      ],
    },
    {
      heading: T('Your rights and privileges', 'आपले अधिकार व विशेषाधिकार', 'आपके अधिकार और विशेषाधिकार'),
      points: [
        T(
          'You have freedom of speech in the House, within the Constitution and the rules of the House. (Article 194)',
          'संविधान आणि सभागृहाच्या नियमांच्या मर्यादेत आपल्याला सभागृहात भाषणस्वातंत्र्य आहे. (अनुच्छेद 194)',
          'संविधान और सदन के नियमों की सीमा में आपको सदन में बोलने की स्वतंत्रता है. (अनुच्छेद 194)',
        ),
        T(
          'No court case can be brought against you for anything you say or any vote you give in the House or its committees. (Article 194)',
          'सभागृहात किंवा त्याच्या समितीत आपण केलेले भाषण किंवा दिलेले मत यासाठी आपल्यावर कोणत्याही न्यायालयात कारवाई होऊ शकत नाही. (अनुच्छेद 194)',
          'सदन या उसकी समिति में आपके कहे गए किसी शब्द या दिए गए मत के लिए आप पर किसी न्यायालय में कार्यवाही नहीं हो सकती. (अनुच्छेद 194)',
        ),
        T(
          'This protection does not cover bribes. In March 2024 a seven-judge bench of the Supreme Court held that a member who takes a bribe to speak or vote can be prosecuted (Sita Soren case).',
          'हे संरक्षण लाचखोरीला लागू नाही. मार्च 2024 मध्ये सर्वोच्च न्यायालयाच्या सात न्यायमूर्तींच्या खंडपीठाने निकाल दिला की भाषण किंवा मतदानासाठी लाच घेणाऱ्या सदस्यावर खटला चालू शकतो (सीता सोरेन प्रकरण).',
          'यह संरक्षण रिश्वत पर लागू नहीं होता. मार्च 2024 में सर्वोच्च न्यायालय की सात न्यायाधीशों की पीठ ने कहा कि बोलने या मत देने के लिए रिश्वत लेने वाले सदस्य पर मुकदमा चल सकता है (सीता सोरेन मामला).',
        ),
        T(
          'Courts cannot question the proceedings of the House on the ground that the procedure was irregular. (Article 212)',
          'कार्यपद्धतीत अनियमितता झाली या कारणावरून सभागृहाच्या कामकाजाच्या वैधतेला न्यायालयात आव्हान देता येत नाही. (अनुच्छेद 212)',
          'प्रक्रिया में अनियमितता के आधार पर सदन की कार्यवाही की वैधता को न्यायालय में चुनौती नहीं दी जा सकती. (अनुच्छेद 212)',
        ),
        T(
          'Complaints of breach of privilege or contempt of the House are examined by the Privileges Committee of the Assembly, which reports to the House.',
          'विशेषाधिकारभंग किंवा सभागृहाचा अवमान याबाबतच्या तक्रारी विधानसभेच्या विशेषाधिकार समितीकडे तपासणीसाठी जातात आणि समिती सभागृहाला अहवाल देते.',
          'विशेषाधिकार हनन या सदन की अवमानना की शिकायतें विधानसभा की विशेषाधिकार समिति के पास जाँच के लिए जाती हैं, और समिति सदन को प्रतिवेदन देती है.',
        ),
        T(
          'You may speak and vote on every Bill, motion and budget demand that comes before the Assembly.',
          'विधानसभेसमोर येणाऱ्या प्रत्येक विधेयक, प्रस्ताव आणि अर्थसंकल्पीय मागणीवर आपण बोलू शकता आणि मत देऊ शकता.',
          'विधानसभा के सामने आने वाले हर विधेयक, प्रस्ताव और बजट माँग पर आप बोल सकते हैं और मत दे सकते हैं.',
        ),
      ],
    },
    {
      heading: T('In the House: the tools you have', 'सभागृहात: आपल्या हातातील साधने', 'सदन में: आपके पास के साधन'),
      points: [
        T(
          'Questions: a starred question gets an oral answer from the minister and you may ask follow-up questions. An unstarred question gets a written answer.',
          'प्रश्न: तारांकित प्रश्नाला मंत्री तोंडी उत्तर देतात आणि आपण पुरवणी प्रश्न विचारू शकता. अतारांकित प्रश्नाला लेखी उत्तर मिळते.',
          'प्रश्न: तारांकित प्रश्न का मंत्री मौखिक उत्तर देते हैं और आप अनुपूरक प्रश्न पूछ सकते हैं. अतारांकित प्रश्न का लिखित उत्तर मिलता है.',
        ),
        T(
          'Calling attention notice: draws a minister\'s attention to an urgent matter of public importance, and the minister makes a statement in the House. (Rule 105)',
          'लक्षवेधी सूचना: तातडीच्या सार्वजनिक महत्त्वाच्या प्रश्नाकडे मंत्र्यांचे लक्ष वेधले जाते आणि मंत्री सभागृहात निवेदन करतात. (नियम 105)',
          'ध्यानाकर्षण सूचना (लक्षवेधी): तात्कालिक लोक महत्व के विषय पर मंत्री का ध्यान खींचा जाता है और मंत्री सदन में वक्तव्य देते हैं. (नियम 105)',
        ),
        T(
          'Adjournment motion: asks the House to set aside its business to discuss a definite and urgent matter. It is taken up only if the Speaker admits it. (Rule 97)',
          'स्थगन प्रस्ताव: एखाद्या निश्चित व तातडीच्या प्रश्नावर चर्चेसाठी सभागृहाचे नियमित कामकाज बाजूला ठेवण्याची मागणी. अध्यक्षांनी स्वीकारला तरच तो चर्चेला येतो. (नियम 97)',
          'स्थगन प्रस्ताव: किसी निश्चित और तात्कालिक विषय पर चर्चा के लिए सदन का नियमित काम रोकने की माँग. अध्यक्ष स्वीकार करें तभी चर्चा होती है. (नियम 97)',
        ),
        T(
          'Discussions: a short-duration discussion (Rule 101), a motion on a public matter answered by the minister (Rule 293), and the last-week motion at the end of a session (Rule 292).',
          'चर्चा: अल्पकालीन चर्चा (नियम 101), सार्वजनिक प्रश्नावरील प्रस्ताव ज्याला मंत्री उत्तर देतात (नियम 293), आणि अधिवेशनाच्या शेवटी अंतिम आठवडा प्रस्ताव (नियम 292).',
          'चर्चा: अल्पकालिक चर्चा (नियम 101), लोक विषय पर प्रस्ताव जिसका मंत्री उत्तर देते हैं (नियम 293), और सत्र के अंत में अंतिम सप्ताह प्रस्ताव (नियम 292).',
        ),
        T(
          'Point of propriety: with the Speaker\'s permission you can raise a matter of propriety in the House.',
          'औचित्याचा मुद्दा: अध्यक्षांच्या परवानगीने आपण सभागृहात औचित्याचा मुद्दा उपस्थित करू शकता.',
          'औचित्य का मुद्दा: अध्यक्ष की अनुमति से आप सदन में औचित्य का मुद्दा उठा सकते हैं.',
        ),
        T(
          'Private members\' business: as a member who is not a minister you can bring your own Bill (अशासकीय विधेयक) or resolution (अशासकीय ठराव) on the days set for it.',
          'अशासकीय कामकाज: मंत्री नसलेले सदस्य म्हणून आपण त्यासाठी ठरलेल्या दिवशी स्वतःचे अशासकीय विधेयक किंवा अशासकीय ठराव मांडू शकता.',
          'गैर-सरकारी कार्य: मंत्री न होने पर आप उसके लिए तय दिनों पर अपना अशासकीय (गैर-सरकारी) विधेयक या संकल्प रख सकते हैं.',
        ),
        T(
          'Budget: the Assembly may agree to a demand for grant, refuse it, or reduce it. A cut motion (कपात सूचना) is the way to propose a reduction. (Article 203)',
          'अर्थसंकल्प: विधानसभा अनुदानाची मागणी मान्य करू शकते, नाकारू शकते किंवा कमी करू शकते. रक्कम कमी करण्यासाठी कपात सूचना दिली जाते. (अनुच्छेद 203)',
          'बजट: विधानसभा अनुदान माँग को स्वीकार, अस्वीकार या कम कर सकती है. राशि कम करने के लिए कटौती प्रस्ताव दिया जाता है. (अनुच्छेद 203)',
        ),
        T(
          'Every notice goes to the Legislature Secretariat in the set form and within the time fixed in the rules. The Speaker decides whether it is admitted.',
          'प्रत्येक सूचना विहित नमुन्यात आणि नियमांत ठरलेल्या वेळेत विधानमंडळ सचिवालयाकडे द्यावी लागते. ती स्वीकारायची की नाही हे अध्यक्ष ठरवतात.',
          'हर सूचना तय प्रारूप में और नियमों में तय समय के भीतर विधानमंडल सचिवालय को देनी होती है. उसे स्वीकार करना है या नहीं, यह अध्यक्ष तय करते हैं.',
        ),
      ],
    },
    {
      heading: T('Money and works: the MLA fund', 'निधी व कामे: आमदार निधी', 'निधि और काम: विधायक निधि'),
      points: [
        T(
          'Under the MLA Local Development Programme you can recommend works worth up to ₹ 5 crore a year. This amount applies from 2022-23.',
          'आमदार स्थानिक विकास कार्यक्रमातून आपण दरवर्षी ₹ 5 कोटीपर्यंतची कामे सुचवू शकता. ही रक्कम 2022-23 पासून लागू आहे.',
          'विधायक स्थानीय विकास कार्यक्रम से आप हर साल ₹ 5 करोड़ तक के काम सुझा सकते हैं. यह राशि 2022-23 से लागू है.',
        ),
        T(
          'You send the recommendation yourself, on your letterhead and in the set form, to the District Collector. A recommendation sent through someone else is not accepted.',
          'शिफारस आपण स्वतः, आपल्या लेटरहेडवर आणि विहित नमुन्यात जिल्हाधिकाऱ्यांना पाठवावी. इतरांमार्फत आलेली शिफारस स्वीकारली जात नाही.',
          'सिफारिश आप स्वयं, अपने लेटरहेड पर और तय प्रारूप में जिलाधिकारी को भेजें. किसी और के माध्यम से आई सिफारिश स्वीकार नहीं होती.',
        ),
        T(
          'Recommend all the works for the year in the first 3 months of the financial year.',
          'वर्षभराची सर्व कामे आर्थिक वर्षाच्या पहिल्या 3 महिन्यांत सुचवावीत.',
          'पूरे साल के सभी काम वित्तीय वर्ष के पहले 3 महीनों में सुझाएँ.',
        ),
        T(
          'The District Collector gives administrative approval within your yearly amount. The guidelines ask for a decision within 45 days of getting the proposal.',
          'आपल्या वार्षिक मर्यादेत जिल्हाधिकारी प्रशासकीय मान्यता देतात. प्रस्ताव मिळाल्यापासून 45 दिवसांत निर्णय घ्यावा, असे मार्गदर्शक सूचनांत म्हटले आहे.',
          'आपकी वार्षिक सीमा में जिलाधिकारी प्रशासनिक स्वीकृति देते हैं. मार्गदर्शक सूचनाओं के अनुसार प्रस्ताव मिलने के 45 दिन में निर्णय होना चाहिए.',
        ),
        T(
          'You recommend; you do not sanction or pay. The estimate, technical sanction and payment are done by the officers and the implementing agency.',
          'आपण फक्त शिफारस करता; मंजुरी किंवा देयक आपण देत नाही. अंदाजपत्रक, तांत्रिक मान्यता आणि देयक अधिकारी व कार्यान्वयन यंत्रणा करतात.',
          'आप केवल सिफारिश करते हैं; स्वीकृति या भुगतान आप नहीं करते. प्राक्कलन, तकनीकी स्वीकृति और भुगतान अधिकारी और कार्यान्वयन एजेंसी करते हैं.',
        ),
      ],
    },
    {
      heading: T('In the district and with officers', 'जिल्ह्यात आणि अधिकाऱ्यांशी', 'जिले में और अधिकारियों के साथ'),
      points: [
        T(
          'MPs and MLAs who live in or are elected from the district are special invitees of the District Planning Committee. The State Government also names two members of the State Legislature or Parliament from the district as full members. (Section 3, District Planning Committees Act 1998)',
          'जिल्ह्यात राहणारे किंवा जिल्ह्यातून निवडून आलेले खासदार व आमदार जिल्हा नियोजन समितीचे विशेष निमंत्रित असतात. याशिवाय राज्य शासन जिल्ह्यातील विधानमंडळ किंवा संसदेच्या दोन सदस्यांना समितीचे सदस्य म्हणून नामनिर्देशित करते. (कलम 3, जिल्हा नियोजन समिती अधिनियम 1998)',
          'जिले में रहने वाले या जिले से चुने गए सांसद और विधायक जिला योजना समिति के विशेष आमंत्रित होते हैं. इसके अलावा राज्य सरकार जिले के विधानमंडल या संसद के दो सदस्यों को समिति के सदस्य के रूप में नामित करती है. (धारा 3, जिला योजना समिति अधिनियम 1998)',
        ),
        T(
          'The District Planning Committee is chaired by the minister in charge of the district (guardian minister). It shapes the District Annual Plan, so raise your area\'s works there.',
          'जिल्हा नियोजन समितीचे अध्यक्ष जिल्ह्याचे पालकमंत्री असतात. जिल्हा वार्षिक योजना या समितीत ठरते, म्हणून आपल्या भागातील कामे तेथे मांडा.',
          'जिला योजना समिति के अध्यक्ष जिले के पालक मंत्री होते हैं. जिला वार्षिक योजना इसी समिति में तय होती है, इसलिए अपने क्षेत्र के काम वहाँ रखें.',
        ),
        T(
          'Every government office must keep a separate register of letters from MLAs, MLCs and MPs and give a final reply within 2 months. If that is not possible, the matter goes to the head of department and you are told in writing. (GAD circular, 20 November 2025)',
          'प्रत्येक शासकीय कार्यालयाने आमदार, खासदारांच्या पत्रांची स्वतंत्र नोंदवही ठेवून 2 महिन्यांत अंतिम उत्तर द्यावे. ते शक्य नसल्यास प्रकरण विभागप्रमुखांकडे जाते आणि आपल्याला लेखी कळवले जाते. (सामान्य प्रशासन विभाग परिपत्रक, 20 नोव्हेंबर 2025)',
          'हर सरकारी कार्यालय विधायकों और सांसदों के पत्रों का अलग रजिस्टर रखे और 2 महीने में अंतिम उत्तर दे. संभव न हो तो मामला विभाग प्रमुख के पास जाता है और आपको लिखित में बताया जाता है. (सामान्य प्रशासन विभाग परिपत्र, 20 नवंबर 2025)',
        ),
        T(
          'Office heads keep 2 hours on the first and third Thursday of each month to meet people\'s representatives and citizens. In urgent cases you can meet them at other times.',
          'कार्यालय प्रमुख दर महिन्याच्या पहिल्या व तिसऱ्या गुरुवारी 2 तास लोकप्रतिनिधी व नागरिकांच्या भेटीसाठी राखून ठेवतात. तातडीच्या कामासाठी इतर वेळीही भेटता येते.',
          'कार्यालय प्रमुख हर महीने के पहले और तीसरे गुरुवार को 2 घंटे जनप्रतिनिधियों और नागरिकों से मिलने के लिए रखते हैं. तात्कालिक काम के लिए अन्य समय भी मिल सकते हैं.',
        ),
        T(
          'You must be invited to important government functions in your area, with your name printed correctly and seating as per the order of precedence.',
          'आपल्या भागातील महत्त्वाच्या शासकीय कार्यक्रमांना आपल्याला निमंत्रण, नावाची अचूक छपाई आणि राजशिष्टाचारानुसार बैठक व्यवस्था मिळाली पाहिजे.',
          'आपके क्षेत्र के महत्वपूर्ण सरकारी कार्यक्रमों में आपको निमंत्रण, नाम की सही छपाई और शिष्टाचार क्रम के अनुसार बैठने की व्यवस्था मिलनी चाहिए.',
        ),
        T(
          'Information you need for public work should be given free of cost, except where the Right to Information Act restricts it.',
          'लोककल्याणाच्या कामासाठी लागणारी माहिती आपल्याला विनामूल्य दिली जावी. मात्र माहितीचा अधिकार अधिनियमानुसार जी माहिती देता येत नाही, ती यात येत नाही.',
          'जनहित के काम के लिए आवश्यक जानकारी आपको निःशुल्क दी जानी चाहिए, सिवाय उसके जिस पर सूचना का अधिकार अधिनियम रोक लगाता है.',
        ),
        T(
          'Since a corrigendum of 28 April 2026, officers need not stand to greet a member who is convicted, who comes as a party to an inquiry or hearing, or who comes for election work. Then the member is treated like any citizen.',
          '28 एप्रिल 2026 च्या शुद्धिपत्रकानुसार, दोषसिद्ध सदस्य, चौकशी किंवा सुनावणीत पक्षकार म्हणून आलेला सदस्य, किंवा निवडणुकीच्या कामासाठी आलेला सदस्य यांना उभे राहून अभिवादन करणे अधिकाऱ्यांना आवश्यक नाही. अशा वेळी सर्वसामान्य नागरिकाप्रमाणे वागणूक दिली जाते.',
          '28 अप्रैल 2026 के शुद्धिपत्र के अनुसार दोषसिद्ध सदस्य, जाँच या सुनवाई में पक्षकार के रूप में आए सदस्य, या चुनाव कार्य के लिए आए सदस्य का खड़े होकर अभिवादन करना अधिकारियों के लिए ज़रूरी नहीं है. ऐसे समय आम नागरिक जैसा व्यवहार होता है.',
        ),
      ],
    },
    {
      heading: T('Your duties, with time limits', 'आपली कर्तव्ये आणि मुदती', 'आपके कर्तव्य और समय-सीमा'),
      points: [
        T(
          'At nomination, every candidate files an affidavit in Form 26 with the nomination paper. It shows criminal cases, assets and liabilities of self, spouse and dependants, and education. (Rule 4A, Conduct of Elections Rules 1961)',
          'नामनिर्देशनपत्रासोबत प्रत्येक उमेदवार नमुना 26 मधील शपथपत्र देतो. त्यात फौजदारी प्रकरणे, स्वतः, पती/पत्नी व अवलंबितांची मालमत्ता व देणी आणि शिक्षण यांची माहिती असते. (नियम 4अ, निवडणूक संचालन नियम 1961)',
          'नामांकन पत्र के साथ हर उम्मीदवार प्रपत्र 26 में शपथपत्र देता है. इसमें आपराधिक मामले, स्वयं, पति/पत्नी और आश्रितों की संपत्ति व देनदारियाँ और शिक्षा की जानकारी होती है. (नियम 4क, निर्वाचनों का संचालन नियम 1961)',
        ),
        T(
          'Keep a separate and correct account of election expenses from the date of nomination to the date of the result. In Maharashtra an Assembly candidate may spend at most ₹ 40 lakh. (Section 77, RP Act 1951, and Rule 90, Conduct of Elections Rules 1961)',
          'नामनिर्देशनाच्या दिनांकापासून निकालाच्या दिनांकापर्यंतच्या निवडणूक खर्चाचा स्वतंत्र व अचूक हिशेब ठेवावा. महाराष्ट्रात विधानसभा उमेदवाराला जास्तीत जास्त ₹ 40 लाख खर्च करता येतात. (कलम 77, लोकप्रतिनिधित्व अधिनियम 1951, आणि नियम 90, निवडणूक संचालन नियम 1961)',
          'नामांकन की तारीख से परिणाम की तारीख तक चुनाव खर्च का अलग और सही लेखा रखें. महाराष्ट्र में विधानसभा उम्मीदवार अधिकतम ₹ 40 लाख खर्च कर सकते हैं. (धारा 77, लोक प्रतिनिधित्व अधिनियम 1951, और नियम 90, निर्वाचनों का संचालन नियम 1961)',
        ),
        T(
          'Lodge a true copy of that account with the District Election Officer within 30 days of the result. (Section 78, RP Act 1951)',
          'या हिशेबाची खरी प्रत निकालानंतर 30 दिवसांच्या आत जिल्हा निवडणूक अधिकाऱ्यांकडे सादर करावी. (कलम 78, लोकप्रतिनिधित्व अधिनियम 1951)',
          'इस लेखे की सच्ची प्रति परिणाम के 30 दिन के भीतर जिला निर्वाचन अधिकारी के पास जमा करें. (धारा 78, लोक प्रतिनिधित्व अधिनियम 1951)',
        ),
        T(
          'Attend the sittings. If you cannot attend for a long time, apply to the Speaker for the leave of the House.',
          'सभागृहाच्या बैठकींना उपस्थित राहा. दीर्घकाळ येता येणार नसेल तर गैरहजर राहण्याच्या परवानगीसाठी अध्यक्षांकडे अर्ज करा.',
          'सदन की बैठकों में उपस्थित रहें. लंबे समय तक न आ सकें तो सदन की अनुमति के लिए अध्यक्ष को आवेदन दें.',
        ),
        T(
          'Follow the rules of the House and the rulings of the Speaker during sittings.',
          'बैठकीदरम्यान सभागृहाचे नियम आणि अध्यक्षांचे निर्णय पाळावेत.',
          'बैठक के दौरान सदन के नियम और अध्यक्ष के निर्णयों का पालन करें.',
        ),
      ],
    },
    {
      heading: T('What can cost you the seat', 'सदस्यत्व कशामुळे जाऊ शकते', 'सदस्यता किन कारणों से जा सकती है'),
      points: [
        T(
          'Holding an office of profit under the Government of India or a State Government, unless a state law exempts that office. Being a minister is not an office of profit. (Article 191)',
          'भारत सरकार किंवा राज्य शासनाखाली लाभाचे पद धारण करणे, राज्याच्या कायद्याने त्या पदाला सूट दिली नसेल तर. मंत्रिपद हे लाभाचे पद मानले जात नाही. (अनुच्छेद 191)',
          'भारत सरकार या राज्य सरकार के अधीन लाभ का पद धारण करना, यदि राज्य के कानून ने उस पद को छूट नहीं दी हो. मंत्री पद लाभ का पद नहीं माना जाता. (अनुच्छेद 191)',
        ),
        T(
          'Being declared of unsound mind by a court, being an undischarged insolvent, or not being a citizen of India. (Article 191)',
          'न्यायालयाने मनोविकल घोषित करणे, अमुक्त दिवाळखोर असणे, किंवा भारताचे नागरिक नसणे. (अनुच्छेद 191)',
          'न्यायालय द्वारा विकृतचित्त घोषित होना, अनुन्मोचित दिवालिया होना, या भारत का नागरिक न होना. (अनुच्छेद 191)',
        ),
        T(
          'Defection under the Tenth Schedule (anti-defection law). See the separate note on anti-defection. (Article 191)',
          'दहाव्या अनुसूचीनुसार पक्षांतर (पक्षांतरबंदी कायदा). पक्षांतरबंदीविषयीची स्वतंत्र माहिती पाहा. (अनुच्छेद 191)',
          'दसवीं अनुसूची के अनुसार दल-बदल (दल-बदल विरोधी कानून). दल-बदल पर अलग जानकारी देखें. (अनुच्छेद 191)',
        ),
        T(
          'Conviction for certain listed offences, or any conviction with imprisonment of 2 years or more, disqualifies you. With imprisonment, it runs from the date of conviction until 6 years after release. (Section 8, RP Act 1951)',
          'अधिनियमात नमूद काही गुन्ह्यांत दोषसिद्धी, किंवा 2 वर्षे किंवा अधिक कारावासाची कोणतीही दोषसिद्धी झाल्यास अपात्रता येते. कारावास झाल्यास ती दोषसिद्धीच्या दिनांकापासून सुटकेनंतर 6 वर्षे पूर्ण होईपर्यंत राहते. (कलम 8, लोकप्रतिनिधित्व अधिनियम 1951)',
          'अधिनियम में सूचीबद्ध कुछ अपराधों में दोषसिद्धि, या 2 वर्ष या अधिक कारावास की किसी भी दोषसिद्धि पर अयोग्यता आती है. कारावास होने पर यह दोषसिद्धि की तारीख से रिहाई के बाद 6 वर्ष पूरे होने तक रहती है. (धारा 8, लोक प्रतिनिधित्व अधिनियम 1951)',
        ),
        T(
          'Having a running contract with the Government for supply of goods or for execution of works. (Section 9A, RP Act 1951)',
          'शासनासोबत माल पुरवठा किंवा कामे करण्याचा करार चालू असणे. (कलम 9अ, लोकप्रतिनिधित्व अधिनियम 1951)',
          'सरकार के साथ माल की आपूर्ति या काम करने का अनुबंध चालू होना. (धारा 9क, लोक प्रतिनिधित्व अधिनियम 1951)',
        ),
        T(
          'Not lodging the election expense account in time and in the right way, without good reason: the Election Commission can disqualify you for 3 years. (Section 10A, RP Act 1951)',
          'योग्य कारणाशिवाय निवडणूक खर्चाचा हिशेब वेळेत व योग्य पद्धतीने सादर न करणे: निवडणूक आयोग 3 वर्षांसाठी अपात्र ठरवू शकतो. (कलम 10अ, लोकप्रतिनिधित्व अधिनियम 1951)',
          'बिना उचित कारण चुनाव खर्च का लेखा समय पर और सही तरीके से जमा न करना: निर्वाचन आयोग 3 वर्ष के लिए अयोग्य घोषित कर सकता है. (धारा 10क, लोक प्रतिनिधित्व अधिनियम 1951)',
        ),
        T(
          'Staying away from all sittings for 60 days without the leave of the House: the House may declare your seat vacant. (Article 190)',
          'सभागृहाच्या परवानगीशिवाय 60 दिवस सर्व बैठकींना गैरहजर राहिल्यास सभागृह आपली जागा रिक्त घोषित करू शकते. (अनुच्छेद 190)',
          'सदन की अनुमति के बिना 60 दिन तक सभी बैठकों से अनुपस्थित रहने पर सदन आपका स्थान रिक्त घोषित कर सकता है. (अनुच्छेद 190)',
        ),
        T(
          'Questions on disqualification under Article 191(1) are decided by the Governor, who must act on the opinion of the Election Commission. (Article 192)',
          'अनुच्छेद 191(1) अंतर्गत अपात्रतेचा प्रश्न राज्यपाल ठरवतात आणि त्यासाठी निवडणूक आयोगाच्या मतानुसार कार्यवाही करतात. (अनुच्छेद 192)',
          'अनुच्छेद 191(1) के तहत अयोग्यता का प्रश्न राज्यपाल तय करते हैं, और इसके लिए निर्वाचन आयोग की राय के अनुसार कार्य करते हैं. (अनुच्छेद 192)',
        ),
      ],
    },
    {
      heading: T('Pay, allowances and pension', 'वेतन, भत्ते व निवृत्तिवेतन', 'वेतन, भत्ते और पेंशन'),
      points: [
        T(
          'Members\' salaries and allowances are fixed by the State Legislature by law. (Article 195)',
          'सदस्यांचे वेतन व भत्ते राज्य विधानमंडळ कायद्याने ठरवते. (अनुच्छेद 195)',
          'सदस्यों का वेतन और भत्ते राज्य विधानमंडल कानून द्वारा तय करता है. (अनुच्छेद 195)',
        ),
        T(
          'Your salary equals the minimum basic pay and dearness allowance of a Principal Secretary to the Government of Maharashtra, as revised from time to time. (Section 3, Maharashtra Legislature Members\' Salaries and Allowances Act 1956)',
          'आपले वेतन महाराष्ट्र शासनाच्या प्रधान सचिवांच्या किमान मूळ वेतन व महागाई भत्त्याइतके असते, आणि ते वेळोवेळी सुधारते. (कलम 3, महाराष्ट्र विधानमंडळ सदस्यांचे वेतन व भत्ते अधिनियम 1956)',
          'आपका वेतन महाराष्ट्र सरकार के प्रधान सचिव के न्यूनतम मूल वेतन और महंगाई भत्ते के बराबर होता है, और समय-समय पर संशोधित होता है. (धारा 3, महाराष्ट्र विधानमंडल सदस्य वेतन और भत्ते अधिनियम 1956)',
        ),
        T(
          'The same Act gives daily allowance and travel allowance for sessions and committee meetings, and housing, medical facilities and a personal assistant. (Sections 4, 5 and 6)',
          'याच अधिनियमानुसार अधिवेशन व समिती बैठकींसाठी दैनिक भत्ता व प्रवास भत्ता, तसेच निवास, वैद्यकीय सुविधा आणि स्वीय सहायक मिळतात. (कलम 4, 5 व 6)',
          'इसी अधिनियम के अनुसार सत्र और समिति बैठकों के लिए दैनिक भत्ता और यात्रा भत्ता, तथा आवास, चिकित्सा सुविधा और निजी सहायक मिलते हैं. (धारा 4, 5 और 6)',
        ),
        T(
          'Ministers, the Speaker, the Leader of the Opposition and some other office holders do not draw a member\'s salary under this Act. They are paid for that office instead. (Section 7)',
          'मंत्री, अध्यक्ष, विरोधी पक्षनेते आणि काही इतर पदाधिकारी या अधिनियमानुसार सदस्याचे वेतन घेत नाहीत. त्यांना त्या पदाचे वेतन मिळते. (कलम 7)',
          'मंत्री, अध्यक्ष, विपक्ष के नेता और कुछ अन्य पदाधिकारी इस अधिनियम के तहत सदस्य का वेतन नहीं लेते. उन्हें उस पद का वेतन मिलता है. (धारा 7)',
        ),
        T(
          'Every person who has taken the oath as a member gets a monthly pension under the Maharashtra Legislature Members\' Pension Act 1976, with more for longer service and a family pension after death. (Sections 3 and 4A)',
          'सदस्य म्हणून शपथ घेतलेल्या प्रत्येक व्यक्तीला महाराष्ट्र विधानमंडळ सदस्य निवृत्तिवेतन अधिनियम 1976 नुसार मासिक निवृत्तिवेतन मिळते. जास्त कालावधीसाठी जास्त रक्कम आणि मृत्यूनंतर कुटुंब निवृत्तिवेतनाची तरतूद आहे. (कलम 3 व 4अ)',
          'सदस्य के रूप में शपथ लेने वाले हर व्यक्ति को महाराष्ट्र विधानमंडल सदस्य पेंशन अधिनियम 1976 के अनुसार मासिक पेंशन मिलती है. अधिक अवधि पर अधिक राशि और मृत्यु के बाद पारिवारिक पेंशन का प्रावधान है. (धारा 3 और 4क)',
        ),
        T(
          'The pension is held back while you hold certain posts, such as member of another legislature or a salaried government job. (Section 4)',
          'दुसऱ्या विधिमंडळाचे सदस्यत्व किंवा शासनातील पगारी नोकरी अशी काही पदे धारण करत असताना निवृत्तिवेतन स्थगित राहते. (कलम 4)',
          'किसी अन्य विधानमंडल की सदस्यता या सरकार में वेतन वाली नौकरी जैसे कुछ पद धारण करते समय पेंशन रोकी रहती है. (धारा 4)',
        ),
        T(
          'Amounts are changed by amendments from time to time. For current figures, ask the accounts branch of the Maharashtra Legislature Secretariat.',
          'रकमा सुधारणांद्वारे वेळोवेळी बदलतात. चालू आकडेवारीसाठी महाराष्ट्र विधानमंडळ सचिवालयाच्या लेखा शाखेकडे विचारणा करावी.',
          'राशियाँ संशोधनों द्वारा समय-समय पर बदलती हैं. वर्तमान आँकड़ों के लिए महाराष्ट्र विधानमंडल सचिवालय की लेखा शाखा से पूछें.',
        ),
      ],
    },
    {
      heading: T('Good practice', 'चांगली कार्यपद्धती', 'अच्छी कार्यपद्धति'),
      points: [
        T(
          'Never accept money or gifts for asking a question, speaking or voting. It is a crime and the privilege of the House does not protect it.',
          'प्रश्न विचारणे, भाषण करणे किंवा मतदान करणे यासाठी कधीही पैसे किंवा भेटवस्तू स्वीकारू नका. तो गुन्हा आहे आणि सभागृहाचा विशेषाधिकार त्याला संरक्षण देत नाही.',
          'प्रश्न पूछने, बोलने या मत देने के लिए कभी पैसा या उपहार स्वीकार न करें. यह अपराध है और सदन का विशेषाधिकार इसे संरक्षण नहीं देता.',
        ),
        T(
          'Before you accept any paid post, check whether it is in the list of exempted offices in the Maharashtra Legislature Members (Removal of Disqualifications) Act 1956.',
          'कोणतेही मानधन किंवा वेतन असलेले पद स्वीकारण्यापूर्वी ते महाराष्ट्र विधानमंडळ सदस्य (अनर्हता निवारण) अधिनियम 1956 मधील सूट असलेल्या पदांच्या यादीत आहे का, हे तपासा.',
          'कोई भी मानदेय या वेतन वाला पद स्वीकार करने से पहले जाँचें कि वह महाराष्ट्र विधानमंडल सदस्य (अयोग्यता निवारण) अधिनियम 1956 की छूट वाले पदों की सूची में है या नहीं.',
        ),
        T(
          'Do not take any government contract in your own name while you are a member.',
          'सदस्य असताना स्वतःच्या नावाने कोणतेही शासकीय कंत्राट घेऊ नका.',
          'सदस्य रहते हुए अपने नाम से कोई सरकारी ठेका न लें.',
        ),
        T(
          'Keep a register and copies of every letter, recommendation and reply. It helps you follow up after the 2-month reply period.',
          'प्रत्येक पत्र, शिफारस आणि उत्तर यांची नोंदवही व प्रती ठेवा. 2 महिन्यांच्या उत्तर मुदतीनंतर पाठपुरावा करण्यास त्याचा उपयोग होतो.',
          'हर पत्र, सिफारिश और उत्तर का रजिस्टर और प्रतियाँ रखें. 2 महीने की उत्तर अवधि के बाद अनुवर्ती कार्रवाई में यह काम आता है.',
        ),
        T(
          'Keep bills and vouchers of election spending from the first day, so that the account can be filed on time.',
          'निवडणूक खर्चाची बिले व पावत्या पहिल्या दिवसापासून जपून ठेवा, म्हणजे हिशेब वेळेत सादर करता येईल.',
          'चुनाव खर्च के बिल और रसीदें पहले दिन से संभालकर रखें, ताकि लेखा समय पर जमा हो सके.',
        ),
      ],
    },
  ],
  sources: [
    { label: 'Election Commission of India: Maharashtra Assembly general election 2024 results (288 seats)', url: 'https://results.eci.gov.in/ResultAcGenNov2024/partywiseresult-S13.htm' },
    { label: 'Constitution of India, Part VI (Articles 172, 173, 190, 191, 193, 194, 195, 203, 212), constitutionofindia.net', url: 'https://www.constitutionofindia.net/parts/part-vi/' },
    { label: 'Lok Bhavan Haryana: constitutional provisions on the Governor (Articles 164, 188, 192)', url: 'https://lokbhavan.haryana.gov.in/?p=7421' },
    { label: 'Maharashtra Legislative Assembly order of the day, 9 July 2026 (Rules 97, 101, 105, 292, 293)', url: 'https://mls.org.in/PDF2026/monsoon/OOD/09-ASSEMBLY.pdf' },
    { label: 'Maharashtra Legislative Assembly order of the day, 18 July 2025 (Privileges Committee, points of propriety)', url: 'https://mls.org.in/PDF2025/monsoon/OOD/18-ASSEMBLY.pdf' },
    { label: 'Supreme Court of India: Sita Soren v. Union of India, judgment of 4 March 2024', url: 'https://api.sci.gov.in/supremecourt/2014/10177/10177_2014_1_1501_51211_Judgement_04-Mar-2024.pdf' },
    { label: 'Representation of the People Act 1951 (India Code)', url: 'https://www.indiacode.nic.in/bitstream/123456789/2096/1/Rp1951.pdf' },
    { label: 'Chief Electoral Officer Delhi: election expenditure monitoring (Sections 77, 78, 10A)', url: 'https://ceodelhi.gov.in/PDFFolders/TrgMaterial/Expenditure_Monitoring.pdf' },
    { label: 'Election Commission of India: Atlas 2024, candidate expenditure limits (Maharashtra Assembly ₹ 40 lakh)', url: 'https://www.eci.gov.in/EBooks/atlas-2024/files/basic-html/page129.html' },
    { label: 'Form 26 affidavit (Rule 4A), Chief Electoral Officer Puducherry', url: 'https://ceopuducherry.py.gov.in/admin/forms/form_26_english.pdf' },
    { label: 'Planning Department, Maharashtra: Performance Budget 2025-26 (MLA fund ₹ 5 crore from 2022-23)', url: 'https://cdnbbsr.s3waas.gov.in/s323af4b45f1e166141a790d1a3126e77a/uploads/2025/07/202507111953695856.pdf' },
    { label: 'Planning Department GR dated 12 July 2016: MLA Local Development Programme guidelines', url: 'https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/Marathi/201607051539392716.pdf' },
    { label: 'Maharashtra District Planning Committees (Constitution and Functions) Act 1998 (India Code)', url: 'https://www.indiacode.nic.in/bitstream/123456789/19817/1/the_maharashtra_district_planning_committees_%28constitution_and_functions%29_act%2c_1998..pdf' },
    { label: 'Business Standard: Maharashtra circular of 20 November 2025 on courtesy to MLAs and MPs (2-month reply, register, Thursday meetings)', url: 'https://www.business-standard.com/india-news/maha-orders-officials-to-stand-when-mlas-or-mps-visits-be-more-courteous-125112000980_1.html' },
    { label: 'ThePrint: same circular of November 2025 (second report)', url: 'https://theprint.in/india/maharashtra-govt-orders-all-departments-to-give-mlas-mps-utmost-respect-courtesy/2789123' },
    { label: 'GAD corrigendum dated 28 April 2026 to the circular of 20 November 2025 on courtesy to legislators', url: 'https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/Marathi/202604281126359307.pdf' },
    { label: 'Maharashtra Legislature Members\' Salaries and Allowances Act 1956 (Law and Judiciary Department)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/20250206610242539.pdf' },
    { label: 'Maharashtra Legislature Members\' Pension Act 1976 (Law and Judiciary Department)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/20250210850328593.pdf' },
    { label: 'Maharashtra Legislature Members (Removal of Disqualifications) Act 1956 (Law and Judiciary Department)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/20250210399986596.pdf' },
  ],
  checkedOn: '2026-12-04',
};
