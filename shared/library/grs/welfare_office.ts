// Protocol towards legislators, citizens' services, grievances and office procedure.
// Every entry was checked on 2026-12-04 against the source named in `verifiedFrom`.
import { T, type LibGr } from '../types';

const GAD = T('General Administration Department', 'सामान्य प्रशासन विभाग', 'सामान्य प्रशासन विभाग');

export const GRS_WELFARE_OFFICE: LibGr[] = [
  {
    id: 'mla_mp_courtesy_2025',
    doc_type: 'circular',
    topic: 'protocol_legislators',
    department: GAD,
    title: T(
      'Respectful and courteous treatment to Members of the Legislature and Parliament (consolidated circular)',
      'विधानमंडळ / संसद सदस्यांना सन्मानाची व सौजन्याची वागणूक देण्याबाबत (एकत्रित परिपत्रक)',
      'विधानमंडल / संसद सदस्यों के साथ सम्मान और सौजन्य का व्यवहार करने के बारे में (एकत्रित परिपत्र)',
    ),
    gr_no: 'जीएडी-32036/42/2025-जीएडी/रवका-1',
    gr_date: '2025-11-20',
    summary: T(
      'Puts the earlier circulars of July 2015 to August 2021 into one. Every office keeps a separate register of letters from MLAs, MLCs and MPs and gives the final reply within 2 months. If that is not possible, the matter goes to the head of department and the representative is told in writing. Office heads keep 2 hours on the first and third Thursday of the month to meet them, and local representatives must be invited to government functions with correct names and seating.',
      'जुलै 2015 ते ऑगस्ट 2021 या काळातील परिपत्रके एकत्र केली आहेत. प्रत्येक कार्यालयाने आमदार, खासदारांच्या पत्रांची स्वतंत्र नोंदवही ठेवावी आणि 2 महिन्यांत अंतिम उत्तर द्यावे. ते शक्य नसल्यास विभागप्रमुखांकडे प्रकरण पाठवून लोकप्रतिनिधींना लेखी कळवावे. कार्यालय प्रमुखांनी महिन्याच्या पहिल्या व तिसऱ्या गुरुवारी 2 तास त्यांच्या भेटीसाठी राखून ठेवावेत. शासकीय कार्यक्रमांना स्थानिक लोकप्रतिनिधींना निमंत्रण द्यावे, नावे अचूक छापावीत व बसण्याची योग्य व्यवस्था करावी.',
      'जुलाई 2015 से अगस्त 2021 तक के परिपत्र एक जगह किए गए हैं. हर कार्यालय विधायकों और सांसदों के पत्रों का अलग रजिस्टर रखे और 2 महीने में अंतिम उत्तर दे. यह संभव न हो तो मामला विभाग प्रमुख के पास जाए और जनप्रतिनिधि को लिखित में बताया जाए. कार्यालय प्रमुख महीने के पहले और तीसरे गुरुवार को 2 घंटे उनसे मिलने के लिए रखें. सरकारी कार्यक्रमों में स्थानीय जनप्रतिनिधियों को निमंत्रण दें, नाम सही छापें और बैठने की उचित व्यवस्था करें.',
    ),
    url: 'https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/Marathi/202604281126359307.pdf',
    verifiedFrom:
      'Number and date of the 20 November 2025 circular are printed in the official corrigendum of 28 April 2026 (PDF opened on gr.maharashtra.gov.in, this link). Contents (2 months reply, register, first and third Thursday, invitations, July 2015 to August 2021 circulars merged) cross-checked in ThePrint (PTI), Deccan Herald, Scroll and Free Press Journal reports of 20 and 21 November 2025. The 2025 circular PDF itself was not opened.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'Corrigendum dated 28 April 2026 (code 202604281126359307) replaced paragraph 1.2. Officers need not stand up to greet a representative who has been convicted, who is called as a party to an inquiry or hearing, or who has come for election work such as filing a nomination. In these cases he or she is treated like any citizen.',
      'दिनांक 28 एप्रिल 2026 च्या शुद्धिपत्रकाने (सांकेतांक 202604281126359307) परिच्छेद 1.2 बदलला आहे. लोकप्रतिनिधी दोषसिद्ध असेल, चौकशी किंवा सुनावणीसाठी पक्षकार म्हणून आला असेल, किंवा नामनिर्देशनपत्र भरणे यासारख्या निवडणूक कामासाठी आला असेल, तर अधिकाऱ्यांनी उभे राहून अभिवादन करणे आवश्यक नाही. अशा वेळी त्यांना सर्वसामान्य नागरिकाप्रमाणे वागणूक द्यावी.',
      'दिनांक 28 अप्रैल 2026 के शुद्धिपत्र (संकेतांक 202604281126359307) से परिच्छेद 1.2 बदला गया है. जनप्रतिनिधि दोषसिद्ध हो, जांच या सुनवाई में पक्षकार के रूप में आया हो, या नामांकन भरने जैसे चुनाव कार्य के लिए आया हो, तो अधिकारियों का खड़े होकर अभिवादन करना आवश्यक नहीं है. ऐसे समय उनसे आम नागरिक जैसा व्यवहार किया जाए.',
    ),
  },
  {
    id: 'rts_act_2015',
    doc_type: 'act_rule',
    topic: 'office_procedure',
    department: GAD,
    title: T(
      'Maharashtra Right to Public Services Act, 2015',
      'महाराष्ट्र लोकसेवा हक्क अधिनियम, 2015',
      'महाराष्ट्र लोक सेवा अधिकार अधिनियम, 2015',
    ),
    gr_no: 'Maharashtra Act No. XXXI of 2015',
    summary: T(
      'Gives every eligible person the right to get notified government services, such as certificates, within the fixed time (section 4). If the service is refused or late, a first appeal can be made within 30 days, then a second appeal, then an appeal to the State Right to Service Commission within 60 days (section 18). The officer at fault can be fined ₹ 500 to ₹ 5,000 (section 10).',
      'दाखले यांसारख्या अधिसूचित शासकीय सेवा ठरलेल्या मुदतीत मिळण्याचा हक्क प्रत्येक पात्र व्यक्तीला देतो (कलम 4). सेवा नाकारली किंवा उशीर झाला तर 30 दिवसांत प्रथम अपील, नंतर द्वितीय अपील आणि त्यानंतर 60 दिवसांत राज्य लोकसेवा हक्क आयोगाकडे अपील करता येते (कलम 18). दोषी अधिकाऱ्याला ₹ 500 ते ₹ 5,000 दंड होऊ शकतो (कलम 10).',
      'प्रमाणपत्र जैसी अधिसूचित सरकारी सेवाएं तय समय में पाने का अधिकार हर पात्र व्यक्ति को देता है (धारा 4). सेवा नकारी जाए या देर हो तो 30 दिन में प्रथम अपील, फिर द्वितीय अपील और उसके बाद 60 दिन में राज्य सेवा अधिकार आयोग में अपील की जा सकती है (धारा 18). दोषी अधिकारी पर ₹ 500 से ₹ 5,000 तक दंड लग सकता है (धारा 10).',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s3e14d02262d6510598edccb6180462efd/uploads/2025/06/20250602775046679.pdf',
    verifiedFrom: 'Act text (as modified up to 20 March 2018) opened on a district website file store (cdnbbsr.s3waas.gov.in); sections 4, 9, 10 and 18 read there. India Code record https://www.indiacode.nic.in/handle/123456789/19708 also opened (Act 31 of 2015).',
    checkedOn: '2026-12-04',
  },
  {
    id: 'rti_act_2005',
    doc_type: 'act_rule',
    topic: 'office_procedure',
    department: T('Government of India (Central Act)', 'भारत सरकार (केंद्रीय अधिनियम)', 'भारत सरकार (केंद्रीय अधिनियम)'),
    title: T('Right to Information Act, 2005', 'माहितीचा अधिकार अधिनियम, 2005', 'सूचना का अधिकार अधिनियम, 2005'),
    gr_no: 'Act No. 22 of 2005',
    gr_date: '2005-06-15',
    summary: T(
      'Any citizen can ask a public office for information without giving a reason. The reply must come within 30 days, and within 48 hours when life or liberty is involved (section 7). First appeal within 30 days, second appeal to the Information Commission within 90 days (section 19). The officer can be fined ₹ 250 a day, up to ₹ 25,000 (section 20). Below poverty line applicants pay no fee.',
      'कोणताही नागरिक कारण न सांगता सार्वजनिक प्राधिकरणाकडे माहिती मागू शकतो. उत्तर 30 दिवसांत द्यावे लागते. जीवित किंवा स्वातंत्र्याचा प्रश्न असेल तर 48 तासांत (कलम 7). प्रथम अपील 30 दिवसांत, द्वितीय अपील माहिती आयोगाकडे 90 दिवसांत (कलम 19). अधिकाऱ्याला दिवसाला ₹ 250, जास्तीत जास्त ₹ 25,000 दंड होऊ शकतो (कलम 20). दारिद्र्यरेषेखालील अर्जदाराला शुल्क नाही.',
      'कोई भी नागरिक कारण बताए बिना सार्वजनिक प्राधिकरण से सूचना मांग सकता है. उत्तर 30 दिन में देना होता है. जीवन या स्वतंत्रता का मामला हो तो 48 घंटे में (धारा 7). प्रथम अपील 30 दिन में, द्वितीय अपील सूचना आयोग में 90 दिन में (धारा 19). अधिकारी पर प्रतिदिन ₹ 250, अधिकतम ₹ 25,000 दंड लग सकता है (धारा 20). गरीबी रेखा से नीचे के आवेदक को शुल्क नहीं.',
    ),
    url: 'https://www.heavyindustries.gov.in/sites/default/files/2023-10/rti_act_2005.pdf',
    verifiedFrom: 'Text of the Act opened on a Government of India ministry website (heavyindustries.gov.in). Sections 7, 19 and 20 read there. The 2026 State rules and their stay: SCC Online (29 June 2026) and Free Press Journal (2 July 2026) reports agree; the Gazette copy was not opened.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'The application fee and copy charges in Maharashtra are fixed by the State rules. New Maharashtra Right to Information Rules were notified on 12 June 2026 with higher fees, but news reports of 2 July 2026 say the Government put them on hold. Confirm the fee with the office before applying.',
      'महाराष्ट्रात अर्जाचे शुल्क व प्रतींचे दर राज्याच्या नियमांनुसार ठरतात. दिनांक 12 जून 2026 रोजी वाढीव शुल्कासह नवे महाराष्ट्र माहितीचा अधिकार नियम अधिसूचित झाले. मात्र शासनाने त्यांना स्थगिती दिल्याचे 2 जुलै 2026 च्या बातम्यांत म्हटले आहे. अर्ज करण्यापूर्वी शुल्क संबंधित कार्यालयात विचारून घ्यावे.',
      'महाराष्ट्र में आवेदन शुल्क और प्रतियों की दरें राज्य के नियमों से तय होती हैं. दिनांक 12 जून 2026 को बढ़े हुए शुल्क के साथ नए महाराष्ट्र सूचना का अधिकार नियम अधिसूचित हुए. लेकिन 2 जुलाई 2026 की खबरों के अनुसार सरकार ने उन पर रोक लगाई है. आवेदन से पहले शुल्क संबंधित कार्यालय से पूछ लें.',
    ),
  },
  {
    id: 'transfers_delay_act_2005',
    doc_type: 'act_rule',
    topic: 'office_procedure',
    department: GAD,
    title: T(
      'Maharashtra Government Servants Regulation of Transfers and Prevention of Delay in Discharge of Official Duties Act, 2005',
      'महाराष्ट्र शासकीय कर्मचाऱ्यांच्या बदल्यांचे विनियमन आणि शासकीय कर्तव्ये पार पाडताना होणाऱ्या विलंबास प्रतिबंध अधिनियम, 2005',
      'महाराष्ट्र सरकारी कर्मचारियों के तबादलों का विनियमन और सरकारी कर्तव्य निभाने में विलंब की रोकथाम अधिनियम, 2005',
    ),
    gr_no: 'Maharashtra Act No. 21 of 2006',
    gr_date: '2006-05-12',
    summary: T(
      'The normal tenure in a post is 3 years (section 3). No file should stay with an employee for more than 7 working days. A decision must come within 45 days, or within 3 months when another department has to be consulted (section 10). Wilful delay is a ground for disciplinary action. Use it when a file or application is kept pending.',
      'एका पदावरील सर्वसाधारण कालावधी 3 वर्षे आहे (कलम 3). कोणतीही नस्ती कर्मचाऱ्याकडे 7 कामकाजाच्या दिवसांपेक्षा जास्त प्रलंबित राहू नये. निर्णय 45 दिवसांत, आणि दुसऱ्या विभागाचा अभिप्राय लागत असेल तर 3 महिन्यांत व्हावा (कलम 10). जाणूनबुजून केलेला विलंब शिस्तभंगाच्या कारवाईस पात्र ठरतो. नस्ती किंवा अर्ज प्रलंबित ठेवला जातो तेव्हा याचा आधार घ्यावा.',
      'एक पद पर सामान्य कार्यकाल 3 वर्ष है (धारा 3). कोई भी फाइल कर्मचारी के पास 7 कार्य दिवस से अधिक लंबित नहीं रहनी चाहिए. निर्णय 45 दिन में, और दूसरे विभाग की राय जरूरी हो तो 3 महीने में होना चाहिए (धारा 10). जानबूझकर की गई देरी पर अनुशासनात्मक कार्रवाई हो सकती है. फाइल या आवेदन लंबित रखा जाए तब इसका आधार लें.',
    ),
    url: 'https://indiacode.nic.in/bitstream/123456789/16731/1/28._the_mah._govt._servants_regulation_of_transfers..._act%2C_2005.pdf',
    verifiedFrom: 'India Code record (Act 21 of 2006, enacted 12 May 2006) and the Act PDF on indiacode.nic.in opened (text as modified up to 17 July 2018). Sections 3, 8 and 10 read there. 2026 Ordinance and L.C. Bill IX of 2026 (which replaces it) opened on prsindia.org.',
    checkedOn: '2026-12-04',
    amendedNote: T(
      'The text on India Code is as amended up to 17 July 2018. Ordinance V of 2026 (27 May 2026) changed section 4: because of Census 2027 work, the general transfers of 2026 had to be made by 30 June 2026. An amendment Bill (L.C. Bill IX of 2026) was brought to replace the Ordinance. The time limits in section 10 were not changed.',
      'India Code वरील मजकूर 17 जुलै 2018 पर्यंतच्या सुधारणांसह आहे. सन 2026 चा अध्यादेश क्रमांक 5 (दिनांक 27 मे 2026) याने कलम 4 बदलले. जनगणना 2027 च्या कामामुळे सन 2026 च्या सर्वसाधारण बदल्या 30 जून 2026 पर्यंत करायच्या होत्या. हा अध्यादेश बदलण्यासाठी सुधारणा विधेयक (वि.प. विधेयक क्रमांक 9, 2026) आणले गेले. कलम 10 मधील कालमर्यादा बदललेल्या नाहीत.',
      'India Code पर पाठ 17 जुलाई 2018 तक के संशोधनों के साथ है. सन 2026 के अध्यादेश क्रमांक 5 (दिनांक 27 मई 2026) ने धारा 4 बदली. जनगणना 2027 के काम के कारण सन 2026 के सामान्य तबादले 30 जून 2026 तक करने थे. इस अध्यादेश की जगह लेने के लिए संशोधन विधेयक (वि.प. विधेयक क्रमांक 9, 2026) लाया गया. धारा 10 की समय सीमा नहीं बदली.',
    ),
  },
  {
    id: 'lokshahi_din',
    doc_type: 'circular',
    topic: 'office_procedure',
    department: GAD,
    title: T(
      'Lokshahi Din at taluka, district / municipal corporation, division and Mantralaya level',
      'तालुका, जिल्हा / महानगरपालिका, विभागीय व मंत्रालय स्तरावरील लोकशाही दिन',
      'तालुका, जिला / महानगरपालिका, विभागीय और मंत्रालय स्तर पर लोकशाही दिन',
    ),
    summary: T(
      'A fixed day each month when officers hear citizens\' personal complaints. Taluka: third Monday. Collector and Municipal Commissioner: first Monday. Divisional Commissioner: second Monday. Mantralaya: first Monday. The application must be in the set form, in 2 copies, given 15 days before. Court matters and service or establishment matters are not taken.',
      'दर महिन्याला ठरलेल्या दिवशी अधिकारी नागरिकांच्या वैयक्तिक तक्रारी ऐकतात. तालुका स्तर: तिसरा सोमवार. जिल्हाधिकारी व महानगरपालिका आयुक्त: पहिला सोमवार. विभागीय आयुक्त: दुसरा सोमवार. मंत्रालय: पहिला सोमवार. अर्ज विहित नमुन्यात, 2 प्रतींत, 15 दिवस आधी द्यावा लागतो. न्यायप्रविष्ट बाबी आणि सेवा किंवा आस्थापनाविषयक बाबी स्वीकारल्या जात नाहीत.',
      'हर महीने तय दिन पर अधिकारी नागरिकों की व्यक्तिगत शिकायतें सुनते हैं. तालुका स्तर: तीसरा सोमवार. जिलाधिकारी और महानगरपालिका आयुक्त: पहला सोमवार. विभागीय आयुक्त: दूसरा सोमवार. मंत्रालय: पहला सोमवार. आवेदन तय नमूने में, 2 प्रतियों में, 15 दिन पहले देना होता है. न्यायालय में चल रहे मामले और सेवा या आस्थापना के मामले नहीं लिए जाते.',
    ),
    url: 'https://palghar.gov.in/?p=23978',
    verifiedFrom:
      'Lokshahi Din page of the Palghar district website opened. That page cites the older circulars of 29 December 1999, 22 July 2002 and 7 November 2007. The later consolidated circular could not be opened, so no number is given here.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'aaple_sarkar_grievance_portal',
    doc_type: 'gr',
    topic: 'office_procedure',
    department: GAD,
    title: T(
      'Grievance Redressal Portal of the State (Aaple Sarkar): complaints to be settled within 21 working days',
      'राज्याची तक्रार निवारण प्रणाली (आपले सरकार): तक्रारींचे 21 कामकाजाच्या दिवसांत निवारण',
      'राज्य की शिकायत निवारण प्रणाली (आपले सरकार): शिकायतों का 21 कार्य दिवसों में निवारण',
    ),
    gr_date: '2016-08-24',
    summary: T(
      'A citizen can file a complaint about any department online at grievances.maharashtra.gov.in. The competent authority has to deal with it within 21 working days. If it is not settled in that time, the citizen can contact the Nodal Officer of that office.',
      'नागरिक कोणत्याही विभागाविषयीची तक्रार grievances.maharashtra.gov.in वर ऑनलाइन नोंदवू शकतो. सक्षम अधिकाऱ्याने 21 कामकाजाच्या दिवसांत त्यावर कार्यवाही करायची असते. त्या मुदतीत निवारण झाले नाही तर संबंधित कार्यालयाच्या नोडल अधिकाऱ्याशी संपर्क साधता येतो.',
      'नागरिक किसी भी विभाग के बारे में शिकायत grievances.maharashtra.gov.in पर ऑनलाइन दर्ज कर सकता है. सक्षम अधिकारी को 21 कार्य दिवसों में उस पर कार्रवाई करनी होती है. उस समय में निवारण न हो तो संबंधित कार्यालय के नोडल अधिकारी से संपर्क किया जा सकता है.',
    ),
    url: 'https://parbhani.gov.in/en/service/grievance-redressal-portal/',
    verifiedFrom:
      'Service page of the Parbhani district website opened. It gives the 21 working days limit and cites the Government Resolution dated 24 August 2016, without its number. The GR PDF itself was not opened. GAD circular of 19 April 2024 (code 202404191705145407, copy on mahapolice.gov.in) confirms grievances.maharashtra.gov.in as the Aaple Sarkar grievance portal.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'rts_services_on_aaple_sarkar_2025',
    doc_type: 'circular',
    topic: 'office_procedure',
    department: GAD,
    title: T(
      'All services notified under the Right to Public Services Act to be given online on the Aaple Sarkar portal',
      'महाराष्ट्र लोकसेवा हक्क अधिनियम, 2015 अंतर्गत अधिसूचित सर्व सेवा "आपले सरकार" पोर्टलवर ऑनलाइन उपलब्ध करून देण्याबाबत',
      'महाराष्ट्र लोक सेवा अधिकार अधिनियम, 2015 के तहत अधिसूचित सभी सेवाएं "आपले सरकार" पोर्टल पर ऑनलाइन उपलब्ध कराने के बारे में',
    ),
    gr_no: 'GAD/56/2025-GAD - Lokshahi Din',
    gr_date: '2025-05-02',
    unique_code: '202505021209207907',
    summary: T(
      'Every department, local body, board and university must notify its services under the 2015 Act and give them online on the Aaple Sarkar portal, with deadlines up to 15 September 2025. A head of office who misses the deadline can be charged ₹ 1,000 per service per day from salary. Useful when a service is still given only on paper.',
      'सर्व विभाग, स्थानिक स्वराज्य संस्था, मंडळे व विद्यापीठांनी आपल्या सेवा 2015 च्या अधिनियमाखाली अधिसूचित करून "आपले सरकार" पोर्टलवर ऑनलाइन द्याव्यात. यासाठी 15 सप्टेंबर 2025 पर्यंतच्या मुदती दिल्या आहेत. मुदत न पाळणाऱ्या कार्यालय प्रमुखाच्या वेतनातून प्रति सेवा प्रति दिवस ₹ 1,000 वसूल होऊ शकतात. एखादी सेवा अजून फक्त कागदावर दिली जात असेल तर याचा आधार घ्यावा.',
      'सभी विभाग, स्थानीय निकाय, मंडल और विश्वविद्यालय अपनी सेवाएं 2015 के अधिनियम के तहत अधिसूचित करें और "आपले सरकार" पोर्टल पर ऑनलाइन दें. इसके लिए 15 सितंबर 2025 तक की समय सीमा दी गई है. समय सीमा न मानने वाले कार्यालय प्रमुख के वेतन से प्रति सेवा प्रति दिन ₹ 1,000 वसूल हो सकते हैं. कोई सेवा अब भी केवल कागज पर दी जा रही हो तो इसका आधार लें.',
    ),
    url: 'https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/Marathi/202505021209207907.pdf',
    verifiedFrom: 'Circular PDF opened on gr.maharashtra.gov.in; number, date, code, deadlines and the ₹ 1,000 a day charge read there. Same copy also on sus.ac.in.',
    checkedOn: '2026-12-04',
  },
];
