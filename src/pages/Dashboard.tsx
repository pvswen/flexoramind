import { useRef } from 'react';
import { BookOpen, Dumbbell, Moon, Utensils, Droplets, ArrowRight } from 'lucide-react';
import { useAppContext } from '../context/AppContext';
import { useTimerContext } from '../context/TimerContext';
import { DailyCheckin, useTodayWellbeing } from '../components/DailyCheckin';
import { RoutinePlanner } from '../components/RoutinePlanner';
import { PageHero } from '../components/PageHero';
import { Button, Surface } from '../components/ui';

export function Dashboard({ setActiveTab }: { setActiveTab: (id: string) => void; setSubTab: (tab: string | null) => void }) {
  const { state, updateHydration } = useAppContext();
  const { workoutTimer } = useTimerContext();
  const today = useTodayWellbeing();
  const next = useRef<HTMLDivElement>(null);
  const quick = [{ id: 'refeicoes', label: 'Refeição', icon: Utensils }, { id: 'treinos', label: 'Movimento', icon: Dumbbell }, { id: 'sono', label: 'Sono', icon: Moon }, { id: 'diario', label: 'Diário', icon: BookOpen }];
  return <div className="app-page-spacing app-page-stack">
    <PageHero eyebrow="Corpo e mente, no seu ritmo" title={`Hoje, ${state.name || 'para você'}`} description="Perceba como você está, escolha um cuidado e siga com o seu dia." />
    <Surface><h2 className="mb-4">Como você está?</h2><DailyCheckin onSkip={() => next.current?.focus()} /></Surface>
    <div ref={next} tabIndex={-1} className="app-page-stack">
      {(workoutTimer.running || workoutTimer.time > 0) && <Surface className="product-session-bar"><h2>Sessão de movimento em andamento</h2><p>Você pode retomar, pausar ou revisar antes de salvar.</p><Button className="mt-4" onClick={() => setActiveTab('treinos')}>Retomar sessão <ArrowRight size={16} /></Button></Surface>}
      <RoutinePlanner compact navigate={setActiveTab} />
    </div>
    <Surface><h2>Registros rápidos</h2><div className="ui-actions mt-4"><Button variant="secondary" aria-label="Adicionar 250ml de água" onClick={() => updateHydration(today.day, 250)}><Droplets size={18} />Água +250 ml</Button>{quick.map(({ id, label, icon: Icon }) => <Button key={id} variant="secondary" onClick={() => setActiveTab(id)}><Icon size={18} />{label}</Button>)}</div><p role="status" className="product-status mt-4">{today.checkin?.hydrationMl !== undefined ? `${today.checkin.hydrationMl} ml registrados hoje.` : 'Registre somente o que fizer sentido para você.'}</p></Surface>
    <Surface><h2>Seu dia registrado</h2><dl className="ui-metrics">{[
      ['Humor', today.mood !== undefined ? `${today.mood}/5` : 'Não informado'],
      ['Energia', today.energy !== undefined ? `${today.energy}/5` : 'Não informada'],
      ['Sono', today.sleepHours !== undefined ? `${today.sleepHours} h` : 'Não informado'],
      ['Passos', today.checkin?.steps !== undefined ? today.checkin.steps.toLocaleString('pt-BR') : 'Não informados'],
    ].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl><Button className="mt-4" variant="secondary" onClick={() => setActiveTab('evolucao')}>Ver evolução</Button></Surface>
  </div>;
}
