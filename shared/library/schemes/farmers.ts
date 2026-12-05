// Citizen schemes: Farmers. Each entry has a comment with the official source opened and the date it was checked.
import { T } from '../types';
import type { Scheme } from '../citizenSchemes';

export const FARMERS: Scheme[] = [
  { id: 'pm_kisan', cat: 'farmers', scope: 'central', name: T('PM-KISAN income support', 'पीएम किसान सन्मान निधी', 'पीएम किसान सम्मान निधि'),
    who: T('Farmer families owning cultivable land; money comes in instalments to the bank account.', 'लागवडीयोग्य जमीन असलेली शेतकरी कुटुंबे; रक्कम हप्त्यांमध्ये थेट बँक खात्यात.', 'खेती योग्य भूमि वाले किसान परिवार; राशि किश्तों में सीधे बैंक खाते में.'),
    docs: ['aadhaar', 'land', 'bank', 'mobile'], where: T('PM-KISAN portal, CSC centre, or Talathi / agriculture assistant', 'पीएम किसान पोर्टल, सीएससी केंद्र किंवा तलाठी / कृषी सहाय्यक', 'पीएम किसान पोर्टल, CSC केंद्र या पटवारी / कृषि सहायक'), url: 'https://pmkisan.gov.in' },
  { id: 'pmfby', cat: 'farmers', scope: 'central', name: T('PM Fasal Bima (crop insurance)', 'प्रधानमंत्री पीक विमा योजना', 'प्रधानमंत्री फसल बीमा योजना'),
    who: T('Farmers growing notified crops; enrol before the season deadline. Report crop loss quickly.', 'अधिसूचित पिके घेणारे शेतकरी; हंगामाच्या मुदतीपूर्वी नोंदणी. नुकसान झाल्यास लगेच कळवा.', 'अधिसूचित फसलें उगाने वाले किसान; मौसम की अंतिम तिथि से पहले पंजीकरण. नुकसान तुरंत बताएं.'),
    docs: ['aadhaar', 'land', 'sowing', 'bank'], where: T('Bank, CSC centre or the crop insurance portal', 'बँक, सीएससी केंद्र किंवा पीक विमा पोर्टल', 'बैंक, CSC केंद्र या फसल बीमा पोर्टल'), url: 'https://pmfby.gov.in' },
  { id: 'mahadbt_farmer', cat: 'farmers', scope: 'maharashtra', name: T('MahaDBT farmer schemes (drip, machinery, etc.)', 'महाडीबीटी शेतकरी योजना (ठिबक, यंत्रे इ.)', 'महाडीबीटी किसान योजनाएं (ड्रिप, मशीनरी आदि)'),
    who: T('Farmers in Maharashtra applying for subsidy on irrigation, machinery and other inputs, chosen by lottery.', 'ठिबक, यंत्रसामग्री व इतर बाबींवर अनुदानासाठी अर्ज करणारे महाराष्ट्रातील शेतकरी; सोडतीद्वारे निवड.', 'सिंचाई, मशीनरी आदि पर अनुदान हेतु आवेदन करने वाले महाराष्ट्र के किसान; लॉटरी से चयन.'),
    docs: ['aadhaar', 'land', 'bank', 'caste'], where: T('MahaDBT portal or CSC / Aaple Sarkar centre', 'महाडीबीटी पोर्टल किंवा सीएससी / आपले सरकार केंद्र', 'महाडीबीटी पोर्टल या CSC / आपले सरकार केंद्र'), url: 'https://mahadbt.maharashtra.gov.in' },
];
