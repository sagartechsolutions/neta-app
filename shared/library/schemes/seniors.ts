// Citizen schemes: Senior citizens. Each entry has a comment with the official source opened and the date it was checked.
// Pensions for the elderly (Shravanbal, Indira Gandhi old-age) are in pension.ts; Ayushman Vay Vandana is in health.ts.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

const SENIOR_WORDS = ['jeshtha nagrik', 'ज्येष्ठ नागरिक', 'jyeshtha nagrik', 'senior citizen', 'वरिष्ठ नागरिक', 'varishth nagrik', 'old age', 'vruddh', 'वृद्ध', 'बुजुर्ग', 'buzurg', 'aaji ajoba', 'आजी आजोबा', 'mhatare', 'म्हातारे', 'ज्येष्ठ', 'jeshtha', 'ज्येष्ठांसाठी'];

export const SENIORS: Scheme[] = [
  // Source: PIB 11 Feb 2026 https://pib.gov.in/PressReleasePage.aspx?PRID=2226202 (RVY for senior citizens of BPL category with age-related disabilities; assistive devices).
  // PIB document 28 Oct 2025 https://static.pib.gov.in/WriteReadData/specificdocs/documents/2025/oct/doc20251028678701.pdf (BPL or monthly income below ₹ 15,000; walking sticks,
  // elbow crutches, walkers, hearing aids, wheelchairs, dentures; made by ALIMCO and given in camps; home delivery for 80+). News On AIR 21 Sep 2026 (scheme running, ALIMCO).
  // ALIMCO toll-free number from the ADIP FAQ https://adip.depwd.gov.in/files/FAQ_English.pdf. Checked 2026-12-04.
  // Checker 2026-12-08: keyword 'chashma' removed, spectacles are not in the device list of the PIB note.
  { id: 'rashtriya_vayoshri', cat: 'seniors', scope: 'central', name: T('Rashtriya Vayoshri Yojana (free aids for the elderly)', 'राष्ट्रीय वयोश्री योजना (ज्येष्ठांना मोफत सहाय्यक साधने)', 'राष्ट्रीय वयोश्री योजना (बुजुर्गों को मुफ्त सहायक उपकरण)'),
    who: T('Senior citizens in the BPL list, or with monthly income below ₹ 15,000, who have age-related problems get free aids such as walking stick, elbow crutches, walker, hearing aid, wheelchair and dentures. Given at camps; those aged 80 and above can get them at home.',
      'दारिद्र्यरेषेखालील यादीतील, किंवा मासिक उत्पन्न ₹ 15,000 पेक्षा कमी असलेल्या, वयोमानामुळे अडचणी असलेल्या ज्येष्ठ नागरिकांना काठी, कोपर कुबडी, वॉकर, श्रवणयंत्र, व्हीलचेअर, कवळी (दातांचा संच) अशी साधने मोफत. शिबिरात वाटप; 80 वर्षांवरील व्यक्तींना घरपोच मिळू शकतात.',
      'बीपीएल सूची वाले, या ₹ 15,000 से कम मासिक आय वाले, उम्र से जुड़ी परेशानियों वाले वरिष्ठ नागरिकों को छड़ी, कोहनी बैसाखी, वॉकर, श्रवण यंत्र, व्हीलचेयर, डेन्चर (नकली दांत) जैसे उपकरण मुफ्त. शिविर में वितरण; 80 वर्ष से अधिक आयु वालों को घर पर मिल सकते हैं.'),
    docs: ['aadhaar', 'age', 'bpl', 'income', 'photo'], where: T('Assessment and distribution camps held by ALIMCO in the district. ALIMCO toll-free 1800-180-5129', 'जिल्ह्यात अलिम्कोतर्फे घेतली जाणारी तपासणी व वाटप शिबिरे. अलिम्को टोल फ्री 1800-180-5129', 'जिले में ALIMCO द्वारा लगाए जाने वाले जांच व वितरण शिविर. ALIMCO टोल फ्री 1800-180-5129'), url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2226202',
    keywords: [...SENIOR_WORDS, 'vayoshri', 'वयोश्री', 'vayoshree', 'rashtriya vayoshri', 'राष्ट्रीय वयोश्री', 'rvy', 'alimco', 'अलिम्को', 'kathi', 'काठी', 'chhadi', 'छड़ी', 'walker', 'वॉकर', 'hearing aid', 'श्रवणयंत्र', 'kaan machine', 'कान मशीन', 'kavali', 'कवळी', 'dat', 'दात', 'नकली दांत', 'wheelchair', 'व्हीलचेअर', 'shibir', 'शिबिर', 'कानाचे यंत्र', 'कानाचे मशीन', 'ऐकू', 'ऐकायला', 'आजोबा', 'आजी', 'चष्मा', 'chashma', 'spectacles'] },

  // Source: The Free Press Journal 17 Feb 2026 https://www.freepressjournal.in/amp/pune/what-is-the-mobility-card-all-you-need-to-know-about-the-new-mandatory-pass-for-concessional-msrtc-travel
  // (MSRTC: free travel above 75 under the Amrut senior citizen scheme; concession for 65 to 75; NCMC card to replace paper passes, Aadhaar-linked for seniors; 3,000 agents,
  // enrolment at depots). Navbharat 2 Jan 2026 https://navbharatlive.com/maharashtra/akola/maharashtra-st-mahila-samman-yojana-akola-2025-women-passengers-data-1493958.html
  // (Amrut Jyeshtha Nagrik Yojana: free travel above 75). FPJ 30 Sep 2026 https://www.freepressjournal.in/pune/msrtc-travel-concession-goes-digital-from-october-1-ncmc-cards-mandatory-for-senior-citizens-women
  // (NCMC card mandatory for seniors' concession from 1 Oct 2026; QR receipt valid 30 days). The 65 to 75 percentage is in one news source only, so it is left out.
  // The MSRTC site https://msrtc.maharashtra.gov.in/ opened (helpline 1800 22 1250) but has no concession page. Checked 2026-12-04.
  // Checker 2026-12-08: FPJ 2 Oct 2026: rule in force for seniors from 1 Oct 2026; the deferral to 1 Jan 2027 reported by The Week / Swarajya covers women only.
  { id: 'st_senior_concession', cat: 'seniors', scope: 'maharashtra', name: T('ST bus travel for senior citizens (Amrut Jyeshtha Nagrik)', 'ज्येष्ठ नागरिकांना एसटी प्रवास सवलत (अमृत ज्येष्ठ नागरिक योजना)', 'वरिष्ठ नागरिकों को एसटी बस यात्रा रियायत (अमृत ज्येष्ठ नागरिक योजना)'),
    who: T('In MSRTC (ST) buses in Maharashtra, citizens above 75 years travel free. Senior citizens aged 65 to 75 get a fare concession. The concession is now given on the MSRTC smart card (NCMC), linked to Aadhaar.',
      'महाराष्ट्रातील एसटी (एमएसआरटीसी) बसमध्ये 75 वर्षांवरील नागरिकांना मोफत प्रवास. 65 ते 75 वयोगटातील ज्येष्ठ नागरिकांना तिकिटात सवलत. ही सवलत आता आधारशी जोडलेल्या एसटी स्मार्ट कार्डवर (एनसीएमसी) मिळते.',
      'महाराष्ट्र की एसटी (MSRTC) बसों में 75 वर्ष से अधिक आयु के नागरिकों की यात्रा मुफ्त. 65 से 75 आयु के वरिष्ठ नागरिकों को किराए में रियायत. यह रियायत अब आधार से जुड़े एसटी स्मार्ट कार्ड (NCMC) पर मिलती है.'),
    docs: ['aadhaar', 'age', 'photo', 'mobile'], where: T('Register for the smart card at the ST depot or bus station, or with an authorised MSRTC agent. ST helpline 1800 22 1250', 'एसटी आगार किंवा बसस्थानकावर, अथवा एसटीच्या अधिकृत एजंटकडे स्मार्ट कार्डसाठी नोंदणी. एसटी हेल्पलाईन 1800 22 1250', 'एसटी डिपो या बस स्टेशन पर, अथवा MSRTC के अधिकृत एजेंट के पास स्मार्ट कार्ड हेतु पंजीकरण. एसटी हेल्पलाइन 1800 22 1250'), url: 'https://msrtc.maharashtra.gov.in/',
    keywords: [...SENIOR_WORDS, 'st bus', 'एसटी', 'st pravas', 'एसटी प्रवास', 'msrtc', 'एमएसआरटीसी', 'lalpari', 'लालपरी', 'amrut', 'अमृत', 'amrut jeshtha nagrik', 'अमृत ज्येष्ठ नागरिक', 'mofat pravas', 'मोफत प्रवास', 'free bus', 'मुफ्त बस', 'bus sawlat', 'सवलत', 'रियायत', 'half ticket', 'हाफ तिकीट', '75 varsh', '75 वर्ष', 'smart card', 'स्मार्ट कार्ड', 'ncmc', 'बस पास', 'एसटी पास', 'bus pass', 'तिकीट माफ', 'मोफत तिकीट', 'तिकीट सवलत', 'ticket mafi'] },
];
