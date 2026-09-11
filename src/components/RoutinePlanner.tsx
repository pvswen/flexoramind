import { useState } from 'react';
import { useAppContext } from '../context/AppContext';
import type { AppReminder } from '../context/appState';
import { useBilling } from '../billing/BillingContext';
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { addCalendarDays, parseDateKey } from '../utils/dateKey';
import { routineOccurrencesForDay } from '../lib/routineOccurrences';
import { Alert, Button, Dialog, EmptyState, Surface } from './ui';

const WEEK = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const DESTINATIONS = [['treinos', 'Movimento'], ['refeicoes', 'Alimentação'], ['meditacao', 'Pausa'], ['diario', 'Diário'], ['sono', 'Sono'], ['mental', 'Check-in']] as const;

export function RoutinePlanner({ navigate, compact = false, day: requestedDay }: { navigate: (id: string) => void; compact?: boolean; day?: string }) {
  const { state, addReminder, updateReminder, toggleReminder, setRoutineOccurrence, syncStatus, beginRoutineActivity } = useAppContext();
  const { entitlements, openUpgrade } = useBilling();
  const today = useLocalDateKey();
  const day = requestedDay || today;
  const [expanded, setExpanded] = useState(false);
  const [planning, setPlanning] = useState(false);
  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('08:00');
  const [frequency, setFrequency] = useState([WEEK[parseDateKey(today).getDay()]]);
  const [destination, setDestination] = useState('treinos');
  const [notify, setNotify] = useState(false);
  const [error, setError] = useState('');
  const [reschedule, setReschedule] = useState<{ item: AppReminder; origin: string } | null>(null);
  const [moveDate, setMoveDate] = useState(addCalendarDays(day, 1));
  const reminders = state.reminders || [];
  const scheduled = routineOccurrencesForDay(reminders, day);
  const visible = expanded ? scheduled : scheduled.slice(0, 3);
  const notifiedCount = reminders.filter(item => !item.routine || item.routine.notify).length;
  const save = () => {
    if (!title.trim() || !frequency.length || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) { setError('Informe uma atividade, horário e pelo menos um dia.'); return; }
    if (reminders.length >= 80) { setError('O limite técnico de 80 atividades foi atingido. Revise seus lembretes no calendário antes de adicionar outra.'); return; }
    if (notify && notifiedCount >= entitlements.maxAdvancedReminders) { openUpgrade('advanced_reminders', 'routine'); return; }
    addReminder({ type: title.trim(), time, frequency, routine: { destination, notify, startsOn: today } });
    setCreating(false); setTitle(''); setError('');
  };
  return <Surface>
    <div className="product-section-title"><div><h2>{compact ? 'Sua próxima atividade' : 'Atividades planejadas'}</h2><p className="product-muted">{compact ? 'Somente o que você escolheu para seu dia.' : 'Conclua, adie ou pule uma ocorrência sem alterar os outros registros.'}</p></div><Button variant="secondary" onClick={() => setCreating(true)}>Adicionar atividade</Button></div>
    {!scheduled.length ? <EmptyState title="Seu dia está em aberto">Adicione algo que faça sentido para você. Não há uma lista obrigatória.</EmptyState> : <ul className="product-record-list">{visible.map(({ item, origin, entry: occurrence, status, key }) => {
      const finished = status !== 'pending';
      return <li key={key}><div className="product-record-main"><strong>{item.type}</strong><p>{item.time}{origin !== day ? ` · adiada de ${parseDateKey(origin).toLocaleDateString('pt-BR')}` : ''}{finished ? ` · ${status === 'done' ? 'Concluída' : status === 'skipped' ? 'Pulada' : `Reagendada para ${parseDateKey(occurrence?.movedTo || day).toLocaleDateString('pt-BR')}`}` : ''}</p></div><div className="ui-actions">
        {!finished && <Button onClick={() => { if (item.routine) beginRoutineActivity({ itemId: item.id, origin, day, destination: item.routine.destination }); navigate(item.routine?.destination || 'calendario'); }}>Realizar</Button>}
        {item.routine && <>{finished ? <Button variant="secondary" onClick={() => setRoutineOccurrence(item.id, origin, 'pending', origin !== day ? day : undefined)}>Desfazer marcação</Button> : <><Button variant="secondary" disabled={day > today} onClick={() => setRoutineOccurrence(item.id, origin, 'done')}>Marcar feita</Button><Button variant="secondary" onClick={() => { setMoveDate(addCalendarDays(day, 1)); setError(''); setReschedule({ item, origin }); }}>Reagendar</Button><Button variant="secondary" onClick={() => setRoutineOccurrence(item.id, origin, 'skipped')}>Pular</Button></>}</>}
      </div></li>;
    })}</ul>}
    {scheduled.length > 3 && <Button className="mt-4" variant="secondary" onClick={() => setExpanded(!expanded)}>{expanded ? 'Mostrar menos' : `Ver todas (${scheduled.length})`}</Button>}
    {!compact && <><Button className="mt-4" variant="secondary" onClick={() => setPlanning(!planning)} aria-expanded={planning}>Editar planejamento</Button>{planning && <ul className="product-record-list mt-4">{reminders.map(item => <li key={item.id}><div><strong>{item.type}</strong><p>{item.frequency.join(', ')} · {item.active ? 'Ativa' : 'Pausada'}</p><label className="product-field">Horário<input type="time" defaultValue={item.time} onBlur={e => { if (e.target.validity.valid && e.target.value) updateReminder(item.id, { time: e.target.value }); }} /></label></div><Button variant="secondary" onClick={() => toggleReminder(item.id)}>{item.active ? 'Pausar planejamento' : 'Retomar planejamento'}</Button></li>)}</ul>}</>}
    <p role="status" className="product-status mt-4">{syncStatus === 'saved' ? 'Alterações sincronizadas.' : 'Alterações locais serão sincronizadas quando houver conexão.'} A marcação da rotina não apaga sessões de treino, refeições ou diário.</p>
    {creating && <Dialog title="Adicionar à minha rotina" onClose={() => setCreating(false)}><div className="product-form"><label className="product-field">Atividade<input autoFocus maxLength={100} value={title} onChange={e => setTitle(e.target.value)} placeholder="Ex.: Caminhar no parque" /></label><label className="product-field">Recurso<select value={destination} onChange={e => setDestination(e.target.value)}>{DESTINATIONS.map(([id, label]) => <option key={id} value={id}>{label}</option>)}</select></label><label className="product-field">Horário<input type="time" value={time} onChange={e => setTime(e.target.value)} /></label><fieldset className="product-field"><legend>Repetir nos dias</legend><div className="product-choice-row">{WEEK.map(label => <Button key={label} variant="secondary" aria-pressed={frequency.includes(label)} onClick={() => setFrequency(previous => previous.includes(label) ? previous.filter(day => day !== label) : [...previous, label])}>{label}</Button>)}</div></fieldset><label className="ui-setting-row"><span>Receber lembrete <small className="product-muted">Respeita seu plano e a permissão de notificações nas configurações.</small></span><input type="checkbox" checked={notify} onChange={e => setNotify(e.target.checked)} /></label>{error && <Alert tone="error">{error}</Alert>}<div className="ui-actions"><Button onClick={save}>Adicionar à rotina</Button><Button variant="secondary" onClick={() => setCreating(false)}>Cancelar</Button></div></div></Dialog>}
    {reschedule && <Dialog title="Reagendar esta ocorrência" onClose={() => setReschedule(null)}><div className="product-form"><p>As outras datas de {reschedule.item.type} permanecem iguais.</p><label className="product-field">Nova data<input type="date" min={today} value={moveDate} onChange={e => setMoveDate(e.target.value)} /></label><Button disabled={!moveDate || moveDate === day || moveDate < today} onClick={() => { try { parseDateKey(moveDate); setRoutineOccurrence(reschedule.item.id, reschedule.origin, moveDate === reschedule.origin ? 'pending' : 'rescheduled', moveDate === reschedule.origin ? undefined : moveDate); setReschedule(null); } catch { setError('Escolha uma data válida.'); } }}>Reagendar</Button>{error && <Alert tone="error">{error}</Alert>}</div></Dialog>}
  </Surface>;
}
