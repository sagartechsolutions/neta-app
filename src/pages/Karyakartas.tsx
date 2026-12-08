// Karyakartas: the worker network, each with a profile. (Owned by the parties and profiles feature.)
// A mobile number is needed for every new karyakarta (checked here and on the server); the photo and the other profile details are optional.
import { useCallback, useEffect, useMemo, useState } from 'react';
import { Cake, Phone, UserCheck } from 'lucide-react';
import { RecordPage, type Field } from '../components/RecordPage';
import { WaIcon, WaQuick } from '../components/WhatsApp';
import { Avatar } from '../components/Avatar';
import { KV } from '../components/ui';
import { openViewer } from '../components/Viewer';
import { api, fileUrl, type Row } from '../lib/api';
import { useOffice, useSession } from '../lib/session';
import { useBrand } from '../lib/brand';
import { lhFor } from '../lib/profile';
import { formatDate, waLink } from '../lib/format';
import { GREETINGS, fillGreeting } from '../lib/greetings';
import { GENDER_W, word, wordsOf } from '../lib/words';
import { T, type L3, type Lang } from '../../shared/library/types';

const K = {
  title: T('Karyakartas', 'कार्यकर्ते', 'कार्यकर्ता'),
  one: T('Karyakarta', 'कार्यकर्ता', 'कार्यकर्ता'),
  sub: T('Your worker network by village and booth, each with a profile.', 'गाव व बूथनुसार तुमचे कार्यकर्ते, प्रत्येकाच्या माहितीसह.', 'गाँव और बूथ के अनुसार आपके कार्यकर्ता, हर एक की जानकारी के साथ.'),
  empty: T('No karyakartas yet. Add them with their mobile numbers, or add many at once from Excel.', 'अजून एकही कार्यकर्ता नाही. मोबाईल नंबरसह जोडा, किंवा Excel मधून एकदम अनेक जोडा.', 'अभी कोई कार्यकर्ता नहीं. मोबाइल नंबर के साथ जोड़ें, या Excel से एक साथ कई जोड़ें.'),
  photo: T('Photo', 'फोटो', 'फ़ोटो'),
  name: T('Name', 'नाव', 'नाम'),
  mobile: T('Mobile', 'मोबाईल', 'मोबाइल'),
  mobileHint: T('Needed for every karyakarta: calls, WhatsApp and greetings use it.', 'प्रत्येक कार्यकर्त्यासाठी आवश्यक: कॉल, WhatsApp आणि शुभेच्छा यावरच जातात.', 'हर कार्यकर्ता के लिए ज़रूरी: कॉल, WhatsApp और शुभकामनाएँ इसी पर जाती हैं.'),
  village: T('Village / ward', 'गाव / प्रभाग', 'गाँव / वार्ड'),
  booth: T('Booth no.', 'बूथ क्र.', 'बूथ क्र.'),
  boothShort: T('Booth', 'बूथ', 'बूथ'),
  position: T('Responsibility', 'जबाबदारी', 'ज़िम्मेदारी'),
  wing: T('Wing / cell', 'आघाडी / सेल', 'प्रकोष्ठ / विंग'),
  gender: T('Gender', 'लिंग', 'लिंग'),
  dob: T('Date of birth', 'जन्मतारीख', 'जन्म तिथि'),
  dobHint: T('Used for birthday reminders on the dashboard', 'डॅशबोर्डवर वाढदिवसाची आठवण देण्यासाठी', 'डैशबोर्ड पर जन्मदिन की याद के लिए'),
  blood: T('Blood group', 'रक्तगट', 'ब्लड ग्रुप'),
  occupation: T('Occupation', 'व्यवसाय', 'व्यवसाय'),
  email: T('Email', 'ईमेल', 'ईमेल'),
  address: T('Address', 'पत्ता', 'पता'),
  joined: T('Working with us since', 'कधीपासून सोबत', 'कब से साथ'),
  active: T('Active (working with us now)', 'सक्रिय (सध्या सोबत काम करतात)', 'सक्रिय (अभी साथ काम करते हैं)'),
  activeShort: T('Active', 'सक्रिय', 'सक्रिय'),
  status: T('Status', 'स्थिती', 'स्थिति'),
  notActive: T('Not active', 'सक्रिय नाहीत', 'सक्रिय नहीं'),
  notes: T('Notes', 'नोंदी', 'नोट्स'),
  area: T('Area', 'भाग', 'क्षेत्र'),
  call: T('Call', 'फोन करा', 'फ़ोन करें'),
  wish: T('Birthday wish', 'वाढदिवसाच्या शुभेच्छा', 'जन्मदिन की बधाई'),
  years: T('years', 'वर्षे', 'वर्ष'),
  photoOpen: T('Open photo', 'फोटो उघडा', 'फ़ोटो खोलें'),
};

// Suggestions only: anything else can be typed.
const POSITIONS: L3[] = [
  T('Booth pramukh', 'बूथ प्रमुख', 'बूथ प्रमुख'), T('Panna pramukh', 'पन्ना प्रमुख', 'पन्ना प्रमुख'), T('Shakha pramukh', 'शाखा प्रमुख', 'शाखा प्रमुख'),
  T('Village president', 'गाव अध्यक्ष', 'गाँव अध्यक्ष'), T('Ward president', 'प्रभाग अध्यक्ष', 'वार्ड अध्यक्ष'), T('Taluka office bearer', 'तालुका पदाधिकारी', 'तालुका पदाधिकारी'),
  T('District office bearer', 'जिल्हा पदाधिकारी', 'जिला पदाधिकारी'), T('Social media', 'सोशल मीडिया', 'सोशल मीडिया'), T('Member', 'सदस्य', 'सदस्य'),
];
const WINGS: L3[] = [
  T('Youth', 'युवक', 'युवा'), T('Women', 'महिला', 'महिला'), T('Farmers', 'किसान', 'किसान'), T('Students', 'विद्यार्थी', 'छात्र'),
  T('Workers', 'कामगार', 'मज़दूर'), T('Minority', 'अल्पसंख्याक', 'अल्पसंख्यक'), T('SC', 'अनुसूचित जाती', 'अनुसूचित जाति'), T('ST', 'अनुसूचित जमाती', 'अनुसूचित जनजाति'),
  T('OBC', 'ओबीसी', 'ओबीसी'), T('Traders', 'व्यापारी', 'व्यापारी'), T('Cooperative', 'सहकार', 'सहकारिता'), T('Doctors', 'डॉक्टर', 'डॉक्टर'),
  T('Lawyers', 'वकील', 'वकील'), T('Senior citizens', 'ज्येष्ठ नागरिक', 'वरिष्ठ नागरिक'), T('Social media', 'सोशल मीडिया', 'सोशल मीडिया'),
];
const OCCUPATIONS: L3[] = [
  T('Farmer', 'शेतकरी', 'किसान'), T('Business', 'व्यवसाय', 'व्यापार'), T('Service', 'नोकरी', 'नौकरी'), T('Student', 'विद्यार्थी', 'विद्यार्थी'),
  T('Homemaker', 'गृहिणी', 'गृहिणी'), T('Labour', 'मजूर', 'मज़दूर'), T('Retired', 'निवृत्त', 'सेवानिवृत्त'), T('Professional', 'व्यावसायिक', 'पेशेवर'),
];
const BLOOD = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
const ACTIVE_W = { '1': ['Active', 'सक्रिय', 'सक्रिय'], '0': ['Not active', 'सक्रिय नाहीत', 'सक्रिय नहीं'] } as Record<string, [string, string, string]>;

/** Not active only when it was set so; old entries (empty) count as active. */
const inactive = (r: Row) => r.active !== null && r.active !== undefined && r.active !== '' && !Number(r.active);
const photoOf = (base: string, r: Row) => (r.photo_key ? fileUrl(base, r.photo_key, true) : null);
const distinct = (rows: Row[], k: string) =>
  [...new Set(rows.map((r) => String(r[k] ?? '').trim()).filter(Boolean))].sort((a, b) => a.localeCompare(b, undefined, { numeric: true })).slice(0, 300);
function age(dob: unknown) {
  const [y, m, d] = String(dob ?? '').slice(0, 10).split('-').map(Number);
  if (!y || !m || !d) return null;
  const now = new Date();
  let a = now.getFullYear() - y;
  if (now.getMonth() + 1 < m || (now.getMonth() + 1 === m && now.getDate() < d)) a--;
  return a > 0 && a < 120 ? a : null;
}

function NotActive({ L }: { L: Lang }) {
  return <span className="chip shrink-0 bg-amber-100 text-amber-800">{K.notActive[L]}</span>;
}

export function KaryakartasPage() {
  const { lang } = useSession();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  const { base, can } = useOffice();
  const { profile, office } = useBrand();
  const leader = lhFor(profile, office, L).name || office.leader_name || '';
  // All entries, only for the filter choices and typing suggestions (village, booth, wing). Without network there are none: typing still works.
  const [all, setAll] = useState<Row[]>([]);
  const mayRead = can(['leader', 'pa', 'staff']);
  const loadAll = useCallback(() => { if (mayRead) api.get<{ items: Row[] }>(`${base}/r/karyakartas?limit=2000`).then((r) => setAll(r.items)).catch(() => {}); }, [base, mayRead]);
  useEffect(() => { loadAll(); }, [loadAll]);
  const villages = useMemo(() => distinct(all, 'village_ward'), [all]);
  const booths = useMemo(() => distinct(all, 'booth_no'), [all]);
  const wings = useMemo(() => distinct(all, 'wing'), [all]);

  const fields: Field[] = [
    { key: 'photo_key', label: K.photo[L], type: 'photo' },
    { key: 'name', label: K.name[L], required: true },
    { key: 'phone', label: K.mobile[L], type: 'tel', mobile: true, required: true, hint: K.mobileHint[L] },
    { key: 'village_ward', label: K.village[L], suggest: villages },
    { key: 'booth_no', label: K.booth[L], suggest: booths },
    { key: 'position', label: K.position[L], suggest: POSITIONS.map((x) => x[L]) },
    { key: 'wing', label: K.wing[L], suggest: [...new Set([...WINGS.map((x) => x[L]), ...wings])] },
    { key: 'gender', label: K.gender[L], type: 'select', options: ['female', 'male', 'other'], optionLabels: wordsOf(GENDER_W, L) },
    { key: 'dob', label: K.dob[L], type: 'date', hint: K.dobHint[L] },
    { key: 'blood_group', label: K.blood[L], type: 'select', options: BLOOD, optionLabels: Object.fromEntries(BLOOD.map((b) => [b, b])) },
    { key: 'occupation', label: K.occupation[L], suggest: OCCUPATIONS.map((x) => x[L]) },
    { key: 'email', label: K.email[L], type: 'email' },
    { key: 'joined_on', label: K.joined[L], type: 'date' },
    { key: 'active', label: K.active[L], type: 'checkbox', default: () => 1 },
    { key: 'address', label: K.address[L], full: true },
    { key: 'notes', label: K.notes[L], type: 'textarea' },
  ];

  const filters = [
    ...(villages.length ? [{ key: 'village_ward', label: K.village[L], options: villages, labels: Object.fromEntries(villages.map((v) => [v, v])) }] : []),
    ...(booths.length ? [{ key: 'booth_no', label: K.boothShort[L], options: booths, labels: Object.fromEntries(booths.map((v) => [v, v])) }] : []),
    ...(wings.length ? [{ key: 'wing', label: K.wing[L], options: wings, labels: Object.fromEntries(wings.map((v) => [v, v])) }] : []),
    { key: 'active', label: K.status[L], options: ['1', '0'], labels: wordsOf(ACTIVE_W, L) },
  ];

  const phoneLink = (r: Row) => (r.phone ? (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <a className="text-brand-700 hover:underline" href={`tel:${r.phone}`} onClick={(e) => e.stopPropagation()}>{String(r.phone)}</a>
      <WaQuick phone={r.phone} />
    </span>
  ) : null);

  return (
    <RecordPage
      resource="karyakartas" title={K.title[L]} singular={K.one} icon={<UserCheck size={22} />}
      subtitle={K.sub[L]}
      emptyText={K.empty[L]}
      canWrite={['leader', 'pa', 'staff']}
      importable
      fields={fields}
      filters={filters}
      onChanged={loadAll}
      columns={[
        {
          key: 'name', label: K.name[L], text: (r) => String(r.name ?? ''),
          render: (r) => (
            <div className="flex min-w-0 items-center gap-2.5">
              <Avatar name={String(r.name ?? '')} photo={photoOf(base, r)} size={36} />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-1.5"><span className="break-words font-medium">{String(r.name ?? '')}</span>{inactive(r) && <NotActive L={L} />}</div>
                {r.occupation ? <div className="text-xs text-slate-500">{String(r.occupation)}</div> : null}
              </div>
            </div>
          ),
        },
        { key: 'phone', label: K.mobile[L], render: phoneLink, text: (r) => String(r.phone ?? '') },
        { key: 'village_ward', label: K.village[L] },
        { key: 'booth_no', label: K.boothShort[L] },
        { key: 'position', label: K.position[L] },
        { key: 'wing', label: K.wing[L] },
      ]}
      phoneRow={(r) => {
        const where = [r.village_ward, r.booth_no ? `${K.boothShort[L]} ${r.booth_no}` : ''].filter(Boolean).join(' · ');
        const role = [r.position, r.wing].filter(Boolean).join(' · ');
        return (
          <div className="flex items-center gap-3">
            <Avatar name={String(r.name ?? '')} photo={photoOf(base, r)} size={48} />
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5"><span className="min-w-0 break-words font-medium leading-snug text-slate-900">{String(r.name ?? '')}</span>{inactive(r) && <NotActive L={L} />}</div>
              {role && <div className="truncate text-xs text-slate-600">{role}</div>}
              <div className="truncate text-xs text-slate-500">{[r.phone, where].filter(Boolean).join(' · ')}</div>
            </div>
            {r.phone ? (
              <div className="flex shrink-0 items-center gap-1" onClick={(e) => e.stopPropagation()}>
                <a href={`tel:${r.phone}`} className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-700 active:bg-brand-100" aria-label={`${K.call[L]} ${r.phone}`} title={K.call[L]}><Phone size={18} /></a>
                <a href={waLink(r.phone, '')} target="_blank" rel="noreferrer" className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-[#1faa53] active:bg-emerald-100" aria-label={`WhatsApp ${r.phone}`} title="WhatsApp"><WaIcon size={19} /></a>
              </div>
            ) : null}
          </div>
        );
      }}
      card={(r) => <ProfileCard r={r} L={L} base={base} />}
      detailActions={(r) => (r.phone && r.dob ? (
        <a className="btn-outline btn-sm" target="_blank" rel="noreferrer" href={waLink(r.phone, fillGreeting(GREETINGS[0].text[L], String(r.name ?? ''), leader))}><Cake size={14} /> {K.wish[L]}</a>
      ) : null)}
    />
  );
}

/** The top of a karyakarta's panel: photo, name, responsibility, wing, mobile, area, then the other details. */
function ProfileCard({ r, L, base }: { r: Row; L: Lang; base: string }) {
  const photo = photoOf(base, r);
  const a = age(r.dob);
  const where = [r.village_ward, r.booth_no ? `${K.boothShort[L]} ${r.booth_no}` : ''].filter(Boolean).join(' · ');
  return (
    <div>
      <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-brand-50 to-white p-3 ring-1 ring-brand-100 sm:p-4">
        {photo ? (
          <button type="button" className="shrink-0 rounded-full" onClick={() => openViewer({ url: photo, name: String(r.photo_name ?? r.name ?? '') })} aria-label={K.photoOpen[L]} title={K.photoOpen[L]}>
            <Avatar name={String(r.name ?? '')} photo={photo} size={88} className="ring-2 ring-white shadow" />
          </button>
        ) : <Avatar name={String(r.name ?? '')} size={88} className="ring-2 ring-white shadow" />}
        <div className="min-w-0 flex-1">
          <div className="break-words text-lg font-semibold leading-snug text-slate-900">{String(r.name ?? '')}</div>
          {r.position ? <div className="break-words text-sm text-slate-700">{String(r.position)}</div> : null}
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {r.wing ? <span className="chip bg-brand-100 text-brand-800">{String(r.wing)}</span> : null}
            {inactive(r) ? <NotActive L={L} /> : <span className="chip bg-emerald-100 text-emerald-800">{K.activeShort[L]}</span>}
          </div>
        </div>
      </div>
      {r.phone ? (
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="font-mono text-base text-slate-900">{String(r.phone)}</span>
          <a className="btn-outline btn-sm min-h-10" href={`tel:${r.phone}`}><Phone size={15} /> {K.call[L]}</a>
        </div>
      ) : null}
      <div className="mt-2 divide-y divide-slate-100">
        <KV k={K.area[L]} v={where} />
        <KV k={K.gender[L]} v={r.gender ? word(GENDER_W, r.gender, L) : null} />
        <KV k={K.dob[L]} v={r.dob ? `${formatDate(String(r.dob), L, 'long')}${a ? ` (${a} ${K.years[L]})` : ''}` : null} />
        <KV k={K.blood[L]} v={r.blood_group ? String(r.blood_group) : null} />
        <KV k={K.occupation[L]} v={r.occupation ? String(r.occupation) : null} />
        <KV k={K.email[L]} v={r.email ? <a className="text-brand-700 hover:underline" href={`mailto:${r.email}`}>{String(r.email)}</a> : null} />
        <KV k={K.address[L]} v={r.address ? String(r.address) : null} />
        <KV k={K.joined[L]} v={r.joined_on ? formatDate(String(r.joined_on), L, 'long') : null} />
        <KV k={K.notes[L]} v={r.notes ? String(r.notes) : null} />
      </div>
    </div>
  );
}
