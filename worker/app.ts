import { Hono } from 'hono';
import { getCookie, setCookie, deleteCookie } from 'hono/cookie';
import {
  type Env, type User, type Role,
  ensureSchema, hashPassword, mobileSalt, timingSafeEqual, randomToken, sha256, newId, joinCode,
} from './lib';
import { RESOURCES, checkMobile, checkOptions } from './resources';
import { runAi, runVisionOcr, checkAiQuota, logAiUse, AI_TASKS, type AiTask, type Turn } from './ai';
import { newMeter } from './aiConfig';
import { type C, type Vars, HttpError, bad, body, str, needRes, needDo, mayResC, mayDoC, needStepup, istToday, logActivity, nextNumber, sqlNow, failRows } from './http';
import { smsMode, otpChannels, sendOtp, checkOtp, phone10, validMobile } from './otp';
import { registerAdmin, isAdminEmail } from './admin';
import { ensureDemo, isDemoUser, DEMO_OFFICE_ID } from './demo/seed';
import { registerProjects, worksAddHook, worksEditHook, worksListFilter, worksListRows, inquiryAddHook, inquiryEditHook, workSummary } from './projects';
import { registerExtra, issueNumber, letterFollowHook, letterChainAfterStatus, lettersListFilter } from './extra';
import { registerFinder } from './finder';
import { registerLibrary } from './library';
import { registerVoice } from './voice';
import { registerAccount } from './account';
import { registerTeam, isPlaceholder, phoneAccounts, PHONE_TRIES, type PhoneAccount } from './team';
import { accessStamp, storedAccess } from '../shared/access';
import { registerAreas } from './areas';
import { registerCitizens, insertCitizen } from './citizens';
import { registerBilling, isExpired, settings as billingSettings, needFeature, checkPosts, checkStorage, addStorage, standing, featurePlansOf, planLimitsOf } from './billing';
import { BASIC_LETTERS, RESOURCE_FEATURE, readExtras, unlocks } from '../shared/features';
import { planState } from '../shared/billing';
import { idempotency } from './offline';
import { INDEPENDENT, PARTY } from '../shared/library/parties';
import {
  MAX_POSTS_KEPT, NEEDS_WORDS, POST_LIMITS, PostError, cleanPaper, cleanPositions, cleanWords, linesFromOldApp, mainOf, mergePaper, mergePosts, newPaper,
  oldLines, oldViewOf, pageLines, positionsOf, printShown, type OldView, type PaperByPost, type PostKind, type Position,
} from '../shared/positions';

const SESSION_DAYS = 30;
const COOKIE = 'neta_sid';
const LEVELS = ['sarpanch', 'gram_panchayat_member', 'panchayat_samiti', 'zilla_parishad', 'corporator', 'mayor', 'mla', 'mlc', 'mp', 'minister', 'party_office_bearer', 'other'];
const CATEGORY_SET = new Set(['water', 'roads', 'electricity', 'drainage_sanitation', 'health_medical_aid', 'education_admission', 'land_revenue', 'police', 'certificates_documents', 'pension_schemes', 'housing', 'agriculture', 'employment', 'personal_help', 'other']);

const app = new Hono<{ Bindings: Env; Variables: Vars }>().basePath('/api');

app.onError((err, c) => {
  if (err instanceof HttpError) return c.json({ error: err.message, ...(err.code ? { code: err.code } : {}) }, err.status as 400);
  console.error(err);
  return c.json({ error: 'Something went wrong. Please try again.' }, 500);
});

// Schema, security headers and a simple CSRF guard (JSON or multipart only, same-site cookie).
app.use('*', async (c, next) => {
  await ensureSchema(c.env.DB);
  // The demo office loads in the background the first time a new demo snapshot ships (worker/demo/seed.ts).
  const demo = c.env.DEMO_OFF === '1' ? Promise.resolve() : ensureDemo(c.env.DB).catch((e) => console.error('demo office', e));
  try { c.executionCtx.waitUntil(demo); } catch { await demo; }
  const m = c.req.method;
  if (m !== 'GET' && m !== 'HEAD') {
    const ct = c.req.header('content-type') || '';
    if (m !== 'DELETE' && !ct.includes('application/json') && !ct.includes('multipart/form-data')) throw bad('Unsupported content type');
    const origin = c.req.header('origin');
    if (origin && new URL(origin).host !== new URL(c.req.url).host) throw new HttpError(403, 'Cross-site request blocked');
  }
  await next();
  c.header('Cache-Control', 'no-store');
  c.header('X-Content-Type-Options', 'nosniff');
});


// ---------- Auth ----------
async function startSession(c: C, userId: string) {
  const token = randomToken();
  const exp = new Date(Date.now() + SESSION_DAYS * 864e5).toISOString();
  await c.env.DB.prepare('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)').bind(await sha256(token), userId, exp).run();
  setCookie(c, COOKIE, token, { httpOnly: true, secure: new URL(c.req.url).protocol === 'https:', sameSite: 'Lax', path: '/', maxAge: SESSION_DAYS * 86400 });
  await rememberDevice(c, userId);
}

// A phone where the person logged in before keeps a mark for that account: a hash of the account and its password hash,
// which nobody else can make. Wrong tries by others on the account then do not lock that phone out (the per-device limit
// still applies). Up to 5 accounts per phone; a new password makes the old mark useless.
const KNOWN = 'neta_known';
const knownMark = async (a: { id: string; pw_hash: string }) => (await sha256(`known:${a.id}:${a.pw_hash}`)).replace(/[^A-Za-z0-9]/g, '').slice(0, 24);
const knownMarks = (c: C) => (getCookie(c, KNOWN) ?? '').split('.').filter((m) => /^[A-Za-z0-9]{24}$/.test(m)).slice(0, 5);
async function rememberDevice(c: C, userId: string) {
  const u = await c.env.DB.prepare('SELECT id, pw_hash FROM users WHERE id = ?').bind(userId).first<{ id: string; pw_hash: string }>();
  if (!u?.pw_hash) return;
  const mark = await knownMark(u);
  setCookie(c, KNOWN, [mark, ...knownMarks(c).filter((m) => m !== mark)].slice(0, 5).join('.'),
    { httpOnly: true, secure: new URL(c.req.url).protocol === 'https:', sameSite: 'Lax', path: '/api/auth', maxAge: 400 * 86400 });
}

async function currentUser(c: C): Promise<User | null> {
  const token = getCookie(c, COOKIE);
  if (!token) return null;
  return await c.env.DB.prepare(
    `SELECT u.id, u.email, u.full_name, u.phone, u.lang, u.is_admin, u.phone_verified, s.stepup_until, s.token_hash sid FROM sessions s JOIN users u ON u.id = s.user_id
     WHERE s.token_hash = ? AND s.expires_at > ? AND u.disabled = 0`,
  ).bind(await sha256(token), new Date().toISOString()).first<User>();
}
// Accounts made from an office invitation have a placeholder address that is never shown (null).
const publicUser = (u: User) => ({ id: u.id, email: isPlaceholder(u.email) ? null : u.email, full_name: u.full_name, phone: u.phone, lang: u.lang, is_admin: u.is_admin, phone_verified: u.phone_verified ?? 0 });
const clientIp = (c: C) => c.req.header('cf-connecting-ip') || '';

// Anyone can ask for a sign-up code; limits per number and per device are in sendOtp.
app.get('/auth/otp-status', (c) => c.json({ sms: !!smsMode(c.env, c.req.url), channels: otpChannels(c.env, c.req.url) }));
app.post('/auth/otp', async (c) => {
  const b = await body(c);
  if (String(b.purpose) !== 'signup') throw bad('Unknown purpose');
  return c.json(await sendOtp(c.env, c.req.url, { phone: String(b.phone ?? ''), purpose: 'signup', ip: clientIp(c), channel: b.channel, lang: b.lang }));
});

app.post('/auth/signup', async (c) => {
  const b = await body(c);
  const email = str(b.email, 200)?.toLowerCase();
  const password = String(b.password ?? '');
  const full_name = str(b.full_name, 120);
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || isPlaceholder(email)) throw bad('Enter a valid email');
  if (password.length < 8) throw bad('Password must be at least 8 characters');
  if (!full_name) throw bad('Enter your name');
  const phone = phone10(b.phone);
  if (!validMobile(phone)) throw bad('Enter your 10-digit mobile number');
  const exists = await c.env.DB.prepare('SELECT 1 FROM users WHERE email = ?').bind(email).first();
  if (exists) throw bad('An account with this email already exists. Please log in.');
  let verified = 0;
  if (smsMode(c.env, c.req.url)) {
    await checkOtp(c.env, { otpId: b.otp_id, code: b.code, phone, purpose: 'signup', userId: null });
    verified = 1;
  }
  const { hash, salt } = await hashPassword(password);
  const id = newId();
  await c.env.DB.prepare("INSERT INTO users (id, email, full_name, phone, phone_verified, pw_hash, pw_salt, last_login_at) VALUES (?, ?, ?, ?, ?, ?, ?, datetime('now'))")
    .bind(id, email, full_name, phone, verified, hash, salt).run();
  await startSession(c, id);
  return c.json({ ok: true });
});

// Log in with an email, or a 10-digit mobile number, and the password. A mobile number works for accounts whose number is
// verified or that were made from an office invitation; when several such accounts have the number, the one with this
// password logs in (two with the same password: the person is asked for the email). See phoneAccounts in team.ts. Wrong
// tries are limited per account and per mobile number (10 an hour, not on a phone that logged in to it before) and per
// device (30 an hour).
const LOGIN_FAILS = { account: PHONE_TRIES, device: 30 };
app.post('/auth/login', async (c) => {
  const b = await body(c);
  const typed = str(b.email, 200)?.toLowerCase() ?? '';
  const password = String(b.password ?? '');
  const db = c.env.DB;
  const hourAgo = new Date(Date.now() - 3600e3).toISOString().replace('T', ' ').slice(0, 19);
  const fails = async (key: string) => (await db.prepare('SELECT COUNT(*) n FROM auth_fails WHERE key = ? AND created_at > ?').bind(key, hourAgo).first<{ n: number }>())?.n ?? 0;
  const ipKey = 'i:' + await sha256('ip:' + clientIp(c));
  if (await fails(ipKey) >= LOGIN_FAILS.device) throw new HttpError(429, 'Too many wrong tries from this device. Please try again after an hour.', 'too_many');
  const mobile = /^[+\d\s-]{10,16}$/.test(typed) && validMobile(phone10(typed)) ? phone10(typed) : null;
  let keys: string[], seen: PhoneAccount[], held: boolean, shared = false, match: (pw: string) => Promise<PhoneAccount[]>;
  if (mobile) {
    const p = await phoneAccounts(db, mobile);
    ({ keys, seen, held, shared } = p);
    match = p.match;
  } else {
    const r = typed && !isPlaceholder(typed) ? await db.prepare('SELECT id, pw_hash, pw_salt, disabled FROM users WHERE email = ?').bind(typed).first<PhoneAccount>() : null;
    keys = ['a:' + (r ? r.id : await sha256('id:' + typed))];
    seen = r ? [r] : [];
    held = await fails(keys[0]) >= LOGIN_FAILS.account;
    match = async (pw) => { const { hash } = await hashPassword(pw, r?.pw_salt ?? 'AAAAAAAAAAAAAAAAAAAAAA=='); return r && timingSafeEqual(hash, r.pw_hash) ? [r] : []; };
  }
  const marks = knownMarks(c);
  const known = async (r: PhoneAccount) => marks.includes(await knownMark(r));
  let isKnown = false;
  for (const r of seen) if (await known(r)) isKnown = true;
  const tooMany = new HttpError(429, 'Too many wrong tries for this account. Please try again after an hour, or log in on a phone you used before.', 'too_many');
  // A number with many accounts may leave this phone's account out of `seen`: then the account whose password it is counts.
  if (held && !isKnown && !(mobile && marks.length)) throw tooMany;
  let matches = await match(password);
  // While held back, only an account this phone logged in to before (so tries tell nothing about the others).
  if (held) {
    const mine: PhoneAccount[] = [];
    for (const r of matches) if (await known(r)) mine.push(r);
    if (!isKnown && !mine.length) { await db.batch(failRows(db, [ipKey])); throw tooMany; }
    matches = mine;
  }
  if (!matches.length) {
    await db.batch(failRows(db, [...keys, ipKey]));
    throw new HttpError(401, mobile ? 'Wrong mobile number or password' : 'Wrong email or password');
  }
  // On a number with several accounts every try counts, also a right one.
  if (shared) await db.batch(failRows(db, keys));
  // Only someone who knows the password learns that it opens more than one account on the number.
  if (matches.length > 1) throw new HttpError(409, 'More than one account uses this mobile number. Please log in with your email.', 'phone_many');
  const [m] = matches;
  if (m.disabled) throw new HttpError(403, 'This account has been disabled. Please contact support.');
  await db.batch([
    db.prepare("UPDATE users SET last_login_at = datetime('now') WHERE id = ?").bind(m.id),
    ...(shared ? [] : keys.map((k) => db.prepare('DELETE FROM auth_fails WHERE key = ?').bind(k))),
  ]);
  await startSession(c, m.id);
  return c.json({ ok: true });
});

app.post('/auth/logout', async (c) => {
  const token = getCookie(c, COOKIE);
  if (token) await c.env.DB.prepare('DELETE FROM sessions WHERE token_hash = ?').bind(await sha256(token)).run();
  deleteCookie(c, COOKIE, { path: '/' });
  return c.json({ ok: true });
});

app.get('/auth/me', async (c) => {
  const user = await currentUser(c);
  if (!user) return c.json({ user: null });
  const offices = await c.env.DB.prepare(
    `SELECT o.id, o.name, o.leader_name, o.level, o.verification_status, o.profile, o.constituency, o.district, o.state, o.party, o.phone, o.suspended, o.plan, o.plan_until, o.plan_extras, m.role, m.active,
       m.designation, m.staff_type, m.access
     FROM office_members m JOIN offices o ON o.id = m.office_id WHERE m.user_id = ? ORDER BY o.created_at`,
  ).bind(user.id).all<Record<string, unknown> & { role: Role; access: string | null; staff_type: string | null }>();
  // The person's own access in each office (null: the role's rules) and a stamp that changes with role or access, so the
  // phone wipes that office's saved screens when what the person may see changed.
  const bs = await billingSettings(c.env.DB);
  const today = istToday(), grace = bs.grace_days;
  // Features the office's plan keeps closed (shared/features.ts), for the locks in the menu.
  const lockedOf = (o: Record<string, unknown>, state: string) => {
    if (o.id === DEMO_OFFICE_ID || state === 'free' || state === 'trial') return [];
    return unlocks(String(o.plan), featurePlansOf(bs), planLimitsOf(bs), readExtras(o.plan_extras, today)).locked;
  };
  const list = offices.results.map(({ plan_extras: _x, ...o }) => { const a = storedAccess(o.access); const ps = planState(o.plan as string, o.plan_until as string, today, grace); return { ...o, plan_state: o.id === DEMO_OFFICE_ID ? 'free' : ps.state, plan_days_left: o.id === DEMO_OFFICE_ID ? null : ps.daysLeft, locked: lockedOf({ ...o, plan_extras: _x }, o.id === DEMO_OFFICE_ID ? 'free' : ps.state), access: a.access, ...(a.readOnly ? { access_bad: 1 } : {}), access_stamp: accessStamp(o.role, o.access, o.staff_type) }; });
  const canClaimAdmin = !user.is_admin && isAdminEmail(c.env, user.email);
  // Profile photo and personal settings are read here only (not on every request): they are bigger than the rest of the user row.
  const extra = await c.env.DB.prepare('SELECT avatar, prefs FROM users WHERE id = ?').bind(user.id).first<{ avatar: string | null; prefs: string | null }>();
  return c.json({ user: { ...publicUser(user), avatar: extra?.avatar ?? null, prefs: readPrefs(extra?.prefs) }, offices: list, appName: c.env.APP_NAME || 'Neta App', canClaimAdmin, sms: !!smsMode(c.env, c.req.url) });
});

// ---------- Public citizen portal (no login) ----------
app.get('/public/:code', async (c) => {
  const o = await c.env.DB.prepare('SELECT name, leader_name, level, constituency, district, state, profile FROM offices WHERE public_code = ? AND public_enabled = 1')
    .bind(c.req.param('code')).first<{ level: string; constituency: string | null; district: string | null; profile: string | null }>();
  if (!o) throw new HttpError(404, 'This link is not active');
  // Only the main post's words go out (so "Other" and party posts show their words); never the profile, other posts or places.
  const { profile, ...office } = o;
  const main = mainOf(positionsOf(o, readProfile(profile)));
  return c.json({ office: { ...office, post_title: main.title ?? null } });
});

app.post('/public/:code/issue', async (c) => {
  const o = await c.env.DB.prepare('SELECT id FROM offices WHERE public_code = ? AND public_enabled = 1').bind(c.req.param('code')).first<{ id: string }>();
  if (!o) throw new HttpError(404, 'This link is not active');
  const b = await body(c);
  if (b.website) return c.json({ ok: true, ref_no: 'ISS-00000' }); // honeypot field for bots
  const name = str(b.name, 120), phone = str(b.phone, 20), title = str(b.title, 200);
  if (!name || !title) throw bad('Please enter your name and your problem');
  if (!phone || !/^[6-9]\d{9}$/.test(phone.replace(/\D/g, '').slice(-10))) throw bad('Please enter a valid 10-digit mobile number');
  const ip = c.req.header('cf-connecting-ip') || 'unknown';
  const ipHash = await sha256(ip + ':' + o.id);
  const since = new Date(Date.now() - 864e5).toISOString().replace('T', ' ').slice(0, 19);
  const [byIp, byOffice] = await c.env.DB.batch([
    c.env.DB.prepare('SELECT COUNT(*) n FROM public_submissions WHERE ip_hash = ? AND created_at > ?').bind(ipHash, since),
    c.env.DB.prepare('SELECT COUNT(*) n FROM public_submissions WHERE office_id = ? AND created_at > ?').bind(o.id, since),
  ]);
  if (((byIp.results[0] as { n: number }).n ?? 0) >= 5) throw new HttpError(429, 'Too many requests from this device today. Please call the office.');
  if (((byOffice.results[0] as { n: number }).n ?? 0) >= 300) throw new HttpError(429, 'The office is receiving too many requests right now. Please try tomorrow.');
  const n = await c.env.DB.prepare("SELECT COALESCE(MAX(CAST(substr(ref_no, 5) AS INTEGER)), 0) n FROM issues WHERE office_id = ?").bind(o.id).first<{ n: number }>();
  const ref = 'ISS-' + String((n?.n ?? 0) + 1).padStart(5, '0');
  await c.env.DB.batch([
    c.env.DB.prepare(`INSERT INTO issues (id, office_id, ref_no, title, description, category, source, priority, status, citizen_name, citizen_phone, area)
      VALUES (?, ?, ?, ?, ?, ?, 'citizen_portal', 'normal', 'new', ?, ?, ?)`)
      .bind(newId(), o.id, ref, title, str(b.description, 4000), CATEGORY_SET.has(String(b.category)) ? String(b.category) : 'other', name, phone, str(b.area, 120)),
    c.env.DB.prepare('INSERT INTO public_submissions (id, office_id, ip_hash) VALUES (?, ?, ?)').bind(newId(), o.id, ipHash),
  ]);
  return c.json({ ok: true, ref_no: ref });
});

// Everything below needs a signed-in user.
app.use('*', async (c, next) => {
  if (c.req.path.startsWith('/api/auth/') || c.req.path.startsWith('/api/public/')) return next();
  const user = await currentUser(c);
  if (!user) throw new HttpError(401, 'Please log in');
  c.set('user', user);
  // A mobile number is required. Older accounts add it on their next sign-in, before anything else.
  if (!user.phone && !c.req.path.startsWith('/api/me')) throw new HttpError(428, 'Please add your mobile number first.', 'phone');
  await next();
});

app.patch('/me', async (c) => {
  const b = await body(c);
  const u = c.get('user');
  // Profile photo: a small picture made on the phone (256 x 256). No code is needed to change or remove it.
  if ('avatar' in b) {
    const avatar = b.avatar === null || b.avatar === '' ? null : cleanAvatar(b.avatar);
    await c.env.DB.prepare('UPDATE users SET avatar = ? WHERE id = ?').bind(avatar, u.id).run();
    if (b.full_name === undefined && b.lang === undefined) return c.json({ ok: true, avatar });
  }
  const lang = ['en', 'mr', 'hi'].includes(String(b.lang)) ? String(b.lang) : u.lang;
  const name = str(b.full_name, 120);
  if (name && name !== u.full_name) needStepup(c);
  await c.env.DB.prepare('UPDATE users SET full_name = COALESCE(?, full_name), lang = ? WHERE id = ?').bind(name, lang, u.id).run();
  return c.json({ ok: true });
});

const AVATAR_MAX = 60 * 1024;
const AVATAR_SIG: Record<string, (d: Uint8Array) => boolean> = {
  jpeg: (d) => d[0] === 0xff && d[1] === 0xd8 && d[2] === 0xff,
  png: (d) => d[0] === 0x89 && d[1] === 0x50 && d[2] === 0x4e && d[3] === 0x47,
  webp: (d) => d[0] === 0x52 && d[1] === 0x49 && d[2] === 0x46 && d[3] === 0x46 && d[8] === 0x57 && d[9] === 0x45 && d[10] === 0x42 && d[11] === 0x50,
};
/** Only a real JPEG, PNG or WebP picture as a data URL, at most 60 KB. */
function cleanAvatar(v: unknown): string {
  const m = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(typeof v === 'string' ? v : '');
  if (!m) throw bad('This photo could not be used. Please choose a JPEG, PNG or WebP picture.');
  if (m[2].length > Math.ceil(AVATAR_MAX / 3) * 4) throw bad('This photo is too large. Please try again.');
  let head: Uint8Array;
  try { head = Uint8Array.from(atob(m[2].slice(0, 16)), (ch) => ch.charCodeAt(0)); } catch { throw bad('This photo could not be used. Please choose a JPEG, PNG or WebP picture.'); }
  if (!AVATAR_SIG[m[1]](head)) throw bad('This photo could not be used. Please choose a JPEG, PNG or WebP picture.');
  return v as string;
}

// Small personal settings that follow the person to another phone (pinned shortcuts, voice choices...). One key at a time; no code needed.
const PREFS_MAX = 8 * 1024;
function readPrefs(raw: string | null | undefined): Record<string, unknown> {
  try { const v = JSON.parse(raw || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {}; } catch { return {}; }
}
app.patch('/me/prefs', async (c) => {
  const b = await body(c);
  const u = c.get('user');
  const key = String(b.key ?? '');
  // Plain choices only: a name that looks like it holds something secret is refused (Tijori stays on the phone, encrypted).
  if (!/^[a-z_]{1,24}$/.test(key) || /tijori|vault|secret|passw|otp|token|pin_?code/.test(key)) throw bad('Unknown setting');
  const row = await c.env.DB.prepare('SELECT prefs FROM users WHERE id = ?').bind(u.id).first<{ prefs: string | null }>();
  const prefs = readPrefs(row?.prefs);
  if (b.value === undefined || b.value === null) delete prefs[key]; else prefs[key] = b.value;
  const json = JSON.stringify(prefs);
  if (new TextEncoder().encode(json).length > PREFS_MAX) throw bad('Too many settings saved. Remove some pinned items and try again.');
  await c.env.DB.prepare('UPDATE users SET prefs = ? WHERE id = ?').bind(json, u.id).run();
  return c.json({ ok: true });
});

// Codes for the signed-in user: 'phone' goes to a new number being added, 'stepup' to the user's own verified number.
app.post('/me/otp', async (c) => {
  const b = await body(c);
  const u = c.get('user');
  const purpose = String(b.purpose);
  if (purpose === 'phone') return c.json(await sendOtp(c.env, c.req.url, { phone: String(b.phone ?? ''), purpose: 'phone', userId: u.id, ip: clientIp(c), channel: b.channel, lang: b.lang ?? u.lang }));
  if (purpose === 'stepup') {
    if (!u.phone || !u.phone_verified) throw bad('Your mobile number is not verified yet. Confirm with your password instead.');
    const r = await sendOtp(c.env, c.req.url, { phone: u.phone, purpose: 'stepup', userId: u.id, ip: clientIp(c), channel: b.channel, lang: b.lang ?? u.lang });
    return c.json({ ...r, to: '******' + u.phone.slice(-4) });
  }
  throw bad('Unknown purpose');
});

// Add or change the mobile number. With SMS set up the new number must be confirmed by a code.
app.post('/me/phone', async (c) => {
  const b = await body(c);
  const u = c.get('user');
  const phone = phone10(b.phone);
  if (!validMobile(phone)) throw bad('Enter a valid 10-digit mobile number');
  if (await isDemoUser(c.env.DB, u.id)) throw new HttpError(403, 'The mobile number of a demo account cannot be changed.');
  const sms = smsMode(c.env, c.req.url);
  // An account made from an office link logs in by the number the link went to (users.added_by, see /auth/login). Without a
  // code that number stays: a number saved without proof would count for mobile log-in and lock its real owner out.
  if (!sms && u.phone !== phone && (await c.env.DB.prepare('SELECT added_by FROM users WHERE id = ?').bind(u.id).first<{ added_by: string | null }>())?.added_by)
    throw new HttpError(400, "You log in with this number from your office's link, so it cannot be changed here for now. For a new number, please ask your office.", 'phone_link');
  if (u.phone && u.phone !== phone) needStepup(c);
  let verified = 0;
  if (sms) { await checkOtp(c.env, { otpId: b.otp_id, code: b.code, phone, purpose: 'phone', userId: u.id }); verified = 1; }
  await c.env.DB.prepare('UPDATE users SET phone = ?, phone_verified = ? WHERE id = ?').bind(phone, verified, u.id).run();
  return c.json({ ok: true, verified });
});

// Confirm it is you for the next 15 minutes: SMS code to a verified number, else the account password.
app.post('/me/stepup', async (c) => {
  const b = await body(c);
  const u = c.get('user');
  const useSms = !!smsMode(c.env, c.req.url) && !!u.phone_verified;
  if (useSms && b.password === undefined) {
    await checkOtp(c.env, { otpId: b.otp_id, code: b.code, purpose: 'stepup', userId: u.id });
  } else {
    if (useSms) throw bad('Please use the SMS code sent to your mobile.');
    const row = await c.env.DB.prepare('SELECT pw_hash, pw_salt FROM users WHERE id = ?').bind(u.id).first<{ pw_hash: string; pw_salt: string }>();
    const { hash } = await hashPassword(String(b.password ?? ''), row?.pw_salt ?? 'AAAAAAAAAAAAAAAAAAAAAA==');
    if (!row || !timingSafeEqual(hash, row.pw_hash)) throw bad('Wrong password');
  }
  const until = new Date(Date.now() + 15 * 60e3).toISOString().replace('T', ' ').slice(0, 19);
  await c.env.DB.prepare('UPDATE sessions SET stepup_until = ? WHERE token_hash = ?').bind(until, u.sid).run();
  return c.json({ ok: true, until });
});
app.get('/me/stepup', (c) => {
  const u = c.get('user');
  return c.json({ active: !!u.stepup_until && u.stepup_until > sqlNow(), sms: !!smsMode(c.env, c.req.url) && !!u.phone_verified, to: u.phone ? '******' + u.phone.slice(-4) : null });
});

app.post('/me/password', async (c) => {
  const b = await body(c);
  const u = c.get('user');
  if (await isDemoUser(c.env.DB, u.id)) throw new HttpError(403, 'The password of a demo account cannot be changed.');
  needStepup(c);
  const next = String(b.new_password ?? '');
  if (next.length < 8) throw bad('New password must be at least 8 characters');
  // An account made from an office link keeps its number's salt (mobile log-in, phoneAccounts in team.ts).
  const row = await c.env.DB.prepare('SELECT phone, added_by FROM users WHERE id = ?').bind(u.id).first<{ phone: string | null; added_by: string | null }>();
  const { hash, salt } = await hashPassword(next, row?.added_by && row.phone ? await mobileSalt(row.phone) : undefined);
  await c.env.DB.batch([
    c.env.DB.prepare('UPDATE users SET pw_hash = ?, pw_salt = ? WHERE id = ?').bind(hash, salt, u.id),
    c.env.DB.prepare('DELETE FROM sessions WHERE user_id = ? AND token_hash != ?').bind(u.id, u.sid),
  ]);
  return c.json({ ok: true });
});

// ---------- Offices ----------
app.post('/offices', async (c) => {
  const b = await body(c);
  const u = c.get('user');
  const name = str(b.name, 160), leader = str(b.leader_name, 120), level = String(b.level ?? '');
  if (!name || !leader) throw bad('Office name and leader name are required');
  if (!LEVELS.includes(level)) throw bad('Choose a valid level');
  const id = newId();
  // A party picked from the ready list keeps its id in the office profile; its name goes in `party` as before.
  const partyId = cleanPartyId(b.party_id);
  const party = partyId && PARTY[partyId] ? PARTY[partyId].name.en : str(b.party, 120);
  // The first post (Round 5): the post in words (needed for Other and Party leader), the area as picked from the ready list,
  // and the paper letters are printed on. An older app sends none of these and gets the office as before.
  const title = cleanWords(b.title, POST_LIMITS.title);
  if (NEEDS_WORDS.includes(level as PostKind) && !title) throw bad('Please write your post in words');
  const district = str(b.district, 80), constituency = str(b.constituency, 120);
  const profile: Record<string, unknown> = partyId ? { party_id: partyId } : {};
  if (title || b.area_code || b.paper !== undefined) {
    try {
      profile.positions = cleanPositions([{ id: 'p0', kind: level, main: true, title, area: constituency, area_names: b.area_names, area_code: b.area_code, district }], id);
    } catch (e) { throw e instanceof PostError ? bad(e.message) : e; }
  }
  if (b.paper === 'printed' || b.paper === 'plain') {
    profile.paper = { p0: newPaper(b.paper === 'printed') };
    profile.print_letterhead = b.paper !== 'printed';
  }
  // Every new office starts with the free trial (days set in admin > Billing).
  const trialEnd = new Date(Date.parse(istToday() + 'T00:00:00Z') + ((await billingSettings(c.env.DB)).trial_days - 1) * 864e5).toISOString().slice(0, 10);
  await c.env.DB.batch([
    c.env.DB.prepare(`INSERT INTO offices (id, name, leader_name, level, state, district, constituency, party, phone, join_code, created_by, profile, plan, plan_until)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'trial', ?)`)
      .bind(id, name, leader, level, str(b.state, 60) ?? 'Maharashtra', district, constituency, party, str(b.phone, 20), joinCode(), u.id,
        Object.keys(profile).length ? JSON.stringify(profile) : null, trialEnd),
    c.env.DB.prepare("INSERT INTO office_members (office_id, user_id, role, active) VALUES (?, ?, 'leader', 1)").bind(id, u.id),
  ]);
  return c.json({ id });
});

/** A party id from the ready list, 'independent', or null. Anything else is ignored. */
function cleanPartyId(v: unknown): string | null {
  const id = typeof v === 'string' ? v.trim() : '';
  return id && (PARTY[id] || id === INDEPENDENT.id) ? id : null;
}

app.post('/offices/join', async (c) => {
  const b = await body(c);
  const code = String(b.code ?? '').trim().toUpperCase();
  const office = await c.env.DB.prepare('SELECT id, name FROM offices WHERE join_code = ?').bind(code).first<{ id: string; name: string }>();
  if (!office) throw bad('This office code is not valid');
  await c.env.DB.prepare("INSERT OR IGNORE INTO office_members (office_id, user_id, role, active) VALUES (?, ?, 'staff', 0)")
    .bind(office.id, c.get('user').id).run();
  return c.json({ id: office.id, name: office.name, pending: true });
});

// Office membership guard for /o/:officeId/*
app.use('/o/:officeId/*', async (c, next) => {
  const officeId = c.req.param('officeId');
  const m = await c.env.DB.prepare(
    'SELECT m.role, m.access, m.staff_type, m.designation, o.suspended, o.plan, o.plan_until FROM office_members m JOIN offices o ON o.id = m.office_id WHERE m.office_id = ? AND m.user_id = ? AND m.active = 1',
  ).bind(officeId, c.get('user').id).first<{ role: Role; access: string | null; staff_type: 'govt' | 'private' | null; designation: string | null; suspended: number; plan: string | null; plan_until: string | null }>();
  // code not_member: the app forgets this office's saved screens (removed, handed over, or still waiting for approval).
  if (!m) throw new HttpError(403, 'You are not an active member of this office', 'not_member');
  if (m.suspended) throw new HttpError(423, 'This office account is paused. Please contact support.');
  // Plan ended more than the grace days ago: everything can be opened and read, and the plan renewed, but nothing added or changed.
  if (c.req.method !== 'GET' && !c.req.path.includes('/billing') && !c.req.path.endsWith('/ai/report') && await isExpired(c.env.DB, officeId!, m.plan, m.plan_until)) {
    throw new HttpError(402, 'Your plan has ended. Renew it on the Plan and billing page to add or change anything. Everything you saved is safe.', 'plan_expired');
  }
  // Access that cannot be read fails closed: reading only, by role (never back to the role's full rules).
  const a = storedAccess(m.access);
  if (a.readOnly) console.error('member access could not be read; read only', officeId);
  c.set('office', { id: officeId!, role: m.role, access: a.access, staff_type: m.staff_type === 'govt' || m.staff_type === 'private' ? m.staff_type : null, designation: m.designation, ...(a.readOnly ? { readOnly: true } : {}) });
  await next();
});
// Features each plan opens (shared/features.ts): a closed feature refuses new entries only; old ones can still be read,
// changed and exported. Checks that need more than the request are next to their routes (posts, storage, areas, team access).
app.use('/o/:officeId/*', async (c, next) => {
  if (c.req.method === 'POST') {
    const m = /^\/api\/o\/[^/]+\/(?:r\/([^/]+)$|members\/[^/]+\/(handover)$)/.exec(c.req.path);
    const res = m?.[1], f = res ? RESOURCE_FEATURE[res] : m?.[2] ? 'pa_handover' : undefined;
    if (f) await needFeature(c, f);
    if (res === 'works' || res === 'letters') {
      const b = await c.req.json().catch(() => ({})) as Record<string, unknown>;
      if (res === 'works' && b.whose === 'others') await needFeature(c, 'opponent');
      if (res === 'letters') {
        const t = typeof b.template_id === 'string' ? b.template_id : '';
        if (t && t !== 'general' && !t.startsWith('custom:') && !BASIC_LETTERS.has(t)) await needFeature(c, 'letter_formats');
        if (b.follow_of) await needFeature(c, 'followup_chain');
        let d = b.data;
        if (typeof d === 'string') { try { d = JSON.parse(d); } catch { d = null; } }
        const ids = d && typeof d === 'object' ? (d as { post_ids?: unknown }).post_ids : null;
        if (Array.isArray(ids) && ids.length > 1) await needFeature(c, 'merge_posts');
      }
    }
  }
  await next();
});
// Entries saved offline are sent again when the network returns; this makes a repeated request safe.
app.use('/o/:officeId/*', idempotency);

app.get('/o/:officeId/info', async (c) => {
  const o = await c.env.DB.prepare('SELECT * FROM offices WHERE id = ?').bind(c.get('office').id).first<Record<string, unknown>>();
  const role = c.get('office').role;
  if (o && !mayDoC(c, 'team.manage')) delete o.join_code;
  return c.json({ office: o, role });
});

// Look-and-feel settings anyone can change freely. Everything else on the letterhead and office profile
// (names, address, logo, signature, stamp, numbering, posts) needs a fresh confirmation, so it cannot be changed quietly.
// `paper` (printed letterhead paper per post) is free like `print_letterhead`: it only moves where the text prints.
const FREE_PROFILE_KEYS = new Set(['theme', 'sidebar', 'default_lang', 'date_style', 'dev_digits', 'print_letterhead', 'paper']);
const MAX_PROFILE = 60000;
const readProfile = (s: string | null | undefined): Record<string, unknown> => {
  try { const v: unknown = JSON.parse(s || '{}'); return v && typeof v === 'object' && !Array.isArray(v) ? v as Record<string, unknown> : {}; } catch { return {}; }
};
/** A post as a PA may not change it: everything but its letterhead lines and logo. */
const postShape = (p: Position) => JSON.stringify({ ...p, lh: undefined, logo_key: undefined });
/**
 * Removed posts to let go of when a save would keep more than MAX_POSTS_KEPT: those no letter of the office was written
 * as (letters.data names its post ids), first removed first. Posts in use and posts a letter names are always kept, and
 * so is the first post 'p0': letters written before posts existed name no post and print with it.
 */
async function removedToDrop(db: D1Database, officeId: string, posts: Position[]): Promise<Set<string>> {
  const out = new Set<string>();
  const removed = posts.filter((p) => p.archived === true && typeof p.id === 'string' && p.id !== 'p0').map((p) => p.id);
  let total = posts.length;
  if (total <= MAX_POSTS_KEPT || !removed.length) return out;
  const used = await db.batch(removed.map((id) => db.prepare('SELECT 1 AS n FROM letters WHERE office_id = ? AND instr(data, ?) > 0 LIMIT 1').bind(officeId, `"${id}"`)));
  removed.forEach((id, i) => { if (total > MAX_POSTS_KEPT && !used[i].results.length) { out.add(id); total--; } });
  return out;
}
app.patch('/o/:officeId/info', async (c) => {
  needDo(c, 'office.settings');
  const b = await body(c);
  const officeId = c.get('office').id;
  const lead = mayDoC(c, 'office.details');
  // Only keys that are present change (an app that leaves a key out keeps what is stored).
  const has = (k: string) => Object.hasOwn(b, k) && b[k] !== undefined;
  if (typeof b.profile === 'string') { try { b.profile = JSON.parse(b.profile); } catch { delete b.profile; } }
  let partySet = false;
  if (b.name !== undefined && lead) {
    // Picking the party from the list is the same change as typing the party name: both need a fresh confirmation.
    if (b.party_id !== undefined) {
      partySet = true;
      const pid = cleanPartyId(b.party_id);
      if (pid && PARTY[pid]) b.party = PARTY[pid].name.en;
      const curProf = await c.env.DB.prepare('SELECT profile FROM offices WHERE id = ?').bind(officeId).first<{ profile: string | null }>();
      const prof = readProfile(curProf?.profile);
      if ((prof.party_id ?? null) !== pid) {
        needStepup(c);
        if (b.profile === undefined) b.profile = prof;
      }
      if (b.profile && typeof b.profile === 'object') { if (pid) (b.profile as Record<string, unknown>).party_id = pid; else delete (b.profile as Record<string, unknown>).party_id; }
    }
    const cur = await c.env.DB.prepare('SELECT name, leader_name, level, state, district, constituency, party, phone FROM offices WHERE id = ?').bind(officeId).first<Record<string, string | null>>();
    if (cur && Object.keys(cur).some((k) => has(k) && (str(b[k], 200) ?? null) !== (cur[k] ?? null))) needStepup(c);
  }
  // Posts saved by this request: their main post is written into the office columns after the save (leader only).
  let mirror: Position | null = null;
  if (b.profile !== undefined) {
    if (!b.profile || typeof b.profile !== 'object' || Array.isArray(b.profile)) b.profile = {};
    if (JSON.stringify(b.profile).length > MAX_PROFILE) throw bad('Profile is too large');
    // What the saving page read (`base`: its posts as positionsOf read them, and its paper). This version of the app sends it
    // with every profile save; older versions do not.
    const base = b.base && typeof b.base === 'object' && !Array.isArray(b.base) ? b.base as Record<string, unknown> : null;
    if (base && JSON.stringify(base).length > MAX_PROFILE) throw bad('Profile is too large');
    const row = await c.env.DB.prepare('SELECT profile, level, constituency, district FROM offices WHERE id = ?').bind(officeId)
      .first<{ profile: string | null; level: string; constituency: string | null; district: string | null }>();
    const old = readProfile(row?.profile);
    const next = (b.profile ?? {}) as Record<string, unknown>;
    // The party id changes only with the office details (leader, above); other saves keep what is stored.
    if (!partySet) { if (old.party_id !== undefined) next.party_id = old.party_id; else delete next.party_id; }
    const raw = Array.isArray(old.positions) && old.positions.length ? old.positions as Position[] : null;
    const oldPosts = positionsOf(row ?? {}, old as { positions?: Position[] });
    const obj = (v: unknown) => (v && typeof v === 'object' && !Array.isArray(v) ? v : {}) as Record<string, unknown>;
    const sentPosts = next.positions, sentPaper = next.paper, sentPrint = next.print_letterhead, sentLines = oldLines(next.lh);
    // What older app versions' pages showed (shared/positions.ts OldView); only this route writes it.
    const view = oldViewOf(old.old_view);
    // An older app's page: this login and the posts and paper it read (its screen is not read again after its own save).
    // When this same page is the one OldView `by` remembers, it holds what it sent then.
    let page = '', held: OldView['by'];
    if (!base) {
      page = (await sha256(`${c.get('user').sid ?? ''}:${officeId}:${JSON.stringify([sentPosts ?? null, sentPaper ?? null])}`)).slice(0, 16);
      if (view.by?.s === page) held = view.by;
    }
    // A post (its words, lines, logo, paper, main mark, removed mark) changes only when this save means to change it.
    let list: Position[] | null = null;
    let mainChanged = false, fromLh = false;
    try {
      if (base) {
        const m = mergePosts(oldPosts, raw, base.positions, sentPosts);
        if (m) {
          list = m.posts;
          mainChanged = m.mainChanged;
          if (list.length > MAX_POSTS_KEPT) { const dropped = await removedToDrop(c.env.DB, officeId, list); list = list.filter((p) => !dropped.has(p.id)); }
          // A post stored without words (an Other office made before posts had words) keeps saving as it is.
          list = cleanPositions(list, officeId, [...oldPosts, ...(raw ?? [])]);
          // The office's first saved posts: older apps' pages that read none show the lines from before.
          if (!raw) view.lh = oldLines(old.lh);
        }
        next.paper = mergePaper(old.paper, base.paper, sentPaper);
      } else {
        // Older app versions know neither posts nor paper and send them back as they read them: both stay as stored. Their
        // letterhead screen changes the designation and second line in `lh`, which is a change of the main post's own lines.
        if (raw) { list = linesFromOldApp(oldPosts, raw, sentPosts, next.lh, old.lh, view.lh, held?.lh); fromLh = !!list; }
        next.paper = old.paper;
      }
    } catch (e) { throw e instanceof PostError ? bad(e.message) : e; }
    if (list) next.positions = list; else if (raw) next.positions = old.positions; else delete next.positions;
    // Posts of the plan (shared/features.ts): a save may keep the posts it has, but not add one beyond the plan.
    if (list) { const live = (x: Position[]) => x.filter((p) => p.archived !== true).length; await checkPosts(c, live(oldPosts), live(list)); }
    if (next.paper === undefined) delete next.paper;
    const posts = list ?? oldPosts;
    if (list && !lead) {
      // A PA changes only letterhead lines and logos. The main post follows the office columns on every read (older apps
      // change them), so it is compared as read.
      const before = new Map(oldPosts.map((p) => [p.id, postShape(p)]));
      const now = positionsOf(row ?? {}, { positions: list });
      if (now.length !== oldPosts.length || now.some((p) => before.get(p.id) !== postShape(p))) throw new HttpError(403, 'Only the leader can add or change posts.');
    }
    if (lead && mainChanged) mirror = mainOf(posts);
    // The designation and second line in `lh` are the main post's (older app versions print them): a save changes them only
    // through the posts. Older versions on offices without saved posts still keep their lines there.
    if (base || raw) {
      const lh = obj(next.lh) as Record<string, unknown>, kept = obj(old.lh);
      for (const l of ['en', 'mr', 'hi'] as const) {
        const from = obj(lh[l]), was = obj(kept[l]), w: Record<string, unknown> = {};
        for (const k of new Set([...Object.keys(was), ...Object.keys(from)])) {
          const v = k === 'designation' || k === 'line2' ? was[k] : from[k];
          if (v !== undefined) w[k] = v;
        }
        if (Object.keys(w).length || (lh[l] !== undefined && kept[l] !== undefined)) lh[l] = w; else delete lh[l];
      }
      if (Object.keys(lh).length || old.lh !== undefined) next.lh = lh; else delete next.lh;
    }
    if (list) {
      // Older app versions read the letterhead designation from `lh`: give them the main post's words.
      const m = mainOf(posts);
      const lh = { ...(obj(next.lh) as Record<string, Record<string, unknown>>) };
      for (const l of ['en', 'mr', 'hi'] as const) {
        const w = { ...(lh[l] ?? {}) };
        const d = m.lh?.[l]?.designation || m.title?.[l];
        if (d) w.designation = d; else delete w.designation;
        if (m.lh?.[l]?.line2) w.line2 = m.lh[l]!.line2; else delete w.line2;
        if (Object.keys(w).length) lh[l] = w; else delete lh[l];
      }
      next.lh = lh;
    }
    const ids = posts.map((p) => p.id);
    if (next.paper !== undefined) { const pp = cleanPaper(next.paper, ids); if (pp) next.paper = pp; else delete next.paper; }
    // print_letterhead stays equal to the main post's paper, for older app versions. This version has no such switch, so its
    // saves keep what is stored. An older version flipping it moves the main post's paper too, when it means to: the value
    // differs from the stored one and from the one its page holds (what it sent last when OldView `by` remembers it; else what
    // it showed: its posts' main paper, or the setting from before the main post had paper).
    const on = (v: unknown) => v !== false;
    const printed = printShown(sentPosts, sentPaper, view.print), shown = held ? held.print : printed;
    if (base || sentPrint === old.print_letterhead || on(sentPrint) === shown) {
      if (old.print_letterhead !== undefined) next.print_letterhead = old.print_letterhead; else delete next.print_letterhead;
    }
    const main = mainOf(posts);
    const paper = next.paper as PaperByPost | undefined;
    if (paper?.[main.id]) {
      // The main post's first own paper: older apps' pages that read none show the setting from before.
      if (!(old.paper as PaperByPost | undefined)?.[mainOf(oldPosts).id]) view.print = on(old.print_letterhead);
      const oldMainPaper = JSON.stringify((old.paper as PaperByPost | undefined)?.[main.id] ?? null);
      if (next.print_letterhead !== old.print_letterhead && JSON.stringify(paper[main.id]) === oldMainPaper) paper[main.id].printed = next.print_letterhead === false;
      next.print_letterhead = !paper[main.id].printed;
    }
    if (!base) {
      // Remember an older app's page that now holds lines (of saved posts) or a setting (of a main post with paper) other than
      // what it showed: a later save from it is told apart from a page that is only old. Other saves leave old_view as it is.
      const by = { s: page, lh: sentLines, print: on(sentPrint) };
      const lines = pageLines(sentPosts, view.lh);
      const differs = (!!raw && !!lines && JSON.stringify(sentLines) !== JSON.stringify(lines)) || (!!paper?.[main.id] && printed !== undefined && by.print !== printed);
      if (held ? JSON.stringify(held) !== JSON.stringify(by) : differs) view.by = by;
    }
    if (Object.keys(view).length) next.old_view = view; else delete next.old_view;
    if (JSON.stringify(next).length > MAX_PROFILE) throw bad('Profile is too large');
    const changed = [...new Set([...Object.keys(old), ...Object.keys(next)])].filter((k) => JSON.stringify(old[k] ?? null) !== JSON.stringify(next[k] ?? null));
    // old_view is the server's own note (see above), never a change a person makes.
    if (changed.some((k) => !FREE_PROFILE_KEYS.has(k) && k !== 'old_view')) needStepup(c);
    await c.env.DB.prepare('UPDATE offices SET profile = ? WHERE id = ?').bind(JSON.stringify(next), officeId).run();
    await logActivity(c, 'update', 'office_profile', officeId, changed.includes('positions') && !fromLh ? 'Posts' : 'Letterhead / branding');
  }
  if (lead && b.name !== undefined) {
    const level = LEVELS.includes(String(b.level)) ? String(b.level) : null;
    const opt = (k: string, max: number) => (has(k) ? [`${k} = ?`, str(b[k], max)] as const : null);
    const sets = [opt('district', 80), opt('constituency', 120), opt('party', 120), opt('phone', 20)].filter((x) => x !== null);
    await c.env.DB.prepare(`UPDATE offices SET name = COALESCE(?, name), leader_name = COALESCE(?, leader_name), level = COALESCE(?, level),
      state = COALESCE(?, state)${sets.map((x) => ', ' + x[0]).join('')} WHERE id = ?`)
      .bind(str(b.name, 160), str(b.leader_name, 120), level, str(b.state, 60), ...sets.map((x) => x[1]), officeId).run();
  }
  // The main post is the office's position everywhere else (menu, dashboard, rights, finder, public page, admin).
  if (mirror && LEVELS.includes(mirror.kind)) {
    await c.env.DB.prepare('UPDATE offices SET level = ?, constituency = ?, district = ? WHERE id = ?').bind(mirror.kind, mirror.area ?? null, mirror.district ?? null, officeId).run();
  }
  return c.json({ ok: true });
});

app.post('/o/:officeId/join-code', async (c) => {
  needDo(c, 'team.full');
  const code = joinCode();
  await c.env.DB.prepare('UPDATE offices SET join_code = ? WHERE id = ?').bind(code, c.get('office').id).run();
  return c.json({ join_code: code });
});

app.post('/o/:officeId/public', async (c) => {
  needDo(c, 'office.settings');
  const b = await body(c);
  const id = c.get('office').id;
  const cur = await c.env.DB.prepare('SELECT public_code FROM offices WHERE id = ?').bind(id).first<{ public_code: string | null }>();
  const code = !cur?.public_code || b.regenerate ? randomToken(9) : cur.public_code;
  await c.env.DB.prepare('UPDATE offices SET public_enabled = ?, public_code = ? WHERE id = ?').bind(b.enabled ? 1 : 0, code, id).run();
  return c.json({ public_enabled: b.enabled ? 1 : 0, public_code: code });
});

// Team members, invitations, hand over: worker/team.ts (registerTeam below).

// ---------- Dashboard ----------
/*
 * Home screen numbers. Shape (Round 5):
 *   today            'YYYY-MM-DD' in India
 *   work             the three cards (see WorkSummary in worker/projects.ts): follow, works, today; each part null when the
 *                    person may not read its records. Counts only.
 *   openIssues, overdueIssues, openByCategory, issues   issues (all members may read them; empty for anyone who may not)
 *   deadlines        dates in the next 14 days (hearings, hoardings, work end dates, issue follow-ups, replies due, tasks)
 *   upcoming         the next events from today (at most 5); celebrations: birthdays and anniversaries in the next 7 days
 *   announcements    from the platform
 *   Kept for app versions before Round 5 (the new screen does not read them): visitorsToday, darbarWaiting, pendingReplies,
 *   openTasks, and works as [{ status, n }] (counts by stage, no money).
 * Never here (owner's rule): cash or bank balances, any ledger total, amounts of works, personal (family) renewals.
 */
app.get('/o/:officeId/summary', async (c) => {
  const id = c.get('office').id;
  const today = istToday();
  const may = (r: string) => mayResC(c, r, 'read');
  const q = (sql: string, ...p: unknown[]) => c.env.DB.prepare(sql).bind(id, ...p);
  const [issues, visitorsToday, works, tasks, events] = await c.env.DB.batch([
    q("SELECT status, COUNT(*) n FROM issues WHERE office_id = ? GROUP BY status"),
    q('SELECT COUNT(*) n FROM visitors WHERE office_id = ? AND visit_date = ?', today),
    q("SELECT status, COUNT(*) n FROM works WHERE office_id = ? GROUP BY status"),
    q('SELECT COUNT(*) n FROM tasks WHERE office_id = ? AND done = 0'),
    q("SELECT id, title, kind, starts_at, place FROM events WHERE office_id = ? AND starts_at >= ? ORDER BY starts_at LIMIT 5", today),
  ]);
  const recent = await q("SELECT id, ref_no, title, status, priority, created_at FROM issues WHERE office_id = ? AND status NOT IN ('resolved','closed','rejected') ORDER BY CASE priority WHEN 'urgent' THEN 0 WHEN 'high' THEN 1 ELSE 2 END, created_at DESC LIMIT 6").all();
  const soon = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
  const dl: unknown[] = [];
  // Each list is added only for people who may read its record type.
  const dq = async (sql: string, resource: string) => {
    if (!may(resource)) return;
    const r = await c.env.DB.prepare(sql).bind(id, today, soon).all();
    dl.push(...r.results);
  };
  await dq("SELECT 'Hearing' kind, title, next_hearing due, 'legal' path FROM m_legal_cases WHERE office_id = ? AND status <> 'disposed' AND next_hearing BETWEEN ? AND ?", 'legal');
  await dq("SELECT 'Hoarding permission ends' kind, location title, expiry_date due, 'hoardings' path FROM m_hoardings WHERE office_id = ? AND status = 'up' AND expiry_date BETWEEN ? AND ?", 'hoardings');
  await dq("SELECT 'Work deadline' kind, title, end_date due, 'works' path FROM works WHERE office_id = ? AND status NOT IN ('completed') AND end_date BETWEEN ? AND ?", 'works');
  await dq("SELECT 'Follow-up' kind, title, due_date due, 'issues' path FROM issues WHERE office_id = ? AND status IN ('new','in_progress','with_department') AND due_date BETWEEN ? AND ?", 'issues');
  await dq("SELECT 'Reply due' kind, subject title, due_date due, 'documents' path FROM documents WHERE office_id = ? AND status IN ('open','pending_reply') AND due_date BETWEEN ? AND ?", 'documents');
  await dq("SELECT 'Task' kind, title, due_date due, 'tasks' path FROM tasks WHERE office_id = ? AND done = 0 AND due_date BETWEEN ? AND ?", 'tasks');
  (dl as { due: string }[]).sort((a, b) => a.due.localeCompare(b.due));
  // Birthdays and anniversaries in the next 7 days (month-day match), for greetings.
  const md: string[] = [];
  for (let i = 0; i < 7; i++) md.push(new Date(Date.now() + 5.5 * 3600e3 + i * 864e5).toISOString().slice(5, 10));
  const inList = md.map(() => '?').join(',');
  const [bc, ac, bk, overdue, darbar, pendingDocs, ann] = await c.env.DB.batch([
    c.env.DB.prepare(`SELECT id, name, phone, village_ward, dob d, 'birthday' kind, 'citizen' who FROM citizens WHERE office_id = ? AND substr(dob, 6, 5) IN (${inList}) LIMIT 30`).bind(id, ...md),
    c.env.DB.prepare(`SELECT id, name, phone, village_ward, anniversary d, 'anniversary' kind, 'citizen' who FROM citizens WHERE office_id = ? AND substr(anniversary, 6, 5) IN (${inList}) LIMIT 30`).bind(id, ...md),
    c.env.DB.prepare(`SELECT id, name, phone, village_ward, dob d, 'birthday' kind, 'karyakarta' who FROM karyakartas WHERE office_id = ? AND substr(dob, 6, 5) IN (${inList}) LIMIT 30`).bind(id, ...md),
    q("SELECT COUNT(*) n FROM issues WHERE office_id = ? AND status IN ('new','in_progress','with_department') AND due_date IS NOT NULL AND due_date < ?", today),
    q("SELECT COUNT(*) n FROM visitors WHERE office_id = ? AND visit_date = ? AND COALESCE(visit_status, 'waiting') = 'waiting'", today),
    q("SELECT COUNT(*) n FROM documents WHERE office_id = ? AND status = 'pending_reply'"),
    c.env.DB.prepare('SELECT id, title, body, tone, created_at FROM announcements WHERE active = 1 ORDER BY created_at DESC LIMIT 3'),
  ]);
  const celebrations = [...(may('citizens') ? [...bc.results, ...ac.results] : []), ...(may('karyakartas') ? bk.results : [])] as { d: string }[];
  celebrations.sort((a, b) => md.indexOf(a.d.slice(5, 10)) - md.indexOf(b.d.slice(5, 10)));
  const byCat = await q("SELECT category, COUNT(*) n FROM issues WHERE office_id = ? AND status IN ('new','in_progress','with_department') GROUP BY category ORDER BY n DESC LIMIT 8").all();
  const n = (r: D1Result) => (r.results[0] as { n: number })?.n ?? 0;
  const I = may('issues');
  return c.json({
    celebrations, today,
    work: await workSummary(c),
    overdueIssues: I ? n(overdue) : 0,
    darbarWaiting: may('visitors') ? n(darbar) : 0,
    pendingReplies: may('documents') ? n(pendingDocs) : 0,
    announcements: ann.results, openByCategory: I ? byCat.results : [],
    deadlines: dl.slice(0, 10),
    issues: I ? issues.results : [], visitorsToday: may('visitors') ? n(visitorsToday) : 0,
    works: may('works') ? works.results : [], openTasks: may('tasks') ? n(tasks) : 0,
    upcoming: may('events') ? events.results : [], openIssues: I ? recent.results : [],
  });
});

// ---------- Work report ----------
app.get('/o/:officeId/report', async (c) => {
  needDo(c, 'report');
  const id = c.get('office').id;
  const from = c.req.query('from') || '2000-01-01';
  const to = c.req.query('to') || '2999-12-31';
  const toEnd = to + ' 23:59:59';
  // Without "Reports for any period" (shared/features.ts) a report covers one month at a time.
  if (!(Date.parse(to) - Date.parse(from) <= 31 * 864e5)) await needFeature(c, 'reports_period');
  const q = (sql: string, ...p: unknown[]) => c.env.DB.prepare(sql).bind(id, ...p);
  const r = await c.env.DB.batch([
    q('SELECT COUNT(*) n FROM issues WHERE office_id = ? AND created_at BETWEEN ? AND ?', from, toEnd),
    q("SELECT COUNT(*) n FROM issues WHERE office_id = ? AND status IN ('resolved','closed') AND COALESCE(updated_at, created_at) BETWEEN ? AND ?", from, toEnd),
    q("SELECT category, COUNT(*) n, SUM(CASE WHEN status IN ('resolved','closed') THEN 1 ELSE 0 END) solved FROM issues WHERE office_id = ? AND created_at BETWEEN ? AND ? GROUP BY category ORDER BY n DESC", from, toEnd),
    q("SELECT title, location, fund_source, sanctioned_amount, status, progress FROM works WHERE office_id = ? AND (status = 'completed' OR status = 'in_progress') AND COALESCE(whose,'ours') = 'ours' ORDER BY status, sanctioned_amount DESC LIMIT 50"),
    q("SELECT COUNT(*) n, COALESCE(SUM(sanctioned_amount),0) amt FROM works WHERE office_id = ? AND status = 'completed' AND COALESCE(whose,'ours') = 'ours'"),
    q('SELECT COUNT(*) n FROM visitors WHERE office_id = ? AND visit_date BETWEEN ? AND ?', from, to),
    q('SELECT COUNT(*) n, COALESCE(SUM(beneficiaries),0) people FROM m_camps WHERE office_id = ? AND camp_date BETWEEN ? AND ?', from, to),
    q("SELECT COUNT(*) n, COALESCE(SUM(benefit_amount),0) amt FROM m_scheme_cases WHERE office_id = ? AND status = 'benefit_received'"),
    q('SELECT COUNT(*) n FROM events WHERE office_id = ? AND starts_at BETWEEN ? AND ?', from, toEnd),
    q('SELECT COUNT(*) n FROM m_assembly WHERE office_id = ? AND item_date BETWEEN ? AND ?', from, to),
  ]);
  const one = (i: number) => r[i].results[0] as Record<string, number>;
  const office = await c.env.DB.prepare('SELECT name, leader_name, level, constituency, district, state, party FROM offices WHERE id = ?').bind(id).first();
  return c.json({
    office, from, to,
    issuesReceived: one(0).n, issuesSolved: one(1).n, byCategory: r[2].results,
    works: r[3].results, worksCompleted: one(4),
    visitors: one(5).n, camps: one(6), schemes: one(7), events: one(8).n, assemblyItems: one(9).n,
  });
});

// ---------- Ledger summary ----------
app.get('/o/:officeId/ledger-summary', async (c) => {
  needRes(c, 'ledger', 'read');
  const r = await c.env.DB.prepare(
    `SELECT book, mode, SUM(CASE WHEN direction='in' THEN amount ELSE 0 END) total_in, SUM(CASE WHEN direction='out' THEN amount ELSE 0 END) total_out
     FROM ledger_entries WHERE office_id = ? GROUP BY book, mode ORDER BY book, mode`,
  ).bind(c.get('office').id).all();
  return c.json({ items: r.results });
});

// ---------- Files (R2) ----------
// The 15 MB limit is on the stored bytes: phones make photos and PDFs smaller before uploading (src/lib/compress.ts).
// Files that pack well without loss (csv, txt, old .doc / .xls...) arrive gzip-packed with stored=gzip and their real type;
// they are kept packed and sent with "Content-Encoding: gzip", so the browser unpacks them and the person gets the original file.
const MAX_FILE = 15 * 1024 * 1024;
// Only these are ever shown inside the browser; everything else (html, svg, xml...) is always downloaded, so no file can run scripts.
const INLINE_OK = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf', 'text/plain']);
const cleanType = (t: unknown) => { const v = String(t ?? '').toLowerCase().split(';')[0].trim(); return /^[a-z0-9][\w.+-]*\/[\w.+-]+$/.test(v) ? v.slice(0, 100) : 'application/octet-stream'; };
app.post('/o/:officeId/files', async (c) => {
  // Refuse an oversized upload before reading it (the form around the file adds only a few bytes).
  if (Number(c.req.header('content-length') || 0) > MAX_FILE + 512 * 1024) throw bad('File is larger than 15 MB');
  const form = await c.req.formData();
  const file = form.get('file');
  if (!(file instanceof File)) throw bad('No file');
  if (file.size > MAX_FILE) throw bad('File is larger than 15 MB');
  if (!file.size) throw bad('The file is empty');
  if (!c.env.DOCS) throw new HttpError(503, 'File storage is not switched on yet. You can save the record without a file for now.');
  await checkStorage(c, file.size);
  const packed = form.get('stored') === 'gzip';
  let type = cleanType(file.type);
  if (packed) {
    const sig = new Uint8Array(await file.slice(0, 3).arrayBuffer());
    if (sig[0] !== 0x1f || sig[1] !== 0x8b || sig[2] !== 8) throw bad('The file could not be read. Please try again.');
    type = cleanType(form.get('mime'));
    // Photos and PDFs are never packed by the app (they open inside it): refuse them packed.
    if (INLINE_OK.has(type) && type !== 'text/plain') throw bad('The file could not be read. Please try again.');
  }
  const safe = (file.name || 'file').replace(/[^\w.\-() \u0900-\u097F]+/g, '_').slice(-120);
  const key = `${c.get('office').id}/${newId()}/${safe}`;
  await c.env.DOCS.put(key, file.stream(), { httpMetadata: { contentType: type, ...(packed ? { contentEncoding: 'gzip' } : {}) } });
  addStorage(c.get('office').id, file.size);
  return c.json({ file_key: key, file_name: safe, size: file.size, mime: type });
});

app.get('/o/:officeId/files/*', async (c) => {
  const key = decodeURIComponent(c.req.path.split('/files/')[1] || '');
  if (!key.startsWith(c.get('office').id + '/')) throw new HttpError(404, 'Not found');
  if (!c.env.DOCS) throw new HttpError(404, 'Not found');
  const obj = await c.env.DOCS.get(key);
  if (!obj) throw new HttpError(404, 'Not found');
  const type = cleanType(obj.httpMetadata?.contentType);
  const packed = /^gzip$/i.test(obj.httpMetadata?.contentEncoding ?? '');
  const inline = !!c.req.query('inline') && INLINE_OK.has(type);
  const fname = (key.split('/').pop() || 'file').replace(/"/g, '');
  const h = new Headers();
  h.set('Content-Type', type === 'text/plain' ? 'text/plain; charset=utf-8' : type);
  h.set('Content-Disposition', `${inline ? 'inline' : 'attachment'}; filename="${fname.replace(/[^\x20-\x7e]/g, '_')}"; filename*=UTF-8''${encodeURIComponent(fname)}`);
  h.set('X-Content-Type-Options', 'nosniff');
  h.set('Cache-Control', 'private, max-age=3600');
  if (obj.httpEtag) h.set('ETag', obj.httpEtag);
  if (!packed) return new Response(obj.body, { headers: h });
  // Packed: send the packed bytes as they are and let the browser unpack them ("manual" stops the runtime packing them again).
  if (/\bgzip\b/i.test(c.req.header('accept-encoding') ?? '')) {
    h.set('Content-Encoding', 'gzip');
    return new Response(obj.body, { headers: h, encodeBody: 'manual' });
  }
  return new Response(obj.body.pipeThrough(new DecompressionStream('gzip')), { headers: h });
});

// ---------- AI assistant ----------
app.post('/o/:officeId/ai', async (c) => {
  const b = await body(c);
  const task = String(b.task ?? '') as AiTask;
  if (!AI_TASKS.includes(task)) throw bad('Unknown task');
  const input = str(b.input, 12000);
  if (!input) throw bad('Please type what you need');
  const id = c.get('office').id;
  const used = await checkAiQuota(c);
  const office = await c.env.DB.prepare('SELECT name, leader_name, level, state, district, constituency, party FROM offices WHERE id = ?').bind(id).first<Record<string, string>>();
  const lang = ['en', 'mr', 'hi'].includes(String(b.lang)) ? String(b.lang) : 'mr';
  // A short conversation for follow-up questions in the assistant panel: last 8 turns, must start with the user.
  const history: Turn[] = (Array.isArray(b.history) ? b.history : []).slice(-8)
    .map((h: { role?: unknown; content?: unknown }) => ({ role: h?.role === 'assistant' ? 'assistant' as const : 'user' as const, content: String(h?.content ?? '').slice(0, 6000) }))
    .filter((h: Turn) => h.content);
  while (history.length && history[0].role !== 'user') history.shift();
  const meter = newMeter();
  const text = await runAi(c.env, task, input, lang, office ?? {}, history, meter);
  return c.json({ text, left: await logAiUse(c, task, used, meter) });
});

// "Report this answer": goes to the platform team (/admin, AI key and limits).
app.post('/o/:officeId/ai/report', async (c) => {
  const b = await body(c);
  const answer = str(b.answer, 8000);
  if (!answer) throw bad('Nothing to report');
  const reason = ['offensive', 'wrong', 'other'].includes(String(b.reason)) ? String(b.reason) : 'other';
  const u = c.get('user').id;
  const today = await c.env.DB.prepare("SELECT COUNT(*) n FROM ai_reports WHERE user_id = ? AND created_at > datetime('now', '-1 day')").bind(u).first<{ n: number }>();
  if ((today?.n ?? 0) >= 30) throw new HttpError(429, 'That is enough reports for today. Thank you.');
  await c.env.DB.prepare('INSERT INTO ai_reports (id, office_id, user_id, reason, note, answer) VALUES (?, ?, ?, ?, ?, ?)')
    .bind(newId(), c.get('office').id, u, reason, str(b.note, 500), answer).run();
  return c.json({ ok: true });
});

// AI reading of a photo, only when the free on-device reading was not good enough. Counts against the daily limit.
app.post('/o/:officeId/ai/ocr', async (c) => {
  const used = await checkAiQuota(c);
  const form = await c.req.formData();
  const file = form.get('image');
  if (!(file instanceof File)) throw bad('No image');
  if (file.size > 4 * 1024 * 1024) throw bad('Image is too large for AI reading (max 4 MB). Crop it first.');
  const meter = newMeter();
  const text = await runVisionOcr(c.env, new Uint8Array(await file.arrayBuffer()), file.type || 'image/jpeg', String(form.get('lang') || 'mr'), meter);
  return c.json({ text, left: await logAiUse(c, 'ocr', used, meter) });
});

// ---------- Tijori (private, encrypted in the browser) ----------
app.get('/tijori', async (c) => {
  const u = c.get('user').id;
  const vault = await c.env.DB.prepare('SELECT salt, check_iv, check_cipher FROM tijori_vaults WHERE user_id = ?').bind(u).first();
  const entries = vault ? (await c.env.DB.prepare('SELECT id, iv, cipher, created_at FROM tijori_entries WHERE user_id = ? ORDER BY created_at DESC').bind(u).all()).results : [];
  return c.json({ vault, entries });
});

app.post('/tijori/vault', async (c) => {
  await needTijori(c);
  const b = await body(c);
  const u = c.get('user').id;
  const exists = await c.env.DB.prepare('SELECT 1 FROM tijori_vaults WHERE user_id = ?').bind(u).first();
  if (exists) throw bad('Tijori already exists');
  const salt = str(b.salt, 100), iv = str(b.check_iv, 100), ci = str(b.check_cipher, 500);
  if (!salt || !iv || !ci) throw bad('Missing vault data');
  await c.env.DB.prepare('INSERT INTO tijori_vaults (user_id, salt, check_iv, check_cipher) VALUES (?, ?, ?, ?)').bind(u, salt, iv, ci).run();
  return c.json({ ok: true });
});

app.delete('/tijori/vault', async (c) => {
  // Reset: wipes the vault and every entry. Used when the PIN is forgotten.
  const u = c.get('user').id;
  await c.env.DB.batch([
    c.env.DB.prepare('DELETE FROM tijori_entries WHERE user_id = ?').bind(u),
    c.env.DB.prepare('DELETE FROM tijori_vaults WHERE user_id = ?').bind(u),
  ]);
  return c.json({ ok: true });
});

/** Tijori is the person's own: it opens when any of their offices' plans opens it (shared/features.ts). */
async function needTijori(c: C) {
  const r = await c.env.DB.prepare('SELECT office_id FROM office_members WHERE user_id = ? AND active = 1').bind(c.get('user').id).all<{ office_id: string }>();
  for (const { office_id } of r.results) if (!(await standing(c.env.DB, office_id)).locked.includes('tijori')) return;
  if (r.results.length) throw new HttpError(402, 'Tijori is in the Taluka / Zilla plan (₹799/month). Upgrade on the Plan and billing page. Everything saved so far stays safe.', 'feature_locked');
}
app.post('/tijori/entries', async (c) => {
  await needTijori(c);
  const b = await body(c);
  const iv = str(b.iv, 100), cipher = str(b.cipher, 20000);
  if (!iv || !cipher) throw bad('Missing data');
  const id = newId();
  await c.env.DB.prepare('INSERT INTO tijori_entries (id, user_id, iv, cipher) VALUES (?, ?, ?, ?)').bind(id, c.get('user').id, iv, cipher).run();
  return c.json({ id });
});

app.put('/tijori/entries/:id', async (c) => {
  const b = await body(c);
  const iv = str(b.iv, 100), cipher = str(b.cipher, 20000);
  if (!iv || !cipher) throw bad('Missing data');
  await c.env.DB.prepare('UPDATE tijori_entries SET iv = ?, cipher = ? WHERE id = ? AND user_id = ?').bind(iv, cipher, c.req.param('id'), c.get('user').id).run();
  return c.json({ ok: true });
});

app.delete('/tijori/entries/:id', async (c) => {
  await c.env.DB.prepare('DELETE FROM tijori_entries WHERE id = ? AND user_id = ?').bind(c.req.param('id'), c.get('user').id).run();
  return c.json({ ok: true });
});

// ---------- Generic office records ----------
function def(c: C) {
  // Own names only: 'constructor', 'toString' and the like are unknown record types too.
  const name = c.req.param('resource') ?? '';
  const d = Object.hasOwn(RESOURCES, name) ? RESOURCES[name] : undefined;
  if (!d) throw new HttpError(404, 'Unknown record type');
  return d;
}

const LONG_FIELDS = new Set(['body', 'description', 'notes', 'ocr_text', 'data', 'outcome', 'purpose', 'information_sought', 'reply_summary', 'summary', 'key_points', 'first_appeal_result', 'note', 'question', 'answer']);

function clean(d: (typeof RESOURCES)[string], b: Record<string, unknown>) {
  const out: Record<string, unknown> = {};
  for (const f of d.fields) {
    if (!(f in b)) continue;
    let v = b[f];
    if (typeof v === 'boolean') v = v ? 1 : 0;
    if (typeof v === 'string') v = v.trim().slice(0, LONG_FIELDS.has(f) ? 50000 : 1000) || null;
    if (v !== null && typeof v === 'object') v = JSON.stringify(v);
    out[f] = v;
  }
  return out;
}

app.get('/o/:officeId/r/:resource', async (c) => {
  const d = def(c);
  needRes(c, c.req.param('resource'), 'read');
  const where = ['office_id = ?'];
  const params: unknown[] = [c.get('office').id];
  const q = c.req.query('q')?.trim();
  if (q && d.search) {
    where.push('(' + d.search.map((f) => `${f} LIKE ?`).join(' OR ') + ')');
    for (const _ of d.search) params.push(`%${q}%`);
  }
  for (const f of d.filters ?? []) {
    const v = c.req.query(f);
    if (v === undefined || v === '') continue;
    if (v === '__none') { where.push(`(${f} IS NULL OR ${f} = '')`); continue; }
    where.push(`${f} = ?`); params.push(v);
  }
  const from = c.req.query('from'), to = c.req.query('to');
  if (d.dateCol && from) { where.push(`${d.dateCol} >= ?`); params.push(from); }
  if (d.dateCol && to) { where.push(`${d.dateCol} <= ?`); params.push(to.length === 10 ? to + ' 23:59:59' : to); }
  if (d.table === 'issues' && c.req.query('open') === '1') where.push("status IN ('new','in_progress','with_department')");
  if (d.table === 'issues' && c.req.query('overdue') === '1') { where.push("status IN ('new','in_progress','with_department') AND due_date IS NOT NULL AND due_date < ?"); params.push(istToday()); }
  if (d.table === 'works' && c.req.query('open') === '1') where.push("status NOT IN ('completed','handed_over','done','cancelled')");
  if (d.table === 'works' && c.req.query('closed') === '1') where.push("status IN ('completed','handed_over','done')");
  if (d.table === 'works' && c.req.query('due') === '1') { where.push("status NOT IN ('completed','handed_over','done','cancelled') AND next_followup IS NOT NULL AND next_followup <= ?"); params.push(istToday()); }
  if (d.table === 'works') worksListFilter(c, where, params); // work feature: stages=a,b, side, noreply, inq
  if (d.table === 'letters') lettersListFilter(c, where, params); // work feature: noreply=1
  if (d.table === 'rti_applications' && c.req.query('open') === '1') where.push("status NOT IN ('closed')");
  if (d.table === 'tasks' && c.req.query('linked') === '1') where.push("link_resource IS NOT NULL AND link_resource <> ''");
  const limit = Math.min(Math.max(Number(c.req.query('limit') || 100), 1), 2000);
  const offset = Math.max(Number(c.req.query('offset') || 0), 0);
  const [rows, count] = await c.env.DB.batch([
    c.env.DB.prepare(`SELECT * FROM ${d.table} WHERE ${where.join(' AND ')} ORDER BY ${d.order} LIMIT ${limit} OFFSET ${offset}`).bind(...params),
    c.env.DB.prepare(`SELECT COUNT(*) n FROM ${d.table} WHERE ${where.join(' AND ')}`).bind(...params),
  ]);
  if (d.table === 'works') await worksListRows(c, rows.results as Record<string, unknown>[]); // work feature: noreply_since, open_inquiries
  return c.json({ items: rows.results, total: (count.results[0] as { n: number })?.n ?? 0 });
});

app.get('/o/:officeId/r/:resource/:id', async (c) => {
  const d = def(c);
  needRes(c, c.req.param('resource'), 'read');
  const row = await c.env.DB.prepare(`SELECT * FROM ${d.table} WHERE id = ? AND office_id = ?`).bind(c.req.param('id'), c.get('office').id).first();
  if (!row) throw new HttpError(404, 'Not found');
  return c.json({ item: row });
});

const CLOSED = ['resolved', 'closed'];

app.post('/o/:officeId/r/:resource', async (c) => {
  const d = def(c);
  needRes(c, c.req.param('resource'), 'write');
  const raw = await body(c);
  const data = clean(d, raw);
  for (const r of d.required) if (data[r] === undefined || data[r] === null || data[r] === '') throw bad(`${r.replace(/_/g, ' ')} is required`);
  checkMobile(d, data, true); // profiles feature: resources that declare a mobile number need a valid one
  await checkOptions(c.req.param('resource') ?? '', data); // a select field takes only its listed values
  if (d.table === 'ledger_entries') {
    if (!['in', 'out'].includes(String(data.direction)) || !['cash', 'bank'].includes(String(data.mode))) throw bad('Invalid entry');
    if (!(Number(data.amount) >= 0)) throw bad('Amount must be a positive number');
  }
  const id = newId();
  const officeId = c.get('office').id;
  if (d.table === 'issues') {
    const n = await c.env.DB.prepare("SELECT COALESCE(MAX(CAST(substr(ref_no, 5) AS INTEGER)), 0) n FROM issues WHERE office_id = ?").bind(officeId).first<{ n: number }>();
    data.ref_no = 'ISS-' + String((n?.n ?? 0) + 1).padStart(5, '0');
    if (CLOSED.includes(String(data.status))) data.resolved_at = new Date().toISOString();
  }
  if (d.table === 'visitors') {
    const day = String(data.visit_date || istToday());
    data.visit_date = day;
    data.token_no = await nextNumber(c.env.DB, officeId, 'darbar_token', day);
    data.visit_status = data.visit_status || 'waiting';
  }
  if (d.table === 'works') {
    data.kind = data.kind || 'work';
    data.status = data.status || (data.kind === 'work' ? 'proposal' : 'raised');
    worksAddHook(data); // work feature: the stage must fit the kind (checked before a project number is taken)
    data.ref_no = 'PRJ-' + String(await nextNumber(c.env.DB, officeId, 'project', 'all')).padStart(4, '0');
    data.stage_changed_at = new Date().toISOString().replace('T', ' ').slice(0, 19);
  }
  if (d.table === 'rti_applications') {
    data.ref_no = 'RTI-' + String(await nextNumber(c.env.DB, officeId, 'rti', 'all')).padStart(4, '0');
  }
  if (d.table === 'project_inquiries') await inquiryAddHook(c, data); // work feature: project, links and dates of this office
  if (d.table === 'letters') await letterFollowHook(c, data, null); // work feature: follow-up letter rules, chain_id
  if (d.table === 'documents' && ['inward', 'outward'].includes(String(data.direction ?? 'inward'))) {
    data.direction = data.direction ?? 'inward';
    data.reg_no = await issueNumber(c, data.direction as 'inward' | 'outward', String(data.doc_date || istToday()));
  }
  if (d.table === 'ledger_entries' && !data.voucher_no) {
    const fy = financialYear(String(data.entry_date || istToday()));
    data.voucher_no = `${data.direction === 'in' ? 'R' : 'P'}/${fy}/${await nextNumber(c.env.DB, officeId, 'voucher_' + data.direction, fy)}`;
  }
  if (d.table === 'citizens') {
    // The same person is not added twice (worker/citizens.ts): a repeat tap or a known person gets the saved entry back.
    const found = await insertCitizen(c, id, data, raw.allow_duplicate === true);
    if (found) return c.json({ error: 'This person is already in your citizens.', code: 'citizen_exists', existing: found }, 409);
  } else {
    const cols = ['id', 'office_id', 'created_by', ...Object.keys(data)];
    const vals = [id, officeId, c.get('user').id, ...Object.values(data)];
    await c.env.DB.prepare(`INSERT INTO ${d.table} (${cols.join(',')}) VALUES (${cols.map(() => '?').join(',')})`).bind(...vals).run();
  }
  if (d.table === 'issue_updates' && data.status) {
    await c.env.DB.prepare(`UPDATE issues SET status = ?, updated_at = datetime('now'), resolved_at = CASE WHEN ? IN ('resolved','closed') THEN COALESCE(resolved_at, datetime('now')) ELSE NULL END WHERE id = ? AND office_id = ?`)
      .bind(data.status, data.status, data.issue_id, officeId).run();
  }
  await logActivity(c, 'create', c.req.param('resource') ?? d.table, id, d.titleCol ? String(data[d.titleCol] ?? '') : null);
  return c.json({ id, ref_no: data.ref_no, token_no: data.token_no, voucher_no: data.voucher_no, reg_no: data.reg_no });
});

app.patch('/o/:officeId/r/:resource/:id', async (c) => {
  const d = def(c);
  needRes(c, c.req.param('resource'), 'write');
  const data = clean(d, await body(c));
  checkMobile(d, data, false); // profiles feature
  await checkOptions(c.req.param('resource') ?? '', data, () => c.env.DB.prepare(`SELECT * FROM ${d.table} WHERE id = ? AND office_id = ?`).bind(c.req.param('id'), c.get('office').id).first());
  if (d.table === 'issues' && data.status !== undefined) {
    data.resolved_at = CLOSED.includes(String(data.status)) ? new Date().toISOString() : null;
  }
  if (d.table === 'letters') {
    // A numbered (final) letter keeps its number; corrections are allowed, but the earlier text is kept as a revision.
    delete data.document_id;
    const cur = await c.env.DB.prepare('SELECT * FROM letters WHERE id = ? AND office_id = ?').bind(c.req.param('id'), c.get('office').id).first<Record<string, string | null>>();
    if (!cur) throw new HttpError(404, 'Not found');
    if (cur.status === 'cancelled') throw bad('This letter is cancelled and cannot be changed. Make a copy instead.');
    if (data.status === 'cancelled') throw bad('Use Cancel letter to cancel it with a reason.');
    await letterFollowHook(c, data, cur.id); // work feature: follow-up letter rules, checked before anything is written
    const textChanged = ['subject', 'body', 'addressed_to', 'data', 'letter_date'].some((k) => data[k] !== undefined && String(data[k] ?? '') !== String(cur[k] ?? ''));
    // One saved version per editing session (autosave sends many small changes).
    const recent = cur.ref_no && textChanged ? await c.env.DB.prepare('SELECT 1 FROM letter_revisions WHERE office_id = ? AND letter_id = ? AND edited_by = ? AND created_at > ?')
      .bind(c.get('office').id, cur.id, c.get('user').id, new Date(Date.now() - 20 * 60e3).toISOString().replace('T', ' ').slice(0, 19)).first() : null;
    if (cur.ref_no && textChanged && !recent) {
      await c.env.DB.prepare('INSERT INTO letter_revisions (id, office_id, letter_id, subject, body, addressed_to, data, ref_no, status, edited_by) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)')
        .bind(newId(), c.get('office').id, cur.id, cur.subject, cur.body, cur.addressed_to, cur.data, cur.ref_no, cur.status, c.get('user').id).run();
    }
  }
  if (d.table === 'documents') {
    delete data.reg_no;
    const cur = await c.env.DB.prepare('SELECT status FROM documents WHERE id = ? AND office_id = ?').bind(c.req.param('id'), c.get('office').id).first<{ status: string }>();
    if (cur?.status === 'cancelled') throw bad('This register entry is cancelled and cannot be changed.');
    if (data.status === 'cancelled') {
      needDo(c, 'papers.cancel');
      if (!data.cancel_reason) throw bad('Please give the reason for cancelling');
    } else delete data.cancel_reason;
  }
  if (d.table === 'works') await worksEditHook(c, data); // work feature: stage checked against the kind; a new stage restarts its day count
  if (d.table === 'project_updates' && data.project_id) delete data.project_id;
  if (d.table === 'project_inquiries') await inquiryEditHook(c, data); // work feature: project fixed, links and dates of this office
  const keys = Object.keys(data);
  if (!keys.length) return c.json({ ok: true });
  const r = await c.env.DB.prepare(`UPDATE ${d.table} SET ${keys.map((k) => `${k} = ?`).join(', ')}, updated_at = datetime('now') WHERE id = ? AND office_id = ?`)
    .bind(...Object.values(data), c.req.param('id'), c.get('office').id).run();
  if (!r.meta.changes) throw new HttpError(404, 'Not found');
  if (d.table === 'letters') await letterChainAfterStatus(c, c.req.param('id') ?? '', data.status); // work feature: sent / replied across the chain
  await logActivity(c, 'update', c.req.param('resource') ?? d.table, c.req.param('id') ?? null, d.titleCol && data[d.titleCol] ? String(data[d.titleCol]) : null);
  return c.json({ ok: true });
});

app.delete('/o/:officeId/r/:resource/:id', async (c) => {
  const d = def(c);
  if (d.table === 'letters') throw new HttpError(403, 'Letters cannot be deleted, so the record stays complete. Cancel the letter with a reason instead.');
  if (d.table === 'documents') throw new HttpError(403, 'Register entries cannot be deleted. Mark the entry as cancelled instead.');
  needRes(c, c.req.param('resource'), 'remove');
  const id = c.req.param('id'), officeId = c.get('office').id;
  const row = await c.env.DB.prepare(`SELECT * FROM ${d.table} WHERE id = ? AND office_id = ?`).bind(id, officeId).first<Record<string, unknown>>();
  if (!row) throw new HttpError(404, 'Not found');
  const files: string[] = [];
  if (typeof row.file_key === 'string' && row.file_key.startsWith(officeId + '/')) files.push(row.file_key);
  if (typeof row.photo_key === 'string' && row.photo_key.startsWith(officeId + '/')) files.push(row.photo_key); // profiles feature: a karyakarta's photo goes with the entry
  const att = await c.env.DB.prepare('SELECT file_key FROM attachments WHERE office_id = ? AND resource = ? AND record_id = ?').bind(officeId, c.req.param('resource'), id).all<{ file_key: string }>();
  files.push(...att.results.map((a) => a.file_key).filter((k) => k.startsWith(officeId + '/')));
  if (c.env.DOCS && files.length) await c.env.DOCS.delete(files);
  const tidy: D1PreparedStatement[] = [];
  if (d.table === 'works') {
    tidy.push(
      c.env.DB.prepare('DELETE FROM project_updates WHERE office_id = ? AND project_id = ?').bind(officeId, id),
      c.env.DB.prepare("DELETE FROM tasks WHERE office_id = ? AND link_resource = 'works' AND link_id = ?").bind(officeId, id),
      c.env.DB.prepare('UPDATE documents SET project_id = NULL WHERE office_id = ? AND project_id = ?').bind(officeId, id),
      c.env.DB.prepare('UPDATE letters SET project_id = NULL WHERE office_id = ? AND project_id = ?').bind(officeId, id),
      c.env.DB.prepare('UPDATE rti_applications SET project_id = NULL WHERE office_id = ? AND project_id = ?').bind(officeId, id),
      c.env.DB.prepare('DELETE FROM project_inquiries WHERE office_id = ? AND project_id = ?').bind(officeId, id), // work feature
    );
  }
  if (d.table === 'grs') tidy.push(c.env.DB.prepare('DELETE FROM gr_links WHERE office_id = ? AND gr_id = ?').bind(officeId, id));
  if (['works', 'rti_applications', 'issues'].includes(d.table)) tidy.push(c.env.DB.prepare('DELETE FROM gr_links WHERE office_id = ? AND resource = ? AND record_id = ?').bind(officeId, c.req.param('resource'), id));
  if (d.table === 'funds') tidy.push(c.env.DB.prepare('UPDATE works SET fund_id = NULL WHERE office_id = ? AND fund_id = ?').bind(officeId, id));
  await c.env.DB.batch([
    c.env.DB.prepare(`DELETE FROM ${d.table} WHERE id = ? AND office_id = ?`).bind(id, officeId),
    c.env.DB.prepare('DELETE FROM attachments WHERE office_id = ? AND resource = ? AND record_id = ?').bind(officeId, c.req.param('resource'), id),
    ...tidy,
  ]);
  await logActivity(c, 'delete', c.req.param('resource') ?? d.table, id, d.titleCol ? String(row[d.titleCol] ?? '') : null);
  return c.json({ ok: true });
});

function financialYear(date: string) {
  const y = Number(date.slice(0, 4)), m = Number(date.slice(5, 7));
  const start = m >= 4 ? y : y - 1;
  return `${start}-${String((start + 1) % 100).padStart(2, '0')}`;
}

registerAdmin(app);
// After registerAdmin: its admin-only check must come before the billing admin routes.
registerBilling(app);
registerExtra(app);
registerProjects(app);
registerFinder(app);
registerLibrary(app);
registerVoice(app);
registerTeam(app, { currentUser, startSession, clientIp });
registerAccount(app, (c) => deleteCookie(c, COOKIE, { path: '/' }));
registerAreas(app);
registerCitizens(app);

app.notFound((c) => c.json({ error: 'Not found' }, 404));

export default app;
