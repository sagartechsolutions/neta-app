// Rural drinking water and sanitation: Jal Jeevan Mission 2.0 and Swachh Bharat Mission (Gramin) phase II.
// Every fact here was read on the source named in sourceNote on 2026-12-04.
import { T, type FundScheme } from '../types';

export const RURAL_WATER: FundScheme[] = [
  {
    id: 'jal_jeevan_mission',
    name: T('Jal Jeevan Mission 2.0 (Har Ghar Jal): tap water to every rural home', 'जल जीवन मिशन 2.0 (हर घर जल): प्रत्येक ग्रामीण घराला नळाने पाणी', 'जल जीवन मिशन 2.0 (हर घर जल): हर ग्रामीण घर को नल से जल'),
    short: T('JJM', 'जल जीवन मिशन', 'जल जीवन मिशन'),
    kind: 'central_scheme',
    scope: 'central',
    department: T(
      'Department of Drinking Water and Sanitation, Ministry of Jal Shakti. In Maharashtra, the Water Supply and Sanitation Department through the Zilla Parishad and Maharashtra Jeevan Pradhikaran',
      'पेयजल व स्वच्छता विभाग, जलशक्ती मंत्रालय, भारत सरकार. महाराष्ट्रात पाणी पुरवठा व स्वच्छता विभाग, जिल्हा परिषद व महाराष्ट्र जीवन प्राधिकरणामार्फत',
      'पेयजल एवं स्वच्छता विभाग, जल शक्ति मंत्रालय, भारत सरकार। महाराष्ट्र में जल आपूर्ति एवं स्वच्छता विभाग, जिला परिषद और महाराष्ट्र जीवन प्राधिकरण के माध्यम से',
    ),
    area: ['rural'],
    works: ['drinking_water', 'water_tank'],
    about: T(
      'Centrally sponsored mission to give every rural household a working tap connection. In March 2026 the Union Cabinet extended it up to December 2028 as Jal Jeevan Mission 2.0. The stress now is on finishing the sanctioned schemes, regular supply, upkeep and keeping the water source alive. A Gram Panchayat can declare itself "Har Ghar Jal" only after upkeep arrangements in the village are in place.',
      'प्रत्येक ग्रामीण कुटुंबाला कार्यरत नळजोडणी देण्यासाठीचे केंद्र पुरस्कृत मिशन. मार्च 2026 मध्ये केंद्रीय मंत्रिमंडळाने "जल जीवन मिशन 2.0" म्हणून त्याला डिसेंबर 2028 पर्यंत मुदतवाढ दिली. आता भर मंजूर योजना पूर्ण करणे, नियमित पाणीपुरवठा, देखभाल दुरुस्ती आणि पाण्याच्या स्रोताचे शाश्वतीकरण यावर आहे. गावात देखभाल दुरुस्तीची व्यवस्था झाल्यानंतरच ग्रामपंचायत स्वतःला "हर घर जल" घोषित करू शकते.',
      'हर ग्रामीण परिवार को चालू नल कनेक्शन देने का केंद्र प्रायोजित मिशन। मार्च 2026 में केंद्रीय मंत्रिमंडल ने इसे "जल जीवन मिशन 2.0" के रूप में दिसंबर 2028 तक बढ़ाया। अब जोर मंजूर योजनाएँ पूरी करने, नियमित आपूर्ति, रखरखाव और जल स्रोत को टिकाऊ रखने पर है। गाँव में रखरखाव की व्यवस्था होने के बाद ही ग्राम पंचायत खुद को "हर घर जल" घोषित कर सकती है।',
    ),
    notFor: T(
      'The Centre gives no assistance for retrofitting of old schemes under Jal Jeevan Mission 2.0. Central money is released only when the State meets the set conditions, such as the agreement with the Centre and digital mapping of each scheme.',
      'जल जीवन मिशन 2.0 मध्ये जुन्या योजनांच्या सुधारणा (रेट्रोफिटिंग) कामांसाठी केंद्राचे अर्थसाहाय्य मिळत नाही. केंद्राशी करार, प्रत्येक योजनेचे डिजिटल मॅपिंग यांसारख्या अटी राज्याने पूर्ण केल्यावरच केंद्राचा निधी मिळतो.',
      'जल जीवन मिशन 2.0 में पुरानी योजनाओं की रेट्रोफिटिंग के लिए केंद्र की सहायता नहीं मिलती। केंद्र से समझौता, हर योजना की डिजिटल मैपिंग जैसी शर्तें राज्य पूरी करे तभी केंद्र का पैसा मिलता है।',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Gram Panchayat and its Village Water and Sanitation Committee, with a Gram Sabha resolution. The rural water supply division of the Zilla Parishad or Maharashtra Jeevan Pradhikaran prepares the scheme.',
      'ग्रामसभेच्या ठरावासह ग्रामपंचायत व तिची ग्राम पाणीपुरवठा व स्वच्छता समिती. योजना जिल्हा परिषदेचा ग्रामीण पाणीपुरवठा विभाग किंवा महाराष्ट्र जीवन प्राधिकरण तयार करते.',
      'ग्राम सभा के प्रस्ताव के साथ ग्राम पंचायत और उसकी ग्राम जल आपूर्ति एवं स्वच्छता समिति। योजना जिला परिषद का ग्रामीण जल आपूर्ति विभाग या महाराष्ट्र जीवन प्राधिकरण तैयार करता है।',
    ),
    sanctionedBy: T(
      'The authority named in the State orders for Jal Jeevan Mission, by the cost of the scheme (district level or State level). Ask the Executive Engineer, Rural Water Supply, Zilla Parishad for the present position of your village scheme.',
      'जल जीवन मिशनबाबतच्या राज्य शासनाच्या आदेशांनुसार योजनेच्या किमतीप्रमाणे ठरलेला सक्षम प्राधिकारी (जिल्हा स्तर किंवा राज्य स्तर). आपल्या गावाच्या योजनेची सद्यस्थिती कार्यकारी अभियंता, ग्रामीण पाणीपुरवठा, जिल्हा परिषद यांच्याकडून समजून घ्या.',
      'जल जीवन मिशन के राज्य शासन के आदेशों के अनुसार योजना की लागत के हिसाब से तय सक्षम प्राधिकारी (जिला स्तर या राज्य स्तर)। अपने गाँव की योजना की मौजूदा स्थिति कार्यकारी अभियंता, ग्रामीण जल आपूर्ति, जिला परिषद से समझ लें।',
    ),
    steps: [
      T(
        'Find out from the Zilla Parishad rural water supply division whether a Jal Jeevan Mission scheme is sanctioned for the village and how far it is complete.',
        'गावासाठी जल जीवन मिशनची योजना मंजूर आहे का आणि ती किती पूर्ण झाली आहे, हे जिल्हा परिषदेच्या ग्रामीण पाणीपुरवठा विभागाकडून माहीत करून घ्या.',
        'जिला परिषद के ग्रामीण जल आपूर्ति विभाग से पता करें कि गाँव के लिए जल जीवन मिशन की योजना मंजूर है या नहीं और कितनी पूरी हुई है।',
      ),
      T(
        'If homes or a vasti are left out, pass a Gram Sabha resolution and write to the Executive Engineer and the Chief Executive Officer of the Zilla Parishad with the list of left out households.',
        'काही घरे किंवा वस्ती वगळली गेली असल्यास ग्रामसभेचा ठराव करा आणि वगळलेल्या कुटुंबांच्या यादीसह कार्यकारी अभियंता व मुख्य कार्यकारी अधिकारी, जिल्हा परिषद यांना पत्र द्या.',
        'कुछ घर या बस्ती छूट गई हो तो ग्राम सभा का प्रस्ताव करें और छूटे परिवारों की सूची के साथ कार्यकारी अभियंता और मुख्य कार्यकारी अधिकारी, जिला परिषद को पत्र दें।',
      ),
      T(
        'Follow up with the executing agency until the source, the tank, the pipeline and the tap connections are complete and tested.',
        'पाण्याचा स्रोत, टाकी, जलवाहिनी व नळजोडण्या पूर्ण होऊन चाचणी होईपर्यंत काम करणाऱ्या यंत्रणेकडे पाठपुरावा करा.',
        'जल स्रोत, टंकी, पाइपलाइन और नल कनेक्शन पूरे होकर परीक्षण होने तक काम करने वाली एजेंसी से लगातार संपर्क बनाए रखें।',
      ),
      T(
        'The finished scheme is formally handed over to the Gram Panchayat and the Village Water and Sanitation Committee ("Jal Arpan"). Check the work before taking it over.',
        'पूर्ण झालेली योजना ग्रामपंचायत व ग्राम पाणीपुरवठा व स्वच्छता समितीकडे रीतसर हस्तांतरित केली जाते ("जल अर्पण"). ताब्यात घेण्यापूर्वी काम तपासून घ्या.',
        'पूरी हुई योजना ग्राम पंचायत और ग्राम जल आपूर्ति एवं स्वच्छता समिति को विधिवत सौंपी जाती है ("जल अर्पण")। लेने से पहले काम जाँच लें।',
      ),
      T(
        'Set up the upkeep arrangement in the village. Only then can the Gram Panchayat certify the work and declare "Har Ghar Jal".',
        'गावात देखभाल दुरुस्तीची व्यवस्था उभी करा. त्यानंतरच ग्रामपंचायत कामाचे प्रमाणन करून "हर घर जल" घोषित करू शकते.',
        'गाँव में रखरखाव की व्यवस्था बनाएँ। उसके बाद ही ग्राम पंचायत काम को प्रमाणित कर "हर घर जल" घोषित कर सकती है।',
      ),
    ],
    papers: [
      T('Gram Sabha resolution', 'ग्रामसभेचा ठराव', 'ग्राम सभा का प्रस्ताव'),
      T('List of households or vasti without a tap connection', 'नळजोडणी नसलेल्या कुटुंबांची किंवा वस्तीची यादी', 'बिना नल कनेक्शन वाले परिवारों या बस्ती की सूची'),
      T('Details of the present water source and the present scheme, if any', 'सध्याचा पाण्याचा स्रोत व अस्तित्वातील योजनेचा तपशील', 'मौजूदा जल स्रोत और मौजूदा योजना का विवरण'),
      T('Proof of land for the tank or the source (Gram Panchayat land or a gift deed)', 'टाकी किंवा स्रोतासाठीच्या जागेचा पुरावा (ग्रामपंचायतीची जागा किंवा बक्षीसपत्र)', 'टंकी या स्रोत की जगह का प्रमाण (ग्राम पंचायत की जमीन या दानपत्र)'),
    ],
    sourceUrl: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2239620',
    sourceNote: 'Ministry of Jal Shakti release on PIB dated 13 March 2026 on Jal Jeevan Mission 2.0; Cabinet decision note of 10 March 2026 on pmindia.gov.in (extension up to December 2028)',
    checkedOn: '2026-12-04',
  },
  {
    id: 'sbm_gramin_phase2',
    name: T('Swachh Bharat Mission (Gramin) phase II', 'स्वच्छ भारत मिशन (ग्रामीण) टप्पा 2', 'स्वच्छ भारत मिशन (ग्रामीण) चरण 2'),
    short: T('SBM-G phase II', 'स्वच्छ भारत मिशन ग्रामीण', 'एसबीएम ग्रामीण'),
    kind: 'central_scheme',
    scope: 'central',
    department: T(
      'Department of Drinking Water and Sanitation, Ministry of Jal Shakti. In Maharashtra, the Water Supply and Sanitation Department through the Zilla Parishad',
      'पेयजल व स्वच्छता विभाग, जलशक्ती मंत्रालय, भारत सरकार. महाराष्ट्रात पाणी पुरवठा व स्वच्छता विभाग, जिल्हा परिषदेमार्फत',
      'पेयजल एवं स्वच्छता विभाग, जल शक्ति मंत्रालय, भारत सरकार। महाराष्ट्र में जल आपूर्ति एवं स्वच्छता विभाग, जिला परिषद के माध्यम से',
    ),
    area: ['rural'],
    works: ['public_toilet', 'solid_waste'],
    about: T(
      'Phase II started in 2020 and has been extended up to the financial year 2026-27. It keeps villages open defecation free and makes them "ODF Plus" with solid waste and liquid waste (greywater) management. It pays for household toilets for left out and new families, community sanitary complexes where needed, compost pits, waste collection vehicles, segregation sheds, greywater works and a plastic waste unit for the block.',
      'टप्पा 2 सन 2020 मध्ये सुरू झाला असून त्याला 2026-27 या आर्थिक वर्षापर्यंत मुदतवाढ मिळाली आहे. गावे हागणदारीमुक्त ठेवणे आणि घनकचरा व सांडपाणी व्यवस्थापन करून ती "ओडीएफ प्लस" करणे हा उद्देश आहे. यातून राहिलेल्या व नवीन कुटुंबांसाठी वैयक्तिक शौचालय, गरजेनुसार सार्वजनिक शौचालय संकुल, कंपोस्ट खड्डे, कचरा संकलन वाहन, वर्गीकरण शेड, सांडपाणी व्यवस्थापनाची कामे आणि तालुक्यासाठी प्लास्टिक कचरा व्यवस्थापन केंद्र यांना निधी मिळतो.',
      'चरण 2 वर्ष 2020 में शुरू हुआ और इसे वित्तीय वर्ष 2026-27 तक बढ़ाया गया है। उद्देश्य गाँवों को खुले में शौच से मुक्त बनाए रखना और ठोस कचरा व गंदे पानी के प्रबंधन से उन्हें "ओडीएफ प्लस" बनाना है। इससे छूटे और नए परिवारों के लिए व्यक्तिगत शौचालय, जरूरत के अनुसार सामुदायिक स्वच्छता परिसर, कम्पोस्ट गड्ढे, कचरा संग्रह वाहन, छँटाई शेड, गंदे पानी के प्रबंधन के काम और ब्लॉक के लिए प्लास्टिक कचरा प्रबंधन इकाई को पैसा मिलता है।',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Gram Panchayat, with a Gram Sabha resolution, through the Block Development Officer to the water and sanitation cell of the Zilla Parishad',
      'ग्रामसभेच्या ठरावासह ग्रामपंचायत, गट विकास अधिकाऱ्यांमार्फत जिल्हा परिषदेच्या पाणी व स्वच्छता कक्षाकडे',
      'ग्राम सभा के प्रस्ताव के साथ ग्राम पंचायत, खंड विकास अधिकारी के माध्यम से जिला परिषद के जल एवं स्वच्छता कक्ष को',
    ),
    sanctionedBy: T(
      'The Zilla Parishad (district water and sanitation mission cell), under the powers fixed by the State Government',
      'जिल्हा परिषद (जिल्हा पाणी व स्वच्छता मिशन कक्ष), राज्य शासनाने ठरवून दिलेल्या अधिकारांनुसार',
      'जिला परिषद (जिला जल एवं स्वच्छता मिशन कक्ष), राज्य शासन द्वारा तय अधिकारों के अनुसार',
    ),
    limit: T(
      'Household toilet: incentive of ₹ 12,000. Village solid waste works: up to ₹ 60 per person in villages of up to 5,000 people and up to ₹ 45 per person in bigger villages. Plastic waste management unit: up to ₹ 16 lakh for a block. Centre and State share the cost 60:40. The rest is to be added from the Finance Commission grants of the Gram Panchayat and other schemes.',
      'वैयक्तिक शौचालय: ₹ 12,000 प्रोत्साहन अनुदान. गावातील घनकचरा व्यवस्थापनाची कामे: 5,000 पर्यंत लोकसंख्येच्या गावात दरडोई ₹ 60 पर्यंत, त्यापेक्षा मोठ्या गावात दरडोई ₹ 45 पर्यंत. प्लास्टिक कचरा व्यवस्थापन केंद्र: एका तालुक्यासाठी ₹ 16 लाखांपर्यंत. खर्चात केंद्र व राज्याचा वाटा 60:40. उरलेला निधी ग्रामपंचायतीच्या वित्त आयोगाच्या अनुदानातून व इतर योजनांतून जोडायचा आहे.',
      'व्यक्तिगत शौचालय: ₹ 12,000 प्रोत्साहन राशि। गाँव के ठोस कचरा प्रबंधन के काम: 5,000 तक आबादी वाले गाँव में प्रति व्यक्ति ₹ 60 तक, उससे बड़े गाँव में प्रति व्यक्ति ₹ 45 तक। प्लास्टिक कचरा प्रबंधन इकाई: एक ब्लॉक के लिए ₹ 16 लाख तक। खर्च में केंद्र और राज्य का हिस्सा 60:40। बाकी पैसा ग्राम पंचायत के वित्त आयोग अनुदान और अन्य योजनाओं से जोड़ना है।',
    ),
    steps: [
      T(
        'List what the village needs: public toilet, compost pits, waste vehicle, segregation shed, soak pits and other greywater works.',
        'गावाला काय हवे आहे त्याची यादी करा: सार्वजनिक शौचालय, कंपोस्ट खड्डे, कचरा संकलन वाहन, वर्गीकरण शेड, सांडपाण्यासाठी शोषखड्डे व इतर सांडपाणी व्यवस्थापनाची कामे.',
        'गाँव की जरूरतों की सूची बनाएँ: सार्वजनिक शौचालय, कम्पोस्ट गड्ढे, कचरा वाहन, छँटाई शेड, गंदे पानी के लिए सोख गड्ढे और गंदे पानी के प्रबंधन के अन्य काम।',
      ),
      T(
        'Pass a Gram Sabha resolution and put the works in the Gram Panchayat plan, showing the share from Finance Commission grants.',
        'ग्रामसभेचा ठराव करा आणि वित्त आयोगाच्या अनुदानातील हिस्सा दाखवून कामे ग्रामपंचायतीच्या आराखड्यात घ्या.',
        'ग्राम सभा का प्रस्ताव करें और वित्त आयोग अनुदान का हिस्सा दिखाकर काम ग्राम पंचायत की योजना में लें।',
      ),
      T(
        'Send the proposal with the estimate through the Block Development Officer to the water and sanitation cell of the Zilla Parishad.',
        'अंदाजपत्रकासह प्रस्ताव गट विकास अधिकाऱ्यांमार्फत जिल्हा परिषदेच्या पाणी व स्वच्छता कक्षाकडे पाठवा.',
        'प्राक्कलन के साथ प्रस्ताव खंड विकास अधिकारी के माध्यम से जिला परिषद के जल एवं स्वच्छता कक्ष को भेजें।',
      ),
      T(
        'After technical sanction and administrative approval, the Gram Panchayat gets the work done and looks after its upkeep.',
        'तांत्रिक मान्यता व प्रशासकीय मान्यता मिळाल्यानंतर ग्रामपंचायत काम करून घेते आणि त्याची देखभाल करते.',
        'तकनीकी स्वीकृति और प्रशासकीय स्वीकृति के बाद ग्राम पंचायत काम कराती है और उसका रखरखाव करती है।',
      ),
    ],
    papers: [
      T('Gram Sabha resolution', 'ग्रामसभेचा ठराव', 'ग्राम सभा का प्रस्ताव'),
      T('Proof that the site belongs to the Gram Panchayat or the Government', 'जागा ग्रामपंचायतीची किंवा शासकीय असल्याचा पुरावा', 'जगह ग्राम पंचायत की या सरकारी होने का प्रमाण'),
      T('Estimate and plan of the work', 'कामाचे अंदाजपत्रक व आराखडा', 'काम का प्राक्कलन और नक्शा'),
      T('Population of the village and the number of households', 'गावाची लोकसंख्या व कुटुंबांची संख्या', 'गाँव की आबादी और परिवारों की संख्या'),
      T('For a public toilet: a note on who will maintain it', 'सार्वजनिक शौचालयासाठी: देखभाल कोण करणार याची टिप्पणी', 'सार्वजनिक शौचालय के लिए: रखरखाव कौन करेगा इसका नोट'),
    ],
    sourceUrl: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2147695',
    sourceNote: 'Ministry of Jal Shakti reply in Lok Sabha on PIB dated 24 July 2025 (per person and block amounts); Department of Drinking Water and Sanitation year end review 2025 on PIB (₹ 12,000 toilet incentive, 60:40 sharing); Department note of January 2026 on ejalshakti.gov.in (phase II extended up to 2026-27)',
    checkedOn: '2026-12-04',
  },
];
