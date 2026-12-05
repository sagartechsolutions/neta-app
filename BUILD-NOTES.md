# Voice feature: build notes (delete in the last commit)

## Status
- shared/voiceParse.ts: rule parser written (earlier session). Test script scripts/voice-cases.ts: 148 sentences; was 124/162 passing at hand-over.
- Next: speech.ts, Voice.tsx (MicButton, SpeakButton, VoiceSettingsCard, VoiceAddHost card), worker/voice.ts, Assistant/Ai voice + 3 languages, then fix parser failures.

## How to run the parser test
    npx esbuild scripts/voice-cases.ts --bundle --platform=node --format=esm --log-level=warning | node --input-type=module
    (add " - -v" after "node --input-type=module" to print every case)

## Decisions
- Transcribe clip is sent as multipart/form-data (field "audio"), because the app's CSRF guard only accepts JSON or multipart bodies.
