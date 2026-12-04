// RTI Act 2005 time limits, used by the server (pending list) and the screens.
// Reply: 30 days (48 hours when life or liberty is involved), plus 5 days when filed through an APIO.
// First appeal: within 30 days of the reply or of the reply falling due. The appellate authority decides in 30 days (45 at most).
// Second appeal to the Information Commission: within 90 days of the first appeal order or of it falling due.

export const RTI_STATUS = ['draft', 'filed', 'transferred', 'reply_received', 'info_incomplete', 'first_appeal', 'first_appeal_decided', 'second_appeal', 'closed'] as const;

// status, application_date, reply_date, first_appeal_date, first_appeal_order_date, life_liberty, via_apio
export type RtiLike = Record<string, unknown>;

export type RtiStep = { what: 'reply' | 'first_appeal' | 'faa_decision' | 'second_appeal' | 'commission' | 'none'; due: string | null; note: string };

export function addDays(iso: string, n: number): string {
  const d = new Date(iso.slice(0, 10) + 'T00:00:00Z');
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

const s = (v: unknown) => (typeof v === 'string' && v ? v.slice(0, 10) : '');

/** What happens next for an RTI application and by when. `today` is YYYY-MM-DD. */
export function rtiNext(r: RtiLike, today: string): RtiStep {
  const st = String(r.status || 'filed');
  const filed = s(r.application_date);
  if (st === 'closed') return { what: 'none', due: null, note: 'Closed' };
  if (st === 'draft' || !filed) return { what: 'none', due: null, note: 'Not filed yet' };
  if (st === 'filed' || st === 'transferred') {
    const replyDue = addDays(filed, (Number(r.life_liberty) ? 2 : 30) + (Number(r.via_apio) || st === 'transferred' ? 5 : 0));
    if (today <= replyDue) return { what: 'reply', due: replyDue, note: 'Reply due from the Public Information Officer' };
    return { what: 'first_appeal', due: addDays(replyDue, 30), note: 'No reply in time. File the first appeal' };
  }
  if (st === 'reply_received' || st === 'info_incomplete') {
    const rd = s(r.reply_date) || filed;
    return { what: 'first_appeal', due: addDays(rd, 30), note: st === 'info_incomplete' ? 'Information incomplete. File the first appeal' : 'First appeal possible if not satisfied' };
  }
  if (st === 'first_appeal') {
    const fa = s(r.first_appeal_date) || today;
    const decision = addDays(fa, 30);
    if (today <= addDays(fa, 45)) return { what: 'faa_decision', due: decision, note: 'First appeal decision due (can extend to 45 days)' };
    return { what: 'second_appeal', due: addDays(fa, 45 + 90), note: 'No decision in time. File the second appeal' };
  }
  if (st === 'first_appeal_decided') {
    const od = s(r.first_appeal_order_date) || today;
    return { what: 'second_appeal', due: addDays(od, 90), note: 'Second appeal to the Information Commission possible' };
  }
  if (st === 'second_appeal') return { what: 'commission', due: null, note: 'With the Information Commission' };
  return { what: 'none', due: null, note: '' };
}
