# Research notes: citizen schemes (r-citizen) -- delete in the last commit

Layout: `shared/library/citizenSchemes.ts` keeps DOCS, SCHEME_CATS, Scheme type, schemeText; entries live in
`shared/library/schemes/<cat>.ts`. Each entry has a `// Source:` comment with the link opened and the check date.
Validator for doc keys / keywords: see scratchpad vcheck.ts (not committed); `npm run check:library -- --allow-samples`.

## Verified (source opened, 2026-12-04)
- pm_kisan: PIB doc 20 Jun 2026 (Rs 6,000/yr, 3 x 2,000, 23rd instalment) https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/jun/doc2026620898101.pdf
- namo_shetkari: Rs 6,000/yr (vikaspedia + Lokmat 18 Mar 2026). nsmny.mahait.org did not open.
- mjpjay: Rs 5 lakh/family/yr, universal, integrated with PM-JAY from 1 Jul 2024: https://zpyavatmal.gov.in/?p=7617
- ladki_bahin: Rs 1,500/month, 21-65, income <= 2.5 lakh: https://pune.gov.in/scheme/mukhyamantri-majhi-ladki-bahin-yojana/ ; annual e-KYC (Lokmat Oct 2025); new registrations reported halted (FPJ Jul 2025) -> do not promise new registration.

- pmfby: Rs 1 scheme ended 2025; farmer share 2/1.5/5% (ThePrint + Lokmat 29 Apr 2025); AgriStack ID + e-Pik Pahani (FPJ Jul 2025)
- crop_loan_interest: PIB PRID=2131988 (MISS FY 2025-26, 3 lakh, 7%, 4% prompt); state Panjabrao Deshmukh (Navbharat Jul 2026 + Deccan Herald)
- mahadbt_farmer: portal opened; Farmer ID mandatory, FCFS, pre-sanction
- crop_loss_relief: Revenue GR 30 Oct 2025 on cdnbbsr (DBT, banks must not adjust)

- gopinath_munde_accident: newsonair.gov.in 4 Dec 2025 (2 lakh / 1 lakh, MahaDBT) + 4 Aug 2026 (3-yr extension)
- magel_tyala_saur_pump: mahadiscom scheme_info page (10% / 5%, HP by acres)
- baliraja_free_power: Zee Biz + The Week Jul 2026 (7.5 HP, Apr 2024 to Mar 2029), no url (no official page opened)

- ambedkar_krishi_swavalamban: chanda.nic.in scheme page (amounts conflict with news -> left out)
- birsa_munda_krishi_kranti: zpsatara.gov.in/?p=7367 (Rs 4 lakh well) + Navbharat Oct 2025

- housing.ts all verified: pmay_g (PIB PRID=2043921 + zpsatara ?p=9006), pmay_u (pmaymis FAQ), ramai (?p=9134), shabari (?p=9130),
  modi_awas (zpsatara en/scheme/modi-awas...), yashwantrao_mukta_vasahat (?p=9117), ahilyadevi_holkar_gharkul (?p=9019), pdu_jaga_kharedi (amount left out)

- health.ts verified: pmjay (nha.gov.in/PM-JAY), mjpjay (zpyavatmal + jeevandayee), ayushman_vay_vandana (NHA FAQ pdf), cm_relief_fund (newsonair Apr 2026 + FPJ Apr 2026)

- women.ts verified: ladki_bahin, lek_ladki (zpsatara ?p=8588), pmmvy (nanded.gov.in/?p=36021), ujjwala (pmuy.gov.in), sukanya (indiapost savings page; age limits left out)
- Left out so far: Annapurna 3 free cylinders (2024 GR, current 2026 status not confirmed); Lakhpati Didi (no source opened)
- NOTE: WebSearch budget is exhausted in this run. Only WebFetch on URLs already seen works. Useful hubs: sjsa.maharashtra.gov.in pages,
  sas.mahait.org (SGNAY/Shravanbal details), zpsatara.gov.in scheme pages, mahadbt.maharashtra.gov.in.

- pension.ts verified (session 2): sgnay + shravanbal (https://sas.mahait.org/ + gadchiroli.gov.in/sanjay-gandhi-yojana/; Rs 1,500; divyang Rs 2,500 from Oct 2025
  only in news FPJ/Lokmat -> text says "higher amount"), indira_gandhi_pensions + nfbs (gadchiroli page, Rs 20,000), apy (PIB PRID=2259251, 9 May 2026)
- insurance.ts verified: pmjjby, pmsby (PIB PRID=2259251: 436 / 20, ages 18-50 / 18-70)
- workers.ts verified: bocw (mahabocw.in + pension GR 19 Jun 2025), eshram (PIB PRID=2303053), pm_sym (PIB PRID=2108082)
- Left out: domestic workers board (Act exists, current registration status not confirmed)
- WebSearch works again in session 2.

- business.ts verified: mudra (PIB 8 Apr 2026 pdf), svanidhi (pmindia 27 Aug 2025, till Mar 2030), vishwakarma (PIB 16 Sep 2025 pdf), cmegp (bankofmaharashtra.bank.in/cmegp
  + Lokmat 20 Nov 2025; service limit conflict left out), annasaheb_patil (GR 2017 on udyog.mahaswayam.gov.in; limits left out), stand_up_india (pmindia 11 Nov 2026, till Mar 2031)
- Left out: PMEGP (period 2021-22 to 2025-26; continuation in 2026-27 not confirmed on any official page)
- Lead for farmers: ThePrint reports a 2026 Maharashtra crop loan waiver ("third list of 3.51 lakh farmers") -> check if time allows.

- students.ts verified: post_matric (mahadbt list + PIB PRID=2294509; income limit kept general), girls_free_higher_education (dhepune FAQ pdf + mu.ac.in circular, GR 8 Jul 2024),
  shahu_fee_reimbursement + punjabrao_hostel_allowance (dhepune scholarshipinfon.pdf; hostel amounts illegible -> left out)
- Swadhar: only news (Navbharat 9 Jan 2026) found so far; official page not opened.

- Session 3: new cats appended (disability, seniors, youth, documents); new DOCS keys address, rc_removal.
- documents.ts verified: pmgkay (PIB PRID=2210211 31 Dec 2025 + PRID=1980689; dfpd NFS Amendment Bill 2026 notice: AAY 35 kg/household now, draft 7 kg/person capped 35 -> text "up to 35 kg"),
  ration_card (mahafood.gov.in/?p=291 services page -> RCMS; CSR Journal 19 Nov 2026 for papers; card types / income limits left out)
- disability.ts verified: udid (depwd UDID page + swavlambancard + newsonair 9 Dec 2025 Maharashtra mandate), adip (adip.depwd.gov.in FAQ + ADIP pdf + DMEO 2026-27 outlay)
- seniors.ts verified: rashtriya_vayoshri (PIB PRID=2226202 11 Feb 2026 + PIB pdf 28 Oct 2025: BPL or < 15,000/month), st_senior_concession (FPJ 17 Feb 2026 + Navbharat 2 Jan 2026;
  75+ free; 65-75 % only in one source -> left general; NCMC card from 1 Oct 2026 FPJ)
- women.ts: st_mahila_sanman added (Navbharat + FPJ: 50%; girls free pass Ahilyabai Holkar up to Class 12)
- Left out: Mukhyamantri Vayoshri (Rs 3,000; age cut-off 31 Dec 2023, no 2026 confirmation of new applications; nashik.gov.in/?p=30842, cdnbbsr status note Apr 2025)
- Lead: "Punyashlok Ahilyadevi Holkar karjmafi yojana 2026" (crop loan waiver) -> verify.
- farmers.ts: ahilyadevi_karjmukti added (newsonair.gov.in/mr 10 Aug 2026 official name + Scroll 3 Jun 2026 + Navbharat Jul/Aug 2026 + FPJ 31 Aug 2026; GR not opened)
- housing.ts: pm_surya_ghar added (New India Samachar Feb 2026 page35 + PIB pdf 13 Mar 2025; loan rate left out; new DOCS key electricity_bill)
- students.ts: swadhar added (sjsa scheme page updated 15.04.2025: 2.5 lakh, 50%, Rs 38,000 taluka; hmas.mahait.org; Navbharat 9 Jan 2026)
- health.ts: jsy_jssk added (PIB PRID=2239637 13 Mar 2026 + ZP Akola JSY sheet 22-09-2025 on cdnbbsr: 700 / 600 / 500 + zpsatara ?p=8978)
- Left out: CM Yuva Karya Prashikshan (GR 11 Mar 2025 on mahaswayam: 11 months, no further extension; 2026 status not confirmed)
- health.ts: pmndp_dialysis added (pmndp.mohfw.gov.in about-us + PIB pdf 12 Aug 2026)
- women.ts: umed_shg added (PIB PRID=2297764 11 Aug 2026 + umed.in 100-days pdf; per-group fund amounts left out)
- Left out again: Annapurna LPG (no official 2026 confirmation)
- workers.ts: vb_g_ram_g added (PIB pdf 11 May 2026: in force 1 Jul 2026, 125 days, MGNREGA repealed; newsonair 11 May 2026; Act 36 of 2025 on indiacode)
- housing.ts: pmay_g and ramai texts changed from "90 days of MGNREGA wages" to "rural job guarantee (earlier MGNREGA) wages" (Act Schedule I allows PMAY-G housing works)
- DOCS job_card label now "Rural job guarantee job card (earlier MGNREGA)"
- pension.ts: bal_sangopan added (Navbharat 12 Jun 2026 quoting DGIPR + Nagpur Today 8 Jun 2026: Rs 2,250/month; no official page -> no url)
- youth.ts: pm_internship (newsonair 22 Apr 2026 + AUD Delhi PMIS 2026 pdf + Business Standard 17 Mar 2026: 18-25, Rs 9,000; duration/income left out),
  pmkvy (PIB PRID=2291102 29 Jul 2026 + PIB pdf 14 Jul 2025 free training; age left out); new DOCS key college_noc
- students.ts: pm_vidyalaxmi added (PIB pdf 29 Jul 2026: 3% on loans up to 10 lakh for income < 8 lakh; CSIS up to 4.5 lakh)
- PMEGP still left out (newsonair 29 Oct 2026 shows subsidy release, but 2026-27 terms not confirmed). pmindia 11 Nov 2026: CGFMU for Mudra loans FY 2026-27 to 2030-31.
- New India Samachar Aug 2026 page8: PM-KISAN continued 2026-27 to 2030-31 (Rs 6,000/yr).
- disability.ts: divyang_vivah added (Dynamite News 19 Dec 2025 + India TV Dec 2025: 2.5 / 1.5 lakh, 40% UDID, within 1 year; GR not opened -> no url); DOCS marriage_cert
- Left out: domestic workers board, inter-caste marriage incentive (no current official terms found)
- women.ts ladki_bahin: re-check note added (Navbharat 4 Dec 2026: still Rs 1,500; Oct 2026 instalment funds GR 2 Dec 2026)
- students.ts: nmmss added (PIB PRID=2305633 1 Sep 2026: Rs 12,000/yr, income 3.5 lakh, 55%, NSP)
- farmers.ts: pm_kisan_maandhan added (DD News 16 Sep 2026: 18-40, 2 ha, Rs 3,000 after 60, spouse Rs 1,500, CSC); pm_kisan comment: continued 2026-27 to 2030-31
- health.ts: rbsk added (PIB PRID=2257617 3 May 2026 + RBSK 2.0 guidelines 2026 on nhm.gov.in); DOCS birth_child

## Next
Swadhar / minority scholarship if an official page opens; then disability (UDID), youth (Yuva Karya Prashikshan), more farmers / women / health (JSSK/JSY zpsatara pages).
