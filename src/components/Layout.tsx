import { useMemo, useState } from 'react';
import { NavLink, Outlet, useNavigate, useParams, Navigate } from 'react-router-dom';
import { api, type Role } from '../lib/api';
import { OfficeContext, useSession } from '../lib/session';
import { APP_NAME } from '../config';
import { MODULES } from '../../shared/modules';

type NavItem = { to: string; label: string; icon: string; roles?: Role[]; levels?: string[] };
const NAV: { group: string; items: NavItem[] }[] = [
  { group: 'Office', items: [
    { to: '', label: 'Dashboard', icon: '◧' },
    { to: 'issues', label: 'Issues & grievances', icon: '⚑' },
    { to: 'darbar', label: 'Janata Darbar', icon: '☰' },
    { to: 'tasks', label: 'Tasks', icon: '✓' },
    { to: 'events', label: 'Calendar & events', icon: '◷' },
    { to: 'reports', label: 'Reports', icon: '▤', roles: ['leader', 'pa', 'staff'] },
  ] },
  { group: 'Work', items: [
    { to: 'works', label: 'Development works', icon: '⚒' },
    { to: 'documents', label: 'Inward / outward', icon: '⇄', roles: ['leader', 'pa', 'staff', 'accountant'] },
    { to: 'letters', label: 'Letters', icon: '✉', roles: ['leader', 'pa', 'staff'] },
    { to: 'ai', label: 'AI assistant', icon: '✦' },
  ] },
  { group: 'People', items: [
    { to: 'citizens', label: 'Citizens', icon: '☺' },
    { to: 'karyakartas', label: 'Karyakartas', icon: '⚇', roles: ['leader', 'pa', 'staff'] },
    { to: 'officers', label: 'Officer contacts', icon: '☏' },
    { to: 'team', label: 'Team', icon: '⚙' },
  ] },
  { group: 'Finance', items: [
    { to: 'ledger', label: 'Cash book', icon: '₹', roles: ['leader', 'accountant'] },
    { to: 'tijori', label: 'Tijori', icon: '🔒' },
  ] },
  { group: 'Election', items: [] },
  { group: 'Outreach', items: [
    { to: 'messages', label: 'Messages', icon: '💬', roles: ['leader', 'pa', 'staff'] },
    { to: 'citizen-link', label: 'Citizen complaint link', icon: '▣', roles: ['leader', 'pa'] },
  ] },
  { group: 'Assembly & party', items: [] },
  { group: 'Personal', items: [] },
];
for (const m of MODULES) {
  const g = NAV.find((x) => x.group === m.group)!;
  const items = g.items;
  const item = { to: `m/${m.id}`, label: m.title, icon: m.icon, roles: m.read === 'all' ? undefined : m.read, levels: m.levels };
  if (m.group === 'Finance') items.splice(items.length - 1, 0, item); else items.push(item);
}

export function Layout() {
  const { officeId } = useParams();
  const { me, refresh, t, lang, setLang } = useSession();
  const nav = useNavigate();
  const [open, setOpen] = useState(false);
  const office = me?.offices?.find((o) => o.id === officeId && o.active);
  const ctx = useMemo(() => office && {
    office, role: office.role, base: `/o/${office.id}`,
    can: (roles: Role[]) => roles.includes(office.role),
  }, [office]);

  if (!office || !ctx) return <Navigate to="/" replace />;
  const active = me!.offices!.filter((o) => o.active);

  const sidebar = (
    <nav className="flex h-full flex-col gap-4 overflow-y-auto p-3">
      <div className="flex items-center gap-2 px-2 pt-1">
        <img src="/favicon.svg" className="h-7 w-7" alt="" />
        <span className="font-semibold text-slate-900">{APP_NAME}</span>
      </div>
      {active.length > 1 ? (
        <select className="input" value={office.id} onChange={(e) => { nav(`/o/${e.target.value}`); setOpen(false); }}>
          {active.map((o) => <option key={o.id} value={o.id}>{o.name}</option>)}
        </select>
      ) : (
        <div className="rounded-lg bg-brand-50 px-3 py-2">
          <div className="truncate text-sm font-medium text-brand-900">{office.name}</div>
          <div className="text-xs capitalize text-brand-700">{office.role === 'pa' ? 'PA' : office.role}</div>
        </div>
      )}
      {NAV.map((g) => {
        const items = g.items.filter((i) => (!i.roles || i.roles.includes(office.role)) && (!i.levels || i.levels.includes(office.level)));
        if (!items.length) return null;
        return (
          <div key={g.group}>
            <div className="px-2 pb-1 text-[11px] font-semibold uppercase tracking-wider text-slate-400">{t(g.group)}</div>
            {items.map((i) => (
              <NavLink
                key={i.to}
                end={i.to === ''}
                to={`/o/${office.id}/${i.to}`}
                onClick={() => setOpen(false)}
                className={({ isActive }) => `flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-sm ${isActive ? 'bg-brand-600 text-white' : 'text-slate-700 hover:bg-slate-100'}`}
              >
                <span className="w-4 text-center opacity-80">{i.icon}</span>
                {t(i.label)}
              </NavLink>
            ))}
          </div>
        );
      })}
      <div className="mt-auto space-y-2 border-t border-slate-200 pt-3">
        <div className="flex gap-1 px-1">
          {[['en', 'EN'], ['mr', 'मराठी'], ['hi', 'हिंदी']].map(([k, l]) => (
            <button key={k} className={`chip cursor-pointer ${lang === k ? 'bg-brand-600 text-white' : 'bg-slate-100 text-slate-600'}`} onClick={() => setLang(k)}>{l}</button>
          ))}
        </div>
        <NavLink to={`/o/${office.id}/settings`} onClick={() => setOpen(false)} className="block rounded-lg px-2 py-1.5 text-sm text-slate-700 hover:bg-slate-100">⚙ {t('Settings')}</NavLink>
        <button className="w-full rounded-lg px-2 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-100" onClick={() => nav('/start')}>＋ Create or join another office</button>
        <button className="w-full rounded-lg px-2 py-1.5 text-left text-sm text-slate-700 hover:bg-slate-100" onClick={async () => { await api.post('/auth/logout'); await refresh(); nav('/'); }}>
          ⎋ {t('Log out')} <span className="text-xs text-slate-400">({me?.user?.full_name})</span>
        </button>
      </div>
    </nav>
  );

  return (
    <OfficeContext.Provider value={ctx}>
      <div className="flex h-full">
        <aside className="no-print hidden w-60 shrink-0 border-r border-slate-200 bg-white lg:block">{sidebar}</aside>
        {open && (
          <div className="no-print fixed inset-0 z-40 bg-slate-900/40 lg:hidden" onClick={() => setOpen(false)}>
            <aside className="h-full w-72 bg-white" onClick={(e) => e.stopPropagation()}>{sidebar}</aside>
          </div>
        )}
        <div className="flex min-w-0 flex-1 flex-col">
          <header className="no-print flex items-center gap-3 border-b border-slate-200 bg-white px-4 py-2.5 lg:hidden">
            <button className="btn-ghost px-2 text-lg" onClick={() => setOpen(true)} aria-label="Menu">☰</button>
            <span className="truncate font-medium">{office.name}</span>
          </header>
          <main className="flex-1 overflow-y-auto p-4 sm:p-6">
            <div className="mx-auto max-w-6xl">
              <Outlet />
            </div>
          </main>
        </div>
      </div>
    </OfficeContext.Provider>
  );
}
