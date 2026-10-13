import React, { useMemo } from 'react';
import { BarChart3, Download, FileJson, Lock, Sparkles, TrendingUp } from 'lucide-react';
import { useAppContext, type AppState } from '../context/AppContext';
import { cn } from '../lib/utils';
import { useBilling } from './BillingContext';

type ProReportsPanelProps = {
  className?: string;
};

function parseDateKey(key: string, fallback?: string) {
  const raw = fallback || key;
  const date = new Date(raw.includes('T') ? raw : `${raw}T00:00:00`);
  return Number.isNaN(date.getTime()) ? null : date;
}

/** As entradas do diário usam o dia da jornada ("5") como chave; converte para a data real (B27). */
function diaryDate(key: string, startDate: string | undefined, ts?: number): Date | null {
  if (/^\d+$/.test(key) && startDate) {
    const start = parseDateKey(startDate);
    if (start) {
      const date = new Date(start);
      date.setDate(date.getDate() + Number(key) - 1);
      return date;
    }
  }
  return parseDateKey(key) || (typeof ts === 'number' && ts > 0 ? new Date(ts) : null);
}

function inLastDays(date: Date | null, days: number) {
  if (!date) return false;
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  return date >= cutoff;
}

function average(values: number[]) {
  const safe = values.filter((value) => Number.isFinite(value) && value > 0);
  if (!safe.length) return 0;
  return Math.round((safe.reduce((sum, value) => sum + value, 0) / safe.length) * 10) / 10;
}

function buildReport(state: AppState, days = 30) {
  const checkins = Object.entries(state.dailyCheckins || {})
    .map(([key, value]) => ({ key, ...value, parsedDate: parseDateKey(key, value.date) }))
    .filter((entry) => inLastDays(entry.parsedDate, days));

  const workouts = (state.workoutHistory || [])
    .filter((session) => inLastDays(parseDateKey(session.id, session.date), days));

  const diaryEntries = Object.entries(state.diary || {})
    .map(([key, value]) => ({ key, ...value, parsedDate: diaryDate(key, state.startDate, value.ts) }))
    .filter((entry) => inLastDays(entry.parsedDate, days));

  const moodValues = checkins.map((entry) => Number(entry.mood || 0));
  const energyValues = checkins.map((entry) => Number(entry.energy || 0));
  const sleepValues = checkins.map((entry) => Number(entry.sleepHours || 0));
  const hydrationValues = checkins.map((entry) => Number(entry.hydration || 0));
  const stepValues = checkins.map((entry) => Number(entry.steps || 0));

  const workoutVolume = workouts.reduce((sum, session) => sum + Number(session.totalVolume || 0), 0);
  const workoutDuration = workouts.reduce((sum, session) => sum + Number(session.duration || 0), 0);
  const diaryWords = diaryEntries.reduce((sum, entry) => sum + Number(entry.wc || 0), 0);

  const consistencyScore = Math.min(100, Math.round(((checkins.length + workouts.length + diaryEntries.length) / (days * 1.4)) * 100));

  return {
    generatedAt: new Date().toISOString(),
    windowDays: days,
    totals: {
      checkins: checkins.length,
      workouts: workouts.length,
      diaryEntries: diaryEntries.length,
      diaryWords,
      workoutVolume,
      workoutDuration,
      xp: state.xp,
    },
    averages: {
      mood: average(moodValues),
      energy: average(energyValues),
      sleepHours: average(sleepValues),
      hydration: Math.round(average(hydrationValues)),
      steps: Math.round(average(stepValues)),
    },
    insights: {
      consistencyScore,
      sleepMoodHint: average(sleepValues) >= 7 && average(moodValues) >= 4
        ? 'Sono e humor estão caminhando bem juntos.'
        : 'Continue registrando sono e humor para revelar correlações mais confiáveis.',
      trainingHint: workouts.length >= 8
        ? 'Frequência de treino consistente no período.'
        : 'Mais sessões registradas vão melhorar a leitura de evolução física.',
    },
  };
}

function downloadFile(filename: string, mimeType: string, content: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  URL.revokeObjectURL(url);
}

function reportToCsv(report: ReturnType<typeof buildReport>) {
  const rows = [
    ['janela_dias', report.windowDays],
    ['checkins', report.totals.checkins],
    ['treinos', report.totals.workouts],
    ['entradas_diario', report.totals.diaryEntries],
    ['palavras_diario', report.totals.diaryWords],
    ['volume_treino', report.totals.workoutVolume],
    ['duracao_treino_min', report.totals.workoutDuration],
    ['xp', report.totals.xp],
    ['humor_medio', report.averages.mood],
    ['energia_media', report.averages.energy],
    ['sono_medio_horas', report.averages.sleepHours],
    ['hidratacao_media_ml', report.averages.hydration],
    ['passos_medios', report.averages.steps],
    ['consistencia', report.insights.consistencyScore],
  ];
  return `métrica,valor\n${rows.map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(',')).join('\n')}`;
}

export function ProReportsPanel({ className }: ProReportsPanelProps) {
  const { state } = useAppContext();
  const { isPro, openUpgrade, entitlements } = useBilling();
  const report = useMemo(() => buildReport(state, Number.isFinite(entitlements.historyDays) ? entitlements.historyDays : 90), [entitlements.historyDays, state]);
  const previewReport = useMemo(() => buildReport(state, 7), [state]);
  const visibleReport = isPro ? report : previewReport;

  const handleExportJson = () => {
    if (!isPro) {
      openUpgrade('export_reports', 'pro-reports');
      return;
    }
    downloadFile('flexoramind-relatorio-pro.json', 'application/json;charset=utf-8', JSON.stringify(report, null, 2));
  };

  const handleExportCsv = () => {
    if (!isPro) {
      openUpgrade('export_reports', 'pro-reports');
      return;
    }
    downloadFile('flexoramind-relatorio-pro.csv', 'text/csv;charset=utf-8', reportToCsv(report));
  };

  return (
    <section className={cn('rounded-3xl border border-black/6 bg-black/[0.025] p-4 dark:border-white/8 dark:bg-white/[0.03]', className)}>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gd/10 text-gd">
            <BarChart3 size={20} />
          </div>
          <div>
            <p className="text-xs font-black text-gd">Relatórios Pro</p>
            <h3 className="mt-1 text-lg font-black text-dk dark:text-white">
              {isPro ? 'Análise avançada liberada' : 'Preview dos últimos 7 dias'}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-gr dark:text-white/55">
              {isPro
                ? 'Exporte seu progresso e acompanhe consistência, sono, humor, treinos e energia.'
                : 'O Free mostra uma prévia curta. O Pro libera histórico expandido, correlações e exportações.'}
            </p>
          </div>
        </div>

        {!isPro && (
          <button
            type="button"
            onClick={() => openUpgrade('advanced_analytics', 'pro-reports')}
            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-gd px-4 py-2.5 text-sm font-black text-white shadow-lg shadow-gd/20 transition hover:bg-gm"
          >
            <Sparkles size={16} />
            Liberar Pro
          </button>
        )}
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2 lg:grid-cols-4">
        {[
          ['Check-ins', visibleReport.totals.checkins],
          ['Treinos', visibleReport.totals.workouts],
          ['Sono médio', `${visibleReport.averages.sleepHours || 0}h`],
          ['Consistência', `${visibleReport.insights.consistencyScore}%`],
        ].map(([label, value]) => (
          <div key={label} className="rounded-2xl border border-black/6 bg-white/55 px-3 py-3 dark:border-white/8 dark:bg-white/[0.04]">
            <p className="text-xs font-black text-gr/60 dark:text-white/35">{label}</p>
            <p className="mt-1 text-xl font-black text-dk dark:text-white">{value}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 rounded-2xl border border-gd/20 bg-gd/[0.06] p-3">
        <div className="flex items-start gap-2 text-xs font-bold leading-relaxed text-gr dark:text-white/60">
          {isPro ? <TrendingUp size={15} className="mt-0.5 shrink-0 text-gd" /> : <Lock size={15} className="mt-0.5 shrink-0 text-gd" />}
          <span>{visibleReport.insights.sleepMoodHint} {visibleReport.insights.trainingHint}</span>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-black/8 bg-white/70 px-4 py-2.5 text-sm font-black text-dk transition hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.08]"
        >
          <Download size={16} />
          Exportar CSV
        </button>
        <button
          type="button"
          onClick={handleExportJson}
          className="inline-flex flex-1 items-center justify-center gap-2 rounded-2xl border border-black/8 bg-white/70 px-4 py-2.5 text-sm font-black text-dk transition hover:bg-white dark:border-white/10 dark:bg-white/[0.05] dark:text-white dark:hover:bg-white/[0.08]"
        >
          <FileJson size={16} />
          Exportar JSON
        </button>
      </div>
    </section>
  );
}
