// Words of the team screens (Team page, member sheet, access editor, hand over, join page), in three languages.
import { T, type Lang } from '../../../shared/library/types';
import { formatDate } from '../../lib/format';
import type { Access, AccessLevel, AccessPart, Role, StaffType } from '../../../shared/access';

export const uiLang = (lang: string): Lang => (lang === 'mr' || lang === 'hi' ? lang : 'en');

export const ROLE_W: Record<Role, ReturnType<typeof T>> = {
  leader: T('Leader', 'नेते', 'नेता'),
  pa: T('PA / office head', 'स्वीय सहायक / कार्यालय प्रमुख', 'निजी सहायक / कार्यालय प्रमुख'),
  staff: T('Office staff', 'कार्यालय कर्मचारी', 'कार्यालय कर्मचारी'),
  associate: T('Field associate', 'क्षेत्रीय सहकारी', 'क्षेत्रीय सहयोगी'),
  accountant: T('Accountant', 'लेखापाल', 'लेखाकार'),
};
export const ROLE_ABOUT: Record<Role, ReturnType<typeof T>> = {
  leader: T('Full access, including the cash book', 'सर्व काही, रोख वहीसह', 'सब कुछ, रोकड़ बही सहित'),
  pa: T('Everything except the cash book', 'रोख वही सोडून सर्व काही', 'रोकड़ बही छोड़कर सब कुछ'),
  staff: T('Issues, darbar, works, papers, letters, events', 'तक्रारी, दरबार, कामे, कागदपत्रे, पत्रे, कार्यक्रम', 'शिकायतें, दरबार, काम, काग़ज़, पत्र, कार्यक्रम'),
  associate: T('Issues, darbar, citizens and tasks', 'तक्रारी, दरबार, नागरिक आणि कामे', 'शिकायतें, दरबार, नागरिक और कार्य'),
  accountant: T('Cash book plus office records', 'रोख वही आणि कार्यालयाच्या नोंदी', 'रोकड़ बही और कार्यालय के रिकॉर्ड'),
};

export const PART_W: Record<AccessPart, { name: ReturnType<typeof T>; inside: ReturnType<typeof T> }> = {
  public: {
    name: T('Complaints and people', 'तक्रारी व लोक', 'शिकायतें व लोग'),
    inside: T('Issues, Janata Darbar, citizens, schemes help, camps, relief', 'तक्रारी, जनता दरबार, नागरिक, योजना मदत, शिबिरे, मदतकार्य', 'शिकायतें, जनता दरबार, नागरिक, योजना मदद, शिविर, राहत'),
  },
  works: {
    name: T('Projects and departments', 'प्रकल्प व विभाग', 'परियोजनाएँ व विभाग'),
    inside: T('Projects, departments, officers, funds, GRs, RTI, assembly work, achievements', 'प्रकल्प, विभाग, अधिकारी, निधी, शासन निर्णय, माहिती अधिकार, विधिमंडळ काम, कामगिरी', 'परियोजनाएँ, विभाग, अधिकारी, निधि, शासन निर्णय, RTI, विधानसभा काम, उपलब्धियाँ'),
  },
  papers: {
    name: T('Letters and inward-outward', 'पत्रे व आवक-जावक', 'पत्र व आवक-जावक'),
    inside: T('Letters, inward/outward register, saving scanned papers', 'पत्रे, आवक/जावक नोंदवही, स्कॅन केलेले कागद जतन करणे', 'पत्र, आवक/जावक रजिस्टर, स्कैन किए काग़ज़ सहेजना'),
  },
  calendar: {
    name: T('Tasks, calendar and travel', 'कामे, दिनदर्शिका व प्रवास', 'कार्य, कैलेंडर व यात्रा'),
    inside: T('Tasks and reminders, events, vehicle trips', 'कामे व आठवणी, कार्यक्रम, वाहन प्रवास', 'कार्य व रिमाइंडर, कार्यक्रम, वाहन यात्राएँ'),
  },
  party: {
    name: T('Party and election', 'पक्ष व निवडणूक', 'पार्टी व चुनाव'),
    inside: T('Karyakartas, party work, booths, surveys, hoardings, media', 'कार्यकर्ते, पक्षाचे काम, बूथ, सर्वेक्षण, होर्डिंग, माध्यमे', 'कार्यकर्ता, पार्टी का काम, बूथ, सर्वे, होर्डिंग, मीडिया'),
  },
  money: {
    name: T('Accounts', 'हिशोब', 'हिसाब'),
    inside: T('Cash book, donations, salaries, election expenses (records only)', 'रोख वही, देणग्या, पगार, निवडणूक खर्च (फक्त नोंदी)', 'रोकड़ बही, दान, वेतन, चुनाव खर्च (केवल रिकॉर्ड)'),
  },
  personal: {
    name: T("Leader's personal", 'नेत्यांचे वैयक्तिक', 'नेता का निजी'),
    inside: T('Family papers, legal cases', 'कौटुंबिक कागदपत्रे, न्यायालयीन प्रकरणे', 'पारिवारिक काग़ज़, क़ानूनी मामले'),
  },
};

export const LEVEL_W: Record<AccessLevel, { name: ReturnType<typeof T>; about: ReturnType<typeof T> }> = {
  0: { name: T('None', 'नाही', 'नहीं'), about: T('Cannot see this part', 'हा भाग दिसत नाही', 'यह हिस्सा नहीं दिखता') },
  1: { name: T('View', 'पाहणे', 'देखना'), about: T('Can see, cannot change', 'पाहू शकतात, बदलू शकत नाहीत', 'देख सकते हैं, बदल नहीं सकते') },
  2: { name: T('Add & edit', 'जोडणे-बदल', 'जोड़ें-बदलें'), about: T('Can add and change entries', 'नोंदी जोडू व बदलू शकतात', 'प्रविष्टियाँ जोड़ और बदल सकते हैं') },
};

export const STAFF_W: Record<StaffType, { name: ReturnType<typeof T>; chip: ReturnType<typeof T> }> = {
  govt: { name: T('Government staff', 'शासकीय कर्मचारी', 'सरकारी कर्मचारी'), chip: T('Govt.', 'शासकीय', 'सरकारी') },
  private: { name: T('Private staff', 'खाजगी कर्मचारी', 'निजी कर्मचारी'), chip: T('Private', 'खाजगी', 'निजी') },
};

/** Post chips under the "post" box: the words in the current language fill the box; the role follows if not chosen yet. */
export const POSTS: { w: ReturnType<typeof T>; role: Role; access?: Access }[] = [
  { w: T('Personal Assistant', 'स्वीय सहायक', 'निजी सहायक'), role: 'pa' },
  { w: T('Private Secretary', 'खाजगी सचिव', 'निजी सचिव'), role: 'pa' },
  { w: T('Office head', 'कार्यालय प्रमुख', 'कार्यालय प्रमुख'), role: 'pa' },
  { w: T('Computer operator', 'संगणक चालक', 'कंप्यूटर ऑपरेटर'), role: 'staff' },
  { w: T('Clerk', 'लिपिक', 'लिपिक'), role: 'staff' },
  // A driver sees tasks, the calendar and vehicle trips only.
  { w: T('Driver', 'वाहनचालक', 'ड्राइवर'), role: 'associate', access: { public: 0, works: 0, calendar: 2 } },
];

export const W = {
  team: T('Team', 'टीम', 'टीम'),
  subtitle: T('Your PA, staff, field associates and accountant. Each person sees only what they need.', 'तुमचे स्वीय सहायक, कर्मचारी, क्षेत्रीय सहकारी आणि लेखापाल. प्रत्येकाला गरजेपुरतेच दिसते.', 'आपके निजी सहायक, कर्मचारी, क्षेत्रीय सहयोगी और लेखाकार. हर व्यक्ति को उतना ही दिखता है जितना ज़रूरी है.'),
  add: T('Add team member', 'टीम सदस्य जोडा', 'टीम सदस्य जोड़ें'),
  empty: T('Add your PA and staff here. They get a link to join, and log in with their mobile number and password.', 'तुमचे स्वीय सहायक व कर्मचारी इथे जोडा. त्यांना सामील होण्याची लिंक मिळते, आणि ते मोबाईल नंबर व पासवर्डने लॉग इन करतात.', 'अपने निजी सहायक व कर्मचारी यहाँ जोड़ें. उन्हें जुड़ने का लिंक मिलता है, और वे मोबाइल नंबर व पासवर्ड से लॉग इन करते हैं.'),
  you: T('you', 'तुम्ही', 'आप'),
  waiting: T('Waiting for approval', 'मंजुरीच्या प्रतीक्षेत', 'मंज़ूरी की प्रतीक्षा में'),
  waitingCode: T('Asked to join with the office code', 'कार्यालय कोडने सामील होण्याची विनंती', 'कार्यालय कोड से जुड़ने का अनुरोध'),
  waitingLink: T('Joined from a link with another mobile number', 'दुसऱ्या मोबाईल नंबरने लिंकवरून सामील', 'दूसरे मोबाइल नंबर से लिंक द्वारा जुड़े'),
  invitedAs: (n: string) => T(`Invited as ${n}`, `${n} म्हणून आमंत्रित`, `${n} के रूप में आमंत्रित`),
  bySupport: T('Added by Neta App support', 'नेता ॲप सहाय्य टीमने जोडले', 'नेता ऐप सहायता टीम ने जोड़ा'),
  approve: T('Approve', 'मंजुरी द्या', 'मंज़ूरी दें'),
  approveSend: T('Approve and send link', 'मंजुरी द्या व लिंक पाठवा', 'मंज़ूरी दें व लिंक भेजें'),
  decline: T('Decline', 'नाकारा', 'अस्वीकार करें'),
  declineAsk: T('Decline this request?', 'ही विनंती नाकारायची?', 'यह अनुरोध अस्वीकार करें?'),
  approved: T('Approved', 'मंजुरी दिली', 'मंज़ूरी दी'),
  invites: T('Links sent, not joined yet', 'लिंक पाठवली, अजून सामील नाहीत', 'लिंक भेजा, अभी जुड़े नहीं'),
  expired: T('Link too old', 'लिंकची वेळ संपली', 'लिंक का समय ख़त्म'),
  validTill: (d: string) => T(`Link works till ${d}`, `लिंक ${d} पर्यंत चालेल`, `लिंक ${d} तक चलेगा`),
  sendAgain: T('Send link again', 'लिंक पुन्हा पाठवा', 'लिंक फिर भेजें'),
  cancelInvite: T('Cancel invitation', 'आमंत्रण रद्द करा', 'आमंत्रण रद्द करें'),
  cancelAsk: T('Cancel this invitation? The link stops working.', 'हे आमंत्रण रद्द करायचे? लिंक चालणार नाही.', 'यह आमंत्रण रद्द करें? लिंक काम नहीं करेगा.'),
  handoverTo: (n: string) => T(`Hand over from ${n}`, `${n} यांच्याकडून पदभार`, `${n} से पदभार`),
  edit: T('Edit', 'बदला', 'बदलें'),
  handover: T('Hand over charge', 'पदभार सोपवा', 'पदभार सौंपें'),
  remove: T('Remove from office', 'कार्यालयातून काढा', 'कार्यालय से हटाएँ'),
  more: T('More', 'अधिक', 'और'),
  former: T('Former team members', 'आधीचे टीम सदस्य', 'पूर्व टीम सदस्य'),
  formerNone: T('Nobody has left the team yet.', 'अजून कोणीही टीम सोडलेली नाही.', 'अभी तक किसी ने टीम नहीं छोड़ी.'),
  // The order note as typed; "order" is put in front unless the note already starts with it.
  handedOver: (n: string, d: string, order: string | null) => {
    const o = (w: string) => (!order ? '' : ` · ${/^(order|आदेश)/i.test(order) ? order : `${w} ${order}`}`);
    return T(`Handed over to ${n} on ${d}${o('order')}`, `${d} रोजी ${n} यांना पदभार सोपवला${o('आदेश')}`, `${d} को ${n} को पदभार सौंपा${o('आदेश')}`);
  },
  removedOn: (d: string) => T(`Removed on ${d}`, `${d} रोजी काढले`, `${d} को हटाया गया`),
  fromTo: (a: string, b: string) => T(`${a} to ${b}`, `${a} ते ${b}`, `${a} से ${b}`),
  joinCode: T('Join with office code', 'कार्यालय कोडने सामील व्हा', 'कार्यालय कोड से जुड़ें'),
  joinCodeAbout: T('Office code: share it with staff so they can ask to join. You approve each request.', 'कार्यालय कोड: कर्मचाऱ्यांना द्या, म्हणजे ते सामील होण्याची विनंती करू शकतील. प्रत्येक विनंतीला तुम्ही मंजुरी देता.', 'कार्यालय कोड: कर्मचारियों को दें, ताकि वे जुड़ने का अनुरोध कर सकें. हर अनुरोध को आप मंज़ूरी देते हैं.'),
  copyInvite: T('Copy invite message', 'आमंत्रण संदेश कॉपी करा', 'आमंत्रण संदेश कॉपी करें'),
  copied: T('Copied', 'कॉपी केले', 'कॉपी हुआ'),
  newCode: T('New code', 'नवीन कोड', 'नया कोड'),
  newCodeAsk: T('Make a new code? The old code will stop working.', 'नवीन कोड बनवायचा? जुना कोड चालणार नाही.', 'नया कोड बनाएँ? पुराना कोड काम नहीं करेगा.'),
  rolesAbout: T('What each role can do', 'प्रत्येक भूमिकेला काय करता येते', 'हर भूमिका क्या कर सकती है'),
  support: T('Changes by Neta App support', 'नेता ॲप सहाय्य टीमने केलेले बदल', 'नेता ऐप सहायता टीम के बदलाव'),
  ownAccess: T('Own access', 'वेगळा प्रवेश', 'अलग प्रवेश'),
  accessBad: T('Access could not be read: view only until it is set again', 'प्रवेश वाचता आला नाही: पुन्हा ठरवेपर्यंत फक्त पाहता येईल', 'प्रवेश पढ़ा नहीं जा सका: फिर से तय होने तक केवल देख सकते हैं'),
  // Member sheet
  addTitle: T('Add team member', 'टीम सदस्य जोडा', 'टीम सदस्य जोड़ें'),
  editTitle: (n: string) => T(`Change ${n}`, `${n} यांच्यात बदल`, `${n} में बदलाव`),
  approveTitle: (n: string) => T(`Approve ${n}`, `${n} यांना मंजुरी`, `${n} को मंज़ूरी`),
  name: T('Name', 'नाव', 'नाम'),
  mobile: T('Mobile number', 'मोबाईल नंबर', 'मोबाइल नंबर'),
  mobileFixed: T('The mobile number is the person\'s own log-in and cannot be changed here.', 'मोबाईल नंबर हे त्या व्यक्तीचे स्वतःचे लॉग इन आहे, ते इथे बदलता येत नाही.', 'मोबाइल नंबर उस व्यक्ति का अपना लॉग इन है, इसे यहाँ बदला नहीं जा सकता.'),
  post: T('Designation in office', 'कार्यालयातील हुद्दा', 'कार्यालय में पद-नाम'),
  postHint: T('e.g. Personal Assistant, Computer operator, Driver', 'उदा. स्वीय सहायक, संगणक चालक, वाहनचालक', 'जैसे निजी सहायक, कंप्यूटर ऑपरेटर, ड्राइवर'),
  staffType: T('Type of staff', 'कर्मचाऱ्याचा प्रकार', 'कर्मचारी का प्रकार'),
  role: T('Role', 'भूमिका', 'भूमिका'),
  canSee: T('What they can see', 'त्यांना काय दिसेल', 'उन्हें क्या दिखेगा'),
  usualFor: (r: string) => T(`Usual for ${r}`, `${r} साठी नेहमीचे`, `${r} के लिए सामान्य`),
  changedFor: T('Changed for this person', 'या व्यक्तीसाठी बदलले', 'इस व्यक्ति के लिए बदला'),
  change: T('Change what they can see', 'त्यांना काय दिसेल ते बदला', 'उन्हें क्या दिखेगा, बदलें'),
  hideChange: T('Close', 'बंद करा', 'बंद करें'),
  moreOptions: T('More options', 'आणखी पर्याय', 'और विकल्प'),
  area: T('Area of work', 'कामाचा भाग', 'काम का क्षेत्र'),
  areaHint: T('e.g. Ward 4', 'उदा. प्रभाग 4', 'जैसे वार्ड 4'),
  addBtn: T('Add', 'जोडा', 'जोड़ें'),
  save: T('Save', 'जतन करा', 'सहेजें'),
  saved: T('Saved', 'जतन केले', 'सहेजा गया'),
  wait: T('Please wait…', 'कृपया थांबा…', 'कृपया रुकें…'),
  cancel: T('Cancel', 'रद्द करा', 'रद्द करें'),
  close: T('Close', 'बंद करा', 'बंद करें'),
  required: T('Enter the name and a 10-digit mobile number.', 'नाव आणि 10 अंकी मोबाईल नंबर लिहा.', 'नाम और 10 अंकों का मोबाइल नंबर लिखें.'),
  inTeam: T('This mobile number is already in the team.', 'हा मोबाईल नंबर आधीच टीममध्ये आहे.', 'यह मोबाइल नंबर पहले से टीम में है.'),
  heldBack: (parts: string) => T(`${parts}: you cannot give more than you have yourself. The leader can give more later.`, `${parts}: तुमच्याकडे आहे त्यापेक्षा जास्त तुम्ही देऊ शकत नाही. नेते नंतर जास्त देऊ शकतात.`, `${parts}: आपके पास जितना है उससे ज़्यादा आप नहीं दे सकते. नेता बाद में ज़्यादा दे सकते हैं.`),
  // Access editor
  usual: T('usual', 'नेहमीचे', 'सामान्य'),
  backToUsual: T('Back to the usual for this role', 'या भूमिकेचे नेहमीचे परत आणा', 'इस भूमिका का सामान्य वापस लाएँ'),
  govtNote: T('Government staff usually may not do party work under service conduct rules, so party, accounts and the leader\'s personal papers are off. Turn on only if allowed.', 'शासकीय कर्मचाऱ्यांना सेवा वर्तणूक नियमांनुसार सहसा पक्षाचे काम करता येत नाही, म्हणून पक्ष, हिशोब व नेत्यांची वैयक्तिक कागदपत्रे बंद आहेत. परवानगी असेल तरच सुरू करा.', 'सरकारी कर्मचारियों को सेवा आचरण नियमों के तहत आम तौर पर पार्टी का काम करने की अनुमति नहीं होती, इसलिए पार्टी, हिसाब और नेता के निजी काग़ज़ बंद हैं. अनुमति हो तभी चालू करें.'),
  aboveOwn: T('Greyed buttons are more than you have yourself.', 'राखाडी बटणे तुमच्या स्वतःच्या प्रवेशापेक्षा जास्त आहेत.', 'धूसर बटन आपके अपने प्रवेश से ज़्यादा हैं.'),
  allNone: T('With everything at None this person sees only the home page and the team.', 'सर्व "नाही" असल्यास या व्यक्तीला फक्त मुख्य पान व टीम दिसेल.', 'सब "नहीं" होने पर इस व्यक्ति को केवल मुख्य पेज और टीम दिखेगी.'),
  // After adding: the link
  ready: (n: string) => T(`Ready. Send the link to ${n} on WhatsApp.`, `तयार. ${n} यांना WhatsApp वर लिंक पाठवा.`, `तैयार. ${n} को WhatsApp पर लिंक भेजें.`),
  linkAbout: T('The link works once, for 7 days. The person opens it, makes a password, and logs in with their mobile number from then on.', 'लिंक एकदाच, 7 दिवस चालते. ती व्यक्ती लिंक उघडून पासवर्ड बनवते, आणि पुढे मोबाईल नंबरने लॉग इन करते.', 'लिंक एक बार, 7 दिन चलता है. वह व्यक्ति लिंक खोलकर पासवर्ड बनाता है, और आगे मोबाइल नंबर से लॉग इन करता है.'),
  sendWa: T('Send on WhatsApp', 'WhatsApp वर पाठवा', 'WhatsApp पर भेजें'),
  copyLink: T('Copy link', 'लिंक कॉपी करा', 'लिंक कॉपी करें'),
  waText: (office: string, link: string) => T(
    `You are added to the team of ${office} on the Neta App. Open this link to join (it works once, for 7 days): ${link}`,
    `तुम्हाला नेता ॲपवर ${office} च्या टीममध्ये जोडले आहे. सामील होण्यासाठी ही लिंक उघडा (एकदाच, 7 दिवस चालते): ${link}`,
    `आपको नेता ऐप पर ${office} की टीम में जोड़ा गया है. जुड़ने के लिए यह लिंक खोलें (एक बार, 7 दिन चलता है): ${link}`,
  ),
  // Hand over and remove
  handoverTitle: (post: string) => T(`Hand over charge of ${post}`, `${post} पदाचा पदभार सोपवा`, `${post} पद का पदभार सौंपें`),
  newName: T("New person's name", 'नवीन व्यक्तीचे नाव', 'नए व्यक्ति का नाम'),
  newMobile: T("New person's mobile", 'नवीन व्यक्तीचा मोबाईल', 'नए व्यक्ति का मोबाइल'),
  hDate: T('Handover date', 'पदभार दिनांक', 'पदभार तारीख'),
  order: T('Order no. and date, or a note', 'आदेश क्र. व दिनांक, किंवा टीप', 'आदेश क्र. व तारीख, या टिप्पणी'),
  willHappen: T('What will happen', 'काय होईल', 'क्या होगा'),
  loseNow: (n: string) => T(`${n} will lose access to this office at once.`, `${n} यांचा या कार्यालयातील प्रवेश लगेच बंद होईल.`, `${n} का इस कार्यालय में प्रवेश तुरंत बंद होगा.`),
  goesTo: (c: string) => T(
    `Their designation, access and open work go to the new person when they join: ${c}.`,
    `त्यांचा हुद्दा, प्रवेश व अपूर्ण कामे नवीन व्यक्ती सामील झाल्यावर त्यांच्याकडे जातील: ${c}.`,
    `उनका पद-नाम, प्रवेश और अधूरे काम नए व्यक्ति के जुड़ने पर उन्हें मिलेंगे: ${c}.`,
  ),
  stays: (n: string) => T(`Everything done so far stays, with ${n}'s name on it.`, `आतापर्यंत केलेले सर्व ${n} यांच्या नावाने तसेच राहील.`, `अब तक किया सब कुछ ${n} के नाम से वैसा ही रहेगा.`),
  counts: (i: number, w: number, t: number) => T(
    `${i} open complaints, ${w} open projects, ${t} pending tasks`,
    `${i} अपूर्ण तक्रारी, ${w} अपूर्ण प्रकल्प, ${t} बाकी कामे`,
    `${i} खुली शिकायतें, ${w} खुली परियोजनाएँ, ${t} बाकी कार्य`,
  ),
  handoverNow: T('Hand over now', 'आता पदभार सोपवा', 'अभी पदभार सौंपें'),
  handedDone: T('Charge handed over', 'पदभार सोपवला', 'पदभार सौंपा गया'),
  removeTitle: (n: string) => T(`Remove ${n} from the office?`, `${n} यांना कार्यालयातून काढायचे?`, `${n} को कार्यालय से हटाएँ?`),
  removeAbout: T('They lose access at once. Everything they did stays, with their name on it.', 'त्यांचा प्रवेश लगेच बंद होईल. त्यांनी केलेले सर्व त्यांच्या नावाने तसेच राहील.', 'उनका प्रवेश तुरंत बंद होगा. उन्होंने जो किया वह उनके नाम से वैसा ही रहेगा.'),
  giveTo: T('Give their open work to', 'त्यांची अपूर्ण कामे कोणाकडे द्यायची', 'उनके अधूरे काम किसे दें'),
  nobody: T('Nobody for now', 'सध्या कोणालाही नाही', 'अभी किसी को नहीं'),
  removeNow: T('Remove', 'काढा', 'हटाएँ'),
  removed: T('Removed from the office', 'कार्यालयातून काढले', 'कार्यालय से हटाया गया'),
};

/** A day as "12 Mar 2026" in the person's language (times from the server are UTC: the India date is shown). */
export const fmtDay = (iso: string | null | undefined, L: Lang) => {
  if (!iso) return '';
  let day = iso.slice(0, 10);
  if (iso.length > 10) {
    const t = Date.parse(iso.replace(' ', 'T') + (/[zZ]|[+-]\d\d:?\d\d$/.test(iso) ? '' : 'Z'));
    if (!isNaN(t)) day = new Date(t + 5.5 * 3600e3).toISOString().slice(0, 10);
  }
  return formatDate(day, L, 'long');
};
