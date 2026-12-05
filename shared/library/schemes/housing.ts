// Citizen schemes: Housing. Each entry has a comment with the official source opened and the date it was checked.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

export const HOUSING: Scheme[] = [
  { id: 'pmay_g', cat: 'housing', scope: 'central', name: T('PM Awas Yojana – Gramin', 'प्रधानमंत्री आवास योजना – ग्रामीण', 'प्रधानमंत्री आवास योजना – ग्रामीण'),
    who: T('Rural families without a house or living in a kutcha house, as per the survey list.', 'घर नसलेली किंवा कच्च्या घरात राहणारी ग्रामीण कुटुंबे (सर्वेक्षण यादीनुसार).', 'बिना मकान या कच्चे मकान में रहने वाले ग्रामीण परिवार (सर्वेक्षण सूची अनुसार).'),
    docs: ['aadhaar', 'job_card', 'bank', 'ration'], where: T('Gram Panchayat and Panchayat Samiti (BDO)', 'ग्रामपंचायत व पंचायत समिती (गटविकास अधिकारी)', 'ग्राम पंचायत व पंचायत समिति (BDO)'), url: 'https://pmayg.nic.in' },
  { id: 'pmay_u', cat: 'housing', scope: 'central', name: T('PM Awas Yojana – Urban', 'प्रधानमंत्री आवास योजना – शहरी', 'प्रधानमंत्री आवास योजना – शहरी'),
    who: T('Urban families of the eligible income groups who do not own a pucca house anywhere in India.', 'देशात कोठेही पक्के घर नसलेली पात्र उत्पन्न गटातील शहरी कुटुंबे.', 'देश में कहीं पक्का मकान न रखने वाले पात्र आय वर्ग के शहरी परिवार.'),
    docs: ['aadhaar', 'income', 'bank', 'photo', 'no_house'], where: T('Municipal corporation / council or the PMAY-Urban portal', 'महानगरपालिका / नगरपरिषद किंवा पीएमएवाय-शहरी पोर्टल', 'नगर निगम / परिषद या PMAY-शहरी पोर्टल'), url: 'https://pmay-urban.gov.in' },
  { id: 'ramai', cat: 'housing', scope: 'maharashtra', name: T('Ramai Awas Yojana', 'रमाई आवास योजना', 'रमाई आवास योजना'),
    who: T('Houseless Scheduled Caste and Neo-Buddhist families in Maharashtra within the income limit.', 'उत्पन्न मर्यादेतील बेघर अनुसूचित जाती व नवबौद्ध कुटुंबे (महाराष्ट्र).', 'आय सीमा के भीतर बेघर अनुसूचित जाति व नवबौद्ध परिवार (महाराष्ट्र).'),
    docs: ['aadhaar', 'caste', 'income', 'property', 'bank', 'ration'], where: T('Panchayat Samiti (rural) or municipal body (urban)', 'पंचायत समिती (ग्रामीण) किंवा नगरपालिका (शहरी)', 'पंचायत समिति (ग्रामीण) या नगर निकाय (शहरी)') },
];
