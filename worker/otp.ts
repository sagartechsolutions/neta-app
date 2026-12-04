// One-time codes sent by SMS: mobile verification at sign-up, and a second check before profile changes.
// The SMS goes through Message Central VerifyNow (works in India without the office's own DLT registration).
// Until its keys are set, the app falls back to asking for the account password instead of a code.
import type { Env } from './lib';
import { newId, sha256 } from './lib';
import { HttpError, bad, sqlNow } from './http';

const MC = 'https://cpaas.messagecentral.com';
const TTL_MIN = 10;
const MAX_ATTEMPTS = 5;

export type OtpPurpose = 'signup' | 'phone' | 'stepup';

export const phone10 = (v: unknown) => String(v ?? '').replace(/\D/g, '').slice(-10);
export const validMobile = (p: string) => /^[6-9]\d{9}$/.test(p);

/** Is SMS sending set up? Test mode only ever works on a local dev server. */
export function smsMode(env: Env, url: string): 'sms' | 'test' | null {
  if (env.MC_CUSTOMER_ID && (env.MC_AUTH_TOKEN || env.MC_PASSWORD)) return 'sms';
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
export async function sendOtp(env: Env, url: string, opts: { phone: string; purpose: OtpPurpose; userId?: string | null; ip?: string }): Promise<{ otp_id: string; test_code?: string }> {
  const mode = smsMode(env, url);
  if (!mode) throw new HttpError(503, 'SMS codes are not set up yet.');
  const phone = phone10(opts.phone);
  if (!validMobile(phone)) throw bad('Enter a valid 10-digit mobile number');
  const ipHash = opts.ip ? await sha256('otp:' + opts.ip) : null;
  const hourAgo = new Date(Date.now() - 3600e3).toISOString().replace('T', ' ').slice(0, 19);
  const [byPhone, byIp, last] = await env.DB.batch([
    env.DB.prepare('SELECT COUNT(*) n FROM otp_codes WHERE phone = ? AND created_at > ?').bind(phone, hourAgo),
    env.DB.prepare('SELECT COUNT(*) n FROM otp_codes WHERE ip_hash = ? AND created_at > ?').bind(ipHash ?? '-', hourAgo),
    env.DB.prepare('SELECT created_at FROM otp_codes WHERE phone = ? ORDER BY created_at DESC LIMIT 1').bind(phone),
  ]);
  if (((byPhone.results[0] as { n: number }).n ?? 0) >= 5) throw new HttpError(429, 'Too many codes for this number. Please try after an hour.');
  if (ipHash && ((byIp.results[0] as { n: number }).n ?? 0) >= 15) throw new HttpError(429, 'Too many codes from this device. Please try after an hour.');
  const prev = (last.results[0] as { created_at?: string } | undefined)?.created_at;
  if (prev && Date.now() - Date.parse(prev.replace(' ', 'T') + 'Z') < 45e3) throw new HttpError(429, 'Please wait 45 seconds before asking for a new code.');

  const id = newId();
  const expires = new Date(Date.now() + TTL_MIN * 60e3).toISOString().replace('T', ' ').slice(0, 19);
  let codeHash: string | null = null, ref: string | null = null, test: string | undefined;
  if (mode === 'test') {
    test = String(crypto.getRandomValues(new Uint32Array(1))[0] % 1_000_000).padStart(6, '0');
    codeHash = await sha256(id + ':' + test);
  } else {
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
  return { otp_id: id, ...(test ? { test_code: test } : {}) };
}

/** Check a code. Marks it used, so each code works once. Throws a clear error when wrong or expired. */
export async function checkOtp(env: Env, opts: { otpId: unknown; code: unknown; phone?: string; purpose: OtpPurpose; userId?: string | null }): Promise<string> {
  const id = String(opts.otpId ?? '');
  const code = String(opts.code ?? '').replace(/\D/g, '');
  if (!id || code.length < 4) throw bad('Enter the code sent by SMS');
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
