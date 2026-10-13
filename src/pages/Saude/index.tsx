import { localDateKey, ageFromDob } from '../../utils/dateKey';
import { RANGES, inRange, rangeMessage } from '../../utils/validation';
import { useLocalDateKey } from '../../hooks/useLocalDateKey';
import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useAppContext, HealthMetrics, SupplementLog } from '../../context/AppContext';
import { motion, AnimatePresence } from 'motion/react';
import { createPortal } from 'react-dom';
import { useSoundContext } from '../../context/SoundContext';
import { useBilling } from '../../billing/BillingContext';
import { cn } from '../../lib/utils';
import { pageTransition } from '../../lib/motion';
import { PageHero } from '../../components/PageHero';
import { Activity, Scale, Pill, Sparkles, X, Droplets } from 'lucide-react';
import { canEnableNotificationSetting, ensureNotificationPermission } from '../../utils/notificationPermission';
import { useSwipe } from '../../hooks/useSwipe';

import { SaudeDicas } from './SaudeDicas';
import { SaudeCheckin } from './SaudeCheckin';
import { SaudeMetricas } from './SaudeMetricas';
import { SaudeSuplementos } from './SaudeSuplementos';
import { useModalDismiss } from '../../hooks/useModalDismiss';

export const Saude = React.memo(({
  activeSubTab,
  setActiveSubTab,
  setActiveTab: setGlobalActiveTab,
}: {
  activeSubTab: string | null;
  setActiveSubTab: (tab: string | null) => void;
  setActiveTab: (tab: string) => void;
}) => {
  const { playSound } = useSoundContext();
  const { entitlements, openUpgrade } = useBilling();
  const {
    state,
    addHealthMetrics,
    editHealthMetric,
    logSupplement,
    toggleSupplement,
    deleteSupplement,
    editSupplement,
    updateHydration,
    setHydrationGoal,
    resetHydration,
    updateSettings,
    updateWeight,
    setWeightGoal,
  } = useAppContext();

  const [activeTab, setActiveTab] = useState<'overview' | 'metrics' | 'supplements' | 'tips'>(
    (activeSubTab as any) === 'sleep' ? 'overview' : (activeSubTab as any) || 'overview'
  );

  const today = useLocalDateKey();
  const todayCheckin = state.dailyCheckins?.[today] || {};

  useEffect(() => {
    if (activeSubTab && activeSubTab !== 'sleep') {
      setActiveTab(activeSubTab as any);
    }
  }, [activeSubTab]);

  const TAB_IDS = ['overview', 'metrics', 'supplements', 'tips'] as const;
  const handleSetActiveTab = React.useCallback(
    (tab: any) => {
      playSound('UI');
      setActiveTab(tab);
      setActiveSubTab(tab);
    },
    [playSound, setActiveSubTab]
  );
  const openAgendaHistory = useCallback((section: 'saude' | 'suplementos' = 'saude') => {
    setActiveSubTab(section === 'suplementos' ? 'saude-historico' : 'saude-historico');
    setGlobalActiveTab('calendario');
  }, [setActiveSubTab, setGlobalActiveTab]);

  const handleToggleHydration = async (checked: boolean) => {
    if (checked) {
      const permission = await ensureNotificationPermission();
      if (!canEnableNotificationSetting(permission)) return;
    }
    updateSettings({ hydrationReminders: checked });
  };

  // --- Metric modal state ---
  const [showMetricModal, setShowMetricModal] = useState(false);
  const [editingMetric, setEditingMetric] = useState<HealthMetrics | null>(null);
  const [metricForm, setMetricForm] = useState({
    weight: state.weight || 0,
    height: state.height || 0,
    bodyFat: 0,
    activityLevel: 1.2,
  });

  // --- Supplement modal state ---
  const [showSuppModal, setShowSuppModal] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<{ show: boolean; id: string; name: string } | null>(null);
  const [editingSupplement, setEditingSupplement] = useState<SupplementLog | null>(null);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [suppForm, setSuppForm] = useState({
    name: '',
    dosage: '',
    time: '08:00',
    frequency: 'Diário',
    type: 'Cápsula',
    notes: '',
  });

  // --- Weight/goal modal state ---
  const [showWeightGoalModal, setShowWeightGoalModal] = useState(false);
  const [weightGoalForm, setWeightGoalForm] = useState({
    weight: state.weight || 0,
    weightGoal: state.weightGoal || 0,
  });
  const [promptModal, setPromptModal] = useState<{
    isOpen: boolean;
    title: string;
    value: string;
    onSubmit: (val: string) => void;
  }>({ isOpen: false, title: '', value: '', onSubmit: () => {} });

  useEffect(() => {
    if (saveMessage) {
      const timer = setTimeout(() => setSaveMessage(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [saveMessage]);

  const handleEditHydrationGoal = React.useCallback(() => {
    setPromptModal({
      isOpen: true,
      title: 'Defina sua meta de hidratação (em Litros):',
      value: (state.hydrationGoal || state.weight * 0.035).toFixed(1),
      onSubmit: (val: string) => {
        const newGoal = parseFloat(val);
        if (!isNaN(newGoal)) {
          setHydrationGoal(newGoal);
          setSaveMessage('Meta de hidratação salva em agenda');
        }
      },
    });
  }, [state.hydrationGoal, state.weight, setHydrationGoal]);

  // Voltar e Esc fecham o modal (B12).
  useModalDismiss(showMetricModal, () => setShowMetricModal(false));
  useModalDismiss(showSuppModal, () => { setShowSuppModal(false); setEditingSupplement(null); });
  useModalDismiss(showWeightGoalModal, () => setShowWeightGoalModal(false));
  useModalDismiss(promptModal.isOpen, () => setPromptModal((current) => ({ ...current, isOpen: false })));
  useModalDismiss(!!showDeleteConfirm?.show, () => setShowDeleteConfirm(null));

  // --- Calculations ---
  const calculateAge = (dob: string) => {
    return ageFromDob(dob) ?? 25;
  };
  const age = calculateAge(state.dob);
  const h = state.height > 3 ? state.height / 100 : state.height;
  const bmi = state.weight / Math.pow(h, 2);
  const getBMICategory = (val: number) => {
    if (val < 18.5) return { label: 'Abaixo do peso', color: 'text-gm', risk: 'Baixo (mas risco de deficiências)' };
    if (val < 25) return { label: 'Peso normal', color: 'text-gd', risk: 'Mínimo' };
    if (val < 30) return { label: 'Sobrepeso', color: 'text-gm', risk: 'Moderado' };
    return { label: 'Obesidade', color: 'text-red-500', risk: 'Alto' };
  };
  const bmiInfo = getBMICategory(bmi);
  const bmr =
    state.gender === 'male'
      ? 10 * state.weight + 6.25 * (h * 100) - 5 * age + 5
      : 10 * state.weight + 6.25 * (h * 100) - 5 * age - 161;
  const latestMetrics = state.healthHistory?.[state.healthHistory.length - 1];
  const tdee = Math.round(bmr * (latestMetrics?.activityLevel || 1.2));

  // Altura 0 gravava IMC infinito e gordura acima de 100% dava massa magra negativa (B17).
  const metricError = !inRange(metricForm.weight, RANGES.weightKg)
    ? rangeMessage('O peso', RANGES.weightKg, 'kg')
    : !inRange(metricForm.height, RANGES.heightCm)
      ? rangeMessage('A altura', RANGES.heightCm, 'cm')
      : metricForm.bodyFat && !inRange(metricForm.bodyFat, RANGES.bodyFatPct)
        ? rangeMessage('A gordura corporal', RANGES.bodyFatPct, '%')
        : null;
  const weightGoalError = !inRange(weightGoalForm.weight, RANGES.weightKg) || !inRange(weightGoalForm.weightGoal, RANGES.weightKg)
    ? rangeMessage('O peso e a meta', RANGES.weightKg, 'kg')
    : null;

  const handleSaveMetrics = (existingDate?: string) => {
    if (metricError) return;
    const newMetrics: HealthMetrics = {
      date: existingDate || new Date().toISOString(),
      weight: metricForm.weight,
      height: metricForm.height,
      bmi: metricForm.weight / Math.pow(metricForm.height / 100, 2),
      bodyFat: metricForm.bodyFat || undefined,
      leanMass: metricForm.bodyFat ? metricForm.weight * (1 - metricForm.bodyFat / 100) : undefined,
      bmr:
        state.gender === 'male'
          ? 10 * metricForm.weight + 6.25 * metricForm.height - 5 * age + 5
          : 10 * metricForm.weight + 6.25 * metricForm.height - 5 * age - 161,
      tdee: 0,
      activityLevel: metricForm.activityLevel,
    };
    newMetrics.tdee = Math.round(newMetrics.bmr * newMetrics.activityLevel);
    if (existingDate) {
      editHealthMetric(existingDate, newMetrics);
    } else {
      addHealthMetrics(newMetrics);
    }
    setShowMetricModal(false);
  };

  const handleAddSupplement = () => {
    if (!editingSupplement && dailyLogs.length >= entitlements.maxSupplementProtocols) {
      openUpgrade('supplement_protocols', 'saude');
      return;
    }

    if (editingSupplement) {
      const updatedSupp: SupplementLog = {
        ...editingSupplement,
        name: suppForm.name,
        dosage: suppForm.dosage,
        time: suppForm.time,
        frequency: suppForm.frequency,
        type: suppForm.type,
        notes: suppForm.notes,
      } as any;
      editSupplement(today, updatedSupp);
    } else {
      const newSupp: SupplementLog = {
        id: Math.random().toString(36).substr(2, 9),
        name: suppForm.name,
        dosage: suppForm.dosage,
        time: suppForm.time,
        taken: false,
        frequency: suppForm.frequency,
        type: suppForm.type,
        notes: suppForm.notes,
      } as any;
      logSupplement(today, newSupp);
      setSaveMessage('O lembrete foi salvo em agenda');
    }
    setShowSuppModal(false);
    setEditingSupplement(null);
    setSuppForm({ name: '', dosage: '', time: '08:00', frequency: 'Diário', type: 'Cápsula', notes: '' });
  };

  const dailyLogs = useMemo(() => state.supplementLogs?.[today] || [], [state.supplementLogs, today]);

  const supplementWeekSummary = useMemo(() => {
    return [...Array(7)].map((_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      const dateStr = localDateKey(d);
      const logs = state.supplementLogs?.[dateStr] || [];
      return {
        date: d,
        logs,
        allTaken: logs.length > 0 && logs.every((l: SupplementLog) => l.taken),
        someTaken: logs.length > 0 && logs.some((l: SupplementLog) => l.taken),
      };
    });
  }, [state.supplementLogs]);

  const weeklyAdherence = useMemo(() => {
    let totalCount = 0;
    let takenCount = 0;
    for (const item of supplementWeekSummary) {
      totalCount += item.logs.length;
      takenCount += item.logs.filter((log: SupplementLog) => log.taken).length;
    }
    return totalCount > 0 ? `${Math.round((takenCount / totalCount) * 100)}%` : '0%';
  }, [supplementWeekSummary]);
  const hydrationGoal = state.hydrationGoal || state.weight * 0.035;
  const hydrationToday = (todayCheckin as any).hydration || 0;
  const supplementsTakenToday = dailyLogs.filter((log: SupplementLog) => log.taken).length;
  const canAddSupplementProtocol = dailyLogs.length < entitlements.maxSupplementProtocols;
  const requestAddSupplement = useCallback(() => {
    if (!canAddSupplementProtocol) {
      openUpgrade('supplement_protocols', 'saude');
      return;
    }
    setEditingSupplement(null);
    setShowSuppModal(true);
  }, [canAddSupplementProtocol, openUpgrade]);

  const supplementRecommendations = useMemo(() => {
    const recs = [
      { name: 'Creatina', reason: 'Melhora performance e força muscular.', dose: '5g/dia' },
      { name: 'Multivitamínico', reason: 'Garante o aporte de micronutrientes essenciais.', dose: '1 cápsula no café' },
    ];
    if (state.weight > 80) {
      recs.push({ name: 'Whey Protein', reason: 'Praticidade para bater meta proteica elevada.', dose: '45g pós-treino' });
    } else {
      recs.push({ name: 'Whey Protein', reason: 'Auxilia na recuperação muscular.', dose: '30g pós-treino' });
    }
    if (age > 40) {
      recs.push({ name: 'Colágeno', reason: 'Saúde articular e elasticidade da pele.', dose: '10g/dia' });
    } else {
      recs.push({ name: 'Ômega 3', reason: 'Saúde cardiovascular e anti-inflamatório.', dose: '2 caps/dia' });
    }
    return recs;
  }, [state.weight, age]);

  const TABS = [
    { id: 'overview', label: 'Início', icon: Activity },
    { id: 'metrics', label: 'Métricas', icon: Scale },
    { id: 'supplements', label: 'Suplementos', icon: Pill },
    { id: 'tips', label: 'Dicas', icon: Sparkles },
  ] as const;

  const swipeHandlers = useSwipe(
    useCallback(() => {
      const cur = TAB_IDS.indexOf(activeTab as any);
      if (cur < TAB_IDS.length - 1) handleSetActiveTab(TAB_IDS[cur + 1]);
    }, [activeTab, handleSetActiveTab]),
    useCallback(() => {
      const cur = TAB_IDS.indexOf(activeTab as any);
      if (cur > 0) handleSetActiveTab(TAB_IDS[cur - 1]);
    }, [activeTab, handleSetActiveTab]),
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={pageTransition}
      className="phys-page app-page-spacing app-page-stack overflow-hidden supports-[overflow:clip]:overflow-clip"
      {...swipeHandlers}
    >
      <PageHero
        eyebrow="Saúde"
        title="Painel físico"
        description="Acompanhe métricas corporais, hidratação e suplementos em um único resumo antes de navegar pelas abas."
        icon={Activity}
        metrics={[
          { icon: Activity, label: 'IMC', value: bmi.toFixed(1), helper: bmiInfo.label },
          { icon: Scale, label: 'TDEE', value: tdee, helper: 'kcal/dia' },
          { icon: Droplets, label: 'Hidratação', value: `${hydrationToday.toFixed(1)}L`, helper: `meta ${hydrationGoal.toFixed(1)}L` },
          { icon: Pill, label: 'Suplementos', value: `${supplementsTakenToday}/${dailyLogs.length}`, helper: `semana ${weeklyAdherence}` },
        ]}
      />

      {/* Tab Header — fixo logo abaixo do topo ao rolar (M4) */}
      <div role="tablist" aria-label="Seções de Saúde" className="sticky top-[72px] md:top-[96px] z-30 grid grid-cols-4 rounded-2xl border border-black/5 bg-sb p-1 shadow-md dark:border-white/8 dark:bg-sb">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => handleSetActiveTab(tab.id)}
            className={cn(
              'flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 py-2 rounded-xl text-[11px] sm:text-xs font-bold transition-all relative',
              activeTab === tab.id ? 'bg-gd text-white shadow-lg' : 'text-gr hover:bg-gp'
            )}
          >
            <tab.icon size={14} className="shrink-0" />
            <span className="truncate">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        {activeTab === 'tips' && (
          <SaudeDicas key="tips" handleSetActiveTab={handleSetActiveTab} />
        )}

        {activeTab === 'overview' && (
          <SaudeCheckin
            key="overview"
            bmi={bmi}
            bmiInfo={bmiInfo}
            tdee={tdee}
            state={state}
            todayCheckin={todayCheckin}
            today={today}
            playSound={playSound}
            updateHydration={updateHydration}
            resetHydration={resetHydration}
            updateWeight={updateWeight}
            setWeightGoal={setWeightGoal}
            handleToggleHydration={handleToggleHydration}
            onEditHydrationGoal={handleEditHydrationGoal}
            setWeightGoalForm={setWeightGoalForm}
            setShowWeightGoalModal={setShowWeightGoalModal}
            latestMetrics={latestMetrics}
            onOpenAgendaHistory={() => openAgendaHistory('saude')}
          />
        )}

        {activeTab === 'metrics' && (
          <SaudeMetricas
            key="metrics"
            setShowMetricModal={setShowMetricModal}
            setEditingMetric={setEditingMetric}
            metricForm={metricForm}
            setMetricForm={setMetricForm}
            playSound={playSound}
            onOpenAgendaHistory={() => openAgendaHistory('saude')}
          />
        )}

        {activeTab === 'supplements' && (
          <SaudeSuplementos
            key="supplements"
            dailyLogs={dailyLogs}
            supplementRecommendations={supplementRecommendations}
            showSuppModal={showSuppModal}
            setShowSuppModal={setShowSuppModal}
            editingSupplement={editingSupplement}
            setEditingSupplement={setEditingSupplement}
            suppForm={suppForm}
            setSuppForm={setSuppForm}
            handleAddSupplement={handleAddSupplement}
            canAddSupplementProtocol={canAddSupplementProtocol}
            onAddSupplementRequest={requestAddSupplement}
            toggleSupplement={toggleSupplement}
            deleteSupplement={deleteSupplement}
            today={today}
            playSound={playSound}
            showDeleteConfirm={showDeleteConfirm}
            setShowDeleteConfirm={setShowDeleteConfirm}
            saveMessage={saveMessage}
            onOpenAgendaHistory={() => openAgendaHistory('suplementos')}
          />
        )}
      </AnimatePresence>

      {/* ─── Shared Modals ─── */}

      {/* Metric Modal */}
      <AnimatePresence>
        {showMetricModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => { playSound('UI'); setShowMetricModal(false); }}
              className="absolute inset-0 bg-black/60 dark:bg-black/70 backdrop-blur-sm"
            />
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="relative w-full max-w-md bg-sb rounded-[32px] p-8 shadow-2xl"
            >
              <h3 className="font-serif text-xl font-bold text-dk mb-6">
                {editingMetric ? 'Editar Medição' : 'Nova Medição'}
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gr mb-1 block">Peso (kg)</label>
                  <input type="number" value={metricForm.weight || ''} onChange={(e) => setMetricForm({ ...metricForm, weight: e.target.value === '' ? 0 : parseFloat(e.target.value) })} className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gr mb-1 block">Altura (cm)</label>
                  <input type="number" value={metricForm.height || ''} onChange={(e) => setMetricForm({ ...metricForm, height: e.target.value === '' ? 0 : parseFloat(e.target.value) })} className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gr mb-1 block">Gordura Corporal (%)</label>
                  <input type="number" value={metricForm.bodyFat || ''} onChange={(e) => setMetricForm({ ...metricForm, bodyFat: e.target.value === '' ? 0 : parseFloat(e.target.value) })} className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold" />
                </div>
                {metricError && <p role="alert" className="mt-3 text-sm font-semibold text-red-600 dark:text-red-400">{metricError}</p>}
                <button disabled={!!metricError} onClick={() => { playSound('UI'); handleSaveMetrics(editingMetric?.date); }} className="w-full py-3 bg-gd text-white font-bold rounded-xl shadow-lg hover:scale-[1.02] transition-all mt-4 disabled:opacity-50 disabled:hover:scale-100">
                  {editingMetric ? 'Salvar Edição' : 'Salvar Medição'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Supplement Modal */}
      <AnimatePresence>
        {showSuppModal && typeof document !== 'undefined' && createPortal(
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[2999] bg-black/70 dark:bg-black/80 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="relative h-full w-full overflow-y-auto bg-sb p-5 sm:p-6 pt-[max(1.1rem,env(safe-area-inset-top))] pb-[max(1.1rem,env(safe-area-inset-bottom))]"
            >
              <div className="relative mx-auto w-full max-w-3xl">
                <button
                  onClick={() => { playSound('UI'); setShowSuppModal(false); setEditingSupplement(null); }}
                  className="absolute top-0 right-0 text-gr hover:text-dk dark:hover:text-white transition-colors"
                >
                  <X size={18} />
                  <span className="sr-only">Fechar</span>
                </button>

                <h3 className="font-serif text-xl font-bold text-dk mb-6 pr-8">{editingSupplement ? 'Editar Suplemento' : 'Adicionar Suplemento'}</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-bold text-gr mb-1 block">Nome</label>
                    <input type="text" value={suppForm.name} onChange={(e) => setSuppForm({ ...suppForm, name: e.target.value })} className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-gr mb-1 block">Dosagem</label>
                      <input type="text" value={suppForm.dosage} onChange={(e) => setSuppForm({ ...suppForm, dosage: e.target.value })} className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gr mb-1 block">Tipo</label>
                      <select value={suppForm.type} onChange={(e) => setSuppForm({ ...suppForm, type: e.target.value })} className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold">
                        <option>Cápsula</option><option>Pó</option><option>Líquido</option><option>Comprimido</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-bold text-gr mb-1 block">Horário</label>
                      <input type="time" value={suppForm.time} onChange={(e) => setSuppForm({ ...suppForm, time: e.target.value })} className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold" />
                    </div>
                    <div>
                      <label className="text-xs font-bold text-gr mb-1 block">Frequência</label>
                      <select value={suppForm.frequency} onChange={(e) => setSuppForm({ ...suppForm, frequency: e.target.value })} className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold">
                        <option>Diário</option><option>Semanal</option><option>Conforme necessário</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-bold text-gr mb-1 block">Notas</label>
                    <textarea value={suppForm.notes} onChange={(e) => setSuppForm({ ...suppForm, notes: e.target.value })} className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold" rows={2} />
                  </div>
                  <button onClick={() => { playSound('UI'); handleAddSupplement(); }} className="w-full py-3 bg-gd text-white font-bold rounded-xl shadow-lg hover:scale-[1.02] transition-all mt-4">
                    {editingSupplement ? 'Salvar Alterações' : 'Adicionar Suplemento'}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>,
          document.body
        )}
      </AnimatePresence>

      {/* Weight & Goal Modal */}
      <AnimatePresence>
        {showWeightGoalModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { playSound('UI'); setShowWeightGoalModal(false); }} className="absolute inset-0 bg-black/40 dark:bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="relative w-full max-w-sm bg-sb rounded-[32px] p-8 shadow-2xl">
              <h3 className="font-serif text-xl font-bold text-dk mb-6">Atualizar Peso & Meta</h3>
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-gr mb-1 block">Peso Atual (kg)</label>
                  <input type="number" step="0.1" value={weightGoalForm.weight || ''} onChange={(e) => setWeightGoalForm({ ...weightGoalForm, weight: e.target.value === '' ? 0 : parseFloat(e.target.value) })} className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold" />
                </div>
                <div>
                  <label className="text-xs font-bold text-gr mb-1 block">Meta de Peso (kg)</label>
                  <input type="number" step="0.1" value={weightGoalForm.weightGoal || ''} onChange={(e) => setWeightGoalForm({ ...weightGoalForm, weightGoal: e.target.value === '' ? 0 : parseFloat(e.target.value) })} className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold" />
                </div>
                {weightGoalError && <p role="alert" className="mt-3 text-sm font-semibold text-red-600 dark:text-red-400">{weightGoalError}</p>}
                <div className="flex gap-3 mt-4">
                  <button onClick={() => { playSound('UI'); setShowWeightGoalModal(false); }} className="flex-1 py-3 bg-cr text-gr font-bold rounded-xl hover:bg-gp transition-all">Cancelar</button>
                  <button disabled={!!weightGoalError} onClick={() => { if (weightGoalError) return; playSound('UI'); if (weightGoalForm.weight !== state.weight) updateWeight(weightGoalForm.weight); setWeightGoal(weightGoalForm.weightGoal); setShowWeightGoalModal(false); }} className="flex-1 py-3 bg-gd text-white font-bold rounded-xl shadow-lg hover:scale-[1.02] transition-all disabled:opacity-50 disabled:hover:scale-100">Salvar</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Prompt Modal */}
      <AnimatePresence>
        {promptModal.isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => { playSound('UI'); setPromptModal({ ...promptModal, isOpen: false }); }} className="absolute inset-0 bg-black/60 dark:bg-black/70 backdrop-blur-sm" />
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="relative w-full max-w-sm bg-sb rounded-[32px] p-8 shadow-2xl">
              <h3 className="font-serif text-xl font-bold text-dk mb-6">{promptModal.title}</h3>
              <div className="space-y-4">
                <input
                  type="number" step="0.1"
                  value={promptModal.value}
                  onChange={(e) => setPromptModal({ ...promptModal, value: e.target.value })}
                  className="w-full p-3 rounded-xl bg-gp border border-gl/10 text-dk font-bold"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      playSound('UI');
                      promptModal.onSubmit(promptModal.value);
                      setPromptModal({ ...promptModal, isOpen: false });
                    }
                  }}
                />
                <div className="flex gap-3 mt-4">
                  <button onClick={() => { playSound('UI'); setPromptModal({ ...promptModal, isOpen: false }); }} className="flex-1 py-3 bg-cr text-gr font-bold rounded-xl hover:bg-gp transition-all">Cancelar</button>
                  <button onClick={() => { playSound('UI'); promptModal.onSubmit(promptModal.value); setPromptModal({ ...promptModal, isOpen: false }); }} className="flex-1 py-3 bg-gd text-white font-bold rounded-xl shadow-lg hover:scale-[1.02] transition-all">Salvar</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </motion.div>
  );
});
