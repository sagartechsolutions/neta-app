// Citizen schemes: Self-employment. Each entry has a comment with the official source opened and the date it was checked.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

export const BUSINESS: Scheme[] = [
  { id: 'mudra', cat: 'business', scope: 'central', name: T('PM Mudra loan', 'प्रधानमंत्री मुद्रा कर्ज', 'प्रधानमंत्री मुद्रा ऋण'),
    who: T('Loans without collateral for small shops, services, trades and micro units.', 'लहान दुकाने, सेवा, व्यवसाय व सूक्ष्म उद्योगांसाठी तारणाशिवाय कर्ज.', 'छोटी दुकानों, सेवाओं, व्यापार व सूक्ष्म इकाइयों के लिए बिना गारंटी ऋण.'),
    docs: ['aadhaar', 'pan', 'business', 'bank_statement', 'photo'], where: T('Any bank branch or the Udyamimitra portal', 'कोणतीही बँक शाखा किंवा उद्यममित्र पोर्टल', 'कोई भी बैंक शाखा या उद्यमीमित्र पोर्टल'), url: 'https://www.mudra.org.in' },
  { id: 'svanidhi', cat: 'business', scope: 'central', name: T('PM SVANidhi (street vendors)', 'पीएम स्वनिधी (फेरीवाले)', 'पीएम स्वनिधि (रेहड़ी-पटरी विक्रेता)'),
    who: T('Street vendors in towns and cities get small working-capital loans, with higher loans on timely repayment.', 'शहरी फेरीवाल्यांना खेळत्या भांडवलासाठी लहान कर्ज; वेळेवर परतफेडीनंतर मोठे कर्ज.', 'शहरी रेहड़ी-पटरी विक्रेताओं को कार्यशील पूंजी हेतु छोटा ऋण; समय पर चुकाने पर बड़ा ऋण.'),
    docs: ['aadhaar', 'vending', 'bank', 'mobile'], where: T('Municipal office, bank or the SVANidhi portal', 'नगरपालिका कार्यालय, बँक किंवा स्वनिधी पोर्टल', 'नगर निकाय कार्यालय, बैंक या स्वनिधि पोर्टल'), url: 'https://pmsvanidhi.mohua.gov.in' },
  { id: 'vishwakarma', cat: 'business', scope: 'central', name: T('PM Vishwakarma (artisans)', 'पीएम विश्वकर्मा (कारागीर)', 'पीएम विश्वकर्मा (कारीगर)'),
    who: T('Traditional artisans and craftspeople in the listed trades: training, toolkit help and loans.', 'यादीतील पारंपरिक कारागीर व कलाकार: प्रशिक्षण, अवजारे व कर्ज.', 'सूचीबद्ध व्यवसायों के पारंपरिक कारीगर: प्रशिक्षण, टूलकिट व ऋण.'),
    docs: ['aadhaar', 'mobile', 'bank', 'ration'], where: T('CSC centre; verified by Gram Panchayat / municipal body', 'सीएससी केंद्र; ग्रामपंचायत / नगरपालिका पडताळणी करते', 'CSC केंद्र; ग्राम पंचायत / नगर निकाय सत्यापन करते'), url: 'https://pmvishwakarma.gov.in' },
];
