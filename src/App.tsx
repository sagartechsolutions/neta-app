import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SessionProvider, useSession } from './lib/session';
import { Layout } from './components/Layout';
import { Spinner } from './components/ui';
import { AuthPage } from './pages/Auth';
import { Onboarding } from './pages/Onboarding';
import { Dashboard } from './pages/Dashboard';
import { IssueDetail, IssuesPage } from './pages/Issues';
import { CitizensPage, DarbarPage, DocumentsPage, EventsPage, KaryakartasPage, LedgerPage, OfficersPage, TasksPage, WorksPage } from './pages/Records';
import { AiPage, LettersPage } from './pages/Ai';
import { TijoriPage } from './pages/Tijori';
import { SettingsPage, TeamPage } from './pages/Team';
import { ModuleRoute } from './pages/ModulePage';
import { CitizenLinkPage, MessagesPage, PublicPortal, ReportsPage } from './pages/Outreach';

function Home() {
  const { me } = useSession();
  const first = me?.offices?.find((o) => o.active);
  return first ? <Navigate to={`/o/${first.id}`} replace /> : <Onboarding />;
}

function Routed() {
  const { me, loading } = useSession();
  const pub = location.pathname.match(/^\/p\/([\w-]+)$/);
  if (pub) return <PublicPortal code={pub[1]} />;
  if (loading) return <Spinner />;
  if (!me?.user) return <AuthPage />;
  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/start" element={<Onboarding />} />
      <Route path="/o/:officeId" element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="issues" element={<IssuesPage />} />
        <Route path="issues/:issueId" element={<IssueDetail />} />
        <Route path="darbar" element={<DarbarPage />} />
        <Route path="citizens" element={<CitizensPage />} />
        <Route path="works" element={<WorksPage />} />
        <Route path="documents" element={<DocumentsPage />} />
        <Route path="letters" element={<LettersPage />} />
        <Route path="ai" element={<AiPage />} />
        <Route path="tasks" element={<TasksPage />} />
        <Route path="events" element={<EventsPage />} />
        <Route path="karyakartas" element={<KaryakartasPage />} />
        <Route path="officers" element={<OfficersPage />} />
        <Route path="ledger" element={<LedgerPage />} />
        <Route path="tijori" element={<TijoriPage />} />
        <Route path="team" element={<TeamPage />} />
        <Route path="settings" element={<SettingsPage />} />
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
    </SessionProvider>
  );
}
