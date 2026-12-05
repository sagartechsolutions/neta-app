// Hill Area Development Programme (Planning Department).
// Every figure here was read on the official page named in sourceNote on the checkedOn date.
import { T, type FundScheme } from '../types';

export const CORE_HILL_AREA: FundScheme[] = [
  {
    id: 'hill_area_development',
    name: T('Hill Area Development Programme', 'डोंगरी विभाग विकास कार्यक्रम', 'डोंगरी (पहाड़ी) विभाग विकास कार्यक्रम'),
    short: T('Dongri fund', 'डोंगरी विकास निधी', 'डोंगरी विकास निधि'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T('Planning Department', 'नियोजन विभाग', 'नियोजन विभाग'),
    area: ['rural'],
    works: [
      'approach_road', 'bridge_culvert', 'drinking_water', 'health_centre', 'school_building', 'anganwadi', 'community_hall',
      'bandhara', 'irrigation_canal', 'solar_project',
    ],
    about: T(
      'Extra money every year for talukas that the State has declared as hill area, in two groups: full group (poorna gat) and sub group (upgat). Since the order of 13 March 2024 there are 77 full group and 101 sub group talukas in 28 districts. Works taken are roads, small bridges, rural water supply, primary health centres, primary school facilities, anganwadi buildings, samaj mandir and community halls, minor and lift irrigation, and solar-based electricity works. 25% of the money is for education works and 75% for other development works.',
      'राज्य शासनाने डोंगरी म्हणून घोषित केलेल्या तालुक्यांना दरवर्षी मिळणारा अतिरिक्त निधी. तालुके दोन गटांत आहेत: पूर्ण गट व उपगट. 13 मार्च 2024 च्या शासन निर्णयानंतर 28 जिल्ह्यांतील 77 पूर्ण गट व 101 उपगट तालुके यात आहेत. यातून रस्ते, लहान पूल, ग्रामीण पाणीपुरवठा योजना, प्राथमिक आरोग्य केंद्र, प्राथमिक शिक्षणाच्या सुविधा, अंगणवाडी इमारती, समाजमंदिरे व सामाजिक सभागृहे, लघु पाटबंधारे व उपसा सिंचन योजना आणि सौरऊर्जेवर आधारित विद्युत विकासाची कामे घेतली जातात. 25% निधी शिक्षणविषयक कामांसाठी व 75% निधी इतर विकास कामांसाठी असतो.',
      'राज्य सरकार द्वारा डोंगरी (पहाड़ी) घोषित तालुकों को हर साल मिलने वाली अतिरिक्त निधि. तालुके दो गटों में हैं: पूर्ण गट और उपगट. 13 मार्च 2024 के शासन निर्णय के बाद 28 जिलों के 77 पूर्ण गट और 101 उपगट तालुके इसमें हैं. इससे सड़कें, छोटे पुल, ग्रामीण जलापूर्ति योजनाएँ, प्राथमिक स्वास्थ्य केंद्र, प्राथमिक शिक्षा की सुविधाएँ, आंगनवाड़ी भवन, समाज मंदिर और सामुदायिक भवन, लघु सिंचाई और लिफ्ट सिंचाई योजनाएँ तथा सौर ऊर्जा आधारित बिजली के काम लिए जाते हैं. 25% निधि शिक्षा के कामों के लिए और 75% अन्य विकास कामों के लिए होती है.',
    ),
    notFor: T(
      'Only for villages of talukas on the State\'s hill area list. In a sub group taluka only the listed hill villages are covered. Check the list with the District Planning Officer before promising a work.',
      'फक्त शासनाच्या डोंगरी यादीतील तालुक्यांच्या गावांसाठी. उपगट तालुक्यात फक्त यादीतील डोंगरी गावेच पात्र असतात. काम सुचविण्यापूर्वी जिल्हा नियोजन अधिकाऱ्यांकडून यादी तपासावी.',
      'केवल सरकार की डोंगरी सूची के तालुकों के गाँवों के लिए. उपगट तालुके में केवल सूची के डोंगरी गाँव ही पात्र हैं. काम सुझाने से पहले जिला नियोजन अधिकारी से सूची जाँच लें.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'A district committee headed by the Guardian Minister recommends the works from the list of allowed works. MLAs of the hill area, the Zilla Parishad President, the Collector and the Zilla Parishad CEO are among its members. Give the demand to the MLA of the hill taluka or to the District Planning Officer, who is the member-secretary.',
      'पालकमंत्र्यांच्या अध्यक्षतेखालील जिल्हास्तरीय समिती अनुज्ञेय कामांमधून कामांची शिफारस करते. डोंगरी भागातील आमदार, जिल्हा परिषद अध्यक्ष, जिल्हाधिकारी व जिल्हा परिषदेचे मुख्य कार्यकारी अधिकारी हे समितीचे सदस्य आहेत. मागणी डोंगरी तालुक्याच्या आमदारांकडे किंवा समितीचे सदस्य सचिव असलेल्या जिल्हा नियोजन अधिकाऱ्यांकडे द्यावी.',
      'पालक मंत्री की अध्यक्षता वाली जिला स्तरीय समिति अनुमत कामों में से कामों की सिफारिश करती है. डोंगरी क्षेत्र के विधायक, जिला परिषद अध्यक्ष, जिलाधिकारी और जिला परिषद के मुख्य कार्यकारी अधिकारी इसके सदस्य हैं. माँग डोंगरी तालुके के विधायक को या समिति के सदस्य सचिव जिला नियोजन अधिकारी को दें.',
    ),
    sanctionedBy: T(
      'The programme is handled in the District Collector\'s office by the District Planning Officer, after the district committee recommends the works. Ask the District Planning Officer who signs the administrative approval in your district.',
      'जिल्हास्तरीय समितीने कामांची शिफारस केल्यानंतर जिल्हाधिकारी कार्यालयात जिल्हा नियोजन अधिकारी कार्यक्रमाचे कामकाज पाहतात. आपल्या जिल्ह्यात प्रशासकीय मान्यता कोण देते, याची जिल्हा नियोजन अधिकाऱ्यांकडे खात्री करावी.',
      'जिला स्तरीय समिति की सिफारिश के बाद जिलाधिकारी कार्यालय में जिला नियोजन अधिकारी कार्यक्रम का कामकाज देखते हैं. आपके जिले में प्रशासनिक स्वीकृति कौन देता है, यह जिला नियोजन अधिकारी से पूछ लें.',
    ),
    limit: T(
      '₹ 2 crore a year for a full group taluka and ₹ 1 crore a year for a sub group taluka. Each work can be up to ₹ 25 lakh.',
      'पूर्ण गट तालुक्यासाठी वर्षाला ₹ 2 कोटी आणि उपगट तालुक्यासाठी वर्षाला ₹ 1 कोटी. एका कामाची कमाल मर्यादा ₹ 25 लाख.',
      'पूर्ण गट तालुके के लिए साल में ₹ 2 करोड़ और उपगट तालुके के लिए साल में ₹ 1 करोड़. एक काम की अधिकतम सीमा ₹ 25 लाख.',
    ),
    steps: [
      T(
        'Check that the taluka and the village are on the hill area list.',
        'तालुका व गाव डोंगरी यादीत असल्याची खात्री करावी.',
        'जाँच लें कि तालुका और गाँव डोंगरी सूची में हैं.',
      ),
      T(
        'Give the demand with the name of the work, the place and the need to the MLA of the hill taluka or to the District Planning Officer.',
        'कामाचे नाव, ठिकाण व गरज नमूद करून मागणी डोंगरी तालुक्याच्या आमदारांकडे किंवा जिल्हा नियोजन अधिकाऱ्यांकडे द्यावी.',
        'काम का नाम, जगह और ज़रूरत लिखकर माँग डोंगरी तालुके के विधायक या जिला नियोजन अधिकारी को दें.',
      ),
      T(
        'The implementing office (for example Zilla Parishad or Public Works) prepares the estimate with technical sanction.',
        'कार्यान्वयन यंत्रणा (उदा. जिल्हा परिषद किंवा सार्वजनिक बांधकाम) तांत्रिक मान्यतेसह अंदाजपत्रक तयार करते.',
        'कार्यान्वयन एजेंसी (जैसे जिला परिषद या लोक निर्माण) तकनीकी स्वीकृति के साथ प्राक्कलन बनाती है.',
      ),
      T(
        'After administrative approval the money is released and the office gets the work done.',
        'प्रशासकीय मान्यतेनंतर निधी वितरित होतो व यंत्रणा काम करून घेते.',
        'प्रशासनिक स्वीकृति के बाद निधि मिलती है और एजेंसी काम करवाती है.',
      ),
    ],
    papers: [
      T('Letter of demand or recommendation naming the work and the village', 'काम व गावाचा उल्लेख असलेले मागणी किंवा शिफारस पत्र', 'काम और गाँव का उल्लेख करने वाला माँग या सिफारिश पत्र'),
      T('Gram Panchayat resolution', 'ग्रामपंचायतीचा ठराव', 'ग्राम पंचायत का प्रस्ताव'),
      T('Estimate and plan with technical sanction', 'तांत्रिक मान्यतेसह अंदाजपत्रक व आराखडा', 'तकनीकी स्वीकृति सहित प्राक्कलन और नक्शा'),
      T('Proof that the site belongs to the Government or the local body', 'जागा शासनाची किंवा स्थानिक स्वराज्य संस्थेची असल्याचा पुरावा', 'जगह सरकार या स्थानीय निकाय की होने का प्रमाण'),
    ],
    sourceUrl: 'https://divcomnashik.maharashtra.gov.in/%E0%A4%A8%E0%A4%BF%E0%A4%AF%E0%A5%8B%E0%A4%9C%E0%A4%A8-%E0%A4%B6%E0%A4%BE%E0%A4%96%E0%A4%BE/',
    sourceNote: 'Planning Branch page of the Divisional Commissioner, Nashik (works taken, 25% / 75% split, ₹ 2 crore and ₹ 1 crore, district committee). Amounts per taluka, ₹ 25 lakh per work, 77 full and 101 sub group talukas in 28 districts after the order of 13 March 2024, and the district committee recommending works: Planning Department Performance Budget 2025-26. Committee members: planning note of the Divisional Commissioner, Pune. Who signs the administrative approval was not stated in these sources.',
    checkedOn: '2026-12-04',
  },
];
