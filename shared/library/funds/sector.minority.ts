// Schemes for minority-concentrated areas. Each entry was checked against the official page named in sourceNote.
import { T, type FundScheme } from '../types';

const MINORITY_DEPT = T('Minority Development Department', 'अल्पसंख्याक विकास विभाग', 'अल्पसंख्यक विकास विभाग');

export const SECTOR_MINORITY: FundScheme[] = [
  {
    id: 'minority_gramin_kshetra_vikas',
    name: T(
      'Area development programme for minority-concentrated rural areas',
      'अल्पसंख्याक बहुल ग्रामीण क्षेत्रात मूलभूत / पायाभूत सुविधांसाठी क्षेत्रविकास कार्यक्रम',
      'अल्पसंख्यक बहुल ग्रामीण क्षेत्र में मूलभूत / बुनियादी सुविधाओं के लिए क्षेत्र विकास कार्यक्रम',
    ),
    short: T('Minority rural area development', 'अल्पसंख्याक ग्रामीण क्षेत्रविकास', 'अल्पसंख्यक ग्रामीण क्षेत्र विकास'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: MINORITY_DEPT,
    area: ['rural'],
    community: ['minority'],
    works: ['minority_amenities', 'crematorium', 'community_hall', 'drinking_water', 'electric_supply', 'drainage', 'internal_road', 'street_light', 'public_toilet'],
    about: T(
      'State scheme for basic works in villages with a minority population. A Gram Panchayat with at least 100 minority residents can apply. Works allowed: compound wall of a kabristan or other burial or cremation ground with water, electricity and an internal road there, a public hall or shadikhana, drinking water, electricity supply, Idgah, drainage, internal roads, street lights and public toilets.',
      'अल्पसंख्याक लोकसंख्या असलेल्या गावांत मूलभूत कामांसाठी राज्य योजना. किमान 100 अल्पसंख्याक लोकसंख्या असलेली ग्रामपंचायत पात्र आहे. अनुज्ञेय कामे: कब्रस्तान किंवा इतर दफनभूमी / स्मशानभूमीची संरक्षक भिंत व तेथे पाणी, वीज आणि अंतर्गत रस्ता, सार्वजनिक सभागृह किंवा शादीखाना, पिण्याचे पाणी, वीजपुरवठा, ईदगाह, सांडपाण्याची व्यवस्था, अंतर्गत रस्ते, पथदिवे आणि सार्वजनिक शौचालय.',
      'अल्पसंख्यक आबादी वाले गाँवों में मूलभूत कामों के लिए राज्य योजना. कम से कम 100 अल्पसंख्यक आबादी वाली ग्राम पंचायत पात्र है. अनुमत काम: कब्रिस्तान या अन्य दफन / श्मशान भूमि की चारदीवारी और वहाँ पानी, बिजली और अंदरूनी रास्ता, सार्वजनिक सभागृह या शादीखाना, पेयजल, बिजली आपूर्ति, ईदगाह, गंदे पानी की निकासी, अंदरूनी सड़कें, स्ट्रीट लाइट और सार्वजनिक शौचालय.',
    ),
    notFor: T(
      'A work that is already taken up under another scheme cannot be proposed. The Gram Panchayat has to certify this.',
      'दुसऱ्या योजनेतून घेतलेले काम या योजनेत प्रस्तावित करता येत नाही. तसे प्रमाणपत्र ग्रामपंचायतीला द्यावे लागते.',
      'जो काम किसी दूसरी योजना से लिया गया है, वह इस योजना में प्रस्तावित नहीं हो सकता. ग्राम पंचायत को इसका प्रमाणपत्र देना होता है.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Gram Sabha chooses the work by a resolution and the Gram Panchayat sends the proposal. A committee chaired by the District Collector recommends the proposals to the Government.',
      'ग्रामसभा ठराव करून कामाची निवड करते व ग्रामपंचायत प्रस्ताव पाठवते. जिल्हाधिकारी यांच्या अध्यक्षतेखालील समिती प्रस्तावांची शासनाकडे शिफारस करते.',
      'ग्राम सभा प्रस्ताव पारित कर काम चुनती है और ग्राम पंचायत प्रस्ताव भेजती है. जिलाधिकारी की अध्यक्षता वाली समिति प्रस्तावों की शासन से सिफारिश करती है.',
    ),
    sanctionedBy: T(
      'State Government, Minority Development Department, on the recommendation of the committee chaired by the District Collector.',
      'जिल्हाधिकारी यांच्या अध्यक्षतेखालील समितीच्या शिफारशीवर राज्य शासन, अल्पसंख्याक विकास विभाग.',
      'जिलाधिकारी की अध्यक्षता वाली समिति की सिफारिश पर राज्य शासन, अल्पसंख्यक विकास विभाग.',
    ),
    steps: [
      T(
        'Check that the Gram Panchayat has at least 100 minority residents.',
        'ग्रामपंचायतीची अल्पसंख्याक लोकसंख्या किमान 100 आहे याची खात्री करा.',
        'जाँच लें कि ग्राम पंचायत की अल्पसंख्यक आबादी कम से कम 100 है.',
      ),
      T(
        'Choose the work in the Gram Sabha and pass a resolution.',
        'ग्रामसभेत कामाची निवड करून ठराव करा.',
        'ग्राम सभा में काम चुनकर प्रस्ताव पारित करें.',
      ),
      T(
        'Send the proposal with the land extract, site map and the certificate that the work is not taken under any other scheme. It goes through the Zilla Parishad to the District Collector.',
        'जागेचा उतारा, नकाशा व काम इतर योजनेतून घेतले नसल्याचे प्रमाणपत्र जोडून प्रस्ताव पाठवा. तो जिल्हा परिषदेमार्फत जिल्हाधिकारी यांच्याकडे जातो.',
        'जगह का उतारा, नक्शा और काम किसी अन्य योजना से न लिए जाने का प्रमाणपत्र लगाकर प्रस्ताव भेजें. यह जिला परिषद के माध्यम से जिलाधिकारी के पास जाता है.',
      ),
      T(
        'The committee chaired by the District Collector recommends the proposal to the Government. Follow up for the final approval and the grant.',
        'जिल्हाधिकारी यांच्या अध्यक्षतेखालील समिती प्रस्तावाची शासनाकडे शिफारस करते. अंतिम मंजुरी व अनुदानासाठी पाठपुरावा करा.',
        'जिलाधिकारी की अध्यक्षता वाली समिति प्रस्ताव की शासन से सिफारिश करती है. अंतिम मंजूरी और अनुदान के लिए संपर्क बनाए रखें.',
      ),
    ],
    papers: [
      T('Gram Sabha resolution choosing the work', 'कामाची निवड केल्याचा ग्रामसभेचा ठराव', 'काम चुनने का ग्राम सभा का प्रस्ताव'),
      T('Extract showing that the land belongs to the Gram Panchayat', 'जागा ग्रामपंचायतीच्या मालकीची असल्याचा उतारा', 'जगह ग्राम पंचायत की होने का उतारा'),
      T('For a road: extract of Gram Panchayat Form No. 26 showing the road', 'रस्त्याचे काम असल्यास: रस्त्याची नोंद असलेला ग्रामपंचायत नमुना नं. 26 चा उतारा', 'सड़क का काम हो तो: सड़क की प्रविष्टि वाला ग्राम पंचायत नमूना नं. 26 का उतारा'),
      T('Site map of the work', 'कामाच्या जागेचा नकाशा', 'कार्य स्थल का नक्शा'),
      T('Certificate that the work has not been taken under any other scheme', 'काम इतर कोणत्याही योजनेतून घेतले नसल्याचे प्रमाणपत्र', 'काम किसी अन्य योजना से न लिए जाने का प्रमाणपत्र'),
    ],
    sourceUrl: 'https://cdnbbsr.s3waas.gov.in/s387fc87983167155bc333219c2abf239f/uploads/2025/06/202506051480496444.pdf',
    sourceNote: 'Kolhapur Zilla Parishad scheme sheet (June 2025) for the Minority Development Department scheme, citing GR No. Grakshevi-2015/Pra.Kra.77/Ka-9 dated 22 September 2015. The sheet gives no grant limit, so none is written here.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'minority_nagari_kshetra_vikas',
    name: T(
      'Area development programme for basic civic amenities in minority-concentrated urban areas',
      'अल्पसंख्याक बहुल नागरी क्षेत्रांत मूलभूत नागरी सुविधा उपलब्ध करून देण्यासाठी क्षेत्रविकास कार्यक्रम',
      'अल्पसंख्यक बहुल शहरी क्षेत्रों में मूलभूत नागरी सुविधाओं के लिए क्षेत्र विकास कार्यक्रम',
    ),
    short: T('Minority urban area development', 'अल्पसंख्याक नागरी क्षेत्रविकास', 'अल्पसंख्यक शहरी क्षेत्र विकास'),
    kind: 'state_scheme',
    scope: 'maharashtra',
    department: MINORITY_DEPT,
    area: ['urban'],
    community: ['minority'],
    works: ['minority_amenities', 'crematorium', 'drinking_water', 'electric_supply', 'drainage', 'internal_road', 'street_light', 'public_toilet', 'anganwadi', 'community_hall'],
    about: T(
      'State grant to a Municipal Corporation, Municipal Council or Nagar Panchayat where minorities are 10 percent or more of the population. Works allowed: repair of kabristan and other burial or cremation grounds, drinking water, electricity supply, drainage, roads and street lights, public toilets, anganwadi or balwadi, community hall and Idgah.',
      'ज्या महानगरपालिका, नगरपरिषद किंवा नगरपंचायत क्षेत्रात अल्पसंख्याक लोकसंख्या 10 टक्के किंवा त्यापेक्षा जास्त आहे, तेथे दिले जाणारे राज्य अनुदान. अनुज्ञेय कामे: कब्रस्तान व इतर दफनभूमी / स्मशानभूमीची दुरुस्ती, पिण्याचे पाणी, वीजपुरवठा, सांडपाण्याची व्यवस्था, रस्ते व पथदिवे, सार्वजनिक शौचालय, अंगणवाडी / बालवाडी, समाज मंदिर / सामाजिक सभागृह आणि ईदगाह.',
      'जिस महानगरपालिका, नगर परिषद या नगर पंचायत क्षेत्र में अल्पसंख्यक आबादी 10 प्रतिशत या उससे अधिक है, वहाँ दिया जाने वाला राज्य अनुदान. अनुमत काम: कब्रिस्तान और अन्य दफन / श्मशान भूमि की मरम्मत, पेयजल, बिजली आपूर्ति, गंदे पानी की निकासी, सड़कें और स्ट्रीट लाइट, सार्वजनिक शौचालय, आंगनवाड़ी / बालवाड़ी, सामुदायिक भवन और ईदगाह.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The Municipal Corporation, Municipal Council or Nagar Panchayat, by a resolution of its general body. The proposal goes to the Government through the District Collector.',
      'महानगरपालिका, नगरपरिषद किंवा नगरपंचायत सर्वसाधारण सभेच्या ठरावाने प्रस्ताव देते. प्रस्ताव जिल्हाधिकारी यांच्यामार्फत शासनाकडे जातो.',
      'महानगरपालिका, नगर परिषद या नगर पंचायत आम सभा के प्रस्ताव से प्रस्ताव देती है. प्रस्ताव जिलाधिकारी के माध्यम से शासन को जाता है.',
    ),
    sanctionedBy: T(
      'State Government, Minority Development Department. The grant is released to the District Collector, who passes it to the local body.',
      'राज्य शासन, अल्पसंख्याक विकास विभाग. अनुदान जिल्हाधिकारी यांना दिले जाते व ते स्थानिक संस्थेला वितरित करतात.',
      'राज्य शासन, अल्पसंख्यक विकास विभाग. अनुदान जिलाधिकारी को दिया जाता है और वे उसे स्थानीय निकाय को देते हैं.',
    ),
    limit: T(
      'Grant limit: Municipal Corporation ₹ 20 lakh. A class Municipal Council ₹ 15 lakh. B and C class Municipal Council and Nagar Panchayat ₹ 10 lakh.',
      'अनुदान मर्यादा: महानगरपालिका ₹ 20 लाख. अ वर्ग नगरपरिषद ₹ 15 लाख. ब व क वर्ग नगरपरिषद आणि नगरपंचायत ₹ 10 लाख.',
      'अनुदान सीमा: महानगरपालिका ₹ 20 लाख. अ वर्ग नगर परिषद ₹ 15 लाख. ब और क वर्ग नगर परिषद तथा नगर पंचायत ₹ 10 लाख.',
    ),
    steps: [
      T(
        'Watch for the newspaper advertisement of the Minority Development Department calling for proposals. Proposals must reach by the date fixed by the Government.',
        'प्रस्ताव मागविणारी अल्पसंख्याक विकास विभागाची वृत्तपत्रातील जाहिरात पाहा. शासनाने ठरविलेल्या तारखेपर्यंत प्रस्ताव पोहोचला पाहिजे.',
        'प्रस्ताव माँगने वाला अल्पसंख्यक विकास विभाग का अख़बार का विज्ञापन देखें. शासन द्वारा तय तारीख तक प्रस्ताव पहुँचना चाहिए.',
      ),
      T(
        'Get the work approved by a resolution of the general body of the local body.',
        'स्थानिक संस्थेच्या सर्वसाधारण सभेत कामास मान्यता देणारा ठराव करून घ्या.',
        'स्थानीय निकाय की आम सभा में काम को मंजूरी देने वाला प्रस्ताव पारित करवाएँ.',
      ),
      T(
        'Get the estimate approved by the Public Works Department or the engineer of the local body, and fill Form A (Prapatra-A) of the GR.',
        'सार्वजनिक बांधकाम विभाग किंवा स्थानिक संस्थेच्या अभियंत्याकडून अंदाजपत्रक मंजूर करून घ्या व शासन निर्णयातील प्रपत्र-अ भरा.',
        'लोक निर्माण विभाग या स्थानीय निकाय के अभियंता से प्राक्कलन मंजूर करवाएँ और शासन निर्णय का प्रपत्र-अ भरें.',
      ),
      T(
        'Send the proposal to the Government through the District Collector.',
        'प्रस्ताव जिल्हाधिकारी यांच्यामार्फत शासनाकडे पाठवा.',
        'प्रस्ताव जिलाधिकारी के माध्यम से शासन को भेजें.',
      ),
      T(
        'After the grant is sanctioned, complete the work and give the utilisation certificate. It is asked for with the next proposal.',
        'अनुदान मंजूर झाल्यानंतर काम पूर्ण करून उपयोगिता प्रमाणपत्र द्या. पुढील प्रस्तावासोबत ते मागितले जाते.',
        'अनुदान मंजूर होने के बाद काम पूरा कर उपयोगिता प्रमाणपत्र दें. अगले प्रस्ताव के साथ वह माँगा जाता है.',
      ),
    ],
    papers: [
      T(
        'Form A (Prapatra-A) of the GR: the works, estimate, time to complete, total population and minority population',
        'शासन निर्णयातील प्रपत्र-अ: कामे, अंदाजपत्रक, काम पूर्ण होण्याचा कालावधी, एकूण लोकसंख्या व अल्पसंख्याक लोकसंख्या',
        'शासन निर्णय का प्रपत्र-अ: काम, प्राक्कलन, काम पूरा होने की अवधि, कुल आबादी और अल्पसंख्यक आबादी',
      ),
      T('Copy of the general body resolution approving the work', 'कामास मान्यता देणाऱ्या सर्वसाधारण सभेच्या ठरावाची प्रत', 'काम को मंजूरी देने वाले आम सभा के प्रस्ताव की प्रति'),
      T(
        'Estimate approved by the Public Works Department or the engineer of the local body',
        'सार्वजनिक बांधकाम विभाग किंवा स्थानिक संस्थेच्या अभियंत्याने मंजूर केलेले अंदाजपत्रक',
        'लोक निर्माण विभाग या स्थानीय निकाय के अभियंता द्वारा मंजूर प्राक्कलन',
      ),
      T(
        'Utilisation certificate of any earlier grant under this scheme, or the progress report of the work going on',
        'या योजनेतून यापूर्वी मिळालेल्या अनुदानाचे उपयोगिता प्रमाणपत्र किंवा चालू कामाचा प्रगती अहवाल',
        'इस योजना से पहले मिले अनुदान का उपयोगिता प्रमाणपत्र या चल रहे काम की प्रगति रिपोर्ट',
      ),
    ],
    sourceUrl: 'https://mdd.maharashtra.gov.in/scheme/%E0%A4%A8%E0%A4%BE%E0%A4%97%E0%A4%B0%E0%A5%80-%E0%A4%95%E0%A5%8D%E0%A4%B7%E0%A5%87%E0%A4%A4%E0%A5%8D%E0%A4%B0%E0%A4%B5%E0%A4%BF%E0%A4%95%E0%A4%BE%E0%A4%B8/',
    sourceNote: 'Minority Development Department scheme page "Nagari Kshetravikas" (updated 21 August 2025), citing GR No. Kshevika-2015/Pra.Kra.76/Karya-9 dated 18 June 2015.',
    checkedOn: '2026-12-04',
  },
  {
    id: 'pmjvk',
    name: T('Pradhan Mantri Jan Vikas Karyakram (PMJVK)', 'प्रधानमंत्री जन विकास कार्यक्रम (पीएमजेव्हीके)', 'प्रधानमंत्री जन विकास कार्यक्रम (पीएमजेवीके)'),
    short: T('PMJVK', 'पीएमजेव्हीके', 'पीएमजेवीके'),
    kind: 'central_scheme',
    scope: 'central',
    department: T(
      'Ministry of Minority Affairs, Government of India. In Maharashtra: Minority Development Department',
      'अल्पसंख्याक कार्य मंत्रालय, भारत सरकार. महाराष्ट्रात: अल्पसंख्याक विकास विभाग',
      'अल्पसंख्यक कार्य मंत्रालय, भारत सरकार. महाराष्ट्र में: अल्पसंख्यक विकास विभाग',
    ),
    area: ['rural', 'urban'],
    community: ['minority'],
    works: ['minority_amenities', 'school_building', 'school_facilities', 'health_centre', 'drinking_water', 'public_toilet', 'anganwadi', 'playground', 'solar_project'],
    about: T(
      'Centrally sponsored scheme for community infrastructure in minority concentration areas: education, health, skill development, drinking water, sanitation, women and child development, sports and solar power. It now applies in all districts. A project can be proposed for an area where minorities are more than 25 percent of the population within a 15 km radius. It was earlier called the Multi-Sectoral Development Programme (MSDP).',
      'अल्पसंख्याक बहुल क्षेत्रात सामूहिक पायाभूत सुविधांसाठी केंद्र पुरस्कृत योजना: शिक्षण, आरोग्य, कौशल्य विकास, पिण्याचे पाणी, स्वच्छता, महिला व बाल विकास, क्रीडा आणि सौर ऊर्जा. ही योजना आता सर्व जिल्ह्यांना लागू आहे. ज्या भागात 15 किमी परिघात अल्पसंख्याक लोकसंख्या 25 टक्क्यांपेक्षा जास्त आहे, तेथे प्रकल्प प्रस्तावित करता येतो. पूर्वीचे नाव: बहुक्षेत्रीय विकास कार्यक्रम (एमएसडीपी).',
      'अल्पसंख्यक बहुल क्षेत्रों में सामुदायिक बुनियादी ढाँचे के लिए केंद्र प्रायोजित योजना: शिक्षा, स्वास्थ्य, कौशल विकास, पेयजल, स्वच्छता, महिला एवं बाल विकास, खेल और सौर ऊर्जा. यह योजना अब सभी जिलों में लागू है. जिस क्षेत्र में 15 किमी के दायरे में अल्पसंख्यक आबादी 25 प्रतिशत से अधिक है, वहाँ परियोजना प्रस्तावित की जा सकती है. पहले का नाम: बहु-क्षेत्रीय विकास कार्यक्रम (एमएसडीपी).',
    ),
    notFor: T(
      'There is no fixed share for a State or district. Money comes only against a project that is proposed and approved.',
      'राज्य किंवा जिल्ह्यासाठी ठरावीक निधी नाही. प्रस्तावित व मंजूर झालेल्या प्रकल्पासाठीच निधी मिळतो.',
      'राज्य या जिले के लिए कोई तय हिस्सा नहीं है. प्रस्तावित और मंजूर परियोजना के लिए ही निधि मिलती है.',
    ),
    ownFundOf: [],
    whoRecommends: T(
      'The proposal is made at block and district level, approved by the District Level Committee and then the State Level Committee, and sent by the State Government to the Ministry.',
      'प्रस्ताव तालुका व जिल्हा स्तरावर तयार होतो. जिल्हास्तरीय समिती व त्यानंतर राज्यस्तरीय समितीच्या मान्यतेनंतर राज्य शासन तो मंत्रालयाकडे पाठवते.',
      'प्रस्ताव ब्लॉक और जिला स्तर पर बनता है. जिला स्तरीय समिति और फिर राज्य स्तरीय समिति की मंजूरी के बाद राज्य शासन उसे मंत्रालय को भेजता है.',
    ),
    sanctionedBy: T(
      'Ministry of Minority Affairs: Screening Committee, then the Empowered Committee, then the administrative sanction order.',
      'अल्पसंख्याक कार्य मंत्रालय: छाननी समिती, त्यानंतर अधिकारप्राप्त समिती (Empowered Committee), त्यानंतर प्रशासकीय मंजुरी आदेश.',
      'अल्पसंख्यक कार्य मंत्रालय: स्क्रीनिंग समिति, फिर अधिकार प्राप्त समिति (Empowered Committee), फिर प्रशासकीय स्वीकृति आदेश.',
    ),
    steps: [
      T(
        'Identify a community asset the area lacks, such as school rooms, a health centre, drinking water or a sports facility, and check that minorities are more than 25 percent within 15 km.',
        'परिसरात नसलेली सामूहिक सुविधा निश्चित करा, उदा. वर्गखोल्या, आरोग्य केंद्र, पिण्याचे पाणी किंवा क्रीडा सुविधा. 15 किमी परिघात अल्पसंख्याक लोकसंख्या 25 टक्क्यांपेक्षा जास्त आहे का ते तपासा.',
        'क्षेत्र में जो सामुदायिक सुविधा नहीं है वह तय करें, जैसे कक्षाएँ, स्वास्थ्य केंद्र, पेयजल या खेल सुविधा. जाँचें कि 15 किमी के दायरे में अल्पसंख्यक आबादी 25 प्रतिशत से अधिक है.',
      ),
      T(
        'Write to the District Collector asking that the project be taken in the district PMJVK proposal. The concerned department prepares the proposal and estimate.',
        'प्रकल्प जिल्ह्याच्या पीएमजेव्हीके प्रस्तावात घेण्यासाठी जिल्हाधिकारी यांना पत्र द्या. संबंधित विभाग प्रस्ताव व अंदाजपत्रक तयार करतो.',
        'परियोजना को जिले के पीएमजेवीके प्रस्ताव में लेने के लिए जिलाधिकारी को पत्र दें. संबंधित विभाग प्रस्ताव और प्राक्कलन तैयार करता है.',
      ),
      T(
        'The District Level Committee and then the State Level Committee approve it. The State sends it to the Ministry of Minority Affairs.',
        'जिल्हास्तरीय समिती व त्यानंतर राज्यस्तरीय समिती प्रस्तावास मान्यता देते. राज्य शासन तो अल्पसंख्याक कार्य मंत्रालयाकडे पाठवते.',
        'जिला स्तरीय समिति और फिर राज्य स्तरीय समिति उसे मंजूर करती है. राज्य उसे अल्पसंख्यक कार्य मंत्रालय को भेजता है.',
      ),
      T(
        'After the Empowered Committee approves, the Ministry issues the sanction order and releases funds to the State.',
        'अधिकारप्राप्त समितीच्या मान्यतेनंतर मंत्रालय मंजुरी आदेश काढते व राज्याला निधी देते.',
        'अधिकार प्राप्त समिति की मंजूरी के बाद मंत्रालय स्वीकृति आदेश जारी कर राज्य को निधि देता है.',
      ),
    ],
    papers: [
      T('Letter asking for the project, with the need explained', 'गरज स्पष्ट करणारे प्रकल्पाच्या मागणीचे पत्र', 'ज़रूरत बताने वाला परियोजना की माँग का पत्र'),
      T(
        'Figures of total and minority population of the area the project will serve',
        'प्रकल्पाचा लाभ होणाऱ्या क्षेत्राची एकूण व अल्पसंख्याक लोकसंख्या',
        'परियोजना से लाभ पाने वाले क्षेत्र की कुल और अल्पसंख्यक आबादी के आँकड़े',
      ),
      T(
        'Project proposal and estimate prepared by the concerned department or local body',
        'संबंधित विभाग किंवा स्थानिक संस्थेने तयार केलेला प्रकल्प प्रस्ताव व अंदाजपत्रक',
        'संबंधित विभाग या स्थानीय निकाय द्वारा तैयार परियोजना प्रस्ताव और प्राक्कलन',
      ),
    ],
    sourceUrl: 'https://eparlib.sansad.in/bitstream/123456789/2994697/1/AU2951_ngYztn.pdf',
    sourceNote: 'Lok Sabha Unstarred Question No. 2951 answered on 6 August 2025 (all districts, 25 percent within 15 km, demand driven). Steps and sectors (including solar power) from the Ministry of Minority Affairs Citizens\' Charter of May 2025. Still running: Lok Sabha Unstarred Question No. 3101 of 11 March 2026, and ₹ 2,000 crore in the Union budget estimate for 2026-27 (Demand No. 70).',
    checkedOn: '2026-12-04',
  },
];
