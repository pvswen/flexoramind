import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, Heart, Pause, Phone, Play, RotateCcw, ShieldCheck, Wind } from 'lucide-react';
import { CardGlow } from '../../components/CardGlow';
import { cn, glassCardClass } from '../../lib/utils';
import { pageTransition } from '../../lib/motion';
import { triggerHaptic } from '../../utils/haptic';

const EMERGENCY_CONTACTS = [
  { label: 'SAMU', number: '192', helper: 'Urgência médica ou risco imediato', primary: true },
  { label: 'CVV', number: '188', helper: 'Apoio emocional gratuito, 24h' },
  { label: 'Polícia Militar', number: '190', helper: 'Emergência ou violência' },
  { label: 'Bombeiros', number: '193', helper: 'Resgate e perigo físico' },
];

const SAFETY_STEPS = [
  'Afaste objetos que possam te machucar.',
  'Sente-se em um lugar mais seguro e iluminado.',
  'Avise uma pessoa de confiança que você precisa de companhia.',
  'Se houver risco imediato, ligue para 192, 190 ou 193.',
];

const GROUNDING_STEPS = [
  'Olhe ao redor e diga onde você está.',
  'Pressione os pés no chão por dez segundos.',
  'Nomeie cinco coisas que você vê.',
  'Respire soltando o ar mais devagar do que puxou.',
];

const SUPPORT_MESSAGE =
  'Oi. Eu não estou bem e preciso de companhia agora. Você pode ficar comigo por mensagem ou ligação pelos próximos minutos?';

function SectionTitle({ icon: Icon, label, title, helper }: { icon: React.ElementType; label: string; title: string; helper?: string }) {
  return (
    <div className="mb-4 flex items-start gap-3">
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-500/10 text-red-500">
        <Icon size={20} />
      </div>
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.18em] text-red-500">{label}</p>
        <h2 className="mt-0.5 text-xl font-black leading-tight text-dk dark:text-white">{title}</h2>
        {helper ? <p className="mt-1 text-sm leading-relaxed text-gr dark:text-white/55">{helper}</p> : null}
      </div>
    </div>
  );
}

function CrisisCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <section className={cn(glassCardClass, 'relative overflow-hidden p-5', className)}>
      <CardGlow />
      <div className="relative z-10">{children}</div>
    </section>
  );
}

export const CrisisModePage = React.memo(function CrisisModePage() {
  const [checkedSafety, setCheckedSafety] = useState<string[]>([]);
  const [checkedGrounding, setCheckedGrounding] = useState<string[]>([]);
  const [isBreathing, setIsBreathing] = useState(false);
  const [breathSeconds, setBreathSeconds] = useState(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!isBreathing) return;
    const timer = window.setInterval(() => setBreathSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [isBreathing]);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(false), 1800);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const breathCue = useMemo(() => {
    const position = breathSeconds % 10;
    return position < 4 ? 'Inspire' : 'Expire';
  }, [breathSeconds]);

  const breathCount = breathCue === 'Inspire' ? 4 - (breathSeconds % 10) : 10 - (breathSeconds % 10);

  const toggleSafety = (step: string) => {
    triggerHaptic('light');
    setCheckedSafety((current) => current.includes(step) ? current.filter((item) => item !== step) : [...current, step]);
  };

  const toggleGrounding = (step: string) => {
    triggerHaptic('light');
    setCheckedGrounding((current) => current.includes(step) ? current.filter((item) => item !== step) : [...current, step]);
  };

  const copySupportMessage = async () => {
    try {
      await navigator.clipboard?.writeText(SUPPORT_MESSAGE);
      triggerHaptic('success');
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={pageTransition}
      className="app-page-spacing app-page-stack overflow-x-hidden"
    >
      <section className="relative overflow-hidden rounded-[32px] border border-red-500/20 bg-linear-to-br from-red-500/14 via-orange-500/8 to-transparent p-5 shadow-[0_24px_56px_rgba(239,68,68,0.14)]">
        <div className="absolute inset-x-0 top-0 h-1 bg-linear-to-r from-red-600 to-orange-500 opacity-80" />
        <div className="relative z-10 grid gap-5 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-red-500/20 bg-red-500/10 px-3 py-1 text-[10px] font-black uppercase tracking-[0.18em] text-red-600 dark:text-red-300">
              <AlertTriangle size={12} />
              Emergência
            </div>
            <h1 className="max-w-2xl text-3xl font-black leading-tight text-dk dark:text-white sm:text-4xl">
              Primeiro, segurança. Depois, um passo pequeno.
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gr dark:text-white/60">
              Se houver risco de você se machucar, machucar alguém ou perder o controle, ligue para emergência agora. Esta tela é apoio complementar.
            </p>
          </div>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
            <a
              href="tel:192"
              className="flex min-h-[58px] items-center justify-center gap-2 rounded-2xl bg-linear-to-r from-red-600 to-orange-500 px-4 py-3 text-center text-sm font-black text-white shadow-lg shadow-red-500/20"
            >
              <Phone size={18} />
              Ligar 192
            </a>
            <a
              href="tel:188"
              className="flex min-h-[58px] items-center justify-center gap-2 rounded-2xl border border-red-500/20 bg-white/70 px-4 py-3 text-center text-sm font-black text-red-600 dark:bg-white/[0.06] dark:text-red-300"
            >
              <Heart size={18} />
              Ligar 188
            </a>
          </div>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[1fr_0.9fr]">
        <CrisisCard>
          <SectionTitle
            icon={Phone}
            label="Ajuda agora"
            title="Contatos importantes"
            helper="Toque no numero mais adequado para o nivel de risco."
          />
          <div className="grid gap-2">
            {EMERGENCY_CONTACTS.map((contact) => (
              <a
                key={contact.number}
                href={`tel:${contact.number}`}
                className={cn(
                  'flex items-center gap-3 rounded-2xl border p-4 transition-transform active:scale-[0.99]',
                  contact.primary
                    ? 'border-red-500/25 bg-red-500/10'
                    : 'border-black/5 bg-black/[0.025] dark:border-white/8 dark:bg-white/[0.03]',
                )}
              >
                <div className={cn('flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl', contact.primary ? 'bg-red-500 text-white' : 'bg-red-500/10 text-red-500')}>
                  <Phone size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-black text-dk dark:text-white">{contact.label} {contact.number}</p>
                  <p className="mt-0.5 text-xs text-gr dark:text-white/55">{contact.helper}</p>
                </div>
              </a>
            ))}
          </div>
        </CrisisCard>

        <CrisisCard>
          <SectionTitle
            icon={ShieldCheck}
            label="Plano curto"
            title="Checklist de segurança"
            helper={`${checkedSafety.length}/${SAFETY_STEPS.length} passos marcados`}
          />
          <div className="space-y-2">
            {SAFETY_STEPS.map((step) => {
              const checked = checkedSafety.includes(step);
              return (
                <button
                  key={step}
                  type="button"
                  onClick={() => toggleSafety(step)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all',
                    checked
                      ? 'border-emerald-500/25 bg-emerald-500/10'
                      : 'border-black/5 bg-black/[0.025] hover:border-red-500/20 dark:border-white/8 dark:bg-white/[0.03]',
                  )}
                >
                  <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-xl', checked ? 'bg-emerald-500 text-white' : 'bg-red-500/10 text-red-500')}>
                    <CheckCircle2 size={16} />
                  </span>
                  <span className="text-sm font-semibold text-dk dark:text-white/80">{step}</span>
                </button>
              );
            })}
          </div>
        </CrisisCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-[0.9fr_1.1fr]">
        <CrisisCard>
          <SectionTitle
            icon={ShieldCheck}
            label="Aterramento"
            title="Voltar para o agora"
            helper={`${checkedGrounding.length}/${GROUNDING_STEPS.length} passos marcados`}
          />
          <div className="space-y-2">
            {GROUNDING_STEPS.map((step, index) => {
              const checked = checkedGrounding.includes(step);
              return (
                <button
                  key={step}
                  type="button"
                  onClick={() => toggleGrounding(step)}
                  className={cn(
                    'flex w-full items-center gap-3 rounded-2xl border p-3 text-left transition-all',
                    checked
                      ? 'border-emerald-500/25 bg-emerald-500/10'
                      : 'border-black/5 bg-black/[0.025] hover:border-gd/25 dark:border-white/8 dark:bg-white/[0.03]',
                  )}
                >
                  <span className={cn('flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-sm font-black', checked ? 'bg-emerald-500 text-white' : 'bg-gd/10 text-gd')}>
                    {checked ? <CheckCircle2 size={16} /> : index + 1}
                  </span>
                  <span className="text-sm font-semibold text-dk dark:text-white/80">{step}</span>
                </button>
              );
            })}
          </div>
        </CrisisCard>

        <CrisisCard>
          <SectionTitle
            icon={Wind}
            label="Respiração"
            title="4 segundos para entrar, 6 para sair"
            helper="Pare se qualquer fase aumentar desconforto. O objetivo é reduzir urgência, não performar."
          />
          <div className="flex flex-col items-center gap-5">
            <div className="relative flex h-56 w-56 items-center justify-center">
              <motion.div
                className="absolute inset-5 rounded-full border-4 border-gd/15"
                animate={{ scale: isBreathing && breathCue === 'Inspire' ? 1.18 : 0.88 }}
                transition={{ duration: breathCue === 'Inspire' ? 4 : 6, ease: [0.37, 0, 0.2, 1] }}
              />
              <motion.div
                className="h-28 w-28 rounded-full bg-linear-to-br from-gd to-gm opacity-70 blur-sm"
                animate={{ scale: isBreathing && breathCue === 'Inspire' ? 1.2 : 0.84 }}
                transition={{ duration: breathCue === 'Inspire' ? 4 : 6, ease: [0.37, 0, 0.2, 1] }}
              />
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <p className="text-3xl font-black text-dk dark:text-white">{isBreathing ? breathCue : 'Preparar'}</p>
                <p className="mt-1 text-sm font-black text-gd">{isBreathing ? `${breathCount}s` : 'quando puder'}</p>
                <p className="mt-2 text-[10px] font-bold text-gr dark:text-white/45">{Math.floor(breathSeconds / 60)}min {breathSeconds % 60}s</p>
              </div>
            </div>
            <div className="flex w-full gap-2">
              <button
                type="button"
                onClick={() => setIsBreathing((value) => !value)}
                className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-gd py-3.5 text-sm font-black text-white shadow-lg shadow-gd/25"
              >
                {isBreathing ? <Pause size={18} /> : <Play size={18} />}
                {isBreathing ? 'Pausar' : 'Iniciar'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsBreathing(false);
                  setBreathSeconds(0);
                }}
                className="flex h-[52px] w-[52px] items-center justify-center rounded-2xl border border-black/8 bg-black/[0.04] text-gr dark:border-white/10 dark:bg-white/[0.04] dark:text-white/55"
                aria-label="Reiniciar respiração"
              >
                <RotateCcw size={18} />
              </button>
            </div>
          </div>
        </CrisisCard>
      </div>

      <CrisisCard>
        <SectionTitle
          icon={Heart}
          label="Pedir companhia"
          title="Mensagem pronta"
          helper="Use se estiver dificil explicar o que esta acontecendo."
        />
        <div className="rounded-2xl border border-black/5 bg-black/[0.025] p-4 text-sm leading-relaxed text-dk dark:border-white/8 dark:bg-white/[0.03] dark:text-white/75">
          {SUPPORT_MESSAGE}
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-3">
          <button
            type="button"
            onClick={copySupportMessage}
            className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-gd/20 bg-gd/10 px-4 py-3 text-sm font-black text-gd active:scale-95 transition-all select-none"
          >
            <CheckCircle2 size={18} />
            {copied ? 'Copiado!' : 'Copiar mensagem'}
          </button>
          <a
            href={`https://wa.me/?text=${encodeURIComponent(SUPPORT_MESSAGE)}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerHaptic('light')}
            className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/10 px-4 py-3 text-sm font-black text-emerald-600 dark:text-emerald-400 active:scale-95 transition-all select-none"
          >
            <span>💬</span>
            Enviar WhatsApp
          </a>
          <a
            href="tel:188"
            className="flex min-h-[52px] items-center justify-center gap-2 rounded-2xl bg-red-500 px-4 py-3 text-sm font-black text-white active:scale-95 transition-all select-none"
          >
            <Phone size={18} />
            Ligar 188
          </a>
        </div>
      </CrisisCard>

      <div className="rounded-2xl border border-red-500/18 bg-red-500/8 p-4 text-xs leading-relaxed text-red-700 dark:text-red-200">
        O app não substitui atendimento profissional, CVV ou emergência. Se o risco aumentar, ligue 192, 190 ou 193 imediatamente.
      </div>
    </motion.div>
  );
});
