// President (नगराध्यक्ष) and Vice-President (उपनगराध्यक्ष) of a municipal council or nagar panchayat: how chosen, powers, removal.
// Main law: Maharashtra Municipal Councils, Nagar Panchayats and Industrial Townships Act, 1965 (Sections 51 to 61, 341B-1 to 341B-7).
import { T, type RightsDoc } from '../types';

export const MUNICIPAL_COUNCIL_PRESIDENT: RightsDoc = {
  id: 'municipal_council_president',
  levels: ['mayor'],
  kind: 'position',
  title: T(
    'President and Vice-President of a municipal council or nagar panchayat',
    'नगरपरिषद किंवा नगरपंचायतीचे नगराध्यक्ष व उपनगराध्यक्ष',
    'नगर परिषद या नगर पंचायत के अध्यक्ष और उपाध्यक्ष',
  ),
  law: T(
    'Maharashtra Municipal Councils, Nagar Panchayats and Industrial Townships Act, 1965 (Sections 51 to 61; for nagar panchayats also Sections 341B-1 to 341B-7); Constitution Article 243T',
    'महाराष्ट्र नगरपरिषदा, नगरपंचायती व औद्योगिक नगरी अधिनियम, 1965 (कलम 51 ते 61; नगरपंचायतींसाठी कलम 341B-1 ते 341B-7 सुद्धा); संविधान अनुच्छेद 243T',
    'महाराष्ट्र नगर परिषद, नगर पंचायत और औद्योगिक नगरी अधिनियम, 1965 (धारा 51 से 61; नगर पंचायतों के लिए धारा 341B-1 से 341B-7 भी); संविधान अनुच्छेद 243T',
  ),
  sections: [
    {
      heading: T('The post in brief', 'पद थोडक्यात', 'पद संक्षेप में'),
      points: [
        T(
          'The President is elected directly by all the voters of the town, at the same general election as the councillors (Section 51A-1A; for nagar panchayats Section 341B-1A).',
          'नगराध्यक्षांची निवड शहरातील सर्व मतदार थेट करतात, नगरसेवकांच्या सार्वत्रिक निवडणुकीसोबतच (कलम 51A-1A; नगरपंचायतींसाठी कलम 341B-1A).',
          'अध्यक्ष का चुनाव शहर के सभी मतदाता सीधे करते हैं, पार्षदों के आम चुनाव के साथ ही (धारा 51A-1A; नगर पंचायतों के लिए धारा 341B-1A)।',
        ),
        T(
          'In the elections held from 2 December 2025, voters directly elected the Presidents of 246 municipal councils and 42 nagar panchayats.',
          '2 डिसेंबर 2025 पासून झालेल्या निवडणुकीत मतदारांनी 246 नगरपरिषदा आणि 42 नगरपंचायतींचे नगराध्यक्ष थेट निवडले.',
          '2 दिसंबर 2025 से हुए चुनाव में मतदाताओं ने 246 नगर परिषदों और 42 नगर पंचायतों के अध्यक्ष सीधे चुने।',
        ),
        T(
          'Anyone qualified to be elected as a councillor can contest for President (Section 51A-1A).',
          'नगरसेवक म्हणून निवडून येण्यास पात्र असलेली कोणतीही व्यक्ती नगराध्यक्षपदाची निवडणूक लढवू शकते (कलम 51A-1A).',
          'पार्षद चुने जाने के लिए योग्य कोई भी व्यक्ति अध्यक्ष पद का चुनाव लड़ सकता है (धारा 51A-1A)।',
        ),
        T(
          'The term of a directly elected President is five years, ending with the term of the council (Section 52).',
          'थेट निवडून आलेल्या नगराध्यक्षांचा कार्यकाळ पाच वर्षांचा असतो आणि तो परिषदेच्या मुदतीसोबत संपतो (कलम 52).',
          'सीधे चुने गए अध्यक्ष का कार्यकाल पाँच वर्ष का होता है और वह परिषद की अवधि के साथ समाप्त होता है (धारा 52)।',
        ),
        T(
          'The office of President is reserved for SC, ST, Backward Classes and women as fixed under the Act (Section 51-1A; Article 243T).',
          'नगराध्यक्षपद अधिनियमानुसार ठरवल्याप्रमाणे अनुसूचित जाती, अनुसूचित जमाती, मागासवर्ग आणि महिलांसाठी राखीव असते (कलम 51-1A; अनुच्छेद 243T).',
          'अध्यक्ष पद अधिनियम के अनुसार तय किए गए तरीके से अनुसूचित जाति, अनुसूचित जनजाति, पिछड़ा वर्ग और महिलाओं के लिए आरक्षित होता है (धारा 51-1A; अनुच्छेद 243T)।',
        ),
        T(
          'If you won a reserved office without a caste validity certificate, give it within the time in your undertaking, or your election ends (Section 51-1B). The general rule is six months. A 2026 amendment gave twelve months to those elected from 2 December 2025.',
          'राखीव पदावर जात वैधता प्रमाणपत्राशिवाय निवडून आला असाल, तर हमीपत्रातील मुदतीत ते द्या, नाहीतर निवड रद्द होते (कलम 51-1B). सर्वसाधारण नियम सहा महिन्यांचा आहे. 2026 च्या सुधारणेने 2 डिसेंबर 2025 पासून निवडून आलेल्यांना बारा महिने दिले.',
          'आरक्षित पद पर जाति वैधता प्रमाणपत्र के बिना चुने गए हों, तो वचनपत्र की अवधि में उसे दें, वरना चुनाव समाप्त होता है (धारा 51-1B)। सामान्य नियम छह महीने का है। 2026 के संशोधन ने 2 दिसंबर 2025 से चुने गए लोगों को बारह महीने दिए।',
        ),
        T(
          'If the same person wins both the President\'s post and a ward seat, the person holds both posts but has only one vote. On a tie, the President has a casting vote (Section 51A-1A, added in 2026).',
          'एकाच व्यक्तीने नगराध्यक्षपद आणि प्रभागातील नगरसेवकपद दोन्ही जिंकल्यास ती व्यक्ती दोन्ही पदे धारण करते, पण तिला एकच मत असते. मते समान पडल्यास नगराध्यक्षांना निर्णायक मत असते (कलम 51A-1A, 2026 मध्ये जोडलेली तरतूद).',
          'एक ही व्यक्ति अध्यक्ष पद और वार्ड की पार्षद सीट दोनों जीते, तो वह दोनों पद रखता है, पर उसका एक ही मत होता है। मत बराबर हों तो अध्यक्ष को निर्णायक मत होता है (धारा 51A-1A, 2026 में जोड़ा गया प्रावधान)।',
        ),
      ],
    },
    {
      heading: T('Your powers and role', 'तुमचे अधिकार आणि भूमिका', 'आपकी शक्तियाँ और भूमिका'),
      points: [
        T(
          'You preside over all meetings of the council and regulate how business is conducted in them (Section 58).',
          'परिषदेच्या सर्व सभांचे अध्यक्षस्थान तुम्ही भूषवता आणि सभेचे कामकाज नियमानुसार चालवता (कलम 58).',
          'परिषद की सभी बैठकों की अध्यक्षता आप करते हैं और उनका कामकाज नियम से चलाते हैं (धारा 58)।',
        ),
        T(
          'You perform the executive functions given to the President by the Act or any other law (Section 58).',
          'अधिनियम किंवा इतर कायद्याने नगराध्यक्षांना दिलेली कार्यकारी कामे तुम्ही पार पाडता (कलम 58).',
          'अधिनियम या किसी अन्य कानून द्वारा अध्यक्ष को दिए गए कार्यकारी काम आप करते हैं (धारा 58)।',
        ),
        T(
          'As a directly elected President, you can give financial sanction to development works prescribed by the State Government, and to some works paid from State grants where the council chooses the works (Section 58).',
          'थेट निवडून आलेले नगराध्यक्ष म्हणून राज्य शासनाने ठरवलेल्या विकासकामांना आणि परिषद ज्या कामांची निवड करते अशा काही शासन अनुदानातील कामांना तुम्ही वित्तीय मंजुरी देऊ शकता (कलम 58).',
          'सीधे चुने गए अध्यक्ष के रूप में राज्य सरकार द्वारा तय विकास कार्यों को और राज्य अनुदान के ऐसे कुछ कामों को, जिनका चयन परिषद करती है, आप वित्तीय मंज़ूरी दे सकते हैं (धारा 58)।',
        ),
        T(
          'In an emergency, for the service or safety of the public, you can order a work to be done or stopped without waiting for the council. Report it at once, with reasons, to the Standing Committee and the council (Section 58).',
          'आपत्कालीन परिस्थितीत, जनतेची सेवा किंवा सुरक्षिततेसाठी, परिषदेची वाट न पाहता तुम्ही एखादे काम करण्याचा किंवा थांबवण्याचा आदेश देऊ शकता. त्याचा कारणांसह अहवाल तात्काळ स्थायी समिती व परिषदेला द्या (कलम 58).',
          'आपात स्थिति में, जनता की सेवा या सुरक्षा के लिए, परिषद की प्रतीक्षा किए बिना आप कोई काम कराने या रोकने का आदेश दे सकते हैं। उसकी रिपोर्ट कारणों सहित तुरंत स्थायी समिति और परिषद को दें (धारा 58)।',
        ),
        T(
          'Under this emergency power you cannot act against a council order, appoint staff, give routine works contracts, or sell or lease out council property (Section 58).',
          'या आपत्कालीन अधिकारात परिषदेच्या आदेशाविरुद्ध कारवाई, कर्मचारी नियुक्ती, नेहमीच्या कामांची कंत्राटे देणे, किंवा परिषदेची मालमत्ता विकणे वा भाडेपट्ट्याने देणे करता येत नाही (कलम 58).',
          'इस आपात शक्ति में परिषद के आदेश के विरुद्ध कार्रवाई, कर्मचारियों की नियुक्ति, नियमित कामों के ठेके देना, या परिषद की संपत्ति बेचना या पट्टे पर देना नहीं किया जा सकता (धारा 58)।',
        ),
        T(
          'You are the chairman of the Standing Committee (Section 64).',
          'स्थायी समितीचे अध्यक्ष तुम्ही असता (कलम 64).',
          'स्थायी समिति के अध्यक्ष आप होते हैं (धारा 64)।',
        ),
        T(
          'The Chief Officer must report cases of fraud, embezzlement, theft or loss of council money or property to you, as well as to the Government and the Director (Section 77).',
          'परिषदेच्या पैशाचा किंवा मालमत्तेचा अपहार, फसवणूक, चोरी किंवा नुकसान झाल्यास मुख्याधिकाऱ्यांनी त्याचा अहवाल शासन व संचालकांसोबत तुम्हालाही द्यावा लागतो (कलम 77).',
          'परिषद के धन या संपत्ति की धोखाधड़ी, गबन, चोरी या नुकसान होने पर मुख्य अधिकारी को उसकी रिपोर्ट सरकार और निदेशक के साथ आपको भी देनी होती है (धारा 77)।',
        ),
      ],
    },
    // PART2_SECTIONS
  ],
  sources: [
    // SOURCES
  ],
  checkedOn: '2026-12-04',
};
