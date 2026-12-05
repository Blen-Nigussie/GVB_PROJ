import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { PortalLayout } from './components/PortalLayout';
import { CaseView } from './pages/CaseView';
import { Inbox } from './pages/Inbox';
import { OpenPassport } from './pages/OpenPassport';
import { SessionProvider } from './session';

export function App() {
  return (
    <SessionProvider>
      <HashRouter>
        <Routes>
          <Route element={<PortalLayout />}>
            <Route index element={<OpenPassport />} />
            <Route path="inbox" element={<Inbox />} />
            <Route path="case/:code" element={<CaseView />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </HashRouter>
    </SessionProvider>
  );
}
