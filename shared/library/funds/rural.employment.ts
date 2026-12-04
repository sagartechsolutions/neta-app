// Rural employment guarantee works and the Maharashtra farm / panand road scheme.
// Every fact here was read on the source named in sourceNote on 2026-12-04.
import { T, type FundScheme } from '../types';

export const RURAL_EMPLOYMENT: FundScheme[] = [
  {
    id: 'vb_g_ram_g',
    name: T(
      'Viksit Bharat - Guarantee for Rozgar and Ajeevika Mission (Gramin) Act, 2025 (VB-G RAM G): rural employment guarantee works',
      'विकसित भारत - गॅरंटी फॉर रोजगार अँड आजीविका मिशन (ग्रामीण) अधिनियम, 2025 (व्हीबी-जी राम जी): ग्रामीण रोजगार हमीची कामे',
      'विकसित भारत - गारंटी फॉर रोजगार एंड आजीविका मिशन (ग्रामीण) अधिनियम, 2025 (वीबी-जी राम जी): ग्रामीण रोजगार गारंटी के कार्य',
    ),
    short: T('VB-G RAM G (earlier MGNREGA)', 'व्हीबी-जी राम जी (पूर्वीची मनरेगा / रोहयो)', 'वीबी-जी राम जी (पहले मनरेगा)'),
    kind: 'central_scheme',
    scope: 'central',
    department: T(
      'Ministry of Rural Development, Government of India (in the State, through the employment guarantee machinery: Collector, Block Development Officer, Gram Panchayat)',
      'ग्रामीण विकास मंत्रालय, भारत सरकार (राज्यात रोजगार हमी यंत्रणेमार्फत: जिल्हाधिकारी, गट विकास अधिकारी, ग्रामपंचायत)',
      'ग्रामीण विकास मंत्रालय, भारत सरकार (राज्य में रोजगार गारंटी तंत्र के माध्यम से: जिलाधिकारी, खंड विकास अधिकारी, ग्राम पंचायत)',
    ),
    area: ['rural'],
    works: [
      'approach_road', 'bridge_culvert', 'bandhara', 'irrigation_canal', 'tree_plantation', 'gp_office', 'anganwadi',
      'school_building', 'library_study', 'crematorium', 'public_toilet', 'solid_waste', 'street_light',
      'market_shed', 'godown_agri', 'fire_disaster',
    ],
    about: T(
      'This central law replaced MGNREGA from 1 July 2026. A rural household whose adults ask for unskilled manual work is guaranteed 125 days of paid work in a financial year. Village works are taken up in four groups: water security, core rural infrastructure, livelihood infrastructure and works for extreme weather.',
      'हा केंद्रीय कायदा 1 जुलै 2026 पासून मनरेगाच्या जागी लागू झाला आहे. अकुशल अंगमेहनतीचे काम मागणाऱ्या ग्रामीण कुटुंबाला एका आर्थिक वर्षात 125 दिवस मजुरीच्या कामाची हमी आहे. गावातील कामे चार गटांत घेतली जातात: जलसुरक्षा, मूलभूत ग्रामीण पायाभूत सुविधा, उपजीविकेशी संबंधित सुविधा आणि अतिवृष्टी, पूर यांसारख्या आपत्तींसाठीची कामे.',
      'यह केंद्रीय कानून 1 जुलाई 2026 से मनरेगा की जगह लागू हुआ है। अकुशल शारीरिक काम माँगने वाले ग्रामीण परिवार को एक वित्तीय वर्ष में 125 दिन मजदूरी के काम की गारंटी है। गाँव के काम चार समूहों में लिए जाते हैं: जल सुरक्षा, मूल ग्रामीण बुनियादी ढाँचा, आजीविका से जुड़ा ढाँचा और बाढ़ जैसी आपदाओं से जुड़े काम।',
    ),
    notFor: T(
      'Contractors cannot be used on works paid for under this Act. As far as practicable the work is done by manual labour, not by machines that replace labour. Material cost cannot go above 40% at the district level. No work is taken up during the 60 days in a year that the State notifies for the sowing and harvest season.',
      'या कायद्याखाली खर्च होणाऱ्या कामांवर कंत्राटदार लावता येत नाही. शक्य तेथे काम मजुरांकडूनच करावे लागते, मजुरांची जागा घेणारी यंत्रे वापरता येत नाहीत. जिल्हा स्तरावर साहित्याचा खर्च 40% पेक्षा जास्त असू शकत नाही. पेरणी व कापणीच्या हंगामासाठी राज्य शासन वर्षातून जाहीर करते त्या एकूण 60 दिवसांच्या काळात कामे घेतली जात नाहीत.',
      'इस कानून के पैसे से होने वाले कामों पर ठेकेदार नहीं लगाया जा सकता। जहाँ तक संभव हो काम मजदूरों से ही कराना होता है, मजदूरों की जगह लेने वाली मशीनें नहीं चलतीं। जिला स्तर पर सामग्री का खर्च 40% से अधिक नहीं हो सकता। बुवाई और कटाई के मौसम के लिए राज्य साल में जो कुल 60 दिन घोषित करता है, उनमें काम नहीं लिए जाते।',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Gram Panchayat, after taking the suggestions of the Gram Sabha and Ward Sabha, puts the work in its Viksit Gram Panchayat Plan. The Gram Sabha approves the plan.',
      'ग्रामसभा व वॉर्ड सभेच्या सूचना घेऊन ग्रामपंचायत हे काम आपल्या "विकसित ग्रामपंचायत आराखड्यात" घेते. आराखड्याला ग्रामसभा मंजुरी देते.',
      'ग्राम सभा और वार्ड सभा के सुझाव लेकर ग्राम पंचायत यह काम अपनी "विकसित ग्राम पंचायत योजना" में लेती है। योजना को ग्राम सभा मंजूरी देती है।',
    ),
    sanctionedBy: T(
      'The competent authority named in the State scheme under the Act gives administrative and technical sanction. The District Programme Coordinator (the Collector or an officer of that rank) puts the district plan together and watches over the work.',
      'कायद्याखालील राज्य योजनेत ठरवलेला सक्षम प्राधिकारी प्रशासकीय व तांत्रिक मान्यता देतो. जिल्हा कार्यक्रम समन्वयक (जिल्हाधिकारी किंवा त्या दर्जाचा अधिकारी) जिल्ह्याचा आराखडा एकत्र करतात आणि कामांवर देखरेख ठेवतात.',
      'कानून के तहत राज्य योजना में तय सक्षम प्राधिकारी प्रशासकीय और तकनीकी स्वीकृति देता है। जिला कार्यक्रम समन्वयक (जिलाधिकारी या उसी दर्जे का अधिकारी) जिले की योजना को जोड़ते हैं और कामों की निगरानी करते हैं।',
    ),
    limit: T(
      '125 days of wage work for a rural household in a financial year. Centre and State share the cost 60:40. At least 50% of the works, by cost, are to be done through Gram Panchayats.',
      'एका ग्रामीण कुटुंबाला एका आर्थिक वर्षात 125 दिवस मजुरीचे काम. खर्चात केंद्र व राज्याचा वाटा 60:40. खर्चाच्या हिशेबाने किमान 50% कामे ग्रामपंचायतींमार्फत करायची आहेत.',
      'एक ग्रामीण परिवार को एक वित्तीय वर्ष में 125 दिन मजदूरी का काम। खर्च में केंद्र और राज्य का हिस्सा 60:40। लागत के हिसाब से कम से कम 50% काम ग्राम पंचायतों के माध्यम से कराने हैं।',
    ),
    steps: [
      T(
        'Raise the work in the Gram Sabha or Ward Sabha and get it written into the Viksit Gram Panchayat Plan.',
        'काम ग्रामसभेत किंवा वॉर्ड सभेत मांडा आणि ते विकसित ग्रामपंचायत आराखड्यात नोंदवून घ्या.',
        'काम ग्राम सभा या वार्ड सभा में रखें और उसे विकसित ग्राम पंचायत योजना में दर्ज कराएँ।',
      ),
      T(
        'The Gram Sabha approves the plan. It then goes to the Programme Officer at the block (an officer not below Block Development Officer) and to the district.',
        'ग्रामसभा आराखड्याला मंजुरी देते. त्यानंतर तो तालुका स्तरावरील कार्यक्रम अधिकाऱ्याकडे (गट विकास अधिकाऱ्यापेक्षा कमी दर्जाचा नसलेला अधिकारी) व जिल्ह्याकडे जातो.',
        'ग्राम सभा योजना को मंजूरी देती है। फिर वह खंड स्तर के कार्यक्रम अधिकारी (खंड विकास अधिकारी से कम दर्जे का नहीं) और जिले के पास जाती है।',
      ),
      T(
        'Get the estimate prepared and follow up with the Programme Officer and the District Programme Coordinator for sanction.',
        'कामाचे अंदाजपत्रक तयार करून घ्या आणि मान्यतेसाठी कार्यक्रम अधिकारी व जिल्हा कार्यक्रम समन्वयक यांच्याकडे पाठपुरावा करा.',
        'काम का प्राक्कलन बनवाएँ और स्वीकृति के लिए कार्यक्रम अधिकारी और जिला कार्यक्रम समन्वयक से फॉलो-अप करें।',
      ),
      T(
        'The work is done by registered workers of the village, through the Gram Panchayat or the agency named for it. No contractor.',
        'काम गावातील नोंदणीकृत मजुरांकडून, ग्रामपंचायत किंवा नेमलेल्या यंत्रणेमार्फत होते. कंत्राटदार नाही.',
        'काम गाँव के पंजीकृत मजदूरों से, ग्राम पंचायत या नामित एजेंसी के माध्यम से होता है। ठेकेदार नहीं।',
      ),
      T(
        'Wages go straight to the worker\'s bank or post office account, every week, and in any case within a fortnight after the work is done.',
        'मजुरी थेट मजुराच्या बँक किंवा पोस्ट खात्यात जमा होते, दर आठवड्याला, आणि कोणत्याही परिस्थितीत काम झाल्यापासून पंधरा दिवसांत.',
        'मजदूरी सीधे मजदूर के बैंक या डाकघर खाते में जाती है, हर सप्ताह, और किसी भी हाल में काम होने के पंद्रह दिन के भीतर।',
      ),
    ],
    papers: [
      T('Gram Sabha resolution that takes the work into the Viksit Gram Panchayat Plan', 'काम विकसित ग्रामपंचायत आराखड्यात घेतल्याचा ग्रामसभेचा ठराव', 'काम को विकसित ग्राम पंचायत योजना में लेने का ग्राम सभा का प्रस्ताव'),
      T('Details of the site and proof that the land is public or made available for the work', 'कामाच्या जागेचा तपशील आणि जागा सार्वजनिक असल्याचा किंवा कामासाठी उपलब्ध करून दिल्याचा पुरावा', 'कार्य स्थल का विवरण और जमीन सार्वजनिक होने या काम के लिए उपलब्ध कराए जाने का प्रमाण'),
      T('Estimate and plan of the work', 'कामाचे अंदाजपत्रक व आराखडा', 'काम का प्राक्कलन और नक्शा'),
      T('Job cards of the workers who ask for work (old e-KYC verified job cards stay valid until the new Gramin Rozgar Guarantee Cards are issued)', 'काम मागणाऱ्या मजुरांची जॉब कार्डे (नवीन "ग्रामीण रोजगार गॅरंटी कार्ड" मिळेपर्यंत ई-केवायसी झालेली जुनी जॉब कार्डे चालतात)', 'काम माँगने वाले मजदूरों के जॉब कार्ड (नए "ग्रामीण रोजगार गारंटी कार्ड" मिलने तक ई-केवाईसी वाले पुराने जॉब कार्ड मान्य हैं)'),
    ],
    sourceUrl: 'https://www.indiacode.nic.in/bitstream/123456789/22478/1/a2025-36.pdf',
    sourceNote: 'VB-G RAM G Act, 2025 (Act 36 of 2025) on India Code, in force from 1 July 2026 (notified on 11 May 2026); Ministry of Rural Development explainer of 11 May 2026 and press release of 30 June 2026 on PIB',
    checkedOn: '2026-12-04',
  },
  {
    id: 'baliraja_shet_panand_raste',
    name: T(
      'Mukhyamantri Baliraja Shet / Panand Raste Yojana (farm and panand roads)',
      'मुख्यमंत्री बळीराजा शेत/पाणंद रस्ते योजना',
      'मुख्यमंत्री बळीराजा शेत / पाणंद रास्ते योजना (खेत और पाणंद रास्ते)',
    ),
    short: T('Baliraja panand road scheme', 'बळीराजा पाणंद रस्ते योजना', 'बळीराजा पाणंद रास्ते योजना'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T('Revenue and Forest Department (Revenue)', 'महसूल व वन विभाग (महसूल)', 'राजस्व एवं वन विभाग (राजस्व)'),
    area: ['rural'],
    works: ['farm_road'],
    about: T(
      'State scheme for all-weather farm and panand roads. The Cabinet approved it on 7 December 2025 and the Revenue and Forest Department issued the Government Resolution on 14 December 2025. The roads are built fully with machines. Trees are to be planted on both sides of the road. The older farm road scheme (popularly called Matoshri Gram Samruddhi Shet / Panand Raste Yojana) was tied to employment guarantee labour.',
      'शेतापर्यंत बारमाही रस्ता देण्यासाठीची राज्य योजना. मंत्रिमंडळाने 7 डिसेंबर 2025 रोजी मान्यता दिली आणि महसूल व वन विभागाने 14 डिसेंबर 2025 रोजी शासन निर्णय काढला. हे रस्ते पूर्णपणे यंत्रसामुग्रीचा वापर करून बांधले जातात. रस्त्याच्या दोन्ही बाजूंना वृक्ष लागवड करायची आहे. यापूर्वीची शेत रस्ते योजना (मातोश्री ग्रामसमृद्धी शेत/पाणंद रस्ते योजना या नावाने ओळखली जाणारी) रोजगार हमीच्या मजुरांवर अवलंबून होती.',
      'खेत तक बारहमासी रास्ता देने की राज्य योजना। मंत्रिमंडल ने 7 दिसंबर 2025 को मंजूरी दी और राजस्व एवं वन विभाग ने 14 दिसंबर 2025 को शासन निर्णय जारी किया। ये रास्ते पूरी तरह मशीनों से बनाए जाते हैं। रास्ते के दोनों ओर पेड़ लगाने हैं। इससे पहले की खेत रास्ता योजना (मातोश्री ग्रामसमृद्धि शेत/पाणंद रास्ते योजना के नाम से जानी जाने वाली) रोजगार गारंटी के मजदूरों पर निर्भर थी।',
    ),
    notFor: T(
      'Land for the road is not bought under this scheme. A farmer who gives land does so by choice and cannot take it back later.',
      'या योजनेत रस्त्यासाठी जमीन विकत घेतली जात नाही. शेतकरी जमीन स्वेच्छेने देतो आणि ती नंतर परत मागता येत नाही.',
      'इस योजना में रास्ते के लिए जमीन खरीदी नहीं जाती। किसान जमीन अपनी इच्छा से देता है और बाद में वापस नहीं ले सकता।',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Assembly constituency level committee takes up the roads. The Sub-Divisional Officer is its member secretary. The Revenue Minister names a co-chairperson, and five progressive farmers approved by the Collector are members. The district level committee is chaired by the Guardian Minister.',
      'रस्ते विधानसभा क्षेत्रस्तरीय समितीमार्फत घेतले जातात. उपविभागीय अधिकारी या समितीचे सदस्य सचिव असतात. मंत्री (महसूल) सह-अध्यक्ष नेमतात आणि जिल्हाधिकाऱ्यांनी मान्य केलेले पाच प्रगतिशील शेतकरी सदस्य असतात. जिल्हास्तरीय समितीचे अध्यक्ष पालकमंत्री असतात.',
      'रास्ते विधानसभा क्षेत्र स्तरीय समिति के माध्यम से लिए जाते हैं। उपविभागीय अधिकारी इस समिति के सदस्य सचिव होते हैं। मंत्री (राजस्व) सह-अध्यक्ष नामित करते हैं और जिलाधिकारी द्वारा मंजूर पाँच प्रगतिशील किसान सदस्य होते हैं। जिला स्तरीय समिति के अध्यक्ष पालक मंत्री होते हैं।',
    ),
    sanctionedBy: T(
      'The Assembly constituency level committee and the district level committee, as laid down in the Government Resolution of 14 December 2025 and its later corrections. Ask the Sub-Divisional Officer for the procedure in force. The engineers of the agency that builds the road give technical sanction.',
      '14 डिसेंबर 2025 चा शासन निर्णय व त्यानंतरच्या शुद्धीपत्रकांनुसार विधानसभा क्षेत्रस्तरीय समिती व जिल्हास्तरीय समिती. सध्या लागू असलेली कार्यपद्धती उपविभागीय अधिकाऱ्यांकडून समजून घ्या. तांत्रिक मान्यता काम करणाऱ्या यंत्रणेचे अभियंते देतात.',
      '14 दिसंबर 2025 के शासन निर्णय और उसके बाद के शुद्धिपत्रों के अनुसार विधानसभा क्षेत्र स्तरीय समिति और जिला स्तरीय समिति। अभी लागू प्रक्रिया उपविभागीय अधिकारी से समझ लें। तकनीकी स्वीकृति काम करने वाली एजेंसी के अभियंता देते हैं।',
    ),
    steps: [
      T(
        'Farmers and the Gram Panchayat give a written demand for the farm or panand road to the Tahsildar and the Sub-Divisional Officer, who is member secretary of the constituency committee.',
        'शेतकरी व ग्रामपंचायत यांनी शेत किंवा पाणंद रस्त्याची लेखी मागणी तहसीलदार व उपविभागीय अधिकारी (विधानसभा क्षेत्रस्तरीय समितीचे सदस्य सचिव) यांच्याकडे द्यावी.',
        'किसान और ग्राम पंचायत खेत या पाणंद रास्ते की लिखित माँग तहसीलदार और उपविभागीय अधिकारी (विधानसभा क्षेत्र स्तरीय समिति के सदस्य सचिव) को दें।',
      ),
      T(
        'The revenue office checks the road on the village map. Survey and measurement fees and police bandobast charges for these roads are waived.',
        'महसूल कार्यालय गाव नकाशावरून रस्त्याची पडताळणी करते. या रस्त्यांसाठी मोजणी शुल्क व पोलीस बंदोबस्ताचा खर्च माफ आहे.',
        'राजस्व कार्यालय गाँव के नक्शे से रास्ते की जाँच करता है। इन रास्तों के लिए नाप-जोख शुल्क और पुलिस बंदोबस्त का खर्च माफ है।',
      ),
      T(
        'The executing agency prepares the estimate and gets technical sanction.',
        'काम करणारी यंत्रणा अंदाजपत्रक तयार करून तांत्रिक मान्यता घेते.',
        'काम करने वाली एजेंसी प्राक्कलन बनाकर तकनीकी स्वीकृति लेती है।',
      ),
      T(
        'Works are grouped into packages and given to contractors. The road is built with machines. No royalty is charged on the soil, murum and stone used.',
        'कामांचे गट (पॅकेज) करून ती कंत्राटदारांना दिली जातात. रस्ता यंत्रांनी बांधला जातो. वापरलेल्या माती, मुरूम व दगडावर स्वामित्वधन (रॉयल्टी) लागत नाही.',
        'कामों के पैकेज बनाकर वे ठेकेदारों को दिए जाते हैं। रास्ता मशीनों से बनता है। इस्तेमाल हुई मिट्टी, मुरूम और पत्थर पर रॉयल्टी नहीं लगती।',
      ),
      T(
        'Money comes from the separate State budget head opened for this scheme and from CSR funds kept in a bank account in the name of the Sub-Divisional Officer as member secretary.',
        'निधी या योजनेसाठी उघडलेल्या स्वतंत्र लेखाशीर्षातून आणि सदस्य सचिव म्हणून उपविभागीय अधिकाऱ्यांच्या नावे असलेल्या बँक खात्यातील सीएसआर निधीतून मिळतो.',
        'पैसा इस योजना के लिए खोले गए अलग लेखाशीर्ष से और सदस्य सचिव के रूप में उपविभागीय अधिकारी के नाम वाले बैंक खाते के सीएसआर निधि से आता है।',
      ),
    ],
    papers: [
      T('Written demand of the farmers who use the road, with the Gram Panchayat resolution', 'रस्ता वापरणाऱ्या शेतकऱ्यांची लेखी मागणी व ग्रामपंचायतीचा ठराव', 'रास्ता इस्तेमाल करने वाले किसानों की लिखित माँग और ग्राम पंचायत का प्रस्ताव'),
      T('Village map showing the road, and 7/12 extracts of the fields along it', 'रस्ता दाखवणारा गाव नकाशा आणि रस्त्यालगतच्या शेतांचे 7/12 उतारे', 'रास्ता दिखाने वाला गाँव का नक्शा और रास्ते से लगे खेतों के 7/12 उतारे'),
      T('Where a farmer gives land: his or her written consent, in the form the revenue office asks for', 'शेतकरी जमीन देत असल्यास: महसूल कार्यालय सांगेल त्या नमुन्यात त्याची लेखी संमती', 'किसान जमीन दे रहा हो तो: राजस्व कार्यालय के बताए प्रारूप में उसकी लिखित सहमति'),
    ],
    sourceUrl: 'https://cdnbbsr.s3waas.gov.in/s3c30fb4dc55d801fc7473840b5b161dfa/uploads/2026/01/20260113259007509.pdf',
    sourceNote: 'Revenue and Forest Department GR dated 7 January 2026 (committees for the scheme, cites the main GR of 14 December 2025), on the Chhatrapati Sambhajinagar Divisional Commissioner site; GR dated 23 February 2026 (budget head and CSR account); news reports of the Cabinet decision of 7 December 2025 and of the correction of 18 February 2026',
    checkedOn: '2026-12-04',
  },
];
