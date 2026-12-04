// The ready library kept by the platform (owned by the library feature): extra GRs, schemes and notes that the
// platform admin adds between app releases, so offices see new ones without waiting for an update.
import type { Hono } from 'hono';
import type { Env } from './lib';
import type { Vars } from './http';

export function registerLibrary(_app: Hono<{ Bindings: Env; Variables: Vars }>) {
  // GET /library, and /admin/library for the platform admin
}
