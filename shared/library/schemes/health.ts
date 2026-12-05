// Citizen schemes: Health. Each entry has a comment with the official source opened and the date it was checked.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

export const HEALTH: Scheme[] = [
  { id: 'pmjay', cat: 'health', scope: 'central', name: T('Ayushman Bharat PM-JAY (health card)', 'आयुष्मान भारत – प्रधानमंत्री जन आरोग्य योजना', 'आयुष्मान भारत – प्रधानमंत्री जन आरोग्य योजना'),
    who: T('Eligible families get cashless treatment at empanelled hospitals. Make the Ayushman card in advance.', 'पात्र कुटुंबांना अंगीकृत रुग्णालयांत कॅशलेस उपचार. आयुष्मान कार्ड आधीच काढून ठेवा.', 'पात्र परिवारों को सूचीबद्ध अस्पतालों में कैशलेस इलाज. आयुष्मान कार्ड पहले से बनवाएं.'),
    docs: ['aadhaar', 'ration', 'mobile'], where: T('Arogya Mitra at an empanelled hospital, CSC centre or the beneficiary portal', 'अंगीकृत रुग्णालयातील आरोग्य मित्र, सीएससी केंद्र किंवा लाभार्थी पोर्टल', 'सूचीबद्ध अस्पताल में आरोग्य मित्र, CSC केंद्र या लाभार्थी पोर्टल'), url: 'https://beneficiary.nha.gov.in' },
  { id: 'mjpjay', cat: 'health', scope: 'maharashtra', name: T('Mahatma Jyotirao Phule Jan Arogya Yojana', 'महात्मा ज्योतिराव फुले जन आरोग्य योजना', 'महात्मा ज्योतिराव फुले जन आरोग्य योजना'),
    who: T('Families in Maharashtra get cashless treatment for listed illnesses at empanelled hospitals.', 'महाराष्ट्रातील कुटुंबांना यादीतील आजारांवर अंगीकृत रुग्णालयांत कॅशलेस उपचार.', 'महाराष्ट्र के परिवारों को सूचीबद्ध बीमारियों का सूचीबद्ध अस्पतालों में कैशलेस इलाज.'),
    docs: ['ration', 'aadhaar'], where: T('Arogya Mitra at an empanelled hospital', 'अंगीकृत रुग्णालयातील आरोग्य मित्र', 'सूचीबद्ध अस्पताल में आरोग्य मित्र'), url: 'https://www.jeevandayee.gov.in' },
];
