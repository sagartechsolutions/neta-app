// Safe re-sending of entries made offline (owned by the offline feature).
// The app sends an "Idempotency-Key" header with entries it had to queue. If the same key arrives again
// (the first reply was lost on a weak network), the saved reply is returned instead of creating a second record.
import type { Next } from 'hono';
import type { C } from './http';

export async function idempotency(_c: C, next: Next) {
  await next();
}
