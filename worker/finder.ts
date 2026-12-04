// Scheme finder on the server (owned by the scheme finder feature): the AI answer, only when the user asks for it.
import type { Hono } from 'hono';
import type { Env } from './lib';
import type { Vars } from './http';

export function registerFinder(_app: Hono<{ Bindings: Env; Variables: Vars }>) {
  // POST /o/:officeId/scheme-finder/ask
}
