// Ready message texts for WhatsApp, in Marathi, Hindi and English. {name} is the person, {leader} the sender.
import type { Lang } from './format';

export type Greeting = { id: string; group: 'personal' | 'festival' | 'national' | 'office'; title: Record<Lang, string>; text: Record<Lang, string> };

const G = (id: string, group: Greeting['group'], title: [string, string, string], text: [string, string, string]): Greeting =>
  ({ id, group, title: { en: title[0], mr: title[1], hi: title[2] }, text: { en: text[0], mr: text[1], hi: text[2] } });

export const GREETINGS: Greeting[] = [
  G('birthday', 'personal', ['Birthday', 'वाढदिवस', 'जन्मदिन'], [
    'Dear {name}, warm wishes on your birthday! May you be blessed with good health, happiness and success.\n{leader}',
    '{name} जी, वाढदिवसाच्या हार्दिक शुभेच्छा! आपणास उत्तम आरोग्य, सुख, समृद्धी व यश लाभो, हीच सदिच्छा.\n{leader}',
    '{name} जी, जन्मदिन की हार्दिक शुभकामनाएँ! आपको उत्तम स्वास्थ्य, सुख, समृद्धि और सफलता मिले.\n{leader}',
  ]),
  G('anniversary', 'personal', ['Wedding anniversary', 'लग्नाचा वाढदिवस', 'विवाह वर्षगांठ'], [
    'Dear {name}, heartiest wishes on your wedding anniversary. May your togetherness grow stronger every year.\n{leader}',
    '{name} जी, लग्नाच्या वाढदिवसानिमित्त आपणा उभयतांना हार्दिक शुभेच्छा! आपले सहजीवन असेच आनंदी व समृद्ध राहो.\n{leader}',
    '{name} जी, विवाह वर्षगांठ की हार्दिक शुभकामनाएँ! आपका साथ यूँ ही खुशहाल और समृद्ध रहे.\n{leader}',
  ]),
  G('condolence', 'personal', ['Condolence', 'श्रद्धांजली', 'श्रद्धांजलि'], [
    'Dear {name}, deeply saddened by your loss. My heartfelt condolences to you and your family. Om Shanti.\n{leader}',
    '{name} जी, आपल्या कुटुंबावर ओढवलेल्या दुःखात आम्ही सहभागी आहोत. भावपूर्ण श्रद्धांजली. ॐ शांती.\n{leader}',
    '{name} जी, आपके परिवार पर आए इस दुःख में हम सहभागी हैं. भावभीनी श्रद्धांजलि. ॐ शांति.\n{leader}',
  ]),
  G('congrats', 'personal', ['Congratulations', 'अभिनंदन', 'बधाई'], [
    'Dear {name}, many congratulations on your achievement! Wishing you continued success.\n{leader}',
    '{name} जी, आपल्या यशाबद्दल हार्दिक अभिनंदन! पुढील वाटचालीस मनःपूर्वक शुभेच्छा.\n{leader}',
    '{name} जी, आपकी सफलता पर हार्दिक बधाई! आगे भी ऐसे ही सफल रहें.\n{leader}',
  ]),
  G('diwali', 'festival', ['Diwali', 'दिवाळी', 'दीपावली'], [
    'Dear {name}, wishing you and your family a very happy and prosperous Diwali!\n{leader}',
    '{name} जी, आपणास व आपल्या कुटुंबियांना दीपावलीच्या प्रकाशमय हार्दिक शुभेच्छा!\n{leader}',
    '{name} जी, आपको और आपके परिवार को दीपावली की हार्दिक शुभकामनाएँ!\n{leader}',
  ]),
  G('ganesh', 'festival', ['Ganeshotsav', 'गणेशोत्सव', 'गणेश चतुर्थी'], [
    'Dear {name}, warm wishes on Ganesh Chaturthi! May Bappa bless you with happiness and prosperity. Ganpati Bappa Morya!\n{leader}',
    '{name} जी, गणेशोत्सवाच्या हार्दिक शुभेच्छा! श्री गणरायाची कृपा आपणा सर्वांवर सदैव राहो. गणपती बाप्पा मोरया!\n{leader}',
    '{name} जी, गणेश चतुर्थी की हार्दिक शुभकामनाएँ! गणपति बप्पा मोरया!\n{leader}',
  ]),
  G('gudi', 'festival', ['Gudi Padwa / New Year', 'गुढीपाडवा', 'नववर्ष / गुड़ी पड़वा'], [
    'Dear {name}, happy Gudi Padwa and a joyful New Year to you and your family!\n{leader}',
    '{name} जी, गुढीपाडवा व हिंदू नववर्षाच्या हार्दिक शुभेच्छा! नवीन वर्ष सुख-समृद्धीचे जावो.\n{leader}',
    '{name} जी, नववर्ष एवं गुड़ी पड़वा की हार्दिक शुभकामनाएँ!\n{leader}',
  ]),
  G('holi', 'festival', ['Holi', 'होळी / धुलिवंदन', 'होली'], [
    'Dear {name}, wishing you a colourful and joyful Holi!\n{leader}',
    '{name} जी, होळी व धुलिवंदनाच्या रंगमय शुभेच्छा!\n{leader}',
    '{name} जी, होली की रंग-बिरंगी हार्दिक शुभकामनाएँ!\n{leader}',
  ]),
  G('dussehra', 'festival', ['Dussehra', 'दसरा', 'दशहरा'], [
    'Dear {name}, happy Dussehra! May goodness always win.\n{leader}',
    '{name} जी, विजयादशमी (दसरा) च्या हार्दिक शुभेच्छा! सीमोल्लंघनाचा हा दिवस आपल्या जीवनात यश घेऊन येवो.\n{leader}',
    '{name} जी, विजयादशमी की हार्दिक शुभकामनाएँ!\n{leader}',
  ]),
  G('eid', 'festival', ['Eid', 'ईद', 'ईद'], [
    'Dear {name}, Eid Mubarak! Wishing you and your family peace, happiness and prosperity.\n{leader}',
    '{name} जी, ईद मुबारक! आपणास व आपल्या कुटुंबियांना सुख, शांती व समृद्धी लाभो.\n{leader}',
    '{name} जी, ईद मुबारक! आपको और आपके परिवार को अमन, खुशी और तरक्की मिले.\n{leader}',
  ]),
  G('christmas', 'festival', ['Christmas', 'नाताळ', 'क्रिसमस'], [
    'Dear {name}, Merry Christmas and a happy New Year!\n{leader}',
    '{name} जी, नाताळ व नववर्षाच्या हार्दिक शुभेच्छा!\n{leader}',
    '{name} जी, क्रिसमस और नववर्ष की हार्दिक शुभकामनाएँ!\n{leader}',
  ]),
  G('newyear', 'festival', ['New Year (1 January)', 'नववर्ष', 'नववर्ष'], [
    'Dear {name}, wishing you a happy, healthy and successful New Year!\n{leader}',
    '{name} जी, नवीन वर्षाच्या हार्दिक शुभेच्छा! हे वर्ष आपणास आरोग्यदायी व यशदायी जावो.\n{leader}',
    '{name} जी, नववर्ष की हार्दिक शुभकामनाएँ!\n{leader}',
  ]),
  G('independence', 'national', ['Independence Day', 'स्वातंत्र्य दिन', 'स्वतंत्रता दिवस'], [
    'Dear {name}, warm wishes on Independence Day! Jai Hind.\n{leader}',
    '{name} जी, स्वातंत्र्य दिनाच्या हार्दिक शुभेच्छा! जय हिंद!\n{leader}',
    '{name} जी, स्वतंत्रता दिवस की हार्दिक शुभकामनाएँ! जय हिंद!\n{leader}',
  ]),
  G('republic', 'national', ['Republic Day', 'प्रजासत्ताक दिन', 'गणतंत्र दिवस'], [
    'Dear {name}, happy Republic Day! Jai Hind.\n{leader}',
    '{name} जी, प्रजासत्ताक दिनाच्या हार्दिक शुभेच्छा! जय हिंद!\n{leader}',
    '{name} जी, गणतंत्र दिवस की हार्दिक शुभकामनाएँ! जय हिंद!\n{leader}',
  ]),
  G('maharashtra', 'national', ['Maharashtra Day', 'महाराष्ट्र दिन', 'महाराष्ट्र दिवस'], [
    'Dear {name}, happy Maharashtra Day!\n{leader}',
    '{name} जी, महाराष्ट्र दिनाच्या हार्दिक शुभेच्छा! जय महाराष्ट्र!\n{leader}',
    '{name} जी, महाराष्ट्र दिवस की हार्दिक शुभकामनाएँ!\n{leader}',
  ]),
  G('meeting', 'office', ['Meeting reminder', 'बैठकीची आठवण', 'बैठक की याद'], [
    'Namaskar {name}, a reminder about the meeting on [date] at [time] at [place]. Please attend.\n{leader}',
    'नमस्कार {name} जी, दिनांक [दिनांक] रोजी [वेळ] वाजता [ठिकाण] येथे बैठक आहे. कृपया उपस्थित राहावे.\n{leader}',
    'नमस्कार {name} जी, दिनांक [तारीख] को [समय] बजे [स्थान] पर बैठक है. कृपया उपस्थित रहें.\n{leader}',
  ]),
  G('camp', 'office', ['Camp / event invitation', 'शिबिराचे निमंत्रण', 'शिविर का निमंत्रण'], [
    'Namaskar {name}, a free [camp name] is being held on [date] at [place]. Please come and bring others who need it.\n{leader}',
    'नमस्कार {name} जी, दिनांक [दिनांक] रोजी [ठिकाण] येथे मोफत [शिबिराचे नाव] आयोजित केले आहे. कृपया लाभ घ्यावा व इतरांनाही कळवावे.\n{leader}',
    'नमस्कार {name} जी, दिनांक [तारीख] को [स्थान] पर निःशुल्क [शिविर का नाम] आयोजित किया गया है. कृपया लाभ लें.\n{leader}',
  ]),
];

/** Fills in the names. The sender's name goes on its own last line; without one, that line is left out. */
export const fillGreeting = (text: string, name: string, leader: string) => text.replace(/\{name\}/g, name).replace(/\{leader\}/g, leader).trimEnd();

/** Status update for a citizen about their issue. */
export function issueUpdateText(lang: Lang, p: { name: string; ref: string; title: string; status: string; leader: string; link?: string }) {
  const st: Record<string, Record<Lang, string>> = {
    new: { en: 'has been registered', mr: 'नोंदवण्यात आली आहे', hi: 'दर्ज कर ली गई है' },
    in_progress: { en: 'is being worked on', mr: 'वर काम सुरू आहे', hi: 'पर कार्य चल रहा है' },
    with_department: { en: 'has been sent to the department concerned and we are following up', mr: 'संबंधित विभागाकडे पाठवण्यात आली असून पाठपुरावा सुरू आहे', hi: 'संबंधित विभाग को भेज दी गई है और हम पीछा कर रहे हैं' },
    resolved: { en: 'has been resolved', mr: 'सोडवण्यात आली आहे', hi: 'का समाधान हो गया है' },
    closed: { en: 'has been closed', mr: 'बंद करण्यात आली आहे', hi: 'बंद कर दी गई है' },
    rejected: { en: 'could not be taken up', mr: 'पुढे नेता आली नाही', hi: 'आगे नहीं बढ़ाई जा सकी' },
  };
  const s = st[p.status]?.[lang] ?? p.status;
  const link = p.link ? (lang === 'en' ? `\nCheck status: ${p.link}` : lang === 'mr' ? `\nस्थिती पहा: ${p.link}` : `\nस्थिति देखें: ${p.link}`) : '';
  if (lang === 'mr') return `नमस्कार ${p.name} जी,\nआपली तक्रार / मागणी (क्र. ${p.ref}: ${p.title}) ${s}.${link}\n${p.leader} यांचे कार्यालय`;
  if (lang === 'hi') return `नमस्कार ${p.name} जी,\nआपकी शिकायत / मांग (क्र. ${p.ref}: ${p.title}) ${s}.${link}\n${p.leader} का कार्यालय`;
  return `Namaskar ${p.name},\nYour request (No. ${p.ref}: ${p.title}) ${s}.${link}\nOffice of ${p.leader}`;
}
