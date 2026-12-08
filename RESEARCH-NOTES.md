# Research notes: r-grworks (GRs on funds and works)

Started 2026-12-05 by researcher 2. Found an untracked colleague draft `shared/library/grs/mlaMp.ts` (5 entries, no notes). Re-verifying each.

## Verified (source opened in this session)
- mla_lad_guidelines_2016: GR PDF opened https://gr.maharashtra.gov.in/Site/Upload/Government%20Resolutions/Marathi/201607051539392716.pdf (clauses 2.1, 3.9, 3.10, 3.21). Amounts 3/4/5 crore from plan.maharashtra.gov.in "additional programmes" page.

- mla_lad_sports_technical_sanction_2024: PDF opened on gr.maharashtra.gov.in (202409161603503516)
- mla_lad_e_samarth_2025: PDF opened on gr.maharashtra.gov.in and plan site copy (cdnbbsr .../2026/04/20260424377353061.pdf)
- mla_lad_cabinet_subcommittee_2026: PDF opened on gr.maharashtra.gov.in and plan site copy; number includes "ई-1582003" (printed). Garbled fonts show स्थानिका = स्थाविका.
- mplads_guidelines_2023: PDF opened via plan.maharashtra.gov.in document page; e-SAKSHI confirmed in Lok Sabha Starred Q 338 of 18-12-2024 (eparlib.sansad.in). No 2025/2026 replacement found.
(all 5 in shared/library/grs/mlaMp.ts, committed)

- dap_fund_allocation_2014: PDF on plan site store .../2025/08/202508121089278416.pdf (valid to 2019; current shares from plan "specific programmes" page)
- rgsa_gp_building_2025: RDD PDF .../s3e6c2dc.../2025/07/202507282066857389.pdf (gr_no garbled, left out)
- fc16_rlb_operational_guidelines_2026: panchayat.gov.in/?p=18335 + PIB PRID=2280334 (PDF scanned)
(in shared/library/grs/planRural.ts)

- purchase_manual_2016, quotation_limit_10_lakh_2021, gad_etender_procedure_2021, pwd_etender_10_lakh_2021: PDFs on mbmc.gov.in file-2988/2989/2987/3628 (in grs/execution.ts)
  (GAD 11-05-2021 refs 1-3 = GRs of 06-08-2010, 19-01-2013, 26-11-2014, all superseded)

- dongri_vikas_2024, matoshree_panand_raste_2021: from Planning Dept programme note PDFs (plan site 2025/07/202507101352280654.pdf, 2025071035435899.pdf, Performance Budget 202507111953695856.pdf). GR copies not opened -> no gr_no (in grs/schemes.ts)
- matoshree_gp_building_2018 (base no./date cited in 3 RDD Sept 2025 GRs; link = 12-09-2025 GR 202509121151510620.pdf), fc15_tied_grant_release_2026 (RDD GR 23-03-2026, 20260323346342686.pdf; 10:10:80 confirmed, "tied" confirmed in body) (in grs/planRural.ts)
- NOTE: WebSearch budget exhausted at this point; only WebFetch of URLs already seen works.

- Session 3 (2026-12-05), file grs/districtPlan.ts:
  - jansuvidha_grant_2018: PDF plan site .../2025/08/20250812624412173.pdf (no., date, code, limits read)
  - nagari_suvidha_large_gp_2016: PDF .../2025/08/202508122083648321.pdf (no., date, code, 5000 rule)
  - dpc_rural_roads_3054_5054_2016: base no./date cited in 2 later GRs (.../20250812220859895.pdf corrigendum 15-02-2022, .../202508121730717060.pdf revised order Oct 2016; its date reads 29 Oct but code starts 20161026, so left out)
  - dap_women_child_3_percent_2022: PDF .../20250812776657335.pdf
  - Plan site DAP GR list page 1+2: https://plan.maharashtra.gov.in/जिल्हा-वार्षिक-योजने-संध/ (rural pilgrimage base GR .../202508121059869795.pdf is a scan)
  - Rural pilgrimage scheme now "पुण्यश्लोक अहिल्यादेवी होळकर ग्रामीण तीर्थक्षेत्र विकास योजना" ('ब' वर्ग, head 2515, ₹ 800 crore 2025-26) per RDD release GRs 11-09-2025 (rdd file store 2025/09/2025091159254053.pdf); base guideline not found as text.

  - unemployed_societies_works_10_lakh_2024 (grs/execution.ts): mahaswayam.gov.in/public/upload_excel/GR/120.pdf (date, code, limits; GR no. garbled -> left out)
  - gem_purchase_2017 (grs/execution.ts): GR no./date cited in marathi.gov.in/GR/201801311332368533.pdf and PWD GR 13-11-2025 (s3ea80421.../2025/12/202512201460177647.pdf); own copy not found
  - SC/NB vasti rural: only ZP Kolhapur scheme page (limits by population, no GR no.) -> not added. Urban "Annabhau Sathe Dalit vasti" only news.
  - tanda_samruddhi_2024 (grs/schemes.ts): base no./date cited in RDD GR 05-01-2026 (two district copies: s38a7c30.../2026/01/202601111214401581.pdf and s3c30fb4.../2026/01/202601091311325953.pdf)
  - Protocol circular (GAD Nov 2025 + later amendment): only news, no official copy -> left out
  - 2515 base GR: not found (only ZP Kolhapur page, no GR no.) -> left out
  - Rural pilgrimage: only release GRs (site-wise), base guideline scanned -> left out

- Session 4 (2026-12-08), new file grs/worksMore.ts (export GRS_WORKS_MORE, wired in grs.works.ts):
  - infra_unique_id_2025: plan site list "विभागाचे इतर शासन निर्णय" page 4 -> PDF .../2025/08/202508121165645106.pdf (scan except ID format table; no gr_no/date). Content cross-checked on newsonair.gov.in (3 Jan 2025 Marathi, 10 Jun 2025 English).
  - nagarotthan_mahabhiyan_2024: UDD scheme page urban.maharashtra.gov.in/scheme/नगरोत्थान-महाभियान (date 22 Feb 2024, works) + NMC resolution 129 of 12-02-2025 (no. नगरो-2023/प्र.क्र.389, desk garbled -> no gr_no)
  - vaishishtyapurna_namo_udyan_2025: UDD PDF s3524e7c.../2025/09/202509221710805325.pdf (date, code, conditions; desk garbled -> no gr_no). Base GRs 17-11-2017 and 30-09-2020 cited.
  - dopt_official_dealings_mps_2022: dopt.gov.in Official_dealing_consolidation13092022_0.pdf (central OM, paras 4(vii), 5(B)(i), 5(C)(i))
  - pwd_road_safety_audit_2019: English circular s35dec707.../2025/03/202503101167485657.pdf (no., date, code)
  - jalyukt_shivar_third_party_2025: SWCD GR s301a0683.../2025/01/202508291908378350.pdf (date 22-08-2025; no. garbled -> left out)
  - minority_rural_amenities_2015: ZP scheme note s387fc879.../2025/06/202506051480496444.pdf (GR 22.09.2015 cited; no amounts)
  - urban_challenge_fund_guidelines: mohua.gov.in/static/uploads/2026/04/7950afb9....pdf + PIB PRID 2227986 (14 Feb 2026). Maha GR July 2026 only in press.
  - Session 4 dead ends: protocol GAD Nov 2025 circular still not found (mahapolice / mbmc hits were other GAD circulars). Sports gym grant GR not found. Thakkar Bappa not found. Nagarotthan revised GR cited as नगरो-2023/प्र.क्र.389/नवि-33 dt 22.02.2024 in NMC resolution (nmcnagpur.gov.in 129) only; official copy not yet found.
  - Pilgrimage PDF on plan list page 4 (.../20250812200000094.pdf) gave server error.

## Dead ends
- plan site DAP GR PDFs (procedure, AA procedure, guiding principles) are scans: no text.
- gr.maharashtra.gov.in search is postback + captcha: unusable. Use WebSearch -> cdnbbsr PDFs.
- Thakkar Bappa / SC-NB vasti / tanda: searches found no official GR text (tribal site pages empty). Left for later.
- Labour societies / unemployed engineers allotment GR (PWD 24-04-2015, 29-07-2021): only cited in 2024 Skills GR (mahaswayam 120.pdf); base not opened.
- Protocol (GAD Nov 2025 circular on courtesy to MLAs/MPs, invitations to functions): only news (theprint 21-11-2025); official copy not found.
- Jansuvidha: only district summary pages found (25-01-2018 GR cited), base GR not opened yet.

## Next
- then DPC/DAP, 2515, Jansuvidha/Nagari suvidha, SC/NB vasti, Thakkar Bappa, tanda, minority, FC grants, panand, GP building, tourism, sports, Nagarotthan, execution rules, GeM, protocol
