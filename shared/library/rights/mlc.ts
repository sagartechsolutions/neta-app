// Rights and duties of a Member of the Maharashtra Legislative Council (MLC).
// Every number, article, section and rule number here was read on the source listed in `sources` on the checkedOn date.
import { T, type RightsDoc } from '../types';

export const RIGHTS_MLC: RightsDoc = {
  id: 'mlc',
  levels: ['mlc'],
  kind: 'position',
  title: T('Member of the Legislative Council (MLC)', 'विधानपरिषद सदस्य (आमदार)', 'विधान परिषद सदस्य (एमएलसी)'),
  law: T(
    'Constitution of India (Articles 168 to 212, especially 171, 172, 197 to 199), Representation of the People Act 1951, Maharashtra Legislative Council Rules',
    'भारताचे संविधान (अनुच्छेद 168 ते 212, विशेषतः 171, 172, 197 ते 199), लोकप्रतिनिधित्व अधिनियम 1951, महाराष्ट्र विधानपरिषद नियम',
    'भारत का संविधान (अनुच्छेद 168 से 212, विशेषकर 171, 172, 197 से 199), लोक प्रतिनिधित्व अधिनियम 1951, महाराष्ट्र विधान परिषद नियम',
  ),
  sections: [
    {
      heading: T('The post in brief', 'पदाची थोडक्यात माहिती', 'पद की संक्षिप्त जानकारी'),
      points: [
        T(
          'The Maharashtra Legislative Council has 78 members: 30 elected by MLAs, 22 by local bodies, 7 by graduates, 7 by teachers, and 12 nominated by the Governor.',
          'महाराष्ट्र विधानपरिषदेत 78 सदस्य असतात: विधानसभा सदस्यांनी निवडलेले 30, स्थानिक स्वराज्य संस्थांतून 22, पदवीधर मतदारसंघांतून 7, शिक्षक मतदारसंघांतून 7, आणि राज्यपालांनी नामनियुक्त केलेले 12.',
          'महाराष्ट्र विधान परिषद में 78 सदस्य होते हैं: विधायकों द्वारा चुने गए 30, स्थानीय निकायों से 22, स्नातक निर्वाचन क्षेत्रों से 7, शिक्षक निर्वाचन क्षेत्रों से 7, और राज्यपाल द्वारा नामित 12.',
        ),
        T(
          'Elected members are chosen by proportional representation through the single transferable vote. (Article 171)',
          'निवडून येणारे सदस्य एकल संक्रमणीय मताद्वारे प्रमाणशीर प्रतिनिधित्व पद्धतीने निवडले जातात. (अनुच्छेद 171)',
          'निर्वाचित सदस्य एकल संक्रमणीय मत द्वारा आनुपातिक प्रतिनिधित्व पद्धति से चुने जाते हैं. (अनुच्छेद 171)',
        ),
        T(
          'The Governor nominates persons with special knowledge or practical experience in literature, science, art, the co-operative movement and social service. (Article 171)',
          'साहित्य, विज्ञान, कला, सहकार चळवळ आणि समाजसेवा यांचे विशेष ज्ञान किंवा प्रत्यक्ष अनुभव असलेल्या व्यक्तींना राज्यपाल नामनियुक्त करतात. (अनुच्छेद 171)',
          'साहित्य, विज्ञान, कला, सहकारी आंदोलन और समाज सेवा का विशेष ज्ञान या व्यावहारिक अनुभव रखने वाले व्यक्तियों को राज्यपाल नामित करते हैं. (अनुच्छेद 171)',
        ),
        T(
          'To be a member you must be a citizen of India and at least 30 years old. (Article 173)',
          'सदस्य होण्यासाठी आपण भारताचे नागरिक असणे आणि वय किमान 30 वर्षे असणे आवश्यक आहे. (अनुच्छेद 173)',
          'सदस्य बनने के लिए आपका भारत का नागरिक होना और आयु कम से कम 30 वर्ष होना ज़रूरी है. (अनुच्छेद 173)',
        ),
        T(
          'The Council is never dissolved. One-third of its members retire every second year, so each member serves six years. (Article 172)',
          'विधानपरिषद कधीही विसर्जित होत नाही. दर दुसऱ्या वर्षी एक-तृतीयांश सदस्य निवृत्त होतात, त्यामुळे प्रत्येक सदस्याचा कार्यकाल सहा वर्षांचा असतो. (अनुच्छेद 172)',
          'विधान परिषद कभी भंग नहीं होती. हर दूसरे वर्ष एक-तिहाई सदस्य सेवानिवृत्त होते हैं, इसलिए हर सदस्य का कार्यकाल छह वर्ष होता है. (अनुच्छेद 172)',
        ),
        T(
          'Before taking your seat you take the oath or affirmation before the Governor or a person appointed by the Governor. (Article 188)',
          'जागा घेण्यापूर्वी राज्यपाल किंवा त्यांनी नेमलेल्या व्यक्तीसमोर शपथ किंवा प्रतिज्ञा घ्यावी लागते. (अनुच्छेद 188)',
          'स्थान ग्रहण करने से पहले राज्यपाल या उनके द्वारा नियुक्त व्यक्ति के सामने शपथ या प्रतिज्ञान लेना होता है. (अनुच्छेद 188)',
        ),
        T(
          'The Council chooses two of its members as Chairman (सभापती) and Deputy Chairman. The Chairman presides over the Council. (Article 182)',
          'विधानपरिषद आपल्या सदस्यांमधून सभापती आणि उपसभापती निवडते. सभापती विधानपरिषदेचे पीठासीन अधिकारी असतात. (अनुच्छेद 182)',
          'विधान परिषद अपने सदस्यों में से सभापति और उपसभापति चुनती है. सभापति विधान परिषद के पीठासीन अधिकारी होते हैं. (अनुच्छेद 182)',
        ),
        T(
          'No one can be a member of both the Council and the Assembly at the same time. (Article 190)',
          'एकच व्यक्ती एकाच वेळी विधानपरिषद आणि विधानसभा या दोन्हींची सदस्य राहू शकत नाही. (अनुच्छेद 190)',
          'एक ही व्यक्ति एक साथ विधान परिषद और विधानसभा दोनों का सदस्य नहीं रह सकता. (अनुच्छेद 190)',
        ),
      ],
    },
    {
      heading: T('Your rights and privileges', 'आपले अधिकार व विशेषाधिकार', 'आपके अधिकार और विशेषाधिकार'),
      points: [
        T(
          'You have freedom of speech in the Council, within the Constitution and its rules. Nothing you say or any vote you give there can be taken to court. (Article 194)',
          'संविधान व नियमांच्या मर्यादेत विधानपरिषदेत आपल्याला भाषणस्वातंत्र्य आहे. तेथे केलेले भाषण किंवा दिलेले मत यासाठी न्यायालयात कारवाई होऊ शकत नाही. (अनुच्छेद 194)',
          'संविधान और नियमों की सीमा में विधान परिषद में आपको बोलने की स्वतंत्रता है. वहाँ कहे गए शब्द या दिए गए मत के लिए न्यायालय में कार्यवाही नहीं हो सकती. (अनुच्छेद 194)',
        ),
        T(
          'This protection does not cover bribes. In March 2024 the Supreme Court held that a legislator who takes a bribe to speak or vote can be prosecuted (Sita Soren case).',
          'हे संरक्षण लाचखोरीला लागू नाही. मार्च 2024 मध्ये सर्वोच्च न्यायालयाने निकाल दिला की भाषण किंवा मतदानासाठी लाच घेणाऱ्या लोकप्रतिनिधीवर खटला चालू शकतो (सीता सोरेन प्रकरण).',
          'यह संरक्षण रिश्वत पर लागू नहीं होता. मार्च 2024 में सर्वोच्च न्यायालय ने कहा कि बोलने या मत देने के लिए रिश्वत लेने वाले जनप्रतिनिधि पर मुकदमा चल सकता है (सीता सोरेन मामला).',
        ),
        T(
          'Courts cannot question the proceedings of the Council on the ground that the procedure was irregular. (Article 212)',
          'कार्यपद्धतीत अनियमितता झाली या कारणावरून विधानपरिषदेच्या कामकाजाच्या वैधतेला न्यायालयात आव्हान देता येत नाही. (अनुच्छेद 212)',
          'प्रक्रिया में अनियमितता के आधार पर विधान परिषद की कार्यवाही को न्यायालय में चुनौती नहीं दी जा सकती. (अनुच्छेद 212)',
        ),
        T(
          'A member of the Council can be appointed a minister, and every minister may speak in both Houses. (Articles 164 and 177)',
          'विधानपरिषद सदस्याची मंत्री म्हणून नियुक्ती होऊ शकते, आणि प्रत्येक मंत्री दोन्ही सभागृहांत बोलू शकतात. (अनुच्छेद 164 व 177)',
          'विधान परिषद सदस्य को मंत्री नियुक्त किया जा सकता है, और हर मंत्री दोनों सदनों में बोल सकते हैं. (अनुच्छेद 164 और 177)',
        ),
      ],
    },
    {
      heading: T('What the Council can and cannot do', 'विधानपरिषदेचे अधिकार आणि मर्यादा', 'विधान परिषद के अधिकार और सीमाएँ'),
      points: [
        T(
          'A Money Bill (taxes, borrowing, the State\'s funds) cannot be introduced in the Council. (Article 198)',
          'धन विधेयक (कर, कर्ज, राज्याचे निधी) विधानपरिषदेत मांडता येत नाही. (अनुच्छेद 198)',
          'धन विधेयक (कर, उधार, राज्य की निधियाँ) विधान परिषद में पेश नहीं किया जा सकता. (अनुच्छेद 198)',
        ),
        T(
          'When the Assembly sends a Money Bill, the Council must return it within 14 days, with recommendations if it wishes. The Assembly may accept or reject them. If not returned in 14 days, the Bill is deemed passed. (Article 198)',
          'विधानसभेने धन विधेयक पाठवल्यावर विधानपरिषदेने ते 14 दिवसांत, हवे असल्यास शिफारशींसह, परत पाठवले पाहिजे. विधानसभा त्या शिफारशी स्वीकारू किंवा नाकारू शकते. 14 दिवसांत परत न आल्यास विधेयक संमत झाल्याचे मानले जाते. (अनुच्छेद 198)',
          'विधानसभा द्वारा धन विधेयक भेजे जाने पर विधान परिषद को उसे 14 दिन में, चाहे तो सिफारिशों के साथ, लौटाना होता है. विधानसभा उन्हें मान या ठुकरा सकती है. 14 दिन में न लौटे तो विधेयक पारित माना जाता है. (अनुच्छेद 198)',
        ),
        T(
          'Whether a Bill is a Money Bill is decided by the Speaker of the Assembly, and that decision is final. (Article 199)',
          'एखादे विधेयक धन विधेयक आहे की नाही हे विधानसभा अध्यक्ष ठरवतात आणि तो निर्णय अंतिम असतो. (अनुच्छेद 199)',
          'कोई विधेयक धन विधेयक है या नहीं, यह विधानसभा अध्यक्ष तय करते हैं और वह निर्णय अंतिम होता है. (अनुच्छेद 199)',
        ),
        T(
          'For other Bills passed by the Assembly, the Council can reject, amend or hold them. It can delay a Bill for up to 3 months the first time and 1 month the second time; after that the Assembly\'s version is deemed passed. (Article 197)',
          'विधानसभेने संमत केलेली इतर विधेयके विधानपरिषद फेटाळू, सुधारू किंवा रोखू शकते. पहिल्या वेळी 3 महिन्यांपर्यंत आणि दुसऱ्या वेळी 1 महिन्यापर्यंत विलंब होऊ शकतो; त्यानंतर विधानसभेचे विधेयक संमत झाल्याचे मानले जाते. (अनुच्छेद 197)',
          'विधानसभा द्वारा पारित अन्य विधेयकों को विधान परिषद अस्वीकार, संशोधित या रोक सकती है. पहली बार 3 महीने तक और दूसरी बार 1 महीने तक देरी हो सकती है; उसके बाद विधानसभा का विधेयक पारित माना जाता है. (अनुच्छेद 197)',
        ),
        T(
          'Demands for grants are voted only in the Assembly, and the Council of Ministers is responsible to the Assembly, not to the Council. (Articles 164 and 203)',
          'अनुदानाच्या मागण्यांवर मतदान फक्त विधानसभेत होते, आणि मंत्रिपरिषद विधानसभेला जबाबदार असते, विधानपरिषदेला नाही. (अनुच्छेद 164 व 203)',
          'अनुदान माँगों पर मतदान केवल विधानसभा में होता है, और मंत्रिपरिषद विधानसभा के प्रति उत्तरदायी होती है, विधान परिषद के प्रति नहीं. (अनुच्छेद 164 और 203)',
        ),
        T(
          'The Council still debates the budget, Bills and public matters, and questions ministers. Its debate can improve laws and bring issues to light.',
          'तरीही विधानपरिषदेत अर्थसंकल्प, विधेयके आणि सार्वजनिक प्रश्नांवर चर्चा होते आणि मंत्र्यांना प्रश्न विचारले जातात. या चर्चेमुळे कायदे सुधारतात आणि प्रश्न पुढे येतात.',
          'फिर भी विधान परिषद में बजट, विधेयकों और लोक विषयों पर चर्चा होती है और मंत्रियों से प्रश्न पूछे जाते हैं. इस चर्चा से कानून बेहतर होते हैं और मुद्दे सामने आते हैं.',
        ),
      ],
    },
    {
      heading: T('In the Council: the tools you have', 'विधानपरिषदेत: आपल्या हातातील साधने', 'विधान परिषद में: आपके पास के साधन'),
      points: [
        T(
          'Questions to ministers: a starred question gets an oral answer and you may ask follow-up questions. An unstarred question gets a written answer.',
          'मंत्र्यांना प्रश्न: तारांकित प्रश्नाला तोंडी उत्तर मिळते आणि पुरवणी प्रश्न विचारता येतात. अतारांकित प्रश्नाला लेखी उत्तर मिळते.',
          'मंत्रियों से प्रश्न: तारांकित प्रश्न का मौखिक उत्तर मिलता है और अनुपूरक प्रश्न पूछे जा सकते हैं. अतारांकित प्रश्न का लिखित उत्तर मिलता है.',
        ),
        T(
          'Calling attention notice on an urgent public matter, answered by the minister (Rule 101), and special mention (विशेष उल्लेख) (Rule 101-A).',
          'तातडीच्या सार्वजनिक प्रश्नावर लक्षवेधी सूचना, ज्याला मंत्री उत्तर देतात (नियम 101), आणि विशेष उल्लेख (नियम 101-अ).',
          'तात्कालिक लोक विषय पर ध्यानाकर्षण (लक्षवेधी) सूचना, जिसका मंत्री उत्तर देते हैं (नियम 101), और विशेष उल्लेख (नियम 101-क).',
        ),
        T(
          'Notice on a matter of public importance on which the minister makes a statement (सूचना निवेदन) (Rule 93).',
          'सार्वजनिक महत्त्वाच्या विषयावरील सूचना, ज्यावर मंत्री निवेदन करतात (नियम 93).',
          'लोक महत्व के विषय पर सूचना, जिस पर मंत्री वक्तव्य देते हैं (नियम 93).',
        ),
        T(
          'Half-an-hour discussion (Rule 92) and short-duration discussion (Rule 97).',
          'अर्धा-तास चर्चा (नियम 92) आणि अल्पकालीन चर्चा (नियम 97).',
          'आधे घंटे की चर्चा (नियम 92) और अल्पकालिक चर्चा (नियम 97).',
        ),
        T(
          'Motion on public matters, on which the minister replies (Rule 260).',
          'सार्वजनिक प्रश्नांवरील प्रस्ताव, ज्यावर मंत्री उत्तर देतात (नियम 260).',
          'लोक विषयों पर प्रस्ताव, जिस पर मंत्री उत्तर देते हैं (नियम 260).',
        ),
        T(
          'Private members\' business: on the days set for it you can bring your own Bill (not a Money Bill) or a non-official resolution (अशासकीय ठराव). (Rule 102)',
          'अशासकीय कामकाज: त्यासाठी ठरलेल्या दिवशी आपण स्वतःचे अशासकीय विधेयक (धन विधेयक वगळून) किंवा अशासकीय ठराव मांडू शकता. (नियम 102)',
          'गैर-सरकारी कार्य: उसके लिए तय दिनों पर आप अपना अशासकीय विधेयक (धन विधेयक छोड़कर) या अशासकीय संकल्प रख सकते हैं. (नियम 102)',
        ),
        T(
          'Every notice goes to the Legislature Secretariat in the set form and time. The Chairman decides whether it is admitted.',
          'प्रत्येक सूचना विहित नमुन्यात व वेळेत विधानमंडळ सचिवालयाकडे द्यावी. ती स्वीकारायची की नाही हे सभापती ठरवतात.',
          'हर सूचना तय प्रारूप और समय में विधानमंडल सचिवालय को दें. उसे स्वीकार करना है या नहीं, यह सभापति तय करते हैं.',
        ),
      ],
    },
    {
      heading: T('Money and works', 'निधी व कामे', 'निधि और काम'),
      points: [
        T(
          'MLCs are covered by the MLA Local Development Programme (आमदार स्थानिक विकास कार्यक्रम). The yearly amount per member is ₹ 5 crore from 2022-23. For an MLC it is worked out for the part of the year in which you are a member.',
          'विधानपरिषद सदस्यांनाही आमदार स्थानिक विकास कार्यक्रम लागू आहे. 2022-23 पासून प्रति सदस्य वार्षिक रक्कम ₹ 5 कोटी आहे. विधानपरिषद सदस्यासाठी ती आर्थिक वर्षातील सदस्यत्वाच्या कालावधीनुसार ठरते.',
          'विधान परिषद सदस्यों पर भी विधायक स्थानीय विकास कार्यक्रम लागू है. 2022-23 से प्रति सदस्य वार्षिक राशि ₹ 5 करोड़ है. विधान परिषद सदस्य के लिए यह वित्तीय वर्ष में सदस्यता की अवधि के अनुसार तय होती है.',
        ),
        T(
          'Where you can recommend works: MLCs elected by MLAs or nominated by the Governor can recommend anywhere in the State. MLCs from local body, graduates\' or teachers\' constituencies can recommend within their constituency area.',
          'कामे कोठे सुचवता येतात: विधानसभा सदस्यांनी निवडलेले किंवा राज्यपालनियुक्त सदस्य संपूर्ण राज्यात कामे सुचवू शकतात. स्थानिक स्वराज्य संस्था, पदवीधर किंवा शिक्षक मतदारसंघातील सदस्य आपल्या मतदारसंघाच्या क्षेत्रात कामे सुचवू शकतात.',
          'काम कहाँ सुझा सकते हैं: विधायकों द्वारा चुने गए या राज्यपाल द्वारा नामित सदस्य पूरे राज्य में काम सुझा सकते हैं. स्थानीय निकाय, स्नातक या शिक्षक निर्वाचन क्षेत्र के सदस्य अपने निर्वाचन क्षेत्र के भीतर काम सुझा सकते हैं.',
        ),
        T(
          'You must declare one nodal district, through which your fund is handled.',
          'आपल्याला एक नोडल जिल्हा घोषित करावा लागतो, ज्यामार्फत आपल्या निधीचे काम चालते.',
          'आपको एक नोडल जिला घोषित करना होता है, जिसके माध्यम से आपकी निधि का काम चलता है.',
        ),
        T(
          'Send recommendations yourself, on your letterhead in the set form, to the District Collector, in the first 3 months of the financial year. The Collector gives administrative approval.',
          'शिफारस आपण स्वतः, लेटरहेडवर विहित नमुन्यात, आर्थिक वर्षाच्या पहिल्या 3 महिन्यांत जिल्हाधिकाऱ्यांना पाठवावी. जिल्हाधिकारी प्रशासकीय मान्यता देतात.',
          'सिफारिश आप स्वयं, लेटरहेड पर तय प्रारूप में, वित्तीय वर्ष के पहले 3 महीनों में जिलाधिकारी को भेजें. जिलाधिकारी प्रशासनिक स्वीकृति देते हैं.',
        ),
        T(
          'Members of the State Legislature who live in or are elected from a district are special invitees of its District Planning Committee, chaired by the minister in charge of the district. (Section 3, District Planning Committees Act 1998)',
          'जिल्ह्यात राहणारे किंवा जिल्ह्यातून निवडून आलेले राज्य विधानमंडळ सदस्य त्या जिल्हा नियोजन समितीचे विशेष निमंत्रित असतात. समितीचे अध्यक्ष पालकमंत्री असतात. (कलम 3, जिल्हा नियोजन समिती अधिनियम 1998)',
          'जिले में रहने वाले या जिले से चुने गए राज्य विधानमंडल सदस्य उस जिला योजना समिति के विशेष आमंत्रित होते हैं. समिति के अध्यक्ष पालक मंत्री होते हैं. (धारा 3, जिला योजना समिति अधिनियम 1998)',
        ),
        T(
          'Government offices must register your letters and give a final reply within 2 months, as for MLAs and MPs. (GAD circular, 20 November 2025)',
          'आमदार, खासदारांप्रमाणेच आपल्या पत्रांची नोंद ठेवून शासकीय कार्यालयांनी 2 महिन्यांत अंतिम उत्तर द्यावे. (सामान्य प्रशासन विभाग परिपत्रक, 20 नोव्हेंबर 2025)',
          'विधायकों और सांसदों की तरह आपके पत्रों का रजिस्टर रखकर सरकारी कार्यालयों को 2 महीने में अंतिम उत्तर देना होता है. (सामान्य प्रशासन विभाग परिपत्र, 20 नवंबर 2025)',
        ),
      ],
    },
    {
      heading: T('Duties, and what can cost you the seat', 'कर्तव्ये आणि सदस्यत्व कशामुळे जाऊ शकते', 'कर्तव्य और सदस्यता किन कारणों से जा सकती है'),
      points: [
        T(
          'Candidates file an affidavit in Form 26 with the nomination paper, showing criminal cases, assets, liabilities and education. (Rule 4A, Conduct of Elections Rules 1961)',
          'उमेदवार नामनिर्देशनपत्रासोबत नमुना 26 मधील शपथपत्र देतात, ज्यात फौजदारी प्रकरणे, मालमत्ता, देणी आणि शिक्षण यांची माहिती असते. (नियम 4अ, निवडणूक संचालन नियम 1961)',
          'उम्मीदवार नामांकन पत्र के साथ प्रपत्र 26 में शपथपत्र देते हैं, जिसमें आपराधिक मामले, संपत्ति, देनदारियाँ और शिक्षा की जानकारी होती है. (नियम 4क, निर्वाचनों का संचालन नियम 1961)',
        ),
        T(
          'Staying away from all sittings for 60 days without the leave of the Council: the Council may declare your seat vacant. Apply to the Chairman for leave. (Article 190)',
          'विधानपरिषदेच्या परवानगीशिवाय 60 दिवस सर्व बैठकींना गैरहजर राहिल्यास विधानपरिषद आपली जागा रिक्त घोषित करू शकते. गैरहजर राहण्याच्या परवानगीसाठी सभापतींकडे अर्ज करा. (अनुच्छेद 190)',
          'विधान परिषद की अनुमति के बिना 60 दिन तक सभी बैठकों से अनुपस्थित रहने पर विधान परिषद आपका स्थान रिक्त घोषित कर सकती है. अनुपस्थिति की अनुमति के लिए सभापति को आवेदन दें. (अनुच्छेद 190)',
        ),
        T(
          'An office of profit under the Government (unless exempted by state law), unsound mind declared by a court, undischarged insolvency, or loss of citizenship disqualifies you. (Article 191)',
          'शासनाखालील लाभाचे पद (राज्याच्या कायद्याने सूट नसल्यास), न्यायालयाने मनोविकल घोषित करणे, अमुक्त दिवाळखोरी किंवा नागरिकत्व नसणे यामुळे अपात्रता येते. (अनुच्छेद 191)',
          'सरकार के अधीन लाभ का पद (राज्य के कानून से छूट न हो तो), न्यायालय द्वारा विकृतचित्त घोषित होना, अनुन्मोचित दिवालियापन या नागरिकता न होना अयोग्यता का कारण है. (अनुच्छेद 191)',
        ),
        T(
          'Defection under the Tenth Schedule also disqualifies you. See the separate note on anti-defection. (Article 191)',
          'दहाव्या अनुसूचीनुसार पक्षांतर केल्यासही अपात्रता येते. पक्षांतरबंदीविषयीची स्वतंत्र माहिती पाहा. (अनुच्छेद 191)',
          'दसवीं अनुसूची के अनुसार दल-बदल पर भी अयोग्यता आती है. दल-बदल पर अलग जानकारी देखें. (अनुच्छेद 191)',
        ),
        T(
          'Conviction for listed offences, or any conviction with imprisonment of 2 years or more, disqualifies you; so does a running government contract for goods or works. (Sections 8 and 9A, RP Act 1951)',
          'नमूद गुन्ह्यांतील दोषसिद्धी, किंवा 2 वर्षे किंवा अधिक कारावासाची कोणतीही दोषसिद्धी, तसेच शासनासोबत माल पुरवठा किंवा कामांचा चालू करार यामुळे अपात्रता येते. (कलम 8 व 9अ, लोकप्रतिनिधित्व अधिनियम 1951)',
          'सूचीबद्ध अपराधों में दोषसिद्धि, या 2 वर्ष या अधिक कारावास की कोई भी दोषसिद्धि, तथा सरकार के साथ माल या काम का चालू अनुबंध अयोग्यता का कारण है. (धारा 8 और 9क, लोक प्रतिनिधित्व अधिनियम 1951)',
        ),
        T(
          'Disqualification questions under Article 191(1) are decided by the Governor on the opinion of the Election Commission. You may resign by a letter in your own hand to the Chairman. (Articles 190 and 192)',
          'अनुच्छेद 191(1) अंतर्गत अपात्रतेचा प्रश्न राज्यपाल निवडणूक आयोगाच्या मतानुसार ठरवतात. आपण स्वहस्ते लिहिलेल्या पत्राने सभापतींकडे राजीनामा देऊ शकता. (अनुच्छेद 190 व 192)',
          'अनुच्छेद 191(1) के तहत अयोग्यता का प्रश्न राज्यपाल निर्वाचन आयोग की राय के अनुसार तय करते हैं. आप अपने हाथ से लिखे पत्र द्वारा सभापति को त्यागपत्र दे सकते हैं. (अनुच्छेद 190 और 192)',
        ),
      ],
    },
    {
      heading: T('Pay, allowances and pension', 'वेतन, भत्ते व निवृत्तिवेतन', 'वेतन, भत्ते और पेंशन'),
      points: [
        T(
          'MLCs get the same salary and allowances as MLAs under the Maharashtra Legislature Members\' Salaries and Allowances Act 1956: salary equal to the minimum basic pay and dearness allowance of a Principal Secretary. (Section 3)',
          'महाराष्ट्र विधानमंडळ सदस्यांचे वेतन व भत्ते अधिनियम 1956 नुसार विधानपरिषद सदस्यांना विधानसभा सदस्यांइतकेच वेतन व भत्ते मिळतात: प्रधान सचिवांच्या किमान मूळ वेतन व महागाई भत्त्याइतके वेतन. (कलम 3)',
          'महाराष्ट्र विधानमंडल सदस्य वेतन और भत्ते अधिनियम 1956 के तहत विधान परिषद सदस्यों को विधायकों जितना ही वेतन और भत्ते मिलते हैं: प्रधान सचिव के न्यूनतम मूल वेतन और महंगाई भत्ते के बराबर वेतन. (धारा 3)',
        ),
        T(
          'Daily and travel allowance for sittings and committees, housing, medical facilities and a personal assistant come under the same Act. (Sections 4, 5 and 6)',
          'बैठका व समित्यांसाठी दैनिक व प्रवास भत्ता, निवास, वैद्यकीय सुविधा आणि स्वीय सहायक याच अधिनियमानुसार मिळतात. (कलम 4, 5 व 6)',
          'बैठकों और समितियों के लिए दैनिक और यात्रा भत्ता, आवास, चिकित्सा सुविधा और निजी सहायक इसी अधिनियम के तहत मिलते हैं. (धारा 4, 5 और 6)',
        ),
        T(
          'If you become a minister, the Chairman or the Leader of the Opposition, you do not draw a member\'s salary under this Act. You are paid for that office instead. (Section 7)',
          'आपण मंत्री, सभापती किंवा विरोधी पक्षनेते झाल्यास या अधिनियमानुसार सदस्याचे वेतन मिळत नाही. त्याऐवजी त्या पदाचे वेतन मिळते. (कलम 7)',
          'आप मंत्री, सभापति या विपक्ष के नेता बनें तो इस अधिनियम के तहत सदस्य का वेतन नहीं मिलता. उसके बदले उस पद का वेतन मिलता है. (धारा 7)',
        ),
        T(
          'Pension and family pension come under the Maharashtra Legislature Members\' Pension Act 1976. For current amounts, ask the Legislature Secretariat. (Sections 3 and 4A)',
          'निवृत्तिवेतन व कुटुंब निवृत्तिवेतन महाराष्ट्र विधानमंडळ सदस्य निवृत्तिवेतन अधिनियम 1976 नुसार मिळते. चालू रकमेसाठी विधानमंडळ सचिवालयाकडे विचारणा करा. (कलम 3 व 4अ)',
          'पेंशन और पारिवारिक पेंशन महाराष्ट्र विधानमंडल सदस्य पेंशन अधिनियम 1976 के तहत मिलती है. वर्तमान राशि के लिए विधानमंडल सचिवालय से पूछें. (धारा 3 और 4क)',
        ),
      ],
    },
    {
      heading: T('Good practice', 'चांगली कार्यपद्धती', 'अच्छी कार्यपद्धति'),
      points: [
        T(
          'Never accept money or gifts for a question, a speech or a vote.',
          'प्रश्न, भाषण किंवा मतदानासाठी कधीही पैसे किंवा भेटवस्तू स्वीकारू नका.',
          'प्रश्न, भाषण या मत के लिए कभी पैसा या उपहार स्वीकार न करें.',
        ),
        T(
          'Before accepting any paid post, check the list of exempted offices in the Maharashtra Legislature Members (Removal of Disqualifications) Act 1956.',
          'कोणतेही मानधन असलेले पद स्वीकारण्यापूर्वी महाराष्ट्र विधानमंडळ सदस्य (अनर्हता निवारण) अधिनियम 1956 मधील सूट असलेल्या पदांची यादी तपासा.',
          'कोई भी मानदेय वाला पद स्वीकार करने से पहले महाराष्ट्र विधानमंडल सदस्य (अयोग्यता निवारण) अधिनियम 1956 की छूट वाले पदों की सूची जाँचें.',
        ),
        T(
          'If your area covers many districts, keep a list of works by district and follow up with each Collector\'s office.',
          'आपले क्षेत्र अनेक जिल्ह्यांत पसरलेले असल्यास कामांची जिल्हानिहाय यादी ठेवा आणि प्रत्येक जिल्हाधिकारी कार्यालयाकडे पाठपुरावा करा.',
          'आपका क्षेत्र कई जिलों में फैला हो तो कामों की जिलेवार सूची रखें और हर जिलाधिकारी कार्यालय से अनुवर्ती कार्रवाई करें.',
        ),
        T(
          'Keep copies of every letter and recommendation, and note the date by which a reply is due.',
          'प्रत्येक पत्र व शिफारशीची प्रत ठेवा आणि उत्तर कोणत्या दिनांकापर्यंत अपेक्षित आहे याची नोंद ठेवा.',
          'हर पत्र और सिफारिश की प्रति रखें और उत्तर किस तारीख तक अपेक्षित है, इसका नोट रखें.',
        ),
      ],
    },
  ],
  sources: [
    { label: 'Ministry of Statistics (MoSPI): composition of State Legislative Councils, Maharashtra 78 seats', url: 'https://mospi.gov.in/sites/default/files/reports_and_publication/cso_research_and_publication_unit/COSIOIESIOTSDVOL-2/Pages%20from%20electoral-13.4.pdf' },
    { label: 'Constitution of India, Part VI (Articles 164, 171, 172, 173, 177, 182, 188, 191, 194, 197, 198, 199, 203, 212), constitutionofindia.net', url: 'https://www.constitutionofindia.net/parts/part-vi/' },
    { label: 'Constitution of India, Article 190 (vacation of seats, resignation, 60 days absence)', url: 'https://www.constitutionofindia.net/articles/article-190-vacation-of-seats/' },
    { label: 'Constitution of India, Article 192 (Governor decides disqualification on Election Commission opinion)', url: 'https://www.constitutionofindia.net/articles/article-192-decision-on-questions-as-to-disqualifications-of-members/' },
    { label: 'Maharashtra Legislative Council order of the day, monsoon session 2025, day 10 (Rules 92, 93, 97, 101, 101-A, 260)', url: 'https://mls.org.in/PDF2025/monsoon/OOD/10-COUNCIL.pdf' },
    { label: 'Maharashtra Legislative Council order of the day, winter session 2025, day 12 (Rules 93, 97, 101, 101-A, 260)', url: 'https://mls.org.in/PDF2025/winter/OOD/12-COUNCIL.pdf' },
    { label: 'Maharashtra Legislative Council list of business, budget session 2023 (non-official resolutions, Rule 102)', url: 'https://mls.org.in/PDF2023/BUDGET/karyavali-council.pdf' },
    { label: 'PRS Legislative Research: how MLCs are elected (six-year term, single transferable vote)', url: 'https://prsindia.org/articles-by-prs-team/how-are-mlcs-elected-the-intricate-voting-system-explained' },
    { label: 'Supreme Court of India: Sita Soren v. Union of India, judgment of 4 March 2024', url: 'https://api.sci.gov.in/supremecourt/2014/10177/10177_2014_1_1501_51211_Judgement_04-Mar-2024.pdf' },
    { label: 'Supreme Court Observer: summary of the Sita Soren judgment (bribery not protected by privilege)', url: 'https://www.scobserver.in/reports/mla-bribery-judgement-sita-soren-v-union-of-india/' },
    { label: 'Representation of the People Act 1951 (India Code)', url: 'https://www.indiacode.nic.in/bitstream/123456789/2096/1/Rp1951.pdf' },
    { label: 'Form 26 affidavit (Rule 4A), Chief Electoral Officer Puducherry', url: 'https://ceopuducherry.py.gov.in/admin/forms/form_26_english.pdf' },
    { label: 'Planning Department, Maharashtra: Performance Budget 2025-26 (fund of ₹ 5 crore from 2022-23; MLC share based on term in the year)', url: 'https://cdnbbsr.s3waas.gov.in/s323af4b45f1e166141a790d1a3126e77a/uploads/2025/07/202507111953695856.pdf' },
    { label: 'Planning Department GR dated 12 July 2016: MLA Local Development Programme guidelines (clauses 2.3, 2.4)', url: 'https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/Marathi/201607051539392716.pdf' },
    { label: 'Maharashtra District Planning Committees (Constitution and Functions) Act 1998 (India Code)', url: 'https://www.indiacode.nic.in/bitstream/123456789/19817/1/the_maharashtra_district_planning_committees_%28constitution_and_functions%29_act%2c_1998..pdf' },
    { label: 'GAD corrigendum dated 28 April 2026 to the circular of 20 November 2025 on courtesy to legislators', url: 'https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/Marathi/202604281126359307.pdf' },
    { label: 'Maharashtra Legislature Members\' Salaries and Allowances Act 1956 (Law and Judiciary Department)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/20250206610242539.pdf' },
    { label: 'Maharashtra Legislature Members\' Pension Act 1976 (Law and Judiciary Department)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/20250210850328593.pdf' },
    { label: 'Maharashtra Legislature Members (Removal of Disqualifications) Act 1956 (Law and Judiciary Department)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/20250210399986596.pdf' },
  ],
  checkedOn: '2026-12-04',
};
