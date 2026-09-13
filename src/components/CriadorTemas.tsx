import React, { useState, useCallback, useMemo, useEffect, startTransition } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'motion/react';
import { X, Wand2, Loader2, Sun, Moon, Palette, ChevronRight, Sparkles, CheckCircle2, AlertTriangle, Eye } from 'lucide-react';
import { cn, glassCardClass } from '../lib/utils';
import { panelTransition, softSpring } from '../lib/motion';
import { useAppContext } from '../context/AppContext';
import type { CustomTheme } from '../context/AppContext';
import { useBilling } from '../billing/BillingContext';
import { uploadThemeBackground, deleteThemeBackground } from '../services/themeStorage';
import { triggerHaptic } from '../utils/haptic';
import { evaluateContrast, HARMONIC_PRESETS, type HarmonicPreset } from '../utils/themeContrast';

type Mode = 'create' | 'edit';
type Tab  = 'light' | 'dark';
type FormState = Omit<CustomTheme, 'id' | 'createdAt'>;

function genId() {
  return `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

const BLANK: FormState = {
  name: '',
  primaryLight: '#2563EB', secondaryLight: '#0F766E', accentLight: '#F59E0B',
  bgLight:      '#F5F7FB', cardLight:      '#FFFFFF', textLight:   '#142033',
  primaryDark:  '#7DB3FF', secondaryDark:  '#57C7BC', accentDark:  '#F4C56E',
  bgDark:       '#0E1522', cardDark:       '#131C2B', textDark:    '#EDF4FF',
};

const PALETTE = [
  '#000000','#1E293B','#334155','#475569','#94A3B8','#FFFFFF',
  '#1d4ed8','#2563EB','#3B82F6','#60A5FA','#93C5FD','#BFDBFE',
  '#0F766E','#0d9488','#14B8A6','#2DD4BF','#5eead4','#99F6E4',
  '#d97706','#F59E0B','#fbbf24','#E11D48','#f43f5e','#7C3AED',
  '#0E1522','#131C2B','#1e2d3d','#F5F7FB','#EDF4FF','#e2e8f0',
];

// ─── Color Picker Modal ──────────────────────────────────────────────────────
function ColorPicker({ label, value, onChange, onClose }: {
  label: string; value: string;
  onChange: (v: string) => void; onClose: () => void;
}) {
  const [hex, setHex] = useState(value);

  const commit = useCallback((v: string) => {
    setHex(v);
    if (/^#[0-9A-Fa-f]{6}$/.test(v)) onChange(v);
  }, [onChange]);

  return createPortal(
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.2 }}
      className="fixed inset-0 z-[400] flex items-center justify-center p-4 sm:p-6"
      style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(12px)' }}
      onClick={onClose}
    >
      <motion.div
        initial={{ y: 30, scale: 0.95, opacity: 0 }}
        animate={{ y: 0, scale: 1, opacity: 1 }}
        exit={{ y: 20, scale: 0.95, opacity: 0 }}
        transition={softSpring}
        className="w-full max-w-sm rounded-[32px] bg-white dark:bg-[#131C2B] p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              key={value}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={softSpring}
              className="h-10 w-10 rounded-2xl border border-black/10 dark:border-white/10 shadow-inner"
              style={{ backgroundColor: value }}
            />
            <div>
              <span className="block text-[15px] font-black text-dk dark:text-white leading-tight">{label}</span>
              <span className="block text-[11px] font-medium text-gr dark:text-white/50 mt-0.5">Escolha uma cor</span>
            </div>
          </div>
          <button
            type="button" onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-black/5 dark:bg-white/8 text-dk/50 dark:text-white/50 transition-all hover:bg-black/10 dark:hover:bg-white/15 active:scale-90"
          >
            <X size={16} />
          </button>
        </div>

        {/* Hex input */}
        <div className="mb-6 flex items-center gap-3 rounded-2xl border border-black/8 dark:border-white/10 bg-black/[0.02] dark:bg-white/[0.02] px-4 py-3">
          <span className="text-[11px] font-black text-gr dark:text-white/40 uppercase tracking-widest">HEX</span>
          <input
            type="text" value={hex} maxLength={7} placeholder="#000000"
            onChange={(e) => commit(e.target.value)}
            className="flex-1 bg-transparent text-[15px] font-mono text-dk dark:text-white outline-none"
          />
        </div>

        {/* Palette grid */}
        <div className="mb-8 grid grid-cols-6 gap-2 sm:gap-2.5">
          {PALETTE.map((color, i) => {
            const active = color.toLowerCase() === value.toLowerCase();
            return (
              <motion.button
                key={color}
                type="button"
                onClick={() => commit(color)}
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ ...panelTransition, delay: i * 0.012 }}
                whileTap={{ scale: 0.94 }}
                className={cn(
                  'aspect-square rounded-xl border-2 transition-[border-color,box-shadow,transform] duration-300 hover:scale-[1.04] hover:shadow-md',
                  active
                    ? 'border-gd ring-2 ring-gd ring-offset-2 ring-offset-white dark:ring-offset-[#131C2B] z-10'
                    : 'border-transparent shadow-sm',
                )}
                style={{ backgroundColor: color }}
              />
            );
          })}
        </div>

        {/* Confirm */}
        <button
          type="button" onClick={onClose}
          className="w-full rounded-[20px] py-4 text-[14px] font-black text-white transition-all active:scale-[0.98] shadow-[0_12px_24px_rgba(37,99,235,0.25)] hover:shadow-[0_16px_32px_rgba(37,99,235,0.35)]"
          style={{ background: 'linear-gradient(135deg,#2563EB,#1d4ed8)' }}
        >
          Confirmar Cor
        </button>
      </motion.div>
    </motion.div>,
    document.body,
  );
}

// ─── Color Row ─────────────────────────────────────────────────────────────
function ColorRow({ label, colorKey, value, onTap, index }: {
  label: string; colorKey: string; value: string;
  onTap: (key: string, label: string) => void;
  index: number;
}) {
  return (
    <motion.button
      type="button"
      onClick={() => onTap(colorKey, label)}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3, ease: [0.25, 0.1, 0.25, 1] }}
      whileTap={{ scale: 0.98, backgroundColor: 'rgba(0,0,0,0.03)' }}
      className="flex w-full items-center gap-4 rounded-[20px] border border-black/5 dark:border-white/5 bg-white/50 dark:bg-white/[0.02] px-4 py-3.5 transition-all hover:bg-white dark:hover:bg-white/[0.04] hover:shadow-[0_8px_16px_rgba(0,0,0,0.04)] dark:hover:shadow-[0_8px_16px_rgba(0,0,0,0.16)]"
    >
      <div
        className="h-10 w-10 shrink-0 rounded-[14px] border border-black/10 dark:border-white/10 shadow-sm"
        style={{ backgroundColor: value }}
      />
      <div className="flex-1 text-left">
        <p className="text-[14px] font-black text-dk dark:text-white leading-tight">{label}</p>
        <p className="mt-0.5 text-[11px] font-mono text-gr dark:text-white/50 uppercase tracking-wider">
          {value}
        </p>
      </div>
      <ChevronRight size={16} className="shrink-0 text-gr/50 dark:text-white/20" />
    </motion.button>
  );
}

// ─── Contrast Indicator Card (WCAG AA/AAA) ───────────────────────────────────
function ContrastIndicatorCard({
  contrast,
  textColor,
  cardColor,
  title,
}: {
  contrast: ReturnType<typeof evaluateContrast>;
  textColor: string;
  cardColor: string;
  title: string;
}) {
  return (
    <div className="rounded-[22px] border border-black/8 dark:border-white/10 p-4 bg-white/70 dark:bg-white/[0.03] shadow-xs space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Eye size={15} className="text-gd shrink-0" />
          <span className="text-[12px] font-black uppercase tracking-wider text-dk dark:text-white">
            Acessibilidade ({title})
          </span>
        </div>
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-black border uppercase tracking-wider',
            contrast.bgClass,
            contrast.colorClass
          )}
        >
          {contrast.isAccessible ? <CheckCircle2 size={11} /> : <AlertTriangle size={11} />}
          {contrast.badgeText}
        </span>
      </div>

      <div
        className="rounded-[16px] p-3 border transition-colors duration-200"
        style={{ backgroundColor: cardColor, borderColor: `${textColor}18` }}
      >
        <p
          className="text-xs font-black tracking-tight transition-colors duration-200"
          style={{ color: textColor }}
        >
          FlexoraMind: Texto & Leitura
        </p>
        <p
          className="text-[11px] mt-1 leading-relaxed opacity-80 transition-colors duration-200"
          style={{ color: textColor }}
        >
          {contrast.isAccessible
            ? '✓ Contraste aprovado para leitura confortável sem fadiga visual.'
            : '⚠️ Baixo contraste detectado. Considere escurecer ou clarear o texto.'}
        </p>
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function CriadorTemas({
  editingTheme, onClose,
}: {
  editingTheme?: CustomTheme | null;
  onClose: () => void;
}) {
  const { state, user, persistPublicState } = useAppContext();
  const { entitlements, openUpgrade } = useBilling();
  const [backgroundFile, setBackgroundFile] = useState<File | null>(null);
  const [themeId] = useState(() => editingTheme?.id ?? genId());
  const mode: Mode = editingTheme ? 'edit' : 'create';

  const [form, setForm] = useState<FormState>(() =>
    editingTheme
      ? {
          name:           editingTheme.name,
          bgImageUrl:     editingTheme.bgImageUrl || '',
          primaryLight:   editingTheme.primaryLight,   secondaryLight: editingTheme.secondaryLight,   accentLight:  editingTheme.accentLight,
          bgLight:        editingTheme.bgLight,         cardLight:      editingTheme.cardLight,         textLight:    editingTheme.textLight,
          primaryDark:    editingTheme.primaryDark,     secondaryDark:  editingTheme.secondaryDark,     accentDark:   editingTheme.accentDark,
          bgDark:         editingTheme.bgDark,           cardDark:       editingTheme.cardDark,           textDark:     editingTheme.textDark,
        }
      : { ...BLANK },
  );

  const set = useCallback((k: string, v: string) => {
    startTransition(() => setForm((p) => ({ ...p, [k]: v })));
  }, []);

  const [tab, setTab] = useState<Tab>('light');
  const [picker, setPicker] = useState<{ key: string; label: string } | null>(null);
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState('');

  const lightRows = useMemo(() => [
    { key: 'primaryLight',   label: 'Principal'  },
    { key: 'secondaryLight', label: 'Secundário' },
    { key: 'accentLight',    label: 'Destaque'   },
    { key: 'bgLight',        label: 'Fundo'      },
    { key: 'cardLight',      label: 'Card'       },
    { key: 'textLight',      label: 'Texto'      },
  ], []);

  const darkRows = useMemo(() => [
    { key: 'primaryDark',    label: 'Principal'  },
    { key: 'secondaryDark',  label: 'Secundário' },
    { key: 'accentDark',     label: 'Destaque'   },
    { key: 'bgDark',         label: 'Fundo'      },
    { key: 'cardDark',       label: 'Card'       },
    { key: 'textDark',       label: 'Texto'      },
  ], []);

  const applyPreset = useCallback((preset: HarmonicPreset) => {
    triggerHaptic('success');
    startTransition(() => {
      setForm((prev) => ({
        ...prev,
        name: prev.name.trim() ? prev.name : preset.name,
        primaryLight: preset.primaryLight,
        secondaryLight: preset.secondaryLight,
        accentLight: preset.accentLight,
        bgLight: preset.bgLight,
        cardLight: preset.cardLight,
        textLight: preset.textLight,
        primaryDark: preset.primaryDark,
        secondaryDark: preset.secondaryDark,
        accentDark: preset.accentDark,
        bgDark: preset.bgDark,
        cardDark: preset.cardDark,
        textDark: preset.textDark,
      }));
    });
  }, []);

  const lightContrast = useMemo(
    () => evaluateContrast(form.textLight || '#142033', form.bgLight || '#F5F7FB'),
    [form.textLight, form.bgLight]
  );

  const darkContrast = useMemo(
    () => evaluateContrast(form.textDark || '#EDF4FF', form.bgDark || '#0E1522'),
    [form.textDark, form.bgDark]
  );

  const handleSave = useCallback(async () => {
    if (!form.name.trim()) { setErr('Dê um nome ao seu tema para continuar.'); return; }
    setErr('');
    setSaving(true);
    try {
      if (!user) throw new Error('Faça login para salvar seu tema.');
      const existing = state.customization?.customThemes ?? [];
      if (!editingTheme && existing.length >= entitlements.maxCustomThemes) throw new Error('Limite de temas atingido.');
      if (backgroundFile && !entitlements.premiumThemes) throw new Error('Fundos personalizados precisam do plano PRO.');
      let bgImageUrl = form.bgImageUrl || '';
      if (backgroundFile) bgImageUrl = (await uploadThemeBackground(user.uid, themeId, backgroundFile)).url;
      const newTheme: CustomTheme = { id: themeId, createdAt: editingTheme?.createdAt ?? new Date().toISOString(), ...form, bgImageUrl, name: form.name.trim() };
      const updated = editingTheme ? existing.map(t => t.id === themeId ? newTheme : t) : [...existing, newTheme];
      await persistPublicState({ customization: { customThemes: updated } });
      if (!bgImageUrl && editingTheme?.bgImageUrl) await deleteThemeBackground(user.uid, themeId);
      onClose();
    } catch (error) {
      setErr(error instanceof Error ? error.message : 'Não foi possível salvar o tema.');
    } finally { setSaving(false); }
  }, [form, editingTheme, state.customization?.customThemes, persistPublicState, onClose, user, entitlements, backgroundFile, themeId]);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { if (picker) setPicker(null); else onClose(); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  }, [onClose, picker]);

  const p = tab === 'light'
    ? { a: form.primaryLight, b: form.secondaryLight, c: form.accentLight }
    : { a: form.primaryDark,  b: form.secondaryDark,  c: form.accentDark  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.98 }}
      transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-0 z-[60] flex flex-col md:p-6 lg:p-8 overflow-hidden bg-[#F4F6FB] dark:bg-[#0B1120] md:bg-black/30 md:dark:bg-black/60 md:backdrop-blur-xl"
    >
      <div className="flex flex-col h-full w-full md:max-w-5xl md:mx-auto md:bg-[#F4F6FB] md:dark:bg-[#0B1120] md:rounded-[40px] md:shadow-2xl md:overflow-hidden md:border md:border-white/10">
        
        {/* ── Header ─────────────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ ...panelTransition, delay: 0.08 }}
          className="relative flex shrink-0 items-center gap-4 bg-white/80 dark:bg-[#0F1929]/80 backdrop-blur-md px-6 py-5 border-b border-black/5 dark:border-white/[0.06] z-10"
        >
          <motion.div
            initial={{ scale: 0.5, rotate: -30, opacity: 0 }}
            animate={{ scale: 1, rotate: 0, opacity: 1 }}
            transition={{ ...softSpring, delay: 0.14 }}
            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-[18px] shadow-lg shadow-blue-500/20"
            style={{ background: 'linear-gradient(135deg,#2563EB,#0F766E)' }}
          >
            <Palette size={22} className="text-white" />
          </motion.div>

          <div className="flex-1 min-w-0">
            <p className="text-[10px] font-black uppercase tracking-[0.25em] text-gd leading-none mb-1.5">
              {mode === 'edit' ? 'Editando Tema' : 'Studio de Temas'}
            </p>
            <input
              type="text"
              value={form.name}
              maxLength={32}
              placeholder="Dê um nome ao seu tema…"
              onChange={(e) => { set('name', e.target.value); setErr(''); }}
              className="w-full truncate bg-transparent text-[22px] font-black leading-tight text-dk dark:text-white outline-none placeholder:text-gr/40 dark:placeholder:text-white/20 transition-colors focus:text-gd"
            />
          </div>

          <motion.button
            type="button" onClick={onClose}
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96, rotate: 45 }}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-black/5 dark:bg-white/5 text-dk/50 dark:text-white/50 hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
          >
            <X size={18} />
          </motion.button>
        </motion.div>

        {/* ── Animated accent bar ────────────────────────────────────────────── */}
        <motion.div
          className="shrink-0 h-[4px] w-full z-10"
          style={{ background: `linear-gradient(90deg, ${p.a}, ${p.b}, ${p.c})` }}
          animate={{ background: `linear-gradient(90deg, ${p.a}, ${p.b}, ${p.c})` }}
          transition={{ duration: 0.6, ease: 'easeInOut' }}
        />

        {/* ── Error ─────────────────────────────────────────────────────────── */}
        <AnimatePresence>
          {err && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="shrink-0 overflow-hidden bg-red-50 dark:bg-red-900/20"
            >
              <p className="px-6 py-3 text-[13px] font-bold text-red-600 dark:text-red-400 flex items-center gap-2">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/50">!</span>
                {err}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {/* ── Desktop Grid / Mobile Tabs ──────────────────────────────────────── */}
        <div className="flex-1 overflow-y-auto overflow-x-hidden p-4 sm:p-6 pb-32 md:pb-6 relative z-0">
          <div className="mb-6 rounded-2xl bg-white p-4 dark:bg-white/5">
            <label className="block text-sm font-bold" htmlFor="theme-background">Imagem de fundo (PRO)</label>
            {entitlements.premiumThemes ? <input id="theme-background" type="file" accept="image/jpeg,image/png,image/webp" disabled={saving} className="mt-2 block w-full text-sm" onChange={e => {
              const file = e.target.files?.[0];
              if (file && file.size > 3 * 1024 * 1024) { setErr('A imagem deve ter até 3 MB.'); e.target.value = ''; return; }
              setBackgroundFile(file || null);
              setErr('');
            }} /> : <button type="button" className="mt-2 text-sm text-gd" onClick={() => openUpgrade('custom_themes', 'theme-background')}>Conhecer o PRO</button>}
            {form.bgImageUrl && <img src={form.bgImageUrl} alt="Fundo atual do tema" className="mt-3 h-24 w-full rounded-xl object-cover" />}
            {(form.bgImageUrl || backgroundFile) && <button type="button" disabled={saving} className="mt-2 text-sm text-red-500" onClick={() => { setBackgroundFile(null); set('bgImageUrl', ''); }}>Remover imagem de fundo</button>}
          </div>
          
          {/* ── Paletas Harmônicas (Inspirar Paleta) ── */}
          <div className="mb-6 rounded-[24px] border border-black/6 dark:border-white/8 bg-white/80 dark:bg-white/[0.03] p-4 shadow-xs">
            <div className="flex items-center justify-between gap-2 mb-3">
              <div className="flex items-center gap-2">
                <Sparkles size={16} className="text-gd" />
                <span className="text-[13px] font-black text-dk dark:text-white">Paletas Harmônicas</span>
              </div>
              <span className="text-[10px] font-bold text-gr dark:text-white/40">1 toque para aplicar</span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
              {HARMONIC_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => applyPreset(preset)}
                  className="flex flex-col items-start gap-1.5 rounded-[18px] border border-black/6 dark:border-white/8 bg-black/[0.02] dark:bg-white/[0.02] p-2.5 text-left transition-all hover:border-gd/40 hover:bg-gd/[0.04] active:scale-95 select-none"
                >
                  <div className="flex items-center justify-between w-full">
                    <span className="text-base leading-none">{preset.emoji}</span>
                    <div className="flex items-center -space-x-1">
                      <span className="h-2.5 w-2.5 rounded-full ring-1 ring-white dark:ring-black" style={{ backgroundColor: preset.primaryLight }} />
                      <span className="h-2.5 w-2.5 rounded-full ring-1 ring-white dark:ring-black" style={{ backgroundColor: preset.secondaryLight }} />
                      <span className="h-2.5 w-2.5 rounded-full ring-1 ring-white dark:ring-black" style={{ backgroundColor: preset.accentLight }} />
                    </div>
                  </div>
                  <span className="text-[11px] font-black text-dk dark:text-white leading-tight truncate w-full">
                    {preset.name}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Mobile Tabs */}
          <div className="md:hidden flex justify-center mb-6">
            <div className="flex items-center gap-1.5 rounded-[20px] border border-black/5 dark:border-white/10 bg-white dark:bg-white/5 p-1.5 shadow-sm">
              {([
                { key: 'light', label: 'Modo Claro',  icon: <Sun  size={14} /> },
                { key: 'dark',  label: 'Modo Escuro', icon: <Moon size={14} /> },
              ] as { key: Tab; label: string; icon: React.ReactNode }[]).map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTab(t.key)}
                  className={cn(
                    'flex items-center gap-2 rounded-[16px] px-5 py-2.5 text-[12px] font-black transition-all duration-300',
                    tab === t.key
                      ? 'bg-gd text-white shadow-md'
                      : 'text-gr dark:text-white/50 hover:text-dk dark:hover:text-white',
                  )}
                >
                  {t.icon}{t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="md:grid md:grid-cols-2 md:gap-8 h-full">
            {/* Light Mode Column */}
            <div className={cn("space-y-3", tab !== 'light' && "hidden md:block")}>
              <div className="hidden md:flex items-center gap-2 mb-4 px-2">
                <div className="h-8 w-8 rounded-full bg-amber-100 text-amber-500 flex items-center justify-center shadow-inner">
                  <Sun size={16} />
                </div>
                <h3 className="text-lg font-black text-dk dark:text-white">Modo Claro</h3>
              </div>

              {/* Indicador de Contraste WCAG (Modo Claro) */}
              <ContrastIndicatorCard
                contrast={lightContrast}
                textColor={form.textLight || '#142033'}
                cardColor={form.cardLight || '#FFFFFF'}
                title="Claro"
              />

              {lightRows.map((r, i) => (
                <ColorRow
                  key={r.key}
                  label={r.label}
                  colorKey={r.key}
                  value={form[r.key as keyof FormState] || '#000000'}
                  onTap={(k, l) => setPicker({ key: k, label: l })}
                  index={i}
                />
              ))}
            </div>

            {/* Dark Mode Column */}
            <div className={cn("space-y-3", tab !== 'dark' && "hidden md:block")}>
              <div className="hidden md:flex items-center gap-2 mb-4 px-2">
                <div className="h-8 w-8 rounded-full bg-indigo-100 text-indigo-500 flex items-center justify-center shadow-inner">
                  <Moon size={16} />
                </div>
                <h3 className="text-lg font-black text-dk dark:text-white">Modo Escuro</h3>
              </div>

              {/* Indicador de Contraste WCAG (Modo Escuro) */}
              <ContrastIndicatorCard
                contrast={darkContrast}
                textColor={form.textDark || '#EDF4FF'}
                cardColor={form.cardDark || '#131C2B'}
                title="Escuro"
              />

              {darkRows.map((r, i) => (
                <ColorRow
                  key={r.key}
                  label={r.label}
                  colorKey={r.key}
                  value={form[r.key as keyof FormState] || '#000000'}
                  onTap={(k, l) => setPicker({ key: k, label: l })}
                  index={i}
                />
              ))}
            </div>
          </div>
        </div>

        {/* ── Save button ───────────────────────────────────────────────────── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.4, ease: [0.25, 0.1, 0.25, 1] }}
          className="absolute bottom-0 left-0 right-0 p-4 sm:p-6 bg-linear-to-t from-[#F4F6FB] via-[#F4F6FB]/90 to-transparent dark:from-[#0B1120] dark:via-[#0B1120]/90 md:relative md:bg-transparent md:border-t md:border-black/5 md:dark:border-white/5 md:bg-white/50 md:dark:bg-[#0F1929]/50"
        >
          <motion.button
            type="button"
            onClick={handleSave}
            disabled={saving}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.98 }}
            className="flex w-full md:w-auto md:ml-auto md:min-w-[240px] items-center justify-center gap-3 rounded-[24px] py-4 md:py-3.5 px-8 text-[16px] font-black text-white shadow-[0_12px_28px_rgba(37,99,235,0.25)] transition-all hover:shadow-[0_16px_36px_rgba(37,99,235,0.35)] disabled:opacity-60"
            style={{ background: 'linear-gradient(135deg,#2563EB,#1d4ed8)' }}
          >
            <AnimatePresence mode="wait">
              {saving ? (
                <motion.span
                  key="loading"
                  initial={{ opacity: 0, rotate: -90 }}
                  animate={{ opacity: 1, rotate: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Loader2 size={20} className="animate-spin" />
                </motion.span>
              ) : (
                <motion.span
                  key="icon"
                  initial={{ opacity: 0, rotate: 20 }}
                  animate={{ opacity: 1, rotate: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                >
                  <Wand2 size={20} />
                </motion.span>
              )}
            </AnimatePresence>
            {saving ? 'Salvando…' : mode === 'edit' ? 'Salvar Alterações' : 'Criar Tema'}
          </motion.button>
        </motion.div>
      </div>

      {/* ── Color Picker ─────────────────────────────────────────────────── */}
      <AnimatePresence>
        {picker && (
          <ColorPicker
            key="picker"
            label={picker.label}
            value={form[picker.key as keyof FormState] || '#000000'}
            onChange={(v) => set(picker.key, v)}
            onClose={() => setPicker(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
