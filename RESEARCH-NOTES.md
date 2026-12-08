# r-fundgaps running notes (delete in the last commit)

## Gap 3: the two 2515 entries (DONE when committed)
Same scheme: head 2515-1238, RDD, "मा. लोकप्रतिनिधींनी सुचविलेल्या ग्रामीण भागातील गावांतर्गत मूलभूत सुविधा पुरविणे".
- Kept `gramin_mulbhut_suvidha_2515` (rural.other.ts), removed `rdd_2515_people_rep_works` (coreRuralGrants.ts). No other reference in repo.
- Verified: RDD scheme page (updated 29.01.2025): GR विकास-2015/प्र.क्र.52/यो-6 dt 27.03.2015, since 2008-09, MP/MLA/ZP/PS/GP members recommend, Minister RD approves within budget, ZP or PWD execute.
- Verified: ZP Thane GP dept page https://cdnbbsr.s3waas.gov.in/s36a8f9f273fec2edea9cdecb88b4cf447/uploads/2025/04/20250402579450052.pdf : 6 months, extra cost by GP, upkeep by GP.
- Verified: district note https://cdnbbsr.s3waas.gov.in/s387fc87983167155bc333219c2abf239f/uploads/2025/06/202506051214149722.pdf : GP-owned land, Form 26 for road, site map, order to ZP.
- Cremation-ground priority: only news (PTI via newsdrum 25 Feb 2026: GR 23 Feb 2026; FPJ 20 Jul 2026). GR not found. Kept as "news says, check with ZP".

## Gap 2: corporator fund street_light / drainage (searched, NOT added so far)
- MCGM ward committee page (sourceUrl) lists 11 items under s.50TT(8): no street lights, no drains. Re-checked 2026-12-08.
- No official page of any corporation found that lists works allowed from corporator fund. Only news:
  FPJ 31 Aug 2026 (BMC corporator says fund is for gutter repairs, toilet repairs, road concreting), FPJ 4 Dec 2026 (KDMC ₹1 crore fund, tenders for drainage, roads, footpaths). Same paper, different cities: not enough.
- MBMC budget 2025-26 (official, https://www.mbmc.gov.in/assets/uploads/file-7872.pdf) has a "नगरसेवक निधी" head (₹ 15 crore?) but no works list (OCR garbled).

## Gap 4: Mayor fund (report only)
- No state rule found (searched GR / Acts). Each corporation sets it in its own budget.
- MBMC budget rev. 2024-25 / 2025-26 (file-7872.pdf above): separate heads for Mayor's, Deputy Mayor's, Standing Committee Chair's, Opposition Leader's and group leaders' discretionary funds (महापौर स्वेच्छा निधी etc.), small token amounts; OCR garbled so figures uncertain.
- BMC: FPJ 9 May 2026 "Mayor's Development Fund" ₹206.5 crore, made by reallocating money from departments, given to corporators on Mayor's recommendation, cleared by General Body (news only).

## Gap 1: slum_improvement (DONE when committed)
- New entry `mumbai_slum_improvement_board` in funds/urban_slum.ts. Verified on mhada.gov.in/en/msib-board/activities and
  mhada.gov.in/en/node/345 (Collector gives AA for DPDC and MLA/MP fund works; MHADA VP for State special grant; Mumbai only),
  MSIB citizen charter 02-04-2026 (5 months), Housing Dept citizen charter 15-12-2022 (Brihanmumbai slum improvement programme).
- Added `slum_improvement` to `mla_lad` (coreLegislators.ts): GR 12 July 2016 clause 3.30.2 (balwadi / gym on private land in
  गलिच्छ वस्ती, MC and A class councils) and 3.30.3 (special repair of samaj mandir in slum / Dalit vasti, ₹15 lakh per work).
- Checked, NOT allowed by own text: MPLADS 2023 (no "slum"; unauthorised colony not allowed), Nagarotthan page ("social amenities"
  undefined), corporator fund (MCGM page), 16th FC ULB, Vaishishtyapurna, DAP (general).
- Exists by name but guideline not found (left out): "लोकशाहीर अण्णाभाऊ साठे नागरी (दलित) वस्ती सुधारणा" and
  "नागरी दलितेत्तर वस्ती सुधारणा" (Kolhapur MC and Satara council official pages list them; UDD desk NAVI-4 handles
  "नागरी दलितवस्ती सुधारणा"; news: Jalgaon esakal 7 Nov 2026, Sangli Pudhari 5 Dec 2026, Nagpur NMC budget resolutions 2023).

## Next
- Final checks, report. Delete this file in last commit.
