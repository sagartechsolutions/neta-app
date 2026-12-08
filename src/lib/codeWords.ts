// Messages the server sends about one-time codes, mobile numbers and passwords (worker/otp.ts, /me routes), said in the
// person's language. Used by the code boxes (components/Security.tsx) and My profile. (Owned by the profiles feature.)
import { T, type Lang } from '../../shared/library/types';

// Messages the server sends about codes and passwords, said in the person's language. Anything else is shown as it came.
const SERVER: [RegExp, (m: RegExpMatchArray) => [string, string, string]][] = [
  [/^Wrong password/, () => ['Wrong password. Please try again.', 'पासवर्ड चुकीचा आहे. पुन्हा प्रयत्न करा.', 'पासवर्ड ग़लत है. फिर से कोशिश करें.']],
  [/^Wrong code\. (\d+) tries left/, (m) => [`Wrong code. ${m[1]} tries left.`, `कोड चुकीचा आहे. अजून ${m[1]} वेळा प्रयत्न करता येईल.`, `कोड ग़लत है. ${m[1]} बार और कोशिश कर सकते हैं.`]],
  [/^Enter the code you received/, () => ['Enter the code you received.', 'मिळालेला कोड लिहा.', 'मिला हुआ कोड लिखें.']],
  [/^This code is not valid/, () => ['This code is not right. Please ask for a new one.', 'हा कोड बरोबर नाही. कृपया नवीन कोड मागवा.', 'यह कोड सही नहीं है. कृपया नया कोड मँगाएँ.']],
  [/^This code was already used/, () => ['This code was already used. Please ask for a new one.', 'हा कोड आधीच वापरला आहे. कृपया नवीन कोड मागवा.', 'यह कोड पहले ही इस्तेमाल हो चुका है. कृपया नया कोड मँगाएँ.']],
  [/^This code has expired/, () => ['This code is too old now. Please ask for a new one.', 'या कोडची वेळ संपली. कृपया नवीन कोड मागवा.', 'इस कोड का समय ख़त्म हो गया. कृपया नया कोड मँगाएँ.']],
  [/^Too many wrong tries/, () => ['Too many wrong tries. Please ask for a new code.', 'खूप वेळा चुकीचा कोड लिहिला. कृपया नवीन कोड मागवा.', 'बहुत बार ग़लत कोड लिखा. कृपया नया कोड मँगाएँ.']],
  [/^Too many codes/, () => ['Too many codes were asked for. Please try after an hour.', 'खूप वेळा कोड मागवले. कृपया एका तासाने प्रयत्न करा.', 'बहुत बार कोड मँगाए गए. कृपया एक घंटे बाद कोशिश करें.']],
  [/^Please wait (\d+) seconds/, (m) => [`Please wait ${m[1]} seconds before asking for a new code.`, `नवीन कोड मागवण्यापूर्वी ${m[1]} सेकंद थांबा.`, `नया कोड मँगाने से पहले ${m[1]} सेकंड रुकें.`]],
  [/^Could not send/, () => ['The code could not be sent right now. Please try again in a minute.', 'आत्ता कोड पाठवता आला नाही. एका मिनिटाने पुन्हा प्रयत्न करा.', 'अभी कोड नहीं भेजा जा सका. एक मिनट बाद फिर कोशिश करें.']],
  [/^Enter a valid 10-digit mobile/, () => ['Enter a valid 10-digit mobile number.', 'योग्य 10 अंकी मोबाईल नंबर लिहा.', 'सही 10 अंकों का मोबाइल नंबर लिखें.']],
  [/^Please use the SMS code/, () => ['Please use the code sent to your mobile.', 'कृपया तुमच्या मोबाईलवर आलेला कोड वापरा.', 'कृपया अपने मोबाइल पर आया कोड इस्तेमाल करें.']],
  [/^Your mobile number is not verified/, () => ['Your mobile number is not verified yet. Confirm with your password instead.', 'तुमचा मोबाईल नंबर अजून पडताळलेला नाही. त्याऐवजी पासवर्डने खात्री करा.', 'आपका मोबाइल नंबर अभी सत्यापित नहीं है. इसकी जगह पासवर्ड से पुष्टि करें.']],
];
/** A server message about codes, mobile numbers or passwords, in the person's language (others as they came). */
export const said = (e: unknown, L: Lang) => {
  const msg = (e as Error)?.message ?? '';
  for (const [re, f] of SERVER) { const m = msg.match(re); if (m) { const [en, mr, hi] = f(m); return T(en, mr, hi)[L]; } }
  return msg;
};
