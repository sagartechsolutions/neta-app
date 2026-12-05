# Voice feature: build notes (delete in the last commit)

## Finished and tested
- shared/voiceParse.ts rule parser; scripts/voice-cases.ts: 160 sentences + member matching + AI-answer cleaning, all pass.
- src/lib/speech.ts (listen: browser recognition, else record + server; speak: phone voices, Marathi via Hindi voice, pieces, stop).
- src/components/Voice.tsx: MicButton, SpeakButton, VoiceAddButton, VoiceAddHost (speak > card > save), VoiceSettingsCard.
- worker/voice.ts: /voice/transcribe (multipart "audio", Workers AI speech model, quota) and /voice/parse (AI JSON, quota, normalizeParse).
- Assistant.tsx and Ai.tsx: mic in the box, Listen on answers, read aloud setting, stop, three languages.
- Playwright phone test in Marathi (/tmp/claude-0/r4/b-voice/flow.cjs): whole flow seen in screenshots.

## Next
- Hindi / English / desktop screenshots, then final checks.

## How to run the parser test
    npx esbuild scripts/voice-cases.ts --bundle --platform=node --format=esm --log-level=warning | node --input-type=module
    (add " - -v" after "node --input-type=module" to print every case)

## Decisions
- Transcribe clip is sent as multipart/form-data (field "audio"), because the app's CSRF guard only accepts JSON or multipart bodies.
- Events/meetings need date and time (the app stores starts_at as a date-time); when time was not heard, quick time chips are offered.
- Task has no time/place columns: those go into notes with the words heard.
