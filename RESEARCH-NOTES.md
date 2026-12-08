# Research notes: r-rurban (rights in city bodies)
Started fresh (no earlier commits). Plan: 4 docs in shared/library/rights/ imported into rights.urban.ts.
- corporator: DONE, written in shared/library/rights/corporator.ts (sources listed in file; verified as per notes above)
- mayor: DONE (shared/library/rights/mayor.ts). Not included: casting vote of Mayor, Deputy Mayor presiding (no source).
- municipal_council_member: DONE (session 2), shared/library/rights/municipal_council_member.ts. Draft points re-checked against sources; finished.
  Left out (single source only): monthly meeting, 1/4 requisition, quorum fractions, 10-day motion notice, budget dates (31 Dec/15 Jan/31 Jan/28 Feb),
  6-month absence, 15-day appeal (s44), years of bar after s42 removal (s42 says 5, s16(1)(b) says 6 on IK: conflict).
- municipal_council_president: DONE (session 2), shared/library/rights/municipal_council_president.ts. Check passes.
  Left out: VP removal 2/3 and 6-month bar (IK only), absence numbers (s56, IK only), honorarium amounts, removal rule for directly elected NP presidents (not found).

## Sources found (opened this session)
- MMC Act 1949 official Govt Press print (as modified to 8 June 2018), TOC gives section numbers/titles (body text truncated by fetch):
  https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/2025021039910564.pdf
  TOC: s5 constitution, 5A reservation, 5B caste validity, 6 duration, 6A term, 7 resignation, 9 qualification, 10 disqualification,
  11 disabilities from continuing, 12 disqualification decided by Judge, 13 removal, 14 SEC, 19 Mayor & Dy Mayor, 19-IA Leader of House,
  19-IAA Leader of Opposition, 19A honoraria, 20 standing committee, 21 chairman SC, 22 SC member absence, 29A wards committees,
  30 special committees, 31A proportional representation on committees, 35B removal of chairman of committees, 36 Commissioner,
  43 proceedings, 44 right to ask questions.
- Councils Act 1965 on India Code (current to 4 Apr 2025), TOC (body truncated):
  https://www.indiacode.nic.in/bitstream/123456789/16073/3/maharashtra_municipa.pdf
  TOC: 9 composition, 9A caste validity, 15 qualification, 16 disqualification, 40 duration, 41 term, 42 removal, 44 disqualification during term,
  45 tax dues, 49 duties of council, 51 election of president, 51A-1A direct election of president, 51-1A reservation, 51-1B caste validity president,
  51A vice-president, 51B nominated councillors, 52 term of president, 53/54 resignation, 55 removal by councillors, 55-1 removal of directly elected president,
  55-1A removal VP, 55A removal by Govt, 55B disqualification after removal, 56 absence, 57 handover, 58 functions of president, 59 VP,
  61 honorarium/sumptuary to president + meeting allowance, 62-66 standing & subjects committees (A,B,C class), 66A wards committees, 70, 72 financial limits,
  73 subordination, 75 Chief Officer appointment, 77 powers of Chief Officer, 78A citizen's charter.
- Mah. Act XLIX of 2025 (caste validity, 6 months undertaking), official copy on district site:
  https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2026/02/202602251022334960.pdf
- Mah. Ord. IX of 2026 (17 Jun 2026): 12 months for those elected on/after 15 Jan 2026 (corporations) / 2 Dec 2025 (councils):
  https://prsindia.org/files/bills_acts/bills_states/maharashtra/2026/Ord9of2026MH.pdf ; replaced by L.A. Bill XXXVIII of 2026 (25 Jun 2026)
  https://prsindia.org/files/bills_acts/bills_states/maharashtra/2026/Bill38of2026MH.pdf (check whether enacted)
- SC judgment 22 Apr 2019 on Councils Act s44(1)(e) illegal construction: https://api.sci.gov.in/supremecourt/2018/17505/17505_2018_Judgement_22-Apr-2019.pdf
- Local Authority Members' Disqualification Act 1986 (official print, text as on 25 Nov 2021):
  https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/202502101208985890.pdf
- MMC Act text read on Indian Kanoon (not official; use only with official TOC / second source): whole-Act page https://future.indiankanoon.org/doc/143854023/
  s10 https://future.indiankanoon.org/doc/152811804/ (10(1)(f) contract interest, (h) dues within 3 months of special notice, (i) >2 children,
  (1-1A) misconduct as Mayor, (1A) LAMD Act 1986, (1D) illegal construction by self/spouse/dependant, (1E) SEC 3 yrs for no expense account);
  s11 absence 3 successive months w/o leave / 6 months any cause; s12 Judge (Small Causes Pune / Civil Judge Sr Div) decides; s13 removal by State Govt
  for misconduct, 5 yrs disq; s19 Mayor term 2.5 yrs (also CAG Report 3 of 2022, ch IV), removal for failing to convene 2 consecutive meetings 19(6);
  s19A honoraria with Govt sanction, Mayor sumptuary allowance by Govt order; s20 standing committee 16 members, half retire yearly; s21 chairman;
  s22 absence 2 months; s29A ward committees (councillors + officer + up to 3 NGO members; works up to Rs 5 lakh: single source only);
  s30 special committees, women & child welfare committee; s31A proportional representation; s44 questions subject to rules;
  s67 Corporation = municipal govt, Commissioner = executive power + emergency action (https://future.indiankanoon.org/doc/57872074/);
  s96 budget by Standing Committee, printed copy to every councillor (https://future.indiankanoon.org/doc/115164992/);
  s100 final adoption by Corporation (https://future.indiankanoon.org/doc/181982255/).
- Official TOC (2018 Govt print) also confirms: 63 obligatory duties, 66 discretionary, 67, 71 Corporation may require Commissioner to produce documents,
  72 expenditure sanction, 72A citizens' charter, 73 Commissioner executes contracts, 95 Commissioner's estimates, 96, 99 tax rates, 100, 101,
  448 Govt may enforce duties, 450A directions, 451 suspend/rescind resolutions, 452 dissolve, 452A.
- CAG Report No. 3 of 2022 (74th CAA in Maharashtra), tabled 25 Aug 2022: https://cag.gov.in/en/audit-report/details/117101
  ch IV: Mayor no executive powers, Commissioner (State appointed) chief executive, Mayor 2.5 yrs, rotation reservation, presides meetings.
- Councils Act: President directly elected by voters (s51A-1A, restored by Mah. Ord. IV of 2022, 14 Jul 2022, which also made s52 term 5 yrs co-terminus):
  https://prsindia.org/files/bills_acts/bills_states/maharashtra/2022/Ordinance%20No.%204%20of%202022%20MH.pdf ; Dec 2025 polls elected 288 presidents by EVM
  (ThePrint/PTI https://theprint.in/india/polling-in-maharashtra-municipal-councils-nagar-panchayats-on-dec-2/2776913 : 246 councils + 42 NPs, poll 2 Dec 2025).
  Mah. Ord. XIII of 2025 (26 Dec 2025) -> L.A. Bill I of 2026 (introduced 24 Feb 2026): s51A-1A(3A)/341B-1A(3A): person elected as President and Councillor holds both,
  one vote only, casting vote on tie. Official bill copy: https://mls.org.in/assembly-bill/2026/पुरस्थापनार्थ/वि.स.वि.क्र. १ - इंग्रजी.pdf (enactment status unknown)
  Indian Kanoon s51/51A-1A: https://future.indiankanoon.org/doc/88329675/ ; s51A VP: https://future.indiankanoon.org/doc/80428085/
  s55 / 55-1 / 55-1A: https://future.indiankanoon.org/doc/187628341/ (55: 3/4 for indirect president; 55-1 direct president: requisition w/ misconduct charges
  to Collector, not within 2.5 yrs, Collector inquiry 1 month (max 3), then Govt under 55A); official Mah. Ord. IV of 2018 confirms 55-1 and
  s58(1-A), s77 changes: https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/02/2025021129727850.pdf
  s58 https://future.indiankanoon.org/doc/191764932/ (preside, executive functions, 1-A financial sanction for State-prescribed works, (2) emergency powers + limits)
  s77 https://future.indiankanoon.org/doc/97482874/ (CO runs admin, Govt representative, illegal resolution to Collector in 3 days under s308, prepares budget for SC)
  Mah. Act XXXI of 2025 (s341B-5, NP president elected by councillors, 2/3 removal): https://cdnbbsr.s3waas.gov.in/s36a4cbdaedcbda0fa8ddc7ea32073c475/uploads/2025/07/20250722296416833.pdf
- Councils Act s16 https://future.indiankanoon.org/doc/56142745/ ((h) arrears after bill u/s150, (i) contract interest, (k) >2 children, (l) MLA/MP, (1D) SEC 3 yrs)
  s44 https://future.indiankanoon.org/doc/114230980/ ((d) absent 6 successive months w/o leave, leave deemed if not refused in 60 days; (e) illegal construction;
  CO reports to Collector in 1 month; Collector decides; appeal to State Govt in 15 days)  s61 https://future.indiankanoon.org/doc/57593666/
- Constitution 74th Amendment (official, MoHUA): https://mohua.gov.in/upload/uploadfiles/files/ConsAct74.pdf (243Q..243ZG, 12th Schedule 18 items)
- LAMD Act 1986 India Code: https://www.indiacode.nic.in/bitstream/123456789/21409/1/maharashtra_local_authority.pdf
  s3(1)(a) voluntarily giving up party, (b) voting/abstaining against party direction (not condoned in 15 days), s3(2) independent joining party;
  s5 merger 2/3; s7 corporation councillor -> Divisional Commissioner, others -> Collector, decide in 90 days; appeal State Govt 30 days.
- Honorarium amounts: NOT verified (vary by class); write "as fixed by Government" (MMC s19A, Councils s61).

## Status (update as you go)
- Web search budget ran out after research; all writing uses sources listed above.
- Decided: numbers only where official or two sources. Single-source (Indian Kanoon only) numbers left out:
  standing committee size, ward committee Rs 5 lakh limit, absence months, Mayor contract approval range, 1/4 requisition, VP removal 2/3.
- Corporation 5 yrs (Art 243U), Mayor 2.5 yrs (CAG + IK), council president 5 yrs (Ord IV 2022), caste validity 6 months (Act XLIX 2025),
  12 months for 2025-26 winners (Ord IX 2026; enactment of Bill XXXVIII 2026 NOT confirmed), SEC 3-yr disqualification (IK + FPJ news Bhiwandi),
  two-child rule (IK + thefederal/ETV news), illegal construction (SC 2019 judgment + Bombay HC FB 26 Mar 2021 via LiveLaw + IK).
- Files: shared/library/rights/corporator.ts, mayor.ts, municipal_council_member.ts, municipal_council_president.ts -> rights.urban.ts

## Session 2 (successor) notes
- Official TOC of Councils Act on India Code confirmed (text as on 4 Apr 2025): s81 'Provisions in regard to meetings of Council', s82, s83, 83A deemed sanction,
  s84 'Power of Council or Committee to require information, documents, etc., from Chief Officer', 87A disclosure, 62-73 committees, 75/77 CO.
  India Code and the 2013 Govt print (cdnbbsr .../2025/02/20250210426851805.pdf) only give TOC + early sections (fetch truncates).
- s81 body (IK only): https://future.indiankanoon.org/doc/69708740/ monthly ordinary meeting, President fixes dates, special meeting on 1/4 requisition,
  Collector if President fails, notice 7/3 clear days on office + website, motions 10 clear days, CO remarks on agenda items, quorum 1/3 / 1/2,
  casting vote to presiding authority, minutes open to any inhabitant, resolutions on Council + Director website.
- L.A. Bill LV of 2025 (official PRS copy): s341B-5 NP president removal by 2/3 of councillors, not within 1 yr; SOR says NP president elected by councillors (s341B-1) as of June 2025.
- L.A. Bill I of 2026 (PRS copy https://prsindia.org/files/bills_acts/bills_states/maharashtra/2026/Bill1of2026MH.pdf): SOR says Presidents of Councils AND Nagar Panchayats
  are directly elected; adds 51A-1A(3A) and 341B-1A(3A). Replaces Ord XIII of 2025 (26 Dec 2025). Enactment status: still to check.
- s44 IK (d) absence 6 successive months, (e) illegal construction; Collector decides; appeal State Govt 15 days. SC 2019 (Sampada Waghdhare) confirms (e) text.
- s16 IK: (h) arrears after bill u/s150, (i) contract/work interest, (k) >2 children, (1D) SEC 3 yrs. 3 yrs also in FPJ news (Pune div., May 2026, councils + PMC).
- s61 IK: President honoraria by Govt order; meeting allowance per meeting 'as prescribed' for council/SC/subject/special committee; not a disqualification.
- s63/s64 IK: subject committee members nominated in proportion to party strength; VP ex officio chairman of one; one chairmanship per councillor;
  WCW committee 75% women, chair+deputy women; SC chaired by President + subject committee chairmen.
- s77 IK + Ord IV 2018 (official): CO admin, Govt representative, illegal resolution to Collector within 3 days (s308).
- s101 IK: CO prepares, SC considers, Council adopts; Collector if not adopted in time. CAG ATIR 2021-22 ch II (saiindia) confirms CO prepares estimates for SC.
- s42 IK: Govt removes for misconduct/incapability after show cause.
- LAMD Act India Code: s7 Collector for Municipal Council (incl. Nagar Panchayat, s2(h)) councillors, 90 days, appeal 30 days.
- Dec 2025 polls: AIR (newsonair.gov.in/mr/nagarparishad-election/) 246 councils + 42 NPs, 6,859 members and 288 presidents elected by voters, poll 2 Dec (some on 20 Dec), count 21 Dec.
- Mah. Act VI of 2026 (=Bill I of 2026, passed LA 25 Feb 2026, LC 27 Feb 2026 per mls.org.in passed copy): President also elected as councillor holds both, one vote, casting vote on tie.
- Bill XXXVIII of 2026 passed LA 29 Jun 2026, LC 7 Jul 2026 (mls passed copy). mls URLs too long to fetch when encoded: cite PRS copies.
- Next: municipal_council_president.
- President doc sources: IK s58 (preside, executive fns, 1-A sanction, (2) emergency + limits), s55/55-1/55-1A (55-1 = Ord IV 2018 official: 1/2 councillors, misconduct charges,
  Collector, not within 2.5 yrs, inquiry 1 month max 3; 55A Govt decides within 6 months (Ord IV 2018 + IK)), s55A IK (misconduct/neglect/disgraceful, explanation, not re-eligible
  for rest of term), s51A IK (VP elected by councillors at special meeting, Collector presides, lots on tie, 6A five years co-terminus; Ord IV 2022 SOR also 5 yrs),
  s59 IK (VP presides in absence, acts during absence, deputed fns), s56 IK (absence from town w/o leave: numbers single-source, left out), s51A-1A(2) IK: anyone qualified as councillor
  may contest (Bill I 2026 SOR agrees). Act XXXI 2025 (official): s341B-5 2/3 removal only for NP president elected under 341B-1 (by councillors).
- Next: final review of all four docs (corporator, mayor kept as committed by session 1), then delete this note in last commit.
