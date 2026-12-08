// More GRs and official guidelines on how works are tracked and on protocol for public functions.
// Every entry was checked against an official page on the date in checkedOn.
import { T, type LibGr } from '../types';

const PLAN = T('Planning Department', 'नियोजन विभाग', 'नियोजन विभाग');

export const GRS_WORKS_MORE: LibGr[] = [
  {
    id: 'infra_unique_id_2025', doc_type: 'gr', topic: 'office_procedure', department: PLAN,
    title: T(
      'Unique Infrastructure ID (Infra ID) portal for every infrastructure work in the State',
      'राज्यातील प्रत्येक पायाभूत विकास प्रकल्पासाठी युनिक पायाभूत सुविधा आयडी पोर्टल कार्यान्वित करण्याबाबत',
      'राज्य में हर बुनियादी ढांचा परियोजना के लिए यूनिक इन्फ्रा आईडी पोर्टल शुरू करना',
    ),
    summary: T(
      'Every public infrastructure work in Maharashtra gets one unique ID, like an Aadhaar number for the work. The ID is given once administrative approval is granted and is then used as the main reference for that work. It shows the State, the year of sanction, the scheme code, the district (LGD code), the type of asset and a serial number (example printed in the GR: M25MMGS490RD1). Works are geo-tagged on the Maharashtra Remote Sensing Application Centre (MRSAC) platform, so the same work is not sanctioned twice from two funds.',
      'राज्यातील प्रत्येक सार्वजनिक पायाभूत सुविधेच्या कामाला आधार क्रमांकासारखा एक युनिक आयडी दिला जातो. कामाला प्रशासकीय मान्यता मिळाल्यानंतर हा आयडी मिळतो आणि पुढे त्या कामाचा मुख्य संदर्भ क्रमांक म्हणून वापरला जातो. त्यात राज्य, मंजुरीचे वर्ष, योजनेचा संकेत, जिल्ह्याचा एलजीडी कोड, मालमत्तेचा प्रकार आणि अनुक्रमांक असतो (शासन निर्णयातील उदाहरण: M25MMGS490RD1). कामांचे महाराष्ट्र सुदूर संवेदन उपयोजन केंद्राच्या (MRSAC) प्रणालीवर जिओ-टॅगिंग होते, त्यामुळे एकच काम दोन निधींतून दुबार मंजूर होत नाही.',
      'राज्य में हर सार्वजनिक बुनियादी ढांचे के काम को आधार नंबर जैसा एक यूनिक आईडी दिया जाता है. काम को प्रशासकीय मान्यता मिलने के बाद यह आईडी मिलता है और आगे उस काम का मुख्य संदर्भ नंबर बनता है. इसमें राज्य, मंजूरी का वर्ष, योजना का कोड, जिले का एलजीडी कोड, संपत्ति का प्रकार और क्रमांक होता है (शासन निर्णय में उदाहरण: M25MMGS490RD1). कामों की महाराष्ट्र रिमोट सेंसिंग एप्लिकेशन सेंटर (MRSAC) प्रणाली पर जियो-टैगिंग होती है, ताकि एक ही काम दो निधियों से दोबारा मंजूर न हो.',
    ),
    url: 'https://cdnbbsr.s3waas.gov.in/s323af4b45f1e166141a790d1a3126e77a/uploads/2025/08/202508121165645106.pdf',
    verifiedFrom: 'Listed under "other GRs of the department" on plan.maharashtra.gov.in; the PDF is a scan except the ID format table, so GR number and date could not be read and are left out. Purpose, geo-tagging and use after administrative approval read on newsonair.gov.in (3 Jan 2025 and 10 Jun 2025 reports of the Cabinet decision of 2 Jan 2025).',
    checkedOn: '2026-12-04',
  },
];
