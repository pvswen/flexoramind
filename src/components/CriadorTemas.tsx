import React, { useState, useRef, useCallback, useMemo, useEffect, startTransition, useDeferredValue } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  X, Upload, Wand2, FlaskConical, AlertTriangle, CheckCircle2,
  Loader2, Trash2, Sun, Moon, Palette, Image as ImageIcon,
} from 'lucide-react';
import { cn } from '../lib/utils';
import { useAppContext } from '../context/AppContext';
import type { CustomTheme } from '../context/AppContext';
import { uploadThemeBackground, deleteThemeBackground } from '../services/themeStorage';

// ─── Types ────────────────────────────────────────────────────────────────────

type Mode = 'create' | 'edit';
type Tab = 'light' | 'dark' | 'background';

interface Props {
  editingTheme?: CustomTheme | null;
  onClose: () => void;
}

type FormState = Omit<CustomTheme, 'id' | 'createdAt'>;

// ─── Utilities ────────────────────────────────────────────────────────────────

function generateThemeId() {
  return `custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
}

/** Clamp a hex color so the native color picker never breaks */
function sanitizeHex(v: string): string {
  if (/^#[0-9A-Fa-f]{6}$/.test(v)) return v;
  return '#000000';
}

const BLANK_FORM: FormState = {
  name: '',
  primaryLight: '#2563EB', secondaryLight: '#0F766E', accentLight: '#F59E0B',
  bgLight: '#F5F7FB',      cardLight: '#FFFFFF',      textLight: '#142033',
  primaryDark:  '#7DB3FF', secondaryDark:  '#57C7BC', accentDark:  '#F4C56E',
  bgDark:  '#0E1522',      cardDark:  '#131C2B',      textDark:  '#EDF4FF',
  bgImageUrl: '',
};

// ─── Sub-components ───────────────────────────────────────────────────────────

/**
 * ColorRow — fully decoupled from parent for smooth 60fps drag on weak mobile.
 *
 * Strategy:
 *  - `localColor` / `localHex`: update immediately (own state → own re-render only)
 *  - RAF debounce: batches rapid picker events; parent `onChange` fires at most once per frame
 *  - Text input: propagates only on a valid, complete 6-digit hex (no debounce needed)
 *  - No `useEffect` sync: avoids the extra render cycle that caused jitter
 */
const ColorRow = React.memo(function ColorRow({
  label, colorKey, value, onChange,
}: {
  label: string;
  colorKey: string;
  value: string;
  onChange: (key: string, v: string) => void;
}) {
  // Local visual state — drives the swatch and text field independently of parent
  const [localColor, setLocalColor] = useState(() => sanitizeHex(value));
  const [localHex, setLocalHex]     = useState(value);

  // Single RAF handle per row (cancelled on new event or unmount)
  const rafRef = useRef<ReturnType<typeof requestAnimationFrame> | null>(null);

  // Schedule a parent update — at most one per animation frame
  const schedulePropagate = useCallback((newColor: string) => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    rafRef.current = requestAnimationFrame(() => {
      rafRef.current = null;
      onChange(colorKey, newColor);
    });
  }, [colorKey, onChange]);

  // Cancel pending RAF on unmount to prevent state updates on unmounted components
  useEffect(() => () => {
    if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
  }, []);

  // Color picker: fast path — update local state immediately, parent via RAF
  const handleColorPicker = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setLocalColor(v);
    setLocalHex(v);
    schedulePropagate(v);
  }, [schedulePropagate]);

  // Text input: only propagate when the user has typed a complete, valid hex
  const handleTextInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const v = e.target.value;
    setLocalHex(v);
    if (/^#[0-9A-Fa-f]{6}$/.test(v)) {
      setLocalColor(v);
      schedulePropagate(v);
    }
  }, [schedulePropagate]);

  return (
    <div className="flex items-center gap-3 py-2.5 border-b border-white/[0.06] last:border-0">
      {/* Swatch — clicking opens the native color picker */}
      <label
        className="relative h-9 w-9 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 border-white/10 shadow-[0_2px_10px_rgba(0,0,0,0.25)] transition-transform active:scale-95"
        style={{ backgroundColor: localColor }}
      >
        <input
          type="color"
          value={localColor}
          onChange={handleColorPicker}
          className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
        />
      </label>

      <span className="w-20 shrink-0 text-[11px] font-bold text-white/50">{label}</span>

      <input
        type="text"
        value={localHex}
        maxLength={7}
        onChange={handleTextInput}
        placeholder="#000000"
        className="flex-1 rounded-xl border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[12px] font-mono text-white outline-none placeholder:text-white/20 focus:border-white/25 focus:bg-white/[0.10] transition-colors"
      />
    </div>
  );
});

/** Rich app-like preview panel */
const ThemePreview = React.memo(function ThemePreview({
  colors,
  bgImageUrl,
  name,
}: {
  colors: { primary: string; secondary: string; accent: string; bg: string; card: string; text: string };
  bgImageUrl: string;
  name: string;
}) {
  return (
    <div
      className="relative h-full w-full overflow-hidden rounded-[28px] transition-colors duration-200"
      style={{ backgroundColor: colors.bg, backgroundImage: bgImageUrl ? `url(${bgImageUrl})` : undefined, backgroundSize: 'cover', backgroundPosition: 'center' }}
    >
      {/* Overlay when bg image */}
      {bgImageUrl && <div className="absolute inset-0 bg-black/25" />}

      <div className="relative flex h-full flex-col p-4 gap-3">
        {/* Topbar mock */}
        <div
          className="theme-preview-blur flex items-center justify-between rounded-2xl px-4 py-2.5"
          style={{ backgroundColor: `${colors.card}e0` }}
        >
          <div className="flex flex-col gap-1">
            <div className="h-1.5 w-20 rounded-full" style={{ backgroundColor: `${colors.text}40` }} />
            <div className="h-1 w-12 rounded-full" style={{ backgroundColor: `${colors.text}22` }} />
          </div>
          <div className="h-7 w-7 rounded-full" style={{ backgroundColor: colors.primary }} />
        </div>

        {/* Main card */}
        <div
          className="theme-preview-blur flex-1 rounded-2xl p-4"
          style={{ backgroundColor: `${colors.card}d8` }}
        >
          <div className="h-2 w-3/4 rounded-full mb-2" style={{ backgroundColor: `${colors.text}30` }} />
          <div className="h-1.5 w-1/2 rounded-full mb-4" style={{ backgroundColor: `${colors.text}18` }} />
          {/* Progress bar */}
          <div className="h-2.5 w-full rounded-full mb-1" style={{ backgroundColor: `${colors.text}10` }}>
            <div className="h-full w-3/5 rounded-full" style={{ background: `linear-gradient(90deg, ${colors.primary}, ${colors.accent})` }} />
          </div>
          <div className="h-1 w-16 rounded-full mb-4" style={{ backgroundColor: `${colors.text}18` }} />
          {/* Button */}
          <div className="flex gap-2 mt-auto">
            <div className="flex-1 rounded-xl py-2.5 flex items-center justify-center" style={{ background: `linear-gradient(135deg, ${colors.primary}, ${colors.secondary})` }}>
              <div className="h-1.5 w-12 rounded-full bg-white/70" />
            </div>
            <div className="w-10 rounded-xl flex items-center justify-center" style={{ backgroundColor: `${colors.accent}30` }}>
              <div className="h-2 w-2 rounded-full" style={{ backgroundColor: colors.accent }} />
            </div>
          </div>
        </div>

        {/* Bottom tabs mock */}
        <div
          className="theme-preview-blur flex items-center justify-around rounded-2xl px-2 py-2"
          style={{ backgroundColor: `${colors.card}e0` }}
        >
          {[colors.primary, `${colors.text}30`, `${colors.text}30`, `${colors.text}30`].map((c, i) => (
            <div key={i} className="flex flex-col items-center gap-1">
              <div className="h-3.5 w-3.5 rounded-md" style={{ backgroundColor: c }} />
              <div className="h-1 w-6 rounded-full" style={{ backgroundColor: i === 0 ? colors.primary : `${colors.text}20` }} />
            </div>
          ))}
        </div>

        {/* Theme name watermark */}
        {name && (
          <div className="absolute bottom-16 right-4">
            <span
              className="text-[9px] font-black uppercase tracking-widest opacity-40"
              style={{ color: colors.text }}
            >
              {name}
            </span>
          </div>
        )}
      </div>
    </div>
  );
});

// ─── Main Component ───────────────────────────────────────────────────────────

export default function CriadorTemas({ editingTheme, onClose }: Props) {
  const { state, updateCustomization, persistPublicState, user } = useAppContext();
  const mode: Mode = editingTheme ? 'edit' : 'create';

  const [form, setForm] = useState<FormState>(() =>
    editingTheme
      ? {
          name: editingTheme.name,
          primaryLight: editingTheme.primaryLight,   secondaryLight: editingTheme.secondaryLight,   accentLight: editingTheme.accentLight,
          bgLight:      editingTheme.bgLight,         cardLight:      editingTheme.cardLight,         textLight:   editingTheme.textLight,
          primaryDark:  editingTheme.primaryDark,     secondaryDark:  editingTheme.secondaryDark,     accentDark:  editingTheme.accentDark,
          bgDark:       editingTheme.bgDark,           cardDark:       editingTheme.cardDark,           textDark:    editingTheme.textDark,
          bgImageUrl:   editingTheme.bgImageUrl || '',
        }
      : { ...BLANK_FORM },
  );

  // Stable setter — wrapped in startTransition so preview updates are
  // treated as non-urgent and won't block picker input responsiveness
  const setField = useCallback((key: string, value: string) => {
    startTransition(() => {
      setForm((prev) => ({ ...prev, [key]: value }));
    });
  }, []);

  const [activeTab, setActiveTab] = useState<Tab>('light');
  const [previewMode, setPreviewMode] = useState<'light' | 'dark'>('light');

  const previewColors = useMemo(() => (
    previewMode === 'light'
      ? { primary: form.primaryLight, secondary: form.secondaryLight, accent: form.accentLight, bg: form.bgLight, card: form.cardLight, text: form.textLight }
      : { primary: form.primaryDark,  secondary: form.secondaryDark,  accent: form.accentDark,  bg: form.bgDark,  card: form.cardDark,  text: form.textDark }
  ), [form, previewMode]);

  // ── Image upload state (must be declared BEFORE useDeferredValue) ──────────
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'done' | 'error'>('idle');
  const [uploadError, setUploadError] = useState('');
  const [previewDataUrl, setPreviewDataUrl] = useState<string>(editingTheme?.bgImageUrl || '');

  // useDeferredValue: the preview panel updates at low priority.
  // While the user is actively dragging the picker, React renders
  // picker interactions first and defers the heavier preview repaint.
  const deferredPreviewColors = useDeferredValue(previewColors);
  const deferredBgUrl         = useDeferredValue(previewDataUrl);

  const handleFileChange = useCallback(async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError('');
    setUploadStatus('uploading');

    if (!file.type.startsWith('image/')) {
      setUploadError('Selecione uma imagem (JPG, PNG, WebP).');
      setUploadStatus('error');
      return;
    }
    if (file.size > 3 * 1024 * 1024) {
      setUploadError('A imagem deve ter no máximo 3 MB.');
      setUploadStatus('error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (ev) => setPreviewDataUrl(ev.target?.result as string);
    reader.readAsDataURL(file);

    if (!user?.uid) {
      setUploadError('Faça login para usar imagens de fundo.');
      setUploadStatus('error');
      return;
    }

    const tmpId = editingTheme?.id || `tmp_${Date.now()}`;
    try {
      const { url } = await uploadThemeBackground(user.uid, tmpId, file);
      setField('bgImageUrl', url);
      setUploadStatus('done');
    } catch (err: any) {
      const msgs: Record<string, string> = {
        FILE_TOO_LARGE: 'Imagem muito grande (máx. 3 MB).',
        INVALID_TYPE: 'Tipo de arquivo inválido.',
        COMPRESSION_FAILED: 'Compressão falhou. Tente outra imagem.',
        UPLOAD_FAILED: 'Falha no envio. Tente novamente.',
      };
      setUploadError(msgs[err?.code ?? ''] || 'Erro ao enviar imagem.');
      setUploadStatus('error');
    }
  }, [user?.uid, editingTheme?.id, setField]);

  const removeImage = useCallback(async () => {
    if (user?.uid && editingTheme?.id) {
      deleteThemeBackground(user.uid, editingTheme.id).catch(() => {});
    }
    setPreviewDataUrl('');
    setField('bgImageUrl', '');
    setUploadStatus('idle');
    setUploadError('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  }, [user?.uid, editingTheme?.id, setField]);

  // ── Save ──────────────────────────────────────────────────────────────────
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');

  const handleSave = useCallback(async () => {
    if (!form.name.trim()) { setSaveError('Dê um nome ao seu tema.'); return; }
    setSaveError('');
    setSaving(true);

    const now = new Date().toISOString();
    const id = editingTheme?.id || generateThemeId();
    const newTheme: CustomTheme = { id, createdAt: editingTheme?.createdAt || now, ...form, name: form.name.trim() };

    const existing = state.customization?.customThemes || [];
    const updated = editingTheme
      ? existing.map((t) => (t.id === id ? newTheme : t))
      : [...existing, newTheme];

    updateCustomization({ customThemes: updated });
    try {
      await persistPublicState({ customization: { customThemes: updated } });
    } catch { /* best-effort */ }
    setSaving(false);
    onClose();
  }, [form, editingTheme, state.customization?.customThemes, updateCustomization, persistPublicState, onClose]);

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [onClose]);

  // ── Color row definitions ─────────────────────────────────────────────────
  const lightFields = useMemo(() => [
    { key: 'primaryLight',   label: 'Principal',   value: form.primaryLight   },
    { key: 'secondaryLight', label: 'Secundário',  value: form.secondaryLight },
    { key: 'accentLight',    label: 'Destaque',    value: form.accentLight    },
    { key: 'bgLight',        label: 'Fundo',       value: form.bgLight        },
    { key: 'cardLight',      label: 'Card',        value: form.cardLight      },
    { key: 'textLight',      label: 'Texto',       value: form.textLight      },
  ], [form.primaryLight, form.secondaryLight, form.accentLight, form.bgLight, form.cardLight, form.textLight]);

  const darkFields = useMemo(() => [
    { key: 'primaryDark',    label: 'Principal',   value: form.primaryDark    },
    { key: 'secondaryDark',  label: 'Secundário',  value: form.secondaryDark  },
    { key: 'accentDark',     label: 'Destaque',    value: form.accentDark     },
    { key: 'bgDark',         label: 'Fundo',       value: form.bgDark         },
    { key: 'cardDark',       label: 'Card',        value: form.cardDark       },
    { key: 'textDark',       label: 'Texto',       value: form.textDark       },
  ], [form.primaryDark, form.secondaryDark, form.accentDark, form.bgDark, form.cardDark, form.textDark]);

  // ── Render ────────────────────────────────────────────────────────────────
  return (
    <motion.div
      key="criador-fullscreen"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.18 }}
      className="fixed inset-0 z-[60] flex flex-col overflow-hidden"
      style={{
        background: 'linear-gradient(145deg, #0A0F1E 0%, #0D1528 40%, #0A1019 100%)',
      }}
    >
      {/* ── Header ─────────────────────────────────────────────────────────── */}
      <div className="relative z-10 flex shrink-0 items-center justify-between border-b border-white/[0.07] px-5 py-3.5">
        {/* Left: title */}
        <div className="flex items-center gap-3">
          <div
            className="flex h-9 w-9 items-center justify-center rounded-2xl"
            style={{ background: 'linear-gradient(135deg, #2563EB, #0F766E)' }}
          >
            <Palette size={16} className="text-white" />
          </div>
          <div>
            <p className="text-[9px] font-black uppercase tracking-[0.22em]" style={{ color: '#7DB3FF' }}>
              {mode === 'edit' ? 'Editando Tema' : 'Novo Tema'}
            </p>
            <h1 className="text-base font-black text-white leading-tight">Criador de Temas</h1>
          </div>
        </div>

        {/* Center: theme name input */}
        <div className="hidden sm:flex flex-1 max-w-64 mx-6 flex-col">
          <input
            type="text"
            value={form.name}
            maxLength={32}
            placeholder="Nome do tema…"
            onChange={(e) => setField('name', e.target.value)}
            className="w-full rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-2 text-sm font-bold text-white outline-none placeholder:text-white/25 focus:border-white/25 focus:bg-white/[0.10] transition-colors text-center"
          />
          {saveError && <p className="mt-1 text-center text-[10px] font-semibold text-red-400">{saveError}</p>}
        </div>

        {/* Right: preview toggle + save + close */}
        <div className="flex items-center gap-2">
          {/* Preview mode toggle */}
          <div className="hidden sm:flex items-center rounded-2xl border border-white/10 bg-white/[0.05] p-1">
            {(['light', 'dark'] as const).map((m) => (
              <button
                key={m}
                type="button"
                onClick={() => setPreviewMode(m)}
                className={cn(
                  'flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-[11px] font-bold transition-all',
                  previewMode === m
                    ? 'bg-white/15 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                    : 'text-white/40 hover:text-white/70',
                )}
              >
                {m === 'light' ? <Sun size={12} /> : <Moon size={12} />}
                {m === 'light' ? 'Claro' : 'Escuro'}
              </button>
            ))}
          </div>

          {/* Save */}
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || uploadStatus === 'uploading'}
            className={cn(
              'flex items-center gap-2 rounded-2xl px-5 py-2.5 text-[13px] font-black transition-all',
              saving || uploadStatus === 'uploading'
                ? 'bg-white/10 text-white/40 cursor-not-allowed'
                : 'text-white shadow-[0_8px_24px_rgba(37,99,235,0.35)] hover:shadow-[0_10px_30px_rgba(37,99,235,0.50)] active:scale-[0.96]',
            )}
            style={saving || uploadStatus === 'uploading' ? {} : { background: 'linear-gradient(135deg, #2563EB 0%, #1d4ed8 100%)' }}
          >
            {saving ? (
              <><Loader2 size={14} className="animate-spin" /> Salvando</>
            ) : (
              <><Wand2 size={14} /> {mode === 'edit' ? 'Salvar' : 'Criar'}</>
            )}
          </button>

          {/* Close */}
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-white/50 transition-colors hover:bg-white/[0.10] hover:text-white"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* ── Body: 2-column layout ──────────────────────────────────────────── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Left panel — controls */}
        <div className="flex w-full flex-col overflow-hidden sm:w-[380px] lg:w-[420px] shrink-0 border-r border-white/[0.05]">

          {/* Mobile: name input */}
          <div className="sm:hidden p-4 pb-0">
            <input
              type="text"
              value={form.name}
              maxLength={32}
              placeholder="Nome do tema…"
              onChange={(e) => setField('name', e.target.value)}
              className="w-full rounded-2xl border border-white/10 bg-white/[0.07] px-4 py-2.5 text-sm font-bold text-white outline-none placeholder:text-white/25 focus:border-white/25 focus:bg-white/[0.10] transition-colors"
            />
            {saveError && <p className="mt-1.5 text-[11px] font-semibold text-red-400">{saveError}</p>}
          </div>

          {/* Tabs */}
          <div className="flex shrink-0 items-center gap-1 px-4 pt-4 pb-3">
            {([
              { key: 'light',      label: 'Modo Claro',  icon: <Sun size={12} /> },
              { key: 'dark',       label: 'Modo Escuro', icon: <Moon size={12} /> },
              { key: 'background', label: 'Fundo',       icon: <ImageIcon size={12} /> },
            ] as { key: Tab; label: string; icon: React.ReactNode }[]).map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => setActiveTab(t.key)}
                className={cn(
                  'flex flex-1 items-center justify-center gap-1.5 rounded-2xl py-2 text-[11px] font-black transition-all',
                  activeTab === t.key
                    ? 'bg-white/12 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.10)]'
                    : 'text-white/35 hover:text-white/60 hover:bg-white/[0.04]',
                )}
              >
                {t.icon}
                <span className="hidden sm:inline">{t.label}</span>
              </button>
            ))}
          </div>

          {/* Scrollable color list */}
          <div className="flex-1 overflow-y-auto px-4 pb-6 scrollbar-thin">
            <AnimatePresence mode="wait">
              {activeTab === 'light' && (
                <motion.div
                  key="tab-light"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.14 }}
                  className="rounded-[20px] border border-white/[0.07] bg-white/[0.03] px-4 py-1 overflow-hidden"
                >
                  {lightFields.map((f) => (
                    <ColorRow key={f.key} label={f.label} colorKey={f.key} value={f.value} onChange={setField} />
                  ))}
                </motion.div>
              )}

              {activeTab === 'dark' && (
                <motion.div
                  key="tab-dark"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.14 }}
                  className="rounded-[20px] border border-white/[0.07] bg-white/[0.03] px-4 py-1 overflow-hidden"
                >
                  {darkFields.map((f) => (
                    <ColorRow key={f.key} label={f.label} colorKey={f.key} value={f.value} onChange={setField} />
                  ))}
                </motion.div>
              )}

              {activeTab === 'background' && (
                <motion.div
                  key="tab-bg"
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 8 }}
                  transition={{ duration: 0.14 }}
                  className="space-y-3"
                >
                  {/* Beta badge */}
                  <div className="flex items-center gap-2 rounded-2xl border border-amber-400/20 bg-amber-400/[0.07] px-4 py-3">
                    <FlaskConical size={14} className="shrink-0 text-amber-400" />
                    <div>
                      <p className="text-[11px] font-black text-amber-400">Funcionalidade Beta</p>
                      <p className="text-[10px] text-amber-400/70 leading-relaxed">
                        A inserção de imagens de fundo está em fase experimental e pode apresentar instabilidades.
                      </p>
                    </div>
                  </div>

                  {/* Upload / preview */}
                  <div className="rounded-[20px] border border-white/[0.07] bg-white/[0.03] p-4">
                    {previewDataUrl ? (
                      <div className="relative overflow-hidden rounded-[16px]">
                        <img
                          src={previewDataUrl}
                          alt="Pré-visualização"
                          className="h-44 w-full object-cover"
                          loading="lazy"
                        />
                        <button
                          type="button"
                          onClick={removeImage}
                          className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/70 text-white backdrop-blur-sm transition-colors hover:bg-black/90"
                        >
                          <Trash2 size={13} />
                        </button>
                        {uploadStatus === 'uploading' && (
                          <div className="absolute inset-0 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                            <Loader2 size={24} className="animate-spin text-white" />
                          </div>
                        )}
                        {uploadStatus === 'done' && (
                          <div className="absolute bottom-2 right-2 flex items-center gap-1 rounded-full bg-emerald-500/90 px-2.5 py-1 text-[10px] font-bold text-white backdrop-blur-sm">
                            <CheckCircle2 size={11} />
                            Sincronizada
                          </div>
                        )}
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploadStatus === 'uploading'}
                        className="flex h-36 w-full flex-col items-center justify-center gap-3 rounded-[16px] border-2 border-dashed border-white/10 transition-all hover:border-white/20 hover:bg-white/[0.03]"
                      >
                        {uploadStatus === 'uploading' ? (
                          <Loader2 size={22} className="animate-spin text-white/50" />
                        ) : (
                          <Upload size={20} className="text-white/30" />
                        )}
                        <span className="text-[12px] font-semibold text-white/30">
                          {uploadStatus === 'uploading' ? 'Enviando…' : 'Clique para selecionar (máx. 3 MB)'}
                        </span>
                      </button>
                    )}

                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handleFileChange}
                    />

                    {uploadError && (
                      <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-500/20 bg-red-500/10 px-3 py-2 text-[11px] font-semibold text-red-400">
                        <AlertTriangle size={13} />
                        {uploadError}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Mobile: save + preview toggle */}
          <div className="sm:hidden flex items-center gap-2 border-t border-white/[0.05] p-4">
            <div className="flex items-center rounded-2xl border border-white/10 bg-white/[0.05] p-1">
              {(['light', 'dark'] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  onClick={() => setPreviewMode(m)}
                  className={cn(
                    'flex items-center justify-center rounded-xl px-2.5 py-1.5 text-[10px] font-bold transition-all',
                    previewMode === m ? 'bg-white/15 text-white' : 'text-white/40',
                  )}
                >
                  {m === 'light' ? <Sun size={12} /> : <Moon size={12} />}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={handleSave}
              disabled={saving || uploadStatus === 'uploading'}
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl py-2.5 text-[13px] font-black text-white transition-all active:scale-[0.97]"
              style={{ background: 'linear-gradient(135deg, #2563EB 0%, #1d4ed8 100%)' }}
            >
              {saving ? <Loader2 size={14} className="animate-spin" /> : <Wand2 size={14} />}
              {saving ? 'Salvando…' : mode === 'edit' ? 'Salvar' : 'Criar Tema'}
            </button>
          </div>
        </div>

        {/* Right panel — live preview (desktop only) */}
        <div className="hidden sm:flex flex-1 flex-col p-6 gap-4 overflow-hidden">
          {/* Preview header */}
          <div className="flex items-center justify-between shrink-0">
            <p className="text-[11px] font-black uppercase tracking-[0.2em] text-white/30">Preview ao Vivo</p>
            <div className="flex gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/10" />
            </div>
          </div>

          {/* Preview frame */}
          <div
            className="flex-1 overflow-hidden rounded-[32px] border border-white/[0.07] shadow-[0_0_80px_rgba(0,0,0,0.6)]"
            style={{ maxHeight: 'calc(100vh - 120px)' }}
          >
            <ThemePreview
              colors={deferredPreviewColors}
              bgImageUrl={deferredBgUrl}
              name={form.name}
            />
          </div>

          {/* Color swatches bar */}
          <div className="flex shrink-0 items-center gap-2 rounded-[18px] border border-white/[0.06] bg-white/[0.03] px-4 py-2.5">
            <span className="text-[10px] font-bold text-white/30 mr-1">Paleta</span>
            {[deferredPreviewColors.primary, deferredPreviewColors.secondary, deferredPreviewColors.accent, deferredPreviewColors.bg, deferredPreviewColors.card, deferredPreviewColors.text].map((c, i) => (
              <div key={i} className="h-5 w-5 rounded-full border border-white/10 shadow-sm" style={{ backgroundColor: c }} title={c} />
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
