// Built-in letter formats in Marathi, Hindi and English. No AI is needed to use them:
// fill the fields, every part of the letter stays editable, and the text can be changed freely.
// Placeholders: {{field}} from the template's fields, plus {{leader_name}}, {{designation}},
// {{constituency}}, {{office_name}}, {{date}} and {{phone}} from the office.
import type { Lang } from '../lib/format';

export type L3 = Record<Lang, string>;
export type TplField = { key: string; type?: 'text' | 'textarea' | 'date' | 'number' | 'time'; wide?: boolean };
export type TplKind = 'letter' | 'certificate' | 'notice' | 'press';
export type Template = {
  id: string;
  cat: Category;
  kind?: TplKind;
  title: L3;
  hint?: L3;
  fields: TplField[];
  to?: L3;
  subject: L3;
  heading?: L3;
  salutation?: L3;
  closing?: L3;
  body: L3;
};

export type Category = 'request' | 'followup' | 'project' | 'rti' | 'recommend' | 'certificate' | 'social' | 'notice' | 'party' | 'general';
export const CATEGORIES: { k: Category; t: L3 }[] = [
  { k: 'request', t: { en: 'Requests to departments', mr: 'विभागांना विनंती', hi: 'विभागों को अनुरोध' } },
  { k: 'followup', t: { en: 'Follow-up letters', mr: 'पाठपुरावा पत्रे', hi: 'फॉलो-अप पत्र' } },
  { k: 'project', t: { en: 'Projects & works', mr: 'प्रकल्प व विकासकामे', hi: 'परियोजना व विकास कार्य' } },
  { k: 'rti', t: { en: 'RTI', mr: 'माहितीचा अधिकार', hi: 'सूचना का अधिकार' } },
  { k: 'recommend', t: { en: 'Recommendations', mr: 'शिफारस पत्रे', hi: 'अनुशंसा पत्र' } },
  { k: 'certificate', t: { en: 'Certificates', mr: 'दाखले / प्रमाणपत्रे', hi: 'प्रमाण पत्र' } },
  { k: 'social', t: { en: 'Invitations & greetings', mr: 'निमंत्रण व शुभेच्छा', hi: 'निमंत्रण व शुभकामनाएँ' } },
  { k: 'notice', t: { en: 'Notices & press', mr: 'सूचना व प्रसिद्धी', hi: 'सूचना व प्रेस' } },
  { k: 'party', t: { en: 'Party & organisation', mr: 'पक्ष व संघटना', hi: 'पार्टी व संगठन' } },
  { k: 'general', t: { en: 'General', mr: 'सर्वसाधारण', hi: 'सामान्य' } },
];

// Fixed parts of a letter, by language.
export const PARTS: Record<Lang, { ref: string; date: string; to: string; subject: string; reference: string; salutation: string; closing: string; cc: string; place: string; enclosures: string }> = {
  mr: { ref: 'जा.क्र.', date: 'दिनांक', to: 'प्रति,', subject: 'विषय', reference: 'संदर्भ', salutation: 'महोदय,', closing: 'आपला विश्वासू,', cc: 'प्रत माहितीसाठी', place: 'स्थळ', enclosures: 'सोबत' },
  hi: { ref: 'पत्रांक', date: 'दिनांक', to: 'प्रति,', subject: 'विषय', reference: 'संदर्भ', salutation: 'महोदय,', closing: 'भवदीय,', cc: 'प्रतिलिपि सूचनार्थ', place: 'स्थान', enclosures: 'संलग्न' },
  en: { ref: 'Ref. No.', date: 'Date', to: 'To,', subject: 'Subject', reference: 'Reference', salutation: 'Sir/Madam,', closing: 'Yours faithfully,', cc: 'Copy for information to', place: 'Place', enclosures: 'Enclosures' },
};

// Field labels shared by all templates.
export const FIELD_LABELS: Record<string, L3> = {
  citizen_name: { en: 'Citizen name', mr: 'नागरिकाचे नाव', hi: 'नागरिक का नाम' },
  citizen_address: { en: 'Citizen address', mr: 'नागरिकाचा पत्ता', hi: 'नागरिक का पता' },
  work_detail: { en: 'Work / request in detail', mr: 'कामाचा / मागणीचा तपशील', hi: 'काम / मांग का विवरण' },
  complaint: { en: 'Complaint in detail', mr: 'तक्रारीचा तपशील', hi: 'शिकायत का विवरण' },
  issue_ref: { en: 'Office ref. no.', mr: 'कार्यालयीन संदर्भ क्र.', hi: 'कार्यालय संदर्भ क्र.' },
  work_name: { en: 'Name of the work', mr: 'कामाचे नाव', hi: 'कार्य का नाम' },
  location: { en: 'Place / location', mr: 'ठिकाण', hi: 'स्थान' },
  estimated_cost: { en: 'Estimated cost (₹)', mr: 'अंदाजे खर्च (₹)', hi: 'अनुमानित लागत (₹)' },
  scheme: { en: 'Scheme / fund head', mr: 'योजना / लेखाशीर्ष', hi: 'योजना / मद' },
  justification: { en: 'Why it is needed', mr: 'कामाची आवश्यकता', hi: 'कार्य की आवश्यकता' },
  road_name: { en: 'Road (from – to)', mr: 'रस्ता (कोठून – कोठे)', hi: 'सड़क (कहाँ से – कहाँ तक)' },
  length: { en: 'Length', mr: 'लांबी', hi: 'लंबाई' },
  problem: { en: 'Problem in detail', mr: 'समस्येचा तपशील', hi: 'समस्या का विवरण' },
  area: { en: 'Area / village / ward', mr: 'परिसर / गाव / प्रभाग', hi: 'क्षेत्र / गाँव / वार्ड' },
  households: { en: 'Families affected', mr: 'बाधित कुटुंबे', hi: 'प्रभावित परिवार' },
  earlier_ref: { en: 'Earlier letter no.', mr: 'पूर्वीच्या पत्राचा क्र.', hi: 'पिछले पत्र का क्र.' },
  earlier_date: { en: 'Earlier letter date', mr: 'पूर्वीच्या पत्राचा दिनांक', hi: 'पिछले पत्र की तारीख' },
  earlier_subject: { en: 'Earlier letter subject', mr: 'पूर्वीच्या पत्राचा विषय', hi: 'पिछले पत्र का विषय' },
  reply_days: { en: 'Reply within (days)', mr: 'उत्तरासाठी मुदत (दिवस)', hi: 'उत्तर की अवधि (दिन)' },
  earlier_to: { en: 'Office written to earlier', mr: 'पूर्वी पत्र दिलेले कार्यालय', hi: 'पहले जिस कार्यालय को लिखा' },
  patient_name: { en: 'Patient name', mr: 'रुग्णाचे नाव', hi: 'रोगी का नाम' },
  patient_address: { en: 'Patient address', mr: 'रुग्णाचा पत्ता', hi: 'रोगी का पता' },
  illness: { en: 'Illness', mr: 'आजार', hi: 'बीमारी' },
  hospital: { en: 'Hospital', mr: 'रुग्णालय', hi: 'अस्पताल' },
  student_name: { en: 'Student name', mr: 'विद्यार्थ्याचे नाव', hi: 'छात्र का नाम' },
  parent_name: { en: 'Parent name', mr: 'पालकाचे नाव', hi: 'अभिभावक का नाम' },
  course: { en: 'Course / class', mr: 'अभ्यासक्रम / इयत्ता', hi: 'पाठ्यक्रम / कक्षा' },
  institution: { en: 'School / college', mr: 'शाळा / महाविद्यालय', hi: 'विद्यालय / महाविद्यालय' },
  incident: { en: 'What happened', mr: 'घटनेचा तपशील', hi: 'घटना का विवरण' },
  beneficiary_name: { en: 'Beneficiary name', mr: 'लाभार्थ्याचे नाव', hi: 'लाभार्थी का नाम' },
  beneficiary_address: { en: 'Beneficiary address', mr: 'लाभार्थ्याचा पत्ता', hi: 'लाभार्थी का पता' },
  scheme_name: { en: 'Scheme name', mr: 'योजनेचे नाव', hi: 'योजना का नाम' },
  application_no: { en: 'Application no.', mr: 'अर्ज क्र.', hi: 'आवेदन क्र.' },
  villages: { en: 'Villages', mr: 'गावे', hi: 'गाँव' },
  cause: { en: 'Cause (e.g. heavy rain)', mr: 'कारण (उदा. अतिवृष्टी)', hi: 'कारण (जैसे अतिवृष्टि)' },
  crops: { en: 'Crops', mr: 'पिके', hi: 'फसलें' },
  crop_area: { en: 'Area affected', mr: 'बाधित क्षेत्र', hi: 'प्रभावित क्षेत्र' },
  purpose: { en: 'Purpose', mr: 'उद्देश', hi: 'उद्देश्य' },
  preferred_dates: { en: 'Preferred dates', mr: 'सोयीच्या तारखा', hi: 'सुविधाजनक तारीखें' },
  delegation: { en: 'Who will come along', mr: 'सोबत येणारे', hi: 'साथ आने वाले' },
  person_name: { en: 'Full name', mr: 'पूर्ण नाव', hi: 'पूरा नाम' },
  relation_name: { en: 'Son/daughter/wife of', mr: 'यांचे पुत्र / कन्या / पत्नी', hi: 'पुत्र / पुत्री / पत्नी' },
  address: { en: 'Address', mr: 'पत्ता', hi: 'पता' },
  since_years: { en: 'Living here since (years)', mr: 'किती वर्षांपासून राहतात', hi: 'कितने वर्षों से रहते हैं' },
  known_years: { en: 'Known for (years)', mr: 'किती वर्षांपासून ओळख', hi: 'कितने वर्षों से परिचय' },
  applicant_name: { en: 'Applicant name', mr: 'अर्जदाराचे नाव', hi: 'आवेदक का नाम' },
  purpose_detail: { en: 'For what work', mr: 'कोणत्या कामासाठी', hi: 'किस कार्य हेतु' },
  event_name: { en: 'Programme', mr: 'कार्यक्रम', hi: 'कार्यक्रम' },
  event_date: { en: 'Programme date', mr: 'कार्यक्रमाचा दिनांक', hi: 'कार्यक्रम की तारीख' },
  event_time: { en: 'Time', mr: 'वेळ', hi: 'समय' },
  venue: { en: 'Venue', mr: 'स्थळ', hi: 'स्थान' },
  chief_guest: { en: 'Chief guest', mr: 'प्रमुख पाहुणे', hi: 'मुख्य अतिथि' },
  occasion: { en: 'Occasion', mr: 'प्रसंग', hi: 'अवसर' },
  detail: { en: 'Details', mr: 'तपशील', hi: 'विवरण' },
  achievement: { en: 'Achievement', mr: 'यश / कामगिरी', hi: 'उपलब्धि' },
  deceased_name: { en: 'Name of the departed', mr: 'दिवंगत व्यक्तीचे नाव', hi: 'दिवंगत का नाम' },
  meeting_name: { en: 'Meeting', mr: 'सभा / बैठक', hi: 'सभा / बैठक' },
  meeting_date: { en: 'Meeting date', mr: 'सभेचा दिनांक', hi: 'बैठक की तारीख' },
  meeting_time: { en: 'Time', mr: 'वेळ', hi: 'समय' },
  agenda: { en: 'Agenda (one per line)', mr: 'सभेपुढील विषय (प्रत्येक ओळीत एक)', hi: 'कार्यसूची (हर पंक्ति में एक)' },
  headline: { en: 'Headline', mr: 'मथळा', hi: 'शीर्षक' },
  place: { en: 'Place', mr: 'ठिकाण', hi: 'स्थान' },
  details: { en: 'News in detail', mr: 'बातमीचा तपशील', hi: 'समाचार का विवरण' },
  quote: { en: "Leader's words", mr: 'नेत्यांचे वक्तव्य', hi: 'नेता का वक्तव्य' },
  position: { en: 'Post', mr: 'पद', hi: 'पद' },
  organisation: { en: 'Organisation', mr: 'संघटना / पक्ष', hi: 'संगठन / पार्टी' },
  content: { en: 'Letter text', mr: 'पत्राचा मजकूर', hi: 'पत्र का पाठ' },
  their_ref: { en: 'Their letter no.', mr: 'त्यांच्या पत्राचा क्र.', hi: 'उनके पत्र का क्र.' },
  their_date: { en: 'Their letter date', mr: 'त्यांच्या पत्राचा दिनांक', hi: 'उनके पत्र की तारीख' },
  their_subject: { en: 'Their subject', mr: 'त्यांच्या पत्राचा विषय', hi: 'उनके पत्र का विषय' },
  reply: { en: 'Our reply', mr: 'आमचे उत्तर', hi: 'हमारा उत्तर' },
  financial_year: { en: 'Financial year', mr: 'आर्थिक वर्ष', hi: 'वित्तीय वर्ष' },
  sanction_no: { en: 'Sanction order no.', mr: 'मान्यता आदेश क्र.', hi: 'स्वीकृति आदेश क्र.' },
  sanction_date: { en: 'Sanction date', mr: 'मान्यता दिनांक', hi: 'स्वीकृति तारीख' },
  sanctioned_amount: { en: 'Sanctioned amount (₹)', mr: 'मंजूर रक्कम (₹)', hi: 'स्वीकृत राशि (₹)' },
  work_order_no: { en: 'Work order no.', mr: 'कार्यारंभ आदेश क्र.', hi: 'कार्यादेश क्र.' },
  work_order_date: { en: 'Work order date', mr: 'कार्यारंभ आदेश दिनांक', hi: 'कार्यादेश तारीख' },
  contractor: { en: 'Contractor', mr: 'ठेकेदार', hi: 'ठेकेदार' },
  action_detail: { en: 'Action taken', mr: 'केलेली कार्यवाही', hi: 'की गई कार्यवाही' },
  public_authority: { en: 'Office (public authority) and address', mr: 'कार्यालय (सार्वजनिक प्राधिकरण) व पत्ता', hi: 'कार्यालय (लोक प्राधिकरण) व पता' },
  applicant_address: { en: 'Applicant address', mr: 'अर्जदाराचा पत्ता', hi: 'आवेदक का पता' },
  rti_subject: { en: 'Subject of the information', mr: 'माहितीचा विषय', hi: 'सूचना का विषय' },
  period: { en: 'Period of the information', mr: 'माहितीचा कालावधी', hi: 'सूचना की अवधि' },
  information_sought: { en: 'Information required (point by point)', mr: 'आवश्यक माहिती (मुद्देनिहाय)', hi: 'वांछित सूचना (बिंदुवार)' },
  fee_detail: { en: 'Fee paid (amount and how)', mr: 'भरलेले शुल्क (रक्कम व पद्धत)', hi: 'जमा शुल्क (राशि व माध्यम)' },
  rti_date: { en: 'RTI application date', mr: 'माहिती अर्जाचा दिनांक', hi: 'आवेदन की तारीख' },
  pio_reply: { en: 'PIO reply (date, or "no reply")', mr: 'जन माहिती अधिकाऱ्याचे उत्तर (दिनांक किंवा "उत्तर नाही")', hi: 'लोक सूचना अधिकारी का उत्तर (तारीख या "उत्तर नहीं")' },
  appeal_grounds: { en: 'Grounds of appeal', mr: 'अपिलाची कारणे', hi: 'अपील के आधार' },
  first_appeal_date: { en: 'First appeal date', mr: 'प्रथम अपिलाचा दिनांक', hi: 'प्रथम अपील की तारीख' },
  faa_order: { en: 'First appeal order (date, or "no order")', mr: 'प्रथम अपील आदेश (दिनांक किंवा "आदेश नाही")', hi: 'प्रथम अपील आदेश (तारीख या "आदेश नहीं")' },
};

const T = (en: string, mr: string, hi: string): L3 => ({ en, mr, hi });

export const TEMPLATES: Template[] = [
  {
    id: 'recommend_work', cat: 'recommend',
    title: T('Recommendation for a citizen\'s work', 'नागरिकाच्या कामासाठी शिफारस पत्र', 'नागरिक के कार्य हेतु अनुशंसा पत्र'),
    fields: [{ key: 'citizen_name' }, { key: 'citizen_address' }, { key: 'work_detail', type: 'textarea', wide: true }],
    subject: T("Recommendation for the work of {{citizen_name}}", 'श्री/श्रीमती {{citizen_name}} यांच्या कामाबाबत शिफारस', 'श्री/श्रीमती {{citizen_name}} के कार्य के संबंध में अनुशंसा'),
    body: T(
      'I write to recommend the request of {{citizen_name}}, resident of {{citizen_address}}, who lives in my constituency and has approached this office regarding the following:\n\n{{work_detail}}\n\nI request you to examine the matter as per rules and take up the work on priority. Kindly inform this office of the action taken.',
      'उपरोक्त विषयान्वये आपणास विनंती करण्यात येते की, {{citizen_name}}, रा. {{citizen_address}} हे माझ्या मतदारसंघातील रहिवासी असून त्यांनी खालील कामाबाबत या कार्यालयाकडे निवेदन दिले आहे.\n\n{{work_detail}}\n\nसदर प्रकरणाची नियमानुसार तपासणी करून त्यांचे काम प्राधान्याने मार्गी लावावे, ही विनंती. केलेल्या कार्यवाहीबाबत या कार्यालयास अवगत करावे.',
      'उपरोक्त विषय के संदर्भ में निवेदन है कि {{citizen_name}}, निवासी {{citizen_address}}, मेरे निर्वाचन क्षेत्र के निवासी हैं और उन्होंने निम्नलिखित कार्य के संबंध में इस कार्यालय में आवेदन दिया है।\n\n{{work_detail}}\n\nकृपया प्रकरण की नियमानुसार जाँच कर उनका कार्य प्राथमिकता से पूर्ण कराएँ तथा की गई कार्यवाही से इस कार्यालय को अवगत कराएँ।',
    ),
  },
  {
    id: 'forward_complaint', cat: 'request',
    title: T('Forward a citizen\'s complaint', 'नागरिकाची तक्रार अग्रेषित करणे', 'नागरिक की शिकायत अग्रेषित करना'),
    fields: [{ key: 'citizen_name' }, { key: 'citizen_address' }, { key: 'issue_ref' }, { key: 'complaint', type: 'textarea', wide: true }],
    subject: T('Complaint of {{citizen_name}} forwarded for necessary action', '{{citizen_name}} यांची तक्रार आवश्यक कार्यवाहीसाठी अग्रेषित करणेबाबत', '{{citizen_name}} की शिकायत आवश्यक कार्यवाही हेतु अग्रेषित करने बाबत'),
    body: T(
      '{{citizen_name}}, resident of {{citizen_address}}, has submitted the following complaint to this office (office ref. {{issue_ref}}):\n\n{{complaint}}\n\nThe complaint is forwarded to you for necessary action. Kindly look into the matter, take appropriate action, and inform the complainant and this office.',
      '{{citizen_name}}, रा. {{citizen_address}} यांनी खालीलप्रमाणे तक्रार / निवेदन या कार्यालयाकडे सादर केले आहे (कार्यालयीन संदर्भ क्र. {{issue_ref}}):\n\n{{complaint}}\n\nसदर तक्रार पुढील आवश्यक कार्यवाहीसाठी आपल्याकडे अग्रेषित करण्यात येत आहे. कृपया प्रकरणाची चौकशी करून योग्य ती कार्यवाही करावी व त्याबाबत तक्रारदार व या कार्यालयास कळवावे.',
      '{{citizen_name}}, निवासी {{citizen_address}} ने निम्नलिखित शिकायत / आवेदन इस कार्यालय में प्रस्तुत किया है (कार्यालय संदर्भ क्र. {{issue_ref}}):\n\n{{complaint}}\n\nउक्त शिकायत आवश्यक कार्यवाही हेतु आपको अग्रेषित की जा रही है। कृपया प्रकरण की जाँच कर उचित कार्यवाही करें तथा शिकायतकर्ता एवं इस कार्यालय को सूचित करें।',
    ),
  },
  {
    id: 'fund_demand', cat: 'request',
    title: T('Fund demand for a development work', 'विकासकामासाठी निधी मागणी', 'विकास कार्य हेतु निधि की मांग'),
    fields: [{ key: 'work_name', wide: true }, { key: 'location' }, { key: 'estimated_cost', type: 'number' }, { key: 'scheme' }, { key: 'justification', type: 'textarea', wide: true }],
    subject: T('Request for sanction of funds for "{{work_name}}"', '"{{work_name}}" या कामासाठी निधी मंजूर करणेबाबत', '"{{work_name}}" कार्य हेतु निधि स्वीकृत करने बाबत'),
    body: T(
      'As demanded by the people of {{location}}, the work "{{work_name}}" is urgently needed. {{justification}}\n\nThe estimated cost of the work is about ₹ {{estimated_cost}}. I request you to sanction this work under {{scheme}} and make funds available at the earliest.',
      '{{location}} येथील नागरिकांच्या मागणीनुसार "{{work_name}}" हे काम अत्यंत आवश्यक आहे. {{justification}}\n\nसदर कामासाठी अंदाजे ₹ {{estimated_cost}} इतका खर्च अपेक्षित आहे. तरी हे काम {{scheme}} अंतर्गत मंजूर करून आवश्यक निधी लवकरात लवकर उपलब्ध करून द्यावा, ही विनंती.',
      '{{location}} के नागरिकों की मांग के अनुसार "{{work_name}}" कार्य अत्यंत आवश्यक है। {{justification}}\n\nइस कार्य पर अनुमानित ₹ {{estimated_cost}} व्यय होगा। अतः निवेदन है कि यह कार्य {{scheme}} के अंतर्गत स्वीकृत कर शीघ्र निधि उपलब्ध कराएँ।',
    ),
  },
  {
    id: 'road_repair', cat: 'request',
    title: T('Road repair', 'रस्ता दुरुस्ती', 'सड़क मरम्मत'),
    fields: [{ key: 'road_name', wide: true }, { key: 'length' }, { key: 'problem', type: 'textarea', wide: true }],
    to: T('The Executive Engineer,\nPublic Works Department,\n', 'मा. कार्यकारी अभियंता,\nसार्वजनिक बांधकाम विभाग,\n', 'मा. कार्यपालक अभियंता,\nलोक निर्माण विभाग,\n'),
    subject: T('Urgent repair of the road {{road_name}}', '{{road_name}} रस्त्याची तातडीने दुरुस्ती करणेबाबत', '{{road_name}} सड़क की तत्काल मरम्मत बाबत'),
    body: T(
      'The road {{road_name}} (about {{length}}) is in very poor condition. {{problem}}\n\nThis is causing great hardship to citizens, students, patients and drivers, and the risk of accidents has increased. I request you to inspect the road urgently and start the repair work.',
      '{{road_name}} हा रस्ता (अंदाजे लांबी {{length}}) सध्या अत्यंत खराब स्थितीत आहे. {{problem}}\n\nयामुळे नागरिक, विद्यार्थी, रुग्ण व वाहनचालकांची मोठी गैरसोय होत असून अपघातांचा धोका वाढला आहे. तरी सदर रस्त्याची तातडीने पाहणी करून दुरुस्तीचे काम सुरू करावे, ही विनंती.',
      '{{road_name}} सड़क (लगभग {{length}}) अत्यंत जर्जर अवस्था में है। {{problem}}\n\nइससे नागरिकों, छात्रों, मरीजों एवं वाहन चालकों को भारी असुविधा हो रही है तथा दुर्घटनाओं का खतरा बढ़ गया है। अतः निवेदन है कि सड़क का तत्काल निरीक्षण कर मरम्मत कार्य प्रारंभ कराएँ।',
    ),
  },
  {
    id: 'water_supply', cat: 'request',
    title: T('Water supply problem', 'पाणीपुरवठा समस्या', 'पेयजल आपूर्ति समस्या'),
    fields: [{ key: 'area' }, { key: 'households', type: 'number' }, { key: 'problem', type: 'textarea', wide: true }],
    to: T('The Executive Engineer,\nWater Supply Department,\n', 'मा. कार्यकारी अभियंता,\nपाणीपुरवठा विभाग,\n', 'मा. कार्यपालक अभियंता,\nजल आपूर्ति विभाग,\n'),
    subject: T('Regular drinking water supply to {{area}}', '{{area}} येथे नियमित पाणीपुरवठा करणेबाबत', '{{area}} में नियमित पेयजल आपूर्ति बाबत'),
    body: T(
      'For the past several days the water supply in {{area}} has not been regular. {{problem}}\n\nAbout {{households}} families are facing an acute shortage of drinking water. I request you to inspect the situation urgently, restore regular supply, and arrange temporary supply by tanker if needed.',
      '{{area}} परिसरात गेल्या काही दिवसांपासून पाणीपुरवठा सुरळीत होत नाही. {{problem}}\n\nयामुळे सुमारे {{households}} कुटुंबांना पिण्याच्या पाण्याची तीव्र टंचाई भासत आहे. तरी याबाबत तातडीने पाहणी करून पाणीपुरवठा नियमित करावा व आवश्यकता असल्यास टँकरद्वारे तात्पुरता पाणीपुरवठा करावा, ही विनंती.',
      '{{area}} में पिछले कई दिनों से जल आपूर्ति नियमित नहीं हो रही है। {{problem}}\n\nइससे लगभग {{households}} परिवारों को पेयजल की गंभीर कमी का सामना करना पड़ रहा है। अतः निवेदन है कि तत्काल निरीक्षण कर जल आपूर्ति नियमित कराएँ तथा आवश्यकता होने पर टैंकर द्वारा अस्थायी आपूर्ति की व्यवस्था करें।',
    ),
  },
  {
    id: 'electricity', cat: 'request',
    title: T('Electricity problem', 'वीज समस्या', 'बिजली समस्या'),
    fields: [{ key: 'area' }, { key: 'problem', type: 'textarea', wide: true }],
    to: T('The Executive Engineer,\nElectricity Distribution Company,\n', 'मा. कार्यकारी अभियंता,\nमहाराष्ट्र राज्य विद्युत वितरण कंपनी मर्यादित,\n', 'मा. कार्यपालक अभियंता,\nविद्युत वितरण कंपनी,\n'),
    subject: T('Electricity problem in {{area}}', '{{area}} येथील वीज समस्येबाबत', '{{area}} की बिजली समस्या बाबत'),
    body: T(
      'Citizens of {{area}} are facing serious difficulty because of electricity problems. {{problem}}\n\nConsidering the losses to farmers, students, small businesses and households, I request you to direct the concerned staff to resolve the problem without delay.',
      '{{area}} परिसरात विजेच्या समस्येमुळे नागरिकांना मोठा त्रास होत आहे. {{problem}}\n\nशेतकरी, विद्यार्थी, लघुउद्योजक व नागरिकांचे होणारे नुकसान लक्षात घेता, संबंधित यंत्रणेला तातडीने आदेश देऊन ही समस्या दूर करावी, ही विनंती.',
      '{{area}} में बिजली की समस्या के कारण नागरिकों को भारी परेशानी हो रही है। {{problem}}\n\nकिसानों, छात्रों, लघु उद्यमियों एवं नागरिकों को हो रहे नुकसान को देखते हुए निवेदन है कि संबंधित कर्मचारियों को निर्देश देकर समस्या का तत्काल समाधान कराएँ।',
    ),
  },
  {
    id: 'crop_damage', cat: 'request',
    title: T('Crop damage panchnama', 'पीक नुकसान पंचनामा', 'फसल नुकसान पंचनामा'),
    fields: [{ key: 'villages', wide: true }, { key: 'cause' }, { key: 'crops' }, { key: 'crop_area' }],
    to: T('The Tahsildar,\nTahsil Office,\n', 'मा. तहसीलदार,\nतहसील कार्यालय,\n', 'मा. तहसीलदार,\nतहसील कार्यालय,\n'),
    subject: T('Panchnama of crop damage and compensation to farmers', 'पीक नुकसानीचे पंचनामे करून शेतकऱ्यांना नुकसानभरपाई देणेबाबत', 'फसल नुकसान का पंचनामा कर किसानों को मुआवज़ा देने बाबत'),
    body: T(
      'Due to {{cause}}, {{crops}} crops in the villages of {{villages}} have been badly damaged. As per preliminary information, about {{crop_area}} is affected.\n\nI request you to direct the Talathi, Agriculture Assistant and Gram Sevak to carry out panchnamas of the affected area immediately, and to ensure compensation to the farmers as per government rules.',
      '{{cause}} मुळे {{villages}} या गावांमधील {{crops}} पिकांचे मोठ्या प्रमाणावर नुकसान झाले आहे. प्राथमिक माहितीनुसार सुमारे {{crop_area}} क्षेत्र बाधित झाले आहे.\n\nतरी संबंधित तलाठी, कृषी सहायक व ग्रामसेवक यांना तात्काळ आदेश देऊन बाधित क्षेत्राचे पंचनामे करावेत व शेतकऱ्यांना शासन नियमानुसार नुकसानभरपाई मिळवून द्यावी, ही विनंती.',
      '{{cause}} के कारण {{villages}} गाँवों में {{crops}} फसलों को भारी नुकसान हुआ है। प्रारंभिक जानकारी के अनुसार लगभग {{crop_area}} क्षेत्र प्रभावित हुआ है।\n\nअतः निवेदन है कि पटवारी, कृषि सहायक एवं ग्राम सेवक को तत्काल निर्देश देकर प्रभावित क्षेत्र का पंचनामा कराएँ तथा किसानों को शासन नियमानुसार मुआवज़ा दिलाएँ।',
    ),
  },
  {
    id: 'reminder', cat: 'followup',
    title: T('Reminder letter', 'स्मरणपत्र', 'स्मरण पत्र'),
    fields: [{ key: 'earlier_ref' }, { key: 'earlier_date', type: 'date' }, { key: 'earlier_subject', wide: true }],
    subject: T('Reminder: {{earlier_subject}}', 'स्मरणपत्र: {{earlier_subject}}', 'स्मरण पत्र: {{earlier_subject}}'),
    body: T(
      'By this office\'s letter no. {{earlier_ref}} dated {{earlier_date}}, you were requested regarding "{{earlier_subject}}". However, this office has not yet been informed of any action taken.\n\nAs the matter concerns citizens directly, I request you to take action urgently and send this office a report of the action taken.',
      'या कार्यालयाचे पत्र क्र. {{earlier_ref}}, दिनांक {{earlier_date}} अन्वये "{{earlier_subject}}" याबाबत आपणास विनंती करण्यात आली होती. तथापि, अद्यापपर्यंत याबाबत कोणतीही कार्यवाही झाल्याचे या कार्यालयास कळविण्यात आलेले नाही.\n\nसदर प्रकरण नागरिकांच्या दृष्टीने महत्त्वाचे असल्याने त्यावर तातडीने कार्यवाही करून केलेल्या कार्यवाहीचा अहवाल या कार्यालयास सादर करावा, ही विनंती.',
      'इस कार्यालय के पत्र क्र. {{earlier_ref}}, दिनांक {{earlier_date}} द्वारा "{{earlier_subject}}" के संबंध में आपसे निवेदन किया गया था। किंतु अब तक इस कार्यालय को किसी कार्यवाही की सूचना प्राप्त नहीं हुई है।\n\nप्रकरण नागरिकों से सीधे जुड़ा होने के कारण निवेदन है कि इस पर तत्काल कार्यवाही कर की गई कार्यवाही का प्रतिवेदन इस कार्यालय को भेजें।',
    ),
  },
  // Follow-up sequence (Round 5): second and final reminder and escalation. Their bodies say "the letters referred to above",
  // so the numbers and dates live only in the reference lines.
  {
    id: 'reminder_2', cat: 'followup',
    title: T('Second reminder', 'द्वितीय स्मरणपत्र', 'द्वितीय स्मरण पत्र'),
    fields: [{ key: 'earlier_subject', wide: true }],
    subject: T('Second reminder: {{earlier_subject}}', 'द्वितीय स्मरणपत्र: {{earlier_subject}}', 'द्वितीय स्मरण पत्र: {{earlier_subject}}'),
    body: T(
      'By the letters referred to above, you were requested regarding "{{earlier_subject}}" and reminded once. However, this office has still not been informed of any action taken.\n\nI request you once again to take action without further delay and send this office a report of the action taken at the earliest.',
      'उपरोक्त संदर्भीय पत्रान्वये "{{earlier_subject}}" याबाबत आपणास विनंती करण्यात आली होती व त्यानंतर स्मरणपत्रही देण्यात आले होते. तथापि, अद्यापपर्यंत याबाबत कोणतीही कार्यवाही झाल्याचे या कार्यालयास कळविण्यात आलेले नाही.\n\nसदर प्रकरणी आणखी विलंब न करता तातडीने कार्यवाही करून केलेल्या कार्यवाहीचा अहवाल या कार्यालयास लवकरात लवकर सादर करावा, ही पुन्हा विनंती.',
      'उपरोक्त संदर्भित पत्रों द्वारा "{{earlier_subject}}" के संबंध में आपसे निवेदन किया गया था तथा उसके बाद स्मरण पत्र भी भेजा गया था। किंतु अब तक इस कार्यालय को किसी कार्यवाही की सूचना प्राप्त नहीं हुई है।\n\nपुनः निवेदन है कि इस प्रकरण में बिना और विलंब के तत्काल कार्यवाही कर की गई कार्यवाही का प्रतिवेदन इस कार्यालय को शीघ्र भेजें।',
    ),
  },
  {
    id: 'reminder_final', cat: 'followup',
    title: T('Final reminder', 'अंतिम स्मरणपत्र', 'अंतिम स्मरण पत्र'),
    fields: [{ key: 'earlier_subject', wide: true }, { key: 'reply_days', type: 'number' }],
    subject: T('Final reminder: {{earlier_subject}}', 'अंतिम स्मरणपत्र: {{earlier_subject}}', 'अंतिम स्मरण पत्र: {{earlier_subject}}'),
    body: T(
      'By the letters referred to above, this office has repeatedly requested you regarding "{{earlier_subject}}". It is regretted that no action has been taken so far and no reply has been received.\n\nThis is the final reminder. If action is not taken and this office is not informed within {{reply_days}} days of receiving this letter, the matter will be taken up with the senior authorities, and the responsibility for the delay will rest with your office.',
      'उपरोक्त संदर्भीय पत्रान्वये "{{earlier_subject}}" याबाबत या कार्यालयाकडून आपणास वारंवार विनंती करण्यात आली आहे. तथापि, अद्यापपर्यंत कोणतीही कार्यवाही झालेली नाही अथवा उत्तरही प्राप्त झालेले नाही, ही खेदाची बाब आहे.\n\nहे अंतिम स्मरणपत्र आहे. हे पत्र मिळाल्यापासून {{reply_days}} दिवसांत कार्यवाही करून या कार्यालयास न कळविल्यास सदर प्रकरण वरिष्ठ स्तरावर नेण्यात येईल व होणाऱ्या विलंबाची जबाबदारी आपल्या कार्यालयाची राहील, याची नोंद घ्यावी.',
      'उपरोक्त संदर्भित पत्रों द्वारा "{{earlier_subject}}" के संबंध में इस कार्यालय द्वारा आपसे बार-बार निवेदन किया गया है। खेद का विषय है कि अब तक न तो कोई कार्यवाही हुई है और न ही कोई उत्तर प्राप्त हुआ है।\n\nयह अंतिम स्मरण पत्र है। यह पत्र प्राप्त होने के {{reply_days}} दिनों के भीतर कार्यवाही कर इस कार्यालय को सूचित न करने पर यह प्रकरण वरिष्ठ स्तर पर ले जाया जाएगा तथा विलंब का उत्तरदायित्व आपके कार्यालय का होगा।',
    ),
  },
  {
    id: 'escalation', cat: 'followup',
    title: T('Escalation to a higher officer', 'वरिष्ठांकडे तक्रार', 'वरिष्ठ अधिकारी को शिकायत'),
    fields: [{ key: 'earlier_subject', wide: true }, { key: 'earlier_to', wide: true }],
    subject: T('No action on "{{earlier_subject}}": request for your intervention', '"{{earlier_subject}}" याबाबत कार्यवाही होत नसल्याबाबत व आपल्या हस्तक्षेपाची विनंती', '"{{earlier_subject}}" के संबंध में कार्यवाही न होने एवं आपके हस्तक्षेप हेतु निवेदन'),
    body: T(
      'By the letters referred to above, this office wrote to {{earlier_to}} regarding "{{earlier_subject}}" and sent reminders. However, no action has been taken and no reply has been received to date. Copies of these letters are enclosed.\n\nAs the matter concerns citizens directly, I request you to direct {{earlier_to}} to take action at once and to inform this office of the action taken.',
      'उपरोक्त संदर्भीय पत्रान्वये "{{earlier_subject}}" याबाबत या कार्यालयाने {{earlier_to}} यांना पत्र व स्मरणपत्रे दिली आहेत. तथापि, आजपर्यंत कोणतीही कार्यवाही झालेली नाही अथवा उत्तरही प्राप्त झालेले नाही. सदर पत्रांच्या प्रती सोबत जोडल्या आहेत.\n\nसदर प्रकरण नागरिकांच्या दृष्टीने महत्त्वाचे असल्याने {{earlier_to}} यांना तातडीने कार्यवाही करण्याचे निर्देश द्यावेत व केलेल्या कार्यवाहीची माहिती या कार्यालयास कळवावी, ही विनंती.',
      'उपरोक्त संदर्भित पत्रों द्वारा "{{earlier_subject}}" के संबंध में इस कार्यालय ने {{earlier_to}} को पत्र एवं स्मरण पत्र भेजे हैं। किंतु आज तक न कोई कार्यवाही हुई है और न ही कोई उत्तर प्राप्त हुआ है। उक्त पत्रों की प्रतियाँ संलग्न हैं।\n\nप्रकरण नागरिकों से सीधे जुड़ा होने के कारण निवेदन है कि {{earlier_to}} को तत्काल कार्यवाही करने के निर्देश दें तथा की गई कार्यवाही की सूचना इस कार्यालय को दें।',
    ),
  },
  {
    id: 'work_inquiry', cat: 'followup',
    title: T('Information about a work', 'कामाबाबत माहिती मिळणेबाबत', 'कार्य की जानकारी हेतु'),
    fields: [{ key: 'work_name', wide: true }, { key: 'location' }],
    subject: T('Information about the work "{{work_name}}"', '"{{work_name}}" या कामाबाबत माहिती मिळणेबाबत', '"{{work_name}}" कार्य की जानकारी उपलब्ध कराने बाबत'),
    body: T(
      'Citizens of {{location}} have been asking this office about the work "{{work_name}}". I request you to provide this office with the following information about the work:\n\n1. Sanction order number and date\n2. Sanctioned amount and the fund or scheme\n3. Work order number and date, and the name of the contractor\n4. Amount spent so far and the present status of the work\n5. Expected date of completion\n\nI request you to send the information at the earliest.',
      '{{location}} येथील "{{work_name}}" या कामाबाबत नागरिकांकडून या कार्यालयाकडे विचारणा होत आहे. त्यामुळे सदर कामाबाबत पुढील माहिती या कार्यालयास उपलब्ध करून द्यावी, ही विनंती:\n\n1. मंजुरी आदेश क्रमांक व दिनांक\n2. मंजूर रक्कम व निधी किंवा योजना\n3. कार्यारंभ आदेश क्रमांक, दिनांक व ठेकेदाराचे नाव\n4. आतापर्यंत झालेला खर्च व कामाची सद्यस्थिती\n5. काम पूर्ण होण्याचा अपेक्षित दिनांक\n\nसदर माहिती लवकरात लवकर सादर करावी.',
      '{{location}} स्थित "{{work_name}}" कार्य के संबंध में नागरिकों द्वारा इस कार्यालय से पूछताछ की जा रही है। अतः निवेदन है कि उक्त कार्य के संबंध में निम्नलिखित जानकारी इस कार्यालय को उपलब्ध कराएँ:\n\n1. स्वीकृति आदेश क्रमांक व दिनांक\n2. स्वीकृत राशि व निधि या योजना\n3. कार्यादेश क्रमांक व दिनांक तथा ठेकेदार का नाम\n4. अब तक हुआ व्यय एवं कार्य की वर्तमान स्थिति\n5. कार्य पूर्ण होने की संभावित तिथि\n\nकृपया यह जानकारी शीघ्र भेजें।',
    ),
  },
  {
    id: 'meeting_request', cat: 'request',
    title: T('Request for an appointment', 'भेटीसाठी वेळ मागणी', 'भेंट हेतु समय की मांग'),
    fields: [{ key: 'purpose', wide: true }, { key: 'preferred_dates' }, { key: 'delegation' }],
    subject: T('Request for an appointment regarding {{purpose}}', '{{purpose}} या विषयावर भेटीसाठी वेळ मिळणेबाबत', '{{purpose}} विषय पर भेंट हेतु समय देने बाबत'),
    body: T(
      'I need to meet you in person to discuss {{purpose}}. {{delegation}} will accompany me.\n\nI request you to kindly give an appointment at your convenience during {{preferred_dates}}.',
      '{{purpose}} या विषयावर चर्चा करण्यासाठी आपली प्रत्यक्ष भेट घेणे आवश्यक आहे. माझ्यासोबत {{delegation}} उपस्थित राहतील.\n\nतरी {{preferred_dates}} या कालावधीत आपल्या सोयीनुसार भेटीसाठी वेळ द्यावी, ही विनंती.',
      '{{purpose}} विषय पर चर्चा हेतु आपसे व्यक्तिगत भेंट आवश्यक है। मेरे साथ {{delegation}} उपस्थित रहेंगे।\n\nअतः निवेदन है कि {{preferred_dates}} की अवधि में अपनी सुविधानुसार भेंट का समय प्रदान करें।',
    ),
  },
  {
    id: 'medical_help', cat: 'recommend',
    title: T('Medical financial help (CM Relief Fund)', 'वैद्यकीय आर्थिक मदत शिफारस (मुख्यमंत्री सहायता निधी)', 'चिकित्सा आर्थिक सहायता अनुशंसा (मुख्यमंत्री राहत कोष)'),
    fields: [{ key: 'patient_name' }, { key: 'patient_address' }, { key: 'illness' }, { key: 'hospital' }, { key: 'estimated_cost', type: 'number' }],
    to: T("The Officer-in-charge,\nChief Minister's Relief Fund Cell,\n", 'मा. कक्ष अधिकारी,\nमुख्यमंत्री वैद्यकीय सहायता निधी कक्ष,\nमंत्रालय, मुंबई', 'मा. प्रभारी अधिकारी,\nमुख्यमंत्री राहत कोष प्रकोष्ठ,\n'),
    subject: T('Recommendation for medical financial help to {{patient_name}}', '{{patient_name}} यांना वैद्यकीय उपचारासाठी आर्थिक मदत मिळणेबाबत शिफारस', '{{patient_name}} को चिकित्सा हेतु आर्थिक सहायता बाबत अनुशंसा'),
    body: T(
      '{{patient_name}}, resident of {{patient_address}}, is suffering from {{illness}} and is under treatment at {{hospital}}. The treatment is expected to cost about ₹ {{estimated_cost}}.\n\nThe family\'s financial condition is very weak and they cannot bear this expense. On humanitarian grounds, I strongly recommend that the maximum possible financial help be sanctioned to the patient.',
      '{{patient_name}}, रा. {{patient_address}} हे {{illness}} या आजाराने ग्रस्त असून त्यांच्यावर {{hospital}} येथे उपचार सुरू आहेत / होणार आहेत. उपचारासाठी अंदाजे ₹ {{estimated_cost}} इतका खर्च अपेक्षित आहे.\n\nरुग्णाच्या कुटुंबाची आर्थिक परिस्थिती अत्यंत हलाखीची असून त्यांना हा खर्च करणे शक्य नाही. तरी मानवतेच्या दृष्टीने रुग्णास जास्तीत जास्त आर्थिक मदत मंजूर करावी, अशी शिफारस करण्यात येत आहे.',
      '{{patient_name}}, निवासी {{patient_address}}, {{illness}} रोग से ग्रस्त हैं तथा उनका {{hospital}} में उपचार चल रहा है / होना है। उपचार पर लगभग ₹ {{estimated_cost}} व्यय अनुमानित है।\n\nरोगी के परिवार की आर्थिक स्थिति अत्यंत कमज़ोर है और वे यह व्यय वहन करने में असमर्थ हैं। अतः मानवीय आधार पर रोगी को अधिकतम आर्थिक सहायता स्वीकृत करने की अनुशंसा की जाती है।',
    ),
  },
  {
    id: 'admission', cat: 'recommend',
    title: T('School / college admission', 'शाळा / महाविद्यालय प्रवेश शिफारस', 'विद्यालय / महाविद्यालय प्रवेश अनुशंसा'),
    fields: [{ key: 'student_name' }, { key: 'parent_name' }, { key: 'course' }, { key: 'institution' }],
    to: T('The Principal,\n{{institution}}', 'मा. प्राचार्य / मुख्याध्यापक,\n{{institution}}', 'मा. प्राचार्य,\n{{institution}}'),
    subject: T('Admission of {{student_name}} to {{course}}', '{{student_name}} यांना {{course}} साठी प्रवेश मिळणेबाबत', '{{student_name}} को {{course}} में प्रवेश बाबत'),
    body: T(
      '{{student_name}}, ward of {{parent_name}}, is a resident of my constituency and wishes to take admission to {{course}} in your institution, {{institution}}.\n\nConsidering the student\'s merit and the family\'s circumstances, I request you to consider the admission sympathetically as per rules.',
      '{{student_name}}, पालक {{parent_name}}, हे माझ्या मतदारसंघातील रहिवासी असून त्यांना आपल्या {{institution}} या संस्थेत {{course}} साठी प्रवेश हवा आहे.\n\nविद्यार्थ्याची शैक्षणिक गुणवत्ता व कुटुंबाची परिस्थिती लक्षात घेता, नियमानुसार त्यांच्या प्रवेशाबाबत सहानुभूतीपूर्वक विचार करावा, ही विनंती.',
      '{{student_name}}, अभिभावक {{parent_name}}, मेरे निर्वाचन क्षेत्र के निवासी हैं और आपकी संस्था {{institution}} में {{course}} में प्रवेश लेना चाहते हैं।\n\nछात्र की योग्यता एवं परिवार की परिस्थिति को देखते हुए नियमानुसार प्रवेश पर सहानुभूतिपूर्वक विचार करने का निवेदन है।',
    ),
  },
  {
    id: 'police', cat: 'recommend',
    title: T('Request to police for action', 'पोलीस कार्यवाहीबाबत विनंती', 'पुलिस कार्यवाही हेतु निवेदन'),
    fields: [{ key: 'citizen_name' }, { key: 'citizen_address' }, { key: 'incident', type: 'textarea', wide: true }],
    to: T('The Police Inspector,\n___________ Police Station', 'मा. पोलीस निरीक्षक,\n___________ पोलीस ठाणे', 'मा. थाना प्रभारी,\n___________ पुलिस थाना'),
    subject: T('Action on the complaint of {{citizen_name}}', '{{citizen_name}} यांच्या तक्रारीवर कार्यवाही करणेबाबत', '{{citizen_name}} की शिकायत पर कार्यवाही बाबत'),
    body: T(
      '{{citizen_name}}, resident of {{citizen_address}}, has approached this office about the following incident:\n\n{{incident}}\n\nI request you to inquire into the matter impartially as per law, take appropriate action, and ensure justice to the complainant.',
      '{{citizen_name}}, रा. {{citizen_address}} यांनी खालील घटनेबाबत या कार्यालयाकडे निवेदन सादर केले आहे:\n\n{{incident}}\n\nसदर प्रकरणाची कायद्यानुसार निःपक्षपाती चौकशी करून योग्य ती कार्यवाही करावी व तक्रारदारास न्याय मिळवून द्यावा, ही विनंती.',
      '{{citizen_name}}, निवासी {{citizen_address}} ने निम्नलिखित घटना के संबंध में इस कार्यालय में आवेदन दिया है:\n\n{{incident}}\n\nनिवेदन है कि प्रकरण की विधि अनुसार निष्पक्ष जाँच कर उचित कार्यवाही करें तथा शिकायतकर्ता को न्याय दिलाएँ।',
    ),
  },
  {
    id: 'scheme_benefit', cat: 'recommend',
    title: T('Scheme benefit for a beneficiary', 'योजनेचा लाभ मिळणेबाबत शिफारस', 'योजना लाभ हेतु अनुशंसा'),
    fields: [{ key: 'beneficiary_name' }, { key: 'beneficiary_address' }, { key: 'scheme_name' }, { key: 'application_no' }],
    subject: T('Benefit under {{scheme_name}} to {{beneficiary_name}}', '{{beneficiary_name}} यांना {{scheme_name}} योजनेचा लाभ मिळणेबाबत', '{{beneficiary_name}} को {{scheme_name}} का लाभ दिलाने बाबत'),
    body: T(
      '{{beneficiary_name}}, resident of {{beneficiary_address}}, has applied for benefit under "{{scheme_name}}" (application no. {{application_no}}). Though eligible, the beneficiary has not yet received the benefit.\n\nI request you to examine the application as per rules and ensure that the benefit is given at the earliest.',
      '{{beneficiary_name}}, रा. {{beneficiary_address}} यांनी "{{scheme_name}}" या योजनेअंतर्गत लाभ मिळण्यासाठी अर्ज केला आहे (अर्ज क्र. {{application_no}}). लाभार्थी पात्र असूनही अद्याप लाभ मिळालेला नाही.\n\nतरी सदर अर्जाची नियमानुसार तपासणी करून लाभार्थ्यास लवकरात लवकर योजनेचा लाभ मिळवून द्यावा, ही विनंती.',
      '{{beneficiary_name}}, निवासी {{beneficiary_address}} ने "{{scheme_name}}" के अंतर्गत लाभ हेतु आवेदन किया है (आवेदन क्र. {{application_no}})। पात्र होने के बावजूद अब तक लाभ नहीं मिला है।\n\nनिवेदन है कि आवेदन की नियमानुसार जाँच कर लाभार्थी को शीघ्र योजना का लाभ दिलाएँ।',
    ),
  },
  {
    id: 'residence_cert', cat: 'certificate', kind: 'certificate',
    title: T('Residence certificate', 'रहिवासी दाखला', 'निवास प्रमाण पत्र'),
    hint: T('Issue only within your legal authority.', 'आपल्या कायदेशीर अधिकारात असेल तरच द्यावा.', 'केवल अपने वैधानिक अधिकार में ही जारी करें।'),
    fields: [{ key: 'person_name' }, { key: 'relation_name' }, { key: 'address', wide: true }, { key: 'since_years', type: 'number' }],
    heading: T('RESIDENCE CERTIFICATE', 'रहिवासी दाखला', 'निवास प्रमाण पत्र'),
    subject: T('Residence certificate: {{person_name}}', 'रहिवासी दाखला: {{person_name}}', 'निवास प्रमाण पत्र: {{person_name}}'),
    body: T(
      'This is to certify that {{person_name}}, {{relation_name}}, is a permanent resident of {{address}} and has been living here for the last {{since_years}} years.\n\nThis certificate is issued at the request of the applicant, as per my knowledge.',
      'प्रमाणित करण्यात येते की, {{person_name}}, {{relation_name}}, हे {{address}} येथील कायमस्वरूपी रहिवासी असून गेल्या {{since_years}} वर्षांपासून येथे वास्तव्यास आहेत.\n\nत्यांच्या विनंतीवरून व माझ्या माहितीनुसार हा दाखला देण्यात येत आहे.',
      'प्रमाणित किया जाता है कि {{person_name}}, {{relation_name}}, {{address}} के स्थायी निवासी हैं तथा पिछले {{since_years}} वर्षों से यहाँ निवास कर रहे हैं।\n\nयह प्रमाण पत्र आवेदक के अनुरोध पर मेरी जानकारी के अनुसार जारी किया जाता है।',
    ),
  },
  {
    id: 'character_cert', cat: 'certificate', kind: 'certificate',
    title: T('Character certificate', 'चारित्र्य प्रमाणपत्र', 'चरित्र प्रमाण पत्र'),
    fields: [{ key: 'person_name' }, { key: 'relation_name' }, { key: 'address', wide: true }, { key: 'known_years', type: 'number' }],
    heading: T('CHARACTER CERTIFICATE', 'चारित्र्य प्रमाणपत्र', 'चरित्र प्रमाण पत्र'),
    subject: T('Character certificate: {{person_name}}', 'चारित्र्य प्रमाणपत्र: {{person_name}}', 'चरित्र प्रमाण पत्र: {{person_name}}'),
    body: T(
      'This is to certify that I have known {{person_name}}, {{relation_name}}, resident of {{address}}, personally for the last {{known_years}} years. To the best of my knowledge, they bear a good moral character and have not been involved in any unlawful activity.\n\nI wish them all success in life.',
      'प्रमाणित करण्यात येते की, {{person_name}}, {{relation_name}}, रा. {{address}} यांना मी गेल्या {{known_years}} वर्षांपासून वैयक्तिकरीत्या ओळखतो. त्यांचे चारित्र्य व वर्तणूक चांगली असून ते कोणत्याही गैरकृत्यात सहभागी असल्याचे माझ्या माहितीत नाही.\n\nत्यांना त्यांच्या पुढील वाटचालीस शुभेच्छा.',
      'प्रमाणित किया जाता है कि {{person_name}}, {{relation_name}}, निवासी {{address}} को मैं पिछले {{known_years}} वर्षों से व्यक्तिगत रूप से जानता हूँ। मेरी जानकारी में उनका चरित्र एवं आचरण अच्छा है तथा वे किसी अवैध गतिविधि में संलिप्त नहीं हैं।\n\nउनके उज्ज्वल भविष्य हेतु शुभकामनाएँ।',
    ),
  },
  {
    id: 'identity_cert', cat: 'certificate', kind: 'certificate',
    title: T('Identity / acquaintance certificate', 'ओळख प्रमाणपत्र', 'पहचान प्रमाण पत्र'),
    fields: [{ key: 'person_name' }, { key: 'relation_name' }, { key: 'address', wide: true }, { key: 'purpose' }],
    heading: T('IDENTITY CERTIFICATE', 'ओळख प्रमाणपत्र', 'पहचान प्रमाण पत्र'),
    subject: T('Identity certificate: {{person_name}}', 'ओळख प्रमाणपत्र: {{person_name}}', 'पहचान प्रमाण पत्र: {{person_name}}'),
    body: T(
      'This is to certify that I personally know {{person_name}}, {{relation_name}}, resident of {{address}}.\n\nThis certificate is issued at their request for the purpose of {{purpose}}.',
      'प्रमाणित करण्यात येते की, {{person_name}}, {{relation_name}}, रा. {{address}} यांना मी वैयक्तिकरीत्या ओळखतो.\n\nहे प्रमाणपत्र त्यांच्या विनंतीवरून {{purpose}} या कामासाठी देण्यात येत आहे.',
      'प्रमाणित किया जाता है कि {{person_name}}, {{relation_name}}, निवासी {{address}} को मैं व्यक्तिगत रूप से जानता हूँ।\n\nयह प्रमाण पत्र उनके अनुरोध पर {{purpose}} हेतु जारी किया जाता है।',
    ),
  },
  {
    id: 'noc', cat: 'certificate', kind: 'certificate',
    title: T('No objection certificate', 'ना हरकत प्रमाणपत्र', 'अनापत्ति प्रमाण पत्र'),
    fields: [{ key: 'applicant_name' }, { key: 'location' }, { key: 'purpose_detail', wide: true }],
    heading: T('NO OBJECTION CERTIFICATE', 'ना हरकत प्रमाणपत्र', 'अनापत्ति प्रमाण पत्र'),
    subject: T('No objection certificate: {{applicant_name}}', 'ना हरकत प्रमाणपत्र: {{applicant_name}}', 'अनापत्ति प्रमाण पत्र: {{applicant_name}}'),
    body: T(
      '{{applicant_name}} has requested a no objection certificate for {{purpose_detail}} at {{location}}.\n\nThis office has no objection to the said work, provided the applicant follows all rules and conditions of the concerned departments.',
      '{{applicant_name}} यांनी {{location}} येथे {{purpose_detail}} करण्यासाठी ना हरकत प्रमाणपत्राची मागणी केली आहे.\n\nसदर कामास या कार्यालयाची कोणतीही हरकत नाही. मात्र संबंधित विभागांच्या सर्व नियम व अटींचे पालन करणे अर्जदारावर बंधनकारक राहील.',
      '{{applicant_name}} ने {{location}} पर {{purpose_detail}} हेतु अनापत्ति प्रमाण पत्र की मांग की है।\n\nउक्त कार्य पर इस कार्यालय को कोई आपत्ति नहीं है, बशर्ते आवेदक संबंधित विभागों के सभी नियमों एवं शर्तों का पालन करे।',
    ),
  },
  {
    id: 'invitation', cat: 'social',
    title: T('Invitation', 'निमंत्रण पत्र', 'निमंत्रण पत्र'),
    fields: [{ key: 'event_name', wide: true }, { key: 'event_date', type: 'date' }, { key: 'event_time', type: 'time' }, { key: 'venue' }, { key: 'chief_guest' }],
    subject: T('Invitation: {{event_name}}', 'निमंत्रण: {{event_name}}', 'निमंत्रण: {{event_name}}'),
    salutation: T('Dear Sir/Madam,', 'सस्नेह नमस्कार,', 'सादर नमस्कार,'),
    closing: T('With warm regards,', 'आपला स्नेहांकित,', 'आपका स्नेहाकांक्षी,'),
    body: T(
      'I am happy to inform you that {{event_name}} has been organised on {{event_date}} at {{event_time}} at {{venue}}. {{chief_guest}} will grace the occasion.\n\nYour presence will be an honour. I warmly invite you to attend.',
      'आपणास कळविण्यास आनंद होतो की, {{event_name}} हा कार्यक्रम दिनांक {{event_date}} रोजी {{event_time}} वाजता {{venue}} येथे आयोजित करण्यात आला आहे. या कार्यक्रमास {{chief_guest}} प्रमुख उपस्थित राहणार आहेत.\n\nया कार्यक्रमास आपण उपस्थित राहून शोभा वाढवावी, ही आग्रहाची विनंती.',
      'आपको सूचित करते हुए हर्ष हो रहा है कि {{event_name}} कार्यक्रम दिनांक {{event_date}} को {{event_time}} बजे {{venue}} में आयोजित किया गया है। कार्यक्रम में {{chief_guest}} मुख्य रूप से उपस्थित रहेंगे।\n\nआपसे आग्रहपूर्वक निवेदन है कि कार्यक्रम में पधारकर शोभा बढ़ाएँ।',
    ),
  },
  {
    id: 'thank_you', cat: 'social',
    title: T('Thank-you letter', 'आभार पत्र', 'आभार पत्र'),
    fields: [{ key: 'occasion', wide: true }, { key: 'detail', type: 'textarea', wide: true }],
    subject: T('Thank you', 'आभार', 'आभार'),
    salutation: T('Dear Sir/Madam,', 'सस्नेह नमस्कार,', 'सादर नमस्कार,'),
    closing: T('With regards,', 'आपला स्नेहांकित,', 'आपका,'),
    body: T(
      'I sincerely thank you for your support on the occasion of {{occasion}}. {{detail}}\n\nI look forward to your continued cooperation.',
      '{{occasion}} या प्रसंगी आपण दिलेल्या सहकार्याबद्दल मी मनःपूर्वक आभार व्यक्त करतो. {{detail}}\n\nआपल्या अशाच सहकार्याची अपेक्षा भविष्यातही राहील.',
      '{{occasion}} के अवसर पर आपके सहयोग के लिए मैं हृदय से आभार व्यक्त करता हूँ। {{detail}}\n\nभविष्य में भी आपके ऐसे ही सहयोग की अपेक्षा है।',
    ),
  },
  {
    id: 'congratulations', cat: 'social',
    title: T('Congratulations', 'अभिनंदन पत्र', 'बधाई पत्र'),
    fields: [{ key: 'achievement', type: 'textarea', wide: true }],
    subject: T('Hearty congratulations', 'हार्दिक अभिनंदन', 'हार्दिक बधाई'),
    salutation: T('Dear', 'सस्नेह नमस्कार,', 'प्रिय,'),
    closing: T('With best wishes,', 'शुभेच्छांसह,', 'शुभकामनाओं सहित,'),
    body: T(
      'Hearty congratulations on {{achievement}}! Your success has brought pride to our area.\n\nMy best wishes for your future endeavours.',
      '{{achievement}} याबद्दल आपले हार्दिक अभिनंदन! आपल्या या यशाने आपल्या परिसराचा नावलौकिक वाढला आहे.\n\nआपल्या पुढील वाटचालीस मनःपूर्वक शुभेच्छा.',
      '{{achievement}} के लिए आपको हार्दिक बधाई! आपकी इस सफलता से हमारे क्षेत्र का गौरव बढ़ा है।\n\nआपके उज्ज्वल भविष्य के लिए शुभकामनाएँ।',
    ),
  },
  {
    id: 'condolence', cat: 'social',
    title: T('Condolence', 'सांत्वन पत्र', 'शोक संवेदना पत्र'),
    fields: [{ key: 'deceased_name' }],
    subject: T('Condolences', 'भावपूर्ण श्रद्धांजली', 'भावभीनी श्रद्धांजलि'),
    salutation: T('Dear', 'आदरणीय,', 'आदरणीय,'),
    closing: T('With deep sympathy,', 'आपल्या दुःखात सहभागी,', 'आपके दुःख में सहभागी,'),
    body: T(
      'I was deeply saddened to learn of the passing of {{deceased_name}}. We share the grief that has befallen your family.\n\nMay the departed soul rest in peace, and may God give you and your family the strength to bear this loss.',
      '{{deceased_name}} यांच्या निधनाची दुःखद बातमी समजली. ही बातमी अत्यंत वेदनादायी आहे. आपल्या कुटुंबावर कोसळलेल्या दुःखात आम्ही सहभागी आहोत.\n\nईश्वर दिवंगत आत्म्यास शांती देवो व आपणा सर्वांना हे दुःख सहन करण्याची शक्ती देवो, हीच प्रार्थना.',
      '{{deceased_name}} के निधन का दुःखद समाचार प्राप्त हुआ। आपके परिवार पर आए इस दुःख में हम सहभागी हैं।\n\nईश्वर दिवंगत आत्मा को शांति प्रदान करे तथा आप सभी को यह दुःख सहन करने की शक्ति दे, यही प्रार्थना है।',
    ),
  },
  {
    id: 'meeting_notice', cat: 'notice', kind: 'notice',
    title: T('Meeting notice', 'सभेची सूचना', 'बैठक की सूचना'),
    fields: [{ key: 'meeting_name', wide: true }, { key: 'meeting_date', type: 'date' }, { key: 'meeting_time', type: 'time' }, { key: 'venue' }, { key: 'agenda', type: 'textarea', wide: true }],
    heading: T('NOTICE', 'सूचना', 'सूचना'),
    subject: T('Notice: {{meeting_name}}', 'सूचना: {{meeting_name}}', 'सूचना: {{meeting_name}}'),
    body: T(
      'All concerned are hereby informed that {{meeting_name}} will be held on {{meeting_date}} at {{meeting_time}} at {{venue}}.\n\nAgenda:\n{{agenda}}\n\nAll are requested to be present on time.',
      'सर्व संबंधितांना कळविण्यात येते की, {{meeting_name}} दिनांक {{meeting_date}} रोजी {{meeting_time}} वाजता {{venue}} येथे आयोजित करण्यात आली आहे.\n\nसभेपुढील विषय:\n{{agenda}}\n\nतरी सर्वांनी वेळेवर उपस्थित राहावे, ही विनंती.',
      'सभी संबंधितों को सूचित किया जाता है कि {{meeting_name}} दिनांक {{meeting_date}} को {{meeting_time}} बजे {{venue}} में आयोजित की गई है।\n\nकार्यसूची:\n{{agenda}}\n\nसभी से समय पर उपस्थित रहने का निवेदन है।',
    ),
  },
  {
    id: 'press_note', cat: 'notice', kind: 'press',
    title: T('Press note', 'प्रसिद्धी पत्रक', 'प्रेस विज्ञप्ति'),
    fields: [{ key: 'headline', wide: true }, { key: 'place' }, { key: 'details', type: 'textarea', wide: true }, { key: 'quote', type: 'textarea', wide: true }],
    heading: T('PRESS NOTE', 'प्रसिद्धी पत्रक', 'प्रेस विज्ञप्ति'),
    subject: T('{{headline}}', '{{headline}}', '{{headline}}'),
    body: T(
      '{{place}}, {{date}}: {{details}}\n\nSpeaking on the occasion, {{leader_name}} said, "{{quote}}"\n\nFor more information, contact: {{phone}}',
      '{{place}}, दि. {{date}} : {{details}}\n\nयावेळी बोलताना {{leader_name}} म्हणाले, "{{quote}}"\n\nअधिक माहितीसाठी संपर्क: {{phone}}',
      '{{place}}, दिनांक {{date}} : {{details}}\n\nइस अवसर पर {{leader_name}} ने कहा, "{{quote}}"\n\nअधिक जानकारी हेतु संपर्क: {{phone}}',
    ),
  },
  {
    id: 'appointment', cat: 'party',
    title: T('Appointment letter (party / organisation)', 'नियुक्ती पत्र (पक्ष / संघटना)', 'नियुक्ति पत्र (पार्टी / संगठन)'),
    fields: [{ key: 'person_name' }, { key: 'position' }, { key: 'area' }, { key: 'organisation' }],
    to: T('{{person_name}}', '{{person_name}}', '{{person_name}}'),
    subject: T('Appointment as {{position}}', '{{position}} पदी नियुक्तीबाबत', '{{position}} पद पर नियुक्ति बाबत'),
    salutation: T('Dear', 'सस्नेह जय हिंद,', 'सादर नमस्कार,'),
    closing: T('With best wishes,', 'शुभेच्छांसह,', 'शुभकामनाओं सहित,'),
    body: T(
      'In recognition of your work and service to society, you are hereby appointed as {{position}} of {{organisation}} for {{area}}.\n\nI am confident you will work with dedication to take the goals and ideas of the organisation to every household. Best wishes for your work.',
      'आपल्या कार्याची व समाजसेवेची दखल घेऊन आपली {{organisation}} च्या {{area}} {{position}} पदी नियुक्ती करण्यात येत आहे.\n\nआपण संघटनेचे ध्येय-धोरण व विचार तळागाळापर्यंत पोहोचवण्यासाठी निष्ठेने कार्य कराल, असा विश्वास आहे. आपल्या पुढील कार्यास हार्दिक शुभेच्छा.',
      'आपके कार्य एवं समाजसेवा को देखते हुए आपको {{organisation}} के {{area}} {{position}} पद पर नियुक्त किया जाता है।\n\nविश्वास है कि आप संगठन के उद्देश्यों एवं विचारों को जन-जन तक पहुँचाने हेतु निष्ठापूर्वक कार्य करेंगे। आपके कार्य हेतु हार्दिक शुभकामनाएँ।',
    ),
  },
  {
    id: 'reply_ack', cat: 'general',
    title: T('Reply to a letter received', 'प्राप्त पत्रास उत्तर', 'प्राप्त पत्र का उत्तर'),
    fields: [{ key: 'their_ref' }, { key: 'their_date', type: 'date' }, { key: 'their_subject', wide: true }, { key: 'reply', type: 'textarea', wide: true }],
    subject: T('Your letter no. {{their_ref}} dated {{their_date}}', 'आपले पत्र क्र. {{their_ref}}, दि. {{their_date}} बाबत', 'आपका पत्र क्र. {{their_ref}}, दिनांक {{their_date}} बाबत'),
    body: T(
      'Your letter referred to above regarding "{{their_subject}}" has been received by this office and noted.\n\n{{reply}}',
      '"{{their_subject}}" याबाबतचे आपले उपरोक्त संदर्भीय पत्र या कार्यालयास प्राप्त झाले असून त्याची नोंद घेण्यात आली आहे.\n\n{{reply}}',
      '"{{their_subject}}" विषयक आपका उपरोक्त संदर्भित पत्र इस कार्यालय को प्राप्त हुआ है तथा उसे संज्ञान में लिया गया है।\n\n{{reply}}',
    ),
  },
  // ---------- Projects: one letter for each stage of a work ----------
  {
    id: 'fund_recommend', cat: 'project',
    title: T('Recommend a work from local development fund', 'स्थानिक विकास निधीतून कामाची शिफारस', 'स्थानीय विकास निधि से कार्य की अनुशंसा'),
    hint: T('MLA / MP fund, DPDC and similar', 'आमदार / खासदार निधी, जिल्हा नियोजन इत्यादी', 'विधायक / सांसद निधि, जिला योजना आदि'),
    fields: [{ key: 'work_name', wide: true }, { key: 'location' }, { key: 'estimated_cost', type: 'number' }, { key: 'scheme' }, { key: 'financial_year' }, { key: 'justification', type: 'textarea', wide: true }],
    to: T('The Collector,\nDistrict Planning Office,\n', 'मा. जिल्हाधिकारी,\nजिल्हा नियोजन कार्यालय,\n', 'मा. जिलाधिकारी,\nजिला योजना कार्यालय,\n'),
    subject: T('Sanction of the work "{{work_name}}" under {{scheme}} {{financial_year}}', '{{scheme}} सन {{financial_year}} अंतर्गत "{{work_name}}" या कामास मंजुरी मिळणेबाबत', '{{scheme}} वर्ष {{financial_year}} अंतर्गत "{{work_name}}" कार्य की स्वीकृति बाबत'),
    body: T(
      'I recommend the following work from my {{scheme}} for the year {{financial_year}}:\n\nName of the work: {{work_name}}\nPlace: {{location}}\nEstimated cost: ₹ {{estimated_cost}}\n\n{{justification}}\n\nI request you to have the estimate prepared by the implementing agency and to accord administrative approval to the work at the earliest.',
      'मी माझ्या {{scheme}} सन {{financial_year}} मधून खालील कामाची शिफारस करीत आहे:\n\nकामाचे नाव: {{work_name}}\nठिकाण: {{location}}\nअंदाजे रक्कम: ₹ {{estimated_cost}}\n\n{{justification}}\n\nतरी सदर कामाचे अंदाजपत्रक संबंधित यंत्रणेकडून तयार करून घेऊन कामास लवकरात लवकर प्रशासकीय मान्यता देण्यात यावी, ही विनंती.',
      'मैं अपनी {{scheme}} वर्ष {{financial_year}} से निम्नलिखित कार्य की अनुशंसा करता/करती हूँ:\n\nकार्य का नाम: {{work_name}}\nस्थान: {{location}}\nअनुमानित लागत: ₹ {{estimated_cost}}\n\n{{justification}}\n\nअतः निवेदन है कि कार्यान्वयन एजेंसी से प्राक्कलन तैयार करवाकर कार्य को शीघ्र प्रशासकीय स्वीकृति प्रदान करें।',
    ),
  },
  {
    id: 'estimate_req', cat: 'project',
    title: T('Ask for the estimate of a work', 'कामाचे अंदाजपत्रक तयार करण्याची विनंती', 'कार्य का प्राक्कलन तैयार करने का अनुरोध'),
    fields: [{ key: 'work_name', wide: true }, { key: 'location' }, { key: 'scheme' }],
    to: T('The Executive Engineer,\n', 'मा. कार्यकारी अभियंता,\n', 'मा. कार्यपालक अभियंता,\n'),
    subject: T('Preparation of the estimate for "{{work_name}}"', '"{{work_name}}" या कामाचे अंदाजपत्रक तयार करणेबाबत', '"{{work_name}}" कार्य का प्राक्कलन तैयार करने बाबत'),
    body: T(
      'The work "{{work_name}}" at {{location}} is proposed under {{scheme}}. I request you to inspect the site, prepare the estimate and submit the proposal with technical sanction for further action at the earliest. Kindly send a copy of the estimate to this office.',
      '{{location}} येथील "{{work_name}}" हे काम {{scheme}} अंतर्गत प्रस्तावित आहे. सदर कामाची स्थळ पाहणी करून अंदाजपत्रक तयार करावे व तांत्रिक मान्यतेसह प्रस्ताव पुढील कार्यवाहीसाठी तातडीने सादर करावा, ही विनंती. अंदाजपत्रकाची एक प्रत या कार्यालयास पाठवावी.',
      '{{location}} स्थित "{{work_name}}" कार्य {{scheme}} के अंतर्गत प्रस्तावित है। कृपया स्थल निरीक्षण कर प्राक्कलन तैयार करें तथा तकनीकी स्वीकृति सहित प्रस्ताव आगे की कार्यवाही हेतु शीघ्र प्रस्तुत करें। प्राक्कलन की एक प्रति इस कार्यालय को भेजें।',
    ),
  },
  {
    id: 'tech_sanction_req', cat: 'project',
    title: T('Ask for technical sanction', 'तांत्रिक मान्यतेसाठी विनंती', 'तकनीकी स्वीकृति हेतु अनुरोध'),
    fields: [{ key: 'work_name', wide: true }, { key: 'location' }, { key: 'estimated_cost', type: 'number' }],
    to: T('The Superintending / Executive Engineer,\n', 'मा. अधीक्षक / कार्यकारी अभियंता,\n', 'मा. अधीक्षण / कार्यपालक अभियंता,\n'),
    subject: T('Technical sanction to the estimate of "{{work_name}}"', '"{{work_name}}" या कामाच्या अंदाजपत्रकास तांत्रिक मान्यता मिळणेबाबत', '"{{work_name}}" कार्य के प्राक्कलन को तकनीकी स्वीकृति बाबत'),
    body: T(
      'The estimate of about ₹ {{estimated_cost}} for the work "{{work_name}}" at {{location}} has been prepared. I request you to accord technical sanction to it and forward the proposal for administrative approval at the earliest.',
      '{{location}} येथील "{{work_name}}" या कामाचे अंदाजे ₹ {{estimated_cost}} रकमेचे अंदाजपत्रक तयार झाले आहे. सदर अंदाजपत्रकास तांत्रिक मान्यता देऊन प्रस्ताव प्रशासकीय मान्यतेसाठी लवकरात लवकर सादर करावा, ही विनंती.',
      '{{location}} स्थित "{{work_name}}" कार्य का लगभग ₹ {{estimated_cost}} का प्राक्कलन तैयार हो गया है। कृपया इसे तकनीकी स्वीकृति प्रदान कर प्रस्ताव प्रशासकीय स्वीकृति हेतु शीघ्र अग्रेषित करें।',
    ),
  },
  {
    id: 'admin_approval_req', cat: 'project',
    title: T('Ask for administrative approval', 'प्रशासकीय मान्यतेसाठी विनंती', 'प्रशासकीय स्वीकृति हेतु अनुरोध'),
    fields: [{ key: 'work_name', wide: true }, { key: 'location' }, { key: 'estimated_cost', type: 'number' }, { key: 'scheme' }, { key: 'financial_year' }],
    to: T('The Collector,\n', 'मा. जिल्हाधिकारी,\n', 'मा. जिलाधिकारी,\n'),
    subject: T('Administrative approval for "{{work_name}}"', '"{{work_name}}" या कामास प्रशासकीय मान्यता मिळणेबाबत', '"{{work_name}}" कार्य को प्रशासकीय स्वीकृति बाबत'),
    body: T(
      'The estimate of the work "{{work_name}}" at {{location}} (about ₹ {{estimated_cost}}) under {{scheme}} {{financial_year}} has received technical sanction. I request you to accord administrative approval to the work and make the funds available.',
      '{{scheme}} सन {{financial_year}} अंतर्गत {{location}} येथील "{{work_name}}" (अंदाजे रक्कम ₹ {{estimated_cost}}) या कामाच्या अंदाजपत्रकास तांत्रिक मान्यता प्राप्त झाली आहे. तरी सदर कामास प्रशासकीय मान्यता देऊन निधी उपलब्ध करून द्यावा, ही विनंती.',
      '{{scheme}} वर्ष {{financial_year}} अंतर्गत {{location}} स्थित "{{work_name}}" (लगभग ₹ {{estimated_cost}}) कार्य के प्राक्कलन को तकनीकी स्वीकृति प्राप्त हो चुकी है। कृपया कार्य को प्रशासकीय स्वीकृति प्रदान कर निधि उपलब्ध कराएँ।',
    ),
  },
  {
    id: 'fund_release_req', cat: 'project',
    title: T('Ask for release of funds', 'मंजूर कामासाठी निधी वितरणाची विनंती', 'स्वीकृत कार्य हेतु निधि जारी करने का अनुरोध'),
    fields: [{ key: 'work_name', wide: true }, { key: 'sanction_no' }, { key: 'sanction_date', type: 'date' }, { key: 'sanctioned_amount', type: 'number' }, { key: 'scheme' }],
    subject: T('Release of funds for the sanctioned work "{{work_name}}"', '"{{work_name}}" या मंजूर कामासाठी निधी वितरित करणेबाबत', '"{{work_name}}" स्वीकृत कार्य हेतु निधि जारी करने बाबत'),
    body: T(
      'The work "{{work_name}}" was sanctioned for ₹ {{sanctioned_amount}} by order no. {{sanction_no}} dated {{sanction_date}}. However, the funds for the work have not yet been released. I request you to release the required funds under {{scheme}} at the earliest so that the work is completed on time.',
      '"{{work_name}}" या कामास प्रशासकीय मान्यता क्र. {{sanction_no}}, दिनांक {{sanction_date}} अन्वये ₹ {{sanctioned_amount}} इतक्या रकमेस मंजुरी मिळालेली आहे. तथापि, सदर कामासाठी अद्याप निधी वितरित झालेला नाही. काम वेळेत पूर्ण होण्यासाठी {{scheme}} अंतर्गत आवश्यक निधी तातडीने वितरित करावा, ही विनंती.',
      '"{{work_name}}" कार्य को आदेश क्र. {{sanction_no}}, दिनांक {{sanction_date}} द्वारा ₹ {{sanctioned_amount}} की स्वीकृति प्राप्त है। किंतु अब तक कार्य हेतु निधि जारी नहीं हुई है। कार्य समय पर पूर्ण हो सके, इस हेतु {{scheme}} के अंतर्गत आवश्यक निधि शीघ्र जारी करें।',
    ),
  },
  {
    id: 'work_order_req', cat: 'project',
    title: T('Ask for tender and work order', 'निविदा व कार्यारंभ आदेशाची विनंती', 'निविदा व कार्यादेश का अनुरोध'),
    fields: [{ key: 'work_name', wide: true }, { key: 'sanction_no' }, { key: 'sanction_date', type: 'date' }],
    to: T('The Executive Engineer,\n', 'मा. कार्यकारी अभियंता,\n', 'मा. कार्यपालक अभियंता,\n'),
    subject: T('Tender and work order for "{{work_name}}"', '"{{work_name}}" या कामाची निविदा प्रक्रिया पूर्ण करून कार्यारंभ आदेश देणेबाबत', '"{{work_name}}" कार्य की निविदा पूर्ण कर कार्यादेश जारी करने बाबत'),
    body: T(
      'The work "{{work_name}}" has been sanctioned by order no. {{sanction_no}} dated {{sanction_date}}. I request you to complete the tender process urgently, issue the work order and get the work started at the earliest.',
      '"{{work_name}}" या कामास प्रशासकीय मान्यता क्र. {{sanction_no}}, दिनांक {{sanction_date}} अन्वये मंजुरी मिळालेली आहे. तरी सदर कामाची निविदा प्रक्रिया तातडीने पूर्ण करून कार्यारंभ आदेश देण्यात यावेत व काम लवकर सुरू करावे, ही विनंती.',
      '"{{work_name}}" कार्य को आदेश क्र. {{sanction_no}}, दिनांक {{sanction_date}} द्वारा स्वीकृति प्राप्त है। कृपया निविदा प्रक्रिया शीघ्र पूर्ण कर कार्यादेश जारी करें तथा कार्य जल्द प्रारंभ कराएँ।',
    ),
  },
  {
    id: 'work_start_req', cat: 'project',
    title: T('Work order given but work not started', 'कार्यारंभ आदेश असूनही काम सुरू नाही', 'कार्यादेश के बाद भी कार्य शुरू नहीं'),
    fields: [{ key: 'work_name', wide: true }, { key: 'work_order_no' }, { key: 'work_order_date', type: 'date' }, { key: 'contractor' }],
    to: T('The Executive Engineer,\n', 'मा. कार्यकारी अभियंता,\n', 'मा. कार्यपालक अभियंता,\n'),
    subject: T('Immediate start of the work "{{work_name}}"', '"{{work_name}}" हे काम तातडीने सुरू करणेबाबत', '"{{work_name}}" कार्य तत्काल प्रारंभ करने बाबत'),
    body: T(
      'The work order no. {{work_order_no}} dated {{work_order_date}} for "{{work_name}}" was issued to {{contractor}}. However, the work has not started on site. Considering the hardship to citizens, I request you to direct the contractor to start the work immediately.',
      '"{{work_name}}" या कामाचा कार्यारंभ आदेश क्र. {{work_order_no}}, दिनांक {{work_order_date}} रोजी {{contractor}} यांना देण्यात आला आहे. तथापि, प्रत्यक्ष काम अद्याप सुरू झालेले नाही. नागरिकांची गैरसोय लक्षात घेता काम तातडीने सुरू करण्याबाबत संबंधितांना निर्देश द्यावेत, ही विनंती.',
      '"{{work_name}}" कार्य का कार्यादेश क्र. {{work_order_no}}, दिनांक {{work_order_date}} को {{contractor}} को जारी किया गया था। किंतु स्थल पर कार्य अब तक प्रारंभ नहीं हुआ है। नागरिकों की असुविधा को देखते हुए कृपया ठेकेदार को कार्य तत्काल शुरू करने के निर्देश दें।',
    ),
  },
  {
    id: 'work_delay', cat: 'project',
    title: T('Work is slow or stalled', 'काम रखडले / संथ गतीने', 'कार्य रुका / धीमी गति'),
    fields: [{ key: 'work_name', wide: true }, { key: 'location' }, { key: 'contractor' }, { key: 'problem', type: 'textarea', wide: true }],
    to: T('The Executive Engineer,\n', 'मा. कार्यकारी अभियंता,\n', 'मा. कार्यपालक अभियंता,\n'),
    subject: T('Delay in the work "{{work_name}}"', '"{{work_name}}" या रखडलेल्या कामाबाबत', '"{{work_name}}" कार्य में विलंब बाबत'),
    body: T(
      'The work "{{work_name}}" at {{location}} (contractor: {{contractor}}) is moving very slowly and has now stalled. {{problem}}\n\nI request you to inspect the work, direct the contractor to complete it within the time limit, and inform this office of the action taken.',
      '{{location}} येथील "{{work_name}}" हे काम (ठेकेदार: {{contractor}}) अत्यंत संथ गतीने सुरू असून सध्या रखडले आहे. {{problem}}\n\nतरी सदर कामाची पाहणी करून काम विहित मुदतीत पूर्ण करण्याबाबत ठेकेदारास आवश्यक निर्देश द्यावेत आणि केलेल्या कार्यवाहीबाबत या कार्यालयास कळवावे, ही विनंती.',
      '{{location}} स्थित "{{work_name}}" कार्य (ठेकेदार: {{contractor}}) अत्यंत धीमी गति से चल रहा है और अब रुक गया है। {{problem}}\n\nकृपया कार्य का निरीक्षण कर ठेकेदार को निर्धारित अवधि में कार्य पूर्ण करने के निर्देश दें तथा की गई कार्यवाही से इस कार्यालय को अवगत कराएँ।',
    ),
  },
  {
    id: 'quality_complaint', cat: 'project',
    title: T('Poor quality of work', 'कामाच्या निकृष्ट दर्जाबाबत तक्रार', 'कार्य की घटिया गुणवत्ता की शिकायत'),
    fields: [{ key: 'work_name', wide: true }, { key: 'location' }, { key: 'contractor' }, { key: 'problem', type: 'textarea', wide: true }],
    to: T('The Executive Engineer (Quality Control),\n', 'मा. कार्यकारी अभियंता (गुणवत्ता नियंत्रण),\n', 'मा. कार्यपालक अभियंता (गुणवत्ता नियंत्रण),\n'),
    subject: T('Poor quality of the work "{{work_name}}"', '"{{work_name}}" या कामाच्या निकृष्ट दर्जाबाबत', '"{{work_name}}" कार्य की घटिया गुणवत्ता बाबत'),
    body: T(
      'Citizens have complained about the poor quality of the work "{{work_name}}" at {{location}} (contractor: {{contractor}}). {{problem}}\n\nI request you to get the quality of the work tested, take action against the contractor if the work is not as per the estimate, and send a report of the action taken to this office.',
      '{{location}} येथील "{{work_name}}" या कामाबाबत (ठेकेदार: {{contractor}}) नागरिकांनी निकृष्ट दर्जाच्या तक्रारी केल्या आहेत. {{problem}}\n\nतरी सदर कामाची गुणवत्ता तपासणी करावी, अंदाजपत्रकानुसार काम होत नसल्यास संबंधित ठेकेदारावर कारवाई करावी व केलेल्या कार्यवाहीचा अहवाल या कार्यालयास सादर करावा, ही विनंती.',
      '{{location}} स्थित "{{work_name}}" कार्य (ठेकेदार: {{contractor}}) की घटिया गुणवत्ता की नागरिकों ने शिकायत की है। {{problem}}\n\nकृपया कार्य की गुणवत्ता जाँच कराएँ, प्राक्कलन के अनुसार कार्य न होने पर ठेकेदार पर कार्रवाई करें तथा की गई कार्यवाही का प्रतिवेदन इस कार्यालय को भेजें।',
    ),
  },
  {
    id: 'completion_req', cat: 'project',
    title: T('Completion certificate and handover', 'पूर्णत्व प्रमाणपत्र व हस्तांतरण', 'पूर्णता प्रमाण पत्र व हस्तांतरण'),
    fields: [{ key: 'work_name', wide: true }, { key: 'location' }],
    to: T('The Executive Engineer,\n', 'मा. कार्यकारी अभियंता,\n', 'मा. कार्यपालक अभियंता,\n'),
    subject: T('Completion certificate for "{{work_name}}"', '"{{work_name}}" या पूर्ण झालेल्या कामाचे पूर्णत्व प्रमाणपत्र मिळणेबाबत', '"{{work_name}}" पूर्ण कार्य का पूर्णता प्रमाण पत्र बाबत'),
    body: T(
      'The work "{{work_name}}" at {{location}} has been completed. I request you to carry out the final inspection and send this office the completion certificate, the statement of expenditure and the utilisation certificate. Kindly also hand over the work for public use.',
      '{{location}} येथील "{{work_name}}" हे काम पूर्ण झाले आहे. सदर कामाची अंतिम पाहणी करून पूर्णत्व प्रमाणपत्र, खर्चाचा तपशील व उपयोगिता प्रमाणपत्र या कार्यालयास उपलब्ध करून द्यावे. तसेच काम नागरिकांच्या वापरासाठी हस्तांतरित करण्याची कार्यवाही करावी, ही विनंती.',
      '{{location}} स्थित "{{work_name}}" कार्य पूर्ण हो गया है। कृपया अंतिम निरीक्षण कर पूर्णता प्रमाण पत्र, व्यय विवरण तथा उपयोगिता प्रमाण पत्र इस कार्यालय को उपलब्ध कराएँ एवं कार्य को जनता के उपयोग हेतु हस्तांतरित करें।',
    ),
  },
  {
    id: 'action_taken', cat: 'general',
    title: T('Reply: action taken on a request', 'उत्तर: निवेदनावरील कार्यवाही', 'उत्तर: आवेदन पर की गई कार्यवाही'),
    hint: T('Tell a citizen or group what the office has done', 'नागरिक / संस्थेला केलेल्या कार्यवाहीची माहिती', 'नागरिक / संस्था को की गई कार्यवाही की जानकारी'),
    fields: [{ key: 'citizen_name' }, { key: 'citizen_address' }, { key: 'their_date', type: 'date' }, { key: 'their_subject', wide: true }, { key: 'action_detail', type: 'textarea', wide: true }],
    to: T('{{citizen_name}},\n{{citizen_address}}', '{{citizen_name}},\n{{citizen_address}}', '{{citizen_name}},\n{{citizen_address}}'),
    subject: T('Action taken on your request', 'आपल्या निवेदनावरील कार्यवाहीबाबत', 'आपके आवेदन पर की गई कार्यवाही बाबत'),
    salutation: T('Namaskar,', 'सप्रेम नमस्कार,', 'सादर नमस्कार,'),
    body: T(
      'With reference to your request dated {{their_date}} regarding "{{their_subject}}", this office has taken the following action:\n\n{{action_detail}}\n\nWe will keep you informed of further progress.',
      'आपण दिनांक {{their_date}} रोजी "{{their_subject}}" याबाबत दिलेल्या निवेदनाच्या अनुषंगाने या कार्यालयाकडून खालीलप्रमाणे कार्यवाही करण्यात आली आहे:\n\n{{action_detail}}\n\nपुढील कार्यवाहीबाबत आपणास वेळोवेळी अवगत करण्यात येईल.',
      'आपके दिनांक {{their_date}} के "{{their_subject}}" विषयक आवेदन के संदर्भ में इस कार्यालय द्वारा निम्नलिखित कार्यवाही की गई है:\n\n{{action_detail}}\n\nआगे की प्रगति से आपको अवगत कराया जाता रहेगा।',
    ),
  },

  // ---------- RTI ----------
  {
    id: 'rti_application', cat: 'rti',
    title: T('RTI application, section 6(1)', 'माहिती अधिकार अर्ज, कलम ६(१)', 'सूचना का अधिकार आवेदन, धारा 6(1)'),
    hint: T('One subject per application. Maharashtra asks for about 150 words.', 'एका अर्जात एकच विषय. महाराष्ट्रात साधारण १५० शब्दांची मर्यादा.', 'एक आवेदन में एक ही विषय रखें।'),
    fields: [{ key: 'public_authority', wide: true }, { key: 'applicant_name' }, { key: 'applicant_address', wide: true }, { key: 'rti_subject', wide: true }, { key: 'period' }, { key: 'information_sought', type: 'textarea', wide: true }, { key: 'fee_detail', wide: true }],
    to: T('The Public Information Officer,\n{{public_authority}}', 'जन माहिती अधिकारी,\n{{public_authority}}', 'लोक सूचना अधिकारी,\n{{public_authority}}'),
    subject: T('Application for information under section 6(1) of the Right to Information Act, 2005', 'माहितीचा अधिकार अधिनियम, २००५ च्या कलम ६(१) अन्वये माहिती मिळणेबाबत अर्ज', 'सूचना का अधिकार अधिनियम, 2005 की धारा 6(1) के अंतर्गत सूचना हेतु आवेदन'),
    body: T(
      '1. Full name of the applicant: {{applicant_name}}\n2. Address: {{applicant_address}}\n3. Subject of the information: {{rti_subject}}\n4. Period: {{period}}\n5. Information required:\n{{information_sought}}\n6. Form: certified copies, by post\n7. Application fee: {{fee_detail}}\n\nI am a citizen of India. I request you to provide the above information within the time limit under the Right to Information Act, 2005.',
      '१. अर्जदाराचे पूर्ण नाव: {{applicant_name}}\n२. पत्ता: {{applicant_address}}\n३. माहितीचा विषय: {{rti_subject}}\n४. माहितीचा कालावधी: {{period}}\n५. आवश्यक माहितीचे वर्णन:\n{{information_sought}}\n६. माहिती कशा स्वरूपात हवी: साक्षांकित प्रती, टपालाने\n७. अर्ज शुल्क: {{fee_detail}}\n\nमी भारताचा नागरिक आहे. वरील माहिती माहितीचा अधिकार अधिनियम, २००५ अंतर्गत विहित मुदतीत उपलब्ध करून द्यावी, ही विनंती.',
      '1. आवेदक का पूरा नाम: {{applicant_name}}\n2. पता: {{applicant_address}}\n3. सूचना का विषय: {{rti_subject}}\n4. अवधि: {{period}}\n5. वांछित सूचना:\n{{information_sought}}\n6. सूचना का स्वरूप: प्रमाणित प्रतियाँ, डाक द्वारा\n7. आवेदन शुल्क: {{fee_detail}}\n\nमैं भारत का नागरिक हूँ। कृपया उपरोक्त सूचना सूचना का अधिकार अधिनियम, 2005 के अंतर्गत निर्धारित समय सीमा में उपलब्ध कराएँ।',
    ),
  },
  {
    id: 'rti_first_appeal', cat: 'rti',
    title: T('RTI first appeal, section 19(1)', 'माहिती अधिकार प्रथम अपील, कलम १९(१)', 'सूचना का अधिकार प्रथम अपील, धारा 19(1)'),
    hint: T('Within 30 days of the reply, or of the reply falling due', 'उत्तर मिळाल्यापासून किंवा मुदत संपल्यापासून ३० दिवसांत', 'उत्तर मिलने या समय सीमा बीतने के 30 दिन में'),
    fields: [{ key: 'public_authority', wide: true }, { key: 'applicant_name' }, { key: 'applicant_address', wide: true }, { key: 'rti_date', type: 'date' }, { key: 'rti_subject', wide: true }, { key: 'pio_reply' }, { key: 'appeal_grounds', type: 'textarea', wide: true }],
    to: T('The First Appellate Authority,\n{{public_authority}}', 'प्रथम अपिलीय अधिकारी,\n{{public_authority}}', 'प्रथम अपीलीय अधिकारी,\n{{public_authority}}'),
    subject: T('First appeal under section 19(1) of the Right to Information Act, 2005', 'माहितीचा अधिकार अधिनियम, २००५ च्या कलम १९(१) अन्वये प्रथम अपील', 'सूचना का अधिकार अधिनियम, 2005 की धारा 19(1) के अंतर्गत प्रथम अपील'),
    body: T(
      '1. Name and address of the appellant: {{applicant_name}}, {{applicant_address}}\n2. Office of the Public Information Officer: {{public_authority}}\n3. Date of the RTI application: {{rti_date}}\n4. Subject of the information: {{rti_subject}}\n5. Reply of the Public Information Officer: {{pio_reply}}\n6. Grounds of appeal:\n{{appeal_grounds}}\n7. Relief sought: direct the Public Information Officer to provide the complete information free of charge.\n\nEnclosures: copy of the RTI application, copy of the reply (if any).',
      '१. अपीलकर्त्याचे नाव व पत्ता: {{applicant_name}}, {{applicant_address}}\n२. जन माहिती अधिकाऱ्याचे कार्यालय: {{public_authority}}\n३. माहिती अर्जाचा दिनांक: {{rti_date}}\n४. मागितलेल्या माहितीचा विषय: {{rti_subject}}\n५. जन माहिती अधिकाऱ्याचे उत्तर: {{pio_reply}}\n६. अपिलाची कारणे:\n{{appeal_grounds}}\n७. विनंती: मागितलेली संपूर्ण माहिती विनामूल्य उपलब्ध करून देण्याचे आदेश जन माहिती अधिकाऱ्यास द्यावेत.\n\nसोबत: माहिती अर्जाची प्रत, उत्तराची प्रत (असल्यास).',
      '1. अपीलकर्ता का नाम व पता: {{applicant_name}}, {{applicant_address}}\n2. लोक सूचना अधिकारी का कार्यालय: {{public_authority}}\n3. आवेदन की तारीख: {{rti_date}}\n4. सूचना का विषय: {{rti_subject}}\n5. लोक सूचना अधिकारी का उत्तर: {{pio_reply}}\n6. अपील के आधार:\n{{appeal_grounds}}\n7. प्रार्थना: लोक सूचना अधिकारी को पूर्ण सूचना निःशुल्क उपलब्ध कराने का आदेश दें।\n\nसंलग्न: आवेदन की प्रति, उत्तर की प्रति (यदि हो)।',
    ),
  },
  {
    id: 'rti_second_appeal', cat: 'rti',
    title: T('RTI second appeal, section 19(3)', 'माहिती अधिकार द्वितीय अपील, कलम १९(३)', 'सूचना का अधिकार द्वितीय अपील, धारा 19(3)'),
    hint: T('To the State Information Commission, within 90 days', 'राज्य माहिती आयोगाकडे, ९० दिवसांत', 'राज्य सूचना आयोग को, 90 दिन में'),
    fields: [{ key: 'public_authority', wide: true }, { key: 'applicant_name' }, { key: 'applicant_address', wide: true }, { key: 'rti_date', type: 'date' }, { key: 'rti_subject', wide: true }, { key: 'first_appeal_date', type: 'date' }, { key: 'faa_order' }, { key: 'appeal_grounds', type: 'textarea', wide: true }],
    to: T('The State Information Commissioner,\nState Information Commission,\n', 'मा. राज्य माहिती आयुक्त,\nराज्य माहिती आयोग,\n', 'मा. राज्य सूचना आयुक्त,\nराज्य सूचना आयोग,\n'),
    subject: T('Second appeal under section 19(3) of the Right to Information Act, 2005', 'माहितीचा अधिकार अधिनियम, २००५ च्या कलम १९(३) अन्वये द्वितीय अपील', 'सूचना का अधिकार अधिनियम, 2005 की धारा 19(3) के अंतर्गत द्वितीय अपील'),
    body: T(
      '1. Name and address of the appellant: {{applicant_name}}, {{applicant_address}}\n2. Public authority: {{public_authority}}\n3. Date of the RTI application: {{rti_date}}\n4. Subject of the information: {{rti_subject}}\n5. Date of the first appeal: {{first_appeal_date}}\n6. Order of the First Appellate Authority: {{faa_order}}\n7. Grounds of appeal:\n{{appeal_grounds}}\n8. Relief sought: direct the Public Information Officer to provide the complete information free of charge, and take action under section 20 of the Act for the delay.\n\nEnclosures: copies of the application, the reply, the first appeal and the order (if any).',
      '१. अपीलकर्त्याचे नाव व पत्ता: {{applicant_name}}, {{applicant_address}}\n२. सार्वजनिक प्राधिकरण: {{public_authority}}\n३. माहिती अर्जाचा दिनांक: {{rti_date}}\n४. मागितलेल्या माहितीचा विषय: {{rti_subject}}\n५. प्रथम अपिलाचा दिनांक: {{first_appeal_date}}\n६. प्रथम अपिलीय अधिकाऱ्याचा आदेश: {{faa_order}}\n७. अपिलाची कारणे:\n{{appeal_grounds}}\n८. विनंती: मागितलेली संपूर्ण माहिती विनामूल्य देण्याचे आदेश जन माहिती अधिकाऱ्यास द्यावेत, तसेच विलंबाबाबत अधिनियमाच्या कलम २० अन्वये कार्यवाही करावी.\n\nसोबत: अर्ज, उत्तर, प्रथम अपील व आदेश (असल्यास) यांच्या प्रती.',
      '1. अपीलकर्ता का नाम व पता: {{applicant_name}}, {{applicant_address}}\n2. लोक प्राधिकरण: {{public_authority}}\n3. आवेदन की तारीख: {{rti_date}}\n4. सूचना का विषय: {{rti_subject}}\n5. प्रथम अपील की तारीख: {{first_appeal_date}}\n6. प्रथम अपीलीय अधिकारी का आदेश: {{faa_order}}\n7. अपील के आधार:\n{{appeal_grounds}}\n8. प्रार्थना: लोक सूचना अधिकारी को पूर्ण सूचना निःशुल्क देने का आदेश दें तथा विलंब हेतु अधिनियम की धारा 20 के अंतर्गत कार्यवाही करें।\n\nसंलग्न: आवेदन, उत्तर, प्रथम अपील व आदेश (यदि हो) की प्रतियाँ।',
    ),
  },
  {
    id: 'general', cat: 'general',
    title: T('Blank letter (write your own)', 'साधे पत्र (स्वतः लिहा)', 'सादा पत्र (स्वयं लिखें)'),
    fields: [{ key: 'content', type: 'textarea', wide: true }],
    subject: T('', '', ''),
    body: T('{{content}}', '{{content}}', '{{content}}'),
  },
];

export const tplById = (id?: string | null) => TEMPLATES.find((t) => t.id === id);

/** Replace {{key}} with values; empty values become a visible [label] blank to fill. */
export function fill(text: string, values: Record<string, string>, lang: Lang): string {
  return text.replace(/\{\{(\w+)\}\}/g, (_, k: string) => {
    const v = values[k];
    if (v !== undefined && v !== null && String(v).trim() !== '') return String(v);
    return `[${FIELD_LABELS[k]?.[lang] ?? k.replace(/_/g, ' ')}]`;
  });
}

export const fieldLabel = (key: string, lang: Lang) => FIELD_LABELS[key]?.[lang] ?? key.replace(/_/g, ' ');

/** The follow-up sequence, in order: what a letter's 1st, 2nd, 3rd and later follow-ups are (Round 5, work part). */
export const FOLLOW_STEPS = ['reminder', 'reminder_2', 'reminder_final', 'escalation'] as const;
export const isFollowStep = (id?: string | null) => !!id && (FOLLOW_STEPS as readonly string[]).includes(id);
