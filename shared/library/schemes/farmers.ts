// Citizen schemes: Farmers. Each entry has a comment with the official source opened and the date it was checked.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

export const FARMERS: Scheme[] = [
  // Source: PIB background note, 20 Jun 2026 (Rs 6,000 a year in 3 instalments of Rs 2,000; 23rd instalment; eKYC needed)
  // https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/jun/doc2026620898101.pdf ; pmkisan.gov.in opened. Checked 2026-12-04.
  { id: 'pm_kisan', cat: 'farmers', scope: 'central', name: T('PM-KISAN income support', 'पीएम किसान सन्मान निधी', 'पीएम किसान सम्मान निधि'),
    who: T('Farmer families owning cultivable land get ₹ 6,000 a year in 3 instalments of ₹ 2,000, straight into the bank. eKYC and land records on the portal are needed. Income tax payers and government employees are not eligible.',
      'लागवडीयोग्य जमीन असलेल्या शेतकरी कुटुंबांना वर्षाला ₹ 6,000, तीन हप्त्यांत (प्रत्येकी ₹ 2,000) थेट बँक खात्यात. ई-केवायसी व पोर्टलवर जमिनीची नोंद आवश्यक. आयकर भरणारे व शासकीय कर्मचारी अपात्र.',
      'खेती योग्य भूमि वाले किसान परिवारों को साल में ₹ 6,000, तीन किश्तों (₹ 2,000 प्रत्येक) में सीधे बैंक खाते में. ई-केवाईसी व पोर्टल पर भूमि रिकॉर्ड जरूरी. आयकरदाता व सरकारी कर्मचारी अपात्र.'),
    docs: ['aadhaar', 'land', 'bank', 'mobile'], where: T('PM-KISAN portal or app, CSC centre, or Talathi / agriculture assistant', 'पीएम किसान पोर्टल किंवा ॲप, सीएससी केंद्र किंवा तलाठी / कृषी सहाय्यक', 'पीएम किसान पोर्टल या ऐप, CSC केंद्र या पटवारी / कृषि सहायक'), url: 'https://pmkisan.gov.in',
    keywords: ['pm kisan', 'pm kisan samman nidhi', 'kisan samman nidhi', 'पीएम किसान', 'किसान सन्मान निधी', 'किसान सम्मान निधि', '6000', '2000 hapta', 'हप्ता', 'किस्त', 'kisan yojana', 'shetkari paise', 'शेतकरी पैसे', 'pm kisan kyc', 'pmkisan'] },

  // Source: Vikaspedia (Govt of India portal) "yearly grant of Rs 6,000 to farmers"; Lokmat Times 18 Mar 2026 (8th instalment, PM-KISAN beneficiaries, Rs 6,000 state + Rs 6,000 centre).
  // Portal nsmny.mahait.org is linked from mahadbt.maharashtra.gov.in but did not open from here. Checked 2026-12-04.
  { id: 'namo_shetkari', cat: 'farmers', scope: 'maharashtra', name: T('Namo Shetkari Mahasanman Nidhi', 'नमो शेतकरी महासन्मान निधी योजना', 'नमो शेतकरी महासम्मान निधि योजना'),
    who: T('Farmers of Maharashtra who get PM-KISAN also get ₹ 6,000 a year from the State, in instalments. No separate form: keep PM-KISAN eKYC, land record and Aadhaar-linked bank account up to date.',
      'पीएम किसानचा लाभ घेणाऱ्या महाराष्ट्रातील शेतकऱ्यांना राज्य शासनाकडून वर्षाला आणखी ₹ 6,000, हप्त्यांमध्ये. वेगळा अर्ज नाही; पीएम किसानची ई-केवायसी, जमीन नोंद व आधार लिंक बँक खाते अद्ययावत ठेवा.',
      'पीएम किसान का लाभ पाने वाले महाराष्ट्र के किसानों को राज्य सरकार से साल में और ₹ 6,000, किश्तों में. अलग आवेदन नहीं; पीएम किसान की ई-केवाईसी, भूमि रिकॉर्ड व आधार से जुड़ा बैंक खाता अपडेट रखें.'),
    docs: ['aadhaar', 'land', 'bank', 'mobile'], where: T('Linked to PM-KISAN registration; for problems, Talathi or taluka agriculture office', 'पीएम किसान नोंदणीशी जोडलेली; अडचण असल्यास तलाठी किंवा तालुका कृषी कार्यालय', 'पीएम किसान पंजीकरण से जुड़ी; समस्या हो तो पटवारी या तालुका कृषि कार्यालय'),
    url: 'https://en.vikaspedia.in/viewcontent/schemesall/state-specific-schemes/welfare-schemes-of-maharashtra/namo-shetkari-maha-samman-nidhi-yojana',
    keywords: ['namo shetkari', 'namo kisan', 'नमो शेतकरी', 'नमो शेतकरी महासन्मान', 'महासन्मान निधी', 'namo shetkari yojana', 'namo shetkari hapta', 'राज्य किसान निधि', '12000', 'cm kisan', 'shetkari sanman', 'शेतकरी सन्मान'] },

  // Source: ThePrint (PTI) and Lokmat Times, 29 Apr 2025 (Rs 1 crop insurance replaced; farmer share 2% kharif, 1.5% rabi, 5% cash crops);
  // FPJ 23 Jul 2025 (AgriStack Farmer ID and e-Pik Pahani needed). pmfby.gov.in opened. Checked 2026-12-04.
  { id: 'pmfby', cat: 'farmers', scope: 'central', name: T('PM Fasal Bima (crop insurance)', 'प्रधानमंत्री पीक विमा योजना', 'प्रधानमंत्री फसल बीमा योजना'),
    who: T('Farmers growing notified crops, owners or tenants, loanee or not. Since 2025 the ₹ 1 crop insurance has ended in Maharashtra; the farmer pays a share (about 2% kharif, 1.5% rabi, 5% cash crops). Enrol before the season deadline. Report crop loss quickly.',
      'अधिसूचित पिके घेणारे शेतकरी, मालक किंवा कुळ, कर्जदार किंवा बिगर कर्जदार. 2025 पासून महाराष्ट्रात एक रुपयात पीक विमा बंद; शेतकऱ्याचा हिस्सा (खरीप सुमारे 2%, रब्बी 1.5%, नगदी पिके 5%). हंगामाच्या मुदतीपूर्वी नोंदणी करा. नुकसान झाल्यास लगेच कळवा.',
      'अधिसूचित फसलें उगाने वाले किसान, मालिक या बटाईदार, ऋणी या गैर-ऋणी. 2025 से महाराष्ट्र में एक रुपये वाला फसल बीमा बंद; किसान का हिस्सा (खरीफ लगभग 2%, रबी 1.5%, नकदी फसल 5%). मौसम की अंतिम तिथि से पहले पंजीकरण करें. नुकसान तुरंत बताएं.'),
    docs: ['aadhaar', 'land', 'farmer_id', 'e_peek', 'sowing', 'bank'], where: T('Bank, CSC centre or the crop insurance portal; ask the taluka agriculture office', 'बँक, सीएससी केंद्र किंवा पीक विमा पोर्टल; माहितीसाठी तालुका कृषी अधिकारी', 'बैंक, CSC केंद्र या फसल बीमा पोर्टल; जानकारी के लिए तालुका कृषि अधिकारी'), url: 'https://pmfby.gov.in',
    keywords: ['pik vima', 'पीक विमा', 'fasal bima', 'फसल बीमा', 'crop insurance', 'pmfby', 'pik vima yojana', 'ek rupaya pik vima', 'एक रुपयात पीक विमा', 'nuksan bharpai', 'नुकसान भरपाई', 'vima claim', 'विमा दावा', 'pik nuksan'] },

  // Source: PIB 28 May 2025, Cabinet continues Modified Interest Subvention Scheme for FY 2025-26 (KCC loans up to Rs 3 lakh at 7%, up to 3% extra on prompt repayment, so 4%)
  // https://pib.gov.in/PressReleasePage.aspx?PRID=2131988 . State: Navbharat Live 2 Jul 2026 and Deccan Herald (Dr Panjabrao Deshmukh scheme, crop loan up to Rs 3 lakh interest-free on timely repayment). Checked 2026-12-04.
  { id: 'crop_loan_interest', cat: 'farmers', scope: 'central', name: T('Kisan Credit Card crop loan with interest help', 'किसान क्रेडिट कार्ड पीक कर्ज व व्याज सवलत', 'किसान क्रेडिट कार्ड फसल ऋण व ब्याज छूट'),
    who: T('Farmers get short-term crop loans up to ₹ 3 lakh on a Kisan Credit Card at low interest. Repay by the due date to get extra relief (effective 4% under the central scheme). In Maharashtra, the Dr. Panjabrao Deshmukh interest scheme makes such a loan almost interest-free when repaid on time.',
      'किसान क्रेडिट कार्डवर ₹ 3 लाखांपर्यंत अल्पमुदत पीक कर्ज कमी व्याजदराने. मुदतीत परतफेड केल्यास अधिक सवलत (केंद्राच्या योजनेत प्रभावी व्याज 4%). महाराष्ट्रात डॉ. पंजाबराव देशमुख व्याज सवलत योजनेमुळे वेळेवर परतफेड केल्यास हे कर्ज जवळपास बिनव्याजी होते.',
      'किसान क्रेडिट कार्ड पर ₹ 3 लाख तक का अल्पकालीन फसल ऋण कम ब्याज पर. समय पर चुकाने पर अतिरिक्त छूट (केंद्र की योजना में प्रभावी ब्याज 4%). महाराष्ट्र में डॉ. पंजाबराव देशमुख ब्याज छूट योजना से समय पर चुकाने पर यह ऋण लगभग ब्याज मुक्त होता है.'),
    docs: ['aadhaar', 'land', 'farmer_id', 'bank', 'photo'], where: T('Village cooperative society (VKS), district central cooperative bank or any bank branch', 'विविध कार्यकारी सेवा सहकारी सोसायटी, जिल्हा मध्यवर्ती सहकारी बँक किंवा कोणतीही बँक शाखा', 'ग्राम सहकारी सेवा सोसायटी, जिला केंद्रीय सहकारी बैंक या कोई भी बैंक शाखा'), url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2131988',
    keywords: ['kcc', 'kisan credit card', 'किसान क्रेडिट कार्ड', 'pik karj', 'पीक कर्ज', 'fasal rin', 'फसल ऋण', 'crop loan', 'shunya vyaj', 'शून्य व्याज', 'बिनव्याजी कर्ज', 'vyaj savlat', 'व्याज सवलत', 'panjabrao deshmukh', 'पंजाबराव देशमुख', 'society karj', 'सोसायटी कर्ज'] },

  // Source: mahadbt.maharashtra.gov.in opened; farmer schemes listed: Per Drop More Crop (micro irrigation), Farm Mechanization, NFSM, Birsa Munda Krishi Kranti,
  // Dr. Babasaheb Ambedkar Krishi Swavalamban, NHM protected cultivation, RAD, Bhausaheb Phundkar Falbaug, State mechanization, CM Sustainable Agriculture Irrigation.
  // Farmer login page opened: AgriStack Farmer ID mandatory, FCFS selection, pre-sanction. Checked 2026-12-04.
  { id: 'mahadbt_farmer', cat: 'farmers', scope: 'maharashtra', name: T('MahaDBT farmer schemes (drip, sprinkler, machinery, orchards)', 'महाडीबीटी शेतकरी योजना (ठिबक, तुषार, यंत्रे, फळबाग)', 'महाडीबीटी किसान योजनाएं (ड्रिप, स्प्रिंकलर, मशीनरी, फलबाग)'),
    who: T('Farmers in Maharashtra apply once on MahaDBT for subsidy on drip and sprinkler irrigation, tractors and machinery, orchards, shade nets and similar items. An AgriStack Farmer ID is required. Selection follows the scheme rules (now mostly first come, first served); buy only after the pre-sanction.',
      'महाराष्ट्रातील शेतकरी महाडीबीटीवर एकाच अर्जात ठिबक व तुषार सिंचन, ट्रॅक्टर व यंत्रसामग्री, फळबाग, शेडनेट अशा बाबींसाठी अनुदान मागू शकतात. ॲग्रिस्टॅक शेतकरी ओळख क्रमांक (फार्मर आयडी) आवश्यक. निवड योजनेच्या नियमांनुसार (आता बहुतेक प्रथम अर्ज, प्रथम लाभ); पूर्वसंमती मिळाल्यावरच खरेदी करा.',
      'महाराष्ट्र के किसान महाडीबीटी पर एक ही आवेदन में ड्रिप व स्प्रिंकलर सिंचाई, ट्रैक्टर व मशीनरी, फलबाग, शेडनेट आदि पर अनुदान मांग सकते हैं. एग्रीस्टैक किसान आईडी (फार्मर आईडी) जरूरी. चयन योजना के नियमों से (अब ज़्यादातर पहले आओ, पहले पाओ); पूर्व-स्वीकृति मिलने के बाद ही खरीदें.'),
    docs: ['aadhaar', 'land', 'farmer_id', 'bank', 'caste'], where: T('MahaDBT farmer portal, CSC or Aaple Sarkar centre; taluka agriculture office for help', 'महाडीबीटी शेतकरी पोर्टल, सीएससी किंवा आपले सरकार केंद्र; मदतीसाठी तालुका कृषी कार्यालय', 'महाडीबीटी किसान पोर्टल, CSC या आपले सरकार केंद्र; मदद के लिए तालुका कृषि कार्यालय'), url: 'https://mahadbt.maharashtra.gov.in/Farmer/Login/Login',
    keywords: ['mahadbt', 'महाडीबीटी', 'mahadbt farmer', 'thibak', 'ठिबक', 'drip', 'ड्रिप', 'tushar', 'तुषार', 'sprinkler', 'tractor anudan', 'ट्रॅक्टर अनुदान', 'yantra', 'यंत्र', 'krishi yantrikikaran', 'कृषी यांत्रिकीकरण', 'falbag', 'फळबाग', 'phundkar', 'shednet', 'शेडनेट', 'krushi anudan', 'कृषी अनुदान', 'sinchan', 'सिंचन'] },

  // Source: Revenue and Forest Dept GR No. सीएलएस 2025/प्र.क्र.235 (भाग-16)/म-3, 30 Oct 2025 (help for crop loss from excess rain and floods, SDRF norms, paid by DBT, banks must not adjust it against loans)
  // https://cdnbbsr.s3waas.gov.in/s324e27b869b66e9e62724bd7725d5d9c1/uploads/2025/11/202511131990675551.pdf . Rates left out (they change by GR). Checked 2026-12-04.
  { id: 'crop_loss_relief', cat: 'farmers', scope: 'maharashtra', name: T('Relief for crop loss in natural calamities', 'नैसर्गिक आपत्तीत पीक नुकसान मदत', 'प्राकृतिक आपदा में फसल नुकसान सहायता'),
    who: T('When heavy rain, floods, hailstorm or similar calamities damage crops, the Government declares help per hectare (within a hectare limit) under disaster relief norms. It is paid straight into the bank account; banks must not cut it against loans.',
      'अतिवृष्टी, पूर, गारपीट अशा नैसर्गिक आपत्तीत पिकांचे नुकसान झाल्यास शासन आपत्ती निवारण निकषांनुसार हेक्टरी मदत (हेक्टर मर्यादेत) जाहीर करते. रक्कम थेट बँक खात्यात (डीबीटी); बँकांनी ती कर्ज खात्यात वळती करू नये.',
      'अतिवृष्टि, बाढ़, ओलावृष्टि जैसी आपदा में फसल नुकसान होने पर सरकार आपदा राहत मानदंडों के अनुसार प्रति हेक्टेयर सहायता (हेक्टेयर सीमा में) घोषित करती है. राशि सीधे बैंक खाते में; बैंक इसे ऋण खाते में नहीं काट सकते.'),
    docs: ['aadhaar', 'land', 'farmer_id', 'e_peek', 'bank'], where: T('Report the damage at once to the Talathi, Gram Sevak or agriculture assistant so it is surveyed; Tahsil office', 'नुकसान झाल्यावर लगेच तलाठी, ग्रामसेवक किंवा कृषी सहाय्यकांना कळवा म्हणजे पंचनामा होईल; तहसील कार्यालय', 'नुकसान होते ही पटवारी, ग्राम सेवक या कृषि सहायक को बताएं ताकि सर्वे हो; तहसील कार्यालय'),
    url: 'https://cdnbbsr.s3waas.gov.in/s324e27b869b66e9e62724bd7725d5d9c1/uploads/2025/11/202511131990675551.pdf',
    keywords: ['ativrushti', 'अतिवृष्टी', 'अतिवृष्टि', 'pur', 'पूर', 'flood', 'baadh', 'बाढ़', 'garpit', 'गारपीट', 'hailstorm', 'nuksan bharpai', 'नुकसान भरपाई', 'panchnama', 'पंचनामा', 'pik nuksan madat', 'पीक नुकसान मदत', 'dushkal', 'दुष्काळ', 'natural calamity', 'sdrf', 'आपत्ती मदत'] },
];
