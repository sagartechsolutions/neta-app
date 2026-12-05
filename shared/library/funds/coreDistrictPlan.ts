// District Annual Plan (general) through the District Planning Committee, and the innovative-scheme share inside it.
// Every figure here was read on the official document named in sourceNote on the checkedOn date.
import { T, type FundScheme } from '../types';

export const CORE_DISTRICT_PLAN: FundScheme[] = [
  {
    id: 'district_annual_plan_general',
    name: T('District Annual Plan (General)', 'जिल्हा वार्षिक योजना (सर्वसाधारण)', 'जिला वार्षिक योजना (सर्वसाधारण)'),
    short: T('DPC fund', 'डीपीसी निधी (जिल्हा नियोजन)', 'डीपीसी निधि (जिला नियोजन)'),
    kind: 'district_plan',
    scope: 'maharashtra',
    department: T('Planning Department (District Planning Committee)', 'नियोजन विभाग (जिल्हा नियोजन समिती)', 'नियोजन विभाग (जिला नियोजन समिति)'),
    area: ['rural', 'urban'],
    works: [
      'approach_road', 'internal_road', 'bandhara', 'crematorium', 'gp_office', 'market_shed', 'solid_waste', 'drainage',
      'library_study', 'garden_park',
    ],
    about: T(
      'The yearly development plan of the district. Money is given scheme by scheme to district offices such as the Zilla Parishad, Public Works and municipal bodies. Rural roads, minor irrigation works, Jansuvidha and Nagari Suvidha grants to Gram Panchayats and many other district-level schemes are paid from it. The District Planning Committee, headed by the Guardian Minister, approves the district\'s draft plan and sends it to the State.',
      'जिल्ह्याचा वार्षिक विकास आराखडा. जिल्हा परिषद, सार्वजनिक बांधकाम, नगरपालिका अशा जिल्हास्तरीय यंत्रणांना योजनानिहाय निधी दिला जातो. ग्रामीण रस्ते, लघु पाटबंधारे कामे, ग्रामपंचायतींना जनसुविधा व नागरी सुविधा अनुदान आणि इतर अनेक जिल्हास्तरीय योजना यातून राबविल्या जातात. पालकमंत्र्यांच्या अध्यक्षतेखालील जिल्हा नियोजन समिती जिल्ह्याच्या प्रारूप आराखड्यास मान्यता देऊन तो शासनाकडे पाठविते.',
      'जिले की वार्षिक विकास योजना. जिला परिषद, लोक निर्माण, नगर निकाय जैसी जिला स्तर की एजेंसियों को योजनावार निधि दी जाती है. ग्रामीण सड़कें, लघु सिंचाई के काम, ग्राम पंचायतों को जनसुविधा और नागरी सुविधा अनुदान तथा कई अन्य जिला स्तरीय योजनाएँ इससे चलती हैं. पालक मंत्री की अध्यक्षता वाली जिला नियोजन समिति जिले की प्रारूप योजना को मंज़ूरी देकर राज्य सरकार को भेजती है.',
    ),
    notFor: T(
      'It is not a free fund. A work can be taken only under one of the district-level schemes in the plan and within that scheme\'s own rules and budget. A member cannot get a work sanctioned only by a letter, as in the MLA fund.',
      'हा मुक्त निधी नाही. काम आराखड्यातील एखाद्या जिल्हास्तरीय योजनेखालीच, त्या योजनेच्या नियमांत व तरतुदीतच घेता येते. आमदार निधीप्रमाणे केवळ पत्रावर काम मंजूर होत नाही.',
      'यह मुक्त निधि नहीं है. काम योजना की किसी जिला स्तरीय योजना के तहत ही, उसी योजना के नियमों और प्रावधान के भीतर लिया जा सकता है. विधायक निधि की तरह केवल पत्र से काम मंज़ूर नहीं होता.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The district office that runs the scheme sends the proposal (for example Zilla Parishad, Public Works, municipal body). MPs, MLAs and MLCs of the district sit in the District Planning Committee as members or special invitees and can suggest works. Zilla Parishad and municipal members elected to the Committee can raise works there.',
      'योजना राबविणारी जिल्हास्तरीय यंत्रणा (उदा. जिल्हा परिषद, सार्वजनिक बांधकाम, नगरपालिका) प्रस्ताव पाठविते. जिल्ह्यातील खासदार व आमदार जिल्हा नियोजन समितीत सदस्य किंवा विशेष निमंत्रित म्हणून असतात आणि कामे सुचवू शकतात. समितीवर निवडून गेलेले जिल्हा परिषद व नगरपालिका सदस्य तेथे कामे मांडू शकतात.',
      'योजना चलाने वाली जिला स्तरीय एजेंसी (जैसे जिला परिषद, लोक निर्माण, नगर निकाय) प्रस्ताव भेजती है. जिले के सांसद और विधायक जिला नियोजन समिति में सदस्य या विशेष आमंत्रित के रूप में होते हैं और काम सुझा सकते हैं. समिति में चुने गए जिला परिषद और नगर निकाय सदस्य वहाँ काम रख सकते हैं.',
    ),
    sanctionedBy: T(
      'The District Planning Committee (Chairperson: Guardian Minister, Member-Secretary: District Collector) approves the draft plan. Administrative approval and release of money for the works is done through the District Collector (District Planning Officer).',
      'जिल्हा नियोजन समिती (अध्यक्ष: पालकमंत्री, सदस्य सचिव: जिल्हाधिकारी) प्रारूप आराखड्यास मान्यता देते. कामांना प्रशासकीय मान्यता व निधी वितरण जिल्हाधिकाऱ्यांमार्फत (जिल्हा नियोजन अधिकारी) होते.',
      'जिला नियोजन समिति (अध्यक्ष: पालक मंत्री, सदस्य सचिव: जिलाधिकारी) प्रारूप योजना को मंज़ूरी देती है. कामों की प्रशासनिक स्वीकृति और निधि वितरण जिलाधिकारी (जिला नियोजन अधिकारी) के माध्यम से होता है.',
    ),
    limit: T(
      'The size of each district\'s plan is fixed by the State every year. In 2025-26 the general district plans of the State together were ₹ 20,165 crore. Of a district\'s outlay, 95% is for regular schemes, up to 3.5% for innovative schemes, 0.5% for monitoring and evaluation and 1% for Sustainable Development Goals.',
      'प्रत्येक जिल्ह्याच्या आराखड्याचा आकार दरवर्षी राज्य शासन ठरविते. 2025-26 मध्ये राज्यातील सर्वसाधारण जिल्हा वार्षिक योजनांचा एकूण नियतव्यय ₹ 20,165 कोटी होता. जिल्ह्याच्या नियतव्ययापैकी 95% नियमित योजनांसाठी, 3.5% पर्यंत नाविन्यपूर्ण योजनांसाठी, 0.5% संनियंत्रण व मूल्यमापनासाठी आणि 1% शाश्वत विकास ध्येयांसाठी असतो.',
      'हर जिले की योजना का आकार हर साल राज्य सरकार तय करती है. 2025-26 में राज्य की सर्वसाधारण जिला वार्षिक योजनाओं का कुल परिव्यय ₹ 20,165 करोड़ था. जिले के परिव्यय में से 95% नियमित योजनाओं के लिए, 3.5% तक नवाचार योजनाओं के लिए, 0.5% निगरानी और मूल्यांकन के लिए और 1% सतत विकास लक्ष्यों के लिए होता है.',
    ),
    steps: [
      T(
        'Find the scheme under which the work fits (for example rural roads, Jansuvidha, minor irrigation) and the district office that runs it.',
        'काम कोणत्या योजनेत बसते (उदा. ग्रामीण रस्ते, जनसुविधा, लघु पाटबंधारे) आणि ती योजना कोणती जिल्हास्तरीय यंत्रणा राबविते ते पाहावे.',
        'देखें कि काम किस योजना में आता है (जैसे ग्रामीण सड़कें, जनसुविधा, लघु सिंचाई) और उसे कौन सी जिला स्तरीय एजेंसी चलाती है.',
      ),
      T(
        'Write to that office and to the District Planning Officer with the name of the work, the place and the need. Ask that it be taken in the list of works of that scheme.',
        'त्या यंत्रणेला व जिल्हा नियोजन अधिकाऱ्यांना कामाचे नाव, ठिकाण व गरज नमूद करून पत्र द्यावे. काम त्या योजनेच्या कामांच्या यादीत घेण्याची मागणी करावी.',
        'उस एजेंसी और जिला नियोजन अधिकारी को काम का नाम, जगह और ज़रूरत लिखकर पत्र दें. काम को उस योजना की कामों की सूची में लेने की माँग करें.',
      ),
      T(
        'Raise the work in the District Planning Committee meeting, yourself or through a member of the Committee.',
        'जिल्हा नियोजन समितीच्या बैठकीत स्वतः किंवा समिती सदस्यांमार्फत काम मांडावे.',
        'जिला नियोजन समिति की बैठक में खुद या समिति के सदस्य के माध्यम से काम रखें.',
      ),
      T(
        'The office prepares the estimate with technical sanction and sends the proposal. The proposal and the approval are handled on the Planning Department\'s online system (iPAS).',
        'यंत्रणा तांत्रिक मान्यतेसह अंदाजपत्रक तयार करून प्रस्ताव पाठविते. प्रस्ताव व मान्यता नियोजन विभागाच्या ऑनलाइन प्रणालीवर (iPAS) होते.',
        'एजेंसी तकनीकी स्वीकृति के साथ प्राक्कलन बनाकर प्रस्ताव भेजती है. प्रस्ताव और मंज़ूरी नियोजन विभाग की ऑनलाइन प्रणाली (iPAS) पर होती है.',
      ),
      T(
        'After administrative approval the money is released to the office, which calls tenders, gives the work order and gets the work done.',
        'प्रशासकीय मान्यतेनंतर यंत्रणेला निधी वितरित होतो. यंत्रणा निविदा काढून कार्यारंभ आदेश देते व काम पूर्ण करून घेते.',
        'प्रशासनिक स्वीकृति के बाद एजेंसी को निधि मिलती है. एजेंसी निविदा निकालकर कार्यादेश (वर्क ऑर्डर) देती है और काम पूरा करवाती है.',
      ),
    ],
    papers: [
      T('Letter of demand with the name and place of the work', 'कामाचे नाव व ठिकाण नमूद केलेले मागणी पत्र', 'काम का नाम और जगह बताने वाला माँग पत्र'),
      T('Resolution of the Gram Panchayat or the local body, where the scheme asks for it', 'योजनेनुसार आवश्यक असल्यास ग्रामपंचायत किंवा स्थानिक स्वराज्य संस्थेचा ठराव', 'योजना के अनुसार ज़रूरी हो तो ग्राम पंचायत या स्थानीय निकाय का प्रस्ताव'),
      T('Estimate and plan with technical sanction of the implementing office', 'कार्यान्वयन यंत्रणेचे तांत्रिक मान्यतेसह अंदाजपत्रक व आराखडा', 'कार्यान्वयन एजेंसी का तकनीकी स्वीकृति सहित प्राक्कलन और नक्शा'),
      T('Proof of ownership of the site (7/12 extract or Form 8)', 'जागेच्या मालकीचा पुरावा (7/12 उतारा किंवा नमुना 8)', 'जगह के स्वामित्व का प्रमाण (7/12 उतारा या नमूना 8)'),
    ],
    sourceUrl: 'https://plan.maharashtra.gov.in/%e0%a4%b5%e0%a4%bf%e0%a4%ad%e0%a4%be%e0%a4%97%e0%a4%be%e0%a4%9a%e0%a5%87-%e0%a4%b5%e0%a4%bf%e0%a4%b6%e0%a4%bf%e0%a4%b7%e0%a5%8d%e0%a4%9f-%e0%a4%95%e0%a4%be%e0%a4%b0%e0%a5%8d%e0%a4%af%e0%a4%95%e0%a5%8d/',
    sourceNote: 'Planning Department programme page (District Annual Plan, General: 2025-26 outlay and the 95 / 3.5 / 0.5 / 1 split). Committee make-up and functions: Maharashtra District Planning Committees (Constitution and Functions) Act, 1998, sections 3 and 10 (indiacode.nic.in). iPAS and approval through the Collector: planning note of the Divisional Commissioner, Pune.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'district_plan_innovative',
    name: T('Innovative schemes under the District Annual Plan', 'जिल्हा वार्षिक योजनेतील नाविन्यपूर्ण योजना', 'जिला वार्षिक योजना की नवाचार (नाविन्यपूर्ण) योजनाएँ'),
    short: T('Innovative scheme fund', 'नाविन्यपूर्ण योजना', 'नाविन्यपूर्ण योजना'),
    kind: 'district_plan',
    scope: 'maharashtra',
    department: T('Planning Department (District Planning Committee)', 'नियोजन विभाग (जिल्हा नियोजन समिती)', 'नियोजन विभाग (जिला नियोजन समिति)'),
    area: ['rural', 'urban'],
    works: ['school_facilities', 'ambulance_equipment', 'divyang_senior', 'public_toilet', 'solar_project', 'cctv', 'compound_wall'],
    about: T(
      'A small share of the district plan is kept for new ideas that meet a local need and do not fit in any regular scheme. The scheme must create a lasting asset for the district and help many people together. Which projects are taken is decided in each district. The work types shown here are examples from the list in the Government Resolution (such as school benches, hospital equipment, aids for persons with disability, public toilets, solar power for government buildings).',
      'जिल्हा वार्षिक योजनेचा थोडा हिस्सा स्थानिक गरजेच्या, नियमित योजनांत न बसणाऱ्या नव्या कल्पनांसाठी राखून ठेवला जातो. योजनेतून जिल्ह्यात कायमस्वरूपी मालमत्ता निर्माण झाली पाहिजे आणि अनेकांना सामूहिक लाभ मिळाला पाहिजे. कोणते प्रकल्प घ्यायचे ते प्रत्येक जिल्ह्यात ठरते. येथे दाखविलेले कामांचे प्रकार शासन निर्णयातील यादीतील उदाहरणे आहेत (उदा. शाळांना बाक, रुग्णालयांसाठी उपकरणे, दिव्यांगांसाठी साहित्य, सार्वजनिक शौचालये, शासकीय इमारतींसाठी सौर ऊर्जा).',
      'जिला वार्षिक योजना का छोटा हिस्सा स्थानीय ज़रूरत के उन नए विचारों के लिए रखा जाता है जो नियमित योजनाओं में नहीं आते. योजना से जिले में स्थायी संपत्ति बननी चाहिए और कई लोगों को सामूहिक लाभ मिलना चाहिए. कौन से प्रकल्प लिए जाएँ यह हर जिले में तय होता है. यहाँ दिखाए गए काम के प्रकार शासन निर्णय की सूची के उदाहरण हैं (जैसे स्कूलों को बेंच, अस्पतालों के उपकरण, दिव्यांगों के उपकरण, सार्वजनिक शौचालय, सरकारी भवनों के लिए सौर ऊर्जा).',
    ),
    notFor: T(
      'Not allowed: works that any regular Central or State scheme already covers. Repair and maintenance. Office expenses and recurring costs. Buying vehicles. Events, festivals and sports competitions. Help to private institutions. Assets on private land. Grants to individuals. Works at religious places. New posts or staff. Schemes that cannot be finished in 2 years. These rules are from the Government Resolution of 2014. Confirm the present rules with the District Planning Officer.',
      'अनुज्ञेय नाही: केंद्र किंवा राज्याच्या नियमित योजनेत बसणारी कामे. देखभाल व दुरुस्ती. कार्यालयीन व आवर्ती खर्च. वाहन खरेदी. कार्यक्रम, महोत्सव व क्रीडा स्पर्धा. खाजगी संस्थांना मदत. खाजगी जागेवरील मालमत्ता. वैयक्तिक अनुदान. धार्मिक स्थळांवरील कामे. नवीन पदे किंवा कर्मचारी. 2 वर्षांत पूर्ण न होणाऱ्या योजना. हे नियम 2014 च्या शासन निर्णयातील आहेत. सध्याचे नियम जिल्हा नियोजन अधिकाऱ्यांकडून तपासून घ्यावेत.',
      'अनुमति नहीं: केंद्र या राज्य की नियमित योजना में आने वाले काम. रखरखाव और मरम्मत. कार्यालयीन और आवर्ती खर्च. वाहन खरीद. कार्यक्रम, महोत्सव और खेल प्रतियोगिताएँ. निजी संस्थाओं को मदद. निजी ज़मीन पर संपत्ति. व्यक्तिगत अनुदान. धार्मिक स्थलों पर काम. नए पद या कर्मचारी. 2 साल में पूरी न होने वाली योजनाएँ. ये नियम 2014 के शासन निर्णय के हैं. वर्तमान नियम जिला नियोजन अधिकारी से पुष्टि कर लें.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The District Planning Committee or the District Collector proposes the scheme. Ideas given by MPs and MLAs get first priority, then those of local bodies.',
      'जिल्हा नियोजन समिती किंवा जिल्हाधिकारी योजना प्रस्तावित करतात. खासदार व आमदारांनी सुचविलेल्या कल्पनांना प्रथम प्राधान्य, त्यानंतर स्थानिक स्वराज्य संस्थांच्या सूचनांना प्राधान्य दिले जाते.',
      'जिला नियोजन समिति या जिलाधिकारी योजना प्रस्तावित करते हैं. सांसदों और विधायकों के सुझावों को पहली प्राथमिकता, उसके बाद स्थानीय निकायों के सुझावों को प्राथमिकता दी जाती है.',
    ),
    sanctionedBy: T(
      'District Planning Committee approves the scheme. The District Collector then gives administrative approval. A doubtful case is sent to the Planning Department.',
      'जिल्हा नियोजन समिती योजनेस मान्यता देते. त्यानंतर जिल्हाधिकारी प्रशासकीय मान्यता देतात. शंका असलेले प्रकरण नियोजन विभागाकडे पाठविले जाते.',
      'जिला नियोजन समिति योजना को मंज़ूरी देती है. उसके बाद जिलाधिकारी प्रशासनिक स्वीकृति देते हैं. संदेह वाला मामला नियोजन विभाग को भेजा जाता है.',
    ),
    limit: T(
      'Up to 3.5% of the district\'s approved general plan outlay in a year. If the benefit is counted per person, it should be below ₹ 5,000 per person.',
      'जिल्ह्याच्या मंजूर सर्वसाधारण नियतव्ययाच्या 3.5% पर्यंत. लाभ प्रति व्यक्ती मोजायचा असल्यास तो प्रति व्यक्ती ₹ 5,000 पेक्षा कमी असावा.',
      'जिले के मंज़ूर सर्वसाधारण परिव्यय के 3.5% तक. लाभ प्रति व्यक्ति गिनना हो तो वह प्रति व्यक्ति ₹ 5,000 से कम होना चाहिए.',
    ),
    steps: [
      T(
        'Write a short note on the idea: the need, the place, who will benefit, the cost and which office will run it and look after it.',
        'कल्पनेची थोडक्यात टिपणी तयार करावी: गरज, ठिकाण, लाभार्थी, खर्च आणि कोणती यंत्रणा ती राबवून देखभाल करणार.',
        'विचार पर छोटी टिप्पणी बनाएँ: ज़रूरत, जगह, लाभार्थी, खर्च और कौन सी एजेंसी इसे चलाकर देखभाल करेगी.',
      ),
      T(
        'Give it to the District Collector (District Planning Officer) and ask that it be placed before the District Planning Committee.',
        'ती जिल्हाधिकाऱ्यांना (जिल्हा नियोजन अधिकारी) देऊन जिल्हा नियोजन समितीपुढे ठेवण्याची मागणी करावी.',
        'इसे जिलाधिकारी (जिला नियोजन अधिकारी) को देकर जिला नियोजन समिति के सामने रखने की माँग करें.',
      ),
      T(
        'The office checks that no regular scheme covers the work and that it is not on the "not allowed" list.',
        'काम कोणत्याही नियमित योजनेत बसत नाही आणि अनुज्ञेय नसलेल्या बाबींमध्ये येत नाही, याची तपासणी केली जाते.',
        'जाँच होती है कि काम किसी नियमित योजना में नहीं आता और वर्जित कामों की सूची में नहीं है.',
      ),
      T(
        'After the Committee approves, the Collector gives administrative approval and the implementing office gets the work done.',
        'समितीच्या मान्यतेनंतर जिल्हाधिकारी प्रशासकीय मान्यता देतात आणि कार्यान्वयन यंत्रणा काम पूर्ण करते.',
        'समिति की मंज़ूरी के बाद जिलाधिकारी प्रशासनिक स्वीकृति देते हैं और कार्यान्वयन एजेंसी काम पूरा करती है.',
      ),
    ],
    papers: [
      T('Project note with need, benefit and cost', 'गरज, लाभ व खर्च दाखविणारी प्रकल्प टिपणी', 'ज़रूरत, लाभ और खर्च बताने वाली प्रकल्प टिप्पणी'),
      T('Estimate with technical approval of the implementing office', 'कार्यान्वयन यंत्रणेचे तांत्रिक मान्यतेसह अंदाजपत्रक', 'कार्यान्वयन एजेंसी का तकनीकी स्वीकृति सहित प्राक्कलन'),
      T('Letter of the office or local body that it will run and maintain the asset', 'मालमत्ता चालविण्याची व देखभालीची जबाबदारी घेत असल्याचे यंत्रणेचे किंवा स्थानिक स्वराज्य संस्थेचे पत्र', 'संपत्ति चलाने और रखरखाव की ज़िम्मेदारी लेने का एजेंसी या स्थानीय निकाय का पत्र'),
    ],
    sourceUrl: 'https://cdnbbsr.s3waas.gov.in/s323af4b45f1e166141a790d1a3126e77a/uploads/2025/08/202508121089278416.pdf',
    sourceNote: 'Planning Department GR dated 27 August 2014 (प्र.क्र.198/का.1481) on allocation of District Annual Plan funds, Annexure A and A-1 on innovative schemes. The GR said its provisions apply until 31 March 2019 unless extended; no later GR on the rules was found. The 3.5% share is shown as continuing for 2025-26 on the Planning Department programme page and in its Performance Budget 2025-26.',
    checkedOn: '2026-12-04',
  },
];
