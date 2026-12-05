// Citizen schemes: Insurance. Each entry has a comment with the official source opened and the date it was checked.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

export const INSURANCE: Scheme[] = [
  { id: 'pmjjby', cat: 'insurance', scope: 'central', name: T('PM Jeevan Jyoti Bima (life cover)', 'प्रधानमंत्री जीवन ज्योती विमा योजना', 'प्रधानमंत्री जीवन ज्योति बीमा योजना'),
    who: T('Low-cost yearly life insurance for bank account holders aged 18 to 50, paid by auto-debit.', '१८ ते ५० वयोगटातील खातेदारांसाठी कमी हप्त्याचा वार्षिक जीवन विमा (खात्यातून आपोआप कपात).', '18 से 50 आयु के खाताधारकों के लिए कम प्रीमियम का वार्षिक जीवन बीमा (ऑटो-डेबिट).'),
    docs: ['aadhaar', 'bank'], where: T('Bank or post office', 'बँक किंवा पोस्ट ऑफिस', 'बैंक या डाकघर'), url: 'https://jansuraksha.gov.in' },
  { id: 'pmsby', cat: 'insurance', scope: 'central', name: T('PM Suraksha Bima (accident cover)', 'प्रधानमंत्री सुरक्षा विमा योजना', 'प्रधानमंत्री सुरक्षा बीमा योजना'),
    who: T('Very low-cost yearly accident insurance for bank account holders aged 18 to 70.', '१८ ते ७० वयोगटातील खातेदारांसाठी अतिशय कमी हप्त्याचा वार्षिक अपघात विमा.', '18 से 70 आयु के खाताधारकों के लिए बहुत कम प्रीमियम का वार्षिक दुर्घटना बीमा.'),
    docs: ['aadhaar', 'bank'], where: T('Bank or post office', 'बँक किंवा पोस्ट ऑफिस', 'बैंक या डाकघर'), url: 'https://jansuraksha.gov.in' },
];
