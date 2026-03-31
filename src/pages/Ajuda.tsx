import React from 'react';
import { motion } from 'motion/react';
import { cn, glassCardClass } from '../lib/utils';
import { CardGlow } from '../components/CardGlow';
import { Shield, HelpCircle, ArrowLeft, ShieldCheck, Lock, Eye, Database, Info, Sparkles, ChevronRight } from 'lucide-react';

interface AjudaProps {
  onBack: () => void;
  onGoToChangelog: () => void;
}

export function Ajuda({ onBack, onGoToChangelog }: AjudaProps) {
  const faqs = [
    { 
      q: 'Como funciona o sistema de XP?', 
      a: 'Você ganha XP ao completar tarefas diárias, registrar treinos e manter a consistência. Quanto mais XP, maior seu nível e evolução visual no app.' 
    },
    { 
      q: 'Posso usar o app offline?', 
      a: 'Sim, você pode usar o app offline. Quando você estiver conectado à internet novamente, seus dados serão transferidos automaticamente para a nuvem.' 
    },
    { 
      q: 'Como altero minha meta de peso?', 
      a: 'Vá em "Meu Perfil" e atualize o campo "Meta de Peso". O app ajustará suas métricas automaticamente.' 
    },
    { 
      q: 'O que acontece se eu desativar minha conta?', 
      a: 'Sua conta será desativada temporariamente. Caso você não a reative, seus dados serão automaticamente apagados após 30 dias.' 
    }
  ];

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.15 }}
      className="space-y-8 pb-12 max-w-6xl lg:max-w-none mx-auto lg:mx-0 lg:px-4"
    >
      {/* Header com botão de voltar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 mb-2">
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-2.5 bg-cd rounded-2xl border border-gl/10 hover:bg-cr hover:border-gd transition-all group"
          >
            <ArrowLeft size={20} className="text-gr group-hover:text-gd" />
          </button>
          <div>
            <h1 className="text-2xl font-bold text-dk tracking-tight">Ajuda e Privacidade</h1>
            <p className="text-sm text-gr">Suporte e transparência sobre seus dados</p>
          </div>
        </div>

        {/* Changelog Shortcut */}
        <button 
          onClick={onGoToChangelog}
          className="flex items-center gap-3 p-3 px-5 bg-gp/50 hover:bg-gp text-gd border border-gd/10 hover:border-gd/30 rounded-2xl transition-all group self-start sm:self-center"
        >
          <div className="w-8 h-8 bg-white dark:bg-dk/20 rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform">
            <Sparkles size={18} />
          </div>
          <div className="text-left">
            <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-1">Novidades</p>
            <p className="text-xs font-bold text-dk/80">Notas de Atualização</p>
          </div>
          <ChevronRight size={16} className="ml-2 opacity-40 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
        </button>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Coluna 1: Política de Privacidade */}
        <div className="space-y-6">
          <div className="bg-cd rounded-[32px] p-8 shadow-sh border border-gl/12 relative overflow-hidden group min-h-full">
            <div className="absolute -top-12 -right-12 p-8 opacity-[0.03] group-hover:opacity-[0.05] transition-opacity rotate-12">
              <Shield size={240} />
            </div>
            
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-blue-50 dark:bg-blue-900/20 rounded-2xl flex items-center justify-center text-blue-500 shadow-inner">
                <ShieldCheck size={28} />
              </div>
              <h2 className="text-xl font-bold text-dk">Política de Privacidade</h2>
            </div>

            <div className="space-y-6 text-sm text-gr leading-relaxed relative z-10">
              <p className="text-[15px]">
                O <strong>FitRoutine</strong> valoriza sua privacidade. Seus dados de saúde, treinos e progresso são armazenados de forma segura utilizando o Firebase da Google.
              </p>

              <div className="grid gap-4">
                {[
                  { icon: Database, title: 'Coleta de Dados', desc: 'Coletamos apenas o necessário para o funcionamento do app, como peso e registros de treino.' },
                  { icon: Eye, title: 'Uso das Informações', desc: 'Seus dados são usados exclusivamente para gerar métricas de saúde e acompanhar seu progresso.' },
                  { icon: Lock, title: 'Segurança', desc: 'Utilizamos autenticação segura para garantir que apenas você acesse seus dados sensíveis.' }
                ].map((item, i) => (
                  <div key={i} className="flex gap-4 p-5 bg-cr/50 backdrop-blur-sm rounded-[24px] border border-gl/5 hover:border-gd/10 transition-colors">
                    <div className="w-10 h-10 shrink-0 bg-cd rounded-xl flex items-center justify-center text-gd shadow-sm">
                      <item.icon size={20} />
                    </div>
                    <div>
                      <h4 className="font-bold text-dk text-[14px] mb-1">{item.title}</h4>
                      <p className="text-[12px] leading-snug opacity-80">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-5 bg-gp/20 rounded-2xl border border-gd/10 flex items-start gap-3 mt-4">
                <Info size={18} className="text-gd shrink-0 mt-0.5" />
                <p className="text-[12px] text-dk/70 italic leading-normal">
                  Seus dados nunca são vendidos ou compartilhados com terceiros. Ao utilizar o FitRoutine, você concorda com o processamento seguro de seus dados.
                </p>
              </div>

              <div className="pt-6 flex items-center justify-between border-t border-gl/5">
                <span className="text-[11px] text-gr/60">Última atualização: 30 de Março de 2026</span>
                <span className="px-2 py-1 bg-green-50 text-green-600 rounded-md text-[10px] font-black uppercase tracking-wider">Seguro</span>
              </div>
            </div>
          </div>
        </div>

        {/* Coluna 2: FAQ */}
        <div className="space-y-6">
          <div className="bg-cd rounded-[32px] p-8 shadow-sh border border-gl/12 h-full">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-12 h-12 bg-purple-50 dark:bg-purple-900/20 rounded-2xl flex items-center justify-center text-purple-600 shadow-inner">
                <HelpCircle size={28} />
              </div>
              <h2 className="text-xl font-bold text-dk">Perguntas Frequentes</h2>
            </div>

            <div className="space-y-4">
              {faqs.map((faq, index) => (
                <div 
                  key={index} 
                  className="p-5 bg-cr/50 rounded-2xl border border-gl/5 hover:border-gd/30 hover:bg-cr transition-all group cursor-default"
                >
                  <h3 className="font-bold text-dk text-[14px] mb-3 flex items-start gap-3 group-hover:text-gd transition-colors">
                    <span className="flex items-center justify-center w-5 h-5 rounded-full bg-gd/10 text-gd text-[10px] font-mono shrink-0 mt-0.5">Q</span>
                    {faq.q}
                  </h3>
                  <p className="text-[13px] text-gr leading-relaxed pl-8 opacity-90 transition-opacity">
                    {faq.a}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 p-8 bg-cd rounded-3xl border-2 border-dashed border-gl/10 text-center group hover:border-gd/30 transition-all">
              <p className="text-sm text-gr mb-4">Não encontrou o que procurava?</p>
              <button className="bg-gd text-white px-6 py-3 rounded-full font-bold text-xs uppercase tracking-widest shadow-lg shadow-gd/20 hover:scale-105 transition-all">
                Falar com Suporte
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
