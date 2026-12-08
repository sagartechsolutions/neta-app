# Voice: test-and-fix notes (running)
Tester pass on the merged round4. Port 8816. Scratch: /tmp/claude-0/r4/b-voice/t-*.

## Found so far
- Parser: number words with attached endings ("दहाला", "साडेदहाला", "सातच्या सुमारास") and "११ ला" gave no time.
- Parser: honorific endings "ताईंना", "भाऊंना", "गुरुजींना", "दादांना", "ताईंसोबत" gave a wrong or no person.
- Parser: "पाटील साहेबांना सांगा ..." not treated as "tell X to"; "सोमवारच्या दिवशी", "दिनांक" left in the title.
- Parser: "पाटील साहेबांच्या ऑफिसमध्ये" left "पाटील साहेबांच्या" in the title; "नगरपालिकेत" not a place.
- Parser: "१० ते ११", "4 बजे के बाद" left junk in the title.

## Next
- UI on phone (mr/hi/en), desktop, staff/associate, offline, AI down, Back button, stubs for speech.
