// Rights and duties of a Member of Parliament (Lok Sabha or Rajya Sabha), as they matter to an MP from Maharashtra.
// Every number, article, section and rule number here was read on the source listed in `sources` on the checkedOn date.
import { T, type RightsDoc } from '../types';

export const RIGHTS_MP: RightsDoc = {
  id: 'mp',
  levels: ['mp'],
  kind: 'position',
  title: T('Member of Parliament (MP): Lok Sabha and Rajya Sabha', 'संसद सदस्य (खासदार): लोकसभा व राज्यसभा', 'संसद सदस्य (सांसद): लोकसभा और राज्यसभा'),
  law: T(
    'Constitution of India (Articles 79 to 122), Representation of the People Act 1951, Rules of Procedure of the Lok Sabha and of the Rajya Sabha, MPLADS Guidelines',
    'भारताचे संविधान (अनुच्छेद 79 ते 122), लोकप्रतिनिधित्व अधिनियम 1951, लोकसभा व राज्यसभा कार्यपद्धती नियम, खासदार स्थानिक क्षेत्र विकास योजना मार्गदर्शक सूचना',
    'भारत का संविधान (अनुच्छेद 79 से 122), लोक प्रतिनिधित्व अधिनियम 1951, लोकसभा और राज्यसभा की प्रक्रिया नियमावली, सांसद स्थानीय क्षेत्र विकास योजना दिशानिर्देश',
  ),
  sections: [
    {
      heading: T('The post in brief', 'पदाची थोडक्यात माहिती', 'पद की संक्षिप्त जानकारी'),
      points: [
        T(
          'Maharashtra elects 48 members of the Lok Sabha. Each is elected directly by the voters of one parliamentary constituency.',
          'महाराष्ट्रातून लोकसभेचे 48 सदस्य निवडले जातात. प्रत्येक सदस्य एका लोकसभा मतदारसंघातील मतदारांकडून थेट निवडला जातो.',
          'महाराष्ट्र से लोकसभा के 48 सदस्य चुने जाते हैं. हर सदस्य एक संसदीय निर्वाचन क्षेत्र के मतदाताओं द्वारा सीधे चुना जाता है.',
        ),
        T(
          'Maharashtra has 19 seats in the Rajya Sabha. These members are elected by the elected MLAs of the State, by proportional representation through the single transferable vote. The President also nominates 12 members.',
          'राज्यसभेत महाराष्ट्राच्या 19 जागा आहेत. हे सदस्य राज्यातील निवडून आलेले विधानसभा सदस्य एकल संक्रमणीय मताद्वारे प्रमाणशीर प्रतिनिधित्व पद्धतीने निवडतात. याशिवाय राष्ट्रपती 12 सदस्य नामनियुक्त करतात.',
          'राज्यसभा में महाराष्ट्र की 19 सीटें हैं. इन सदस्यों को राज्य के निर्वाचित विधायक एकल संक्रमणीय मत द्वारा आनुपातिक प्रतिनिधित्व पद्धति से चुनते हैं. इसके अलावा राष्ट्रपति 12 सदस्य नामित करते हैं.',
        ),
        T(
          'Minimum age: 25 years for the Lok Sabha and 30 years for the Rajya Sabha. You must be a citizen of India. (Article 84)',
          'किमान वय: लोकसभेसाठी 25 वर्षे आणि राज्यसभेसाठी 30 वर्षे. आपण भारताचे नागरिक असणे आवश्यक आहे. (अनुच्छेद 84)',
          'न्यूनतम आयु: लोकसभा के लिए 25 वर्ष और राज्यसभा के लिए 30 वर्ष. आपका भारत का नागरिक होना ज़रूरी है. (अनुच्छेद 84)',
        ),
        T(
          'The Lok Sabha lasts five years from the date fixed for its first meeting, unless dissolved earlier. The Rajya Sabha is never dissolved. One-third of its members retire every second year, and each member is elected for six years. (Article 83)',
          'लोकसभा आधी विसर्जित झाली नाही तर तिचा कार्यकाल पहिल्या बैठकीसाठी ठरलेल्या दिनांकापासून पाच वर्षे असतो. राज्यसभा कधीही विसर्जित होत नाही. दर दुसऱ्या वर्षी एक-तृतीयांश सदस्य निवृत्त होतात आणि प्रत्येक सदस्य सहा वर्षांसाठी निवडला जातो. (अनुच्छेद 83)',
          'लोकसभा पहले भंग न हो तो उसका कार्यकाल पहली बैठक के लिए तय तारीख से पाँच वर्ष होता है. राज्यसभा कभी भंग नहीं होती. हर दूसरे वर्ष एक-तिहाई सदस्य सेवानिवृत्त होते हैं और हर सदस्य छह वर्ष के लिए चुना जाता है. (अनुच्छेद 83)',
        ),
        T(
          'Before taking your seat you take the oath or affirmation before the President or a person appointed by the President. (Article 99)',
          'जागा घेण्यापूर्वी राष्ट्रपती किंवा त्यांनी नेमलेल्या व्यक्तीसमोर शपथ किंवा प्रतिज्ञा घ्यावी लागते. (अनुच्छेद 99)',
          'स्थान ग्रहण करने से पहले राष्ट्रपति या उनके द्वारा नियुक्त व्यक्ति के सामने शपथ या प्रतिज्ञान लेना होता है. (अनुच्छेद 99)',
        ),
        T(
          'No one can be a member of both Houses of Parliament at the same time. (Article 101)',
          'एकच व्यक्ती एकाच वेळी संसदेच्या दोन्ही सभागृहांची सदस्य राहू शकत नाही. (अनुच्छेद 101)',
          'एक ही व्यक्ति एक साथ संसद के दोनों सदनों का सदस्य नहीं रह सकता. (अनुच्छेद 101)',
        ),
      ],
    },
    {
      heading: T('Your rights and privileges', 'आपले अधिकार व विशेषाधिकार', 'आपके अधिकार और विशेषाधिकार'),
      points: [
        T(
          'You have freedom of speech in Parliament, within the Constitution and the rules of the House. (Article 105)',
          'संविधान आणि सभागृहाच्या नियमांच्या मर्यादेत आपल्याला संसदेत भाषणस्वातंत्र्य आहे. (अनुच्छेद 105)',
          'संविधान और सदन के नियमों की सीमा में आपको संसद में बोलने की स्वतंत्रता है. (अनुच्छेद 105)',
        ),
        T(
          'No court case can be brought against you for anything you say or any vote you give in Parliament or its committees. (Article 105)',
          'संसदेत किंवा तिच्या समितीत आपण केलेले भाषण किंवा दिलेले मत यासाठी आपल्यावर कोणत्याही न्यायालयात कारवाई होऊ शकत नाही. (अनुच्छेद 105)',
          'संसद या उसकी समिति में कहे गए किसी शब्द या दिए गए मत के लिए आप पर किसी न्यायालय में कार्यवाही नहीं हो सकती. (अनुच्छेद 105)',
        ),
        T(
          'This protection does not cover bribes. In March 2024 a seven-judge bench of the Supreme Court held that an MP or MLA who takes a bribe to speak or vote can be prosecuted (Sita Soren case).',
          'हे संरक्षण लाचखोरीला लागू नाही. मार्च 2024 मध्ये सर्वोच्च न्यायालयाच्या सात न्यायमूर्तींच्या खंडपीठाने निकाल दिला की भाषण किंवा मतदानासाठी लाच घेणाऱ्या खासदार किंवा आमदारावर खटला चालू शकतो (सीता सोरेन प्रकरण).',
          'यह संरक्षण रिश्वत पर लागू नहीं होता. मार्च 2024 में सर्वोच्च न्यायालय की सात न्यायाधीशों की पीठ ने कहा कि बोलने या मत देने के लिए रिश्वत लेने वाले सांसद या विधायक पर मुकदमा चल सकता है (सीता सोरेन मामला).',
        ),
        T(
          'A question of breach of privilege can be raised only with the consent of the Speaker (Lok Sabha Rule 222) or under the Rajya Sabha rules (Rules 187 and 188). The Committee of Privileges examines it and reports to the House.',
          'विशेषाधिकारभंगाचा प्रश्न अध्यक्षांच्या संमतीनेच उपस्थित करता येतो (लोकसभा नियम 222) किंवा राज्यसभेच्या नियमांनुसार (नियम 187 व 188). विशेषाधिकार समिती त्याची तपासणी करून सभागृहाला अहवाल देते.',
          'विशेषाधिकार हनन का प्रश्न अध्यक्ष की सहमति से ही उठाया जा सकता है (लोकसभा नियम 222) या राज्यसभा के नियमों के अनुसार (नियम 187 और 188). विशेषाधिकार समिति उसकी जाँच करके सदन को प्रतिवेदन देती है.',
        ),
        T(
          'Money Bills and the voting of demands for grants belong to the Lok Sabha. A Money Bill cannot start in the Rajya Sabha, which must return it within 14 days, with recommendations if it wishes. (Articles 109 and 113)',
          'धन विधेयके आणि अनुदान मागण्यांवरील मतदान लोकसभेचे काम आहे. धन विधेयक राज्यसभेत मांडता येत नाही; राज्यसभेने ते 14 दिवसांत, हवे असल्यास शिफारशींसह, परत पाठवले पाहिजे. (अनुच्छेद 109 व 113)',
          'धन विधेयक और अनुदान माँगों पर मतदान लोकसभा का काम है. धन विधेयक राज्यसभा में पेश नहीं हो सकता; राज्यसभा को उसे 14 दिन में, चाहे तो सिफारिशों के साथ, लौटाना होता है. (अनुच्छेद 109 और 113)',
        ),
      ],
    },
    {
      heading: T('In the House: the tools you have', 'सभागृहात: आपल्या हातातील साधने', 'सदन में: आपके पास के साधन'),
      points: [
        T(
          'Questions: in the Lok Sabha, give at least 15 clear days\' notice. A starred question gets an oral answer; at most 20 are listed for oral answer each day and one member can have only one starred question a day. Others get written answers. (Lok Sabha Rules 33, 36 and 37)',
          'प्रश्न: लोकसभेत किमान 15 पूर्ण दिवस आधी सूचना द्यावी. तारांकित प्रश्नाला तोंडी उत्तर मिळते; दररोज जास्तीत जास्त 20 प्रश्न तोंडी उत्तरासाठी येतात आणि एका सदस्याचा दिवसाला एकच तारांकित प्रश्न असू शकतो. बाकीच्यांना लेखी उत्तर मिळते. (लोकसभा नियम 33, 36 व 37)',
          'प्रश्न: लोकसभा में कम से कम 15 पूरे दिन पहले सूचना दें. तारांकित प्रश्न का मौखिक उत्तर मिलता है; हर दिन अधिकतम 20 प्रश्न मौखिक उत्तर के लिए आते हैं और एक सदस्य का दिन में एक ही तारांकित प्रश्न हो सकता है. बाकी का लिखित उत्तर मिलता है. (लोकसभा नियम 33, 36 और 37)',
        ),
        T(
          'Short notice question on an urgent matter (Lok Sabha Rule 54, Rajya Sabha Rule 58), and half-an-hour discussion on a matter arising from an answer (Lok Sabha Rule 55, Rajya Sabha Rule 60).',
          'तातडीच्या विषयावर अल्पसूचना प्रश्न (लोकसभा नियम 54, राज्यसभा नियम 58), आणि उत्तरातून निघालेल्या विषयावर अर्धा-तास चर्चा (लोकसभा नियम 55, राज्यसभा नियम 60).',
          'तात्कालिक विषय पर अल्प सूचना प्रश्न (लोकसभा नियम 54, राज्यसभा नियम 58), और उत्तर से निकले विषय पर आधे घंटे की चर्चा (लोकसभा नियम 55, राज्यसभा नियम 60).',
        ),
        T(
          'Calling attention to an urgent public matter, on which the minister makes a statement (Lok Sabha Rule 197, Rajya Sabha Rule 180). In the Rajya Sabha you can also make a special mention (Rules 180A to 180E).',
          'तातडीच्या सार्वजनिक प्रश्नाकडे लक्ष वेधणे, ज्यावर मंत्री निवेदन करतात (लोकसभा नियम 197, राज्यसभा नियम 180). राज्यसभेत विशेष उल्लेखही करता येतो (नियम 180अ ते 180इ).',
          'तात्कालिक लोक विषय पर ध्यानाकर्षण, जिस पर मंत्री वक्तव्य देते हैं (लोकसभा नियम 197, राज्यसभा नियम 180). राज्यसभा में विशेष उल्लेख भी कर सकते हैं (नियम 180क से 180ङ).',
        ),
        T(
          'Lok Sabha: adjournment motion with the Speaker\'s consent (Rule 56), short-duration discussion (Rule 193), a matter that is not a point of order (Rule 377), and a motion of no-confidence in the Council of Ministers (Rule 198).',
          'लोकसभा: अध्यक्षांच्या संमतीने स्थगन प्रस्ताव (नियम 56), अल्पकालीन चर्चा (नियम 193), औचित्याचा मुद्दा नसलेला विषय मांडणे (नियम 377), आणि मंत्रिपरिषदेवरील अविश्वास प्रस्ताव (नियम 198).',
          'लोकसभा: अध्यक्ष की सहमति से स्थगन प्रस्ताव (नियम 56), अल्पकालिक चर्चा (नियम 193), व्यवस्था का प्रश्न न होने वाला विषय उठाना (नियम 377), और मंत्रिपरिषद में अविश्वास प्रस्ताव (नियम 198).',
        ),
        T(
          'Rajya Sabha: short-duration discussion (Rule 176). The Chairman decides whether a notice is admitted.',
          'राज्यसभा: अल्पकालीन चर्चा (नियम 176). सूचना स्वीकारायची की नाही हे सभापती ठरवतात.',
          'राज्यसभा: अल्पकालिक चर्चा (नियम 176). सूचना स्वीकार करनी है या नहीं, यह सभापति तय करते हैं.',
        ),
        T(
          'Zero Hour: right after Question Hour, members raise urgent local matters with the presiding officer\'s permission. Give notice on the morning of the sitting as the Secretariat directs.',
          'शून्य प्रहर: प्रश्नोत्तराच्या तासानंतर लगेच, पीठासीन अधिकाऱ्यांच्या परवानगीने सदस्य तातडीचे स्थानिक प्रश्न मांडतात. सचिवालयाच्या सूचनेनुसार बैठकीच्या दिवशी सकाळी सूचना द्यावी.',
          'शून्यकाल: प्रश्नकाल के तुरंत बाद, पीठासीन अधिकारी की अनुमति से सदस्य तात्कालिक स्थानीय विषय उठाते हैं. सचिवालय के निर्देश के अनुसार बैठक के दिन सुबह सूचना दें.',
        ),
        T(
          'Private members\' Bills: give one month\'s notice for leave to introduce, unless the presiding officer allows a shorter time (Lok Sabha Rule 65, Rajya Sabha Rule 62).',
          'अशासकीय विधेयक: ते मांडण्याच्या परवानगीसाठी एक महिना आधी सूचना द्यावी. पीठासीन अधिकाऱ्यांनी कमी मुदतीस परवानगी दिल्यास त्यापेक्षा कमी वेळही चालतो (लोकसभा नियम 65, राज्यसभा नियम 62).',
          'गैर-सरकारी विधेयक: पेश करने की अनुमति के लिए एक महीने पहले सूचना दें, जब तक पीठासीन अधिकारी कम समय की अनुमति न दें (लोकसभा नियम 65, राज्यसभा नियम 62).',
        ),
        T(
          'Committees: you may serve on committees such as Public Accounts (Rules 308 and 309), Estimates (Rules 310 to 312), Public Undertakings (Rules 312A and 312B), Petitions (Rules 306 and 307) and the department-related standing committees (Rules 331C onwards). Rule numbers here are the Lok Sabha\'s.',
          'समित्या: लोकलेखा (नियम 308 व 309), अंदाज (नियम 310 ते 312), सार्वजनिक उपक्रम (नियम 312अ व 312ब), याचिका (नियम 306 व 307) आणि विभागाशी संबंधित स्थायी समित्या (नियम 331क पासून) अशा समित्यांवर आपण काम करू शकता. येथे दिलेले नियम क्रमांक लोकसभेचे आहेत.',
          'समितियाँ: लोक लेखा (नियम 308 और 309), प्राक्कलन (नियम 310 से 312), सरकारी उपक्रम (नियम 312क और 312ख), याचिका (नियम 306 और 307) और विभाग से संबंधित स्थायी समितियाँ (नियम 331ग से आगे) जैसी समितियों में आप काम कर सकते हैं. यहाँ दिए नियम क्रमांक लोकसभा के हैं.',
        ),
      ],
    },
    {
      heading: T('Money and works: MPLADS', 'निधी व कामे: खासदार निधी (MPLADS)', 'निधि और काम: सांसद निधि (MPLADS)'),
      points: [
        T(
          'Under the MP Local Area Development Scheme (MPLADS) you can recommend works worth ₹ 5 crore a year. In May 2026 the Union Cabinet approved continuing the scheme from 2026-27 to 2030-31 at the same amount.',
          'खासदार स्थानिक क्षेत्र विकास योजनेतून (MPLADS) आपण दरवर्षी ₹ 5 कोटींची कामे सुचवू शकता. मे 2026 मध्ये केंद्रीय मंत्रिमंडळाने ही योजना 2026-27 ते 2030-31 या काळासाठी याच रकमेसह पुढे चालू ठेवण्यास मान्यता दिली.',
          'सांसद स्थानीय क्षेत्र विकास योजना (MPLADS) से आप हर साल ₹ 5 करोड़ के काम सुझा सकते हैं. मई 2026 में केंद्रीय मंत्रिमंडल ने इस योजना को 2026-27 से 2030-31 तक इसी राशि के साथ जारी रखने की मंज़ूरी दी.',
        ),
        T(
          'Where you can recommend: a Lok Sabha MP within the constituency; an elected Rajya Sabha MP within the State that elected you; a nominated MP anywhere in India. A limited amount may go outside these areas, as capped in the guidelines.',
          'कामे कोठे सुचवता येतात: लोकसभा खासदार आपल्या मतदारसंघात; निवडून आलेले राज्यसभा खासदार ज्या राज्यातून निवडले गेले त्या राज्यात; नामनियुक्त खासदार देशात कोठेही. मार्गदर्शक सूचनांतील मर्यादेत काही रक्कम या क्षेत्राबाहेरही देता येते.',
          'काम कहाँ सुझा सकते हैं: लोकसभा सांसद अपने निर्वाचन क्षेत्र में; निर्वाचित राज्यसभा सांसद उस राज्य में जहाँ से चुने गए; नामित सांसद देश में कहीं भी. दिशानिर्देशों की सीमा में कुछ राशि इन क्षेत्रों के बाहर भी दी जा सकती है.',
        ),
        T(
          'Every year at least 15% of your amount must go to works in areas with Scheduled Caste population and at least 7.5% to areas with Scheduled Tribe population. (MPLADS Guidelines 2023, para 5.4.1)',
          'दरवर्षी आपल्या वार्षिक रकमेपैकी किमान 15% रकमेची कामे अनुसूचित जातींची वस्ती असलेल्या भागात आणि किमान 7.5% रकमेची कामे अनुसूचित जमातींची वस्ती असलेल्या भागात सुचवावी लागतात. (MPLADS मार्गदर्शक सूचना 2023, परिच्छेद 5.4.1)',
          'हर साल आपकी वार्षिक राशि में से कम से कम 15% राशि के काम अनुसूचित जाति आबादी वाले क्षेत्रों में और कम से कम 7.5% राशि के काम अनुसूचित जनजाति आबादी वाले क्षेत्रों में सुझाने होते हैं. (MPLADS दिशानिर्देश 2023, अनुच्छेद 5.4.1)',
        ),
        T(
          'Recommendations for new works are given only on the eSAKSHI portal. The District Authority must sanction or reject within 45 days of getting your recommendation.',
          'नवीन कामांची शिफारस फक्त eSAKSHI पोर्टलवरून करता येते. शिफारस मिळाल्यापासून 45 दिवसांत जिल्हा प्राधिकरणाने मंजुरी द्यावी किंवा नाकारावी.',
          'नए कामों की सिफारिश केवल eSAKSHI पोर्टल पर दी जाती है. सिफारिश मिलने के 45 दिन में जिला प्राधिकरण को स्वीकृति देनी या अस्वीकार करनी होती है.',
        ),
        T(
          'Not allowed under MPLADS, for example: maintenance, residential buildings, commercial or private buildings, naming an asset after a person, grants and loans, religious works, welcome gates, and any recurring expense. (Guidelines para 5.2)',
          'MPLADS मधून न करता येणारी कामे, उदाहरणार्थ: देखभाल व दुरुस्ती, निवासी इमारती, व्यापारी किंवा खासगी इमारती, मालमत्तेला व्यक्तीचे नाव देणे, अनुदान व कर्ज, धार्मिक कामे, स्वागत कमानी आणि कोणताही आवर्ती खर्च. (मार्गदर्शक सूचना परिच्छेद 5.2)',
          'MPLADS से न होने वाले काम, उदाहरण: रखरखाव, आवासीय भवन, व्यावसायिक या निजी भवन, संपत्ति का नाम किसी व्यक्ति पर रखना, अनुदान और ऋण, धार्मिक काम, स्वागत द्वार और कोई भी आवर्ती खर्च. (दिशानिर्देश अनुच्छेद 5.2)',
        ),
        T(
          'You recommend; the District Authority sanctions, and the implementing agency builds and is paid. The guidelines are revised from time to time, so check the version in force on the MPLADS portal before you promise a work.',
          'आपण शिफारस करता; मंजुरी जिल्हा प्राधिकरण देते आणि काम व देयक कार्यान्वयन यंत्रणा करते. मार्गदर्शक सूचना वेळोवेळी बदलतात, म्हणून काम जाहीर करण्यापूर्वी MPLADS पोर्टलवरील लागू मार्गदर्शक सूचना तपासा.',
          'आप सिफारिश करते हैं; स्वीकृति जिला प्राधिकरण देता है और काम व भुगतान कार्यान्वयन एजेंसी करती है. दिशानिर्देश समय-समय पर बदलते हैं, इसलिए काम का वादा करने से पहले MPLADS पोर्टल पर लागू दिशानिर्देश देखें.',
        ),
      ],
    },
    {
      heading: T('In the district and with officers', 'जिल्ह्यात आणि अधिकाऱ्यांशी', 'जिले में और अधिकारियों के साथ'),
      points: [
        T(
          'DISHA (District Development Coordination and Monitoring Committee) reviews central schemes in the district. The senior-most Lok Sabha MP from the district is its Chairperson; other Lok Sabha MPs of the district are Co-Chairpersons, and one Rajya Sabha MP of the State may opt to be a Co-Chairperson.',
          'दिशा समिती (जिल्हा विकास समन्वय व सनियंत्रण समिती) जिल्ह्यातील केंद्रीय योजनांचा आढावा घेते. जिल्ह्यातील ज्येष्ठ लोकसभा खासदार तिचे अध्यक्ष असतात; जिल्ह्यातील इतर लोकसभा खासदार सहअध्यक्ष असतात, आणि राज्यातील एक राज्यसभा खासदार इच्छेनुसार सहअध्यक्ष होऊ शकतात.',
          'दिशा समिति (जिला विकास समन्वय एवं निगरानी समिति) जिले में केंद्रीय योजनाओं की समीक्षा करती है. जिले के वरिष्ठतम लोकसभा सांसद इसके अध्यक्ष होते हैं; जिले के अन्य लोकसभा सांसद सह-अध्यक्ष होते हैं, और राज्य का एक राज्यसभा सांसद इच्छा से सह-अध्यक्ष बन सकता है.',
        ),
        T(
          'DISHA must meet at least once every quarter. The Collector is Member Secretary and must convene it. Notice goes out at least 15 days before, the agenda at least 10 days before, and the minutes within 10 days after.',
          'दिशा समितीची बैठक किमान दर तिमाहीला एकदा झाली पाहिजे. जिल्हाधिकारी सदस्य सचिव असतात आणि बैठक बोलावण्याची जबाबदारी त्यांची असते. सूचना किमान 15 दिवस आधी, विषयसूची किमान 10 दिवस आधी आणि इतिवृत्त बैठकीनंतर 10 दिवसांत द्यावे.',
          'दिशा समिति की बैठक कम से कम हर तिमाही एक बार होनी चाहिए. जिलाधिकारी सदस्य सचिव होते हैं और बैठक बुलाना उनकी ज़िम्मेदारी है. सूचना कम से कम 15 दिन पहले, कार्यसूची कम से कम 10 दिन पहले और कार्यवृत्त बैठक के 10 दिन के भीतर जारी होना चाहिए.',
        ),
        T(
          'MPs who live in or are elected from the district are special invitees of the District Planning Committee, which is chaired by the guardian minister. (Section 3, Maharashtra District Planning Committees Act 1998)',
          'जिल्ह्यात राहणारे किंवा जिल्ह्यातून निवडून आलेले खासदार जिल्हा नियोजन समितीचे विशेष निमंत्रित असतात. या समितीचे अध्यक्ष पालकमंत्री असतात. (कलम 3, महाराष्ट्र जिल्हा नियोजन समिती अधिनियम 1998)',
          'जिले में रहने वाले या जिले से चुने गए सांसद जिला योजना समिति के विशेष आमंत्रित होते हैं. इस समिति के अध्यक्ष पालक मंत्री होते हैं. (धारा 3, महाराष्ट्र जिला योजना समिति अधिनियम 1998)',
        ),
        T(
          'Central Government offices must acknowledge your letter within 15 days and reply within the next 15 days, or send an interim reply with a likely date. (DoPT consolidated guidelines on official dealings with MPs)',
          'केंद्र सरकारच्या कार्यालयांनी आपल्या पत्राची 15 दिवसांत पोच द्यावी आणि पुढील 15 दिवसांत उत्तर द्यावे, किंवा अपेक्षित दिनांक सांगणारे अंतरिम उत्तर द्यावे. (खासदारांशी शासकीय व्यवहाराबाबत कार्मिक विभागाच्या एकत्रित मार्गदर्शक सूचना)',
          'केंद्र सरकार के कार्यालयों को आपके पत्र की 15 दिन में पावती देनी और अगले 15 दिन में उत्तर देना होता है, या संभावित तारीख बताते हुए अंतरिम उत्तर देना होता है. (सांसदों के साथ आधिकारिक व्यवहार पर कार्मिक विभाग के समेकित दिशानिर्देश)',
        ),
        T(
          'Maharashtra Government offices must keep a separate register of letters from MPs and legislators and give a final reply within 2 months. (GAD circular, 20 November 2025)',
          'महाराष्ट्र शासनाच्या कार्यालयांनी खासदार व आमदारांच्या पत्रांची स्वतंत्र नोंदवही ठेवून 2 महिन्यांत अंतिम उत्तर द्यावे. (सामान्य प्रशासन विभाग परिपत्रक, 20 नोव्हेंबर 2025)',
          'महाराष्ट्र सरकार के कार्यालयों को सांसदों और विधायकों के पत्रों का अलग रजिस्टर रखकर 2 महीने में अंतिम उत्तर देना होता है. (सामान्य प्रशासन विभाग परिपत्र, 20 नवंबर 2025)',
        ),
        T(
          'MPs of the area must always be invited to public functions held by a Government office. Officers should be courteous, and should rise to receive and see off an MP who visits.',
          'शासकीय कार्यालयाने आयोजित केलेल्या सार्वजनिक कार्यक्रमांना त्या भागातील खासदारांना नेहमी निमंत्रण द्यावे. अधिकाऱ्यांनी सौजन्याने वागावे आणि भेटीला आलेल्या खासदारांचे उभे राहून स्वागत व निरोप करावा.',
          'सरकारी कार्यालय द्वारा आयोजित सार्वजनिक कार्यक्रमों में क्षेत्र के सांसदों को हमेशा आमंत्रित किया जाना चाहिए. अधिकारी शिष्टता से व्यवहार करें और मिलने आए सांसद का खड़े होकर स्वागत और विदाई करें.',
        ),
      ],
    },
    {
      heading: T('Your duties, with time limits', 'आपली कर्तव्ये आणि मुदती', 'आपके कर्तव्य और समय-सीमा'),
      points: [
        T(
          'At nomination, file the Form 26 affidavit on criminal cases, assets, liabilities and education. (Rule 4A, Conduct of Elections Rules 1961)',
          'नामनिर्देशनाच्या वेळी फौजदारी प्रकरणे, मालमत्ता, देणी व शिक्षण यांविषयीचे नमुना 26 मधील शपथपत्र द्यावे. (नियम 4अ, निवडणूक संचालन नियम 1961)',
          'नामांकन के समय आपराधिक मामलों, संपत्ति, देनदारियों और शिक्षा के बारे में प्रपत्र 26 में शपथपत्र दें. (नियम 4क, निर्वाचनों का संचालन नियम 1961)',
        ),
        T(
          'Within 90 days of taking the oath, file the declaration of your assets and liabilities with the Secretariat of your House. In the Lok Sabha it is given in Form I in a sealed cover. (Section 75A, RP Act 1951)',
          'शपथ घेतल्यापासून 90 दिवसांत आपल्या मालमत्ता व देण्यांचे विवरण आपल्या सभागृहाच्या सचिवालयाकडे द्यावे. लोकसभेत ते नमुना I मध्ये बंद लिफाफ्यात दिले जाते. (कलम 75अ, लोकप्रतिनिधित्व अधिनियम 1951)',
          'शपथ लेने के 90 दिन के भीतर अपनी संपत्ति और देनदारियों का विवरण अपने सदन के सचिवालय में दें. लोकसभा में यह प्रपत्र I में बंद लिफाफे में दिया जाता है. (धारा 75क, लोक प्रतिनिधित्व अधिनियम 1951)',
        ),
        T(
          'Lok Sabha candidates in Maharashtra may spend at most ₹ 95 lakh on the election. Keep a separate, correct account from nomination to result. (Section 77, RP Act 1951, and Rule 90, Conduct of Elections Rules 1961)',
          'महाराष्ट्रातील लोकसभा उमेदवाराला निवडणुकीवर जास्तीत जास्त ₹ 95 लाख खर्च करता येतात. नामनिर्देशनापासून निकालापर्यंतचा स्वतंत्र व अचूक हिशेब ठेवावा. (कलम 77, लोकप्रतिनिधित्व अधिनियम 1951, आणि नियम 90, निवडणूक संचालन नियम 1961)',
          'महाराष्ट्र में लोकसभा उम्मीदवार चुनाव पर अधिकतम ₹ 95 लाख खर्च कर सकते हैं. नामांकन से परिणाम तक अलग और सही लेखा रखें. (धारा 77, लोक प्रतिनिधित्व अधिनियम 1951, और नियम 90, निर्वाचनों का संचालन नियम 1961)',
        ),
        T(
          'Lodge a true copy of that account with the District Election Officer within 30 days of the result. (Section 78, RP Act 1951)',
          'या हिशेबाची खरी प्रत निकालानंतर 30 दिवसांत जिल्हा निवडणूक अधिकाऱ्यांकडे सादर करावी. (कलम 78, लोकप्रतिनिधित्व अधिनियम 1951)',
          'इस लेखे की सच्ची प्रति परिणाम के 30 दिन के भीतर जिला निर्वाचन अधिकारी के पास जमा करें. (धारा 78, लोक प्रतिनिधित्व अधिनियम 1951)',
        ),
        T(
          'Attend the sittings. If you must stay away, apply for leave of absence; in the Lok Sabha the application goes to the Committee on Absence of Members. (Lok Sabha Rules 242 and 243)',
          'सभागृहाच्या बैठकींना उपस्थित राहा. गैरहजर राहावे लागणार असेल तर अनुपस्थितीच्या परवानगीसाठी अर्ज करा; लोकसभेत हा अर्ज सदस्य अनुपस्थिती समितीकडे जातो. (लोकसभा नियम 242 व 243)',
          'सदन की बैठकों में उपस्थित रहें. अनुपस्थित रहना पड़े तो अनुपस्थिति की अनुमति के लिए आवेदन दें; लोकसभा में यह आवेदन सदस्यों की अनुपस्थिति संबंधी समिति के पास जाता है. (लोकसभा नियम 242 और 243)',
        ),
        T(
          'Follow the rules of the House and the rulings of the Speaker or Chairman during sittings.',
          'बैठकीदरम्यान सभागृहाचे नियम आणि अध्यक्ष किंवा सभापतींचे निर्णय पाळावेत.',
          'बैठक के दौरान सदन के नियम और अध्यक्ष या सभापति के निर्णयों का पालन करें.',
        ),
      ],
    },
    {
      heading: T('What can cost you the seat', 'सदस्यत्व कशामुळे जाऊ शकते', 'सदस्यता किन कारणों से जा सकती है'),
      points: [
        T(
          'Holding an office of profit under the Government of India or a State Government, unless Parliament has exempted it by law. Being a minister is not an office of profit. (Article 102)',
          'भारत सरकार किंवा राज्य शासनाखाली लाभाचे पद धारण करणे, संसदेने कायद्याने त्या पदाला सूट दिली नसेल तर. मंत्रिपद हे लाभाचे पद मानले जात नाही. (अनुच्छेद 102)',
          'भारत सरकार या राज्य सरकार के अधीन लाभ का पद धारण करना, यदि संसद ने कानून द्वारा उस पद को छूट नहीं दी हो. मंत्री पद लाभ का पद नहीं माना जाता. (अनुच्छेद 102)',
        ),
        T(
          'Being declared of unsound mind by a court, being an undischarged insolvent, or not being a citizen of India. (Article 102)',
          'न्यायालयाने मनोविकल घोषित करणे, अमुक्त दिवाळखोर असणे, किंवा भारताचे नागरिक नसणे. (अनुच्छेद 102)',
          'न्यायालय द्वारा विकृतचित्त घोषित होना, अनुन्मोचित दिवालिया होना, या भारत का नागरिक न होना. (अनुच्छेद 102)',
        ),
        T(
          'Defection under the Tenth Schedule (anti-defection law). See the separate note on anti-defection. (Article 102)',
          'दहाव्या अनुसूचीनुसार पक्षांतर (पक्षांतरबंदी कायदा). पक्षांतरबंदीविषयीची स्वतंत्र माहिती पाहा. (अनुच्छेद 102)',
          'दसवीं अनुसूची के अनुसार दल-बदल (दल-बदल विरोधी कानून). दल-बदल पर अलग जानकारी देखें. (अनुच्छेद 102)',
        ),
        T(
          'Conviction for certain listed offences, or any conviction with imprisonment of 2 years or more. With imprisonment, it runs from the date of conviction until 6 years after release. (Section 8, RP Act 1951)',
          'अधिनियमात नमूद काही गुन्ह्यांत दोषसिद्धी, किंवा 2 वर्षे किंवा अधिक कारावासाची कोणतीही दोषसिद्धी. कारावास झाल्यास अपात्रता दोषसिद्धीच्या दिनांकापासून सुटकेनंतर 6 वर्षे पूर्ण होईपर्यंत राहते. (कलम 8, लोकप्रतिनिधित्व अधिनियम 1951)',
          'अधिनियम में सूचीबद्ध कुछ अपराधों में दोषसिद्धि, या 2 वर्ष या अधिक कारावास की कोई भी दोषसिद्धि. कारावास होने पर अयोग्यता दोषसिद्धि की तारीख से रिहाई के बाद 6 वर्ष पूरे होने तक रहती है. (धारा 8, लोक प्रतिनिधित्व अधिनियम 1951)',
        ),
        T(
          'A running contract with the Government for supply of goods or execution of works (Section 9A). Not lodging the election expense account in time without good reason: 3 years\' disqualification by the Election Commission (Section 10A). (RP Act 1951)',
          'शासनासोबत माल पुरवठा किंवा कामांचा चालू करार (कलम 9अ). योग्य कारणाशिवाय निवडणूक खर्चाचा हिशेब वेळेत न देणे: निवडणूक आयोगाकडून 3 वर्षांची अपात्रता (कलम 10अ). (लोकप्रतिनिधित्व अधिनियम 1951)',
          'सरकार के साथ माल आपूर्ति या काम का चालू अनुबंध (धारा 9क). बिना उचित कारण चुनाव खर्च का लेखा समय पर न देना: निर्वाचन आयोग द्वारा 3 वर्ष की अयोग्यता (धारा 10क). (लोक प्रतिनिधित्व अधिनियम 1951)',
        ),
        T(
          'Staying away from all sittings for 60 days without the leave of the House: the House may declare your seat vacant. (Article 101)',
          'सभागृहाच्या परवानगीशिवाय 60 दिवस सर्व बैठकींना गैरहजर राहिल्यास सभागृह आपली जागा रिक्त घोषित करू शकते. (अनुच्छेद 101)',
          'सदन की अनुमति के बिना 60 दिन तक सभी बैठकों से अनुपस्थित रहने पर सदन आपका स्थान रिक्त घोषित कर सकता है. (अनुच्छेद 101)',
        ),
        T(
          'Questions on disqualification under Article 102(1) are decided by the President, who must act on the opinion of the Election Commission. (Article 103)',
          'अनुच्छेद 102(1) अंतर्गत अपात्रतेचा प्रश्न राष्ट्रपती ठरवतात आणि त्यासाठी निवडणूक आयोगाच्या मतानुसार कार्यवाही करतात. (अनुच्छेद 103)',
          'अनुच्छेद 102(1) के तहत अयोग्यता का प्रश्न राष्ट्रपति तय करते हैं, और इसके लिए निर्वाचन आयोग की राय के अनुसार कार्य करते हैं. (अनुच्छेद 103)',
        ),
        T(
          'You may resign by a letter in your own hand to the Speaker or the Chairman, who will not accept it if satisfied that it is not voluntary or genuine. (Article 101)',
          'आपण स्वहस्ते लिहिलेल्या पत्राने अध्यक्ष किंवा सभापतींकडे राजीनामा देऊ शकता. तो स्वेच्छेने किंवा खरा नाही असे वाटल्यास ते तो स्वीकारत नाहीत. (अनुच्छेद 101)',
          'आप अपने हाथ से लिखे पत्र द्वारा अध्यक्ष या सभापति को त्यागपत्र दे सकते हैं. त्यागपत्र स्वेच्छा से या वास्तविक नहीं लगे तो वे उसे स्वीकार नहीं करते. (अनुच्छेद 101)',
        ),
      ],
    },
    {
      heading: T('Pay, allowances and pension', 'वेतन, भत्ते व निवृत्तिवेतन', 'वेतन, भत्ते और पेंशन'),
      points: [
        T(
          'MPs\' salaries and allowances are fixed by Parliament by law: the Salary, Allowances and Pension of Members of Parliament Act 1954. (Article 106)',
          'खासदारांचे वेतन व भत्ते संसद कायद्याने ठरवते: संसद सदस्य वेतन, भत्ते व निवृत्तिवेतन अधिनियम 1954. (अनुच्छेद 106)',
          'सांसदों का वेतन और भत्ते संसद कानून द्वारा तय करती है: संसद सदस्य वेतन, भत्ता और पेंशन अधिनियम 1954. (अनुच्छेद 106)',
        ),
        T(
          'Under the notification of 21 March 2025, with effect from 1 April 2023: salary ₹ 1,24,000 a month and daily allowance ₹ 2,500.',
          '21 मार्च 2025 च्या अधिसूचनेनुसार, 1 एप्रिल 2023 पासून: वेतन दरमहा ₹ 1,24,000 आणि दैनिक भत्ता ₹ 2,500.',
          '21 मार्च 2025 की अधिसूचना के अनुसार, 1 अप्रैल 2023 से: वेतन ₹ 1,24,000 प्रति माह और दैनिक भत्ता ₹ 2,500.',
        ),
        T(
          'Former members get a pension of ₹ 31,000 a month, and ₹ 2,500 a month more for each year of service beyond five years (same notification).',
          'माजी सदस्यांना दरमहा ₹ 31,000 निवृत्तिवेतन मिळते, आणि पाच वर्षांपेक्षा जास्त प्रत्येक वर्षाच्या सेवेसाठी दरमहा ₹ 2,500 अधिक (त्याच अधिसूचनेनुसार).',
          'पूर्व सदस्यों को ₹ 31,000 प्रति माह पेंशन मिलती है, और पाँच वर्ष से अधिक हर वर्ष की सेवा के लिए ₹ 2,500 प्रति माह अधिक (उसी अधिसूचना के अनुसार).',
        ),
        T(
          'The Act links these amounts to the Cost Inflation Index and revises them every five years, counted from 1 April 2023. For the current figures and other allowances, ask the Lok Sabha or Rajya Sabha Secretariat. (Sections 3 and 8A)',
          'अधिनियमानुसार या रकमा खर्च महागाई निर्देशांकाशी (Cost Inflation Index) जोडलेल्या असून 1 एप्रिल 2023 पासून दर पाच वर्षांनी सुधारल्या जातात. चालू आकडे व इतर भत्त्यांसाठी लोकसभा किंवा राज्यसभा सचिवालयाकडे विचारणा करा. (कलम 3 व 8अ)',
          'अधिनियम के अनुसार ये राशियाँ लागत मुद्रास्फीति सूचकांक से जुड़ी हैं और 1 अप्रैल 2023 से हर पाँच वर्ष में संशोधित होती हैं. वर्तमान आँकड़ों और अन्य भत्तों के लिए लोकसभा या राज्यसभा सचिवालय से पूछें. (धारा 3 और 8क)',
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
          'Before you accept any paid post, ask the Secretariat whether Parliament has exempted it from disqualification.',
          'कोणतेही मानधन किंवा वेतन असलेले पद स्वीकारण्यापूर्वी, संसदेने त्या पदाला अपात्रतेतून सूट दिली आहे का, हे सचिवालयाकडून तपासून घ्या.',
          'कोई भी मानदेय या वेतन वाला पद स्वीकार करने से पहले सचिवालय से जाँच लें कि संसद ने उस पद को अयोग्यता से छूट दी है या नहीं.',
        ),
        T(
          'Plan your MPLADS works early in the year, meet the SC and ST shares, and track each recommendation on eSAKSHI until the work is complete.',
          'MPLADS कामांचे नियोजन वर्षाच्या सुरुवातीलाच करा, अनुसूचित जाती व जमातींचा वाटा पूर्ण करा, आणि प्रत्येक शिफारशीचा काम पूर्ण होईपर्यंत eSAKSHI वर पाठपुरावा करा.',
          'MPLADS कामों की योजना साल की शुरुआत में बनाएँ, अनुसूचित जाति और जनजाति का हिस्सा पूरा करें, और हर सिफारिश को काम पूरा होने तक eSAKSHI पर देखते रहें.',
        ),
        T(
          'Ask the Collector for the DISHA meeting dates every quarter, and send your points for the agenda in time.',
          'दर तिमाहीला दिशा बैठकीच्या दिनांकांसाठी जिल्हाधिकाऱ्यांकडे विचारणा करा, आणि विषयसूचीसाठी आपले मुद्दे वेळेत पाठवा.',
          'हर तिमाही दिशा बैठक की तारीखों के लिए जिलाधिकारी से पूछें, और कार्यसूची के लिए अपने मुद्दे समय पर भेजें.',
        ),
        T(
          'Keep a register and copies of every letter, recommendation and reply, with the date a reply is due.',
          'प्रत्येक पत्र, शिफारस आणि उत्तर यांची नोंदवही व प्रती ठेवा, आणि उत्तर कोणत्या दिनांकापर्यंत अपेक्षित आहे ते लिहून ठेवा.',
          'हर पत्र, सिफारिश और उत्तर का रजिस्टर और प्रतियाँ रखें, और उत्तर किस तारीख तक अपेक्षित है यह लिखकर रखें.',
        ),
      ],
    },
  ],
  sources: [
    { label: 'Election Commission of India: Lok Sabha general election 2024 results, Maharashtra (48 seats)', url: 'https://results.eci.gov.in/PcResultGenJune2024/partywiseresult-S13.htm' },
    { label: 'Rajya Sabha Secretariat: Rajya Sabha at Work, chapter 2, composition (Maharashtra 19 seats)', url: 'https://sansad.in/uploads/CHAPTER_2_00fa091868.pdf' },
    { label: 'National Portal of India: Rajya Sabha (six-year term, one-third retire every second year)', url: 'https://www.india.gov.in/my-government/indian-parliament/rajya-sabha' },
    { label: 'Constitution of India, Part V (Articles 83, 84, 99, 101, 102, 103, 105, 106, 109, 113), constitutionofindia.net', url: 'https://www.constitutionofindia.net/parts/part-v/' },
    { label: 'Rules of Procedure and Conduct of Business in Lok Sabha, 17th edition, May 2024', url: 'https://sansad.in/uploads/Rules_of_Procedures_E_9d8fd0f4c3.pdf' },
    { label: 'Rules of Procedure and Conduct of Business in the Council of States (Rajya Sabha), 9th edition', url: 'https://sansad.in/uploads/English_2052022english_3092021rules_pro_8efbe8ead1.pdf' },
    { label: 'PRS Legislative Research: Engaging as a Parliamentarian (Zero Hour, questions)', url: 'https://prsindia.org/files/parliament/primers/Engaging%20as%20a%20Parliamentarian%20-%20How%20to%20intervene%20effectively.pdf' },
    { label: 'Supreme Court of India: Sita Soren v. Union of India, judgment of 4 March 2024', url: 'https://api.sci.gov.in/supremecourt/2014/10177/10177_2014_1_1501_51211_Judgement_04-Mar-2024.pdf' },
    { label: 'Supreme Court Observer: summary of the Sita Soren judgment', url: 'https://www.scobserver.in/reports/mla-bribery-judgement-sita-soren-v-union-of-india/' },
    { label: 'MPLADS Guidelines 2023 (copy on Punjab Economic and Statistical Organisation site)', url: 'https://pbeso.punjab.gov.in/esostatic/Static/PDF/MPLADS/Guidelines/MPLADSGuidelines2023.pdf' },
    { label: 'Lok Sabha starred question 338, 18 December 2024: MPLADS (eSAKSHI, 45 days)', url: 'https://eparlib.sansad.in/bitstream/123456789/2986674/1/AS338_TsKdbP.pdf' },
    { label: 'Lok Sabha unstarred question 484, 22 July 2026: MPLADS continued 2026-27 to 2030-31 at ₹ 5 crore', url: 'https://sansad.in/getFile/lsapps/loksabhaquestions/annex/188/AU484_XMOGnF.pdf' },
    { label: 'PIB, 22 February 2023: revised MPLADS guidelines from 1 April 2023', url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=1901474' },
    { label: 'Ministry of Rural Development: DISHA guidelines (copy on Assam Panchayat and Rural Development site)', url: 'https://pnrd.assam.gov.in/sites/default/files/DDCMC.pdf' },
    { label: 'Maharashtra District Planning Committees (Constitution and Functions) Act 1998 (India Code)', url: 'https://www.indiacode.nic.in/bitstream/123456789/19817/1/the_maharashtra_district_planning_committees_%28constitution_and_functions%29_act%2c_1998..pdf' },
    { label: 'DoPT consolidated guidelines on official dealings with MPs and State legislators, 13 September 2022', url: 'https://dopt.gov.in/sites/default/files/Official_dealing_consolidation13092022_0.pdf' },
    { label: 'GAD corrigendum dated 28 April 2026 to the circular of 20 November 2025 on courtesy to legislators and MPs', url: 'https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/Marathi/202604281126359307.pdf' },
    { label: 'Lok Sabha Bulletin Part II, 13 August 2024: declaration of assets and liabilities within 90 days (Section 75A)', url: 'https://eparlib.nic.in/bitstream/123456789/2977177/1/794-795_ls_b2_18_13082024.pdf' },
    { label: 'Form 26 affidavit (Rule 4A), Chief Electoral Officer Puducherry', url: 'https://ceopuducherry.py.gov.in/admin/forms/form_26_english.pdf' },
    { label: 'Election Commission of India: Atlas 2024, candidate expenditure limits (Maharashtra Lok Sabha ₹ 95 lakh)', url: 'https://www.eci.gov.in/EBooks/atlas-2024/files/basic-html/page129.html' },
    { label: 'Chief Electoral Officer Delhi: election expenditure monitoring (Sections 77, 78, 10A)', url: 'https://ceodelhi.gov.in/PDFFolders/TrgMaterial/Expenditure_Monitoring.pdf' },
    { label: 'Representation of the People Act 1951 (India Code) (Sections 8, 9A)', url: 'https://www.indiacode.nic.in/bitstream/123456789/2096/1/Rp1951.pdf' },
    { label: 'Ministry of Parliamentary Affairs: Salary, Allowances and Pension of Members of Parliament Act 1954, as amended up to 2022 (five-yearly revision from 1 April 2023, Sections 3 and 8A)', url: 'https://www.mpa.gov.in/sites/default/files/Updated%20version%20of%20MSA%20Act%20and%20rules%20made%20thereunder.pdf' },
    { label: 'Rajya Sabha Secretariat: General Information for Members 2024 (asset declaration within 90 days of oath)', url: 'https://sansad.in/uploads/General_Information_2024_d12b6ff58c.pdf' },
    { label: 'All India Radio News, 24 March 2025: MPs\' salary, daily allowance and pension revised from 1 April 2023', url: 'https://www.newsonair.gov.in/centre-notifies-hike-in-salary-allowance-pension-for-mps' },
    { label: 'Ministry of Parliamentary Affairs notification G.S.R. 188(E), 21 March 2025 (copy on staffnews.in)', url: 'https://www.staffnews.in/wp-content/uploads/2025/03/MP-Salary-Pension-261888.pdf' },
  ],
  checkedOn: '2026-12-04',
};
