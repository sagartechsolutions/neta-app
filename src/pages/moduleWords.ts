// Marathi and Hindi for the record modules in shared/modules.ts (titles, help lines, field names and choices).
// Keyed by the English text, so a new or changed English label simply shows in English until it is added here.
import { label } from '../lib/api';
import type { Lang } from '../../shared/library/types';

type MH = [string, string];

const TEXT: Record<string, MH> = {
  // titles missing from the menu dictionary, and singular names
  Booths: ['बूथ', 'बूथ'],
  Entry: ['नोंद', 'प्रविष्टि'], Payment: ['पगार', 'भुगतान'], Trip: ['प्रवास', 'यात्रा'], Expense: ['खर्च', 'खर्च'], Booth: ['बूथ', 'बूथ'],
  Survey: ['सर्वेक्षण', 'सर्वे'], Application: ['अर्ज', 'आवेदन'], Camp: ['शिबिर', 'शिविर'], Item: ['नोंद', 'प्रविष्टि'], Hoarding: ['होर्डिंग', 'होर्डिंग'],
  Case: ['प्रकरण', 'मामला'], Distribution: ['मदत वाटप', 'वितरण'],

  // field and column names
  Date: ['दिनांक', 'दिनांक'], 'Given or received': ['दिली की मिळाली', 'दिया या मिला'], 'Mandal / person / organisation': ['मंडळ / व्यक्ती / संस्था', 'मंडल / व्यक्ति / संस्था'],
  Mobile: ['मोबाईल', 'मोबाइल'], Purpose: ['उद्देश', 'उद्देश्य'], 'Amount (₹)': ['रक्कम (₹)', 'राशि (₹)'], 'Cash or bank': ['रोख की बँक', 'नकद या बैंक'],
  'Receipt no.': ['पावती क्र.', 'रसीद नं.'], Note: ['टीप', 'टिप्पणी'], Party: ['व्यक्ती / मंडळ', 'व्यक्ति / मंडल'], Type: ['प्रकार', 'प्रकार'], Mode: ['पद्धत', 'तरीका'],
  Amount: ['रक्कम', 'राशि'], Given: ['दिली', 'दिया'], Received: ['मिळाली', 'मिला'], Cash: ['रोख', 'नकद'], Bank: ['बँक', 'बैंक'],
  'Month (YYYY-MM)': ['महिना (YYYY-MM)', 'महीना (YYYY-MM)'], Name: ['नाव', 'नाम'], Work: ['काम', 'काम'], 'Paid on': ['दिल्याची तारीख', 'भुगतान की तारीख'],
  Notes: ['नोंदी', 'नोट्स'], Month: ['महिना', 'महीना'], 'Total shown': ['दाखवलेली एकूण रक्कम', 'दिखाई गई कुल राशि'], 'Vehicle no.': ['वाहन क्र.', 'वाहन नं.'],
  Driver: ['चालक', 'चालक'], From: ['कोठून', 'कहाँ से'], To: ['कोठे', 'कहाँ तक'], 'Distance (km)': ['अंतर (किमी)', 'दूरी (किमी)'],
  'Fuel / toll spend (₹)': ['इंधन / टोल खर्च (₹)', 'ईंधन / टोल खर्च (₹)'], Vehicle: ['वाहन', 'वाहन'], Km: ['किमी', 'किमी'], Spend: ['खर्च', 'खर्च'],
  'Fuel & toll (₹)': ['इंधन व टोल (₹)', 'ईंधन व टोल (₹)'], Election: ['निवडणूक', 'चुनाव'], Category: ['प्रकार', 'श्रेणी'], Description: ['वर्णन', 'विवरण'],
  'Paid to': ['कोणाला दिले', 'किसे दिया'], 'Bill / voucher no.': ['बिल / व्हाउचर क्र.', 'बिल / वाउचर नं.'], 'Bill copy': ['बिलाची प्रत', 'बिल की प्रति'], Bill: ['बिल', 'बिल'],
  'Booth no.': ['बूथ क्र.', 'बूथ नं.'], 'Booth / polling station': ['बूथ / मतदान केंद्र', 'बूथ / मतदान केंद्र'], 'Village / ward': ['गाव / प्रभाग', 'गाँव / वार्ड'],
  'Total voters': ['एकूण मतदार', 'कुल मतदाता'], 'Booth in-charge': ['बूथ प्रमुख', 'बूथ प्रभारी'], 'In-charge mobile': ['प्रमुखांचा मोबाईल', 'प्रभारी का मोबाइल'],
  'Polling agent': ['मतदान प्रतिनिधी', 'पोलिंग एजेंट'], 'Our position': ['आपली स्थिती', 'हमारी स्थिति'], 'Polling station': ['मतदान केंद्र', 'मतदान केंद्र'],
  Voters: ['मतदार', 'मतदाता'], 'In-charge': ['प्रमुख', 'प्रभारी'], Position: ['स्थिती', 'स्थिति'], 'Area covered': ['कोणता भाग', 'कौन सा क्षेत्र'],
  'People spoken to': ['किती लोकांशी बोललो', 'कितने लोगों से बात हुई'], 'Done by': ['कोणी केले', 'किसने किया'], 'Questions asked': ['विचारलेले प्रश्न', 'पूछे गए सवाल'],
  'Key findings': ['मुख्य निष्कर्ष', 'मुख्य निष्कर्ष'], 'Survey sheet / data': ['सर्वेक्षण पत्रक / माहिती', 'सर्वे शीट / डेटा'], People: ['लोक', 'लोग'], Findings: ['निष्कर्ष', 'निष्कर्ष'],
  Scheme: ['योजना', 'योजना'], Beneficiary: ['लाभार्थी', 'लाभार्थी'], 'Department / office': ['विभाग / कार्यालय', 'विभाग / कार्यालय'], 'Application no.': ['अर्ज क्र.', 'आवेदन नं.'],
  'Applied on': ['अर्जाची तारीख', 'आवेदन की तारीख'], Status: ['स्थिती', 'स्थिति'], 'Benefit amount (₹)': ['लाभाची रक्कम (₹)', 'लाभ राशि (₹)'], Applied: ['अर्ज केले', 'आवेदन किए'],
  Benefit: ['लाभ', 'लाभ'], 'Benefit reached (₹)': ['मिळालेला लाभ (₹)', 'मिला लाभ (₹)'], Place: ['ठिकाण', 'स्थान'],
  'Partner (hospital, NGO, office)': ['सहभागी (रुग्णालय, संस्था, कार्यालय)', 'सहयोगी (अस्पताल, संस्था, कार्यालय)'], 'People benefited': ['लाभ मिळालेले लोक', 'लाभान्वित लोग'],
  'Cost (₹)': ['खर्च (₹)', 'लागत (₹)'], 'Camps cost (₹)': ['शिबिरांचा खर्च (₹)', 'शिविरों की लागत (₹)'], 'Headline / title': ['मथळा / शीर्षक', 'सुर्ख़ी / शीर्षक'],
  'Newspaper / channel / page': ['वृत्तपत्र / वाहिनी / पान', 'अख़बार / चैनल / पेज'], Link: ['लिंक', 'लिंक'], Tone: ['सूर', 'रुख'], 'Clipping / file': ['कात्रण / फाईल', 'कतरन / फ़ाइल'],
  Title: ['शीर्षक', 'शीर्षक'], Location: ['ठिकाण', 'स्थान'], 'Occasion / message': ['प्रसंग / संदेश', 'अवसर / संदेश'], Size: ['आकार', 'आकार'],
  'Permission no.': ['परवानगी क्र.', 'अनुमति नं.'], 'Permission expires': ['परवानगी संपते', 'अनुमति समाप्त'], Vendor: ['पुरवठादार', 'विक्रेता'], Permission: ['परवानगी', 'अनुमति'],
  Expires: ['संपते', 'समाप्त'], Cost: ['खर्च', 'लागत'], Session: ['अधिवेशन', 'सत्र'], Subject: ['विषय', 'विषय'], 'Department / ministry': ['विभाग / मंत्रालय', 'विभाग / मंत्रालय'],
  'Question / notice no.': ['प्रश्न / सूचना क्र.', 'प्रश्न / सूचना नं.'], 'Reply / outcome': ['उत्तर / निष्कर्ष', 'जवाब / नतीजा'], Copy: ['प्रत', 'प्रति'],
  'Details / action points': ['तपशील / करायच्या गोष्टी', 'विवरण / करने योग्य बातें'], 'Case / FIR no.': ['प्रकरण / FIR क्र.', 'मामला / FIR नं.'],
  'Court / police station': ['न्यायालय / पोलीस ठाणे', 'अदालत / थाना'], 'Our role': ['आपली भूमिका', 'हमारी भूमिका'], Advocate: ['वकील', 'वकील'],
  'Advocate mobile': ['वकिलांचा मोबाईल', 'वकील का मोबाइल'], 'Next hearing': ['पुढील सुनावणी', 'अगली सुनवाई'], Papers: ['कागदपत्रे', 'काग़ज़ात'],
  'Emergency / event': ['आपत्ती / घटना', 'आपदा / घटना'], 'Beneficiary / family': ['लाभार्थी / कुटुंब', 'लाभार्थी / परिवार'], 'Help given': ['दिलेली मदत', 'दी गई सहायता'],
  Quantity: ['संख्या', 'मात्रा'], 'Value (₹)': ['किंमत (₹)', 'मूल्य (₹)'], Help: ['मदत', 'सहायता'], Qty: ['संख्या', 'मात्रा'], Value: ['किंमत', 'मूल्य'],
  'Families helped': ['मदत मिळालेली कुटुंबे', 'सहायता पाए परिवार'], File: ['फाईल', 'फ़ाइल'], 'Family member': ['कुटुंबातील सदस्य', 'परिवार का सदस्य'],
  'Due / renewal date': ['मुदत / नूतनीकरण तारीख', 'नियत / नवीनीकरण तिथि'], Document: ['कागदपत्र', 'दस्तावेज़'], Due: ['मुदत', 'नियत तिथि'],

  // examples in empty boxes
  'e.g. PA, driver, computer operator': ['उदा. पीए, चालक, संगणक चालक', 'जैसे पीए, ड्राइवर, कंप्यूटर ऑपरेटर'],
  'e.g. Vidhan Sabha 2029': ['उदा. विधानसभा 2029', 'जैसे विधानसभा 2029'],
  'e.g. PM Awas, Ladki Bahin, Sanjay Gandhi Niradhar': ['उदा. पंतप्रधान आवास, लाडकी बहीण, संजय गांधी निराधार', 'जैसे पीएम आवास, लाडकी बहिन, संजय गांधी निराधार'],
  'e.g. 20 x 10 ft': ['उदा. 20 x 10 फूट', 'जैसे 20 x 10 फ़ुट'],
  'e.g. Winter Session 2026': ['उदा. हिवाळी अधिवेशन 2026', 'जैसे शीतकालीन सत्र 2026'],
  'e.g. July 2026 floods': ['उदा. जुलै 2026 मधील पूर', 'जैसे जुलाई 2026 की बाढ़'],
  'e.g. food kit, tarpaulin, medicines': ['उदा. अन्नधान्य किट, ताडपत्री, औषधे', 'जैसे राशन किट, तिरपाल, दवाइयाँ'],

  // help lines under the titles
  'Vargani and donations you give or receive: festivals, mandals, temples, causes. Record-keeping only.':
    ['तुम्ही दिलेली किंवा मिळालेली वर्गणी व देणगी: सण, मंडळे, मंदिरे, सामाजिक कामे. फक्त नोंदीसाठी.', 'आपके दिए या मिले चंदे और दान: त्योहार, मंडल, मंदिर, सामाजिक कार्य. केवल रिकॉर्ड के लिए.'],
  'Salaries and honorarium paid to office staff, drivers and workers. Tracker only.':
    ['कार्यालयीन कर्मचारी, चालक व कार्यकर्त्यांना दिलेला पगार व मानधन. फक्त नोंदीसाठी.', 'कार्यालय स्टाफ, ड्राइवर और कार्यकर्ताओं को दिया वेतन व मानदेय. केवल रिकॉर्ड के लिए.'],
  'Trip log with distance and fuel spend for every vehicle.':
    ['प्रत्येक वाहनाच्या प्रवासाची नोंद, अंतर व इंधन खर्चासह.', 'हर वाहन की यात्रा का रिकॉर्ड, दूरी और ईंधन खर्च के साथ.'],
  'Day-wise candidate expense register in the ECI categories, with bills. Keep vouchers for every entry.':
    ['निवडणूक आयोगाच्या प्रकारांनुसार उमेदवाराचा दैनंदिन खर्च, बिलांसह. प्रत्येक नोंदीचे व्हाउचर ठेवा.', 'चुनाव आयोग की श्रेणियों के अनुसार उम्मीदवार का रोज़ का खर्च, बिलों के साथ. हर प्रविष्टि का वाउचर रखें.'],
  'Booth-wise plan: in-charge, polling agent and your strength in each booth.':
    ['बूथनिहाय नियोजन: प्रत्येक बूथमधील प्रमुख, मतदान प्रतिनिधी आणि आपली ताकद.', 'बूथवार योजना: हर बूथ में प्रभारी, पोलिंग एजेंट और आपकी ताक़त.'],
  'Ground surveys and feedback rounds: what people said, area by area.':
    ['प्रत्यक्ष सर्वेक्षण व अभिप्राय: लोक काय म्हणाले, भागानुसार.', 'ज़मीनी सर्वे और राय: लोगों ने क्या कहा, क्षेत्र के अनुसार.'],
  'Government scheme applications you help people with, tracked until the benefit reaches them.':
    ['तुम्ही लोकांना मदत करता ते सरकारी योजनांचे अर्ज, लाभ मिळेपर्यंत पाठपुरावा.', 'सरकारी योजनाओं के आवेदन जिनमें आप लोगों की मदद करते हैं, लाभ मिलने तक निगरानी.'],
  'Health camps, document camps, job melas and other drives, with how many people benefited.':
    ['आरोग्य शिबिरे, कागदपत्र शिबिरे, रोजगार मेळावे व इतर उपक्रम, किती लोकांना लाभ झाला यासह.', 'स्वास्थ्य शिविर, दस्तावेज़ शिविर, रोज़गार मेले और अन्य अभियान, कितने लोगों को लाभ हुआ इसके साथ.'],
  'Press releases, news coverage, interviews and social posts.':
    ['प्रसिद्धी पत्रके, बातम्या, मुलाखती आणि सोशल पोस्ट.', 'प्रेस विज्ञप्ति, ख़बरें, साक्षात्कार और सोशल पोस्ट.'],
  'Where your hoardings are, their permissions and when they expire.':
    ['तुमची होर्डिंग कुठे आहेत, त्यांच्या परवानग्या आणि त्या कधी संपतात.', 'आपके होर्डिंग कहाँ हैं, उनकी अनुमतियाँ और वे कब समाप्त होती हैं.'],
  'Questions, calling attention notices, speeches, bills and committee work, session by session.':
    ['प्रश्न, लक्षवेधी सूचना, भाषणे, विधेयके व समिती कामकाज, अधिवेशननिहाय.', 'प्रश्न, ध्यानाकर्षण सूचनाएँ, भाषण, विधेयक और समिति कार्य, सत्र के अनुसार.'],
  'Party meetings, posts held, programmes and directives from the organisation.':
    ['पक्ष बैठका, भूषवलेली पदे, कार्यक्रम आणि संघटनेचे आदेश.', 'पार्टी बैठकें, धारित पद, कार्यक्रम और संगठन के निर्देश.'],
  'Court cases, FIRs and notices with hearing dates and your advocate.':
    ['न्यायालयीन प्रकरणे, FIR व नोटिसा, सुनावणीच्या तारखा व वकिलांसह.', 'अदालती मामले, FIR और नोटिस, सुनवाई की तारीखों और वकील के साथ.'],
  'Help given during floods, droughts, fires and other emergencies: who received what.':
    ['पूर, दुष्काळ, आग व इतर आपत्तींमध्ये दिलेली मदत: कोणाला काय मिळाले.', 'बाढ़, सूखा, आग और अन्य आपदाओं में दी गई सहायता: किसे क्या मिला.'],
  'Your political journey: photos, awards, clippings, speeches and milestones.':
    ['तुमचा राजकीय प्रवास: फोटो, पुरस्कार, कात्रणे, भाषणे आणि महत्त्वाचे टप्पे.', 'आपकी राजनीतिक यात्रा: फोटो, पुरस्कार, कतरनें, भाषण और अहम पड़ाव.'],
  'Your own and family paperwork: insurance, property, tax, vehicle papers and renewals. Visible only to you.':
    ['तुमची व कुटुंबाची कागदपत्रे: विमा, मालमत्ता, कर, वाहनाची कागदपत्रे व नूतनीकरण. फक्त तुम्हालाच दिसते.', 'आपके और परिवार के काग़ज़ात: बीमा, संपत्ति, कर, वाहन के काग़ज़ और नवीनीकरण. केवल आपको दिखता है.'],
};

// Stored choices: [English, Marathi, Hindi].
const CHOICE: Record<string, [string, string, string]> = {
  given: ['Given', 'दिली', 'दिया'], received: ['Received', 'मिळाली', 'मिला'],
  ganeshotsav: ['Ganeshotsav', 'गणेशोत्सव', 'गणेशोत्सव'], navratri: ['Navratri', 'नवरात्री', 'नवरात्रि'], shivjayanti: ['Shivjayanti', 'शिवजयंती', 'शिवजयंती'],
  ambedkar_jayanti: ['Ambedkar Jayanti', 'आंबेडकर जयंती', 'आंबेडकर जयंती'], other_festival: ['Other festival', 'इतर सण', 'अन्य त्योहार'],
  temple_religious: ['Temple / religious', 'मंदिर / धार्मिक', 'मंदिर / धार्मिक'], sports: ['Sports', 'क्रीडा', 'खेल'], education: ['Education', 'शिक्षण', 'शिक्षा'],
  medical_help: ['Medical help', 'वैद्यकीय मदत', 'चिकित्सा सहायता'], social_cause: ['Social cause', 'सामाजिक कार्य', 'सामाजिक कार्य'], party_fund: ['Party fund', 'पक्ष निधी', 'पार्टी फंड'],
  other: ['Other', 'इतर', 'अन्य'], cash: ['Cash', 'रोख', 'नकद'], bank: ['Bank', 'बँक', 'बैंक'],
  public_meeting_rally: ['Public meeting / rally', 'जाहीर सभा / रॅली', 'जनसभा / रैली'], campaign_vehicles: ['Campaign vehicles', 'प्रचार वाहने', 'प्रचार वाहन'],
  printed_material_posters: ['Printed material / posters', 'छापील साहित्य / पोस्टर', 'मुद्रित सामग्री / पोस्टर'], banners_hoardings: ['Banners / hoardings', 'बॅनर / होर्डिंग', 'बैनर / होर्डिंग'],
  newspaper_tv_ads: ['Newspaper / TV ads', 'वृत्तपत्र / टीव्ही जाहिराती', 'अख़बार / टीवी विज्ञापन'], social_media_digital: ['Social media / digital', 'सोशल मीडिया / डिजिटल', 'सोशल मीडिया / डिजिटल'],
  campaign_workers_agents: ['Campaign workers / agents', 'प्रचार कार्यकर्ते / प्रतिनिधी', 'प्रचार कार्यकर्ता / एजेंट'], campaign_office: ['Campaign office', 'प्रचार कार्यालय', 'प्रचार कार्यालय'],
  star_campaigner: ['Star campaigner', 'स्टार प्रचारक', 'स्टार प्रचारक'], refreshments: ['Refreshments', 'चहा नाश्ता', 'जलपान'],
  strong: ['Strong', 'मजबूत', 'मज़बूत'], swing: ['Swing', 'अनिश्चित', 'अनिश्चित'], weak: ['Weak', 'कमकुवत', 'कमज़ोर'],
  to_apply: ['To apply', 'अर्ज करायचा', 'आवेदन करना है'], applied: ['Applied', 'अर्ज केला', 'आवेदन किया'], documents_pending: ['Documents pending', 'कागदपत्रे बाकी', 'दस्तावेज़ बाकी'],
  approved: ['Approved', 'मंजूर', 'स्वीकृत'], rejected: ['Rejected', 'नाकारले', 'अस्वीकृत'], benefit_received: ['Benefit received', 'लाभ मिळाला', 'लाभ मिला'],
  health: ['Health', 'आरोग्य', 'स्वास्थ्य'], eye: ['Eye', 'नेत्र', 'नेत्र'], blood_donation: ['Blood donation', 'रक्तदान', 'रक्तदान'],
  documents_aadhaar: ['Documents / Aadhaar', 'कागदपत्रे / आधार', 'दस्तावेज़ / आधार'], scheme_registration: ['Scheme registration', 'योजना नोंदणी', 'योजना पंजीकरण'],
  job_mela: ['Job mela', 'रोजगार मेळावा', 'रोज़गार मेला'], women: ['Women', 'महिला', 'महिला'], farmers: ['Farmers', 'शेतकरी', 'किसान'],
  press_release: ['Press release', 'प्रसिद्धी पत्रक', 'प्रेस विज्ञप्ति'], news_coverage: ['News coverage', 'बातमी', 'ख़बर'], interview: ['Interview', 'मुलाखत', 'साक्षात्कार'],
  tv_debate: ['TV debate', 'टीव्ही चर्चा', 'टीवी बहस'], social_post: ['Social post', 'सोशल पोस्ट', 'सोशल पोस्ट'], advertisement: ['Advertisement', 'जाहिरात', 'विज्ञापन'],
  positive: ['Positive', 'सकारात्मक', 'सकारात्मक'], neutral: ['Neutral', 'तटस्थ', 'तटस्थ'], negative: ['Negative', 'नकारात्मक', 'नकारात्मक'],
  planned: ['Planned', 'नियोजित', 'नियोजित'], up: ['Up', 'लावलेले', 'लगा हुआ'], removed: ['Removed', 'काढले', 'हटाया'],
  starred_question: ['Starred question', 'तारांकित प्रश्न', 'तारांकित प्रश्न'], unstarred_question: ['Unstarred question', 'अतारांकित प्रश्न', 'अतारांकित प्रश्न'],
  calling_attention: ['Calling attention', 'लक्षवेधी सूचना', 'ध्यानाकर्षण सूचना'], zero_hour: ['Zero hour', 'शून्य प्रहर', 'शून्य काल'],
  adjournment_motion: ['Adjournment motion', 'स्थगन प्रस्ताव', 'स्थगन प्रस्ताव'], private_members_bill: ["Private member's bill", 'अशासकीय विधेयक', 'निजी सदस्य विधेयक'],
  debate_speech: ['Debate / speech', 'चर्चा / भाषण', 'बहस / भाषण'], committee_meeting: ['Committee meeting', 'समिती बैठक', 'समिति बैठक'],
  drafted: ['Drafted', 'मसुदा तयार', 'मसौदा तैयार'], submitted: ['Submitted', 'सादर केले', 'प्रस्तुत किया'], admitted: ['Admitted', 'स्वीकारले', 'स्वीकार हुआ'],
  answered: ['Answered', 'उत्तर मिळाले', 'जवाब मिला'], discussed: ['Discussed', 'चर्चा झाली', 'चर्चा हुई'], lapsed: ['Lapsed', 'व्यपगत', 'व्यपगत'],
  party_meeting: ['Party meeting', 'पक्ष बैठक', 'पार्टी बैठक'], post_held: ['Post held', 'भूषवलेले पद', 'धारित पद'], programme: ['Programme', 'कार्यक्रम', 'कार्यक्रम'],
  membership_drive: ['Membership drive', 'सदस्य नोंदणी मोहीम', 'सदस्यता अभियान'], directive: ['Directive', 'आदेश', 'निर्देश'], training: ['Training', 'प्रशिक्षण', 'प्रशिक्षण'],
  petitioner: ['Petitioner', 'याचिकाकर्ता', 'याचिकाकर्ता'], respondent: ['Respondent', 'प्रतिवादी', 'प्रतिवादी'], complainant: ['Complainant', 'तक्रारदार', 'शिकायतकर्ता'],
  accused: ['Accused', 'आरोपी', 'आरोपी'], witness: ['Witness', 'साक्षीदार', 'गवाह'], open: ['Open', 'सुरू', 'चालू'], stayed: ['Stayed', 'स्थगित', 'स्थगित'],
  disposed: ['Disposed', 'निकाली', 'निपटारा'], closed: ['Closed', 'बंद', 'बंद'], pending: ['Pending', 'बाकी', 'बाकी'], paid: ['Paid', 'दिले', 'दिया'],
  photo: ['Photo', 'फोटो', 'फोटो'], achievement: ['Achievement', 'कामगिरी', 'उपलब्धि'], award: ['Award', 'पुरस्कार', 'पुरस्कार'],
  newspaper_clipping: ['Newspaper clipping', 'वृत्तपत्र कात्रण', 'अख़बार कतरन'], speech: ['Speech', 'भाषण', 'भाषण'], video: ['Video', 'व्हिडिओ', 'वीडियो'],
  certificate: ['Certificate', 'प्रमाणपत्र', 'प्रमाणपत्र'], insurance: ['Insurance', 'विमा', 'बीमा'], property: ['Property', 'मालमत्ता', 'संपत्ति'],
  vehicle_papers: ['Vehicle papers', 'वाहनाची कागदपत्रे', 'वाहन के काग़ज़'], tax: ['Tax', 'कर', 'कर'], bills_utilities: ['Bills (power, water)', 'बिले (वीज, पाणी)', 'बिल (बिजली, पानी)'],
  bank_investments: ['Bank / investments', 'बँक / गुंतवणूक', 'बैंक / निवेश'],
};

/** A module's English text in the person's language (English when it is not in the table). */
export function modText(s: string | undefined, L: Lang): string {
  if (!s) return s ?? '';
  if (L === 'en') return s;
  return TEXT[s]?.[L === 'mr' ? 0 : 1] ?? s;
}
/** A stored choice (e.g. 'ganeshotsav') as a word in the person's language. */
export function modChoice(v: unknown, L: Lang): string {
  const c = CHOICE[String(v ?? '')];
  return c ? c[L === 'mr' ? 1 : L === 'hi' ? 2 : 0] : label(v);
}
