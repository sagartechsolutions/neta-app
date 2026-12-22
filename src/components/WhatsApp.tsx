import { useState } from 'react';
import { Copy, Download, Loader2, Paperclip, Send } from 'lucide-react';
import { waLink, type Lang } from '../lib/format';
import { androidApp } from '../lib/phone';
import { PickContact } from './PickContact';
import { Modal, Segmented, toast } from './ui';
import { useSession } from '../lib/session';
import { T } from '../../shared/library/types';

// Words of the share box, in the person's language (the message itself has its own language choice).
const WX = {
  title: T('Send on WhatsApp', 'WhatsApp वर पाठवा', 'WhatsApp पर भेजें'),
  attach: T('Attach the letter as PDF', 'पत्र PDF म्हणून जोडा', 'पत्र PDF के रूप में जोड़ें'),
  pdfSaved: T('PDF saved. Attach it in the WhatsApp chat that opens.', 'PDF जतन केली. उघडणाऱ्या WhatsApp चॅटमध्ये ती जोडा.', 'PDF सहेजी गई. खुलने वाली WhatsApp चैट में उसे जोड़ें.'),
  noShare: T('Could not share. Please try again.', 'पाठवता आले नाही. पुन्हा प्रयत्न करा.', 'भेजा नहीं जा सका. फिर से कोशिश करें.'),
  copied: T('Message copied', 'संदेश कॉपी केला', 'संदेश कॉपी हुआ'),
  copy: T('Copy', 'कॉपी करा', 'कॉपी करें'),
  sharePdf: T('Share with PDF', 'PDF सोबत पाठवा', 'PDF के साथ भेजें'),
  open: T('Open WhatsApp', 'WhatsApp उघडा', 'WhatsApp खोलें'),
  message: T('Message', 'संदेश', 'संदेश'),
  number: T('WhatsApp number (leave empty to choose in WhatsApp)', 'WhatsApp नंबर (रिकामा ठेवल्यास WhatsApp मध्ये निवडता येईल)', 'WhatsApp नंबर (ख़ाली छोड़ें तो WhatsApp में चुन सकते हैं)'),
  howPhone: T('On a phone, choose WhatsApp in the share list. On a computer the PDF is saved and the chat opens for you to attach it.',
    'फोनवर पाठवण्याच्या यादीत WhatsApp निवडा. संगणकावर PDF जतन होते आणि ती जोडण्यासाठी चॅट उघडते.',
    'फ़ोन पर भेजने की सूची में WhatsApp चुनें. कंप्यूटर पर PDF सहेजी जाती है और उसे जोड़ने के लिए चैट खुलती है.'),
};

/** WhatsApp logo in its own colours, so the share buttons are easy to spot. */
export function WaIcon({ size = 16, className = '' }: { size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} className={className} aria-hidden="true">
      <path fill="currentColor" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.3.6 4.4 1.7 6.3L3.2 29l7.3-1.9c1.8 1 3.8 1.5 5.9 1.5 7 0 12.7-5.7 12.7-12.6S23 3 16 3Zm0 23.2c-1.9 0-3.8-.5-5.4-1.5l-.4-.2-4.3 1.1 1.2-4.2-.3-.4a10.5 10.5 0 0 1-1.6-5.5C5.2 9.8 10 5.1 16 5.1s10.7 4.7 10.7 10.6S21.9 26.2 16 26.2Zm5.9-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1-.3-.2-1.4-.5-2.6-1.6-1-.9-1.6-1.9-1.8-2.2-.2-.3 0-.5.1-.7l.5-.6.3-.5c.1-.2 0-.4 0-.6l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4-.3.3-1.2 1.1-1.2 2.8 0 1.6 1.2 3.2 1.4 3.4.2.2 2.4 3.6 5.7 5 .8.4 1.4.6 1.9.7.8.3 1.5.2 2.1.1.6-.1 1.9-.8 2.2-1.5.3-.7.3-1.4.2-1.5-.1-.1-.3-.2-.6-.4Z" />
    </svg>
  );
}

export type WaMsgs = string | Partial<Record<Lang, string>>;
type Msgs = WaMsgs;

/** Small green WhatsApp link for a phone number in lists. */
export function WaQuick({ phone, text = '' }: { phone?: unknown; text?: string }) {
  if (!phone) return null;
  return <a className="inline-flex h-6 w-6 items-center justify-center rounded-full text-[#1faa53] hover:bg-emerald-50" href={waLink(String(phone), text)} target="_blank" rel="noreferrer" title="WhatsApp" onClick={(e) => e.stopPropagation()}><WaIcon size={15} /></a>;
}
const LANG_L: Record<Lang, string> = { mr: 'मराठी', hi: 'हिंदी', en: 'English' };

/**
 * One share box for the whole app: pick the language, edit the message, add the person's number,
 * then open WhatsApp. With a file (a letter PDF), phones get the normal share sheet with WhatsApp in it.
 */
export function WhatsAppShare({ title, phone: phone0 = '', messages, file, fileLabel, defaultLang = 'mr', onClose }: {
  title?: string; phone?: string | null; messages: Msgs; file?: () => Promise<File>; fileLabel?: string; defaultLang?: Lang; onClose: () => void;
}) {
  const { lang: ui } = useSession();
  const U: Lang = ui === 'mr' || ui === 'hi' ? ui : 'en';
  const multi = typeof messages !== 'string';
  const langs = multi ? (Object.keys(messages) as Lang[]).filter((l) => (messages as Record<string, string>)[l]) : [];
  const [lang, setLang] = useState<Lang>(multi ? (langs.includes(defaultLang) ? defaultLang : langs[0] ?? 'mr') : defaultLang);
  const pick = (l: Lang) => (typeof messages === 'string' ? messages : messages[l] ?? '');
  const [text, setText] = useState(pick(lang));
  const [phone, setPhone] = useState(String(phone0 ?? '').replace(/\D/g, '').slice(-10));
  const [attach, setAttach] = useState(!!file);
  const [busy, setBusy] = useState(false);

  async function send() {
    if (attach && file) {
      setBusy(true);
      try {
        const f = await file();
        // The Android app opens this person's chat with the PDF in it; without a number, the share list below is used.
        const app = androidApp();
        if (app?.hasWhatsapp && phone.length === 10) { await app.whatsapp({ phone, text, file: f }); onClose(); return; }
        const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
        if (nav.canShare?.({ files: [f] })) {
          await nav.share({ files: [f], text });
          onClose();
          return;
        }
        // Computers without file sharing: save the PDF, then open the chat to attach it.
        const a = document.createElement('a');
        a.href = URL.createObjectURL(f); a.download = f.name; a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 30000);
        toast(WX.pdfSaved[U]);
      } catch (e) {
        if ((e as Error).name !== 'AbortError') toast((e as Error).message || WX.noShare[U], 'error');
        setBusy(false);
        return;
      } finally { setBusy(false); }
    }
    window.open(waLink(phone, text), '_blank', 'noopener');
    onClose();
  }

  return (
    <Modal title={<span className="flex items-center gap-2"><span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#25d366] text-white"><WaIcon size={16} /></span>{title ?? WX.title[U]}</span>} onClose={onClose}
      footer={<div className="flex flex-wrap justify-end gap-2">
        <button type="button" className="btn-ghost" onClick={() => { navigator.clipboard.writeText(text).then(() => toast(WX.copied[U]), () => toast(text)); }}><Copy size={15} /> {WX.copy[U]}</button>
        <button type="button" className="btn-wa" disabled={busy || !text.trim()} onClick={send}>{busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} {attach && file ? WX.sharePdf[U] : WX.open[U]}</button>
      </div>}>
      <div className="space-y-3">
        {multi && langs.length > 1 && <Segmented value={lang} onChange={(l) => { setLang(l as Lang); setText(pick(l as Lang)); }} items={langs.map((l) => ({ k: l, l: LANG_L[l] }))} />}
        <div>
          <label className="label">{WX.message[U]}</label>
          <textarea className="input min-h-40 text-[15px] leading-relaxed" value={text} onChange={(e) => setText(e.target.value)} />
        </div>
        <div>
          <label className="label">{WX.number[U]}</label>
          <div className="flex items-center rounded-lg border border-slate-300 bg-white shadow-xs focus-within:border-brand-500 focus-within:ring-3 focus-within:ring-brand-100">
            <span className="border-r border-slate-200 px-2.5 text-sm text-slate-500">+91</span>
            <input className="min-w-0 flex-1 bg-transparent px-3 py-2 text-sm outline-none" inputMode="numeric" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(-10))} placeholder="98XXXXXXXX" />
            <PickContact L={U} onPick={(c) => setPhone(c.phone)} />
          </div>
        </div>
        {file && (
          <label className="flex cursor-pointer items-start gap-2 rounded-xl border border-emerald-200 bg-emerald-50/60 p-3 text-sm">
            <input type="checkbox" className="mt-0.5" checked={attach} onChange={(e) => setAttach(e.target.checked)} />
            <span><span className="flex items-center gap-1.5 font-medium text-emerald-900"><Paperclip size={14} /> {fileLabel ?? WX.attach[U]}</span>
              <span className="text-xs text-emerald-800/80"><Download size={11} className="mr-1 inline" />{WX.howPhone[U]}</span></span>
          </label>
        )}
      </div>
    </Modal>
  );
}
