// Own funds of rural local bodies: Gram Panchayat village fund, and Zilla Parishad / Panchayat Samiti own income (cess fund).
// Every figure here was read on the document named in sourceNote on the checkedOn date.
import { T, type FundScheme } from '../types';

export const CORE_OWN_FUNDS: FundScheme[] = [
  {
    id: 'gram_nidhi_own_fund',
    name: T('Gram Panchayat own fund (village fund)', 'ग्रामनिधी (ग्रामपंचायतीचे स्वउत्पन्न)', 'ग्राम निधि (ग्राम पंचायत की अपनी आय)'),
    short: T('Gram Nidhi', 'ग्रामनिधी', 'ग्राम निधि'),
    kind: 'local_body_fund',
    scope: 'maharashtra',
    department: T('Gram Panchayat (Rural Development Department)', 'ग्रामपंचायत (ग्रामविकास विभाग)', 'ग्राम पंचायत (ग्राम विकास विभाग)'),
    area: ['rural'],
    works: [
      'internal_road', 'drainage', 'street_light', 'drinking_water', 'public_toilet', 'solid_waste', 'gp_office',
      'sc_vasti_amenities', 'divyang_senior',
    ],
    about: T(
      'The Gram Panchayat\'s own money: house tax, water charges and other taxes and fees it collects, and its share of taxes collected by the State. The Gram Panchayat decides its use in its budget and yearly development plan. Fixed shares of this income must be spent on particular groups every year.',
      'ग्रामपंचायतीचा स्वतःचा निधी: घरपट्टी, पाणीपट्टी व इतर कर आणि शुल्क, तसेच राज्य शासन वसूल करीत असलेल्या करांतील हिस्सा. त्याचा वापर ग्रामपंचायत आपल्या अर्थसंकल्पात व वार्षिक विकास आराखड्यात ठरविते. या उत्पन्नातील ठराविक हिस्सा दरवर्षी विशिष्ट घटकांसाठी खर्च करणे बंधनकारक आहे.',
      'ग्राम पंचायत का अपना पैसा: गृह कर, जल शुल्क और अन्य कर व शुल्क, तथा राज्य सरकार द्वारा वसूले गए करों में हिस्सा. इसका उपयोग ग्राम पंचायत अपने बजट और वार्षिक विकास योजना में तय करती है. इस आय का तय हिस्सा हर साल विशेष वर्गों पर खर्च करना अनिवार्य है.',
    ),
    notFor: T(
      'The compulsory shares kept for particular groups cannot be moved to other works. Guidance for Gram Panchayats gives them as 15% for the welfare of backward classes, 10% for women and child welfare and 5% for persons with disability. Confirm the current shares with the Gram Sevak or the Panchayat Samiti before planning.',
      'विशिष्ट घटकांसाठी राखीव बंधनकारक हिस्सा इतर कामांकडे वळविता येत नाही. ग्रामपंचायतींसाठीच्या मार्गदर्शनात हा हिस्सा मागासवर्गीयांच्या कल्याणासाठी 15%, महिला व बालकल्याणासाठी 10% आणि दिव्यांग कल्याणासाठी 5% असा दिला आहे. नियोजनापूर्वी सध्याचा हिस्सा ग्रामसेवक किंवा पंचायत समितीकडून तपासून घ्यावा.',
      'विशेष वर्गों के लिए रखा गया अनिवार्य हिस्सा दूसरे कामों में नहीं लगाया जा सकता. ग्राम पंचायतों के मार्गदर्शन में यह हिस्सा पिछड़े वर्गों के कल्याण के लिए 15%, महिला और बाल कल्याण के लिए 10% और दिव्यांग कल्याण के लिए 5% बताया गया है. योजना बनाने से पहले वर्तमान हिस्सा ग्राम सेवक या पंचायत समिति से जाँच लें.',
    ),
    ownFundOf: ['sarpanch', 'gram_panchayat_member'],
    whoRecommends: T(
      'The Sarpanch and Gram Panchayat members propose the work in the Gram Panchayat meeting. Villagers can ask for it in the Gram Sabha.',
      'सरपंच व ग्रामपंचायत सदस्य ग्रामपंचायतीच्या सभेत काम सुचवितात. ग्रामस्थ ग्रामसभेत मागणी करू शकतात.',
      'सरपंच और ग्राम पंचायत सदस्य ग्राम पंचायत की बैठक में काम सुझाते हैं. ग्रामीण ग्राम सभा में माँग कर सकते हैं.',
    ),
    sanctionedBy: T(
      'The Gram Panchayat, by resolution and within its budget. The yearly plan is approved by the Gram Sabha. Technical sanction for a construction work is taken from the engineer of the Panchayat Samiti or Zilla Parishad.',
      'ग्रामपंचायत ठरावाद्वारे, अर्थसंकल्पातील तरतुदीच्या मर्यादेत मान्यता देते. वार्षिक आराखड्यास ग्रामसभा मान्यता देते. बांधकामासाठी तांत्रिक मान्यता पंचायत समिती किंवा जिल्हा परिषदेच्या अभियंत्यांकडून घेतली जाते.',
      'ग्राम पंचायत प्रस्ताव से, बजट प्रावधान की सीमा में मंज़ूरी देती है. वार्षिक योजना को ग्राम सभा मंज़ूरी देती है. निर्माण कार्य की तकनीकी स्वीकृति पंचायत समिति या जिला परिषद के अभियंता से ली जाती है.',
    ),
    limit: T(
      'Every year from own income, as given in guidance for Gram Panchayats: 15% for backward classes, 10% for women and child welfare, 5% for persons with disability. Confirm with the Gram Sevak.',
      'ग्रामपंचायतींसाठीच्या मार्गदर्शनानुसार दरवर्षी स्वउत्पन्नातून: मागासवर्गीयांसाठी 15%, महिला व बालकल्याणासाठी 10%, दिव्यांगांसाठी 5%. ग्रामसेवकांकडून खात्री करावी.',
      'ग्राम पंचायतों के मार्गदर्शन के अनुसार हर साल अपनी आय से: पिछड़े वर्गों के लिए 15%, महिला और बाल कल्याण के लिए 10%, दिव्यांगों के लिए 5%. ग्राम सेवक से पुष्टि कर लें.',
    ),
    steps: [
      T(
        'Put the work in the Gram Panchayat\'s yearly development plan and budget, with a Gram Sabha resolution.',
        'ग्रामसभेच्या ठरावासह काम ग्रामपंचायतीच्या वार्षिक विकास आराखड्यात व अर्थसंकल्पात घ्यावे.',
        'ग्राम सभा के प्रस्ताव के साथ काम को ग्राम पंचायत की वार्षिक विकास योजना और बजट में लें.',
      ),
      T(
        'Pass a resolution in the Gram Panchayat meeting for the work and its cost.',
        'ग्रामपंचायतीच्या सभेत काम व खर्चास मंजुरीचा ठराव करावा.',
        'ग्राम पंचायत की बैठक में काम और खर्च की मंज़ूरी का प्रस्ताव पारित करें.',
      ),
      T(
        'Get the estimate made and take technical sanction.',
        'अंदाजपत्रक तयार करून तांत्रिक मान्यता घ्यावी.',
        'प्राक्कलन बनवाकर तकनीकी स्वीकृति लें.',
      ),
      T(
        'Do the work by the purchase and tender rules that apply to Gram Panchayats, and record it in the Gram Panchayat registers.',
        'ग्रामपंचायतींना लागू खरेदी व निविदा नियमांनुसार काम करावे आणि ग्रामपंचायतीच्या नोंदवह्यांत नोंद घ्यावी.',
        'ग्राम पंचायतों पर लागू खरीद और निविदा नियमों के अनुसार काम करें और ग्राम पंचायत के रजिस्टरों में दर्ज करें.',
      ),
    ],
    papers: [
      T('Gram Panchayat resolution (and Gram Sabha resolution for the plan)', 'ग्रामपंचायतीचा ठराव (आराखड्यासाठी ग्रामसभेचा ठराव)', 'ग्राम पंचायत का प्रस्ताव (योजना के लिए ग्राम सभा का प्रस्ताव)'),
      T('Budget provision for the work', 'कामासाठी अर्थसंकल्पीय तरतूद', 'काम के लिए बजट प्रावधान'),
      T('Estimate with technical sanction', 'तांत्रिक मान्यतेसह अंदाजपत्रक', 'तकनीकी स्वीकृति सहित प्राक्कलन'),
      T('For the compulsory shares: list of beneficiaries approved by the Gram Panchayat', 'बंधनकारक हिश्शासाठी: ग्रामपंचायतीने मंजूर केलेली लाभार्थी यादी', 'अनिवार्य हिस्से के लिए: ग्राम पंचायत द्वारा मंज़ूर लाभार्थी सूची'),
    ],
    sourceUrl: 'https://www.yashada.org/yashada_2019/pdfs/GPDP_BPDP_DPDP_1.pdf',
    sourceNote: 'Rural Development Department GR No. जीपीडीपी-2015/प्र.क्र.38/पंरा-6 dated 4 November 2015 (Gram Panchayat development plan: own income and village fund as plan resources, Gram Sabha approval), copy on yashada.org. 5% for persons with disability: Rural Development Department GR No. जिपउ 2018/प्र.क्र.54/वित्त-3 dated 25 June 2018. The 15% and 10% shares were read on two independent guidance pages that cite the Government orders, not on the orders themselves; the checker could not find them on an official page, so the entry asks users to confirm.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'zp_ps_own_fund_cess',
    name: T(
      'Zilla Parishad and Panchayat Samiti own fund (cess fund)',
      'जिल्हा परिषद स्वनिधी (सेस फंड) व पंचायत समिती सेस निधी',
      'जिला परिषद स्वनिधि (सेस फंड) और पंचायत समिति सेस निधि',
    ),
    short: T('ZP cess fund', 'जि.प. सेस फंड', 'जि.प. सेस फंड'),
    kind: 'local_body_fund',
    scope: 'maharashtra',
    department: T('Zilla Parishad / Panchayat Samiti (Rural Development Department)', 'जिल्हा परिषद / पंचायत समिती (ग्रामविकास विभाग)', 'जिला परिषद / पंचायत समिति (ग्राम विकास विभाग)'),
    area: ['rural'],
    works: [
      'community_hall', 'street_light', 'school_building', 'health_centre', 'anganwadi', 'veterinary', 'bandhara', 'farm_road',
      'drinking_water', 'sc_vasti_amenities', 'divyang_senior',
    ],
    about: T(
      'The Zilla Parishad\'s own income, such as local cess, its share of stamp duty and interest on deposits. The Zilla Parishad spends it through its own yearly budget. Budgets of Zilla Parishads show works such as community halls, street lights in villages, repair of schools, health centres and anganwadis, veterinary dispensaries, Kolhapur type bandharas and panand road repair. What is taken differs from district to district.',
      'जिल्हा परिषदेचे स्वतःचे उत्पन्न, उदा. स्थानिक उपकर (सेस), मुद्रांक शुल्कातील हिस्सा व ठेवींवरील व्याज. जिल्हा परिषद ते आपल्या वार्षिक अर्थसंकल्पातून खर्च करते. जिल्हा परिषदांच्या अर्थसंकल्पात सामाजिक सभागृह, गावांतर्गत पथदिवे, शाळा, आरोग्य केंद्र व अंगणवाडी दुरुस्ती, पशुवैद्यकीय दवाखाने, कोल्हापुरी बंधारे, पाणंद रस्ते दुरुस्ती अशी कामे दिसतात. कोणती कामे घ्यायची ते जिल्ह्यानुसार बदलते.',
      'जिला परिषद की अपनी आय, जैसे स्थानीय उपकर (सेस), स्टांप शुल्क में हिस्सा और जमा पर ब्याज. जिला परिषद इसे अपने वार्षिक बजट से खर्च करती है. जिला परिषदों के बजट में सामुदायिक भवन, गाँव की स्ट्रीट लाइट, स्कूल, स्वास्थ्य केंद्र और आंगनवाड़ी की मरम्मत, पशु चिकित्सालय, कोल्हापुरी बंधारे, पाणंद रास्तों की मरम्मत जैसे काम दिखते हैं. कौन से काम लिए जाएँ यह जिले के अनुसार बदलता है.',
    ),
    notFor: T(
      'Shares of own income are kept apart in the budget and cannot be used for other works: 20% for welfare of Scheduled Castes, Scheduled Tribes and other weaker sections, 10% for women and child welfare, 5% for persons with disability and 20% for water supply and sanitation.',
      'स्वउत्पन्नातील हिस्से अर्थसंकल्पात स्वतंत्र राखून ठेवले जातात व इतर कामांसाठी वापरता येत नाहीत: अनुसूचित जाती, अनुसूचित जमाती व इतर दुर्बल घटकांच्या कल्याणासाठी 20%, महिला व बालकल्याणासाठी 10%, दिव्यांग कल्याणासाठी 5% आणि पाणीपुरवठा व स्वच्छतेसाठी 20%.',
      'अपनी आय के हिस्से बजट में अलग रखे जाते हैं और दूसरे कामों में नहीं लग सकते: अनुसूचित जाति, अनुसूचित जनजाति और अन्य कमज़ोर वर्गों के कल्याण के लिए 20%, महिला और बाल कल्याण के लिए 10%, दिव्यांग कल्याण के लिए 5% और जलापूर्ति व स्वच्छता के लिए 20%.',
    ),
    ownFundOf: ['zilla_parishad', 'panchayat_samiti'],
    whoRecommends: T(
      'A Zilla Parishad member suggests the work for own constituency (gat) to the subject committee or the head of the department concerned. A Panchayat Samiti member does the same for the Panchayat Samiti\'s cess fund.',
      'जिल्हा परिषद सदस्य आपल्या गटातील काम संबंधित विषय समितीकडे किंवा खातेप्रमुखांकडे सुचवितात. पंचायत समिती सदस्य पंचायत समितीच्या सेस निधीसाठी तसेच करतात.',
      'जिला परिषद सदस्य अपने गट का काम संबंधित विषय समिति या विभाग प्रमुख को सुझाते हैं. पंचायत समिति सदस्य पंचायत समिति की सेस निधि के लिए ऐसा ही करते हैं.',
    ),
    sanctionedBy: T(
      'The Zilla Parishad (general body and subject committees) within its budget, with administrative approval by the committee or officer who holds the power under the Zilla Parishad rules.',
      'जिल्हा परिषद (सर्वसाधारण सभा व विषय समित्या) अर्थसंकल्पातील तरतुदीच्या मर्यादेत. प्रशासकीय मान्यता जिल्हा परिषद नियमांनुसार अधिकार असलेली समिती किंवा अधिकारी देतात.',
      'जिला परिषद (आम सभा और विषय समितियाँ) बजट प्रावधान की सीमा में. प्रशासनिक स्वीकृति जिला परिषद नियमों के अनुसार अधिकार रखने वाली समिति या अधिकारी देते हैं.',
    ),
    steps: [
      T(
        'Before the budget is made, give the demand for the work in writing to the subject committee chairperson or the department head.',
        'अर्थसंकल्प तयार होण्यापूर्वी कामाची लेखी मागणी विषय समिती सभापती किंवा खातेप्रमुखांकडे द्यावी.',
        'बजट बनने से पहले काम की लिखित माँग विषय समिति के सभापति या विभाग प्रमुख को दें.',
      ),
      T(
        'See that a provision for that kind of work is made in the Zilla Parishad budget.',
        'जिल्हा परिषद अर्थसंकल्पात त्या प्रकारच्या कामासाठी तरतूद होईल हे पाहावे.',
        'देखें कि जिला परिषद के बजट में उस तरह के काम के लिए प्रावधान हो.',
      ),
      T(
        'The department prepares the estimate. Technical sanction and administrative approval are given.',
        'संबंधित विभाग अंदाजपत्रक तयार करतो. तांत्रिक मान्यता व प्रशासकीय मान्यता दिली जाते.',
        'संबंधित विभाग प्राक्कलन बनाता है. तकनीकी स्वीकृति और प्रशासनिक स्वीकृति दी जाती है.',
      ),
      T(
        'Tender, work order and completion follow the Zilla Parishad rules.',
        'निविदा, कार्यारंभ आदेश व काम पूर्ण करणे जिल्हा परिषदेच्या नियमांनुसार होते.',
        'निविदा, कार्यादेश और काम पूरा करना जिला परिषद के नियमों के अनुसार होता है.',
      ),
    ],
    papers: [
      T('Letter of the member suggesting the work', 'काम सुचविणारे सदस्यांचे पत्र', 'काम सुझाने वाला सदस्य का पत्र'),
      T('Gram Panchayat resolution and land paper of the site', 'ग्रामपंचायतीचा ठराव व जागेचा उतारा', 'ग्राम पंचायत का प्रस्ताव और जगह का उतारा'),
      T('Estimate and plan with technical sanction', 'तांत्रिक मान्यतेसह अंदाजपत्रक व आराखडा', 'तकनीकी स्वीकृति सहित प्राक्कलन और नक्शा'),
    ],
    sourceUrl: 'https://cdnbbsr.s3waas.gov.in/s3de7092ba6df4276921d27a3704c57998/uploads/2025/04/20250423489415774.pdf',
    sourceNote: 'Budget of Zilla Parishad Dharashiv for 2025-26 (own income heads, the 20% / 10% / 5% / 20% heads and the works paid from own income). 10% of Zilla Parishad cess income for women and child welfare: Women and Child Welfare page of Zilla Parishad Sangli. A Panchayat Samiti cess budget for 2025-26 in Thane district shows the same 20% / 10% / 5% heads. The steps describe usual Zilla Parishad practice. Amounts and works differ in every Zilla Parishad.',
    checkedOn: '2026-12-04',
  },
];
