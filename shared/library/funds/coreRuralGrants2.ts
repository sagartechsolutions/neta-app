// Nagari Suvidha grant for large Gram Panchayats, and Central Finance Commission grants to rural local bodies (2026-31).
// Every figure here was read on the official document named in sourceNote on the checkedOn date.
import { T, type FundScheme } from '../types';

export const CORE_RURAL_GRANTS_2: FundScheme[] = [
  {
    id: 'nagari_suvidha_large_gp',
    name: T(
      'Special grant to large Gram Panchayats for civic amenities (Nagari Suvidha)',
      'मोठ्या ग्रामपंचायतींना नागरी सुविधांसाठी विशेष अनुदान (नागरी सुविधा)',
      'बड़ी ग्राम पंचायतों को नागरिक सुविधाओं के लिए विशेष अनुदान (नागरी सुविधा)',
    ),
    short: T('Nagari Suvidha', 'नागरी सुविधा', 'नागरी सुविधा'),
    kind: 'district_plan',
    scope: 'maharashtra',
    department: T('Rural Development Department, under the District Annual Plan', 'ग्रामविकास विभाग, जिल्हा वार्षिक योजनेअंतर्गत', 'ग्राम विकास विभाग, जिला वार्षिक योजना के अंतर्गत'),
    area: ['rural'],
    works: ['market_shed', 'street_light', 'garden_park', 'library_study', 'internal_road', 'drainage'],
    about: T(
      'A district plan grant for Gram Panchayats with a population above 5,000, so that big villages get town-like amenities in a planned way: market place development, public lighting, gardens and parks, study centres (abhyasika), village roads and underground drains for waste water.',
      '5,000 पेक्षा जास्त लोकसंख्येच्या ग्रामपंचायतींसाठी जिल्हा वार्षिक योजनेतून मिळणारे अनुदान. मोठ्या गावांचा नियोजनबद्ध विकास करून नागरी सुविधा देणे हा उद्देश आहे: बाजारपेठ विकास, सार्वजनिक दिवाबत्ती, बागबगीचे व उद्याने, अभ्यास केंद्र (अभ्यासिका), गावांतर्गत रस्ते आणि सांडपाण्यासाठी भूमिगत गटारे.',
      '5,000 से अधिक आबादी वाली ग्राम पंचायतों के लिए जिला वार्षिक योजना से मिलने वाला अनुदान. बड़े गाँवों का नियोजित विकास कर शहर जैसी नागरिक सुविधाएँ देना इसका उद्देश्य है: बाज़ार विकास, सार्वजनिक प्रकाश व्यवस्था, बाग-बगीचे और उद्यान, अध्ययन केंद्र (अभ्यासिका), गाँव की सड़कें और गंदे पानी के लिए भूमिगत नालियाँ.',
    ),
    notFor: T(
      'Only for Gram Panchayats with a population above 5,000. The site must belong to the Gram Panchayat. The same work must not be sanctioned under any other scheme. The Gram Panchayat must undertake to maintain the asset.',
      'फक्त 5,000 पेक्षा जास्त लोकसंख्येच्या ग्रामपंचायतींसाठी. जागा ग्रामपंचायतीच्या मालकीची असावी. तेच काम इतर योजनेतून मंजूर नसावे. देखभाल-दुरुस्तीचे हमीपत्र ग्रामपंचायतीने द्यावे लागते.',
      'केवल 5,000 से अधिक आबादी वाली ग्राम पंचायतों के लिए. जगह ग्राम पंचायत की होनी चाहिए. वही काम किसी अन्य योजना से मंज़ूर नहीं होना चाहिए. रखरखाव का वचन पत्र ग्राम पंचायत को देना होता है.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Gram Panchayat prepares the plan of works and takes the approval of the Gram Sabha. The Block Development Officer forwards it to the Zilla Parishad. The District Planning Committee fixes the order of priority among eligible Gram Panchayats.',
      'ग्रामपंचायत कामांचा आराखडा तयार करून ग्रामसभेची मान्यता घेते. गटविकास अधिकारी तो जिल्हा परिषदेकडे पाठवितात. पात्र ग्रामपंचायतींचा प्राधान्यक्रम जिल्हा नियोजन समिती ठरविते.',
      'ग्राम पंचायत कामों की योजना बनाकर ग्राम सभा की मंज़ूरी लेती है. खंड विकास अधिकारी उसे जिला परिषद को भेजते हैं. पात्र ग्राम पंचायतों का प्राथमिकता क्रम जिला नियोजन समिति तय करती है.',
    ),
    sanctionedBy: T(
      'Chief Executive Officer, Zilla Parishad approves the Gram Panchayat\'s proposal. Technical sanction is given by the competent engineer.',
      'मुख्य कार्यकारी अधिकारी, जिल्हा परिषद ग्रामपंचायतीच्या प्रस्तावास मान्यता देतात. तांत्रिक मान्यता सक्षम अभियंता देतात.',
      'मुख्य कार्यकारी अधिकारी, जिला परिषद ग्राम पंचायत के प्रस्ताव को मंज़ूरी देते हैं. तकनीकी स्वीकृति सक्षम अभियंता देते हैं.',
    ),
    steps: [
      T(
        'Check that the Gram Panchayat\'s population is above 5,000.',
        'ग्रामपंचायतीची लोकसंख्या 5,000 पेक्षा जास्त असल्याची खात्री करावी.',
        'जाँच लें कि ग्राम पंचायत की आबादी 5,000 से अधिक है.',
      ),
      T(
        'The Gram Panchayat prepares the plan of works and the Gram Sabha approves it.',
        'ग्रामपंचायत कामांचा आराखडा तयार करते व ग्रामसभा त्यास मान्यता देते.',
        'ग्राम पंचायत कामों की योजना बनाती है और ग्राम सभा उसे मंज़ूरी देती है.',
      ),
      T(
        'The proposal with estimate, plan and land papers goes through the Block Development Officer to the Zilla Parishad (Panchayat Department).',
        'अंदाजपत्रक, आराखडा व जागेच्या कागदपत्रांसह प्रस्ताव गटविकास अधिकाऱ्यांमार्फत जिल्हा परिषदेकडे (पंचायत विभाग) जातो.',
        'प्राक्कलन, नक्शा और ज़मीन के कागज़ों के साथ प्रस्ताव खंड विकास अधिकारी के माध्यम से जिला परिषद (पंचायत विभाग) को जाता है.',
      ),
      T(
        'After approval by the Chief Executive Officer and release of the grant from the district plan, the work is done and then maintained by the Gram Panchayat.',
        'मुख्य कार्यकारी अधिकाऱ्यांची मान्यता व जिल्हा वार्षिक योजनेतून अनुदान मिळाल्यावर काम केले जाते. पुढील देखभाल ग्रामपंचायत करते.',
        'मुख्य कार्यकारी अधिकारी की मंज़ूरी और जिला वार्षिक योजना से अनुदान मिलने पर काम किया जाता है. आगे रखरखाव ग्राम पंचायत करती है.',
      ),
    ],
    papers: [
      T('Plan of works and Gram Sabha resolution', 'कामांचा आराखडा व ग्रामसभेचा ठराव', 'कामों की योजना और ग्राम सभा का प्रस्ताव'),
      T('Estimate and plan with technical sanction, and a site map', 'तांत्रिक मान्यतेसह अंदाजपत्रक व आराखडा, आणि स्थळदर्शक नकाशा', 'तकनीकी स्वीकृति सहित प्राक्कलन और नक्शा, तथा स्थल नक्शा'),
      T('7/12 extract or Form 8 of the site', 'जागेचा 7/12 उतारा किंवा नमुना 8', 'जगह का 7/12 उतारा या नमूना 8'),
      T('Undertaking of the Gram Panchayat to maintain the asset', 'देखभाल-दुरुस्तीबाबत ग्रामपंचायतीचे हमीपत्र', 'रखरखाव के बारे में ग्राम पंचायत का वचन पत्र'),
      T('Certificate that the work is not sanctioned under any other scheme', 'काम इतर योजनेतून मंजूर नसल्याचे प्रमाणपत्र', 'काम किसी अन्य योजना से मंज़ूर न होने का प्रमाणपत्र'),
      T('Recommendation of the Block Development Officer', 'गटविकास अधिकाऱ्यांची शिफारस', 'खंड विकास अधिकारी की सिफारिश'),
    ],
    sourceUrl: 'https://www.zpsatara.gov.in/?p=6809',
    sourceNote: 'Village Panchayat Department page of Zilla Parishad Satara (grant to large Gram Panchayats for civic facilities, Government Resolution dated 16.9.2010, population above 5,000). Works (6 items: market, public lighting, gardens and parks, study centre, village roads, underground drains), approval by the CEO and papers cross-checked with the Gram Panchayat Department page of Zilla Parishad Thane, which gives the GR date as 26 September 2010. The scheme is also listed under District Annual Plan GRs on plan.maharashtra.gov.in.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'finance_commission_16_rural',
    name: T(
      '16th Central Finance Commission grants to rural local bodies (2026-27 to 2030-31)',
      '16 वा केंद्रीय वित्त आयोग: ग्रामीण स्थानिक स्वराज्य संस्थांना अनुदान (2026-27 ते 2030-31)',
      '16वाँ केंद्रीय वित्त आयोग: ग्रामीण स्थानीय निकायों को अनुदान (2026-27 से 2030-31)',
    ),
    short: T('Finance Commission fund', 'वित्त आयोग निधी', 'वित्त आयोग निधि'),
    kind: 'local_body_fund',
    scope: 'central',
    department: T(
      'Ministry of Finance, Government of India. In Maharashtra: Rural Development Department.',
      'वित्त मंत्रालय, भारत सरकार. महाराष्ट्रात: ग्रामविकास विभाग.',
      'वित्त मंत्रालय, भारत सरकार. महाराष्ट्र में: ग्राम विकास विभाग.',
    ),
    area: ['rural'],
    works: [
      'drinking_water', 'water_tank', 'borewell_handpump', 'water_purifier', 'drainage', 'public_toilet', 'solid_waste',
      'internal_road', 'bridge_culvert', 'street_light', 'solar_project', 'library_study', 'market_shed', 'anganwadi', 'school_facilities',
    ],
    about: T(
      'The 15th Finance Commission period ended on 31 March 2026. From 2026-27 the 16th Finance Commission grants apply. In Maharashtra 80% goes to Gram Panchayats, 10% to Panchayat Samitis and 10% to Zilla Parishads. Half of the basic grant is tied to sanitation and solid waste management and to water management. The other half is untied and can be used for local needs under the 29 subjects given to Panchayats in the Constitution.',
      '15 व्या वित्त आयोगाचा कालावधी 31 मार्च 2026 रोजी संपला. 2026-27 पासून 16 व्या वित्त आयोगाचे अनुदान लागू आहे. महाराष्ट्रात 80% निधी ग्रामपंचायतींना, 10% पंचायत समित्यांना व 10% जिल्हा परिषदांना मिळतो. मूलभूत अनुदानाचा अर्धा भाग बंधित असून तो स्वच्छता व घनकचरा व्यवस्थापन आणि पाणी व्यवस्थापन यासाठीच वापरता येतो. उरलेला अर्धा भाग अबंधित असून तो संविधानाने पंचायतींकडे दिलेल्या 29 विषयांतील स्थानिक गरजांसाठी वापरता येतो.',
      '15वें वित्त आयोग की अवधि 31 मार्च 2026 को समाप्त हुई. 2026-27 से 16वें वित्त आयोग का अनुदान लागू है. महाराष्ट्र में 80% निधि ग्राम पंचायतों को, 10% पंचायत समितियों को और 10% जिला परिषदों को मिलती है. मूल अनुदान का आधा हिस्सा बंधित है और केवल स्वच्छता व ठोस कचरा प्रबंधन तथा जल प्रबंधन के लिए खर्च हो सकता है. बाकी आधा अबंधित है और संविधान में पंचायतों को दिए गए 29 विषयों की स्थानीय ज़रूरतों पर खर्च हो सकता है.',
    ),
    notFor: T(
      'Untied money cannot be used for salaries or other establishment costs. Not more than 20% of the untied grant can be spent on building and repairing roads (tar, concrete, paver block, murum or earthen). No work can be taken without a Gram Sabha resolution (or a resolution of the Panchayat Samiti or Zilla Parishad for their share). A body that has not spent at least 50% of the last year\'s grant does not get the second instalment. From 2028-29 a body that still has more than 10% of its 15th Finance Commission money unspent will not get 16th Finance Commission money.',
      'अबंधित निधी वेतन किंवा इतर आस्थापना खर्चासाठी वापरता येत नाही. अबंधित निधीच्या 20% पेक्षा जास्त रक्कम रस्त्यांच्या बांधकाम व दुरुस्तीवर (डांबरी, काँक्रीट, पेव्हर ब्लॉक, मुरूम किंवा मातीचे रस्ते) खर्च करता येत नाही. ग्रामसभेच्या ठरावाशिवाय (पंचायत समिती व जिल्हा परिषदेच्या हिश्शासाठी त्यांच्या ठरावाशिवाय) काम घेता येत नाही. मागील वर्षाच्या अनुदानापैकी किमान 50% खर्च न केलेल्या संस्थेला दुसरा हप्ता मिळत नाही. 15 व्या वित्त आयोगाचा 10% पेक्षा जास्त निधी अखर्चित असलेल्या संस्थेला 2028-29 पासून 16 व्या वित्त आयोगाचा निधी मिळणार नाही.',
      'अबंधित निधि वेतन या अन्य स्थापना खर्च के लिए इस्तेमाल नहीं हो सकती. अबंधित निधि का 20% से अधिक हिस्सा सड़कों के निर्माण और मरम्मत (डामर, कंक्रीट, पेवर ब्लॉक, मुरूम या कच्ची सड़क) पर खर्च नहीं हो सकता. ग्राम सभा के प्रस्ताव के बिना (पंचायत समिति और जिला परिषद के हिस्से के लिए उनके प्रस्ताव के बिना) काम नहीं लिया जा सकता. जिस संस्था ने पिछले वर्ष के अनुदान का कम से कम 50% खर्च नहीं किया, उसे दूसरी किस्त नहीं मिलती. जिस संस्था के पास 15वें वित्त आयोग की 10% से अधिक निधि बिना खर्च पड़ी है, उसे 2028-29 से 16वें वित्त आयोग की निधि नहीं मिलेगी.',
    ),
    ownFundOf: ['sarpanch', 'gram_panchayat_member', 'panchayat_samiti', 'zilla_parishad'],
    whoRecommends: T(
      'Gram Panchayat members and villagers propose works in the Gram Sabha for the Gram Panchayat Development Plan (GPDP). Panchayat Samiti and Zilla Parishad members propose works for the block plan (BPDP) and the district plan (DPDP) of their own bodies.',
      'ग्रामपंचायत सदस्य व ग्रामस्थ ग्रामपंचायत विकास आराखड्यासाठी (GPDP) ग्रामसभेत कामे सुचवितात. पंचायत समिती व जिल्हा परिषद सदस्य आपापल्या संस्थेच्या तालुका आराखड्यासाठी (BPDP) व जिल्हा आराखड्यासाठी (DPDP) कामे सुचवितात.',
      'ग्राम पंचायत सदस्य और ग्रामीण ग्राम पंचायत विकास योजना (GPDP) के लिए ग्राम सभा में काम सुझाते हैं. पंचायत समिति और जिला परिषद सदस्य अपनी-अपनी संस्था की खंड योजना (BPDP) और जिला योजना (DPDP) के लिए काम सुझाते हैं.',
    ),
    sanctionedBy: T(
      'The Gram Sabha approves the Gram Panchayat\'s works by resolution. The Panchayat Samiti and the Zilla Parishad approve works from their shares by their own resolutions. Technical sanction is by the competent engineer.',
      'ग्रामपंचायतीच्या कामांना ग्रामसभा ठरावाद्वारे मान्यता देते. पंचायत समिती व जिल्हा परिषद आपल्या हिश्शातील कामांना स्वतःच्या ठरावाद्वारे मान्यता देतात. तांत्रिक मान्यता सक्षम अभियंता देतात.',
      'ग्राम पंचायत के कामों को ग्राम सभा प्रस्ताव से मंज़ूरी देती है. पंचायत समिति और जिला परिषद अपने हिस्से के कामों को अपने प्रस्ताव से मंज़ूरी देती हैं. तकनीकी स्वीकृति सक्षम अभियंता देते हैं.',
    ),
    limit: T(
      'Maharashtra\'s rural local bodies are to get ₹ 32,817 crore in 5 years (basic grant ₹ 26,254 crore, performance grant ₹ 6,563 crore). For 2026-27 the amount is ₹ 4,216 crore, all of it basic grant. Each Gram Panchayat\'s share is fixed on its population (Census 2011).',
      'महाराष्ट्रातील ग्रामीण स्थानिक स्वराज्य संस्थांना 5 वर्षांत ₹ 32,817 कोटी मिळणार आहेत (मूलभूत अनुदान ₹ 26,254 कोटी, कामगिरी अनुदान ₹ 6,563 कोटी). 2026-27 साठी ₹ 4,216 कोटी, ही सर्व रक्कम मूलभूत अनुदानाची आहे. प्रत्येक ग्रामपंचायतीचा हिस्सा तिच्या लोकसंख्येनुसार (जनगणना 2011) ठरतो.',
      'महाराष्ट्र के ग्रामीण स्थानीय निकायों को 5 वर्षों में ₹ 32,817 करोड़ मिलने हैं (मूल अनुदान ₹ 26,254 करोड़, प्रदर्शन अनुदान ₹ 6,563 करोड़). 2026-27 के लिए ₹ 4,216 करोड़, यह पूरी रकम मूल अनुदान की है. हर ग्राम पंचायत का हिस्सा उसकी आबादी (जनगणना 2011) के अनुसार तय होता है.',
    ),
    steps: [
      T(
        'Propose the work in the Gram Sabha when the yearly development plan (GPDP) is prepared. Say whether it is a tied work (water, sanitation, waste) or an untied work.',
        'वार्षिक विकास आराखडा (GPDP) तयार होताना ग्रामसभेत काम सुचवावे. काम बंधित (पाणी, स्वच्छता, कचरा) आहे की अबंधित, ते स्पष्ट करावे.',
        'वार्षिक विकास योजना (GPDP) बनते समय ग्राम सभा में काम सुझाएँ. बताएँ कि काम बंधित (पानी, स्वच्छता, कचरा) है या अबंधित.',
      ),
      T(
        'The Gram Sabha passes a resolution for the work. The plan is uploaded on the e-GramSwaraj portal.',
        'ग्रामसभा कामाचा ठराव करते. आराखडा ई-ग्रामस्वराज पोर्टलवर अपलोड केला जातो.',
        'ग्राम सभा काम का प्रस्ताव पारित करती है. योजना ई-ग्रामस्वराज पोर्टल पर अपलोड की जाती है.',
      ),
      T(
        'The estimate is prepared and technical sanction is taken from the competent engineer.',
        'अंदाजपत्रक तयार करून सक्षम अभियंत्यांची तांत्रिक मान्यता घेतली जाते.',
        'प्राक्कलन बनाकर सक्षम अभियंता की तकनीकी स्वीकृति ली जाती है.',
      ),
      T(
        'The work is done as per the rules. Every payment is made online through e-GramSwaraj and PFMS, and the expenditure is uploaded there.',
        'नियमानुसार काम केले जाते. प्रत्येक देयक ई-ग्रामस्वराज व PFMS मार्फत ऑनलाइन दिले जाते आणि खर्चाचा तपशील तेथे अपलोड केला जातो.',
        'नियम के अनुसार काम किया जाता है. हर भुगतान ई-ग्रामस्वराज और PFMS से ऑनलाइन होता है और खर्च का ब्योरा वहीं अपलोड किया जाता है.',
      ),
      T(
        'Keep the accounts and audit up to date and raise the Gram Panchayat\'s own tax collection. The performance grant from later years depends on growth in own income.',
        'लेखे व लेखापरीक्षण अद्ययावत ठेवावे आणि ग्रामपंचायतीची करवसुली वाढवावी. पुढील वर्षांचे कामगिरी अनुदान स्वउत्पन्नातील वाढीवर अवलंबून आहे.',
        'लेखा और लेखा परीक्षा अद्यतन रखें और ग्राम पंचायत की कर वसूली बढ़ाएँ. आगे के वर्षों का प्रदर्शन अनुदान अपनी आय की वृद्धि पर निर्भर है.',
      ),
    ],
    papers: [
      T('Gram Sabha resolution naming the work', 'कामाचा उल्लेख असलेला ग्रामसभेचा ठराव', 'काम का उल्लेख करने वाला ग्राम सभा का प्रस्ताव'),
      T('Entry of the work in the approved plan (GPDP) on e-GramSwaraj', 'ई-ग्रामस्वराजवरील मंजूर आराखड्यात (GPDP) कामाची नोंद', 'ई-ग्रामस्वराज पर मंज़ूर योजना (GPDP) में काम की प्रविष्टि'),
      T('Estimate and plan with technical sanction', 'तांत्रिक मान्यतेसह अंदाजपत्रक व आराखडा', 'तकनीकी स्वीकृति सहित प्राक्कलन और नक्शा'),
      T('Proof that the site belongs to the Gram Panchayat or the Government', 'जागा ग्रामपंचायतीची किंवा शासनाची असल्याचा पुरावा', 'जगह ग्राम पंचायत या सरकार की होने का प्रमाण'),
    ],
    sourceUrl: 'https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/Marathi/202606151435248020.pdf',
    sourceNote: 'Rural Development Department GR No. सोविआ-2026/प्र.क्र.92/वित्त-4 dated 15 June 2026 on distribution of 16th Finance Commission grants to rural local bodies (opened on gr.maharashtra.gov.in). Central rules: Explanatory Memorandum on action taken on the 16th Finance Commission report (Ministry of Finance, 1 February 2026, indiabudget.gov.in/doc/16fc.pdf), paras 10 to 17.',
    checkedOn: '2026-12-04',
  },
];
