import { useAppContext } from '../context/AppContext';
import { MODULES, TOTAL_TASKS } from '../constants';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { calendarDayDifference, parseDateKey } from '../utils/dateKey';
import { PageHero } from '../components/PageHero';
import { Button, Surface } from '../components/ui';
import { RoutinePlanner } from '../components/RoutinePlanner';

export function Checklist({ setActiveTab, isEmbedded = false }: { setActiveTab?: (tab: string) => void; isEmbedded?: boolean }) {
  const { state, toggleTask } = useAppContext();
  const today = useLocalDateKey();
  // Preserve the legacy checklist index until the separate data migration phase.
  const now = parseDateKey(today);
  const daysInMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
  const currentDay = Math.min(daysInMonth, Math.abs(calendarDayDifference(today, state.startDate || today)) + 1);
  const tasks = state.days[String(currentDay)]?.tasks || [];
  let cursor = 0;
  return <div className={isEmbedded ? 'app-page-stack' : 'app-page-spacing app-page-stack'}>
    <PageHero eyebrow="Minha rotina" title="Atividades de hoje" description="Organize os cuidados que cabem no seu dia. Você pode reagendar ou retomar quando quiser." />
    <RoutinePlanner navigate={setActiveTab || (() => undefined)} />
    <details><summary className="ui-button ui-button--secondary">Lista de autocuidado anterior</summary><p className="product-muted mt-4">Seus registros anteriores continuam disponíveis. Esta lista não é obrigatória.</p>
    <p className="ui-section-meta" role="status">{tasks.filter(Boolean).length} de {TOTAL_TASKS} atividades marcadas.</p>
    {MODULES.map(module => {
      const start = cursor;
      cursor += module.tasks.length;
      return <Surface key={module.id}><h2>{module.title}</h2><div className="ui-form-stack mt-4">{module.tasks.map((task, index) => {
        const taskIndex = start + index;
        return <div className="ui-routine-task" key={taskIndex}><label><input type="checkbox" checked={!!tasks[taskIndex]} onChange={() => toggleTask(currentDay, taskIndex)} /><span>{task.text}</span></label>{task.actionTab && setActiveTab && <Button variant="secondary" onClick={() => setActiveTab(task.actionTab!)} aria-label={`Abrir atividade: ${task.text}`}>Abrir</Button>}</div>;
      })}</div></Surface>;
    })}
    </details>
  </div>;
}
