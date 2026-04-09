import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn, glassCardClass } from '../../lib/utils';
import { CardGlow } from '../../components/CardGlow';
import {
  Sparkles,
  Plus,
  History,
  CheckCircle2,
  Clock,
  Droplets,
  Activity,
  Utensils,
  RotateCcw,
  X,
} from 'lucide-react';
import type { SupplementLog } from '../../context/AppContext';

interface SuppFormState {
  name: string;
  dosage: string;
  time: string;
  frequency: string;
  type: string;
  notes: string;
}

interface SaudeSuplementosProps {
  dailyLogs: SupplementLog[];
  supplementRecommendations: { name: string; reason: string; dose: string }[];
  supplementWeekSummary: { date: Date; logs: SupplementLog[]; allTaken: boolean; someTaken: boolean }[];
  weeklyAdherence: string;
  showSuppModal: boolean;
  setShowSuppModal: (v: boolean) => void;
  editingSupplement: SupplementLog | null;
  setEditingSupplement: (v: SupplementLog | null) => void;
  suppForm: SuppFormState;
  setSuppForm: (f: SuppFormState) => void;
  handleAddSupplement: () => void;
  toggleSupplement: (date: string, id: string) => void;
  deleteSupplement: (date: string, id: string) => void;
  today: string;
  playSound: (s: string) => void;
  showDeleteConfirm: { show: boolean; id: string; name: string } | null;
  setShowDeleteConfirm: (v: { show: boolean; id: string; name: string } | null) => void;
  saveMessage: string | null;
}

export const SaudeSuplementos: React.FC<SaudeSuplementosProps> = ({
  dailyLogs,
  supplementRecommendations,
  supplementWeekSummary,
  weeklyAdherence,
  setShowSuppModal,
  editingSupplement,
  setEditingSupplement,
  suppForm,
  setSuppForm,
  handleAddSupplement,
  toggleSupplement,
  deleteSupplement,
  today,
  playSound,
  showDeleteConfirm,
  setShowDeleteConfirm,
  saveMessage,
}) => {
  return (
    <motion.div
      key="supplements"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.15 }}
      className="space-y-6"
    >
      <div className="flex justify-between items-center">
        <h3 className="font-serif text-xl font-bold text-dk">Minha Suplementação</h3>
        <button
          onClick={() => { playSound('UI'); setShowSuppModal(true); }}
          className="flex items-center gap-2 px-4 py-2 bg-gd text-white rounded-xl text-xs font-bold shadow-lg hover:scale-105 transition-all"
        >
          <Plus size={16} />
          Adicionar
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {dailyLogs.map((s) => (
          <div key={s.id} className={cn(glassCardClass, 'p-5 flex items-center justify-between group transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-gd/10')}>
            <div className="flex items-center gap-4">
              <button
                onClick={() => { playSound('UI'); toggleSupplement(today, s.id); }}
                className={cn(
                  'w-10 h-10 rounded-full flex items-center justify-center transition-all',
                  s.taken ? 'bg-gd text-white' : 'bg-gp text-gr border border-gl/10'
                )}
              >
                {s.taken ? <CheckCircle2 size={20} /> : <div className="w-4 h-4 rounded-full border-2 border-gl/20" />}
              </button>
              <div>
                <h4 className="font-bold text-dk text-sm">{s.name}</h4>
                <div className="flex flex-wrap items-center gap-2 text-[10px] text-gr">
                  <span className="flex items-center gap-1"><Clock size={10} /> {s.time}</span>
                  <span>•</span>
                  <span>{s.dosage}</span>
                  <span>•</span>
                  <span>{(s as any).type}</span>
                  <span>•</span>
                  <span>{(s as any).frequency}</span>
                </div>
                {(s as any).notes && <p className="text-[10px] text-gr/70 mt-1 italic">"{(s as any).notes}"</p>}
              </div>
            </div>
            <div className="flex items-center gap-2">
              {s.taken && <span className="text-[10px] font-bold text-gd uppercase mr-2">Concluído</span>}
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => {
                    setEditingSupplement(s);
                    setSuppForm({
                      name: s.name,
                      dosage: s.dosage,
                      time: s.time,
                      frequency: (s as any).frequency || 'Diário',
                      type: (s as any).type || 'Cápsula',
                      notes: (s as any).notes || '',
                    });
                    setShowSuppModal(true);
                  }}
                  className="p-2 text-gr hover:text-gd transition-colors"
                >
                  <History size={16} />
                </button>
                <button
                  onClick={() => { playSound('UI'); setShowDeleteConfirm({ show: true, id: s.id, name: s.name }); }}
                  className="p-2 text-gr hover:text-red-500 transition-colors"
                >
                  <RotateCcw size={16} className="rotate-45" />
                </button>
              </div>
            </div>
          </div>
        ))}
        {dailyLogs.length === 0 && (
          <div className="col-span-full text-center py-12 text-gr">Nenhum suplemento registrado para hoje.</div>
        )}
      </div>

      {/* Recomendações */}
      <div className={cn(glassCardClass, 'p-8')}>
        <h4 className="font-serif text-lg font-bold text-dk mb-6 flex items-center gap-2">
          <Sparkles size={20} className="text-gd" />
          Recomendações Inteligentes
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {supplementRecommendations.map((rec, i) => (
            <div key={i} className="bg-cr p-4 rounded-2xl border border-gl/5 transition-all duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-gd/10">
              <div className="text-xs font-bold text-dk mb-1 font-serif">{rec.name}</div>
              <p className="text-[10px] text-gr mb-2 leading-relaxed">{rec.reason}</p>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold text-gd">{rec.dose}</span>
                <button
                  onClick={() => {
                    setSuppForm({ ...suppForm, name: rec.name, dosage: rec.dose });
                    setShowSuppModal(true);
                  }}
                  className="text-[10px] font-bold text-gr hover:text-gd transition-colors"
                >
                  Adicionar +
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Histórico de Suplementação */}
      <div className="mt-8">
        <h4 className="font-serif text-lg font-bold text-dk mb-6 flex items-center gap-2">
          <History size={20} className="text-gd" /> Histórico de Suplementação
        </h4>
        <div className={cn(glassCardClass, 'p-6')}>
          <div className="flex items-center justify-between mb-6 overflow-x-auto pb-2">
            <div className="flex gap-2 min-w-max">
              {supplementWeekSummary.map((item, i) => (
                <div key={i} className="flex flex-col items-center gap-1">
                  <div className={cn(
                    'w-10 h-10 rounded-xl flex items-center justify-center text-[10px] font-bold transition-all border',
                    item.allTaken ? 'bg-gd text-white border-gd' : item.someTaken ? 'bg-gd/10 text-gd border-gd/20' : 'bg-gp text-gr border-gl/5'
                  )}>
                    {item.date.getDate()}
                  </div>
                  <span className="text-[8px] uppercase font-bold text-gr/50">
                    {item.date.toLocaleDateString('pt-BR', { weekday: 'short' }).slice(0, 3)}
                  </span>
                </div>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-4 rounded-2xl bg-gp/30 border border-gl/5">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gd/10 flex items-center justify-center text-gd">
                  <Activity size={16} />
                </div>
                <span className="text-xs font-bold text-dk">Taxa de Adesão Semanal</span>
              </div>
              <span className="text-sm font-bold text-gd">{weeklyAdherence}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dicas de Suplementação */}
      <div className="mt-8">
        <h4 className="font-serif text-lg font-bold text-dk mb-6 flex items-center gap-2">
          <Sparkles size={20} className="text-gd" /> Dicas de Suplementação
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {[
            { title: 'Consistência', text: 'Tome seus suplementos no mesmo horário todos os dias.', icon: Clock },
            { title: 'Hidratação', text: 'Muitos suplementos exigem uma ingestão maior de água.', icon: Droplets },
            { title: 'Alimentação', text: 'Verifique se deve ser tomado com comida ou em jejum.', icon: Utensils },
            { title: 'Profissional', text: 'Consulte sempre um nutricionista ou médico.', icon: Activity },
          ].map((tip, i) => (
            <div key={i} className={cn(glassCardClass, 'p-4 flex gap-3')}>
              <div className="w-8 h-8 rounded-lg bg-gp flex items-center justify-center text-gd shrink-0">
                <tip.icon size={16} />
              </div>
              <div>
                <h5 className="font-bold text-dk text-xs mb-1">{tip.title}</h5>
                <p className="text-[10px] text-gr leading-relaxed">{tip.text}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Save toast */}
      <AnimatePresence>
        {saveMessage && (
          <motion.div
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 50 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[60] px-6 py-3 bg-dk text-white rounded-2xl shadow-2xl flex items-center gap-3 border border-white/10"
          >
            <div className="w-6 h-6 rounded-full bg-gd flex items-center justify-center">
              <CheckCircle2 size={14} />
            </div>
            <span className="text-sm font-bold">{saveMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirm Modal */}
      <AnimatePresence>
        {showDeleteConfirm?.show && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-sb rounded-3xl p-6 w-full max-sm:max-w-xs max-w-sm shadow-2xl border border-red-500/20 dark:border-red-500/10 text-center"
            >
              <div className="w-16 h-16 bg-red-100 dark:bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-4">
                <X className="text-red-500" size={32} />
              </div>
              <h3 className="text-xl font-black text-dk dark:text-white mb-2">Excluir Suplemento?</h3>
              <p className="text-gr text-sm mb-6">
                Tem certeza que deseja excluir "{showDeleteConfirm.name}"? Esta ação não pode ser desfeita.
              </p>
              <div className="space-y-3">
                <button
                  onClick={() => {
                    playSound('SUCCESS');
                    deleteSupplement(today, showDeleteConfirm.id);
                    setShowDeleteConfirm(null);
                  }}
                  className="w-full py-3.5 bg-red-500 hover:bg-red-600 text-white rounded-xl font-black text-sm shadow-lg shadow-red-500/20 transition-all"
                >
                  Sim, Excluir
                </button>
                <button
                  onClick={() => { playSound('UI'); setShowDeleteConfirm(null); }}
                  className="w-full py-3.5 bg-cr dark:bg-white/5 text-dk dark:text-white rounded-xl font-bold text-sm transition-all"
                >
                  Cancelar
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};
