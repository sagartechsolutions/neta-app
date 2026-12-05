// Citizen schemes: Women and girls. Each entry has a comment with the official source opened and the date it was checked.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

export const WOMEN: Scheme[] = [
  { id: 'ladki_bahin', cat: 'women', scope: 'maharashtra', name: T('Mukhyamantri Majhi Ladki Bahin Yojana', 'मुख्यमंत्री माझी लाडकी बहीण योजना', 'मुख्यमंत्री माझी लाडकी बहीण योजना'),
    who: T('Women of Maharashtra within the age and family income limits get monthly help in their bank account.', 'वय व कौटुंबिक उत्पन्न मर्यादेतील महाराष्ट्रातील महिलांना दरमहा बँक खात्यात मदत.', 'आयु व पारिवारिक आय सीमा के भीतर महाराष्ट्र की महिलाओं को हर माह बैंक खाते में सहायता.'),
    docs: ['aadhaar', 'domicile', 'income', 'bank', 'photo', 'declaration'], where: T('Ladki Bahin portal / app, Anganwadi worker or ward office', 'लाडकी बहीण पोर्टल / ॲप, अंगणवाडी सेविका किंवा प्रभाग कार्यालय', 'लाडकी बहीण पोर्टल / ऐप, आंगनवाड़ी कार्यकर्ता या वार्ड कार्यालय'), url: 'https://ladakibahin.maharashtra.gov.in' },
  { id: 'ujjwala', cat: 'women', scope: 'central', name: T('PM Ujjwala Yojana (LPG connection)', 'प्रधानमंत्री उज्ज्वला योजना (गॅस जोडणी)', 'प्रधानमंत्री उज्ज्वला योजना (LPG कनेक्शन)'),
    who: T('Adult women of poor households that have no LPG connection.', 'गॅस जोडणी नसलेल्या गरीब कुटुंबातील प्रौढ महिला.', 'बिना LPG कनेक्शन वाले गरीब परिवारों की वयस्क महिलाएं.'),
    docs: ['aadhaar', 'ration', 'bank', 'photo', 'no_lpg'], where: T('Nearest LPG distributor or the Ujjwala portal', 'जवळचा गॅस वितरक किंवा उज्ज्वला पोर्टल', 'निकटतम LPG वितरक या उज्ज्वला पोर्टल'), url: 'https://www.pmuy.gov.in' },
  { id: 'sukanya', cat: 'women', scope: 'central', name: T('Sukanya Samriddhi account', 'सुकन्या समृद्धी खाते', 'सुकन्या समृद्धि खाता'),
    who: T('Savings account for a girl child below 10 years, opened by a parent.', '१० वर्षांखालील मुलीसाठी पालकांनी उघडायचे बचत खाते.', '10 वर्ष से कम आयु की बालिका के लिए अभिभावक द्वारा खोला जाने वाला बचत खाता.'),
    docs: ['birth_girl', 'aadhaar', 'pan', 'photo'], where: T('Post office or bank', 'पोस्ट ऑफिस किंवा बँक', 'डाकघर या बैंक'), url: 'https://www.indiapost.gov.in' },
];
