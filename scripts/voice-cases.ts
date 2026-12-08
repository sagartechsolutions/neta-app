// Checks the "speak to add" rules (shared/voiceParse.ts) against sentences the way people say them in Marathi, Hindi and English.
// Run from the repo folder (bundles to memory and runs, like scripts/run-check-library.mjs does for check-library.ts):
//   npx esbuild scripts/voice-cases.ts --bundle --platform=node --format=esm --log-level=warning | node --input-type=module
// Add -v at the end (node --input-type=module - -v) to print every case. Exits with 1 when any case fails.
import { matchMember, normalizeParse, parseVoice, type VoiceItemKind, type VoiceParse } from '../shared/voiceParse';

const TODAY = '2026-12-05'; // a Saturday
type Case = {
  t: string; k: VoiceItemKind; d?: string; tm?: string; pl?: string; pe?: string; pr?: 'urgent' | 'high';
  /** Exact title, or a part the title must contain (ti). */
  tx?: string; ti?: string; asg?: boolean; approx?: boolean; et?: string; dp?: string; opt?: 'task' | 'event';
};

const CASES: Case[] = [
  // ---------------- Marathi ----------------
  { t: 'उद्या सकाळी १० वाजता तहसील कार्यालयात पाणीपुरवठा बैठक आहे', k: 'meeting', d: '2026-12-06', tm: '10:00', pl: 'तहसील कार्यालय', tx: 'पाणीपुरवठा बैठक' },
  { t: 'परवा दुपारी साडेतीन वाजता जिल्हा परिषदेत आढावा बैठक', k: 'meeting', d: '2026-12-07', tm: '15:30', pl: 'जिल्हा परिषद', tx: 'आढावा बैठक' },
  { t: 'येत्या सोमवारी संध्याकाळी ५ वाजता शिवाजी चौक येथे सभा', k: 'event', d: '2026-12-07', tm: '17:00', pl: 'शिवाजी चौक', tx: 'सभा' },
  { t: 'पाटील साहेबांना उद्या फोन करायचा आहे', k: 'task', d: '2026-12-06', pe: 'पाटील साहेब', tx: 'पाटील साहेबांना फोन करणे' },
  { t: '१५ तारखेला रस्त्याच्या कामाचा पाठपुरावा करायचा', k: 'task', d: '2026-12-15', tx: 'रस्त्याच्या कामाचा पाठपुरावा करणे' },
  { t: '५ डिसेंबरला सकाळी ११ वाजता शाळेत बक्षीस वितरण कार्यक्रम', k: 'event', d: '2026-12-05', tm: '11:00', pl: 'शाळा', tx: 'बक्षीस वितरण कार्यक्रम' },
  { t: 'रात्री ८ वाजता कार्यकर्ता मेळावा', k: 'event', tm: '20:00', tx: 'कार्यकर्ता मेळावा', et: 'party' },
  { t: 'तातडीचे: वीज बिलाचा अर्ज उद्या जमा करायचा', k: 'task', d: '2026-12-06', pr: 'urgent', tx: 'वीज बिलाचा अर्ज जमा करणे' },
  { t: 'पुढच्या आठवड्यात गावात आरोग्य शिबिर', k: 'event', d: '2026-12-07', approx: true, pl: 'गाव', tx: 'आरोग्य शिबिर' },
  { t: 'उद्या रमेश पाटील यांच्यासोबत बैठक', k: 'meeting', d: '2026-12-06', pe: 'रमेश पाटील', tx: 'रमेश पाटील यांच्यासोबत बैठक' },
  { t: 'आज संध्याकाळी सहा वाजता मंदिरात कीर्तन', k: 'event', d: '2026-12-05', tm: '18:00', pl: 'मंदिर', tx: 'कीर्तन' },
  { t: 'मला उद्या बँकेत चेक जमा करण्याची आठवण करून द्या', k: 'task', d: '2026-12-06', ti: 'चेक जमा करण्याची' },
  { t: 'येत्या शुक्रवारी पंचायत समितीत बीडीओ साहेबांसोबत बैठक', k: 'meeting', d: '2026-12-11', pl: 'पंचायत समिती', pe: 'बीडीओ साहेब', tx: 'बीडीओ साहेबांसोबत बैठक' },
  { t: 'गुरुवारी सकाळी पावणे अकरा वाजता कलेक्टर ऑफिसमध्ये बैठक', k: 'meeting', d: '2026-12-10', tm: '10:45', pl: 'कलेक्टर ऑफिस', tx: 'बैठक' },
  { t: 'उद्या सव्वा दहा वाजता ग्रामसभा', k: 'meeting', d: '2026-12-06', tm: '10:15', tx: 'ग्रामसभा' },
  { t: 'उद्या दुपारी अडीच वाजता पत्रकार परिषद', k: 'event', d: '2026-12-06', tm: '14:30', tx: 'पत्रकार परिषद' },
  { t: 'तहसीलदारांना पत्र पाठवायचे', k: 'task', pe: 'तहसीलदार', tx: 'तहसीलदारांना पत्र पाठवणे' },
  { t: 'सोमवारी रमेशला सांगा पाणी टँकरची व्यवस्था करायची', k: 'task', d: '2026-12-07', pe: 'रमेश', asg: true, tx: 'पाणी टँकरची व्यवस्था करणे' },
  { t: 'उद्या सकाळी ९ वाजता गणेश मंदिराजवळ स्वच्छता मोहीम', k: 'event', d: '2026-12-06', tm: '09:00', pl: 'गणेश मंदिर', tx: 'स्वच्छता मोहीम' },
  { t: 'शनिवारी संध्याकाळी सात वाजता लग्न समारंभ, देशमुख यांच्या घरी', k: 'event', d: '2026-12-12', tm: '19:00', pl: 'देशमुख यांच्या घरी', tx: 'लग्न समारंभ', et: 'wedding' },
  { t: 'उद्या अंत्यविधीला जायचे आहे, सकाळी ११ वाजता', k: 'event', d: '2026-12-06', tm: '11:00', tx: 'अंत्यविधीला जाणे', et: 'funeral' },
  { t: 'पुढच्या मंगळवारी आमदार साहेबांची भेट', k: 'meeting', d: '2026-12-08', pe: 'आमदार साहेब', tx: 'आमदार साहेबांची भेट' },
  { t: '२० तारखेला सकाळी १० वाजता जनता दरबार', k: 'event', d: '2026-12-20', tm: '10:00', tx: 'जनता दरबार', et: 'janata_darbar' },
  { t: 'उद्या सकाळी पाणी प्रश्नावर बैठक', k: 'meeting', d: '2026-12-06', dp: 'morning', tx: 'पाणी प्रश्नावर बैठक' },
  { t: 'महत्त्वाचे: आयुक्तांना निवेदन द्यायचे', k: 'task', pr: 'high', pe: 'आयुक्त', tx: 'आयुक्तांना निवेदन देणे' },
  { t: '३ दिवसांनी रस्ता कामाची पाहणी', k: 'task', d: '2026-12-08', tx: 'रस्ता कामाची पाहणी' },
  { t: 'एका आठवड्याने अर्जाचा पाठपुरावा करा', k: 'task', d: '2026-12-12', ti: 'अर्जाचा पाठपुरावा' },
  { t: '१० जानेवारीला सकाळी ११ वाजता उद्घाटन कार्यक्रम', k: 'event', d: '2027-01-10', tm: '11:00', tx: 'उद्घाटन कार्यक्रम', et: 'inauguration' },
  { t: 'उद्या दुपारी १२ वाजता मंत्रालयात बैठक', k: 'meeting', d: '2026-12-06', tm: '12:00', pl: 'मंत्रालय', tx: 'बैठक' },
  { t: 'परवा रात्री साडेनऊ वाजता हॉटेलमध्ये जेवण', k: 'event', d: '2026-12-07', tm: '21:30', pl: 'हॉटेल', tx: 'जेवण' },
  { t: 'उद्या ११:३० ला जिल्हाधिकारी कार्यालयात बैठक', k: 'meeting', d: '2026-12-06', tm: '11:30', pl: 'जिल्हाधिकारी कार्यालय', tx: 'बैठक' },
  { t: 'आज सायंकाळी ४ वाजता शाळेच्या मैदानावर क्रीडा स्पर्धा', k: 'event', d: '2026-12-05', tm: '16:00', pl: 'शाळेच्या मैदान', ti: 'क्रीडा स्पर्धा' },
  { t: 'सोमवारी सकाळी ठेकेदाराला फोन करा', k: 'task', d: '2026-12-07', dp: 'morning', pe: 'ठेकेदार', tx: 'ठेकेदाराला फोन करा' },
  { t: 'बुधवारी ग्रामसेवकांना कागदपत्रे घेऊन बोलवा', k: 'task', d: '2026-12-09', pe: 'ग्रामसेवक', ti: 'कागदपत्रे घेऊन बोलवा' },
  { t: 'उद्या सकाळी ७ वाजता प्रभात फेरी', k: 'event', d: '2026-12-06', tm: '07:00', tx: 'प्रभात फेरी' },
  { t: 'येत्या रविवारी दुपारी १ वाजता सत्कार समारंभ, सांस्कृतिक भवनात', k: 'event', d: '2026-12-06', tm: '13:00', pl: 'सांस्कृतिक भवन', tx: 'सत्कार समारंभ' },
  { t: '२६ जानेवारीला सकाळी ८ वाजता ध्वजारोहण', k: 'event', d: '2027-01-26', tm: '08:00', tx: 'ध्वजारोहण' },
  { t: 'उद्या आरोग्य अधिकाऱ्यांशी चर्चा करायची आहे', k: 'meeting', d: '2026-12-06', pe: 'आरोग्य अधिकारी', tx: 'आरोग्य अधिकाऱ्यांशी चर्चा करणे' },
  { t: 'आज रात्री ९ वाजता पक्षाची बैठक', k: 'meeting', d: '2026-12-05', tm: '21:00', tx: 'पक्षाची बैठक', et: 'meeting' },
  { t: 'परवा सकाळी १० वाजता तलाठी कार्यालयात सातबारा काम', k: 'task', d: '2026-12-07', tm: '10:00', pl: 'तलाठी कार्यालय', tx: 'तलाठी कार्यालयात सातबारा काम' },
  { t: '७/१२ उतारा उद्या काढायचा', k: 'task', d: '2026-12-06', tx: '7/12 उतारा काढणे' },
  { t: 'तातडीने वीज वितरण अधिकाऱ्यांना फोन करा', k: 'task', pr: 'urgent', pe: 'वीज वितरण अधिकारी', tx: 'वीज वितरण अधिकाऱ्यांना फोन करा' },
  { t: 'उद्या संध्याकाळी साडेसहा वाजता दशक्रिया विधी', k: 'event', d: '2026-12-06', tm: '18:30', tx: 'दशक्रिया विधी', et: 'funeral' },
  { t: 'उद्या दुपारी ३ वाजता विश्रामगृहात पत्रकारांशी संवाद', k: 'meeting', d: '2026-12-06', tm: '15:00', pl: 'विश्रामगृह', pe: 'पत्रकार', tx: 'पत्रकारांशी संवाद' },
  { t: 'सोमवारी सकाळी अकरा वाजता बँक मॅनेजर सोबत बैठक', k: 'meeting', d: '2026-12-07', tm: '11:00', pe: 'बँक मॅनेजर', tx: 'बँक मॅनेजर सोबत बैठक' },
  { t: 'आठवण करून दे, शुक्रवारी शाळेची फी भरायची', k: 'task', d: '2026-12-11', tx: 'शाळेची फी भरणे' },
  { t: 'पुढच्या आठवड्यात गुरुवारी सकाळी १० वाजता प्रकल्प आढावा बैठक', k: 'meeting', d: '2026-12-10', tm: '10:00', tx: 'प्रकल्प आढावा बैठक' },
  { t: 'उद्या सकाळी १० वाजता', k: 'task', d: '2026-12-06', tm: '10:00', tx: '' },
  { t: 'उद्या दुपारी दीड वाजता पाटील साहेबांच्या घरी भेट', k: 'meeting', d: '2026-12-06', tm: '13:30', pl: 'पाटील साहेबांच्या घरी', tx: 'भेट' },
  { t: 'पाणी प्रश्नावर बैठक घ्यायची आहे', k: 'meeting', tx: 'पाणी प्रश्नावर बैठक घेणे' },
  { t: 'उद्या सकाळी ठीक १० वाजता बैठक', k: 'meeting', d: '2026-12-06', tm: '10:00', tx: 'बैठक' },
  { t: 'उद्याच्या बैठकीसाठी अहवाल तयार करायचा', k: 'task', d: '2026-12-06', tx: 'बैठकीसाठी अहवाल तयार करणे' },
  { t: 'शुक्रवारी सकाळी १० वाजता १०० लाभार्थ्यांना धनादेश वाटप कार्यक्रम', k: 'event', d: '2026-12-11', tm: '10:00', ti: 'धनादेश वाटप कार्यक्रम' },
  { t: '31 तारखेला वर्षअखेर आढावा', k: 'task', d: '2026-12-31', tx: 'वर्षअखेर आढावा' },
  { t: '३ तारखेला सकाळी ११ वाजता गणपती मंदिरात महाआरती', k: 'event', d: '2027-01-03', tm: '11:00', pl: 'गणपती मंदिर', tx: 'महाआरती', opt: 'event' },
  { t: 'कलेक्टर साहेबांना फोन करायचा, बैठकीबद्दल', k: 'task', pe: 'कलेक्टर साहेब', ti: 'कलेक्टर साहेबांना फोन करणे' },

  // ---------------- Hindi ----------------
  { t: 'कल सुबह 10 बजे कलेक्टर ऑफिस में मीटिंग है', k: 'meeting', d: '2026-12-06', tm: '10:00', pl: 'कलेक्टर ऑफिस', tx: 'मीटिंग' },
  { t: 'परसों शाम साढ़े पांच बजे पंचायत भवन में बैठक', k: 'meeting', d: '2026-12-07', tm: '17:30', pl: 'पंचायत भवन', tx: 'बैठक' },
  { t: 'अगले मंगलवार को शर्मा जी के साथ मीटिंग', k: 'meeting', d: '2026-12-08', pe: 'शर्मा जी', tx: 'शर्मा जी के साथ मीटिंग' },
  { t: 'रमेश को बोलो कल तक रिपोर्ट भेजना है', k: 'task', d: '2026-12-06', pe: 'रमेश', asg: true, tx: 'रिपोर्ट भेजना' },
  { t: 'ज़रूरी: कल बिजली विभाग को पत्र भेजना', k: 'task', d: '2026-12-06', pr: 'urgent', tx: 'बिजली विभाग को पत्र भेजना' },
  { t: '15 तारीख को सुबह 11 बजे उद्घाटन कार्यक्रम', k: 'event', d: '2026-12-15', tm: '11:00', tx: 'उद्घाटन कार्यक्रम', et: 'inauguration' },
  { t: 'शुक्रवार को दोपहर 2 बजे तहसील कार्यालय में बैठक', k: 'meeting', d: '2026-12-11', tm: '14:00', pl: 'तहसील कार्यालय', tx: 'बैठक' },
  { t: 'आज रात 8 बजे पार्टी कार्यालय में कार्यकर्ता बैठक', k: 'meeting', d: '2026-12-05', tm: '20:00', pl: 'पार्टी कार्यालय', tx: 'कार्यकर्ता बैठक' },
  { t: 'मुझे याद दिलाना कि कल बैंक जाना है', k: 'task', d: '2026-12-06', tx: 'बैंक जाना' },
  { t: 'अगले हफ्ते गांव में स्वास्थ्य शिविर', k: 'event', d: '2026-12-07', approx: true, pl: 'गांव', tx: 'स्वास्थ्य शिविर' },
  { t: '5 दिसंबर को शाम 6 बजे शादी समारोह', k: 'event', d: '2026-12-05', tm: '18:00', tx: 'शादी समारोह', et: 'wedding' },
  { t: 'कल दोपहर 12 बजे कलेक्टर से मिलना है', k: 'meeting', d: '2026-12-06', tm: '12:00', pe: 'कलेक्टर', tx: 'कलेक्टर से मिलना' },
  { t: 'तुरंत पानी की टंकी की मरम्मत करवानी है', k: 'task', pr: 'urgent', tx: 'पानी की टंकी की मरम्मत करवानी' },
  { t: 'सोमवार को सुबह साढ़े नौ बजे जनता दरबार', k: 'event', d: '2026-12-07', tm: '09:30', tx: 'जनता दरबार', et: 'janata_darbar' },
  { t: '3 दिन बाद सड़क निरीक्षण', k: 'task', d: '2026-12-08', tx: 'सड़क निरीक्षण' },
  { t: 'कल शाम 7 बजे वर्मा जी के घर शादी', k: 'event', d: '2026-12-06', tm: '19:00', pl: 'वर्मा जी के घर', tx: 'शादी', et: 'wedding' },
  { t: 'बुधवार को बीडीओ साहब को फोन करना', k: 'task', d: '2026-12-09', pe: 'बीडीओ साहब', tx: 'बीडीओ साहब को फोन करना' },
  { t: 'अगले शुक्रवार को सुबह 10 बजे स्कूल में वार्षिक समारोह', k: 'event', d: '2026-12-11', tm: '10:00', pl: 'स्कूल', tx: 'वार्षिक समारोह' },
  { t: 'कल सुबह 8 बजे प्रभात फेरी', k: 'event', d: '2026-12-06', tm: '08:00', tx: 'प्रभात फेरी' },
  { t: 'परसों विधायक जी से बात करनी है', k: 'task', d: '2026-12-07', pe: 'विधायक जी', tx: 'विधायक जी से बात करनी' },
  { t: 'दोपहर डेढ़ बजे प्रेस कॉन्फ्रेंस', k: 'event', tm: '13:30', tx: 'प्रेस कॉन्फ्रेंस' },
  { t: 'इस रविवार को मंदिर में भंडारा', k: 'event', d: '2026-12-06', pl: 'मंदिर', tx: 'भंडारा' },
  { t: 'अगले हफ्ते गुरुवार को समीक्षा बैठक', k: 'meeting', d: '2026-12-10', tx: 'समीक्षा बैठक' },
  { t: 'कल 4 बजे जिला परिषद में मीटिंग', k: 'meeting', d: '2026-12-06', tm: '16:00', pl: 'जिला परिषद', tx: 'मीटिंग' },
  { t: 'ज़रूरी है, आज शाम तक प्रस्ताव जमा करना', k: 'task', d: '2026-12-05', pr: 'urgent', dp: 'evening', tx: 'प्रस्ताव जमा करना' },
  { t: '20 तारीख को शाम चार बजे सभा', k: 'event', d: '2026-12-20', tm: '16:00', tx: 'सभा' },
  { t: 'कल सुबह दस बजे', k: 'task', d: '2026-12-06', tm: '10:00', tx: '' },
  { t: 'अगले बुधवार को सुबह ग्यारह बजे सरपंचों के साथ बैठक', k: 'meeting', d: '2026-12-09', tm: '11:00', pe: 'सरपंचों', tx: 'सरपंचों के साथ बैठक' },
  { t: '10 जनवरी को दोपहर तीन बजे किसान सम्मेलन', k: 'event', d: '2027-01-10', tm: '15:00', tx: 'किसान सम्मेलन' },
  { t: 'परसों सुबह सवा दस बजे अस्पताल का दौरा', k: 'event', d: '2026-12-07', tm: '10:15', tx: 'अस्पताल का दौरा', et: 'visit' },
  { t: 'कल रात साढ़े आठ बजे दिवाली मिलन समारोह', k: 'event', d: '2026-12-06', tm: '20:30', tx: 'दिवाली मिलन समारोह', et: 'festival' },
  { t: 'शाम पौने छह बजे वार्ड सभा', k: 'event', tm: '17:45', tx: 'वार्ड सभा' },

  // ---------------- English ----------------
  { t: 'Meeting with the collector tomorrow at 11 am', k: 'meeting', d: '2026-12-06', tm: '11:00', pe: 'collector', tx: 'Meeting with the collector' },
  { t: 'Remind me to call Patil saheb on Monday', k: 'task', d: '2026-12-07', pe: 'Patil saheb', tx: 'Call Patil saheb' },
  { t: 'Inauguration of the water tank next Friday at 4 pm at Wadgaon', k: 'event', d: '2026-12-11', tm: '16:00', pl: 'Wadgaon', tx: 'Inauguration of the water tank', et: 'inauguration' },
  { t: 'Urgent: submit the RTI reply by 12th', k: 'task', d: '2026-12-12', pr: 'urgent', tx: 'Submit the RTI reply' },
  { t: 'Ward meeting on 15th at 5:30 pm in the community hall', k: 'meeting', d: '2026-12-15', tm: '17:30', pl: 'community hall', tx: 'Ward meeting' },
  { t: 'Call the PWD engineer tomorrow morning', k: 'task', d: '2026-12-06', dp: 'morning', pe: 'PWD engineer', tx: 'Call the PWD engineer' },
  { t: 'Wedding of Shinde family on 20 December at 7 pm', k: 'event', d: '2026-12-20', tm: '19:00', tx: 'Wedding of Shinde family', et: 'wedding' },
  { t: 'Ask Ramesh to send the report by Friday', k: 'task', d: '2026-12-11', pe: 'Ramesh', asg: true, tx: 'Send the report' },
  { t: 'Janata darbar next Monday at 10', k: 'event', d: '2026-12-07', tm: '10:00', tx: 'Janata darbar', et: 'janata_darbar' },
  { t: 'Visit Shirur village in 3 days', k: 'event', d: '2026-12-08', tx: 'Visit Shirur village', et: 'visit' },
  { t: 'Assign to Sunita: prepare the list of beneficiaries', k: 'task', pe: 'Sunita', asg: true, tx: 'Prepare the list of beneficiaries' },
  { t: 'Funeral at Deshmukh residence today at 3 pm', k: 'event', d: '2026-12-05', tm: '15:00', pl: 'Deshmukh residence', tx: 'Funeral', et: 'funeral' },
  { t: 'Follow up with the BDO about the road work on 3rd January', k: 'task', d: '2027-01-03', pe: 'BDO', tx: 'Follow up with the BDO about the road work' },
  { t: 'Team meeting at 9:30 tomorrow', k: 'meeting', d: '2026-12-06', tm: '09:30', tx: 'Team meeting' },
  { t: 'Pay electricity bill day after tomorrow', k: 'task', d: '2026-12-07', tx: 'Pay electricity bill' },
  { t: 'Important: letter to the Collector about the drainage problem', k: 'task', pr: 'high', tx: 'Letter to the Collector about the drainage problem' },
  { t: 'Festival programme on 25th at 6 in the evening at Shivaji Nagar', k: 'event', d: '2026-12-25', tm: '18:00', pl: 'Shivaji Nagar', tx: 'Festival programme', et: 'festival' },
  { t: 'Meet the contractor on Wednesday at half past 3', k: 'meeting', d: '2026-12-09', tm: '15:30', pe: 'contractor', tx: 'Meet the contractor' },
  { t: 'School function on 26 January at 8 am', k: 'event', d: '2027-01-26', tm: '08:00', tx: 'School function' },
  { t: 'Gram sabha on Sunday at 11', k: 'meeting', d: '2026-12-06', tm: '11:00', tx: 'Gram sabha' },
  { t: 'Remind me tomorrow to collect the 7/12 extract', k: 'task', d: '2026-12-06', tx: 'Collect the 7/12 extract' },
  { t: 'Tonight at 8 dinner with party workers', k: 'event', d: '2026-12-05', tm: '20:00', pe: 'party workers', tx: 'Dinner with party workers' },
  { t: 'Site visit with engineer on 10th at 11 am', k: 'event', d: '2026-12-10', tm: '11:00', pe: 'engineer', tx: 'Site visit with engineer', et: 'visit' },
  { t: 'Press conference tomorrow at 2 pm', k: 'event', d: '2026-12-06', tm: '14:00', tx: 'Press conference' },
  { t: 'Send birthday wishes to MLA saheb on 18th', k: 'task', d: '2026-12-18', tx: 'Send birthday wishes to MLA saheb' },
  { t: 'Check the drainage work in ward 5 next week', k: 'task', d: '2026-12-07', approx: true, pl: 'ward 5', tx: 'Check the drainage work in ward 5' },
  { t: 'Meeting on 12/12 at 4 pm', k: 'meeting', d: '2026-12-12', tm: '16:00', tx: 'Meeting' },
  { t: 'Rally at Shivaji chowk on Sunday 5 pm', k: 'event', d: '2026-12-06', tm: '17:00', pl: 'Shivaji chowk', tx: 'Rally' },
  { t: 'Tell Suresh to book the hall for the programme', k: 'task', pe: 'Suresh', asg: true, tx: 'Book the hall for the programme' },
  { t: 'Programme on 31st December', k: 'event', d: '2026-12-31', tx: 'Programme' },
  { t: 'Call Ramesh', k: 'task', pe: 'Ramesh', tx: 'Call Ramesh' },
  { t: 'Prepare the budget note next month', k: 'task', ti: 'Prepare the budget note' },
  { t: 'Lunch meeting with the district president on Thursday at 1 pm', k: 'meeting', d: '2026-12-10', tm: '13:00', pe: 'district president', tx: 'Lunch meeting with the district president' },
  { t: 'Review meeting on December 7th at 10 am in the Collector office', k: 'meeting', d: '2026-12-07', tm: '10:00', pl: 'Collector office', tx: 'Review meeting' },
  { t: 'Remind me about the GR on 2 December', k: 'task', d: '2027-12-02', ti: 'GR' },
  { t: 'Visit the hospital at quarter to 5', k: 'event', tm: '16:45', tx: 'Visit the hospital', et: 'visit' },
  { t: 'Book the hall for Friday', k: 'task', d: '2026-12-11', tx: 'Book the hall', opt: 'task' },
  { t: 'Blood donation camp on the 14th from 9 am', k: 'event', d: '2026-12-14', tm: '09:00', tx: 'Blood donation camp' },

  // ---------------- Mixed, and Marathi / Hindi in English letters ----------------
  { t: 'udya sakali 10 vajta meeting', k: 'meeting', d: '2026-12-06', tm: '10:00', tx: 'Meeting' },
  { t: 'parva sandhyakali 6 vajta karyakram', k: 'event', d: '2026-12-07', tm: '18:00', tx: 'Karyakram' },
  { t: 'udya collector office madhye meeting aahe', k: 'meeting', d: '2026-12-06', pl: 'collector office', tx: 'Meeting' },
  { t: 'somvari Patil saheb yanna phone karaycha', k: 'task', d: '2026-12-07', pe: 'Patil saheb', ti: 'phone' },
  { t: 'उद्या 10 am ला collector office मध्ये meeting', k: 'meeting', d: '2026-12-06', tm: '10:00', pl: 'collector office', tx: 'Meeting' },
  { t: 'tatdine udya BDO la phone kara', k: 'task', d: '2026-12-06', pr: 'urgent', pe: 'BDO', ti: 'phone' },
  { t: 'next Monday ला ward office मध्ये bhet', k: 'meeting', d: '2026-12-07', pl: 'ward office', tx: 'Bhet' },
  { t: '15 tarkhela gram sabha', k: 'meeting', d: '2026-12-15', tx: 'Gram sabha' },
  { t: 'aaj ratri 9 vajta party meeting', k: 'meeting', d: '2026-12-05', tm: '21:00', tx: 'Party meeting' },
  { t: 'kal subah 9 baje school mein program', k: 'event', d: '2026-12-06', tm: '09:00', pl: 'school', tx: 'Program' },
  { t: 'उद्या morning ला 9 वाजता site visit', k: 'event', d: '2026-12-06', tm: '09:00', tx: 'Site visit', et: 'visit' },
  { t: 'मीटिंग उद्या ४ वाजता zilla parishad office मध्ये', k: 'meeting', d: '2026-12-06', tm: '16:00', pl: 'zilla parishad office', tx: 'मीटिंग' },
  { t: 'Shinde saheb sobat udya baithak', k: 'meeting', d: '2026-12-06', pe: 'Shinde saheb', tx: 'Shinde saheb sobat baithak' },
  { t: 'udya 11 vajta tahsil office madhye janata darbar', k: 'event', d: '2026-12-06', tm: '11:00', pl: 'tahsil office', tx: 'Janata darbar', et: 'janata_darbar' },
  { t: 'urgent: उद्या पाणी टँकर पाठवायचा', k: 'task', d: '2026-12-06', pr: 'urgent', tx: 'पाणी टँकर पाठवणे' },
  { t: 'mangalvar ko subah 11 baje meeting', k: 'meeting', d: '2026-12-08', tm: '11:00', tx: 'Meeting' },
  { t: 'kal sham 5 baje karyakram', k: 'event', d: '2026-12-06', tm: '17:00', tx: 'Karyakram' },
  { t: 'parso dopahar 3 baje collector office mein meeting', k: 'meeting', d: '2026-12-07', tm: '15:00', pl: 'collector office', tx: 'Meeting' },
  { t: 'उद्या संध्याकाळी 7 pm ला dinner', k: 'event', d: '2026-12-06', tm: '19:00', tx: 'Dinner' },
  { t: 'Sunita ला सांगा उद्या list तयार करायची', k: 'task', d: '2026-12-06', pe: 'Sunita', asg: true, tx: 'list तयार करणे' },
  // The screen's kind is used when nothing says otherwise
  { t: 'उद्या सकाळी ११ वाजता गावभेट', k: 'event', d: '2026-12-06', tm: '11:00', tx: 'गावभेट', opt: 'event' },
  { t: 'शनिवारी फाईल तपासणे', k: 'task', d: '2026-12-12', tx: 'फाईल तपासणे', opt: 'event' },
  // ---------------- The phrases named in the request, and dates that were not said ----------------
  { t: 'Site visit on 12th at 4 pm', k: 'event', d: '2026-12-12', tm: '16:00', tx: 'Site visit', et: 'visit' },
  { t: '5 डिसेंबर सकाळी ११ वाजता रक्तदान शिबिर', k: 'event', d: '2026-12-05', tm: '11:00', tx: 'रक्तदान शिबिर' },
  { t: 'परवा दुपारी साडेतीन आढावा बैठक', k: 'meeting', d: '2026-12-07', tm: '15:30', tx: 'आढावा बैठक' },
  { t: 'रस्त्याच्या कामाचा अहवाल मागवा', k: 'task', tx: 'रस्त्याच्या कामाचा अहवाल मागवा' },
  { t: 'पानी की टंकी की सफाई करवानी है', k: 'task', tx: 'पानी की टंकी की सफाई करवानी' },
  { t: 'Call the tehsildar', k: 'task', pe: 'tehsildar', tx: 'Call the tehsildar' },
  { t: 'अगले मंगलवार शाम 6 बजे पार्टी कार्यालय में बैठक', k: 'meeting', d: '2026-12-08', tm: '18:00', pl: 'पार्टी कार्यालय', tx: 'बैठक' },
  { t: 'ज़रूरी: कल सुबह 9 बजे कलेक्टर से मिलना', k: 'meeting', d: '2026-12-06', tm: '09:00', pe: 'कलेक्टर', pr: 'urgent', tx: 'कलेक्टर से मिलना' },
  { t: 'next Monday 10:30 review meeting with BDO at panchayat samiti', k: 'meeting', d: '2026-12-07', tm: '10:30', pe: 'BDO', pl: 'panchayat samiti', tx: 'Review meeting with BDO' },
  { t: 'udya sakali 10 vajta gram sabha', k: 'meeting', d: '2026-12-06', tm: '10:00', tx: 'Gram sabha' },
  { t: 'वाचनालयाच्या इमारतीचा प्रस्ताव तयार करा', k: 'task', tx: 'वाचनालयाच्या इमारतीचा प्रस्ताव तयार करा' },
  { t: 'Prepare the budget note for the ward committee', k: 'task', tx: 'Prepare the budget note for the ward committee' },

  // ---------------- How phones write out speech: Devanagari digits, number words, times of day, days, honorifics ----------------
  { t: 'उद्या सकाळी दहा वाजता बैठक', k: 'meeting', d: '2026-12-06', tm: '10:00', dp: 'morning', tx: 'बैठक' },
  { t: 'उद्या साडेदहा वाजता बैठक', k: 'meeting', d: '2026-12-06', tm: '10:30', tx: 'बैठक' },
  { t: 'परवा सकाळी साडे दहा वाजता तहसील कार्यालयात बैठक', k: 'meeting', d: '2026-12-07', tm: '10:30', pl: 'तहसील कार्यालय', tx: 'बैठक' },
  { t: 'उद्या सकाळी दहाला बैठक', k: 'meeting', d: '2026-12-06', tm: '10:00', tx: 'बैठक' },
  { t: 'उद्या साडेदहाला ग्रामसभा', k: 'meeting', d: '2026-12-06', tm: '10:30', tx: 'ग्रामसभा' },
  { t: 'उद्या संध्याकाळी सातच्या सुमारास सभा', k: 'event', d: '2026-12-06', tm: '19:00', tx: 'सभा' },
  { t: 'उद्या ११ ला बैठक', k: 'meeting', d: '2026-12-06', tm: '11:00', tx: 'बैठक' },
  { t: 'उद्या रात्री नऊला जेवण', k: 'event', d: '2026-12-06', tm: '21:00', tx: 'जेवण' },
  { t: 'उद्या एकला बैठक', k: 'meeting', d: '2026-12-06', ti: 'बैठक' },
  { t: 'उद्या दुपारी एकला बैठक', k: 'meeting', d: '2026-12-06', tm: '13:00', tx: 'बैठक' },
  { t: 'दोन लाख रुपये उद्या जमा करा', k: 'task', d: '2026-12-06', tx: 'दोन लाख रुपये जमा करा' },
  { t: 'संध्याकाळी पाच वाजता सभा', k: 'event', tm: '17:00', dp: 'evening', tx: 'सभा' },
  { t: 'दुपारी तीन वाजता पत्रकार परिषद', k: 'event', tm: '15:00', tx: 'पत्रकार परिषद' },
  { t: 'उद्या दुपारी सव्वाबारा वाजता बैठक', k: 'meeting', d: '2026-12-06', tm: '12:15', tx: 'बैठक' },
  { t: 'उद्या सकाळी पावणेदहा वाजता बैठक', k: 'meeting', d: '2026-12-06', tm: '09:45', tx: 'बैठक' },
  { t: 'उद्या सकाळी १०:३० वाजता बैठक', k: 'meeting', d: '2026-12-06', tm: '10:30', tx: 'बैठक' },
  { t: 'उद्या सकाळी १०.३० ला बैठक', k: 'meeting', d: '2026-12-06', tm: '10:30', tx: 'बैठक' },
  { t: 'उद्या सकाळी १० ते ११ बैठक', k: 'meeting', d: '2026-12-06', tm: '10:00', tx: 'बैठक' },
  { t: 'बारा तारखेला सकाळी नऊ वाजता उद्घाटन', k: 'event', d: '2026-12-12', tm: '09:00', tx: 'उद्घाटन', et: 'inauguration' },
  { t: 'पंधरा डिसेंबरला सकाळी दहा वाजता उद्घाटन', k: 'event', d: '2026-12-15', tm: '10:00', tx: 'उद्घाटन' },
  { t: 'दिनांक १२ डिसेंबर रोजी बैठक', k: 'meeting', d: '2026-12-12', tx: 'बैठक' },
  { t: '१२/१२/२०२६ रोजी बैठक', k: 'meeting', d: '2026-12-12', tx: 'बैठक' },
  { t: 'सोमवारी सकाळी अकरा वाजता बैठक', k: 'meeting', d: '2026-12-07', tm: '11:00', tx: 'बैठक' },
  { t: 'सोमवारच्या दिवशी बैठक', k: 'meeting', d: '2026-12-07', tx: 'बैठक' },
  { t: 'मंगळवारी संध्याकाळी सहा वाजता कार्यक्रम', k: 'event', d: '2026-12-08', tm: '18:00', tx: 'कार्यक्रम' },
  { t: 'बुधवारी सकाळी साडेनऊ वाजता जनता दरबार', k: 'event', d: '2026-12-09', tm: '09:30', tx: 'जनता दरबार', et: 'janata_darbar' },
  { t: 'परवा संध्याकाळी बैठक', k: 'meeting', d: '2026-12-07', dp: 'evening', tx: 'बैठक' },
  { t: 'उद्या दहा वाजता', k: 'task', d: '2026-12-06', tm: '10:00', tx: '' },
  { t: 'सकाळी दहा वाजता', k: 'task', tm: '10:00', tx: '' },
  { t: 'सोमवारी दुपारी दोन वाजता पाटील साहेबांसोबत बैठक', k: 'meeting', d: '2026-12-07', tm: '14:00', pe: 'पाटील साहेब', tx: 'पाटील साहेबांसोबत बैठक' },
  { t: 'पाटील साहेब यांना उद्या पत्र पाठवा', k: 'task', d: '2026-12-06', pe: 'पाटील साहेब', tx: 'पाटील साहेब यांना पत्र पाठवा' },
  { t: 'पाटील साहेबांना सांगा तातडीने अहवाल पाठवा', k: 'task', pr: 'urgent', pe: 'पाटील साहेब', asg: true, tx: 'अहवाल पाठवा' },
  { t: 'पाटलांना फोन करा', k: 'task', pe: 'पाटील', tx: 'पाटलांना फोन करा' },
  { t: 'सोमवारी दुपारी तीन वाजता सुनीता ताईंना फोन करा', k: 'task', d: '2026-12-07', tm: '15:00', pe: 'सुनीता ताई', tx: 'सुनीता ताईंना फोन करा' },
  { t: 'जाधव ताईंना उद्या फोन करा', k: 'task', d: '2026-12-06', pe: 'जाधव ताई', tx: 'जाधव ताईंना फोन करा' },
  { t: 'सुनीता ताईंसोबत उद्या बैठक', k: 'meeting', d: '2026-12-06', pe: 'सुनीता ताई', tx: 'सुनीता ताईंसोबत बैठक' },
  { t: 'उद्या सकाळी १० वाजता जाधव ताई सोबत बैठक', k: 'meeting', d: '2026-12-06', tm: '10:00', pe: 'जाधव ताई', tx: 'जाधव ताई सोबत बैठक' },
  { t: 'रमेश भाऊंना सांगा उद्या पत्र पाठवायचे', k: 'task', d: '2026-12-06', pe: 'रमेश भाऊ', asg: true, tx: 'पत्र पाठवणे' },
  { t: 'रमेश दादांना सांगा पत्र पाठवायचे', k: 'task', pe: 'रमेश दादा', asg: true, tx: 'पत्र पाठवणे' },
  { t: 'गुरुजींना उद्या पत्र द्या', k: 'task', d: '2026-12-06', pe: 'गुरुजी', tx: 'गुरुजींना पत्र द्या' },
  { t: 'शिंदेंना उद्या फोन करा', k: 'task', d: '2026-12-06', pe: 'शिंदे', tx: 'शिंदेंना फोन करा' },
  { t: 'उद्या सकाळी दहा वाजता पाटील साहेबांच्या ऑफिसमध्ये बैठक', k: 'meeting', d: '2026-12-06', tm: '10:00', pl: 'पाटील साहेबांच्या ऑफिस', tx: 'बैठक' },
  { t: 'उद्या सकाळी अकरा वाजता नगरपालिकेत बैठक', k: 'meeting', d: '2026-12-06', tm: '11:00', pl: 'नगरपालिका', tx: 'बैठक' },
  { t: 'कल सुबह दस बजे बैठक', k: 'meeting', d: '2026-12-06', tm: '10:00', dp: 'morning', tx: 'बैठक' },
  { t: 'परसों सुबह दस बजे बैठक', k: 'meeting', d: '2026-12-07', tm: '10:00', tx: 'बैठक' },
  { t: 'कल सुबह साढ़े दस बजे मीटिंग', k: 'meeting', d: '2026-12-06', tm: '10:30', tx: 'मीटिंग' },
  { t: 'कल सुबह के दस बजे बैठक', k: 'meeting', d: '2026-12-06', tm: '10:00', tx: 'बैठक' },
  { t: 'कल शाम को पाँच बजे सभा', k: 'event', d: '2026-12-06', tm: '17:00', tx: 'सभा' },
  { t: 'परसों दोपहर दो बजे शर्मा जी के साथ बैठक', k: 'meeting', d: '2026-12-07', tm: '14:00', pe: 'शर्मा जी', tx: 'शर्मा जी के साथ बैठक' },
  { t: 'कल सुबह १० बजे पाटील साहब से मिलना है', k: 'meeting', d: '2026-12-06', tm: '10:00', pe: 'पाटील साहब', tx: 'पाटील साहब से मिलना' },
  { t: 'कल 4 बजे के बाद मीटिंग', k: 'meeting', d: '2026-12-06', tm: '16:00', tx: 'मीटिंग' },
  { t: 'कल सुबह दस बजे', k: 'task', d: '2026-12-06', tm: '10:00', tx: '' },
  { t: 'सोमवार को रमेश जी को फोन करना', k: 'task', d: '2026-12-07', pe: 'रमेश जी', tx: 'रमेश जी को फोन करना' },
];

const verbose = process.argv.includes('-v');
let fail = 0;
const eq = (a: unknown, b: unknown) => (a ?? null) === (b ?? null);
function check(c: Case, p: VoiceParse): string[] {
  const bad: string[] = [];
  const want: [string, unknown, unknown][] = [
    ['kind', c.k, p.kind], ['date', c.d, p.date], ['time', c.tm, p.time], ['place', c.pl, p.place], ['person', c.pe, p.person], ['priority', c.pr, p.priority],
  ];
  for (const [f, a, b] of want) if (!eq(a, b)) bad.push(`${f}: want ${JSON.stringify(a ?? null)} got ${JSON.stringify(b)}`);
  if (c.tx !== undefined && p.title.normalize('NFC') !== c.tx.normalize('NFC')) bad.push(`title: want ${JSON.stringify(c.tx)} got ${JSON.stringify(p.title)}`);
  if (c.ti !== undefined && !p.title.includes(c.ti)) bad.push(`title should contain ${JSON.stringify(c.ti)}, got ${JSON.stringify(p.title)}`);
  if (c.asg !== undefined && p.assignee !== c.asg) bad.push(`assignee: want ${c.asg} got ${p.assignee}`);
  if (!!c.approx !== p.dateApprox) bad.push(`dateApprox: want ${!!c.approx} got ${p.dateApprox}`);
  if (c.et && p.eventType !== c.et) bad.push(`eventType: want ${c.et} got ${p.eventType}`);
  if (c.dp && p.dayPart !== c.dp) bad.push(`dayPart: want ${c.dp} got ${p.dayPart}`);
  if (/[—–]/.test(p.title)) bad.push('title has a long dash');
  // found / missing lists agree with the values
  if (p.found.includes('date') !== !!p.date || p.missing.includes('date') === !!p.date) bad.push('found/missing lists do not match the date');
  return bad;
}
for (const c of CASES) {
  const p = parseVoice(c.t, { today: TODAY, kind: c.opt ?? 'any' });
  const bad = check(c, p);
  if (bad.length) { fail++; console.log(`FAIL  ${c.t}\n      ${bad.join('\n      ')}`); }
  else if (verbose) console.log(`ok    ${c.t}  →  ${JSON.stringify({ k: p.kind, title: p.title, d: p.date, tm: p.time, pl: p.place, pe: p.person, pr: p.priority })}`);
}

// Team member matching: Devanagari speech against names typed in English letters, and the other way round
const team = [{ n: 'Ramesh Patil' }, { n: 'Sunita Jadhav' }, { n: 'सुरेश देशमुख' }, { n: 'Anil Patil' }, { n: 'Vijay Shinde' }];
const M: [string, string | null][] = [
  ['रमेश', 'Ramesh Patil'], ['सुनीता ताई', 'Sunita Jadhav'], ['Suresh', 'सुरेश देशमुख'], ['देशमुख साहेब', 'सुरेश देशमुख'], ['विजय शिंदे', 'Vijay Shinde'],
  ['पाटील', null], ['रमेश पाटील', 'Ramesh Patil'], ['Mahesh', null], ['कलेक्टर', null], ['Shinde saheb', 'Vijay Shinde'],
  ['जाधव ताई', 'Sunita Jadhav'], ['सुनीता ताई', 'Sunita Jadhav'], ['शिंदे साहेब', 'Vijay Shinde'], ['रमेश भाऊ', 'Ramesh Patil'], ['पाटील साहेब', null],
];
for (const [who, want] of M) {
  const got = matchMember(who, team, (m) => m.n)?.n ?? null;
  if (got !== want) { fail++; console.log(`FAIL  match ${who}: want ${want} got ${got}`); } else if (verbose) console.log(`ok    match ${who} → ${got}`);
}

// Answers from the server are cleaned: bad dates and times are dropped, the kind falls back
const N: [unknown, Partial<VoiceParse>][] = [
  [{ kind: 'Meeting', title: ' Review — water ', date: '2026-12-09', time: '10:30' }, { kind: 'meeting', title: 'Review - water', date: '2026-12-09', time: '10:30', eventType: 'meeting' }],
  [{ kind: 'party', date: '2026-02-30', time: '25:00', priority: 'URGENT' }, { kind: 'task', date: null, time: null, priority: 'urgent' }],
  ['not an object', { kind: 'event', title: '', date: null }],
  [{ kind: 'event', eventType: 'wedding', place: 'x'.repeat(500), person: 42 }, { eventType: 'wedding', person: '42' }],
];
for (const [raw, want] of N) {
  // An object without a known kind falls back to a task, anything else to the screen's kind (here: event)
  const got = normalizeParse(raw, 'text', typeof raw === 'object' ? 'task' : 'event') as unknown as Record<string, unknown>;
  for (const [k, v] of Object.entries(want)) if (got[k] !== v) { fail++; console.log(`FAIL  normalize ${JSON.stringify(raw).slice(0, 60)}: ${k} want ${JSON.stringify(v)} got ${JSON.stringify(got[k])}`); }
  if (typeof got.place === 'string' && (got.place as string).length > 120) { fail++; console.log('FAIL  normalize: place not cut to size'); }
}

const total = CASES.length + M.length + N.length;
console.log(`${total - fail} of ${total} voice checks pass (${CASES.length} sentences).`);
process.exit(fail ? 1 : 0);
