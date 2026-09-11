import { DailyCheckin, useTodayWellbeing } from './DailyCheckin';
import { PageHero } from './PageHero';
import { Button, Surface } from './ui';

export function SleepTracker({ setActiveTab, setActiveSubTab }: { setActiveTab: (tab: string) => void; setActiveSubTab: (tab: string | null) => void }) {
  const today = useTodayWellbeing();
  return <div className="app-page-spacing app-page-stack"><PageHero eyebrow="Descanso" title="Sono" description="Registre a duração e como foi sua noite. Ausência de registro não é sono de zero horas." />
    <Surface><h2 className="mb-4">Sua última noite</h2><DailyCheckin mode="sleep" /></Surface>
    <Surface><h2>Sono e disposição</h2><p>Humor: {today.mood ? `${today.mood}/5` : 'não informado'}. Energia: {today.energy ? `${today.energy}/5` : 'não informada'}. Os registros são mostrados juntos, sem nota de saúde ou diagnóstico.</p><div className="ui-actions mt-4"><Button variant="secondary" onClick={() => setActiveTab('mental')}>Editar bem-estar</Button><Button variant="secondary" onClick={() => { setActiveSubTab('sono-historico'); setActiveTab('calendario'); }}>Consultar histórico</Button></div></Surface>
  </div>;
}
