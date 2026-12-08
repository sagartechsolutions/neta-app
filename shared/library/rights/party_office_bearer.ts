// What a party office bearer (district, taluka or city president, secretary, cell head, booth head) may and must do.
// Checked on 2026-12-08 against: the Representation of the People Act 1951 (India Code), Income-tax Act 2025 Schedule VIII,
// Election Commission guidelines (2014) and letter (2 April 2026) on party funds, Noise Pollution Rules 2000,
// Bombay High Court order of 22 September 2026, Religious Institutions (Prevention of Misuse) Act 1988,
// Prevention of Corruption Act 1988 (India Code), RTI Act 2005, and a police table of new criminal law sections.
// Each party has its own constitution; this page does not describe any party's internal rules.
import { T, type RightsDoc } from '../types';
import { PARTY_OFFICE_BEARER_MORE } from './party_office_bearer_more';

export const PARTY_OFFICE_BEARER: RightsDoc = {
  id: 'party_office_bearer',
  levels: ['party_office_bearer'],
  kind: 'party',
  title: T(
    'Party office bearer: what the law and your party ask of you',
    'पक्ष पदाधिकारी: कायदा आणि पक्ष तुमच्याकडून काय अपेक्षा करतात',
    'दल पदाधिकारी: कानून और दल आपसे क्या अपेक्षा करते हैं',
  ),
  law: T(
    "Your party's own constitution; Representation of the People Act, 1951 (Sections 29A to 29C); Income-tax Act, 2025; Election Commission guidelines on party funds; Noise Pollution (Regulation and Control) Rules, 2000; Bharatiya Nyaya Sanhita, 2023",
    'तुमच्या पक्षाची घटना; लोकप्रतिनिधित्व अधिनियम, 1951 (कलम 29A ते 29C); आयकर अधिनियम, 2025; पक्ष निधीबाबत निवडणूक आयोगाची मार्गदर्शक तत्त्वे; ध्वनी प्रदूषण (नियमन व नियंत्रण) नियम, 2000; भारतीय न्याय संहिता, 2023',
    'आपके दल का संविधान; लोक प्रतिनिधित्व अधिनियम, 1951 (धारा 29A से 29C); आयकर अधिनियम, 2025; दल निधि पर निर्वाचन आयोग के दिशानिर्देश; ध्वनि प्रदूषण (विनियमन और नियंत्रण) नियम, 2000; भारतीय न्याय संहिता, 2023',
  ),
  sections: [
    {
      heading: T('Your post in brief', 'तुमचे पद थोडक्यात', 'आपका पद संक्षेप में'),
      points: [
        T('A party post, such as district, taluka or city president, secretary, cell head or booth head, is given under your party\'s own constitution. It is not a government post.',
          'जिल्हाध्यक्ष, तालुकाध्यक्ष, शहराध्यक्ष, सचिव, आघाडी किंवा सेल प्रमुख, बूथ प्रमुख अशी पक्षातील पदे पक्षाच्या स्वतःच्या घटनेनुसार दिली जातात. ही शासकीय पदे नाहीत.',
          'जिला, तालुका या शहर अध्यक्ष, सचिव, प्रकोष्ठ प्रमुख या बूथ प्रमुख जैसे दल के पद दल के अपने संविधान के तहत दिए जाते हैं। ये सरकारी पद नहीं हैं।'),
        T('Each party has its own constitution. It says how office bearers are chosen, their term, their powers and how discipline works. Ask for a copy and read it.',
          'प्रत्येक पक्षाची स्वतःची घटना असते. पदाधिकारी कसे निवडले जातात, त्यांचा कार्यकाळ, अधिकार आणि शिस्तभंगाची कारवाई कशी होते, हे त्यात दिलेले असते. तिची प्रत मागून घ्या आणि वाचा.',
          'हर दल का अपना संविधान होता है। उसमें पदाधिकारियों के चुनाव, कार्यकाल, अधिकार और अनुशासन की प्रक्रिया लिखी होती है। उसकी प्रति माँगें और पढ़ें।'),
        T('By law, the constitution of every registered party must promise true faith and allegiance to the Constitution of India, to socialism, secularism and democracy, and to the sovereignty, unity and integrity of India. (Section 29A(5))',
          'कायद्यानुसार प्रत्येक नोंदणीकृत पक्षाच्या घटनेत भारतीय संविधानाशी खरी निष्ठा, समाजवाद, धर्मनिरपेक्षता आणि लोकशाही, तसेच भारताचे सार्वभौमत्व, एकता व अखंडता यांची हमी असावीच लागते. (कलम 29A(5))',
          'कानून के अनुसार हर पंजीकृत दल के संविधान में भारत के संविधान के प्रति सच्ची निष्ठा, समाजवाद, पंथनिरपेक्षता और लोकतंत्र, तथा भारत की संप्रभुता, एकता और अखंडता का वचन होना जरूरी है। (धारा 29A(5))'),
        T('Any change in the party\'s name, head office, office bearers or address must be sent to the Election Commission without delay. This is done by the party headquarters. (Section 29A(9))',
          'पक्षाचे नाव, मुख्य कार्यालय, पदाधिकारी किंवा पत्ता यांत बदल झाल्यास तो निवडणूक आयोगाला विनाविलंब कळवावा लागतो. हे काम पक्षाचे मुख्यालय करते. (कलम 29A(9))',
          'दल के नाम, मुख्य कार्यालय, पदाधिकारियों या पते में बदलाव की सूचना निर्वाचन आयोग को बिना देरी देनी होती है। यह काम दल का मुख्यालय करता है। (धारा 29A(9))'),
        T('Notices, suspension or removal from a party post follow the party constitution. If you get a notice, reply in writing within the time given and keep a copy.',
          'पक्षातील पदावरून नोटीस, निलंबन किंवा हकालपट्टी पक्षाच्या घटनेनुसार होते. नोटीस आली तर दिलेल्या मुदतीत लेखी उत्तर द्या आणि त्याची प्रत ठेवा.',
          'दल के पद से नोटिस, निलंबन या हटाना दल के संविधान के अनुसार होता है। नोटिस मिले तो दी गई समय सीमा में लिखित उत्तर दें और उसकी प्रति रखें।'),
        T('A party post gives you no power under law over government officers or offices. Your strength is the right of every citizen to petition, to ask for information and to speak for people.',
          'पक्षातील पदामुळे शासकीय अधिकारी किंवा कार्यालयांवर तुम्हाला कायद्याने कोणताही अधिकार मिळत नाही. निवेदन देणे, माहिती मागणे आणि लोकांची बाजू मांडणे हा प्रत्येक नागरिकाचा हक्क हीच तुमची ताकद आहे.',
          'दल का पद आपको सरकारी अधिकारियों या कार्यालयों पर कानूनन कोई अधिकार नहीं देता। आवेदन देना, जानकारी माँगना और लोगों की बात रखना, हर नागरिक का यह अधिकार ही आपकी ताकत है।'),
      ],
    },
    {
      heading: T('Members, meetings and records', 'सदस्य, बैठका आणि नोंदी', 'सदस्य, बैठकें और रिकॉर्ड'),
      points: [
        T('Enrol members only in the way your party constitution lays down, with the form and fee it fixes. Give a receipt for every fee.',
          'पक्षाच्या घटनेत दिलेल्या पद्धतीनेच, ठरवलेल्या अर्जाने आणि शुल्काने सदस्य नोंदणी करा. प्रत्येक शुल्काची पावती द्या.',
          'सदस्यता केवल दल के संविधान में बताए तरीके, प्रपत्र और शुल्क से ही करें। हर शुल्क की रसीद दें।'),
        T('Keep the membership register, receipt books and minutes of meetings safe. Hand them over when your term ends.',
          'सदस्य नोंदवही, पावती पुस्तके आणि बैठकांचे इतिवृत्त सुरक्षित ठेवा. कार्यकाळ संपल्यावर ते सुपूर्द करा.',
          'सदस्यता रजिस्टर, रसीद बुक और बैठकों का कार्यवृत्त सुरक्षित रखें। कार्यकाल समाप्त होने पर उन्हें सौंप दें।'),
        T('Keep members\' phone numbers, addresses and voter details private. Use them only for party work.',
          'सदस्यांचे फोन नंबर, पत्ते आणि मतदार तपशील गोपनीय ठेवा. ते फक्त पक्षाच्या कामासाठी वापरा.',
          'सदस्यों के फोन नंबर, पते और मतदाता विवरण गोपनीय रखें। उनका उपयोग केवल दल के काम के लिए करें।'),
        T('Hold meetings as the party constitution says. Write down the date, who attended and what was decided.',
          'पक्षाच्या घटनेनुसार बैठका घ्या. तारीख, उपस्थित कोण होते आणि काय ठरले, याची नोंद ठेवा.',
          'दल के संविधान के अनुसार बैठकें करें। तारीख, कौन उपस्थित थे और क्या तय हुआ, यह लिखें।'),
      ],
    },
    ...PARTY_OFFICE_BEARER_MORE.sections,
  ],
  sources: PARTY_OFFICE_BEARER_MORE.sources,
  checkedOn: '2026-12-04',
};
