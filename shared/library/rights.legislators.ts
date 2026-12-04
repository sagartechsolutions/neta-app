// Rights, powers and duties of MPs, MLAs, MLCs and ministers, and what the party and the anti-defection law ask of them.
// SAMPLE entry only (id starts with "sample_"): replaced by researched entries before release.
import { T, type RightsDoc } from './types';

export const RIGHTS_LEGISLATORS: RightsDoc[] = [
  {
    id: 'sample_mla', levels: ['mla'], title: T('Member of Legislative Assembly (MLA)', 'आमदार (विधानसभा सदस्य)', 'विधायक (विधानसभा सदस्य)'),
    law: T('Constitution of India', 'भारताचे संविधान', 'भारत का संविधान'),
    sections: [{ heading: T('Sample heading', 'नमुना शीर्षक', 'नमूना शीर्षक'), points: [T('Sample point.', 'नमुना मुद्दा.', 'नमूना बिंदु.')] }],
    sources: [{ label: 'sample', url: 'https://legislative.gov.in' }], checkedOn: '2026-12-04',
  },
];
