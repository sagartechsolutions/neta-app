import { useState, type ReactNode } from 'react';
import { ChevronDown, ChevronUp, UserSearch } from 'lucide-react';
import { ErrorNote, Modal, Segmented } from '../components/ui';
import { PickModal } from '../components/Pickers';
import { api, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { canTake, useMembers } from '../lib/members';
import { useDepartments } from '../lib/departments';
import { todayIso } from '../lib/format';
import { addDays } from '../../shared/rti';
import { ANNOUNCED_HINT, ESCALATE_TO, ESC_W, FUND_TYPE, FUND_TYPES, GROUP_WORDS, KINDS, WHOSE, WHOSE_NAME, WHOSE_NAME_EG, WHOSE_Q, WHOSE_W, fyList, fyOf, sideStagesFor, stageLabel, stagePicker, stagesFor, type Kind } from './stages';
import { fundName, uiLang, useFunds } from './common';
import { stageError } from './stageApi';
import { T } from '../../shared/library/types';
import { PRIORITY_W, word } from '../lib/words';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="mt-5">
      <h3 className="mb-2 border-b border-slate-100 pb-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</h3>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">{children}</div>
    </div>
  );
}

const NUM = ['estimated_cost', 'sanctioned_amount', 'released_amount', 'spent_amount', 'progress'];

/** Add or edit a project. New projects show only the basics; the rest opens on request. */
export function ProjectForm({ row, onClose, onSaved, initial }: { row: Row | null; onClose: () => void; onSaved: (id: string) => void; initial?: Record<string, unknown> }) {
  const { base } = useOffice();
  const { lang } = useSession();
  const L = uiLang(lang);
  const tr = (en: string, mr: string, hi: string) => T(en, mr, hi)[L];
  const members = useMembers();
  const depts = useDepartments();
  const funds = useFunds();
  const [d, setD] = useState<Record<string, unknown>>(() => row ? { ...row } : {
    kind: 'work', status: 'proposal', priority: 'normal', financial_year: fyOf(todayIso()), next_followup: addDays(todayIso(), 7), ...(initial ?? {}),
  });
  const [more, setMore] = useState(!!row);
  const [pick, setPick] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const kind = (d.kind === 'subject' ? 'subject' : 'work') as Kind;
  const work = kind === 'work';
  // Whose work (development works only): an opponent's or anyone else's work never uses our fund list.
  const others = work && d.whose === 'others';
  const escalating = ['to_escalate', 'escalated'].includes(String(d.status));
  const set = (k: string, v: unknown) => setD((x) => ({ ...x, [k]: v }));
  const v = (k: string) => (d[k] === null || d[k] === undefined ? '' : String(d[k]));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true); setError(null);
    try {
      const keys = ['title', 'kind', 'description', 'location', 'village_ward', 'department', 'fund_source', 'fund_id', 'financial_year', 'estimated_cost', 'sanctioned_amount', 'released_amount', 'spent_amount',
        'status', 'progress', 'priority', 'contractor', 'sanction_no', 'sanction_date', 'work_order_no', 'work_order_date', 'officer_name', 'officer_phone', 'officer_email', 'start_date', 'end_date', 'completed_date', 'next_followup', 'assigned_to', 'notes',
        'whose_name', ...(escalating || d.escalated_to ? ['escalated_to'] : [])];
      const p: Record<string, unknown> = {};
      for (const k of keys) {
        let x = d[k];
        if (x === '' || x === undefined) x = null;
        if (x !== null && NUM.includes(k)) x = Number(x);
        p[k] = x;
      }
      p.whose = others ? 'others' : 'ours';
      if (others) p.fund_id = null;
      else p.whose_name = null;
      if (p.fund_id) p.fund_source = funds.find((f) => f.id === p.fund_id)?.name ?? p.fund_source;
      if (row) { await api.edit(`${base}/r/works/${row.id}`, row, p); onSaved(row.id); }
      else { const r = await api.post<{ id: string }>(`${base}/r/works`, p); onSaved(r.id); }
    } catch (err) { setError(stageError(err, L)); } finally { setBusy(false); }
  }
  // The stage list of this kind, steps first and then "If stuck". An old saved stage shows only while it is the current one.
  const picker = stagePicker(kind, row && row.kind === d.kind ? row.status : null);

  const In = ({ k, l, type = 'text', full, hint, list, ph }: { k: string; l: string; type?: string; full?: boolean; hint?: string; list?: string[]; ph?: string }) => (
    <div className={full ? 'sm:col-span-2' : ''}>
      <label className="label">{l}</label>
      <input className="input" type={type} value={v(k)} placeholder={ph} list={list ? `pf-${k}` : undefined} inputMode={type === 'number' ? 'decimal' : undefined} min={type === 'number' ? 0 : undefined} step={type === 'number' ? 'any' : undefined}
        onChange={(e) => set(k, e.target.value)} />
      {list && <datalist id={`pf-${k}`}>{list.map((s) => <option key={s} value={s} />)}</datalist>}
      {hint && <p className="mt-1 text-xs text-slate-500">{hint}</p>}
    </div>
  );

  return (
    <Modal title={row ? tr('Edit project', 'प्रकल्प बदला', 'परियोजना बदलें') : tr('Add a project', 'प्रकल्प जोडा', 'परियोजना जोड़ें')} onClose={onClose} wide
      footer={<div className="flex justify-end gap-2"><button type="button" className="btn-ghost" onClick={onClose}>{tr('Cancel', 'रद्द करा', 'रद्द करें')}</button><button className="btn-primary" form="project-form" disabled={busy}>{busy ? tr('Saving…', 'जतन होत आहे…', 'सहेज रहे हैं…') : row ? tr('Save', 'जतन करा', 'सहेजें') : tr('Add project', 'प्रकल्प जोडा', 'परियोजना जोड़ें')}</button></div>}>
      <form id="project-form" onSubmit={save}>
        <ErrorNote error={error} />
        <div className="grid grid-cols-2 gap-2">
          {KINDS.map((k) => (
            <button type="button" key={k.k} onClick={() => setD((x) => ({ ...x, kind: k.k, status: row && row.kind === k.k ? row.status : [...stagesFor(k.k), ...sideStagesFor(k.k)].includes(String(x.status)) ? x.status : stagesFor(k.k)[0] }))}
              className={`rounded-xl border p-3 text-left transition ${kind === k.k ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500' : 'border-slate-200 hover:border-slate-300'}`}>
              <div className="text-sm font-semibold text-slate-900">{k.t[L]}</div>
              <div className="mt-0.5 text-xs text-slate-500">{k.hint[L]}</div>
            </button>
          ))}
        </div>
        {work && (
          <div className="mt-3">
            <label className="label">{WHOSE_Q[L]}</label>
            <Segmented value={others ? 'others' : 'ours'} onChange={(k) => set('whose', k)} items={WHOSE.map((k) => ({ k, l: WHOSE_W[k][L] }))} />
          </div>
        )}
        <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {others && (
            <div className="sm:col-span-2">
              <label className="label">{WHOSE_NAME[L]}</label>
              <input className="input" value={v('whose_name')} maxLength={200} onChange={(e) => set('whose_name', e.target.value)} placeholder={WHOSE_NAME_EG[L]} />
              <p className="mt-1 text-xs text-slate-500">{ANNOUNCED_HINT[L]}</p>
            </div>
          )}
          <div className="sm:col-span-2">
            <label className="label">{work ? tr('Name of the work', 'कामाचे नाव', 'कार्य का नाम') : tr('Subject', 'विषय', 'विषय')} <span className="text-red-500">*</span></label>
            <input className="input" required autoFocus={!row} value={v('title')} onChange={(e) => set('title', e.target.value)}
              placeholder={work ? tr('e.g. Concrete road from bus stand to Maruti temple, Shirwade', 'उदा. शिरवाडे, बसस्थानक ते मारुती मंदिर काँक्रीट रस्ता', 'जैसे शिरवाडे, बस स्टैंड से मारुति मंदिर तक कंक्रीट सड़क') : tr('e.g. Pending crop insurance claims of Niphad taluka', 'उदा. निफाड तालुक्यातील प्रलंबित पीक विमा दावे', 'जैसे निफाड तालुका के लंबित फसल बीमा दावे')} />
          </div>
          {In({ k: "department", l: tr('Department', 'विभाग', 'विभाग'), list: depts, ph: tr('e.g. PWD, Zilla Parishad', 'उदा. सार्वजनिक बांधकाम, जिल्हा परिषद', 'जैसे लोक निर्माण विभाग, जिला परिषद') })}
          {In({ k: "village_ward", l: tr('Village / ward', 'गाव / प्रभाग', 'गाँव / वार्ड') })}
          <div>
            <label className="label">{tr('Stage now', 'सध्याचा टप्पा', 'अभी का चरण')}</label>
            <select className="input" value={v('status')} onChange={(e) => set('status', e.target.value)}>
              <optgroup label={GROUP_WORDS.steps[L]}>{picker.steps.map((s) => <option key={s} value={s}>{stageLabel(s, L, kind)}</option>)}</optgroup>
              <optgroup label={GROUP_WORDS.stuck[L]}>{picker.stuck.map((s) => <option key={s} value={s}>{stageLabel(s, L, kind)}</option>)}</optgroup>
            </select>
          </div>
          {In({ k: "next_followup", l: tr('Next follow-up', 'पुढील पाठपुरावा', 'अगला अनुवर्तन'), type: "date" })}
          {escalating && In({ k: 'escalated_to', l: d.status === 'escalated' ? ESC_W.to[L] : ESC_W.plan[L], full: true, list: ESCALATE_TO.map((x) => x[L]) })}
          {work && (<>
            <div>
              <label className="label">{tr('Fund / scheme', 'निधी / योजना', 'निधि / योजना')}</label>
              {funds.length && !others ? (
                <select className="input" value={v('fund_id')} onChange={(e) => set('fund_id', e.target.value)}>
                  <option value="">{tr('Not decided / other', 'ठरले नाही / इतर', 'तय नहीं / अन्य')}</option>
                  {funds.map((f) => <option key={f.id} value={f.id}>{fundName(f)}</option>)}
                </select>
              ) : (
                <><input className="input" list="pf-fs" value={v('fund_source')} onChange={(e) => set('fund_source', e.target.value)} placeholder={tr('e.g. MLA fund, DPDC', 'उदा. आमदार निधी, जिल्हा नियोजन', 'जैसे विधायक निधि, जिला योजना')} />
                  <datalist id="pf-fs">{FUND_TYPES.map((f) => <option key={f} value={FUND_TYPE[f][L]} />)}</datalist></>
              )}
            </div>
            {In({ k: "estimated_cost", l: tr('Estimated cost (₹)', 'अंदाजित खर्च (₹)', 'अनुमानित लागत (₹)'), type: "number" })}
          </>)}
          <div className="sm:col-span-2">
            <label className="label">{work ? tr('Details / need of the work', 'तपशील / कामाची गरज', 'विवरण / कार्य की ज़रूरत') : tr('Details of the subject', 'विषयाचा तपशील', 'विषय का विवरण')}</label>
            <textarea className="input min-h-20" value={v('description')} onChange={(e) => set('description', e.target.value)}
              placeholder={work ? tr('Why is the work needed, how many people benefit, length / size…', 'काम का हवे, किती लोकांना फायदा, लांबी / आकार…', 'कार्य क्यों ज़रूरी है, कितने लोगों को लाभ, लंबाई / आकार…') : tr('What is pending, since when, what the department said…', 'काय प्रलंबित आहे, कधीपासून, विभाग काय म्हणाला…', 'क्या लंबित है, कब से, विभाग ने क्या कहा…')} />
          </div>
        </div>

        {!more ? (
          <button type="button" className="mt-3 flex min-h-10 items-center gap-1 text-left text-sm font-medium text-brand-700" onClick={() => setMore(true)}><ChevronDown size={16} className="shrink-0" /> {tr('More details (sanction, work order, officer, money)', 'अधिक तपशील (मंजुरी, कार्यारंभ आदेश, अधिकारी, रक्कम)', 'अधिक विवरण (स्वीकृति, कार्यादेश, अधिकारी, राशि)')}</button>
        ) : (<>
          {!row && <button type="button" className="mt-3 flex min-h-10 items-center gap-1 text-sm font-medium text-slate-500" onClick={() => setMore(false)}><ChevronUp size={16} /> {tr('Fewer details', 'कमी तपशील', 'कम विवरण')}</button>}
          {work && !others && funds.length > 0 && !d.fund_id && (
            <Section title={tr('Fund', 'निधी', 'निधि')}>
              <In k="fund_source" l={tr('Fund source (if not in the list)', 'निधीचा स्रोत (यादीत नसल्यास)', 'निधि का स्रोत (सूची में न हो तो)')} list={FUND_TYPES.map((f) => FUND_TYPE[f][L])} />
            </Section>
          )}
          {work && (
            <Section title={tr('Money', 'रक्कम', 'राशि')}>
              <div>
                <label className="label">{tr('Financial year', 'आर्थिक वर्ष', 'वित्तीय वर्ष')}</label>
                <select className="input" value={v('financial_year')} onChange={(e) => set('financial_year', e.target.value)}>
                  <option value="">-</option>
                  {fyList(todayIso()).map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
              {In({ k: "sanctioned_amount", l: tr('Sanctioned amount (₹)', 'मंजूर रक्कम (₹)', 'स्वीकृत राशि (₹)'), type: "number" })}
              {In({ k: "released_amount", l: tr('Released so far (₹)', 'आतापर्यंत वितरित (₹)', 'अब तक जारी (₹)'), type: "number" })}
              {In({ k: "spent_amount", l: tr('Spent so far (₹)', 'आतापर्यंत खर्च (₹)', 'अब तक खर्च (₹)'), type: "number" })}
              {In({ k: "progress", l: tr('Physical progress %', 'प्रत्यक्ष प्रगती %', 'भौतिक प्रगति %'), type: "number" })}
            </Section>
          )}
          {work && (
            <Section title={tr('Sanction and work order', 'मंजुरी व कार्यारंभ आदेश', 'स्वीकृति व कार्यादेश')}>
              {In({ k: "sanction_no", l: tr('Administrative approval / sanction no.', 'प्रशासकीय मान्यता / मंजुरी क्रमांक', 'प्रशासकीय स्वीकृति क्रमांक') })}
              {In({ k: "sanction_date", l: tr('Sanction date', 'मंजुरी दिनांक', 'स्वीकृति दिनांक'), type: "date" })}
              {In({ k: "work_order_no", l: tr('Work order no.', 'कार्यारंभ आदेश क्रमांक', 'कार्यादेश क्रमांक') })}
              {In({ k: "work_order_date", l: tr('Work order date', 'कार्यारंभ आदेश दिनांक', 'कार्यादेश दिनांक'), type: "date" })}
              {In({ k: "contractor", l: tr('Contractor / agency', 'ठेकेदार / संस्था', 'ठेकेदार / एजेंसी') })}
              {In({ k: "location", l: tr('Exact place / survey no.', 'नेमके ठिकाण / सर्वे क्रमांक', 'सटीक स्थान / सर्वे नंबर') })}
              {In({ k: "start_date", l: tr('Work started on', 'काम सुरू झाले', 'कार्य शुरू हुआ'), type: "date" })}
              {In({ k: "end_date", l: tr('Target completion', 'पूर्ण होण्याची लक्ष्य तारीख', 'पूरा होने की लक्ष्य तिथि'), type: "date" })}
              {In({ k: "completed_date", l: tr('Completed on', 'पूर्ण झाले', 'पूरा हुआ'), type: "date" })}
            </Section>
          )}
          <Section title={tr('Officer handling it', 'हाताळणारे अधिकारी', 'देखने वाले अधिकारी')}>
            {In({ k: "officer_name", l: tr('Officer name and post', 'अधिकाऱ्यांचे नाव व पद', 'अधिकारी का नाम व पद') })}
            {In({ k: "officer_phone", l: tr('Officer mobile', 'अधिकाऱ्यांचा मोबाईल', 'अधिकारी का मोबाइल'), type: "tel" })}
            {In({ k: "officer_email", l: tr('Officer email', 'अधिकाऱ्यांचा ईमेल', 'अधिकारी का ईमेल'), type: "email" })}
            <div className="flex items-end"><button type="button" className="btn-outline btn-sm" onClick={() => setPick(true)}><UserSearch size={15} /> {tr('Pick from officer contacts', 'अधिकारी संपर्कातून निवडा', 'अधिकारी संपर्क से चुनें')}</button></div>
          </Section>
          <Section title={tr('In the office', 'कार्यालयात', 'कार्यालय में')}>
            <div>
              <label className="label">{tr('Priority', 'प्राधान्य', 'प्राथमिकता')}</label>
              <select className="input" value={v('priority')} onChange={(e) => set('priority', e.target.value)}>
                {['urgent', 'high', 'normal', 'low'].map((p) => <option key={p} value={p}>{word(PRIORITY_W, p, L)}</option>)}
              </select>
            </div>
            <div>
              <label className="label">{tr('Handled by', 'जबाबदारी', 'ज़िम्मेदार')}</label>
              <select className="input" value={v('assigned_to')} onChange={(e) => set('assigned_to', e.target.value)}>
                <option value="">{tr('Nobody', 'कोणी नाही', 'कोई नहीं')}</option>
                {members.filter(canTake('works', v('assigned_to'))).map((m) => <option key={String(m.user_id)} value={String(m.user_id)}>{String(m.full_name)}</option>)}
              </select>
            </div>
            {!work && (
              <div>
                <label className="label">{tr('Year', 'वर्ष', 'वर्ष')}</label>
                <select className="input" value={v('financial_year')} onChange={(e) => set('financial_year', e.target.value)}>
                  <option value="">-</option>
                  {fyList(todayIso()).map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            )}
            <div className="sm:col-span-2">
              <label className="label">{tr('Office notes', 'कार्यालयीन नोंदी', 'कार्यालय नोट्स')}</label>
              <textarea className="input min-h-16" value={v('notes')} onChange={(e) => set('notes', e.target.value)} />
            </div>
          </Section>
        </>)}
      </form>
      {pick && <PickModal resource="officers" title={tr('Pick an officer', 'अधिकारी निवडा', 'अधिकारी चुनें')} onClose={() => setPick(false)} onPick={(o) => setD((x) => ({
        ...x, officer_name: [o.name, o.designation].filter(Boolean).join(', '), officer_phone: o.phone ?? x.officer_phone, officer_email: o.email ?? x.officer_email, department: x.department || o.department,
      }))} />}
    </Modal>
  );
}
