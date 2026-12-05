// Village road schemes: PMGSY, Mukhyamantri Gram Sadak Yojana, Zilla Parishad road and bridge repairs.
// Every fact here was read on the source named in sourceNote on 2026-12-04.
import { T, type FundScheme } from '../types';

export const RURAL_ROADS: FundScheme[] = [
  {
    id: 'pmgsy',
    name: T('Pradhan Mantri Gram Sadak Yojana (PMGSY), now in phase IV', 'प्रधानमंत्री ग्रामसडक योजना (सध्या टप्पा 4)', 'प्रधानमंत्री ग्राम सड़क योजना (अभी चरण 4)'),
    short: T('PMGSY', 'प्रधानमंत्री ग्रामसडक', 'पीएमजीएसवाई'),
    kind: 'central_scheme',
    scope: 'central',
    department: T(
      'Ministry of Rural Development, Government of India. In Maharashtra, the Rural Development and Panchayat Raj Department',
      'ग्रामीण विकास मंत्रालय, भारत सरकार. महाराष्ट्रात ग्रामविकास आणि पंचायत राज विभाग',
      'ग्रामीण विकास मंत्रालय, भारत सरकार। महाराष्ट्र में ग्राम विकास और पंचायत राज विभाग',
    ),
    area: ['rural'],
    works: ['approach_road', 'bridge_culvert'],
    about: T(
      'Centrally sponsored scheme for all-weather roads to villages and habitations that have no road. Phase IV runs from 2024-25 to 2028-29 and is for new roads to unconnected habitations, with the bridges needed on them. Phase III (upgrading main rural roads) has been extended up to March 2028 only to finish works sanctioned before 31 March 2025.',
      'रस्ता नसलेल्या गावांना व वाड्या-वस्त्यांना बारमाही रस्त्याने जोडणारी केंद्र पुरस्कृत योजना. टप्पा 4 हा 2024-25 ते 2028-29 या काळासाठी असून त्यात न जोडलेल्या वस्त्यांना नवीन रस्ते व त्यावरील आवश्यक पूल घेतले जातात. टप्पा 3 (मुख्य ग्रामीण रस्त्यांची दर्जोन्नती) मार्च 2028 पर्यंत वाढवला आहे, पण तो फक्त 31 मार्च 2025 पूर्वी मंजूर झालेली कामे पूर्ण करण्यासाठी.',
      'बिना सड़क वाले गाँवों और बस्तियों को बारहमासी सड़क से जोड़ने वाली केंद्र प्रायोजित योजना। चरण 4 वर्ष 2024-25 से 2028-29 तक है और इसमें न जुड़ी बस्तियों के लिए नई सड़कें और उन पर जरूरी पुल लिए जाते हैं। चरण 3 (मुख्य ग्रामीण सड़कों का उन्नयन) मार्च 2028 तक बढ़ाया गया है, पर केवल 31 मार्च 2025 से पहले मंजूर कामों को पूरा करने के लिए।',
    ),
    notFor: T(
      'Phase IV is only for habitations that have no all-weather road and meet the population rule. It is not for internal village lanes or farm roads.',
      'टप्पा 4 फक्त बारमाही रस्ता नसलेल्या आणि लोकसंख्येचा निकष पूर्ण करणाऱ्या वस्त्यांसाठी आहे. गावांतर्गत गल्ल्या किंवा शेत रस्त्यांसाठी नाही.',
      'चरण 4 केवल उन बस्तियों के लिए है जहाँ बारहमासी सड़क नहीं है और जो जनसंख्या की शर्त पूरी करती हैं। गाँव की अंदरूनी गलियों या खेत रास्तों के लिए नहीं।',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The State Government sends the road proposals with detailed project reports to the Ministry. Road alignments are planned on the PM Gati Shakti portal.',
      'राज्य शासन रस्त्यांचे प्रस्ताव सविस्तर प्रकल्प अहवालासह केंद्रीय मंत्रालयाकडे पाठवते. रस्त्यांची आखणी पीएम गतिशक्ती पोर्टलवर केली जाते.',
      'राज्य सरकार सड़कों के प्रस्ताव विस्तृत परियोजना रिपोर्ट के साथ केंद्रीय मंत्रालय को भेजती है। सड़कों का संरेखण पीएम गति शक्ति पोर्टल पर तय होता है।',
    ),
    sanctionedBy: T(
      'Ministry of Rural Development, Government of India, which sanctions the works batch by batch',
      'ग्रामीण विकास मंत्रालय, भारत सरकार. मंत्रालय कामांना तुकडीनिहाय (बॅचनुसार) मंजुरी देते',
      'ग्रामीण विकास मंत्रालय, भारत सरकार। मंत्रालय कामों को बैच के अनुसार मंजूरी देता है',
    ),
    limit: T(
      'Phase IV population rule (Census 2011): 500 or more in plain areas, 250 or more in North-East and hill States and in special category areas (Schedule V tribal areas, aspirational districts and blocks, desert areas), 100 or more in Left Wing Extremism affected districts.',
      'टप्पा 4 साठी लोकसंख्येचा निकष (जनगणना 2011): सपाट भागात 500 किंवा अधिक; ईशान्य व डोंगरी राज्ये आणि विशेष वर्गातील भाग (पाचव्या अनुसूचीतील आदिवासी क्षेत्र, आकांक्षित जिल्हे व तालुके, वाळवंटी भाग) यांत 250 किंवा अधिक; नक्षलग्रस्त जिल्ह्यांत 100 किंवा अधिक.',
      'चरण 4 के लिए जनसंख्या की शर्त (जनगणना 2011): मैदानी क्षेत्र में 500 या अधिक; पूर्वोत्तर और पहाड़ी राज्यों तथा विशेष श्रेणी क्षेत्रों (पाँचवीं अनुसूची के आदिवासी क्षेत्र, आकांक्षी जिले और ब्लॉक, रेगिस्तानी क्षेत्र) में 250 या अधिक; वामपंथी उग्रवाद प्रभावित जिलों में 100 या अधिक।',
    ),
    steps: [
      T(
        'Check that the habitation has no all-weather road and meets the population rule of Census 2011.',
        'वस्तीला बारमाही रस्ता नाही आणि ती जनगणना 2011 नुसार लोकसंख्येचा निकष पूर्ण करते याची खात्री करा.',
        'देख लें कि बस्ती में बारहमासी सड़क नहीं है और वह जनगणना 2011 के अनुसार जनसंख्या की शर्त पूरी करती है।',
      ),
      T(
        'Write to the district office of the Pradhan Mantri Gram Sadak Yojana and the Rural Development Department to take the habitation in the State proposal.',
        'ही वस्ती राज्याच्या प्रस्तावात घेण्यासाठी जिल्ह्यातील प्रधानमंत्री ग्रामसडक योजना कार्यालय व ग्रामविकास विभागाला पत्र द्या.',
        'इस बस्ती को राज्य के प्रस्ताव में लेने के लिए जिले के प्रधानमंत्री ग्राम सड़क योजना कार्यालय और ग्राम विकास विभाग को पत्र दें।',
      ),
      T(
        'The State prepares the detailed project report and sends it to the Ministry of Rural Development.',
        'राज्य शासन सविस्तर प्रकल्प अहवाल तयार करून ग्रामीण विकास मंत्रालयाकडे पाठवते.',
        'राज्य विस्तृत परियोजना रिपोर्ट बनाकर ग्रामीण विकास मंत्रालय को भेजता है।',
      ),
      T(
        'After the Ministry sanctions the batch, the work is tendered and built.',
        'मंत्रालयाने तुकडीला मंजुरी दिल्यानंतर निविदा काढून काम केले जाते.',
        'मंत्रालय से बैच मंजूर होने के बाद निविदा निकालकर काम कराया जाता है।',
      ),
      T(
        'Follow up with the same office until the road and the bridges needed on it are completed.',
        'रस्ता व त्यावरील आवश्यक पूल पूर्ण होईपर्यंत त्याच कार्यालयाकडे पाठपुरावा करा.',
        'सड़क और उस पर जरूरी पुल पूरे होने तक उसी कार्यालय से लगातार संपर्क बनाए रखें।',
      ),
    ],
    papers: [
      T('Letter naming the habitation, its Census 2011 population and the nearest all-weather road', 'वस्तीचे नाव, जनगणना 2011 नुसार लोकसंख्या आणि जवळचा बारमाही रस्ता नमूद केलेले पत्र', 'बस्ती का नाम, जनगणना 2011 की जनसंख्या और निकटतम बारहमासी सड़क बताने वाला पत्र'),
      T('Gram Panchayat resolution asking for the road', 'रस्त्याची मागणी करणारा ग्रामपंचायतीचा ठराव', 'सड़क की माँग का ग्राम पंचायत का प्रस्ताव'),
      T('Village map showing the proposed road', 'प्रस्तावित रस्ता दाखवणारा गाव नकाशा', 'प्रस्तावित सड़क दिखाने वाला गाँव का नक्शा'),
    ],
    sourceUrl: 'https://www.pib.gov.in/PressReleaseIframePage.aspx?PRID=2053894&reg=48&lang=2',
    sourceNote: 'PIB release of 11 September 2024 on Cabinet approval of PMGSY-IV (2024-25 to 2028-29); PIB release of 18 April 2026 on continuing PMGSY-III up to March 2028; PIB release of 14 May 2026 on PMGSY-IV works for Maharashtra (2026-27, batch I)',
    checkedOn: '2026-12-04',
  },
  {
    id: 'mmgsy',
    name: T('Mukhyamantri Gram Sadak Yojana (MMGSY)', 'मुख्यमंत्री ग्रामसडक योजना', 'मुख्यमंत्री ग्राम सड़क योजना'),
    short: T('CM Gram Sadak', 'मुख्यमंत्री ग्रामसडक', 'मुख्यमंत्री ग्राम सड़क'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T('Rural Development and Panchayat Raj Department', 'ग्रामविकास आणि पंचायत राज विभाग', 'ग्राम विकास और पंचायत राज विभाग'),
    area: ['rural'],
    works: ['approach_road', 'bridge_culvert'],
    about: T(
      'State scheme on the lines of PMGSY. It connects unconnected habitations of at least 500 people and upgrades rural roads and other district roads that are in bad condition. Phase 1 began in 2015, phase 2 with the Government Resolution of 6 January 2022 and phase 3 with that of 16 March 2024.',
      'प्रधानमंत्री ग्रामसडक योजनेच्या धर्तीवरील राज्य योजना. किमान 500 लोकसंख्येच्या न जोडलेल्या वाड्या-वस्त्या जोडणे आणि दुरवस्था झालेले ग्रामीण रस्ते व इतर जिल्हा मार्ग यांची दर्जोन्नती करणे हा उद्देश आहे. टप्पा 1 सन 2015 मध्ये, टप्पा 2 दिनांक 6 जानेवारी 2022 च्या आणि टप्पा 3 दिनांक 16 मार्च 2024 च्या शासन निर्णयाने सुरू झाला.',
      'प्रधानमंत्री ग्राम सड़क योजना की तर्ज पर राज्य की योजना। कम से कम 500 आबादी वाली न जुड़ी बस्तियों को जोड़ना और खराब हो चुकी ग्रामीण सड़कों तथा अन्य जिला सड़कों का उन्नयन करना इसका उद्देश्य है। चरण 1 वर्ष 2015 में, चरण 2 दिनांक 6 जनवरी 2022 के और चरण 3 दिनांक 16 मार्च 2024 के शासन निर्णय से शुरू हुआ।',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The district office of the scheme proposes the roads to the Government. A representative or a Gram Panchayat can ask that office to put a road in the next list. No application by a person is needed.',
      'रस्त्यांचे प्रस्ताव योजनेचे जिल्हा कार्यालय शासनाकडे पाठवते. रस्ता पुढील यादीत घेण्यासाठी लोकप्रतिनिधी किंवा ग्रामपंचायत त्या कार्यालयाकडे मागणी करू शकतात. व्यक्तीने अर्ज करण्याची गरज नाही.',
      'सड़कों के प्रस्ताव योजना का जिला कार्यालय शासन को भेजता है। सड़क को अगली सूची में लेने के लिए जनप्रतिनिधि या ग्राम पंचायत उस कार्यालय से माँग कर सकते हैं। व्यक्ति को आवेदन करने की जरूरत नहीं।',
    ),
    sanctionedBy: T(
      'Rural Development and Panchayat Raj Department, Government of Maharashtra, which gives administrative approval to the roads',
      'ग्रामविकास आणि पंचायत राज विभाग, महाराष्ट्र शासन. रस्त्यांना प्रशासकीय मान्यता शासन स्तरावर दिली जाते',
      'ग्राम विकास और पंचायत राज विभाग, महाराष्ट्र शासन। सड़कों को प्रशासकीय स्वीकृति शासन स्तर पर दी जाती है',
    ),
    limit: T(
      'For new connectivity the habitation should have at least 500 people.',
      'नवीन जोडणीसाठी वस्तीची लोकसंख्या किमान 500 असावी.',
      'नई सड़क के लिए बस्ती की जनसंख्या कम से कम 500 होनी चाहिए।',
    ),
    steps: [
      T(
        'Find the road number and class (other district road or village road) from the Zilla Parishad works division.',
        'जिल्हा परिषद बांधकाम विभागाकडून रस्त्याचा क्रमांक व दर्जा (इतर जिल्हा मार्ग किंवा ग्रामीण मार्ग) माहीत करून घ्या.',
        'जिला परिषद निर्माण विभाग से सड़क का क्रमांक और श्रेणी (अन्य जिला मार्ग या ग्रामीण मार्ग) पता करें।',
      ),
      T(
        'Send a letter with the Gram Panchayat resolution to the district office of the Mukhyamantri Gram Sadak Yojana asking that the road be taken in the next list.',
        'रस्ता पुढील यादीत घेण्यासाठी ग्रामपंचायतीच्या ठरावासह मुख्यमंत्री ग्रामसडक योजनेच्या जिल्हा कार्यालयाला पत्र द्या.',
        'सड़क को अगली सूची में लेने के लिए ग्राम पंचायत के प्रस्ताव के साथ मुख्यमंत्री ग्राम सड़क योजना के जिला कार्यालय को पत्र दें।',
      ),
      T(
        'The district office checks the road against the rules of the scheme and sends its list to the Government.',
        'जिल्हा कार्यालय योजनेच्या निकषांनुसार रस्त्याची तपासणी करून यादी शासनाकडे पाठवते.',
        'जिला कार्यालय योजना के मानदंडों पर सड़क की जाँच कर सूची शासन को भेजता है।',
      ),
      T(
        'After administrative approval by the Government, the scheme office tenders the work and builds it.',
        'शासनाची प्रशासकीय मान्यता मिळाल्यानंतर योजनेचे कार्यालय निविदा काढून काम करते.',
        'शासन की प्रशासकीय स्वीकृति के बाद योजना कार्यालय निविदा निकालकर काम कराता है।',
      ),
    ],
    papers: [
      T('Recommendation letter naming the road, its number and length', 'रस्त्याचे नाव, क्रमांक व लांबी नमूद केलेले शिफारस पत्र', 'सड़क का नाम, क्रमांक और लंबाई बताने वाला सिफारिश पत्र'),
      T('Gram Panchayat resolution', 'ग्रामपंचायतीचा ठराव', 'ग्राम पंचायत का प्रस्ताव'),
      T('Photographs of the present condition of the road', 'रस्त्याच्या सध्याच्या स्थितीची छायाचित्रे', 'सड़क की मौजूदा हालत की तस्वीरें'),
    ],
    sourceUrl: 'https://rdd.maharashtra.gov.in/scheme/%E0%A4%AE%E0%A5%81%E0%A4%96%E0%A5%8D%E0%A4%AF%E0%A4%AE%E0%A4%82%E0%A4%A4%E0%A5%8D%E0%A4%B0%E0%A5%80-%E0%A4%97%E0%A5%8D%E0%A4%B0%E0%A4%BE%E0%A4%AE%E0%A4%B8%E0%A4%A1%E0%A4%95-%E0%A4%AF%E0%A5%8B%E0%A4%9C/',
    sourceNote: 'Rural Development Department scheme page "मुख्यमंत्री ग्रामसडक योजना" (phases and GR dates)',
    checkedOn: '2026-12-04',
  },
  {
    id: 'zp_road_bridge_repair_3054',
    name: T(
      'Road and bridge repair and upkeep programme for Zilla Parishad roads (head 3054-2419)',
      'रस्ते व पूल दुरुस्ती परिरक्षण कार्यक्रम (लेखाशीर्ष 3054-2419)',
      'जिला परिषद सड़कों के लिए सड़क और पुल मरम्मत व रखरखाव कार्यक्रम (लेखाशीर्ष 3054-2419)',
    ),
    short: T('3054 road repairs', '3054 रस्ते दुरुस्ती', '3054 सड़क मरम्मत'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T('Rural Development and Panchayat Raj Department, through the Zilla Parishad', 'ग्रामविकास आणि पंचायत राज विभाग, जिल्हा परिषदेमार्फत', 'ग्राम विकास और पंचायत राज विभाग, जिला परिषद के माध्यम से'),
    area: ['rural'],
    works: ['approach_road', 'bridge_culvert'],
    about: T(
      'Running since 2012-13 for repair of other district roads and village roads that belong to the Zilla Parishad, and the bridges and culverts on them. Small repairs cover pothole filling and side strips. Special repairs cover widening, metalling, tarring and repair of bridges and culverts.',
      'जिल्हा परिषदेकडील इतर जिल्हा मार्ग व ग्रामीण मार्ग आणि त्यावरील पूल व मोऱ्या यांच्या दुरुस्तीसाठी 2012-13 पासून सुरू असलेला कार्यक्रम. किरकोळ दुरुस्तीत खड्डे भरणे व बाजूपट्ट्यांची कामे येतात. विशेष दुरुस्तीत रुंदीकरण, खडीकरण, डांबरीकरण आणि पूल व मोऱ्यांची दुरुस्ती येते.',
      'जिला परिषद की अन्य जिला सड़कों और ग्रामीण सड़कों तथा उन पर बने पुल-पुलियों की मरम्मत के लिए 2012-13 से चल रहा कार्यक्रम। छोटी मरम्मत में गड्ढे भरना और किनारे की पट्टियाँ आती हैं। विशेष मरम्मत में चौड़ीकरण, खड़ीकरण, डामरीकरण और पुल-पुलियों की मरम्मत आती है।',
    ),
    notFor: T(
      'Only for roads that are on the Zilla Parishad list as other district roads or village roads. Not for farm roads or lanes that have no road number.',
      'फक्त जिल्हा परिषदेच्या यादीतील इतर जिल्हा मार्ग व ग्रामीण मार्गांसाठी. रस्ता क्रमांक नसलेल्या शेत रस्त्यांसाठी किंवा गल्ल्यांसाठी नाही.',
      'केवल जिला परिषद की सूची की अन्य जिला सड़कों और ग्रामीण सड़कों के लिए। बिना क्रमांक वाले खेत रास्तों या गलियों के लिए नहीं।',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'Zilla Parishad members, Panchayat Samiti members, the Gram Panchayat or the MLA ask the Zilla Parishad works division to take the road in the yearly repair programme.',
      'जिल्हा परिषद सदस्य, पंचायत समिती सदस्य, ग्रामपंचायत किंवा आमदार यांनी रस्ता वार्षिक दुरुस्ती कार्यक्रमात घेण्यासाठी जिल्हा परिषद बांधकाम विभागाकडे मागणी करावी.',
      'जिला परिषद सदस्य, पंचायत समिति सदस्य, ग्राम पंचायत या विधायक सड़क को वार्षिक मरम्मत कार्यक्रम में लेने के लिए जिला परिषद निर्माण विभाग से माँग करें।',
    ),
    sanctionedBy: T(
      'Handled at the Zilla Parishad level, under the guidelines of the Rural Development Department Government Resolution dated 10 September 2012. Ask the Zilla Parishad works division which office approves works in your district.',
      'ग्रामविकास विभागाच्या दिनांक 10 सप्टेंबर 2012 च्या शासन निर्णयातील मार्गदर्शक सूचनांनुसार जिल्हा परिषद स्तरावर. आपल्या जिल्ह्यात कामांना मान्यता कोण देते, हे जिल्हा परिषद बांधकाम विभागाकडून समजून घ्या.',
      'ग्राम विकास विभाग के दिनांक 10 सितंबर 2012 के शासन निर्णय के दिशानिर्देशों के अनुसार जिला परिषद स्तर पर। आपके जिले में कामों को मंजूरी कौन देता है, यह जिला परिषद निर्माण विभाग से पूछ लें।',
    ),
    steps: [
      T(
        'Confirm from the Zilla Parishad works division that the road is an other district road or a village road.',
        'रस्ता इतर जिल्हा मार्ग किंवा ग्रामीण मार्ग आहे याची जिल्हा परिषद बांधकाम विभागाकडून खात्री करा.',
        'जिला परिषद निर्माण विभाग से पक्का करें कि सड़क अन्य जिला मार्ग या ग्रामीण मार्ग है।',
      ),
      T(
        'Give a written demand at the Zilla Parishad with photographs of the damage.',
        'खराब भागाच्या छायाचित्रांसह जिल्हा परिषदेकडे लेखी मागणी द्या.',
        'खराब हिस्से की तस्वीरों के साथ जिला परिषद में लिखित माँग दें।',
      ),
      T(
        'The works division prepares the estimate and puts the work in the repair programme of the year.',
        'बांधकाम विभाग अंदाजपत्रक तयार करून काम त्या वर्षाच्या दुरुस्ती कार्यक्रमात घेतो.',
        'निर्माण विभाग प्राक्कलन बनाकर काम उस वर्ष के मरम्मत कार्यक्रम में लेता है।',
      ),
      T(
        'After approval, the Zilla Parishad tenders the work and gets it done.',
        'मंजुरीनंतर जिल्हा परिषद निविदा काढून काम करून घेते.',
        'मंजूरी के बाद जिला परिषद निविदा निकालकर काम कराती है।',
      ),
    ],
    papers: [
      T('Letter of demand naming the road, its number and the damaged stretch', 'रस्त्याचे नाव, क्रमांक व खराब लांबी नमूद केलेले मागणी पत्र', 'सड़क का नाम, क्रमांक और खराब हिस्से की लंबाई बताने वाला माँग पत्र'),
      T('Gram Panchayat resolution', 'ग्रामपंचायतीचा ठराव', 'ग्राम पंचायत का प्रस्ताव'),
      T('Photographs of the damaged road or bridge', 'खराब रस्त्याची किंवा पुलाची छायाचित्रे', 'खराब सड़क या पुल की तस्वीरें'),
    ],
    sourceUrl: 'https://rdd.maharashtra.gov.in/scheme/%e0%a4%b0%e0%a4%b8%e0%a5%8d%e0%a4%a4%e0%a5%87-%e0%a4%b5-%e0%a4%aa%e0%a5%82%e0%a4%b2-%e0%a4%a6%e0%a5%81%e0%a4%b0%e0%a5%81%e0%a4%b8%e0%a5%8d%e0%a4%a4%e0%a5%80-%e0%a4%aa%e0%a4%b0%e0%a4%bf%e0%a4%b0/',
    sourceNote: 'Rural Development Department scheme page "रस्ते व पूल दुरुस्ती परिरक्षण कार्यक्रम" (updated 27 January 2026), which cites the GR dated 10 September 2012',
    checkedOn: '2026-12-04',
  },
  {
    id: 'zp_road_flood_damage_3054_2911',
    name: T(
      'Heavy rain and flood damage programme for Zilla Parishad roads and bridges (head 3054-2911)',
      'अतिवृष्टी व पूरहानी कार्यक्रम (लेखाशीर्ष 3054-2911)',
      'अतिवृष्टि और बाढ़ क्षति कार्यक्रम, जिला परिषद की सड़कों और पुलों के लिए (लेखाशीर्ष 3054-2911)',
    ),
    short: T('Flood damage road repairs', 'पूरहानी रस्ते दुरुस्ती', 'बाढ़ क्षति सड़क मरम्मत'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T('Rural Development and Panchayat Raj Department, through the Zilla Parishad', 'ग्रामविकास आणि पंचायत राज विभाग, जिल्हा परिषदेमार्फत', 'ग्राम विकास और पंचायत राज विभाग, जिला परिषद के माध्यम से'),
    area: ['rural'],
    works: ['approach_road', 'bridge_culvert'],
    about: T(
      'For repair of other district roads and village roads, and the bridges on them, that are damaged by heavy rain and floods. The Government decided in November 2022 to start it as a new scheme and issued the Government Resolution in February 2023.',
      'अतिवृष्टी व पुरामुळे क्षतिग्रस्त झालेले इतर जिल्हा मार्ग व ग्रामीण मार्ग आणि त्यावरील पूल यांच्या दुरुस्तीसाठीचा कार्यक्रम. शासनाने नोव्हेंबर 2022 मध्ये ही नवीन योजना सुरू करण्याचा निर्णय घेतला आणि फेब्रुवारी 2023 मध्ये शासन निर्णय काढला.',
      'अतिवृष्टि और बाढ़ से क्षतिग्रस्त अन्य जिला सड़कों और ग्रामीण सड़कों तथा उन पर बने पुलों की मरम्मत का कार्यक्रम। शासन ने नवंबर 2022 में यह नई योजना शुरू करने का निर्णय लिया और फरवरी 2023 में शासन निर्णय जारी किया।',
    ),
    notFor: T(
      'Only for other district roads and village roads and the bridges on them. Only for damage by heavy rain and floods.',
      'फक्त इतर जिल्हा मार्ग व ग्रामीण मार्ग आणि त्यावरील पुलांसाठी. फक्त अतिवृष्टी व पुरामुळे झालेल्या नुकसानीसाठी.',
      'केवल अन्य जिला सड़कों और ग्रामीण सड़कों तथा उन पर बने पुलों के लिए। केवल अतिवृष्टि और बाढ़ से हुए नुकसान के लिए।',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'A committee chaired by the District Collector fixes the priority list of urgent works. Representatives and Gram Panchayats report the damage to the Zilla Parishad works division and the Collector.',
      'जिल्हाधिकाऱ्यांच्या अध्यक्षतेखालील समिती तातडीच्या कामांचा प्राधान्यक्रम ठरवते. लोकप्रतिनिधी व ग्रामपंचायतींनी नुकसानीची माहिती जिल्हा परिषद बांधकाम विभाग व जिल्हाधिकाऱ्यांना द्यावी.',
      'जिलाधिकारी की अध्यक्षता वाली समिति जरूरी कामों की प्राथमिकता सूची तय करती है। जनप्रतिनिधि और ग्राम पंचायतें नुकसान की जानकारी जिला परिषद निर्माण विभाग और जिलाधिकारी को दें।',
    ),
    sanctionedBy: T(
      'Rural Development Department, Government of Maharashtra. The proposal is to reach the Government after the monsoon, by the end of October.',
      'ग्रामविकास विभाग, महाराष्ट्र शासन. पावसाळा संपल्यानंतर ऑक्टोबर अखेरपर्यंत प्रस्ताव शासनास सादर करणे अपेक्षित आहे.',
      'ग्राम विकास विभाग, महाराष्ट्र शासन। बरसात खत्म होने के बाद अक्टूबर के अंत तक प्रस्ताव शासन को भेजना अपेक्षित है।',
    ),
    steps: [
      T(
        'As soon as a road or bridge is damaged, report it in writing with photographs to the Zilla Parishad works division.',
        'रस्ता किंवा पूल खराब होताच छायाचित्रांसह जिल्हा परिषद बांधकाम विभागाला लेखी कळवा.',
        'सड़क या पुल खराब होते ही तस्वीरों के साथ जिला परिषद निर्माण विभाग को लिखित सूचना दें।',
      ),
      T(
        'The works division checks the damage and prepares the estimate.',
        'बांधकाम विभाग नुकसानीची पाहणी करून अंदाजपत्रक तयार करतो.',
        'निर्माण विभाग नुकसान की जाँच कर प्राक्कलन बनाता है।',
      ),
      T(
        'The committee chaired by the Collector puts the urgent works in order of priority.',
        'जिल्हाधिकाऱ्यांच्या अध्यक्षतेखालील समिती तातडीच्या कामांचा प्राधान्यक्रम ठरवते.',
        'जिलाधिकारी की अध्यक्षता वाली समिति जरूरी कामों की प्राथमिकता तय करती है।',
      ),
      T(
        'The proposal goes to the Government by the end of October. After sanction, the Zilla Parishad gets the repair done.',
        'प्रस्ताव ऑक्टोबर अखेरपर्यंत शासनाकडे जातो. मंजुरीनंतर जिल्हा परिषद दुरुस्ती करून घेते.',
        'प्रस्ताव अक्टूबर के अंत तक शासन को जाता है। मंजूरी के बाद जिला परिषद मरम्मत कराती है।',
      ),
    ],
    papers: [
      T('Letter naming the road or bridge, its number and the damaged stretch', 'रस्ता किंवा पुलाचे नाव, क्रमांक व खराब लांबी नमूद केलेले पत्र', 'सड़क या पुल का नाम, क्रमांक और खराब हिस्से की लंबाई बताने वाला पत्र'),
      T('Photographs of the damage, with the date', 'नुकसानीची दिनांकासह छायाचित्रे', 'नुकसान की तारीख सहित तस्वीरें'),
      T('Gram Panchayat resolution', 'ग्रामपंचायतीचा ठराव', 'ग्राम पंचायत का प्रस्ताव'),
    ],
    sourceUrl: 'https://rdd.maharashtra.gov.in/scheme/%e0%a4%85%e0%a4%a4%e0%a4%bf%e0%a4%b5%e0%a5%83%e0%a4%b7%e0%a5%8d%e0%a4%9f%e0%a5%80-%e0%a4%b5-%e0%a4%aa%e0%a5%81%e0%a4%b0%e0%a4%b9%e0%a4%be%e0%a4%a8%e0%a5%80-%e0%a4%95%e0%a4%be%e0%a4%b0%e0%a5%8d/',
    sourceNote: 'Rural Development Department scheme page "अतिवृष्टी व पुरहानी कार्यक्रम (3054-2911)" (updated 27 January 2025), which cites the GR of February 2023',
    checkedOn: '2026-12-04',
  },
];
