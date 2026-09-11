import { useEffect, useRef, useState } from 'react';
import { useAppContext } from '../../context/AppContext';
import { useTimerContext } from '../../context/TimerContext';
import { dailyOverview } from '../../domain/product';
import { localDateKey } from '../../utils/dateKey';
import { composeDiaryText, countDiaryWords, splitDiaryText } from '../../lib/diary';
import { PageHero } from '../../components/PageHero';
import { Button, Dialog, Surface } from '../../components/ui';

const PRACTICES = [{ id: 'pause', title: 'Pausa curta', seconds: 60 }, { id: 'focus', title: 'Retomar foco', seconds: 180 }, { id: 'rest', title: 'Descanso guiado', seconds: 300 }];
const RHYTHMS = [{ id: 'calm', title: 'Calma 4–6', inhale: 4, exhale: 6 }, { id: 'equal', title: 'Equilibrada 5–5', inhale: 5, exhale: 5 }, { id: 'quick', title: 'Leve 3–5', inhale: 3, exhale: 5 }];
const format = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

export function MeditacaoPage() {
  const { state, saveDiary, completeRoutineActivity, syncStatus } = useAppContext();
  const { selfCareTimer: timer, updateSelfCareTimer: update } = useTimerContext();
  const practice = PRACTICES.find(item => item.id === timer.practiceId) || PRACTICES[0];
  const rhythm = RHYTHMS.find(item => item.id === timer.breathingId) || RHYTHMS[0];
  const duration = timer.duration || practice.seconds;
  const active = !!timer.recordId && !timer.recorded;
  const elapsed = active ? Math.max(0, duration - timer.time) : 0;
  const inhale = elapsed % (rhythm.inhale + rhythm.exhale) < rhythm.inhale;
  const [message, setMessage] = useState('');
  const [discarding, setDiscarding] = useState(false);
  const savedId = useRef('');
  const record = () => {
    if (!active || !timer.recordId || savedId.current === timer.recordId) return;
    if (elapsed > 0) {
      const day = localDateKey();
      const overview = dailyOverview(state, day);
      const key = state.diary[day] ? day : overview.legacyKey && state.diary[overview.legacyKey] ? overview.legacyKey : day;
      const entry = state.diary[key];
      const ids = entry?.practiceIds || [];
      if (!ids.includes(timer.recordId)) {
        const parsed = splitDiaryText(entry?.text);
        const text = composeDiaryText([parsed.body, ...parsed.activityLines, `[Meditação: ${practice.title} - ${format(elapsed)}]`].filter(Boolean).join('\n\n'), parsed.gratitude);
        saveDiary(key, { text, mood: entry?.mood || 0, energy: entry?.energy || 0, tags: entry?.tags || [], wc: countDiaryWords(text), ts: Date.now(), practiceIds: [...ids, timer.recordId] });
      }
      completeRoutineActivity({ kind: 'pause', id: timer.recordId, date: day });
      setMessage('Prática registrada no diário.');
    } else setMessage('Sessão encerrada sem tempo realizado. Nenhum registro foi criado.');
    savedId.current = timer.recordId;
    update({ running: false, time: 0, recorded: true });
  };
  useEffect(() => { if (active && !timer.running && timer.time === 0) record(); }, [active, timer.running, timer.time, timer.recordId]);

  return <div className="app-page-spacing app-page-stack"><PageHero eyebrow="Pausas" title="Um momento para você" description="Escolha uma duração e acompanhe as instruções. Ajuste o ritmo ao seu conforto; pare se precisar." />
    <Surface><h2>Preparar a prática</h2><div className="product-choice-row mt-4">{PRACTICES.map(item => <Button key={item.id} variant="secondary" disabled={active} aria-pressed={practice.id === item.id} onClick={() => update({ practiceId: item.id, duration: item.seconds, time: 0 })}>{item.title} · {item.seconds / 60} min</Button>)}</div><div className="product-choice-row mt-4" aria-label="Ritmo da respiração">{RHYTHMS.map(item => <Button key={item.id} variant="secondary" disabled={active} aria-pressed={rhythm.id === item.id} onClick={() => update({ breathingId: item.id })}>{item.title}</Button>)}</div>{active && <p className="product-muted mt-4">Finalize ou descarte esta sessão antes de escolher outra prática.</p>}</Surface>
    <Surface><div className="product-pause-guide" data-inhale={timer.running && inhale}><strong>{format(active ? timer.time : duration)}</strong><p aria-live="off">{timer.running ? inhale ? `Inspire por ${rhythm.inhale} segundos` : `Expire por ${rhythm.exhale} segundos` : active ? 'Sessão pausada' : 'Respire no seu ritmo'}</p></div><div className="ui-actions mt-4"><Button onClick={() => { setMessage(''); if (active) update({ running: !timer.running }); else update({ running: true, time: duration, duration, practiceId: practice.id, breathingId: rhythm.id, recordId: crypto.randomUUID(), recorded: false }); }}>{timer.running ? 'Pausar' : active ? 'Continuar' : 'Iniciar prática'}</Button>{active && <><Button variant="secondary" onClick={record}>Finalizar e registrar</Button><Button variant="secondary" onClick={() => { update({ running: false }); setDiscarding(true); }}>Descartar sessão</Button></>}</div><p className="product-status mt-4" role="status">{message ? `${message} ${syncStatus === 'saved' ? 'Sincronizado.' : 'Sincronização pendente.'}` : 'O registro é feito ao finalizar. Após recarregar a página, a sessão é restaurada pausada.'}</p></Surface>
    {discarding && <Dialog title="Descartar esta sessão?" onClose={() => setDiscarding(false)}><p>O tempo desta sessão não será registrado. As práticas anteriores permanecem.</p><div className="ui-actions mt-4"><Button variant="danger" onClick={() => { update({ running: false, time: 0, recorded: true }); setDiscarding(false); }}>Descartar</Button><Button variant="secondary" onClick={() => setDiscarding(false)}>Manter pausada</Button></div></Dialog>}
  </div>;
}
