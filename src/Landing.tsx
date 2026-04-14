import React, { useState, useEffect, useRef } from 'react';
import {
  Activity, Brain, Zap, CheckCircle2, Droplets, Dumbbell, Moon,
  Download, Star, ChevronDown, Shield, Sparkles,
  HeartPulse, Bell, ArrowRight, Menu, X, Utensils,
  Trophy, Target, TrendingUp, Calendar, Heart, BarChart3,
  Footprints, Palette, Clock, ChevronRight, Flame, Award,
  Edit3, Coffee, Wind, Apple, Anchor,
  Home, Scale, Frown, Meh, Smile, SmilePlus
} from 'lucide-react';
import logoSvg from './assets/logo.svg';

const CURRENT_VERSION = '0.47.0';
const APK_URL = (import.meta.env.VITE_PUBLIC_APK_URL || 'https://flexoramind.web.app/downloads/flexoramind-0.47.0.apk').trim();

// ─── Data ────────────────────────────────────────────────────────────────────

const MODULES = [
  {
    id: 'treinos',
    icon: Dumbbell,
    color: 'text-blue-400',
    bg: 'bg-blue-500/10',
    border: 'border-blue-500/15',
    title: 'Treinos',
    headline: 'Academia no bolso.',
    description:
      'Planos de treino estruturados com exercícios, séries e repetições. Marque cada exercício concluído, acompanhe sua evolução e ganhe XP por cada sessão.',
    pills: ['Plano semanal', 'Log de exercícios', 'Progresso visual', 'Ganho de XP'],
  },
  {
    id: 'mental',
    icon: Brain,
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
    border: 'border-violet-500/15',
    title: 'Mental',
    headline: 'Mente saudável, vida inteira.',
    description:
      'Módulo completo de saúde mental: diário com registro de humor e energia, técnicas de respiração guiada, meditação e afirmações diárias personalizadas.',
    pills: ['Diário de humor', 'Respiração guiada', 'Meditação', 'Afirmações'],
  },
  {
    id: 'nutricao',
    icon: Utensils,
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    border: 'border-emerald-500/15',
    title: 'Nutrição',
    headline: 'Alimentação que nutre de verdade.',
    description:
      'Cardápio semanal completo com calorias por refeição, lista de ingredientes e dicas. Registro de suplementos com horário, dosagem e lembrete inteligente.',
    pills: ['Cardápio 7 dias', 'Controle calórico', 'Suplementos', 'Lembretes'],
  },
  {
    id: 'saude',
    icon: HeartPulse,
    color: 'text-rose-400',
    bg: 'bg-rose-500/10',
    border: 'border-rose-500/15',
    title: 'Saúde',
    headline: 'Métricas que revelam evolução.',
    description:
      'Acompanhe IMC, peso, gordura corporal, massa magra, BMR e TDEE. Histórico completo com gráficos de evolução e metas personalizadas de peso.',
    pills: ['IMC & TDEE', 'Histórico de peso', 'Gráficos', 'Metas'],
  },
  {
    id: 'hidratacao',
    icon: Droplets,
    color: 'text-sky-400',
    bg: 'bg-sky-500/10',
    border: 'border-sky-500/15',
    title: 'Hidratação',
    headline: 'Cada gole conta.',
    description:
      'Meta diária calculada pelo seu peso. Adicione 200ml, 500ml ou 1L com um toque. Histórico dos últimos 7 dias e alerta a cada 2 horas.',
    pills: ['Meta personalizada', 'Registro rápido', 'Histórico 7 dias', 'Alerta periódico'],
  },
  {
    id: 'sono',
    icon: Moon,
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/10',
    border: 'border-indigo-500/15',
    title: 'Sono',
    headline: 'Recuperação que você enxerga.',
    description:
      'Registre horas dormidas e qualidade do sono. Checklist de higiene do sono: desligar telas, rotina noturna, acordar no horário. Impacto visível na sua semana.',
    pills: ['Horas dormidas', 'Qualidade', 'Rotina noturna', 'Histórico'],
  },
  {
    id: 'checklist',
    icon: CheckCircle2,
    color: 'text-teal-400',
    bg: 'bg-teal-500/10',
    border: 'border-teal-500/15',
    title: 'Rotina Diária',
    headline: '24 hábitos. 1 dia perfeito.',
    description:
      'Checklist diário com 24 tarefas divididas em 5 pilares: Mentalidade, Alimentação, Sono, Estresse e Hábitos. Cada tarefa concluída gera XP e fortalece consistência.',
    pills: ['24 tarefas', '5 pilares', 'Ganho de XP', 'Streak diário'],
  },
  {
    id: 'passos',
    icon: Footprints,
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    border: 'border-amber-500/15',
    title: 'Contador de Passos',
    headline: 'Movimento é saúde.',
    description:
      'Rastreio de passos usando o acelerômetro do aparelho. Histórico semanal em gráfico, metas diárias e integração com o sistema de XP e missões.',
    pills: ['Sensor nativo', 'Meta diária', 'Gráfico semanal', 'Missões XP'],
  },
  {
    id: 'xp',
    icon: Trophy,
    color: 'text-yellow-400',
    bg: 'bg-yellow-500/10',
    border: 'border-yellow-500/15',
    title: 'XP & Níveis',
    headline: 'Sua evolução tem nome.',
    description:
      'Sistema de gamificação completo com 6 níveis — de Iniciante a Lendário. Ganhe XP por check-ins, treinos, diário e passos. Missões semanais com recompensas.',
    pills: ['6 níveis', 'Missões semanais', 'Badges', 'Streak bônus'],
  },
  {
    id: 'agenda',
    icon: Calendar,
    color: 'text-lime-400',
    bg: 'bg-lime-500/10',
    border: 'border-lime-500/15',
    title: 'Agenda',
    headline: 'Tudo acontece no momento certo.',
    description:
      'Calendário visual com status diário, histórico do diário por data, lembretes personalizados com horário e frequência, e visão semanal de progresso.',
    pills: ['Calendário visual', 'Histórico do diário', 'Lembretes', 'Progresso semanal'],
  },
  {
    id: 'desafios',
    icon: Target,
    color: 'text-orange-400',
    bg: 'bg-orange-500/10',
    border: 'border-orange-500/15',
    title: 'Desafios',
    headline: 'Teste seus limites.',
    description:
      'Desafios especiais nos dias 7, 14, 21 e 28 do programa. Cada desafio é único — hidratação intensa, treino de 45 min, reflexão profunda ou dia perfeito.',
    pills: ['4 desafios', '28 dias', 'XP bônus', 'Marcos de evolução'],
  },
  {
    id: 'customizacao',
    icon: Palette,
    color: 'text-pink-400',
    bg: 'bg-pink-500/10',
    border: 'border-pink-500/15',
    title: 'Customização',
    headline: 'O app que parece seu.',
    description:
      'Temas de cores exclusivos, badges desbloqueáveis, modo claro/escuro e perfil personalizado. O FlexoraMind se adapta à sua identidade.',
    pills: ['Temas exclusivos', 'Badges', 'Modo escuro', 'Perfil próprio'],
  },
];

const SOCIAL_PROOF = [
  {
    name: 'Marina S.',
    handle: '@marina.fitness',
    text: 'Em 30 dias consegui criar uma rotina real. O checklist diário é simples e não deixa esquecer nada. Perdi 4kg sem complicar.',
    stars: 5,
  },
  {
    name: 'Pedro A.',
    handle: '@pedroativo',
    text: 'O módulo mental me surpreendeu mais que os treinos. Escrever no diário todo dia mudou minha forma de pensar e dormir melhor.',
    stars: 5,
  },
  {
    name: 'Camila R.',
    handle: '@camilasaude',
    text: 'O sistema de XP e níveis me mantém motivada. Quando bato o streak semanal é uma satisfação genuína. App viciante no bom sentido.',
    stars: 5,
  },
];

const LEVELS = [
  { name: 'Iniciante',    xp: '0 XP',    pct: 5,   color: '#9ca3af', num: 1 },
  { name: 'Aprendiz',     xp: '201 XP',  pct: 20,  color: '#60a5fa', num: 2 },
  { name: 'Comprometido', xp: '501 XP',  pct: 37,  color: '#2dd4bf', num: 3 },
  { name: 'Dedicado',     xp: '1001 XP', pct: 56,  color: '#34d399', num: 4 },
  { name: 'Mestre',       xp: '2001 XP', pct: 76,  color: '#fbbf24', num: 5 },
  { name: 'Lendário',     xp: '5001 XP', pct: 100, color: '#fb923c', num: 6 },
];

const THEMES: { name: string; from: string; to: string; tag?: string | null }[] = [
  // ─── Padrão do app (originais da landing) ─────────────────────────────────
  { name: 'Padrão',          from: '#2563EB', to: '#0F766E',   tag: null },
  { name: 'Ocean',           from: '#0ea5e9', to: '#06b6d4',   tag: 'Popular' },
  { name: 'Forest',          from: '#22c55e', to: '#16a34a',   tag: null },
  { name: 'Sunset',          from: '#f97316', to: '#ef4444',   tag: 'Quente' },
  { name: 'Berry',           from: '#a855f7', to: '#ec4899',   tag: null },
  { name: 'Gold',            from: '#f59e0b', to: '#ea580c',   tag: null },
  { name: 'Ice',             from: '#38bdf8', to: '#818cf8',   tag: null },
  { name: 'Neon',            from: '#4ade80', to: '#22d3ee',   tag: null },
  { name: 'Cyber',           from: '#f0abfc', to: '#818cf8',   tag: null },
  { name: 'Sakura',          from: '#f472b6', to: '#fb7185',   tag: null },
  { name: 'Lava',            from: '#ef4444', to: '#7c3aed',   tag: null },
  { name: 'Matrix',          from: '#4ade80', to: '#166534',   tag: null },
  { name: 'Void',            from: '#818cf8', to: '#4f46e5',   tag: null },
  { name: 'Carbon',          from: '#6b7280', to: '#374151',   tag: null },
  // ─── Temas exclusivos do app ──────────────────────────────────────────────
  { name: 'Sereno',          from: '#3A6B5F', to: '#C59A62',   tag: null },
  { name: 'Brisa de Vidro',  from: '#2E6BDF', to: '#76B9E8',   tag: null },
  { name: 'Aero Suave',      from: '#1974C8', to: '#41B7D7',   tag: null },
  { name: 'Orbit',           from: '#6657F5', to: '#E35FA4',   tag: 'Exclusivo' },
  { name: 'Editorial',       from: '#556B3F', to: '#B07A3F',   tag: null },
  { name: 'Monolito',        from: '#18181B', to: '#6B7280',   tag: 'Dark' },
  { name: 'Bosque',          from: '#2F6B3B', to: '#7DA55B',   tag: null },
  { name: 'Neblina',         from: '#7C63E8', to: '#D572B4',   tag: null },
  { name: 'Noir',            from: '#4E3A5C', to: '#8C5A6A',   tag: null },
  { name: 'Studio Pop',      from: '#FF6B6B', to: '#4DA7FF',   tag: null },
  { name: 'Cassete',         from: '#9D4EDD', to: '#F76E6E',   tag: null },
  { name: 'Katana',          from: '#B64040', to: '#456F9E',   tag: null },
  { name: 'Horizonte Solar', from: '#2F7A4D', to: '#E29E44',   tag: null },
  { name: 'Mar Profundo',    from: '#156C80', to: '#4EA2B8',   tag: null },
];

const TICKER_ITEMS: { icon: React.ElementType; label: string }[] = [
  { icon: Zap,          label: '12 Módulos' },
  { icon: Dumbbell,     label: 'Treinos' },
  { icon: Brain,        label: 'Saúde Mental' },
  { icon: Droplets,     label: 'Hidratação' },
  { icon: Moon,         label: 'Rastreio de Sono' },
  { icon: Utensils,     label: 'Nutrição' },
  { icon: Footprints,   label: 'Contador de Passos' },
  { icon: CheckCircle2, label: 'Checklist Diário' },
  { icon: Trophy,       label: 'XP & Níveis' },
  { icon: Calendar,     label: 'Agenda Integrada' },
  { icon: Target,       label: 'Desafios 28 Dias' },
  { icon: Palette,      label: '28 Temas' },
  { icon: Flame,        label: 'Streaks Diários' },
  { icon: Award,        label: 'Badges' },
  { icon: BarChart3,    label: 'Gráficos de Evolução' },
  { icon: Activity,     label: '100% Android Nativo' },
];

const CHECKLIST_PILLARS = [
  {
    icon: Brain,
    label: 'Mentalidade',
    color: 'text-violet-400',
    bg: 'bg-violet-500/10',
    tasks: ['3 gratidões no diário', 'Meditação 5 min', 'Visualização do objetivo', '10 min de leitura'],
  },
  {
    icon: Apple,
    label: 'Alimentação',
    color: 'text-emerald-400',
    bg: 'bg-emerald-500/10',
    tasks: ['2L de água', 'Proteína nas refeições', 'Frutas e vegetais', 'Sem ultraprocessados'],
  },
  {
    icon: Moon,
    label: 'Sono',
    color: 'text-indigo-400',
    bg: 'bg-indigo-500/10',
    tasks: ['Telas desligadas 30min antes', 'Rotina noturna', '7–9 horas', 'Acordar no horário'],
  },
  {
    icon: Wind,
    label: 'Estresse',
    color: 'text-sky-400',
    bg: 'bg-sky-500/10',
    tasks: ['Exercício de respiração', 'Pausa consciente 5min', 'Algo que deu alegria', 'Escrita emocional'],
  },
  {
    icon: Coffee,
    label: 'Hábitos',
    color: 'text-amber-400',
    bg: 'bg-amber-500/10',
    tasks: ['Diário de hábitos revisado', 'Ambiente preparado', 'Hábito âncora do dia', 'Reflexão do dia'],
  },
];

// ─── Component ───────────────────────────────────────────────────────────────

export function Landing() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [activeModule, setActiveModule] = useState(0);
  const [levelsVisible, setLevelsVisible] = useState(false);
  const [navLogoVisible, setNavLogoVisible] = useState(false);
  const [activeTheme, setActiveTheme] = useState(0);
  const levelsRef = useRef<HTMLDivElement>(null);
  const heroLogoRef = useRef<HTMLDivElement>(null);

  // Scroll-reveal observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add('visible'); }),
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' },
    );
    document.querySelectorAll('.scroll-reveal, .scroll-reveal-left, .scroll-reveal-right, .scroll-reveal-scale')
      .forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  // Levels bar animation trigger
  useEffect(() => {
    if (!levelsRef.current) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setLevelsVisible(true); },
      { threshold: 0.3 },
    );
    obs.observe(levelsRef.current);
    return () => obs.disconnect();
  }, []);

  // Scroll work is coalesced in a single rAF loop to reduce re-renders on mobile.
  useEffect(() => {
    let rafId: number | null = null;
    let lastScrolled = false;
    let lastNavLogoVisible = false;

    const updateFromScroll = () => {
      rafId = null;

      const nextScrolled = window.scrollY > 20;
      if (nextScrolled !== lastScrolled) {
        lastScrolled = nextScrolled;
        setScrolled(nextScrolled);
      }

      if (!heroLogoRef.current) return;
      const rect = heroLogoRef.current.getBoundingClientRect();
      const nextNavLogoVisible = rect.bottom <= 0;
      if (nextNavLogoVisible !== lastNavLogoVisible) {
        lastNavLogoVisible = nextNavLogoVisible;
        setNavLogoVisible(nextNavLogoVisible);
      }
    };

    const onScroll = () => {
      if (rafId !== null) return;
      rafId = window.requestAnimationFrame(updateFromScroll);
    };

    onScroll(); // initial sync on mount
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Auto-cycle modules every 5s (paused in background tabs)
  useEffect(() => {
    if (typeof document === 'undefined') return;

    let intervalId: number | null = null;

    const start = () => {
      if (intervalId !== null) return;
      intervalId = window.setInterval(() => {
        setActiveModule((m) => (m + 1) % MODULES.length);
      }, 5000);
    };

    const stop = () => {
      if (intervalId === null) return;
      window.clearInterval(intervalId);
      intervalId = null;
    };

    const syncVisibility = () => {
      if (document.visibilityState === 'visible') {
        start();
      } else {
        stop();
      }
    };

    syncVisibility();
    document.addEventListener('visibilitychange', syncVisibility);
    return () => {
      document.removeEventListener('visibilitychange', syncVisibility);
      stop();
    };
  }, []);

  const mod = MODULES[activeModule];

  return (
    <div className="min-h-screen bg-animated-gradient text-white overflow-x-hidden selection:bg-blue-500/30">

      {/* Navigation */}
      <nav className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${scrolled ? 'bg-[#07101e]/90 backdrop-blur-xl border-b border-white/5 shadow-2xl shadow-black/40' : 'bg-transparent'}`}>
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between">
          <a href="#" className="flex items-center gap-2.5">
            <img
              src={logoSvg}
              alt="FlexoraMind"
              className={`w-8 h-8 drop-shadow-lg transition-all duration-500 ease-out ${
                navLogoVisible ? 'opacity-100 scale-100 translate-y-0' : 'opacity-0 scale-75 -translate-y-1 pointer-events-none'
              }`}
            />
            <span
              className={`text-base font-black tracking-tight text-white transition-all duration-500 ease-out ${
                navLogoVisible ? 'opacity-100 translate-x-0' : 'opacity-0 -translate-x-2 pointer-events-none'
              }`}
            >
              <span className="text-white">Flexora</span><span className="bg-linear-to-r from-[#2EC4B6] to-[#3A86FF] bg-clip-text text-transparent">Mind</span>
            </span>
          </a>
          <div className="hidden md:flex items-center gap-7">
            {[['#recursos', 'Recursos'], ['#rotina', 'Rotina Diária'], ['#gamificacao', 'Gamificação'], ['#como-funciona', 'Como Funciona'], ['#beta', 'Beta']].map(([href, label]) => (
              <a key={label} href={href} className="text-[13px] font-medium text-white/45 hover:text-white transition-colors">{label}</a>
            ))}
          </div>
          <div className="flex items-center gap-3">
            <a
              href={APK_URL}
              download
              className="hidden md:flex items-center gap-2 px-4 py-2 bg-linear-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white text-sm font-bold rounded-xl transition-all shadow-lg shadow-blue-600/25 hover:-translate-y-0.5"
            >
              <Download size={14} />
              Baixar
            </a>
            <button
              onClick={() => setMenuOpen(!menuOpen)}
              aria-label="Abrir menu"
              aria-expanded={menuOpen}
              className="md:hidden w-9 h-9 flex items-center justify-center rounded-xl bg-white/5 text-white/60"
            >
              <Menu size={18} />
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu — full overlay fixed to top */}
      <div
        className={`md:hidden fixed inset-x-0 top-0 z-60 transition-all duration-300 ease-out ${
          menuOpen ? 'opacity-100 translate-y-0 pointer-events-auto' : 'opacity-0 -translate-y-4 pointer-events-none'
        }`}
      >
        <div className="bg-[#0a1220]/97 backdrop-blur-2xl border-b border-white/8 shadow-2xl shadow-black/60 px-5 pt-5 pb-6">
          {/* Header row */}
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <img src={logoSvg} alt="FlexoraMind" className="w-7 h-7" />
              <span className="text-sm font-black text-white"><span className="text-white">Flexora</span><span className="bg-linear-to-r from-[#2EC4B6] to-[#3A86FF] bg-clip-text text-transparent">Mind</span></span>
            </div>
            <button
              onClick={() => setMenuOpen(false)}
              aria-label="Fechar menu"
              className="w-9 h-9 flex items-center justify-center rounded-xl bg-white/8 text-white/60 hover:text-white hover:bg-white/12 transition-all"
            >
              <X size={18} />
            </button>
          </div>
          {/* Links */}
          <div className="space-y-1">
            {[['#recursos', 'Recursos'], ['#rotina', 'Rotina Diária'], ['#gamificacao', 'Gamificação'], ['#como-funciona', 'Como Funciona'], ['#beta', 'Beta']].map(([href, label]) => (
              <a
                key={label}
                href={href}
                onClick={() => setMenuOpen(false)}
                className="flex items-center px-3 py-3 rounded-xl text-sm font-medium text-white/60 hover:text-white hover:bg-white/6 transition-all"
              >
                {label}
              </a>
            ))}
          </div>
          <a
            href={APK_URL}
            download
            className="flex items-center justify-center gap-2 mt-4 px-4 py-3.5 bg-linear-to-r from-[#2EC4B6] to-[#3A86FF] text-white text-sm font-black rounded-xl w-full"
            onClick={() => setMenuOpen(false)}
          >
            <Download size={15} /> Baixar FlexoraMind
          </a>
        </div>
      </div>

      {/* Overlay backdrop */}
      {menuOpen && (
        <div
          className="md:hidden fixed inset-0 z-55 bg-black/40 backdrop-blur-sm"
          onClick={() => setMenuOpen(false)}
        />
      )}

      {/* ── Hero ──────────────────────────────────────────────────────────── */}
      <section className="relative min-h-screen flex items-center justify-center pt-16 overflow-hidden">

        {/* Animated background blobs */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="animate-blob absolute -top-[20%] -left-[15%] w-[700px] h-[700px] rounded-full bg-[#2EC4B6]/8 blur-[130px]" />
          <div className="animate-blob-delay absolute top-[15%] -right-[15%] w-[550px] h-[550px] rounded-full bg-[#3A86FF]/12 blur-[110px]" />
          <div className="animate-blob-delay2 absolute bottom-[-10%] left-[25%] w-[450px] h-[450px] rounded-full bg-violet-700/8 blur-[100px]" />
        </div>

        {/* Dot grid */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.022]"
          style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.6) 1px, transparent 1px)', backgroundSize: '44px 44px' }}
        />

        {/* Main hero content */}
        <div className="relative max-w-5xl mx-auto px-5 text-center py-28">

          {/* Logo + name */}
          <div ref={heroLogoRef} className="animate-hero-entry flex items-center justify-center gap-3.5 mb-8" style={{ animationDelay: '0ms' }}>
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-[#2EC4B6]/40 blur-2xl animate-pulse" />
              <img src={logoSvg} alt="FlexoraMind" className="relative w-16 h-16 drop-shadow-2xl" />
            </div>
            <span className="text-4xl font-black tracking-tight">
              <span className="text-white">Flexora</span><span className="bg-linear-to-r from-[#2EC4B6] to-[#3A86FF] bg-clip-text text-transparent animate-shimmer-text">Mind</span>
            </span>
          </div>

          {/* Badge */}
          <div
            className="animate-hero-entry inline-flex items-center gap-2 px-4 py-2 bg-white/5 border border-white/10 rounded-full text-xs font-bold text-white/60 uppercase tracking-widest mb-7"
            style={{ animationDelay: '100ms' }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Saúde Física e Mental em um só app
          </div>

          {/* Headline */}
          <h1
            className="animate-hero-entry text-5xl sm:text-6xl md:text-[78px] font-black leading-[1.03] mb-6 tracking-tight"
            style={{ animationDelay: '180ms' }}
          >
            O app que une{' '}
            <span className="bg-linear-to-r from-[#2EC4B6] via-[#3A86FF] to-[#2EC4B6] bg-clip-text text-transparent animate-shimmer-text">
              corpo, mente
            </span>
            <br />
            e consistência.
          </h1>

          {/* Subtitle */}
          <p
            className="animate-hero-entry text-lg sm:text-xl text-white/40 font-medium leading-relaxed max-w-2xl mx-auto mb-10"
            style={{ animationDelay: '280ms' }}
          >
            Treinos, nutrição, saúde mental, sono, hidratação e gamificação —
            tudo em uma única experiência fluida. Sem fragmentação. Sem desculpas.
          </p>

          {/* CTA buttons */}
          <div
            className="animate-hero-entry flex flex-col sm:flex-row items-center justify-center gap-4 mb-5"
            style={{ animationDelay: '360ms' }}
          >
            <a
              href={APK_URL}
              download
              className="group relative flex items-center gap-3 px-10 py-4 rounded-2xl text-white font-black text-base overflow-hidden animate-pulse-glow"
            >
              <div className="absolute inset-0 bg-linear-to-r from-[#2EC4B6] to-[#3A86FF] transition-opacity group-hover:opacity-85" />
              <div className="absolute inset-0 bg-linear-to-r from-[#2EC4B6] to-[#3A86FF] blur-md opacity-40" />
              <span className="relative z-10 flex items-center gap-2.5">
                <Download size={20} />
                Baixar FlexoraMind
                <ArrowRight size={16} className="opacity-70 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </a>
            <a
              href="#recursos"
              className="flex items-center gap-2 px-6 py-4 bg-white/5 hover:bg-white/8 border border-white/10 hover:border-white/20 text-white/60 hover:text-white font-bold text-sm rounded-2xl transition-all"
            >
              Explorar recursos <ChevronDown size={15} className="opacity-60" />
            </a>
          </div>

          <p
            className="animate-hero-entry text-[11px] text-white/25 mt-[-4px]"
            style={{ animationDelay: '420ms' }}
          >
            * Disponível apenas para dispositivos Android
          </p>

          {/* Stats */}
          <div
            className="animate-hero-entry mt-14 flex flex-wrap items-center justify-center gap-8 sm:gap-16"
            style={{ animationDelay: '500ms' }}
          >
            {[
              { value: '12', label: 'Funcionalidades' },
              { value: '24', label: 'Tarefas diárias' },
              { value: '6',  label: 'Níveis de evolução' },
            ].map((s) => (
              <div key={s.label} className="text-center">
                <div className="text-3xl font-black bg-linear-to-r from-[#2EC4B6] to-[#3A86FF] bg-clip-text text-transparent">{s.value}</div>
                <div className="text-[11px] text-white/30 font-medium mt-1 uppercase tracking-wider">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scroll indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-1 text-white/20 animate-float-delay">
          <ChevronDown size={20} />
        </div>
      </section>


      {/* ── Marquee ticker ────────────────────────────────────────────────────── */}
      <div className="py-5 border-y border-white/5 overflow-hidden relative">
        <div className="absolute inset-y-0 left-0 w-20 bg-linear-to-r from-[#060a10] to-transparent z-10 pointer-events-none" />
        <div className="absolute inset-y-0 right-0 w-20 bg-linear-to-l from-[#060a10] to-transparent z-10 pointer-events-none" />
        <div className="flex animate-ticker">
          {[...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => {
            const Icon = item.icon;
            return (
              <span key={i} className="shrink-0 flex items-center gap-2 px-5 text-sm font-bold text-white/40 whitespace-nowrap">
                <Icon size={14} className="shrink-0 text-white/30" />
                {item.label}
                <span className="ml-8 text-white/10">·</span>
              </span>
            );
          })}
        </div>
      </div>

      {/* Problem → Solution */}
      <section className="py-20 px-5">
        <div className="max-w-4xl mx-auto text-center">
          <p className="scroll-reveal text-xs font-black uppercase tracking-[0.25em] text-teal-400 mb-4">O Problema</p>
          <h2 className="scroll-reveal text-3xl sm:text-4xl font-black text-white leading-tight mb-5">
            Você usa vários apps diferentes<br />
            <span className="text-white/30">para cuidar de você mesmo.</span>
          </h2>
          <p className="text-base text-white/40 leading-relaxed max-w-2xl mx-auto mb-12">
            Um app de treino, outro de dieta, um de meditação, um de sono, outro de hidratação — nenhum conversa com o outro.
            O FlexoraMind integra tudo isso em uma única jornada coerente que cresce com você.
          </p>
          <div className="scroll-reveal grid grid-cols-2 sm:grid-cols-3 gap-4">
            {[
              { before: 'Apps separados', after: '1 app integrado', icon: Sparkles },
              { before: 'Dados fragmentados', after: 'Visão completa', icon: BarChart3 },
              { before: 'Motivação que some', after: 'XP que acumula', icon: Trophy },
              { before: 'Rotina genérica', after: 'Hábitos personalizados', icon: Target },
              { before: 'Sem histórico', after: 'Progresso visível', icon: TrendingUp },
              { before: 'Corpo ou mente', after: 'Corpo e mente', icon: Heart },
            ].map((item) => (
              <div key={item.before} className="p-5 rounded-2xl bg-white/3 border border-white/6 text-left hover:border-white/12 transition-all">
                <item.icon size={16} className="text-teal-400 mb-3" />
                <p className="text-[11px] text-white/30 line-through mb-1 font-medium">{item.before}</p>
                <p className="text-sm font-bold text-white">{item.after}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Feature deep-dive */}
      <section id="recursos" className="py-24 px-5">
        <div className="max-w-6xl mx-auto">
          <div className="scroll-reveal text-center mb-14">
            <p className="text-xs font-black uppercase tracking-[0.25em] text-blue-400 mb-3">Recursos</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              12 módulos. Uma experiência.
            </h2>
            <p className="text-sm text-white/35 mt-3 max-w-lg mx-auto">
              Cada módulo foi desenhado para funcionar de forma independente e em conjunto com os demais.
            </p>
          </div>

          {/* Tab nav */}
          <div className="scroll-reveal flex flex-wrap gap-2 justify-center mb-10">
            {MODULES.map((m, i) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  onClick={() => setActiveModule(i)}
                  className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all ${
                    i === activeModule
                      ? `${m.bg} ${m.color} border ${m.border}`
                      : 'bg-white/4 text-white/35 hover:bg-white/7 hover:text-white/60 border border-white/5'
                  }`}
                >
                  <Icon size={13} />
                  {m.title}
                </button>
              );
            })}
          </div>

          {/* Feature panel */}
          <div className={`relative overflow-hidden rounded-3xl border ${mod.border} bg-linear-to-br from-white/3 to-transparent p-8 sm:p-10`}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
              <div>
                <div className={`inline-flex items-center gap-2 px-3 py-1.5 ${mod.bg} border ${mod.border} rounded-full text-[10px] font-black uppercase tracking-widest ${mod.color} mb-5`}>
                  <mod.icon size={11} />
                  {mod.title}
                </div>
                <h3 className="text-2xl sm:text-3xl font-black text-white mb-3 leading-tight">{mod.headline}</h3>
                <p className="text-sm text-white/45 leading-relaxed mb-6">{mod.description}</p>
                <div className="flex flex-wrap gap-2">
                  {mod.pills.map((p) => (
                    <span key={p} className={`px-3 py-1.5 ${mod.bg} ${mod.color} text-[11px] font-bold rounded-xl border ${mod.border}`}>
                      {p}
                    </span>
                  ))}
                </div>
              </div>
              <div className={`${mod.bg} border ${mod.border} rounded-2xl p-6 space-y-3`}>
                {mod.pills.map((p, pi) => (
                  <div key={pi} className="flex items-center gap-3 p-3 bg-white/4 rounded-xl border border-white/5">
                    <div className={`w-7 h-7 rounded-lg ${mod.bg} flex items-center justify-center ${mod.color} shrink-0`}>
                      <CheckCircle2 size={13} />
                    </div>
                    <span className="text-sm text-white/70 font-medium">{p}</span>
                    <div className={`ml-auto text-[9px] font-black uppercase tracking-wider ${mod.color} opacity-60`}>Ativo</div>
                  </div>
                ))}
                <div className={`mt-2 pt-3 border-t border-white/5 flex items-center justify-between`}>
                  <span className="text-[11px] text-white/30 font-medium">{mod.title} · <span className="text-white/50">Flexora</span><span className="bg-linear-to-r from-[#2EC4B6] to-[#3A86FF] bg-clip-text text-transparent">Mind</span></span>
                  <span className={`text-[11px] font-black ${mod.color}`}>+XP</span>
                </div>
              </div>
            </div>
          </div>

          {/* Module quick grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 mt-8">
            {MODULES.filter((_, i) => i !== activeModule).map((m) => {
              const Icon = m.icon;
              return (
                <button
                  key={m.id}
                  onClick={() => setActiveModule(MODULES.indexOf(m))}
                  className="p-4 rounded-2xl bg-white/3 border border-white/6 hover:border-white/12 hover:bg-white/5 transition-all text-left"
                >
                  <div className={`w-8 h-8 rounded-xl ${m.bg} flex items-center justify-center ${m.color} mb-3`}>
                    <Icon size={15} />
                  </div>
                  <p className="text-sm font-bold text-white/80 mb-0.5">{m.title}</p>
                  <p className="text-[11px] text-white/30 truncate">{m.headline}</p>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* Checklist pillars */}
      <section id="rotina" className="py-20 px-5 bg-linear-to-b from-transparent via-white/[0.018] to-transparent">
        <div className="max-w-5xl mx-auto">
          <div className="scroll-reveal text-center mb-12">
            <p className="text-xs font-black uppercase tracking-[0.25em] text-teal-400 mb-3">Rotina Diária</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white">
              24 tarefas. 5 pilares.<br />
              <span className="text-white/30">1 dia completo.</span>
            </h2>
            <p className="text-sm text-white/35 mt-3 max-w-lg mx-auto">
              O checklist diário do FlexoraMind cobre cada dimensão do bem-estar humano. Não há como negligenciar uma área sem saber.
            </p>
          </div>
          <div className="scroll-reveal grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {CHECKLIST_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div key={pillar.label} className="p-5 rounded-2xl bg-white/3 border border-white/6 hover:border-white/12 transition-all">
                  <div className={`w-9 h-9 rounded-xl ${pillar.bg} flex items-center justify-center ${pillar.color} mb-4`}>
                    <Icon size={17} />
                  </div>
                  <p className="text-sm font-black text-white mb-3">{pillar.label}</p>
                  <ul className="space-y-2">
                    {pillar.tasks.map((t) => (
                      <li key={t} className="flex items-start gap-2 text-[11px] text-white/40 leading-snug">
                        <CheckCircle2 size={11} className={`${pillar.color} shrink-0 mt-0.5`} />
                        {t}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Themes showcase ───────────────────────────────────────────────────── */}
      <section className="py-24 overflow-hidden">

        {/* Header */}
        <div className="text-center mb-14 px-5 scroll-reveal">
          <p className="text-xs font-black uppercase tracking-[0.25em] text-pink-400 mb-3">Customização</p>
          <h2 className="text-3xl sm:text-4xl font-black text-white">
            28 temas. <span className="bg-linear-to-r from-pink-400 to-violet-400 bg-clip-text text-transparent">Seu estilo.</span>
          </h2>
          <p className="text-sm text-white/35 mt-3 max-w-lg mx-auto leading-relaxed">
            Do vibrante ao minimalista, do claro ao escuro. Cada tema transforma completamente
            a aparência do app — cores, cards, ícones e fundo.
          </p>
        </div>

        {/* Live preview + feature pills */}
        <div className="scroll-reveal max-w-5xl mx-auto px-5 mb-14">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">

            {/* Left - feature pills */}
            <div className="space-y-3">
              {[
                { icon: Palette,  title: '28 temas únicos', desc: 'Curadoria de paletas que se aplicam a toda a interface do app.' },
                { icon: Moon,     title: 'Modo claro e escuro', desc: 'Alterne entre light e dark com um único toque.' },
                { icon: Edit3,    title: 'Perfil personalizado', desc: 'Foto, nome e metas configuradas para a sua jornada.' },
                { icon: Award,    title: 'Badges desbloqueáveis', desc: 'Troféus exclusivos que aparecem no seu perfil conforme você evolui.' },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="flex items-start gap-4 p-4 rounded-2xl bg-white/3 border border-white/7 hover:border-white/12 hover:bg-white/5 transition-all">
                    <div className="w-9 h-9 rounded-xl bg-pink-500/10 border border-pink-500/15 flex items-center justify-center text-pink-400 shrink-0">
                      <Icon size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-bold text-white mb-0.5">{item.title}</p>
                      <p className="text-[11px] text-white/40 leading-snug">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Right - mock phone preview with live theme */}
            <div className="flex justify-center md:justify-end">
              <div className="relative w-[210px]">
                {/* Ambient glow */}
                <div className="absolute inset-0 blur-[64px] opacity-20 rounded-full transition-all duration-700"
                  style={{ background: `linear-gradient(135deg, ${THEMES[activeTheme].from}, ${THEMES[activeTheme].to})` }}
                />
                {/* Phone shell */}
                <div className="relative bg-[#090e1a] border border-white/10 rounded-[32px] overflow-hidden shadow-2xl">

                  {/* Status bar */}
                  <div className="flex items-center justify-between px-4 pt-3 pb-1">
                    <span className="text-[7px] text-white/35 font-bold">9:41</span>
                    <div className="flex gap-1 items-center">
                      <div className="flex gap-[2px]">
                        {[3,4,5].map(h => <div key={h} className="w-[2px] rounded-[1px] bg-white/30" style={{ height: `${h}px` }} />)}
                      </div>
                      <div className="w-4 h-1.5 rounded-full bg-white/15 overflow-hidden border border-white/20">
                        <div className="h-full w-3/4 rounded-full bg-white/50" />
                      </div>
                    </div>
                  </div>

                  {/* Topbar */}
                  <div className="flex items-center justify-between px-3 py-1.5 border-b border-white/[0.06]">
                    <div className="flex items-center gap-1.5">
                      <div className="relative w-[26px] h-[26px] rounded-[8px] flex items-center justify-center overflow-hidden transition-all duration-700"
                        style={{ background: `linear-gradient(135deg, ${THEMES[activeTheme].from}28, ${THEMES[activeTheme].to}22)` }}
                      >
                        <img src={logoSvg} alt="" className="w-[18px] h-[18px] object-contain" />
                        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 text-[3.5px] font-black uppercase tracking-widest px-0.5 rounded-t-[2px] transition-all duration-700" style={{ color: THEMES[activeTheme].from, background: 'rgba(0,0,0,0.65)' }}>BETA</span>
                      </div>
                      <span className="text-[9px] font-black tracking-tighter">
                        <span className="text-white/70">Flexora</span><span className="transition-all duration-700" style={{ color: THEMES[activeTheme].from }}>Mind</span>
                      </span>
                    </div>
                    <div className="w-[22px] h-[22px] rounded-full bg-white/8 border border-white/12 flex items-center justify-center">
                      <span className="text-[8px] font-black text-white/50">P</span>
                    </div>
                  </div>

                  {/* Content */}
                  <div className="px-2.5 pt-2 pb-2 space-y-1.5">

                    {/* Greeting + XP bar */}
                    <div className="rounded-2xl p-2.5 transition-all duration-700" style={{ background: `linear-gradient(135deg, ${THEMES[activeTheme].from}1a, ${THEMES[activeTheme].to}14)`, border: `1px solid ${THEMES[activeTheme].from}28` }}>
                      <div className="text-[7.5px] text-white/45 font-medium">Bom dia, Pedro 👋</div>
                      <div className="text-[11px] font-black text-white mt-0.5 leading-tight">
                        Dia 21 · <span className="transition-all duration-700" style={{ color: THEMES[activeTheme].from }}>Dedicado</span>
                      </div>
                      <div className="mt-1.5 space-y-0.5">
                        <div className="flex justify-between text-[6.5px] font-bold text-white/35">
                          <span>840 XP</span>
                          <span className="transition-all duration-700" style={{ color: THEMES[activeTheme].from }}>Próx: Mestre</span>
                        </div>
                        <div className="h-[5px] bg-white/8 rounded-full overflow-hidden p-[1px]">
                          <div className="h-full rounded-full transition-all duration-700" style={{ width: '62%', background: `linear-gradient(90deg, ${THEMES[activeTheme].from}, ${THEMES[activeTheme].to})` }} />
                        </div>
                      </div>
                    </div>

                    {/* Quick Log */}
                    <div className="rounded-xl p-2 bg-white/[0.04] border border-white/[0.07]">
                      <div className="text-[5.5px] font-black uppercase tracking-[2px] mb-1.5 flex items-center gap-1 transition-all duration-700" style={{ color: THEMES[activeTheme].from }}>
                        <Zap size={5} /> Registro Rápido
                      </div>
                      <div className="flex gap-1 mb-1">
                        <div className="flex items-center gap-1 px-1.5 py-1 rounded-lg bg-blue-500/12 border border-blue-500/20 text-[6.5px] font-bold text-blue-300 shrink-0">
                          <Droplets size={7} /><span>+250ml</span>
                        </div>
                        <div className="flex gap-0.5 flex-1">
                          {[Frown, Meh, Smile, SmilePlus].map((Icon, idx) => (
                            <div key={idx} className={`flex-1 flex items-center justify-center py-1 rounded-lg border transition-all duration-700 ${idx === 2 ? 'border-white/20' : 'border-white/[0.06] bg-white/[0.03]'}`}
                              style={idx === 2 ? { background: `${THEMES[activeTheme].from}18`, borderColor: `${THEMES[activeTheme].from}40` } : {}}
                            >
                              <Icon size={7} style={{ color: idx === 2 ? THEMES[activeTheme].from : 'rgba(255,255,255,0.2)' }} />
                            </div>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center justify-between px-1.5 py-1 rounded-lg bg-white/[0.03] border border-white/[0.06]">
                        <div className="flex items-center gap-1 text-[6.5px] text-white/35 font-bold">
                          <Scale size={6} /><span>Registrar peso</span>
                        </div>
                        <span className="text-[5.5px] text-white/20">Toque aqui</span>
                      </div>
                    </div>

                    {/* Seus Números */}
                    <div>
                      <div className="text-[5.5px] font-black uppercase tracking-[2px] mb-1 flex items-center gap-1 transition-all duration-700" style={{ color: THEMES[activeTheme].from }}>
                        <Trophy size={5} /> ✦ Seus Números
                      </div>
                      <div className="grid grid-cols-3 gap-1">
                        {/* XP Level card */}
                        <div className="col-span-2 rounded-xl p-2 bg-white/[0.04] border border-white/[0.07] relative overflow-hidden">
                          <div className="absolute top-0 left-0 right-0 h-[2px] rounded-t-xl transition-all duration-700" style={{ background: `linear-gradient(90deg, ${THEMES[activeTheme].from}, ${THEMES[activeTheme].to})` }} />
                          <div className="text-[5.5px] font-black uppercase tracking-[1.5px] mb-0.5 transition-all duration-700" style={{ color: THEMES[activeTheme].from }}>Nível Atual</div>
                          <div className="text-[8.5px] font-black text-white uppercase tracking-tight">Dedicado</div>
                          <div className="text-[10px] font-black text-white leading-none mt-0.5">840 <span className="text-[6.5px] text-white/35">XP</span></div>
                          <div className="mt-1 h-[4px] bg-white/8 rounded-full overflow-hidden">
                            <div className="h-full rounded-full transition-all duration-700" style={{ width: '62%', background: `linear-gradient(90deg, ${THEMES[activeTheme].from}88, ${THEMES[activeTheme].to})` }} />
                          </div>
                        </div>
                        {/* Streak */}
                        <div className="rounded-xl p-1.5 bg-white/[0.04] border border-white/[0.07] flex flex-col items-center justify-center relative overflow-hidden">
                          <div className="absolute top-0 left-0 right-0 h-[2px] rounded-t-xl transition-all duration-700" style={{ background: `linear-gradient(90deg, ${THEMES[activeTheme].from}, ${THEMES[activeTheme].to})` }} />
                          <div className="text-[5px] font-black uppercase tracking-[1px] transition-all duration-700" style={{ color: THEMES[activeTheme].from }}>Streak</div>
                          <Flame size={10} className="text-orange-400 mt-0.5" />
                          <div className="text-[9px] font-black text-white">7</div>
                          <div className="text-[5px] text-white/25 font-bold uppercase">dias</div>
                        </div>
                      </div>
                    </div>

                  </div>

                  {/* Bottom Nav dock */}
                  <div className="mx-2 mb-2 rounded-[18px] px-1 py-1.5 border border-white/8" style={{ background: 'rgba(9,14,26,0.95)' }}>
                    <div className="flex items-center justify-around">
                      {([
                        { icon: Home,      label: 'Início',  active: true },
                        { icon: HeartPulse,label: 'Saúde',   active: false },
                        { icon: Dumbbell,  label: 'Treinos', active: false },
                        { icon: Menu,      label: 'Mais',    active: false },
                      ] as const).map(({ icon: Icon, label, active }) => (
                        <div key={label} className="flex flex-col items-center gap-[2px] relative px-1 py-0.5">
                          {active && (
                            <div className="absolute -top-0.5 left-1/2 -translate-x-1/2 h-[3px] w-4 rounded-full transition-all duration-700" style={{ background: THEMES[activeTheme].from }} />
                          )}
                          <div className="flex items-center justify-center w-[26px] h-[26px] rounded-[10px] transition-all duration-700"
                            style={active ? { background: `${THEMES[activeTheme].from}18` } : {}}
                          >
                            <Icon size={12} style={{ color: active ? THEMES[activeTheme].from : 'rgba(255,255,255,0.3)' }} />
                          </div>
                          <span className="text-[6px] font-bold transition-all duration-700" style={{ color: active ? THEMES[activeTheme].from : 'rgba(255,255,255,0.3)' }}>{label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
                {/* Theme name badge */}
                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-[10px] font-black text-white whitespace-nowrap shadow-lg transition-all duration-700"
                  style={{ background: `linear-gradient(135deg, ${THEMES[activeTheme].from}, ${THEMES[activeTheme].to})` }}
                >
                  {THEMES[activeTheme].name}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="scroll-reveal max-w-3xl mx-auto px-5 mb-14">
          <div className="grid grid-cols-3 gap-4">
            {[
              { value: '28', label: 'Temas disponíveis' },
              { value: '2',  label: 'Modos (claro/escuro)' },
              { value: '∞',  label: 'Combinações visuais' },
            ].map((s) => (
              <div key={s.label} className="text-center p-4 rounded-2xl bg-white/3 border border-white/7">
                <div className="text-2xl font-black bg-linear-to-r from-pink-400 to-violet-400 bg-clip-text text-transparent">{s.value}</div>
                <div className="text-[10px] text-white/35 font-medium mt-1 uppercase tracking-wider">{s.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Scrolling rows */}
        <div className="relative space-y-4">
          <div className="absolute inset-y-0 left-0 w-28 bg-linear-to-r from-[#060a10] to-transparent z-10 pointer-events-none" />
          <div className="absolute inset-y-0 right-0 w-28 bg-linear-to-l from-[#060a10] to-transparent z-10 pointer-events-none" />

          {/* Row 1 - left */}
          <div className="flex animate-ticker" style={{ animationDuration: '52s' }}>
            {[...THEMES.slice(0, 14), ...THEMES.slice(0, 14)].map((theme, i) => (
              <button
                key={i}
                onClick={() => setActiveTheme(THEMES.findIndex((t) => t.name === theme.name))}
                className="flex flex-col items-center gap-2 shrink-0 px-3 group"
              >
                <div
                  className="relative w-20 h-20 rounded-2xl shadow-xl transition-all duration-300 group-hover:scale-105 group-hover:shadow-2xl"
                  style={{ background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }}
                >
                  <div className="absolute inset-2 rounded-xl bg-black/20 flex flex-col gap-1 p-1.5 overflow-hidden">
                    <div className="flex gap-1">
                      <div className="flex-1 h-1.5 rounded-full bg-white/40" />
                      <div className="w-3 h-1.5 rounded-full bg-white/20" />
                    </div>
                    <div className="grid grid-cols-2 gap-0.5 flex-1">
                      <div className="rounded bg-white/20" />
                      <div className="rounded bg-white/20" />
                      <div className="rounded bg-white/15" />
                      <div className="rounded bg-white/15" />
                    </div>
                  </div>
                  {theme.tag && (
                    <div className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 bg-white text-[7px] font-black text-black rounded-full shadow">
                      {theme.tag}
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-white/40 font-semibold tracking-wide group-hover:text-white/70 transition-colors">{theme.name}</span>
              </button>
            ))}
          </div>

          {/* Row 2 - right */}
          <div className="flex animate-ticker-reverse" style={{ animationDuration: '52s' }}>
            {[...THEMES.slice(14), ...THEMES.slice(14)].map((theme, i) => (
              <button
                key={i}
                onClick={() => setActiveTheme(THEMES.findIndex((t) => t.name === theme.name))}
                className="flex flex-col items-center gap-2 shrink-0 px-3 group"
              >
                <div
                  className="relative w-20 h-20 rounded-2xl shadow-xl transition-all duration-300 group-hover:scale-105 group-hover:shadow-2xl"
                  style={{ background: `linear-gradient(135deg, ${theme.from}, ${theme.to})` }}
                >
                  <div className="absolute inset-2 rounded-xl bg-black/20 flex flex-col gap-1 p-1.5 overflow-hidden">
                    <div className="flex gap-1">
                      <div className="flex-1 h-1.5 rounded-full bg-white/40" />
                      <div className="w-3 h-1.5 rounded-full bg-white/20" />
                    </div>
                    <div className="grid grid-cols-2 gap-0.5 flex-1">
                      <div className="rounded bg-white/20" />
                      <div className="rounded bg-white/20" />
                      <div className="rounded bg-white/15" />
                      <div className="rounded bg-white/15" />
                    </div>
                  </div>
                  {theme.tag && (
                    <div className="absolute -top-1.5 -right-1.5 px-1.5 py-0.5 bg-white text-[7px] font-black text-black rounded-full shadow">
                      {theme.tag}
                    </div>
                  )}
                </div>
                <span className="text-[10px] text-white/40 font-semibold tracking-wide group-hover:text-white/70 transition-colors">{theme.name}</span>
              </button>
            ))}
          </div>
        </div>

        <p className="text-center text-[11px] text-white/25 mt-8 px-5">
          Toque em qualquer tema para visualizar no preview acima
        </p>
      </section>

      {/* XP / Gamification */}
      <section id="gamificacao" className="py-20 px-5">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center">
            <div className="scroll-reveal-left">
              <p className="text-xs font-black uppercase tracking-[0.25em] text-yellow-400 mb-4">Gamificação</p>
              <h2 className="text-3xl sm:text-4xl font-black text-white leading-tight mb-5">
                Cada hábito<br />
                <span className="text-yellow-400">vira conquista.</span>
              </h2>
              <p className="text-sm text-white/40 leading-relaxed mb-7">
                O FlexoraMind transforma consistência em progresso tangível. Ganhe XP a cada check-in, treino concluído, entrada no diário e passos batidos. Evolua de nível e desbloqueie missões exclusivas.
              </p>
              <div ref={levelsRef} className="space-y-3">
                {LEVELS.map((level, i) => (
                  <div key={level.name} className="space-y-1">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-7 h-7 rounded-lg flex items-center justify-center text-xs font-black text-white/80"
                        style={{ background: `${level.color}22`, border: `1px solid ${level.color}44` }}
                      >
                        {level.num}
                      </div>
                      <div className="text-sm font-bold flex-1" style={{ color: level.color }}>{level.name}</div>
                      <span className="text-[11px] text-white/25 font-mono">{level.xp}</span>
                    </div>
                    <div className="ml-10 h-1.5 bg-white/6 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-1200 ease-out"
                        style={{
                          width: levelsVisible ? `${level.pct}%` : '0%',
                          background: `linear-gradient(90deg, ${level.color}88, ${level.color})`,
                          transitionDelay: `${i * 120}ms`,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="scroll-reveal-right space-y-4">
              <div className="p-5 rounded-2xl bg-yellow-500/8 border border-yellow-500/15 hover:border-yellow-500/30 transition-colors">
                <div className="flex items-center gap-3 mb-4">
                  <Trophy size={20} className="text-yellow-400" />
                  <span className="text-sm font-black text-white">Missões Semanais</span>
                </div>
                {[
                  { title: '5 Dias Completos', xp: '+200 XP', done: true },
                  { title: 'Registro de 7 Dias', xp: '+150 XP', done: true },
                  { title: '3 Entradas no Diário', xp: '+100 XP', done: false },
                  { title: 'Hidratação Consistente', xp: '+120 XP', done: false },
                  { title: 'Meta de 5.000 Passos', xp: '+100 XP', done: false },
                ].map((m) => (
                  <div key={m.title} className="flex items-center gap-3 py-2.5 border-b border-white/5 last:border-0">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center ${m.done ? 'bg-yellow-400' : 'bg-white/5 border border-white/10'}`}>
                      {m.done && <CheckCircle2 size={12} className="text-black" />}
                    </div>
                    <span className={`text-xs flex-1 ${m.done ? 'text-white/50 line-through' : 'text-white/80 font-medium'}`}>{m.title}</span>
                    <span className="text-[10px] font-black text-yellow-400">{m.xp}</span>
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { label: 'Streak', val: '7 dias 🔥', hexColor: '#fb923c' },
                  { label: 'XP total', val: '840 ✨', hexColor: '#fbbf24' },
                  { label: 'Nível', val: 'Aprendiz', hexColor: '#60a5fa' },
                ].map((s) => (
                  <div key={s.label} className="p-3 rounded-xl bg-white/4 border border-white/6 text-center hover:bg-white/6 transition-colors">
                    <div className="text-base font-black" style={{ color: s.hexColor }}>{s.val}</div>
                    <div className="text-[10px] text-white/30 mt-0.5">{s.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="como-funciona" className="py-16 px-5 bg-linear-to-b from-transparent via-white/[0.018] to-transparent">
        <div className="max-w-3xl mx-auto">
          <p className="scroll-reveal text-xs font-black uppercase tracking-[0.25em] text-blue-400 mb-8 text-center">Como Funciona</p>
          <div className="scroll-reveal flex flex-col sm:flex-row items-center justify-center gap-4">
            {[
              { step: '1', label: 'Baixe o APK' },
              { step: '2', label: 'Crie seu perfil' },
              { step: '3', label: 'Comece hoje' },
            ].map((s, i, arr) => (
              <React.Fragment key={s.step}>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-blue-500/15 border border-blue-500/25 flex items-center justify-center text-xs font-black text-blue-400 shrink-0">{s.step}</div>
                  <span className="text-sm font-bold text-white/70">{s.label}</span>
                </div>
                {i < arr.length - 1 && <ChevronRight size={14} className="text-white/20 hidden sm:block" />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section id="depoimentos" className="py-16 px-5">
        <div className="max-w-4xl mx-auto">
          <p className="scroll-reveal text-xs font-black uppercase tracking-[0.25em] text-emerald-400 mb-8 text-center">Depoimentos</p>
          <div className="scroll-reveal grid grid-cols-1 sm:grid-cols-3 gap-4">
            {SOCIAL_PROOF.map((t) => (
              <div key={t.name} className="p-5 rounded-2xl bg-white/3 border border-white/6">
                <p className="text-sm text-white/55 leading-relaxed mb-4 italic">"{t.text}"</p>
                <p className="text-xs font-bold text-white/50">{t.name}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Beta CTA */}
      <section id="beta" className="py-24 px-5">
        <div className="max-w-2xl mx-auto text-center">
          <div className="relative overflow-hidden rounded-[2.5rem] p-10 sm:p-14">
            <div className="absolute inset-0 bg-linear-to-br from-blue-700 via-blue-800 to-[#0a1628]" />
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,rgba(100,200,255,0.12),transparent_60%)]" />
            <div
              className="absolute inset-0 opacity-[0.04]"
              style={{ backgroundImage: 'radial-gradient(circle, rgba(255,255,255,0.5) 1px, transparent 1px)', backgroundSize: '28px 28px' }}
            />
            <div className="relative">
              <img src={logoSvg} alt="FlexoraMind" className="w-12 h-12 mx-auto mb-5 drop-shadow-2xl" />
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/10 rounded-full text-[10px] font-black uppercase tracking-widest text-white/70 mb-5">
                <Star size={10} className="fill-white/50 text-white/50" />
                Acesso Beta Gratuito · {CURRENT_VERSION}
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-white mb-4 leading-tight">
                Faça parte do FlexoraMind.
              </h2>
              <p className="text-sm text-white/50 leading-relaxed mb-8 max-w-md mx-auto">
                O FlexoraMind está em desenvolvimento ativo e é completamente gratuito para beta-testers.
                Baixe agora e tenha acesso a todos os 12 módulos sem custo nenhum.
              </p>
              <a
                href={APK_URL}
                download
                className="inline-flex items-center gap-2.5 px-9 py-4 bg-white text-blue-800 font-black text-sm rounded-2xl shadow-2xl hover:bg-blue-50 transition-all hover:-translate-y-0.5 mb-6"
              >
                <Download size={17} />
                Baixar
              </a>
              <div className="flex items-center justify-center gap-5 text-xs text-white/30 font-medium">
                <span className="flex items-center gap-1"><Shield size={11} /> Android 8+</span>
                <span>·</span>
                <span className="flex items-center gap-1"><CheckCircle2 size={11} /> 100% Gratuito</span>
                <span>·</span>
                <span className="flex items-center gap-1"><Zap size={11} /> Atualização automática</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-10 px-5">
        <div className="max-w-6xl mx-auto">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6 mb-8">
            <div className="flex items-center gap-2.5">
              <img src={logoSvg} alt="FlexoraMind" className="w-7 h-7" />
              <span className="text-sm font-black"><span className="text-white/60">Flexora</span><span className="bg-linear-to-r from-[#2EC4B6] to-[#3A86FF] bg-clip-text text-transparent">Mind</span></span>
            </div>
            <div className="flex flex-wrap justify-center gap-6">
              {[['#recursos', 'Recursos'], ['#rotina', 'Rotina Diária'], ['#gamificacao', 'Gamificação'], ['#como-funciona', 'Como Funciona'], ['#beta', 'Beta']].map(([href, label]) => (
                <a key={label} href={href} className="text-xs text-white/25 hover:text-white/60 transition-colors font-medium">{label}</a>
              ))}
            </div>
          </div>
          <div className="border-t border-white/5 pt-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <p className="text-xs text-white/20 font-medium">
              © 2026 FlexoraMind · Ecossistema de performance humana · v{CURRENT_VERSION}
            </p>
            <p className="text-xs text-white/15 font-medium">Disponível para Android</p>
          </div>
        </div>
      </footer>

      {/* Spacer so footer content isn't hidden behind sticky bar on mobile */}
      <div className="landing-mobile-spacer md:hidden" />

      {/* Sticky Mobile CTA */}
      <div className="fixed bottom-0 inset-x-0 z-40 md:hidden bg-[#07101e]/95 backdrop-blur-xl border-t border-white/10 px-4 py-3 flex items-center gap-3 safe-bottom">
        <a
          href={APK_URL}
          download
          className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl bg-linear-to-r from-blue-600 to-blue-500 text-white text-sm font-black shadow-lg shadow-blue-600/30 active:scale-[0.97] transition-all"
        >
          <Download size={16} />
          Baixar APK Grátis
        </a>
        <a
          href="#modules"
          className="flex items-center justify-center w-12 h-12 rounded-2xl bg-white/8 border border-white/10 text-white/70 shrink-0 active:scale-[0.97] transition-all"
          aria-label="Ver módulos"
        >
          <ChevronDown size={18} />
        </a>
      </div>
    </div>
  );
}


