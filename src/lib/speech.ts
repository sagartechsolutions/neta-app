// Speech to text and text to speech in Marathi, Hindi and English. (Owned by the voice feature.)
import type { Lang } from './format';

export const SPEECH_LANG: Record<Lang, string> = { mr: 'mr-IN', hi: 'hi-IN', en: 'en-IN' };

/** Can this device listen at all (browser recognition, or recording for the server)? */
export function canListen(): boolean { return false; }
/** Can this device read text aloud in this language? */
export function canSpeak(_lang: Lang): boolean { return false; }
/** Read text aloud. Stops anything already being read. */
export function speak(_text: string, _lang: Lang): void {}
export function stopSpeaking(): void {}
