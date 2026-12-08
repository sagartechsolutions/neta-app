// GRs of District Annual Plan schemes for village works: Jansuvidha, Nagari Suvidha, rural roads.
// Every entry was opened on an official site on the date in checkedOn.
import { T, type LibGr } from '../types';

const RDD = T('Rural Development Department', 'ग्राम विकास विभाग', 'ग्राम विकास विभाग');

export const GRS_DISTRICT_PLAN: LibGr[] = [
  {
    id: 'jansuvidha_grant_2018', doc_type: 'gr', topic: 'rural_development', department: RDD,
    title: T(
      'Special grant to Gram Panchayats for public amenities (Jansuvidha): wider list of works and higher limits',
      '"ग्रामपंचायतीला जन सुविधांसाठी विशेष अनुदान" या जिल्हा वार्षिक योजनेअंतर्गत कामांची व्याप्ती वाढवून सुधारित निधी मंजूर करणे',
      '"ग्राम पंचायत को जन सुविधाओं के लिए विशेष अनुदान" योजना में कामों का दायरा बढ़ाकर संशोधित निधि मंजूर करना',
    ),
    gr_no: 'जनसु-2017/प्र.क्र.111/यो-06', gr_date: '2018-01-25', unique_code: '201801251318282920',
    summary: T(
      'Jansuvidha is a District Annual Plan scheme for village works. This GR raised the limit to ₹ 20 lakh for a crematorium or burial ground and ₹ 20 lakh for a Gram Panchayat office building. It added new works: weekly market (₹ 15 lakh), pond beautification (₹ 15 lakh), solid waste management (₹ 20 lakh), underground drainage (₹ 15 lakh), solar double hand pump or RO water plant (₹ 20 lakh), and internal village roads and roads joining wadis (₹ 20 lakh). A work sanctioned here must not be proposed again under another scheme.',
      'जनसुविधा ही गावातील कामांसाठी जिल्हा वार्षिक योजनेतील योजना आहे. या शासन निर्णयाने स्मशानभूमी / दफनभूमीसाठी ₹ 20 लाख आणि ग्रामपंचायत कार्यालय इमारतीसाठी ₹ 20 लाख मर्यादा केली. नवीन कामे जोडली: आठवडी बाजार (₹ 15 लाख), गाव तलाव सुशोभीकरण (₹ 15 लाख), घनकचरा व्यवस्थापन (₹ 20 लाख), भूमिगत गटार (₹ 15 लाख), सौर दुहेरी हातपंप किंवा आरओ जलशुद्धीकरण (₹ 20 लाख), आणि गावांतर्गत रस्ते व वाड्या-वस्त्या जोडणारे रस्ते (₹ 20 लाख). या योजनेत मंजूर काम दुसऱ्या योजनेतून पुन्हा प्रस्तावित करू नये.',
      'जनसुविधा गांव के कामों के लिए जिला वार्षिक योजना की योजना है. इस शासन निर्णय से श्मशान / कब्रिस्तान के लिए ₹ 20 लाख और ग्राम पंचायत कार्यालय भवन के लिए ₹ 20 लाख की सीमा हुई. नए काम जोड़े गए: साप्ताहिक बाजार (₹ 15 लाख), तालाब सौंदर्यीकरण (₹ 15 लाख), ठोस कचरा प्रबंधन (₹ 20 लाख), भूमिगत नाली (₹ 15 लाख), सौर दोहरा हैंडपंप या आरओ जल शुद्धिकरण (₹ 20 लाख), और गांव के अंदर की सड़कें व बस्तियों को जोड़ने वाली सड़कें (₹ 20 लाख). इस योजना में मंजूर काम दूसरी योजना से फिर प्रस्तावित न करें.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s323af4b45f1e166141a790d1a3126e77a/uploads/2025/08/20250812624412173.pdf',
    verifiedFrom: 'GR PDF opened from the District Annual Plan GR list on plan.maharashtra.gov.in; number, date, code and limits read from it. A district summary page gives the same date and the same limits.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'Earlier limits were ₹ 10 lakh for a crematorium and ₹ 12 lakh for a Gram Panchayat office. The base scheme GR is of 16 September 2010, with a corrigendum of 3 January 2017. Other conditions of the base GR still apply. Ask the Zilla Parishad (Village Panchayat section) whether newer limits have been issued.',
      'आधीची मर्यादा स्मशानभूमीसाठी ₹ 10 लाख आणि ग्रामपंचायत कार्यालयासाठी ₹ 12 लाख होती. योजनेचा मूळ शासन निर्णय 16 सप्टेंबर 2010 चा असून 3 जानेवारी 2017 चे शुद्धीपत्रक आहे. मूळ शासन निर्णयातील इतर अटी कायम आहेत. नवीन मर्यादा आल्या आहेत का, हे जिल्हा परिषदेच्या ग्रामपंचायत विभागाकडून तपासावे.',
      'पहले सीमा श्मशान के लिए ₹ 10 लाख और ग्राम पंचायत कार्यालय के लिए ₹ 12 लाख थी. योजना का मूल शासन निर्णय 16 सितंबर 2010 का है और 3 जनवरी 2017 का शुद्धिपत्र है. मूल शासन निर्णय की बाकी शर्तें लागू हैं. नई सीमाएं आई हैं या नहीं, यह जिला परिषद के ग्राम पंचायत विभाग से जांचें.',
    ),
  },
  {
    id: 'nagari_suvidha_large_gp_2016', doc_type: 'gr', topic: 'rural_development', department: RDD,
    title: T(
      'Special grant for civic amenities to large Gram Panchayats under the District Annual Plan: population limit by 2011 census',
      'जिल्हा वार्षिक योजनेअंतर्गत मोठ्या ग्रामपंचायतींना नागरी सुविधांसाठी विशेष अनुदान',
      'जिला वार्षिक योजना के तहत बड़ी ग्राम पंचायतों को नागरी सुविधाओं के लिए विशेष अनुदान',
    ),
    gr_no: 'व्हीपीएम-2015/प्र.क्र.214/पंरा-4', gr_date: '2016-08-01', unique_code: '201608011115221320',
    summary: T(
      'The Nagari Suvidha grant is for large Gram Panchayats. After this GR, every Gram Panchayat with more than 5,000 people in the 2011 census is eligible, and the same 5,000 rule will apply after each new census. It also removed the old condition that only villages in the Paryavaran Santulit Samruddha Gram Yojana get priority.',
      'नागरी सुविधा अनुदान मोठ्या ग्रामपंचायतींसाठी आहे. या शासन निर्णयानंतर 2011 च्या जनगणनेनुसार 5,000 पेक्षा जास्त लोकसंख्या असलेल्या सर्व ग्रामपंचायती पात्र आहेत, आणि प्रत्येक नवीन जनगणनेनंतरही 5,000 चाच निकष लागू राहील. पर्यावरण संतुलित समृद्ध ग्राम योजनेतील गावांनाच प्राधान्य देण्याची जुनी अट वगळली.',
      'नागरी सुविधा अनुदान बड़ी ग्राम पंचायतों के लिए है. इस शासन निर्णय के बाद 2011 की जनगणना में 5,000 से अधिक आबादी वाली सभी ग्राम पंचायतें पात्र हैं, और हर नई जनगणना के बाद भी 5,000 का ही नियम लागू रहेगा. पर्यावरण संतुलित समृद्ध ग्राम योजना वाले गांवों को ही प्राथमिकता देने की पुरानी शर्त हटाई गई.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s323af4b45f1e166141a790d1a3126e77a/uploads/2025/08/202508122083648321.pdf',
    verifiedFrom: 'GR PDF opened from the District Annual Plan GR list on plan.maharashtra.gov.in; number, date, code and the 5,000 population rule read from it. The base GR on the same list is a scan without text.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'Base scheme GR: व्हीपीएम-2610/प्र.क्र.129/पंरा-4 of 16 September 2010, with corrigenda of 20 October 2011, 21 November 2012 and 15 March 2013. This 2016 GR changes its clauses on population and priority. The list of works and money limits are in the base GR, so ask the Zilla Parishad for the current copy.',
      'मूळ योजनेचा शासन निर्णय: व्हीपीएम-2610/प्र.क्र.129/पंरा-4, दिनांक 16 सप्टेंबर 2010, आणि 20 ऑक्टोबर 2011, 21 नोव्हेंबर 2012 व 15 मार्च 2013 ची शुद्धीपत्रके. 2016 च्या या शासन निर्णयाने लोकसंख्या व प्राधान्याच्या अटी बदलल्या. कामांची यादी व निधी मर्यादा मूळ शासन निर्णयात आहेत, त्यामुळे चालू प्रत जिल्हा परिषदेकडून घ्यावी.',
      'मूल योजना का शासन निर्णय: व्हीपीएम-2610/प्र.क्र.129/पंरा-4, दिनांक 16 सितंबर 2010, और 20 अक्टूबर 2011, 21 नवंबर 2012 व 15 मार्च 2013 के शुद्धिपत्र. 2016 के इस शासन निर्णय से आबादी और प्राथमिकता की शर्तें बदलीं. कामों की सूची और निधि सीमा मूल शासन निर्णय में है, इसलिए मौजूदा प्रति जिला परिषद से लें.',
    ),
  },
  {
    id: 'dpc_rural_roads_3054_5054_2016', doc_type: 'gr', topic: 'roads_works', department: RDD,
    title: T(
      'Guidelines for road works from District Planning Committee funds under heads 3054 and 5054',
      'जिल्हा नियोजन समितीकडील रस्ते क्षेत्रासाठी लेखाशिर्ष 3054 व 5054 अंतर्गत उपलब्ध होणाऱ्या निधीतून करावयाच्या रस्ते बांधणीबाबत मार्गदर्शक सूचना',
      'जिला नियोजन समिति की सड़क निधि (लेखाशीर्ष 3054 और 5054) से सड़क निर्माण के लिए मार्गदर्शक सूचनाएं',
    ),
    gr_no: 'जिवायो-2015/प्र.क्र.191/पंरा-8', gr_date: '2016-09-03',
    summary: T(
      'Rules for spending District Annual Plan money on village roads (head 3054, rural roads) and other district roads (head 5054), done by the Zilla Parishad. The Zilla Parishad must make a taluka-wise priority list of roads, based on road condition (PCI), and get it approved by December for the next year. Works must not be split into small pieces to avoid tenders.',
      'जिल्हा वार्षिक योजनेतील निधी ग्रामीण मार्ग (लेखाशीर्ष 3054) व इतर जिल्हा मार्ग (लेखाशीर्ष 5054) यांच्या कामांवर कसा खर्च करायचा, याच्या सूचना. कामे जिल्हा परिषदेमार्फत होतात. जिल्हा परिषदेने रस्त्यांच्या स्थितीनुसार (PCI) तालुकानिहाय प्राधान्यक्रम यादी करून पुढील वर्षासाठी डिसेंबरपर्यंत मान्यता घ्यायची आहे. निविदा टाळण्यासाठी कामांचे तुकडे पाडू नयेत.',
      'जिला वार्षिक योजना की निधि ग्रामीण मार्ग (लेखाशीर्ष 3054) और अन्य जिला मार्ग (लेखाशीर्ष 5054) के कामों पर कैसे खर्च हो, इसकी सूचनाएं. काम जिला परिषद के जरिए होते हैं. जिला परिषद को सड़कों की हालत (PCI) के आधार पर तालुकावार प्राथमिकता सूची बनाकर अगले वर्ष के लिए दिसंबर तक मंजूरी लेनी है. निविदा से बचने के लिए कामों के टुकड़े न करें.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s323af4b45f1e166141a790d1a3126e77a/uploads/2025/08/202508121730717060.pdf',
    verifiedFrom: 'Base GR number and date read as the reference in two later GRs opened from the District Annual Plan GR list on plan.maharashtra.gov.in (revised order of 29 October 2016, code 201610261324118320, linked; and corrigendum of 15 February 2022). Priority lists, December deadline and no-splitting rule read in the 29 October 2016 order. Base GR itself not opened.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'A revised order of 29 October 2016 (same number) made the priority lists apply from 2017-18. A corrigendum of 15 February 2022 (जिवायो-2015/प्र.क्र.191 (भाग-3)/बांध-3, code 202202141324064020) allows repair, not only rebuilding, of weak bridges and culverts on rural roads and other district roads. In Konkan it allows repair of narrow footbridges (साकव), and where possible a one-lane bridge about 4.25 m wide in their place.',
      '29 ऑक्टोबर 2016 च्या सुधारित आदेशाने (त्याच क्रमांकाने) प्राधान्यक्रम याद्या 2017-18 पासून लागू केल्या. 15 फेब्रुवारी 2022 च्या शुद्धीपत्रकाने (जिवायो-2015/प्र.क्र.191 (भाग-3)/बांध-3, सांकेतांक 202202141324064020) ग्रामीण मार्ग व इतर जिल्हा मार्गांवरील कमकुवत पूल व मोऱ्यांची पुनर्बांधणीसोबत दुरुस्तीही करता येते. कोकणात कमकुवत व अरुंद साकवांची दुरुस्ती, आणि शक्य असल्यास त्याऐवजी सुमारे 4.25 मीटर रुंदीचा एकपदरी पूल बांधता येतो.',
      '29 अक्टूबर 2016 के संशोधित आदेश (उसी क्रमांक से) से प्राथमिकता सूचियां 2017-18 से लागू हुईं. 15 फरवरी 2022 के शुद्धिपत्र (जिवायो-2015/प्र.क्र.191 (भाग-3)/बांध-3, सांकेतांक 202202141324064020) से ग्रामीण मार्ग और अन्य जिला मार्गों पर कमजोर पुल और पुलियों का पुनर्निर्माण ही नहीं, मरम्मत भी हो सकती है. कोंकण में कमजोर और संकरे साकव (पैदल पुल) की मरम्मत, और संभव हो तो उनकी जगह लगभग 4.25 मीटर चौड़ा एक लेन का पुल बन सकता है.',
    ),
  },
  {
    id: 'dap_women_child_3_percent_2022', doc_type: 'gr', topic: 'women_child',
    department: T('Women and Child Development Department', 'महिला व बाल विकास विभाग', 'महिला एवं बाल विकास विभाग'),
    title: T(
      'At least 3% of the District Annual Plan (General) kept permanently for women and child empowerment',
      'महिला व बाल सशक्तीकरण योजनेसाठी जिल्हा वार्षिक योजना (सर्वसाधारण) अंतर्गत 3% निधी कायमस्वरुपी उपलब्ध करणेबाबत',
      'महिला एवं बाल सशक्तिकरण योजना के लिए जिला वार्षिक योजना (सामान्य) में 3% निधि स्थायी रूप से उपलब्ध कराने के बारे में',
    ),
    gr_no: 'संकीर्ण-2020/प्र.क्र.131/का-2', gr_date: '2022-01-31', unique_code: '202201311511505330',
    summary: T(
      'Every District Planning Committee must keep at least 3% of its District Annual Plan (General) money for the women and child empowerment umbrella scheme. Works include Anganwadi buildings, their water supply, electricity, kitchen, repairs and compound walls, a district Women and Child Development Bhavan, and buildings or stalls for women\'s self-help groups. The Collector gives administrative approval; technical sanction comes from the Public Works Department.',
      'प्रत्येक जिल्हा नियोजन समितीने जिल्हा वार्षिक योजना (सर्वसाधारण) निधीपैकी किमान 3% निधी महिला व बाल सशक्तीकरण छत्र योजनेसाठी राखून ठेवायचा आहे. यात अंगणवाडी इमारती, त्यांचा पाणीपुरवठा, वीज, स्वयंपाकघर, दुरुस्ती व संरक्षक भिंत, जिल्हा महिला व बाल विकास भवन, आणि महिला बचत गटांसाठी इमारती किंवा गाळे अशी कामे येतात. प्रशासकीय मान्यता जिल्हाधिकारी देतात; तांत्रिक मान्यता सार्वजनिक बांधकाम विभागाकडून मिळते.',
      'हर जिला नियोजन समिति को जिला वार्षिक योजना (सामान्य) की निधि में से कम से कम 3% महिला एवं बाल सशक्तिकरण छत्र योजना के लिए रखना है. इसमें आंगनवाड़ी भवन, उनकी जल आपूर्ति, बिजली, रसोई, मरम्मत और चारदीवारी, जिला महिला एवं बाल विकास भवन, और महिला बचत समूहों के लिए भवन या दुकानें जैसे काम आते हैं. प्रशासकीय मान्यता जिलाधिकारी देते हैं; तांत्रिक मान्यता लोक निर्माण विभाग से मिलती है.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s323af4b45f1e166141a790d1a3126e77a/uploads/2025/08/20250812776657335.pdf',
    verifiedFrom: 'GR PDF opened from the District Annual Plan GR list on plan.maharashtra.gov.in; number, date, code and the 3% rule read from it.',
    checkedOn: '2026-12-04',
  },
];
