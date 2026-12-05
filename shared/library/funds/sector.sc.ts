// Schemes for Scheduled Caste and Nav-Bauddha localities. Each entry was checked against the official page named in sourceNote.
import { T, type FundScheme } from '../types';

export const SECTOR_SC: FundScheme[] = [
  {
    id: 'sc_vasti_vikas',
    name: T(
      'Development of Scheduled Caste and Nav-Bauddha localities (vasti)',
      'अनुसूचित जाती व नवबौद्ध घटकांच्या वस्तीचा विकास करणे',
      'अनुसूचित जाति और नवबौद्ध बस्तियों का विकास',
    ),
    short: T('Dalit Vasti Sudhar scheme', 'दलित वस्ती सुधार योजना', 'दलित बस्ती सुधार योजना'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T('Social Justice and Special Assistance Department', 'सामाजिक न्याय व विशेष सहाय्य विभाग', 'सामाजिक न्याय और विशेष सहायता विभाग'),
    area: ['rural'],
    community: ['sc'],
    works: ['sc_vasti_amenities', 'drinking_water', 'drainage', 'approach_road', 'internal_road', 'electric_supply', 'community_hall'],
    about: T(
      'State scheme run through the Zilla Parishad for basic amenities in village localities of Scheduled Castes and Nav-Bauddhas. Works are taken in this order: water supply, drainage, approach road, internal roads, electricity supply, samaj mandir, then a Constitution hall (Samvidhan Sabhagruha) and paver blocks.',
      'ग्रामीण भागातील अनुसूचित जाती व नवबौद्ध वस्त्यांमध्ये मूलभूत सुविधा देण्यासाठी जिल्हा परिषदेमार्फत राबविली जाणारी राज्य योजना. कामांचा प्राधान्यक्रम: पाणीपुरवठा, मलनिःसारण, जोड रस्ते, अंतर्गत रस्ते, वीजपुरवठा, समाज मंदिर, त्यानंतर संविधान सभागृह व पेव्हर ब्लॉक.',
      'ग्रामीण क्षेत्र की अनुसूचित जाति और नवबौद्ध बस्तियों में मूलभूत सुविधाओं के लिए जिला परिषद के माध्यम से चलने वाली राज्य योजना. कामों का क्रम: जलापूर्ति, मल निकासी, संपर्क सड़क, अंदरूनी सड़कें, बिजली आपूर्ति, समाज मंदिर, उसके बाद संविधान सभागृह और पेवर ब्लॉक.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Gram Panchayat, by a resolution, for a locality that is in the Zilla Parishad list of declared localities and in its comprehensive plan. The proposal goes through the Panchayat Samiti (Block Development Officer).',
      'जिल्हा परिषदेने घोषित केलेल्या व बृहत आराखड्यात असलेल्या वस्तीसाठी ग्रामपंचायत ठराव करून प्रस्ताव देते. प्रस्ताव पंचायत समितीमार्फत (गट विकास अधिकारी) जातो.',
      'जिला परिषद द्वारा घोषित और बृहत आराखड़े में शामिल बस्ती के लिए ग्राम पंचायत प्रस्ताव पारित कर भेजती है. प्रस्ताव पंचायत समिति (खंड विकास अधिकारी) के माध्यम से जाता है.',
    ),
    sanctionedBy: T(
      'Zilla Parishad. The proposal is sent to the District Social Welfare Officer of the Zilla Parishad.',
      'जिल्हा परिषद. प्रस्ताव जिल्हा समाज कल्याण अधिकारी, जिल्हा परिषद यांच्याकडे सादर होतो.',
      'जिला परिषद. प्रस्ताव जिला समाज कल्याण अधिकारी, जिला परिषद को भेजा जाता है.',
    ),
    limit: T(
      'Grant for one locality by its population (GR dated 6 October 2021): 10 to 25 people ₹ 4 lakh, 26 to 50 ₹ 10 lakh, 51 to 100 ₹ 16 lakh, 101 to 150 ₹ 24 lakh, 151 to 300 ₹ 30 lakh, 301 and above ₹ 40 lakh.',
      'वस्तीच्या लोकसंख्येनुसार अनुदान (शासन निर्णय दि. 6 ऑक्टोबर 2021): 10 ते 25 लोकसंख्या ₹ 4 लाख, 26 ते 50 ₹ 10 लाख, 51 ते 100 ₹ 16 लाख, 101 ते 150 ₹ 24 लाख, 151 ते 300 ₹ 30 लाख, 301 च्या पुढे ₹ 40 लाख.',
      'बस्ती की जनसंख्या के अनुसार अनुदान (शासन निर्णय दि. 6 अक्टूबर 2021): 10 से 25 जनसंख्या ₹ 4 लाख, 26 से 50 ₹ 10 लाख, 51 से 100 ₹ 16 लाख, 101 से 150 ₹ 24 लाख, 151 से 300 ₹ 30 लाख, 301 से अधिक ₹ 40 लाख.',
    ),
    steps: [
      T(
        'Check with the Panchayat Samiti or the Zilla Parishad Social Welfare office that the locality is in the declared list and in the comprehensive plan, and how much grant is still unused for it.',
        'वस्ती घोषित यादीत व बृहत आराखड्यात आहे का, आणि तिच्या अनुदानापैकी किती शिल्लक आहे, हे पंचायत समिती किंवा जिल्हा परिषद समाज कल्याण कार्यालयात तपासा.',
        'पंचायत समिति या जिला परिषद समाज कल्याण कार्यालय में जाँचें कि बस्ती घोषित सूची और बृहत आराखड़े में है या नहीं, और उसके अनुदान में कितना शेष है.',
      ),
      T(
        'Pass a resolution in the Gram Panchayat monthly meeting naming the work, as asked by the residents and as per the priority order.',
        'वस्तीतील नागरिकांच्या मागणीनुसार व प्राधान्यक्रमानुसार काम निश्चित करून ग्रामपंचायतीच्या मासिक सभेत ठराव करा.',
        'बस्ती के नागरिकों की माँग और प्राथमिकता क्रम के अनुसार काम तय कर ग्राम पंचायत की मासिक सभा में प्रस्ताव पारित करें.',
      ),
      T(
        'Get the estimate (andajpatrak) prepared and attach the site map and photographs.',
        'कामाचे अंदाजपत्रक तयार करून घ्या. जागेचा नकाशा व छायाचित्रे जोडा.',
        'काम का प्राक्कलन (अंदाजपत्रक) बनवाएँ. स्थल का नक्शा और फोटो जोड़ें.',
      ),
      T(
        'Send the proposal to the Panchayat Samiti. It sends it with its recommendation to the District Social Welfare Officer, Zilla Parishad.',
        'प्रस्ताव पंचायत समितीकडे पाठवा. पंचायत समिती तो शिफारशीसह जिल्हा समाज कल्याण अधिकारी, जिल्हा परिषद यांच्याकडे पाठवते.',
        'प्रस्ताव पंचायत समिति को भेजें. पंचायत समिति उसे अपनी सिफारिश के साथ जिला समाज कल्याण अधिकारी, जिला परिषद को भेजती है.',
      ),
      T(
        'After administrative approval and release of the grant, complete the work and give the utilisation certificate.',
        'प्रशासकीय मान्यता व निधी मिळाल्यानंतर काम पूर्ण करून उपयोगिता प्रमाणपत्र सादर करा.',
        'प्रशासकीय मान्यता और निधि मिलने के बाद काम पूरा कर उपयोगिता प्रमाणपत्र दें.',
      ),
    ],
    papers: [
      T('Application of the residents of the declared locality asking for the work', 'घोषित वस्तीतील नागरिकांचा कामाच्या मागणीचा अर्ज', 'घोषित बस्ती के नागरिकों का काम की माँग का आवेदन'),
      T('Gram Panchayat resolution', 'ग्रामपंचायत ठराव', 'ग्राम पंचायत का प्रस्ताव'),
      T('Estimate of the work', 'कामाचे अंदाजपत्रक', 'काम का प्राक्कलन'),
      T('Map and photographs of the site, and the site extract', 'कामाच्या जागेचा नकाशा, छायाचित्रे व जागेचा उतारा', 'कार्य स्थल का नक्शा, फोटो और जगह का उतारा'),
      T('Details of works sanctioned earlier in the same locality', 'त्याच वस्तीत यापूर्वी मंजूर झालेल्या कामांचा तपशील', 'उसी बस्ती में पहले मंजूर कामों का विवरण'),
      T('The five-year comprehensive plan of works for the locality', 'वस्तीचा पंचवार्षिक बृहत आराखडा', 'बस्ती का पंचवार्षिक बृहत आराखड़ा'),
    ],
    sourceUrl: 'https://socialwelfare.maharashtra.gov.in/scheme/%E0%A4%85%E0%A4%A8%E0%A5%81%E0%A4%B8%E0%A5%82%E0%A4%9A%E0%A4%BF%E0%A4%A4-%E0%A4%9C%E0%A4%BE%E0%A4%A4%E0%A5%80-%E0%A4%B5-%E0%A4%A8%E0%A4%B5%E0%A4%AC%E0%A5%8C%E0%A4%A7%E0%A5%8D%E0%A4%A6-%E0%A4%98-2/',
    sourceNote: 'Commissionerate of Social Welfare scheme page (updated 27 June 2025), citing GR No. Sankirna-2021/Pra.Kra.79/Ajak dated 6 October 2021 and GR dated 5 December 2011. Proposal route (Gram Panchayat, Panchayat Samiti, District Social Welfare Officer) and papers seen on the Kolhapur Zilla Parishad Social Welfare scheme sheet (June 2025).',
    checkedOn: '2026-12-04',
  },
  {
    id: 'ambedkar_samajik_vikas',
    name: T(
      'Bharat Ratna Dr. Babasaheb Ambedkar Social Development Scheme',
      'भारतरत्न डॉ. बाबासाहेब आंबेडकर सामाजिक विकास योजना',
      'भारतरत्न डॉ. बाबासाहेब आंबेडकर सामाजिक विकास योजना',
    ),
    short: T('Ambedkar Samajik Vikas Yojana', 'आंबेडकर सामाजिक विकास योजना', 'आंबेडकर सामाजिक विकास योजना'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T('Social Justice and Special Assistance Department', 'सामाजिक न्याय व विशेष सहाय्य विभाग', 'सामाजिक न्याय और विशेष सहायता विभाग'),
    area: ['rural', 'urban'],
    community: ['sc'],
    works: ['sc_vasti_amenities', 'drinking_water', 'drainage', 'approach_road', 'internal_road', 'public_toilet', 'community_hall', 'library_study', 'crematorium', 'gym'],
    about: T(
      'State scheme for development works in Scheduled Caste and Nav-Bauddha localities of towns and villages, taken up on the suggestion of elected representatives and approved at the State Government level. Examples of works: water supply, drainage, approach and internal roads, public toilets, samaj mandir, library, study room, crematorium, gymnasium, storm water drains, Dhamma and Vipassana centres.',
      'शहरी व ग्रामीण भागातील अनुसूचित जाती व नवबौद्ध वस्त्यांमध्ये लोकप्रतिनिधींनी सुचविलेली विकास कामे राज्य शासन स्तरावरून मंजूर करण्याची योजना. उदाहरणार्थ: पाणीपुरवठा, मलनिःसारण, पोहोच रस्ते, अंतर्गत रस्ते, सार्वजनिक शौचालय, गटारे, समाज मंदिर, वाचनालय, अभ्यासिका, स्मशानभूमी विकास, व्यायामशाळा, पावसाच्या पाण्याचा निचरा, धम्म केंद्र व विपश्यना केंद्र.',
      'शहरी और ग्रामीण क्षेत्र की अनुसूचित जाति और नवबौद्ध बस्तियों में जनप्रतिनिधियों द्वारा सुझाए गए विकास कार्य राज्य शासन स्तर से मंजूर करने की योजना. उदाहरण: जलापूर्ति, मल निकासी, पहुँच मार्ग, अंदरूनी सड़कें, सार्वजनिक शौचालय, नालियाँ, समाज मंदिर, वाचनालय, अध्ययन कक्ष, श्मशान विकास, व्यायामशाला, वर्षा जल निकासी, धम्म केंद्र और विपश्यना केंद्र.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'A sitting MP or MLA, or a member or office bearer of a local self-government body. Only proposals that come with such a recommendation are considered.',
      'विद्यमान खासदार, आमदार किंवा स्थानिक स्वराज्य संस्थेचे सदस्य व पदाधिकारी. अशा शिफारशीसह आलेले प्रस्तावच विचारात घेतले जातात.',
      'वर्तमान सांसद, विधायक या स्थानीय स्वराज्य संस्था के सदस्य और पदाधिकारी. ऐसी सिफारिश के साथ आए प्रस्तावों पर ही विचार होता है.',
    ),
    sanctionedBy: T(
      'State Government, Social Justice and Special Assistance Department. The district contact is the Assistant Commissioner, Social Welfare.',
      'राज्य शासन, सामाजिक न्याय व विशेष सहाय्य विभाग. जिल्ह्यात संपर्क: सहाय्यक आयुक्त, समाज कल्याण.',
      'राज्य शासन, सामाजिक न्याय और विशेष सहायता विभाग. जिले में संपर्क: सहायक आयुक्त, समाज कल्याण.',
    ),
    limit: T(
      'The department page says each work gets a grant between ₹ 1 crore and ₹ 15 crore. Small works below ₹ 1 crore do not fit this scheme.',
      'विभागाच्या योजना पानानुसार प्रत्येक काम ₹ 1 कोटी ते ₹ 15 कोटी अनुदानाच्या मर्यादेत घेतले जाते. ₹ 1 कोटीपेक्षा लहान कामे या योजनेत बसत नाहीत.',
      'विभाग के योजना पृष्ठ के अनुसार हर काम ₹ 1 करोड़ से ₹ 15 करोड़ अनुदान की सीमा में लिया जाता है. ₹ 1 करोड़ से छोटे काम इस योजना में नहीं आते.',
    ),
    steps: [
      T(
        'Choose a work inside a Scheduled Caste or Nav-Bauddha locality and get its estimate and site papers ready through the local body or the works department.',
        'अनुसूचित जाती किंवा नवबौद्ध वस्तीतील काम निश्चित करा. स्थानिक स्वराज्य संस्था किंवा बांधकाम यंत्रणेकडून अंदाजपत्रक व जागेची कागदपत्रे तयार करून घ्या.',
        'अनुसूचित जाति या नवबौद्ध बस्ती के भीतर का काम तय करें. स्थानीय निकाय या निर्माण विभाग से प्राक्कलन और जगह के कागज़ तैयार करवाएँ.',
      ),
      T(
        'Give a recommendation letter of the MP, MLA or local body member for the work.',
        'कामासाठी खासदार, आमदार किंवा स्थानिक स्वराज्य संस्थेच्या सदस्याचे शिफारस पत्र द्या.',
        'काम के लिए सांसद, विधायक या स्थानीय निकाय के सदस्य का सिफारिश पत्र दें.',
      ),
      T(
        'Submit the proposal to the Assistant Commissioner, Social Welfare of the district, who sends it onward to the Government.',
        'प्रस्ताव जिल्ह्याच्या सहाय्यक आयुक्त, समाज कल्याण यांच्याकडे सादर करा. तेथून तो शासनाकडे जातो.',
        'प्रस्ताव जिले के सहायक आयुक्त, समाज कल्याण के पास जमा करें. वहाँ से वह शासन को जाता है.',
      ),
      T(
        'After the Government order approving the work, follow up with the implementing agency for technical sanction, tender and work order.',
        'कामास मंजुरीचा शासन आदेश निघाल्यानंतर तांत्रिक मान्यता, निविदा व कार्यारंभ आदेशासाठी अंमलबजावणी यंत्रणेकडे पाठपुरावा करा.',
        'काम की मंजूरी का शासन आदेश निकलने के बाद तकनीकी मान्यता, निविदा और कार्यारंभ आदेश के लिए कार्यान्वयन एजेंसी से संपर्क बनाए रखें.',
      ),
    ],
    papers: [
      T('Recommendation letter of the MP, MLA or local body member', 'खासदार, आमदार किंवा स्थानिक स्वराज्य संस्थेच्या सदस्याचे शिफारस पत्र', 'सांसद, विधायक या स्थानीय निकाय सदस्य का सिफारिश पत्र'),
      T('Estimate and plan of the work', 'कामाचे अंदाजपत्रक व आराखडा', 'काम का प्राक्कलन और नक्शा'),
      T('Proof that the site is public land or belongs to the local body', 'जागा सार्वजनिक किंवा स्थानिक स्वराज्य संस्थेच्या मालकीची असल्याचा पुरावा', 'जगह सार्वजनिक या स्थानीय निकाय की होने का प्रमाण'),
      T('Resolution of the Gram Panchayat or urban local body', 'ग्रामपंचायत किंवा नागरी स्थानिक स्वराज्य संस्थेचा ठराव', 'ग्राम पंचायत या शहरी स्थानीय निकाय का प्रस्ताव'),
    ],
    sourceUrl: 'https://sjsa.maharashtra.gov.in/scheme/%E0%A4%AD%E0%A4%BE%E0%A4%B0%E0%A4%A4%E0%A4%B0%E0%A4%A4%E0%A5%8D%E0%A4%A8-%E0%A4%A1%E0%A5%89-%E0%A4%AC%E0%A4%BE%E0%A4%AC%E0%A4%BE%E0%A4%B8%E0%A4%BE%E0%A4%B9%E0%A5%87%E0%A4%AC-%E0%A4%86%E0%A4%82-2/',
    sourceNote: 'Social Justice and Special Assistance Department scheme page (updated 13 April 2025), citing GR No. Davsu-2015/Pra.Kra.347/Ajak dated 9 March 2018 and later GRs of 2021 (corrigendum 28 July 2021, GRs 30 September and 8 October 2021). The ₹ 1 crore to ₹ 15 crore per-work limit is shown under the nature of benefit on the same page.',
    checkedOn: '2026-12-04',
  },
];
