import React, { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/atkinson-hyperlegible-next/latin-400.css';
import '@fontsource/atkinson-hyperlegible-next/latin-600.css';
import '@fontsource/atkinson-hyperlegible-next/latin-700.css';
import '@fontsource-variable/bricolage-grotesque/wght.css';
import './preview.css';
import { SoundProvider } from '../../src/context/SoundContext';
import { TimerProvider } from '../../src/context/TimerContext';
import { StepsProvider } from '../../src/context/StepsContext';
import { BillingProvider } from '../../src/billing/BillingContext';
import { ThemeController } from '../../src/components/ThemeController';
import { Sidebar } from '../../src/components/Sidebar';
import { Topbar } from '../../src/components/Topbar';
import { PAGE_TITLES } from '../../src/data/core/nav-items';

const pages: Record<string, React.LazyExoticComponent<React.ComponentType<any>>> = {
  dashboard: lazy(() => import('../../src/pages/Dashboard').then(m => ({ default: m.Dashboard }))),
  checklist: lazy(() => import('../../src/pages/Checklist').then(m => ({ default: m.Checklist }))),
  metas: lazy(() => import('../../src/pages/Metas').then(m => ({ default: m.Metas }))),
  xp: lazy(() => import('../../src/pages/XPPage').then(m => ({ default: m.XPPage }))),
  desafios: lazy(() => import('../../src/pages/Desafios').then(m => ({ default: m.Desafios }))),
  saude: lazy(() => import('../../src/pages/Saude').then(m => ({ default: m.Saude }))),
  passos: lazy(() => import('../../src/pages/Passos').then(m => ({ default: m.Passos }))),
  mental: lazy(() => import('../../src/pages/MentalPage').then(m => ({ default: m.MentalPage }))),
  diario: lazy(() => import('../../src/pages/DiarioPage').then(m => ({ default: m.DiarioPage }))),
  meditacao: lazy(() => import('../../src/pages/MeditacaoPage').then(m => ({ default: m.MeditacaoPage }))),
  crise: lazy(() => import('../../src/pages/CrisisModePage').then(m => ({ default: m.CrisisModePage }))),
  sono: lazy(() => import('../../src/components/SleepTracker').then(m => ({ default: m.SleepTracker }))),
  treinos: lazy(() => import('../../src/pages/Treinos').then(m => ({ default: m.Treinos }))),
  refeicoes: lazy(() => import('../../src/pages/Refeicoes').then(m => ({ default: m.Refeicoes }))),
  calendario: lazy(() => import('../../src/pages/Calendario').then(m => ({ default: m.Calendario }))),
  compartilhar: lazy(() => import('../../src/pages/Compartilhar').then(m => ({ default: m.Compartilhar }))),
  config: lazy(() => import('../../src/pages/Config').then(m => ({ default: m.Config }))),
  perfil: lazy(() => import('../../src/pages/Perfil').then(m => ({ default: m.Perfil }))),
  sobre: lazy(() => import('../../src/pages/Sobre').then(m => ({ default: m.Sobre }))),
  ajuda: lazy(() => import('../../src/pages/Ajuda').then(m => ({ default: m.Ajuda }))),
  changelog: lazy(() => import('../../src/pages/Changelog').then(m => ({ default: m.Changelog }))),
  customizacao: lazy(() => import('../../src/pages/Customizacao')),
  onboarding: lazy(() => import('../../src/pages/Onboarding').then(m => ({ default: m.Onboarding }))),
};

function Preview() {
  const tab = new URLSearchParams(location.search).get('tab') || 'dashboard';
  const Page = pages[tab] || pages.dashboard!;
  const noop = () => undefined;
  if (tab === 'onboarding') return <Suspense fallback={null}><Page onComplete={noop} /></Suspense>;
  return (
    <div className="flex min-h-screen text-dk font-sans relative z-0">
      <ThemeController />
      <Sidebar activeTab={tab} setActiveTab={noop} isCollapsed={false} toggleSidebar={noop} />
      <main className="flex-1 pb-20 min-[1180px]:pb-0 min-h-screen flex flex-col min-[1180px]:ml-[210px] min-[1440px]:ml-[260px] w-full min-[1180px]:w-[calc(100%-210px)] min-[1440px]:w-[calc(100%-260px)]">
        <Topbar title={PAGE_TITLES[tab] || tab} toggleSidebar={noop} isSidebarCollapsed={false} setActiveTab={noop} activeTab={tab} onGoBack={noop} />
        <div className={tab === 'treinos' ? 'app-content-frame flex-1 w-full px-4 sm:px-6 md:px-8' : 'app-content-frame flex-1 w-full px-4 sm:px-6 md:px-8 lg:px-10 pt-20 md:pt-32'} data-tab={tab}>
          <Suspense fallback={null}>
            <Page setActiveTab={noop} setSubTab={noop} setActiveSubTab={noop} activeSubTab={null} initialSubTab={null} subTab={null} onBack={noop} onGoToChangelog={noop} onGoToSettings={noop} />
          </Suspense>
        </div>
      </main>
    </div>
  );
}

createRoot(document.getElementById('root')!).render(
  <SoundProvider><BillingProvider><TimerProvider><StepsProvider><Preview /></StepsProvider></TimerProvider></BillingProvider></SoundProvider>,
);
