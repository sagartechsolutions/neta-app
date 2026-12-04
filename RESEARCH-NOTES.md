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

## Next (in this order)
tourism / pilgrimage, sports (kridangan, vyayamshala), library grants, school infra, health (NHM), solar, AIF / godown, lake / tree / disaster / CCTV, Human Development Mission.

## For a successor
- Run `npm run check:library -- --allow-samples` from the working copy before each commit.
- Never write a number that is not on an opened official page.
