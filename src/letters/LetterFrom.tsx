// "Letter from" (Round 5, positions part): the posts a letter is written as, 1 to 3, as plain checkboxes, shown only when
// the leader has 2 or more posts. Also the line under "Print letterhead" that tells which paper the post uses. The copy
// PDF, WhatsApp and Word files are made from is `copyDoc` in lib/profile.ts.
import { Link } from 'react-router-dom';
import type { OfficeRef } from '../lib/api';
import { areaLine, livePosts, paperOf, postTitle, rememberLetterPosts, type OfficeProfile } from '../lib/profile';
import { T, type Lang } from '../../shared/library/types';
import type { LetterDoc } from './model';

const W = {
  from: T('Letter from', 'पत्र कोणत्या पदाने', 'पत्र किस पद से'),
  pick: T('Tick 1 to 3 posts. Two or three go together on one letterhead.', '1 ते 3 पदे निवडा. दोन-तीन पदे एकाच लेटरहेडवर येतात.', '1 से 3 पद चुनें. दो-तीन पद एक ही लेटरहेड पर आते हैं.'),
  merged: (post: string) => T(
    `On printed paper only ${post} is at the top (it is printed on the paper); the other posts are in the signature lines.`,
    `छापील कागदावर वर फक्त ${post} (ते कागदावर छापलेले आहे); इतर पदे सहीखालील ओळींमध्ये येतात.`,
    `छपे काग़ज़ पर ऊपर केवल ${post} (वह काग़ज़ पर छपा है); बाक़ी पद हस्ताक्षर की पंक्तियों में आते हैं.`,
  ),
  locked: T('The posts cannot be changed once the letter has its outward number.', 'जावक क्रमांक मिळाल्यानंतर पदे बदलता येत नाहीत.', 'जावक क्रमांक मिलने के बाद पद नहीं बदले जा सकते.'),
  printed: (cm: string) => T(`This post uses printed letterhead paper. Text starts ${cm} cm from the top.`, `हे पद छापील लेटरहेड कागद वापरते. मजकूर वरून ${cm} सेमीवर सुरू होतो.`, `यह पद छपा लेटरहेड काग़ज़ इस्तेमाल करता है. मजमून ऊपर से ${cm} सेमी पर शुरू होता है.`),
  plain: T('This post uses plain paper: the app prints the letterhead.', 'हे पद साधा कागद वापरते: ॲप लेटरहेड छापते.', 'यह पद सादा काग़ज़ इस्तेमाल करता है: ऐप लेटरहेड छापता है.'),
  change: T('Change', 'बदला', 'बदलें'),
};

/** The posts ticked on a letter (old letters: the office's first post). */
const idsOf = (d: LetterDoc) => (d.post_ids?.length ? d.post_ids : ['p0']);

export function LetterFrom({ doc, office, profile, L, locked, onChange }: {
  doc: LetterDoc; office: OfficeRef; profile: OfficeProfile; L: Lang; locked: boolean; onChange: (ids: string[]) => void;
}) {
  const posts = livePosts(office, profile);
  if (posts.length < 2) return null;
  const ids = idsOf(doc);
  const toggle = (id: string, on: boolean) => {
    const want = on ? [...ids, id] : ids.filter((x) => x !== id);
    const next = posts.map((p) => p.id).filter((x) => want.includes(x));
    if (!next.length || next.length > 3) return;
    rememberLetterPosts(office.id, next);
    onChange(next);
  };
  const first = posts.find((p) => p.id === ids[0]);
  return (
    <section>
      <div className="mb-2"><h3 className="text-xs font-semibold uppercase tracking-wider text-slate-500">{W.from[L]}</h3></div>
      <div className="space-y-0.5">
        {posts.map((p) => {
          const on = ids.includes(p.id);
          const off = locked || (on ? ids.length === 1 : ids.length >= 3);
          return (
            <label key={p.id} className={`flex min-h-11 items-center gap-3 rounded-lg px-1 text-sm ${off ? '' : 'cursor-pointer hover:bg-slate-50'}`}>
              <input type="checkbox" checked={on} disabled={off} onChange={(e) => toggle(p.id, e.target.checked)} />
              <span className="min-w-0"><span className="font-medium text-slate-800">{postTitle(p, L)}</span>{areaLine(p, L) && <span className="block text-xs text-slate-500">{areaLine(p, L)}</span>}</span>
            </label>
          );
        })}
      </div>
      <p className="mt-1 text-xs text-slate-500">{locked ? W.locked[L] : W.pick[L]}</p>
      {ids.length > 1 && !doc.show_letterhead && first && <p className="mt-1 rounded-lg bg-amber-50 px-2.5 py-1.5 text-xs text-amber-900">{W.merged(postTitle(first, L))[L]}</p>}
    </section>
  );
}

/**
 * Under "Print letterhead": the paper of the letter's (first) post, with a link to change it for those who may change the
 * letterhead (`canChange`: Settings › Letterhead, leader and PA). Old letters: nothing.
 */
export function PaperHint({ doc, profile, office, L, canChange = true }: { doc: LetterDoc; profile: OfficeProfile; office: OfficeRef; L: Lang; canChange?: boolean }) {
  if (!doc.post_ids?.length) return null;
  const paper = paperOf(profile, doc.post_ids[0]);
  return (
    <p className="pl-7 text-xs text-slate-600">
      {paper.printed ? W.printed((paper.top_mm / 10).toFixed(1))[L] : W.plain[L]}{' '}
      {canChange && <Link to={`/o/${office.id}/settings?tab=letterhead&post=${doc.post_ids[0]}`} className="inline-flex min-h-8 items-center font-medium text-brand-700 hover:underline">{W.change[L]}</Link>}
    </p>
  );
}
