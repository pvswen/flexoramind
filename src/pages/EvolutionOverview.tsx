import { lazy, Suspense, useState } from 'react';
import { useAppContext } from '../context/AppContext';
import { useBilling } from '../billing/BillingContext';
const ProReportsPanel = lazy(() => import('../billing/ProReportsPanel').then(module => ({ default: module.ProReportsPanel })));
import { useLocalDateKey } from '../hooks/useLocalDateKey';
import { addCalendarDays, calendarDayDifference, dateKeyFromTimestamp, parseDateKey } from '../utils/dateKey';
import { PageHero } from '../components/PageHero';
import { Button, EmptyState, Surface } from '../components/ui';
import { dailyOverview } from '../domain/product';
import { splitDiaryText } from '../lib/diary';

export function EvolutionOverview({ navigate }: { navigate: (id: string) => void }) {
  const { state } = useAppContext();
  const { entitlements, openUpgrade } = useBilling();
  const today = useLocalDateKey();
  const [period, setPeriod] = useState(7);
  const [reportsOpen, setReportsOpen] = useState(false);
  const days = Math.min(period, entitlements.historyDays);
  const rows = Array.from({ length: days }, (_, i) => {
    const day = addCalendarDays(today, i - days + 1);
    const overview = dailyOverview(state, day);
    const { checkin, diary, mood, energy } = overview;
    const workouts = overview.workouts.length;
    const routines = (state.reminders || []).reduce((total, item) => total + Object.entries(item.routine?.occurrences || {}).filter(([origin, entry]) => entry.status === 'done' && (entry.movedTo || origin) === day).length, 0);
    return { day, mood, energy, sleep: checkin?.sleepHours, steps: checkin?.steps, workouts, routines, diary: !!diary && !!splitDiaryText(diary.text).body.trim() };
  });
  const mean = (values: Array<number | undefined>) => {
    const known = values.filter((value): value is number => value !== undefined && Number.isFinite(value));
    return known.length ? (known.reduce((total, value) => total + value, 0) / known.length).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) : null;
  };
  const sleep = mean(rows.map(row => row.sleep));
  const mood = mean(rows.map(row => row.mood));
  const recorded = rows.some(row => row.sleep !== undefined || row.steps !== undefined || row.mood || row.energy || row.workouts || row.routines || row.diary);
  return <div className="app-page-spacing app-page-stack"><PageHero eyebrow="Corpo e mente ao longo do tempo" title="Evolução" description="Observe seus registros lado a lado. Sem nota de saúde, competição ou relações de causa e efeito." />
    <Surface><div className="product-section-title"><h2>Seu período</h2><div className="product-choice-row" aria-label="Período da evolução">{[7, 30, 90].map(value => <Button key={value} variant="secondary" aria-pressed={period === value} onClick={() => { if (value > entitlements.historyDays) { openUpgrade('advanced_analytics', 'evolution-period'); return; } setPeriod(value); }}>{value === 7 ? 'Semana' : `${value} dias`}{value > entitlements.historyDays ? ' · PRO' : ''}</Button>)}</div></div><p className="product-muted">{parseDateKey(rows[0].day).toLocaleDateString('pt-BR')} a {parseDateKey(today).toLocaleDateString('pt-BR')}. Médias consideram somente valores informados.</p>
      {!recorded ? <EmptyState title="Seu histórico começa com um registro">Você pode registrar como está, uma noite de sono ou uma atividade, quando quiser.</EmptyState> : <dl className="ui-metrics">{[['Sono médio', sleep === null ? 'Não informado' : `${sleep} h`], ['Humor médio', mood === null ? 'Não informado' : `${mood}/5`], ['Treinos registrados', String(rows.reduce((total, row) => total + row.workouts, 0))], ['Entradas no diário', String(rows.filter(row => row.diary).length)]].map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>}
    </Surface>
    <Surface><h2>Registros por dia</h2><ul className="product-record-list mt-4">{rows.map(row => <li key={row.day}><time dateTime={row.day}>{parseDateKey(row.day).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' })}</time><div className="product-record-main"><p>Sono: {row.sleep !== undefined ? `${row.sleep} h` : 'não informado'} · Passos: {row.steps !== undefined ? row.steps.toLocaleString('pt-BR') : 'não informados'}</p><p>Humor: {row.mood ? `${row.mood}/5` : 'não informado'} · Energia: {row.energy ? `${row.energy}/5` : 'não informada'}</p>{(row.workouts > 0 || row.routines > 0 || row.diary) && <p>{row.workouts} treinos · {row.routines} atividades marcadas{row.diary ? ' · diário registrado' : ''}</p>}</div></li>)}</ul></Surface>
    <Surface><h2>Continuar a acompanhar</h2><div className="ui-actions mt-4"><Button variant="secondary" onClick={() => navigate('metas')}>Metas pessoais</Button><Button variant="secondary" onClick={() => navigate('calendario')}>Consultar histórico detalhado</Button><Button variant="secondary" onClick={() => navigate('compartilhar')}>Compartilhar um resumo</Button></div></Surface>
    <details onToggle={event => setReportsOpen(event.currentTarget.open)}><summary className="ui-button ui-button--secondary">Relatórios e exportações avançadas</summary><div className="mt-4">{reportsOpen && <Suspense fallback={<p role="status">Carregando relatórios…</p>}><ProReportsPanel /></Suspense>}</div></details>
  </div>;
}
