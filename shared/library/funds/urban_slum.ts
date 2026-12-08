// Works in slum areas of cities. Each entry was checked against the official page named in sourceNote.
// (Works in slums can also be taken from the MLA fund: see mla_lad, clause 3.30 of the 2016 guideline.)
import { T, type FundScheme } from '../types';

export const URBAN_SLUM: FundScheme[] = [
  {
    id: 'mumbai_slum_improvement_board',
    name: T(
      'Basic amenities in Mumbai slums through the Mumbai Slum Improvement Board (MHADA)',
      'म्हाडाच्या मुंबई झोपडपट्टी सुधार मंडळामार्फत मुंबईतील झोपडपट्ट्यांमध्ये मूलभूत सुविधा',
      'म्हाडा के मुंबई झोपडपट्टी सुधार मंडल के माध्यम से मुंबई की झुग्गी बस्तियों में मूलभूत सुविधाएँ',
    ),
    short: T('Slum Improvement Board', 'झोपडपट्टी सुधार मंडळ', 'झोपडपट्टी सुधार मंडल'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: T(
      'Housing Department, through MHADA (Mumbai Slum Improvement Board)',
      'गृहनिर्माण विभाग, म्हाडामार्फत (मुंबई झोपडपट्टी सुधार मंडळ)',
      'गृह निर्माण विभाग, म्हाडा के माध्यम से (मुंबई झोपडपट्टी सुधार मंडल)',
    ),
    area: ['urban'],
    // Only slum works: the Board works only in slums of Mumbai, so it should not come up for the same works elsewhere (the works are listed in `about`)
    works: ['slum_improvement'],
    about: T(
      'In Mumbai City and Mumbai Suburban districts, the Mumbai Slum Improvement Board of MHADA builds basic amenities in slums. Works include toilet blocks, water supply, drains and passages, gymnasiums, health centres, balwadis, and retaining walls up to 9 metres high on hill slopes where slums are at risk. The money comes from the local development funds of MLAs, MLCs and MPs, from the district plan of Mumbai City and Mumbai Suburban districts, and from special grants of the State.',
      'मुंबई शहर व मुंबई उपनगर जिल्ह्यांतील झोपडपट्ट्यांमध्ये म्हाडाचे मुंबई झोपडपट्टी सुधार मंडळ मूलभूत सुविधांची कामे करते. यात शौचालये, पाणीपुरवठा, गटारे व पायवाटा, व्यायामशाळा, आरोग्य केंद्र, बालवाडी, तसेच डोंगर उतारावरील धोकादायक झोपडपट्ट्यांसाठी 9 मीटर उंचीपर्यंत संरक्षक भिंत अशी कामे होतात. निधी आमदार, विधान परिषद सदस्य व खासदार यांच्या स्थानिक विकास निधीतून, मुंबई शहर व मुंबई उपनगर जिल्ह्यांच्या जिल्हा वार्षिक योजनेतून आणि शासनाच्या विशेष अनुदानातून मिळतो.',
      'मुंबई शहर और मुंबई उपनगर जिलों की झुग्गी बस्तियों में म्हाडा का मुंबई झोपडपट्टी सुधार मंडल मूलभूत सुविधाओं के काम करता है. इसमें शौचालय, जलापूर्ति, नालियाँ और रास्ते, व्यायामशाला, स्वास्थ्य केंद्र, बालवाड़ी, तथा पहाड़ी ढलान पर खतरे वाली बस्तियों के लिए 9 मीटर ऊँचाई तक सुरक्षा दीवार जैसे काम होते हैं. पैसा विधायक, विधान परिषद सदस्य और सांसद की स्थानीय विकास निधि से, मुंबई शहर और मुंबई उपनगर जिलों की जिला वार्षिक योजना से और राज्य के विशेष अनुदान से आता है.',
    ),
    notFor: T(
      'Only in Mumbai City and Mumbai Suburban districts. The Board does not work in other cities; there, ask the municipal body or the District Collector. It is not a fund of its own: every work needs money from one of the funds named above.',
      'फक्त मुंबई शहर व मुंबई उपनगर जिल्ह्यांत. इतर शहरांत हे मंडळ काम करत नाही; तेथे महानगरपालिका / नगरपरिषद किंवा जिल्हाधिकारी कार्यालयाकडे चौकशी करावी. मंडळाचा स्वतःचा निधी नाही: प्रत्येक कामासाठी वर दिलेल्या एखाद्या निधीतून पैसा लागतो.',
      'केवल मुंबई शहर और मुंबई उपनगर जिलों में. दूसरे शहरों में यह मंडल काम नहीं करता; वहाँ महानगरपालिका / नगर परिषद या जिलाधिकारी कार्यालय से पूछें. मंडल की अपनी निधि नहीं है: हर काम के लिए ऊपर बताई गई किसी निधि से पैसा चाहिए.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'Slum residents ask for the work. The MLA, MLC or MP suggests it from own local development fund, or MLAs and MLCs suggest it for the district plan.',
      'झोपडपट्टीतील रहिवासी कामाची मागणी करतात. आमदार, विधान परिषद सदस्य किंवा खासदार आपल्या स्थानिक विकास निधीतून काम सुचवितात, किंवा आमदार जिल्हा वार्षिक योजनेसाठी काम सुचवितात.',
      'बस्ती के निवासी काम की माँग करते हैं. विधायक, विधान परिषद सदस्य या सांसद अपनी स्थानीय विकास निधि से काम सुझाते हैं, या विधायक जिला वार्षिक योजना के लिए काम सुझाते हैं.',
    ),
    sanctionedBy: T(
      'The Collector of Mumbai City or Mumbai Suburban district gives administrative approval for works from MLA / MP funds and the district plan. For works from the State\'s special grant, the Vice President and Chief Executive Officer of MHADA approves.',
      'आमदार / खासदार निधी व जिल्हा वार्षिक योजनेतील कामांना मुंबई शहर किंवा मुंबई उपनगर जिल्ह्याचे जिल्हाधिकारी प्रशासकीय मान्यता देतात. शासनाच्या विशेष अनुदानातील कामांना म्हाडाचे उपाध्यक्ष तथा मुख्य कार्यकारी अधिकारी मान्यता देतात.',
      'विधायक / सांसद निधि और जिला वार्षिक योजना के कामों को मुंबई शहर या मुंबई उपनगर जिले के जिलाधिकारी प्रशासनिक स्वीकृति देते हैं. राज्य के विशेष अनुदान के कामों को म्हाडा के उपाध्यक्ष तथा मुख्य कार्यकारी अधिकारी मंजूरी देते हैं.',
    ),
    steps: [
      T(
        'Residents of the slum give a written demand for the work (toilet block, water line, drain, passage and so on) to their MLA, MLC or MP.',
        'झोपडपट्टीतील रहिवासी कामाची (शौचालय, जलवाहिनी, गटार, पायवाट इ.) लेखी मागणी आपल्या आमदार, विधान परिषद सदस्य किंवा खासदारांकडे करतात.',
        'बस्ती के निवासी काम (शौचालय, पानी की लाइन, नाली, रास्ता आदि) की लिखित माँग अपने विधायक, विधान परिषद सदस्य या सांसद से करते हैं.',
      ),
      T(
        'The representative recommends the work from own local development fund to the Collector of Mumbai City or Mumbai Suburban district, with the Board as the agency. Works for the district plan are raised in the District Planning Committee.',
        'लोकप्रतिनिधी आपल्या स्थानिक विकास निधीतून कामाची शिफारस मुंबई शहर किंवा मुंबई उपनगर जिल्हाधिकाऱ्यांकडे करतात; कार्यान्वयन यंत्रणा झोपडपट्टी सुधार मंडळ. जिल्हा वार्षिक योजनेतील कामे जिल्हा नियोजन समितीत मांडली जातात.',
        'जनप्रतिनिधि अपनी स्थानीय विकास निधि से काम की सिफारिश मुंबई शहर या मुंबई उपनगर के जिलाधिकारी को करते हैं; कार्यान्वयन एजेंसी झोपडपट्टी सुधार मंडल. जिला वार्षिक योजना के काम जिला नियोजन समिति में रखे जाते हैं.',
      ),
      T(
        'The Board\'s engineers prepare the estimate and plan with technical sanction.',
        'मंडळाचे अभियंते तांत्रिक मान्यतेसह अंदाजपत्रक व आराखडा तयार करतात.',
        'मंडल के अभियंता तकनीकी स्वीकृति सहित प्राक्कलन और नक्शा बनाते हैं.',
      ),
      T(
        'The Collector gives administrative approval. The Board tenders the work and gets it done. Its citizen charter gives 5 months for works from MLA, MLC and MP funds, counted after the required papers are complete.',
        'जिल्हाधिकारी प्रशासकीय मान्यता देतात. मंडळ निविदा काढून काम करून घेते. मंडळाच्या नागरिकांच्या सनदेनुसार आमदार / खासदार निधीतील कामांसाठी आवश्यक कागदपत्रांची पूर्तता झाल्यानंतर 5 महिन्यांची मुदत आहे.',
        'जिलाधिकारी प्रशासनिक स्वीकृति देते हैं. मंडल निविदा निकालकर काम करवाता है. मंडल की नागरिक सनद के अनुसार विधायक / सांसद निधि के कामों के लिए ज़रूरी कागज़ पूरे होने के बाद 5 महीने की अवधि है.',
      ),
    ],
    papers: [
      T('Written demand of the slum residents for the work', 'कामासाठी झोपडपट्टीतील रहिवाशांचे लेखी मागणीपत्र', 'काम के लिए बस्ती के निवासियों का लिखित माँग पत्र'),
      T('Recommendation letter of the MLA, MLC or MP in the format of that fund', 'त्या निधीच्या विहित नमुन्यातील आमदार / विधान परिषद सदस्य / खासदारांचे शिफारस पत्र', 'उस निधि के तय प्रारूप में विधायक / विधान परिषद सदस्य / सांसद का सिफारिश पत्र'),
      T('Estimate and plan with technical sanction of the Board', 'मंडळाचे तांत्रिक मान्यतेसह अंदाजपत्रक व आराखडा', 'मंडल का तकनीकी स्वीकृति सहित प्राक्कलन और नक्शा'),
      T('For MLA fund works: certificate of the body that will maintain the asset', 'आमदार निधीतील कामांसाठी: मालमत्तेची देखभाल करणाऱ्या संस्थेचे प्रमाणपत्र', 'विधायक निधि के कामों के लिए: संपत्ति का रखरखाव करने वाली संस्था का प्रमाणपत्र'),
    ],
    sourceUrl: 'https://mhada.gov.in/en/msib-board/activities',
    sourceNote: 'MHADA pages of the Mumbai Slum Improvement Board: "Activities" and "Administrative Approval MSIB (Activities)" (mhada.gov.in/en/node/345), opened on 8 December 2026 (works, area Mumbai City and Suburbs, funds from MLA / MLC / MP funds, DPDC and State special grant, approval by the Collector or by the MHADA Vice President). 5 months for MLA / MLC / MP fund works, after the required papers are complete: MSIB citizen charter (mhada.gov.in, file dated 2 April 2026). Tender notices of 2026 show the Board still building drains and passages in Mumbai slums. Housing Department citizen charter of 15 December 2022 names the Brihanmumbai slum improvement programme run with the Board. Maintenance certificate for MLA fund works: Planning Department GR of 12 July 2016 (see mla_lad).',
    checkedOn: '2026-12-08',
  },
];
