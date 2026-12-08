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
          'नगरसेवकांच्या सार्वत्रिक निवडणुकीसोबतच शहरातील सर्व मतदार नगराध्यक्षांची थेट निवड करतात (कलम 51A-1A; नगरपंचायतींसाठी कलम 341B-1A).',
          'पार्षदों के आम चुनाव के साथ ही शहर के सभी मतदाता अध्यक्ष को सीधे चुनते हैं (धारा 51A-1A; नगर पंचायतों के लिए धारा 341B-1A)।',
        ),
        T(
          'In the elections held in December 2025, the Presidents of 246 municipal councils and 42 nagar panchayats were chosen by direct election.',
          'डिसेंबर 2025 मध्ये झालेल्या निवडणुकीत 246 नगरपरिषदा आणि 42 नगरपंचायतींचे नगराध्यक्ष थेट निवडणुकीने निवडले गेले.',
          'दिसंबर 2025 में हुए चुनाव में 246 नगर परिषदों और 42 नगर पंचायतों के अध्यक्ष सीधे चुनाव से चुने गए।',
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
          'If you won a reserved office without a caste validity certificate, give it within the time in your undertaking, or your election ends (Section 51-1B). The general rule is six months. A 2026 amendment gave twelve months to those elected between 2 December 2025 and 17 June 2026.',
          'राखीव पदावर जात वैधता प्रमाणपत्राशिवाय निवडून आला असाल, तर हमीपत्रातील मुदतीत ते द्या, नाहीतर निवड रद्द होते (कलम 51-1B). सर्वसाधारण नियम सहा महिन्यांचा आहे. 2026 च्या सुधारणेने 2 डिसेंबर 2025 ते 17 जून 2026 या काळात निवडून आलेल्यांना बारा महिने दिले.',
          'आरक्षित पद पर जाति वैधता प्रमाणपत्र के बिना चुने गए हों, तो वचनपत्र की अवधि में उसे दें, वरना चुनाव समाप्त होता है (धारा 51-1B)। सामान्य नियम छह महीने का है। 2026 के संशोधन ने 2 दिसंबर 2025 से 17 जून 2026 के बीच चुने गए लोगों को बारह महीने दिए।',
        ),
        T(
          'If the same person wins both the President\'s post and a ward seat, the person holds both posts but has only one vote. On a tie, the President has a casting vote (Section 51A-1A(3A); for nagar panchayats Section 341B-1A(3A); in force from 26 December 2025).',
          'एकाच व्यक्तीने नगराध्यक्षपद आणि प्रभागातील नगरसेवकपद दोन्ही जिंकल्यास ती व्यक्ती दोन्ही पदे धारण करते, पण तिला एकच मत असते. मते समान पडल्यास नगराध्यक्षांना निर्णायक मत असते (कलम 51A-1A(3A); नगरपंचायतींसाठी कलम 341B-1A(3A); 26 डिसेंबर 2025 पासून लागू).',
          'एक ही व्यक्ति अध्यक्ष पद और वार्ड की पार्षद सीट दोनों जीते, तो वह दोनों पद रखता है, पर उसका एक ही मत होता है। मत बराबर हों तो अध्यक्ष को निर्णायक मत होता है (धारा 51A-1A(3A); नगर पंचायतों के लिए धारा 341B-1A(3A); 26 दिसंबर 2025 से लागू)।',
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
          'As a directly elected President, you can give financial sanction to development works prescribed by the State Government. You can also sanction works from State grants where there is no specific rule on financial approval and the council is free to choose the work (Section 58).',
          'थेट निवडून आलेले नगराध्यक्ष म्हणून राज्य शासनाने ठरवलेल्या विकासकामांना तुम्ही वित्तीय मंजुरी देऊ शकता. शासन अनुदानातील ज्या कामांच्या वित्तीय मंजुरीबाबत विशिष्ट सूचना नाहीत आणि कामाची निवड परिषदेच्या स्वेच्छाधिकारात आहे, अशा कामांनाही तुम्ही मंजुरी देऊ शकता (कलम 58).',
          'सीधे चुने गए अध्यक्ष के रूप में राज्य सरकार द्वारा तय विकास कार्यों को आप वित्तीय मंज़ूरी दे सकते हैं। राज्य अनुदान के जिन कामों की वित्तीय मंज़ूरी पर कोई विशेष निर्देश नहीं है और काम चुनने का अधिकार परिषद के पास है, उन्हें भी आप मंज़ूरी दे सकते हैं (धारा 58)।',
        ),
        T(
          'In an emergency, for the service or safety of the public, you can order a work to be done or stopped without waiting for the council. Report it at once, with reasons, to the Standing Committee and the council (Section 58).',
          'आपत्कालीन परिस्थितीत, जनतेची सेवा किंवा सुरक्षिततेसाठी, परिषदेची वाट न पाहता तुम्ही एखादे काम करण्याचा किंवा थांबवण्याचा आदेश देऊ शकता. त्याचा कारणांसह अहवाल तात्काळ स्थायी समिती व परिषदेला द्या (कलम 58).',
          'आपात स्थिति में, जनता की सेवा या सुरक्षा के लिए, परिषद की प्रतीक्षा किए बिना आप कोई काम कराने या रोकने का आदेश दे सकते हैं। उसकी रिपोर्ट कारणों सहित तुरंत स्थायी समिति और परिषद को दें (धारा 58)।',
        ),
        T(
          'Under this emergency power you cannot act against a council order, appoint new staff, give money to any organisation, give routine works contracts, sell council property, extend a lease, or buy or take on lease new property (Section 58).',
          'या आपत्कालीन अधिकारात परिषदेच्या आदेशाविरुद्ध कारवाई करता येत नाही. तसेच नवीन कर्मचारी नियुक्त करणे, कोणत्याही संस्थेला अंशदान मंजूर करणे, नेहमीच्या कामांची कंत्राटे देणे, परिषदेची मालमत्ता विकणे, भाडेपट्ट्याची मुदत वाढवणे किंवा नवी मालमत्ता खरेदी वा भाडेपट्ट्याने घेणे करता येत नाही (कलम 58).',
          'इस आपात शक्ति में आप परिषद के आदेश के विरुद्ध कार्रवाई नहीं कर सकते। नए कर्मचारी नियुक्त करना, किसी संस्था को अंशदान देना, नियमित कामों के ठेके देना, परिषद की संपत्ति बेचना, पट्टे की अवधि बढ़ाना, या नई संपत्ति खरीदना या पट्टे पर लेना भी नहीं कर सकते (धारा 58)।',
        ),
        T(
          'You are the chairman of the Standing Committee (Sections 64 and 66).',
          'स्थायी समितीचे अध्यक्ष तुम्ही असता (कलम 64 व 66).',
          'स्थायी समिति के अध्यक्ष आप होते हैं (धारा 64 और 66)।',
        ),
        T(
          'The Chief Officer must report cases of fraud, embezzlement, theft or loss of council money or property to you, as well as to the Government and the Director (Section 77).',
          'परिषदेच्या पैशाचा किंवा मालमत्तेचा अपहार, फसवणूक, चोरी किंवा नुकसान झाल्यास मुख्याधिकाऱ्यांनी त्याचा अहवाल शासन व संचालकांसोबत तुम्हालाही द्यावा लागतो (कलम 77).',
          'परिषद के धन या संपत्ति की धोखाधड़ी, गबन, चोरी या नुकसान होने पर मुख्य अधिकारी को उसकी रिपोर्ट सरकार और निदेशक के साथ आपको भी देनी होती है (धारा 77)।',
        ),
      ],
    },
    {
      heading: T('Running the council', 'परिषदेचे कामकाज', 'परिषद का संचालन'),
      points: [
        T(
          'It is your duty to fix the dates of the ordinary meetings and call them on time. If you do not, the Collector can call the meeting (Section 81).',
          'सर्वसाधारण सभांच्या तारखा ठरवून त्या वेळेवर बोलावणे हे तुमचे कर्तव्य आहे. तुम्ही न बोलावल्यास जिल्हाधिकारी सभा बोलावू शकतात (कलम 81).',
          'साधारण बैठकों की तारीखें तय करके उन्हें समय पर बुलाना आपका कर्तव्य है। आप न बुलाएँ तो कलेक्टर बैठक बुला सकते हैं (धारा 81)।',
        ),
        T(
          'When the number of councillors fixed in the Act ask in writing, you must call a special meeting within the time in the Act. Otherwise they can go to the Collector (Section 81).',
          'अधिनियमात ठरलेल्या संख्येतील नगरसेवकांनी लेखी मागणी केल्यास अधिनियमातील मुदतीत तुम्हाला विशेष सभा बोलवावी लागते. नाहीतर ते जिल्हाधिकाऱ्यांकडे जाऊ शकतात (कलम 81).',
          'अधिनियम में तय संख्या में पार्षद लिखित माँग करें तो अधिनियम की अवधि में आपको विशेष बैठक बुलानी होती है। वरना वे कलेक्टर के पास जा सकते हैं (धारा 81)।',
        ),
        T(
          'In an emergency you can call a meeting at short notice, recording the reasons in writing (Section 81).',
          'आपत्कालीन परिस्थितीत लेखी कारणे नोंदवून तुम्ही कमी मुदतीच्या सूचनेवर सभा बोलावू शकता (कलम 81).',
          'आपात स्थिति में लिखित कारण दर्ज करके आप कम समय की सूचना पर बैठक बुला सकते हैं (धारा 81)।',
        ),
        T(
          'Decisions are by majority of members present and voting. On a tie, the person presiding has a casting vote (Section 81).',
          'निर्णय उपस्थित राहून मतदान करणाऱ्या सदस्यांच्या बहुमताने होतात. मते समान पडल्यास अध्यक्षस्थानी असलेल्या व्यक्तीला निर्णायक मत असते (कलम 81).',
          'निर्णय उपस्थित और मत देने वाले सदस्यों के बहुमत से होते हैं। मत बराबर हों तो अध्यक्षता करने वाले को निर्णायक मत होता है (धारा 81)।',
        ),
        T(
          'You are not a member of the subjects committees, but you may speak at their meetings without a vote (Section 63).',
          'तुम्ही विषय समित्यांचे सदस्य नसता, पण त्यांच्या सभांमध्ये मतदानाचा हक्क न घेता बोलू शकता (कलम 63).',
          'आप विषय समितियों के सदस्य नहीं होते, पर उनकी बैठकों में बिना मत के बोल सकते हैं (धारा 63)।',
        ),
        T(
          'Every council resolution is published on the council website, and the minutes are open to any resident. Sign the minutes on time (Section 81).',
          'परिषदेचा प्रत्येक ठराव संकेतस्थळावर प्रसिद्ध होतो आणि इतिवृत्त कोणत्याही रहिवाशाला पाहता येते. इतिवृत्तावर वेळेत स्वाक्षरी करा (कलम 81).',
          'परिषद का हर प्रस्ताव वेबसाइट पर प्रकाशित होता है और कार्यवृत्त कोई भी निवासी देख सकता है। कार्यवृत्त पर समय पर हस्ताक्षर करें (धारा 81)।',
        ),
      ],
    },
    {
      heading: T('Money, budget and the Chief Officer', 'निधी, अर्थसंकल्प आणि मुख्याधिकारी', 'धन, बजट और मुख्य अधिकारी'),
      points: [
        T(
          'The Chief Officer prepares the yearly budget estimates. You place them before the Standing Committee, which sends them to the council for adoption (Section 101).',
          'मुख्याधिकारी दरवर्षी अर्थसंकल्पीय अंदाज तयार करतात. ते तुम्ही स्थायी समितीपुढे ठेवता आणि स्थायी समिती ते मंजुरीसाठी परिषदेकडे पाठवते (कलम 101).',
          'मुख्य अधिकारी हर वर्ष बजट अनुमान तैयार करते हैं। आप उन्हें स्थायी समिति के सामने रखते हैं और स्थायी समिति उन्हें मंज़ूरी के लिए परिषद को भेजती है (धारा 101)।',
        ),
        T(
          'The Act fixes a date for each step. If the Standing Committee is late, you place the estimates before the council directly. If the council does not adopt the budget in time, you must send it to the Collector for approval (Section 101).',
          'प्रत्येक टप्प्याची तारीख अधिनियमात ठरलेली आहे. स्थायी समितीला उशीर झाल्यास तुम्ही अंदाज थेट परिषदेपुढे ठेवता. परिषदेने वेळेत अर्थसंकल्प मंजूर न केल्यास तो मंजुरीसाठी जिल्हाधिकाऱ्यांकडे पाठवावा लागतो (कलम 101).',
          'हर चरण की तारीख अधिनियम में तय है। स्थायी समिति देर करे तो आप अनुमान सीधे परिषद के सामने रखते हैं। परिषद समय पर बजट मंज़ूर न करे तो उसे मंज़ूरी के लिए कलेक्टर को भेजना होता है (धारा 101)।',
        ),
        T(
          'The Act sets limits on how much the committees and the council can sanction (Section 72).',
          'समित्या आणि परिषद किती रकमेपर्यंत मंजुरी देऊ शकतात याच्या मर्यादा अधिनियमात ठरलेल्या आहेत (कलम 72).',
          'समितियाँ और परिषद कितनी राशि तक मंज़ूरी दे सकती हैं, इसकी सीमाएँ अधिनियम में तय हैं (धारा 72)।',
        ),
        T(
          'The Chief Officer runs the financial and executive administration. Since 2018 this is no longer subject to the President\'s control, and the Chief Officer is also the Government\'s representative (Section 77).',
          'वित्तीय व कार्यकारी प्रशासन मुख्याधिकारी चालवतात. 2018 पासून हे नगराध्यक्षांच्या नियंत्रणाखाली राहिलेले नाही आणि मुख्याधिकारी हे शासनाचे प्रतिनिधीही आहेत (कलम 77).',
          'वित्तीय और कार्यकारी प्रशासन मुख्य अधिकारी चलाते हैं। 2018 से यह अध्यक्ष के नियंत्रण में नहीं रहा और मुख्य अधिकारी सरकार के प्रतिनिधि भी हैं (धारा 77)।',
        ),
        T(
          'A council resolution that breaks the law or Government policy must be sent by the Chief Officer to the Collector within three days (Sections 77 and 308).',
          'कायदा किंवा शासन धोरणाविरुद्ध असलेला परिषदेचा ठराव मुख्याधिकाऱ्यांनी तीन दिवसांत जिल्हाधिकाऱ्यांकडे पाठवावा लागतो (कलम 77 व 308).',
          'कानून या सरकारी नीति के विरुद्ध परिषद का प्रस्ताव मुख्य अधिकारी को तीन दिनों में कलेक्टर को भेजना होता है (धारा 77 और 308)।',
        ),
        T(
          'Work with the Chief Officer through written notes and council resolutions, and keep copies.',
          'मुख्याधिकाऱ्यांशी लेखी टिपणी आणि परिषदेच्या ठरावांद्वारे काम करा आणि त्यांच्या प्रती ठेवा.',
          'मुख्य अधिकारी के साथ लिखित टिप्पणियों और परिषद के प्रस्तावों के ज़रिए काम करें और उनकी प्रतियाँ रखें।',
        ),
      ],
    },
    {
      heading: T('What can cost you the post', 'पद कशामुळे जाऊ शकते', 'पद किन कारणों से जा सकता है'),
      points: [
        T(
          'At least half of all councillors can send the Collector a requisition with charges of misconduct against a directly elected President. No such requisition can be sent within two and a half years of the election (Section 55-1; for nagar panchayats also Section 341B-7).',
          'थेट निवडून आलेल्या नगराध्यक्षांविरुद्ध गैरवर्तनाचे आरोप असलेले मागणीपत्र एकूण नगरसेवकांपैकी किमान निम्मे नगरसेवक जिल्हाधिकाऱ्यांकडे पाठवू शकतात. निवडीपासून अडीच वर्षांच्या आत असे मागणीपत्र पाठवता येत नाही (कलम 55-1; नगरपंचायतींसाठी कलम 341B-7 सुद्धा).',
          'सीधे चुने गए अध्यक्ष के विरुद्ध दुराचार के आरोपों वाला माँग पत्र कुल पार्षदों में से कम से कम आधे पार्षद कलेक्टर को भेज सकते हैं। चुनाव से ढाई वर्ष के भीतर ऐसा माँग पत्र नहीं भेजा जा सकता (धारा 55-1; नगर पंचायतों के लिए धारा 341B-7 भी)।',
        ),
        T(
          'The Collector inquires within one month (at most three months) and reports to the Government. The Government decides within six months of the report (Sections 55-1 and 55A).',
          'जिल्हाधिकारी एका महिन्यात (जास्तीत जास्त तीन महिन्यांत) चौकशी करून शासनाला अहवाल देतात. अहवाल मिळाल्यापासून सहा महिन्यांत शासन निर्णय घेते (कलम 55-1 व 55A).',
          'कलेक्टर एक महीने में (अधिकतम तीन महीने में) जाँच करके सरकार को रिपोर्ट देते हैं। रिपोर्ट मिलने से छह महीने में सरकार निर्णय लेती है (धारा 55-1 और 55A)।',
        ),
        T(
          'The Government can remove a President or Vice-President for misconduct, neglect of duty or disgraceful conduct, after giving a chance to explain. The person cannot be elected to that post again for the rest of the term (Section 55A).',
          'गैरवर्तन, कर्तव्यात कसूर किंवा लज्जास्पद वर्तनासाठी, खुलासा करण्याची संधी देऊन, शासन नगराध्यक्ष किंवा उपनगराध्यक्षांना पदावरून दूर करू शकते. उरलेल्या मुदतीत ती व्यक्ती त्या पदावर पुन्हा निवडली जाऊ शकत नाही (कलम 55A).',
          'दुराचार, कर्तव्य में लापरवाही या लज्जाजनक आचरण के लिए, सफ़ाई का अवसर देकर, सरकार अध्यक्ष या उपाध्यक्ष को पद से हटा सकती है। शेष अवधि में वह व्यक्ति उस पद पर फिर नहीं चुना जा सकता (धारा 55A)।',
        ),
        T(
          'A person found guilty of misconduct as President or Vice-President can also be barred from being a councillor (Sections 16 and 55B).',
          'नगराध्यक्ष किंवा उपनगराध्यक्ष म्हणून गैरवर्तनासाठी दोषी ठरलेली व्यक्ती नगरसेवक होण्यासही अपात्र ठरू शकते (कलम 16 व 55B).',
          'अध्यक्ष या उपाध्यक्ष के रूप में दुराचार का दोषी पाया गया व्यक्ति पार्षद बनने के लिए भी अयोग्य हो सकता है (धारा 16 और 55B)।',
        ),
        T(
          'Staying away from the town without the council\'s leave beyond the period in the Act can end your post. The Collector decides after hearing you (Section 56).',
          'परिषदेच्या रजेशिवाय अधिनियमातील कालावधीपेक्षा जास्त काळ शहराबाहेर राहिल्यास पद जाऊ शकते. जिल्हाधिकारी तुमची सुनावणी घेऊन निर्णय देतात (कलम 56).',
          'परिषद की छुट्टी के बिना अधिनियम में तय अवधि से अधिक समय शहर से बाहर रहने पर पद जा सकता है। कलेक्टर आपकी सुनवाई करके निर्णय देते हैं (धारा 56)।',
        ),
        T(
          'Keep clear of the grounds that disqualify a councillor, such as illegal construction, interest in council contracts, unpaid council dues and more than two children. The Supreme Court upheld the disqualification of a councillor who was council President, for her husband\'s unauthorised construction (Sections 16 and 44).',
          'अनधिकृत बांधकाम, परिषदेच्या कंत्राटातील हितसंबंध, परिषदेची थकबाकी, दोनपेक्षा जास्त अपत्ये अशा नगरसेवक अपात्रतेच्या कारणांपासून दूर राहा. पतीच्या अनधिकृत बांधकामामुळे नगराध्यक्ष असलेल्या नगरसेविकेची अपात्रता सर्वोच्च न्यायालयाने कायम ठेवली आहे (कलम 16 व 44).',
          'अनधिकृत निर्माण, परिषद के ठेकों में हित, परिषद का बकाया, दो से अधिक संतान जैसे पार्षद अयोग्यता के कारणों से दूर रहें। पति के अनधिकृत निर्माण के कारण अध्यक्ष रहीं पार्षद की अयोग्यता को सर्वोच्च न्यायालय ने सही ठहराया है (धारा 16 और 44)।',
        ),
        T(
          'In a nagar panchayat whose President was elected by the councillors under the earlier system, two-thirds of all councillors can remove the President at a special meeting, but not within one year of the election (Section 341B-5).',
          'ज्या नगरपंचायतीत पूर्वीच्या पद्धतीने नगरसेवकांनी नगराध्यक्ष निवडले आहेत, तेथे एकूण नगरसेवकांपैकी दोन-तृतीयांश नगरसेवक विशेष सभेत नगराध्यक्षांना पदावरून दूर करू शकतात, पण निवडीपासून एका वर्षाच्या आत नाही (कलम 341B-5).',
          'जिस नगर पंचायत में पुरानी व्यवस्था से पार्षदों ने अध्यक्ष चुना है, वहाँ कुल पार्षदों में से दो तिहाई पार्षद विशेष बैठक में अध्यक्ष को हटा सकते हैं, पर चुनाव से एक वर्ष के भीतर नहीं (धारा 341B-5)।',
        ),
      ],
    },
    {
      heading: T('The Vice-President', 'उपनगराध्यक्ष', 'उपाध्यक्ष'),
      points: [
        T(
          'The elected councillors choose the Vice-President from among themselves at a special meeting. The Collector or an officer named by him presides and does not vote (Section 51A).',
          'निवडून आलेले नगरसेवक विशेष सभेत आपल्यातून उपनगराध्यक्षांची निवड करतात. त्या सभेचे अध्यक्षस्थान जिल्हाधिकारी किंवा त्यांनी नेमलेले अधिकारी भूषवतात आणि ते मतदान करत नाहीत (कलम 51A).',
          'चुने गए पार्षद विशेष बैठक में अपने में से उपाध्यक्ष चुनते हैं। उस बैठक की अध्यक्षता कलेक्टर या उनके द्वारा नामित अधिकारी करते हैं और वे मत नहीं देते (धारा 51A)।',
        ),
        T(
          'Where the President is directly elected, the Vice-President\'s term is also five years, ending with the council\'s term (Section 51A).',
          'नगराध्यक्ष थेट निवडले जात असल्यास उपनगराध्यक्षांचा कार्यकाळही पाच वर्षांचा असतो आणि तो परिषदेच्या मुदतीसोबत संपतो (कलम 51A).',
          'जहाँ अध्यक्ष सीधे चुने जाते हैं, वहाँ उपाध्यक्ष का कार्यकाल भी पाँच वर्ष का होता है और परिषद की अवधि के साथ समाप्त होता है (धारा 51A)।',
        ),
        T(
          'The Vice-President presides over council meetings when the President is absent, acts for the President during absence, and does the work the President deputes (Section 59).',
          'नगराध्यक्ष गैरहजर असताना उपनगराध्यक्ष परिषदेच्या सभेचे अध्यक्षस्थान भूषवतात, त्यांच्या गैरहजेरीत त्यांचे काम पाहतात आणि नगराध्यक्षांनी सोपवलेली कामे करतात (कलम 59).',
          'अध्यक्ष की अनुपस्थिति में उपाध्यक्ष परिषद की बैठक की अध्यक्षता करते हैं, उनकी अनुपस्थिति में उनका काम देखते हैं और अध्यक्ष द्वारा सौंपे गए काम करते हैं (धारा 59)।',
        ),
        T(
          'The Vice-President is the ex officio chairman of one subjects committee and so sits on the Standing Committee (Sections 63 and 64).',
          'उपनगराध्यक्ष एका विषय समितीचे पदसिद्ध सभापती असतात आणि त्यामुळे स्थायी समितीचे सदस्य असतात (कलम 63 व 64).',
          'उपाध्यक्ष एक विषय समिति के पदेन अध्यक्ष होते हैं और इसलिए स्थायी समिति के सदस्य होते हैं (धारा 63 और 64)।',
        ),
        T(
          'The councillors can remove the Vice-President by the special majority laid down in the Act, at a special meeting, but not soon after the election (Section 55-1A). The Government can also remove the Vice-President (Section 55A).',
          'अधिनियमात ठरलेल्या विशेष बहुमताने, विशेष सभेत, नगरसेवक उपनगराध्यक्षांना पदावरून दूर करू शकतात, पण निवडीनंतर लगेच नाही (कलम 55-1A). शासनही उपनगराध्यक्षांना पदावरून दूर करू शकते (कलम 55A).',
          'अधिनियम में तय विशेष बहुमत से, विशेष बैठक में, पार्षद उपाध्यक्ष को हटा सकते हैं, पर चुनाव के तुरंत बाद नहीं (धारा 55-1A)। सरकार भी उपाध्यक्ष को हटा सकती है (धारा 55A)।',
        ),
      ],
    },
    {
      heading: T('Pay, allowances and facilities', 'मानधन, भत्ते आणि सुविधा', 'मानदेय, भत्ते और सुविधाएँ'),
      points: [
        T(
          'The President gets the honorarium and allowances fixed by order of the State Government (Section 61).',
          'नगराध्यक्षांना राज्य शासनाच्या आदेशाने ठरलेले मानधन व भत्ते मिळतात (कलम 61).',
          'अध्यक्ष को राज्य सरकार के आदेश से तय मानदेय और भत्ते मिलते हैं (धारा 61)।',
        ),
        T(
          'Like every councillor, the President also gets the meeting allowance for council and committee meetings attended (Section 61).',
          'प्रत्येक नगरसेवकाप्रमाणे नगराध्यक्षांनाही परिषद व समित्यांच्या सभांना हजर राहिल्याबद्दल सभा भत्ता मिळतो (कलम 61).',
          'हर पार्षद की तरह अध्यक्ष को भी परिषद और समितियों की बैठकों में उपस्थित रहने पर बैठक भत्ता मिलता है (धारा 61)।',
        ),
        T(
          'Receiving these allowances does not disqualify you (Section 61).',
          'हे भत्ते घेतल्याने तुम्ही अपात्र ठरत नाही (कलम 61).',
          'ये भत्ते लेने से आप अयोग्य नहीं होते (धारा 61)।',
        ),
        T(
          'Amounts are fixed by Government order and change from time to time. Check the current order with the Chief Officer.',
          'रक्कम शासन आदेशाने ठरते आणि वेळोवेळी बदलते. सध्याचा आदेश मुख्याधिकाऱ्यांकडून तपासा.',
          'राशि सरकारी आदेश से तय होती है और समय समय पर बदलती है। वर्तमान आदेश मुख्य अधिकारी से देखें।',
        ),
      ],
    },
    {
      heading: T('Your duties and good practice', 'तुमची कर्तव्ये आणि चांगल्या सवयी', 'आपके कर्तव्य और अच्छी आदतें'),
      points: [
        T(
          'Act as the head of the whole town and the whole council, not only of your party.',
          'फक्त तुमच्या पक्षाचे नव्हे तर संपूर्ण शहराचे आणि संपूर्ण परिषदेचे प्रमुख म्हणून वागा.',
          'केवल अपने दल के नहीं, पूरे शहर और पूरी परिषद के प्रमुख के रूप में व्यवहार करें।',
        ),
        T(
          'See that the budget is taken up and adopted in time, so that town works do not stop.',
          'शहरातील कामे थांबू नयेत म्हणून अर्थसंकल्पावर वेळेत चर्चा होऊन तो मंजूर होईल याची काळजी घ्या.',
          'शहर के काम न रुकें, इसलिए बजट पर समय पर चर्चा होकर वह मंज़ूर हो, इसका ध्यान रखें।',
        ),
        T(
          'Record the reasons for every emergency order and report it at the next meetings of the Standing Committee and the council.',
          'प्रत्येक आपत्कालीन आदेशाची कारणे नोंदवा आणि स्थायी समिती व परिषदेच्या पुढील सभेत त्याचा अहवाल द्या.',
          'हर आपात आदेश के कारण दर्ज करें और स्थायी समिति व परिषद की अगली बैठक में उसकी रिपोर्ट दें।',
        ),
        T(
          'Declare your interest openly and stay out of any decision where you, your family or your business gains.',
          'तुमचे हितसंबंध उघडपणे जाहीर करा आणि ज्या निर्णयात तुमचा, कुटुंबाचा किंवा व्यवसायाचा फायदा आहे त्यापासून दूर राहा.',
          'अपना हित खुलकर बताएँ और जिस निर्णय में आपका, परिवार का या व्यवसाय का लाभ हो, उससे दूर रहें।',
        ),
        T(
          'File your election expense account within the time fixed by the State Election Commission.',
          'तुमचा निवडणूक खर्चाचा हिशेब राज्य निवडणूक आयोगाने ठरवलेल्या मुदतीत सादर करा.',
          'अपना चुनाव खर्च का हिसाब राज्य निर्वाचन आयोग द्वारा तय समय सीमा में जमा करें।',
        ),
        T(
          'When you leave the post, hand over charge and records to your successor (Section 57).',
          'पद सोडताना कार्यभार आणि नोंदी तुमच्या उत्तराधिकाऱ्याकडे सुपूर्द करा (कलम 57).',
          'पद छोड़ते समय कार्यभार और रिकॉर्ड अपने उत्तराधिकारी को सौंपें (धारा 57)।',
        ),
      ],
    },
  ],
  sources: [
    { label: 'Maharashtra Municipal Councils, Nagar Panchayats and Industrial Townships Act, 1965 (India Code, text as on 4 April 2025, arrangement of sections)', url: 'https://www.indiacode.nic.in/bitstream/123456789/16073/3/maharashtra_municipa.pdf' },
    { label: 'Mah. Ordinance IX of 2016 (19 May 2016): Section 51A-1A inserted; anyone qualified as a councillor may stand for President; President elected at the same time as the council general election', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2016/Ord9of2016MH.pdf' },
    { label: 'Mah. Ordinance IV of 2022 (14 July 2022): direct election of President of councils and nagar panchayats, five-year term (Sections 51A-1A, 52, 341B-1A)', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2022/Ordinance%20No.%204%20of%202022%20MH.pdf' },
    { label: 'Mah. Ordinance IV of 2018: removal of directly elected President (Section 55-1), Government decision (Section 55A), President\'s financial sanction (Section 58), Chief Officer (Section 77), application to nagar panchayats (Section 341B-7)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/2025021129727850.pdf' },
    { label: 'Mah. Ordinance XIII of 2025 (Gazette, 26 December 2025): President also elected as councillor holds both posts, one vote, casting vote (Sections 51A-1A(3A) and 341B-1A(3A))', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2025/Ord13of2025MH.pdf' },
    { label: 'L.A. Bill I of 2026, replacing Ordinance XIII of 2025 (same provision); passed by both Houses on 25 and 27 February 2026', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2026/Bill1of2026MH.pdf' },
    { label: 'Mah. Act XLIX of 2025 (Gazette, 26 December 2025): caste validity certificate within six months of being declared elected (Section 51-1B)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2026/02/202602251022334960.pdf' },
    { label: 'L.A. Bill XXXVIII of 2026 (Maharashtra Municipal Laws (Amendment)), replacing Ordinance IX of 2026: twelve months for those elected between 2 December 2025 and 17 June 2026; passed by both Houses on 29 June and 7 July 2026', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2026/Bill38of2026MH.pdf' },
    { label: 'Mah. Act XXXI of 2025: removal of nagar panchayat President elected by councillors (Section 341B-5)', url: 'https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/07/20250722296416833.pdf' },
    { label: 'L.A. Bill LV of 2025 (statement of objects): Section 341B-5 covers nagar panchayats whose President was elected by councillors before the 2022 amendment', url: 'https://prsindia.org/files/bills_acts/bills_states/maharashtra/2025/Bill55of2025MH.pdf' },
    { label: 'All India Radio News, 9 November 2025: 246 councils and 42 nagar panchayats to elect members and 288 Presidents', url: 'https://newsonair.gov.in/mr/nagarparishad-election/' },
    { label: 'Supreme Court judgment of 22 April 2019 (Civil Appeal 4056 of 2019): disqualification of councillor and President for spouse\'s unauthorised construction', url: 'https://api.sci.gov.in/supremecourt/2018/17505/17505_2018_Judgement_22-Apr-2019.pdf' },
    { label: 'Constitution (Seventy-fourth Amendment) Act, 1992: Article 243T (Ministry of Housing and Urban Affairs)', url: 'https://mohua.gov.in/upload/uploadfiles/files/ConsAct74.pdf' },
  ],
  checkedOn: '2026-12-04',
};
