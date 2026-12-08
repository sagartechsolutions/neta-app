// Gram Panchayat member: rights, powers and duties under the Maharashtra Village Panchayats Act, 1959 (as amended up to 2026).
import { T, type RightsDoc } from '../types';

export const GRAM_PANCHAYAT_MEMBER: RightsDoc = {
  id: 'gram_panchayat_member',
  levels: ['gram_panchayat_member'],
  kind: 'position',
  title: T('Gram Panchayat member: rights and duties', 'ग्रामपंचायत सदस्य: अधिकार आणि कर्तव्ये', 'ग्राम पंचायत सदस्य: अधिकार और कर्तव्य'),
  law: T(
    'Maharashtra Village Panchayats Act, 1959 (as amended up to 2026), the Village Panchayats Meetings Rules, and Part IX of the Constitution',
    'महाराष्ट्र ग्रामपंचायत अधिनियम, 1959 (2026 पर्यंतच्या सुधारणांसह), ग्रामपंचायत सभा नियम आणि भारतीय संविधानाचा भाग 9',
    'महाराष्ट्र ग्राम पंचायत अधिनियम, 1959 (2026 तक के संशोधनों सहित), ग्राम पंचायत बैठक नियम और संविधान का भाग 9',
  ),
  sections: [
    {
      heading: T('The post in brief', 'पदाची थोडक्यात माहिती', 'पद के बारे में संक्षेप में'),
      points: [
        T(
          'You are elected directly by the voters of your ward. A Gram Panchayat has at least 7 and at most 17 members, as the Government fixes. (Section 10)',
          'तुमची निवड तुमच्या प्रभागातील मतदार थेट करतात. ग्रामपंचायतीत शासन ठरवेल त्याप्रमाणे किमान 7 आणि कमाल 17 सदस्य असतात. (कलम 10)',
          'आपका चुनाव आपके वार्ड के मतदाता सीधे करते हैं। ग्राम पंचायत में सरकार द्वारा तय अनुसार कम से कम 7 और अधिकतम 17 सदस्य होते हैं। (धारा 10)',
        ),
        T(
          'To stand, your name must be on the village voter list and you must be at least 21 on the last day of nominations. If you were born on or after 1 January 1995, you must have passed at least Class 7. (Section 13)',
          'उमेदवारीसाठी तुमचे नाव गावाच्या मतदार यादीत असावे आणि नामनिर्देशनाच्या शेवटच्या दिवशी वय किमान 21 वर्षे असावे. 1 जानेवारी 1995 रोजी किंवा त्यानंतर जन्मलेल्या उमेदवाराने किमान सातवी उत्तीर्ण असणे आवश्यक आहे. (कलम 13)',
          'उम्मीदवारी के लिए आपका नाम गाँव की मतदाता सूची में होना चाहिए और नामांकन के अंतिम दिन आयु कम से कम 21 वर्ष होनी चाहिए। 1 जनवरी 1995 को या उसके बाद जन्मे उम्मीदवार का कम से कम सातवीं पास होना आवश्यक है। (धारा 13)',
        ),
        T(
          'The term is five years. (Section 27, Article 243E)',
          'सदस्याचा कार्यकाल पाच वर्षांचा असतो. (कलम 27, अनुच्छेद 243E)',
          'सदस्य का कार्यकाल पाँच वर्ष का होता है। (धारा 27, अनुच्छेद 243E)',
        ),
        T(
          'Half of all seats are reserved for women, including women of the Scheduled Castes, Scheduled Tribes and Backward Classes. Seats are also reserved for SC, ST and Backward Class citizens, and the total reservation for these groups stays within 50 percent. (Section 10)',
          'एकूण जागांपैकी निम्म्या जागा महिलांसाठी राखीव असतात. यात अनुसूचित जाती, अनुसूचित जमाती व नागरिकांचा मागास प्रवर्ग यांतील महिलांचा समावेश असतो. या प्रवर्गांसाठीही जागा राखीव असतात आणि त्यांचे एकूण आरक्षण 50 टक्क्यांच्या आत असते. (कलम 10)',
          'कुल सीटों में से आधी सीटें महिलाओं के लिए आरक्षित होती हैं, जिनमें अनुसूचित जाति, अनुसूचित जनजाति और पिछड़े वर्ग की महिलाएँ शामिल हैं। इन वर्गों के लिए भी सीटें आरक्षित होती हैं और उनका कुल आरक्षण 50 प्रतिशत के भीतर रहता है। (धारा 10)',
        ),
        T(
          'In a Gram Panchayat wholly in a Scheduled (tribal) Area, at least half of the seats are reserved for Scheduled Tribes. (Section 10)',
          'पूर्णपणे अनुसूचित (आदिवासी) क्षेत्रातील ग्रामपंचायतीत किमान निम्म्या जागा अनुसूचित जमातींसाठी राखीव असतात. (कलम 10)',
          'पूरी तरह अनुसूचित (आदिवासी) क्षेत्र में स्थित ग्राम पंचायत में कम से कम आधी सीटें अनुसूचित जनजातियों के लिए आरक्षित होती हैं। (धारा 10)',
        ),
        T(
          'If you won a reserved seat with only an application for the caste validity certificate, you must submit the certificate within six months of being declared elected, or your election ends from the start. For those elected from 9 February 2026 up to the August 2026 Ordinance, the time is twelve months. (Section 10-1A, as amended in 2025 and by Ordinance X of 2026)',
          'राखीव जागेवर केवळ जात वैधता प्रमाणपत्राच्या अर्जाच्या आधारे निवडून आल्यास, निवडून आल्याचे घोषित झाल्यापासून सहा महिन्यांत वैधता प्रमाणपत्र सादर करावे लागते. नाहीतर निवड सुरुवातीपासून रद्द समजली जाते. 9 फेब्रुवारी 2026 पासून ऑगस्ट 2026 च्या अध्यादेशापर्यंत निवडून आलेल्यांसाठी ही मुदत बारा महिने आहे. (कलम 10-1A, 2025 ची सुधारणा व अध्यादेश क्र. 10, 2026)',
          'आरक्षित सीट पर केवल जाति वैधता प्रमाणपत्र के आवेदन के आधार पर चुने जाने पर, निर्वाचित घोषित होने से छह महीने में वैधता प्रमाणपत्र देना होता है, वरना चुनाव शुरू से रद्द माना जाता है। 9 फरवरी 2026 से अगस्त 2026 के अध्यादेश तक चुने गए लोगों के लिए यह समय-सीमा बारह महीने है। (धारा 10-1A, 2025 का संशोधन और अध्यादेश क्र. 10, 2026)',
        ),
      ],
    },
    {
      heading: T('Your rights in Gram Panchayat meetings', 'ग्रामपंचायत सभेतील तुमचे अधिकार', 'ग्राम पंचायत बैठक में आपके अधिकार'),
      points: [
        T(
          'The Gram Panchayat must meet at least once a month, and you must get notice at least three clear days before an ordinary meeting. (Meetings Rules rules 3 and 4)',
          'ग्रामपंचायतीची सभा दर महिन्याला किमान एकदा झाली पाहिजे आणि सामान्य सभेची नोटीस तुम्हाला किमान तीन पूर्ण दिवस आधी मिळाली पाहिजे. (सभा नियम 3 व 4)',
          'ग्राम पंचायत की बैठक हर महीने कम से कम एक बार होनी चाहिए और साधारण बैठक की सूचना आपको कम से कम तीन पूरे दिन पहले मिलनी चाहिए। (बैठक नियम 3 और 4)',
        ),
        T(
          'Three or more members together can make the Sarpanch put an item on the agenda of the next meeting. (Section 38)',
          'तीन किंवा अधिक सदस्यांनी मिळून मागणी केल्यास एखादा विषय पुढील सभेच्या विषयसूचीत घेणे सरपंचावर बंधनकारक आहे. (कलम 38)',
          'तीन या अधिक सदस्य मिलकर माँग करें तो कोई विषय अगली बैठक के एजेंडा में लेना सरपंच के लिए अनिवार्य है। (धारा 38)',
        ),
        T(
          'If at least half the members ask in writing, the Sarpanch must call a special meeting within eight days. (Meetings Rules rule 5)',
          'किमान निम्म्या सदस्यांनी लेखी मागणी केल्यास सरपंचाने आठ दिवसांच्या आत विशेष सभा बोलवावी लागते. (सभा नियम 5)',
          'कम से कम आधे सदस्य लिखित माँग करें तो सरपंच को आठ दिन के भीतर विशेष बैठक बुलानी होती है। (बैठक नियम 5)',
        ),
        T(
          'No money matter can be decided unless it was on the agenda sent to you in advance. (Section 38)',
          'आधी पाठवलेल्या विषयसूचीत नसलेला कोणताही आर्थिक विषय सभेत ठरवता येत नाही. (कलम 38)',
          'पहले से भेजे गए एजेंडा में न होने वाला कोई भी वित्तीय विषय बैठक में तय नहीं किया जा सकता। (धारा 38)',
        ),
        T(
          'You vote on every resolution. The minutes book records how members voted, and you may inspect it at any reasonable time. (Meetings Rules rule 40)',
          'प्रत्येक ठरावावर तुम्ही मतदान करता. सदस्यांनी कसे मतदान केले ते इतिवृत्त वहीत नोंदवले जाते आणि ती वही तुम्ही कोणत्याही योग्य वेळी पाहू शकता. (सभा नियम 40)',
          'हर प्रस्ताव पर आप मतदान करते हैं। सदस्यों ने कैसे मतदान किया, यह कार्यवृत्त पुस्तिका में दर्ज होता है और आप उसे किसी भी उचित समय देख सकते हैं। (बैठक नियम 40)',
        ),
        T(
          'If neither the Sarpanch nor the Upa-Sarpanch is present, the members present choose one of themselves to preside. (Meetings Rules rule 8)',
          'सरपंच व उपसरपंच दोघेही अनुपस्थित असल्यास उपस्थित सदस्य आपल्यापैकी एकाची अध्यक्ष म्हणून निवड करतात. (सभा नियम 8)',
          'सरपंच और उपसरपंच दोनों अनुपस्थित हों तो उपस्थित सदस्य अपने में से किसी एक को अध्यक्ष चुनते हैं। (बैठक नियम 8)',
        ),
      ],
    },
    {
      heading: T('Your ward and the Gram Sabha', 'तुमचा प्रभाग आणि ग्रामसभा', 'आपका वार्ड और ग्राम सभा'),
      points: [
        T(
          'Before each regular Gram Sabha, you must call a ward sabha of your ward and keep a record of its proceedings. (Section 7(5A))',
          'प्रत्येक नियमित ग्रामसभेपूर्वी तुमच्या प्रभागाची प्रभाग सभा तुम्ही बोलवावी आणि तिच्या कामकाजाची नोंद ठेवावी. (कलम 7(5A))',
          'हर नियमित ग्राम सभा से पहले आपको अपने वार्ड की वार्ड सभा बुलानी होती है और उसकी कार्यवाही का रिकॉर्ड रखना होता है। (धारा 7(5A))',
        ),
        T(
          'Raise your ward\'s needs in the monthly meeting and in the Gram Sabha. Works go into the year\'s development work programme placed before the first Gram Sabha. (Section 8)',
          'तुमच्या प्रभागातील गरजा मासिक सभेत आणि ग्रामसभेत मांडा. कामे वर्षाच्या विकास कामांच्या कार्यक्रमात येतात, जो वर्षातील पहिल्या ग्रामसभेपुढे ठेवला जातो. (कलम 8)',
          'अपने वार्ड की जरूरतें मासिक बैठक और ग्राम सभा में रखें। कार्य वर्ष के विकास कार्य कार्यक्रम में आते हैं, जो वर्ष की पहली ग्राम सभा में रखा जाता है। (धारा 8)',
        ),
        T(
          'The Gram Sabha must meet at least four times a year. It approves development plans before they are carried out and selects beneficiaries of individual-benefit schemes. (Sections 7 and 8AA)',
          'ग्रामसभा वर्षातून किमान चार वेळा झाली पाहिजे. विकास योजना राबविण्यापूर्वी ग्रामसभा त्यांना मान्यता देते आणि वैयक्तिक लाभाच्या योजनांचे लाभार्थी निवडते. (कलम 7 व 8AA)',
          'ग्राम सभा साल में कम से कम चार बार होनी चाहिए। विकास योजनाएँ लागू होने से पहले ग्राम सभा उन्हें मंजूरी देती है और व्यक्तिगत लाभ योजनाओं के लाभार्थी चुनती है। (धारा 7 और 8AA)',
        ),
        T(
          'Women members: a Mahila Sabha is held before every regular Gram Sabha. The Gram Sabha must consider its recommendations and can reject them only with written reasons. (Section 7(5))',
          'महिला सदस्यांसाठी: प्रत्येक नियमित ग्रामसभेपूर्वी महिला सभा घेतली जाते. तिच्या शिफारशींचा ग्रामसभेने विचार केलाच पाहिजे आणि त्या फेटाळायच्या असल्यास कारणे नोंदवावी लागतात. (कलम 7(5))',
          'महिला सदस्यों के लिए: हर नियमित ग्राम सभा से पहले महिला सभा होती है। ग्राम सभा को उसकी सिफारिशों पर विचार करना होता है और उन्हें केवल लिखित कारण देकर ही अस्वीकार किया जा सकता है। (धारा 7(5))',
        ),
        T(
          'The Gram Panchayat must report development spending to the Gram Sabha every six months. Ask for this report and check it for your ward. (Section 8(1A))',
          'विकास कामांवरील खर्चाचा अहवाल ग्रामपंचायतीने दर सहा महिन्यांनी ग्रामसभेला द्यावा लागतो. हा अहवाल मागा आणि तुमच्या प्रभागातील कामे तपासा. (कलम 8(1A))',
          'विकास पर हुए खर्च की रिपोर्ट ग्राम पंचायत को हर छह महीने ग्राम सभा को देनी होती है। यह रिपोर्ट माँगें और अपने वार्ड के कार्य जाँचें। (धारा 8(1A))',
        ),
        T(
          'If the Gram Sabha or Gram Panchayat finds an irregularity, it can report it to the Block Development Officer, who must act within three months. (Section 7(7))',
          'ग्रामसभा किंवा ग्रामपंचायतीला अनियमितता आढळल्यास ती गटविकास अधिकाऱ्यांना कळवता येते. त्यांनी तीन महिन्यांत कार्यवाही करणे आवश्यक आहे. (कलम 7(7))',
          'ग्राम सभा या ग्राम पंचायत को अनियमितता मिले तो उसकी सूचना खंड विकास अधिकारी को दी जा सकती है, जिन्हें तीन महीने में कार्रवाई करनी होती है। (धारा 7(7))',
        ),
      ],
    },
    {
      heading: T('No-confidence motion', 'अविश्वास ठराव', 'अविश्वास प्रस्ताव'),
      points: [
        T(
          'Members can move a no-confidence motion against the Sarpanch or Upa-Sarpanch. At least two-thirds of all members must sign the notice to the Tahsildar. (Section 35)',
          'सरपंच किंवा उपसरपंचाविरुद्ध सदस्य अविश्वास ठराव आणू शकतात. तहसीलदारांना द्यायच्या नोटिशीवर एकूण सदस्यांपैकी किमान दोन-तृतीयांश सदस्यांच्या सह्या लागतात. (कलम 35)',
          'सदस्य सरपंच या उपसरपंच के विरुद्ध अविश्वास प्रस्ताव ला सकते हैं। तहसीलदार को दी जाने वाली सूचना पर कुल सदस्यों में से कम से कम दो-तिहाई के हस्ताक्षर चाहिए। (धारा 35)',
        ),
        T(
          'The Tahsildar calls a special meeting within seven days. The motion passes only with at least three-fourths of all members. (Section 35)',
          'तहसीलदार सात दिवसांत विशेष सभा बोलावतात. एकूण सदस्यांच्या किमान तीन-चतुर्थांश बहुमतानेच ठराव मंजूर होतो. (कलम 35)',
          'तहसीलदार सात दिन में विशेष बैठक बुलाते हैं। प्रस्ताव कुल सदस्यों के कम से कम तीन-चौथाई बहुमत से ही पारित होता है। (धारा 35)',
        ),
        T(
          'Against a directly elected Sarpanch, the motion must then be confirmed by a special Gram Sabha within 15 days, by simple majority counted by heads. (Section 35(3)(b))',
          'थेट निवडून आलेल्या सरपंचाविरुद्धचा ठराव त्यानंतर 15 दिवसांत विशेष ग्रामसभेत डोकी मोजून साध्या बहुमताने कायम व्हावा लागतो. (कलम 35(3)(b))',
          'सीधे चुने गए सरपंच के विरुद्ध प्रस्ताव की पुष्टि इसके बाद 15 दिन में विशेष ग्राम सभा में सिर गिनकर साधारण बहुमत से होनी चाहिए। (धारा 35(3)(b))',
        ),
        T(
          'No motion can be moved within two years of the election of the Sarpanch or Upa-Sarpanch, or in the last six months of the term. After a failed motion, wait two years. (Section 35)',
          'सरपंच किंवा उपसरपंचाच्या निवडीपासून दोन वर्षांत किंवा कार्यकाळाच्या शेवटच्या सहा महिन्यांत ठराव आणता येत नाही. ठराव फेटाळला गेल्यास पुढील दोन वर्षे नवीन ठराव आणता येत नाही. (कलम 35)',
          'सरपंच या उपसरपंच के चुनाव से दो वर्ष के भीतर या कार्यकाल के अंतिम छह महीनों में प्रस्ताव नहीं लाया जा सकता। प्रस्ताव गिरने पर अगले दो वर्ष नया प्रस्ताव नहीं लाया जा सकता। (धारा 35)',
        ),
      ],
    },
    {
      heading: T('Your duties', 'तुमची कर्तव्ये', 'आपके कर्तव्य'),
      points: [
        T(
          'Attend every monthly meeting and the Gram Sabha. If you must be away, take leave from the Gram Panchayat. Long absence without leave can cost you the seat. (Section 40)',
          'प्रत्येक मासिक सभेला आणि ग्रामसभेला हजर राहा. गैरहजर राहावे लागणार असल्यास ग्रामपंचायतीची रजा घ्या. रजेशिवाय दीर्घ काळ गैरहजर राहिल्यास सदस्यत्व जाऊ शकते. (कलम 40)',
          'हर मासिक बैठक और ग्राम सभा में उपस्थित रहें। अनुपस्थित रहना हो तो ग्राम पंचायत से छुट्टी लें। बिना छुट्टी लंबे समय तक अनुपस्थित रहने पर सदस्यता जा सकती है। (धारा 40)',
        ),
        T(
          'Hold the ward sabha before each regular Gram Sabha and keep its record. (Section 7(5A))',
          'प्रत्येक नियमित ग्रामसभेपूर्वी प्रभाग सभा घ्या आणि तिची नोंद ठेवा. (कलम 7(5A))',
          'हर नियमित ग्राम सभा से पहले वार्ड सभा करें और उसका रिकॉर्ड रखें। (धारा 7(5A))',
        ),
        T(
          'Pay every tax or fee you owe to the Gram Panchayat or Zilla Parishad within three months of the bill. (Section 14(1)(h))',
          'ग्रामपंचायत किंवा जिल्हा परिषदेचा तुमच्यावरील कर किंवा फी बिल मिळाल्यापासून तीन महिन्यांत भरा. (कलम 14(1)(h))',
          'ग्राम पंचायत या जिला परिषद का आप पर बकाया कर या शुल्क बिल मिलने के तीन महीने के भीतर चुकाएँ। (धारा 14(1)(h))',
        ),
        T(
          'Give the toilet-use certificate the law asks for. (Section 14(1)(j-5))',
          'कायद्याने मागितलेले शौचालय वापराचे प्रमाणपत्र द्या. (कलम 14(1)(j-5))',
          'कानून द्वारा माँगा गया शौचालय उपयोग का प्रमाणपत्र दें। (धारा 14(1)(j-5))',
        ),
        T(
          'File your election expenses account within the time and in the manner the State Election Commission fixes. (Section 14B)',
          'निवडणूक खर्चाचा हिशेब राज्य निवडणूक आयोगाने ठरवलेल्या मुदतीत आणि पद्धतीने सादर करा. (कलम 14B)',
          'चुनाव खर्च का हिसाब राज्य निर्वाचन आयोग द्वारा तय समय और तरीके से जमा करें। (धारा 14B)',
        ),
        T(
          'If you were elected to more than one seat, you must give up all but one by written notice to the State Election Commission or its officer. (Section 13A)',
          'एकापेक्षा जास्त जागांवर निवडून आल्यास एक जागा सोडून इतर सर्व जागांचा राजीनामा राज्य निवडणूक आयोगाला किंवा त्यांच्या अधिकाऱ्याला लेखी नोटिशीने द्यावा लागतो. (कलम 13A)',
          'एक से अधिक सीटों पर चुने जाने पर एक को छोड़कर बाकी सभी सीटें राज्य निर्वाचन आयोग या उसके अधिकारी को लिखित सूचना देकर छोड़नी होती हैं। (धारा 13A)',
        ),
      ],
    },
    {
      heading: T('What can cost you the seat', 'सदस्यत्व कशामुळे जाऊ शकते', 'सदस्यता किन कारणों से जा सकती है'),
      points: [
        T(
          'Having more than two children (subject to the dates in the law), encroaching on government land or public property, or not giving the toilet certificate. (Section 14)',
          'दोनपेक्षा जास्त अपत्ये (कायद्यातील तारखांच्या अधीन), शासकीय जमीन किंवा सार्वजनिक मालमत्तेवर अतिक्रमण, किंवा शौचालय प्रमाणपत्र न देणे. (कलम 14)',
          'दो से अधिक संतान (कानून में दी गई तारीखों के अधीन), सरकारी जमीन या सार्वजनिक संपत्ति पर अतिक्रमण, या शौचालय प्रमाणपत्र न देना। (धारा 14)',
        ),
        T(
          'Having a share or interest, yourself or through a partner, in any work, contract or job given by the Gram Panchayat. (Section 14(1)(g))',
          'ग्रामपंचायतीने दिलेल्या कोणत्याही कामात, कंत्राटात किंवा नोकरीत स्वतः किंवा भागीदारामार्फत हिस्सा किंवा हितसंबंध असणे. (कलम 14(1)(g))',
          'ग्राम पंचायत द्वारा दिए गए किसी कार्य, ठेके या नौकरी में स्वयं या साझेदार के माध्यम से हिस्सा या हित होना। (धारा 14(1)(g))',
        ),
        T(
          'Being a government or local-body employee, or holding a paid post under the Gram Panchayat. A Police Patil counts as a government servant. (Section 14)',
          'शासकीय किंवा स्थानिक स्वराज्य संस्थेचा कर्मचारी असणे, किंवा ग्रामपंचायतीकडील मानधनी किंवा लाभाचे पद धारण करणे. पोलीस पाटील हा शासकीय कर्मचारी मानला जातो. (कलम 14)',
          'सरकारी या स्थानीय निकाय का कर्मचारी होना, या ग्राम पंचायत के अधीन वेतन वाला या लाभ का पद रखना। पुलिस पाटिल को सरकारी कर्मचारी माना जाता है। (धारा 14)',
        ),
        T(
          'Not paying Gram Panchayat or Zilla Parishad dues within three months of the bill. Paying before the last date of nominations saves a candidate. (Section 14(1)(h))',
          'बिल मिळाल्यानंतर तीन महिन्यांत ग्रामपंचायत किंवा जिल्हा परिषदेची थकबाकी न भरणे. नामनिर्देशनाच्या शेवटच्या तारखेपूर्वी रक्कम भरल्यास उमेदवार अपात्र ठरत नाही. (कलम 14(1)(h))',
          'बिल मिलने के तीन महीने में ग्राम पंचायत या जिला परिषद का बकाया न चुकाना। नामांकन की अंतिम तारीख से पहले राशि चुका दी जाए तो उम्मीदवार अयोग्य नहीं होता। (धारा 14(1)(h))',
        ),
        T(
          'Conviction for certain offences or a corrupt practice proved in an election petition: six years. Not filing election expenses: the State Election Commission may disqualify for five years. (Sections 14A and 14B)',
          'काही गुन्ह्यांत दोषी ठरणे किंवा निवडणूक याचिकेत भ्रष्ट आचरण सिद्ध होणे: सहा वर्षे अपात्रता. निवडणूक खर्चाचा हिशेब न देणे: राज्य निवडणूक आयोग पाच वर्षांसाठी अपात्र ठरवू शकतो. (कलम 14A व 14B)',
          'कुछ अपराधों में दोषसिद्धि या चुनाव याचिका में भ्रष्ट आचरण सिद्ध होना: छह वर्ष अयोग्यता। चुनाव खर्च का हिसाब न देना: राज्य निर्वाचन आयोग पाँच वर्ष के लिए अयोग्य ठहरा सकता है। (धारा 14A और 14B)',
        ),
        T(
          'Misconduct in your duties: the Divisional Commissioner can remove a member after an inquiry by the Zilla Parishad CEO and a hearing. An appeal lies to the State Government within 15 days. (Section 39)',
          'कर्तव्यात गैरवर्तन: जिल्हा परिषदेच्या मुख्य कार्यकारी अधिकाऱ्यांच्या चौकशीनंतर आणि सुनावणी देऊन विभागीय आयुक्त सदस्याला पदावरून काढू शकतात. 15 दिवसांत राज्य शासनाकडे अपील करता येते. (कलम 39)',
          'कर्तव्य में कदाचार: जिला परिषद के मुख्य कार्यकारी अधिकारी की जाँच और सुनवाई के बाद संभागीय आयुक्त सदस्य को हटा सकते हैं। 15 दिन में राज्य सरकार के पास अपील की जा सकती है। (धारा 39)',
        ),
        T(
          'The Collector decides a disqualification complaint, as far as possible within 60 days, after hearing you. You stay a member until then, and you can appeal within 15 days. (Section 16)',
          'अपात्रतेच्या तक्रारीवर जिल्हाधिकारी तुमची सुनावणी घेऊन शक्यतो 60 दिवसांत निर्णय घेतात. तोपर्यंत तुम्ही सदस्य राहता आणि निर्णयाविरुद्ध 15 दिवसांत अपील करता येते. (कलम 16)',
          'अयोग्यता की शिकायत पर कलेक्टर आपकी सुनवाई करके यथासंभव 60 दिन में निर्णय लेते हैं। तब तक आप सदस्य रहते हैं और निर्णय के विरुद्ध 15 दिन में अपील कर सकते हैं। (धारा 16)',
        ),
      ],
    },
    {
      heading: T('Allowances and committees', 'भत्ते आणि समित्या', 'भत्ते और समितियाँ'),
      points: [
        T(
          'Members can be paid travelling and daily allowance for journeys on Gram Panchayat business, at the prescribed rates. (Section 32A)',
          'ग्रामपंचायतीच्या कामासाठी केलेल्या प्रवासाचा प्रवास भत्ता व दैनिक भत्ता सदस्यांना विहित दराने मिळू शकतो. (कलम 32A)',
          'ग्राम पंचायत के काम से की गई यात्रा का यात्रा भत्ता और दैनिक भत्ता सदस्यों को निर्धारित दर पर मिल सकता है। (धारा 32A)',
        ),
        T(
          'Any other meeting allowance is only as fixed by Government order. Check the latest Rural Development Department GR with the Panchayat Samiti.',
          'इतर कोणताही सभा भत्ता फक्त शासन आदेशाने ठरल्याप्रमाणेच मिळतो. ग्रामविकास विभागाचा नवीनतम शासन निर्णय पंचायत समितीकडून तपासून घ्या.',
          'कोई अन्य बैठक भत्ता केवल सरकारी आदेश से तय अनुसार ही मिलता है। ग्राम विकास विभाग का नवीनतम शासन निर्णय पंचायत समिति से जाँच लें।',
        ),
        T(
          'The Gram Panchayat can set up Village Development Committees and beneficiary-level sub-committees. Members can serve on them. (Sections 49 and 49A)',
          'ग्रामपंचायत ग्राम विकास समित्या आणि लाभार्थी स्तरावरील उपसमित्या स्थापन करू शकते. सदस्य त्यात काम करू शकतात. (कलम 49 व 49A)',
          'ग्राम पंचायत ग्राम विकास समितियाँ और लाभार्थी स्तर की उप-समितियाँ बना सकती है। सदस्य उनमें काम कर सकते हैं। (धारा 49 और 49A)',
        ),
        T(
          'Village staff and officers must attend the Gram Sabha unless exempted, so you can raise questions about their work there. (Section 7(10))',
          'सूट नसल्यास गावातील कर्मचारी व अधिकारी यांनी ग्रामसभेला हजर राहणे आवश्यक आहे. त्यामुळे त्यांच्या कामाबाबत प्रश्न तुम्ही ग्रामसभेत विचारू शकता. (कलम 7(10))',
          'छूट न हो तो गाँव के कर्मचारी और अधिकारी ग्राम सभा में उपस्थित रहने के लिए बाध्य हैं, इसलिए उनके काम के बारे में आप वहाँ प्रश्न पूछ सकते हैं। (धारा 7(10))',
        ),
      ],
    },
    {
      heading: T('Good practice', 'चांगल्या कामकाजासाठी', 'अच्छे कामकाज के लिए'),
      points: [
        T(
          'Read the agenda before every meeting and ask in writing for any item you want discussed.',
          'प्रत्येक सभेपूर्वी विषयसूची वाचा आणि तुम्हाला हवा असलेला विषय लेखी मागणीने मांडा.',
          'हर बैठक से पहले एजेंडा पढ़ें और जो विषय चर्चा में चाहिए, उसकी लिखित माँग करें।',
        ),
        T(
          'Check that your vote and your objections are written correctly in the minutes book before they are confirmed at the next meeting. (Meetings Rules rule 40)',
          'पुढील सभेत इतिवृत्त कायम होण्यापूर्वी तुमचे मत आणि आक्षेप इतिवृत्त वहीत बरोबर नोंदवले आहेत का ते तपासा. (सभा नियम 40)',
          'अगली बैठक में कार्यवृत्त की पुष्टि होने से पहले जाँचें कि आपका मत और आपत्तियाँ पुस्तिका में सही दर्ज हैं। (बैठक नियम 40)',
        ),
        T(
          'Keep away from any decision on a work or contract in which you, your partner or your family has an interest.',
          'ज्या कामात किंवा कंत्राटात तुमचा, भागीदाराचा किंवा कुटुंबाचा हितसंबंध आहे त्या निर्णयापासून दूर राहा.',
          'जिस कार्य या ठेके में आपका, साझेदार का या परिवार का हित हो, उसके निर्णय से दूर रहें।',
        ),
        T(
          'Keep copies of notices, your leave letters and your tax receipts. They protect you if your seat is ever challenged.',
          'सभांच्या नोटिसा, रजेचे अर्ज आणि कर भरल्याच्या पावत्या यांच्या प्रती जपून ठेवा. सदस्यत्वाला कधी आव्हान दिले गेल्यास त्या उपयोगी पडतात.',
          'बैठकों की सूचनाएँ, छुट्टी के आवेदन और कर की रसीदों की प्रतियाँ संभालकर रखें। सदस्यता को कभी चुनौती मिले तो ये काम आती हैं।',
        ),
      ],
    },
  ],
  sources: [
    { label: 'Maharashtra Village Panchayats Act, 1959 (India Code, consolidated text)', url: 'https://www.indiacode.nic.in/bitstream/123456789/19645/1/village.pdf' },
    { label: 'Maharashtra Village Panchayats (Amendment) Act, 2020 (Mah. Act II of 2020): sections 35 and 38 (district website copy)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/2025021079046922.pdf' },
    { label: 'Maharashtra Village Panchayats (Amendment) Act, 2022 (Mah. Act XLII of 2022): section 35(3)(b) (district website copy)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/202502081834760629.pdf' },
    { label: 'Bombay High Court, WP 9981 of 2024, judgment of 3 January 2025 quoting section 35 as in force', url: 'https://www.verdictum.in/app-lite/pdf_upload/maha-village-panchayatwatermark-1680309.pdf' },
    { label: 'Bombay High Court, WP 11964 of 2022, judgment of 6 April 2023 quoting section 39', url: 'https://www.verdictum.in/pdf_upload/ordjudwatermark-1493947.pdf' },
    { label: 'L.C. Bill XIII of 2025 (caste validity certificate within six months), as published', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2025/LCBill13of2025MH.pdf' },
    { label: 'Mah. Ordinance X of 2026 (twelve months for caste validity for elections from 9 February 2026, sections 10-1A and 30-1A)', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2026/Ord10of2026MH.pdf' },
    { label: 'Bombay Village Panchayats (Meetings) Rules, 1959 (text, unofficial copy)', url: 'https://www.courtkutchehry.com/bare-acts/bombay-village-panchayats-meetings-rules-1959' },
    { label: 'Bombay High Court Full Bench, Viswas Pandurang Mokal v. Group Gram Panchayat Shihu, 21 April 2011, quoting Meetings Rules rule 5(1)', url: 'https://future.indiankanoon.org/doc/1765286/' },
    { label: 'Bombay High Court, Hindurao Dnyanu Shirtode v. State of Maharashtra, 3 September 1998, quoting Meetings Rules rule 4 (three clear days)', url: 'https://future.indiankanoon.org/doc/147365/' },
    { label: 'Constitution (Seventy-third Amendment) Act, 1992: Part IX (district website copy)', url: 'https://cdnbbsr.s3waas.gov.in/s31c6a0198177bfcc9bd93f6aab94aad3c/uploads/2022/05/2022051985.pdf' },
  ],
  checkedOn: '2026-12-04',
};
