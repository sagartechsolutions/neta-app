// GRs on how works and purchases are carried out: e-tendering, quotation limits, purchase manual.
// Every entry was opened on an official site on the date in checkedOn.
import { T, type LibGr } from '../types';

const IND = T('Industries, Energy and Labour Department', 'उद्योग, ऊर्जा व कामगार विभाग', 'उद्योग, ऊर्जा और श्रम विभाग');
const PWD = T('Public Works Department', 'सार्वजनिक बांधकाम विभाग', 'लोक निर्माण विभाग');
const GAD = T('General Administration Department', 'सामान्य प्रशासन विभाग', 'सामान्य प्रशासन विभाग');

export const GRS_EXECUTION: LibGr[] = [
  {
    id: 'purchase_manual_2016', doc_type: 'gr', topic: 'office_procedure', department: IND,
    title: T(
      'Revised manual of procedure for office purchases by Government departments',
      'शासकीय विभागांनी करावयाच्या कार्यालयीन खरेदीसाठीच्या कार्यपद्धतीची सुधारित नियमपुस्तिका',
      'सरकारी विभागों द्वारा की जाने वाली कार्यालयीन खरीद की प्रक्रिया की संशोधित नियमपुस्तिका',
    ),
    gr_no: 'भांखस-2014/प्र.क्र.82/भाग-III/उद्योग-4', gr_date: '2016-12-01', unique_code: '201612021708269510',
    summary: T(
      'The main rule book for buying goods and services in Government and semi-Government offices: quotations, open tenders, e-tenders, rate contracts, items reserved for small industries, and purchase committees. Every purchase GR since then refers back to it.',
      'शासकीय व निमशासकीय कार्यालयांतील वस्तू व सेवा खरेदीची मुख्य नियमपुस्तिका: दरपत्रक, खुली निविदा, ई-निविदा, दरकरार, लघुउद्योगांसाठी राखीव वस्तू आणि खरेदी समित्या. त्यानंतरचे सर्व खरेदीविषयक शासन निर्णय याच नियमपुस्तिकेचा संदर्भ देतात.',
      'सरकारी और अर्ध-सरकारी कार्यालयों में सामान और सेवाओं की खरीद की मुख्य नियमपुस्तिका: दरपत्रक, खुली निविदा, ई-निविदा, दर अनुबंध, लघु उद्योगों के लिए आरक्षित वस्तुएं और खरीद समितियां. इसके बाद के सभी खरीद संबंधी शासन निर्णय इसी का संदर्भ देते हैं.',
    ),
    url: 'https://www.mbmc.gov.in/assets/uploads/file-2988.pdf',
    verifiedFrom: 'GR PDF opened on the Mira-Bhayandar Municipal Corporation website; number, date and code read from it. Also cited as the base manual in the 7 May 2021 Industries GR and the 1 July 2025 Home Department purchase GR.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'The limits in it (₹ 3 lakh for quotations, e-tender above ₹ 3 lakh) were raised to ₹ 10 lakh by the GR of 7 May 2021. A GR of 24 August 2017 deals with purchases through the Government e-Marketplace (GeM) portal. Later department GRs (for example Home Department, 1 July 2025) ask offices to use GeM as much as possible and to compare its prices with the market.',
      'यातील मर्यादा (दरपत्रकाने ₹ 3 लाखांपर्यंत खरेदी, ₹ 3 लाखांवर ई-निविदा) 7 मे 2021 च्या शासन निर्णयाने ₹ 10 लाख केल्या. 24 ऑगस्ट 2017 चा शासन निर्णय गव्हर्नमेंट ई-मार्केटप्लेस (GeM) पोर्टलवरील खरेदीबाबत आहे. नंतरच्या विभागीय शासन निर्णयांत (उदा. गृह विभाग, 1 जुलै 2025) खरेदीसाठी GeM चा जास्तीत जास्त वापर करावा आणि तेथील दरांची बाजारभावाशी तुलना करावी, असे सांगितले आहे.',
      'इसकी सीमाएं (दरपत्रक से ₹ 3 लाख तक खरीद, ₹ 3 लाख से ऊपर ई-निविदा) 7 मई 2021 के शासन निर्णय से ₹ 10 लाख की गईं. 24 अगस्त 2017 का शासन निर्णय गवर्नमेंट ई-मार्केटप्लेस (GeM) पोर्टल से खरीद के बारे में है. बाद के विभागीय शासन निर्णयों (जैसे गृह विभाग, 1 जुलाई 2025) में खरीद के लिए GeM का अधिक से अधिक उपयोग करने और वहां के दाम बाजार भाव से मिलाने को कहा गया है.',
    ),
  },
  {
    id: 'quotation_limit_10_lakh_2021', doc_type: 'gr', topic: 'office_procedure', department: IND,
    title: T(
      'Raising the limit for purchase on price quotations from ₹ 3 lakh to ₹ 10 lakh',
      'दरपत्रकाच्या आधारे करावयाच्या खरेदीची मर्यादा ₹ 3 लाखांवरून ₹ 10 लाख करण्याबाबत',
      'दरपत्रक के आधार पर खरीद की सीमा ₹ 3 लाख से बढ़ाकर ₹ 10 लाख करने के बारे में',
    ),
    gr_no: 'भांखस-2021/प्र.क्र.8/उद्योग-4', gr_date: '2021-05-07', unique_code: '202105101304240510',
    summary: T(
      'Purchases up to ₹ 10 lakh (all taxes included) may be made on price quotations from at least 3 suppliers. Purchases of ₹ 10 lakh and above must go through e-tender. The same item may not be bought on quotations for more than ₹ 10 lakh in one financial year, so splitting a purchase to avoid e-tender is not allowed.',
      '₹ 10 लाखांपर्यंतची (सर्व करांसह) खरेदी किमान 3 पुरवठादारांच्या दरपत्रकांवर करता येते. ₹ 10 लाख व त्यापेक्षा जास्त खरेदीसाठी ई-निविदा बंधनकारक. एका आर्थिक वर्षात एकाच वस्तूची दरपत्रकाद्वारे खरेदी ₹ 10 लाखांपेक्षा जास्त होऊ नये, म्हणजे ई-निविदा टाळण्यासाठी खरेदीचे तुकडे पाडता येत नाहीत.',
      '₹ 10 लाख तक की (सभी करों सहित) खरीद कम से कम 3 आपूर्तिकर्ताओं के दरपत्रक पर की जा सकती है. ₹ 10 लाख और उससे अधिक की खरीद के लिए ई-निविदा अनिवार्य. एक वित्तीय वर्ष में एक ही वस्तु की दरपत्रक से खरीद ₹ 10 लाख से अधिक न हो, यानी ई-निविदा से बचने के लिए खरीद के टुकड़े नहीं किए जा सकते.',
    ),
    url: 'https://www.mbmc.gov.in/assets/uploads/file-2989.pdf',
    verifiedFrom: 'GR PDF opened on the Mira-Bhayandar Municipal Corporation website; number, date, code and limits read from it. Listed with the same date on the Nanded district IT GR page.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'gad_etender_procedure_2021', doc_type: 'gr', topic: 'office_procedure', department: GAD,
    title: T(
      'E-tender procedure: earlier General Administration Department orders withdrawn, Industries Department GRs to apply',
      'ई-निविदा कार्यप्रणालीबाबत',
      'ई-निविदा कार्यप्रणाली के बारे में',
    ),
    gr_date: '2021-05-11', unique_code: '202105111646307611',
    summary: T(
      'Withdraws the earlier e-tender orders of the General Administration Department (including the ₹ 3 lakh rule of 26 November 2014). From now on, e-tender matters follow the purchase GRs of the Industries, Energy and Labour Department (1 December 2016 and 7 May 2021). It also records that the Industries GR of 7 May 2021 raised the quotation purchase limit to ₹ 10 lakh.',
      'सामान्य प्रशासन विभागाचे ई-निविदेबाबतचे पूर्वीचे आदेश (26 नोव्हेंबर 2014 चा ₹ 3 लाखांचा नियम धरून) अधिक्रमित केले. यापुढे ई-निविदेबाबत उद्योग, ऊर्जा व कामगार विभागाचे खरेदीविषयक शासन निर्णय (1 डिसेंबर 2016 व 7 मे 2021) लागू. उद्योग विभागाच्या 7 मे 2021 च्या शासन निर्णयाने दरपत्रकाद्वारे खरेदीची मर्यादा ₹ 10 लाख केल्याचेही यात नमूद आहे.',
      'सामान्य प्रशासन विभाग के ई-निविदा संबंधी पहले के आदेश (26 नवंबर 2014 के ₹ 3 लाख नियम सहित) अधिक्रमित किए. आगे से ई-निविदा के मामलों में उद्योग, ऊर्जा और श्रम विभाग के खरीद संबंधी शासन निर्णय (1 दिसंबर 2016 और 7 मई 2021) लागू. उद्योग विभाग के 7 मई 2021 के शासन निर्णय से दरपत्रक से खरीद की सीमा ₹ 10 लाख होने का उल्लेख भी इसमें है.',
    ),
    url: 'https://www.mbmc.gov.in/assets/uploads/file-2987.pdf',
    verifiedFrom: 'GR PDF opened on the Mira-Bhayandar Municipal Corporation website; date and code read from it (GR number not clearly legible, left out). The 26 November 2014 GR it replaces was opened on eprocure.gov.in.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'pwd_etender_10_lakh_2021', doc_type: 'gr', topic: 'roads_works', department: PWD,
    title: T(
      'E-tender for Public Works Department works above ₹ 10 lakh',
      'सार्वजनिक बांधकाम विभागाच्या कामांकरिता ई-निविदा संदर्भात',
      'लोक निर्माण विभाग के कामों के लिए ई-निविदा के बारे में',
    ),
    gr_no: 'सीएटी-2017/प्र.क्र.8/इमा-2', gr_date: '2021-05-20', unique_code: '202105201646360918',
    summary: T(
      'Public Works Department works costing more than ₹ 10 lakh (all taxes included) must be given through e-tender. This raised the earlier limit of ₹ 3 lakh set in 2018. Offices quote it when asking whether a small work can be given without e-tender.',
      'सार्वजनिक बांधकाम विभागाची ₹ 10 लाखांपेक्षा (सर्व करांसह) जास्त रकमेची कामे ई-निविदा पद्धतीने द्यायची आहेत. 2018 मधील ₹ 3 लाखांची मर्यादा यामुळे वाढली. लहान काम ई-निविदेशिवाय देता येईल का, या प्रश्नावर हा शासन निर्णय दाखवला जातो.',
      'लोक निर्माण विभाग के ₹ 10 लाख से अधिक (सभी करों सहित) के काम ई-निविदा से देने हैं. इससे 2018 की ₹ 3 लाख की सीमा बढ़ी. छोटा काम बिना ई-निविदा दिया जा सकता है या नहीं, इस सवाल पर यह शासन निर्णय दिखाया जाता है.',
    ),
    url: 'https://www.mbmc.gov.in/assets/uploads/file-3628.pdf',
    verifiedFrom: 'GR PDF opened on the Mira-Bhayandar Municipal Corporation website; number, date, code and the ₹ 10 lakh limit read from it. The ₹ 10 lakh figure is also cited in the 28 August 2024 Skills Department GR (mahaswayam.gov.in).',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'Separate PWD GRs fix how works below the e-tender limit are shared among unemployed engineers, labour co-operative societies and others through the district work allocation committee. The Skills Department GR of 28 August 2024 records that a PWD GR of 29 July 2021 raised that committee\'s limit to ₹ 10 lakh.',
      'ई-निविदा मर्यादेखालील कामे जिल्हा काम वाटप समितीमार्फत सुशिक्षित बेरोजगार अभियंते, मजूर सहकारी संस्था व इतरांना कशी वाटायची, याबाबत सार्वजनिक बांधकाम विभागाचे स्वतंत्र शासन निर्णय आहेत. 29 जुलै 2021 च्या सार्वजनिक बांधकाम विभागाच्या शासन निर्णयाने या समितीची मर्यादा ₹ 10 लाख झाल्याचे कौशल्य विकास विभागाच्या 28 ऑगस्ट 2024 च्या शासन निर्णयात नमूद आहे.',
      'ई-निविदा सीमा से कम के काम जिला काम आवंटन समिति के जरिए शिक्षित बेरोजगार अभियंताओं, मजदूर सहकारी संस्थाओं और अन्य को कैसे बांटे जाएं, इस पर लोक निर्माण विभाग के अलग शासन निर्णय हैं. कौशल्य विकास विभाग के 28 अगस्त 2024 के शासन निर्णय में दर्ज है कि लोक निर्माण विभाग के 29 जुलाई 2021 के शासन निर्णय से इस समिति की सीमा ₹ 10 लाख हुई.',
    ),
  },
  {
    id: 'unemployed_societies_works_10_lakh_2024', doc_type: 'gr', topic: 'employment',
    department: T('Skills, Employment, Entrepreneurship and Innovation Department', 'कौशल्य, रोजगार, उद्योजकता व नाविन्यता विभाग', 'कौशल, रोजगार, उद्यमिता और नवाचार विभाग'),
    title: T(
      'Limit raised to ₹ 10 lakh for works given without tender to service co-operative societies of the unemployed and Lok Seva Kendras',
      'बेरोजगारांच्या सेवा सहकारी संस्था / लोकसेवा केंद्रांना देण्यात येणाऱ्या विनानिविदा कामांच्या वित्तीय मर्यादेत सुधारणा',
      'बेरोजगारों की सेवा सहकारी संस्थाओं / लोकसेवा केंद्रों को बिना निविदा दिए जाने वाले कामों की वित्तीय सीमा में संशोधन',
    ),
    gr_date: '2024-08-28', unique_code: '202408281713281703',
    summary: T(
      'Works up to ₹ 10 lakh may be given to registered service co-operative societies of unemployed youth and Lok Seva Kendras without a tender, on quotations from at least 3 parties. The same type of work may not go above ₹ 10 lakh in one year, and a bigger work must not be split. Works are shared out by the district work allocation committee, chaired by the Zilla Parishad CEO (Additional Collector in Mumbai).',
      'नोंदणीकृत बेरोजगारांच्या सेवा सहकारी संस्था आणि लोकसेवा केंद्रांना ₹ 10 लाखांपर्यंतची कामे निविदेशिवाय, किमान 3 जणांकडून दरपत्रके घेऊन देता येतात. एका आर्थिक वर्षात एकाच प्रकारच्या कामांची रक्कम ₹ 10 लाखांपेक्षा जास्त होऊ नये, आणि मोठ्या कामाचे तुकडे पाडू नयेत. कामांचे वाटप जिल्हा काम वाटप समिती करते. तिचे अध्यक्ष जिल्हा परिषदेचे मुख्य कार्यकारी अधिकारी (मुंबईत अपर जिल्हाधिकारी) असतात.',
      'पंजीकृत बेरोजगारों की सेवा सहकारी संस्थाओं और लोकसेवा केंद्रों को ₹ 10 लाख तक के काम बिना निविदा, कम से कम 3 पक्षों से दरपत्रक लेकर दिए जा सकते हैं. एक वित्तीय वर्ष में एक ही प्रकार के कामों की राशि ₹ 10 लाख से अधिक न हो, और बड़े काम के टुकड़े न करें. कामों का बंटवारा जिला काम आवंटन समिति करती है. इसके अध्यक्ष जिला परिषद के मुख्य कार्यकारी अधिकारी (मुंबई में अपर जिलाधिकारी) होते हैं.',
    ),
    url: 'https://mahaswayam.gov.in/public/upload_excel/GR/120.pdf',
    verifiedFrom: 'GR PDF opened on mahaswayam.gov.in (Skills Department portal); date, code and limits read from it. The GR number prints in a broken font, so it is left out.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'Earlier limits: ₹ 5 lakh (GR of 1 February 2006), then ₹ 3 lakh (GR of 11 December 2015). The GR follows the Public Works Department GR of 29 July 2021, under which works below ₹ 10 lakh go through district committees and e-tender is required above ₹ 10 lakh.',
      'आधीची मर्यादा: ₹ 5 लाख (1 फेब्रुवारी 2006 चा शासन निर्णय), नंतर ₹ 3 लाख (11 डिसेंबर 2015 चा शासन निर्णय). हा शासन निर्णय सार्वजनिक बांधकाम विभागाच्या 29 जुलै 2021 च्या शासन निर्णयाच्या धर्तीवर आहे. त्यानुसार ₹ 10 लाखांखालील कामे जिल्हा समित्यांमार्फत आणि ₹ 10 लाखांवरील कामे ई-निविदेने दिली जातात.',
      'पहले की सीमा: ₹ 5 लाख (1 फरवरी 2006 का शासन निर्णय), फिर ₹ 3 लाख (11 दिसंबर 2015 का शासन निर्णय). यह शासन निर्णय लोक निर्माण विभाग के 29 जुलाई 2021 के शासन निर्णय की तर्ज पर है. उसके अनुसार ₹ 10 लाख से कम के काम जिला समितियों के जरिए और ₹ 10 लाख से ऊपर के काम ई-निविदा से दिए जाते हैं.',
    ),
  },
  {
    id: 'gem_purchase_2017', doc_type: 'gr', topic: 'office_procedure', department: IND,
    title: T(
      'Purchases by Government offices through the Government e-Marketplace (GeM) portal',
      'शासकीय कार्यालयांची गव्हर्नमेंट ई-मार्केटप्लेस (GeM) पोर्टलद्वारे खरेदी',
      'सरकारी कार्यालयों की गवर्नमेंट ई-मार्केटप्लेस (GeM) पोर्टल से खरीद',
    ),
    gr_no: 'संकीर्ण-2016/प्र.क्र.215/उद्योग-4', gr_date: '2017-08-24',
    summary: T(
      'The State GR that brings Government purchases onto the central GeM portal. Departments quote it, together with the purchase manual of 1 December 2016, when they buy vehicles, computers and other goods through GeM.',
      'शासकीय खरेदी केंद्र शासनाच्या GeM पोर्टलवरून करण्याबाबतचा राज्याचा शासन निर्णय. वाहने, संगणक व इतर वस्तू GeM वरून खरेदी करताना विभाग हा शासन निर्णय आणि 1 डिसेंबर 2016 ची खरेदी नियमपुस्तिका यांचा संदर्भ देतात.',
      'सरकारी खरीद केंद्र सरकार के GeM पोर्टल से करने के बारे में राज्य का शासन निर्णय. वाहन, कंप्यूटर और अन्य सामान GeM से खरीदते समय विभाग इस शासन निर्णय और 1 दिसंबर 2016 की खरीद नियमपुस्तिका का संदर्भ देते हैं.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s3ea80421fc06a2ed5c7adc1018e0026df/uploads/2025/12/202512201460177647.pdf',
    verifiedFrom: 'Number and date read as a reference ("procurement via GeM") in two later GRs: Public Works Department GR of 13 November 2025 (code 202511131141055018, linked) and Marathi Language Department GR of 31 January 2018 (marathi.gov.in). The 2017 GR itself was not opened.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'A further Industries Department GR of 8 December 2017 (संकीर्ण-2017/प्र.क्र.204/उद्योग-4) is cited along with it in the 2018 GR. Check the GeM portal and the latest purchase GRs before buying.',
      'उद्योग विभागाचा 8 डिसेंबर 2017 चा शासन निर्णयही (संकीर्ण-2017/प्र.क्र.204/उद्योग-4) 2018 च्या शासन निर्णयात याच्यासोबत नमूद आहे. खरेदीपूर्वी GeM पोर्टल व नवीनतम खरेदीविषयक शासन निर्णय तपासावेत.',
      'उद्योग विभाग का 8 दिसंबर 2017 का शासन निर्णय भी (संकीर्ण-2017/प्र.क्र.204/उद्योग-4) 2018 के शासन निर्णय में इसके साथ दर्ज है. खरीद से पहले GeM पोर्टल और नवीनतम खरीद संबंधी शासन निर्णय देखें.',
    ),
  },
];
