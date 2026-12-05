// Kinds of public work that people bring to an elected representative, with the words they use.
// The scheme finder matches what the user types against `keywords` (lower case; English, Marathi, Hindi and
// Marathi/Hindi typed in English letters). Ids are referred to by the funds in fundSchemes.*.ts: never rename an id.
//
// Writing keywords (see shared/library/finder.ts):
//  - Write the plain word once. Endings are handled by the finder: "रस्ता" also finds रस्ते, रस्त्याचे, रस्त्यासाठी; "rasta" also finds raste, rastyache.
//  - Spelling variants are handled too: long / short i and u, nukta, anusvara, ॉ / ा, doubled letters in English typing, w / v.
//  - A phrase ("पाण्याची टाकी", "school toilet") beats a single word inside it ("पाणी", "school"), so add phrases for special cases.
//  - Filler words ("काम", "बांधकाम", "दुरुस्ती", "new", "repair") are ignored, so do not rely on them.
//  - Run `npm run check:finder` after changing keywords.
import { T, type L3, type WorkGroup, type WorkType } from './types';

/** The groups in the order they are shown when a person picks the kind of work by hand. */
export const WORK_GROUPS: { k: WorkGroup; t: L3 }[] = [
  { k: 'roads', t: T('Roads and bridges', 'रस्ते व पूल', 'सड़कें व पुल') },
  { k: 'water', t: T('Water', 'पाणी', 'पानी') },
  { k: 'drainage', t: T('Drains and cleanliness', 'गटार व स्वच्छता', 'नाली व स्वच्छता') },
  { k: 'power', t: T('Lights and electricity', 'दिवे व वीज', 'लाइट व बिजली') },
  { k: 'buildings', t: T('Public buildings', 'सार्वजनिक इमारती', 'सार्वजनिक भवन') },
  { k: 'education', t: T('Education', 'शिक्षण', 'शिक्षा') },
  { k: 'health', t: T('Health', 'आरोग्य', 'स्वास्थ्य') },
  { k: 'sports', t: T('Sports and gardens', 'खेळ, व्यायाम व उद्यान', 'खेल, व्यायाम व उद्यान') },
  { k: 'religious_tourism', t: T('Pilgrimage and tourism', 'तीर्थक्षेत्र व पर्यटन', 'तीर्थ व पर्यटन') },
  { k: 'agriculture', t: T('Farming and irrigation', 'शेती व सिंचन', 'खेती व सिंचाई') },
  { k: 'social', t: T('Localities and housing', 'वस्ती सुधार व घरकुल', 'बस्ती सुधार व आवास') },
  { k: 'urban_amenities', t: T('City works', 'शहरी कामे', 'शहरी काम') },
  { k: 'safety', t: T('Safety', 'सुरक्षा', 'सुरक्षा') },
  { k: 'environment', t: T('Lakes and trees', 'तलाव व वृक्षारोपण', 'तालाब व वृक्षारोपण') },
  { k: 'other', t: T('Help for a person', 'व्यक्तीला मदत', 'व्यक्ति को सहायता') },
];

export const WORK_TYPES: WorkType[] = [
  // ---------- Roads ----------
  { id: 'internal_road', group: 'roads', name: T('Internal village / ward road (cement concrete, paver blocks)', 'गावांतर्गत / प्रभागातील रस्ता (काँक्रीट, पेव्हर ब्लॉक)', 'गाँव / वार्ड की अंदरूनी सड़क (सीमेंट कंक्रीट, पेवर ब्लॉक)'), keywords: [
    'internal road', 'cc road', 'c.c. road', 'cement road', 'cement concrete road', 'concrete road', 'concreting', 'paver block', 'paver blocks', 'paver', 'paving block', 'interlocking', 'lane', 'road', 'street', 'colony road', 'society road', 'ward road', 'pothole', 'potholes', 'murum road',
    'रस्ता', 'काँक्रीट रस्ता', 'सिमेंट रस्ता', 'काँक्रीटीकरण', 'काँक्रिटीकरण', 'सी.सी. रस्ता', 'सीसी रस्ता', 'सीसी रोड', 'पेव्हर ब्लॉक', 'पेवर ब्लॉक', 'पेव्हर', 'पेव्हिंग ब्लॉक', 'गट्टू', 'इंटरलॉकिंग', 'गल्ली', 'बोळ', 'अंतर्गत रस्ता', 'गावांतर्गत रस्ता', 'वस्ती रस्ता', 'रोड', 'खड्डे', 'मुरमीकरण', 'मुरूम',
    'सड़क', 'सीमेंट रोड', 'सीमेंट सड़क', 'कंक्रीट सड़क', 'पक्की सड़क', 'गली', 'खरंजा', 'गड्ढे', 'रास्ता',
    'rasta', 'cement rasta', 'siment rasta', 'kankrit rasta', 'concrete rasta', 'kankritikaran', 'concretikaran', 'cc rasta', 'pevar blok', 'pever block', 'pevar', 'gali', 'galli', 'bol', 'sadak', 'sadke', 'sarak', 'khadde', 'gattu', 'murum', 'murmikaran', 'antargat rasta', 'rod',
  ] },
  { id: 'approach_road', group: 'roads', name: T('Approach / link road between villages (tar road)', 'जोडरस्ता / पोहोच रस्ता (डांबरीकरण)', 'संपर्क सड़क / पहुँच मार्ग (डामरीकरण)'), keywords: [
    'approach road', 'link road', 'connecting road', 'tar road', 'tarring', 'asphalt', 'asphalt road', 'asphalting', 'bitumen', 'bt road', 'black top', 'village road', 'village to village road', 'district road', 'gram sadak', 'metalling', 'wbm', 'resurfacing', 'road widening', 'odr', 'mdr',
    'जोडरस्ता', 'जोड रस्ता', 'पोहोच रस्ता', 'पोच रस्ता', 'डांबरीकरण', 'डांबरी रस्ता', 'डांबर', 'खडीकरण', 'खडी', 'मजबुतीकरण', 'रुंदीकरण', 'ग्रामीण मार्ग', 'इतर जिल्हा मार्ग', 'प्रमुख जिल्हा मार्ग', 'जिल्हा मार्ग', 'गाव जोडणारा रस्ता', 'गावांना जोडणारा रस्ता', 'ग्राम सडक',
    'संपर्क सड़क', 'संपर्क मार्ग', 'पहुँच मार्ग', 'डामर', 'डामरीकरण', 'डामर सड़क', 'गिट्टी', 'ग्राम सड़क', 'लिंक रोड',
    'jod rasta', 'jodrasta', 'pohoch rasta', 'dambarikaran', 'dambari rasta', 'dambri rasta', 'dambar', 'khadikaran', 'khadi', 'damar', 'damarikaran', 'sampark sadak', 'majbutikaran', 'rundikaran',
  ] },
  { id: 'farm_road', group: 'roads', name: T('Farm / panand road', 'शेत रस्ता / पाणंद रस्ता', 'खेत सड़क / पाणंद रास्ता'), keywords: [
    'farm road', 'field road', 'panand', 'pandan', 'panand road', 'panand rasta', 'pandan rasta', 'shet rasta', 'shetrasta', 'shivar rasta', 'khet sadak', 'khet rasta', 'chakroad', 'chak road', 'shiv rasta', 'vahivat rasta', 'gadivat',
    'शेत रस्ता', 'शेतरस्ता', 'पाणंद', 'पाणंद रस्ता', 'पांदण', 'पांदण रस्ता', 'पानंद', 'शिवार रस्ता', 'शेती रस्ता', 'वहिवाट रस्ता', 'वहिवाटीचा रस्ता', 'गाडीवाट', 'गाडी रस्ता', 'बैलगाडी रस्ता', 'शिव रस्ता', 'शिवरस्ता',
    'खेत सड़क', 'खेत रास्ता', 'खेत मार्ग', 'चकरोड',
    'road to the farm', 'road to farms', 'road to the fields', 'शेतात जाणारा रस्ता', 'शेताकडे जाणारा रस्ता', 'खेत तक सड़क', 'खेतों तक रास्ता', 'shetat janara rasta', 'shetakade janara rasta',
  ] },
  { id: 'bridge_culvert', group: 'roads', name: T('Bridge, culvert or causeway', 'पूल, मोरी किंवा साकव', 'पुल, पुलिया या रपटा'), keywords: [
    'bridge', 'culvert', 'causeway', 'slab drain', 'slab culvert', 'pipe culvert', 'cd work', 'c.d. work', 'cross drainage', 'foot bridge', 'small bridge', 'minor bridge',
    'पूल', 'मोरी', 'साकव', 'नळकांडी पूल', 'नळकांडी', 'लहान पूल', 'ओढ्यावर पूल', 'नाल्यावर पूल', 'नदीवर पूल', 'फरशी पूल', 'सी.डी. वर्क', 'सीडी वर्क', 'पाईप मोरी', 'स्लॅब मोरी', 'झुलता पूल', 'लोखंडी पूल', 'पादचारी पूल',
    'पुल', 'पुलिया', 'रपटा', 'नदी पर पुल', 'नाले पर पुल',
    'pul', 'mori', 'sakav', 'nalkandi', 'puliya', 'rapta', 'farshi pul', 'nadivar pul', 'nalyavar pul',
  ] },
  { id: 'footpath', group: 'roads', name: T('Footpath, steps or pedestrian path', 'पदपथ, पायऱ्या किंवा पायवाट', 'फुटपाथ, सीढ़ियाँ या पैदल मार्ग'), keywords: [
    'footpath', 'foot path', 'steps', 'stairs', 'staircase', 'pathway', 'pedestrian path', 'walkway', 'sidewalk', 'skywalk',
    'पदपथ', 'पायऱ्या', 'पायरी', 'पायवाट', 'फुटपाथ', 'पादचारी मार्ग', 'पायी रस्ता', 'जिना',
    'सीढ़ी', 'सीढ़ियाँ', 'पैदल मार्ग', 'पैदल रास्ता', 'पगडंडी',
    'payvat', 'payrya', 'payri', 'futpath', 'padpath', 'sidhi', 'sidhiya', 'pagdandi', 'paidal marg',
  ] },
  // ---------- Water ----------
  { id: 'drinking_water', group: 'water', name: T('Drinking water supply scheme, pipeline or tap connections', 'पिण्याच्या पाण्याची योजना, जलवाहिनी किंवा नळजोडणी', 'पेयजल योजना, पाइपलाइन या नल कनेक्शन'), keywords: [
    'drinking water', 'water supply', 'water supply scheme', 'pipeline', 'pipe line', 'water pipeline', 'tap connection', 'tap water', 'tap', 'nal yojana', 'nal jal', 'har ghar jal', 'water problem', 'water shortage', 'water scarcity', 'water connection', 'water', 'rising main', 'distribution line', 'water tanker', 'tanker',
    'पाणीपुरवठा', 'पाणी पुरवठा', 'पिण्याचे पाणी', 'पाणी', 'जलवाहिनी', 'पाईपलाईन', 'पाइपलाइन', 'पाईप लाईन', 'नळ योजना', 'नळ पाणीपुरवठा योजना', 'नळजोडणी', 'नळ जोडणी', 'नळ कनेक्शन', 'नळ', 'घरोघरी नळ', 'हर घर जल', 'पाणी टंचाई', 'पाणीटंचाई', 'पाण्याची समस्या', 'पाणी योजना', 'टँकर', 'वितरण वाहिनी',
    'पेयजल', 'पीने का पानी', 'पानी', 'नल', 'नल कनेक्शन', 'नल जल', 'नल योजना', 'जलापूर्ति', 'जल आपूर्ति', 'पानी की पाइपलाइन',
    'pani purvatha', 'panipurvatha', 'pani', 'pinyache pani', 'nal yojna', 'nal jodni', 'nal connection', 'pani tanchai', 'pine ka pani', 'peyjal', 'jalvahini', 'paipline', 'pipline', 'paip lain',
  ] },
  { id: 'water_tank', group: 'water', name: T('Water tank (overhead or ground level)', 'पाण्याची टाकी (जलकुंभ)', 'पानी की टंकी (जलकुंभ)'), keywords: [
    'water tank', 'overhead tank', 'over head tank', 'oht', 'esr', 'gsr', 'storage tank', 'sump', 'sump well', 'elevated reservoir', 'ground reservoir', 'tank',
    'पाण्याची टाकी', 'पाणी टाकी', 'जलकुंभ', 'टाकी', 'उंच टाकी', 'साठवण टाकी', 'पाणी साठवण टाकी', 'जमिनीवरील टाकी', 'संप', 'ओव्हरहेड टाकी',
    'पानी की टंकी', 'टंकी', 'पानी टंकी', 'ओवरहेड टैंक',
    'taki', 'pani taki', 'pani chi taki', 'jalkumbh', 'tanki', 'pani ki tanki', 'pani tanki',
  ] },
  { id: 'borewell_handpump', group: 'water', name: T('Bore well, hand pump or public well', 'विंधन विहीर (बोअरवेल), हातपंप किंवा सार्वजनिक विहीर', 'बोरवेल, हैंडपंप या सार्वजनिक कुआँ'), keywords: [
    'borewell', 'bore well', 'bore', 'boring', 'tube well', 'tubewell', 'hand pump', 'handpump', 'public well', 'well', 'open well', 'dug well', 'well deepening', 'submersible pump', 'motor pump',
    'विंधन विहीर', 'बोअरवेल', 'बोअर', 'बोरवेल', 'बोर', 'कूपनलिका', 'हातपंप', 'विहीर', 'सार्वजनिक विहीर', 'विहीर खोलीकरण', 'बारव', 'सबमर्सिबल पंप', 'मोटार पंप', 'पाण्याची मोटार',
    'हैंडपंप', 'हैण्डपम्प', 'नलकूप', 'कुआँ', 'कुआ', 'बोरिंग', 'ट्यूबवेल',
    'vihir', 'hatpamp', 'hatpump', 'hathpump', 'borvel', 'boarwell', 'bor', 'kupnalika', 'vindhan vihir', 'kua', 'kuan', 'nalkup', 'barav',
  ] },
  { id: 'water_purifier', group: 'water', name: T('Water purification plant (RO / water ATM)', 'जलशुद्धीकरण संयंत्र (आरओ / वॉटर एटीएम)', 'जल शुद्धिकरण संयंत्र (आरओ / वॉटर एटीएम)'), keywords: [
    'ro plant', 'r.o. plant', 'ro', 'water atm', 'water purifier', 'purifier', 'filter plant', 'water filter', 'filter', 'filtration plant', 'purification plant', 'water treatment plant', 'wtp', 'pure water',
    'आरओ', 'आर.ओ.', 'आरओ प्लांट', 'आर.ओ. प्लांट', 'जलशुद्धीकरण', 'जलशुद्धीकरण केंद्र', 'जल शुद्धीकरण', 'वॉटर एटीएम', 'पाणी एटीएम', 'फिल्टर प्लांट', 'वॉटर फिल्टर', 'फिल्टर', 'शुद्ध पाणी', 'पाणी शुद्धीकरण',
    'जल शुद्धिकरण', 'शुद्ध पानी', 'शुद्ध पेयजल',
    'aro plant', 'jalshuddhikaran', 'shuddh pani', 'pani atm',
  ] },
  // ---------- Drainage and sanitation ----------
  { id: 'drainage', group: 'drainage', name: T('Drain, gutter or sewer line', 'गटार, नाली किंवा भुयारी गटार', 'नाली, गटर या सीवर लाइन'), keywords: [
    'drain', 'drainage', 'drainage line', 'gutter', 'sewer', 'sewer line', 'sewage', 'sewerage', 'underground drain', 'underground drainage', 'open drain', 'closed drain', 'storm water drain', 'nala', 'nallah', 'waste water', 'soak pit', 'chamber', 'manhole',
    'गटार', 'गटर', 'नाली', 'भुयारी गटार', 'भूमिगत गटार', 'बंदिस्त गटार', 'उघडी गटार', 'सांडपाणी', 'सांडपाणी व्यवस्थापन', 'मलनिस्सारण', 'नाला', 'ड्रेनेज', 'ड्रेनेज लाईन', 'शोषखड्डा', 'शोष खड्डा', 'चेंबर', 'पावसाळी गटार', 'निचरा',
    'सीवर', 'सीवर लाइन', 'सीवरेज', 'गंदा पानी', 'जल निकासी', 'निकासी',
    'gatar', 'gutar', 'gattar', 'nali', 'sandpani', 'bhuyari gatar', 'drenej', 'dranage', 'drainej', 'shoshkhadda', 'sivar', 'sewar', 'nikasi', 'jal nikasi', 'ganda pani', 'menhole',
  ] },
  { id: 'public_toilet', group: 'drainage', name: T('Public toilet or community sanitary complex', 'सार्वजनिक शौचालय', 'सार्वजनिक शौचालय'), keywords: [
    'public toilet', 'toilet', 'sanitary complex', 'community toilet', 'urinal', 'sulabh', 'sulabh shauchalaya', 'latrine', 'lavatory', 'washroom', 'ladies toilet', 'women toilet', 'pay and use',
    'शौचालय', 'सार्वजनिक शौचालय', 'सामुदायिक शौचालय', 'मुतारी', 'स्वच्छतागृह', 'महिला स्वच्छतागृह', 'सुलभ शौचालय', 'संडास', 'टॉयलेट', 'प्रसाधनगृह',
    'मूत्रालय', 'पेशाबघर', 'सुलभ',
    'sauchalay', 'shauchalay', 'shochalay', 'sochalay', 'shauchalaya', 'mutari', 'swachhatagruh', 'swachhata gruh', 'sandas', 'toylet', 'mutralay',
  ] },
  { id: 'solid_waste', group: 'drainage', name: T('Solid waste management (garbage vehicle, compost, dumping yard)', 'घनकचरा व्यवस्थापन (घंटागाडी, कंपोस्ट, कचरा डेपो)', 'ठोस अपशिष्ट प्रबंधन (कचरा गाड़ी, कम्पोस्ट, डंपिंग यार्ड)'), keywords: [
    'solid waste', 'garbage', 'waste', 'waste management', 'ghantagadi', 'garbage van', 'garbage vehicle', 'compost', 'composting', 'dumping', 'dumping ground', 'dumping yard', 'dustbin', 'waste segregation', 'cleanliness', 'sanitation', 'trash', 'rubbish', 'plastic waste',
    'घनकचरा', 'घनकचरा व्यवस्थापन', 'कचरा', 'कचरा व्यवस्थापन', 'घंटागाडी', 'कचरा गाडी', 'कचरागाडी', 'कंपोस्ट', 'कंपोस्ट खत', 'कचरा डेपो', 'कचराकुंडी', 'कचरा कुंडी', 'कचरा पेटी', 'डस्टबिन', 'स्वच्छता', 'कचरा संकलन', 'कचरा वर्गीकरण', 'खत प्रकल्प', 'नाडेप', 'गांडूळ खत', 'प्लास्टिक कचरा',
    'कूड़ा', 'कूड़ादान', 'कचरा गाड़ी', 'कूड़ा गाड़ी', 'ठोस अपशिष्ट', 'कचरा प्रबंधन', 'सफाई', 'साफ सफाई',
    'kachra', 'kachara', 'kachra gadi', 'ghanta gadi', 'kuda', 'kudadan', 'swachata', 'swachhata', 'safai', 'saf safai', 'kachrakundi', 'kachra kundi', 'ghankachra', 'kampost',
  ] },
  // ---------- Power and lights ----------
  { id: 'street_light', group: 'power', name: T('Street lights, high-mast or solar lamps', 'पथदिवे, हायमास्ट किंवा सौर दिवे', 'स्ट्रीट लाइट, हाईमास्ट या सोलर लैंप'), keywords: [
    'street light', 'streetlight', 'street lamp', 'high mast', 'highmast', 'hi mast', 'high mast light', 'solar light', 'solar street light', 'solar lamp', 'led light', 'led', 'lamp post', 'light pole', 'light', 'lighting', 'flood light', 'mast light',
    'पथदिवे', 'पथदिवा', 'पथ दिवे', 'हायमास्ट', 'हाय मास्ट', 'हायमास्ट दिवे', 'हायमास्ट लाईट', 'सौर दिवे', 'सौर पथदिवे', 'सोलर लाईट', 'सोलर दिवे', 'दिवाबत्ती', 'दिवा बत्ती', 'लाईट', 'लाइट', 'स्ट्रीट लाईट', 'स्ट्रीट लाइट', 'दिवे', 'एलईडी', 'एलईडी दिवे', 'फ्लड लाईट',
    'हाईमास्ट', 'हाई मास्ट', 'सोलर लाइट', 'सौर लाइट', 'बत्ती', 'रोड लाइट', 'रोड लाईट',
    'pathdive', 'path dive', 'divabatti', 'diva batti', 'dive', 'laight', 'lait', 'haymast', 'himast', 'solar dive', 'batti', 'road light', 'street lite', 'streetlite', 'lite', 'pole light',
  ] },
  { id: 'electric_supply', group: 'power', name: T('Electric transformer (DP), poles or new line', 'विद्युत रोहित्र (डीपी), खांब किंवा नवीन वाहिनी', 'ट्रांसफॉर्मर (डीपी), खंभे या नई लाइन'), keywords: [
    'transformer', 'dp', 'd.p.', 'electric pole', 'pole', 'electricity', 'electricity line', 'electric line', 'power supply', 'power line', 'power cut', 'load shedding', 'low voltage', 'voltage', 'electric connection', 'electricity connection', 'ht line', 'lt line', 'feeder', 'substation', 'sub station', 'msedcl', 'mseb', 'mahavitaran',
    'रोहित्र', 'डीपी', 'डी.पी.', 'ट्रान्सफॉर्मर', 'ट्रान्सफार्मर', 'विद्युत रोहित्र', 'विद्युत खांब', 'विजेचे खांब', 'खांब', 'पोल', 'वीज', 'वीजपुरवठा', 'वीज पुरवठा', 'वीज वाहिनी', 'वीजवाहिनी', 'विद्युत वाहिनी', 'विद्युत पुरवठा', 'विद्युत', 'विद्युतीकरण', 'वीज जोडणी', 'वीज कनेक्शन', 'कमी दाब', 'भारनियमन', 'लोडशेडिंग', 'वीज उपकेंद्र', 'विद्युत उपकेंद्र', 'सबस्टेशन', 'विजेच्या तारा', 'महावितरण',
    'ट्रांसफार्मर', 'ट्रांसफॉर्मर', 'बिजली', 'बिजली का खंभा', 'खंभा', 'बिजली लाइन', 'बिजली कनेक्शन', 'बिजली आपूर्ति', 'लो वोल्टेज', 'विद्युत आपूर्ति',
    'rohitra', 'transformar', 'transfarmar', 'vij', 'vij purvatha', 'vijpurvatha', 'bijli', 'bijali', 'khamb', 'khamba', 'vidyut', 'load sheding',
  ] },
  { id: 'solar_project', group: 'power', name: T('Solar power for public buildings or water schemes', 'सार्वजनिक इमारती / पाणी योजनेसाठी सौर ऊर्जा', 'सार्वजनिक भवन / जल योजना के लिए सौर ऊर्जा'), keywords: [
    'solar', 'solar panel', 'rooftop solar', 'roof top solar', 'solar pump', 'solar plant', 'solar power', 'solar energy', 'solar system', 'solar water heater', 'solar project', 'renewable energy',
    'सौर ऊर्जा', 'सौरऊर्जा', 'सोलर', 'सौर पंप', 'सौर पॅनल', 'सोलर पॅनल', 'सोलर पॅनेल', 'सौर', 'सौर प्रकल्प', 'सोलर प्लांट', 'सौर कृषी पंप', 'सोलर पंप', 'रूफटॉप सोलर', 'सोलर सिस्टीम',
    'सोलर पैनल', 'सौर पैनल', 'सौर संयंत्र',
    'saur urja', 'sour urja', 'solar pamp', 'saur pump', 'saur',
  ] },
  // ---------- Public buildings ----------
  { id: 'community_hall', group: 'buildings', name: T('Community hall / samaj mandir / multipurpose hall', 'सामाजिक सभागृह / समाज मंदिर / बहुउद्देशीय सभागृह', 'सामुदायिक भवन / समाज मंदिर / बहुउद्देशीय हॉल'), keywords: [
    'community hall', 'samaj mandir', 'samajmandir', 'multipurpose hall', 'multi purpose hall', 'cultural hall', 'hall', 'function hall', 'marriage hall', 'mangal karyalay', 'community centre', 'community center', 'samaj bhavan', 'cultural centre', 'meeting hall', 'open stage',
    'सभागृह', 'सामाजिक सभागृह', 'समाज मंदिर', 'समाजमंदिर', 'सांस्कृतिक भवन', 'सांस्कृतिक सभागृह', 'बहुउद्देशीय सभागृह', 'बहुउद्देशीय हॉल', 'मंगल कार्यालय', 'हॉल', 'सामाजिक भवन', 'समाज भवन', 'सभामंडप', 'सभा मंडप', 'रंगमंच', 'खुला रंगमंच', 'व्यासपीठ', 'कम्युनिटी हॉल', 'लग्न हॉल', 'विवाह हॉल',
    'सामुदायिक भवन', 'सामुदायिक केंद्र', 'बारात घर', 'मंगल भवन', 'सभा भवन',
    'sabhagruh', 'sabhagruha', 'sabhagrih', 'sanskrutik bhavan', 'samudayik bhavan', 'sabhamandap', 'sabha mandap', 'hol', 'kamyuniti hol', 'barat ghar', 'rangmanch',
  ] },
  { id: 'gp_office', group: 'buildings', name: T('Gram Panchayat office building', 'ग्रामपंचायत कार्यालय इमारत', 'ग्राम पंचायत कार्यालय भवन'), keywords: [
    'gram panchayat office', 'panchayat building', 'gp office', 'gp building', 'panchayat office', 'gram panchayat building', 'panchayat bhavan', 'gram sachivalaya', 'gram sachivalay', 'village secretariat', 'talathi office',
    'ग्रामपंचायत कार्यालय', 'ग्रामपंचायत इमारत', 'ग्रामसचिवालय', 'ग्राम सचिवालय', 'पंचायत भवन', 'ग्रामपंचायत भवन', 'पंचायत कार्यालय', 'ग्रा.पं. कार्यालय', 'तलाठी कार्यालय',
    'ग्राम पंचायत कार्यालय', 'ग्राम पंचायत भवन', 'पंचायत घर',
    'grampanchayat karyalay', 'gram panchayat karyalay', 'grampanchayat imarat', 'gramsachivalay', 'panchayat ghar', 'gp karyalay', 'talathi karyalay',
  ] },
  { id: 'crematorium', group: 'buildings', name: T('Crematorium / burial ground (shed, road, water, compound)', 'स्मशानभूमी / दफनभूमी (शेड, रस्ता, पाणी, कुंपण)', 'श्मशान / कब्रिस्तान (शेड, सड़क, पानी, चारदीवारी)'), keywords: [
    'crematorium', 'cremation', 'cremation ground', 'cremation shed', 'burial ground', 'graveyard', 'cemetery', 'kabristan', 'kabrastan', 'smashan', 'smashanbhumi', 'smashan bhumi', 'shmashan', 'samshan', 'smashan shed', 'dahan shed', 'dahanshed', 'dafanbhumi', 'dafan bhumi', 'last rites', 'funeral', 'funeral shed', 'electric crematorium', 'gas crematorium',
    'स्मशानभूमी', 'स्मशान', 'स्मशान भूमी', 'दफनभूमी', 'दफन भूमी', 'कब्रस्तान', 'स्मशान शेड', 'स्मशानभूमी शेड', 'दहनशेड', 'दहन शेड', 'दहनभूमी', 'स्मशानघाट', 'अंत्यविधी', 'अंत्यसंस्कार', 'मसणवट', 'वैकुंठधाम', 'विद्युतदाहिनी', 'विद्युत दाहिनी', 'गॅस दाहिनी',
    'श्मशान', 'श्मशान घाट', 'श्मशानघाट', 'कब्रिस्तान', 'मुक्तिधाम', 'शवदाह गृह', 'अंतिम संस्कार',
    'shamshan', 'shamshan ghat', 'smshan', 'qabristan', 'muktidham', 'antyavidhi', 'masanvat',
    'मोक्षधाम', 'वैकुंठ धाम', 'mokshadham', 'moksha dham', 'mukti dham', 'vaikunthdham', 'vaikunth dham', 'अंत्यसंस्कार शेड', 'antyasanskar shed',
  ] },
  { id: 'compound_wall', group: 'buildings', name: T('Compound wall or fencing for a public place', 'सार्वजनिक जागेला संरक्षक भिंत / कुंपण', 'सार्वजनिक स्थल की चारदीवारी / बाड़'), keywords: [
    'compound wall', 'compound', 'fencing', 'fence', 'boundary wall', 'boundary', 'retaining wall', 'protection wall', 'wall', 'wire fencing', 'chain link fencing', 'gate', 'entrance gate', 'main gate', 'entrance arch', 'welcome arch',
    'संरक्षक भिंत', 'संरक्षण भिंत', 'कुंपण', 'आवार भिंत', 'वॉल कंपाउंड', 'वॉल कंपाऊंड', 'कंपाउंड', 'कंपाऊंड', 'कंपाउंड वॉल', 'भिंत', 'तार कुंपण', 'तारेचे कुंपण', 'जाळी कुंपण', 'प्रवेशद्वार', 'स्वागत कमान', 'कमान', 'गेट',
    'चारदीवारी', 'चहारदीवारी', 'बाउंड्री वॉल', 'बाउंड्री', 'बाड़', 'तार फेंसिंग', 'फेंसिंग', 'दीवार', 'प्रवेश द्वार',
    'sanrakshak bhint', 'sanrakshan bhint', 'kumpan', 'kampaund', 'val kampaund', 'bhint', 'chardivari', 'baundri', 'divar', 'tar kumpan', 'kaman', 'swagat kaman', 'praveshdwar',
  ] },
  { id: 'bus_shelter', group: 'buildings', name: T('Bus stop shelter', 'बस थांबा निवारा (प्रवासी निवारा)', 'बस स्टॉप शेड (यात्री प्रतीक्षालय)'), keywords: [
    'bus stop', 'bus shelter', 'bus stand', 'pick up shed', 'pickup shed', 'passenger shelter', 'bus stop shed', 'waiting shed', 'bus bay', 'st stand', 'bus station',
    'प्रवासी निवारा', 'बस थांबा', 'बस निवारा', 'बस स्टॉप', 'बसथांबा', 'बस स्थानक', 'बसस्थानक', 'एसटी स्टँड', 'एस.टी. स्टँड', 'एसटी थांबा', 'पिकअप शेड', 'प्रवासी शेड', 'बस स्टँड',
    'बस स्टैंड', 'बस स्टॉप शेड', 'यात्री प्रतीक्षालय', 'यात्री शेड', 'प्रतीक्षालय', 'बस अड्डा',
    'pravasi nivara', 'pravasinivara', 'bas thamba', 'bus thamba', 'bas stop', 'bas stand', 'yatri pratikshalay', 'pikap shed', 'bus adda',
  ] },
  { id: 'market_shed', group: 'buildings', name: T('Weekly market platform, market shed or shopping complex', 'आठवडी बाजार ओटे, बाजार शेड किंवा व्यापारी संकुल', 'साप्ताहिक बाज़ार चबूतरे, बाज़ार शेड या व्यापारिक संकुल'), keywords: [
    'market', 'weekly market', 'bazar', 'bazaar', 'market shed', 'market yard', 'shopping complex', 'shopping centre', 'shops', 'shop', 'commercial complex', 'vegetable market', 'fish market', 'mutton market', 'meat market', 'hawkers zone', 'vendor zone', 'market platform', 'ota', 'haat', 'mandi',
    'आठवडी बाजार', 'आठवडे बाजार', 'बाजार ओटे', 'ओटे', 'ओटा', 'बाजार', 'बाजार शेड', 'बाजारतळ', 'बाजार तळ', 'बाजारपेठ', 'व्यापारी संकुल', 'व्यापारी गाळे', 'गाळे', 'दुकान गाळे', 'दुकाने', 'भाजी मंडई', 'भाजी मार्केट', 'मंडई', 'मार्केट', 'मटण मार्केट', 'मच्छी मार्केट', 'मासळी बाजार', 'शॉपिंग कॉम्प्लेक्स', 'शॉपिंग सेंटर',
    'साप्ताहिक बाज़ार', 'हाट', 'हाट बाजार', 'मंडी', 'सब्जी मंडी', 'बाजार चबूतरा', 'चबूतरा', 'दुकानें',
    'bajar', 'athavdi bajar', 'aathavadi bajar', 'athvadi bazar', 'bajar ote', 'ote', 'gale', 'vyapari sankul', 'mandai', 'bhaji mandai', 'bhaji market', 'hat bazar', 'sabji mandi', 'dukan', 'dukane',
  ] },
  // ---------- Education ----------
  { id: 'school_building', group: 'education', name: T('School classroom, building repair or compound', 'शाळा वर्गखोली, इमारत दुरुस्ती किंवा कुंपण', 'स्कूल कक्षा, भवन मरम्मत या चारदीवारी'), keywords: [
    'school', 'classroom', 'class room', 'school repair', 'school building', 'zp school', 'school room', 'school roof', 'primary school', 'high school', 'secondary school', 'kitchen shed', 'ashram school', 'ashramshala', 'college building', 'junior college',
    'शाळा', 'वर्गखोली', 'वर्ग खोली', 'शाळा दुरुस्ती', 'शाळा इमारत', 'जिल्हा परिषद शाळा', 'जि.प. शाळा', 'जिप शाळा', 'झेडपी शाळा', 'प्राथमिक शाळा', 'माध्यमिक शाळा', 'हायस्कूल', 'शाळेचे छत', 'शाळेचे पत्रे', 'शाळा खोली', 'शालेय इमारत', 'आश्रमशाळा', 'आश्रम शाळा', 'किचन शेड', 'महाविद्यालय इमारत', 'विद्यालय',
    'स्कूल', 'स्कूल भवन', 'कक्षा', 'विद्यालय भवन', 'पाठशाला', 'प्राथमिक विद्यालय', 'स्कूल की छत', 'अतिरिक्त कक्ष',
    'shala', 'vargkholi', 'varg kholi', 'zp shala', 'jilha parishad shala', 'prathmik shala', 'skul', 'vidyalay', 'pathshala', 'kaksha', 'haiskul',
  ] },
  { id: 'school_facilities', group: 'education', name: T('School facilities: digital classroom, computers, benches, lab, toilets', 'शाळा सुविधा: डिजिटल वर्ग, संगणक, बाक, प्रयोगशाळा, शौचालय', 'स्कूल सुविधाएँ: डिजिटल कक्षा, कंप्यूटर, बेंच, प्रयोगशाला, शौचालय'), keywords: [
    'digital classroom', 'digital class', 'digital school', 'e-learning', 'elearning', 'computer lab', 'computers', 'computer', 'benches', 'bench', 'desks', 'desk bench', 'dual desk', 'school toilet', 'science lab', 'laboratory', 'lab', 'smart class', 'smart classroom', 'smart tv', 'projector', 'school furniture', 'furniture', 'school drinking water', 'tablets', 'interactive board', 'smart board', 'teaching aids',
    'डिजिटल शाळा', 'डिजिटल वर्ग', 'डिजिटल क्लासरूम', 'ई-लर्निंग', 'संगणक', 'संगणक कक्ष', 'संगणक प्रयोगशाळा', 'संगणक लॅब', 'बाक', 'बेंच', 'बाके', 'डेस्क बेंच', 'ड्युअल डेस्क', 'प्रयोगशाळा', 'विज्ञान प्रयोगशाळा', 'स्मार्ट क्लास', 'स्मार्ट क्लासरूम', 'स्मार्ट टीव्ही', 'प्रोजेक्टर', 'शाळा शौचालय', 'शालेय साहित्य', 'शाळा फर्निचर', 'फर्निचर', 'शाळेत पिण्याचे पाणी', 'टॅबलेट', 'स्मार्ट बोर्ड', 'शैक्षणिक साहित्य',
    'कंप्यूटर', 'कम्प्यूटर', 'कंप्यूटर लैब', 'प्रयोगशाला', 'विज्ञान प्रयोगशाला', 'डिजिटल कक्षा', 'स्कूल शौचालय', 'डेस्क', 'फर्नीचर',
    'sanganak', 'sangnak', 'kampyutar', 'komputer', 'bak', 'bake', 'prayogshala', 'smart klas', 'digital shala', 'digital varg', 'e larning', 'shala shauchalay', 'farnichar',
  ] },
  { id: 'anganwadi', group: 'education', name: T('Anganwadi building', 'अंगणवाडी इमारत', 'आंगनवाड़ी भवन'), keywords: [
    'anganwadi', 'anganvadi', 'aanganwadi', 'anganwadi building', 'anganwadi centre', 'balwadi', 'balvadi', 'icds', 'creche', 'anganbadi', 'aganwadi',
    'अंगणवाडी', 'अंगणवाडी इमारत', 'अंगणवाडी केंद्र', 'बालवाडी', 'मिनी अंगणवाडी', 'पाळणाघर',
    'आंगनवाड़ी', 'आंगनबाड़ी', 'आंगनवाड़ी भवन', 'आंगनवाड़ी केंद्र', 'बालवाड़ी',
    'anganwadi imarat', 'palnaghar',
  ] },
  { id: 'library_study', group: 'education', name: T('Public library or study centre (abhyasika)', 'सार्वजनिक वाचनालय / अभ्यासिका', 'सार्वजनिक पुस्तकालय / अध्ययन केंद्र'), keywords: [
    'library', 'public library', 'study centre', 'study center', 'study room', 'study', 'reading room', 'abhyasika', 'vachanalay', 'vachnalay', 'granthalay', 'e-library', 'digital library', 'competitive exam centre', 'books', 'book bank',
    'वाचनालय', 'सार्वजनिक वाचनालय', 'ग्रंथालय', 'अभ्यासिका', 'अभ्यास केंद्र', 'स्पर्धा परीक्षा केंद्र', 'स्पर्धा परीक्षा अभ्यासिका', 'ई-लायब्ररी', 'लायब्ररी', 'डिजिटल लायब्ररी', 'पुस्तके', 'पुस्तक पेढी',
    'पुस्तकालय', 'अध्ययन केंद्र', 'लाइब्रेरी', 'अध्ययन कक्ष',
    'abhyasik', 'pustakalay', 'laybrari', 'librari', 'adhyayan kendra', 'spardha pariksha',
  ] },
  // ---------- Health ----------
  { id: 'health_centre', group: 'health', name: T('Primary health centre, sub-centre or hospital building / repair', 'प्राथमिक आरोग्य केंद्र, उपकेंद्र किंवा रुग्णालय इमारत / दुरुस्ती', 'प्राथमिक स्वास्थ्य केंद्र, उपकेंद्र या अस्पताल भवन / मरम्मत'), keywords: [
    'health centre', 'health center', 'phc', 'primary health centre', 'sub centre', 'sub center', 'subcentre', 'hospital', 'dispensary', 'clinic', 'rural hospital', 'hospital building', 'maternity home', 'maternity ward', 'wellness centre', 'aapla dawakhana', 'mohalla clinic',
    'आरोग्य केंद्र', 'प्राथमिक आरोग्य केंद्र', 'उपकेंद्र', 'आरोग्य उपकेंद्र', 'रुग्णालय', 'दवाखाना', 'ग्रामीण रुग्णालय', 'उपजिल्हा रुग्णालय', 'जिल्हा रुग्णालय', 'सरकारी दवाखाना', 'हॉस्पिटल', 'प्रसूतिगृह', 'आरोग्य मंदिर', 'आपला दवाखाना', 'आरोग्यवर्धिनी केंद्र', 'आरोग्यवर्धिनी', 'क्लिनिक',
    'स्वास्थ्य केंद्र', 'प्राथमिक स्वास्थ्य केंद्र', 'उप स्वास्थ्य केंद्र', 'अस्पताल', 'औषधालय', 'डिस्पेंसरी', 'चिकित्सालय', 'सरकारी अस्पताल',
    'arogya kendra', 'arogyakendra', 'davakhana', 'rugnalay', 'haspatal', 'aspatal', 'upkendra', 'swasthya kendra', 'prathmik arogya kendra', 'klinik',
  ] },
  { id: 'ambulance_equipment', group: 'health', name: T('Ambulance, hearse van or medical equipment', 'रुग्णवाहिका, शववाहिनी किंवा वैद्यकीय उपकरणे', 'एम्बुलेंस, शव वाहन या चिकित्सा उपकरण'), keywords: [
    'ambulance', 'hearse', 'hearse van', 'medical equipment', 'dialysis', 'dialysis machine', 'x-ray', 'xray', 'x-ray machine', 'oxygen', 'oxygen plant', 'oxygen concentrator', 'ventilator', 'sonography', 'sonography machine', 'ecg', 'ecg machine', 'ct scan', 'mri', 'blood bank', 'mortuary van', 'dead body van', 'cardiac ambulance', 'hospital equipment', 'hospital beds',
    'रुग्णवाहिका', 'शववाहिनी', 'शववाहिका', 'वैद्यकीय उपकरणे', 'वैद्यकीय साहित्य', 'डायलिसिस', 'डायलिसिस मशीन', 'डायलेसिस', 'एक्स-रे', 'एक्सरे', 'ऑक्सिजन', 'ऑक्सिजन प्लांट', 'व्हेंटिलेटर', 'सोनोग्राफी', 'सोनोग्राफी मशीन', 'ईसीजी', 'सीटी स्कॅन', 'अँब्युलन्स', 'ॲम्ब्युलन्स', 'अम्ब्युलन्स', 'रक्तपेढी', 'शीतपेटी', 'शवागार', 'रुग्णालय उपकरणे',
    'एम्बुलेंस', 'एंबुलेंस', 'शव वाहन', 'शववाहन', 'चिकित्सा उपकरण', 'मेडिकल उपकरण', 'ऑक्सीजन', 'वेंटिलेटर', 'रक्त बैंक', 'ब्लड बैंक',
    'rugnavahika', 'rugnvahika', 'rugnavahini', 'ambulans', 'ambulence', 'embulance', 'embulans', 'shavvahini', 'shav vahini', 'shav vahan', 'dialisis', 'dayalisis', 'eksre', 'oksijan', 'sonografi',
  ] },
  { id: 'veterinary', group: 'health', name: T('Veterinary dispensary building', 'पशुवैद्यकीय दवाखाना इमारत', 'पशु चिकित्सालय भवन'), keywords: [
    'veterinary', 'veterinary hospital', 'veterinary dispensary', 'veterinary clinic', 'animal hospital', 'animal clinic', 'cattle hospital', 'vet hospital', 'cattle shed', 'gaushala', 'goshala', 'animal husbandry',
    'पशुवैद्यकीय', 'पशुवैद्यकीय दवाखाना', 'पशुवैद्यकीय रुग्णालय', 'गुरांचा दवाखाना', 'जनावरांचा दवाखाना', 'पशु दवाखाना', 'पशुसंवर्धन', 'पशुचिकित्सालय', 'गोशाळा', 'गोठा', 'जनावरांचा गोठा',
    'पशु चिकित्सालय', 'पशु अस्पताल', 'पशु औषधालय', 'गौशाला', 'गोशाला', 'पशुपालन', 'मवेशी अस्पताल',
    'pashuvaidyakiya', 'pashuvaidyakiya davakhana', 'pashu davakhana', 'gurancha davakhana', 'janavarancha davakhana', 'pashu chikitsalay', 'pashu aspatal', 'gotha', 'vetarnari', 'pashusamvardhan',
  ] },
  // ---------- Sports and youth ----------
  { id: 'playground', group: 'sports', name: T('Playground, sports ground or stadium work', 'क्रीडांगण / खेळाचे मैदान विकास', 'खेल मैदान / स्टेडियम विकास'), keywords: [
    'playground', 'play ground', 'sports ground', 'stadium', 'kridangan', 'maidan', 'ground', 'sports complex', 'cricket ground', 'football ground', 'kabaddi ground', 'kho kho ground', 'volleyball court', 'basketball court', 'badminton court', 'badminton hall', 'indoor stadium', 'indoor hall', 'sports hall', 'running track', 'athletic track', 'swimming pool', 'tennis court', 'kabaddi mat', 'wrestling mat', 'sports equipment', 'sports material', 'sports kit', 'cricket kit', 'sports club', 'sports',
    'क्रीडांगण', 'खेळाचे मैदान', 'मैदान', 'क्रीडा संकुल', 'क्रीडासंकुल', 'क्रिकेट मैदान', 'कबड्डी मैदान', 'खो-खो मैदान', 'फुटबॉल मैदान', 'व्हॉलीबॉल मैदान', 'व्हॉलीबॉल कोर्ट', 'बॅडमिंटन हॉल', 'बॅडमिंटन कोर्ट', 'बास्केटबॉल कोर्ट', 'इनडोअर हॉल', 'इनडोअर स्टेडियम', 'स्टेडियम', 'रनिंग ट्रॅक', 'जलतरण तलाव', 'स्विमिंग पूल', 'क्रीडा साहित्य', 'खेळाचे साहित्य', 'कबड्डी मॅट', 'कुस्ती मॅट', 'क्रीडा मंडळ', 'क्रीडा',
    'खेल मैदान', 'खेल का मैदान', 'खेल परिसर', 'क्रीड़ा संकुल', 'खेल सामग्री', 'इंडोर स्टेडियम', 'तरणताल', 'क्रिकेट ग्राउंड',
    'krida sankul', 'kridasankul', 'khelache maidan', 'khel maidan', 'khel ka maidan', 'graund', 'stediyam', 'cricket maidan', 'kabaddi maidan', 'krida sahitya', 'khel samagri',
  ] },
  { id: 'gym', group: 'sports', name: T('Gymnasium (vyayamshala) or open gym equipment', 'व्यायामशाळा किंवा खुली व्यायामशाळा (ओपन जिम)', 'व्यायामशाला या ओपन जिम'), keywords: [
    'gym', 'open gym', 'gymnasium', 'vyayamshala', 'vyayam shala', 'talim', 'fitness', 'fitness centre', 'gym equipment', 'gym material', 'exercise equipment', 'green gym', 'outdoor gym', 'akhada', 'wrestling', 'kusti', 'yoga hall', 'yoga centre', 'yoga',
    'व्यायामशाळा', 'ओपन जिम', 'खुली व्यायामशाळा', 'तालीम', 'जिम', 'व्यायाम शाळा', 'व्यायाम साहित्य', 'व्यायामशाळा साहित्य', 'जिम साहित्य', 'व्यायाम', 'ग्रीन जिम', 'आखाडा', 'कुस्ती आखाडा', 'कुस्ती', 'कुस्ती केंद्र', 'योग केंद्र', 'योगा हॉल', 'योग भवन', 'हेल्थ क्लब', 'फिटनेस सेंटर',
    'व्यायामशाला', 'अखाड़ा', 'जिम उपकरण', 'व्यायाम उपकरण', 'कुश्ती', 'योग',
    'vyayamshal', 'vyamshala', 'jim', 'open jim', 'opan jim', 'gym sahitya', 'vyayam sahitya', 'vyayam', 'kushti', 'yog kendra',
  ] },
  { id: 'garden_park', group: 'sports', name: T('Garden, park, children play equipment or walking track', 'उद्यान, बगीचा, खेळणी किंवा जॉगिंग ट्रॅक', 'उद्यान, पार्क, बच्चों के झूले या जॉगिंग ट्रैक'), keywords: [
    'garden', 'park', 'play equipment', 'jogging track', 'walking track', 'children park', 'childrens park', 'kids park', 'nana nani park', 'joggers park', 'swings', 'see saw', 'lawn', 'landscaping', 'open space development', 'amenity space', 'oxygen park', 'botanical garden', 'udyan', 'bagicha', 'bag',
    'उद्यान', 'बगीचा', 'बाग', 'बागबगीचा', 'खेळणी', 'मुलांची खेळणी', 'बाल उद्यान', 'बालोद्यान', 'जॉगिंग ट्रॅक', 'वॉकिंग ट्रॅक', 'चालण्याचा ट्रॅक', 'नाना नानी पार्क', 'नाना-नानी पार्क', 'पार्क', 'झोपाळे', 'घसरगुंडी', 'झोके', 'हिरवळ', 'लॉन', 'ऑक्सिजन पार्क', 'ओपन स्पेस',
    'झूले', 'झूला', 'बच्चों का पार्क', 'जॉगिंग ट्रैक', 'वॉकिंग ट्रैक',
    'bagichha', 'bagh', 'joging trak', 'khelni', 'zule', 'jhule', 'jhula', 'bal udyan', 'gardan',
  ] },
  // ---------- Religious places and tourism ----------
  { id: 'pilgrimage', group: 'religious_tourism', name: T('Pilgrimage / yatra place facilities (road, water, toilets, bhakt niwas, sabhamandap)', 'तीर्थक्षेत्र / यात्रास्थळ सुविधा (रस्ता, पाणी, शौचालय, भक्त निवास, सभामंडप)', 'तीर्थ / यात्रा स्थल सुविधाएँ (सड़क, पानी, शौचालय, भक्त निवास, सभामंडप)'), keywords: [
    'pilgrimage', 'pilgrim', 'tirth', 'tirthkshetra', 'tirth kshetra', 'yatra', 'yatra sthal', 'temple area', 'temple', 'mandir', 'bhakt niwas', 'bhakta niwas', 'sabhamandap', 'devasthan', 'dargah', 'darga', 'yatri niwas', 'jirnoddhar', 'palkhi marg', 'palkhi', 'dindi', 'jatra', 'urus', 'church', 'gurudwara', 'mosque', 'masjid',
    'तीर्थक्षेत्र', 'तीर्थक्षेत्र विकास', 'यात्रास्थळ', 'यात्रा स्थळ', 'देवस्थान', 'मंदिर परिसर', 'भक्त निवास', 'भक्तनिवास', 'सभामंडप', 'सभा मंडप', 'मंदिर', 'देऊळ', 'देवालय', 'जीर्णोद्धार', 'यात्री निवास', 'यात्रा', 'जत्रा', 'उरूस', 'पालखी मार्ग', 'पालखी तळ', 'पालखी', 'दिंडी', 'वारी', 'दर्गा', 'मशीद', 'चर्च', 'गुरुद्वारा', 'समाधी स्थळ', 'कीर्तन मंडप', 'भजन मंडप', 'दीपमाळ',
    'तीर्थ', 'तीर्थ स्थल', 'तीर्थस्थल', 'यात्रा स्थल', 'धर्मशाला', 'धर्मशाळा', 'मस्जिद', 'दरगाह',
    'tirthakshetra', 'yatrasthal', 'devsthan', 'deul', 'bhaktnivas', 'bhakt nivas', 'sabha mandap', 'vari', 'dharmshala',
  ] },
  { id: 'tourism', group: 'religious_tourism', name: T('Tourist place development', 'पर्यटन स्थळ विकास', 'पर्यटन स्थल विकास'), keywords: [
    'tourism', 'tourist', 'tourist place', 'tourist spot', 'tourist centre', 'tourism development', 'fort', 'beach', 'hill station', 'waterfall', 'eco tourism', 'agro tourism', 'heritage', 'heritage site', 'caves', 'sanctuary', 'view point', 'viewpoint', 'boating', 'ropeway',
    'पर्यटन', 'पर्यटन स्थळ', 'पर्यटनस्थळ', 'पर्यटन विकास', 'पर्यटन केंद्र', 'किल्ला', 'गड', 'गडकिल्ले', 'गड किल्ले', 'गड संवर्धन', 'समुद्रकिनारा', 'बीच', 'धबधबा', 'थंड हवेचे ठिकाण', 'लेणी', 'कृषी पर्यटन', 'निसर्ग पर्यटन', 'वारसा स्थळ', 'ऐतिहासिक स्थळ', 'ऐतिहासिक वास्तू', 'अभयारण्य', 'बोटिंग', 'नौकाविहार', 'रोपवे', 'पर्यटक निवास',
    'पर्यटन स्थल', 'पर्यटक स्थल', 'किला', 'समुद्र तट', 'झरना', 'ऐतिहासिक स्थल', 'विरासत स्थल', 'नौका विहार',
    'paryatan', 'paryatan sthal', 'paryatansthal', 'killa', 'kila', 'gadkille', 'gad kille', 'dhabdhaba', 'samudra kinara', 'leni', 'turizam', 'aitihasik sthal',
  ] },
  { id: 'memorial_statue', group: 'religious_tourism', name: T('Memorial, statue surroundings or beautification of a chowk', 'स्मारक, पुतळा परिसर किंवा चौक सुशोभीकरण', 'स्मारक, प्रतिमा परिसर या चौक सौंदर्यीकरण'), keywords: [
    'memorial', 'statue', 'beautification', 'chowk beautification', 'square beautification', 'junction beautification', 'smarak', 'putla', 'putala', 'martyr memorial', 'shahid smarak', 'war memorial', 'monument', 'fountain', 'traffic island', 'selfie point', 'clock tower',
    'स्मारक', 'शहीद स्मारक', 'पुतळा', 'पुतळा परिसर', 'सुशोभीकरण', 'चौक सुशोभीकरण', 'अर्धाकृती पुतळा', 'पूर्णाकृती पुतळा', 'अश्वारूढ पुतळा', 'हुतात्मा स्मारक', 'कारंजे', 'वाहतूक बेट', 'सेल्फी पॉइंट', 'शिवस्मारक', 'शिवसृष्टी', 'नामफलक',
    'प्रतिमा', 'मूर्ति', 'सौंदर्यीकरण', 'चौक सौंदर्यीकरण', 'चौराहा सौंदर्यीकरण', 'फव्वारा',
    'sushobhikaran', 'shushobhikaran', 'saundaryikaran', 'chauk sushobhikaran', 'chowk sushobhikaran', 'hutatma smarak', 'karanje', 'pratima', 'murti',
  ] },
  // ---------- Agriculture and irrigation ----------
  { id: 'bandhara', group: 'agriculture', name: T('Bandhara, check dam, nala deepening or farm pond (water conservation)', 'बंधारा, नाला खोलीकरण किंवा शेततळे (जलसंधारण)', 'बंधारा, चेक डैम, नाला गहरीकरण या खेत तालाब (जल संरक्षण)'), keywords: [
    'bandhara', 'bandara', 'check dam', 'kt weir', 'k.t. weir', 'kolhapur type bandhara', 'nala deepening', 'nala widening', 'farm pond', 'water conservation', 'percolation tank', 'desilting', 'cement nala bund', 'cnb', 'nala bund', 'nala bunding', 'earthen dam', 'recharge shaft', 'recharge pit', 'rain water harvesting', 'rainwater harvesting', 'watershed', 'jalyukt shivar', 'jalyukt', 'pond', 'village pond', 'gabion',
    'बंधारा', 'सिमेंट बंधारा', 'सिमेंट नाला बांध', 'नाला बांध', 'नाला खोलीकरण', 'नाला रुंदीकरण', 'ओढा खोलीकरण', 'नाला सरळीकरण', 'शेततळे', 'शेत तळे', 'जलसंधारण', 'पाझर तलाव', 'गाळ काढणे', 'गाळमुक्त धरण', 'गाळ', 'कोल्हापुरी बंधारा', 'केटी वेअर', 'साठवण बंधारा', 'वळण बंधारा', 'वनराई बंधारा', 'माती नाला बांध', 'दगडी बांध', 'गॅबियन बंधारा', 'जलयुक्त शिवार', 'पाणलोट', 'पाणलोट विकास', 'तळे', 'गावतळे', 'गाव तलाव', 'तलाव', 'तलाव खोलीकरण', 'पुनर्भरण', 'विहीर पुनर्भरण', 'रेन वॉटर हार्वेस्टिंग', 'पाणी अडवा पाणी जिरवा',
    'चेक डैम', 'चेकडैम', 'स्टॉप डैम', 'खेत तालाब', 'जल संरक्षण', 'जल संचयन', 'वर्षा जल संचयन', 'तालाब गहरीकरण', 'नाला गहरीकरण', 'तालाब',
    'cement bandhara', 'siment bandhara', 'kt vear', 'kolhapuri bandhara', 'nala kholikaran', 'nala rundikaran', 'shettale', 'shet tale', 'jalsandharan', 'jal sandharan', 'pazar talav', 'gal kadhne', 'talav', 'talab', 'gavtale', 'chek dam', 'chekdam', 'stop dam', 'khet talab', 'jal sanrakshan', 'panlot', 'punarbharan',
  ] },
  { id: 'irrigation_canal', group: 'agriculture', name: T('Canal, lift irrigation or minor irrigation repair', 'कालवा, उपसा सिंचन किंवा लघु पाटबंधारे दुरुस्ती', 'नहर, लिफ्ट सिंचाई या लघु सिंचाई मरम्मत'), keywords: [
    'canal', 'lift irrigation', 'minor irrigation', 'irrigation', 'irrigation project', 'canal lining', 'distributary', 'water course', 'field channel', 'irrigation tank', 'dam', 'mi tank', 'irrigation well',
    'कालवा', 'उपसा सिंचन', 'उपसा जलसिंचन', 'लघु पाटबंधारे', 'लघुपाटबंधारे', 'पाटबंधारे', 'सिंचन', 'सिंचन प्रकल्प', 'सिंचन योजना', 'चारी', 'पाटचारी', 'पोटचारी', 'कालवा अस्तरीकरण', 'वितरिका', 'लघु सिंचन', 'सिंचन तलाव', 'धरण', 'लघु प्रकल्प', 'सिंचन विहीर',
    'नहर', 'लिफ्ट सिंचाई', 'लघु सिंचाई', 'सिंचाई', 'सिंचाई परियोजना', 'उद्वहन सिंचाई',
    'kalva', 'kalava', 'upsa sinchan', 'sinchan', 'sinchai', 'laghu patbandhare', 'patbandhare', 'chari', 'nahar', 'dharan', 'sinchan vihir',
    'पाट', 'पाटपाणी', 'पाटाचे पाणी', 'पाट दुरुस्ती',
  ] },
  { id: 'godown_agri', group: 'agriculture', name: T('Godown, threshing floor or agriculture produce facility', 'गोदाम, खळे किंवा शेतमाल सुविधा', 'गोदाम, खलिहान या कृषि उपज सुविधा'), keywords: [
    'godown', 'warehouse', 'threshing', 'threshing floor', 'threshing yard', 'cold storage', 'storage', 'grain storage', 'grain godown', 'onion storage', 'onion chawl', 'kanda chal', 'apmc', 'market committee', 'agri produce', 'drying yard', 'pack house', 'processing unit', 'farmer producer', 'fpo', 'soil testing lab',
    'गोदाम', 'धान्य गोदाम', 'खळे', 'शेतमाल', 'शेतमाल साठवण', 'शीतगृह', 'कोल्ड स्टोरेज', 'साठवण गृह', 'कांदा चाळ', 'कांदाचाळ', 'बाजार समिती', 'कृषी उत्पन्न बाजार समिती', 'वखार', 'धान्य कोठार', 'कोठार', 'पॅक हाऊस', 'प्रक्रिया उद्योग', 'शेतकरी उत्पादक कंपनी', 'माती परीक्षण प्रयोगशाळा', 'शेतकरी प्रशिक्षण केंद्र', 'कृषी भवन',
    'खलिहान', 'शीत भंडार', 'अनाज गोदाम', 'भंडारण', 'कृषि उपज', 'कृषि उपज मंडी', 'प्याज भंडारण',
    'godam', 'gudam', 'dhanya godam', 'khale', 'khalihan', 'shetmal', 'shitgruh', 'kold storej', 'kandachal', 'bajar samiti', 'vakhar', 'kothar', 'anaj godam', 'bhandaran',
  ] },
  // ---------- Social sector ----------
  { id: 'sc_vasti_amenities', group: 'social', name: T('Basic amenities in an SC / Nav-Bauddha vasti', 'अनुसूचित जाती / नवबौद्ध वस्तीत मूलभूत सुविधा', 'अनुसूचित जाति / नवबौद्ध बस्ती में मूलभूत सुविधाएँ'), keywords: [
    'dalit vasti', 'dalit wasti', 'dalit basti', 'sc vasti', 'sc basti', 'sc colony', 'sc locality', 'buddha vihar', 'bauddha vihar', 'buddh vihar', 'ambedkar bhavan', 'ambedkar bhawan', 'scheduled caste locality', 'scheduled caste area', 'scheduled caste', 'nav bauddha', 'navbauddha', 'dalit vasti sudhar', 'magasvargiya vasti',
    'दलित वस्ती', 'दलितवस्ती', 'अनुसूचित जाती वस्ती', 'अनुसूचित जाती', 'नवबौद्ध', 'नवबौद्ध वस्ती', 'बौद्ध वस्ती', 'बौद्ध विहार', 'बुद्ध विहार', 'बुद्धविहार', 'आंबेडकर भवन', 'डॉ. आंबेडकर भवन', 'डॉ. बाबासाहेब आंबेडकर भवन', 'मागासवर्गीय वस्ती', 'दलित वस्ती सुधार', 'दलित वस्ती सुधारणा', 'भीमनगर', 'मातंग वस्ती', 'चर्मकार वस्ती',
    'दलित बस्ती', 'अनुसूचित जाति बस्ती', 'अनुसूचित जाति', 'अंबेडकर भवन', 'हरिजन बस्ती',
    'dalitvasti', 'baudh vihar', 'bauddh vihar', 'budh vihar', 'anusuchit jati',
  ] },
  { id: 'tribal_amenities', group: 'social', name: T('Basic amenities in a tribal village / pada', 'आदिवासी गाव / पाड्यात मूलभूत सुविधा', 'आदिवासी गाँव / पाड़ा में मूलभूत सुविधाएँ'), keywords: [
    'tribal', 'tribal village', 'tribal area', 'tribal pada', 'adivasi', 'adivasi pada', 'pada', 'scheduled tribe', 'st vasti', 'st area', 'tribal hamlet', 'thakkar bappa', 'pesa', 'pesa village', 'tribal sub plan', 'tsp',
    'आदिवासी', 'आदिवासी पाडा', 'पाडा', 'आदिवासी वस्ती', 'आदिवासी गाव', 'आदिवासी वाडी', 'आदिवासी भाग', 'आदिवासी क्षेत्र', 'अनुसूचित जमाती', 'अनुसूचित जमाती वस्ती', 'ठक्कर बाप्पा', 'पेसा', 'पेसा गाव', 'आदिवासी उपयोजना', 'कातकरी वाडी', 'कातकरी', 'ठाकर वाडी', 'भिल्ल वस्ती', 'वारली पाडा', 'कोलाम पोड',
    'आदिवासी बस्ती', 'आदिवासी गाँव', 'आदिवासी पाड़ा', 'अनुसूचित जनजाति', 'जनजाति', 'जनजातीय क्षेत्र',
    'adivasi vasti', 'traibal', 'janjati', 'katkari',
  ] },
  { id: 'tanda_amenities', group: 'social', name: T('Basic amenities in a tanda / VJNT vasti', 'तांडा / भटक्या-विमुक्त वस्तीत मूलभूत सुविधा', 'तांडा / घुमंतू-विमुक्त बस्ती में मूलभूत सुविधाएँ'), keywords: [
    'tanda', 'banjara', 'banjara tanda', 'vjnt', 'v.j.n.t.', 'dhangar wada', 'dhangarwada', 'nomadic', 'nomadic tribe', 'denotified', 'vimukta', 'bhatkya', 'laman', 'lamani', 'tanda vasti', 'tanda sudhar', 'vasantrao naik tanda', 'bhatke vimukta',
    'तांडा', 'बंजारा', 'बंजारा तांडा', 'भटक्या', 'भटके', 'भटक्या विमुक्त', 'भटके विमुक्त', 'विमुक्त', 'विमुक्त जाती', 'भटक्या जमाती', 'धनगरवाडा', 'धनगर वाडा', 'धनगर वस्ती', 'लमाण', 'लमाण तांडा', 'तांडा वस्ती', 'तांडा सुधार', 'तांडा वस्ती सुधार', 'वसंतराव नाईक तांडा', 'विजाभज', 'वडार वस्ती', 'गोपाळ वस्ती', 'पारधी वस्ती', 'पारधी बेडा',
    'घुमंतू', 'घुमंतू बस्ती',
    'bhatke', 'vimukt', 'dhangar vada', 'ghumantu', 'pardhi vasti',
  ] },
  { id: 'minority_amenities', group: 'social', name: T('Basic amenities in a minority-concentrated area', 'अल्पसंख्याक बहुल भागात मूलभूत सुविधा', 'अल्पसंख्यक बहुल क्षेत्र में मूलभूत सुविधाएँ'), keywords: [
    'minority', 'minority area', 'minorities', 'minority community', 'minority locality', 'shadikhana', 'shadi khana', 'urdu school', 'urdu ghar', 'idgah', 'eidgah', 'muslim', 'muslim area', 'muslim locality', 'muslim vasti', 'christian cemetery', 'madrasa', 'madarsa', 'minority development',
    'अल्पसंख्याक', 'अल्पसंख्याक बहुल', 'अल्पसंख्यांक', 'अल्पसंख्याक वस्ती', 'अल्पसंख्याक भाग', 'शादीखाना', 'शादी खाना', 'उर्दू शाळा', 'उर्दू घर', 'ईदगाह', 'इदगाह', 'मुस्लिम', 'मुस्लिम वस्ती', 'मुस्लिम मोहल्ला', 'मदरसा', 'ख्रिश्चन दफनभूमी',
    'अल्पसंख्यक', 'अल्पसंख्यक बहुल', 'अल्पसंख्यक क्षेत्र', 'उर्दू स्कूल', 'मुस्लिम बस्ती',
    'alpsankhyak', 'alpasankhyak', 'alpsankhyank', 'urdu shala',
    'ईदगाह मैदान', 'इदगाह मैदान', 'idgah maidan', 'eidgah maidan', 'ईदगाह मैदान विकास',
  ] },
  { id: 'divyang_senior', group: 'social', name: T('Facilities for the disabled, senior citizens or women (centre, ramp, aids)', 'दिव्यांग, ज्येष्ठ नागरिक किंवा महिलांसाठी सुविधा (केंद्र, रॅम्प, साहित्य)', 'दिव्यांग, वरिष्ठ नागरिक या महिलाओं के लिए सुविधाएँ (केंद्र, रैंप, उपकरण)'), keywords: [
    'divyang', 'disabled', 'disability', 'handicapped', 'handicap', 'senior citizen', 'senior citizens', 'senior citizen centre', 'viranguda', 'virangula', 'virangula kendra', 'women centre', 'women hall', 'mahila bhavan', 'tricycle', 'wheelchair', 'wheel chair', 'ramp', 'hearing aid', 'artificial limb', 'crutches', 'old age home', 'vruddhashram', 'day care centre', 'self help group', 'shg', 'bachat gat', 'bachat gat bhavan', 'mahila bachat gat', 'working women hostel', 'divyang bhavan', 'blind school', 'special school',
    'दिव्यांग', 'अपंग', 'ज्येष्ठ नागरिक', 'ज्येष्ठ नागरिक केंद्र', 'ज्येष्ठ नागरिक भवन', 'ज्येष्ठ नागरिक संघ', 'विरंगुळा केंद्र', 'विरंगुळा', 'महिला भवन', 'बचत गट भवन', 'बचत गट', 'महिला बचत गट', 'महिला सभागृह', 'तीनचाकी सायकल', 'ट्रायसिकल', 'व्हीलचेअर', 'रॅम्प', 'श्रवणयंत्र', 'कृत्रिम अवयव', 'कुबड्या', 'वृद्धाश्रम', 'दिव्यांग भवन', 'दिव्यांग साहित्य', 'अंध शाळा', 'मूकबधिर शाळा', 'मतिमंद शाळा', 'महिला वसतिगृह',
    'विकलांग', 'वरिष्ठ नागरिक', 'वरिष्ठ नागरिक केंद्र', 'बुजुर्ग', 'स्वयं सहायता समूह', 'व्हीलचेयर', 'ट्राइसाइकिल', 'रैंप', 'श्रवण यंत्र', 'कृत्रिम अंग',
    'divyanga', 'apang', 'viklang', 'jyeshtha nagrik', 'jyeshth nagarik', 'jeshtha nagrik', 'varishth nagrik', 'bachatgat', 'vhilcheyar', 'traysikal', 'vridhashram',
  ] },
  { id: 'housing', group: 'social', name: T('House for a poor / homeless family (gharkul)', 'गरीब / बेघर कुटुंबासाठी घरकुल', 'गरीब / बेघर परिवार के लिए आवास (घरकुल)'), keywords: [
    'house', 'housing', 'gharkul', 'awas', 'home', 'homeless', 'pucca house', 'pakka ghar', 'house for poor', 'housing scheme', 'pmay', 'gharkul yojana', 'ramai awas', 'shabari awas', 'modi awas', 'indira awas', 'kutcha house',
    'घरकुल', 'घर', 'आवास', 'बेघर', 'घरकुल योजना', 'पक्के घर', 'कच्चे घर', 'घर बांधणी', 'घरबांधणी', 'आवास योजना', 'रमाई आवास', 'शबरी आवास', 'मोदी आवास', 'पंतप्रधान आवास', 'प्रधानमंत्री आवास', 'इंदिरा आवास', 'झोपडी', 'निवारा',
    'मकान', 'पक्का मकान', 'कच्चा मकान',
    'ghar', 'avas', 'beghar', 'pakke ghar', 'makan', 'pakka makan', 'gharkul yojna', 'avas yojna', 'zopdi', 'jhopdi',
  ] },
  // ---------- Urban amenities ----------
  { id: 'cctv', group: 'safety', name: T('CCTV cameras in public places', 'सार्वजनिक ठिकाणी सीसीटीव्ही कॅमेरे', 'सार्वजनिक स्थानों पर सीसीटीवी कैमरे'), keywords: [
    'cctv', 'cc tv', 'camera', 'cameras', 'cctv camera', 'surveillance', 'security camera', 'cctv system',
    'सीसीटीव्ही', 'सीसी टीव्ही', 'सीसीटीव्ही कॅमेरे', 'कॅमेरे', 'कॅमेरा', 'सुरक्षा कॅमेरे',
    'सीसीटीवी', 'सीसीटीवी कैमरा', 'कैमरा', 'कैमरे', 'निगरानी कैमरा',
    'sisitivi', 'cctv kamera', 'kamera', 'kemera', 'cemera',
  ] },
  { id: 'fire_disaster', group: 'safety', name: T('Fire station, fire tender or disaster / flood protection work', 'अग्निशमन केंद्र / वाहन किंवा आपत्ती / पूर संरक्षण काम', 'अग्निशमन केंद्र / वाहन या आपदा / बाढ़ सुरक्षा कार्य'), keywords: [
    'fire station', 'fire brigade', 'fire tender', 'fire engine', 'fire fighting', 'fire extinguisher', 'fire safety', 'flood protection', 'flood protection wall', 'flood wall', 'flood', 'floods', 'disaster', 'disaster management', 'landslide', 'cyclone shelter', 'lightning arrester', 'rescue boat', 'rescue equipment', 'embankment', 'river bank protection', 'erosion',
    'अग्निशमन', 'अग्निशमन केंद्र', 'अग्निशमन वाहन', 'अग्निशमन बंब', 'अग्निशामक', 'अग्निशमन दल', 'फायर ब्रिगेड', 'फायर स्टेशन', 'पूर संरक्षक भिंत', 'पूर संरक्षण भिंत', 'पूरसंरक्षक भिंत', 'आपत्ती', 'आपत्ती व्यवस्थापन', 'पूर', 'पुराचे पाणी', 'पूरग्रस्त', 'पूर नियंत्रण', 'पूरस्थिती', 'महापूर', 'दरड', 'वीज अटकाव यंत्र', 'बचाव साहित्य', 'बचाव बोट', 'धूप प्रतिबंधक बंधारा', 'नदीकाठ संरक्षण',
    'बाढ़', 'बाढ़ सुरक्षा', 'बाढ़ नियंत्रण', 'आपदा', 'आपदा प्रबंधन', 'दमकल', 'तटबंध',
    'agnishaman', 'agnishaman kendra', 'agnishamak', 'fayar brigade', 'pur sanrakshak bhint', 'pur', 'badh', 'apatti', 'apda', 'damkal', 'mahapur', 'darad',
  ] },
  { id: 'lake_river', group: 'environment', name: T('Lake, river front or ghat development', 'तलाव, नदीघाट किंवा घाट विकास', 'तालाब, नदी घाट या घाट विकास'), keywords: [
    'lake', 'riverfront', 'river front', 'ghat', 'pond beautification', 'lake beautification', 'lake development', 'river ghat', 'river bank', 'river cleaning', 'river rejuvenation', 'lake conservation', 'lake cleaning', 'immersion tank', 'visarjan ghat', 'visarjan kund', 'artificial pond', 'nadi ghat', 'river',
    'तलाव सुशोभीकरण', 'तलाव संवर्धन', 'तलाव विकास', 'तलाव', 'सरोवर', 'सरोवर संवर्धन', 'नदीघाट', 'नदी घाट', 'घाट', 'नदीकाठ', 'नदीकाठ सुशोभीकरण', 'नदी सुधार', 'नदी स्वच्छता', 'नदी संवर्धन', 'नदी पुनरुज्जीवन', 'नदी', 'विसर्जन घाट', 'विसर्जन कुंड', 'कृत्रिम तलाव', 'विसर्जन हौद',
    'तालाब', 'तालाब सौंदर्यीकरण', 'झील', 'रिवरफ्रंट', 'नदी सफाई',
    'talav sushobhikaran', 'talav', 'talab', 'sarovar', 'nadighat', 'nadi', 'jhil',
  ] },
  { id: 'tree_plantation', group: 'environment', name: T('Tree plantation or green area', 'वृक्षारोपण / हरित क्षेत्र', 'वृक्षारोपण / हरित क्षेत्र'), keywords: [
    'tree plantation', 'plantation', 'green belt', 'trees', 'tree', 'tree guards', 'tree guard', 'afforestation', 'green area', 'greenery', 'miyawaki', 'urban forest', 'saplings', 'social forestry',
    'वृक्षारोपण', 'वृक्ष लागवड', 'वृक्षलागवड', 'झाडे', 'झाड', 'हरित', 'हरित पट्टा', 'हरित क्षेत्र', 'रोपे', 'रोपवाटिका', 'ट्री गार्ड', 'वृक्ष संवर्धन', 'वनीकरण', 'सामाजिक वनीकरण', 'मियावाकी', 'वनराई', 'देवराई',
    'पौधारोपण', 'पेड़', 'पौधे', 'हरियाली', 'हरित पट्टी',
    'vruksharopan', 'vriksharopan', 'vruksh lagvad', 'vruksha lagvad', 'zade', 'jhade', 'zad', 'jhad', 'ped', 'paudharopan', 'podharopan', 'hariyali', 'harit patta', 'vanikaran', 'tri gard',
    'झाडे लावणे', 'zade lavne', 'jhade lavne', 'पेड़ लगाना', 'ped lagana', 'रोपे लावणे',
  ] },
  { id: 'municipal_road_infra', group: 'urban_amenities', name: T('City infrastructure: main roads, flyover, town hall, municipal building', 'शहरी पायाभूत सुविधा: मुख्य रस्ते, उड्डाणपूल, नाट्यगृह, नगरपालिका इमारत', 'शहरी बुनियादी ढाँचा: मुख्य सड़कें, फ्लाईओवर, टाउन हॉल, नगर पालिका भवन'), keywords: [
    'flyover', 'fly over', 'town hall', 'municipal building', 'dp road', 'd.p. road', 'development plan road', 'city road', 'ring road', 'auditorium', 'natyagruha', 'natyagruh', 'overbridge', 'over bridge', 'railway over bridge', 'underpass', 'subway', 'foot over bridge', 'municipal office', 'ward office', 'municipal council building', 'smart city', 'parking', 'multilevel parking', 'parking lot', 'traffic signal', 'signal', 'theatre', 'bypass',
    'उड्डाणपूल', 'उड्डाण पूल', 'नाट्यगृह', 'नगरपालिका इमारत', 'नगरपरिषद इमारत', 'महानगरपालिका इमारत', 'डीपी रस्ता', 'डी.पी. रस्ता', 'विकास आराखडा रस्ता', 'रिंग रोड', 'वळण रस्ता', 'बाह्यवळण रस्ता', 'बायपास', 'टाऊन हॉल', 'टाउन हॉल', 'रेल्वे उड्डाणपूल', 'भुयारी मार्ग', 'प्रभाग कार्यालय', 'क्षेत्रीय कार्यालय', 'नगरपालिका कार्यालय', 'वाहनतळ', 'पार्किंग', 'सिग्नल', 'वाहतूक सिग्नल', 'ट्रॅफिक सिग्नल', 'स्मार्ट सिटी', 'रंगमंदिर',
    'फ्लाईओवर', 'फ्लाईओव्हर', 'नगर पालिका भवन', 'नगर निगम भवन', 'ओवरब्रिज', 'अंडरपास', 'बाईपास', 'ट्रैफिक सिग्नल', 'सभागार', 'ऑडिटोरियम',
    'uddanpul', 'uddan pul', 'flayover', 'nagarpalika imarat', 'dp rasta', 'baypas', 'taun hol', 'vahantal', 'bhuyari marg',
    'रस्ता रुंदीकरण', 'रस्ते रुंदीकरण', 'मुख्य रस्ता रुंदीकरण', 'road widening', 'rasta rundikaran', 'raste rundikaran', 'सड़क चौड़ीकरण', 'sadak chaudikaran', 'nagar palika building', 'nagarpalika building', 'palika building', 'municipal corporation building', 'nagar parishad building', 'नगर पालिका इमारत', 'नगरपालिका भवन',
  ] },
  { id: 'slum_improvement', group: 'urban_amenities', name: T('Slum area basic amenities', 'झोपडपट्टी भागात मूलभूत सुविधा', 'झुग्गी क्षेत्र में मूलभूत सुविधाएँ'), keywords: [
    'slum', 'slum area', 'slum improvement', 'slum development', 'slum rehabilitation', 'sra', 'zopadpatti', 'jhopadpatti', 'zopadpatti sudhar', 'jhuggi', 'jhuggi jhopdi', 'hutment', 'hutments', 'chawl', 'basti sudhar',
    'झोपडपट्टी', 'झोपडपट्टी सुधार', 'झोपडपट्टी सुधारणा', 'झोपडपट्टी पुनर्वसन', 'झोपडपट्टी विकास', 'गलिच्छ वस्ती', 'गलिच्छ वस्ती सुधार', 'गलिच्छ वस्ती निर्मूलन', 'चाळ', 'एसआरए',
    'झुग्गी', 'झुग्गी झोपड़ी', 'झुग्गी बस्ती', 'बस्ती सुधार', 'मलिन बस्ती', 'गंदी बस्ती', 'स्लम',
    'zopadpati', 'jhopadpati', 'zhopadpatti', 'jhugi', 'galichh vasti', 'malin basti', 'slam',
  ] },
  // ---------- Help for a person (points to the scheme guide) ----------
  { id: 'medical_help', group: 'other', name: T('Medical treatment help for a patient', 'रुग्णाला वैद्यकीय उपचारासाठी मदत', 'मरीज़ को इलाज के लिए सहायता'), keywords: [
    'medical help', 'medical aid', 'medical assistance', 'medical', 'treatment', 'operation', 'surgery', 'patient', 'hospital bill', 'cancer', 'heart surgery', 'heart operation', 'bypass surgery', 'kidney transplant', 'kidney', 'medical treatment', 'cm relief fund', 'cm relief', 'chief minister relief fund', 'accident victim', 'accident', 'illness', 'serious illness', 'medicines', 'chemotherapy', 'transplant', 'angioplasty', 'tumour', 'tumor',
    'वैद्यकीय मदत', 'वैद्यकीय सहाय्य', 'वैद्यकीय उपचार', 'उपचार', 'उपचारासाठी मदत', 'ऑपरेशन', 'शस्त्रक्रिया', 'रुग्ण', 'आजार', 'गंभीर आजार', 'दुर्धर आजार', 'कर्करोग', 'कॅन्सर', 'हृदय शस्त्रक्रिया', 'हृदयरोग', 'बायपास शस्त्रक्रिया', 'किडनी', 'किडनी प्रत्यारोपण', 'मूत्रपिंड', 'प्रत्यारोपण', 'रुग्णालयाचे बिल', 'हॉस्पिटल बिल', 'दवाखान्याचे बिल', 'मुख्यमंत्री सहाय्यता निधी', 'मुख्यमंत्री वैद्यकीय सहाय्यता', 'अपघात', 'अपघातग्रस्त', 'औषधे', 'औषधोपचार', 'केमोथेरपी',
    'इलाज', 'मरीज़', 'बीमारी', 'गंभीर बीमारी', 'सर्जरी', 'कैंसर', 'चिकित्सा सहायता', 'अस्पताल का बिल', 'दवाई', 'मुख्यमंत्री राहत कोष', 'मुख्यमंत्री सहायता निधि', 'दुर्घटना',
    'upchar', 'upachar', 'vaidyakiya madat', 'vaidyakiy madat', 'medical madat', 'upcharasathi madat', 'opreshan', 'apreshan', 'shastrakriya', 'rugna', 'ajar', 'ajari', 'kensar', 'kansar', 'ilaj', 'marij', 'mareez', 'bimari', 'bimar', 'sarjari', 'kidni', 'hospital bil', 'davai', 'apghat',
  ] },
];

export const WORK_TYPE = Object.fromEntries(WORK_TYPES.map((w) => [w.id, w]));
