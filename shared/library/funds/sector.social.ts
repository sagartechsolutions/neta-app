// Funds kept aside for persons with disability. Each entry was checked against the official page named in sourceNote.
import { T, type FundScheme } from '../types';

export const SECTOR_SOCIAL: FundScheme[] = [
  {
    id: 'divyang_5_percent_nidhi',
    name: T(
      '5 percent of the local body\'s own income kept for the welfare of persons with disability',
      'स्थानिक स्वराज्य संस्थेच्या स्वउत्पन्नातील दिव्यांग कल्याणासाठी राखीव 5 टक्के निधी',
      'स्थानीय निकाय की अपनी आय में से दिव्यांग कल्याण के लिए आरक्षित 5 प्रतिशत निधि',
    ),
    short: T('Divyang 5 percent fund', 'दिव्यांग 5 टक्के निधी', 'दिव्यांग 5 प्रतिशत निधि'),
    kind: 'local_body_fund',
    scope: 'maharashtra',
    department: T(
      'Rural Development Department (Zilla Parishad, Panchayat Samiti, Gram Panchayat) and Urban Development Department (Municipal Corporation, Municipal Council, Nagar Panchayat)',
      'ग्राम विकास विभाग (जिल्हा परिषद, पंचायत समिती, ग्रामपंचायत) आणि नगर विकास विभाग (महानगरपालिका, नगरपरिषद, नगरपंचायत)',
      'ग्राम विकास विभाग (जिला परिषद, पंचायत समिति, ग्राम पंचायत) और नगर विकास विभाग (महानगरपालिका, नगर परिषद, नगर पंचायत)',
    ),
    area: ['rural', 'urban'],
    works: ['divyang_senior'],
    about: T(
      'Every Zilla Parishad, Panchayat Samiti, Gram Panchayat, Municipal Corporation, Municipal Council and Nagar Panchayat has to keep 5 percent of its own income for persons with disability. It is spent on common facilities, such as therapy and rehabilitation centres, ramps and barrier-free public buildings, accessible toilets, help to self-help groups of persons with disability, and on help to a person, such as aids and appliances, self-employment, facilities in a house built under a housing scheme, education and marriage incentive.',
      'प्रत्येक जिल्हा परिषद, पंचायत समिती, ग्रामपंचायत, महानगरपालिका, नगरपरिषद व नगरपंचायतीने आपल्या स्वउत्पन्नातील 5 टक्के निधी दिव्यांगांसाठी राखून ठेवणे बंधनकारक आहे. हा निधी सामूहिक सुविधांवर खर्च होतो, उदा. उपचार व पुनर्वसन केंद्र, रॅम्प व अडथळामुक्त सार्वजनिक इमारती, दिव्यांगांसाठी सुलभ शौचालय, दिव्यांग बचत गटांना अर्थसहाय्य. तसेच वैयक्तिक लाभावर खर्च होतो, उदा. सहाय्यक साधने, स्वयंरोजगार, घरकुलातील सुविधा, शिक्षण, विवाह प्रोत्साहन.',
      'हर जिला परिषद, पंचायत समिति, ग्राम पंचायत, महानगरपालिका, नगर परिषद और नगर पंचायत को अपनी आय का 5 प्रतिशत दिव्यांगों के लिए अलग रखना अनिवार्य है. यह निधि सामूहिक सुविधाओं पर खर्च होती है, जैसे उपचार और पुनर्वास केंद्र, रैंप और बाधा-मुक्त सार्वजनिक भवन, दिव्यांगों के लिए सुलभ शौचालय, दिव्यांग स्वयं सहायता समूहों को सहायता. साथ ही व्यक्तिगत लाभ पर खर्च होती है, जैसे सहायक उपकरण, स्वरोजगार, घर की सुविधाएँ, शिक्षा, विवाह प्रोत्साहन.',
    ),
    notFor: T(
      'It cannot be spent on anything other than the welfare of persons with disability. Unspent money does not go back to general use. A Gram Panchayat or Panchayat Samiti can keep it for one more year with the approval of the Chief Executive Officer, after which it goes to the disability welfare fund of the Zilla Parishad. In an urban body it is carried to the next year for the same purpose.',
      'हा निधी दिव्यांग कल्याणाशिवाय इतर कामांवर खर्च करता येत नाही. अखर्चित निधी सर्वसाधारण वापरासाठी परत जात नाही. ग्रामपंचायत व पंचायत समितीला मुख्य कार्यकारी अधिकारी यांच्या मान्यतेने हा निधी एक वर्षापर्यंत ठेवता येतो. त्यानंतर तो जिल्हा परिषदेच्या दिव्यांग कल्याण निधीत जमा होतो. नागरी संस्थेत तो पुढील वर्षी फक्त दिव्यांग कल्याणासाठीच खर्च करावा लागतो.',
      'यह निधि दिव्यांग कल्याण के अलावा किसी और काम पर खर्च नहीं हो सकती. बची निधि सामान्य उपयोग में वापस नहीं जाती. ग्राम पंचायत और पंचायत समिति मुख्य कार्यकारी अधिकारी की मंजूरी से यह निधि एक वर्ष तक रख सकती है. उसके बाद वह जिला परिषद की दिव्यांग कल्याण निधि में जमा होती है. शहरी निकाय में वह अगले वर्ष केवल दिव्यांग कल्याण पर ही खर्च करनी होती है.',
    ),
    ownFundOf: ['sarpanch', 'gram_panchayat_member', 'panchayat_samiti', 'zilla_parishad', 'corporator', 'mayor'],
    whoRecommends: T(
      'The local body itself. Members propose the works and the list of beneficiaries in its meeting.',
      'स्थानिक स्वराज्य संस्था स्वतः. सदस्य सभेत कामे व लाभार्थ्यांची यादी सुचवितात.',
      'स्थानीय निकाय स्वयं. सदस्य बैठक में काम और लाभार्थियों की सूची सुझाते हैं.',
    ),
    sanctionedBy: T(
      'The competent authority of the same local body approves the list of beneficiaries and the rates. A scheme that is not in the Government list needs the approval of the general body.',
      'त्याच स्थानिक स्वराज्य संस्थेचे सक्षम प्राधिकारी लाभार्थी यादी व दर मंजूर करतात. शासनाच्या यादीत नसलेल्या योजनेसाठी सर्वसाधारण सभेची मान्यता लागते.',
      'उसी स्थानीय निकाय का सक्षम प्राधिकारी लाभार्थी सूची और दरें मंजूर करता है. शासन की सूची में न होने वाली योजना के लिए आम सभा की मंजूरी चाहिए.',
    ),
    limit: T(
      '5 percent of the own income of the local body every year.',
      'स्थानिक स्वराज्य संस्थेच्या स्वउत्पन्नाच्या 5 टक्के, दरवर्षी.',
      'स्थानीय निकाय की अपनी आय का 5 प्रतिशत, हर वर्ष.',
    ),
    steps: [
      T(
        'Ask the Gram Sevak, Block Development Officer or the Chief Officer how much 5 percent fund is available this year and how much is unspent from earlier years.',
        'या वर्षी 5 टक्के निधी किती उपलब्ध आहे व मागील वर्षांचा किती अखर्चित आहे, हे ग्रामसेवक, गट विकास अधिकारी किंवा मुख्याधिकारी यांना विचारा.',
        'इस वर्ष 5 प्रतिशत निधि कितनी उपलब्ध है और पिछले वर्षों की कितनी बची है, यह ग्राम सेवक, खंड विकास अधिकारी या मुख्याधिकारी से पूछें.',
      ),
      T(
        'Make the list of persons with disability in the area and note what they need. Choose works or benefits from the Government list.',
        'क्षेत्रातील दिव्यांग व्यक्तींची यादी करा व त्यांच्या गरजा नोंदवा. शासनाच्या यादीतील कामे किंवा लाभ निवडा.',
        'क्षेत्र के दिव्यांग व्यक्तियों की सूची बनाएँ और उनकी ज़रूरतें दर्ज करें. शासन की सूची में से काम या लाभ चुनें.',
      ),
      T(
        'Get the works and the beneficiary list approved in the meeting of the local body.',
        'कामे व लाभार्थी यादी स्थानिक संस्थेच्या सभेत मंजूर करून घ्या.',
        'काम और लाभार्थी सूची स्थानीय निकाय की बैठक में मंजूर करवाएँ.',
      ),
      T(
        'For help to a person, the money goes to the bank account of the beneficiary. The beneficiary has to buy the item within 2 months.',
        'वैयक्तिक लाभाची रक्कम लाभार्थ्याच्या बँक खात्यात जमा होते. लाभार्थ्याने 2 महिन्यांत वस्तू खरेदी करावी लागते.',
        'व्यक्तिगत लाभ की राशि लाभार्थी के बैंक खाते में जाती है. लाभार्थी को 2 महीने में वस्तु खरीदनी होती है.',
      ),
      T(
        'Spend the fund in the same financial year.',
        'निधी त्याच आर्थिक वर्षात खर्च करा.',
        'निधि उसी वित्तीय वर्ष में खर्च करें.',
      ),
    ],
    papers: [
      T('Disability certificate or UDID card of the beneficiary', 'लाभार्थ्याचे दिव्यांगत्व प्रमाणपत्र किंवा यूडीआयडी कार्ड', 'लाभार्थी का दिव्यांगता प्रमाणपत्र या यूडीआईडी कार्ड'),
      T('Application of the beneficiary with proof of residence in the area of the local body', 'स्थानिक संस्थेच्या क्षेत्रातील रहिवासाच्या पुराव्यासह लाभार्थ्याचा अर्ज', 'स्थानीय निकाय के क्षेत्र में निवास के प्रमाण के साथ लाभार्थी का आवेदन'),
      T('Bank account details of the beneficiary', 'लाभार्थ्याच्या बँक खात्याचा तपशील', 'लाभार्थी के बैंक खाते का विवरण'),
      T('Resolution of the local body approving the works and the list', 'कामे व यादी मंजूर करणारा स्थानिक संस्थेचा ठराव', 'काम और सूची मंजूर करने वाला स्थानीय निकाय का प्रस्ताव'),
      T('For a common facility: estimate of the work', 'सामूहिक सुविधेसाठी: कामाचे अंदाजपत्रक', 'सामूहिक सुविधा के लिए: काम का प्राक्कलन'),
    ],
    sourceUrl: 'https://divyangsahayak.maharashtra.gov.in/site/government-resolutions',
    sourceNote: 'GR list on the State disability portal. Opened from it: Rural Development Department GR No. Zipau-2018/Pra.Kra.54/Vitta-3 dated 25 June 2018 (guidelines for the 5 percent fund of Panchayat Raj bodies, lists of common and individual schemes) and Urban Development Department GR dated 30 September 2022, which builds on the GR of 10 May 2018 (5 percent of urban local bodies, unspent money carried forward).',
    checkedOn: '2026-12-04',
  },
];
