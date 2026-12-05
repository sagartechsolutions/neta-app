# Test notes: files feature (running, removed in the last commit)
Tester pass on merged round4, port 8813, scripts in /tmp/claude-0/r4/b-files/t-*.

Checked and working:
- 7 MB 4000x3000 phone photo of a letter (EXIF turn 6) -> 457 KB, 1500x2000, upright, readable zoomed.
- 10-page scanned PDF 14 MB -> 3.2 MB, readable zoomed in the viewer; page count, zoom, Esc, Back close.
- Packed csv (Marathi name) and .doc download byte-identical (twice, also with the service worker on).
- Photo places: limits, refused 3rd, general list apart, cross-office blocked, roles on server.

Found (fixing):
1. Offline: a waiting photo of one place shows in every place and in the general list after reopening.
2. Remove / Replace offered to roles the server refuses (staff on issues; everyone on documents and letters).
   A refused replace leaves the uploaded file behind.
3. Replace loses the photo's place when photos were added in the same second.

Second tester (continuing, 06:30):
- Committed the colleague's pending three-language empty lists and the letters request fix.
- Found: PDF page counter word order wrong in mr/hi ("पान 1 पैकी 10"); module pages show "No <Marathi title> yet."
- Server: packed (gzip) uploads accepted for any claimed type (photo/PDF could be sent packed); no early size refusal.
- Fixed and committed: page count words; module empty lists; server refuses oversized upload early, packed photo/PDF,
  ghost file keys, takes type/size from the store; "today" on new issues; waiting word; files grid on narrow columns;
  "waiting to upload" mark on photos/files kept on the phone; Original-size too-big message; server refusals in 3 languages;
  offline: waiting packed file served unpacked by sw.js (outside ownership, one line).
- Re-checked working: hi phone + en desktop issue photo places, viewer zoom/Back/Esc, 10-page scan 14 MB -> 3.1 MB readable,
  csv/doc byte-identical, 35 MB photo -> 935 KB, offline photo + file then upload, roles via API (t-api.mjs, t-api2.mjs).
