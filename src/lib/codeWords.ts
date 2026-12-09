// Messages the server sends about one-time codes, mobile numbers and passwords (worker/otp.ts, /me routes), said in the
// person's language. Used by the code boxes (components/Security.tsx), My profile, the log-in page and the team screens.
import { T, type Lang } from '../../shared/library/types';

/** An account made from an office link, while codes cannot be sent: its number stays (worker /me/phone, My profile). */
export const PHONE_LINK: [string, string, string] = [
  "You log in with this number from your office's link, so it cannot be changed here for now. For a new number, please ask your office.",
  'कार्यालयाच्या लिंकमधील याच नंबरने तुम्ही लॉग इन करता, म्हणून तो सध्या इथे बदलता येत नाही. नवीन नंबरसाठी कृपया तुमच्या कार्यालयाला सांगा.',
  'आप कार्यालय की लिंक वाले इसी नंबर से लॉग इन करते हैं, इसलिए इसे अभी यहाँ नहीं बदला जा सकता. नए नंबर के लिए कृपया अपने कार्यालय से कहें.',
];

// Messages the server sends about codes and passwords, said in the person's language. Anything else is shown as it came.
const SERVER: [RegExp, (m: RegExpMatchArray) => [string, string, string]][] = [
  [/^Wrong password/, () => ['Wrong password. Please try again.', 'पासवर्ड चुकीचा आहे. पुन्हा प्रयत्न करा.', 'पासवर्ड ग़लत है. फिर से कोशिश करें.']],
  [/^Wrong code\. (\d+) tries left/, (m) => [`Wrong code. ${m[1]} tries left.`, `कोड चुकीचा आहे. अजून ${m[1]} वेळा प्रयत्न करता येईल.`, `कोड ग़लत है. ${m[1]} बार और कोशिश कर सकते हैं.`]],
  [/^Enter the code you received/, () => ['Enter the code you received.', 'मिळालेला कोड लिहा.', 'मिला हुआ कोड लिखें.']],
  [/^This code is not valid/, () => ['This code is not right. Please ask for a new one.', 'हा कोड बरोबर नाही. कृपया नवीन कोड मागवा.', 'यह कोड सही नहीं है. कृपया नया कोड मँगाएँ.']],
  [/^This code was already used/, () => ['This code was already used. Please ask for a new one.', 'हा कोड आधीच वापरला आहे. कृपया नवीन कोड मागवा.', 'यह कोड पहले ही इस्तेमाल हो चुका है. कृपया नया कोड मँगाएँ.']],
  [/^This code has expired/, () => ['This code is too old now. Please ask for a new one.', 'या कोडची वेळ संपली. कृपया नवीन कोड मागवा.', 'इस कोड का समय ख़त्म हो गया. कृपया नया कोड मँगाएँ.']],
  [/^Too many wrong tries\. Please ask/, () => ['Too many wrong tries. Please ask for a new code.', 'खूप वेळा चुकीचा कोड लिहिला. कृपया नवीन कोड मागवा.', 'बहुत बार ग़लत कोड लिखा. कृपया नया कोड मँगाएँ.']],
  [/^Too many codes/, () => ['Too many codes were asked for. Please try after an hour.', 'खूप वेळा कोड मागवले. कृपया एका तासाने प्रयत्न करा.', 'बहुत बार कोड मँगाए गए. कृपया एक घंटे बाद कोशिश करें.']],
  [/^Please wait (\d+) seconds/, (m) => [`Please wait ${m[1]} seconds before asking for a new code.`, `नवीन कोड मागवण्यापूर्वी ${m[1]} सेकंद थांबा.`, `नया कोड मँगाने से पहले ${m[1]} सेकंड रुकें.`]],
  [/^Could not send/, () => ['The code could not be sent right now. Please try again in a minute.', 'आत्ता कोड पाठवता आला नाही. एका मिनिटाने पुन्हा प्रयत्न करा.', 'अभी कोड नहीं भेजा जा सका. एक मिनट बाद फिर कोशिश करें.']],
  [/^Enter a valid 10-digit mobile/, () => ['Enter a valid 10-digit mobile number.', 'योग्य 10 अंकी मोबाईल नंबर लिहा.', 'सही 10 अंकों का मोबाइल नंबर लिखें.']],
  [/^Please use the SMS code/, () => ['Please use the code sent to your mobile.', 'कृपया तुमच्या मोबाईलवर आलेला कोड वापरा.', 'कृपया अपने मोबाइल पर आया कोड इस्तेमाल करें.']],
  [/^You log in with this number from your office's link/, () => PHONE_LINK],
  [/^Your mobile number is not verified/, () => ['Your mobile number is not verified yet. Confirm with your password instead.', 'तुमचा मोबाईल नंबर अजून पडताळलेला नाही. त्याऐवजी पासवर्डने खात्री करा.', 'आपका मोबाइल नंबर अभी सत्यापित नहीं है. इसकी जगह पासवर्ड से पुष्टि करें.']],
  // Log in and sign up (worker/app.ts)
  [/^Wrong mobile number or password/, () => ['Wrong mobile number or password.', 'मोबाईल नंबर किंवा पासवर्ड चुकीचा आहे.', 'मोबाइल नंबर या पासवर्ड ग़लत है.']],
  [/^Wrong email or password/, () => ['Wrong email or password.', 'ईमेल किंवा पासवर्ड चुकीचा आहे.', 'ईमेल या पासवर्ड ग़लत है.']],
  [/^More than one account uses this mobile/, () => ['More than one account uses this mobile number. Please log in with your email.', 'हा मोबाईल नंबर एकापेक्षा जास्त खात्यांवर आहे. कृपया ईमेलने लॉग इन करा.', 'यह मोबाइल नंबर एक से ज़्यादा खातों पर है. कृपया ईमेल से लॉग इन करें.']],
  [/^Too many wrong tries for this account/, () => ['Too many wrong tries for this account. Please try again after an hour, or log in on a phone you used before.', 'या खात्यासाठी खूप वेळा चुकीचा प्रयत्न झाला. कृपया एका तासाने प्रयत्न करा, किंवा आधी वापरलेल्या फोनवरून लॉग इन करा.', 'इस खाते के लिए बहुत बार ग़लत कोशिश हुई. कृपया एक घंटे बाद कोशिश करें, या पहले इस्तेमाल किए फ़ोन से लॉग इन करें.']],
  [/^Too many (wrong )?tries(\.| from this device)/, () => ['Too many tries from this phone. Please try again after an hour.', 'या फोनवरून खूप वेळा प्रयत्न झाले. कृपया एका तासाने प्रयत्न करा.', 'इस फ़ोन से बहुत बार कोशिश हुई. कृपया एक घंटे बाद कोशिश करें.']],
  [/^This account has been disabled/, () => ['This account has been turned off. Please contact support.', 'हे खाते बंद केले आहे. कृपया मदत केंद्राशी संपर्क करा.', 'यह खाता बंद कर दिया गया है. कृपया सहायता से संपर्क करें.']],
  [/^Password must be at least 8/, () => ['The password needs at least 8 characters.', 'पासवर्डमध्ये किमान 8 अक्षरे हवीत.', 'पासवर्ड में कम से कम 8 अक्षर चाहिए.']],
  [/^An account with this email already exists/, () => ['An account with this email already exists. Please log in.', 'या ईमेलचे खाते आधीच आहे. कृपया लॉग इन करा.', 'इस ईमेल का खाता पहले से है. कृपया लॉग इन करें.']],
  [/^Enter a valid email/, () => ['Enter a valid email.', 'योग्य ईमेल लिहा.', 'सही ईमेल लिखें.']],
  [/^Enter your 10-digit mobile/, () => ['Enter your 10-digit mobile number.', 'तुमचा 10 अंकी मोबाईल नंबर लिहा.', 'अपना 10 अंकों का मोबाइल नंबर लिखें.']],
  [/^Enter (your|the) name/, () => ['Enter the name.', 'नाव लिहा.', 'नाम लिखें.']],
  [/^This office code is not valid/, () => ['This office code is not right.', 'हा कार्यालय कोड बरोबर नाही.', 'यह कार्यालय कोड सही नहीं है.']],
  // Team, invitations and hand over (worker/team.ts)
  [/^Your role cannot do this/, () => ['You may not do this.', 'तुम्हाला हे करता येत नाही.', 'आप यह नहीं कर सकते.']],
  [/^You are not an active member of this office/, () => ['You are no longer in this office.', 'तुम्ही आता या कार्यालयात नाही.', 'आप अब इस कार्यालय में नहीं हैं.']],
  [/^Already in the team/, () => ['This person is already in the team.', 'ही व्यक्ती आधीच टीममध्ये आहे.', 'यह व्यक्ति पहले से टीम में है.']],
  [/^Choose a member of the team/, () => ['Choose a member of the team.', 'टीममधील सदस्य निवडा.', 'टीम का सदस्य चुनें.']],
  [/^Choose a role/, () => ['Choose a role.', 'भूमिका निवडा.', 'भूमिका चुनें.']],
  [/^Choose a staff type/, () => ['Choose the type of staff.', 'कर्मचाऱ्याचा प्रकार निवडा.', 'कर्मचारी का प्रकार चुनें.']],
  [/^Choose a valid date/, () => ['Choose a valid date.', 'योग्य दिनांक निवडा.', 'सही तारीख चुनें.']],
  [/^Unknown access/, () => ['This access could not be saved. Please choose again.', 'हा प्रवेश जतन झाला नाही. कृपया पुन्हा निवडा.', 'यह प्रवेश सहेजा नहीं गया. कृपया फिर से चुनें.']],
  [/^The leader cannot be changed here/, () => ['The leader cannot be changed here.', 'नेत्यांमध्ये इथे बदल करता येत नाही.', 'नेता में यहाँ बदलाव नहीं हो सकता.']],
  [/^You cannot change your own/, () => ['You cannot change your own role or access.', 'तुम्ही स्वतःची भूमिका किंवा प्रवेश बदलू शकत नाही.', 'आप अपनी भूमिका या प्रवेश नहीं बदल सकते.']],
  [/^You cannot hand over your own/, () => ['You cannot hand over your own charge here.', 'तुम्ही स्वतःचा पदभार इथे सोपवू शकत नाही.', 'आप अपना पदभार यहाँ नहीं सौंप सकते.']],
  [/^You cannot remove yourself/, () => ['You cannot remove yourself.', 'तुम्ही स्वतःला काढू शकत नाही.', 'आप खुद को नहीं हटा सकते.']],
  [/^To take someone out of the office, use Remove/, () => ['To take someone out of the office, use Remove.', 'कोणाला कार्यालयातून काढण्यासाठी "काढा" वापरा.', 'किसी को कार्यालय से हटाने के लिए "हटाएँ" इस्तेमाल करें.']],
  [/^This is the mobile number of the person handing over/, () => ['This is the mobile number of the person handing over. Enter the new person\'s number.', 'हा पदभार सोपवणाऱ्या व्यक्तीचा नंबर आहे. नवीन व्यक्तीचा नंबर लिहा.', 'यह पदभार सौंपने वाले व्यक्ति का नंबर है. नए व्यक्ति का नंबर लिखें.']],
  [/^Too many people added today/, () => ['Too many people added today. Please try again tomorrow.', 'आज खूप लोक जोडले. कृपया उद्या प्रयत्न करा.', 'आज बहुत लोग जोड़े गए. कृपया कल कोशिश करें.']],
  [/^This invitation is no longer open/, () => ['This invitation is no longer open.', 'हे आमंत्रण आता खुले नाही.', 'यह आमंत्रण अब खुला नहीं है.']],
  [/^This mobile number already has an account/, () => ['This mobile number already has an account. Please log in to it first, then open this link again.', 'या मोबाईल नंबरचे खाते आधीच आहे. कृपया आधी त्या खात्यात लॉग इन करा, मग ही लिंक पुन्हा उघडा.', 'इस मोबाइल नंबर का खाता पहले से है. कृपया पहले उस खाते में लॉग इन करें, फिर यह लिंक दोबारा खोलें.']],
  [/^This link is not valid any more/, () => ['This link is not valid any more. Ask your office for a new link.', 'ही लिंक आता चालत नाही. कार्यालयाकडून नवीन लिंक मागवा.', 'यह लिंक अब काम नहीं करता. कार्यालय से नया लिंक मँगाएँ.']],
  [/^Member not found/, () => ['This person is no longer in the team.', 'ही व्यक्ती आता टीममध्ये नाही.', 'यह व्यक्ति अब टीम में नहीं है.']],
];
/** A server message about codes, mobile numbers or passwords, in the person's language (others as they came). */
export const said = (e: unknown, L: Lang) => {
  const msg = (e as Error)?.message ?? '';
  for (const [re, f] of SERVER) { const m = msg.match(re); if (m) { const [en, mr, hi] = f(m); return T(en, mr, hi)[L]; } }
  return msg;
};
