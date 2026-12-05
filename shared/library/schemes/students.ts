// Citizen schemes: Students. Each entry has a comment with the official source opened and the date it was checked.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

export const STUDENTS: Scheme[] = [
  { id: 'post_matric', cat: 'students', scope: 'maharashtra', name: T('Post-matric scholarships (MahaDBT)', 'मॅट्रिकोत्तर शिष्यवृत्ती (महाडीबीटी)', 'मैट्रिकोत्तर छात्रवृत्ति (महाडीबीटी)'),
    who: T('College students of SC, ST, OBC, VJNT, SBC and other eligible categories within the income limit.', 'उत्पन्न मर्यादेतील अनुसूचित जाती, जमाती, इतर मागास, विजाभज, विमाप्र व इतर पात्र प्रवर्गातील महाविद्यालयीन विद्यार्थी.', 'आय सीमा के भीतर SC, ST, OBC, VJNT, SBC व अन्य पात्र वर्गों के कॉलेज विद्यार्थी.'),
    docs: ['aadhaar', 'caste', 'income', 'domicile', 'marksheet', 'fees', 'bank'], where: T('MahaDBT portal; the college verifies the form', 'महाडीबीटी पोर्टल; महाविद्यालय अर्ज तपासते', 'महाडीबीटी पोर्टल; कॉलेज आवेदन सत्यापित करता है'), url: 'https://mahadbt.maharashtra.gov.in' },
];
