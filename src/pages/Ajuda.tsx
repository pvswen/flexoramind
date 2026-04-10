import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { ShieldCheck, Lock, Eye, Database, Info, Sparkles, ChevronRight, HelpCircle, ChevronDown, ArrowLeft } from 'lucide-react';
import { PageHero, PageMetaPill, PagePanel } from '../components/PageScaffold';

interface AjudaProps {
  onBack: () => void;
  onGoToChangelog: () => void;
}

export function Ajuda({ onBack, onGoToChangelog }: AjudaProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(null);

  const faqs = [
    {
      q: 'Como funciona o sistema de XP?',
      a: 'Você ganha XP ao completar tarefas diárias, registrar treinos e manter a consistência. Quanto mais XP, maior seu nível e evolução visual no app.',
    },
    {
      q: 'Posso usar o app offline?',
      a: 'Sim, você pode usar o app offline. Quando você estiver conectado à internet novamente, seus dados serão transferidos automaticamente para a nuvem.',
    },
    {
      q: 'Como altero minha meta de peso?',
      a: 'Vá em "Meu Perfil" e atualize o campo "Meta de Peso". O app ajustará suas métricas automaticamente.',
    },
    {
      q: 'O que acontece se eu desativar minha conta?',
      a: 'Sua conta será desativada temporariamente. Caso você não a reative, seus dados serão automaticamente apagados após 30 dias.',
    },
  ];

  const privacyItems = [
    { icon: Database, title: 'Coleta de Dados', desc: 'Coletamos apenas o necessário para o funcionamento do app, como peso e registros de treino.' },
    { icon: Eye, title: 'Uso das Informações', desc: 'Seus dados são usados exclusivamente para gerar métricas de saúde e acompanhar seu progresso.' },
    { icon: Lock, title: 'Segurança', desc: 'Utilizamos autenticação segura (Firebase) para garantir que apenas você acesse seus dados.' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.15 }}
      className="space-y-6 pb-20 w-full"
    >
      <PageHero
        eyebrow="Suporte e privacidade"
        icon={ShieldCheck}
        title="Ajuda e Privacidade"
        description="A mesma linguagem visual nova agora tambem organiza suporte, privacidade e acesso rapido ao changelog sem mexer no fluxo do app."
        actions={(
          <>
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 rounded-[20px] border border-black/8 bg-white/70 px-4 py-3 text-sm font-black text-dk transition hover:border-gd/18 hover:text-gd dark:border-white/10 dark:bg-white/[0.05] dark:text-white"
            >
              <ArrowLeft size={15} />
              Voltar
            </button>
            <button
              onClick={onGoToChangelog}
              className="inline-flex items-center gap-2 rounded-[20px] bg-gd px-4 py-3 text-sm font-black text-white shadow-[0_16px_32px_rgba(37,99,235,0.24)] transition hover:opacity-95"
            >
              <Sparkles size={15} />
              Novidades
              <ChevronRight size={14} className="opacity-70" />
            </button>
          </>
        )}
        meta={(
          <>
            <PageMetaPill tone="accent">4 respostas rapidas</PageMetaPill>
            <PageMetaPill>Firebase protegido</PageMetaPill>
            <PageMetaPill tone="success">Dados nao vendidos</PageMetaPill>
          </>
        )}
      />

      {/* ── Main Content Grid ─────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

        {/* ── Perguntas Frequentes ────────────────────────── */}
        <PagePanel className="p-5">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-8 h-8 bg-gd/10 rounded-xl flex items-center justify-center shrink-0">
              <HelpCircle size={16} className="text-gd" />
            </div>
            <div>
              <p className="text-[10px] font-extrabold text-gr/50 dark:text-white/25 uppercase tracking-[0.15em]">Perguntas Frequentes</p>
              <h3 className="text-sm font-bold text-dk dark:text-white">Suporte Rápido</h3>
            </div>
          </div>

          <div className="space-y-2">
            {faqs.map((faq, i) => (
              <div key={i} className="rounded-2xl border border-black/5 dark:border-white/5 overflow-hidden">
                <button
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="w-full flex items-center justify-between gap-3 p-4 text-left hover:bg-black/[0.02] dark:hover:bg-white/[0.02] transition-colors"
                >
                  <p className="text-[13px] font-bold text-dk dark:text-white leading-snug">{faq.q}</p>
                  <ChevronDown
                    size={15}
                    className={cn('text-gr/50 shrink-0 transition-transform duration-200', openFaq === i && 'rotate-180 text-gd')}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {openFaq === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.15 }}
                      className="overflow-hidden"
                    >
                      <p className="text-[12px] text-gr dark:text-white/50 leading-relaxed px-4 pb-4">{faq.a}</p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}
          </div>

          <div className="mt-5 pt-5 border-t border-black/5 dark:border-white/5 flex flex-col items-center gap-3">
            <p className="text-xs text-gr dark:text-white/40">Não encontrou o que procurava?</p>
            <button className="bg-gd text-white px-8 py-3 rounded-2xl font-black text-xs hover:opacity-90 shadow-lg shadow-gd/20 transition-all hover:-translate-y-0.5">
              Falar com Suporte
            </button>
          </div>
        </PagePanel>

        {/* ── Política de Privacidade ──────────────────────── */}
        <PagePanel className="p-5">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-8 h-8 bg-gd/10 rounded-xl flex items-center justify-center shrink-0">
              <ShieldCheck size={16} className="text-gd" />
            </div>
            <div>
              <p className="text-[10px] font-extrabold text-gr/50 dark:text-white/25 uppercase tracking-[0.15em]">Sua Segurança</p>
              <h3 className="text-sm font-bold text-dk dark:text-white">Política de Privacidade</h3>
            </div>
          </div>

          <p className="text-[13px] text-gr dark:text-white/50 mb-4 leading-relaxed bg-black/5 dark:bg-white/5 p-4 rounded-2xl border border-black/5 dark:border-white/5">
            O <strong className="text-dk dark:text-white font-black">ZenFit</strong> valoriza sua privacidade. Seus dados são armazenados com infraestrutura Tier-1 do Firebase (Google).
          </p>

          <div className="space-y-2.5">
            {privacyItems.map((item, i) => (
              <div key={i} className="flex items-start gap-3 p-4 bg-cr dark:bg-white/5 rounded-2xl border border-black/5 dark:border-white/5">
                <div className="w-9 h-9 rounded-xl bg-gd/10 flex items-center justify-center text-gd shrink-0 border border-gd/15">
                  <item.icon size={16} />
                </div>
                <div>
                  <p className="text-[13px] font-bold text-dk dark:text-white leading-tight">{item.title}</p>
                  <p className="text-[11.5px] text-gr dark:text-white/40 mt-1 leading-relaxed">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-4 bg-amber-500/10 rounded-2xl border border-amber-500/10 flex items-start gap-3">
            <Info size={15} className="text-amber-500 shrink-0 mt-0.5" />
            <p className="text-[11.5px] text-amber-600/80 dark:text-amber-500/70 leading-relaxed font-medium">
              Seus dados nunca são vendidos ou compartilhados com terceiros. Ao utilizar o ZenFit, você concorda com o processamento seguro de seus dados.
            </p>
          </div>

          <div className="mt-5 pt-4 border-t border-black/5 dark:border-white/5 flex items-center justify-between">
            <span className="text-[10px] font-bold text-gr/50 uppercase tracking-wider">Ref: 03 Abr 2026</span>
            <span className="px-2.5 py-1 bg-green-500/10 text-green-500 rounded-lg text-[9px] font-black uppercase tracking-[2px] border border-green-500/20">Protegido</span>
          </div>
        </PagePanel>

      </div>
    </motion.div>
  );
}
