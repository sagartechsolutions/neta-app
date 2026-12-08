import { useCallback, useEffect, useRef, useState } from 'react';
import { ErrorNote, Modal, PageHeader, Spinner, Stat, Chip } from '../components/ui';
import { api, inr, today } from '../lib/api';
import { createVault, decrypt, encrypt, unlock } from '../lib/tijori';
import { useSession } from '../lib/session';
import { T, type Lang } from '../../shared/library/types';
import { BOOK_W, MODE_W, word } from '../lib/words';
import { dateL } from './screenWords';

type Vault = { salt: string; check_iv: string; check_cipher: string };
type Enc = { id: string; iv: string; cipher: string; created_at: string };
type Entry = { date: string; direction: 'in' | 'out'; mode: 'cash' | 'bank'; amount: number; book: string; party: string; note: string };
type Plain = Entry & { id: string };

const AUTO_LOCK_MS = 5 * 60 * 1000;
const BOOKS = ['personal', 'election', 'office', 'events', 'social', 'donations', 'karyakarta', 'vehicles', 'other'];

// Words of the Tijori screens (texts only: the locking and the stored entries are not touched here).
const W = {
  sub: T(
    'Your private locked ledger. Encrypted on this device with your PIN before it is saved. Only you can open it: not your staff, not the office, not us.',
    'तुमची खासगी, कुलूपबंद वही. जतन करण्यापूर्वी ती याच फोनवर तुमच्या PIN ने कुलूपबंद होते. ती फक्त तुम्हीच उघडू शकता: तुमचे कर्मचारी नाही, कार्यालय नाही, आम्हीही नाही.',
    'आपकी निजी, ताले वाली बही. सहेजने से पहले यह इसी फोन पर आपके PIN से ताले में बंद होती है. इसे सिर्फ़ आप खोल सकते हैं: आपके कर्मचारी नहीं, कार्यालय नहीं, हम भी नहीं.',
  ),
  setupTitle: T('Set up your Tijori', 'तुमची तिजोरी तयार करा', 'अपनी तिजोरी बनाएँ'),
  pinShort: T('PIN must be at least 6 digits', 'PIN किमान 6 अंकी असावा', 'PIN कम से कम 6 अंकों का हो'),
  pinMismatch: T('The two PINs do not match', 'दोन्ही PIN जुळत नाहीत', 'दोनों PIN मेल नहीं खाते'),
  wrongPin: T('Wrong PIN', 'चुकीचा PIN', 'गलत PIN'),
  choosePin: T('Choose a PIN (6 or more digits)', 'PIN निवडा (6 किंवा जास्त अंक)', 'PIN चुनें (6 या ज़्यादा अंक)'),
  pinAgain: T('Enter the PIN again', 'PIN पुन्हा लिहा', 'PIN फिर से लिखें'),
  important: T(
    'Important: if you forget this PIN, the entries cannot be recovered by anyone. Write it down and keep it safe.',
    'महत्त्वाचे: हा PIN विसरल्यास नोंदी कोणालाही परत मिळवता येणार नाहीत. तो लिहून सुरक्षित ठेवा.',
    'ज़रूरी: यह PIN भूल गए तो प्रविष्टियाँ कोई भी वापस नहीं ला सकेगा. इसे लिखकर सुरक्षित रखें.',
  ),
  settingUp: T('Setting up…', 'तयार होत आहे…', 'बन रही है…'),
  create: T('Create Tijori', 'तिजोरी तयार करा', 'तिजोरी बनाएँ'),
  enterPin: T('Enter PIN to open', 'उघडण्यासाठी PIN लिहा', 'खोलने के लिए PIN लिखें'),
  opening: T('Opening…', 'उघडत आहे…', 'खुल रही है…'),
  open: T('Open', 'उघडा', 'खोलें'),
  forgot: T('Forgot PIN? Reset Tijori (deletes all entries)', 'PIN विसरलात? तिजोरी पुन्हा सुरू करा (सर्व नोंदी पुसल्या जातील)', 'PIN भूल गए? तिजोरी फिर से शुरू करें (सारी प्रविष्टियाँ मिट जाएँगी)'),
  resetAsk: T(
    'This permanently deletes your Tijori and every entry in it. Nobody, including us, can recover them. Continue?',
    'यामुळे तुमची तिजोरी व तिच्यातील सर्व नोंदी कायमच्या पुसल्या जातील. आम्हीसुद्धा त्या परत आणू शकणार नाही. पुढे जायचे?',
    'इससे आपकी तिजोरी और उसकी सारी प्रविष्टियाँ हमेशा के लिए मिट जाएँगी. हम भी उन्हें वापस नहीं ला सकेंगे. आगे बढ़ें?',
  ),
  delAsk: T('Delete this entry?', 'ही नोंद काढून टाकायची?', 'यह प्रविष्टि हटाएँ?'),
  openSub: T(
    'Open. Locks automatically after 5 minutes of no activity or when you leave this tab.',
    'उघडी आहे. 5 मिनिटे काही हालचाल नसल्यास किंवा हे पान सोडल्यास आपोआप बंद होते.',
    'खुली है. 5 मिनट तक कोई हलचल न हो या यह पेज छोड़ दें तो अपने आप बंद हो जाती है.',
  ),
  lockNow: T('Lock now', 'आत्ता बंद करा', 'अभी बंद करें'),
  addEntry: T('Add entry', 'नोंद जोडा', 'प्रविष्टि जोड़ें'),
  editEntry: T('Edit entry', 'नोंद बदला', 'प्रविष्टि बदलें'),
  cash: T('Cash', 'रोख', 'नकद'),
  bank: T('Bank', 'बँक', 'बैंक'),
  total: T('Total', 'एकूण', 'कुल'),
  noEntries: T('No entries yet.', 'अजून नोंदी नाहीत.', 'अभी कोई प्रविष्टि नहीं.'),
  date: T('Date', 'दिनांक', 'दिनांक'),
  book: T('Book', 'खाते', 'खाता'),
  partyNote: T('Party / note', 'व्यक्ती / टीप', 'व्यक्ति / टिप्पणी'),
  mode: T('Mode', 'पद्धत', 'तरीका'),
  amount: T('Amount', 'रक्कम', 'राशि'),
  recordOnly: T('Record-keeping only. This app does not hold, move or report money.', 'फक्त नोंदीसाठी. हे अ‍ॅप पैसे ठेवत नाही, पाठवत नाही किंवा कोणाला कळवत नाही.', 'केवल रिकॉर्ड के लिए. यह ऐप पैसा न रखता है, न भेजता है, न किसी को बताता है.'),
  inOut: T('In or out', 'जमा की खर्च', 'जमा या खर्च'),
  in: T('In', 'जमा', 'जमा'),
  out: T('Out', 'खर्च', 'खर्च'),
  cashOrBank: T('Cash or bank', 'रोख की बँक', 'नकद या बैंक'),
  amountRs: T('Amount (₹)', 'रक्कम (₹)', 'राशि (₹)'),
  party: T('Paid to / received from', 'कोणाला दिले / कोणाकडून आले', 'किसे दिया / किससे मिला'),
  note: T('Note', 'टीप', 'टिप्पणी'),
  del: T('Delete', 'काढून टाका', 'हटाएँ'),
  cancel: T('Cancel', 'रद्द करा', 'रद्द करें'),
  save: T('Save', 'जतन करा', 'सहेजें'),
};
const uiLang = (l: string): Lang => (l === 'mr' || l === 'hi' ? l : 'en');

export function TijoriPage() {
  const { t, lang } = useSession();
  const L = uiLang(lang);
  const [state, setState] = useState<{ vault: Vault | null; entries: Enc[] } | null>(null);
  const [key, setKey] = useState<CryptoKey | null>(null);
  const [rows, setRows] = useState<Plain[]>([]);
  const [pin, setPin] = useState('');
  const [pin2, setPin2] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState<Plain | 'new' | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const load = useCallback(async () => {
    const s = await api.get<{ vault: Vault | null; entries: Enc[] }>('/tijori');
    setState(s);
    return s;
  }, []);
  useEffect(() => { load().catch((e) => setError(e.message)); }, [load]);

  const lock = useCallback(() => { setKey(null); setRows([]); setPin(''); }, []);

  // Auto-lock after inactivity and when the tab is hidden.
  useEffect(() => {
    if (!key) return;
    const bump = () => { clearTimeout(timer.current); timer.current = window.setTimeout(lock, AUTO_LOCK_MS); };
    const vis = () => document.hidden && lock();
    bump();
    ['mousemove', 'keydown', 'touchstart'].forEach((e) => window.addEventListener(e, bump));
    document.addEventListener('visibilitychange', vis);
    return () => {
      clearTimeout(timer.current);
      ['mousemove', 'keydown', 'touchstart'].forEach((e) => window.removeEventListener(e, bump));
      document.removeEventListener('visibilitychange', vis);
    };
  }, [key, lock]);

  async function decryptAll(k: CryptoKey, entries: Enc[]) {
    const out: Plain[] = [];
    for (const e of entries) {
      try { out.push({ ...(await decrypt<Entry>(k, e.iv, e.cipher)), id: e.id }); } catch { /* skip unreadable */ }
    }
    out.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    setRows(out);
  }

  async function setup(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!/^\d{6,}$/.test(pin)) return setError(W.pinShort[L]);
    if (pin !== pin2) return setError(W.pinMismatch[L]);
    setBusy(true);
    try {
      const { key: k, vault } = await createVault(pin);
      await api.post('/tijori/vault', vault);
      await load();
      setKey(k); setRows([]); setPin(''); setPin2('');
    } catch (err) { setError((err as Error).message); } finally { setBusy(false); }
  }

  async function open(e: React.FormEvent) {
    e.preventDefault();
    if (!state?.vault) return;
    setBusy(true); setError(null);
    const k = await unlock(pin, state.vault);
    if (!k) { setError(W.wrongPin[L]); setBusy(false); return; }
    const s = await load();
    await decryptAll(k, s.entries);
    setKey(k); setPin(''); setBusy(false);
  }

  async function reset() {
    if (!confirm(W.resetAsk[L])) return;
    await api.del('/tijori/vault');
    lock();
    await load();
  }

  async function saveEntry(entry: Entry, id?: string) {
    if (!key) return;
    const c = await encrypt(key, entry);
    if (id) await api.put(`/tijori/entries/${id}`, c);
    else await api.post('/tijori/entries', c);
    const s = await load();
    await decryptAll(key, s.entries);
    setEditing(null);
  }

  async function removeEntry(id: string) {
    if (!key || !confirm(W.delAsk[L])) return;
    await api.del(`/tijori/entries/${id}`);
    const s = await load();
    await decryptAll(key, s.entries);
    setEditing(null);
  }

  if (!state) return error ? <ErrorNote error={error} /> : <Spinner />; // could not load (e.g. no network): say why

  const header = <PageHeader title={`🔒 ${t('Tijori')}`} subtitle={W.sub[L]} />;

  if (!state.vault) {
    return (
      <div>
        {header}
        <form onSubmit={setup} className="card max-w-md space-y-3 p-5">
          <h3 className="font-semibold">{W.setupTitle[L]}</h3>
          <ErrorNote error={error} />
          <div><label className="label" htmlFor="tj-pin">{W.choosePin[L]}</label><input id="tj-pin" className="input" type="password" inputMode="numeric" autoComplete="new-password" value={pin} onChange={(e) => setPin(e.target.value)} /></div>
          <div><label className="label" htmlFor="tj-pin2">{W.pinAgain[L]}</label><input id="tj-pin2" className="input" type="password" inputMode="numeric" autoComplete="new-password" value={pin2} onChange={(e) => setPin2(e.target.value)} /></div>
          <div className="rounded-lg bg-amber-50 p-3 text-xs text-amber-800">
            {W.important[L]}
          </div>
          <button className="btn-primary" disabled={busy}>{busy ? W.settingUp[L] : W.create[L]}</button>
        </form>
      </div>
    );
  }

  if (!key) {
    return (
      <div>
        {header}
        <form onSubmit={open} className="card max-w-sm space-y-3 p-5">
          <h3 className="font-semibold">{W.enterPin[L]}</h3>
          <ErrorNote error={error} />
          <input className="input text-center text-lg tracking-[0.5em]" type="password" inputMode="numeric" autoFocus autoComplete="current-password" aria-label="PIN" value={pin} onChange={(e) => setPin(e.target.value)} />
          <button className="btn-primary w-full" disabled={busy}>{busy ? W.opening[L] : W.open[L]}</button>
          <button type="button" className="w-full text-xs text-slate-500 hover:text-red-600" onClick={reset}>{W.forgot[L]}</button>
        </form>
      </div>
    );
  }

  const bal = (m: string) => rows.filter((r) => r.mode === m).reduce((a, r) => a + (r.direction === 'in' ? 1 : -1) * Number(r.amount || 0), 0);

  return (
    <div>
      <PageHeader title={`🔓 ${t('Tijori')}`} subtitle={W.openSub[L]}
        actions={<><button className="btn-outline" onClick={lock}>{W.lockNow[L]}</button><button className="btn-primary" onClick={() => setEditing('new')}>+ {W.addEntry[L]}</button></>} />
      <div className="mb-4 grid grid-cols-3 gap-3">
        <Stat label={W.cash[L]} value={inr(bal('cash'))} />
        <Stat label={W.bank[L]} value={inr(bal('bank'))} />
        <Stat label={W.total[L]} value={inr(bal('cash') + bal('bank'))} />
      </div>
      {rows.length === 0 ? <div className="card p-10 text-center text-sm text-slate-500">{W.noEntries[L]}</div> : (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr><th className="px-3 py-2">{W.date[L]}</th><th className="px-3 py-2">{W.book[L]}</th><th className="px-3 py-2">{W.partyNote[L]}</th><th className="px-3 py-2">{W.mode[L]}</th><th className="px-3 py-2 text-right">{W.amount[L]}</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((r) => (
                <tr key={r.id} className="cursor-pointer hover:bg-slate-50" onClick={() => setEditing(r)}>
                  <td className="px-3 py-2">{dateL(r.date, L)}</td>
                  <td className="px-3 py-2">{word(BOOK_W, r.book, L)}</td>
                  <td className="px-3 py-2"><div>{r.party}</div><div className="text-xs text-slate-500">{r.note}</div></td>
                  <td className="px-3 py-2"><Chip value={r.mode} text={word(MODE_W, r.mode, L)} /></td>
                  <td className={`px-3 py-2 text-right ${r.direction === 'in' ? 'text-emerald-700' : 'text-red-700'}`}>{r.direction === 'in' ? '+' : '−'}{inr(r.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {editing && <EntryForm L={L} entry={editing === 'new' ? null : editing} onClose={() => setEditing(null)} onSave={saveEntry} onDelete={removeEntry} />}
      <p className="mt-6 text-xs text-slate-400">{W.recordOnly[L]}</p>
    </div>
  );
}

function EntryForm({ L, entry, onClose, onSave, onDelete }: { L: Lang; entry: Plain | null; onClose: () => void; onSave: (e: Entry, id?: string) => Promise<void>; onDelete: (id: string) => void }) {
  const [f, setF] = useState<Entry>(entry ?? { date: today(), direction: 'out', mode: 'cash', amount: 0, book: 'personal', party: '', note: '' });
  const [busy, setBusy] = useState(false);
  const set = (k: keyof Entry) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => setF({ ...f, [k]: k === 'amount' ? Number(e.target.value) : e.target.value });
  return (
    <Modal title={entry ? W.editEntry[L] : W.addEntry[L]} onClose={onClose}>
      <form onSubmit={async (e) => { e.preventDefault(); setBusy(true); await onSave(f, entry?.id); setBusy(false); }} className="grid grid-cols-2 gap-3">
        <div><label className="label" htmlFor="tj-date">{W.date[L]}</label><input id="tj-date" type="date" className="input" value={f.date} onChange={set('date')} /></div>
        <div><label className="label" htmlFor="tj-book">{W.book[L]}</label><select id="tj-book" className="input" value={f.book} onChange={set('book')}>{BOOKS.map((b) => <option key={b} value={b}>{word(BOOK_W, b, L)}</option>)}</select></div>
        <div><label className="label" htmlFor="tj-dir">{W.inOut[L]}</label><select id="tj-dir" className="input" value={f.direction} onChange={set('direction')}><option value="in">{W.in[L]}</option><option value="out">{W.out[L]}</option></select></div>
        <div><label className="label" htmlFor="tj-mode">{W.cashOrBank[L]}</label><select id="tj-mode" className="input" value={f.mode} onChange={set('mode')}><option value="cash">{W.cash[L]}</option><option value="bank">{W.bank[L]}</option></select></div>
        <div className="col-span-2"><label className="label" htmlFor="tj-amt">{W.amountRs[L]}</label><input id="tj-amt" type="number" min={0} step="any" required className="input" value={f.amount || ''} onChange={set('amount')} /></div>
        <div className="col-span-2"><label className="label" htmlFor="tj-party">{W.party[L]}</label><input id="tj-party" className="input" value={f.party} onChange={set('party')} /></div>
        <div className="col-span-2"><label className="label" htmlFor="tj-note">{W.note[L]}</label><textarea id="tj-note" className="input" value={f.note} onChange={set('note')} /></div>
        <div className="col-span-2 flex justify-between">
          <div>{entry && <button type="button" className="btn-danger" onClick={() => onDelete(entry.id)}>{W.del[L]}</button>}</div>
          <div className="flex gap-2"><button type="button" className="btn-ghost" onClick={onClose}>{W.cancel[L]}</button><button className="btn-primary" disabled={busy}>{W.save[L]}</button></div>
        </div>
      </form>
    </Modal>
  );
}
