import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  CheckCircle2,
  ChevronRight,
  Coffee,
  Copy,
  Ear,
  Eye,
  Flower2,
  Hand,
  Heart,
  MessageCircle,
  Pause,
  Phone,
  Play,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  TimerReset,
  Users,
  Wind,
  X,
} from 'lucide-react';
import { CardGlow } from '../../components/CardGlow';
import { cn, glassCardClass } from '../../lib/utils';

type CrisisSection = 'agora' | 'aterramento' | 'respiracao' | 'amparo';
type GroundingTechniqueId = 'sentidos' | 'corpo' | 'frio';

interface EmergencyContact {
  name: string;
  number: string;
  description: string;
  icon: React.ElementType;
  primary?: boolean;
}

interface SafetyStep {
  id: string;
  title: string;
  description: string;
}

interface GroundingStep {
  id: string;
  count: string;
  title: string;
  description: string;
  icon: React.ElementType;
}

interface GroundingTechnique {
  id: GroundingTechniqueId;
  name: string;
  description: string;
  steps: GroundingStep[];
}

interface BreathingPhase {
  label: string;
  seconds: number;
  scale: number;
  hint?: string;
}

interface BreathingExercise {
  id: string;
  name: string;
  description: string;
  phases: BreathingPhase[];
}

const EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    name: 'CVV - Centro de Valorização da Vida',
    number: '188',
    description: 'Apoio emocional gratuito, sigiloso e disponível 24 horas.',
    icon: Heart,
    primary: true,
  },
  {
    name: 'SAMU',
    number: '192',
    description: 'Atendimento de urgência médica.',
    icon: AlertTriangle,
  },
  {
    name: 'Polícia Militar',
    number: '190',
    description: 'Emergências, risco imediato ou violência.',
    icon: ShieldCheck,
  },
  {
    name: 'Bombeiros',
    number: '193',
    description: 'Resgate e emergências com perigo físico.',
    icon: ShieldCheck,
  },
];

const SAFETY_STEPS: SafetyStep[] = [
  {
    id: 'space',
    title: 'Vá para um lugar mais seguro',
    description: 'Sente-se, deixe a porta aberta se puder e fique longe do que possa te machucar.',
  },
  {
    id: 'person',
    title: 'Chame alguém agora',
    description: 'Avise uma pessoa de confiança, mesmo que seja com uma frase curta.',
  },
  {
    id: 'call',
    title: 'Ligue para apoio',
    description: 'Se o risco estiver alto, ligue 188 ou acione uma emergência local.',
  },
];

const GROUNDING_TECHNIQUES: GroundingTechnique[] = [
  {
    id: 'sentidos',
    name: '5-4-3-2-1',
    description: 'Use os sentidos para trazer a atenção de volta para o presente.',
    steps: [
      {
        id: 'see',
        count: '5',
        title: 'Coisas que você vê',
        description: 'Nomeie cinco objetos ao seu redor, sem pressa.',
        icon: Eye,
      },
      {
        id: 'touch',
        count: '4',
        title: 'Texturas que você sente',
        description: 'Toque quatro superfícies e descreva a temperatura ou o relevo.',
        icon: Hand,
      },
      {
        id: 'hear',
        count: '3',
        title: 'Sons que você escuta',
        description: 'Perceba três sons, perto ou longe.',
        icon: Ear,
      },
      {
        id: 'smell',
        count: '2',
        title: 'Cheiros que você nota',
        description: 'Respire com calma e identifique dois aromas.',
        icon: Flower2,
      },
      {
        id: 'taste',
        count: '1',
        title: 'Um gosto ou um gole de água',
        description: 'Perceba um sabor ou beba água lentamente.',
        icon: Coffee,
      },
    ],
  },
  {
    id: 'corpo',
    name: 'Corpo presente',
    description: 'Solte a tensão em pequenas partes para reduzir a urgência.',
    steps: [
      {
        id: 'hands',
        count: '1',
        title: 'Mãos',
        description: 'Feche os punhos por cinco segundos e solte devagar.',
        icon: Hand,
      },
      {
        id: 'shoulders',
        count: '2',
        title: 'Ombros',
        description: 'Eleve os ombros, segure um instante e deixe cair.',
        icon: Users,
      },
      {
        id: 'feet',
        count: '3',
        title: 'Pés no chão',
        description: 'Pressione os pés contra o chão e note o apoio.',
        icon: ShieldCheck,
      },
    ],
  },
  {
    id: 'frio',
    name: 'Choque frio seguro',
    description: 'Use uma sensação fria e segura para interromper a espiral mental.',
    steps: [
      {
        id: 'water',
        count: '1',
        title: 'Água fria',
        description: 'Lave as mãos ou o rosto com água fria por alguns segundos.',
        icon: Sparkles,
      },
      {
        id: 'object',
        count: '2',
        title: 'Objeto frio',
        description: 'Segure algo frio envolvido em pano e observe a sensação.',
        icon: Hand,
      },
      {
        id: 'breath',
        count: '3',
        title: 'Respiração lenta',
        description: 'Depois do frio, faça três expirações longas.',
        icon: Wind,
      },
    ],
  },
];

const BREATHING_EXERCISES: BreathingExercise[] = [
  {
    id: 'longa',
    name: 'Expiração longa',
    description: 'Inspire curto e solte o ar por mais tempo para sinalizar segurança.',
    phases: [
      { label: 'Inspire', seconds: 4, scale: 1.12, hint: 'Entrada curta, sem encher demais o peito.' },
      { label: 'Expire', seconds: 7, scale: 0.9, hint: 'Solte devagar, como se apagasse uma vela distante.' },
    ],
  },
  {
    id: 'coerente',
    name: 'Respiração 5-5',
    description: 'Inspire por 5 segundos e expire por 5 segundos.',
    phases: [
      { label: 'Inspire', seconds: 5, scale: 1.15, hint: 'Puxe o ar de forma confortável.' },
      { label: 'Expire', seconds: 5, scale: 0.9, hint: 'Solte no mesmo ritmo, sem forçar.' },
    ],
  },
  {
    id: 'box',
    name: 'Box 4-4-4-4',
    description: 'Inspire, segure, expire e segure pelo mesmo tempo.',
    phases: [
      { label: 'Inspire', seconds: 4, scale: 1.13, hint: 'Entre no ritmo sem pressa.' },
      { label: 'Segure', seconds: 4, scale: 1.13, hint: 'Segure só se estiver confortável.' },
      { label: 'Expire', seconds: 4, scale: 0.92, hint: 'Solte o ar com calma.' },
      { label: 'Segure', seconds: 4, scale: 0.92, hint: 'Pule esta pausa se ela aumentar a ansiedade.' },
    ],
  },
];

const AFFIRMATIONS = [
  'Eu não preciso resolver a vida inteira agora. Só preciso atravessar este minuto.',
  'Esta sensação é intensa, mas ela passa. Eu posso esperar a onda baixar.',
  'Pedir ajuda é uma forma de força.',
  'Eu mereço cuidado mesmo quando a minha mente diz o contrário.',
  'Meu próximo passo pode ser pequeno e ainda assim ser suficiente.',
];

const SUPPORT_MESSAGE =
  'Oi. Eu não estou bem e preciso de companhia agora. Você pode ficar comigo por mensagem ou ligação pelos próximos minutos?';

const SOFT_BREATH_EASE = [0.37, 0, 0.2, 1] as const;
const SOFT_UI_EASE = [0.25, 0.1, 0.25, 1] as const;

const sectionTabs: Array<{ id: CrisisSection; label: string; short: string; icon: React.ElementType }> = [
  { id: 'agora', label: 'Ajuda agora', short: 'Agora', icon: Phone },
  { id: 'aterramento', label: 'Aterramento', short: 'Ancorar', icon: Hand },
  { id: 'respiracao', label: 'Respiração', short: 'Respirar', icon: Wind },
  { id: 'amparo', label: 'Amparo', short: 'Amparo', icon: Heart },
];

function getBreathingFeedback(phase: BreathingPhase) {
  const label = phase.label.toLowerCase();

  if (label.includes('expire')) {
    return {
      action: 'Solte o ar',
      cue: 'Deixe os ombros caírem e alongue a saída do ar.',
      microCue: 'círculo contrai',
      orbClassName: 'from-gd to-emerald-400',
      softClassName: 'bg-gd/10 text-gd border-gd/20',
      ringClassName: 'border-gd/18',
    };
  }

  if (label.includes('segure')) {
    return {
      action: phase.scale >= 1 ? 'Pausa cheia' : 'Pausa vazia',
      cue: phase.scale >= 1 ? 'Segure sem travar o corpo.' : 'Fique leve antes da próxima inspiração.',
      microCue: 'círculo estabiliza',
      orbClassName: 'from-violet-500 to-gm',
      softClassName: 'bg-violet-500/10 text-violet-500 border-violet-500/20',
      ringClassName: 'border-violet-500/18',
    };
  }

  return {
    action: 'Puxe o ar',
    cue: 'Inspire de forma confortável, sem forçar o peito.',
    microCue: 'círculo expande',
    orbClassName: 'from-gm to-gd',
    softClassName: 'bg-gm/10 text-gm border-gm/20',
    ringClassName: 'border-gm/18',
  };
}

function CrisisCard({
  children,
  className,
  topAccentClassName,
}: {
  children: React.ReactNode;
  className?: string;
  topAccentClassName?: string;
}) {
  return (
    <section className={cn(glassCardClass, 'p-4 sm:p-5 lg:p-6', className)}>
      {topAccentClassName ? (
        <div className={cn('pointer-events-none absolute inset-x-0 top-0 z-20 h-0.5', topAccentClassName)} />
      ) : null}
      <CardGlow />
      <div className="relative z-10">{children}</div>
    </section>
  );
}

function SectionTitle({
  icon: Icon,
  label,
  title,
  description,
}: {
  icon: React.ElementType;
  label: string;
  title: string;
  description?: string;
}) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[18px] bg-red-500/10 text-red-500">
        <Icon size={20} />
      </div>
      <div className="min-w-0">
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-red-500">{label}</p>
        <h2 className="mt-0.5 text-xl font-black leading-tight text-dk dark:text-white sm:text-2xl">
          {title}
        </h2>
        {description ? (
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-gr dark:text-white/55">
            {description}
          </p>
        ) : null}
      </div>
    </div>
  );
}

export const CrisisModePage = React.memo(function CrisisModePage() {
  const [activeSection, setActiveSection] = useState<CrisisSection>('agora');
  const [checkedSafetySteps, setCheckedSafetySteps] = useState<string[]>([]);
  const [activeGroundingId, setActiveGroundingId] = useState<GroundingTechniqueId>('sentidos');
  const [checkedGroundingSteps, setCheckedGroundingSteps] = useState<Record<GroundingTechniqueId, string[]>>({
    sentidos: [],
    corpo: [],
    frio: [],
  });
  const [activeBreathingId, setActiveBreathingId] = useState(BREATHING_EXERCISES[0].id);
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathState, setBreathState] = useState({ phaseIndex: 0, elapsed: 0, cycles: 0 });
  const [affirmationIndex, setAffirmationIndex] = useState(0);
  const [copiedSupportMessage, setCopiedSupportMessage] = useState(false);

  const activeGrounding = useMemo(
    () => GROUNDING_TECHNIQUES.find((technique) => technique.id === activeGroundingId) ?? GROUNDING_TECHNIQUES[0],
    [activeGroundingId],
  );

  const activeBreathing = useMemo(
    () => BREATHING_EXERCISES.find((exercise) => exercise.id === activeBreathingId) ?? BREATHING_EXERCISES[0],
    [activeBreathingId],
  );

  const currentPhase = activeBreathing.phases[breathState.phaseIndex] ?? activeBreathing.phases[0];
  const nextPhase = activeBreathing.phases[(breathState.phaseIndex + 1) % activeBreathing.phases.length] ?? activeBreathing.phases[0];
  const remainingSeconds = Math.max(1, currentPhase.seconds - breathState.elapsed);
  const phaseProgress = isBreathing ? Math.min(1, (breathState.elapsed + 1) / currentPhase.seconds) : 0;
  const softPhaseDuration = isBreathing ? Math.max(1.35, currentPhase.seconds - breathState.elapsed + 0.35) : 0.65;
  const breathCycleSeconds = activeBreathing.phases.reduce((total, phase) => total + phase.seconds, 0);
  const breathFeedback = getBreathingFeedback(currentPhase);
  const breathHelperText = isBreathing
    ? currentPhase.hint ?? 'Siga apenas o próximo passo.'
    : 'Aperte iniciar e acompanhe só uma respiração por vez.';
  const safetyProgress = checkedSafetySteps.length / SAFETY_STEPS.length;
  const activeGroundingChecked = checkedGroundingSteps[activeGroundingId] ?? [];
  const groundingProgress = activeGroundingChecked.length / activeGrounding.steps.length;

  useEffect(() => {
    if (!isBreathing) return;

    const timer = window.setInterval(() => {
      setBreathState((previous) => {
        const phase = activeBreathing.phases[previous.phaseIndex] ?? activeBreathing.phases[0];
        const nextElapsed = previous.elapsed + 1;

        if (nextElapsed < phase.seconds) {
          return { ...previous, elapsed: nextElapsed };
        }

        const nextPhaseIndex = (previous.phaseIndex + 1) % activeBreathing.phases.length;
        return {
          phaseIndex: nextPhaseIndex,
          elapsed: 0,
          cycles: nextPhaseIndex === 0 ? previous.cycles + 1 : previous.cycles,
        };
      });
    }, 1000);

    return () => window.clearInterval(timer);
  }, [activeBreathing, isBreathing]);

  useEffect(() => {
    setIsBreathing(false);
    setBreathState({ phaseIndex: 0, elapsed: 0, cycles: 0 });
  }, [activeBreathingId]);

  useEffect(() => {
    if (!copiedSupportMessage) return;
    const timer = window.setTimeout(() => setCopiedSupportMessage(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copiedSupportMessage]);

  const toggleSafetyStep = useCallback((stepId: string) => {
    setCheckedSafetySteps((current) =>
      current.includes(stepId)
        ? current.filter((id) => id !== stepId)
        : [...current, stepId],
    );
  }, []);

  const toggleGroundingStep = useCallback((stepId: string) => {
    setCheckedGroundingSteps((current) => {
      const selected = current[activeGroundingId] ?? [];
      return {
        ...current,
        [activeGroundingId]: selected.includes(stepId)
          ? selected.filter((id) => id !== stepId)
          : [...selected, stepId],
      };
    });
  }, [activeGroundingId]);

  const resetBreathing = useCallback(() => {
    setIsBreathing(false);
    setBreathState({ phaseIndex: 0, elapsed: 0, cycles: 0 });
  }, []);

  const copySupportMessage = useCallback(async () => {
    try {
      await navigator.clipboard?.writeText(SUPPORT_MESSAGE);
      setCopiedSupportMessage(true);
    } catch {
      setCopiedSupportMessage(false);
    }
  }, []);

  const nextAffirmation = useCallback(() => {
    setAffirmationIndex((current) => (current + 1) % AFFIRMATIONS.length);
  }, []);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
      className="app-page-spacing app-page-stack"
    >
      <section className="relative overflow-hidden rounded-[32px] border border-red-500/18 bg-linear-to-br from-red-500/14 via-orange-500/8 to-transparent p-5 shadow-[0_24px_56px_rgba(239,68,68,0.16)] dark:border-red-400/18 dark:from-red-500/18 dark:via-orange-500/10">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-0.5 bg-linear-to-r from-red-500 to-orange-400 opacity-70" />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-red-500/10 via-transparent to-orange-500/8" />
        <div className="relative z-10 grid gap-5 lg:grid-cols-[1.2fr_0.8fr] lg:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-red-600 dark:text-red-300">
              <AlertTriangle size={12} />
              Apoio imediato
            </div>
            <h1 className="max-w-2xl text-3xl font-black leading-[0.95] tracking-tight text-dk dark:text-white sm:text-4xl">
              Você não precisa atravessar esta crise sozinho.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gr dark:text-white/62 sm:text-base">
              Se existe risco de você se machucar ou machucar alguém, ligue para um serviço de emergência agora.
              Esta tela serve para reduzir a urgência até a ajuda chegar.
            </p>
          </div>

          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            <a
              href="tel:188"
              className="flex min-h-[64px] items-center justify-center gap-3 rounded-[24px] bg-linear-to-r from-red-600 to-orange-500 px-5 py-4 text-center text-base font-black text-white shadow-[0_18px_36px_rgba(239,68,68,0.26)] transition-transform active:scale-[0.98]"
            >
              <Phone size={20} />
              Ligar 188 - CVV
            </a>
            <a
              href="tel:192"
              className="flex min-h-[64px] items-center justify-center gap-3 rounded-[24px] border border-red-500/18 bg-white/70 px-5 py-4 text-center text-sm font-black text-red-600 shadow-[0_14px_32px_rgba(15,23,42,0.08)] transition-transform active:scale-[0.98] dark:bg-white/[0.06] dark:text-red-300"
            >
              <ShieldCheck size={19} />
              Emergência médica
            </a>
          </div>
        </div>
      </section>

      <nav className="grid grid-cols-4 gap-1 rounded-[24px] border border-black/6 bg-black/[0.03] p-1 dark:border-white/8 dark:bg-white/[0.04]">
        {sectionTabs.map((tab) => {
          const Icon = tab.icon;
          const selected = activeSection === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSection(tab.id)}
              className={cn(
                'flex min-h-[54px] min-w-0 flex-col items-center justify-center gap-1 rounded-[20px] px-1.5 py-2 text-[10.5px] font-black transition-all sm:flex-row sm:text-xs',
                selected
                  ? 'bg-red-500 text-white shadow-[0_14px_30px_rgba(239,68,68,0.22)]'
                  : 'text-gr hover:bg-white/55 hover:text-dk dark:text-white/45 dark:hover:bg-white/[0.06] dark:hover:text-white',
              )}
              aria-pressed={selected}
            >
              <Icon size={18} />
              <span className="hidden truncate sm:inline">{tab.label}</span>
              <span className="truncate sm:hidden">{tab.short}</span>
            </button>
          );
        })}
      </nav>

      <AnimatePresence mode="wait" initial={false}>
        {activeSection === 'agora' ? (
          <motion.div
            key="agora"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: SOFT_UI_EASE }}
            className="grid gap-4 lg:grid-cols-[1fr_0.9fr]"
          >
            <CrisisCard className="border-red-500/18">
              <SectionTitle
                icon={Phone}
                label="Contatos"
                title="Ligue para alguém agora"
                description="Toque em um número abaixo. Você não precisa explicar tudo para merecer ajuda."
              />

              <div className="grid gap-2">
                {EMERGENCY_CONTACTS.map((contact) => {
                  const Icon = contact.icon;
                  return (
                    <a
                      key={contact.number}
                      href={`tel:${contact.number}`}
                      className={cn(
                        'flex min-h-[68px] items-center gap-3 rounded-[24px] border p-3 text-left transition-all active:scale-[0.99]',
                        contact.primary
                          ? 'border-red-500/25 bg-red-500/10 shadow-[0_16px_32px_rgba(239,68,68,0.12)]'
                          : 'border-black/6 bg-black/[0.03] hover:border-red-500/18 hover:bg-red-500/[0.06] dark:border-white/8 dark:bg-white/[0.04]',
                      )}
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[18px] bg-red-500/10 text-red-500">
                        <Icon size={19} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-black text-dk dark:text-white">
                          {contact.name}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-gr dark:text-white/55">
                          {contact.description}
                        </span>
                      </span>
                      <span className="text-xl font-black text-red-500">{contact.number}</span>
                    </a>
                  );
                })}
              </div>
            </CrisisCard>

            <CrisisCard>
              <SectionTitle
                icon={CheckCircle2}
                label="Plano curto"
                title="Próximos 10 minutos"
                description="Marque cada passo quando ele estiver feito. Pequeno, concreto e agora."
              />

              <div className="mb-4 h-2 overflow-hidden rounded-full bg-black/6 dark:bg-white/8">
                <motion.div
                  animate={{ width: `${safetyProgress * 100}%` }}
                  transition={{ duration: 0.2 }}
                  className="h-full rounded-full bg-linear-to-r from-red-500 to-orange-500"
                />
              </div>

              <div className="space-y-2">
                {SAFETY_STEPS.map((step) => {
                  const checked = checkedSafetySteps.includes(step.id);
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => toggleSafetyStep(step.id)}
                      className={cn(
                        'flex w-full items-start gap-3 rounded-[22px] border p-3 text-left transition-all',
                        checked
                          ? 'border-emerald-500/22 bg-emerald-500/10'
                          : 'border-black/6 bg-black/[0.03] hover:border-red-500/18 dark:border-white/8 dark:bg-white/[0.04]',
                      )}
                    >
                      <span
                        className={cn(
                          'mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border',
                          checked
                            ? 'border-emerald-500 bg-emerald-500 text-white'
                            : 'border-red-500/22 text-red-500',
                        )}
                      >
                        {checked ? <CheckCircle2 size={16} /> : <ChevronRight size={15} />}
                      </span>
                      <span>
                        <span className="block text-sm font-black text-dk dark:text-white">{step.title}</span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-gr dark:text-white/55">
                          {step.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              {checkedSafetySteps.length === SAFETY_STEPS.length ? (
                <div className="mt-4 rounded-[22px] border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm font-bold text-emerald-600 dark:text-emerald-300">
                  Você criou uma margem de segurança. Continue perto de ajuda.
                </div>
              ) : null}
            </CrisisCard>
          </motion.div>
        ) : null}

        {activeSection === 'aterramento' ? (
          <motion.div
            key="aterramento"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: SOFT_UI_EASE }}
            className="grid gap-4 lg:grid-cols-[0.78fr_1.22fr]"
          >
            <CrisisCard>
              <SectionTitle
                icon={Hand}
                label="Escolha uma técnica"
                title="Traga o corpo para o presente"
                description="A meta não é se sentir perfeito. É diminuir a urgência um pouco."
              />

              <div className="grid gap-2">
                {GROUNDING_TECHNIQUES.map((technique) => {
                  const selected = activeGroundingId === technique.id;
                  return (
                    <button
                      key={technique.id}
                      type="button"
                      onClick={() => setActiveGroundingId(technique.id)}
                      className={cn(
                        'rounded-[22px] border p-3 text-left transition-all',
                        selected
                          ? 'border-red-500/25 bg-red-500/10 text-red-600 dark:text-red-300'
                          : 'border-black/6 bg-black/[0.03] text-dk hover:border-red-500/18 dark:border-white/8 dark:bg-white/[0.04] dark:text-white',
                      )}
                    >
                      <span className="block text-sm font-black">{technique.name}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-gr dark:text-white/55">
                        {technique.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </CrisisCard>

            <CrisisCard className="border-red-500/14">
              <SectionTitle
                icon={ShieldCheck}
                label={activeGrounding.name}
                title="Siga um passo por vez"
                description={activeGrounding.description}
              />

              <div className="mb-4 flex items-center gap-3">
                <div className="h-2 flex-1 overflow-hidden rounded-full bg-black/6 dark:bg-white/8">
                  <motion.div
                    animate={{ width: `${groundingProgress * 100}%` }}
                    transition={{ duration: 0.2 }}
                    className="h-full rounded-full bg-linear-to-r from-red-500 to-orange-500"
                  />
                </div>
                <span className="text-xs font-black text-red-500">
                  {activeGroundingChecked.length}/{activeGrounding.steps.length}
                </span>
              </div>

              <div className="space-y-2">
                {activeGrounding.steps.map((step) => {
                  const checked = activeGroundingChecked.includes(step.id);
                  const Icon = step.icon;
                  return (
                    <button
                      key={step.id}
                      type="button"
                      onClick={() => toggleGroundingStep(step.id)}
                      className={cn(
                        'flex w-full items-center gap-3 rounded-[24px] border p-3 text-left transition-all active:scale-[0.99]',
                        checked
                          ? 'border-emerald-500/22 bg-emerald-500/10'
                          : 'border-black/6 bg-black/[0.03] hover:border-red-500/18 dark:border-white/8 dark:bg-white/[0.04]',
                      )}
                    >
                      <span
                        className={cn(
                          'flex h-11 w-11 shrink-0 items-center justify-center rounded-[18px] text-sm font-black',
                          checked ? 'bg-emerald-500 text-white' : 'bg-red-500/10 text-red-500',
                        )}
                      >
                        {checked ? <CheckCircle2 size={18} /> : step.count}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2 text-sm font-black text-dk dark:text-white">
                          <Icon size={16} className={checked ? 'text-emerald-500' : 'text-red-500'} />
                          {step.title}
                        </span>
                        <span className="mt-0.5 block text-xs leading-relaxed text-gr dark:text-white/55">
                          {step.description}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </CrisisCard>
          </motion.div>
        ) : null}

        {activeSection === 'respiracao' ? (
          <motion.div
            key="respiracao"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: SOFT_UI_EASE }}
            className="grid gap-4 lg:grid-cols-[0.86fr_1.14fr]"
          >
            <CrisisCard>
              <SectionTitle
                icon={Wind}
                label="Ritmo"
                title="Respiração guiada"
                description="Comece pela expiração longa. Se segurar o ar piorar a sensação, pule as pausas."
              />

              <div className="grid gap-2">
                {BREATHING_EXERCISES.map((exercise) => {
                  const selected = activeBreathingId === exercise.id;
                  return (
                    <button
                      key={exercise.id}
                      type="button"
                      onClick={() => setActiveBreathingId(exercise.id)}
                      className={cn(
                        'rounded-2xl border p-3 text-left transition-all',
                        selected
                          ? 'border-gd bg-gd text-white shadow-md shadow-gd/20'
                          : 'border-white/10 bg-black/3 text-dk hover:border-gd/30 dark:bg-white/3 dark:text-white',
                      )}
                    >
                      <span className="flex min-w-0 items-center justify-between gap-2 text-sm font-black">
                        <span className="min-w-0 truncate">{exercise.name}</span>
                        {exercise.id === 'longa' ? (
                          <span
                            className={cn(
                              'shrink-0 rounded-full px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.12em]',
                              selected ? 'bg-white/18 text-white' : 'bg-gd/10 text-gd',
                            )}
                          >
                            recomendado
                          </span>
                        ) : null}
                      </span>
                      <span className={cn('mt-0.5 block text-xs leading-relaxed', selected ? 'text-white/75' : 'text-gr dark:text-white/55')}>
                        {exercise.description}
                      </span>
                    </button>
                  );
                })}
              </div>
            </CrisisCard>

            <CrisisCard
              className="relative overflow-hidden p-5"
              topAccentClassName="bg-linear-to-r from-gm via-gd to-emerald-400 opacity-75"
            >
              <div className="mb-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[2.5px] text-gd">
                  <Wind size={13} />
                  <span>Respiração guiada</span>
                </div>
                <div className={cn('hidden rounded-full border px-2.5 py-1 text-[10px] font-black sm:inline-flex', breathFeedback.softClassName)}>
                  {isBreathing ? breathFeedback.microCue : `${breathCycleSeconds}s por ciclo`}
                </div>
              </div>

              <div className="mb-5 flex flex-wrap gap-2">
                {activeBreathing.phases.map((phase, index) => {
                  const active = breathState.phaseIndex === index;
                  return (
                    <div
                      key={`${phase.label}-${index}`}
                      aria-current={active ? 'step' : undefined}
                      className={cn(
                        'relative min-w-[85px] flex-1 overflow-hidden rounded-xl border px-3 py-2 text-center text-[11px] font-black transition-all duration-500 ease-out',
                        active
                          ? 'border-gd/35 bg-gd/12 text-gd shadow-sm shadow-gd/10 dark:bg-gd/15'
                          : 'border-white/10 bg-black/3 text-gr dark:bg-white/3 dark:text-white/60',
                      )}
                    >
                      {active && isBreathing ? (
                        <motion.div
                          className="absolute inset-y-0 left-0 bg-gd/[0.16]"
                          animate={{ width: `${phaseProgress * 100}%` }}
                          transition={{ duration: 0.85, ease: 'linear' }}
                        />
                      ) : null}
                      <div className="relative z-10">{phase.label}</div>
                      <div className="relative z-10 text-[9px] font-medium opacity-70">{phase.seconds}s</div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col items-center gap-5 py-2">
                <div className="grid w-full gap-2 sm:grid-cols-3">
                  <div className={cn('rounded-2xl border px-3 py-2 text-center', isBreathing ? breathFeedback.softClassName : 'border-black/5 bg-black/3 text-gr dark:border-white/8 dark:bg-white/3 dark:text-white/55')}>
                    <div className="text-[9px] font-black uppercase tracking-[0.16em] opacity-70">Agora</div>
                    <div className="mt-0.5 text-[12px] font-black">{isBreathing ? breathFeedback.action : 'Preparar'}</div>
                  </div>
                  <div className="rounded-2xl border border-black/5 bg-black/3 px-3 py-2 text-center text-gr dark:border-white/8 dark:bg-white/3 dark:text-white/55">
                    <div className="text-[9px] font-black uppercase tracking-[0.16em] opacity-70">Tempo</div>
                    <div className="mt-0.5 text-[12px] font-black text-dk dark:text-white">
                      {isBreathing ? `${remainingSeconds}s` : `${breathCycleSeconds}s/ciclo`}
                    </div>
                  </div>
                  <div className="rounded-2xl border border-black/5 bg-black/3 px-3 py-2 text-center text-gr dark:border-white/8 dark:bg-white/3 dark:text-white/55">
                    <div className="text-[9px] font-black uppercase tracking-[0.16em] opacity-70">Ciclos</div>
                    <div className="mt-0.5 text-[12px] font-black text-dk dark:text-white">{breathState.cycles}</div>
                  </div>
                </div>

                <div className="relative flex h-48 w-48 items-center justify-center">
                  <motion.div
                    className={cn('absolute -inset-1 rounded-full border', breathFeedback.ringClassName)}
                    animate={{
                      scale: isBreathing ? currentPhase.scale + 0.08 : 1,
                      opacity: isBreathing ? 0.42 : 0.28,
                    }}
                    transition={{ duration: softPhaseDuration, ease: SOFT_BREATH_EASE }}
                  />
                  <motion.div
                    className={cn('absolute -inset-4 rounded-full bg-linear-to-br opacity-15 blur-2xl', breathFeedback.orbClassName)}
                    animate={{
                      scale: isBreathing ? [0.96, 1.08, 1.0] : 0.95,
                      opacity: isBreathing ? [0.12, 0.22, 0.14] : 0.1,
                    }}
                    transition={{
                      duration: Math.max(4, currentPhase.seconds * 1.35),
                      ease: 'easeInOut',
                      repeat: isBreathing ? Infinity : 0,
                      repeatType: 'mirror',
                    }}
                  />
                  <motion.div
                    className="absolute inset-3 rounded-full border-4 border-gd/10"
                    animate={{ scale: isBreathing ? currentPhase.scale : 1 }}
                    transition={{ duration: softPhaseDuration, ease: SOFT_BREATH_EASE }}
                  />
                  <motion.div
                    animate={{ scale: isBreathing ? currentPhase.scale : 1.0 }}
                    transition={{ duration: softPhaseDuration, ease: SOFT_BREATH_EASE }}
                    className={cn('h-24 w-24 rounded-full bg-linear-to-br opacity-65 blur-md', breathFeedback.orbClassName)}
                  />
                  <motion.div
                    className={cn('absolute h-24 w-24 rounded-full bg-linear-to-br opacity-[0.18] blur-3xl', breathFeedback.orbClassName)}
                    animate={{ scale: isBreathing ? currentPhase.scale + 0.34 : 1.05 }}
                    transition={{ duration: softPhaseDuration + 0.25, ease: SOFT_BREATH_EASE }}
                  />
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 px-5 text-center">
                    <motion.span
                      key={isBreathing ? `${currentPhase.label}-${breathState.phaseIndex}` : 'ready'}
                      initial={{ opacity: 0, y: 6, scale: 0.985, filter: 'blur(3px)' }}
                      animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
                      transition={{ duration: 0.34, ease: SOFT_UI_EASE }}
                      className="text-2xl font-black leading-tight text-dk dark:text-white"
                      aria-live="polite"
                    >
                      {isBreathing ? currentPhase.label : 'Preparar'}
                    </motion.span>
                    <span className="text-[11px] font-black text-gd">
                      {isBreathing ? `${remainingSeconds}s restantes` : `${breathCycleSeconds}s por ciclo`}
                    </span>
                    {isBreathing ? (
                      <span className="mt-1 rounded-full bg-white/55 px-2 py-0.5 text-[9px] font-black uppercase tracking-[0.13em] text-gr shadow-sm dark:bg-white/10 dark:text-white/55">
                        fase {breathState.phaseIndex + 1}/{activeBreathing.phases.length}
                      </span>
                    ) : null}
                  </div>
                </div>

                <div className="w-full max-w-md space-y-2">
                  <div className="h-1.5 overflow-hidden rounded-full bg-black/6 dark:bg-white/8">
                    <motion.div
                      animate={{ width: `${phaseProgress * 100}%` }}
                      transition={{ duration: 0.85, ease: 'linear' }}
                      className={cn('h-full rounded-full bg-linear-to-r', breathFeedback.orbClassName)}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-3 text-[10px] font-black uppercase tracking-[0.12em] text-gr dark:text-white/35">
                    <span>{isBreathing ? currentPhase.label : 'Pronto'}</span>
                    <span>Próximo: {nextPhase.label}</span>
                  </div>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={isBreathing ? `${currentPhase.label}-${breathState.phaseIndex}-${currentPhase.hint}` : 'idle'}
                    initial={{ opacity: 0, y: 8, filter: 'blur(4px)' }}
                    animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                    exit={{ opacity: 0, y: -8, filter: 'blur(4px)' }}
                    transition={{ duration: 0.32, ease: SOFT_UI_EASE }}
                    className="min-h-[54px] w-full max-w-md rounded-[22px] border border-black/5 bg-black/[0.025] px-4 py-3 text-center dark:border-white/8 dark:bg-white/[0.03]"
                  >
                    <p className="text-[12px] font-black text-dk dark:text-white">
                      {isBreathing ? breathFeedback.action : 'Toque em iniciar quando estiver pronto.'}
                    </p>
                    <p className="mt-1 text-[11px] leading-relaxed text-gr dark:text-white/45">
                      {isBreathing ? (currentPhase.hint ?? breathFeedback.cue) : breathHelperText}
                    </p>
                  </motion.div>
                </AnimatePresence>

                <div className="flex w-full gap-3">
                  <button
                    type="button"
                    onClick={() => setIsBreathing((current) => !current)}
                    className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gd py-3.5 font-black text-white shadow-lg shadow-gd/25 transition-all hover:opacity-90 active:scale-[0.98]"
                  >
                    {isBreathing ? <Pause size={18} /> : <Play size={18} />}
                    {isBreathing ? 'Pausar' : 'Iniciar'}
                  </button>
                  <button
                    type="button"
                    onClick={resetBreathing}
                    className="rounded-2xl bg-red-500/90 px-5 py-3.5 font-black text-white shadow-sm transition-all hover:opacity-90"
                    aria-label="Reiniciar respiração"
                  >
                    <RotateCcw size={18} />
                  </button>
                </div>
              </div>
            </CrisisCard>
          </motion.div>
        ) : null}

        {activeSection === 'amparo' ? (
          <motion.div
            key="amparo"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.24, ease: SOFT_UI_EASE }}
            className="grid gap-4 lg:grid-cols-[1fr_0.9fr]"
          >
            <CrisisCard>
              <SectionTitle
                icon={Sparkles}
                label="Frase de apoio"
                title="Uma verdade pequena para repetir"
                description="Leia em voz baixa. Troque a frase quando precisar."
              />

              <div className="flex min-h-[190px] items-center justify-center rounded-[28px] border border-red-500/16 bg-red-500/[0.06] p-5 text-center">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={AFFIRMATIONS[affirmationIndex]}
                    initial={{ opacity: 0, scale: 0.96 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.24, ease: SOFT_UI_EASE }}
                    className="max-w-xl font-serif text-lg font-bold italic leading-relaxed text-dk dark:text-white sm:text-xl"
                  >
                    “{AFFIRMATIONS[affirmationIndex]}”
                  </motion.p>
                </AnimatePresence>
              </div>

              <button
                type="button"
                onClick={nextAffirmation}
                className="mt-3 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-[22px] bg-red-500 px-4 py-3 text-sm font-black text-white transition-transform active:scale-[0.98]"
              >
                <TimerReset size={18} />
                Mostrar outra frase
              </button>
            </CrisisCard>

            <CrisisCard>
              <SectionTitle
                icon={MessageCircle}
                label="Pedir companhia"
                title="Mensagem pronta"
                description="Use esta mensagem se estiver difícil explicar o que está acontecendo."
              />

              <div className="rounded-[24px] border border-black/6 bg-black/[0.03] p-4 text-sm leading-relaxed text-dk dark:border-white/8 dark:bg-white/[0.04] dark:text-white/78">
                {SUPPORT_MESSAGE}
              </div>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={copySupportMessage}
                  className="flex min-h-[52px] items-center justify-center gap-2 rounded-[22px] border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm font-black text-red-600 transition-transform active:scale-[0.98] dark:text-red-300"
                >
                  {copiedSupportMessage ? <CheckCircle2 size={18} /> : <Copy size={18} />}
                  {copiedSupportMessage ? 'Copiado' : 'Copiar'}
                </button>
                <a
                  href="tel:188"
                  className="flex min-h-[52px] items-center justify-center gap-2 rounded-[22px] bg-linear-to-r from-red-600 to-orange-500 px-4 py-3 text-sm font-black text-white transition-transform active:scale-[0.98]"
                >
                  <Phone size={18} />
                  Ligar 188
                </a>
              </div>

              <div className="mt-4 rounded-[24px] border border-red-500/16 bg-red-500/[0.06] p-4">
                <div className="mb-2 flex items-center gap-2 text-sm font-black text-red-600 dark:text-red-300">
                  <Heart size={17} />
                  Lembrete
                </div>
                <p className="text-sm leading-relaxed text-gr dark:text-white/58">
                  Você não precisa acreditar que tudo vai ficar bem agora. Apenas permaneça acompanhado e adie qualquer decisão definitiva.
                </p>
              </div>
            </CrisisCard>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <div className="rounded-[24px] border border-black/6 bg-black/[0.03] p-4 text-xs leading-relaxed text-gr dark:border-white/8 dark:bg-white/[0.04] dark:text-white/45">
        <button
          type="button"
          onClick={() => setActiveSection('agora')}
          className="mb-2 inline-flex items-center gap-2 rounded-full bg-red-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.16em] text-red-600 dark:text-red-300"
        >
          <X size={12} />
          Se o risco aumentar
        </button>
        <p>
          Ligue para 188, 192 ou procure uma pessoa próxima imediatamente. O app é um apoio complementar e não substitui atendimento profissional ou emergência.
        </p>
      </div>
    </motion.div>
  );
});
