import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SessionProvider, useSession } from './lib/session';
import { Layout } from './components/Layout';
import { PrintHost, Spinner, Toaster } from './components/ui';
import { AuthPage } from './pages/Auth';
import { Onboarding } from './pages/Onboarding';
import { Dashboard } from './pages/Dashboard';
import { IssueDetail, IssuesPage } from './pages/Issues';
import { CitizensPage, DarbarPage, DocumentsPage, EventsPage, LedgerPage, OfficersPage, TasksPage } from './pages/Records';
import { KaryakartasPage } from './pages/Karyakartas';
import { AiPage } from './pages/Ai';
import { TijoriPage } from './pages/Tijori';
import { TeamPage } from './pages/Team';
import { ModuleRoute } from './pages/ModulePage';
import { CitizenLinkPage, MessagesPage, PublicPortal, ReportsPage } from './pages/Outreach';
import { lazy, Suspense, useEffect, type ComponentType } from 'react';
import { plansShown } from './lib/phone';
import { MobileGate, StepupHost } from './components/Security';
import { ViewerHost } from './components/Viewer';
import { OfflineHost } from './components/Offline';

// Bigger screens load when first opened, so the app starts fast on phones.
const lazyPage = (load: () => Promise<{ default: ComponentType }>) => {
  const C = lazy(load);
  return function LazyPage() { return <Suspense fallback={<Spinner />}><C /></Suspense>; };
};
const LettersPage = lazyPage(() => import('./letters/LettersPage').then((m) => ({ default: m.LettersPage })));
const LetterComposer = lazyPage(() => import('./letters/Composer').then((m) => ({ default: m.LetterComposer })));
const ScanPage = lazyPage(() => import('./scan/ScanPage').then((m) => ({ default: m.ScanPage })));
const AdminPage = lazyPage(() => import('./pages/admin/AdminPage').then((m) => ({ default: m.AdminPage })));
const BillingPage = lazyPage(() => import('./pages/Billing').then((m) => ({ default: m.BillingPage })));
const SettingsPage = lazyPage(() => import('./pages/Settings').then((m) => ({ default: m.SettingsPage })));
const ProjectsPage = lazyPage(() => import('./projects/ProjectsPage').then((m) => ({ default: m.ProjectsPage })));
const ProjectDetail = lazyPage(() => import('./projects/ProjectDetail').then((m) => ({ default: m.ProjectDetail })));
const DepartmentsPage = lazyPage(() => import('./pages/Departments').then((m) => ({ default: m.DepartmentsPage })));
const DepartmentView = lazyPage(() => import('./pages/Departments').then((m) => ({ default: m.DepartmentView })));
const PendingPage = lazyPage(() => import('./pages/Pending').then((m) => ({ default: m.PendingPage })));
const RtiPage = lazyPage(() => import('./pages/Rti').then((m) => ({ default: m.RtiPage })));
const GrsPage = lazyPage(() => import('./pages/Grs').then((m) => ({ default: m.GrsPage })));
const FundsPage = lazyPage(() => import('./pages/Funds').then((m) => ({ default: m.FundsPage })));
const SchemeGuidePage = lazyPage(() => import('./pages/Funds').then((m) => ({ default: m.SchemeGuidePage })));
const SchemeFinderPage = lazyPage(() => import('./pages/SchemeFinder').then((m) => ({ default: m.SchemeFinderPage })));
const RightsPage = lazyPage(() => import('./pages/Rights').then((m) => ({ default: m.RightsPage })));
// Round 5 pages: the area page (side menu item for those who read works) and the invitation link page.
const AreaPage = lazyPage(() => import('./pages/Area').then((m) => ({ default: m.AreaPage })));
const PrivacyPage = lazyPage(() => import('./pages/Legal').then((m) => ({ default: m.PrivacyPage })));
const DeleteAccountPage = lazyPage(() => import('./pages/Legal').then((m) => ({ default: m.DeleteAccountPage })));
const JoinPage = lazyPage(() => import('./pages/Join').then((m) => ({ default: m.JoinPage })));

// Old links to "Development works" open the new Projects screen.
function WorksRedirect() {
  const open = new URLSearchParams(location.search).get('open');
  return <Navigate to={open ? `../projects/${open}` : '../projects'} relative="path" replace />;
}

function Home() {
  const { me } = useSession();
  const first = me?.offices?.find((o) => o.active);
  // The spinner stays up while the office's first screen is being prepared: on a slow phone the page was empty for seconds.
  return first ? <><Spinner /><Navigate to={`/o/${first.id}`} replace /></> : <Onboarding />;
}

function Routed() {
  const { me, loading, refresh } = useSession();
  useEffect(() => {
    const h = () => { refresh(); };
    window.addEventListener('neta:phone-required', h);
    return () => window.removeEventListener('neta:phone-required', h);
  }, [refresh]);
  const pub = location.pathname.match(/^\/p\/([\w-]+)$/);
  if (pub) return <PublicPortal code={pub[1]} />;
  // Open to everyone, signed in or not: the Play Store listing links to both.
  if (/^\/privacy\/?$/.test(location.pathname)) return <PrivacyPage />;
  // Opened out of sight by the Android app, only to upload what waits on the phone (lib/offline.ts does that).
  if (loading || location.search === '?sync=1') return <Spinner />;
  if (/^\/delete-account\/?$/.test(location.pathname)) return <DeleteAccountPage />;
  if (!me?.user) return <AuthPage />;
  if (!me.user.phone) return <MobileGate />;
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/start" element={<Onboarding />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="/join" element={<JoinPage />} />
      <Route path="/o/:officeId" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="issues" element={<IssuesPage />} />
        <Route path="issues/:issueId" element={<IssueDetail />} />
        <Route path="darbar" element={<DarbarPage />} />
        <Route path="citizens" element={<CitizensPage />} />
        <Route path="works" element={<WorksRedirect />} />
        <Route path="projects" element={<ProjectsPage />} />
        <Route path="projects/:projectId" element={<ProjectDetail />} />
        <Route path="area" element={<AreaPage />} />
        <Route path="departments" element={<DepartmentsPage />} />
        <Route path="departments/view" element={<DepartmentView />} />
        <Route path="pending" element={<PendingPage />} />
        <Route path="rti" element={<RtiPage />} />
        <Route path="grs" element={<GrsPage />} />
        <Route path="funds" element={<FundsPage />} />
        <Route path="scheme-guide" element={<SchemeGuidePage />} />
        <Route path="scheme-finder" element={<SchemeFinderPage />} />
        <Route path="rights" element={<RightsPage />} />
        <Route path="documents" element={<DocumentsPage />} />
        <Route path="letters" element={<LettersPage />} />
        <Route path="letters/:letterId" element={<LetterComposer />} />
        <Route path="scan" element={<ScanPage />} />
        <Route path="ai" element={<AiPage />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="karyakartas" element={<KaryakartasPage />} />
        <Route path="officers" element={<OfficersPage />} />
        <Route path="ledger" element={<LedgerPage />} />
        <Route path="tijori" element={<TijoriPage />} />
        <Route path="team" element={<TeamPage />} />
        <Route path="settings" element={<SettingsPage />} />
        <Route path="billing" element={plansShown() ? <BillingPage /> : <Navigate to=".." relative="path" replace />} />
        <Route path="reports" element={<ReportsPage />} />
        <Route path="messages" element={<MessagesPage />} />
        <Route path="citizen-link" element={<CitizenLinkPage />} />
        <Route path="m/:moduleId" element={<ModuleRoute />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <SessionProvider>
      <BrowserRouter>
        <Routed />
      </BrowserRouter>
      <Toaster />
      <PrintHost />
      <StepupHost />
      <ViewerHost />
      <OfflineHost />
    </SessionProvider>
  );
}
