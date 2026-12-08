// One-time codes: mobile verification at sign-up and when joining from an office invitation, and a second check before profile changes.
// WhatsApp first (Meta's WhatsApp Cloud API, an approved "authentication" template, cheapest per code),
// SMS as the backup (Message Central VerifyNow, works in India without our own DLT registration).
// With neither set up, the app falls back to asking for the account password instead of a code.
import type { Env } from './lib';
import { newId, sha256 } from './lib';
import { HttpError, bad, sqlNow } from './http';

const MC = 'https://cpaas.messagecentral.com';
const TTL_MIN = 10;
const MAX_ATTEMPTS = 5;

/** invite: confirms the invited mobile while making an account from an office invitation link (worker/team.ts). */
export type OtpPurpose = 'signup' | 'phone' | 'stepup' | 'invite';
export type OtpChannel = 'whatsapp' | 'sms';

const waReady = (env: Env) => !!(env.WA_TOKEN && env.WA_PHONE_ID && env.WA_TEMPLATE);
/** Languages the WhatsApp template is approved in, as Meta codes (WA_TEMPLATE_LANGS="mr,en"; the older WA_TEMPLATE_LANG still works). */
const waLangs = (env: Env) => (env.WA_TEMPLATE_LANGS || env.WA_TEMPLATE_LANG || 'en').split(',').map((s) => s.trim()).filter(Boolean);
/** The language for a code: the person's app language when the template has it, otherwise English, otherwise the first one listed. */
export function waLangFor(env: Env, lang: unknown): string {
  const list = waLangs(env);
  const want = String(lang ?? '').toLowerCase();
  return list.find((l) => l.toLowerCase().split('_')[0] === want) ?? list.find((l) => l.startsWith('en')) ?? list[0];
}
const mcReady = (env: Env) => !!(env.MC_CUSTOMER_ID && (env.MC_AUTH_TOKEN || env.MC_PASSWORD));
/** Which ways a code can be sent right now. */
export function otpChannels(env: Env, url: string): { whatsapp: boolean; sms: boolean } {
  if (smsMode(env, url) === 'test') return { whatsapp: true, sms: true };
  return { whatsapp: waReady(env), sms: mcReady(env) };
}

export const phone10 = (v: unknown) => String(v ?? '').replace(/\D/g, '').slice(-10);
export const validMobile = (p: string) => /^[6-9]\d{9}$/.test(p);

/** Can codes be sent at all (by WhatsApp or SMS)? Test mode only ever works on a local dev server. */
export function smsMode(env: Env, url: string): 'sms' | 'test' | null {
  if (waReady(env) || mcReady(env)) return 'sms';
  const host = new URL(url).hostname;
  if (env.OTP_TEST_MODE === '1' && (host === '127.0.0.1' || host === 'localhost')) return 'test';
  return null;
}

// The token made in the Message Central console (API Credentials > Generate Auth Token) is used as it is.
// With the account password instead, a token is fetched and kept for 50 minutes.
let mcToken: { v: string; exp: number } | null = null;
async function mcAuth(env: Env, fresh = false): Promise<string> {
  if (env.MC_AUTH_TOKEN && !fresh) return env.MC_AUTH_TOKEN.trim();
  if (!env.MC_PASSWORD) throw new HttpError(502, 'Could not send the SMS right now. Please try again in a minute.');
  if (mcToken && mcToken.exp > Date.now() && !fresh) return mcToken.v;
  const key = btoa(env.MC_PASSWORD);
  const r = await fetch(`${MC}/auth/v1/authentication/token?customerId=${encodeURIComponent(env.MC_CUSTOMER_ID!)}&key=${encodeURIComponent(key)}&scope=NEW&country=91`, { headers: { accept: '*/*' } });
  const j = (await r.json().catch(() => ({}))) as { token?: string; authToken?: string; data?: { authToken?: string; token?: string } };
  const t = j.token || j.authToken || j.data?.authToken || j.data?.token;
  if (!r.ok || !t) { console.error('SMS auth failed', r.status, JSON.stringify(j).slice(0, 300)); throw new HttpError(502, 'Could not send the SMS right now. Please try again in a minute.'); }
  mcToken = { v: t, exp: Date.now() + 50 * 60e3 };
  return t;
}

/** Send a code to a 10-digit Indian mobile. Returns the code id, and the code itself only in local test mode. */
export async function sendOtp(env: Env, url: string, opts: { phone: string; purpose: OtpPurpose; userId?: string | null; ip?: string; channel?: unknown; lang?: unknown }): Promise<{ otp_id: string; channel: OtpChannel; sms_backup: boolean; test_code?: string }> {
  const mode = smsMode(env, url);
  if (!mode) throw new HttpError(503, 'SMS codes are not set up yet.');
  const phone = phone10(opts.phone);
  if (!validMobile(phone)) throw bad('Enter a valid 10-digit mobile number');
  const ipHash = opts.ip ? await sha256('otp:' + opts.ip) : null;
  const hourAgo = new Date(Date.now() - 3600e3).toISOString().replace('T', ' ').slice(0, 19);
  const [byPhone, byIp, last] = await env.DB.batch([
    env.DB.prepare('SELECT COUNT(*) n FROM otp_codes WHERE phone = ? AND created_at > ?').bind(phone, hourAgo),
    env.DB.prepare('SELECT COUNT(*) n FROM otp_codes WHERE ip_hash = ? AND created_at > ?').bind(ipHash ?? '-', hourAgo),
    env.DB.prepare('SELECT created_at, provider_ref FROM otp_codes WHERE phone = ? ORDER BY created_at DESC LIMIT 1').bind(phone),
  ]);
  if (((byPhone.results[0] as { n: number }).n ?? 0) >= 5) throw new HttpError(429, 'Too many codes for this number. Please try after an hour.');
  if (ipHash && ((byIp.results[0] as { n: number }).n ?? 0) >= 15) throw new HttpError(429, 'Too many codes from this device. Please try after an hour.');
  const ch = otpChannels(env, url);
  const wantSms = opts.channel === 'sms';
  let channel: OtpChannel = (wantSms && ch.sms) || !ch.whatsapp ? 'sms' : 'whatsapp';
  const prevRow = last.results[0] as { created_at?: string; provider_ref?: string | null } | undefined;
  // Switching from WhatsApp to SMS ("didn't get it?") is allowed sooner than asking again on the same channel.
  const gap = prevRow?.provider_ref?.startsWith('wa:') && channel === 'sms' ? 15 : 45;
  if (prevRow?.created_at && Date.now() - Date.parse(prevRow.created_at.replace(' ', 'T') + 'Z') < gap * 1e3) throw new HttpError(429, `Please wait ${gap} seconds before asking for a new code.`);

  const id = newId();
  const expires = new Date(Date.now() + TTL_MIN * 60e3).toISOString().replace('T', ' ').slice(0, 19);
  let codeHash: string | null = null, ref: string | null = null, test: string | undefined;
  const newCode = () => String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0');
  if (mode === 'test') {
    test = newCode();
    codeHash = await sha256(id + ':' + test);
    ref = channel === 'whatsapp' ? 'wa:test' : null;
  } else if (channel === 'whatsapp') {
    const code = newCode();
    const msgId = await sendWhatsAppCode(env, phone, code, waLangFor(env, opts.lang));
    if (msgId) { codeHash = await sha256(id + ':' + code); ref = 'wa:' + msgId; }
    else if (ch.sms) channel = 'sms'; // WhatsApp refused it: send an SMS instead
    else throw new HttpError(502, 'Could not send the code on WhatsApp right now. Please try again in a minute.');
  }
  if (mode !== 'test' && channel === 'sms') {
    const send = async (fresh: boolean) => fetch(`${MC}/verification/v3/send?countryCode=91&customerId=${encodeURIComponent(env.MC_CUSTOMER_ID!.trim())}&flowType=SMS&mobileNumber=${phone}&otpLength=6`, {
      method: 'POST', headers: { authToken: await mcAuth(env, fresh) },
    });
    let r = await send(false);
    if (r.status === 401 && env.MC_PASSWORD) { mcToken = null; r = await send(true); }
    const j = (await r.json().catch(() => ({}))) as { responseCode?: number; message?: string; data?: { verificationId?: string | number } };
    if (!r.ok || !j.data?.verificationId) {
      console.error('SMS send failed', r.status, JSON.stringify(j).slice(0, 300));
      if (r.status === 401) mcToken = null;
      throw new HttpError(502, 'Could not send the SMS right now. Please try again in a minute.');
    }
    ref = String(j.data.verificationId);
  }
  await env.DB.prepare('INSERT INTO otp_codes (id, user_id, phone, purpose, code_hash, provider_ref, ip_hash, expires_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)')
    .bind(id, opts.userId ?? null, phone, opts.purpose, codeHash, ref, ipHash, expires).run();
  return { otp_id: id, channel, sms_backup: channel === 'whatsapp' && ch.sms, ...(test ? { test_code: test } : {}) };
}

/** Send the code as WhatsApp "authentication" template (copy-code button). Returns the message id, or null if WhatsApp refused it. */
async function sendWhatsAppCode(env: Env, phone: string, code: string, lang: string): Promise<string | null> {
  const v = env.WA_API_VERSION || 'v27.0';
  // If Meta says the template has no such language (error 132001), try once more in the fallback language.
  const fallback = waLangFor(env, 'en');
  for (const language of lang === fallback ? [lang] : [lang, fallback]) {
    try {
    const r = await fetch(`https://graph.facebook.com/${v}/${env.WA_PHONE_ID}/messages`, {
      method: 'POST',
      headers: { authorization: `Bearer ${env.WA_TOKEN!.trim()}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        messaging_product: 'whatsapp', recipient_type: 'individual', to: '91' + phone, type: 'template',
        template: {
          name: env.WA_TEMPLATE, language: { code: language },
          components: [
            { type: 'body', parameters: [{ type: 'text', text: code }] },
            { type: 'button', sub_type: 'url', index: '0', parameters: [{ type: 'text', text: code }] },
          ],
        },
      }),
    });
    const j = (await r.json().catch(() => ({}))) as { messages?: { id?: string }[]; error?: { code?: number; message?: string } };
    if (r.ok && j.messages?.[0]?.id) return j.messages[0].id;
    console.error('WhatsApp code failed', language, r.status, JSON.stringify(j).slice(0, 300));
    if (j.error?.code !== 132001) return null;
    } catch (e) { console.error('WhatsApp code failed', String(e)); return null; }
  }
  return null;
}

/** Check a code. Marks it used, so each code works once. Throws a clear error when wrong or expired. */
export async function checkOtp(env: Env, opts: { otpId: unknown; code: unknown; phone?: string; purpose: OtpPurpose; userId?: string | null }): Promise<string> {
  const id = String(opts.otpId ?? '');
  const code = String(opts.code ?? '').replace(/\D/g, '');
  if (!id || code.length < 4) throw bad('Enter the code you received');
  const row = await env.DB.prepare('SELECT * FROM otp_codes WHERE id = ?').bind(id).first<{ id: string; user_id: string | null; phone: string; purpose: string; code_hash: string | null; provider_ref: string | null; attempts: number; used_at: string | null; expires_at: string }>();
  if (!row || row.purpose !== opts.purpose || (opts.userId !== undefined && row.user_id !== (opts.userId ?? null)) || (opts.phone && row.phone !== phone10(opts.phone))) throw bad('This code is not valid. Please ask for a new one.');
  if (row.used_at) throw bad('This code was already used. Please ask for a new one.');
  if (row.expires_at < sqlNow()) throw bad('This code has expired. Please ask for a new one.');
  if (row.attempts >= MAX_ATTEMPTS) throw bad('Too many wrong tries. Please ask for a new code.');
  await env.DB.prepare('UPDATE otp_codes SET attempts = attempts + 1 WHERE id = ?').bind(id).run();
  let ok = false;
  if (row.code_hash) ok = (await sha256(id + ':' + code)) === row.code_hash;
  else if (row.provider_ref && env.MC_CUSTOMER_ID) {
    const check = async (fresh: boolean) => fetch(`${MC}/verification/v3/validateOtp?countryCode=91&mobileNumber=${row.phone}&verificationId=${encodeURIComponent(row.provider_ref!)}&customerId=${encodeURIComponent(env.MC_CUSTOMER_ID!.trim())}&code=${code}`, { headers: { authToken: await mcAuth(env, fresh) } });
    let r = await check(false);
    if (r.status === 401 && env.MC_PASSWORD) { mcToken = null; r = await check(true); }
    const j = (await r.json().catch(() => ({}))) as { responseCode?: number; data?: { verificationStatus?: string; responseCode?: string | number } };
    if (!r.ok && r.status !== 400) console.error('SMS check failed', r.status, JSON.stringify(j).slice(0, 300));
    ok = j.data?.verificationStatus === 'VERIFICATION_COMPLETED';
  }
  if (!ok) throw bad(`Wrong code. ${Math.max(0, MAX_ATTEMPTS - row.attempts - 1)} tries left.`);
  await env.DB.prepare("UPDATE otp_codes SET used_at = datetime('now'), verified_at = datetime('now') WHERE id = ?").bind(id).run();
  return row.phone;
}
