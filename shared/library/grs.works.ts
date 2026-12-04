// GRs on funds, development works, protocol and office procedure.
// SAMPLE entry only (id starts with "sample_"): replaced by verified entries before release.
import { T, type LibGr } from './types';

export const GRS_WORKS: LibGr[] = [
  {
    id: 'sample_gr', doc_type: 'gr', topic: 'mla_mp_funds', department: T('Planning Department', 'नियोजन विभाग', 'नियोजन विभाग'),
    title: T('Sample GR title', 'नमुना शासन निर्णय', 'नमूना शासन निर्णय'), gr_no: 'SAMPLE-0000', gr_date: '2016-07-12',
    summary: T('Sample summary.', 'नमुना सारांश.', 'नमूना सारांश.'), url: 'https://gr.maharashtra.gov.in', verifiedFrom: 'sample', checkedOn: '2026-12-04',
  },
];
