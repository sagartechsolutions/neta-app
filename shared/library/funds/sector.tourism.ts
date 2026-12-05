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
    sourceNote: 'Tourism Policy of Maharashtra 2024, GR No. TDS-2022/09/CR No 542/Tourism-4 dated 18 July 2024, section 21 and Annexure A (MAHA Destination Development Programme), on the Department of Tourism website. The amended copy of June 2025 on the same site still carries the programme.',
    checkedOn: '2026-12-04',
  },
];
