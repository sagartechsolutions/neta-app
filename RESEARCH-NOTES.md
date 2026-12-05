# Research notes: citizen schemes (r-citizen) -- delete in the last commit

Layout: `shared/library/citizenSchemes.ts` keeps DOCS, SCHEME_CATS, Scheme type, schemeText; entries live in
`shared/library/schemes/<cat>.ts`. Each entry has a `// Source:` comment with the link opened and the check date.
Validator for doc keys / keywords: see scratchpad vcheck.ts (not committed); `npm run check:library -- --allow-samples`.

## Verified (source opened, 2026-12-04)
- pm_kisan: PIB doc 20 Jun 2026 (Rs 6,000/yr, 3 x 2,000, 23rd instalment) https://static.pib.gov.in/WriteReadData/specificdocs/documents/2026/jun/doc2026620898101.pdf
- namo_shetkari: Rs 6,000/yr (vikaspedia + Lokmat 18 Mar 2026). nsmny.mahait.org did not open.
- mjpjay: Rs 5 lakh/family/yr, universal, integrated with PM-JAY from 1 Jul 2024: https://zpyavatmal.gov.in/?p=7617
- ladki_bahin: Rs 1,500/month, 21-65, income <= 2.5 lakh: https://pune.gov.in/scheme/mukhyamantri-majhi-ladki-bahin-yojana/ ; annual e-KYC (Lokmat Oct 2025); new registrations reported halted (FPJ Jul 2025) -> do not promise new registration.

## Next
Re-verify the rest of the 21, then add new schemes by category.
