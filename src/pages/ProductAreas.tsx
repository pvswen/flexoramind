import { useState } from 'react';
import { BookOpen, Dumbbell, Moon, Utensils, Wind } from 'lucide-react';
import { useBilling } from '../billing/BillingContext';
import { EvolutionOverview } from './EvolutionOverview';
import { RoutinePlanner } from '../components/RoutinePlanner';
import { PageHero } from '../components/PageHero';
import { Button, Surface } from '../components/ui';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { addCalendarDays, parseDateKey } from '../utils/dateKey';

type AreaProps = { setActiveTab: (id: string) => void };

export function Biblioteca({ setActiveTab }: AreaProps) {
  const resources = [
    { id: 'treinos', title: 'Movimento', text: 'Seus treinos, exercícios e sessões.', icon: Dumbbell },
    { id: 'refeicoes', title: 'Alimentação', text: 'Refeições, planejamento e lista de compras.', icon: Utensils },
    { id: 'meditacao', title: 'Pausas', text: 'Respiração e práticas para desacelerar.', icon: Wind },
    { id: 'sono', title: 'Sono', text: 'Registre suas noites e momentos de descanso.', icon: Moon },
  ];
  return <div className="app-page-spacing app-page-stack">
    <PageHero eyebrow="Recursos para o seu dia" title="Biblioteca" description="Explore práticas para o corpo e para a mente, no seu ritmo." />
    <div className="ui-resource-grid">{resources.map(({ id, title, text, icon: Icon }) => <Surface key={id}>
      <Icon size={24} aria-hidden="true" /><h2 className="mt-3">{title}</h2><p>{text}</p>
      <Button className="mt-4" variant="secondary" onClick={() => setActiveTab(id)}>Abrir {title.toLocaleLowerCase('pt-BR')}</Button>
    </Surface>)}</div>
    <Surface><h2>Reflexão e registros</h2><p>Perceba como você está e encontre espaço para escrever.</p><div className="ui-actions mt-4">
      <Button variant="secondary" onClick={() => setActiveTab('mental')}>Check-in de bem-estar</Button>
      <Button variant="secondary" onClick={() => setActiveTab('diario')}><BookOpen size={18} />Diário</Button>
    </div></Surface>
    <Surface><details><summary>Ferramentas avançadas</summary><p className="mt-3">Registros físicos, hidratação e acompanhamento manual de suplementos. Recursos opcionais, fora da rotina principal.</p>
      <div className="ui-actions mt-4"><Button variant="secondary" onClick={() => setActiveTab('saude')}>Abrir ferramentas</Button><Button variant="secondary" onClick={() => setActiveTab('passos')}>Consultar passos</Button></div>
    </details></Surface>
  </div>;
}

export function Evolucao({ setActiveTab }: AreaProps) {
  return <EvolutionOverview navigate={setActiveTab} />;
}

// Planning adapter only; canonical record linking remains in Part 3.
export function RoutineWeek({ setActiveTab }: AreaProps) {
  const { entitlements } = useBilling();
  const today = useLocalDateKey();
  const [selection, setSelection] = useState<string | null>(null);
  const monday = addCalendarDays(today, -((parseDateKey(today).getDay() + 6) % 7));
  const cutoff = Number.isFinite(entitlements.historyDays) ? addCalendarDays(today, 1 - entitlements.historyDays) : '';
  const selectedDay = selection && selection >= monday && selection <= addCalendarDays(monday, 6) ? selection : today;
  return <div className="app-page-spacing app-page-stack">
    <PageHero eyebrow="Minha rotina" title="Sua semana" description="Escolha uma data para consultar e organizar suas atividades. Reagendar uma ocorrência preserva as outras." />
    <Surface><div className="product-choice-row" aria-label="Dia da semana">{Array.from({ length: 7 }, (_, offset) => {
      const day = addCalendarDays(monday, offset);
      return <Button key={day} variant="secondary" disabled={day < cutoff} aria-pressed={selectedDay === day} onClick={() => setSelection(day)}>{parseDateKey(day).toLocaleDateString('pt-BR', { weekday: 'short', day: '2-digit' })}</Button>;
    })}</div><div className="ui-actions mt-4"><Button variant="secondary" onClick={() => setActiveTab('calendario')}>Calendário e histórico anterior</Button></div></Surface>
    <RoutinePlanner key={selectedDay} navigate={setActiveTab} day={selectedDay} />
  </div>;
}
