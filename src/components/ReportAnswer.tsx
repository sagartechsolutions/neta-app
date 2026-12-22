// "Report" under every AI answer: offensive, wrong or something else. It goes to the platform team (/admin, AI key and limits).
import { useState } from 'react';
import { Flag } from 'lucide-react';
import { api } from '../lib/api';
import { said } from '../lib/codeWords';
import { useOffice, useSession } from '../lib/session';
import { T, type L3, type Lang } from '../../shared/library/types';
import { ErrorNote, Modal, toast } from './ui';

const RX = {
  report: T('Report', 'चूक कळवा', 'शिकायत करें'),
  title: T('Report this AI answer', 'या AI उत्तराबद्दल कळवा', 'इस AI जवाब की शिकायत करें'),
  what: T('What is wrong with it?', 'यात काय चुकीचे आहे?', 'इसमें क्या गलत है?'),
  note: T('Anything to add? (optional)', 'आणखी काही सांगायचे? (ऐच्छिक)', 'और कुछ कहना है? (वैकल्पिक)'),
  sees: T('The app team will see this answer and your note.', 'हे उत्तर व तुमची टीप ॲपच्या टीमला दिसेल.', 'यह जवाब और आपकी टिप्पणी ऐप टीम को दिखेगी.'),
  send: T('Send report', 'कळवा', 'भेजें'),
  cancel: T('Cancel', 'रद्द करा', 'रद्द करें'),
  thanks: T('Reported. Thank you.', 'कळवले. धन्यवाद.', 'शिकायत भेजी गई. धन्यवाद.'),
};
const REASONS: { k: string; l: L3 }[] = [
  { k: 'offensive', l: T('Offensive, hateful or harmful', 'आक्षेपार्ह, द्वेषपूर्ण किंवा घातक', 'आपत्तिजनक, नफ़रत भरा या हानिकारक') },
  { k: 'wrong', l: T('Wrong or made up', 'चुकीचे किंवा बनावट', 'गलत या मनगढ़ंत') },
  { k: 'other', l: T('Something else', 'दुसरे काही', 'कुछ और') },
];

export function ReportAnswer({ text, className = 'btn-ghost btn-sm text-slate-500' }: { text: string; className?: string }) {
  const { base } = useOffice();
  const { lang } = useSession();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('offensive');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function send() {
    setBusy(true); setError(null);
    try {
      await api.post(`${base}/ai/report`, { reason, note, answer: text });
      setOpen(false); setNote('');
      toast(RX.thanks[L]);
    } catch (e) { setError(said(e, L)); } finally { setBusy(false); }
  }

  return (
    <>
      <button type="button" className={className} onClick={() => setOpen(true)}><Flag size={13} /> {RX.report[L]}</button>
      {open && (
        <Modal title={RX.title[L]} onClose={() => setOpen(false)} footer={
          <div className="flex justify-end gap-2">
            <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>{RX.cancel[L]}</button>
            <button type="button" className="btn-primary" disabled={busy} onClick={send}>{RX.send[L]}</button>
          </div>}>
          <div className="space-y-3 text-sm text-slate-700">
            <ErrorNote error={error} />
            <fieldset className="space-y-1">
              <legend className="label">{RX.what[L]}</legend>
              {REASONS.map((r) => (
                <label key={r.k} className="flex min-h-11 items-center gap-2.5">
                  <input type="radio" name="ai-report" className="h-5 w-5" checked={reason === r.k} onChange={() => setReason(r.k)} /> {r.l[L]}
                </label>
              ))}
            </fieldset>
            <div><label className="label" htmlFor="ai-report-note">{RX.note[L]}</label>
              <textarea id="ai-report-note" className="input min-h-20" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} /></div>
            <p className="text-xs text-slate-500">{RX.sees[L]}</p>
          </div>
        </Modal>
      )}
    </>
  );
}
