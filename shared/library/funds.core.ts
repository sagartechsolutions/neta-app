// Funds every elected representative works with: their own development fund, the district plan and local-body grants.
// SAMPLE entries only (ids start with "sample_"): replaced by researched, source-checked entries before release.
import { T, type FundScheme } from './types';

export const FUNDS_CORE: FundScheme[] = [
  {
    id: 'sample_mla_lad', name: T('MLA Local Development Programme', 'आमदार स्थानिक विकास कार्यक्रम', 'विधायक स्थानीय विकास कार्यक्रम'),
    short: T('MLA fund', 'आमदार निधी', 'विधायक निधि'), kind: 'own_fund', scope: 'maharashtra',
    department: T('Planning Department', 'नियोजन विभाग', 'नियोजन विभाग'), area: ['rural', 'urban'],
    works: ['internal_road', 'drainage', 'street_light', 'community_hall', 'school_building', 'water_tank', 'gym', 'crematorium', 'bus_shelter'],
    about: T('Sample text.', 'नमुना मजकूर.', 'नमूना पाठ.'),
    ownFundOf: ['mla', 'mlc'], whoRecommends: T('The MLA / MLC', 'आमदार', 'विधायक'),
    sanctionedBy: T('District Collector (District Planning Officer)', 'जिल्हाधिकारी (जिल्हा नियोजन अधिकारी)', 'जिलाधिकारी (जिला नियोजन अधिकारी)'),
    steps: [T('Sample step.', 'नमुना पायरी.', 'नमूना चरण.')], papers: [T('Sample paper.', 'नमुना कागद.', 'नमूना कागज़.')],
    sourceUrl: 'https://plan.maharashtra.gov.in', sourceNote: 'sample', checkedOn: '2026-12-04',
  },
];
