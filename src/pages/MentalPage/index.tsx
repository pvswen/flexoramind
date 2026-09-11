import { DailyCheckin } from '../../components/DailyCheckin';
import { PageHero } from '../../components/PageHero';
import { Button, Surface } from '../../components/ui';

export function MentalPage({ setActiveTab }: { setActiveTab: (tab: string) => void; setActiveSubTab: (tab: string | null) => void }) {
  return <div className="app-page-spacing app-page-stack"><PageHero eyebrow="Corpo e mente" title="Check-in de bem-estar" description="Um momento para perceber como você está. Você não precisa preencher tudo." />
    <Surface><DailyCheckin onSkip={() => setActiveTab('dashboard')} /></Surface>
    <Surface><h2>O que cabe no seu dia?</h2><p>Seu registro não muda treinos ou refeições automaticamente. Você escolhe como seguir.</p><div className="ui-actions mt-4"><Button variant="secondary" onClick={() => setActiveTab('checklist')}>Organizar minha rotina</Button><Button variant="secondary" onClick={() => setActiveTab('meditacao')}>Fazer uma pausa</Button><Button variant="secondary" onClick={() => setActiveTab('diario')}>Escrever no diário</Button></div></Surface>
  </div>;
}
