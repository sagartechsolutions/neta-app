# Tuning notes (second pass on person and family questions; delete in the last commit)

State: 107 fresh questions written in /tmp/claude-0/r4/b-finder/q1.tsv (text, want, also, level), run with
/tmp/claude-0/r4/b-finder/probe.sh q1.tsv. First run: 77 of 107 right. Debug one question: W= N=40 /tmp/claude-0/r4/b-finder/dbg/run.sh 'text'.

Found so far (to fix):
- "चावला" (bit) is read as Hindi "चावल" (rice): snake bite gives ration schemes.
- "पास" after बस / एसटी is read as Hindi "near": "बसचा पास" loses the pass.
- divyang_senior work words (viklang, tricycle) make "viklang ko tricycle" drop adip.
- generic who-words (जास्त, स्वतःचे, मिळतात, दुसरी) pull pm_surya_ghar, umed_shg, shahu.
- mudra keywords तरुण / शिशु / किशोर (loan tiers) catch "young man", "baby"; mahadbt_farmer "यंत्र" catches hearing aid.
- "majhi" (my) is read as part of the Ladki Bahin name.
- a building for some people ("शेतकरी भवन", "बचत गटासाठी इमारत", "रेशन दुकानासाठी गोडाऊन") still gives person schemes.
- two needs in one sentence: the second need is cut by the 0.55 cut-off.
- missing spoken words: हॉस्पिटल, पेशंट, स्कॉलरशिप, आयुष्यमान, श्रावण बाल, अप्रेंटिसशिप, सौर पॅनल, सोलर मोटर, मोफत बाळंतपण, कर्ता माणूस...

Step 1 (committed): keywords only, 98 of 107 fresh questions right, all 2820 old checks pass.
Step 2 (committed): finder.ts citizen side: "पास" after बस/एसटी, चावल exact, who-word stop list, "majhi", मानधन in names,
divyang_senior aids, buildings for some people, "to go" places, two needs joined by "and". 107 of 107, all 2820 old checks pass.
Held-out round q2.tsv (45, written after step 2's first fixes): 37 of 45 at first, 45 of 45 after (हप्ता, मानधन, hostel, गिरणी, majur).
Step 3 (committed): q1 + q2 added at the end of the CITIZEN table; 3354 checks pass.
Next: tsc, oxlint, build; screen check on port 8823 (sarpanch and corporator, Marathi, 390 px).
