// Health infrastructure through the National Health Mission plan. Checked against the NHM guidance note named in sourceNote.
import { T, type FundScheme } from '../types';

export const SECTOR_HEALTH: FundScheme[] = [
  {
    id: 'nhm_district_health_plan',
    name: T(
      'National Health Mission: works through the District Health Action Plan',
      'राष्ट्रीय आरोग्य अभियान: जिल्हा आरोग्य कृती आराखड्यातून कामे',
      'राष्ट्रीय स्वास्थ्य मिशन: जिला स्वास्थ्य कार्य योजना के माध्यम से काम',
    ),
    short: T('NHM', 'राष्ट्रीय आरोग्य अभियान (NHM)', 'राष्ट्रीय स्वास्थ्य मिशन (NHM)'),
    kind: 'central_scheme',
    scope: 'central',
    department: T(
      'Ministry of Health and Family Welfare, Government of India, with the State Public Health Department',
      'आरोग्य व कुटुंब कल्याण मंत्रालय, भारत सरकार व राज्याचा सार्वजनिक आरोग्य विभाग',
      'स्वास्थ्य और परिवार कल्याण मंत्रालय, भारत सरकार और राज्य का सार्वजनिक स्वास्थ्य विभाग',
    ),
    area: ['rural', 'urban'],
    works: ['health_centre'],
    about: T(
      'Each year the district prepares a District Health Action Plan, and the State sends its plan (PIP) to the Ministry. For 2026-27 the Ministry says new buildings and staff should be kept to a minimum. Infrastructure that is still encouraged: birth waiting homes, mother and child health wings, obstetric HDUs and ICUs in high priority districts, and urban health centres, polyclinics and urban community health centres in towns and their outskirts.',
      'दरवर्षी जिल्हा आरोग्य कृती आराखडा तयार होतो व राज्य आपला कार्यक्रम अंमलबजावणी आराखडा (PIP) केंद्र मंत्रालयाकडे पाठवते. सन 2026-27 साठी नवीन बांधकामे व मनुष्यबळाचे प्रस्ताव कमीत कमी ठेवावेत, असे मंत्रालयाने सांगितले आहे. तरीही प्रोत्साहन असलेल्या सुविधा: उच्च प्राधान्य जिल्ह्यांत प्रसूतीपूर्व निवासगृह (बर्थ वेटिंग होम), माता-बाल आरोग्य कक्ष, प्रसूती HDU व ICU, तसेच शहरे व शहरालगतच्या भागात नागरी प्राथमिक आरोग्य केंद्र, पॉलीक्लिनिक व नागरी सामुदायिक आरोग्य केंद्र.',
      'हर वर्ष जिला स्वास्थ्य कार्य योजना बनती है और राज्य अपनी कार्यक्रम कार्यान्वयन योजना (PIP) केंद्रीय मंत्रालय को भेजता है. वर्ष 2026-27 के लिए मंत्रालय ने कहा है कि नए भवन और स्टाफ के प्रस्ताव कम से कम रखें. फिर भी प्रोत्साहित सुविधाएँ: उच्च प्राथमिकता जिलों में प्रसव प्रतीक्षा गृह (बर्थ वेटिंग होम), मातृ-शिशु स्वास्थ्य विंग, प्रसूति HDU और ICU, तथा शहरों और उनके आसपास शहरी प्राथमिक स्वास्थ्य केंद्र, पॉलीक्लिनिक और शहरी सामुदायिक स्वास्थ्य केंद्र.',
    ),
    notFor: T(
      'It is not a fund a representative can spend directly. New buildings and new posts are kept to a minimum in 2026-27 because money is limited.',
      'हा लोकप्रतिनिधींना थेट खर्च करता येणारा निधी नाही. निधी मर्यादित असल्याने 2026-27 मध्ये नवीन इमारती व नवीन पदे कमीत कमी ठेवली जातात.',
      'यह ऐसी निधि नहीं है जिसे जनप्रतिनिधि सीधे खर्च कर सकें. निधि सीमित होने से 2026-27 में नए भवन और नए पद कम से कम रखे जाते हैं.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The district health officials prepare the plan from the health facility level upwards. MPs, MLAs and Panchayat Raj bodies are to be consulted before the District Health Action Plan is finalised.',
      'जिल्ह्यातील आरोग्य अधिकारी आरोग्य संस्थांपासून सुरुवात करून आराखडा तयार करतात. जिल्हा आरोग्य कृती आराखडा अंतिम करण्यापूर्वी खासदार, आमदार व पंचायत राज संस्थांशी सल्लामसलत करणे अपेक्षित आहे.',
      'जिले के स्वास्थ्य अधिकारी स्वास्थ्य संस्थाओं से शुरू करके योजना बनाते हैं. जिला स्वास्थ्य कार्य योजना अंतिम करने से पहले सांसदों, विधायकों और पंचायती राज संस्थाओं से परामर्श अपेक्षित है.',
    ),
    sanctionedBy: T(
      'The State plan is reviewed in the NPCC meeting of the Ministry of Health, and the approved items are issued in the Record of Proceedings (RoP) for the year.',
      'राज्याचा आराखडा केंद्रीय आरोग्य मंत्रालयाच्या NPCC बैठकीत तपासला जातो व मंजूर बाबी त्या वर्षाच्या कार्यवृत्तात (RoP) दिल्या जातात.',
      'राज्य की योजना केंद्रीय स्वास्थ्य मंत्रालय की NPCC बैठक में जाँची जाती है और मंजूर बातें उस वर्ष के कार्यवृत्त (RoP) में दी जाती हैं.',
    ),
    steps: [
      T(
        'Write to the District Health Officer (Zilla Parishad) or the Civil Surgeon with the need: population served, distance to the nearest centre, the facility missing.',
        'गरज स्पष्ट करून जिल्हा आरोग्य अधिकारी (जिल्हा परिषद) किंवा जिल्हा शल्यचिकित्सक यांना पत्र द्या: सेवा मिळणारी लोकसंख्या, जवळच्या केंद्राचे अंतर, नसलेली सुविधा.',
        'ज़रूरत बताकर जिला स्वास्थ्य अधिकारी (जिला परिषद) या सिविल सर्जन को पत्र दें: सेवा पाने वाली आबादी, नज़दीकी केंद्र की दूरी, कमी वाली सुविधा.',
      ),
      T(
        'Ask to be consulted before the District Health Action Plan for the year is finalised, and get the item written into it.',
        'वर्षाचा जिल्हा आरोग्य कृती आराखडा अंतिम होण्यापूर्वी सल्लामसलतीची मागणी करा व आपली बाब त्यात समाविष्ट करून घ्या.',
        'वर्ष की जिला स्वास्थ्य कार्य योजना अंतिम होने से पहले परामर्श की माँग करें और अपनी बात उसमें शामिल कराएँ.',
      ),
      T(
        'Follow up with the State Public Health Department so that it goes into the State plan sent to the Ministry.',
        'केंद्राकडे जाणाऱ्या राज्य आराखड्यात ती बाब यावी यासाठी राज्य सार्वजनिक आरोग्य विभागाकडे पाठपुरावा करा.',
        'केंद्र को जाने वाली राज्य योजना में वह बात आए, इसके लिए राज्य सार्वजनिक स्वास्थ्य विभाग से लगातार संपर्क रखें.',
      ),
      T(
        'After the Ministry approves it, the health department carries out the work. If it is not approved, try the district plan or the MLA or MP fund.',
        'मंत्रालयाची मंजुरी मिळाल्यानंतर आरोग्य विभाग काम करतो. मंजुरी न मिळाल्यास जिल्हा वार्षिक योजना किंवा आमदार, खासदार निधीचा पर्याय पाहा.',
        'मंत्रालय की मंजूरी के बाद स्वास्थ्य विभाग काम कराता है. मंजूरी न मिले तो जिला वार्षिक योजना या विधायक, सांसद निधि का विकल्प देखें.',
      ),
    ],
    papers: [
      T('Letter of the representative explaining the need', 'गरज स्पष्ट करणारे लोकप्रतिनिधींचे पत्र', 'ज़रूरत बताने वाला जनप्रतिनिधि का पत्र'),
      T('Gram Panchayat or municipal resolution, and land availability for a building', 'ग्रामपंचायत किंवा नगरपालिकेचा ठराव व इमारतीसाठी जागेची उपलब्धता', 'ग्राम पंचायत या नगर निकाय का प्रस्ताव और भवन के लिए ज़मीन की उपलब्धता'),
      T('Population and distance details of the area', 'परिसराची लोकसंख्या व अंतराची माहिती', 'क्षेत्र की आबादी और दूरी की जानकारी'),
    ],
    sourceUrl: 'https://ncdc.mohfw.gov.in/uploads/pdf/NHM%20PIP%20Guidance%20Note%20FY2026-27.pdf',
    sourceNote: 'National Health Mission PIP Guidance Note for FY 2026-27, Ministry of Health and Family Welfare (bottom-up District Health Action Plan, consultation of MPs, MLAs and PRIs, infrastructure to be minimised, priority items).',
    checkedOn: '2026-12-04',
  },
];
