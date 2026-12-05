// State programme for developing tourist destinations. Checked against the Tourism Policy 2024 GR named in sourceNote.
import { T, type FundScheme } from '../types';

export const SECTOR_TOURISM: FundScheme[] = [
  {
    id: 'maha_destination_development',
    name: T(
      'MAHA Destination Development Programme (Tourism Policy 2024)',
      'महा पर्यटन स्थळ विकास कार्यक्रम (महा डेस्टिनेशन डेव्हलपमेंट प्रोग्राम, पर्यटन धोरण 2024)',
      'महा पर्यटन स्थल विकास कार्यक्रम (महा डेस्टिनेशन डेवलपमेंट प्रोग्राम, पर्यटन नीति 2024)',
    ),
    short: T('Tourist destination development', 'पर्यटन स्थळ विकास', 'पर्यटन स्थल विकास'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T(
      'Tourism Department and the Directorate of Tourism, Government of Maharashtra',
      'पर्यटन विभाग व पर्यटन संचालनालय, महाराष्ट्र शासन',
      'पर्यटन विभाग और पर्यटन संचालनालय, महाराष्ट्र शासन',
    ),
    area: ['rural', 'urban'],
    works: ['tourism'],
    about: T(
      'Fully state-funded programme under the Tourism Policy 2024 to develop about 50 special tourist destinations in the State. The District Collector prepares the project. A detailed project report covers tourist facilities, activities, health, safety and sanitation, site infrastructure, movement of visitors and traffic, tourist services, marketing and training. It is meant for large destination projects, not small single works. Funds may come from new budget money or from the Regional Tourism Development Scheme (प्रादेशिक पर्यटन विकास योजना).',
      'पर्यटन धोरण 2024 अंतर्गत राज्यातील सुमारे 50 विशेष पर्यटन स्थळांचा विकास करण्यासाठी 100 टक्के राज्य निधीचा कार्यक्रम. प्रकल्प जिल्हाधिकारी तयार करतात. सविस्तर प्रकल्प अहवालात पर्यटक सुविधा, उपक्रम, आरोग्य, सुरक्षा व स्वच्छता, स्थळावरील पायाभूत सुविधा, पर्यटकांची ये-जा व वाहतूक व्यवस्था, पर्यटक सेवा, प्रसिद्धी व प्रशिक्षण यांचा समावेश असतो. हा मोठ्या पर्यटन स्थळ प्रकल्पांसाठी आहे, एकेका छोट्या कामासाठी नाही. निधी नवीन अर्थसंकल्पीय तरतुदीतून किंवा प्रादेशिक पर्यटन विकास योजनेतून राखून ठेवलेल्या निधीतून येऊ शकतो.',
      'पर्यटन नीति 2024 के तहत राज्य के लगभग 50 विशेष पर्यटन स्थलों के विकास के लिए 100 प्रतिशत राज्य निधि वाला कार्यक्रम. परियोजना जिला कलेक्टर तैयार करते हैं. विस्तृत परियोजना रिपोर्ट में पर्यटक सुविधाएँ, गतिविधियाँ, स्वास्थ्य, सुरक्षा और स्वच्छता, स्थल की बुनियादी सुविधाएँ, पर्यटकों का आवागमन और यातायात व्यवस्था, पर्यटक सेवाएँ, प्रचार और प्रशिक्षण शामिल होते हैं. यह बड़े पर्यटन स्थल प्रकल्पों के लिए है, अलग-अलग छोटे कामों के लिए नहीं. निधि नए बजट प्रावधान से या प्रादेशिक पर्यटन विकास योजना से अलग रखी राशि से आ सकती है.',
    ),
    notFor: T(
      'It does not pay for land acquisition, resettlement and rehabilitation, work on private property, or desilting and bund work of lakes and other water bodies. Those must come from other funds.',
      'भूसंपादन, पुनर्वसन, खाजगी मालमत्तेवरील कामे तसेच तलाव व इतर जलसाठ्यांचे गाळ काढणे व बंधारे यासाठी हा निधी मिळत नाही. त्यासाठी इतर निधी वापरावा लागतो.',
      'भूमि अधिग्रहण, पुनर्वास, निजी संपत्ति पर काम, और तालाब व अन्य जलाशयों से गाद निकालने व बांध के काम के लिए यह निधि नहीं मिलती. इनके लिए अन्य निधि लेनी होती है.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The District Collector initiates the project and sends it through the regional Deputy Director of Tourism. Representatives can ask the Collector to take up a destination in their area.',
      'जिल्हाधिकारी प्रकल्प प्रस्तावित करतात व पर्यटन विभागाच्या प्रादेशिक उपसंचालकांमार्फत पाठवतात. लोकप्रतिनिधी आपल्या भागातील पर्यटन स्थळ घेण्याची मागणी जिल्हाधिकाऱ्यांकडे करू शकतात.',
      'जिला कलेक्टर परियोजना प्रस्तावित करते हैं और पर्यटन विभाग के क्षेत्रीय उपनिदेशक के माध्यम से भेजते हैं. जनप्रतिनिधि अपने क्षेत्र का पर्यटन स्थल लेने की माँग कलेक्टर से कर सकते हैं.',
    ),
    sanctionedBy: T(
      'The State Sanctioning and Monitoring Committee chaired by the Secretary, Tourism approves the project report (it considers projects costing less than ₹ 50 crore). The Directorate of Tourism then issues the sanction order.',
      'पर्यटन सचिव यांच्या अध्यक्षतेखालील राज्यस्तरीय मंजुरी व सनियंत्रण समिती प्रकल्प अहवाल मंजूर करते (₹ 50 कोटींपेक्षा कमी खर्चाचे प्रकल्प ही समिती विचारात घेते). त्यानंतर पर्यटन संचालनालय मंजुरी आदेश देते.',
      'पर्यटन सचिव की अध्यक्षता वाली राज्य स्तरीय मंजूरी और निगरानी समिति परियोजना रिपोर्ट मंजूर करती है (₹ 50 करोड़ से कम लागत की परियोजनाएँ यह समिति देखती है). इसके बाद पर्यटन संचालनालय मंजूरी आदेश देता है.',
    ),
    steps: [
      T(
        'Write to the District Collector with the case for the destination: tourist numbers, road and rail links, the tourist circuit it is on, and what facilities are missing.',
        'पर्यटन स्थळाची माहिती देऊन जिल्हाधिकाऱ्यांना पत्र द्या: पर्यटकांची संख्या, रस्ता व रेल्वे जोडणी, कोणत्या पर्यटन सर्किटमध्ये आहे आणि कोणत्या सुविधा नाहीत.',
        'पर्यटन स्थल की जानकारी देकर कलेक्टर को पत्र दें: पर्यटकों की संख्या, सड़क और रेल संपर्क, किस पर्यटन सर्किट में है और कौन-सी सुविधाएँ नहीं हैं.',
      ),
      T(
        'The Collector gets a detailed project report prepared with the consultant empanelled by the Directorate of Tourism, after a meeting with local stakeholders.',
        'जिल्हाधिकारी स्थानिक भागधारकांची बैठक घेऊन पर्यटन संचालनालयाने नेमलेल्या सल्लागारामार्फत सविस्तर प्रकल्प अहवाल तयार करून घेतात.',
        'कलेक्टर स्थानीय हितधारकों की बैठक कर पर्यटन संचालनालय द्वारा नियुक्त सलाहकार से विस्तृत परियोजना रिपोर्ट बनवाते हैं.',
      ),
      T(
        'The report goes through the regional Deputy Director to the Directorate of Tourism and then to the State committee for approval.',
        'अहवाल प्रादेशिक उपसंचालकांमार्फत पर्यटन संचालनालयाकडे व नंतर राज्यस्तरीय समितीकडे मंजुरीसाठी जातो.',
        'रिपोर्ट क्षेत्रीय उपनिदेशक के माध्यम से पर्यटन संचालनालय और फिर राज्य स्तरीय समिति के पास मंजूरी के लिए जाती है.',
      ),
      T(
        'After sanction, works are tendered online. The District Destination Management Committee under the Collector reviews progress and upkeep.',
        'मंजुरीनंतर कामांची ई-निविदा काढली जाते. जिल्हाधिकाऱ्यांच्या अध्यक्षतेखालील जिल्हा पर्यटन स्थळ व्यवस्थापन समिती प्रगती व देखभालीचा आढावा घेते.',
        'मंजूरी के बाद कामों की ई-निविदा निकाली जाती है. कलेक्टर की अध्यक्षता वाली जिला पर्यटन स्थल प्रबंधन समिति प्रगति और रखरखाव की समीक्षा करती है.',
      ),
    ],
    papers: [
      T('Letter of the representative or body explaining the need', 'गरज स्पष्ट करणारे लोकप्रतिनिधी किंवा संस्थेचे पत्र', 'ज़रूरत बताने वाला जनप्रतिनिधि या संस्था का पत्र'),
      T('Ownership papers of the land at the site (government or local body land)', 'स्थळावरील जागेच्या मालकीची कागदपत्रे (शासकीय किंवा स्थानिक संस्थेची जागा)', 'स्थल की ज़मीन के स्वामित्व के कागज़ात (सरकारी या स्थानीय निकाय की ज़मीन)'),
      T('Detailed project report with the needed clearances', 'आवश्यक परवानग्यांसह सविस्तर प्रकल्प अहवाल', 'आवश्यक अनुमतियों सहित विस्तृत परियोजना रिपोर्ट'),
      T('Photographs and data on tourist numbers', 'छायाचित्रे व पर्यटक संख्येची माहिती', 'फोटो और पर्यटक संख्या की जानकारी'),
    ],
    sourceUrl: 'https://maharashtratourism.gov.in/wp-content/uploads/2024/11/Maharashtra-Tourism-Policy-2024_English.pdf',
    sourceNote: 'Tourism Policy of Maharashtra 2024, GR No. TDS-2022/09/CR No 542/Tourism-4 dated 18 July 2024, section 12 (50 special destinations), section 21 (funding, including money earmarked from the Regional Tourism Development Scheme) and Annexure A (procedure, State Sanctioning and Monitoring Committee for projects under ₹ 50 crore, items not funded), on the Department of Tourism website. The amended copy of June 2025 on the same site still carries the programme.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'prashad_central',
    name: T(
      'PRASHAD: Pilgrimage Rejuvenation and Spiritual, Heritage Augmentation Drive',
      'प्रसाद योजना (तीर्थक्षेत्र पुनरुज्जीवन व आध्यात्मिक, वारसा संवर्धन अभियान)',
      'प्रसाद योजना (तीर्थ स्थल पुनरुद्धार और आध्यात्मिक, विरासत संवर्धन अभियान)',
    ),
    short: T('PRASHAD', 'प्रसाद योजना', 'प्रसाद योजना'),
    kind: 'central_scheme',
    scope: 'central',
    department: T(
      'Ministry of Tourism, Government of India, through the State Tourism Department',
      'पर्यटन मंत्रालय, भारत सरकार, राज्याच्या पर्यटन विभागामार्फत',
      'पर्यटन मंत्रालय, भारत सरकार, राज्य के पर्यटन विभाग के माध्यम से',
    ),
    area: ['rural', 'urban'],
    works: ['pilgrimage'],
    about: T(
      'Central sector scheme for tourism facilities at major pilgrimage sites and temple corridors. Works funded include queue complexes, waiting halls, widening of approach roads, parking, CCTV for pilgrim safety, tourist information centres, last-mile links, waste management, lighting, sanitation, amenity centres and rainwater harvesting. It is for large, well-known pilgrimage centres, not for small village temples. (For other tourist places the Ministry runs Swadesh Darshan 2.0 in the same way.)',
      'मोठ्या तीर्थक्षेत्रांवर व मंदिर परिसरात पर्यटक सुविधांसाठी केंद्र शासनाची योजना. रांग व्यवस्थापन संकुल, प्रतीक्षालय, पोहोच रस्त्यांचे रुंदीकरण, वाहनतळ, भाविकांच्या सुरक्षेसाठी सीसीटीव्ही, पर्यटक माहिती केंद्र, शेवटच्या टप्प्यातील जोडणी, कचरा व्यवस्थापन, विद्युत रोषणाई, स्वच्छता, सुविधा केंद्र व पावसाचे पाणी साठवण अशी कामे यात होतात. ही योजना मोठ्या व प्रसिद्ध तीर्थक्षेत्रांसाठी आहे, गावातील छोट्या मंदिरांसाठी नाही. (इतर पर्यटन स्थळांसाठी मंत्रालय याच पद्धतीने स्वदेश दर्शन 2.0 योजना राबवते.)',
      'बड़े तीर्थ स्थलों और मंदिर परिसरों में पर्यटक सुविधाओं के लिए केंद्र सरकार की योजना. कतार प्रबंधन परिसर, प्रतीक्षालय, पहुँच मार्ग का चौड़ीकरण, पार्किंग, श्रद्धालुओं की सुरक्षा के लिए सीसीटीवी, पर्यटक सूचना केंद्र, अंतिम छोर तक संपर्क, कचरा प्रबंधन, रोशनी, स्वच्छता, सुविधा केंद्र और वर्षा जल संचयन जैसे काम इसमें होते हैं. यह योजना बड़े और प्रसिद्ध तीर्थ स्थलों के लिए है, गाँव के छोटे मंदिरों के लिए नहीं. (अन्य पर्यटन स्थलों के लिए मंत्रालय इसी तरह स्वदेश दर्शन 2.0 योजना चलाता है.)',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The State Government sends the project proposal to the Ministry of Tourism. An MP or MLA can ask the State Tourism Department and the District Collector to prepare and send a proposal for a major pilgrimage centre.',
      'राज्य शासन प्रकल्प प्रस्ताव केंद्र पर्यटन मंत्रालयाकडे पाठवते. खासदार किंवा आमदार मोठ्या तीर्थक्षेत्रासाठी प्रस्ताव तयार करून पाठविण्याची मागणी राज्याच्या पर्यटन विभागाकडे व जिल्हाधिकाऱ्यांकडे करू शकतात.',
      'राज्य सरकार परियोजना प्रस्ताव केंद्रीय पर्यटन मंत्रालय को भेजती है. सांसद या विधायक बड़े तीर्थ स्थल के लिए प्रस्ताव बनाकर भेजने की माँग राज्य के पर्यटन विभाग और कलेक्टर से कर सकते हैं.',
    ),
    sanctionedBy: T(
      'Ministry of Tourism, Government of India, as per the scheme guidelines, available funds and priority.',
      'पर्यटन मंत्रालय, भारत सरकार, योजनेच्या मार्गदर्शक सूचना, उपलब्ध निधी व प्राधान्यानुसार.',
      'पर्यटन मंत्रालय, भारत सरकार, योजना दिशानिर्देश, उपलब्ध निधि और प्राथमिकता के अनुसार.',
    ),
    steps: [
      T(
        'Write to the State Tourism Department and the District Collector with the need: number of pilgrims, crowding, missing facilities.',
        'गरज स्पष्ट करून राज्याच्या पर्यटन विभागाला व जिल्हाधिकाऱ्यांना पत्र द्या: भाविकांची संख्या, गर्दी, नसलेल्या सुविधा.',
        'ज़रूरत बताकर राज्य के पर्यटन विभाग और कलेक्टर को पत्र दें: श्रद्धालुओं की संख्या, भीड़, कमी वाली सुविधाएँ.',
      ),
      T(
        'A detailed project report is prepared with the State Government, the local body, the temple trust and other stakeholders, with an upkeep plan.',
        'राज्य शासन, स्थानिक स्वराज्य संस्था, देवस्थान ट्रस्ट व इतर भागधारकांशी चर्चा करून देखभाल आराखड्यासह सविस्तर प्रकल्प अहवाल तयार होतो.',
        'राज्य सरकार, स्थानीय निकाय, मंदिर ट्रस्ट और अन्य हितधारकों से चर्चा कर रखरखाव योजना सहित विस्तृत परियोजना रिपोर्ट बनती है.',
      ),
      T(
        'The State Government sends the proposal to the Ministry of Tourism, which sanctions it if it fits the guidelines and funds are available.',
        'राज्य शासन प्रस्ताव केंद्र पर्यटन मंत्रालयाकडे पाठवते. मार्गदर्शक सूचनांनुसार व निधी उपलब्धतेनुसार मंत्रालय मंजुरी देते.',
        'राज्य सरकार प्रस्ताव केंद्रीय पर्यटन मंत्रालय को भेजती है. दिशानिर्देश और निधि उपलब्धता के अनुसार मंत्रालय मंजूरी देता है.',
      ),
      T(
        'The State agency carries out the works and the local body or trust looks after upkeep as agreed in the report.',
        'राज्याची यंत्रणा कामे करते व अहवालात ठरल्याप्रमाणे स्थानिक संस्था किंवा ट्रस्ट देखभाल करते.',
        'राज्य की एजेंसी काम कराती है और रिपोर्ट में तय अनुसार स्थानीय निकाय या ट्रस्ट रखरखाव करता है.',
      ),
    ],
    papers: [
      T('Letter of the representative explaining the need', 'गरज स्पष्ट करणारे लोकप्रतिनिधींचे पत्र', 'ज़रूरत बताने वाला जनप्रतिनिधि का पत्र'),
      T('Data on pilgrim numbers and festivals', 'भाविकांची संख्या व यात्रा-उत्सवांची माहिती', 'श्रद्धालुओं की संख्या और मेलों-उत्सवों की जानकारी'),
      T('Land ownership papers of the sites for the works', 'कामांच्या जागांच्या मालकीची कागदपत्रे', 'कामों के स्थलों के स्वामित्व के कागज़ात'),
      T('Consent of the local body and the temple trust', 'स्थानिक स्वराज्य संस्था व देवस्थान ट्रस्टची संमती', 'स्थानीय निकाय और मंदिर ट्रस्ट की सहमति'),
    ],
    sourceUrl: 'https://tourism.gov.in/sites/default/files/2026-02/Redevelopment%20of%20Temple%20Corridors%20and%20Pilgrimage%20Sites.pdf',
    sourceNote: 'Ministry of Tourism release of 9 February 2026 (Lok Sabha written reply) on redevelopment of temple corridors and pilgrimage sites: PRASHAD is a central sector scheme that gives financial help to State Governments, the works it funds, project reports made with the State, local bodies and stakeholders, and projects marked ongoing.',
    checkedOn: '2026-12-04',
  },
];
