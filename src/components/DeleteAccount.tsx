// "Delete my account" (worker/account.ts): a card in Settings > My profile, and the same steps on the public page /delete-account.
import { useState } from 'react';
import { Trash2 } from 'lucide-react';
import { api } from '../lib/api';
import { useSession } from '../lib/session';
import { said } from '../lib/codeWords';
import { ErrorNote, Modal, Spinner, toast } from './ui';
import { T, type Lang } from '../../shared/library/types';

type Closing = { id: string; name: string; others: number };
const DX = {
  title: T('Delete my account', 'माझे खाते हटवा', 'मेरा खाता हटाएँ'),
  what: T('Removes your name, mobile number, email, photo, sign-in and Tijori for good. This cannot be undone.',
    'तुमचे नाव, मोबाईल नंबर, ईमेल, फोटो, लॉगिन आणि तिजोरी कायमचे काढले जाते. हे परत आणता येत नाही.',
    'आपका नाम, मोबाइल नंबर, ईमेल, फ़ोटो, लॉगिन और तिजोरी हमेशा के लिए हट जाते हैं. इसे वापस नहीं लाया जा सकता.'),
  stays: T('Records you added in an office that goes on stay with that office, without your name in its team list. Payment receipts are kept as the tax law asks.',
    'चालू राहणाऱ्या कार्यालयात तुम्ही केलेल्या नोंदी त्या कार्यालयाकडे राहतात; टीमच्या यादीत तुमचे नाव राहत नाही. कर कायद्यानुसार पेमेंटच्या पावत्या ठेवल्या जातात.',
    'चालू रहने वाले कार्यालय में आपकी की हुई प्रविष्टियाँ उसी कार्यालय के पास रहती हैं; टीम सूची में आपका नाम नहीं रहता. कर कानून के अनुसार भुगतान की रसीदें रखी जाती हैं.'),
  closes: T('These offices have no other leader, so they are deleted too, with every record and file in them:',
    'या कार्यालयांत दुसरे नेते नाहीत, म्हणून ती सर्व नोंदी व फाइलींसह हटवली जातील:',
    'इन कार्यालयों में दूसरा नेता नहीं है, इसलिए ये सभी प्रविष्टियों और फ़ाइलों सहित हटा दिए जाएँगे:'),
  others: T('{n} other people use it', 'इतर {n} जण वापरतात', '{n} और लोग इस्तेमाल करते हैं'),
  keep: T('To keep an office, hand over your charge on the Team page first.', 'कार्यालय चालू ठेवायचे असेल तर आधी टीम पानावर पदभार सोपवा.', 'कार्यालय चालू रखना हो तो पहले टीम पेज पर कार्यभार सौंपें.'),
  type: T('Type DELETE to confirm', 'खात्री करण्यासाठी DELETE लिहा', 'पुष्टि के लिए DELETE लिखें'),
  go: T('Delete for good', 'कायमचे हटवा', 'हमेशा के लिए हटाएँ'),
  cancel: T('Cancel', 'रद्द करा', 'रद्द करें'),
  done: T('Your account is deleted.', 'तुमचे खाते हटवले.', 'आपका खाता हटा दिया गया.'),
};

export function DeleteAccountCard() {
  const { lang, refresh } = useSession();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const [offices, setOffices] = useState<Closing[] | null>(null);
  const [open, setOpen] = useState(false);
  const [word, setWord] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function look() {
    setOpen(true); setWord(''); setError(null); setOffices(null);
    try { setOffices((await api.get<{ offices: Closing[] }>('/me/delete-check')).offices); } catch (e) { setError(said(e, L)); }
  }
  async function remove() {
    setBusy(true); setError(null);
    try {
      await api.post('/me/delete', { confirm: 'DELETE', offices: offices!.map((o) => o.id) });
      toast(DX.done[L]);
      setOpen(false);
      await refresh();
    } catch (e) { setError(said(e, L)); } finally { setBusy(false); }
  }

  return (
    <div className="card space-y-3 border-red-200 p-4 sm:p-5">
      <h3 className="flex items-center gap-2 font-semibold text-red-700"><Trash2 size={17} /> {DX.title[L]}</h3>
      <p className="text-xs text-slate-600">{DX.what[L]}</p>
      <button type="button" className="btn-outline btn-sm" onClick={look}>{DX.title[L]}</button>
      {open && (
        <Modal title={DX.title[L]} onClose={() => setOpen(false)} footer={<>
          <button type="button" className="btn-ghost" onClick={() => setOpen(false)}>{DX.cancel[L]}</button>
          <button type="button" className="btn-primary bg-red-600 hover:bg-red-700" disabled={busy || !offices || word.trim().toUpperCase() !== 'DELETE'} onClick={remove}>{DX.go[L]}</button>
        </>}>
          <div className="space-y-3 text-sm text-slate-700">
            <ErrorNote error={error} />
            {!offices && !error && <Spinner />}
            {offices && <>
              <p>{DX.what[L]}</p>
              {offices.length > 0 && (
                <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-900">
                  <p>{DX.closes[L]}</p>
                  <ul className="mt-1 list-disc pl-5">{offices.map((o) => <li key={o.id}><b>{o.name}</b>{o.others > 0 && <> ({DX.others[L].replace('{n}', String(o.others))})</>}</li>)}</ul>
                  <p className="mt-2">{DX.keep[L]}</p>
                </div>
              )}
              <p className="text-xs text-slate-500">{DX.stays[L]}</p>
              <div><label className="label" htmlFor="del-word">{DX.type[L]}</label>
                <input id="del-word" className="input" autoCapitalize="characters" autoComplete="off" value={word} onChange={(e) => setWord(e.target.value)} /></div>
            </>}
          </div>
        </Modal>
      )}
    </div>
  );
}
