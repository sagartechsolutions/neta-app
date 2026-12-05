# r-sector running notes (delete in the last commit)

File: `shared/library/funds.sector.ts` imports the group files in `shared/library/funds/sector.*.ts`.

## Done and verified (source opened on 2026-12-04)
- `sc_vasti_vikas` (sector.sc.ts). Source opened: socialwelfare.maharashtra.gov.in scheme page (updated 27.06.2025). Slabs 4/10/16/24/30/40 lakh and priority order confirmed. Proposal route seen on sjsa.maharashtra.gov.in scheme page, papers on Kolhapur ZP sheet.
- `ambedkar_samajik_vikas` (sector.sc.ts). Source opened: sjsa.maharashtra.gov.in scheme page (updated 13.04.2025). Works list and who-recommends confirmed.
- `thakkar_bappa_adivasi_vasti` (sector.tribal_tanda.ts). Source opened: chanda.nic.in other-departments page. Works list, 5-year rule, GR date 3 Feb 2023 confirmed. Slab amounts not on the page, so not written.
- `vasantrao_naik_tanda_vasti` (sector.tribal_tanda.ts). Source opened: obcbahujankalyan.maharashtra.gov.in scheme page (updated 13.08.2025). Works, slabs 15/20/25 lakh, Collector committee confirmed.
- `sant_sevalal_tanda_samruddhi` (sector.tribal_tanda.ts). Source opened: RDD GR dated 5 Jan 2026 on cdnbbsr.s3waas.gov.in. Name printed there: "संत सेवालाल महाराज बंजारा/लभाणा तांडा समृध्दी योजना".

- `minority_gramin_kshetra_vikas` (sector.minority.ts). Source opened: Kolhapur ZP scheme sheet PDF (GR 22.09.2015). No limit on the sheet, none written.
- `minority_nagari_kshetra_vikas`. Source opened: mdd.maharashtra.gov.in "नागरी क्षेत्रविकास" page (updated 21.08.2025). Limits 20/15/10 lakh, 10 percent rule, papers confirmed.
- `pmjvk`. Sources opened: Lok Sabha USQ 2951 of 06.08.2025, Ministry Citizens' Charter May 2025, mdd PMJVK page.
- `divyang_5_percent_nidhi` (sector.social.ts). Sources opened: divyangsahayak.maharashtra.gov.in GR list, RDD GR 25.06.2018, UDD GR 30.09.2022. Senior citizen centre scheme: no official scheme page found, left out.

- `vyayamshala_vikas_anudan` and `kridangan_vikas_anudan` (sector.sports.ts). Sources opened: GR 8 Jan 2019 + corrigendum 26 Feb 2019 (gym, ₹ 7 lakh), GR 7 Sep 2019 (playground, ₹ 7 lakh + ₹ 3 lakh equipment), both PDFs listed on mahasports.maharashtra.gov.in/en/documents/ (pages 2 and 6). No later revision found.
- `pm_surya_ghar_model_solar_village` (sector.energy_farm.ts). Sources opened: PIB release 12 Aug 2024 (static.pib.gov.in doc2024812373601.pdf), NIS 1-15 Feb 2026 page 35. Revised July 2025 guideline details from energetica-india and solarquarter (agree).
- `agriculture_infrastructure_fund` (sector.energy_farm.ts). Sources opened: agriinfra.dac.gov.in, AIF guidelines Jan 2023 (gobardhan.sbm.gov.in copy), Tenkasi district press release July 2026 (still active). News says extended to March 2027 (one source only, not written).
- Khelo India: revamped scheme approved by Cabinet 31 July 2026 (PIB cabinet brief) but no operational guideline for local facilities yet. Left out.
- `maha_destination_development` (sector.tourism.ts). Source opened: Tourism Policy 2024 English PDF, section 21 and Annexure A (Collector initiates, SSMC under Tourism Secretary, not-admissible list). June 2025 amended copy still has the programme.
- `nagar_van_yojana` (sector.environment.ts). Sources opened: NVY guidelines on nationalcampa.nic.in; Lok Sabha USQ 936 of 10 Feb 2025 (in operation up to 2026-27, Maharashtra 9 projects).
- `prashad_central` (sector.tourism.ts). Sources opened: tourism.gov.in release 9 Feb 2026 (components, ongoing), USQ 2693 of 9 Mar 2026 (proposals from States).
- `nhm_district_health_plan` (sector.health.ts). Source opened: NHM PIP Guidance Note FY 2026-27 (ncdc.mohfw.gov.in): MPs, MLAs, PRIs to be consulted before DHAP; infra to be minimised.
- Left out so far: Regional Tourism Development Scheme itself (portal mahartds does not open, no GR found); lake conservation (only 2013 status paper, projects cancelled per news); SDMF (15th FC period 2021-26 ended, no 2026-27 rule found); Samagra Shiksha (2021-26 period ended, no 2026 continuation found); Human Development Programme (only desk lists found); RRRLF library help (route in Maharashtra not confirmed); Khelo India revamp (no local guideline yet); CCTV via district plan (scheme "गृह विभागाच्या निवडक प्रयोजनांसाठी योजना", base GR 24 Feb 2022 not found, only corrigendum 27 May 2025 on mahapolice.gov.in).

## Facts found for everyone
- Since 24 June 2026 several Mantralaya departments were split (AIR news 9 June 2026; dropdown on gr.maharashtra.gov.in/1145/Government-Resolutions): Sports Department (क्रीडा विभाग), Tourism Department (पर्यटन विभाग), Energy (ऊर्जा विभाग), Agriculture (कृषी विभाग), Marketing (पणन विभाग), Relief and Rehabilitation (मदत व पुनर्वसन विभाग), Forest (वन विभाग), School Education (शालेय शिक्षण विभाग), Cultural Affairs.
- mahartds.maharashtra.gov.in (Regional Tourism scheme portal) and sports.maharashtra.gov.in do not open from here (robots). Sports site that opens: mahasports.maharashtra.gov.in.

## Next (in this order)
tourism / pilgrimage (portal did not open, try district pages), library grants, school infra, health (NHM), solar, AIF / godown, lake / tree / disaster / CCTV, Human Development Mission.

## For a successor
- Run `npm run check:library -- --allow-samples` from the working copy before each commit.
- Never write a number that is not on an opened official page.
