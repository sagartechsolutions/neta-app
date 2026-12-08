// Citizen schemes: Farmers. Each entry has a comment with the official source opened and the date it was checked.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

export const FARMERS: Scheme[] = [
  // Source: PIB background note, 20 Jun 2026 (Rs 6,000 a year in 3 instalments of Rs 2,000; 23rd instalment; eKYC needed)
  // https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/jun/doc2026620898101.pdf ; pmkisan.gov.in opened. Checked 2026-12-04.
  // New India Samachar (PIB) 16-31 Aug 2026 https://newindiasamachar.pib.gov.in/WriteReadData/flipbook/2026/Aug/2nd/English/files/basic-html/page8.html : Cabinet continued PM-KISAN
  // from 2026-27 to 2030-31 with ₹ 6,000 a year (checked 2026-12-04).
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

  // Source: News On AIR (Marathi) 4 Dec 2025: death Rs 2 lakh, loss of one eye or limb Rs 1 lakh, online on MahaDBT, Tahsildar committee, DBT;
  // News On AIR 4 Aug 2026: extended 3 more years, landless farm labourers and women farmers to be included. FPJ 4 Dec 2025 agrees. Checked 2026-12-04.
  // https://newsonair.gov.in/mr/gopinath-munde-farmers-accident-safety-sanugraha-yojana/
  { id: 'gopinath_munde_accident', cat: 'farmers', scope: 'maharashtra', name: T('Gopinath Munde farmer accident help', 'गोपीनाथ मुंडे शेतकरी अपघात सुरक्षा सानुग्रह अनुदान योजना', 'गोपीनाथ मुंडे किसान दुर्घटना सुरक्षा अनुग्रह अनुदान योजना'),
    who: T('If a farmer dies in an accident (snakebite, electric shock, lightning, road accident and others), the heirs get ₹ 2 lakh. Loss of one eye or one limb gets ₹ 1 lakh. No premium. Extended in 2026 for 3 more years; landless farm labourers and women farmers are being included.',
      'शेतकऱ्याचा अपघाती मृत्यू झाल्यास (सर्पदंश, विजेचा धक्का, वीज पडणे, रस्ता अपघात इ.) वारसांना ₹ 2 लाख. एक डोळा किंवा एक अवयव निकामी झाल्यास ₹ 1 लाख. हप्ता नाही. 2026 मध्ये आणखी 3 वर्षे मुदतवाढ; भूमिहीन शेतमजूर व महिला शेतकऱ्यांचाही समावेश होत आहे.',
      'किसान की दुर्घटना में मृत्यु होने पर (सर्पदंश, बिजली का झटका, आकाशीय बिजली, सड़क दुर्घटना आदि) वारिसों को ₹ 2 लाख. एक आंख या एक अंग खोने पर ₹ 1 लाख. कोई प्रीमियम नहीं. 2026 में 3 वर्ष और बढ़ाई गई; भूमिहीन खेत मजदूर व महिला किसान भी शामिल किए जा रहे हैं.'),
    docs: ['aadhaar', 'land', 'death_cert', 'accident_papers', 'disability', 'bank'], where: T('Online on MahaDBT; checked by the taluka agriculture officer, approved by a committee under the Tahsildar', 'महाडीबीटी पोर्टलवर ऑनलाईन; तालुका कृषी अधिकारी तपासतात, तहसीलदारांच्या अध्यक्षतेखालील समिती मंजुरी देते', 'महाडीबीटी पोर्टल पर ऑनलाइन; तालुका कृषि अधिकारी जांच करते हैं, तहसीलदार की अध्यक्षता वाली समिति मंजूरी देती है'),
    url: 'https://newsonair.gov.in/mr/gopinath-munde-farmers-accident-safety-sanugraha-yojana/',
    keywords: ['gopinath munde', 'गोपीनाथ मुंडे', 'shetkari apghat', 'शेतकरी अपघात', 'apghat vima', 'अपघात विमा', 'farmer accident', 'किसान दुर्घटना', 'sarpdansh', 'सर्पदंश', 'snake bite', 'vij dhakka', 'विजेचा धक्का', 'shetkari mrutyu', 'शेतकरी मृत्यू', '2 lakh madat', 'sanugrah anudan', 'सानुग्रह अनुदान'] },

  // Source: MSEDCL scheme page https://www.mahadiscom.in/solar_MTSKPY/scheme_info.php (pump 3 HP up to 2.5 acres, 5 HP up to 5 acres, 7.5 HP above;
  // farmer pays 10%, SC/ST 5%; 5-year repair guarantee with insurance; apply online). Checked 2026-12-04.
  { id: 'magel_tyala_saur_pump', cat: 'farmers', scope: 'maharashtra', name: T('Magel Tyala Saur Krushi Pump (solar pump)', 'मागेल त्याला सौर कृषी पंप योजना', 'मागेल त्याला सौर कृषि पंप योजना'),
    who: T('Farmers with a well, borewell, farm pond or perennial river nearby get an off-grid solar pump: 3 HP up to 2.5 acres, 5 HP up to 5 acres, 7.5 HP above. The farmer pays 10% of the cost (SC / ST farmers 5%). 5-year repair guarantee with insurance.',
      'विहीर, कूपनलिका, शेततळे किंवा बारमाही नदी-नाल्याजवळ जमीन असलेल्या शेतकऱ्यांना सौर कृषी पंप: 2.5 एकरपर्यंत 3 HP, 5 एकरपर्यंत 5 HP, त्यावरील 7.5 HP. शेतकऱ्याचा हिस्सा किमतीच्या 10% (अनुसूचित जाती / जमाती 5%). 5 वर्षांची दुरुस्ती हमी व विमा.',
      'कुआं, बोरवेल, खेत तालाब या बारहमासी नदी के पास भूमि वाले किसानों को सौर कृषि पंप: 2.5 एकड़ तक 3 HP, 5 एकड़ तक 5 HP, उससे अधिक 7.5 HP. किसान का हिस्सा लागत का 10% (अनुसूचित जाति / जनजाति 5%). 5 साल की मरम्मत गारंटी व बीमा.'),
    docs: ['aadhaar', 'land', 'caste', 'bank', 'photo', 'mobile'], where: T('MSEDCL (Mahavitaran) solar pump portal; nearest Mahavitaran office for help', 'महावितरणचे सौर कृषी पंप पोर्टल; मदतीसाठी जवळचे महावितरण कार्यालय', 'महावितरण का सौर कृषि पंप पोर्टल; मदद के लिए निकटतम महावितरण कार्यालय'), url: 'https://www.mahadiscom.in/solar_MTSKPY/scheme_info.php',
    keywords: ['saur pump', 'सौर पंप', 'solar pump', 'सोलर पंप', 'magel tyala', 'मागेल त्याला', 'saur krushi pump', 'सौर कृषी पंप', 'krishi pump', 'कृषी पंप', 'mahavitaran', 'महावितरण', 'kusum', 'pm kusum', 'कुसुम', 'motor', 'वीज जोडणी', 'pump connection'] },

  // Source: Zee Business (Hindi): free power for farm pumps up to 7.5 HP from April 2024 to March 2029; The Week 16 Jul 2026: scheme running, provision since 2024.
  // No official MSEDCL page found that opened, so no link. Checked 2026-12-04.
  { id: 'baliraja_free_power', cat: 'farmers', scope: 'maharashtra', name: T('Mukhyamantri Baliraja free electricity for farm pumps', 'मुख्यमंत्री बळीराजा मोफत वीज योजना', 'मुख्यमंत्री बलिराजा मुफ्त बिजली योजना'),
    who: T('Farmers with agricultural pump connections up to 7.5 HP do not pay the electricity bill for farm pumps; the State pays it. Announced for April 2024 to March 2029.',
      '7.5 HP पर्यंतच्या कृषी पंप वीज जोडणी असलेल्या शेतकऱ्यांना कृषी पंपाचे वीज बिल भरावे लागत नाही; ते शासन भरते. एप्रिल 2024 ते मार्च 2029 या कालावधीसाठी जाहीर.',
      '7.5 HP तक के कृषि पंप कनेक्शन वाले किसानों को कृषि पंप का बिजली बिल नहीं भरना पड़ता; सरकार भरती है. अप्रैल 2024 से मार्च 2029 तक के लिए घोषित.'),
    docs: ['aadhaar', 'land'], where: T('Automatic for eligible pump connections; for bill problems, the Mahavitaran sub-division office', 'पात्र कृषी पंप जोडण्यांना आपोआप लाभ; बिलाबाबत अडचण असल्यास महावितरण उपविभाग कार्यालय', 'पात्र पंप कनेक्शनों को अपने आप लाभ; बिल की समस्या हो तो महावितरण उप-विभाग कार्यालय'),
    keywords: ['baliraja', 'बळीराजा', 'बलिराजा', 'mofat vij', 'मोफत वीज', 'muft bijli', 'मुफ्त बिजली', 'free electricity', 'krushi pump bill', 'कृषी पंप बिल', 'vij bill maaf', 'वीज बिल माफ', 'light bill', 'लाईट बिल', '7.5 hp'] },

  // Source: Chandrapur district site https://chanda.nic.in/en/scheme/dr-babasaheb-ambedkar-agricultural-self-reliance-scheme (SC / Neo-Buddhist farmers,
  // land 0.40 to 6 ha, Gram Sabha recommendation, components: new well, well repair, in-well boring, power connection, pump, farm pond lining, drip, sprinkler; apply on MahaDBT).
  // The page shows older amounts (Rs 2.5 lakh well) while Navbharat Live 7 Oct 2025 reports Rs 4 lakh, so amounts are left out. Listed on MahaDBT. Checked 2026-12-04.
  { id: 'ambedkar_krishi_swavalamban', cat: 'farmers', scope: 'maharashtra', name: T('Dr. Babasaheb Ambedkar Krishi Swavalamban (wells for SC farmers)', 'डॉ. बाबासाहेब आंबेडकर कृषी स्वावलंबन योजना', 'डॉ. बाबासाहेब आंबेडकर कृषि स्वावलंबन योजना'),
    who: T('Scheduled Caste and Neo-Buddhist farmers with 0.40 to 6 hectares of land get subsidy for a new well, old well repair, in-well boring, electricity connection, pump set, farm pond lining, drip and sprinkler.',
      '0.40 ते 6 हेक्टर जमीन असलेल्या अनुसूचित जाती व नवबौद्ध शेतकऱ्यांना नवीन विहीर, जुनी विहीर दुरुस्ती, इनवेल बोअरिंग, वीज जोडणी, पंप संच, शेततळ्याचे अस्तरीकरण, ठिबक व तुषार सिंचनासाठी अनुदान.',
      '0.40 से 6 हेक्टेयर भूमि वाले अनुसूचित जाति व नवबौद्ध किसानों को नया कुआं, पुराने कुएं की मरम्मत, इनवेल बोरिंग, बिजली कनेक्शन, पंप सेट, खेत तालाब अस्तर, ड्रिप व स्प्रिंकलर के लिए अनुदान.'),
    docs: ['aadhaar', 'caste', 'income', 'land', 'farmer_id', 'gram_sabha', 'bank'], where: T('Online on MahaDBT; agriculture officer at the Panchayat Samiti', 'महाडीबीटी पोर्टलवर ऑनलाईन; पंचायत समितीचे कृषी अधिकारी', 'महाडीबीटी पोर्टल पर ऑनलाइन; पंचायत समिति के कृषि अधिकारी'), url: 'https://chanda.nic.in/en/scheme/dr-babasaheb-ambedkar-agricultural-self-reliance-scheme',
    keywords: ['ambedkar krishi swavalamban', 'आंबेडकर कृषी स्वावलंबन', 'krushi swavalamban', 'कृषी स्वावलंबन', 'navin vihir', 'नवीन विहीर', 'vihir anudan', 'विहीर अनुदान', 'kuan', 'कुआं', 'well subsidy', 'sc farmer', 'अनुसूचित जाती शेतकरी', 'navbauddha', 'नवबौद्ध', 'shettale', 'शेततळे'] },

  // Source: ZP Satara https://www.zpsatara.gov.in/?p=7367 (Birsa Munda Krishi Kranti 2024-25: ST farmers, 0.40 to 6 ha, income limit waived, new well up to Rs 4,00,000,
  // well repair Rs 1,00,000, farm pond lining up to Rs 2,00,000, pump, solar pump, pipes, drip, sprinkler; apply on MahaDBT). Navbharat Live 7 Oct 2025 also says Rs 4 lakh per well. Checked 2026-12-04.
  { id: 'birsa_munda_krishi_kranti', cat: 'farmers', scope: 'maharashtra', name: T('Birsa Munda Krishi Kranti (wells for ST farmers)', 'बिरसा मुंडा कृषी क्रांती योजना', 'बिरसा मुंडा कृषि क्रांति योजना'),
    who: T('Scheduled Tribe farmers with 0.40 to 6 hectares get subsidy for a new well (up to ₹ 4 lakh), well repair, farm pond lining, pump or solar pump, pipes, drip and sprinkler. Forest rights holders are also given priority.',
      '0.40 ते 6 हेक्टर जमीन असलेल्या अनुसूचित जमातीच्या शेतकऱ्यांना नवीन विहीर (₹ 4 लाखांपर्यंत), विहीर दुरुस्ती, शेततळे अस्तरीकरण, पंप किंवा सौर पंप, पाईप, ठिबक व तुषारसाठी अनुदान. वनहक्कधारकांनाही प्राधान्य.',
      '0.40 से 6 हेक्टेयर भूमि वाले अनुसूचित जनजाति के किसानों को नया कुआं (₹ 4 लाख तक), कुआं मरम्मत, खेत तालाब अस्तर, पंप या सौर पंप, पाइप, ड्रिप व स्प्रिंकलर के लिए अनुदान. वन अधिकार धारकों को भी प्राथमिकता.'),
    docs: ['aadhaar', 'caste', 'land', 'farmer_id', 'bank'], where: T('Online on MahaDBT; agriculture officer at the Panchayat Samiti', 'महाडीबीटी पोर्टलवर ऑनलाईन; पंचायत समितीचे कृषी अधिकारी', 'महाडीबीटी पोर्टल पर ऑनलाइन; पंचायत समिति के कृषि अधिकारी'), url: 'https://www.zpsatara.gov.in/?p=7367',
    keywords: ['birsa munda', 'बिरसा मुंडा', 'krishi kranti', 'कृषी क्रांती', 'adivasi shetkari', 'आदिवासी शेतकरी', 'st farmer', 'अनुसूचित जमाती', 'navin vihir', 'नवीन विहीर', 'vihir', 'विहीर', 'kuan anudan', 'कुआं अनुदान', 'vanhakka', 'वनहक्क'] },

  // Source: News On AIR (Marathi) 10 Aug 2026 https://newsonair.gov.in/mr/farmers-in-four-districts-receive-loan-waiver-benefits/ (official name "पुण्यश्लोक अहिल्यादेवी होळकर
  // शेतकरी कर्जमुक्ती योजना, २०२६"; money credited to eligible farmers after Aadhaar authentication of loan accounts; Latur, Nanded, Dharashiv, Beed). Scroll 3 Jun 2026
  // https://scroll.in/latest/1093323/scroll_in (Cabinet approval: crop loans up to ₹ 2 lakh overdue on 30 Sep 2025 and unpaid by 31 Mar 2026; above ₹ 2 lakh pay the excess by
  // 31 Mar 2027; up to ₹ 50,000 incentive for regular repayers; no landholding limit; elected representatives, government employees and income tax payers excluded).
  // Navbharat 2 Jul 2026 and 2 Aug 2026 (same figures; crop loans taken 1 Apr 2019 to 31 Mar 2025; lists for Aadhaar authentication; check at bank or society).
  // FPJ 31 Aug 2026 (Aadhaar authentication at Aaple Sarkar Seva Kendra; if fingerprint fails, Tahsildar verifies Aadhaar, passbook and 7/12). The incentive conditions
  // differ between news reports, so the text keeps them general. The GR itself was not opened. Checked 2026-12-04.
  { id: 'ahilyadevi_karjmukti', cat: 'farmers', scope: 'maharashtra', name: T('Crop loan waiver 2026 (Punyashlok Ahilyadevi Holkar Shetkari Karjmukti Yojana)', 'पुण्यश्लोक अहिल्यादेवी होळकर शेतकरी कर्जमुक्ती योजना, 2026', 'पुण्यश्लोक अहिल्यादेवी होलकर किसान कर्जमुक्ति योजना, 2026'),
    who: T('Farmers whose crop loan was overdue on 30 September 2025 and still unpaid on 31 March 2026 get up to ₹ 2 lakh waived (principal and interest), whatever their land size. If the loan is above ₹ 2 lakh, pay the extra amount by 31 March 2027 to get the waiver. Farmers who repaid on time get an incentive of up to ₹ 50,000. Not for elected representatives, government employees or income tax payers.',
      '30 सप्टेंबर 2025 रोजी थकीत असलेले व 31 मार्च 2026 पर्यंत न फेडलेले पीक कर्ज असलेल्या शेतकऱ्यांचे ₹ 2 लाखांपर्यंतचे कर्ज (मुद्दल व व्याज) माफ. जमीन धारणेची अट नाही. कर्ज ₹ 2 लाखांपेक्षा जास्त असल्यास वरची रक्कम 31 मार्च 2027 पर्यंत भरल्यावर कर्जमाफी. नियमित कर्जफेड करणाऱ्या शेतकऱ्यांना ₹ 50,000 पर्यंत प्रोत्साहन अनुदान. लोकप्रतिनिधी, शासकीय कर्मचारी व आयकरदात्यांना लाभ नाही.',
      '30 सितंबर 2025 को बकाया और 31 मार्च 2026 तक न चुकाए गए फसल ऋण वाले किसानों का ₹ 2 लाख तक का ऋण (मूलधन व ब्याज) माफ. जमीन की सीमा की शर्त नहीं. ऋण ₹ 2 लाख से अधिक हो तो ऊपर की राशि 31 मार्च 2027 तक भरने पर ऋणमाफी. समय पर ऋण चुकाने वाले किसानों को ₹ 50,000 तक प्रोत्साहन अनुदान. जनप्रतिनिधि, सरकारी कर्मचारी व आयकरदाता पात्र नहीं.'),
    docs: ['aadhaar', 'bank', 'land'], where: T('Check your name in the list at your bank branch or village credit society (vikas society). Do Aadhaar authentication at an Aaple Sarkar Seva Kendra. The money is credited only after Aadhaar authentication', 'आपल्या बँक शाखेत किंवा विकास सोसायटीत यादीत नाव तपासा. आपले सरकार सेवा केंद्रात आधार प्रमाणीकरण करा. आधार प्रमाणीकरणानंतरच रक्कम जमा होते', 'अपनी बैंक शाखा या ग्राम विकास सोसायटी में सूची में नाम जांचें. आपले सरकार सेवा केंद्र पर आधार प्रमाणीकरण कराएं. आधार प्रमाणीकरण के बाद ही राशि जमा होती है'), url: 'https://newsonair.gov.in/mr/farmers-in-four-districts-receive-loan-waiver-benefits/',
    keywords: ['karjmafi', 'कर्जमाफी', 'karj mafi', 'कर्ज माफी', 'karjmukti', 'कर्जमुक्ती', 'कर्जमाफी 2026', 'loan waiver', 'farm loan waiver', 'कर्ज माफ़ी', 'rin mafi', 'ऋण माफी', 'किसान कर्जमाफी', 'shetkari karjmafi', 'शेतकरी कर्जमाफी', 'ahilyadevi holkar', 'अहिल्यादेवी होळकर', 'ahilyabai karjmafi', 'pik karj', 'पीक कर्ज', 'thakbaki', 'थकबाकी', 'aadhaar pramanikaran', 'आधार प्रमाणीकरण', 'protsahan anudan', 'प्रोत्साहन अनुदान', '50 hajar', '2 lakh', 'karjmafi yadi', 'कर्जमाफी यादी'] },
];
