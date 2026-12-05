// Central schemes for village solar works and farm storage. Each entry was checked against the official pages named in sourceNote.
import { T, type FundScheme } from '../types';

export const SECTOR_ENERGY_FARM: FundScheme[] = [
  {
    id: 'pm_surya_ghar_model_solar_village',
    name: T(
      'Model Solar Village under PM Surya Ghar: Muft Bijli Yojana',
      'प्रधानमंत्री सूर्यघर मोफत वीज योजना: आदर्श सौर ग्राम (मॉडेल सोलर व्हिलेज)',
      'पीएम सूर्य घर मुफ्त बिजली योजना: आदर्श सौर ग्राम (मॉडल सोलर विलेज)',
    ),
    short: T('Model Solar Village', 'आदर्श सौर ग्राम', 'आदर्श सौर ग्राम'),
    kind: 'central_scheme',
    scope: 'central',
    department: T(
      'Ministry of New and Renewable Energy, Government of India, with the District Level Committee and the State nodal agency',
      'नवीन व नवीकरणीय ऊर्जा मंत्रालय, भारत सरकार. जिल्हास्तरीय समिती व राज्याची नोडल संस्था यांच्यामार्फत',
      'नवीन और नवीकरणीय ऊर्जा मंत्रालय, भारत सरकार. जिला स्तरीय समिति और राज्य की नोडल संस्था के माध्यम से',
    ),
    area: ['rural'],
    works: ['solar_project', 'street_light'],
    about: T(
      'One village in each district gets ₹ 1 crore of central help to become a solar village. Revenue villages with more than 5,000 people take part in a competition. The village that installs the most solar and other renewable power in 6 months after it is listed by the District Level Committee wins. The money is used for public solar works in that village as per a project report, such as rooftop solar on public buildings and solar public lighting.',
      'प्रत्येक जिल्ह्यातील एका गावाला सौर गाव बनविण्यासाठी ₹ 1 कोटी केंद्रीय अर्थसहाय्य मिळते. 5,000 पेक्षा जास्त लोकसंख्येची महसुली गावे स्पर्धेत भाग घेतात. जिल्हास्तरीय समितीने यादीत घेतल्यापासून 6 महिन्यांत सर्वाधिक सौर व इतर अपारंपरिक ऊर्जा क्षमता उभारणारे गाव निवडले जाते. हा निधी त्या गावातील सार्वजनिक सौर कामांवर प्रकल्प अहवालानुसार खर्च होतो, उदा. सार्वजनिक इमारतींवर छतावरील सौर संच, सौर सार्वजनिक दिवे.',
      'हर जिले के एक गाँव को सौर गाँव बनाने के लिए ₹ 1 करोड़ की केंद्रीय सहायता मिलती है. 5,000 से अधिक आबादी वाले राजस्व गाँव प्रतियोगिता में भाग लेते हैं. जिला स्तरीय समिति द्वारा सूची में लेने के 6 महीने में सबसे अधिक सौर और अन्य नवीकरणीय ऊर्जा क्षमता लगाने वाला गाँव चुना जाता है. यह राशि उस गाँव के सार्वजनिक सौर कामों पर परियोजना रिपोर्ट के अनुसार खर्च होती है, जैसे सार्वजनिक भवनों पर छत पर सौर संयंत्र, सौर सार्वजनिक रोशनी.',
    ),
    notFor: T(
      'Only one village per district gets the ₹ 1 crore. Villages with 5,000 people or less are not eligible, unless the District Level Committee nominates them because the district has fewer than ten such villages.',
      'एका जिल्ह्यात एकाच गावाला ₹ 1 कोटी मिळतात. 5,000 किंवा त्यापेक्षा कमी लोकसंख्येची गावे पात्र नाहीत. मात्र जिल्ह्यात अशी दहापेक्षा कमी गावे असल्यास जिल्हास्तरीय समिती सर्वाधिक लोकसंख्येची गावे नामनिर्देशित करू शकते.',
      'एक जिले में एक ही गाँव को ₹ 1 करोड़ मिलते हैं. 5,000 या उससे कम आबादी वाले गाँव पात्र नहीं हैं. पर जिले में ऐसे दस से कम गाँव हों तो जिला स्तरीय समिति सबसे अधिक आबादी वाले गाँव नामित कर सकती है.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The District Level Committee lists the competing villages. The Sarpanch and Gram Panchayat push people to put up rooftop solar and other solar works during the 6 months.',
      'जिल्हास्तरीय समिती स्पर्धेतील गावांची यादी ठरवते. सरपंच व ग्रामपंचायत 6 महिन्यांत लोकांना छतावरील सौर संच व इतर सौर कामे बसविण्यासाठी प्रोत्साहन देतात.',
      'जिला स्तरीय समिति प्रतियोगिता के गाँवों की सूची तय करती है. सरपंच और ग्राम पंचायत 6 महीने में लोगों को छत पर सौर संयंत्र और अन्य सौर काम लगाने के लिए प्रेरित करते हैं.',
    ),
    sanctionedBy: T(
      'The District Level Committee declares the winning village and oversees the work. The State nodal agency carries it out with central funds from the Ministry of New and Renewable Energy.',
      'जिल्हास्तरीय समिती विजेते गाव जाहीर करते व कामावर देखरेख ठेवते. राज्याची नोडल संस्था केंद्र शासनाच्या निधीतून काम राबवते.',
      'जिला स्तरीय समिति विजेता गाँव घोषित करती है और काम की देखरेख करती है. राज्य की नोडल संस्था केंद्र सरकार की निधि से काम कराती है.',
    ),
    limit: T(
      '₹ 1 crore for the one selected village in each district.',
      'प्रत्येक जिल्ह्यातील निवड झालेल्या एका गावाला ₹ 1 कोटी.',
      'हर जिले के चुने गए एक गाँव को ₹ 1 करोड़.',
    ),
    steps: [
      T(
        'Ask the District Collector\'s office whether the Model Solar Village competition is still open in your district and whether your village is on the list.',
        'आपल्या जिल्ह्यात आदर्श सौर ग्राम स्पर्धा सुरू आहे का व आपले गाव यादीत आहे का, याची जिल्हाधिकारी कार्यालयात चौकशी करा.',
        'अपने जिले में आदर्श सौर ग्राम प्रतियोगिता चल रही है या नहीं और आपका गाँव सूची में है या नहीं, यह कलेक्टर कार्यालय में पूछें.',
      ),
      T(
        'Pass a Gram Panchayat resolution to take part, and hold Gram Sabha meetings to explain rooftop solar under PM Surya Ghar to households.',
        'स्पर्धेत सहभागी होण्याचा ग्रामपंचायत ठराव करा. ग्रामसभेत प्रधानमंत्री सूर्यघर योजनेतील छतावरील सौर संचाची माहिती द्या.',
        'प्रतियोगिता में भाग लेने का ग्राम पंचायत प्रस्ताव पारित करें. ग्राम सभा में पीएम सूर्य घर की छत पर सौर संयंत्र योजना की जानकारी दें.',
      ),
      T(
        'In the 6 months, get as many solar systems as possible installed in the village (homes, farms, public buildings).',
        '6 महिन्यांत गावात जास्तीत जास्त सौर संच बसवून घ्या (घरे, शेती, सार्वजनिक इमारती).',
        '6 महीने में गाँव में अधिक से अधिक सौर संयंत्र लगवाएँ (घर, खेत, सार्वजनिक भवन).',
      ),
      T(
        'If the village wins, help the agency prepare the project report of public solar works. The District Level Committee approves and monitors it.',
        'गाव विजेते ठरल्यास सार्वजनिक सौर कामांचा प्रकल्प अहवाल तयार करण्यास संस्थेला मदत करा. जिल्हास्तरीय समिती त्याला मान्यता देऊन देखरेख करते.',
        'गाँव विजेता बने तो सार्वजनिक सौर कामों की परियोजना रिपोर्ट बनाने में संस्था की मदद करें. जिला स्तरीय समिति उसे मंजूर कर निगरानी करती है.',
      ),
    ],
    papers: [
      T('Gram Panchayat resolution to take part', 'स्पर्धेत सहभागाचा ग्रामपंचायत ठराव', 'प्रतियोगिता में भाग लेने का ग्राम पंचायत प्रस्ताव'),
      T('List of public buildings and sites for solar works', 'सौर कामांसाठी सार्वजनिक इमारती व जागांची यादी', 'सौर कामों के लिए सार्वजनिक भवनों और स्थलों की सूची'),
      T('Record of solar systems installed in the village during the competition', 'स्पर्धेच्या काळात गावात बसविलेल्या सौर संचांची नोंद', 'प्रतियोगिता के दौरान गाँव में लगे सौर संयंत्रों का रिकॉर्ड'),
    ],
    sourceUrl: 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2024/aug/doc2024812373601.pdf',
    sourceNote: 'Ministry of New and Renewable Energy release of 12 August 2024 on the Model Solar Village guidelines (PIB), and New India Samachar of 1-15 February 2026 (PIB) on two years of PM Surya Ghar. The revised guidelines of July 2025 (project report items, nomination of villages) were read in two trade reports and agree.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'agriculture_infrastructure_fund',
    name: T(
      'Agriculture Infrastructure Fund (loan facility)',
      'कृषी पायाभूत सुविधा निधी (कर्ज सुविधा)',
      'कृषि अवसंरचना कोष (ऋण सुविधा)',
    ),
    short: T('AIF', 'कृषी पायाभूत सुविधा निधी (AIF)', 'एआईएफ'),
    kind: 'central_scheme',
    scope: 'central',
    department: T(
      'Department of Agriculture and Farmers Welfare, Government of India, through banks',
      'कृषी व शेतकरी कल्याण विभाग, भारत सरकार, बँकांमार्फत',
      'कृषि एवं किसान कल्याण विभाग, भारत सरकार, बैंकों के माध्यम से',
    ),
    area: ['rural', 'urban'],
    works: ['godown_agri'],
    about: T(
      'A bank loan with interest help for farm storage and post-harvest works: warehouses and godowns, silos, cold storage, sorting and grading units, primary processing, ripening chambers, and community farm assets. It is not a grant. It suits a cooperative society (PACS), farmer producer company, Agricultural Produce Market Committee (APMC), self-help group or a farmer who wants to build a godown.',
      'शेतमाल साठवणूक व काढणीपश्चात कामांसाठी व्याज सवलतीसह बँक कर्ज: गोदाम, सायलो, शीतगृह, प्रतवारी व वर्गीकरण केंद्र, प्राथमिक प्रक्रिया, पिकवणी कक्ष व सामूहिक शेती मालमत्ता. हे अनुदान नसून कर्ज आहे. विविध कार्यकारी सहकारी संस्था (विकास सोसायटी), शेतकरी उत्पादक कंपनी, कृषी उत्पन्न बाजार समिती, बचत गट किंवा गोदाम बांधू इच्छिणाऱ्या शेतकऱ्यासाठी उपयुक्त.',
      'कृषि उपज भंडारण और कटाई के बाद के कामों के लिए ब्याज छूट के साथ बैंक ऋण: गोदाम, साइलो, शीतगृह, छँटाई और ग्रेडिंग इकाई, प्राथमिक प्रसंस्करण, पकाने के कक्ष और सामूहिक कृषि संपत्ति. यह अनुदान नहीं, ऋण है. प्राथमिक कृषि सहकारी समिति (पैक्स), किसान उत्पादक कंपनी, कृषि उपज मंडी समिति, स्वयं सहायता समूह या गोदाम बनाना चाहने वाले किसान के लिए उपयोगी.',
    ),
    notFor: T(
      'It is a loan, not free money; the project must be viable and the bank decides. A Gram Panchayat or municipal body cannot borrow under it on its own; local bodies come in only as sponsors of public-private partnership projects.',
      'हे कर्ज आहे, मोफत निधी नाही. प्रकल्प व्यवहार्य असावा व कर्जाचा निर्णय बँक घेते. ग्रामपंचायत किंवा नगरपालिका स्वतः कर्जदार म्हणून यात येत नाहीत. स्थानिक संस्था फक्त सार्वजनिक-खाजगी भागीदारी प्रकल्पाचे प्रायोजक म्हणून पात्र आहेत.',
      'यह ऋण है, मुफ्त राशि नहीं. परियोजना व्यवहार्य होनी चाहिए और ऋण का निर्णय बैंक लेता है. ग्राम पंचायत या नगर निकाय स्वयं ऋणी के रूप में पात्र नहीं हैं. स्थानीय निकाय केवल सार्वजनिक-निजी भागीदारी परियोजना के प्रायोजक के रूप में पात्र हैं.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The society, farmer company, APMC or person applies online and to a bank. A representative can guide the village cooperative society or farmer group to apply.',
      'संस्था, शेतकरी कंपनी, बाजार समिती किंवा व्यक्ती ऑनलाइन व बँकेकडे अर्ज करते. लोकप्रतिनिधी गावातील सहकारी संस्था किंवा शेतकरी गटाला अर्ज करण्यासाठी मार्गदर्शन करू शकतात.',
      'संस्था, किसान कंपनी, मंडी समिति या व्यक्ति ऑनलाइन और बैंक में आवेदन करती है. जनप्रतिनिधि गाँव की सहकारी समिति या किसान समूह को आवेदन के लिए मार्गदर्शन कर सकते हैं.',
    ),
    sanctionedBy: T(
      'The lending bank sanctions the loan. The District Level Monitoring Committee chaired by the District Collector watches progress.',
      'कर्ज देणारी बँक कर्ज मंजूर करते. जिल्हाधिकारी यांच्या अध्यक्षतेखालील जिल्हास्तरीय सनियंत्रण समिती प्रगतीवर लक्ष ठेवते.',
      'ऋण देने वाला बैंक ऋण मंजूर करता है. जिला कलेक्टर की अध्यक्षता वाली जिला स्तरीय निगरानी समिति प्रगति पर नज़र रखती है.',
    ),
    limit: T(
      'Interest help of 3 percent a year on loans up to ₹ 2 crore, for up to 7 years. Credit guarantee for loans up to ₹ 2 crore.',
      '₹ 2 कोटींपर्यंतच्या कर्जावर दरवर्षी 3 टक्के व्याज सवलत, जास्तीत जास्त 7 वर्षे. ₹ 2 कोटींपर्यंतच्या कर्जाला पत हमी.',
      '₹ 2 करोड़ तक के ऋण पर हर वर्ष 3 प्रतिशत ब्याज छूट, अधिकतम 7 वर्ष. ₹ 2 करोड़ तक के ऋण पर क्रेडिट गारंटी.',
    ),
    steps: [
      T(
        'Decide the project (for example a godown of the village cooperative society) and get a project report with cost and income worked out.',
        'प्रकल्प निश्चित करा (उदा. गावातील सहकारी संस्थेचे गोदाम) व खर्च आणि उत्पन्न दर्शविणारा प्रकल्प अहवाल तयार करा.',
        'परियोजना तय करें (जैसे गाँव की सहकारी समिति का गोदाम) और लागत व आय दर्शाने वाली परियोजना रिपोर्ट बनाएँ.',
      ),
      T(
        'Apply on the Agriculture Infrastructure Fund portal (agriinfra.dac.gov.in) and choose the bank.',
        'कृषी पायाभूत सुविधा निधी पोर्टलवर (agriinfra.dac.gov.in) अर्ज करा व बँक निवडा.',
        'कृषि अवसंरचना कोष पोर्टल (agriinfra.dac.gov.in) पर आवेदन करें और बैंक चुनें.',
      ),
      T(
        'The bank checks the project and sanctions the loan. The interest help is given through the bank.',
        'बँक प्रकल्प तपासून कर्ज मंजूर करते. व्याज सवलत बँकेमार्फत मिळते.',
        'बैंक परियोजना जाँचकर ऋण मंजूर करता है. ब्याज छूट बैंक के माध्यम से मिलती है.',
      ),
      T(
        'For help, contact the District Agriculture Officer or the lead bank of the district.',
        'मदतीसाठी जिल्हा कृषी अधिकारी किंवा जिल्ह्याच्या अग्रणी बँकेशी संपर्क साधा.',
        'सहायता के लिए जिला कृषि अधिकारी या जिले के अग्रणी बैंक से संपर्क करें.',
      ),
    ],
    papers: [
      T('Project report with cost estimate', 'खर्चाच्या अंदाजासह प्रकल्प अहवाल', 'लागत अनुमान सहित परियोजना रिपोर्ट'),
      T('Registration papers of the society, company or group', 'संस्था, कंपनी किंवा गटाची नोंदणी कागदपत्रे', 'संस्था, कंपनी या समूह के पंजीकरण के कागज़ात'),
      T('Land papers (7/12 extract or lease) for the site', 'जागेची कागदपत्रे (7/12 उतारा किंवा भाडेपट्टा)', 'स्थल के ज़मीन के कागज़ात (7/12 उतारा या पट्टा)'),
      T('KYC and bank account details', 'केवायसी व बँक खात्याचा तपशील', 'केवाईसी और बैंक खाते का विवरण'),
    ],
    sourceUrl: 'https://agriinfra.dac.gov.in/',
    sourceNote: 'Agriculture Infrastructure Fund portal of the Department of Agriculture and Farmers Welfare, and the revised scheme guidelines of January 2023 (eligible bodies, projects, 3 percent interest help up to ₹ 2 crore, District Level Monitoring Committee under the Collector). A district press release of July 2026 shows loan targets still being set in 2026-27.',
    checkedOn: '2026-12-04',
  },
];
