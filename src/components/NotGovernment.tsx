// Said on the log-in page, in Settings and under every page with schemes, GRs and rules: Neta App is private, and where the
// official word is found. Google Play asks this of every app that shows government information without being the government's.
import { MAKER_NAME } from '../config';
import { useSession } from '../lib/session';
import { T, type Lang } from '../../shared/library/types';

const NOT_GOVERNMENT = T(
  `Neta App is a private office tool by ${MAKER_NAME}. It is not a government app and does not speak for any government or party.`,
  `नेता ॲप हे ${MAKER_NAME} चे खाजगी कार्यालयीन साधन आहे. हे सरकारी ॲप नाही आणि कोणत्याही शासनाच्या किंवा पक्षाच्या वतीने बोलत नाही.`,
  `नेता ऐप ${MAKER_NAME} का निजी कार्यालयी साधन है. यह सरकारी ऐप नहीं है और किसी सरकार या दल की ओर से नहीं बोलता.`,
);
const SOURCES = T(
  'Schemes, GRs and rules come from public government sources; the official page linked with each is the final word.',
  'योजना, शासन निर्णय व नियम शासनाच्या सार्वजनिक स्रोतांतून घेतले आहेत; प्रत्येकासोबत दिलेले अधिकृत पान हेच अंतिम.',
  'योजनाएँ, शासनादेश और नियम सरकार के सार्वजनिक स्रोतों से लिए गए हैं; हर एक के साथ दिया आधिकारिक पृष्ठ ही अंतिम है.',
);

/** `sources` adds where the information on the page comes from. */
export function NotGovernment({ sources, className = 'mt-3 px-1' }: { sources?: boolean; className?: string }) {
  const { lang } = useSession();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  return <p className={`text-xs text-slate-500 ${className}`}>{NOT_GOVERNMENT[L]}{sources && ` ${SOURCES[L]}`}</p>;
}

/** The privacy policy, and deleting the account: open to anyone, also in the app. */
export function LegalLinks() {
  const { lang } = useSession();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  return <p className="text-center text-xs text-slate-500"><a className="underline" href="/privacy">{T('Privacy policy', 'गोपनीयता धोरण', 'गोपनीयता नीति')[L]}</a> · <a className="underline" href="/delete-account">{T('Delete my account', 'माझे खाते हटवा', 'मेरा खाता हटाएँ')[L]}</a></p>;
}
