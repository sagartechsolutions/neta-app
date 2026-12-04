// Voice (owned by the voice feature): speech to text when the browser cannot do it, and reading a spoken
// sentence into a task, event or meeting for the user to confirm.
import type { Hono } from 'hono';
import type { Env } from './lib';
import type { Vars } from './http';

export function registerVoice(_app: Hono<{ Bindings: Env; Variables: Vars }>) {
  // POST /o/:officeId/voice/transcribe, POST /o/:officeId/voice/parse
}
