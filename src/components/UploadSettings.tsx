// "Upload size" card on Settings › This phone: lets a person choose Small, Good (default) or Original for their uploads.
// (Owned by the files feature. Uses getUploadQuality / setUploadQuality from lib/compress.)
import { useState } from 'react';
import { Check, ImageDown } from 'lucide-react';
import { getUploadQuality, setUploadQuality, type UploadQuality } from '../lib/compress';
import { useSession } from '../lib/session';
import { T, type Lang } from '../../shared/library/types';
import { toast } from './ui';

const CHOICES: { k: UploadQuality; t: ReturnType<typeof T>; d: ReturnType<typeof T> }[] = [
  { k: 'good', t: T('Good (best for most)', 'चांगले (बहुतेकांसाठी योग्य)', 'अच्छा (ज़्यादातर के लिए सही)'),
    d: T('Photos and scanned PDFs become much lighter and stay clear to read and print.', 'फोटो व स्कॅन केलेल्या PDF खूप हलक्या होतात आणि वाचायला व छापायला स्पष्ट राहतात.', 'फोटो और स्कैन की गई PDF काफ़ी हल्की हो जाती हैं और पढ़ने व छापने लायक साफ़ रहती हैं.') },
  { k: 'small', t: T('Small (weak network)', 'लहान (कमी नेटवर्क)', 'छोटा (कमज़ोर नेटवर्क)'),
    d: T('Lightest files and quickest uploads. Text stays readable, small print may be less sharp.', 'सर्वात हलक्या फाईल, सर्वात लवकर अपलोड. मजकूर वाचता येतो, बारीक अक्षरे थोडी कमी स्पष्ट.', 'सबसे हल्की फ़ाइलें, सबसे जल्दी अपलोड. लिखावट पढ़ी जा सकती है, बारीक अक्षर थोड़े कम साफ़.') },
  { k: 'original', t: T('Original (no change)', 'मूळ (बदल नाही)', 'मूल (कोई बदलाव नहीं)'),
    d: T('Files go up exactly as they are. Uses more data, and files over 15 MB cannot be added.', 'फाईल जशीच्या तशी जाते. जास्त डेटा लागतो, आणि 15 MB पेक्षा मोठी फाईल जोडता येत नाही.', 'फ़ाइल जैसी है वैसी जाती है. ज़्यादा डेटा लगता है, और 15 MB से बड़ी फ़ाइल नहीं जुड़ सकती.') },
];

export function UploadQualityCard() {
  const { lang } = useSession();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const [q, setQ] = useState<UploadQuality>(getUploadQuality);
  function pick(k: UploadQuality) {
    setQ(k);
    setUploadQuality(k);
    toast(T('Saved on this phone', 'या फोनवर जतन केले', 'इस फोन पर सहेजा गया')[L]);
  }
  return (
    <div className="card p-4">
      <h3 className="flex items-center gap-2 text-sm font-semibold text-slate-800"><ImageDown size={16} className="text-brand-600" /> {T('Upload size', 'अपलोड आकार', 'अपलोड का आकार')[L]}</h3>
      <p className="mt-1 text-xs text-slate-500">{T('Before a file is uploaded from this phone, the app can make it lighter so it goes up faster and uses less data.', 'या फोनवरून फाईल अपलोड करण्याआधी ॲप ती हलकी करू शकते, म्हणजे ती लवकर जाते आणि कमी डेटा लागतो.', 'इस फोन से फ़ाइल अपलोड करने से पहले ऐप उसे हल्का कर सकता है, ताकि वह जल्दी जाए और कम डेटा लगे.')[L]}</p>
      <div className="mt-3 grid gap-2" role="radiogroup">
        {CHOICES.map((c) => (
          <button key={c.k} type="button" role="radio" aria-checked={q === c.k} onClick={() => pick(c.k)}
            className={`flex min-h-11 items-start gap-3 rounded-xl border px-3 py-2.5 text-left transition ${q === c.k ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500' : 'border-slate-200 hover:border-slate-300'}`}>
            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${q === c.k ? 'border-brand-600 bg-brand-600 text-white' : 'border-slate-300 bg-white'}`}>{q === c.k && <Check size={13} />}</span>
            <span className="min-w-0">
              <span className="block text-sm font-medium text-slate-900">{c.t[L]}</span>
              <span className="block text-xs text-slate-500">{c.d[L]}</span>
            </span>
          </button>
        ))}
      </div>
      <div className="mt-3 space-y-1 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
        <p>{T('Made lighter: photos, scanned or photographed PDFs, and plain files like CSV, text and old Word / Excel (.doc, .xls), which are packed without losing anything.', 'हलक्या होतात: फोटो, स्कॅन किंवा फोटो काढलेल्या PDF, आणि CSV, मजकूर, जुन्या Word / Excel (.doc, .xls) सारख्या साध्या फाईल, ज्या काहीही न गमावता लहान केल्या जातात.', 'हल्की होती हैं: फोटो, स्कैन या फोटो ली गई PDF, और CSV, टेक्स्ट, पुरानी Word / Excel (.doc, .xls) जैसी सादी फ़ाइलें, जो बिना कुछ खोए छोटी की जाती हैं.')[L]}</p>
        <p>{T('Cannot be made lighter: new Word, Excel and PowerPoint files (.docx, .xlsx, .pptx), ZIP, audio and video. They are already packed, so they go up as they are. Typed PDFs, logos, signatures and scans made in the app are also kept as they are.', 'हलक्या होत नाहीत: नवीन Word, Excel, PowerPoint फाईल (.docx, .xlsx, .pptx), ZIP, ऑडिओ आणि व्हिडिओ. त्या आधीच लहान केलेल्या असतात, म्हणून जशाच्या तशा जातात. टाईप केलेल्या PDF, लोगो, सही आणि ॲपमध्ये केलेले स्कॅनही तसेच ठेवले जातात.', 'हल्की नहीं होतीं: नई Word, Excel, PowerPoint फ़ाइलें (.docx, .xlsx, .pptx), ZIP, ऑडियो और वीडियो. ये पहले से छोटी की हुई होती हैं, इसलिए जैसी हैं वैसी जाती हैं. टाइप की हुई PDF, लोगो, हस्ताक्षर और ऐप में किए स्कैन भी वैसे ही रखे जाते हैं.')[L]}</p>
      </div>
    </div>
  );
}
