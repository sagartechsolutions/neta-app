// Schemes for tribal localities and for tandas / VJNT settlements. Each entry was checked against the official page named in sourceNote.
import { T, type FundScheme } from '../types';

export const SECTOR_TRIBAL_TANDA: FundScheme[] = [
  {
    id: 'thakkar_bappa_adivasi_vasti',
    name: T(
      'Thakkar Bappa Tribal Locality Improvement Programme',
      'ठक्कर बाप्पा आदिवासी वस्ती सुधारणा कार्यक्रम',
      'ठक्कर बाप्पा आदिवासी बस्ती सुधार कार्यक्रम',
    ),
    short: T('Thakkar Bappa scheme', 'ठक्कर बाप्पा योजना', 'ठक्कर बाप्पा योजना'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T('Tribal Development Department', 'आदिवासी विकास विभाग', 'आदिवासी विकास विभाग'),
    area: ['rural'],
    community: ['st'],
    works: ['tribal_amenities', 'internal_road', 'approach_road', 'drainage', 'water_tank', 'borewell_handpump', 'electric_supply', 'street_light', 'community_hall', 'library_study', 'public_toilet', 'crematorium', 'lake_river', 'pilgrimage', 'gp_office'],
    about: T(
      'Scheme of the Tribal Development Department for basic works in tribal villages, padas and localities. Works named by the department include cement roads and drains, link roads, public water tanks, bore wells and repair of old wells, electrification of the locality, street lights, community hall, library, public toilets, crematorium, river bank protection wall and ghat, pilgrimage place development and Gram Panchayat office.',
      'आदिवासी गावे, पाडे व वस्त्यांमध्ये मूलभूत कामांसाठी आदिवासी विकास विभागाची योजना. विभागाने नमूद केलेली कामे: सिमेंट रस्ते, सिमेंट गटारे, जोड रस्ते, सार्वजनिक पाण्याची टाकी, विंधन विहीर, जुन्या विहिरींची दुरुस्ती, वस्तीचे विद्युतीकरण, पथदिवे, समाज मंदिर, वाचनालय, सार्वजनिक शौचालय, स्मशानभूमी, नदीकाठची संरक्षक भिंत व घाट, तीर्थक्षेत्र विकास आणि ग्रामपंचायत कार्यालय.',
      'आदिवासी गाँव, पाड़ा और बस्तियों में मूलभूत कामों के लिए आदिवासी विकास विभाग की योजना. विभाग द्वारा बताए गए काम: सीमेंट सड़कें, सीमेंट नालियाँ, संपर्क सड़क, सार्वजनिक पानी की टंकी, बोरवेल, पुराने कुओं की मरम्मत, बस्ती का विद्युतीकरण, स्ट्रीट लाइट, समाज मंदिर, वाचनालय, सार्वजनिक शौचालय, श्मशान, नदी किनारे की सुरक्षा दीवार और घाट, तीर्थ स्थल विकास और ग्राम पंचायत कार्यालय.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Gram Panchayat proposes the work. The Project Office of the Integrated Tribal Development Project prepares the plan.',
      'ग्रामपंचायत कामाचा प्रस्ताव देते. एकात्मिक आदिवासी विकास प्रकल्प कार्यालय आराखडा तयार करते.',
      'ग्राम पंचायत काम का प्रस्ताव देती है. एकात्मिक आदिवासी विकास प्रकल्प कार्यालय आराखड़ा तैयार करता है.',
    ),
    sanctionedBy: T(
      'Tribal Development Department, through the Project Officer, Integrated Tribal Development Project. Estimates go for administrative approval as per the plan made by the Project Office.',
      'आदिवासी विकास विभाग, प्रकल्प अधिकारी, एकात्मिक आदिवासी विकास प्रकल्प यांच्यामार्फत. प्रकल्प कार्यालयाने केलेल्या आराखड्यानुसार अंदाजपत्रके प्रशासकीय मान्यतेसाठी सादर होतात.',
      'आदिवासी विकास विभाग, प्रकल्प अधिकारी, एकात्मिक आदिवासी विकास प्रकल्प के माध्यम से. प्रकल्प कार्यालय के आराखड़े के अनुसार प्राक्कलन प्रशासकीय मान्यता के लिए भेजे जाते हैं.',
    ),
    limit: T(
      'The money limit for a village, pada or locality is fixed by its tribal population (GR dated 3 February 2023). One or more works can be taken within that limit over 5 years. Ask the Project Office for the current slab.',
      'गाव, पाडा किंवा वस्तीची आर्थिक मर्यादा तेथील आदिवासी लोकसंख्येनुसार ठरते (शासन निर्णय दि. 3 फेब्रुवारी 2023). या मर्यादेत 5 वर्षांच्या कालावधीत एक किंवा अधिक कामे घेता येतात. सध्याची मर्यादा प्रकल्प कार्यालयात विचारा.',
      'गाँव, पाड़ा या बस्ती की आर्थिक सीमा वहाँ की आदिवासी जनसंख्या से तय होती है (शासन निर्णय दि. 3 फरवरी 2023). इस सीमा में 5 वर्ष की अवधि में एक या अधिक काम लिए जा सकते हैं. वर्तमान सीमा प्रकल्प कार्यालय से पूछें.',
    ),
    steps: [
      T(
        'Pass a Gram Panchayat resolution for the work. Localities that have no basic amenities get first preference.',
        'कामासाठी ग्रामपंचायतीचा ठराव करा. ज्या वस्तीत मूलभूत सुविधा नाहीत तिला प्राधान्य मिळते.',
        'काम के लिए ग्राम पंचायत का प्रस्ताव पारित करें. जिस बस्ती में मूलभूत सुविधाएँ नहीं हैं उसे प्राथमिकता मिलती है.',
      ),
      T(
        'Get the estimate prepared and note the tribal population of the village, pada or locality.',
        'कामाचे अंदाजपत्रक तयार करून घ्या. गाव, पाडा किंवा वस्तीची आदिवासी लोकसंख्या नमूद करा.',
        'काम का प्राक्कलन बनवाएँ. गाँव, पाड़ा या बस्ती की आदिवासी जनसंख्या दर्ज करें.',
      ),
      T(
        'Send the proposal to the Project Officer, Integrated Tribal Development Project of your area, usually through the Block Development Officer.',
        'प्रस्ताव आपल्या क्षेत्राच्या प्रकल्प अधिकारी, एकात्मिक आदिवासी विकास प्रकल्प यांच्याकडे पाठवा. तो सहसा गट विकास अधिकारी यांच्यामार्फत जातो.',
        'प्रस्ताव अपने क्षेत्र के प्रकल्प अधिकारी, एकात्मिक आदिवासी विकास प्रकल्प को भेजें. यह प्रायः खंड विकास अधिकारी के माध्यम से जाता है.',
      ),
      T(
        'The Project Office includes the work in its plan and the estimate goes for administrative approval. After approval the implementing agency carries out the work.',
        'प्रकल्प कार्यालय काम आराखड्यात घेते व अंदाजपत्रक प्रशासकीय मान्यतेसाठी सादर होते. मान्यतेनंतर अंमलबजावणी यंत्रणा काम करते.',
        'प्रकल्प कार्यालय काम को आराखड़े में लेता है और प्राक्कलन प्रशासकीय मान्यता के लिए जाता है. मान्यता के बाद कार्यान्वयन एजेंसी काम करती है.',
      ),
    ],
    papers: [
      T('Gram Panchayat resolution', 'ग्रामपंचायत ठराव', 'ग्राम पंचायत का प्रस्ताव'),
      T('Estimate and plan of the work', 'कामाचे अंदाजपत्रक व आराखडा', 'काम का प्राक्कलन और नक्शा'),
      T('Certificate of the tribal population of the village, pada or locality', 'गाव, पाडा किंवा वस्तीच्या आदिवासी लोकसंख्येचा दाखला', 'गाँव, पाड़ा या बस्ती की आदिवासी जनसंख्या का प्रमाणपत्र'),
      T('Proof of ownership of the site and photographs', 'जागेच्या मालकीचा पुरावा व छायाचित्रे', 'जगह के स्वामित्व का प्रमाण और फोटो'),
      T('Details of works taken earlier in the same locality under this scheme', 'या योजनेतून त्याच वस्तीत यापूर्वी घेतलेल्या कामांचा तपशील', 'इस योजना से उसी बस्ती में पहले लिए गए कामों का विवरण'),
    ],
    sourceUrl: 'https://chanda.nic.in/en/other-departments',
    sourceNote: 'Chandrapur district official site, Integrated Tribal Development Project section (works list, 5-year rule, Tribal Development Department GR dated 3 February 2023). Proposal route cross-checked on the Palghar Zilla Parishad scheme page. The population slabs were not on either page, so they are not given.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'vasantrao_naik_tanda_vasti',
    name: T(
      'Vasantrao Naik Tanda / Vasti Improvement Scheme',
      'वसंतराव नाईक तांडा वस्ती सुधार योजना',
      'वसंतराव नाईक तांडा बस्ती सुधार योजना',
    ),
    short: T('Tanda Vasti Sudhar', 'तांडा वस्ती सुधार योजना', 'तांडा बस्ती सुधार योजना'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T('Other Backward Bahujan Welfare Department', 'इतर मागास बहुजन कल्याण विभाग', 'अन्य पिछड़ा बहुजन कल्याण विभाग'),
    area: ['rural'],
    community: ['vjnt'],
    works: ['tanda_amenities', 'electric_supply', 'drinking_water', 'internal_road', 'drainage', 'public_toilet', 'community_hall', 'library_study', 'approach_road'],
    about: T(
      'State scheme for basic amenities in tandas and settlements of Vimukta Jati and Nomadic Tribes. Works allowed: electrification, drinking water, internal roads, drains, public toilets, Sant Ramrao Maharaj hall or samaj mandir, library, and where possible a road joining the tanda to the main road.',
      'विमुक्त जाती व भटक्या जमातींच्या तांडा व वस्त्यांमध्ये मूलभूत सुविधांसाठी राज्य योजना. अनुज्ञेय कामे: विद्युतीकरण, पिण्याचे पाणी, अंतर्गत रस्ते, गटारे, सार्वजनिक शौचालय, संत रामराव महाराज सभागृह किंवा समाज मंदिर, वाचनालय आणि शक्य तेथे तांड्याला मुख्य रस्त्याशी जोडणारा रस्ता.',
      'विमुक्त जाति और घुमंतू जनजातियों के तांडा और बस्तियों में मूलभूत सुविधाओं के लिए राज्य योजना. अनुमत काम: विद्युतीकरण, पेयजल, अंदरूनी सड़कें, नालियाँ, सार्वजनिक शौचालय, संत रामराव महाराज सभागृह या समाज मंदिर, वाचनालय और जहाँ संभव हो तांडा को मुख्य सड़क से जोड़ने वाली सड़क.',
    ),
    notFor: T(
      'A work that is not in the district five-year plan of the scheme is not taken up.',
      'योजनेच्या जिल्हास्तरीय पंचवार्षिक आराखड्यात नसलेले काम घेतले जात नाही.',
      'योजना के जिला स्तरीय पंचवार्षिक आराखड़े में न होने वाला काम नहीं लिया जाता.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Gram Panchayat sends the proposal. The district committee chaired by the District Collector selects the works.',
      'ग्रामपंचायत प्रस्ताव पाठवते. जिल्हाधिकारी यांच्या अध्यक्षतेखालील जिल्हास्तरीय समिती कामांची निवड करते.',
      'ग्राम पंचायत प्रस्ताव भेजती है. जिलाधिकारी की अध्यक्षता वाली जिला स्तरीय समिति कामों का चयन करती है.',
    ),
    sanctionedBy: T(
      'State Government (Other Backward Bahujan Welfare Department) gives administrative approval and funds to the works sent by the district committee, as funds are available.',
      'जिल्हास्तरीय समितीने पाठविलेल्या कामांना राज्य शासन (इतर मागास बहुजन कल्याण विभाग) निधीच्या उपलब्धतेनुसार प्रशासकीय मान्यता व निधी देते.',
      'जिला स्तरीय समिति द्वारा भेजे गए कामों को राज्य शासन (अन्य पिछड़ा बहुजन कल्याण विभाग) निधि की उपलब्धता के अनुसार प्रशासकीय मान्यता और निधि देता है.',
    ),
    limit: T(
      'Grant for one tanda or vasti by population: 51 to 100 people ₹ 15 lakh, 101 to 150 ₹ 20 lakh, 151 to 300 ₹ 25 lakh.',
      'तांडा किंवा वस्तीच्या लोकसंख्येनुसार अनुदान: 51 ते 100 लोकसंख्या ₹ 15 लाख, 101 ते 150 ₹ 20 लाख, 151 ते 300 ₹ 25 लाख.',
      'तांडा या बस्ती की जनसंख्या के अनुसार अनुदान: 51 से 100 जनसंख्या ₹ 15 लाख, 101 से 150 ₹ 20 लाख, 151 से 300 ₹ 25 लाख.',
    ),
    steps: [
      T(
        'Check with the Assistant Director, Other Backward Bahujan Welfare of the district that the tanda or vasti and the work are in the district five-year plan.',
        'तांडा किंवा वस्ती व काम जिल्ह्याच्या पंचवार्षिक आराखड्यात आहे का, हे जिल्ह्याच्या सहायक संचालक, इतर मागास बहुजन कल्याण यांच्याकडे तपासा.',
        'तांडा या बस्ती और काम जिले के पंचवार्षिक आराखड़े में है या नहीं, यह जिले के सहायक संचालक, अन्य पिछड़ा बहुजन कल्याण से जाँचें.',
      ),
      T(
        'Pass a Gram Panchayat resolution and get the estimate of the work prepared.',
        'ग्रामपंचायतीचा ठराव करा व कामाचे अंदाजपत्रक तयार करून घ्या.',
        'ग्राम पंचायत का प्रस्ताव पारित करें और काम का प्राक्कलन बनवाएँ.',
      ),
      T(
        'Send the proposal to the district office so that it is placed before the committee chaired by the District Collector.',
        'प्रस्ताव जिल्हा कार्यालयाकडे पाठवा, म्हणजे तो जिल्हाधिकारी यांच्या अध्यक्षतेखालील समितीसमोर ठेवला जाईल.',
        'प्रस्ताव जिला कार्यालय को भेजें, ताकि वह जिलाधिकारी की अध्यक्षता वाली समिति के सामने रखा जाए.',
      ),
      T(
        'The committee sends the selected works to the Government. Follow up for the administrative approval and release of funds.',
        'समिती निवडलेली कामे शासनाकडे पाठवते. प्रशासकीय मान्यता व निधी वितरणासाठी पाठपुरावा करा.',
        'समिति चुने गए काम शासन को भेजती है. प्रशासकीय मान्यता और निधि वितरण के लिए संपर्क बनाए रखें.',
      ),
    ],
    papers: [
      T('Gram Panchayat resolution', 'ग्रामपंचायत ठराव', 'ग्राम पंचायत का प्रस्ताव'),
      T('Certificate of the population of the tanda or vasti', 'तांडा किंवा वस्तीच्या लोकसंख्येचा दाखला', 'तांडा या बस्ती की जनसंख्या का प्रमाणपत्र'),
      T('Estimate and plan of the work', 'कामाचे अंदाजपत्रक व आराखडा', 'काम का प्राक्कलन और नक्शा'),
      T('Proof of ownership of the site and photographs', 'जागेच्या मालकीचा पुरावा व छायाचित्रे', 'जगह के स्वामित्व का प्रमाण और फोटो'),
    ],
    sourceUrl: 'https://obcbahujankalyan.maharashtra.gov.in/scheme/%E0%A4%B5%E0%A4%B8%E0%A4%82%E0%A4%A4%E0%A4%B0%E0%A4%BE%E0%A4%B5-%E0%A4%A8%E0%A4%BE%E0%A4%88%E0%A4%95-%E0%A4%A4%E0%A4%BE%E0%A4%82%E0%A4%A1%E0%A4%BE-%E0%A4%B5%E0%A4%B8%E0%A5%8D%E0%A4%A4%E0%A5%80/',
    sourceNote: 'Other Backward Bahujan Welfare Department scheme page (updated 13 August 2025). The ₹ 15 / 20 / 25 lakh slabs also match a February 2026 news report on the Bhandara district plan.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'sant_sevalal_tanda_samruddhi',
    name: T(
      'Sant Sevalal Maharaj Banjara / Labhana Tanda Samruddhi Yojana',
      'संत सेवालाल महाराज बंजारा / लभाणा तांडा समृद्धी योजना',
      'संत सेवालाल महाराज बंजारा / लभाणा तांडा समृद्धि योजना',
    ),
    short: T('Tanda Samruddhi Yojana', 'तांडा समृद्धी योजना', 'तांडा समृद्धि योजना'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T('Rural Development Department', 'ग्राम विकास विभाग', 'ग्राम विकास विभाग'),
    area: ['rural'],
    community: ['vjnt'],
    works: ['tanda_amenities'],
    about: T(
      'Scheme of the Rural Development Department for basic amenities in Banjara / Labhana tandas. The Government approves works tanda by tanda through district orders and releases the money to the Zilla Parishad in two parts (70 percent, then 30 percent).',
      'बंजारा / लभाणा तांड्यांमध्ये मूलभूत सुविधा देण्यासाठी ग्राम विकास विभागाची योजना. शासन जिल्हानिहाय आदेशाने तांडानिहाय कामे मंजूर करते व निधी जिल्हा परिषदेला दोन टप्प्यांत (70 टक्के, नंतर 30 टक्के) देते.',
      'बंजारा / लभाणा तांडों में मूलभूत सुविधाओं के लिए ग्राम विकास विभाग की योजना. शासन जिलेवार आदेश से तांडावार काम मंजूर करता है और निधि जिला परिषद को दो हिस्सों में (70 प्रतिशत, फिर 30 प्रतिशत) देता है.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Zilla Parishad sends the list of tandas and works with its demand to the Rural Development Department.',
      'जिल्हा परिषद तांडे व कामांची यादी मागणीसह ग्राम विकास विभागाकडे पाठवते.',
      'जिला परिषद तांडों और कामों की सूची माँग के साथ ग्राम विकास विभाग को भेजती है.',
    ),
    sanctionedBy: T(
      'State Government, Rural Development Department, by Government order. The Chief Executive Officer of the Zilla Parishad is the controlling officer for the funds.',
      'राज्य शासन, ग्राम विकास विभाग, शासन आदेशाद्वारे. निधीसाठी मुख्य कार्यकारी अधिकारी, जिल्हा परिषद हे नियंत्रक अधिकारी आहेत.',
      'राज्य शासन, ग्राम विकास विभाग, शासन आदेश द्वारा. निधि के लिए मुख्य कार्यकारी अधिकारी, जिला परिषद नियंत्रक अधिकारी हैं.',
    ),
    steps: [
      T(
        'Ask the Zilla Parishad (Panchayat department) whether your tanda is already in the approved list of the scheme.',
        'आपला तांडा योजनेच्या मंजूर यादीत आहे का, हे जिल्हा परिषदेच्या पंचायत विभागात विचारा.',
        'आपका तांडा योजना की मंजूर सूची में है या नहीं, यह जिला परिषद के पंचायत विभाग से पूछें.',
      ),
      T(
        'If it is not, give the Gram Panchayat resolution and the list of basic works needed in the tanda to the Zilla Parishad for the next proposal to the Government.',
        'नसल्यास, शासनाकडे जाणाऱ्या पुढील प्रस्तावासाठी ग्रामपंचायतीचा ठराव व तांड्यात आवश्यक मूलभूत कामांची यादी जिल्हा परिषदेकडे द्या.',
        'यदि नहीं है, तो शासन को जाने वाले अगले प्रस्ताव के लिए ग्राम पंचायत का प्रस्ताव और तांडा में ज़रूरी मूलभूत कामों की सूची जिला परिषद को दें.',
      ),
      T(
        'After the Government order approving the works, the Zilla Parishad gets the first 70 percent, carries out the works and then asks for the remaining 30 percent.',
        'कामांना मंजुरीचा शासन आदेश निघाल्यानंतर जिल्हा परिषदेला प्रथम 70 टक्के निधी मिळतो. कामे करून उर्वरित 30 टक्के निधीची मागणी केली जाते.',
        'कामों की मंजूरी का शासन आदेश निकलने के बाद जिला परिषद को पहले 70 प्रतिशत निधि मिलती है. काम करके शेष 30 प्रतिशत की माँग की जाती है.',
      ),
    ],
    papers: [
      T('Gram Panchayat resolution naming the tanda and the works', 'तांडा व कामांचा उल्लेख असलेला ग्रामपंचायत ठराव', 'तांडा और कामों का उल्लेख करने वाला ग्राम पंचायत का प्रस्ताव'),
      T('Estimate of each work', 'प्रत्येक कामाचे अंदाजपत्रक', 'हर काम का प्राक्कलन'),
      T('Proof of ownership of the site', 'जागेच्या मालकीचा पुरावा', 'जगह के स्वामित्व का प्रमाण'),
    ],
    sourceUrl: 'https://cdnbbsr.s3waas.gov.in/s38a7c30f86cf0485f10ab51b351d9e6ba/uploads/2026/01/202601111214401581.pdf',
    sourceNote: 'Rural Development Department GR No. Purak-2024/Pra.Kra.16/Astha-5 dated 5 January 2026 (fund release under head 2515 2753), which cites the scheme GR No. Tansuyo-2019/Pra.Kra.67/Astha-5 dated 23 February 2024. The scheme GR itself could not be opened, so the list of works and the per-tanda limit are not given here.',
    checkedOn: '2026-12-04',
  },
];
