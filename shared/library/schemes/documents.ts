// Citizen schemes: Ration and everyday documents. Each entry has a comment with the official source opened and the date it was checked.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

const RATION_WORDS = ['ration', 'रेशन', 'राशन', 'ration card', 'रेशन कार्ड', 'राशन कार्ड', 'shidhapatrika', 'शिधापत्रिका', 'dhanya', 'धान्य', 'anaj', 'अनाज', 'rashan', 'reshan', 'gahu', 'गहू', 'tandul', 'तांदूळ', 'gehu', 'गेहूं', 'chawal', 'चावल', 'supply office', 'पुरवठा', 'purvatha'];

export const DOCUMENTS: Scheme[] = [
  // Source: PIB year-end review of the Department of Food and Public Distribution, 31 Dec 2025 https://pib.gov.in/PressReleasePage.aspx?PRID=2210211
  // (free foodgrains to NFSA beneficiaries, AAY and PHH, extended for five years from 1 Jan 2024; about 80 crore people get it free). Cabinet decision 29 Nov 2023
  // https://pib.gov.in/PressReleasePage.aspx?PRID=1980689 (five years from 1 Jan 2024). Entitlement: DFPD notice on the draft NFS (Amendment) Bill 2026
  // https://dfpd.gov.in/WriteReadData/Notices/87b4c79f-0200-4a16-b6c4-1b841d8cb1bb_Inviting%20comments%20on%20NFS%20(Amendment)%20Bill,%202026.pdf
  // (present law: AAY 35 kg per household a month, priority households 5 kg per person; draft proposes AAY 7 kg per person with a 35 kg household cap,
  // so the text says "up to 35 kg"). Checked 2026-12-04.
  { id: 'pmgkay', cat: 'documents', scope: 'central', name: T('Free ration grain (PM Garib Kalyan Anna Yojana)', 'मोफत रेशन धान्य (प्रधानमंत्री गरीब कल्याण अन्न योजना)', 'मुफ्त राशन अनाज (प्रधानमंत्री गरीब कल्याण अन्न योजना)'),
    who: T('Families with an Antyodaya or priority household ration card under the National Food Security Act get their grain free at the ration shop. Priority household: 5 kg per person a month. Antyodaya: up to 35 kg per family a month. Free for 5 years from 1 January 2024.',
      'राष्ट्रीय अन्न सुरक्षा कायद्याखालील अंत्योदय किंवा प्राधान्य कुटुंब शिधापत्रिका असलेल्या कुटुंबांना रास्त भाव दुकानात धान्य मोफत. प्राधान्य कुटुंब: दरमहा प्रति व्यक्ती 5 किलो. अंत्योदय: दरमहा प्रति कुटुंब 35 किलोपर्यंत. 1 जानेवारी 2024 पासून 5 वर्षे मोफत.',
      'राष्ट्रीय खाद्य सुरक्षा कानून के तहत अंत्योदय या प्राथमिकता परिवार राशन कार्ड वाले परिवारों को राशन दुकान पर अनाज मुफ्त. प्राथमिकता परिवार: हर माह प्रति व्यक्ति 5 किलो. अंत्योदय: हर माह प्रति परिवार 35 किलो तक. 1 जनवरी 2024 से 5 वर्ष मुफ्त.'),
    docs: ['ration', 'aadhaar'], where: T('Your ration shop (fair price shop). Aadhaar of every member should be linked to the ration card. Complaints: Tahsil supply office', 'आपले रास्त भाव दुकान (रेशन दुकान). शिधापत्रिकेतील प्रत्येक सदस्याचे आधार जोडलेले असावे. तक्रार: तहसील पुरवठा शाखा', 'आपकी राशन दुकान (उचित मूल्य दुकान). राशन कार्ड के हर सदस्य का आधार जुड़ा हो. शिकायत: तहसील आपूर्ति शाखा'), url: 'https://pib.gov.in/PressReleasePage.aspx?PRID=2210211',
    keywords: ['pmgkay', 'garib kalyan', 'गरीब कल्याण', 'garib kalyan anna', 'mofat dhanya', 'मोफत धान्य', 'मोफत रेशन', 'free ration', 'मुफ्त राशन', 'muft rashan', 'free anaj', 'मुफ्त अनाज', 'antyodaya', 'अंत्योदय', 'pivla card', 'पिवळे कार्ड', 'priority household', 'प्राधान्य कुटुंब', 'केशरी कार्ड', 'nfsa', 'anna suraksha', 'अन्न सुरक्षा', '5 kilo', '35 kilo', 'ration', 'रेशन', 'राशन', 'dhanya', 'धान्य', 'anaj', 'अनाज', 'rashan', 'reshan', 'gahu', 'गहू', 'tandul', 'तांदूळ', 'gehu', 'गेहूं', 'chawal', 'चावल', 'supply office', 'पुरवठा', 'purvatha', 'रेशन धान्य', 'राशन अनाज'] },

  // Source: Food, Civil Supplies and Consumer Protection Department services page https://mahafood.gov.in/?p=291 ("Apply for New Ration Card" links to
  // rcms.mahafood.gov.in; page updated 08.12.2026). RCMS public portal https://rcms.mahafood.gov.in opened (know your ration card, entitlement, online grievance).
  // The CSR Journal 19 Nov 2026 (new card online on RCMS, papers: Aadhaar of all members, residence proof, photo, income certificate where needed, name-removal proof;
  // help at Maha e-Seva Kendra or rationing office; card only after checking). Card types and income limits are not stated on the pages opened, so left out. Checked 2026-12-04.
  { id: 'ration_card', cat: 'documents', scope: 'maharashtra', name: T('New ration card, adding or removing names', 'नवीन शिधापत्रिका, नाव वाढवणे किंवा कमी करणे', 'नया राशन कार्ड, नाम जोड़ना या हटाना'),
    who: T('Any family living in Maharashtra can apply for a new ration card, or to add a name (marriage, birth) or remove one. The type of card depends on family income and is decided after the office checks the papers and address. Applying alone does not give a card.',
      'महाराष्ट्रात राहणारे कोणतेही कुटुंब नवीन शिधापत्रिकेसाठी, किंवा नाव वाढवण्यासाठी (लग्न, जन्म) अथवा कमी करण्यासाठी अर्ज करू शकते. शिधापत्रिकेचा प्रकार कौटुंबिक उत्पन्नानुसार ठरतो. कागदपत्रे व पत्ता तपासल्यानंतरच कार्यालय निर्णय घेते. फक्त अर्ज केल्याने शिधापत्रिका मिळत नाही.',
      'महाराष्ट्र में रहने वाला कोई भी परिवार नए राशन कार्ड, या नाम जोड़ने (विवाह, जन्म) अथवा हटाने के लिए आवेदन कर सकता है. कार्ड का प्रकार पारिवारिक आय से तय होता है. दस्तावेज़ और पता जांचने के बाद ही कार्यालय निर्णय लेता है. केवल आवेदन से कार्ड नहीं मिलता.'),
    docs: ['aadhaar', 'address', 'photo', 'income', 'rc_removal'], where: T('Online on the RCMS portal of the Food and Civil Supplies Department, or with help at a Maha e-Seva / Aaple Sarkar centre or the Tahsil supply (rationing) office', 'अन्न व नागरी पुरवठा विभागाच्या आरसीएमएस पोर्टलवर ऑनलाईन, किंवा महा ई-सेवा / आपले सरकार केंद्र अथवा तहसील पुरवठा (शिधावाटप) कार्यालयाच्या मदतीने', 'खाद्य व नागरिक आपूर्ति विभाग के RCMS पोर्टल पर ऑनलाइन, या महा ई-सेवा / आपले सरकार केंद्र अथवा तहसील आपूर्ति (राशनिंग) कार्यालय की मदद से'), url: 'https://mahafood.gov.in/?p=291',
    keywords: [...RATION_WORDS, 'navin ration card', 'नवीन रेशन कार्ड', 'नया राशन कार्ड', 'naya ration card', 'new ration card', 'naav vadhavne', 'नाव वाढवणे', 'नाव कमी करणे', 'name add ration', 'नाम जोड़ना', 'rcms', 'mahafood', 'महाफूड', 'shidhapatrika arj', 'ration card online', 'duplicate ration card', 'दुय्यम शिधापत्रिका', 'ration card transfer', 'रेशन कार्ड काढायचे', 'रेशन कार्ड काढणे', 'ration card kadhayche', 'राशन कार्ड बनाना', 'rashan card banvana', 'नवे रेशन कार्ड'] },
];
