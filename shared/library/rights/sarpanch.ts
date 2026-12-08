// Sarpanch: rights, powers and duties under the Maharashtra Village Panchayats Act, 1959 (as amended up to 2026).
import { T, type RightsDoc } from '../types';

export const SARPANCH: RightsDoc = {
  id: 'sarpanch',
  levels: ['sarpanch'],
  kind: 'position',
  title: T('Sarpanch: rights, powers and duties', 'सरपंच: अधिकार, कर्तव्ये आणि जबाबदाऱ्या', 'सरपंच: अधिकार, शक्तियाँ और कर्तव्य'),
  law: T(
    'Maharashtra Village Panchayats Act, 1959 (as amended up to 2026), the Village Panchayats Meetings Rules, and Part IX of the Constitution (Articles 243 to 243-O)',
    'महाराष्ट्र ग्रामपंचायत अधिनियम, 1959 (2026 पर्यंतच्या सुधारणांसह), ग्रामपंचायत सभा नियम आणि भारतीय संविधानाचा भाग 9 (अनुच्छेद 243 ते 243-O)',
    'महाराष्ट्र ग्राम पंचायत अधिनियम, 1959 (2026 तक के संशोधनों सहित), ग्राम पंचायत बैठक नियम और संविधान का भाग 9 (अनुच्छेद 243 से 243-O)',
  ),
  sections: [
    {
      heading: T('The post in brief', 'पदाची थोडक्यात माहिती', 'पद के बारे में संक्षेप में'),
      points: [
        T(
          'The Sarpanch is now elected directly by the voters of the village, not by the members. This was brought back by the 2022 amendment. (Sections 13 and 30A-1A)',
          'सरपंचाची निवड आता गावातील मतदार थेट करतात, सदस्यांमधून नाही. ही थेट निवड 2022 च्या सुधारणेने पुन्हा लागू झाली. (कलम 13 व 30A-1A)',
          'सरपंच का चुनाव अब गाँव के मतदाता सीधे करते हैं, सदस्यों में से नहीं। यह सीधा चुनाव 2022 के संशोधन से फिर लागू हुआ। (धारा 13 और 30A-1A)',
        ),
        T(
          'To stand for Sarpanch, your name must be on the village voter list and you must be at least 21 years old on the last day of nominations. (Section 13)',
          'सरपंच पदासाठी उभे राहण्यासाठी तुमचे नाव गावाच्या मतदार यादीत असावे आणि नामनिर्देशनाच्या शेवटच्या दिवशी तुमचे वय किमान 21 वर्षे असावे. (कलम 13)',
          'सरपंच पद के लिए खड़े होने हेतु आपका नाम गाँव की मतदाता सूची में होना चाहिए और नामांकन के अंतिम दिन आपकी आयु कम से कम 21 वर्ष होनी चाहिए। (धारा 13)',
        ),
        T(
          'The Gram Panchayat has a five-year term, and the Sarpanch holds office for the term of the panchayat. (Section 27, Article 243E)',
          'ग्रामपंचायतीचा कार्यकाल पाच वर्षांचा असतो आणि सरपंच ग्रामपंचायतीच्या कार्यकालापर्यंत पदावर राहतो. (कलम 27, अनुच्छेद 243E)',
          'ग्राम पंचायत का कार्यकाल पाँच वर्ष का होता है और सरपंच पंचायत के कार्यकाल तक पद पर रहता है। (धारा 27, अनुच्छेद 243E)',
        ),
        T(
          'The Upa-Sarpanch is chosen in a separate election. The Upa-Sarpanch presides when you are absent and takes over your powers if you are removed by a no-confidence motion. (Sections 30A and 35)',
          'उपसरपंचाची निवड स्वतंत्रपणे होते. तुमच्या अनुपस्थितीत उपसरपंच सभेचे अध्यक्षस्थान घेतो आणि अविश्वास ठरावाने तुम्ही पदावरून गेल्यास तुमचे अधिकार उपसरपंचाकडे जातात. (कलम 30A व 35)',
          'उपसरपंच का चुनाव अलग से होता है। आपकी अनुपस्थिति में उपसरपंच अध्यक्षता करता है और अविश्वास प्रस्ताव से आप हटें तो आपके अधिकार उपसरपंच को मिलते हैं। (धारा 30A और 35)',
        ),
        T(
          'If the post of a directly elected Sarpanch falls vacant, a fresh direct election must be held within six months. (Section 43)',
          'थेट निवडून आलेल्या सरपंचाचे पद रिक्त झाल्यास सहा महिन्यांच्या आत पुन्हा थेट निवडणूक घ्यावी लागते. (कलम 43)',
          'सीधे चुने गए सरपंच का पद खाली होने पर छह महीने के भीतर फिर से सीधा चुनाव कराना होता है। (धारा 43)',
        ),
        T(
          'If you won a reserved Sarpanch post with only an application for the caste validity certificate, you must submit the certificate within six months of being declared elected, or your election ends from the start. (Section 30-1A, as amended in 2025)',
          'राखीव सरपंच पदावर केवळ जात वैधता प्रमाणपत्राच्या अर्जाच्या आधारे निवडून आल्यास, निवडून आल्याचे घोषित झाल्यापासून सहा महिन्यांत वैधता प्रमाणपत्र सादर करावे लागते. नाहीतर निवड सुरुवातीपासून रद्द समजली जाते. (कलम 30-1A, 2025 ची सुधारणा)',
          'आरक्षित सरपंच पद पर केवल जाति वैधता प्रमाणपत्र के आवेदन के आधार पर चुने जाने पर, निर्वाचित घोषित होने से छह महीने में वैधता प्रमाणपत्र देना होता है, वरना चुनाव शुरू से रद्द माना जाता है। (धारा 30-1A, 2025 का संशोधन)',
        ),
        T(
          'For those elected in elections held from 9 February 2026 up to the August 2026 Ordinance, this time is twelve months. Check with the election officer which rule applies to you. (Section 30-1A, Ordinance X of 2026)',
          '9 फेब्रुवारी 2026 पासून ऑगस्ट 2026 च्या अध्यादेशापर्यंत झालेल्या निवडणुकांत निवडून आलेल्यांसाठी ही मुदत बारा महिने आहे. तुम्हाला कोणता नियम लागू आहे ते निवडणूक अधिकाऱ्यांकडून तपासून घ्या. (कलम 30-1A, अध्यादेश क्र. 10, 2026)',
          '9 फरवरी 2026 से अगस्त 2026 के अध्यादेश तक हुए चुनावों में चुने गए लोगों के लिए यह समय-सीमा बारह महीने है। आप पर कौन सा नियम लागू है, चुनाव अधिकारी से जाँच लें। (धारा 30-1A, अध्यादेश क्र. 10, 2026)',
        ),
      ],
    },
    {
      heading: T('Your powers as executive head', 'कार्यकारी प्रमुख म्हणून तुमचे अधिकार', 'कार्यकारी प्रमुख के रूप में आपकी शक्तियाँ'),
      points: [
        T(
          'You finalise the agenda of Gram Panchayat meetings. (Section 38)',
          'ग्रामपंचायतीच्या सभांची विषयसूची तुम्ही अंतिम करता. (कलम 38)',
          'ग्राम पंचायत की बैठकों का एजेंडा आप तय करते हैं। (धारा 38)',
        ),
        T(
          'You prepare the annual budget of the Gram Panchayat. (Sections 38 and 62)',
          'ग्रामपंचायतीचे वार्षिक अंदाजपत्रक तुम्ही तयार करता. (कलम 38 व 62)',
          'ग्राम पंचायत का वार्षिक बजट आप तैयार करते हैं। (धारा 38 और 62)',
        ),
        T(
          'You use the powers needed to carry out schemes, in consultation with the Gram Panchayat. (Section 38)',
          'ग्रामपंचायतीशी विचारविनिमय करून योजना राबविण्यासाठी आवश्यक अधिकार तुम्ही वापरता. (कलम 38)',
          'ग्राम पंचायत से परामर्श करके योजनाएँ लागू करने के लिए आवश्यक शक्तियों का आप उपयोग करते हैं। (धारा 38)',
        ),
        T(
          'If you feel a Gram Panchayat resolution harms the village as a whole, you can send it to the next Gram Sabha. The Gram Sabha\'s decision on it is final. (Section 38(4A))',
          'ग्रामपंचायतीचा एखादा ठराव संपूर्ण गावाच्या हिताला बाधक आहे असे तुम्हाला वाटल्यास तो पुढील ग्रामसभेकडे अंतिम निर्णयासाठी ठेवता येतो. ग्रामसभेचा निर्णय अंतिम असतो. (कलम 38(4A))',
          'यदि आपको लगे कि ग्राम पंचायत का कोई प्रस्ताव पूरे गाँव के हित के विरुद्ध है, तो आप उसे अगली ग्राम सभा में रख सकते हैं। उस पर ग्राम सभा का निर्णय अंतिम होता है। (धारा 38(4A))',
        ),
        T(
          'You preside over meetings of the Gram Panchayat and of the Gram Sabha. (Section 7(3A), Meetings Rules rule 8)',
          'ग्रामपंचायतीच्या सभा आणि ग्रामसभा यांचे अध्यक्षस्थान तुम्ही भूषवता. (कलम 7(3A), सभा नियम 8)',
          'ग्राम पंचायत की बैठकों और ग्राम सभा की अध्यक्षता आप करते हैं। (धारा 7(3A), बैठक नियम 8)',
        ),
        T(
          'The Gram Panchayat can levy taxes and fees as laid down in the Act and its rules. (Section 124)',
          'अधिनियम आणि नियमांनुसार ग्रामपंचायत कर व फी आकारू शकते. (कलम 124)',
          'अधिनियम और नियमों के अनुसार ग्राम पंचायत कर और शुल्क लगा सकती है। (धारा 124)',
        ),
      ],
    },
    {
      heading: T('Gram Panchayat meetings', 'ग्रामपंचायतीच्या मासिक सभा', 'ग्राम पंचायत की बैठकें'),
      points: [
        T(
          'The Gram Panchayat must meet at least once every month. (Meetings Rules rule 3)',
          'ग्रामपंचायतीची सभा दर महिन्याला किमान एकदा झालीच पाहिजे. (सभा नियम 3)',
          'ग्राम पंचायत की बैठक हर महीने कम से कम एक बार होनी चाहिए। (बैठक नियम 3)',
        ),
        T(
          'The Secretary sends notice at least three clear days before an ordinary meeting and at least one clear day before a special meeting. The notice is also put on the office notice board. (Meetings Rules rules 4 to 6)',
          'सामान्य सभेची नोटीस किमान तीन पूर्ण दिवस आधी आणि विशेष सभेची नोटीस किमान एक पूर्ण दिवस आधी सचिव पाठवतो. नोटीस कार्यालयाच्या सूचना फलकावरही लावली जाते. (सभा नियम 4 ते 6)',
          'साधारण बैठक की सूचना कम से कम तीन पूरे दिन पहले और विशेष बैठक की सूचना कम से कम एक पूरा दिन पहले सचिव भेजता है। सूचना कार्यालय के सूचना पट पर भी लगाई जाती है। (बैठक नियम 4 से 6)',
        ),
        T(
          'You may call a special meeting yourself. If at least half the members ask in writing, you must call it within eight days. (Meetings Rules rule 5)',
          'तुम्ही स्वतःहून विशेष सभा बोलावू शकता. किमान निम्म्या सदस्यांनी लेखी मागणी केल्यास आठ दिवसांच्या आत विशेष सभा बोलवावी लागते. (सभा नियम 5)',
          'आप स्वयं विशेष बैठक बुला सकते हैं। कम से कम आधे सदस्य लिखित माँग करें तो आठ दिन के भीतर विशेष बैठक बुलानी होती है। (बैठक नियम 5)',
        ),
        T(
          'A meeting can do business only when the quorum fixed by the meeting rules is present. Check the quorum before any vote. (Meetings Rules rule 9)',
          'सभा नियमांनी ठरवलेली गणपूर्ती असेल तरच सभेचे कामकाज चालू शकते. कोणत्याही मतदानापूर्वी गणपूर्ती आहे का ते तपासा. (सभा नियम 9)',
          'बैठक नियमों में तय कोरम पूरा होने पर ही बैठक का कामकाज हो सकता है। किसी भी मतदान से पहले कोरम की जाँच करें। (बैठक नियम 9)',
        ),
        T(
          'If three or more members ask for an item, you must put it on the agenda of the next meeting. No money matter can be decided unless it was on the circulated agenda. (Section 38)',
          'तीन किंवा अधिक सदस्यांनी एखादा विषय मागितल्यास तो पुढील सभेच्या विषयसूचीत घ्यावा लागतो. वाटप केलेल्या विषयसूचीत नसलेला आर्थिक विषय सभेत ठरवता येत नाही. (कलम 38)',
          'तीन या अधिक सदस्य कोई विषय माँगें तो उसे अगली बैठक के एजेंडा में लेना होता है। जो वित्तीय विषय भेजे गए एजेंडा में नहीं है, उस पर बैठक में निर्णय नहीं हो सकता। (धारा 38)',
        ),
        T(
          'The minutes are written in a bound book with how members voted, signed by the person presiding and read at the next meeting. A copy is sent to the Panchayat Samiti, and any member may inspect the book. (Meetings Rules rule 40)',
          'सभेचे इतिवृत्त बांधीव वहीत, सदस्यांनी कसे मतदान केले यासह, लिहिले जाते. त्यावर अध्यक्षांची सही होते आणि पुढील सभेत ते वाचून कायम केले जाते. त्याची प्रत पंचायत समितीकडे पाठवली जाते आणि कोणताही सदस्य ती वही पाहू शकतो. (सभा नियम 40)',
          'बैठक का कार्यवृत्त बँधी हुई पुस्तिका में, सदस्यों ने कैसे मतदान किया सहित, लिखा जाता है। अध्यक्ष उस पर हस्ताक्षर करता है और अगली बैठक में पढ़कर पुष्टि होती है। उसकी प्रति पंचायत समिति को भेजी जाती है और कोई भी सदस्य पुस्तिका देख सकता है। (बैठक नियम 40)',
        ),
        T(
          'If you fail to call the monthly meetings without sufficient cause, you can be disqualified as Sarpanch. The Collector decides whether the cause was sufficient. (Section 36)',
          'पुरेशा कारणाशिवाय मासिक सभा न बोलावल्यास तुम्ही सरपंच पदासाठी अपात्र ठरू शकता. कारण पुरेसे होते की नाही हे जिल्हाधिकारी ठरवतात. (कलम 36)',
          'बिना पर्याप्त कारण के मासिक बैठकें न बुलाने पर आप सरपंच पद के लिए अयोग्य ठहराए जा सकते हैं। कारण पर्याप्त था या नहीं, यह कलेक्टर तय करते हैं। (धारा 36)',
        ),
      ],
    },
    {
      heading: T('Gram Sabha', 'ग्रामसभा', 'ग्राम सभा'),
      points: [
        T(
          'At least four Gram Sabha meetings must be held every financial year, with no more than four months between two meetings. (Section 7)',
          'प्रत्येक आर्थिक वर्षात ग्रामसभेच्या किमान चार सभा घ्याव्या लागतात आणि दोन सभांमध्ये चार महिन्यांपेक्षा जास्त अंतर असू नये. (कलम 7)',
          'हर वित्तीय वर्ष में ग्राम सभा की कम से कम चार बैठकें करनी होती हैं और दो बैठकों के बीच चार महीने से अधिक का अंतर नहीं होना चाहिए। (धारा 7)',
        ),
        T(
          'The first Gram Sabha of the year must be held within two months of 1 April. The accounts, last year\'s report, this year\'s development work programme and the last audit note with replies are placed before it. (Section 8)',
          'आर्थिक वर्षातील पहिली ग्रामसभा वर्ष सुरू झाल्यापासून दोन महिन्यांत घ्यावी लागते. त्यात वार्षिक हिशेब, मागील वर्षाचा प्रशासन अहवाल, चालू वर्षाचा विकास कामांचा कार्यक्रम आणि शेवटची लेखापरीक्षा टिप्पणी व तिची उत्तरे ठेवली जातात. (कलम 8)',
          'वर्ष की पहली ग्राम सभा वित्तीय वर्ष शुरू होने के दो महीने के भीतर करनी होती है। उसमें वार्षिक लेखा, पिछले वर्ष की प्रशासन रिपोर्ट, इस वर्ष का विकास कार्य कार्यक्रम और पिछली ऑडिट टिप्पणी व उसके उत्तर रखे जाते हैं। (धारा 8)',
        ),
        T(
          'Before each regular Gram Sabha, a meeting of the village women (Mahila Sabha) and ward sabhas must be held. The Gram Sabha must consider the women\'s recommendations and can reject them only with written reasons. (Section 7)',
          'प्रत्येक नियमित ग्रामसभेपूर्वी महिला सभा आणि प्रभाग सभा घ्यावी लागते. महिला सभेच्या शिफारशींचा ग्रामसभेने विचार केलाच पाहिजे. त्या फेटाळायच्या असल्यास कारणे नोंदवावी लागतात. (कलम 7)',
          'हर नियमित ग्राम सभा से पहले महिला सभा और वार्ड सभा करनी होती है। ग्राम सभा को महिला सभा की सिफारिशों पर विचार करना होता है और उन्हें केवल लिखित कारण देकर ही अस्वीकार किया जा सकता है। (धारा 7)',
        ),
        T(
          'The Gram Sabha approves development plans and projects before the Gram Panchayat carries them out, and gives permission for spending on development schemes. (Section 8AA)',
          'ग्रामपंचायत विकास योजना, कार्यक्रम व प्रकल्प राबविण्यापूर्वी त्यांना ग्रामसभेची मान्यता लागते. विकास योजनांवरील खर्चासाठीही ग्रामसभेची परवानगी लागते. (कलम 8AA)',
          'ग्राम पंचायत विकास योजनाएँ और परियोजनाएँ लागू करने से पहले ग्राम सभा की मंजूरी लेती है। विकास योजनाओं पर खर्च के लिए भी ग्राम सभा की अनुमति चाहिए। (धारा 8AA)',
        ),
        T(
          'The Gram Sabha selects the beneficiaries of individual-benefit schemes of the State and Central Governments. (Section 7(8))',
          'राज्य व केंद्र शासनाच्या वैयक्तिक लाभाच्या योजनांचे लाभार्थी ग्रामसभा निवडते. (कलम 7(8))',
          'राज्य और केंद्र सरकार की व्यक्तिगत लाभ योजनाओं के लाभार्थियों का चयन ग्राम सभा करती है। (धारा 7(8))',
        ),
        T(
          'The Secretary writes the Gram Sabha proceedings register. You and the Secretary are both responsible for keeping it safe. (Section 7(11))',
          'ग्रामसभेचे इतिवृत्त रजिस्टर सचिव लिहितो. ते सुरक्षित ठेवण्याची जबाबदारी तुमची आणि सचिवाची दोघांची असते. (कलम 7(11))',
          'ग्राम सभा का कार्यवृत्त रजिस्टर सचिव लिखता है। उसे सुरक्षित रखने की जिम्मेदारी आपकी और सचिव दोनों की है। (धारा 7(11))',
        ),
        T(
          'If you fail to hold the required Gram Sabha meetings without sufficient cause, you lose the post of Sarpanch and cannot be chosen again for the rest of the term. The Collector\'s decision on the cause is final. (Section 7)',
          'पुरेशा कारणाशिवाय आवश्यक ग्रामसभा न घेतल्यास तुम्ही सरपंच पदासाठी अपात्र ठरता आणि उर्वरित कार्यकाळासाठी पुन्हा सरपंच होऊ शकत नाही. कारणाबाबत जिल्हाधिकाऱ्यांचा निर्णय अंतिम असतो. (कलम 7)',
          'बिना पर्याप्त कारण के आवश्यक ग्राम सभाएँ न करने पर आप सरपंच पद के लिए अयोग्य हो जाते हैं और बाकी कार्यकाल में फिर सरपंच नहीं बन सकते। कारण पर कलेक्टर का निर्णय अंतिम है। (धारा 7)',
        ),
      ],
    },
    {
      heading: T('Money, budget and works', 'निधी, अंदाजपत्रक आणि कामे', 'धन, बजट और कार्य'),
      points: [
        T(
          'Budget dates: you prepare the budget by 28 February. The Gram Panchayat gives its recommendations by 7 March, the Gram Sabha approves it by 15 March and the Panchayat Samiti decides on it by 31 March. (Section 62)',
          'अंदाजपत्रकाचे वेळापत्रक: 28 फेब्रुवारीपर्यंत तुम्ही अंदाजपत्रक तयार करता. 7 मार्चपर्यंत ग्रामपंचायत शिफारस करते, 15 मार्चपर्यंत ग्रामसभा मान्यता देते आणि 31 मार्चपर्यंत पंचायत समिती निर्णय घेते. (कलम 62)',
          'बजट की समय-सारणी: 28 फरवरी तक आप बजट तैयार करते हैं। 7 मार्च तक ग्राम पंचायत सिफारिश करती है, 15 मार्च तक ग्राम सभा मंजूरी देती है और 31 मार्च तक पंचायत समिति निर्णय लेती है। (धारा 62)',
        ),
        T(
          'During the year you can have a revised or supplementary budget prepared. It goes through the same approval. (Section 62A)',
          'वर्षाच्या दरम्यान तुम्ही सुधारित किंवा पुरवणी अंदाजपत्रक तयार करून घेऊ शकता. त्यालाही त्याच पद्धतीने मान्यता घ्यावी लागते. (कलम 62A)',
          'वर्ष के दौरान आप संशोधित या पूरक बजट तैयार करवा सकते हैं। उसकी मंजूरी भी उसी तरह होती है। (धारा 62A)',
        ),
        T(
          'This year\'s development work programme of the village is placed before the first Gram Sabha of the year. Spending on development must be reported to the Gram Sabha every six months and shown on the notice board. (Section 8)',
          'गावाचा चालू वर्षाचा विकास कामांचा कार्यक्रम वर्षातील पहिल्या ग्रामसभेपुढे ठेवला जातो. विकास कामांवरील खर्चाचा अहवाल दर सहा महिन्यांनी ग्रामसभेला द्यावा लागतो आणि तो सूचना फलकावर लावावा लागतो. (कलम 8)',
          'गाँव का इस वर्ष का विकास कार्य कार्यक्रम वर्ष की पहली ग्राम सभा में रखा जाता है। विकास पर हुए खर्च की रिपोर्ट हर छह महीने ग्राम सभा को देनी होती है और सूचना पट पर लगानी होती है। (धारा 8)',
        ),
        T(
          'Neither you nor your partner may have any share or interest in a work or contract given by the Gram Panchayat. This is a ground for disqualification. (Section 14(1)(g))',
          'ग्रामपंचायतीने दिलेल्या कोणत्याही कामात किंवा कंत्राटात तुमचा किंवा तुमच्या भागीदाराचा प्रत्यक्ष वा अप्रत्यक्ष हिस्सा किंवा हितसंबंध असू नये. असे असल्यास अपात्रता येते. (कलम 14(1)(g))',
          'ग्राम पंचायत के किसी कार्य या ठेके में आपका या आपके साझेदार का सीधा या परोक्ष हिस्सा या हित नहीं होना चाहिए। ऐसा होने पर अयोग्यता आती है। (धारा 14(1)(g))',
        ),
        T(
          'Every tax or fee is levied only as the Act and its rules allow. The Constitution lets the State give panchayats taxes, grants and funds by law. (Section 124, Article 243H)',
          'कोणताही कर किंवा फी अधिनियम व नियमांनी दिलेल्या मर्यादेतच आकारता येते. राज्य कायद्याने ग्रामपंचायतींना कर, अनुदान व निधी देऊ शकते, अशी संविधानात तरतूद आहे. (कलम 124, अनुच्छेद 243H)',
          'कोई भी कर या शुल्क अधिनियम और नियमों की सीमा में ही लगाया जा सकता है। संविधान के अनुसार राज्य कानून द्वारा पंचायतों को कर, अनुदान और निधि दे सकता है। (धारा 124, अनुच्छेद 243H)',
        ),
      ],
    },
    {
      heading: T('Your duties with time limits', 'वेळेच्या मर्यादेसह तुमची कर्तव्ये', 'समय-सीमा सहित आपके कर्तव्य'),
      points: [
        T(
          'Call at least one Gram Panchayat meeting every month. (Meetings Rules rule 3, Section 36)',
          'दर महिन्याला ग्रामपंचायतीची किमान एक सभा बोलवा. (सभा नियम 3, कलम 36)',
          'हर महीने ग्राम पंचायत की कम से कम एक बैठक बुलाएँ। (बैठक नियम 3, धारा 36)',
        ),
        T(
          'Hold at least four Gram Sabhas a year, the first within two months of 1 April. (Sections 7 and 8)',
          'वर्षातून किमान चार ग्रामसभा घ्या. पहिली ग्रामसभा 1 एप्रिलपासून दोन महिन्यांत घ्या. (कलम 7 व 8)',
          'साल में कम से कम चार ग्राम सभाएँ करें। पहली ग्राम सभा 1 अप्रैल से दो महीने के भीतर करें। (धारा 7 और 8)',
        ),
        T(
          'Prepare the budget by 28 February. (Section 62)',
          '28 फेब्रुवारीपर्यंत अंदाजपत्रक तयार करा. (कलम 62)',
          '28 फरवरी तक बजट तैयार करें। (धारा 62)',
        ),
        T(
          'Report development spending to the Gram Sabha every six months. (Section 8(1A))',
          'विकास कामांवरील खर्चाचा अहवाल दर सहा महिन्यांनी ग्रामसभेला द्या. (कलम 8(1A))',
          'विकास पर हुए खर्च की रिपोर्ट हर छह महीने ग्राम सभा को दें। (धारा 8(1A))',
        ),
        T(
          'File your election expenses account within the time and in the manner the State Election Commission fixes. (Section 14B)',
          'निवडणूक खर्चाचा हिशेब राज्य निवडणूक आयोगाने ठरवलेल्या मुदतीत आणि पद्धतीने सादर करा. (कलम 14B)',
          'चुनाव खर्च का हिसाब राज्य निर्वाचन आयोग द्वारा तय समय और तरीके से जमा करें। (धारा 14B)',
        ),
        T(
          'If you hold a reserved post and did not give the caste validity certificate with the nomination, submit it within six months of being declared elected (twelve months if elected from 9 February 2026 up to the August 2026 Ordinance). (Section 30-1A)',
          'राखीव पदावर निवडून आल्यास आणि नामनिर्देशनासोबत वैधता प्रमाणपत्र दिले नसल्यास, निवडून आल्याचे घोषित झाल्यापासून सहा महिन्यांत जात वैधता प्रमाणपत्र सादर करा (9 फेब्रुवारी 2026 पासून ऑगस्ट 2026 च्या अध्यादेशापर्यंत निवडून आलेल्यांसाठी बारा महिने). (कलम 30-1A)',
          'आरक्षित पद पर चुने जाने पर, यदि नामांकन के साथ वैधता प्रमाणपत्र नहीं दिया था, तो निर्वाचित घोषित होने से छह महीने में जाति वैधता प्रमाणपत्र जमा करें (9 फरवरी 2026 से अगस्त 2026 के अध्यादेश तक चुने गए लोगों के लिए बारह महीने)। (धारा 30-1A)',
        ),
        T(
          'Pay every tax or fee you owe to the Gram Panchayat or Zilla Parishad within three months of the bill. Unpaid dues are a ground for disqualification. (Section 14(1)(h))',
          'ग्रामपंचायत किंवा जिल्हा परिषदेचा तुमच्यावरील कर किंवा फी बिल मिळाल्यापासून तीन महिन्यांत भरा. थकबाकी राहिल्यास अपात्रता येऊ शकते. (कलम 14(1)(h))',
          'ग्राम पंचायत या जिला परिषद का आप पर बकाया कर या शुल्क बिल मिलने के तीन महीने के भीतर चुकाएँ। बकाया रहने पर अयोग्यता आ सकती है। (धारा 14(1)(h))',
        ),
      ],
    },
    {
      heading: T('What can cost you the post', 'पद कशामुळे जाऊ शकते', 'पद किन कारणों से जा सकता है'),
      points: [
        T(
          'No-confidence: at least two-thirds of the members give notice to the Tahsildar, who calls a special meeting within seven days. The motion must be carried by at least three-fourths of all members. (Section 35)',
          'अविश्वास ठराव: किमान दोन-तृतीयांश सदस्य तहसीलदारांना नोटीस देतात. तहसीलदार सात दिवसांत विशेष सभा बोलावतात. ठराव मंजूर होण्यासाठी एकूण सदस्यांच्या किमान तीन-चतुर्थांश बहुमताची गरज असते. (कलम 35)',
          'अविश्वास प्रस्ताव: कम से कम दो-तिहाई सदस्य तहसीलदार को सूचना देते हैं। तहसीलदार सात दिन में विशेष बैठक बुलाते हैं। प्रस्ताव पारित होने के लिए कुल सदस्यों के कम से कम तीन-चौथाई बहुमत की आवश्यकता है। (धारा 35)',
        ),
        T(
          'For a directly elected Sarpanch, the motion must also be confirmed by the Gram Sabha. An officer appointed by the Collector calls a special Gram Sabha within 15 days, and it decides by simple majority by counting heads. (Section 35(3)(b))',
          'थेट निवडून आलेल्या सरपंचाविरुद्धचा ठराव ग्रामसभेने कायम करावा लागतो. जिल्हाधिकाऱ्यांनी नेमलेला अधिकारी 15 दिवसांत विशेष ग्रामसभा बोलावतो आणि ग्रामसभा डोकी मोजून साध्या बहुमताने निर्णय घेते. (कलम 35(3)(b))',
          'सीधे चुने गए सरपंच के विरुद्ध प्रस्ताव की पुष्टि ग्राम सभा को करनी होती है। कलेक्टर द्वारा नियुक्त अधिकारी 15 दिन में विशेष ग्राम सभा बुलाता है और ग्राम सभा सिर गिनकर साधारण बहुमत से निर्णय लेती है। (धारा 35(3)(b))',
        ),
        T(
          'No such motion can be moved within two years of the Sarpanch\'s election or in the last six months of the panchayat\'s term. If a motion fails, no new motion can be moved for two years. (Section 35)',
          'सरपंचाच्या निवडीपासून दोन वर्षांच्या आत किंवा ग्रामपंचायतीच्या कार्यकाळाच्या शेवटच्या सहा महिन्यांत अविश्वास ठराव आणता येत नाही. ठराव फेटाळला गेल्यास पुढील दोन वर्षे नवीन ठराव आणता येत नाही. (कलम 35)',
          'सरपंच के चुनाव से दो वर्ष के भीतर या पंचायत के कार्यकाल के अंतिम छह महीनों में अविश्वास प्रस्ताव नहीं लाया जा सकता। प्रस्ताव गिर जाए तो अगले दो वर्ष नया प्रस्ताव नहीं लाया जा सकता। (धारा 35)',
        ),
        T(
          'Removal for misconduct: the Divisional Commissioner can remove you after an inquiry by the Zilla Parishad CEO and a hearing. A removed Sarpanch cannot become Sarpanch or Upa-Sarpanch again for the rest of the term. An appeal lies to the State Government within 15 days. (Section 39)',
          'गैरवर्तनासाठी पदावरून काढणे: जिल्हा परिषदेच्या मुख्य कार्यकारी अधिकाऱ्यांच्या चौकशीनंतर आणि सुनावणी देऊन विभागीय आयुक्त तुम्हाला पदावरून काढू शकतात. असा सरपंच उर्वरित कार्यकाळात पुन्हा सरपंच किंवा उपसरपंच होऊ शकत नाही. 15 दिवसांत राज्य शासनाकडे अपील करता येते. (कलम 39)',
          'कदाचार के लिए पद से हटाना: जिला परिषद के मुख्य कार्यकारी अधिकारी की जाँच और सुनवाई के बाद संभागीय आयुक्त आपको हटा सकते हैं। ऐसा सरपंच बाकी कार्यकाल में फिर सरपंच या उपसरपंच नहीं बन सकता। 15 दिन में राज्य सरकार के पास अपील की जा सकती है। (धारा 39)',
        ),
        T(
          'You become disqualified if you have more than two children (subject to the dates in the law), have encroached on government land or public property, or do not give the required toilet-use certificate. (Section 14)',
          'दोनपेक्षा जास्त अपत्ये असणे (कायद्यातील तारखांच्या अधीन), शासकीय जमीन किंवा सार्वजनिक मालमत्तेवर अतिक्रमण करणे, किंवा शौचालय वापराचे आवश्यक प्रमाणपत्र न देणे, यामुळे अपात्रता येते. (कलम 14)',
          'दो से अधिक संतान होना (कानून में दी गई तारीखों के अधीन), सरकारी जमीन या सार्वजनिक संपत्ति पर अतिक्रमण करना, या शौचालय उपयोग का आवश्यक प्रमाणपत्र न देना, इनसे अयोग्यता आती है। (धारा 14)',
        ),
        T(
          'Being a government or local-body employee, holding a paid post under the panchayat, or not paying panchayat dues within three months of the bill also disqualifies. (Section 14)',
          'शासकीय किंवा स्थानिक स्वराज्य संस्थेचा कर्मचारी असणे, ग्रामपंचायतीकडील मानधनी किंवा लाभाचे पद धारण करणे, किंवा बिल मिळाल्यानंतर तीन महिन्यांत ग्रामपंचायतीची थकबाकी न भरणे, यामुळेही अपात्रता येते. (कलम 14)',
          'सरकारी या स्थानीय निकाय का कर्मचारी होना, पंचायत के अधीन वेतन वाला या लाभ का पद रखना, या बिल मिलने के तीन महीने में पंचायत का बकाया न चुकाना, इनसे भी अयोग्यता आती है। (धारा 14)',
        ),
        T(
          'Conviction for certain offences or a corrupt practice proved in an election petition disqualifies for six years. Not filing the election expenses account can lead the State Election Commission to disqualify you for five years. (Sections 14A and 14B)',
          'काही गुन्ह्यांत दोषी ठरल्यास किंवा निवडणूक याचिकेत भ्रष्ट आचरण सिद्ध झाल्यास सहा वर्षांची अपात्रता येते. निवडणूक खर्चाचा हिशेब न दिल्यास राज्य निवडणूक आयोग पाच वर्षांसाठी अपात्र ठरवू शकतो. (कलम 14A व 14B)',
          'कुछ अपराधों में दोषी ठहराए जाने या चुनाव याचिका में भ्रष्ट आचरण सिद्ध होने पर छह वर्ष की अयोग्यता आती है। चुनाव खर्च का हिसाब न देने पर राज्य निर्वाचन आयोग पाँच वर्ष के लिए अयोग्य ठहरा सकता है। (धारा 14A और 14B)',
        ),
        T(
          'The Collector decides a disqualification complaint, as far as possible within 60 days, after giving you a hearing. You stay in office until the decision, and you can appeal within 15 days. (Section 16)',
          'अपात्रतेच्या तक्रारीवर जिल्हाधिकारी सुनावणी देऊन शक्यतो 60 दिवसांत निर्णय घेतात. निर्णय होईपर्यंत तुम्ही पदावर राहता आणि निर्णयाविरुद्ध 15 दिवसांत अपील करता येते. (कलम 16)',
          'अयोग्यता की शिकायत पर कलेक्टर सुनवाई देकर यथासंभव 60 दिन में निर्णय लेते हैं। निर्णय होने तक आप पद पर रहते हैं और निर्णय के विरुद्ध 15 दिन में अपील कर सकते हैं। (धारा 16)',
        ),
      ],
    },
    {
      heading: T('Honorarium and allowances', 'मानधन आणि भत्ते', 'मानदेय और भत्ते'),
      points: [
        T(
          'The Sarpanch and Upa-Sarpanch get a monthly honorarium. The State Government fixes it by the village\'s population and revises it from time to time.',
          'सरपंच व उपसरपंच यांना मासिक मानधन मिळते. गावाच्या लोकसंख्येनुसार त्याचे दर राज्य शासन ठरवते आणि वेळोवेळी त्यात सुधारणा करते.',
          'सरपंच और उपसरपंच को मासिक मानदेय मिलता है। गाँव की जनसंख्या के अनुसार उसकी दर राज्य सरकार तय करती है और समय-समय पर संशोधित करती है।',
        ),
        T(
          'Check the latest Rural Development Department GR with the Panchayat Samiti before quoting an amount.',
          'मानधनाची रक्कम सांगण्यापूर्वी ग्रामविकास विभागाचा नवीनतम शासन निर्णय पंचायत समितीकडून तपासून घ्या.',
          'मानदेय की राशि बताने से पहले ग्राम विकास विभाग का नवीनतम शासन निर्णय पंचायत समिति से जाँच लें।',
        ),
        T(
          'A sumptuary (hospitality) allowance is placed at the Sarpanch\'s disposal, within the limit set by the Act and the rules. (Section 33A)',
          'अधिनियम व नियमांनी ठरवलेल्या मर्यादेत सरपंचाला आदरातिथ्य (सत्कार) भत्ता उपलब्ध असतो. (कलम 33A)',
          'अधिनियम और नियमों द्वारा तय सीमा में सरपंच को आतिथ्य भत्ता उपलब्ध होता है। (धारा 33A)',
        ),
        T(
          'Members, including the Sarpanch and Upa-Sarpanch, can be paid travelling and daily allowance for journeys on Gram Panchayat business, as prescribed. (Section 32A)',
          'सरपंच व उपसरपंचासह सर्व सदस्यांना ग्रामपंचायतीच्या कामासाठी केलेल्या प्रवासाचा प्रवास भत्ता व दैनिक भत्ता विहित दराने मिळू शकतो. (कलम 32A)',
          'सरपंच और उपसरपंच सहित सभी सदस्यों को ग्राम पंचायत के काम से की गई यात्रा का यात्रा भत्ता और दैनिक भत्ता निर्धारित दर पर मिल सकता है। (धारा 32A)',
        ),
      ],
    },
    {
      heading: T('Officers, staff and the public', 'अधिकारी, कर्मचारी आणि नागरिक', 'अधिकारी, कर्मचारी और जनता'),
      points: [
        T(
          'The Gram Panchayat Secretary (Gram Sevak) sends meeting notices and writes the proceedings. Work with the Secretary, but the decisions belong to the Gram Panchayat and the Gram Sabha. (Section 7(11), Meetings Rules rule 4)',
          'सभेच्या नोटिसा पाठवणे आणि इतिवृत्त लिहिणे हे ग्रामपंचायत सचिवाचे (ग्रामसेवक) काम आहे. सचिवासोबत समन्वयाने काम करा, मात्र निर्णय ग्रामपंचायत व ग्रामसभेचे असतात. (कलम 7(11), सभा नियम 4)',
          'बैठक की सूचना भेजना और कार्यवृत्त लिखना ग्राम पंचायत सचिव (ग्राम सेवक) का काम है। सचिव के साथ तालमेल से काम करें, पर निर्णय ग्राम पंचायत और ग्राम सभा के होते हैं। (धारा 7(11), बैठक नियम 4)',
        ),
        T(
          'An officer sent by the Standing Committee, the Panchayat Samiti or the CEO may attend and speak at the Gram Sabha, but cannot vote. (Section 7(2))',
          'स्थायी समिती, पंचायत समिती किंवा मुख्य कार्यकारी अधिकाऱ्यांनी पाठवलेला अधिकारी ग्रामसभेत उपस्थित राहून बोलू शकतो, पण मतदान करू शकत नाही. (कलम 7(2))',
          'स्थायी समिति, पंचायत समिति या मुख्य कार्यकारी अधिकारी द्वारा भेजा गया अधिकारी ग्राम सभा में उपस्थित होकर बोल सकता है, पर मतदान नहीं कर सकता। (धारा 7(2))',
        ),
        T(
          'Government, semi-government and panchayat employees in the village must attend the Gram Sabha unless exempted. The Gram Sabha watches their attendance and work. (Section 7(6) and 7(10))',
          'गावातील शासकीय, निमशासकीय व ग्रामपंचायत कर्मचाऱ्यांनी सूट नसल्यास ग्रामसभेला हजर राहणे बंधनकारक आहे. त्यांची उपस्थिती व कामकाज यावर ग्रामसभा देखरेख ठेवते. (कलम 7(6) व 7(10))',
          'गाँव के सरकारी, अर्ध-सरकारी और पंचायत कर्मचारियों को छूट न हो तो ग्राम सभा में उपस्थित रहना अनिवार्य है। उनकी उपस्थिति और काम पर ग्राम सभा निगरानी रखती है। (धारा 7(6) और 7(10))',
        ),
        T(
          'An irregularity found by the Gram Sabha or Gram Panchayat is reported to the Block Development Officer, who must act within three months. If not, it goes to the Zilla Parishad CEO. (Section 7(7))',
          'ग्रामसभा किंवा ग्रामपंचायतीला आढळलेली अनियमितता गटविकास अधिकाऱ्यांना कळवली जाते. त्यांनी तीन महिन्यांत कार्यवाही करावी लागते, अन्यथा प्रकरण जिल्हा परिषदेच्या मुख्य कार्यकारी अधिकाऱ्यांकडे जाते. (कलम 7(7))',
          'ग्राम सभा या ग्राम पंचायत को मिली अनियमितता की सूचना खंड विकास अधिकारी को दी जाती है। उन्हें तीन महीने में कार्रवाई करनी होती है, अन्यथा मामला जिला परिषद के मुख्य कार्यकारी अधिकारी के पास जाता है। (धारा 7(7))',
        ),
        T(
          'Keep the Gram Panchayat office notice board up to date: meeting notices and the six-monthly statement of development spending must be put up there. (Section 8(1A), Meetings Rules rule 6)',
          'ग्रामपंचायत कार्यालयाचा सूचना फलक अद्ययावत ठेवा. सभांच्या नोटिसा आणि विकास खर्चाचे सहामाही विवरण तेथे लावणे आवश्यक आहे. (कलम 8(1A), सभा नियम 6)',
          'ग्राम पंचायत कार्यालय का सूचना पट अद्यतन रखें। बैठकों की सूचनाएँ और विकास खर्च का छमाही विवरण वहाँ लगाना आवश्यक है। (धारा 8(1A), बैठक नियम 6)',
        ),
        T(
          'Keep away from any decision on a work or contract in which you, your partner or your family has an interest, and take decisions only in proper meetings. The law disqualifies a member who has a share or interest in a panchayat work or contract. (Section 14(1)(g))',
          'ज्या कामात किंवा कंत्राटात तुमचा, तुमच्या भागीदाराचा किंवा कुटुंबाचा हितसंबंध आहे त्या निर्णयापासून दूर राहा आणि निर्णय फक्त रीतसर सभेतच घ्या. ग्रामपंचायतीच्या कामात किंवा कंत्राटात हिस्सा किंवा हितसंबंध असलेला सदस्य कायद्याने अपात्र ठरतो. (कलम 14(1)(g))',
          'जिस कार्य या ठेके में आपका, आपके साझेदार का या परिवार का हित हो, उसके निर्णय से दूर रहें और निर्णय केवल विधिवत बैठक में लें। पंचायत के कार्य या ठेके में हिस्सा या हित रखने वाला सदस्य कानूनन अयोग्य होता है। (धारा 14(1)(g))',
        ),
      ],
    },
  ],
  sources: [
    { label: 'Maharashtra Village Panchayats Act, 1959 (India Code, consolidated text)', url: 'https://www.indiacode.nic.in/bitstream/123456789/19645/1/village.pdf' },
    { label: 'Maharashtra Village Panchayats (Amendment) Act, 2022 (Mah. Act XLII of 2022): direct election of Sarpanch, Gram Sabha confirmation of no-confidence (district website copy)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/202502081834760629.pdf' },
    { label: 'Maharashtra Village Panchayats (Amendment) Act, 2020 (Mah. Act II of 2020): sections 35, 38, 62, 62A (district website copy)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/2025021079046922.pdf' },
    { label: 'Bombay High Court, WP 9981 of 2024, judgment of 3 January 2025 quoting section 35 as in force', url: 'https://www.verdictum.in/app-lite/pdf_upload/maha-village-panchayatwatermark-1680309.pdf' },
    { label: 'Bombay High Court, WP 11964 of 2022, judgment of 6 April 2023 quoting section 39', url: 'https://www.verdictum.in/pdf_upload/ordjudwatermark-1493947.pdf' },
    { label: 'L.C. Bill XIII of 2025 (caste validity certificate within six months), as published', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2025/LCBill13of2025MH.pdf' },
    { label: 'L.A. Bill LXXIX of 2025 (Village Panchayats amendment on laying the tax rules made under section 124, section 176)', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2025/Bill79of2025MH.pdf' },
    { label: 'Mah. Ordinance X of 2026 (twelve months for caste validity for elections from 9 February 2026, sections 10-1A and 30-1A)', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2026/Ord10of2026MH.pdf' },
    { label: 'Bombay Village Panchayats (Meetings) Rules, 1959 (text, unofficial copy)', url: 'https://www.courtkutchehry.com/bare-acts/bombay-village-panchayats-meetings-rules-1959' },
    { label: 'Bombay High Court Full Bench, Viswas Pandurang Mokal v. Group Gram Panchayat Shihu, 21 April 2011, quoting Meetings Rules rule 5(1)', url: 'https://future.indiankanoon.org/doc/1765286/' },
    { label: 'Bombay High Court, WP 6548 of 2017, judgment of 2 July 2018 on Meetings Rules rules 4 and 5(2) notice periods', url: 'https://future.indiankanoon.org/doc/189955396/' },
    { label: 'Bombay High Court, WP 13141 of 2017, judgment of 19 November 2018 quoting the section 36 proviso (Sarpanch disqualified for not calling meetings)', url: 'https://future.indiankanoon.org/doc/170224880/' },
    { label: 'Constitution (Seventy-third Amendment) Act, 1992: Part IX and Eleventh Schedule (district website copy)', url: 'https://cdnbbsr.s3waas.gov.in/s31c6a0198177bfcc9bd93f6aab94aad3c/uploads/2022/05/2022051985.pdf' },
  ],
  checkedOn: '2026-12-04',
};
