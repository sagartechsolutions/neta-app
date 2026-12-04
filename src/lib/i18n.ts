// Small dictionary for navigation and common labels. English is the fallback.
export type Lang = 'en' | 'mr' | 'hi';

const dict: Record<string, { mr: string; hi: string }> = {
  Dashboard: { mr: 'डॅशबोर्ड', hi: 'डैशबोर्ड' },
  'Issues & grievances': { mr: 'तक्रारी व समस्या', hi: 'शिकायतें व समस्याएँ' },
  'Janata Darbar': { mr: 'जनता दरबार', hi: 'जनता दरबार' },
  Citizens: { mr: 'नागरिक', hi: 'नागरिक' },
  'Development works': { mr: 'विकास कामे', hi: 'विकास कार्य' },
  'Inward / outward': { mr: 'आवक / जावक', hi: 'आवक / जावक' },
  Letters: { mr: 'पत्रे', hi: 'पत्र' },
  'AI assistant': { mr: 'AI सहाय्यक', hi: 'AI सहायक' },
  Tasks: { mr: 'कामांची यादी', hi: 'कार्य सूची' },
  'Calendar & events': { mr: 'कार्यक्रम व दिनदर्शिका', hi: 'कार्यक्रम व कैलेंडर' },
  Karyakartas: { mr: 'कार्यकर्ते', hi: 'कार्यकर्ता' },
  'Officer contacts': { mr: 'अधिकारी संपर्क', hi: 'अधिकारी संपर्क' },
  'Cash book': { mr: 'रोख वही', hi: 'कैश बुक' },
  Tijori: { mr: 'तिजोरी', hi: 'तिजोरी' },
  Team: { mr: 'टीम', hi: 'टीम' },
  Settings: { mr: 'सेटिंग्ज', hi: 'सेटिंग्स' },
  'Log out': { mr: 'बाहेर पडा', hi: 'लॉग आउट' },
  Add: { mr: 'जोडा', hi: 'जोड़ें' },
  Save: { mr: 'जतन करा', hi: 'सहेजें' },
  Cancel: { mr: 'रद्द करा', hi: 'रद्द करें' },
  Search: { mr: 'शोधा', hi: 'खोजें' },
  Office: { mr: 'कार्यालय', hi: 'कार्यालय' },
  Work: { mr: 'काम', hi: 'काम' },
  People: { mr: 'लोक', hi: 'लोग' },
  Finance: { mr: 'वित्त', hi: 'वित्त' },
};

export function t(lang: string, s: string): string {
  if (lang === 'mr' || lang === 'hi') return dict[s]?.[lang] ?? s;
  return s;
}
