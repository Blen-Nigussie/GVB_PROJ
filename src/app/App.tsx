import type { CSSProperties } from 'react';
import { MemoryRouter, Navigate, Route, Routes } from 'react-router-dom';
import { disguiseInfo } from './disguises/registry';
import { PitchSwitcher } from './components/PitchSwitcher';
import { QuickExitWatcher } from './components/QuickExit';
import { RequireUnlocked } from './components/RequireUnlocked';
import { DisguiseHome } from './disguises/DisguiseHome';
import { AddPayment } from './disguises/equb/AddPayment';
import { SosDone } from './disguises/SosDone';
import { Splash } from './disguises/Splash';
import { TabDisguise } from './disguises/TabDisguise';
import { Chat } from './pages/ehete/Chat';
import { Fund } from './pages/ehete/Fund';
import { Help } from './pages/ehete/Help';
import { MyCode } from './pages/ehete/MyCode';
import { Settings } from './pages/ehete/Settings';
import { Share } from './pages/ehete/Share';
import { Story } from './pages/ehete/Story';
import { StoreProvider, useStore } from './store';

function Shell() {
  const { lang, disguise } = useStore();
  const theme = disguise ? ({ '--ehete': disguise.color ?? disguiseInfo(disguise.id).color } as CSSProperties) : undefined;
  return (
    <div className="phone" lang={lang} style={theme}>
      <TabDisguise />
      <QuickExitWatcher />
      <PitchSwitcher />
      <Routes>
        <Route path="/start" element={<Splash />} />
        <Route path="/" element={<DisguiseHome />} />
        <Route path="/pay" element={<AddPayment />} />
        <Route path="/done" element={<SosDone />} />

        <Route path="/ehete" element={<RequireUnlocked />}>
          <Route index element={<Chat />} />
          <Route path="story" element={<Story />} />
          <Route path="share" element={<Share />} />
          <Route path="code" element={<MyCode />} />
          <Route path="fund" element={<Fund />} />
          <Route path="help" element={<Help />} />
          <Route path="settings" element={<Settings />} />
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </div>
  );
}

export function App() {
  return (
    <StoreProvider>
      <MemoryRouter initialEntries={['/start']}>
        <Shell />
      </MemoryRouter>
    </StoreProvider>
  );
}
