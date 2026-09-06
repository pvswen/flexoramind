import { useRef } from 'react';
import { useAppContext } from '../context/AppContext';
import { useSoundContext } from '../context/SoundContext';
import { CHALLENGES } from '../constants';
import { PageHero } from '../components/PageHero';
import { Button, Surface } from '../components/ui';
import { calendarDayDifference } from '../utils/dateKey';
import { useLocalDateKey } from '../hooks/useLocalDateKey';

export function Desafios() {
  const { state, toggleChallenge, awardXP, isDeveloper } = useAppContext();
  const { playSound } = useSoundContext();
  const today = useLocalDateKey();
  const submitted = useRef(new Set<string>());
  let currentDay = 1;
  try { currentDay = Math.max(1, calendarDayDifference(today, state.startDate) + 1); } catch { /* Uninitialized profile. */ }
  const complete = (day: string, xp: number) => {
    if (state.challenges[day] || submitted.current.has(day)) return;
    submitted.current.add(day);
    toggleChallenge(day);
    awardXP(xp, `Desafio Dia ${day}`, 'physical');
    playSound('SUCCESS');
  };
  return <div id="desafios-section" className="app-page-stack">
    <PageHero eyebrow="Progresso" title="Desafios no seu ritmo" description="Uma atividade de cada vez. Consulte o que está disponível e acompanhe o que já concluiu." />
    {Object.entries(CHALLENGES).map(([day, challenge]) => {
      const done = !!state.challenges[day];
      const locked = Number(day) > currentDay && !isDeveloper;
      return <Surface key={day} className="ui-challenge">
        <div className="ui-section-meta">Dia {day} · {locked ? 'Ainda não disponível' : done ? 'Concluído' : 'Disponível'} · {challenge.xp} XP</div>
        <h2>{locked ? 'Próximo desafio' : challenge.title}</h2>
        <p>{locked ? `Disponível a partir do dia ${day} da sua jornada.` : challenge.desc}</p>
        <Button disabled={locked || done} variant={done ? 'secondary' : 'primary'} onClick={() => complete(day, challenge.xp)}>{done ? 'Concluído' : locked ? 'Aguarde a data' : challenge.action}</Button>
      </Surface>;
    })}
  </div>;
}
