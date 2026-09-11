import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ChevronDown,
  ChevronRight,
  Database,
  HelpCircle,
  Lock,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { panelTransition, pageTransition } from '../lib/motion';
import { cn, glassCardClass } from '../lib/utils';
import { SupportSections } from '../components/SupportSections';
import { PageHero } from '../components/PageHero';

interface AjudaProps {
  onBack: () => void;
  onGoToChangelog: () => void;
}

const FAQS = [
  { question: 'Preciso repetir humor e sono no diário?', answer: 'Não. Hoje, Check-in e Sono compartilham o mesmo registro diário. O diário abre na escrita e preserva o rascunho neste dispositivo.' },
  { question: 'Como planejar e concluir uma atividade?', answer: 'Em Minha rotina, adicione uma atividade e escolha os dias. Realizar abre o recurso; salvar o registro conclui a ocorrência escolhida. Desfazer marcação não apaga treinos, refeições ou diário. Você também pode reagendar, pular ou pausar o planejamento.' },
  { question: 'Onde estão meus temas anteriores?', answer: 'Aparência começa com três paletas e opções de modo e movimento. Abra Personalização avançada para os outros temas, fundos e editor. Salvar um tema na coleção não o aplica automaticamente.' },
  { question: 'Por que há um valor antigo de água separado?', answer: 'Versões anteriores usaram unidades diferentes. O valor original foi preservado, sem conversão por suposição. Os novos registros usam mililitros e ficam identificados; o valor anterior não entra nas novas médias.' },
  {
    question: 'Como acompanho minha evolução?',
    answer: 'Abra Evolução para consultar registros e relatórios de corpo e mente. Pontos, níveis e desafios não fazem mais parte da experiência; os dados antigos foram preservados.',
  },
  {
    question: 'Consigo usar o app sem internet?',
    answer: 'Registros já carregados e rascunhos podem continuar disponíveis no aparelho. A sincronização depende de conexão e de sessão válida; consulte o indicador de salvamento. Não limpe os dados do navegador com alterações pendentes.',
  },
  {
    question: 'Onde altero minhas metas?',
    answer: 'Suas metas ficam em Minha rotina → Metas. Perfil e preferências ficam no botão da conta, no topo.',
  },
  {
    question: 'Posso apagar meus dados?',
    answer: 'Sim. Você pode solicitar remoção da conta e dos dados vinculados. Dados desativados são removidos após o prazo operacional informado no app.',
  },
];

const PRIVACY_ITEMS = [
  {
    icon: Database,
    title: 'Dados essenciais',
    text: 'Guardamos apenas informações necessárias para hábitos, treinos, saúde, progresso e autenticação.',
  },
  {
    icon: Lock,
    title: 'Acesso protegido',
    text: 'A conta usa autenticação segura e regras de acesso para manter seus registros vinculados ao seu usuário.',
  },
  {
    icon: ShieldCheck,
    title: 'Sem venda de dados',
    text: 'Seus dados não são vendidos. Eles são usados para entregar métricas, histórico e personalização dentro do FlexoraMind.',
  },
  {
    icon: Trash2,
    title: 'Controle do usuário',
    text: 'Você pode atualizar informações, desativar conta e solicitar remoção conforme a política de privacidade.',
  },
  {
    icon: Database,
    title: 'Exportação e retenção',
    text: 'Relatórios Pro podem ser exportados em CSV/JSON. Após cancelamento, seus registros continuam preservados dentro da conta até exclusão solicitada.',
  },
  {
    icon: ShieldCheck,
    title: 'Consentimento',
    text: 'Notificações, localização e permissões do dispositivo são opcionais e podem ser alteradas nas configurações do app ou do sistema.',
  },
  {
    icon: HelpCircle,
    title: 'Aviso de saúde',
    text: 'O FlexoraMind não substitui atendimento médico, psicológico, nutricional ou emergencial. Em risco imediato, procure emergência local.',
  },
];

export function Ajuda({ onBack, onGoToChangelog }: AjudaProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -8 }}
      transition={pageTransition}
      className="app-page-spacing app-page-stack"
    >
      <PageHero
        eyebrow="Ajuda e privacidade"
        title="Respostas claras, dados protegidos."
        description="Um resumo simples sobre suporte, uso dos dados e controle da sua conta no FlexoraMind."
        icon={ShieldCheck}
        actions={
          <>
            <button
              onClick={onBack}
              className="inline-flex items-center gap-2 rounded-[18px] border border-black/8 bg-white/70 px-4 py-2.5 text-sm font-black text-dk transition-colors hover:border-gd/25 hover:text-gd dark:border-white/10 dark:bg-white/[0.04] dark:text-white"
            >
              <ArrowLeft size={15} />
              Voltar
            </button>
            <button
              onClick={onGoToChangelog}
              className="inline-flex items-center gap-2 rounded-[18px] bg-gd px-4 py-2.5 text-sm font-black text-white transition-opacity hover:opacity-90"
            >
              <Sparkles size={15} />
              Novidades
              <ChevronRight size={14} />
            </button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
        <section className={cn(glassCardClass, 'rounded-[24px] p-5 sm:p-6')}>
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gd/10 text-gd">
              <HelpCircle size={18} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gr/70 dark:text-white/40">Suporte</p>
              <h2 className="text-lg font-black text-dk dark:text-white">Perguntas rápidas</h2>
            </div>
          </div>

          <div className="divide-y divide-black/6 overflow-hidden rounded-[18px] border border-black/6 dark:divide-white/8 dark:border-white/8">
            {FAQS.map((faq, index) => {
              const isOpen = openFaq === index;
              return (
                <div key={faq.question} className="bg-white/55 dark:bg-white/[0.03]">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : index)}
                    className="flex w-full items-center justify-between gap-3 px-4 py-4 text-left"
                  >
                    <span className="text-sm font-black text-dk dark:text-white">{faq.question}</span>
                    <ChevronDown size={16} className={cn('shrink-0 text-gr transition-transform', isOpen && 'rotate-180 text-gd')} />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={panelTransition}
                        className="overflow-hidden"
                      >
                        <p className="px-4 pb-4 text-sm leading-relaxed text-gr dark:text-white/58">
                          {faq.answer}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>

          <div className="mt-5 rounded-[20px] border border-gd/15 bg-gd/[0.06] p-4">
            <div className="flex items-start gap-3">
              <MessageCircle size={17} className="mt-0.5 shrink-0 text-gd" />
              <div>
                <p className="text-sm font-black text-dk dark:text-white">Precisa de suporte?</p>
                <p className="mt-1 text-xs leading-relaxed text-gr dark:text-white/55">
                  Envie uma descrição curta do problema com horário aproximado e, se possível, um print da tela.
                </p>
              </div>
            </div>
          </div>
          <div className="mt-5">
            <SupportSections initialSection="bugs" hideOtherSections />
          </div>
        </section>

        <section className={cn(glassCardClass, 'rounded-[24px] p-5 sm:p-6')}>
          <div className="mb-5 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-500">
              <ShieldCheck size={18} />
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.16em] text-gr/70 dark:text-white/40">Privacidade</p>
              <h2 className="text-lg font-black text-dk dark:text-white">Política resumida</h2>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {PRIVACY_ITEMS.map((item) => (
              <div key={item.title} className="rounded-[20px] border border-black/6 bg-white/55 p-4 dark:border-white/8 dark:bg-white/[0.03]">
                <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-2xl bg-gd/10 text-gd">
                  <item.icon size={16} />
                </div>
                <h3 className="text-sm font-black text-dk dark:text-white">{item.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-gr dark:text-white/55">{item.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-5 flex flex-col gap-3 rounded-[20px] border border-black/6 bg-black/[0.025] p-4 dark:border-white/8 dark:bg-white/[0.03] sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-black uppercase tracking-[0.16em] text-gr dark:text-white/45">Atualizado em</p>
              <p className="mt-1 text-sm font-black text-dk dark:text-white">16 de maio de 2026</p>
            </div>
            <span className="inline-flex w-fit items-center rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-[0.16em] text-emerald-500">
              Protegido
            </span>
          </div>
        </section>
      </div>
    </motion.div>
  );
}
