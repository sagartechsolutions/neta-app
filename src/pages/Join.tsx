// Joining an office from an invitation link (Round 5, team part; the link is /join#<code>). For now a stub: no link
// points here yet.
import { Link } from 'react-router-dom';
import { UserPlus } from 'lucide-react';
import { useSession } from '../lib/session';
import { T, type Lang } from '../../shared/library/types';

const W = {
  title: T('Join an office', 'कार्यालयात सामील व्हा', 'कार्यालय से जुड़ें'),
  soon: T('This page is coming soon.', 'हे पान लवकरच येत आहे.', 'यह पेज जल्द आ रहा है.'),
  home: T('Go to home', 'मुख्य पानावर जा', 'मुख्य पेज पर जाएँ'),
};

export function JoinPage() {
  const { lang } = useSession();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  return (
    <div className="flex min-h-full items-center justify-center bg-mesh p-4">
      <div className="card w-full max-w-md space-y-4 p-6 text-center shadow-lg">
        <div className="icon-badge mx-auto h-11 w-11"><UserPlus size={20} /></div>
        <h2 className="text-lg font-semibold text-slate-900">{W.title[L]}</h2>
        <p className="text-sm text-slate-500">{W.soon[L]}</p>
        <Link to="/" className="btn-primary">{W.home[L]}</Link>
      </div>
    </div>
  );
}
