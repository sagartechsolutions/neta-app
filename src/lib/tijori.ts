// End-to-end encryption for the Tijori. The key is derived from the PIN in the browser
// and never leaves this device; the server stores only ciphertext.
const enc = new TextEncoder();
const dec = new TextDecoder();
const CHECK = 'tijori-ok-v1';
const ITERATIONS = 310000;

const b64 = (a: ArrayBuffer | Uint8Array) => {
  const u = a instanceof Uint8Array ? a : new Uint8Array(a);
  let s = '';
  for (const x of u) s += String.fromCharCode(x);
  return btoa(s);
};
const unb64 = (s: string) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

export async function deriveKey(pin: string, saltB64: string): Promise<CryptoKey> {
  const base = await crypto.subtle.importKey('raw', enc.encode(pin), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: unb64(saltB64), iterations: ITERATIONS },
    base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt'],
  );
}

export async function encrypt(key: CryptoKey, data: unknown) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const c = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(JSON.stringify(data)));
  return { iv: b64(iv), cipher: b64(c) };
}

export async function decrypt<T>(key: CryptoKey, iv: string, cipher: string): Promise<T> {
  const p = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, key, unb64(cipher));
  return JSON.parse(dec.decode(p)) as T;
}

export async function createVault(pin: string) {
  const salt = b64(crypto.getRandomValues(new Uint8Array(16)));
  const key = await deriveKey(pin, salt);
  const check = await encrypt(key, CHECK);
  return { key, vault: { salt, check_iv: check.iv, check_cipher: check.cipher } };
}

export async function unlock(pin: string, v: { salt: string; check_iv: string; check_cipher: string }) {
  const key = await deriveKey(pin, v.salt);
  try {
    const val = await decrypt<string>(key, v.check_iv, v.check_cipher);
    return val === CHECK ? key : null;
  } catch {
    return null;
  }
}
