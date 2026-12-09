// Builds the demo office on the LOCAL test server (scripts/dev/serve.sh) through the real API, the same calls the app makes.
// Then scripts/demo/export.py turns the local database rows into worker/demo/snapshot.json, which the live Worker loads.
// Usage: npx esbuild scripts/demo/build.ts --bundle --platform=node --format=esm | node --input-type=module - [PORT]
import { readFileSync, writeFileSync } from 'node:fs';
import { COMMON_DEPARTMENTS } from '../../src/lib/departments';
import { newDoc, docToRow, applyTemplate, referenceText, type LetterDoc, type LetterRef } from '../../src/letters/model';

const port = process.argv[2] || '8788';
const origin = `http://127.0.0.1:${port}`;
const PASSWORD = 'Demo@1234';
const ages: Record<string, number> = {}; // record id -> days ago it was made (applied by the export)

type Jar = { cookie: string };
async function call(jar: Jar, method: string, path: string, body?: unknown) {
  const r = await fetch(origin + '/api' + path, { method, headers: { 'content-type': 'application/json', origin, ...(jar.cookie ? { cookie: jar.cookie } : {}) }, body: body ? JSON.stringify(body) : method === 'GET' ? undefined : '{}' });
  for (const c of r.headers.getSetCookie?.() ?? []) if (c.startsWith('neta_sid=')) jar.cookie = c.split(';')[0];
  const j: any = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`${method} ${path} → ${r.status} ${JSON.stringify(j)} ${JSON.stringify(body)?.slice(0, 300)}`);
  return j;
}
const day = (n: number) => { const d = new Date(Date.now() + 5.5 * 3600e3 + n * 864e5); return d.toISOString().slice(0, 10); };
const at = (n: number, hm: string) => `${day(n)}T${hm}`;

const L: Jar = { cookie: '' };
const leaderPhone = '6000000101';
const otp = await call(L, 'POST', '/auth/otp', { phone: leaderPhone, purpose: 'signup' });
await call(L, 'POST', '/auth/signup', { email: 'mla@demo.neta', password: PASSWORD, full_name: 'विक्रमसिंह जाधव', phone: leaderPhone, otp_id: otp.otp_id, code: otp.test_code });
await call(L, 'PATCH', '/me', { lang: 'mr' });
const { id: officeId } = await call(L, 'POST', '/offices', {
  name: 'आमदार जनसंपर्क कार्यालय, जुन्नर', leader_name: 'विक्रमसिंह जाधव', level: 'mla', state: 'Maharashtra', district: 'Pune', constituency: 'जुन्नर',
  party_id: 'independent', phone: leaderPhone, area_code: 'MH-AC-195', area_names: { en: 'Junnar', mr: 'जुन्नर', hi: 'जुन्नर' }, paper: 'plain',
});
const B = `/o/${officeId}`;
const res = async (jar: Jar, r: string, data: Record<string, unknown>, age = 0) => { const x = await call(jar, 'POST', `${B}/r/${r}`, data); if (age) ages[x.id] = age; return x; };
const patch = (jar: Jar, r: string, id: string, data: Record<string, unknown>) => call(jar, 'PATCH', `${B}/r/${r}/${id}`, data);

// ---------- Posts: MLA (main), a party post and a government committee post ----------
async function stepup(jar: Jar) {
  for (let i = 0; ; i++) {
    try { const o = await call(jar, 'POST', '/me/otp', { purpose: 'stepup' }); await call(jar, 'POST', '/me/stepup', { otp_id: o.otp_id, code: o.test_code }); return; }
    catch (e) { if (i > 2 || !/429/.test(String(e))) throw e; await new Promise((r) => setTimeout(r, 47000)); }
  }
}
await stepup(L);
let info = await call(L, 'GET', `${B}/info`);
let profile: any = JSON.parse(info.office.profile || '{}');
const p0 = (profile.positions ?? [])[0] ?? { id: 'p0', kind: 'mla', main: true };
profile = {
  ...profile,
  phone: leaderPhone,
  address: 'जनसंपर्क कार्यालय, शिवनेरी रोड, जुन्नर, जि. पुणे - 410502',
  email: 'mla@demo.neta',
  positions: [
    { ...p0, id: 'p0', kind: 'mla', main: true, area: 'जुन्नर', area_code: 'MH-AC-195', area_names: { en: 'Junnar', mr: 'जुन्नर', hi: 'जुन्नर' }, district: 'Pune' },
    { id: 'pparty1', kind: 'party_office_bearer', title: { mr: 'जिल्हाध्यक्ष, जुन्नर विकास आघाडी', en: 'District President, Junnar Vikas Aghadi', hi: 'जिला अध्यक्ष, जुन्नर विकास आघाडी' }, area: 'पुणे जिल्हा', district: 'Pune' },
    { id: 'pcomm01', kind: 'other', title: { mr: 'सदस्य, जिल्हा नियोजन समिती, पुणे', en: 'Member, District Planning Committee, Pune', hi: 'सदस्य, जिला योजना समिति, पुणे' }, area: 'पुणे जिल्हा', district: 'Pune' },
  ],
};
await call(L, 'PATCH', `${B}/info`, { profile });
info = await call(L, 'GET', `${B}/info`);
profile = JSON.parse(info.office.profile || '{}');

// ---------- Constituency places from the ready list (Census 2011): Junnar taluka, its villages and town ----------
{
  const ix = JSON.parse(readFileSync('public/geo/mh/index.json', 'utf8'));
  const ac = ix.areas.find((a: any) => a.id === 'MH-AC-195');
  const rows: any[] = [{ code: 'root', kind: 'area', name: 'जुन्नर', name_en: 'Junnar' }];
  for (const tp of ac.t) {
    const t = ix.areas.find((a: any) => a.id === tp.id);
    rows.push({ code: t.id, parent: 'root', kind: 'taluka', name: t.n.mr || t.n.en, name_en: t.n.en, figures: t.f ?? null, fig_year: t.fy ?? '2011', fig_source: t.fs ?? 'census2011', part: false });
    const f = JSON.parse(readFileSync('public/geo/mh/' + t.file, 'utf8'));
    for (const v of f.places) rows.push({ code: v.c, parent: t.id, kind: v.k, name: v.n.mr || v.n.en, name_en: v.n.en, figures: v.f ?? null, fig_year: f.fy, fig_source: f.fs });
  }
  const root = (await import('../../shared/positions')).ROOT_CODE;
  rows[0].code = root; for (const r of rows) if (r.parent === 'root') r.parent = root;
  await call(L, 'POST', `${B}/areas/bulk`, { post: 'p0', rows, replace: true });
}

// ---------- Team: invitations accepted from each person's own phone ----------
type M = { key: string; full_name: string; phone: string; designation: string; staff_type: 'govt' | 'private'; role: string; access: Record<string, number> | null; area?: string };
const TEAM: M[] = [
  { key: 'pa', full_name: 'संदीप काळे', phone: '6000000102', designation: 'स्वीय सहायक (खाजगी)', staff_type: 'private', role: 'pa', access: null },
  { key: 'govpa_old', full_name: 'अनिल गायकवाड', phone: '6000000109', designation: 'शासकीय स्वीय सहायक', staff_type: 'govt', role: 'pa', access: { party: 0, money: 0, personal: 0 } },
  { key: 'office', full_name: 'प्रिया शिंदे', phone: '6000000104', designation: 'कार्यालय सहायक - पत्रव्यवहार', staff_type: 'private', role: 'staff', access: { public: 2, works: 1, papers: 2, calendar: 2, party: 0, money: 0, personal: 0 } },
  { key: 'works', full_name: 'राहुल डोके', phone: '6000000105', designation: 'विकासकामे समन्वयक', staff_type: 'private', role: 'staff', access: { public: 1, works: 2, papers: 1, calendar: 2, party: 0, money: 0, personal: 0 } },
  { key: 'reception', full_name: 'स्नेहा भोर', phone: '6000000106', designation: 'स्वागत कक्ष / जनता दरबार', staff_type: 'private', role: 'staff', access: { public: 2, works: 0, papers: 0, calendar: 1, party: 0, money: 0, personal: 0 } },
  { key: 'accounts', full_name: 'महेश कुलकर्णी', phone: '6000000107', designation: 'लेखापाल', staff_type: 'private', role: 'accountant', access: null },
  { key: 'field', full_name: 'गणेश वाघ', phone: '6000000108', designation: 'कार्यकर्ता समन्वयक, ओतूर गट', staff_type: 'private', role: 'associate', access: { public: 2, party: 2 }, area: 'ओतूर' },
];
const jar: Record<string, Jar> = { leader: L };
const uid: Record<string, string> = {};
const me = async (j: Jar) => (await call(j, 'GET', '/auth/me')).user.id as string;
uid.leader = await me(L);
async function join(m: { full_name: string; phone: string }, token: string) {
  const j: Jar = { cookie: '' };
  const o = await call(j, 'POST', '/auth/invite/code', { token });
  await call(j, 'POST', '/auth/invite/accept', { token, password: PASSWORD, full_name: m.full_name, otp_id: o.otp_id, code: o.test_code });
  return j;
}
for (const m of TEAM) {
  const inv = await call(L, 'POST', `${B}/invites`, { full_name: m.full_name, phone: m.phone, designation: m.designation, staff_type: m.staff_type, role: m.role, access: m.access, area: m.area });
  jar[m.key] = await join(m, inv.token);
  uid[m.key] = await me(jar[m.key]);
}
// The Government PA was transferred: charge handed over to the new officer's own login.
{
  const h = await call(L, 'POST', `${B}/members/${uid.govpa_old}/handover`, { full_name: 'सुनील पवार', phone: '6000000103', date: day(-20), note: 'सामान्य प्रशासन विभाग आदेश क्र. स्वीस-2026/प्र.क्र.118, बदली' });
  const token = h.token ?? (await call(L, 'POST', `${B}/invites/${h.id}/link`)).token;
  jar.govpa = await join({ full_name: 'सुनील पवार', phone: '6000000103' }, token);
  uid.govpa = await me(jar.govpa);
}
const PA = jar.pa, OFF = jar.office, WK = jar.works, REC = jar.reception, ACC = jar.accounts, FLD = jar.field, GPA = jar.govpa;

// ---------- Departments (ready list) and officers ----------
await call(L, 'POST', `${B}/departments/seed`, { items: COMMON_DEPARTMENTS.slice(0, 18).map((d) => ({ name: d.name, short_name: d.short, level: d.level, head_designation: d.head })) });
const officers = [
  ['श्री. आर. एस. देशमुख', 'उपविभागीय अभियंता', 'सार्वजनिक बांधकाम विभाग, जुन्नर', '6000000201'],
  ['श्रीमती एस. व्ही. पाटील', 'तहसीलदार', 'महसूल विभाग, तहसील कार्यालय जुन्नर', '6000000202'],
  ['श्री. के. डी. माने', 'गटविकास अधिकारी', 'पंचायत समिती, जुन्नर', '6000000203'],
  ['श्री. पी. एन. जोशी', 'उपअभियंता', 'महाराष्ट्र जीवन प्राधिकरण, उपविभाग जुन्नर', '6000000204'],
  ['श्री. ए. बी. सावंत', 'कार्यकारी अभियंता', 'महावितरण, नारायणगाव विभाग', '6000000205'],
  ['डॉ. एम. आर. गोरे', 'वैद्यकीय अधीक्षक', 'ग्रामीण रुग्णालय, जुन्नर', '6000000206'],
  ['श्री. व्ही. एस. ढोले', 'तालुका कृषी अधिकारी', 'कृषी विभाग, जुन्नर', '6000000207'],
];
const off: string[] = [];
for (const [name, designation, department, phone] of officers) off.push((await res(GPA, 'officers', { name, designation, department, phone }, 60)).id);

// ---------- Funds ----------
const fy = (() => { const t = day(0); const y = Number(t.slice(0, 4)), m = Number(t.slice(5, 7)); const s = m >= 4 ? y : y - 1; return `${s}-${String((s + 1) % 100).padStart(2, '0')}`; })();
const fMla = (await res(PA, 'funds', { name: `आमदार स्थानिक विकास निधी ${fy}`, source_type: 'mla_lad', financial_year: fy, allocation: 50000000, authority: 'जिल्हाधिकारी कार्यालय, पुणे (नियोजन शाखा)' }, 200)).id;
const fDpdc = (await res(PA, 'funds', { name: `जिल्हा वार्षिक योजना (DPDC) ${fy}`, source_type: 'dpdc', financial_year: fy, allocation: 120000000, authority: 'जिल्हा नियोजन समिती, पुणे' }, 200)).id;
const f2515 = (await res(PA, 'funds', { name: `2515 ग्रामीण मूलभूत सुविधा ${fy}`, source_type: 'state_scheme', financial_year: fy, allocation: 30000000, authority: 'ग्रामविकास विभाग' }, 180)).id;

// ---------- Citizens ----------
const people = [
  ['रमेश थोरात', '6000000301', 'ओतूर', 'male', 'शेतकरी'], ['सुनीता हांडे', '6000000302', 'नारायणगाव', 'female', 'शिक्षिका'],
  ['बाळासाहेब डुंबरे', '6000000303', 'बेल्हे', 'male', 'सरपंच, बेल्हे'], ['कविता घोलप', '6000000304', 'राजुरी', 'female', 'बचत गट अध्यक्षा'],
  ['दत्तात्रय नलावडे', '6000000305', 'आळे', 'male', 'व्यापारी'], ['शबाना शेख', '6000000306', 'जुन्नर शहर', 'female', 'गृहिणी'],
  ['विठ्ठल मुंढे', '6000000307', 'मढ', 'male', 'शेतकरी'], ['अक्षय गाडगे', '6000000308', 'ओझर', 'male', 'विद्यार्थी'],
  ['लता वायकर', '6000000309', 'उंब्रज', 'female', 'अंगणवाडी सेविका'], ['संतोष खंडागळे', '6000000310', 'पिंपळवंडी', 'male', 'उपसरपंच'],
];
for (const [i, [name, phone, village_ward, gender, occupation]] of people.entries())
  await res(REC, 'citizens', { name, phone, village_ward, gender, occupation, dob: `19${70 + i}-0${(i % 9) + 1}-1${i % 9}`, tags: i % 3 === 0 ? 'कार्यकर्ता' : 'नागरिक' }, 90 - i * 5);

// ---------- Problems (grievances) with their updates ----------
type Iss = [string, string, string, string, string, string, string, string, string, number, string?];
const ISS: Iss[] = [
  ['ओतूर गावातील पिण्याच्या पाण्याची टाकी गळती', 'water', 'janata_darbar', 'high', 'with_department', 'रमेश थोरात', '6000000301', 'ओतूर', 'महाराष्ट्र जीवन प्राधिकरण', 34, 'works'],
  ['नारायणगाव - जुन्नर रस्त्यावरील खड्डे', 'roads', 'walk_in', 'urgent', 'in_progress', 'सुनीता हांडे', '6000000302', 'नारायणगाव', 'सार्वजनिक बांधकाम विभाग', 28, 'works'],
  ['बेल्हे येथे दिवसा 8 तास कृषी वीजपुरवठा नाही', 'electricity', 'letter', 'high', 'with_department', 'बाळासाहेब डुंबरे', '6000000303', 'बेल्हे', 'महावितरण', 25, 'pa'],
  ['राजुरी बचत गटाला कर्ज मंजुरीस विलंब', 'employment', 'phone', 'normal', 'in_progress', 'कविता घोलप', '6000000304', 'राजुरी', 'जिल्हा ग्रामीण विकास यंत्रणा', 21, 'office'],
  ['आळे येथील सातबारा उताऱ्यावर नोंद दुरुस्ती', 'land_revenue', 'walk_in', 'normal', 'resolved', 'दत्तात्रय नलावडे', '6000000305', 'आळे', 'तहसील कार्यालय, जुन्नर', 40, 'govpa'],
  ['संजय गांधी निराधार योजनेचे मानधन 3 महिने बंद', 'pension_schemes', 'janata_darbar', 'high', 'new', 'शबाना शेख', '6000000306', 'जुन्नर शहर', 'तहसील कार्यालय, जुन्नर', 3, 'reception'],
  ['अवकाळी पावसाने कांदा पिकाचे नुकसान - पंचनामा', 'agriculture', 'field_visit', 'urgent', 'with_department', 'विठ्ठल मुंढे', '6000000307', 'मढ', 'कृषी विभाग', 12, 'govpa'],
  ['अभियांत्रिकी प्रवेशासाठी उत्पन्न दाखला तातडीने हवा', 'certificates_documents', 'whatsapp', 'normal', 'resolved', 'अक्षय गाडगे', '6000000308', 'ओझर', 'तहसील कार्यालय, जुन्नर', 18, 'office'],
  ['उंब्रज अंगणवाडी इमारत दुरुस्ती', 'education_admission', 'letter', 'normal', 'in_progress', 'लता वायकर', '6000000309', 'उंब्रज', 'पंचायत समिती, जुन्नर', 45, 'works'],
  ['पिंपळवंडी स्मशानभूमी रस्ता व शेड', 'roads', 'field_visit', 'normal', 'new', 'संतोष खंडागळे', '6000000310', 'पिंपळवंडी', 'पंचायत समिती, जुन्नर', 2, null as any],
  ['जुन्नर ग्रामीण रुग्णालयात डायलिसिस सुविधा', 'health_medical_aid', 'janata_darbar', 'high', 'with_department', 'शबाना शेख', '6000000306', 'जुन्नर शहर', 'आरोग्य विभाग', 30, 'pa'],
  ['ओतूर बस स्थानकात महिलांसाठी स्वच्छतागृह', 'drainage_sanitation', 'social_media', 'normal', 'closed', 'रमेश थोरात', '6000000301', 'ओतूर', 'एस.टी. महामंडळ', 60, 'office'],
  ['रुग्णाला मुख्यमंत्री वैद्यकीय सहायता निधी', 'health_medical_aid', 'walk_in', 'urgent', 'in_progress', 'विठ्ठल मुंढे', '6000000307', 'मढ', 'मुख्यमंत्री सहायता निधी कक्ष', 6, 'pa'],
  ['बेल्हे गावठाण विस्तार प्रस्ताव', 'land_revenue', 'letter', 'low', 'rejected', 'बाळासाहेब डुंबरे', '6000000303', 'बेल्हे', 'जिल्हाधिकारी कार्यालय', 75, 'govpa'],
];
const iss: string[] = [];
for (const [title, category, source, priority, status, citizen_name, citizen_phone, area, department, age, who] of ISS) {
  const author = source === 'janata_darbar' || source === 'walk_in' ? REC : OFF;
  const r = await res(author, 'issues', { title, description: `${citizen_name} (${area}) यांनी मांडलेला प्रश्न: ${title}. संबंधित विभागाकडे पाठपुरावा आवश्यक.`, category, source, priority, status: 'new', citizen_name, citizen_phone, area, department, assigned_to: who ? uid[who] : null, due_date: day(Math.max(2, 20 - age)) }, age);
  iss.push(r.id);
  if (status !== 'new') {
    const u1 = await res(author, 'issue_updates', { issue_id: r.id, note: `${department} कडे पत्र पाठवले व दूरध्वनीवरून संपर्क केला.`, status: 'with_department' }, Math.max(1, age - 2));
    void u1;
    if (status !== 'with_department') await res(who && ['pa', 'govpa', 'office', 'reception'].includes(who) ? jar[who] : PA, 'issue_updates', { issue_id: r.id, note: status === 'resolved' || status === 'closed' ? 'काम पूर्ण झाले, नागरिकांना कळवले.' : status === 'rejected' ? 'विभागाने नियमानुसार प्रस्ताव फेटाळला; नागरिकांना कारण कळवले.' : 'अधिकाऱ्यांशी बैठक झाली, कार्यवाही सुरू.', status }, Math.max(0, age - 8));
    await patch(PA, 'issues', r.id, { status });
  }
}

// ---------- Janata darbar today (visitors with tokens) ----------
const VIS = [
  ['सुरेश भालेराव', '6000000401', 'ओतूर', 'शेतीसाठी वीज जोडणी', 'work_request', 'done'], ['मीना ढमाले', '6000000402', 'नारायणगाव', 'मुलीच्या शाळा प्रवेशासाठी शिफारस पत्र', 'recommendation_letter', 'done'],
  ['प्रकाश कोकाटे', '6000000403', 'बेल्हे', 'गावातील यात्रेचे निमंत्रण', 'invitation', 'meeting'], ['आशा लांडे', '6000000404', 'राजुरी', 'रुग्णालय खर्चासाठी मदत', 'medical_help', 'waiting'],
  ['हनुमंत गुंजाळ', '6000000405', 'आळे', 'रस्त्याची तक्रार', 'complaint', 'waiting'], ['योगेश शिंदे', '6000000406', 'जुन्नर शहर', 'पक्ष प्रवेश', 'party_work', 'waiting'],
];
for (const [name, phone, village_ward, purpose, category, visit_status] of VIS) await res(REC, 'visitors', { visit_date: day(0), name, phone, village_ward, purpose, category, visit_status, outcome: visit_status === 'done' ? 'पत्र देण्याचे सांगितले' : '' });
for (const [name, phone, village_ward, purpose, category] of VIS.slice(0, 3)) await res(REC, 'visitors', { visit_date: day(-7), name: name + ' ', phone, village_ward, purpose, category, visit_status: 'done', outcome: 'काम मार्गी लावले' }, 7);

// ---------- Projects: our works, follow-up subjects, opponent works ----------
type W = Record<string, unknown> & { title: string };
const WORKS: [W, number, Jar][] = [
  [{ title: 'ओतूर - ब्राह्मणवाडा रस्ता रुंदीकरण व डांबरीकरण (3.2 किमी)', kind: 'work', village_ward: 'ओतूर', location: 'ओतूर ते ब्राह्मणवाडा', department: 'सार्वजनिक बांधकाम विभाग', fund_source: 'mla_lad', fund_id: fMla, financial_year: fy, estimated_cost: 8500000, sanctioned_amount: 8200000, released_amount: 4000000, spent_amount: 3600000, status: 'in_progress', progress: 55, priority: 'high', contractor: 'श्री समर्थ कन्स्ट्रक्शन, नारायणगाव', sanction_no: 'जिनि/आस्थाविनि/2026/412', sanction_date: day(-120), work_order_no: 'सा.बां./जुन्नर/का.आ./88', work_order_date: day(-80), officer_name: 'श्री. आर. एस. देशमुख', officer_phone: '6000000201', start_date: day(-70), next_followup: day(3), assigned_to: '' }, 130, WK],
  [{ title: 'नारायणगाव येथे अभ्यासिका व वाचनालय इमारत', kind: 'work', village_ward: 'नारायणगाव', department: 'पंचायत समिती, जुन्नर', fund_source: 'dpdc', fund_id: fDpdc, financial_year: fy, estimated_cost: 4500000, sanctioned_amount: 4500000, status: 'tender', progress: 0, priority: 'normal', sanction_no: 'जिनिस/पुणे/2026/1127', sanction_date: day(-40), officer_name: 'श्री. के. डी. माने', officer_phone: '6000000203', next_followup: day(5) }, 95, WK],
  [{ title: 'बेल्हे गावासाठी नळ पाणीपुरवठा योजना (जल जीवन मिशन)', kind: 'work', village_ward: 'बेल्हे', department: 'महाराष्ट्र जीवन प्राधिकरण', fund_source: 'central_scheme', financial_year: fy, estimated_cost: 32000000, status: 'technical_sanction', priority: 'high', officer_name: 'श्री. पी. एन. जोशी', officer_phone: '6000000204', next_followup: day(-2) }, 150, WK],
  [{ title: 'उंब्रज अंगणवाडी इमारत दुरुस्ती', kind: 'work', village_ward: 'उंब्रज', department: 'पंचायत समिती, जुन्नर', fund_source: 'mla_lad', fund_id: fMla, financial_year: fy, estimated_cost: 650000, sanctioned_amount: 650000, released_amount: 650000, spent_amount: 640000, status: 'completed', progress: 100, contractor: 'मे. ओम एंटरप्रायझेस', completed_date: day(-9) }, 110, WK],
  [{ title: 'ओझर येथे भक्त निवास परिसरात सभामंडप', kind: 'work', village_ward: 'ओझर', department: 'पंचायत समिती, जुन्नर', fund_source: 'state_scheme', fund_id: f2515, financial_year: fy, estimated_cost: 1500000, sanctioned_amount: 1500000, released_amount: 1500000, spent_amount: 1500000, status: 'handed_over', progress: 100, completed_date: day(-30) }, 200, WK],
  [{ title: 'राजुरी - आणे पूल दुरुस्ती', kind: 'work', village_ward: 'राजुरी', department: 'सार्वजनिक बांधकाम विभाग', fund_source: 'dpdc', fund_id: fDpdc, financial_year: fy, estimated_cost: 2800000, sanctioned_amount: 2800000, status: 'stalled', progress: 20, contractor: 'मे. शिवशक्ती बिल्डर्स', notes: 'ठेकेदाराने 45 दिवसांपासून काम बंद ठेवले आहे.', officer_name: 'श्री. आर. एस. देशमुख', officer_phone: '6000000201', next_followup: day(1) }, 160, WK],
  [{ title: 'पिंपळवंडी स्मशानभूमी रस्ता व शेड', kind: 'work', village_ward: 'पिंपळवंडी', department: 'पंचायत समिती, जुन्नर', fund_source: 'mla_lad', fund_id: fMla, financial_year: fy, estimated_cost: 900000, status: 'proposal', priority: 'normal' }, 2, WK],
  [{ title: 'मढ परिसरात कांदा चाळ अनुदान - 40 शेतकरी', kind: 'work', village_ward: 'मढ', department: 'कृषी विभाग', fund_source: 'state_scheme', financial_year: fy, estimated_cost: 3500000, status: 'admin_approval', priority: 'normal', officer_name: 'श्री. व्ही. एस. ढोले', officer_phone: '6000000207' }, 70, WK],
  // Follow-up subjects
  [{ title: 'जुन्नर ग्रामीण रुग्णालयात डायलिसिस युनिट मंजूर करणे', kind: 'subject', department: 'सार्वजनिक आरोग्य विभाग', status: 'escalated', priority: 'high', escalated_to: 'मा. मंत्री, सार्वजनिक आरोग्य विभाग, मंत्रालय मुंबई', escalated_on: day(-6), next_followup: day(4) }, 75, GPA],
  [{ title: 'बेल्हे परिसरात कृषी पंपांना दिवसा वीजपुरवठा', kind: 'subject', department: 'महावितरण', status: 'no_reply', priority: 'high', next_followup: day(0) }, 40, GPA],
  [{ title: 'अवकाळी पावसाने नुकसान झालेल्या कांदा उत्पादकांना भरपाई', kind: 'subject', department: 'महसूल व कृषी विभाग', status: 'under_process', priority: 'urgent', next_followup: day(2) }, 14, GPA],
  [{ title: 'जुन्नर तालुका आदिवासी भागात मोबाइल नेटवर्क टॉवर', kind: 'subject', department: 'BSNL / दूरसंचार विभाग', status: 'to_escalate', priority: 'normal', next_followup: day(-1) }, 55, GPA],
  [{ title: 'ओतूर बस स्थानक महिला स्वच्छतागृह', kind: 'subject', department: 'एस.टी. महामंडळ', status: 'done', completed_date: day(-25) }, 90, GPA],
  // Opponent's or others' works
  [{ title: 'आळेफाटा चौक सुशोभीकरण (खासदार निधी)', kind: 'work', whose: 'others', whose_name: 'खासदार (विरोधी पक्ष)', village_ward: 'आळे', department: 'नगरपरिषद / सा.बां.', fund_source: 'mp_lads', estimated_cost: 2500000, status: 'stalled', progress: 30, notes: 'भूमिपूजन होऊन 8 महिने झाले, काम अर्धवट. नागरिकांच्या तक्रारी.' }, 240, WK],
  [{ title: 'नारायणगाव बाजार समिती गोदाम - माजी आमदारांनी जाहीर केलेले', kind: 'work', whose: 'others', whose_name: 'माजी आमदार (विरोधी गट)', village_ward: 'नारायणगाव', department: 'पणन विभाग', estimated_cost: 12000000, status: 'proposal', notes: 'केवळ घोषणा; अंदाजपत्रक किंवा मंजुरी अद्याप नाही.' }, 300, WK],
  [{ title: 'जुन्नर शहर पाणीपुरवठा योजना टप्पा 2 (नगरपरिषद)', kind: 'work', whose: 'others', whose_name: 'नगराध्यक्ष, जुन्नर नगरपरिषद', village_ward: 'जुन्नर शहर', department: 'नगरपरिषद, जुन्नर', estimated_cost: 45000000, status: 'in_progress', progress: 40 }, 180, WK],
];
const prj: string[] = [];
for (const [w, age, j] of WORKS) {
  const data = { ...w } as Record<string, unknown>;
  if (data.assigned_to === '') data.assigned_to = uid.works;
  prj.push((await res(j, 'works', data, age)).id);
}
const UPD: [number, string, string, string | null, number][] = [
  [0, 'site_visit', 'आमदारांनी कामाची पाहणी केली; साइड पट्ट्यांचे काम लवकर करण्याच्या सूचना.', null, 12],
  [0, 'stage', 'काम सुरू झाले.', 'in_progress', 70], [0, 'call', 'उपविभागीय अभियंत्यांशी चर्चा: दुसरा हप्ता पुढील आठवड्यात.', null, 4],
  [1, 'stage', 'निविदा प्रसिद्ध झाली, अंतिम तारीख 15 दिवसांनी.', 'tender', 10], [2, 'letter_sent', 'तांत्रिक मान्यतेसाठी स्मरणपत्र पाठवले.', null, 20],
  [3, 'stage', 'काम पूर्ण, अंगणवाडी सुरू.', 'completed', 9], [4, 'stage', 'लोकार्पण सोहळा मा. आमदारांच्या हस्ते.', 'handed_over', 30],
  [5, 'meeting', 'ठेकेदारास नोटीस देण्याबाबत कार्यकारी अभियंत्यांशी बैठक.', null, 5], [8, 'stage', 'मंत्री महोदयांकडे विषय मांडला.', 'escalated', 6],
  [9, 'letter_sent', 'महावितरणला पत्र; 30 दिवसांत उत्तर नाही.', 'no_reply', 30], [10, 'site_visit', 'तहसीलदार व कृषी अधिकाऱ्यांसह नुकसान पाहणी.', 'under_process', 10],
];
for (const [i, kind, note, stage, age] of UPD) await res(WK, 'project_updates', { project_id: prj[i], update_date: day(-age), kind, note, stage }, age);
const INQ: [number, string, string, string, string | null, number, number | null][] = [
  [13, 'visit', 'नगरपरिषद अभियंता', 'आळेफाटा चौक काम कधी पूर्ण होणार? किती निधी खर्च झाला?', 'ठेकेदाराचे बिल थकले आहे, निधी अप्राप्त.', 20, 10],
  [13, 'rti', 'जन माहिती अधिकारी, नगरपरिषद', 'कामाचे अंदाजपत्रक, कार्यारंभ आदेश व मोजमाप पुस्तकाच्या प्रती', null, 12, null],
  [14, 'call', 'सचिव, कृषी उत्पन्न बाजार समिती', 'गोदामाचा प्रस्ताव शासनाकडे पाठवला आहे का?', 'कोणताही प्रस्ताव पाठवलेला नाही.', 15, null],
  [15, 'meeting', 'मुख्याधिकारी, जुन्नर नगरपरिषद', 'टप्पा 2 मध्ये कोणत्या प्रभागांना पाणी मिळणार?', 'प्रभाग 1 ते 6; उर्वरित टप्पा 3 मध्ये.', 25, null],
  [5, 'letter', 'कार्यकारी अभियंता, सा.बां. पुणे', 'पूल दुरुस्ती काम बंद का? ठेकेदारावर काय कारवाई?', null, 5, 3],
];
for (const [i, mode, asked_to, question, answer, age, next] of INQ)
  await res(WK, 'inquiries', { project_id: prj[i], inquiry_date: day(-age), mode, asked_to, question, answer, answer_date: answer ? day(-age + 3) : null, next_date: next === null ? null : day(next), officer_id: i === 5 ? off[0] : null }, age);

// ---------- Letters: recommendations, requests and a follow-up chain with references ----------
const officeRef = (await call(L, 'GET', '/auth/me')).offices.find((o: any) => o.id === officeId);
async function letter(j: Jar, tpl: string, values: Record<string, string>, set: Partial<LetterDoc>, age: number, after: 'draft' | 'final' | 'sent' | 'replied', followup?: number) {
  let d = newDoc(officeRef, profile, { template_id: tpl, lang: 'mr', values });
  d = { ...d, date: day(-age), place: 'जुन्नर', ...set };
  if (set.to) d.to_auto = false;
  d = applyTemplate(d, officeRef, profile);
  const row = docToRow(d);
  const { id } = await call(j, 'POST', `${B}/r/letters`, { ...row, status: 'draft' });
  ages[id] = age;
  if (after !== 'draft') {
    const f = await call(j, 'POST', `${B}/letters/${id}/finalize`, {});
    if (after === 'sent' || after === 'replied') await patch(j, 'letters', id, { status: 'sent', followup_date: followup === undefined ? null : day(followup) });
    if (after === 'replied') await patch(j, 'letters', id, { status: 'replied', followup_date: null });
    return { id, ref: f.ref_no as string, date: d.date, subject: d.subject };
  }
  return { id, ref: '', date: d.date, subject: d.subject };
}
// Jobs run oldest first, so outward numbers follow the letter dates.
const jobs: [number, () => Promise<unknown>][] = [];
const job = (age: number, f: () => Promise<unknown>) => jobs.push([age, f]);
job(27, () => letter(OFF, 'road_repair', { road_name: 'नारायणगाव - जुन्नर राज्य मार्ग', length: '6 किमी', problem: 'पावसामुळे मोठे खड्डे पडून अपघात वाढले आहेत' }, { to: 'मा. कार्यकारी अभियंता\nसार्वजनिक बांधकाम विभाग, पुणे', issue_id: iss[1] }, 27, 'sent', 3));
job(5, () => letter(OFF, 'medical_help', { patient_name: 'विठ्ठल मुंढे', patient_address: 'मु. पो. मढ, ता. जुन्नर', illness: 'हृदय शस्त्रक्रिया (बायपास)', hospital: 'ससून सर्वोपचार रुग्णालय, पुणे', estimated_cost: '350000' }, { to: 'मा. कक्ष प्रमुख\nमुख्यमंत्री वैद्यकीय सहायता निधी कक्ष, मंत्रालय, मुंबई', issue_id: iss[12] }, 5, 'sent', 10));
job(17, () => letter(OFF, 'admission', { student_name: 'अक्षय गाडगे', parent_name: 'शंकर गाडगे', course: 'बी.ई. (संगणक)', institution: 'शासकीय अभियांत्रिकी महाविद्यालय, पुणे' }, { to: 'मा. प्राचार्य\nशासकीय अभियांत्रिकी महाविद्यालय, पुणे' }, 17, 'replied'));
job(11, () => letter(GPA, 'crop_damage', { villages: 'मढ, पारगाव तर्फे मढ, खिरेश्वर', cause: 'अवकाळी पाऊस व गारपीट', crops: 'कांदा, गहू', crop_area: '650 हेक्टर' }, { to: 'मा. जिल्हाधिकारी\nपुणे', project_id: prj[10] }, 11, 'sent', 4));
job(1, () => letter(OFF, 'fund_recommend', { work_name: 'पिंपळवंडी स्मशानभूमी रस्ता व शेड', location: 'मौजे पिंपळवंडी, ता. जुन्नर', estimated_cost: '900000', scheme: 'आमदार स्थानिक विकास निधी', financial_year: fy, justification: 'पावसाळ्यात अंत्यविधीसाठी नागरिकांची मोठी गैरसोय होते' }, { to: 'मा. जिल्हाधिकारी (नियोजन शाखा)\nपुणे', project_id: prj[6] }, 1, 'draft'));
job(6, () => letter(OFF, 'residence_cert', { person_name: 'मीना ढमाले', relation_name: 'रामदास ढमाले', address: 'नारायणगाव, ता. जुन्नर', since_years: '15' }, {}, 6, 'final'));
// The chain: first letter to MSEDCL, no reply, reminder, second reminder, then escalation to the Minister.
{
  const sub = 'बेल्हे परिसरातील कृषी पंपांना दिवसा 8 तास वीजपुरवठा करणेबाबत';
  const chain: { id: string; ref: string; date: string; subject: string }[] = [];
  job(38, async () => chain.push(await letter(GPA, 'electricity', {}, { to: 'मा. अधीक्षक अभियंता\nमहावितरण, पुणे ग्रामीण मंडळ', subject: sub, subject_auto: false, body: 'बेल्हे, गुंजाळवाडी व परिसरातील शेतकऱ्यांना रात्रीच्या वेळी वीजपुरवठा होत असल्याने बिबट्यांच्या भीतीने शेतीला पाणी देणे धोकादायक झाले आहे. कृपया दिवसा किमान 8 तास वीजपुरवठा करण्याचे आदेश द्यावेत.', body_auto: false, project_id: prj[9], issue_id: iss[2], department: 'महावितरण' }, 38, 'sent')));
  const steps: [string, number, () => Record<string, string>, string][] = [
    ['reminder', 24, () => ({ earlier_ref: chain[0].ref, earlier_date: chain[0].date, earlier_subject: sub }), 'मा. अधीक्षक अभियंता\nमहावितरण, पुणे ग्रामीण मंडळ'],
    ['reminder_2', 12, () => ({ earlier_subject: sub }), 'मा. मुख्य अभियंता\nमहावितरण, पुणे परिमंडळ'],
    ['escalation', 0, () => ({ earlier_subject: sub, earlier_to: 'महावितरण, पुणे परिमंडळ' }), 'मा. मंत्री (ऊर्जा)\nमहाराष्ट्र शासन, मंत्रालय, मुंबई'],
  ];
  for (const [n, [tpl, age, values, to]] of steps.entries()) job(age + 0.01, async () => {
    const refs: LetterRef[] = chain.map((c, k) => ({ id: c.id, src: 'letter', ours: true, no: c.ref, date: c.date, subject: sub, step: k }));
    const prev = chain[chain.length - 1];
    let d = newDoc(officeRef, profile, { template_id: tpl, lang: 'mr', values: values() });
    d = { ...d, date: day(-age), place: 'जुन्नर', to, to_auto: false, refs, reference_auto: true, follow_of: prev.id, project_id: prj[9], department: 'महावितरण' };
    d.reference = referenceText(refs, d);
    d = applyTemplate(d, officeRef, profile);
    const { id } = await call(GPA, 'POST', `${B}/r/letters`, { ...docToRow(d), status: 'draft' });
    ages[id] = age;
    const f = await call(GPA, 'POST', `${B}/letters/${id}/finalize`, {});
    await patch(GPA, 'letters', id, { status: 'sent', followup_date: n < 2 ? null : day(15) });
    chain.push({ id, ref: f.ref_no, date: d.date, subject: d.subject });
  });
}
// A cancelled letter (with reason) keeps its outward number in the register.
job(8, async () => {
  const c = await letter(OFF, 'thank_you', {}, { to: 'श्री. बाळासाहेब डुंबरे\nसरपंच, बेल्हे', subject: 'ग्रामसभेतील सहकार्याबद्दल आभार', subject_auto: false }, 8, 'final');
  await call(PA, 'POST', `${B}/letters/${c.id}/cancel`, { reason: 'चुकीच्या नावाने तयार झाले; नवीन पत्र दिले.' });
});
// ---------- Inward register ----------
const DOCS: [string, string, string, string, number, string?][] = [
  ['inward', 'सा.बां. विभाग: ओतूर रस्ता कामाचा प्रगती अहवाल', 'कार्यकारी अभियंता, सा.बां. पुणे', 'replied', 15],
  ['inward', 'जिल्हाधिकारी: आमदार निधी कामांच्या प्रशासकीय मान्यता', 'जिल्हाधिकारी कार्यालय, पुणे (नियोजन)', 'closed', 40],
  ['inward', 'महावितरण: दिवसा वीजपुरवठ्याबाबत अंतरिम उत्तर', 'अधीक्षक अभियंता, महावितरण', 'pending_reply', 4],
  ['inward', 'ग्रामपंचायत बेल्हे: पाणीपुरवठा योजनेचा ठराव', 'सरपंच, ग्रामपंचायत बेल्हे', 'open', 9],
  ['inward', 'विधानसभा सचिवालय: हिवाळी अधिवेशन तारांकित प्रश्न सूचना', 'महाराष्ट्र विधानमंडळ सचिवालय', 'open', 2],
  ['inward', 'तहसील कार्यालय: पीक नुकसान पंचनामा अहवाल', 'तहसीलदार, जुन्नर', 'open', 1],
];
for (const [direction, subject, from_to, status, age] of DOCS) job(age + 0.005, () =>
  res(GPA, 'documents', { direction, subject, from_to, status, doc_date: day(-age), category: 'Letter', due_date: status === 'pending_reply' || status === 'open' ? day(7 - age) : null }, age));
for (const [, f] of jobs.sort((x, y) => y[0] - x[0])) await f();

// ---------- RTI ----------
await res(GPA, 'rti', { applicant_name: 'विक्रमसिंह जाधव', application_date: day(-12), mode: 'by_post', department: 'नगरपरिषद, जुन्नर', public_authority: 'जुन्नर नगरपरिषद', subject: 'आळेफाटा चौक सुशोभीकरण कामाची कागदपत्रे', information_sought: 'अंदाजपत्रक, कार्यारंभ आदेश, मोजमाप पुस्तक व देयकांच्या प्रमाणित प्रती', fee_amount: 10, fee_mode: 'postal_order', status: 'filed', project_id: prj[13] }, 12);
await res(GPA, 'rti', { applicant_name: 'विक्रमसिंह जाधव', application_date: day(-50), mode: 'online_portal', department: 'सार्वजनिक बांधकाम विभाग', public_authority: 'कार्यकारी अभियंता, सा.बां. पुणे', subject: 'राजुरी - आणे पूल दुरुस्ती काम बंद असण्याची कारणे', information_sought: 'ठेकेदाराला दिलेल्या नोटिसा व दंड आकारणी', fee_amount: 10, fee_mode: 'online', status: 'first_appeal', reply_date: day(-18), reply_summary: 'अपूर्ण माहिती दिली', first_appeal_date: day(-10), project_id: prj[5] }, 50);

// ---------- Tasks and calendar ----------
const TASKS: [string, string, number, string, Jar][] = [
  ['ओतूर रस्ता कामाचे फोटो व प्रगती अहवाल घ्या', 'works', 2, 'high', PA], ['मुख्यमंत्री सहायता निधी अर्जाची स्थिती तपासा', 'pa', 1, 'urgent', PA],
  ['तारांकित प्रश्नाचा मसुदा तयार करा (डायलिसिस युनिट)', 'govpa', 4, 'high', PA], ['जनता दरबार यादी व टोकन तयार ठेवा', 'reception', 0, 'normal', PA],
  ['कार्यकर्ता बैठक - ओतूर गट उपस्थिती यादी', 'field', 3, 'normal', PA], ['मासिक खर्च अहवाल तयार करा', 'accounts', 5, 'normal', L],
  ['बेल्हे पाणी योजना - MJP कडून तांत्रिक मान्यता पाठपुरावा', 'works', -1, 'high', PA], ['शाळा प्रवेश शिफारस पत्रे वितरित करा', 'office', 0, 'low', PA],
];
for (const [title, who, due, priority, j] of TASKS) await res(j, 'tasks', { title, assigned_to: uid[who], due_date: day(due), priority }, 3);
await patch(PA, 'tasks', (await res(PA, 'tasks', { title: 'ओझर सभामंडप लोकार्पण निमंत्रण पत्रिका', assigned_to: uid.office, due_date: day(-31), priority: 'normal' }, 35)).id, { done: 1 });
const EV: [string, string, number, string, string, string?][] = [
  ['जनता दरबार', 'janata_darbar', 0, '10:00', 'जनसंपर्क कार्यालय, जुन्नर'], ['ओतूर रस्ता काम पाहणी', 'visit', 1, '09:30', 'ओतूर'],
  ['आढावा बैठक - सा.बां. व MJP अधिकारी', 'meeting', 2, '15:00', 'तहसील कार्यालय, जुन्नर'], ['श्री. डुंबरे यांच्या मुलीचा विवाह', 'wedding', 3, '12:30', 'मंगल कार्यालय, बेल्हे', 'आहेर: शाल व श्रीफळ'],
  ['खंडोबा यात्रा', 'festival', 5, '18:00', 'बेल्हे'], ['नारायणगाव अभ्यासिका भूमिपूजन', 'inauguration', 9, '11:00', 'नारायणगाव'],
  ['जिल्हा नियोजन समिती बैठक', 'meeting', 6, '11:00', 'विधान भवन, पुणे'], ['उंब्रज अंगणवाडी लोकार्पण', 'inauguration', -9, '10:00', 'उंब्रज'],
];
for (const [title, kind, dd, hm, place, gift_note] of EV) await res(PA, 'events', { title, kind, starts_at: at(dd, hm), place, gift_note, attended: dd < 0 ? 1 : null }, dd < 0 ? 15 : 4);

// ---------- Karyakartas ----------
const KK = [['गणेश वाघ', '6000000108', 'ओतूर', '112', 'गट प्रमुख'], ['सचिन ढोबळे', '6000000501', 'ओतूर', '113', 'बूथ प्रमुख'], ['पूजा कोल्हे', '6000000502', 'नारायणगाव', '140', 'महिला आघाडी अध्यक्षा'],
  ['अमोल शेटे', '6000000503', 'बेल्हे', '201', 'युवा आघाडी'], ['नितीन वारुळे', '6000000504', 'आळे', '188', 'बूथ प्रमुख'], ['रोहिणी पानसरे', '6000000505', 'राजुरी', '176', 'बचत गट समन्वयक'],
  ['किरण मोरे', '6000000506', 'जुन्नर शहर', '12', 'शहर अध्यक्ष'], ['दीपक तांबे', '6000000507', 'मढ', '231', 'बूथ प्रमुख']];
for (const [i, [name, phone, village_ward, booth_no, position]] of KK.entries())
  await res(FLD, 'karyakartas', { name, phone, village_ward, booth_no, position, wing: i === 2 ? 'महिला' : i === 3 ? 'युवा' : 'मुख्य', gender: i === 2 || i === 5 ? 'female' : 'male', blood_group: ['B+', 'O+', 'A+', 'AB+'][i % 4], joined_on: day(-400 + i * 30), active: 1 }, 100);

// ---------- Finance (tracker only, never real money) ----------
const LED: [string, string, number, string, string, string, number][] = [
  ['in', 'bank', 200000, 'office', 'मानधन', 'विधानसभा सचिवालय - मासिक वेतन व भत्ते', 8], ['out', 'cash', 12500, 'office', 'स्टेशनरी', 'झेरॉक्स, लेटरहेड छपाई', 7],
  ['out', 'bank', 18000, 'office', 'भाडे', 'कार्यालय भाडे', 9], ['out', 'cash', 4500, 'events', 'आहेर', 'विवाह समारंभ आहेर', 3],
  ['out', 'bank', 25000, 'social', 'वैद्यकीय मदत', 'रुग्णास तातडीची मदत', 6], ['out', 'cash', 6800, 'vehicles', 'इंधन', 'दौरा इंधन खर्च', 2],
  ['in', 'cash', 15000, 'donations', 'वर्गणी', 'कार्यकर्ता वर्गणी - यात्रा', 10], ['out', 'bank', 9500, 'office', 'वीज व इंटरनेट', 'कार्यालय वीज बिल व ब्रॉडबँड', 12],
];
for (const [direction, mode, amount, book, category, note, age] of LED) await res(ACC, 'ledger', { entry_date: day(-age), direction, mode, amount, book, category, note, party: '' }, age);

// ---------- Other registers (modules) ----------
const mod = async (j: Jar, m: string, rows: Record<string, unknown>[], age = 10) => { for (const r of rows) await res(j, m, r, age); };
await mod(ACC, 'donations', [{ entry_date: day(-20), direction: 'given', party_name: 'सार्वजनिक गणेशोत्सव मंडळ, ओतूर', purpose: 'ganeshotsav', amount: 11000, mode: 'cash', receipt_no: 'G-221' }, { entry_date: day(-5), direction: 'given', party_name: 'जिल्हा परिषद शाळा, उंब्रज', purpose: 'education', amount: 5000, mode: 'bank' }]);
await mod(ACC, 'payroll', [{ month: day(-9).slice(0, 7), staff_name: 'संदीप काळे', work_role: 'स्वीय सहायक', amount: 25000, paid_on: day(-9), mode: 'bank' }, { month: day(-9).slice(0, 7), staff_name: 'स्नेहा भोर', work_role: 'स्वागत कक्ष', amount: 14000, paid_on: day(-9), mode: 'bank' }]);
await mod(PA, 'vehicles', [{ trip_date: day(-2), vehicle_no: 'MH14 AB 1234', driver: 'बबन', from_place: 'जुन्नर', to_place: 'पुणे', purpose: 'DPDC बैठक', km: 190, fuel_amount: 2400, mode: 'cash' }]);
await mod(FLD, 'booths', [{ booth_no: '112', booth_name: 'जि.प. शाळा, ओतूर (खोली 1)', village_ward: 'ओतूर', total_voters: 1180, incharge: 'गणेश वाघ', incharge_phone: '6000000108', strength: 'strong' }, { booth_no: '188', booth_name: 'ग्रामपंचायत कार्यालय, आळे', village_ward: 'आळे', total_voters: 960, incharge: 'नितीन वारुळे', strength: 'swing' }, { booth_no: '231', booth_name: 'जि.प. शाळा, मढ', village_ward: 'मढ', total_voters: 740, incharge: 'दीपक तांबे', strength: 'weak' }]);
await mod(PA, 'schemes', [{ scheme_name: 'प्रधानमंत्री आवास योजना (ग्रामीण)', beneficiary_name: 'शांताबाई गवारी', village_ward: 'मढ', department: 'पंचायत समिती', applied_date: day(-60), status: 'approved', benefit_amount: 120000 }, { scheme_name: 'मुख्यमंत्री माझी लाडकी बहीण', beneficiary_name: 'कविता घोलप', village_ward: 'राजुरी', status: 'benefit_received' }, { scheme_name: 'संजय गांधी निराधार अनुदान', beneficiary_name: 'शबाना शेख', village_ward: 'जुन्नर शहर', status: 'documents_pending' }]);
await mod(PA, 'camps', [{ title: 'मोफत नेत्र तपासणी व मोतीबिंदू शस्त्रक्रिया शिबिर', camp_type: 'eye', camp_date: day(-21), place: 'नारायणगाव', partner: 'ग्रामीण रुग्णालय', beneficiaries: 340, cost: 45000 }, { title: 'आधार व रेशन कार्ड दुरुस्ती शिबिर', camp_type: 'documents_aadhaar', camp_date: day(8), place: 'ओतूर' }]);
await mod(PA, 'media', [{ item_date: day(-9), item_type: 'news_coverage', title: 'उंब्रज अंगणवाडीचे लोकार्पण', outlet: 'दैनिक (स्थानिक आवृत्ती)', tone: 'positive' }, { item_date: day(-3), item_type: 'press_release', title: 'कांदा उत्पादकांना भरपाईसाठी जिल्हाधिकाऱ्यांना निवेदन', tone: 'neutral' }]);
await mod(GPA, 'assembly', [{ session: 'हिवाळी अधिवेशन, नागपूर', item_type: 'starred_question', subject: 'जुन्नर ग्रामीण रुग्णालयात डायलिसिस युनिट', department: 'सार्वजनिक आरोग्य', item_date: day(-4), status: 'submitted' }, { session: 'पावसाळी अधिवेशन', item_type: 'calling_attention', subject: 'जुन्नर तालुक्यात बिबट्यांचे हल्ले', department: 'वन विभाग', status: 'discussed', answer_summary: 'बिबट निवारा केंद्र व पिंजरे वाढवण्याचे आश्वासन' }]);
await mod(FLD, 'party', [{ item_type: 'party_meeting', title: 'ओतूर गट कार्यकर्ता मेळावा', item_date: day(3), place: 'ओतूर' }, { item_type: 'membership_drive', title: 'सदस्य नोंदणी अभियान - 1200 नवे सदस्य', item_date: day(-15) }]);
await mod(PA, 'legal', [{ title: 'आंदोलन प्रकरणी नोंद गुन्हा (रास्ता रोको 2024)', case_no: 'RCC 412/2024', court: 'JMFC, जुन्नर', our_role: 'accused', advocate: 'ॲड. एस. के. भोसले', next_hearing: day(18), status: 'open' }]);
await mod(PA, 'relief', [{ event: 'अवकाळी पाऊस मदत', given_date: day(-8), beneficiary_name: 'विठ्ठल मुंढे', village_ward: 'मढ', item: 'ताडपत्री व धान्य किट', quantity: 1, value: 2500 }]);
await mod(PA, 'archive', [{ title: 'ओझर सभामंडप लोकार्पण फोटो', item_date: day(-30), category: 'photo' }, { title: 'उत्कृष्ट आमदार पुरस्कार', item_date: day(-200), category: 'award' }]);
await mod(PA, 'hoardings', [{ location: 'आळेफाटा चौक', purpose: 'वाढदिवस शुभेच्छा', size: '20x10', permission_no: 'नप/जाहिरात/2026/45', start_date: day(-3), expiry_date: day(4), vendor: 'साई फ्लेक्स', cost: 6000, status: 'up' }]);
await mod(ACC, 'election-expenses', [{ election_name: 'विधानसभा निवडणूक 2024', entry_date: day(-400), category: 'public_meeting_rally', description: 'नारायणगाव जाहीर सभा मंडप व ध्वनी', amount: 85000, mode: 'bank', paid_to: 'साई मंडप डेकोरेटर्स' }]);
await mod(FLD, 'surveys', [{ title: 'ओतूर गट - पाणी प्रश्न सर्वेक्षण', survey_date: day(-25), area: 'ओतूर, उंब्रज, डिंगोरे', sample_size: 420, done_by: 'युवा आघाडी', findings: '62% कुटुंबांना उन्हाळ्यात टँकरची गरज' }]);
await mod(L, 'family', [{ title: 'वाहन विमा नूतनीकरण (MH14 AB 1234)', category: 'insurance', due_date: day(20), amount: 32000 }]);

writeFileSync('/tmp/demo-ages.json', JSON.stringify({ officeId, ages, emails: { [uid.leader]: 'mla@demo.neta', [uid.pa]: 'pa@demo.neta', [uid.govpa]: 'govpa@demo.neta', [uid.office]: 'office@demo.neta', [uid.works]: 'works@demo.neta', [uid.reception]: 'reception@demo.neta', [uid.accounts]: 'accounts@demo.neta', [uid.field]: 'field@demo.neta' }, built: new Date().toISOString() }));
console.log('built office', officeId, Object.keys(ages).length, 'aged records');
