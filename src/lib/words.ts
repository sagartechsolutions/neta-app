// Everyday words for the codes the app stores (statuses, priorities, kinds), in English, Marathi and Hindi.
// Used by the lists and record screens of the files feature (Issues, Records, Projects, module pages).
import { label } from './api';
import type { Lang } from '../../shared/library/types';

type W = Record<string, [string, string, string]>;

export const ISSUE_STATUS_W: W = {
  new: ['New', 'नवीन', 'नया'], in_progress: ['In progress', 'काम सुरू', 'प्रगति पर'], with_department: ['With department', 'विभागाकडे', 'विभाग के पास'],
  resolved: ['Resolved', 'सुटले', 'हल हुआ'], closed: ['Closed', 'बंद', 'बंद'], rejected: ['Rejected', 'नाकारले', 'अस्वीकृत'],
};
export const PRIORITY_W: W = { low: ['Low', 'कमी', 'कम'], normal: ['Normal', 'सामान्य', 'सामान्य'], high: ['High', 'जास्त', 'ज़्यादा'], urgent: ['Urgent', 'तातडीचे', 'तत्काल'] };
export const ISSUE_CAT_W: W = {
  water: ['Water', 'पाणी', 'पानी'], roads: ['Roads', 'रस्ते', 'सड़कें'], electricity: ['Electricity', 'वीज', 'बिजली'],
  drainage_sanitation: ['Drainage & sanitation', 'गटार व स्वच्छता', 'नाली व स्वच्छता'], health_medical_aid: ['Health / medical help', 'आरोग्य / वैद्यकीय मदत', 'स्वास्थ्य / चिकित्सा सहायता'],
  education_admission: ['Education / admission', 'शिक्षण / प्रवेश', 'शिक्षा / प्रवेश'], land_revenue: ['Land / revenue', 'जमीन / महसूल', 'भूमि / राजस्व'],
  police: ['Police', 'पोलीस', 'पुलिस'], certificates_documents: ['Certificates / documents', 'दाखले / कागदपत्रे', 'प्रमाणपत्र / दस्तावेज़'],
  pension_schemes: ['Pension / schemes', 'पेन्शन / योजना', 'पेंशन / योजनाएँ'], housing: ['Housing', 'घरकुल', 'आवास'], agriculture: ['Agriculture', 'शेती', 'खेती'],
  employment: ['Employment', 'रोजगार', 'रोज़गार'], personal_help: ['Personal help', 'वैयक्तिक मदत', 'व्यक्तिगत सहायता'], other: ['Other', 'इतर', 'अन्य'],
};
export const SOURCE_W: W = {
  walk_in: ['Came to the office', 'कार्यालयात आले', 'कार्यालय आए'], citizen_portal: ['Citizen link', 'नागरिक लिंक', 'नागरिक लिंक'], janata_darbar: ['Janata Darbar', 'जनता दरबार', 'जनता दरबार'],
  phone: ['Phone', 'फोन', 'फोन'], whatsapp: ['WhatsApp', 'WhatsApp', 'WhatsApp'], letter: ['Letter', 'पत्र', 'पत्र'], field_visit: ['Field visit', 'दौरा', 'दौरा'],
  social_media: ['Social media', 'सोशल मीडिया', 'सोशल मीडिया'], other: ['Other', 'इतर', 'अन्य'],
};
export const DOC_W: W = {
  inward: ['Inward', 'आवक', 'आवक'], outward: ['Outward', 'जावक', 'जावक'], internal: ['Internal', 'अंतर्गत', 'आंतरिक'],
  open: ['Open', 'प्रलंबित', 'लंबित'], pending_reply: ['Reply pending', 'उत्तर बाकी', 'जवाब बाकी'], replied: ['Replied', 'उत्तर दिले', 'जवाब दिया'],
  closed: ['Closed', 'बंद', 'बंद'], cancelled: ['Cancelled', 'रद्द', 'रद्द'],
};
export const LETTER_W: W = { draft: ['Draft', 'मसुदा', 'मसौदा'], final: ['Final', 'अंतिम', 'अंतिम'], sent: ['Sent', 'पाठवले', 'भेजा'], replied: ['Replied', 'उत्तर आले', 'जवाब आया'], cancelled: ['Cancelled', 'रद्द', 'रद्द'] };
export const RTI_W: W = {
  draft: ['Draft', 'मसुदा', 'मसौदा'], filed: ['Filed', 'दाखल', 'दायर'], transferred: ['Transferred', 'वर्ग केला', 'स्थानांतरित'], reply_received: ['Reply received', 'उत्तर मिळाले', 'जवाब मिला'],
  info_incomplete: ['Information incomplete', 'अपूर्ण माहिती', 'अधूरी जानकारी'], first_appeal: ['First appeal', 'प्रथम अपील', 'प्रथम अपील'],
  first_appeal_decided: ['First appeal decided', 'प्रथम अपील निकाली', 'प्रथम अपील निर्णीत'], second_appeal: ['Second appeal', 'द्वितीय अपील', 'द्वितीय अपील'], closed: ['Closed', 'बंद', 'बंद'],
};
export const VISIT_STATUS_W: W = { waiting: ['Waiting', 'प्रतीक्षेत', 'प्रतीक्षा में'], meeting: ['With leader', 'भेटीत', 'मुलाक़ात में'], done: ['Done', 'झाले', 'हो गया'], left: ['Left', 'निघून गेले', 'चले गए'] };
export const VISIT_CAT_W: W = {
  complaint: ['Complaint', 'तक्रार', 'शिकायत'], work_request: ['Work request', 'कामाची मागणी', 'काम की माँग'], recommendation_letter: ['Recommendation letter', 'शिफारस पत्र', 'सिफ़ारिश पत्र'],
  medical_help: ['Medical help', 'वैद्यकीय मदत', 'चिकित्सा सहायता'], invitation: ['Invitation', 'निमंत्रण', 'निमंत्रण'], meeting: ['Meeting', 'भेट / बैठक', 'मुलाक़ात / बैठक'],
  greeting: ['Greeting', 'शुभेच्छा', 'शुभकामना'], party_work: ['Party work', 'पक्षकार्य', 'पार्टी कार्य'], other: ['Other', 'इतर', 'अन्य'],
};
export const EVENT_W: W = {
  meeting: ['Meeting', 'बैठक', 'बैठक'], janata_darbar: ['Janata Darbar', 'जनता दरबार', 'जनता दरबार'], program: ['Programme', 'कार्यक्रम', 'कार्यक्रम'],
  inauguration: ['Inauguration', 'उद्घाटन / लोकार्पण', 'उद्घाटन / लोकार्पण'], wedding: ['Wedding', 'लग्न', 'विवाह'], funeral: ['Funeral', 'अंत्यविधी', 'अंतिम संस्कार'],
  festival: ['Festival', 'सण / उत्सव', 'त्योहार'], visit: ['Visit', 'दौरा / भेट', 'दौरा'], party: ['Party programme', 'पक्ष कार्यक्रम', 'पार्टी कार्यक्रम'], other: ['Other', 'इतर', 'अन्य'],
};
export const BOOK_W: W = {
  office: ['Office', 'कार्यालय', 'कार्यालय'], events: ['Events', 'कार्यक्रम', 'कार्यक्रम'], social: ['Social', 'सामाजिक', 'सामाजिक'], donations: ['Donations', 'देणगी', 'दान'],
  karyakarta: ['Karyakartas', 'कार्यकर्ते', 'कार्यकर्ता'], vehicles: ['Vehicles', 'वाहने', 'वाहन'], election: ['Election', 'निवडणूक', 'चुनाव'], personal: ['Personal', 'वैयक्तिक', 'व्यक्तिगत'], other: ['Other', 'इतर', 'अन्य'],
};
export const MODE_W: W = { cash: ['Cash', 'रोख', 'नकद'], bank: ['Bank', 'बँक', 'बैंक'] };
export const MONEY_DIR_W: W = { in: ['Money in', 'जमा', 'जमा'], out: ['Money out', 'खर्च', 'खर्च'] };
export const GENDER_W: W = { female: ['Female', 'स्त्री', 'महिला'], male: ['Male', 'पुरुष', 'पुरुष'], other: ['Other', 'इतर', 'अन्य'] };
export const DONE_W: W = { '0': ['Pending', 'बाकी', 'बाकी'], '1': ['Done', 'झाले', 'पूरा'] };

const idx = (L: Lang) => (L === 'mr' ? 1 : L === 'hi' ? 2 : 0);
/** The word for a stored code, e.g. word(ISSUE_STATUS_W, 'resolved', 'mr') → 'सुटले'. Unknown codes read as plain words. */
export const word = (w: W, v: unknown, L: Lang) => w[String(v ?? '')]?.[idx(L)] ?? label(v);
/** All words of a list, for select boxes and filters (RecordPage optionLabels / labels). */
export const wordsOf = (w: W, L: Lang, keys: string[] = Object.keys(w)) => Object.fromEntries(keys.map((k) => [k, word(w, k, L)]));
