# Voice: test-and-fix notes (running)
Tester pass on the merged round4. Port 8816. Scratch: /tmp/claude-0/r4/b-voice/t-* (t-flow, t-edge, t-assist, t-settings, t-record).

## Fixed
- Parser: "दहाला", "साडेदहाला", "सातच्या सुमारास", "११ ला"; honorific endings ताईंना/भाऊंना/दादांना/गुरुजींना/शिंदेंना;
  "पाटील साहेबांना सांगा" as "tell X to"; "सोमवारच्या दिवशी", "दिनांक"; "पाटील साहेबांच्या ऑफिसमध्ये"; नगरपालिका; "१० ते ११", "4 बजे के बाद". 53 new test sentences.
- Mic hidden where there is no microphone (headless Chromium); a recogniser that never starts gives up after 10 s.
- Save: one task per double tap; kind error texts; waiting mark on "saved on this phone".
- A heard person is the assignee only when told to do the work (was: "call Patil saheb" assigned to the leader Sagar Patil).
- Calendar month view (Records.tsx, not owned): Speak to add button, reloads after a voice save.
- Recording for the server (AI) no longer starts by itself when the sheet opens; waits for the mic tap.
- Settings text, midnight wording, time of day kept in task notes.

## Checked OK
- mr/hi/en phone, mr desk, en desk; associate (tasks only), staff; offline save + waiting mark + upload; Back closes sheet/panel
  and stays on page; AI down messages; server validation (type, size, seconds, office, login).
