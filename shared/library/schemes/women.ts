// Citizen schemes: Women and girls. Each entry has a comment with the official source opened and the date it was checked.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

export const WOMEN: Scheme[] = [
  // Source: Pune district page https://pune.gov.in/scheme/mukhyamantri-majhi-ladki-bahin-yojana/ (₹ 1,500 a month by DBT, age 21 to 65, family income up to ₹ 2.5 lakh,
  // Aadhaar-linked bank account). Lokmat Times 29 Oct 2025: e-KYC every year; no family member in regular government job or drawing pension; 1 married + 1 unmarried woman per family.
  // FPJ 19 Jul 2025 reported new registrations halted, so the text does not promise new registration. ladakibahin.maharashtra.gov.in did not open from here. Checked 2026-12-04.
  // Re-checked: Navbharat 4 Dec 2026 https://navbharatlive.com/maharashtra/ladki-bahin-yojana-october-installment-319-crore-fund-approved-maharashtra-mgb06 (still ₹ 1,500 a month;
  // funds for the October 2026 instalment approved by GR of 2 Dec 2026).
  { id: 'ladki_bahin', cat: 'women', scope: 'maharashtra', name: T('Mukhyamantri Majhi Ladki Bahin Yojana', 'मुख्यमंत्री माझी लाडकी बहीण योजना', 'मुख्यमंत्री माझी लाडकी बहीण योजना'),
    who: T('Women of Maharashtra aged 21 to 65 with family income up to ₹ 2.5 lakh a year get ₹ 1,500 a month in an Aadhaar-linked bank account. Families with a regular government employee or pensioner are not eligible. e-KYC must be done every year to keep getting money.',
      '21 ते 65 वयोगटातील, कौटुंबिक वार्षिक उत्पन्न ₹ 2.5 लाखांपर्यंत असलेल्या महाराष्ट्रातील महिलांना दरमहा ₹ 1,500 आधार लिंक बँक खात्यात. कुटुंबात नियमित शासकीय कर्मचारी किंवा निवृत्तिवेतनधारक असल्यास अपात्र. लाभ सुरू राहण्यासाठी दरवर्षी ई-केवायसी आवश्यक.',
      '21 से 65 आयु की, पारिवारिक वार्षिक आय ₹ 2.5 लाख तक वाली महाराष्ट्र की महिलाओं को हर माह ₹ 1,500 आधार से जुड़े बैंक खाते में. परिवार में नियमित सरकारी कर्मचारी या पेंशनधारक हो तो अपात्र. लाभ जारी रखने के लिए हर साल ई-केवाईसी जरूरी.'),
    docs: ['aadhaar', 'domicile', 'income', 'ration', 'bank', 'photo', 'declaration'], where: T('Ladki Bahin portal (e-KYC), Anganwadi worker or ward office; ask there whether new applications are open', 'लाडकी बहीण पोर्टल (ई-केवायसी), अंगणवाडी सेविका किंवा प्रभाग कार्यालय; नवीन अर्ज सुरू आहेत का ते तिथे विचारा', 'लाडकी बहीण पोर्टल (ई-केवाईसी), आंगनवाड़ी कार्यकर्ता या वार्ड कार्यालय; नए आवेदन खुले हैं या नहीं, वहीं पूछें'),
    url: 'https://pune.gov.in/scheme/mukhyamantri-majhi-ladki-bahin-yojana/',
    keywords: ['ladki bahin', 'लाडकी बहीण', 'लाडकी बहिण', 'ladki bahin yojana', 'ladaki bahin', 'ladki behna', 'लाडली बहना', 'majhi ladki bahin', 'माझी लाडकी बहीण', '1500', '1500 rupaye', 'महिला पैसे', 'mahila paise', 'ladki bahin kyc', 'ई-केवायसी', 'e kyc', 'bahin yojana'] },

  // Source: ZP Satara https://www.zpsatara.gov.in/?p=8588 (Lek Ladki, GR 30 Oct 2023: girls born on or after 1 Apr 2023 in yellow / orange ration card families, income up to ₹ 1 lakh;
  // ₹ 5,000 at birth, 6,000 in Class 1, 7,000 in Class 6, 8,000 in Class 11, 75,000 at 18, total ₹ 1,01,000; family planning certificate; apply to Anganwadi Sevika; updated 12 Mar 2025). Checked 2026-12-04.
  { id: 'lek_ladki', cat: 'women', scope: 'maharashtra', name: T('Lek Ladki Yojana (for daughters)', 'लेक लाडकी योजना', 'लेक लाडकी योजना'),
    who: T('Girls born on or after 1 April 2023 in families with a yellow or orange ration card and income up to ₹ 1 lakh get ₹ 1,01,000 in stages: ₹ 5,000 at birth, ₹ 6,000 in Class 1, ₹ 7,000 in Class 6, ₹ 8,000 in Class 11 and ₹ 75,000 at age 18 (if unmarried).',
      '1 एप्रिल 2023 रोजी किंवा नंतर जन्मलेल्या, पिवळे किंवा केशरी रेशन कार्ड व ₹ 1 लाखापर्यंत उत्पन्न असलेल्या कुटुंबातील मुलींना टप्प्याटप्प्याने ₹ 1,01,000: जन्मानंतर ₹ 5,000, पहिलीत ₹ 6,000, सहावीत ₹ 7,000, अकरावीत ₹ 8,000 व 18 वर्षे पूर्ण झाल्यावर (अविवाहित असल्यास) ₹ 75,000.',
      '1 अप्रैल 2023 या उसके बाद जन्मी, पीले या केसरी राशन कार्ड व ₹ 1 लाख तक आय वाले परिवारों की बेटियों को चरणों में ₹ 1,01,000: जन्म पर ₹ 5,000, पहली कक्षा में ₹ 6,000, छठी में ₹ 7,000, ग्यारहवीं में ₹ 8,000 और 18 वर्ष पर (अविवाहित हो तो) ₹ 75,000.'),
    docs: ['birth_girl', 'aadhaar', 'ration', 'income', 'domicile', 'bank', 'family_planning', 'photo'], where: T('Anganwadi Sevika; checked by the supervisor and Child Development Project Officer (CDPO)', 'अंगणवाडी सेविका; पर्यवेक्षिका व बालविकास प्रकल्प अधिकारी तपासणी करतात', 'आंगनवाड़ी सेविका; पर्यवेक्षिका व बाल विकास परियोजना अधिकारी जांच करते हैं'), url: 'https://www.zpsatara.gov.in/?p=8588',
    keywords: ['lek ladki', 'लेक लाडकी', 'lek ladaki', 'mulgi yojana', 'मुलगी योजना', 'मुलींसाठी योजना', 'beti yojana', 'बेटी योजना', '101000', '1 lakh 1 hajar', 'एक लाख एक हजार', 'mazi kanya bhagyashree', 'माझी कन्या भाग्यश्री', 'kanya', 'कन्या', 'मुलगी', 'मुलगी जन्मली', 'मुलीचा जन्म', 'मुलीच्या जन्मानंतर', 'mulgi janmali', 'mulicha janma', 'बेटी का जन्म', 'बेटी पैदा', 'girl child birth', 'birth of a girl', 'कन्या जन्म', 'kanya janma', 'mulgi', 'mulgi zali', 'beti', 'mulinsathi yojana'] },

  // Source: Nanded district page https://nanded.gov.in/?p=36021 (PMMVY: ₹ 5,000 for the first living child in two instalments; ₹ 6,000 for a second child if a girl, Mission Shakti;
  // Aadhaar, pregnancy proof, bank; Anganwadi or pmmvy.wcd.gov.in). Checked 2026-12-04.
  { id: 'pmmvy', cat: 'women', scope: 'central', name: T('PM Matru Vandana Yojana (maternity benefit)', 'प्रधानमंत्री मातृ वंदना योजना', 'प्रधानमंत्री मातृ वंदना योजना'),
    who: T('Pregnant women and new mothers get ₹ 5,000 for the first living child in two instalments, and ₹ 6,000 if the second child is a girl. Money comes to the bank account.',
      'गर्भवती व स्तनदा मातांना पहिल्या जिवंत अपत्यासाठी ₹ 5,000 दोन हप्त्यांत, व दुसरे अपत्य मुलगी असल्यास ₹ 6,000. रक्कम बँक खात्यात.',
      'गर्भवती व धात्री माताओं को पहले जीवित बच्चे के लिए ₹ 5,000 दो किस्तों में, और दूसरा बच्चा बेटी हो तो ₹ 6,000. राशि बैंक खाते में.'),
    docs: ['aadhaar', 'mcp_card', 'bank', 'mobile'], where: T('Anganwadi centre or government health centre; or the PMMVY portal', 'अंगणवाडी केंद्र किंवा शासकीय आरोग्य केंद्र; किंवा पीएमएमव्हीवाय पोर्टल', 'आंगनवाड़ी केंद्र या सरकारी स्वास्थ्य केंद्र; या PMMVY पोर्टल'), url: 'https://nanded.gov.in/?p=36021',
    keywords: ['matru vandana', 'मातृ वंदना', 'pmmvy', 'garbhavati', 'गर्भवती', 'pregnant', 'pregnancy', 'गरोदर', 'garodar', 'maternity', 'प्रसूती', 'prasuti', 'delivery paise', '5000', 'बाळंतपण', 'janani', 'स्तनदा माता', 'गरोदरपण', 'गरोदरपणात', 'गरोदर महिला', 'गर्भवती महिला', 'pregnancy money', 'पहिले बाळंतपण', 'डिलिव्हरीनंतर', 'प्रसूतीनंतर', 'बाळंतपणानंतर', 'delivery nantar', 'प्रसव के बाद'] },

  // Source: https://www.pmuy.gov.in (adult woman of a poor household with no LPG connection in the house; deposit-free connection, first refill and stove free;
  // KYC form, Aadhaar, ration card, bank details, deprivation declaration; apply at LPG distributor or OMC portals; 2026 extension of 25 lakh connections running). Checked 2026-12-04.
  { id: 'ujjwala', cat: 'women', scope: 'central', name: T('PM Ujjwala Yojana (free LPG connection)', 'प्रधानमंत्री उज्ज्वला योजना (मोफत गॅस जोडणी)', 'प्रधानमंत्री उज्ज्वला योजना (मुफ्त LPG कनेक्शन)'),
    who: T('A woman aged 18 or above from a poor household that has no LPG connection gets a deposit-free gas connection, with the first refill and a stove free.',
      'गॅस जोडणी नसलेल्या गरीब कुटुंबातील 18 वर्षांवरील महिलेला अनामत रकमेशिवाय गॅस जोडणी, पहिली भरलेली टाकी व शेगडी मोफत.',
      'बिना LPG कनेक्शन वाले गरीब परिवार की 18 वर्ष से अधिक आयु की महिला को बिना जमा राशि गैस कनेक्शन, पहला भरा सिलेंडर व चूल्हा मुफ्त.'),
    docs: ['aadhaar', 'ration', 'bank', 'photo', 'no_lpg'], where: T('Nearest LPG distributor (Indane, Bharat Gas, HP Gas) or their online portal', 'जवळचा गॅस वितरक (इंडेन, भारत गॅस, एचपी गॅस) किंवा त्यांचे ऑनलाईन पोर्टल', 'निकटतम LPG वितरक (इंडेन, भारत गैस, एचपी गैस) या उनका ऑनलाइन पोर्टल'), url: 'https://www.pmuy.gov.in',
    keywords: ['ujjwala', 'उज्ज्वला', 'ujwala', 'gas connection', 'गॅस जोडणी', 'गैस कनेक्शन', 'lpg', 'cylinder', 'सिलेंडर', 'silender', 'free gas', 'मोफत गॅस', 'मुफ्त गैस', 'chulha', 'शेगडी', 'gas yojana', 'गॅस', 'gas', 'गैस'] },

  // Source: India Post savings page https://www.indiapost.gov.in/banking-services/savings (Sukanya Samriddhi Account listed, interest 8.2% at the time of check).
  // The age limit and deposit limits were not shown on the page, so they are left out. Checked 2026-12-04.
  // Checker 2026-12-08: PIB note 21 Jan 2026 https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/jan/doc2026121762801.pdf (parents or legal guardians open it at
  // a post office or public sector bank; any time from birth until the girl turns 10; minimum ₹ 250, up to ₹ 1,50,000 a year; deposits for 15 years; matures 21 years after opening).
  { id: 'sukanya', cat: 'women', scope: 'central', name: T('Sukanya Samriddhi account', 'सुकन्या समृद्धी खाते', 'सुकन्या समृद्धि खाता'),
    who: T('A small-savings account in a daughter\'s name, opened by a parent or guardian any time from birth until she turns 10. Deposit from ₹ 250 up to ₹ 1.5 lakh a year, for 15 years; the account matures 21 years after opening. Interest rate as fixed by the Government.',
      'मुलीच्या जन्मापासून ती 10 वर्षांची होईपर्यंत कधीही आई-वडील किंवा कायदेशीर पालक तिच्या नावाने हे अल्पबचत खाते उघडू शकतात. वर्षाला किमान ₹ 250 ते कमाल ₹ 1.5 लाख, 15 वर्षे भरणा; खाते उघडल्यापासून 21 वर्षांनी परिपक्व. व्याजदर शासन ठरवते.',
      'बेटी के जन्म से 10 वर्ष की होने तक कभी भी माता-पिता या कानूनी अभिभावक उसके नाम से यह लघु बचत खाता खोल सकते हैं. साल में कम से कम ₹ 250 से अधिकतम ₹ 1.5 लाख, 15 वर्ष तक जमा; खाता खुलने के 21 वर्ष बाद परिपक्व. ब्याज दर सरकार तय करती है.'),
    docs: ['birth_girl', 'aadhaar', 'pan', 'photo'], where: T('Post office or authorised bank', 'पोस्ट ऑफिस किंवा अधिकृत बँक', 'डाकघर या अधिकृत बैंक'), url: 'https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/jan/doc2026121762801.pdf',
    keywords: ['sukanya', 'सुकन्या', 'sukanya samriddhi', 'सुकन्या समृद्धी', 'ssy', 'mulgi bachat', 'मुलगी बचत', 'beti bachat', 'बेटी बचत', 'post office', 'पोस्ट', 'girl savings'] },

  // Source: Navbharat 2 Jan 2026 https://navbharatlive.com/maharashtra/akola/maharashtra-st-mahila-samman-yojana-akola-2025-women-passengers-data-1493958.html
  // (Mahila Samman Yojana: 50% fare concession for women in MSRTC buses since 17 Mar 2023). FPJ 17 Feb 2026
  // https://www.freepressjournal.in/amp/pune/what-is-the-mobility-card-all-you-need-to-know-about-the-new-mandatory-pass-for-concessional-msrtc-travel (50% for women under
  // Mahila Samman; girl students up to Class 12 free passes under the Punyashlok Ahilyabai Holkar scheme; NCMC card Aadhaar-linked for women). FPJ 30 Sep 2026 (NCMC card
  // mandatory for women's concession from 1 Oct 2026). Marathi Vikaspedia page on free travel for rural girls (Ahilyabai Holkar scheme) confirms the girls' pass. Checked 2026-12-04.
  // Checker 2026-12-08: The Week (PTI) 6 Nov 2026 https://www.theweek.in/wire-updates/national/2026/11/06/msrtc-pushes-ncmc-smart-card-deadline-for-women-commuters-to-january-1.html
  // and Swarajya: for women the NCMC card deadline was pushed to 1 Jan 2027; till 31 Dec 2026 women get the concession without the card. Text updated.
  { id: 'st_mahila_sanman', cat: 'women', scope: 'maharashtra', name: T('Half fare for women in ST buses (Mahila Sanman Yojana)', 'महिलांना एसटी प्रवासात 50% सवलत (महिला सन्मान योजना)', 'महिलाओं को एसटी बस में 50% छूट (महिला सम्मान योजना)'),
    who: T('All women get 50% off the fare in MSRTC (ST) buses within Maharashtra. School girls up to Class 12 can get a free ST pass under the Ahilyabai Holkar scheme. From 1 January 2027 women will get the concession only with the Aadhaar-linked ST smart card (NCMC), so get it made in time.',
      'सर्व महिलांना महाराष्ट्रातील एसटी (एमएसआरटीसी) बसच्या तिकिटात 50% सवलत. बारावीपर्यंतच्या विद्यार्थिनींना अहिल्याबाई होळकर योजनेतून एसटीचा मोफत पास. 1 जानेवारी 2027 पासून महिलांना ही सवलत फक्त आधारशी जोडलेल्या एसटी स्मार्ट कार्डवरच (एनसीएमसी) मिळेल, त्यामुळे कार्ड वेळेत काढून घ्या.',
      'सभी महिलाओं को महाराष्ट्र की एसटी (MSRTC) बसों के किराए में 50% छूट. 12वीं तक की छात्राओं को अहिल्याबाई होलकर योजना से एसटी का मुफ्त पास. 1 जनवरी 2027 से महिलाओं को यह छूट केवल आधार से जुड़े एसटी स्मार्ट कार्ड (NCMC) पर ही मिलेगी, इसलिए कार्ड समय पर बनवा लें.'),
    docs: ['aadhaar', 'photo', 'mobile'], where: T('Register for the smart card at the ST depot or bus station, or with an authorised MSRTC agent. For the pass for girls, ask the school or the ST depot. ST helpline 1800 22 1250', 'एसटी आगार किंवा बसस्थानकावर, अथवा एसटीच्या अधिकृत एजंटकडे स्मार्ट कार्डसाठी नोंदणी. विद्यार्थिनींच्या पाससाठी शाळा किंवा एसटी आगारात चौकशी करावी. एसटी हेल्पलाईन 1800 22 1250', 'एसटी डिपो या बस स्टेशन पर, अथवा MSRTC के अधिकृत एजेंट के पास स्मार्ट कार्ड हेतु पंजीकरण. छात्राओं के पास के लिए स्कूल या एसटी डिपो में पूछताछ करें. एसटी हेल्पलाइन 1800 22 1250'), url: 'https://msrtc.maharashtra.gov.in/',
    keywords: ['st bus', 'एसटी', 'st pravas', 'एसटी प्रवास', 'msrtc', 'lalpari', 'लालपरी', 'mahila sanman', 'महिला सन्मान', 'mahila samman', 'महिला सम्मान', 'half ticket', 'हाफ तिकीट', 'अर्धे तिकीट', 'ardhe tikit', '50 takke', '50 टक्के', 'mahila bus', 'महिला बस सवलत', 'free pass', 'mulinna pass', 'ahilyabai holkar pass', 'अहिल्याबाई होळकर', 'vidyarthini pass', 'विद्यार्थिनी पास', 'smart card', 'ncmc', 'मोफत एसटी', 'मुलींना मोफत एसटी', 'mofat st pass'] },

  // Source: PIB 11 Aug 2026 https://pib.gov.in/PressReleasePage.aspx?PRID=2297764 (DAY-NRLM organises rural households into SHGs; SHGs get collateral-free loans from scheduled
  // commercial and cooperative banks; RSETI skill and entrepreneurship training; Lakhpati Didi: SHG members with annual income of ₹ 1 lakh or more, 3.46 crore so far).
  // UMED (Maharashtra State Rural Livelihoods Mission) 100-day progress report https://www.umed.in/MSRLM_100_days_progress_17042025.pdf (bank credit linkage, community fund,
  // individual / group enterprises, Lakhpati Didi households in Maharashtra). Amounts of revolving fund / community fund per group were not found on an official page, so left out.
  // Checked 2026-12-04.
  { id: 'umed_shg', cat: 'women', scope: 'central', name: T('Women self-help groups and Lakhpati Didi (UMED, DAY-NRLM)', 'महिला स्वयं सहायता गट व लखपती दीदी (उमेद अभियान)', 'महिला स्वयं सहायता समूह व लखपति दीदी (उमेद, DAY-NRLM)'),
    who: T('Women of rural families can join a self-help group (bachat gat) of the UMED mission. Groups get community funds, bank loans without collateral, and training for a business or farm activity. Lakhpati Didi is the effort to help each member earn at least ₹ 1 lakh a year.',
      'ग्रामीण कुटुंबातील महिला उमेद अभियानाच्या स्वयं सहायता गटात (बचत गट) सामील होऊ शकतात. गटांना समुदाय निधी, तारणाशिवाय बँक कर्ज व व्यवसाय किंवा शेतीपूरक उद्योगासाठी प्रशिक्षण मिळते. प्रत्येक सदस्याचे वार्षिक उत्पन्न किमान ₹ 1 लाख व्हावे यासाठी लखपती दीदी उपक्रम.',
      'ग्रामीण परिवारों की महिलाएं उमेद मिशन के स्वयं सहायता समूह (बचत गट) में शामिल हो सकती हैं. समूहों को सामुदायिक निधि, बिना गिरवी बैंक ऋण और व्यवसाय या कृषि से जुड़े काम का प्रशिक्षण मिलता है. हर सदस्य की वार्षिक आय कम से कम ₹ 1 लाख हो, इसके लिए लखपति दीदी पहल.'),
    docs: ['aadhaar', 'bank', 'photo'], where: T('UMED staff of the village or taluka (ask at the Gram Panchayat); training at the Rural Self Employment Training Institute (RSETI) of the district', 'गावातील किंवा तालुक्यातील उमेद अभियानाचे कर्मचारी (ग्रामपंचायतीत चौकशी करा); प्रशिक्षण जिल्ह्यातील ग्रामीण स्वयंरोजगार प्रशिक्षण संस्थेत (आरसेटी)', 'गांव या तालुका के उमेद मिशन कर्मचारी (ग्राम पंचायत में पूछें); प्रशिक्षण जिले के ग्रामीण स्वरोजगार प्रशिक्षण संस्थान (RSETI) में'), url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2297764',
    keywords: ['bachat gat', 'बचत गट', 'बचत गट कर्ज', 'self help group', 'shg', 'स्वयं सहायता गट', 'स्वयं सहायता समूह', 'mahila bachat gat', 'महिला बचत गट', 'umed', 'उमेद', 'umed abhiyan', 'उमेद अभियान', 'msrlm', 'nrlm', 'day-nrlm', 'ajeevika', 'आजीविका', 'lakhpati didi', 'लखपती दीदी', 'लखपति दीदी', 'lakhpati', 'gat karj', 'गट कर्ज', 'samuh karj', 'rseti', 'आरसेटी', 'mahila udyog', 'महिला उद्योग', 'महिला कर्ज', 'महिलांना कर्ज', 'mahila karj', 'महिला व्यवसाय', 'mahila vyavsay'] },
];
