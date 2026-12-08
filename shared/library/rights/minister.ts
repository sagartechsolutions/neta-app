// Rights and duties of a Minister or Minister of State in the Government of Maharashtra.
// Every number, article and section number here was read on the source listed in `sources` on the checkedOn date.
import { T, type RightsDoc } from '../types';

export const RIGHTS_MINISTER: RightsDoc = {
  id: 'minister',
  levels: ['minister'],
  kind: 'position',
  title: T('Minister and Minister of State (State Government)', 'मंत्री व राज्यमंत्री (राज्य शासन)', 'मंत्री और राज्य मंत्री (राज्य सरकार)'),
  law: T(
    'Constitution of India (Articles 163 to 167 and 177), Maharashtra Ministers\' Salaries and Allowances Act 1956, Code of Conduct for Ministers',
    'भारताचे संविधान (अनुच्छेद 163 ते 167 व 177), महाराष्ट्र मंत्री वेतन व भत्ते अधिनियम 1956, मंत्र्यांसाठी आचारसंहिता',
    'भारत का संविधान (अनुच्छेद 163 से 167 और 177), महाराष्ट्र मंत्री वेतन और भत्ते अधिनियम 1956, मंत्रियों के लिए आचार संहिता',
  ),
  sections: [
    {
      heading: T('The post in brief', 'पदाची थोडक्यात माहिती', 'पद की संक्षिप्त जानकारी'),
      points: [
        T(
          'The Governor appoints the Chief Minister, and appoints the other ministers on the advice of the Chief Minister. Ministers hold office during the pleasure of the Governor. (Article 164)',
          'राज्यपाल मुख्यमंत्र्यांची नियुक्ती करतात आणि मुख्यमंत्र्यांच्या सल्ल्याने इतर मंत्र्यांची नियुक्ती करतात. राज्यपालांची मर्जी असेपर्यंत मंत्री पदावर राहतात. (अनुच्छेद 164)',
          'राज्यपाल मुख्यमंत्री की नियुक्ति करते हैं और मुख्यमंत्री की सलाह पर अन्य मंत्रियों की नियुक्ति करते हैं. मंत्री तब तक पद पर रहते हैं जब तक राज्यपाल चाहें (प्रसादपर्यंत). (अनुच्छेद 164)',
        ),
        T(
          'Before taking office, the Governor gives you the oath of office and the oath of secrecy. (Article 164)',
          'पदभार घेण्यापूर्वी राज्यपाल आपल्याला पद व गोपनीयतेची शपथ देतात. (अनुच्छेद 164)',
          'पद ग्रहण करने से पहले राज्यपाल आपको पद और गोपनीयता की शपथ दिलाते हैं. (अनुच्छेद 164)',
        ),
        T(
          'A minister who is not a member of either House of the State Legislature for six months in a row stops being a minister at the end of that period. (Article 164)',
          'सलग सहा महिने राज्य विधानमंडळाच्या कोणत्याही सभागृहाचे सदस्य नसलेले मंत्री त्या कालावधीनंतर मंत्री राहत नाहीत. (अनुच्छेद 164)',
          'लगातार छह महीने तक राज्य विधानमंडल के किसी भी सदन का सदस्य न रहने वाला मंत्री उस अवधि के बाद मंत्री नहीं रहता. (अनुच्छेद 164)',
        ),
        T(
          'The Council of Ministers, with the Chief Minister at its head, aids and advises the Governor, except where the Constitution leaves a matter to the Governor\'s discretion. (Article 163)',
          'संविधानाने राज्यपालांच्या स्वविवेकावर सोडलेल्या बाबी वगळता, मुख्यमंत्र्यांच्या नेतृत्वाखालील मंत्रिपरिषद राज्यपालांना साहाय्य व सल्ला देते. (अनुच्छेद 163)',
          'मुख्यमंत्री के नेतृत्व वाली मंत्रिपरिषद राज्यपाल को सहायता और सलाह देती है, सिवाय उन मामलों के जो संविधान ने राज्यपाल के विवेक पर छोड़े हैं. (अनुच्छेद 163)',
        ),
        T(
          'Being a minister is not an office of profit. It does not cost you your seat in the Legislature. (Article 191, and Section 13 of the Ministers\' Salaries Act)',
          'मंत्रिपद हे लाभाचे पद नाही. त्यामुळे विधानमंडळातील आपले सदस्यत्व जात नाही. (अनुच्छेद 191, आणि मंत्री वेतन अधिनियमाचे कलम 13)',
          'मंत्री पद लाभ का पद नहीं है. इससे विधानमंडल में आपकी सदस्यता नहीं जाती. (अनुच्छेद 191, और मंत्री वेतन अधिनियम की धारा 13)',
        ),
      ],
    },
    {
      heading: T('The Council of Ministers', 'मंत्रिपरिषद', 'मंत्रिपरिषद'),
      points: [
        T(
          'The Council of Ministers, including the Chief Minister, cannot exceed 15% of the members of the Legislative Assembly, and cannot be fewer than 12. With 288 members in the Maharashtra Legislative Assembly, the ceiling is 43. (Article 164)',
          'मुख्यमंत्र्यांसह मंत्रिपरिषदेची संख्या विधानसभा सदस्यसंख्येच्या 15% पेक्षा जास्त आणि 12 पेक्षा कमी असू शकत नाही. महाराष्ट्र विधानसभेचे 288 सदस्य असल्याने कमाल मर्यादा 43 मंत्री इतकी आहे. (अनुच्छेद 164)',
          'मुख्यमंत्री सहित मंत्रिपरिषद की संख्या विधानसभा सदस्यों के 15% से अधिक और 12 से कम नहीं हो सकती. महाराष्ट्र विधानसभा में 288 सदस्य होने से अधिकतम सीमा 43 मंत्री है. (अनुच्छेद 164)',
        ),
        T(
          'A member disqualified for defection under the Tenth Schedule cannot be made a minister until the end of the term for which he was elected. If he contests an election before that and is declared elected, the bar ends on that date. (Article 164)',
          'दहाव्या अनुसूचीनुसार पक्षांतरामुळे अपात्र ठरलेल्या सदस्याला त्याच्या सदस्यत्वाची मुदत संपेपर्यंत मंत्री करता येत नाही. त्याआधी तो निवडणूक लढवून निवडून आल्याचे घोषित झाल्यास, त्या दिवशी ही बंदी संपते. (अनुच्छेद 164)',
          'दसवीं अनुसूची के तहत दल-बदल के कारण अयोग्य सदस्य को उसकी सदस्यता की अवधि समाप्त होने तक मंत्री नहीं बनाया जा सकता. उससे पहले वह चुनाव लड़कर निर्वाचित घोषित हो जाए, तो उसी दिन यह रोक समाप्त होती है. (अनुच्छेद 164)',
        ),
        T(
          'The Council of Ministers is collectively responsible to the Legislative Assembly. (Article 164) In practice, once the Cabinet decides, every minister stands by the decision in public and in the House.',
          'मंत्रिपरिषद विधानसभेला सामूहिकरीत्या जबाबदार असते. (अनुच्छेद 164) प्रत्यक्षात, मंत्रिमंडळाने निर्णय घेतल्यानंतर प्रत्येक मंत्री जाहीरपणे व सभागृहात त्या निर्णयाच्या पाठीशी उभा राहतो.',
          'मंत्रिपरिषद विधानसभा के प्रति सामूहिक रूप से उत्तरदायी है. (अनुच्छेद 164) व्यवहार में, मंत्रिमंडल के निर्णय के बाद हर मंत्री सार्वजनिक रूप से और सदन में उस निर्णय के साथ खड़ा रहता है.',
        ),
        T(
          'The Chief Minister must tell the Governor all decisions of the Council of Ministers. If the Governor asks, a matter decided by one minister alone must be placed before the Council. (Article 167)',
          'मंत्रिपरिषदेचे सर्व निर्णय मुख्यमंत्र्यांनी राज्यपालांना कळवले पाहिजेत. राज्यपालांनी सांगितल्यास एकाच मंत्र्याने घेतलेला निर्णय मंत्रिपरिषदेसमोर ठेवावा लागतो. (अनुच्छेद 167)',
          'मुख्यमंत्री को मंत्रिपरिषद के सभी निर्णय राज्यपाल को बताने होते हैं. राज्यपाल कहें तो किसी एक मंत्री द्वारा लिया गया निर्णय मंत्रिपरिषद के सामने रखना होता है. (अनुच्छेद 167)',
        ),
      ],
    },
    {
      heading: T('How government business is run', 'शासनाचे कामकाज कसे चालते', 'सरकार का काम कैसे चलता है'),
      points: [
        T(
          'Every executive action of the State Government is taken in the name of the Governor. (Article 166)',
          'राज्य शासनाची प्रत्येक कार्यकारी कृती राज्यपालांच्या नावाने केली जाते. (अनुच्छेद 166)',
          'राज्य सरकार की हर कार्यकारी कार्रवाई राज्यपाल के नाम से की जाती है. (अनुच्छेद 166)',
        ),
        T(
          'The Governor makes the Rules of Business, which divide the work of the Government among ministers. You decide matters of the departments given to you, within these rules. (Article 166)',
          'राज्यपाल शासनाच्या कामकाजाचे नियम करतात आणि त्यानुसार शासनाचे काम मंत्र्यांमध्ये वाटले जाते. आपल्याला दिलेल्या विभागांचे निर्णय आपण या नियमांच्या चौकटीत घेता. (अनुच्छेद 166)',
          'राज्यपाल सरकार के कामकाज के नियम बनाते हैं, जिनसे सरकार का काम मंत्रियों में बाँटा जाता है. आपको दिए गए विभागों के निर्णय आप इन नियमों के भीतर लेते हैं. (अनुच्छेद 166)',
        ),
        T(
          'Courts cannot inquire whether, or what, advice the ministers gave to the Governor. (Article 163)',
          'मंत्र्यांनी राज्यपालांना सल्ला दिला का आणि कोणता दिला, याची चौकशी न्यायालयात होऊ शकत नाही. (अनुच्छेद 163)',
          'मंत्रियों ने राज्यपाल को सलाह दी या नहीं, और क्या दी, इसकी जाँच न्यायालय में नहीं हो सकती. (अनुच्छेद 163)',
        ),
        T(
          'Orders, circulars and Government Resolutions (GR) are signed by an officer "by order and in the name of the Governor of Maharashtra", and are authenticated as the Governor\'s rules require. (Article 166)',
          'आदेश, परिपत्रके आणि शासन निर्णय (GR) "महाराष्ट्राचे राज्यपाल यांच्या आदेशानुसार व नावाने" अधिकाऱ्यांच्या स्वाक्षरीने निघतात आणि राज्यपालांच्या नियमांनुसार प्रमाणित होतात. (अनुच्छेद 166)',
          'आदेश, परिपत्र और शासन निर्णय (GR) "महाराष्ट्र के राज्यपाल के आदेश से और उनके नाम से" अधिकारी के हस्ताक्षर से जारी होते हैं और राज्यपाल के नियमों के अनुसार प्रमाणित होते हैं. (अनुच्छेद 166)',
        ),
      ],
    },
    {
      heading: T('In the House', 'सभागृहात', 'सदन में'),
      points: [
        T(
          'You may speak and take part in both the Assembly and the Council, but you vote only in the House of which you are a member. (Article 177)',
          'आपण विधानसभा व विधानपरिषद या दोन्ही सभागृहांत बोलू शकता व कामकाजात भाग घेऊ शकता, पण मत फक्त ज्या सभागृहाचे सदस्य आहात तेथेच देता. (अनुच्छेद 177)',
          'आप विधानसभा और विधान परिषद दोनों सदनों में बोल सकते हैं और भाग ले सकते हैं, पर मत केवल उसी सदन में देते हैं जिसके आप सदस्य हैं. (अनुच्छेद 177)',
        ),
        T(
          'You answer members\' questions on your departments, both oral (starred) and written (unstarred). Answers must be correct and complete, because they are on the record of the House.',
          'आपल्या विभागांविषयीच्या सदस्यांच्या तारांकित (तोंडी) व अतारांकित (लेखी) प्रश्नांना आपण उत्तर देता. ही उत्तरे सभागृहाच्या नोंदीवर जातात, म्हणून ती अचूक व पूर्ण असावीत.',
          'आप अपने विभागों से जुड़े सदस्यों के तारांकित (मौखिक) और अतारांकित (लिखित) प्रश्नों के उत्तर देते हैं. ये उत्तर सदन के रिकॉर्ड पर जाते हैं, इसलिए सही और पूरे होने चाहिए.',
        ),
        T(
          'On a calling attention notice you make a statement in the House: Assembly Rule 105, Council Rule 101. In the Council you also make statements on notices under Rule 93.',
          'लक्षवेधी सूचनेवर आपण सभागृहात निवेदन करता: विधानसभा नियम 105, विधानपरिषद नियम 101. विधानपरिषदेत नियम 93 अन्वये सूचनांवरही निवेदन करावे लागते.',
          'ध्यानाकर्षण (लक्षवेधी) सूचना पर आप सदन में वक्तव्य देते हैं: विधानसभा नियम 105, विधान परिषद नियम 101. विधान परिषद में नियम 93 के तहत सूचनाओं पर भी वक्तव्य देना होता है.',
        ),
        T(
          'Demands for grants for your departments go to the Assembly for vote. No demand can be made except on the recommendation of the Governor. (Article 203)',
          'आपल्या विभागांच्या अनुदान मागण्या मतदानासाठी विधानसभेसमोर जातात. राज्यपालांच्या शिफारशीशिवाय कोणतीही अनुदान मागणी करता येत नाही. (अनुच्छेद 203)',
          'आपके विभागों की अनुदान माँगें मतदान के लिए विधानसभा के सामने जाती हैं. राज्यपाल की सिफारिश के बिना कोई अनुदान माँग नहीं की जा सकती. (अनुच्छेद 203)',
        ),
        T(
          'A minister is not a private member, so you do not bring private members\' Bills or resolutions. Government Bills on your subjects are moved by you.',
          'मंत्री हे अशासकीय सदस्य नसतात, त्यामुळे आपण अशासकीय विधेयक किंवा ठराव मांडत नाही. आपल्या विषयांवरील शासकीय विधेयके आपण मांडता.',
          'मंत्री गैर-सरकारी सदस्य नहीं होते, इसलिए आप गैर-सरकारी सदस्यों के विधेयक या संकल्प नहीं लाते. आपके विषयों के सरकारी विधेयक आप पेश करते हैं.',
        ),
      ],
    },
    {
      heading: T('Guardian minister and the district', 'पालकमंत्री आणि जिल्हा', 'पालक मंत्री और जिला'),
      points: [
        T(
          'The minister in charge of a district (guardian minister, पालकमंत्री) is the Chairperson of its District Planning Committee. The Collector is the Member Secretary. (Section 3, District Planning Committees Act 1998)',
          'जिल्ह्याचे प्रभारी मंत्री (पालकमंत्री) त्या जिल्हा नियोजन समितीचे अध्यक्ष असतात. जिल्हाधिकारी सदस्य सचिव असतात. (कलम 3, जिल्हा नियोजन समिती अधिनियम 1998)',
          'जिले के प्रभारी मंत्री (पालक मंत्री) उस जिला योजना समिति के अध्यक्ष होते हैं. जिलाधिकारी सदस्य सचिव होते हैं. (धारा 3, जिला योजना समिति अधिनियम 1998)',
        ),
        T(
          'Where the State Government gives it these functions, the Committee consolidates the plans of panchayats and municipalities, prepares the draft district plan, and sends the approved draft to the State Government through you as Chairperson. (Section 10)',
          'राज्य शासनाने ही कामे सोपवली असल्यास समिती पंचायती व नगरपालिकांच्या योजना एकत्र करते, जिल्ह्याचा प्रारूप विकास आराखडा तयार करते आणि मंजूर प्रारूप अध्यक्ष म्हणून आपल्यामार्फत राज्य शासनाकडे पाठवते. (कलम 10)',
          'राज्य सरकार ने ये काम सौंपे हों तो समिति पंचायतों और नगरपालिकाओं की योजनाएँ एकत्र करती है, जिले की प्रारूप विकास योजना बनाती है और स्वीकृत प्रारूप अध्यक्ष के रूप में आपके माध्यम से राज्य सरकार को भेजती है. (धारा 10)',
        ),
        T(
          'MPs and MLAs of the district sit in the Committee as members or special invitees. Give each of them a fair hearing, whatever their party.',
          'जिल्ह्यातील खासदार व आमदार समितीत सदस्य किंवा विशेष निमंत्रित असतात. पक्ष कोणताही असो, प्रत्येकाचे म्हणणे योग्य प्रकारे ऐकून घ्या.',
          'जिले के सांसद और विधायक समिति में सदस्य या विशेष आमंत्रित होते हैं. दल कोई भी हो, हर एक की बात उचित तरीके से सुनें.',
        ),
        T(
          'If you cannot attend a meeting, the members present elect one of themselves to preside. (Section 3)',
          'आपण बैठकीला उपस्थित राहू शकत नसल्यास उपस्थित सदस्य आपल्यापैकी एकाला अध्यक्षस्थानी निवडतात. (कलम 3)',
          'आप बैठक में उपस्थित न हो सकें तो उपस्थित सदस्य अपने में से एक को अध्यक्षता के लिए चुनते हैं. (धारा 3)',
        ),
      ],
    },
    {
      heading: T('Code of conduct for ministers', 'मंत्र्यांसाठी आचारसंहिता', 'मंत्रियों के लिए आचार संहिता'),
      points: [
        T(
          'Within two months of taking office, give the Chief Minister details of the assets, liabilities and business interests of yourself and your family.',
          'पदभार घेतल्यापासून दोन महिन्यांत स्वतःची व कुटुंबाची मालमत्ता, दायित्वे (देणी) आणि व्यावसायिक हितसंबंध यांचा तपशील मुख्यमंत्र्यांना द्यावा.',
          'पद ग्रहण करने के दो महीने के भीतर अपनी और परिवार की संपत्ति, देनदारियों और व्यावसायिक हितों का विवरण मुख्यमंत्री को दें.',
        ),
        T(
          'Every year, by 31 August, give a declaration of your assets and liabilities for the previous financial year.',
          'दरवर्षी 31 ऑगस्टपर्यंत मागील आर्थिक वर्षाच्या मालमत्ता व दायित्वांचे विवरणपत्र द्यावे.',
          'हर वर्ष 31 अगस्त तक पिछले वित्तीय वर्ष की संपत्ति और देनदारियों की घोषणा दें.',
        ),
        T(
          'Give up the running and management of any business you had before becoming minister. You may keep the ownership.',
          'मंत्री होण्यापूर्वी असलेल्या व्यवसायाचे कामकाज व व्यवस्थापन यांच्याशी असलेले सर्व संबंध सोडावेत. मालकी मात्र ठेवता येते.',
          'मंत्री बनने से पहले के व्यवसाय के संचालन और प्रबंधन से सभी संबंध छोड़ें. स्वामित्व आप रख सकते हैं.',
        ),
        T(
          'If that business supplies goods or services to the Government, or depends mainly on Government licences or permits, give up both ownership and management. Make sure your family does not start or join such a business.',
          'तो व्यवसाय शासनाला वस्तू किंवा सेवा पुरवत असेल, किंवा मुख्यतः शासकीय परवाने व परवानग्यांवर चालत असेल, तर मालकी व व्यवस्थापन दोन्ही सोडावे. असा व्यवसाय कुटुंबीय सुरू करणार नाहीत किंवा त्यात सहभागी होणार नाहीत, याची काळजी घ्यावी.',
          'वह व्यवसाय सरकार को सामान या सेवाएँ देता हो, या मुख्य रूप से सरकारी लाइसेंस और परमिट पर चलता हो, तो स्वामित्व और प्रबंधन दोनों छोड़ें. ध्यान रखें कि परिवार ऐसा व्यवसाय शुरू न करे या उसमें भाग न ले.',
        ),
        T(
          'Do not accept contributions for any purpose, political, charitable or other. You may help raise funds only for registered societies, charitable bodies, recognised institutions and political parties, and the money must go to their office-bearers, not to you.',
          'राजकीय, धर्मादाय किंवा अन्य कोणत्याही कारणासाठी देणग्या स्वीकारू नयेत. निधी गोळा करण्यास फक्त नोंदणीकृत संस्था, धर्मादाय संस्था, मान्यताप्राप्त संस्था व राजकीय पक्ष यांच्यासाठीच मदत करता येते, आणि ती रक्कम आपल्याकडे न येता त्यांच्या पदाधिकाऱ्यांकडे जमा झाली पाहिजे.',
          'राजनीतिक, धर्मार्थ या किसी अन्य कारण से चंदा स्वीकार न करें. धन जुटाने में मदद केवल पंजीकृत संस्थाओं, धर्मार्थ संस्थाओं, मान्यता प्राप्त संस्थानों और राजनीतिक दलों के लिए कर सकते हैं, और पैसा आपके पास नहीं, उनके पदाधिकारियों के पास जाना चाहिए.',
        ),
        T(
          'Do not accept valuable gifts except from close relatives. Neither you nor your family should accept gifts from anyone who has official dealings with you.',
          'जवळच्या नातेवाइकांखेरीज इतरांकडून मौल्यवान भेटवस्तू स्वीकारू नयेत. ज्यांचे आपल्याशी शासकीय कामकाज आहे, त्यांच्याकडून आपण किंवा आपल्या कुटुंबीयांनी कोणतीही भेटवस्तू स्वीकारू नये.',
          'करीबी रिश्तेदारों को छोड़कर किसी से मूल्यवान उपहार स्वीकार न करें. जिनका आपसे सरकारी काम पड़ता है, उनसे न आप उपहार लें, न आपका परिवार.',
        ),
        T(
          'On tour, stay as far as possible in your own or Government accommodation, or in a recognised hotel.',
          'दौऱ्यावर असताना शक्यतो स्वतःच्या किंवा शासकीय निवासात (विश्रामगृह), किंवा मान्यताप्राप्त हॉटेलमध्ये मुक्काम करावा.',
          'दौरे पर यथासंभव अपने या सरकारी आवास (विश्राम गृह) में, या मान्यता प्राप्त होटल में ठहरें.',
        ),
        T(
          'This Code is issued by the Union Ministry of Home Affairs for both Union and State ministers. It is not an Act of the Legislature; for a State minister, the declarations under it go to the Chief Minister.',
          'ही आचारसंहिता केंद्रीय गृह मंत्रालयाने केंद्र व राज्य अशा दोन्ही मंत्र्यांसाठी जारी केली आहे. ही संहिता विधानमंडळाने केलेला कायदा नाही; राज्याच्या मंत्र्यांची विवरणपत्रे मुख्यमंत्र्यांकडे दिली जातात.',
          'यह आचार संहिता केंद्रीय गृह मंत्रालय ने केंद्र और राज्य दोनों के मंत्रियों के लिए जारी की है. यह विधानमंडल का अधिनियम नहीं है; राज्य के मंत्री की घोषणाएँ मुख्यमंत्री को दी जाती हैं.',
        ),
      ],
    },
    {
      heading: T('What can cost you the post', 'मंत्रिपद कशामुळे जाऊ शकते', 'मंत्री पद किन कारणों से जा सकता है'),
      points: [
        T(
          'You hold office during the pleasure of the Governor, who appoints ministers on the advice of the Chief Minister. (Article 164)',
          'राज्यपालांची मर्जी असेपर्यंत आपण पदावर असता. राज्यपाल मुख्यमंत्र्यांच्या सल्ल्याने मंत्र्यांची नियुक्ती करतात. (अनुच्छेद 164)',
          'आप तब तक पद पर रहते हैं जब तक राज्यपाल चाहें (प्रसादपर्यंत). राज्यपाल मुख्यमंत्री की सलाह पर मंत्रियों की नियुक्ति करते हैं. (अनुच्छेद 164)',
        ),
        T(
          'The Council of Ministers is collectively responsible to the Assembly. (Article 164) By settled practice, if it loses the confidence of the Assembly, the whole Council, including you, has to resign.',
          'मंत्रिपरिषद विधानसभेला सामूहिकरीत्या जबाबदार असते. (अनुच्छेद 164) प्रस्थापित प्रथेनुसार, विधानसभेचा विश्वास गमावल्यास आपल्यासह संपूर्ण मंत्रिपरिषदेला राजीनामा द्यावा लागतो.',
          'मंत्रिपरिषद विधानसभा के प्रति सामूहिक रूप से उत्तरदायी है. (अनुच्छेद 164) स्थापित परंपरा के अनुसार, विधानसभा का विश्वास खोने पर आप सहित पूरी मंत्रिपरिषद को इस्तीफ़ा देना पड़ता है.',
        ),
        T(
          'If you are not a member of the Legislature for six months in a row, you stop being a minister. (Article 164)',
          'सलग सहा महिने विधानमंडळाचे सदस्य नसल्यास आपले मंत्रिपद संपते. (अनुच्छेद 164)',
          'लगातार छह महीने विधानमंडल के सदस्य न रहने पर आपका मंत्री पद समाप्त हो जाता है. (अनुच्छेद 164)',
        ),
        T(
          'Everything that can cost an MLA or MLC the seat applies to you as a member too: disqualification under Article 191, conviction under Section 8 of the RP Act 1951, defection under the Tenth Schedule. See the MLA and MLC notes.',
          'विधानसभा किंवा विधानपरिषद सदस्याचे सदस्यत्व ज्या कारणांनी जाऊ शकते ती सर्व कारणे सदस्य म्हणून आपल्यालाही लागू आहेत: अनुच्छेद 191 नुसार अपात्रता, लोकप्रतिनिधित्व अधिनियम 1951 च्या कलम 8 नुसार दोषसिद्धी, दहाव्या अनुसूचीनुसार पक्षांतर. विधानसभा व विधानपरिषद सदस्यांविषयीची माहिती पाहा.',
          'विधायक या विधान परिषद सदस्य की सदस्यता जिन कारणों से जा सकती है, वे सब सदस्य के रूप में आप पर भी लागू हैं: अनुच्छेद 191 के तहत अयोग्यता, लोक प्रतिनिधित्व अधिनियम 1951 की धारा 8 के तहत दोषसिद्धि, दसवीं अनुसूची के तहत दल-बदल. विधानसभा और विधान परिषद सदस्यों की जानकारी देखें.',
        ),
        T(
          'A member disqualified for defection cannot be appointed a minister again until that term ends, or until he is declared elected in an election held before then. (Article 164)',
          'पक्षांतरामुळे अपात्र ठरलेल्या सदस्याची ती मुदत संपेपर्यंत, किंवा त्याआधीच्या निवडणुकीत तो निवडून आल्याचे घोषित होईपर्यंत, पुन्हा मंत्री म्हणून नियुक्ती होऊ शकत नाही. (अनुच्छेद 164)',
          'दल-बदल के कारण अयोग्य सदस्य को उस अवधि के अंत तक, या उससे पहले हुए चुनाव में निर्वाचित घोषित होने तक, दोबारा मंत्री नियुक्त नहीं किया जा सकता. (अनुच्छेद 164)',
        ),
      ],
    },
    {
      heading: T('Pay, allowances and facilities', 'वेतन, भत्ते व सुविधा', 'वेतन, भत्ते और सुविधाएँ'),
      points: [
        T(
          'Ministers\' salaries and allowances are fixed by the State Legislature by law: the Maharashtra Ministers\' Salaries and Allowances Act 1956. (Article 164)',
          'मंत्र्यांचे वेतन व भत्ते राज्य विधानमंडळ कायद्याने ठरवते: महाराष्ट्र मंत्री वेतन व भत्ते अधिनियम 1956. (अनुच्छेद 164)',
          'मंत्रियों का वेतन और भत्ते राज्य विधानमंडल कानून द्वारा तय करता है: महाराष्ट्र मंत्री वेतन और भत्ते अधिनियम 1956. (अनुच्छेद 164)',
        ),
        T(
          'A Minister (including the Chief Minister) gets a salary equal to the basic pay and dearness allowance of the Chief Secretary. A Minister of State gets that of an Additional Chief Secretary. When their pay is revised, yours changes with it. (Section 3)',
          'मंत्र्यांना (मुख्यमंत्र्यांसह) मुख्य सचिवांच्या मूळ वेतन व महागाई भत्त्याइतके वेतन मिळते. राज्यमंत्र्यांना अपर मुख्य सचिवांच्या मूळ वेतन व महागाई भत्त्याइतके वेतन मिळते. त्यांच्या वेतनात सुधारणा झाली की आपल्या वेतनातही ती लागू होते. (कलम 3)',
          'मंत्री (मुख्यमंत्री सहित) को मुख्य सचिव के मूल वेतन और महंगाई भत्ते के बराबर वेतन मिलता है. राज्य मंत्री को अपर मुख्य सचिव के बराबर. उनके वेतन में संशोधन होने पर आपका वेतन भी उसी के अनुसार बदलता है. (धारा 3)',
        ),
        T(
          'The Act also provides a residence in Mumbai or a house allowance, a car, travel and daily allowance on tour, and free medical treatment for you and your dependent family members. (Sections 4, 5, 9 and 10)',
          'याच अधिनियमानुसार मुंबईत निवासस्थान किंवा घरभाडे भत्ता, वाहन, दौऱ्यावर प्रवास व दैनिक भत्ता, आणि आपल्यासाठी व आपल्यावर अवलंबून असलेल्या कुटुंबीयांसाठी मोफत वैद्यकीय उपचार मिळतात. (कलम 4, 5, 9 व 10)',
          'इसी अधिनियम के तहत मुंबई में आवास या मकान भत्ता, वाहन, दौरे पर यात्रा और दैनिक भत्ता, और आपके और आप पर आश्रित परिवार के सदस्यों के लिए मुफ्त चिकित्सा मिलती है. (धारा 4, 5, 9 और 10)',
        ),
        T(
          'While you are a minister you do not draw a member\'s salary and allowances as a legislator. (Section 12; also Section 7 of the Legislature Members\' Salaries Act)',
          'मंत्री असताना आपल्याला विधानमंडळ सदस्य म्हणून वेतन व भत्ते मिळत नाहीत. (कलम 12; तसेच विधानमंडळ सदस्य वेतन अधिनियमाचे कलम 7)',
          'मंत्री रहते हुए आपको विधायक के रूप में सदस्य का वेतन और भत्ते नहीं मिलते. (धारा 12; साथ ही विधानमंडल सदस्य वेतन अधिनियम की धारा 7)',
        ),
        T(
          'For the current amounts and facilities, ask the General Administration Department, which handles the budget for the Council of Ministers.',
          'सध्याच्या रकमा व सुविधांसाठी सामान्य प्रशासन विभागाकडे विचारणा करा. मंत्रिपरिषदेचा अर्थसंकल्पीय खर्च याच विभागाकडे असतो.',
          'वर्तमान राशियों और सुविधाओं के लिए सामान्य प्रशासन विभाग से पूछें. मंत्रिपरिषद का बजट इसी विभाग के पास होता है.',
        ),
      ],
    },
    {
      heading: T('Good practice', 'चांगली कार्यपद्धती', 'अच्छी कार्यपद्धति'),
      points: [
        T(
          'Keep your own interests apart from your official decisions. If a matter touches you or your family, say so and stay out of the decision.',
          'आपले खासगी हितसंबंध व शासकीय निर्णय वेगळे ठेवा. एखाद्या प्रकरणात आपला किंवा कुटुंबाचा संबंध असल्यास तसे स्पष्ट सांगा आणि त्या निर्णयापासून दूर राहा.',
          'अपने निजी हितों को सरकारी निर्णयों से अलग रखें. किसी मामले में आपका या परिवार का संबंध हो तो स्पष्ट बताएँ और उस निर्णय से दूर रहें.',
        ),
        T(
          'Give your directions to officers in writing on the file, and let them record their views freely.',
          'अधिकाऱ्यांना सूचना फाइलवर लेखी द्या, आणि त्यांना आपले मत मोकळेपणाने नोंदवू द्या.',
          'अधिकारियों को निर्देश फ़ाइल पर लिखित में दें, और उन्हें अपनी राय खुलकर दर्ज करने दें.',
        ),
        T(
          'Keep the oath of secrecy: do not reveal Cabinet papers or decisions before they are made public.',
          'गोपनीयतेची शपथ पाळा: मंत्रिमंडळाची कागदपत्रे किंवा निर्णय जाहीर होण्यापूर्वी उघड करू नका.',
          'गोपनीयता की शपथ का पालन करें: मंत्रिमंडल के कागज़ात या निर्णय सार्वजनिक होने से पहले प्रकट न करें.',
        ),
        T(
          'As guardian minister, hold District Planning Committee meetings in time, and treat the works asked for by members of every party fairly.',
          'पालकमंत्री म्हणून जिल्हा नियोजन समितीच्या बैठका वेळेवर घ्या, आणि सर्व पक्षांच्या सदस्यांनी सुचवलेल्या कामांना न्याय्य वागणूक द्या.',
          'पालक मंत्री के रूप में जिला योजना समिति की बैठकें समय पर करें, और सभी दलों के सदस्यों द्वारा सुझाए कामों के साथ न्यायपूर्ण व्यवहार करें.',
        ),
        T(
          'File the declarations under the Code of Conduct on time, every year.',
          'आचारसंहितेनुसारची विवरणपत्रे दरवर्षी वेळेवर द्या.',
          'आचार संहिता के अनुसार घोषणाएँ हर वर्ष समय पर दें.',
        ),
      ],
    },
  ],
  sources: [
    { label: 'Constitution of India, Article 164 (appointment, size limit, collective responsibility, oath, six months, salaries)', url: 'https://www.constitutionofindia.net/articles/article-164-other-provisions-as-to-ministers/' },
    { label: 'Constitution of India, Article 163 (Council of Ministers to aid and advise the Governor)', url: 'https://www.constitutionofindia.net/articles/article-163-council-of-ministers-to-aid-and-advise-governor/' },
    { label: 'Constitution of India, Article 166 (conduct of business, rules of business)', url: 'https://www.constitutionofindia.net/articles/article-166-conduct-of-business-of-the-government-of-a-state/' },
    { label: 'Constitution of India, Article 167 (duties of the Chief Minister towards the Governor)', url: 'https://www.constitutionofindia.net/articles/article-167-duties-of-chief-minister-as-respects-the-furnishing-of-information-to-governor-etc/' },
    { label: 'Constitution of India, Article 177 (ministers may speak in both Houses)', url: 'https://www.constitutionofindia.net/articles/article-177-rights-of-ministers-and-advocate-general-as-respects-the-houses/' },
    { label: 'Constitution of India, Article 191 (minister not an office of profit)', url: 'https://www.constitutionofindia.net/articles/article-191-disqualifications-for-membership/' },
    { label: 'Constitution of India, Article 203 (demands for grants on recommendation of the Governor)', url: 'https://www.constitutionofindia.net/articles/article-203-procedure-in-legislature-with-respect-to-estimates/' },
    { label: 'Election Commission of India: Maharashtra Assembly general election 2024 results (288 seats)', url: 'https://results.eci.gov.in/ResultAcGenNov2024/partywiseresult-S13.htm' },
    { label: 'Maharashtra Legislative Assembly order of the day, monsoon session 2025, day 18 (Rule 105 calling attention)', url: 'https://mls.org.in/PDF2025/monsoon/OOD/18-ASSEMBLY.pdf' },
    { label: 'Maharashtra Legislative Council order of the day, monsoon session 2025, day 10 (Rules 93 and 101)', url: 'https://mls.org.in/PDF2025/monsoon/OOD/10-COUNCIL.pdf' },
    { label: 'Maharashtra District Planning Committees (Constitution and Functions) Act 1998 (India Code)', url: 'https://www.indiacode.nic.in/bitstream/123456789/19817/1/the_maharashtra_district_planning_committees_%28constitution_and_functions%29_act%2c_1998..pdf' },
    { label: 'Ministry of Home Affairs: Code of Conduct for Ministers (both Union and State)', url: 'https://xn--i1b5bzbybhfo5c8b4bxh.xn--11b7cb3a6a.xn--h2brj9c/sites/default/files/2023-03/CodeofConduct2021_29072021%5B1%5D%5B1%5D.pdf' },
    { label: 'Lok Sabha unstarred question 6329, 4 May 2010: Code of Conduct for Ministers (two months, 31 August)', url: 'https://eparlib.nic.in/bitstream/123456789/583475/1/87783.pdf' },
    { label: 'Maharashtra Ministers\' Salaries and Allowances Act 1956 (India Code)', url: 'https://www.indiacode.nic.in/bitstream/123456789/17281/1/ministers_salaries_act_%281%29.pdf' },
    { label: 'Maharashtra Act XLIV of 2022 (salaries amendment; changes only Section 10C of the Ministers\' Act, not Section 3)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/202502082051519440.pdf' },
    { label: 'Maharashtra Legislature Members\' Salaries and Allowances Act 1956, Section 7 (Law and Judiciary Department)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/20250206610242539.pdf' },
    { label: 'Maharashtra Budget 2021-22: major head 2013 Council of Ministers under the General Administration Department (Demand A-1)', url: 'https://mls.org.in/budget-2021/pdf/Part-II-Major%20Head-cum-Dept.wise%20Summary%20of%20Exp%20&%20Public%20AC.pdf' },
    { label: 'GAD corrigendum dated 28 April 2026 (form "by order and in the name of the Governor of Maharashtra")', url: 'https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/Marathi/202604281126359307.pdf' },
  ],
  checkedOn: '2026-12-04',
};
