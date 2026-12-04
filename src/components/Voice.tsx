// Voice pieces. (Owned by the voice feature.)
import type { Lang } from '../lib/format';

/** A microphone button: listens in the given language and hands back the words. `interim` is true while still listening. */
export function MicButton(_p: { lang: Lang; onText: (text: string, interim: boolean) => void; className?: string; size?: number; title?: string }) { return null; }

/** "Listen" button that reads the text aloud. */
export function SpeakButton(_p: { text: string; lang: Lang; className?: string }) { return null; }

export type VoiceKind = 'any' | 'task' | 'event';
/** Open "speak to add": say a task, event or meeting, check the details, save. */
export function openVoiceAdd(kind: VoiceKind = 'any') { window.dispatchEvent(new CustomEvent<VoiceKind>('neta:voice-add', { detail: kind })); }
/** A ready button that opens "speak to add". */
export function VoiceAddButton(_p: { kind?: VoiceKind; className?: string; label?: string }) { return null; }
/** Mounted once inside the office layout. */
export function VoiceAddHost() { return null; }

/** Card on Settings › This phone: voice language, "read answers aloud", and a short test. */
export function VoiceSettingsCard() { return null; }
