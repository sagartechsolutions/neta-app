// Rural housing (gharkul): PMAY-Gramin and the State schemes run on the same pattern.
// Every fact here was read on the source named in sourceNote on 2026-12-04.
import { T, type FundScheme } from '../types';

export const RURAL_HOUSING: FundScheme[] = [
  {
    id: 'pmay_gramin',
    name: T('Pradhan Mantri Awaas Yojana - Gramin (PMAY-G)', 'प्रधानमंत्री आवास योजना - ग्रामीण', 'प्रधानमंत्री आवास योजना - ग्रामीण'),
    short: T('PMAY-G gharkul', 'पंतप्रधान घरकुल (ग्रामीण)', 'पीएम आवास ग्रामीण'),
    kind: 'central_scheme',
    scope: 'central',
    department: T(
      'Ministry of Rural Development, Government of India. In Maharashtra, the Rural Development Department (State Management Unit, Rural Housing) through the District Rural Development Agency and the Panchayat Samiti',
      'ग्रामीण विकास मंत्रालय, भारत सरकार. महाराष्ट्रात ग्रामविकास विभाग (राज्य व्यवस्थापन कक्ष, ग्रामीण गृहनिर्माण), जिल्हा ग्रामीण विकास यंत्रणा व पंचायत समितीमार्फत',
      'ग्रामीण विकास मंत्रालय, भारत सरकार। महाराष्ट्र में ग्राम विकास विभाग (राज्य प्रबंधन कक्ष, ग्रामीण आवास), जिला ग्रामीण विकास अभिकरण और पंचायत समिति के माध्यम से',
    ),
    area: ['rural'],
    works: ['housing'],
    about: T(
      'Help to build a pucca house for a rural family that is homeless or lives in a kutcha or broken house. The Union Cabinet has continued the scheme from 2024-25 to 2028-29 for 2 crore more houses. The money goes straight to the bank account of the family, which builds the house itself. No contractor is used.',
      'बेघर किंवा कच्च्या, मोडकळीस आलेल्या घरात राहणाऱ्या ग्रामीण कुटुंबाला पक्के घर बांधण्यासाठी अर्थसाहाय्य. केंद्रीय मंत्रिमंडळाने ही योजना 2024-25 ते 2028-29 या काळात आणखी 2 कोटी घरांसाठी सुरू ठेवली आहे. अनुदान थेट लाभार्थ्याच्या बँक खात्यात जमा होते आणि लाभार्थी स्वतः घर बांधतो. कंत्राटदार नेमला जात नाही.',
      'बेघर या कच्चे, टूटे घर में रहने वाले ग्रामीण परिवार को पक्का घर बनाने के लिए सहायता। केंद्रीय मंत्रिमंडल ने यह योजना 2024-25 से 2028-29 तक 2 करोड़ और घरों के लिए जारी रखी है। पैसा सीधे लाभार्थी के बैंक खाते में जाता है और लाभार्थी खुद घर बनाता है। ठेकेदार नहीं लगाया जाता।',
    ),
    notFor: T(
      'A representative cannot sanction a house by letter. Only families on the permanent waiting list (from the SECC 2011 and Awaas+ surveys, approved by the Gram Sabha) get a house, in the order of the list.',
      'लोकप्रतिनिधीच्या पत्रावर घरकुल मंजूर होत नाही. कायम प्रतीक्षा यादीतील (सामाजिक, आर्थिक व जात सर्वेक्षण 2011 आणि आवास प्लस सर्वेक्षणावर आधारित, ग्रामसभेने मान्य केलेली) कुटुंबांनाच यादीतील क्रमाने घर मिळते.',
      'जनप्रतिनिधि के पत्र पर आवास मंजूर नहीं होता। स्थायी प्रतीक्षा सूची (एसईसीसी 2011 और आवास प्लस सर्वे पर आधारित, ग्राम सभा से मंजूर) के परिवारों को ही सूची के क्रम में घर मिलता है।',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Gram Sabha, which checks and approves the permanent waiting list of the village',
      'ग्रामसभा. ती गावाची कायम प्रतीक्षा यादी तपासून मान्य करते',
      'ग्राम सभा, जो गाँव की स्थायी प्रतीक्षा सूची जाँचकर मंजूर करती है',
    ),
    sanctionedBy: T(
      'The Panchayat Samiti (Block Development Officer) and the District Rural Development Agency, within the yearly target given to the district',
      'पंचायत समिती (गट विकास अधिकारी) व जिल्हा ग्रामीण विकास यंत्रणा, जिल्ह्याला मिळालेल्या वार्षिक उद्दिष्टाच्या मर्यादेत',
      'पंचायत समिति (खंड विकास अधिकारी) और जिला ग्रामीण विकास अभिकरण, जिले को मिले वार्षिक लक्ष्य के भीतर',
    ),
    limit: T(
      '₹ 1.20 lakh for a house in plain areas and ₹ 1.30 lakh in hilly and difficult areas. In addition, ₹ 12,000 for a toilet under Swachh Bharat Mission (Gramin) and wages for 90 to 95 days of unskilled work under the rural employment guarantee. Centre and State share the cost 60:40. Any extra amount added by the State is as per its current orders.',
      'सपाट भागात घरासाठी ₹ 1.20 लाख आणि डोंगराळ व दुर्गम भागात ₹ 1.30 लाख. याशिवाय स्वच्छ भारत मिशन (ग्रामीण) मधून शौचालयासाठी ₹ 12,000 आणि ग्रामीण रोजगार हमीतून 90 ते 95 दिवसांची अकुशल मजुरी. खर्चात केंद्र व राज्याचा वाटा 60:40. राज्य शासनाचे अतिरिक्त अनुदान त्याच्या प्रचलित आदेशांनुसार.',
      'मैदानी क्षेत्र में घर के लिए ₹ 1.20 लाख और पहाड़ी व दुर्गम क्षेत्र में ₹ 1.30 लाख। इसके अलावा स्वच्छ भारत मिशन (ग्रामीण) से शौचालय के लिए ₹ 12,000 और ग्रामीण रोजगार गारंटी से 90 से 95 दिन की अकुशल मजदूरी। खर्च में केंद्र और राज्य का हिस्सा 60:40। राज्य की अतिरिक्त राशि उसके मौजूदा आदेशों के अनुसार।',
    ),
    steps: [
      T(
        'Check with the Gram Sevak whether the family is on the permanent waiting list or in the Awaas+ survey list.',
        'कुटुंबाचे नाव कायम प्रतीक्षा यादीत किंवा आवास प्लस सर्वेक्षण यादीत आहे का, हे ग्रामसेवकाकडून तपासा.',
        'ग्राम सेवक से जाँचें कि परिवार का नाम स्थायी प्रतीक्षा सूची या आवास प्लस सर्वे सूची में है या नहीं।',
      ),
      T(
        'The Gram Sabha reads out and approves the list. Raise there any wrong name or any left out family.',
        'ग्रामसभा यादी वाचून मान्य करते. चुकीचे नाव किंवा वगळलेले कुटुंब असल्यास तेथेच मांडा.',
        'ग्राम सभा सूची पढ़कर मंजूर करती है। गलत नाम या छूटा हुआ परिवार हो तो वहीं उठाएँ।',
      ),
      T(
        'When the target comes, the Panchayat Samiti registers the family, checks the site and bank account and issues the sanction order.',
        'उद्दिष्ट आल्यावर पंचायत समिती लाभार्थ्याची नोंदणी करते, जागा व बँक खाते तपासते आणि मंजुरी आदेश देते.',
        'लक्ष्य आने पर पंचायत समिति परिवार का पंजीकरण करती है, जगह और बैंक खाता जाँचती है और स्वीकृति आदेश देती है।',
      ),
      T(
        'The money comes in instalments as the house reaches each stage. A photograph of each stage is uploaded before the next instalment.',
        'घराच्या बांधकामाच्या टप्प्यानुसार हप्ते मिळतात. पुढील हप्त्यापूर्वी प्रत्येक टप्प्याचे छायाचित्र अपलोड केले जाते.',
        'घर के निर्माण के चरण के अनुसार किस्तें मिलती हैं। अगली किस्त से पहले हर चरण की तस्वीर अपलोड होती है।',
      ),
      T(
        'A landless family can ask for help to buy a house site under the Pandit Deendayal Upadhyay Gharkul Jaga Kharedi Arthasahayya Yojana, or for a site from government or Gram Panchayat land.',
        'जागा नसलेल्या कुटुंबाला "पंडित दीनदयाळ उपाध्याय घरकुल जागा खरेदी अर्थसहाय्य योजने"तून जागा खरेदीसाठी मदत किंवा शासकीय / ग्रामपंचायतीच्या जमिनीतून जागा मागता येते.',
        'बिना जमीन वाला परिवार "पंडित दीनदयाळ उपाध्याय घरकुल जागा खरेदी अर्थसहाय्य योजना" से जगह खरीदने के लिए मदद या सरकारी / ग्राम पंचायत की जमीन से जगह माँग सकता है।',
      ),
    ],
    papers: [
      T('Aadhaar card and bank passbook of the beneficiary', 'लाभार्थ्याचे आधार कार्ड व बँक पासबुक', 'लाभार्थी का आधार कार्ड और बैंक पासबुक'),
      T('Proof of the house site (property extract form 8, 7/12 or site allotment order)', 'घराच्या जागेचा पुरावा (नमुना 8 चा उतारा, 7/12 किंवा जागा वाटप आदेश)', 'घर की जगह का प्रमाण (नमूना 8 का उतारा, 7/12 या जगह आवंटन आदेश)'),
      T('Job card of the employment guarantee scheme', 'रोजगार हमी योजनेचे जॉब कार्ड', 'रोजगार गारंटी योजना का जॉब कार्ड'),
      T('Gram Sabha resolution approving the list', 'यादी मान्य करणारा ग्रामसभेचा ठराव', 'सूची मंजूर करने वाला ग्राम सभा का प्रस्ताव'),
    ],
    sourceUrl: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2043921',
    sourceNote: 'PIB release of 9 August 2024 on Cabinet approval of PMAY-G for 2024-25 to 2028-29; Maharashtra Rural Development Department scheme page "प्रधानमंत्री आवास योजना - ग्रामीण"; Rural Development Department GR of 1 January 2025 on Maha Awas Abhiyan (names the linked schemes)',
    checkedOn: '2026-12-04',
  },
  {
    id: 'state_gharkul_schemes',
    name: T(
      'State rural gharkul schemes: Ramai Awas, Shabari Awas, Pardhi Awas, Modi Awas Gharkul, Yashwantrao Chavan Mukta Vasahat, Punyashlok Ahilyadevi Holkar Gharkul',
      'राज्य पुरस्कृत ग्रामीण घरकुल योजना: रमाई आवास, शबरी आवास, पारधी आवास, मोदी आवास घरकुल, यशवंतराव चव्हाण मुक्त वसाहत, पुण्यश्लोक अहिल्यादेवी होळकर घरकुल',
      'राज्य की ग्रामीण घरकुल योजनाएँ: रमाई आवास, शबरी आवास, पारधी आवास, मोदी आवास घरकुल, यशवंतराव चव्हाण मुक्त वसाहत, पुण्यश्लोक अहिल्यादेवी होळकर घरकुल',
    ),
    short: T('State gharkul schemes', 'रमाई / शबरी / मोदी आवास घरकुल', 'रमाई / शबरी / मोदी आवास घरकुल'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T(
      'Departments concerned of the Government of Maharashtra (Social Justice, Tribal Development, Other Backward Bahujan Welfare). In villages they are carried out with PMAY-Gramin by the Rural Development Department, the District Rural Development Agency and the Panchayat Samiti',
      'महाराष्ट्र शासनाचे संबंधित विभाग (सामाजिक न्याय, आदिवासी विकास, इतर मागास बहुजन कल्याण). ग्रामीण भागात अंमलबजावणी प्रधानमंत्री आवास योजना - ग्रामीणसोबत ग्रामविकास विभाग, जिल्हा ग्रामीण विकास यंत्रणा व पंचायत समितीमार्फत होते',
      'महाराष्ट्र शासन के संबंधित विभाग (सामाजिक न्याय, आदिवासी विकास, अन्य पिछड़ा बहुजन कल्याण)। गाँवों में अमल प्रधानमंत्री आवास योजना - ग्रामीण के साथ ग्राम विकास विभाग, जिला ग्रामीण विकास अभिकरण और पंचायत समिति के माध्यम से होता है',
    ),
    area: ['rural'],
    community: ['sc', 'st', 'vjnt', 'obc'],
    works: ['housing'],
    about: T(
      'State paid house schemes for families who do not get a house from PMAY-Gramin. Ramai Awas is for Scheduled Caste and Nav-Bauddha families. Shabari Awas is for Scheduled Tribe families and Pardhi Awas for the Pardhi community. Modi Awas Gharkul is for Other Backward Class, Special Backward Class and Vimukta Jati / Nomadic Tribe families. Yashwantrao Chavan Mukta Vasahat is for Vimukta Jati and Nomadic Tribe families other than Dhangar, and Punyashlok Ahilyadevi Holkar Gharkul is for Dhangar families. The family must be homeless or live in a kutcha house and must not have taken a house under another scheme.',
      'प्रधानमंत्री आवास योजना - ग्रामीणमधून घर न मिळणाऱ्या कुटुंबांसाठी राज्याच्या निधीतील घरकुल योजना. रमाई आवास अनुसूचित जाती व नवबौद्ध कुटुंबांसाठी आहे. शबरी आवास अनुसूचित जमातीच्या कुटुंबांसाठी आणि पारधी आवास पारधी समाजासाठी आहे. मोदी आवास घरकुल इतर मागास वर्ग, विशेष मागास प्रवर्ग व विमुक्त जाती / भटक्या जमातीच्या कुटुंबांसाठी आहे. यशवंतराव चव्हाण मुक्त वसाहत धनगर वगळून विमुक्त जाती व भटक्या जमातीच्या कुटुंबांसाठी आणि पुण्यश्लोक अहिल्यादेवी होळकर घरकुल धनगर समाजाच्या कुटुंबांसाठी आहे. कुटुंब बेघर किंवा कच्च्या घरात राहणारे असावे आणि त्याने इतर कोणत्याही योजनेतून घर घेतलेले नसावे.',
      'उन परिवारों के लिए राज्य के पैसे की घरकुल योजनाएँ जिन्हें प्रधानमंत्री आवास योजना - ग्रामीण से घर नहीं मिलता। रमाई आवास अनुसूचित जाति और नवबौद्ध परिवारों के लिए है। शबरी आवास अनुसूचित जनजाति के परिवारों के लिए और पारधी आवास पारधी समाज के लिए है। मोदी आवास घरकुल अन्य पिछड़ा वर्ग, विशेष पिछड़ा वर्ग और विमुक्त जाति / घुमंतू जनजाति के परिवारों के लिए है। यशवंतराव चव्हाण मुक्त वसाहत धनगर को छोड़कर विमुक्त जाति और घुमंतू जनजाति के परिवारों के लिए और पुण्यश्लोक अहिल्यादेवी होळकर घरकुल धनगर समाज के परिवारों के लिए है। परिवार बेघर या कच्चे घर में रहने वाला हो और उसने किसी और योजना से घर न लिया हो।',
    ),
    notFor: T(
      'Not for a family that already has a pucca house or has taken a house under any other scheme. The applicant needs a house site of his or her own, or one allotted by the Government.',
      'ज्या कुटुंबाकडे आधीच पक्के घर आहे किंवा ज्याने इतर योजनेतून घर घेतले आहे, त्याच्यासाठी नाही. अर्जदाराकडे स्वतःची किंवा शासनाने दिलेली घराची जागा असावी लागते.',
      'जिस परिवार के पास पहले से पक्का घर है या जिसने किसी और योजना से घर लिया है, उसके लिए नहीं। आवेदक के पास अपनी या सरकार से मिली घर की जगह होनी चाहिए।',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Gram Sabha chooses the beneficiaries by resolution. The application is given at the Gram Panchayat.',
      'लाभार्थ्यांची निवड ग्रामसभा ठरावाने करते. अर्ज ग्रामपंचायतीकडे द्यायचा असतो.',
      'लाभार्थियों का चयन ग्राम सभा प्रस्ताव से करती है। आवेदन ग्राम पंचायत में देना होता है।',
    ),
    sanctionedBy: T(
      'The district level beneficiary selection committee of the scheme concerned. Sanction orders come through the Panchayat Samiti.',
      'संबंधित योजनेची जिल्हास्तरीय लाभार्थी निवड समिती. मंजुरी आदेश पंचायत समितीमार्फत मिळतात.',
      'संबंधित योजना की जिला स्तरीय लाभार्थी चयन समिति। स्वीकृति आदेश पंचायत समिति के माध्यम से मिलते हैं।',
    ),
    limit: T(
      '₹ 1,20,000 for a house, paid into the bank account of the beneficiary. In addition, wages for unskilled work days under the rural employment guarantee and ₹ 12,000 for a toilet where the family has none. For Modi Awas Gharkul, Yashwantrao Chavan Mukta Vasahat and Punyashlok Ahilyadevi Holkar Gharkul the yearly family income should be within ₹ 1.20 lakh. Any extra amount added by the State is as per its current orders.',
      'घरासाठी ₹ 1,20,000, थेट लाभार्थ्याच्या बँक खात्यात. याशिवाय ग्रामीण रोजगार हमीतून अकुशल मजुरीचे दिवस आणि शौचालय नसल्यास त्यासाठी ₹ 12,000. मोदी आवास घरकुल, यशवंतराव चव्हाण मुक्त वसाहत व पुण्यश्लोक अहिल्यादेवी होळकर घरकुल योजनेसाठी कुटुंबाचे वार्षिक उत्पन्न ₹ 1.20 लाखांच्या आत असावे. राज्य शासनाचे अतिरिक्त अनुदान त्याच्या प्रचलित आदेशांनुसार.',
      'घर के लिए ₹ 1,20,000, सीधे लाभार्थी के बैंक खाते में। इसके अलावा ग्रामीण रोजगार गारंटी से अकुशल मजदूरी के दिन और शौचालय न हो तो उसके लिए ₹ 12,000। मोदी आवास घरकुल, यशवंतराव चव्हाण मुक्त वसाहत और पुण्यश्लोक अहिल्यादेवी होळकर घरकुल के लिए परिवार की वार्षिक आय ₹ 1.20 लाख के भीतर होनी चाहिए। राज्य की अतिरिक्त राशि उसके मौजूदा आदेशों के अनुसार।',
    ),
    steps: [
      T(
        'Pick the scheme that fits the family by its caste category.',
        'कुटुंबाच्या जात प्रवर्गानुसार योग्य योजना निवडा.',
        'परिवार के जाति वर्ग के अनुसार सही योजना चुनें।',
      ),
      T(
        'Give the application with the papers at the Gram Panchayat.',
        'कागदपत्रांसह अर्ज ग्रामपंचायतीकडे द्या.',
        'कागज़ों के साथ आवेदन ग्राम पंचायत में दें।',
      ),
      T(
        'The Gram Sabha passes a resolution choosing the beneficiaries. The list goes through the Panchayat Samiti to the district.',
        'ग्रामसभा लाभार्थी निवडीचा ठराव करते. यादी पंचायत समितीमार्फत जिल्ह्याकडे जाते.',
        'ग्राम सभा लाभार्थी चयन का प्रस्ताव करती है। सूची पंचायत समिति के माध्यम से जिले को जाती है।',
      ),
      T(
        'The district level selection committee approves the list within the target of the year.',
        'जिल्हास्तरीय निवड समिती त्या वर्षाच्या उद्दिष्टाच्या मर्यादेत यादीला मंजुरी देते.',
        'जिला स्तरीय चयन समिति उस वर्ष के लक्ष्य के भीतर सूची को मंजूरी देती है।',
      ),
      T(
        'The money comes in instalments into the bank account as the house is built.',
        'घराच्या बांधकामानुसार हप्ते बँक खात्यात जमा होतात.',
        'घर के निर्माण के अनुसार किस्तें बैंक खाते में आती हैं।',
      ),
    ],
    papers: [
      T('Caste certificate issued by the Sub-Divisional Officer', 'उपविभागीय अधिकाऱ्यांनी दिलेला जातीचा दाखला', 'उपविभागीय अधिकारी द्वारा जारी जाति प्रमाणपत्र'),
      T('Income certificate issued by the Tahsildar', 'तहसीलदारांनी दिलेला उत्पन्नाचा दाखला', 'तहसीलदार द्वारा जारी आय प्रमाणपत्र'),
      T('Gram Sabha resolution', 'ग्रामसभेचा ठराव', 'ग्राम सभा का प्रस्ताव'),
      T('Proof of living in Maharashtra for at least 15 years', 'महाराष्ट्रात किमान 15 वर्षे वास्तव्य असल्याचा पुरावा', 'महाराष्ट्र में कम से कम 15 वर्ष निवास का प्रमाण'),
      T('Proof of the house site, Aadhaar card and bank passbook', 'घराच्या जागेचा पुरावा, आधार कार्ड व बँक पासबुक', 'घर की जगह का प्रमाण, आधार कार्ड और बैंक पासबुक'),
    ],
    sourceUrl: 'https://www.zpsatara.gov.in/en/scheme/modi-awas-gharkul-yojana/',
    sourceNote: 'Zilla Parishad Satara scheme pages for Modi Awas Gharkul Yojana, Yashwantrao Chavan Mukta Vasahat Yojana and Punyashlok Ahilyadevi Holkar Gharkul Yojana; Zilla Parishad Latur DRDA page (Ramai, Shabari, Pardhi); Rural Development Department GR of 1 January 2025 on Maha Awas Abhiyan (list of State gharkul schemes)',
    checkedOn: '2026-12-04',
  },
];
