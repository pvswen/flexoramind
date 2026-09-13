import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Shield, Bug, MessageSquare, HelpCircle, Mail, ChevronRight, ExternalLink, Send, CheckCircle2, Lightbulb, Headphones, Smartphone } from 'lucide-react';
import { cn } from '../lib/utils';
import { panelTransition } from '../lib/motion';
import { useAppContext } from '../context/AppContext';
import { submitSupportTicket, type SupportTicketType } from '../services/supportTickets';
import { triggerHaptic } from '../utils/haptic';

type Section = 'privacy' | 'bugs' | 'faq' | null;

const AFFECTED_SCREENS = [
  { id: 'dashboard', label: '🏠 Início' },
  { id: 'routine', label: '✅ Rotina' },
  { id: 'workouts', label: '🏋️ Treinos' },
  { id: 'mind', label: '🧘 Mente' },
  { id: 'customization', label: '🎨 Temas' },
  { id: 'sync', label: '🔄 Sincronização' },
  { id: 'other', label: '⚙️ Outro' },
];

export function SupportSections({ initialSection, hideOtherSections = false }: { initialSection?: Section, hideOtherSections?: boolean }) {
  const { user, state } = useAppContext();
  const [activeSection, setActiveSection] = useState<Section>(initialSection || null);
  const [feedbackType, setFeedbackType] = useState<SupportTicketType>('bug');
  const [affectedScreen, setAffectedScreen] = useState<string>('other');
  const [feedbackText, setFeedbackText] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!feedbackText.trim()) return;

    if (!user?.uid) {
      setSubmitError('Faça login para enviar uma solicitação ao suporte.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    setSubmitted(false);

    const screenLabel = AFFECTED_SCREENS.find(s => s.id === affectedScreen)?.label || 'Geral';
    const formattedMessage = `[Tela: ${screenLabel}] ${feedbackText.trim()}`;

    try {
      await submitSupportTicket({
        userId: user.uid,
        email: user.email,
        name: state.name,
        type: feedbackType,
        message: formattedMessage,
        appVersion: typeof __APP_VERSION__ !== 'undefined' ? __APP_VERSION__ : '0.55.1',
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : undefined,
        locationHref: typeof window !== 'undefined' ? window.location.href : undefined,
      });
      triggerHaptic('success');
      setIsSubmitting(false);
      setSubmitted(true);
      setFeedbackText('');
      setTimeout(() => setSubmitted(false), 4000);
    } catch (error) {
      triggerHaptic('error');
      setIsSubmitting(false);
      setSubmitError(error instanceof Error ? error.message : 'Não foi possível enviar agora.');
    }
  };

  const sections = [
    { id: 'privacy' as Section, title: 'Política de Privacidade', icon: Shield, color: 'text-gd', bg: 'bg-gd/8 dark:bg-gd/12' },
    { id: 'bugs' as Section, title: 'Reportar Bug ou Sugestão', icon: Bug, color: 'text-gd', bg: 'bg-gd/8 dark:bg-gd/12' },
    { id: 'faq' as Section, title: 'Perguntas Frequentes (FAQ)', icon: HelpCircle, color: 'text-gm', bg: 'bg-gm/8 dark:bg-gm/12' },
  ];

  const filteredSections = hideOtherSections && initialSection 
    ? sections.filter(s => s.id === initialSection)
    : sections;

  return (
    <div className="space-y-3">
      {filteredSections.map((s) => (
        <div key={s.id} className="space-y-2">
          {!hideOtherSections && (
            <button
              onClick={() => setActiveSection(activeSection === s.id ? null : s.id)}
              className={cn(
                "w-full flex items-center justify-between p-4 rounded-2xl border transition-all duration-300 group",
                activeSection === s.id 
                  ? "bg-cd border-gd shadow-md" 
                  : "bg-cr border-gl/10 hover:border-gl/30 hover:bg-cd"
              )}
            >
              <div className="flex items-center gap-4">
                <div className={cn("w-10 h-10 rounded-xl flex items-center justify-center transition-transform duration-300 group-hover:scale-[1.04]", s.bg, s.color)}>
                  <s.icon size={20} />
                </div>
                <span className="font-bold text-dk text-sm">{s.title}</span>
              </div>
              <ChevronRight 
                size={18} 
                className={cn(
                  "text-gr transition-transform duration-300",
                  activeSection === s.id ? "rotate-90 text-gd" : ""
                )} 
              />
            </button>
          )}

          <AnimatePresence initial={hideOtherSections}>
            {(activeSection === s.id || hideOtherSections) && (
              <motion.div
                initial={hideOtherSections ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={panelTransition}
                className="overflow-hidden"
              >
                <div className={cn(
                  "p-5 bg-cd/50 rounded-2xl border border-gl/5",
                  !hideOtherSections && "mt-1"
                )}>
                  {s.id === 'privacy' && (
                    <div className="space-y-4 text-sm text-gr leading-relaxed">
                      <h3 className="font-bold text-dk flex items-center gap-2">
                        <Shield size={16} className="text-gd" /> Privacidade e Dados
                      </h3>
                      <p>
                        O <strong>FlexoraMind</strong> valoriza sua privacidade. Seus dados de saúde, treinos e progresso são armazenados de forma segura utilizando o Firebase da Google.
                      </p>
                      <ul className="list-disc pl-5 space-y-2">
                        <li><strong>Coleta de Dados:</strong> Coletamos apenas as informações necessárias para o funcionamento do app (peso, altura, idade, treinos).</li>
                        <li><strong>Uso de Dados:</strong> Seus dados são usados exclusivamente para calcular métricas de saúde e acompanhar seu progresso.</li>
                        <li><strong>Segurança:</strong> Utilizamos autenticação segura e regras de banco de dados rigorosas para garantir que apenas você tenha acesso aos seus dados.</li>
                        <li><strong>Exclusão:</strong> Você pode excluir todos os seus dados permanentemente a qualquer momento nas configurações de conta.</li>
                      </ul>
                      <p className="text-[11px] italic">Última atualização: Março de 2026</p>
                    </div>
                  )}

                  {s.id === 'bugs' && (
                    <div className="space-y-4">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="font-black text-dk dark:text-white flex items-center gap-2 text-base">
                          <Bug size={18} className="text-gd" /> Central de Atendimento & Feedback
                        </h3>
                        <span className="text-[10px] font-bold text-gr dark:text-white/40">
                          Equipe FlexoraMind
                        </span>
                      </div>
                      
                      {/* Tipo de Chamado */}
                      <div className="grid grid-cols-3 gap-1.5 p-1 bg-cr rounded-2xl border border-gl/10">
                        {([
                          { type: 'bug' as SupportTicketType, label: 'Bug / Falha', icon: Bug },
                          { type: 'suggestion' as SupportTicketType, label: 'Sugestão', icon: Lightbulb },
                          { type: 'support' as SupportTicketType, label: 'Dúvida', icon: Headphones },
                        ]).map((t) => (
                          <button
                            key={t.type}
                            type="button"
                            onClick={() => {
                              triggerHaptic('light');
                              setFeedbackType(t.type);
                            }}
                            className={cn(
                              "flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[11px] font-black transition-all select-none",
                              feedbackType === t.type
                                ? "bg-gd text-white shadow-sm"
                                : "text-gr hover:text-dk dark:hover:text-white hover:bg-cd/50"
                            )}
                          >
                            <t.icon size={13} />
                            {t.label}
                          </button>
                        ))}
                      </div>

                      {/* Tela Afetada */}
                      <div className="space-y-1.5">
                        <label className="text-[11px] font-black uppercase tracking-wider text-gr dark:text-white/40">
                          Onde ocorreu / Tela relacionada?
                        </label>
                        <div className="flex flex-wrap gap-1.5">
                          {AFFECTED_SCREENS.map((sc) => (
                            <button
                              key={sc.id}
                              type="button"
                              onClick={() => {
                                triggerHaptic('light');
                                setAffectedScreen(sc.id);
                              }}
                              className={cn(
                                "px-2.5 py-1 rounded-full text-[11px] font-bold border transition-all select-none",
                                affectedScreen === sc.id
                                  ? "border-gd bg-gd/10 text-gd font-black"
                                  : "border-black/6 dark:border-white/8 bg-cr/80 text-gr hover:text-dk dark:hover:text-white"
                              )}
                            >
                              {sc.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <form onSubmit={handleSubmitFeedback} className="space-y-3">
                        <textarea
                          value={feedbackText}
                          onChange={(e) => setFeedbackText(e.target.value)}
                          placeholder={
                            feedbackType === 'bug'
                              ? "O que aconteceu? Se puder, descreva o que você clicou ou viu na tela..."
                              : feedbackType === 'suggestion'
                              ? "Qual funcionalidade ou melhoria você gostaria de ver no FlexoraMind?"
                              : "Como podemos te ajudar com suas dúvidas no aplicativo?"
                          }
                          className="w-full h-28 p-3.5 bg-cr border border-gl/10 rounded-2xl outline-none focus:border-gd transition-all text-sm font-medium resize-none text-dk dark:text-white placeholder:text-gr/50"
                        />

                        {submitError && (
                          <p className="rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-xs font-bold text-red-500">
                            {submitError}
                          </p>
                        )}

                        <div className="flex items-center justify-between text-[10px] text-gr dark:text-white/40 px-1">
                          <span className="flex items-center gap-1">
                            <Smartphone size={12} />
                            FlexoraMind v0.55.1 • Diagnóstico seguro
                          </span>
                          <span>Prazo médio: 24h</span>
                        </div>

                        <button
                          type="submit"
                          disabled={isSubmitting || !feedbackText.trim()}
                          className="w-full py-3.5 bg-gd text-white font-black rounded-2xl shadow-md hover:opacity-95 transition-all flex items-center justify-center gap-2 disabled:opacity-50 active:scale-98 select-none"
                        >
                          {submitted ? (
                            <>
                              <CheckCircle2 size={18} /> Mensagem Enviada com Sucesso!
                            </>
                          ) : (
                            <>
                              <Send size={16} /> {isSubmitting ? 'Enviando chamado...' : 'Enviar Mensagem'}
                            </>
                          )}
                        </button>
                      </form>
                    </div>
                  )}

                  {s.id === 'faq' && (
                    <div className="space-y-4">
                      <h3 className="font-bold text-dk flex items-center gap-2">
                        <HelpCircle size={16} className="text-gd" /> Perguntas Frequentes
                      </h3>
                      
                      <div className="space-y-4">
                        {[
                          { q: 'Como funciona o sistema de XP?', a: 'Você ganha XP ao completar tarefas diárias, registrar treinos e manter a consistência. Quanto mais XP, maior seu nível e evolução visual no app.' },
                          { q: 'Posso usar o app offline?', a: 'Sim, você pode usar o app offline. Quando você estiver conectado à internet novamente, seus dados serão transferidos automaticamente para a nuvem.' },
                          { q: 'Como altero minha meta de peso?', a: 'Vá em "Meu Perfil" e atualize o campo "Meta de Peso". O app ajustará suas métricas automaticamente.' },
                          { q: 'O que acontece se eu desativar minha conta?', a: 'Sua conta será desativada temporariamente. Caso você não a reative, seus dados serão automaticamente apagados após 30 dias.' }
                        ].map((item, i) => (
                          <div key={i} className="space-y-1">
                            <p className="text-sm font-bold text-dk">{item.q}</p>
                            <p className="text-xs text-gr leading-relaxed">{item.a}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      ))}
    </div>
  );
}
