// Constituency and area page (Round 5, positions part). For now a stub: its menu item is hidden, so nobody opens it yet.
import { Link } from 'react-router-dom';
import { MapPinned } from 'lucide-react';
import { Empty, PageHeader } from '../components/ui';
import { useOffice, useSession } from '../lib/session';
import { T, type Lang } from '../../shared/library/types';

const W = {
  title: T('Constituency & area', 'मतदारसंघ व क्षेत्र', 'निर्वाचन क्षेत्र और इलाका'),
  soon: T('This page is coming soon.', 'हे पान लवकरच येत आहे.', 'यह पेज जल्द आ रहा है.'),
  home: T('Go to home', 'मुख्य पानावर जा', 'मुख्य पेज पर जाएँ'),
};

export function AreaPage() {
  const { lang } = useSession();
  const { base } = useOffice();
  const L: Lang = lang === 'mr' || lang === 'hi' ? lang : 'en';
  return (
    <div>
      <PageHeader title={W.title[L]} icon={<MapPinned />} />
      <Empty icon={<MapPinned size={22} />} action={<Link to={base} className="btn-outline">{W.home[L]}</Link>}>{W.soon[L]}</Empty>
    </div>
  );
}
