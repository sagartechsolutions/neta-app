// "Changed in the office too": the same field was changed on this phone without network and by somebody else meanwhile.
// Shown in the list of waiting entries: both values side by side, and the person chooses.
import { Building2, Smartphone } from 'lucide-react';
import { label } from '../lib/api';
import { discard, keepMine, type QueuedItem } from '../lib/offline';
import { useMembers } from '../lib/members';
import { DOC_W, EVENT_W, GENDER_W, ISSUE_CAT_W, ISSUE_STATUS_W, PRIORITY_W, RTI_W, SOURCE_W, word } from '../lib/words';
import { stageLabel } from '../projects/stages';
import { dateIn, dateTimeIn } from '../projects/dates';
import { T, type L3, type Lang } from '../../shared/library/types';

const CX = {
  text: T('Somebody in the office changed this too. Which one is right?', 'कार्यालयातील कोणीतरी हेही बदलले आहे. कोणते बरोबर आहे?', 'कार्यालय में किसी ने इसे भी बदला है। कौन सा सही है?'),
  office: T('In the office', 'कार्यालयात', 'कार्यालय में'),
  mine: T('Yours', 'तुमचे', 'आपका'),
  keepOffice: T('Keep the office’s', 'कार्यालयातील ठेवा', 'कार्यालय का रखें'),
  useMine: T('Use mine', 'माझे वापरा', 'मेरा रखें'),
  empty: T('(empty)', '(रिकामे)', '(खाली)'),
  someone: T('another person', 'दुसरी व्यक्ती', 'दूसरा व्यक्ति'),
  another: T('another choice', 'दुसरी निवड', 'दूसरा चुनाव'),
};
const FIELD: Record<string, L3> = {
  title: T('Title', 'शीर्षक', 'शीर्षक'), subject: T('Subject', 'विषय', 'विषय'), name: T('Name', 'नाव', 'नाम'), description: T('Details', 'तपशील', 'विवरण'),
  status: T('Status', 'स्थिती', 'स्थिति'), priority: T('Priority', 'प्राधान्य', 'प्राथमिकता'), category: T('Category', 'प्रकार', 'प्रकार'), kind: T('Type', 'प्रकार', 'प्रकार'),
  phone: T('Mobile', 'मोबाईल', 'मोबाइल'), citizen_name: T('Citizen', 'नागरिक', 'नागरिक'), citizen_phone: T('Mobile', 'मोबाईल', 'मोबाइल'), email: T('Email', 'ईमेल', 'ईमेल'),
  village_ward: T('Village / ward', 'गाव / प्रभाग', 'गाँव / वार्ड'), area: T('Village / ward', 'गाव / प्रभाग', 'गाँव / वार्ड'), address: T('Address', 'पत्ता', 'पता'), place: T('Place', 'ठिकाण', 'स्थान'), location: T('Place', 'ठिकाण', 'स्थान'),
  department: T('Department', 'विभाग', 'विभाग'), assigned_to: T('Assigned to', 'जबाबदारी', 'ज़िम्मेदारी'), notes: T('Notes', 'नोंदी', 'टिप्पणियाँ'), note: T('Notes', 'नोंदी', 'टिप्पणियाँ'),
  due_date: T('Follow-up date', 'पाठपुरावा तारीख', 'फ़ॉलो-अप तारीख'), next_followup: T('Follow-up date', 'पाठपुरावा तारीख', 'फ़ॉलो-अप तारीख'), starts_at: T('Starts', 'सुरुवात', 'शुरू'), ends_at: T('Ends', 'शेवट', 'समाप्ति'),
  gender: T('Gender', 'लिंग', 'लिंग'), occupation: T('Occupation', 'व्यवसाय', 'व्यवसाय'), designation: T('Post', 'पद', 'पद'), position: T('Post', 'पद', 'पद'), done: T('Done', 'झाले', 'पूरा'),
  estimated_cost: T('Estimated (₹)', 'अंदाजित (₹)', 'अनुमानित (₹)'), sanctioned_amount: T('Sanctioned (₹)', 'मंजूर (₹)', 'स्वीकृत (₹)'), spent_amount: T('Spent (₹)', 'खर्च (₹)', 'खर्च (₹)'), amount: T('Amount (₹)', 'रक्कम (₹)', 'राशि (₹)'),
  progress: T('Progress (%)', 'प्रगती (%)', 'प्रगति (%)'), photo_key: T('Photo', 'फोटो', 'फ़ोटो'), file_key: T('File', 'फाइल', 'फ़ाइल'),
};

export function ClashChoice({ item, L }: { item: QueuedItem; L: Lang }) {
  const members = useMembers();
  const say = (key: string, v: unknown): string => {
    if (v === null || v === undefined || v === '') return CX.empty[L];
    const s = String(v);
    if (key === 'assigned_to') return String(members.find((m) => m.user_id === s)?.full_name ?? CX.someone[L]);
    if (/_(id|key)$/.test(key)) return CX.another[L];
    if (key === 'status') return item.resource === 'works' ? stageLabel(s, L) : word({ issues: ISSUE_STATUS_W, documents: DOC_W, rti: RTI_W }[item.resource] ?? {}, s, L);
    if (key === 'priority') return word(PRIORITY_W, s, L);
    if (key === 'gender') return word(GENDER_W, s, L);
    if (item.resource === 'issues' && (key === 'category' || key === 'source')) return word(key === 'source' ? SOURCE_W : ISSUE_CAT_W, s, L);
    if (item.resource === 'events' && key === 'kind') return word(EVENT_W, s, L);
    if (/^\d{4}-\d\d-\d\d$/.test(s)) return dateIn(s, L);
    if (/^\d{4}-\d\d-\d\dT/.test(s)) return dateTimeIn(s, L);
    return /^[a-z]+(_[a-z]+)+$/.test(s) ? label(s) : s;
  };
  // A photo or file travels with its name: one line is enough.
  const shown = (item.clash ?? []).filter((c, _, all) => !(/_name$/.test(c.key) && all.some((x) => x.key === c.key.replace(/_name$/, '_key'))));
  return (
    <div className="mt-1.5">
      <p className="text-sm text-amber-900">{CX.text[L]}</p>
      <dl className="mt-1.5 grid gap-1.5">
        {shown.map((c) => (
          <div key={c.key} className="rounded-lg bg-slate-50 px-2.5 py-2 text-sm">
            <dt className="mb-0.5 text-xs font-medium text-slate-500">{FIELD[c.key]?.[L] ?? label(c.key)}</dt>
            <dd className="flex items-start gap-1.5"><Building2 size={14} className="mt-[3px] shrink-0 text-slate-400" /><span className="min-w-0 break-words"><span className="text-slate-500">{CX.office[L]}:</span> {say(c.key, c.theirs)}</span></dd>
            <dd className="flex items-start gap-1.5"><Smartphone size={14} className="mt-[3px] shrink-0 text-slate-400" /><span className="min-w-0 break-words"><span className="text-slate-500">{CX.mine[L]}:</span> {say(c.key, c.mine)}</span></dd>
          </div>
        ))}
      </dl>
      <div className="mt-2 flex flex-wrap gap-2">
        <button className="btn-outline btn-sm" onClick={() => { discard(item.id); }}>{CX.keepOffice[L]}</button>
        <button className="btn-primary btn-sm" onClick={() => { keepMine(item.id); }}>{CX.useMine[L]}</button>
      </div>
    </div>
  );
}
