import React from 'react';
import { motion } from 'motion/react';
import {
  Dumbbell, Flame, Heart, Brain, TrendingUp, Target, Sparkles,
  Shield, Droplets, Moon, Zap, Award, CheckCircle2, Trophy, Clock
} from 'lucide-react';
import { cn } from '../lib/utils';

// ── 1. Slide de Treinos & Físico ──────────────────────────────────────────────
export function WorkoutSlideVisual() {
  return (
    <div className="relative w-full max-w-[340px] sm:max-w-[380px] mx-auto py-2">
      {/* Halo de fundo */}
      <div className="absolute -inset-4 bg-linear-to-r from-blue-500/20 via-cyan-500/20 to-teal-500/20 rounded-full blur-2xl pointer-events-none opacity-60" />

      {/* Card Principal Flutuante */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative rounded-3xl border border-white/20 bg-black/40 backdrop-blur-xl p-5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden"
      >
        <div className="absolute top-0 inset-x-0 h-0.5 bg-linear-to-r from-cyan-400 via-blue-500 to-indigo-500" />
        
        {/* Header do Exercício */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/30">
              <Dumbbell size={22} />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-[0.16em] text-cyan-300">Série em andamento</span>
              <h3 className="font-serif text-base font-black text-white leading-tight">Supino com Halteres</h3>
            </div>
          </div>
          <span className="rounded-full border border-cyan-400/30 bg-cyan-400/10 px-2.5 py-1 text-[10px] font-black text-cyan-300">
            Peito & Tríceps
          </span>
        </div>

        {/* Timer e Séries */}
        <div className="mt-4 grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="flex items-center gap-1.5 text-white/50 text-[10px] font-bold uppercase tracking-wider">
              <Clock size={12} className="text-cyan-300" /> Tempo
            </div>
            <div className="text-2xl font-black font-serif text-white mt-1">00:45</div>
            <span className="text-[9px] text-emerald-400 font-bold">● Descanso ideal</span>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="flex items-center gap-1.5 text-white/50 text-[10px] font-bold uppercase tracking-wider">
              <Zap size={12} className="text-amber-300" /> Repetições
            </div>
            <div className="text-2xl font-black font-serif text-white mt-1">4 × 12</div>
            <span className="text-[9px] text-white/50 font-bold">Carga: 24 kg</span>
          </div>
        </div>

        {/* Marcador de Séries */}
        <div className="mt-3.5 flex items-center gap-2">
          {['S1', 'S2', 'S3', 'S4'].map((s, idx) => (
            <div
              key={s}
              className={cn(
                'flex-1 py-1.5 rounded-xl text-center text-[10px] font-black border transition-all',
                idx < 2
                  ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300'
                  : idx === 2
                    ? 'bg-cyan-400 border-cyan-300 text-black shadow-md shadow-cyan-500/30 animate-pulse'
                    : 'bg-white/5 border-white/10 text-white/30'
              )}
            >
              {idx < 2 ? '✓' : s}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Mini-badge Flutuante de XP */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-3 -right-2 flex items-center gap-2 rounded-2xl border border-cyan-400/40 bg-linear-to-r from-cyan-500/90 to-blue-600/90 px-3.5 py-2 text-white shadow-xl shadow-cyan-500/30 backdrop-blur-md"
      >
        <Sparkles size={14} className="text-amber-300" />
        <span className="text-xs font-black">+25 XP Físico</span>
      </motion.div>
    </div>
  );
}

// ── 2. Slide de Saúde Integrada ──────────────────────────────────────────────
export function HealthSlideVisual() {
  return (
    <div className="relative w-full max-w-[340px] sm:max-w-[380px] mx-auto py-2">
      <div className="absolute -inset-4 bg-linear-to-r from-teal-500/20 via-emerald-500/20 to-cyan-500/20 rounded-full blur-2xl pointer-events-none opacity-60" />

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative rounded-3xl border border-white/20 bg-black/40 backdrop-blur-xl p-5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden space-y-3.5"
      >
        <div className="absolute top-0 inset-x-0 h-0.5 bg-linear-to-r from-teal-400 via-emerald-400 to-cyan-400" />

        {/* Hidratação em Destaque */}
        <div className="flex items-center justify-between rounded-2xl border border-teal-500/20 bg-teal-500/10 p-3.5">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-400/20 text-teal-300 border border-teal-400/30">
              <Droplets size={20} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-teal-300">Hidratação Fluida</p>
              <p className="text-base font-black text-white">2.250 <span className="text-xs font-normal text-white/60">/ 3.000 ml</span></p>
            </div>
          </div>
          <span className="text-xs font-black text-teal-300 bg-teal-400/15 px-2.5 py-1 rounded-full">75%</span>
        </div>

        {/* Sono e Jejum Grid */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="flex items-center gap-1.5 text-indigo-300 text-[10px] font-bold uppercase tracking-wider">
              <Moon size={13} /> Sono
            </div>
            <div className="text-xl font-black font-serif text-white mt-1">8h 15m</div>
            <p className="text-[9px] text-emerald-400 font-bold mt-0.5">Score: 94 (Excelente)</p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <div className="flex items-center gap-1.5 text-amber-300 text-[10px] font-bold uppercase tracking-wider">
              <Flame size={13} /> Jejum 16:8
            </div>
            <div className="text-xl font-black font-serif text-white mt-1">14h 20m</div>
            <p className="text-[9px] text-teal-300 font-bold mt-0.5">Fase: Cetose ativa</p>
          </div>
        </div>

        {/* Linha de Progresso Visual de Sono */}
        <div className="space-y-1">
          <div className="flex justify-between text-[9px] font-bold text-white/50">
            <span>Meta de Descanso</span>
            <span className="text-emerald-400">Meta batida! 🎉</span>
          </div>
          <div className="h-2 w-full rounded-full bg-white/10 overflow-hidden">
            <div className="h-full rounded-full bg-linear-to-r from-teal-400 to-emerald-400 w-[100%]" />
          </div>
        </div>
      </motion.div>

      {/* Badge Flutuante */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-3 -left-2 flex items-center gap-2 rounded-2xl border border-emerald-400/40 bg-linear-to-r from-teal-500/90 to-emerald-600/90 px-3.5 py-2 text-white shadow-xl shadow-teal-500/30 backdrop-blur-md"
      >
        <Heart size={14} className="text-rose-300" />
        <span className="text-xs font-black">Saúde em Equilíbrio</span>
      </motion.div>
    </div>
  );
}

// ── 3. Slide de Mente & Equilíbrio ───────────────────────────────────────────
export function MindSlideVisual() {
  return (
    <div className="relative w-full max-w-[340px] sm:max-w-[380px] mx-auto py-2">
      <div className="absolute -inset-4 bg-linear-to-r from-indigo-500/20 via-violet-500/20 to-purple-500/20 rounded-full blur-2xl pointer-events-none opacity-60" />

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative rounded-3xl border border-white/20 bg-black/40 backdrop-blur-xl p-5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden flex flex-col items-center text-center space-y-4"
      >
        <div className="absolute top-0 inset-x-0 h-0.5 bg-linear-to-r from-violet-400 via-purple-400 to-indigo-400" />

        {/* Orbe Respiratório Animado */}
        <div className="relative flex items-center justify-center my-1">
          <motion.div
            animate={{ scale: [1, 1.22, 1], opacity: [0.3, 0.6, 0.3] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute h-28 w-28 rounded-full bg-violet-500/30 blur-md"
          />
          <motion.div
            animate={{ scale: [1, 1.14, 1] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className="relative flex h-20 w-20 items-center justify-center rounded-full border-2 border-violet-400/60 bg-linear-to-br from-violet-600/60 to-indigo-700/60 shadow-[0_0_30px_rgba(139,92,246,0.4)] text-white"
          >
            <Brain size={30} className="text-violet-200" />
          </motion.div>
        </div>

        <div>
          <span className="text-[10px] font-black uppercase tracking-[0.2em] text-violet-300">Respiração Guiada</span>
          <p className="text-sm font-black text-white mt-0.5">Inspire a calma, expire o estresse</p>
        </div>

        {/* Seletor de Humor do Dia */}
        <div className="w-full rounded-2xl border border-white/10 bg-white/5 p-3">
          <p className="text-[10px] font-bold text-white/50 uppercase tracking-wider mb-2">Check-in de Humor</p>
          <div className="flex justify-between items-center px-1">
            {[
              { emoji: '😞', label: 'Baixo' },
              { emoji: '😐', label: 'Neutro' },
              { emoji: '😊', label: 'Bem' },
              { emoji: '🤩', label: 'Radiante', active: true },
            ].map((m) => (
              <div
                key={m.label}
                className={cn(
                  'flex flex-col items-center gap-1 p-2 rounded-xl transition-all',
                  m.active
                    ? 'bg-violet-500/30 border border-violet-400/50 scale-110 shadow-md shadow-violet-500/30'
                    : 'opacity-50'
                )}
              >
                <span className="text-xl">{m.emoji}</span>
                <span className="text-[8px] font-black text-white">{m.label}</span>
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Badge Flutuante */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-3 -right-2 flex items-center gap-2 rounded-2xl border border-violet-400/40 bg-linear-to-r from-violet-600/90 to-purple-600/90 px-3.5 py-2 text-white shadow-xl shadow-violet-500/30 backdrop-blur-md"
      >
        <Sparkles size={14} className="text-yellow-300" />
        <span className="text-xs font-black">Clareza & Foco</span>
      </motion.div>
    </div>
  );
}

// ── 4. Slide de Gamificação & RPG ─────────────────────────────────────────────
export function RpgSlideVisual() {
  return (
    <div className="relative w-full max-w-[340px] sm:max-w-[380px] mx-auto py-2">
      <div className="absolute -inset-4 bg-linear-to-r from-amber-500/20 via-orange-500/20 to-yellow-500/20 rounded-full blur-2xl pointer-events-none opacity-60" />

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative rounded-3xl border border-white/20 bg-black/40 backdrop-blur-xl p-5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden space-y-4"
      >
        <div className="absolute top-0 inset-x-0 h-0.5 bg-linear-to-r from-amber-400 via-orange-400 to-yellow-400" />

        {/* Nível Hero */}
        <div className="flex items-center gap-3.5">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 border-amber-400/60 bg-linear-to-br from-amber-500/30 to-orange-600/30 text-amber-300 shadow-[0_0_20px_rgba(245,158,11,0.35)]">
            <Trophy size={28} />
          </div>
          <div className="min-w-0 flex-1">
            <span className="text-[10px] font-black uppercase tracking-wider text-amber-300">Nível Atual</span>
            <h3 className="font-serif text-lg font-black text-white leading-tight">Mente Blindada</h3>
            <p className="text-[11px] text-white/60">3.450 / 4.000 XP (86%)</p>
          </div>
          <span className="rounded-full bg-amber-400/20 border border-amber-400/40 px-2.5 py-1 text-[11px] font-black text-amber-300">
            Nível 5
          </span>
        </div>

        {/* Barra de XP */}
        <div className="space-y-1">
          <div className="h-2.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div className="h-full rounded-full bg-linear-to-r from-amber-400 to-orange-500 w-[86%]" />
          </div>
          <p className="text-right text-[9px] font-bold text-amber-300/80">Faltam 550 XP para o Nível 6</p>
        </div>

        {/* Sequência & 3 Escudos */}
        <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 p-3">
          <div className="flex items-center gap-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-orange-500/20 text-orange-400 border border-orange-500/30">
              <Flame size={18} />
            </div>
            <div>
              <p className="text-[9px] font-bold text-white/50 uppercase">Ofensiva</p>
              <p className="text-sm font-black text-white">14 Dias Seguidos</p>
            </div>
          </div>

          {/* 3 Escudos */}
          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className="flex h-7 w-7 items-center justify-center rounded-xl border border-amber-400/40 bg-amber-400/20 text-amber-300"
                title="Escudo ativo"
              >
                <Shield size={13} strokeWidth={2.5} />
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      {/* Badge Flutuante */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 2.8, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-3 -right-2 flex items-center gap-2 rounded-2xl border border-amber-400/40 bg-linear-to-r from-amber-500/90 to-orange-600/90 px-3.5 py-2 text-white shadow-xl shadow-amber-500/30 backdrop-blur-md"
      >
        <Award size={14} className="text-yellow-200" />
        <span className="text-xs font-black">Nova Medalha Desbloqueada!</span>
      </motion.div>
    </div>
  );
}

// ── 5. Slide de Metas Claras ──────────────────────────────────────────────────
export function GoalsSlideVisual() {
  return (
    <div className="relative w-full max-w-[340px] sm:max-w-[380px] mx-auto py-2">
      <div className="absolute -inset-4 bg-linear-to-r from-rose-500/20 via-pink-500/20 to-orange-500/20 rounded-full blur-2xl pointer-events-none opacity-60" />

      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative rounded-3xl border border-white/20 bg-black/40 backdrop-blur-xl p-5 shadow-[0_20px_50px_rgba(0,0,0,0.5)] overflow-hidden space-y-4"
      >
        <div className="absolute top-0 inset-x-0 h-0.5 bg-linear-to-r from-rose-400 via-pink-400 to-orange-400" />

        {/* Meta Principal */}
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-500/20 text-rose-300 border border-rose-500/30">
              <Target size={22} />
            </div>
            <div>
              <span className="text-[10px] font-black uppercase tracking-wider text-rose-300">Meta Prioritária</span>
              <h3 className="font-serif text-base font-black text-white leading-tight">Alcançar 68 kg com Saúde</h3>
            </div>
          </div>
          <span className="rounded-full border border-rose-400/30 bg-rose-400/10 px-2 py-0.5 text-[9px] font-black text-rose-300">
            Físico
          </span>
        </div>

        {/* Barra com Marcos de 25, 50, 75% */}
        <div className="space-y-1.5">
          <div className="flex justify-between text-xs font-bold text-white/70">
            <span>Progresso Atual: <strong>72%</strong></span>
            <span className="text-rose-300 font-black">-4.2 kg eliminados</span>
          </div>
          <div className="relative h-3 w-full rounded-full bg-white/10 overflow-hidden">
            <div className="h-full rounded-full bg-linear-to-r from-rose-500 to-pink-500 w-[72%]" />
            {/* Linhas de marcos */}
            <div className="absolute inset-0 flex justify-between pointer-events-none px-[25%] opacity-30">
              <div className="w-0.5 h-full bg-white" />
              <div className="w-0.5 h-full bg-white" />
            </div>
          </div>
        </div>

        {/* Prazo e Conclusão */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="text-[9px] font-bold text-white/50 uppercase">Prazo Final</p>
            <p className="text-sm font-black text-white mt-0.5">30 de Outubro</p>
            <span className="inline-block mt-1 text-[9px] font-black text-amber-300 bg-amber-400/15 px-2 py-0.5 rounded-full">
              📅 Faltam 12 dias
            </span>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-3">
            <p className="text-[9px] font-bold text-white/50 uppercase">Recompensa</p>
            <p className="text-sm font-black text-white mt-0.5">+50 XP Geral</p>
            <span className="inline-block mt-1 text-[9px] font-black text-emerald-300 bg-emerald-400/15 px-2 py-0.5 rounded-full">
              🏆 Badge Campeão
            </span>
          </div>
        </div>
      </motion.div>

      {/* Badge Flutuante */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-3 -left-2 flex items-center gap-2 rounded-2xl border border-rose-400/40 bg-linear-to-r from-rose-500/90 to-pink-600/90 px-3.5 py-2 text-white shadow-xl shadow-rose-500/30 backdrop-blur-md"
      >
        <CheckCircle2 size={14} className="text-white" />
        <span className="text-xs font-black">Resultados Comprovados</span>
      </motion.div>
    </div>
  );
}

// ── Mapeamento Geral dos Visuais ──────────────────────────────────────────────
export const ONBOARDING_VISUALS = [
  WorkoutSlideVisual,
  HealthSlideVisual,
  MindSlideVisual,
  RpgSlideVisual,
  GoalsSlideVisual,
] as const;
