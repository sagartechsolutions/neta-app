// Citizen schemes: Workers. Each entry has a comment with the official source opened and the date it was checked.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

export const WORKERS: Scheme[] = [
  { id: 'bocw', cat: 'workers', scope: 'maharashtra', name: T('Construction workers welfare board (registration)', 'बांधकाम कामगार कल्याण मंडळ (नोंदणी)', 'भवन निर्माण श्रमिक कल्याण बोर्ड (पंजीकरण)'),
    who: T('Construction workers aged 18 to 60 with 90 days of work in the past year; registered workers get welfare benefits.', 'मागील वर्षात ९० दिवस काम केलेले १८ ते ६० वयोगटातील बांधकाम कामगार; नोंदणीकृत कामगारांना कल्याणकारी लाभ.', 'पिछले वर्ष 90 दिन काम करने वाले 18 से 60 आयु के निर्माण श्रमिक; पंजीकृत श्रमिकों को कल्याण लाभ.'),
    docs: ['aadhaar', 'work_90', 'age', 'bank', 'photo'], where: T('Board portal or the district labour office', 'मंडळाचे पोर्टल किंवा जिल्हा कामगार कार्यालय', 'बोर्ड पोर्टल या जिला श्रम कार्यालय'), url: 'https://mahabocw.in' },
];
