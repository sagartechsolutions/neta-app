// Water conservation in villages: Jalyukt Shivar Abhiyan 2.0 and Galmukt Dharan va Galyukt Shivar.
// Every fact here was read on the source named in sourceNote on 2026-12-04.
import { T, type FundScheme } from '../types';

export const RURAL_CONSERVATION: FundScheme[] = [
  {
    id: 'jalyukt_shivar_2',
    name: T('Jalyukt Shivar Abhiyan 2.0', 'जलयुक्त शिवार अभियान 2.0', 'जलयुक्त शिवार अभियान 2.0'),
    short: T('Jalyukt Shivar 2.0', 'जलयुक्त शिवार 2.0', 'जलयुक्त शिवार 2.0'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T('Soil and Water Conservation Department', 'मृद व जलसंधारण विभाग', 'मृदा एवं जल संरक्षण विभाग'),
    area: ['rural'],
    works: ['bandhara'],
    about: T(
      'State campaign for soil and water conservation works in the villages selected for it. It runs under the Soil and Water Conservation Department Government Resolution of 3 January 2023. Works are done by several departments, such as Agriculture, Water Resources, Soil and Water Conservation, Water Supply, Employment Guarantee and the Zilla Parishad. A district level committee under the Collector guides the campaign. On 1 December 2026 the State Cabinet approved a third phase, Jalyukt Shivar 3.0, for about 18,000 villages over five years. Follow its Government Resolution once it is issued.',
      'निवडलेल्या गावांमध्ये मृद व जलसंधारणाची कामे करण्यासाठीचे राज्य शासनाचे अभियान. ते मृद व जलसंधारण विभागाच्या 3 जानेवारी 2023 च्या शासन निर्णयानुसार राबवले जाते. कामे कृषी, जलसंपदा, मृद व जलसंधारण, पाणी पुरवठा, रोजगार हमी, जिल्हा परिषद अशा अनेक विभागांमार्फत होतात. जिल्हाधिकाऱ्यांच्या अध्यक्षतेखालील जिल्हास्तरीय समिती अभियानाचे संनियंत्रण करते. राज्य मंत्रिमंडळाने 1 डिसेंबर 2026 रोजी सुमारे 18,000 गावांसाठी पाच वर्षांच्या "जलयुक्त शिवार अभियान 3.0" या तिसऱ्या टप्प्याला मान्यता दिली. त्याचा शासन निर्णय निघाल्यावर त्यानुसार कार्यवाही करा.',
      'चुने गए गाँवों में मृदा और जल संरक्षण के काम करने का राज्य शासन का अभियान। यह मृदा एवं जल संरक्षण विभाग के 3 जनवरी 2023 के शासन निर्णय के अनुसार चलता है। काम कृषि, जल संसाधन, मृदा एवं जल संरक्षण, जल आपूर्ति, रोजगार गारंटी, जिला परिषद जैसे कई विभागों से होते हैं। जिलाधिकारी की अध्यक्षता वाली जिला स्तरीय समिति अभियान की निगरानी करती है। राज्य मंत्रिमंडल ने 1 दिसंबर 2026 को लगभग 18,000 गाँवों के लिए पाँच साल के तीसरे चरण "जलयुक्त शिवार अभियान 3.0" को मंजूरी दी। उसका शासन निर्णय जारी होने पर उसी के अनुसार काम करें।',
    ),
    notFor: T(
      'Money of the campaign can be spent only on works in the villages selected under it, and only on works that cannot be funded by joining other schemes (convergence).',
      'अभियानाचा निधी फक्त अभियानात निवडलेल्या गावांतील कामांवरच, आणि इतर योजनांच्या अभिसरणातून निधी मिळू शकत नाही अशाच कामांवर खर्च करता येतो.',
      'अभियान का पैसा केवल अभियान में चुने गए गाँवों के कामों पर, और केवल उन कामों पर खर्च हो सकता है जिन्हें दूसरी योजनाओं के अभिसरण से पैसा नहीं मिल सकता।',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Gram Sabha, by resolution, for the works in the village plan. The proposal goes through the taluka office of the department that will do the work.',
      'गाव आराखड्यातील कामांसाठी ग्रामसभा ठरावाने. प्रस्ताव काम करणाऱ्या विभागाच्या तालुका कार्यालयामार्फत जातो.',
      'गाँव की योजना के कामों के लिए ग्राम सभा प्रस्ताव से। प्रस्ताव काम करने वाले विभाग के तालुका कार्यालय के माध्यम से जाता है।',
    ),
    sanctionedBy: T(
      'The district level committee chaired by the Collector oversees the works. The District Soil and Water Conservation Officer releases the money to the departments with the approval of this committee. Each department gives technical sanction and administrative approval under its own powers.',
      'जिल्हाधिकाऱ्यांच्या अध्यक्षतेखालील जिल्हास्तरीय समिती कामांवर देखरेख ठेवते. या समितीच्या मान्यतेने जिल्हा मृद व जलसंधारण अधिकारी संबंधित विभागांना निधी वितरित करतात. तांत्रिक मान्यता व प्रशासकीय मान्यता प्रत्येक विभाग आपल्या अधिकारांनुसार देतो.',
      'जिलाधिकारी की अध्यक्षता वाली जिला स्तरीय समिति कामों की निगरानी करती है। इसी समिति की मंजूरी से जिला मृदा एवं जल संरक्षण अधिकारी संबंधित विभागों को पैसा जारी करते हैं। तकनीकी स्वीकृति और प्रशासकीय स्वीकृति हर विभाग अपने अधिकारों के अनुसार देता है।',
    ),
    steps: [
      T(
        'Ask the District Soil and Water Conservation Officer or the Taluka Agriculture Officer whether the village is selected for Jalyukt Shivar Abhiyan 2.0.',
        'गाव जलयुक्त शिवार अभियान 2.0 मध्ये निवडलेले आहे का, हे जिल्हा जलसंधारण अधिकारी किंवा तालुका कृषी अधिकारी यांच्याकडून माहीत करून घ्या.',
        'जिला जल संरक्षण अधिकारी या तालुका कृषि अधिकारी से पता करें कि गाँव जलयुक्त शिवार अभियान 2.0 में चुना गया है या नहीं।',
      ),
      T(
        'If it is not selected, write to the Collector, as chairperson of the district committee, asking that the village be taken up.',
        'गाव निवडलेले नसल्यास ते अभियानात घेण्यासाठी जिल्हास्तरीय समितीचे अध्यक्ष म्हणून जिल्हाधिकाऱ्यांना पत्र द्या.',
        'गाँव चुना न गया हो तो उसे अभियान में लेने के लिए जिला स्तरीय समिति के अध्यक्ष के रूप में जिलाधिकारी को पत्र दें।',
      ),
      T(
        'In a selected village, pass a Gram Sabha resolution on the works needed: new structures, repair of old ones, nala deepening, desilting.',
        'निवडलेल्या गावात आवश्यक कामांचा ग्रामसभेचा ठराव करा: नवीन बांधकामे, जुन्या कामांची दुरुस्ती, नाला खोलीकरण, गाळ काढणे.',
        'चुने गए गाँव में जरूरी कामों का ग्राम सभा प्रस्ताव करें: नए ढाँचे, पुराने कामों की मरम्मत, नाला गहरीकरण, गाद निकालना।',
      ),
      T(
        'The department concerned prepares the estimate, gives technical sanction and administrative approval, and gets the work done.',
        'संबंधित विभाग अंदाजपत्रक तयार करून तांत्रिक मान्यता व प्रशासकीय मान्यता देतो आणि काम करून घेतो.',
        'संबंधित विभाग प्राक्कलन बनाकर तकनीकी स्वीकृति और प्रशासकीय स्वीकृति देता है और काम कराता है।',
      ),
      T(
        'Every completed work is geo-tagged and checked by an outside agency chosen by the Collector.',
        'पूर्ण झालेल्या प्रत्येक कामाचे जिओ टॅगिंग होते आणि जिल्हाधिकाऱ्यांनी निवडलेल्या त्रयस्थ संस्थेकडून मूल्यमापन होते.',
        'हर पूरे हुए काम की जियो टैगिंग होती है और जिलाधिकारी द्वारा चुनी गई बाहरी संस्था से मूल्यांकन होता है।',
      ),
    ],
    papers: [
      T('Gram Sabha resolution', 'ग्रामसभेचा ठराव', 'ग्राम सभा का प्रस्ताव'),
      T('List of the works needed, with survey or gat numbers of the sites', 'आवश्यक कामांची यादी, कामाच्या जागांचे सर्व्हे किंवा गट क्रमांक', 'जरूरी कामों की सूची, स्थलों के सर्वे या गट नंबर'),
      T('Consent of the farmers whose land is touched by the work', 'कामामुळे ज्यांच्या जमिनीचा संबंध येतो त्या शेतकऱ्यांची संमती', 'जिन किसानों की जमीन काम से जुड़ती है उनकी सहमति'),
      T('Photographs of the site before the work', 'कामापूर्वीची जागेची छायाचित्रे', 'काम से पहले की जगह की तस्वीरें'),
    ],
    sourceUrl: 'https://cdnbbsr.s3waas.gov.in/s301a0683665f38d8e5e567b3b15ca98bf/uploads/2025/01/20250829481208108.pdf',
    sourceNote: 'Soil and Water Conservation Department GR dated 6 August 2025 (release of funds for Jalyukt Shivar Abhiyan 2.0, cites the main GR of 3 January 2023) and GR dated 22 August 2025 (outside evaluation of works, departments), on the department website; Free Press Journal and UNI reports of 1 December 2026 (Cabinet approval of Jalyukt Shivar 3.0)',
    checkedOn: '2026-12-04',
  },
  {
    id: 'galmukt_dharan_galyukt_shivar',
    name: T(
      'Galmukt Dharan va Galyukt Shivar Yojana, with nala deepening (silt removal from tanks)',
      'गाळमुक्त धरण व गाळयुक्त शिवार योजना आणि नाला खोलीकरण',
      'गाळमुक्त धरण व गाळयुक्त शिवार योजना और नाला गहरीकरण (तालाबों से गाद निकालना)',
    ),
    short: T('Galmukt Dharan', 'गाळमुक्त धरण गाळयुक्त शिवार', 'गाळमुक्त धरण गाळयुक्त शिवार'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T('Soil and Water Conservation Department', 'मृद व जलसंधारण विभाग', 'मृदा एवं जल संरक्षण विभाग'),
    area: ['rural'],
    works: ['bandhara'],
    about: T(
      'Silt is dug out of tanks, bandharas and nalas so that they hold more water, and farmers carry the fertile silt to their fields. The work is done by a voluntary organisation or a government agency under the scheme rules. Eligible farmers get help for carrying the silt to their land.',
      'तलाव, बंधारे व नाल्यांमधील गाळ काढून त्यांची साठवण क्षमता वाढवली जाते आणि सुपीक गाळ शेतकरी आपल्या शेतात नेतात. गाळ काढण्याचे काम योजनेच्या नियमांनुसार अशासकीय संस्था किंवा शासकीय यंत्रणा करते. गाळ शेतात वाहून नेण्यासाठी पात्र शेतकऱ्यांना अनुदान मिळते.',
      'तालाबों, बंधारों और नालों से गाद निकालकर उनकी भंडारण क्षमता बढ़ाई जाती है और उपजाऊ गाद किसान अपने खेत में ले जाते हैं। गाद निकालने का काम योजना के नियमों के अनुसार स्वयंसेवी संस्था या सरकारी एजेंसी करती है। गाद खेत तक ले जाने के लिए पात्र किसानों को अनुदान मिलता है।',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Gram Panchayat or a voluntary organisation asks for the tank to be taken up, with the demand of the farmers who will carry the silt.',
      'गाळ नेणाऱ्या शेतकऱ्यांच्या मागणीसह ग्रामपंचायत किंवा अशासकीय संस्था तलाव योजनेत घेण्याची मागणी करते.',
      'गाद ले जाने वाले किसानों की माँग के साथ ग्राम पंचायत या स्वयंसेवी संस्था तालाब को योजना में लेने की माँग करती है।',
    ),
    sanctionedBy: T(
      'Administrative approval is given at the district level under the scheme rules. Ask the District Soil and Water Conservation Officer for the present procedure.',
      'प्रशासकीय मान्यता योजनेच्या नियमांनुसार जिल्हा स्तरावर दिली जाते. सध्याची कार्यपद्धती जिल्हा जलसंधारण अधिकाऱ्यांकडून समजून घ्या.',
      'प्रशासकीय स्वीकृति योजना के नियमों के अनुसार जिला स्तर पर दी जाती है। मौजूदा प्रक्रिया जिला जल संरक्षण अधिकारी से समझ लें।',
    ),
    limit: T(
      'Help to a farmer for carrying silt: ₹ 35.75 per cubic metre, up to ₹ 15,000 per acre, for up to 2.5 acres (at most ₹ 37,500).',
      'गाळ वाहून नेण्यासाठी शेतकऱ्याला अनुदान: प्रति घनमीटर ₹ 35.75, एकरी ₹ 15,000 पर्यंत, जास्तीत जास्त 2.5 एकरांसाठी (कमाल ₹ 37,500).',
      'गाद ले जाने के लिए किसान को अनुदान: प्रति घन मीटर ₹ 35.75, प्रति एकड़ ₹ 15,000 तक, अधिकतम 2.5 एकड़ के लिए (अधिकतम ₹ 37,500)।',
    ),
    steps: [
      T(
        'List the tanks, bandharas or nalas in the village that are full of silt and the farmers who want the silt.',
        'गावातील गाळाने भरलेले तलाव, बंधारे किंवा नाले आणि गाळ हवा असलेले शेतकरी यांची यादी करा.',
        'गाँव के गाद से भरे तालाबों, बंधारों या नालों की और गाद चाहने वाले किसानों की सूची बनाएँ।',
      ),
      T(
        'Give the demand with a Gram Panchayat resolution to the District Soil and Water Conservation Officer or the minor irrigation division of the Zilla Parishad.',
        'ग्रामपंचायतीच्या ठरावासह मागणी जिल्हा जलसंधारण अधिकारी किंवा जिल्हा परिषदेच्या लघु पाटबंधारे विभागाकडे द्या.',
        'ग्राम पंचायत के प्रस्ताव के साथ माँग जिला जल संरक्षण अधिकारी या जिला परिषद के लघु सिंचाई विभाग को दें।',
      ),
      T(
        'After administrative approval, the organisation or agency digs the silt with machines. The quantity dug is measured.',
        'प्रशासकीय मान्यतेनंतर संस्था किंवा यंत्रणा यंत्रांनी गाळ काढते. काढलेल्या गाळाचे मोजमाप केले जाते.',
        'प्रशासकीय स्वीकृति के बाद संस्था या एजेंसी मशीनों से गाद निकालती है। निकाली गई गाद की नाप होती है।',
      ),
      T(
        'Farmers carry the silt to their fields. The help for carrying silt is paid to eligible farmers as per the scheme rules.',
        'शेतकरी गाळ आपल्या शेतात नेतात. योजनेच्या नियमांनुसार पात्र शेतकऱ्यांना गाळ वाहतुकीचे अनुदान दिले जाते.',
        'किसान गाद अपने खेत में ले जाते हैं। योजना के नियमों के अनुसार पात्र किसानों को गाद ढुलाई का अनुदान दिया जाता है।',
      ),
    ],
    papers: [
      T('Gram Panchayat resolution naming the tank, bandhara or nala', 'तलाव, बंधारा किंवा नाल्याचे नाव असलेला ग्रामपंचायतीचा ठराव', 'तालाब, बंधारा या नाले के नाम वाला ग्राम पंचायत का प्रस्ताव'),
      T('List of farmers who will carry the silt, with their 7/12 extracts', 'गाळ नेणाऱ्या शेतकऱ्यांची यादी व त्यांचे 7/12 उतारे', 'गाद ले जाने वाले किसानों की सूची और उनके 7/12 उतारे'),
      T('Bank account and Aadhaar details of the farmers who ask for the help', 'अनुदान मागणाऱ्या शेतकऱ्यांचा बँक खाते व आधार तपशील', 'अनुदान माँगने वाले किसानों का बैंक खाता और आधार विवरण'),
    ],
    sourceUrl: 'https://cdnbbsr.s3waas.gov.in/s301a0683665f38d8e5e567b3b15ca98bf/uploads/2025/07/20250814687517091.pdf',
    sourceNote: 'Soil and Water Conservation Department budget estimates 2025-26 (scheme line "Silt-Free Dams and Silt-Rich Farms and Drain Deepening") on the department website; amounts for farmers as reported from district offices of the department in Free Press Journal (19 August 2026) and Navbharat (18 June 2026)',
    checkedOn: '2026-12-04',
  },
];
