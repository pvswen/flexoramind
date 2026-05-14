import { useAppContext, DayData } from '../context/AppContext';
import { LEVELS, THEMES } from '../constants';
import { cn, glassCardClass } from '../lib/utils';
import { PageHero } from '../components/PageHero';
import { useSoundContext } from '../context/SoundContext';
import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'motion/react';
import { Download, Share2, Sparkles, Flame, Zap, RectangleVertical, Square, Type, Check, Dumbbell, BookOpen, Sun, Moon } from 'lucide-react';

// ── Types ───────────────────────────────────────────────────────────────────
type CardFormat = 'story' | 'square';
type CardMode = 'dark' | 'light';

const THEME_KEYS = Object.keys(THEMES) as (keyof typeof THEMES)[];

const QUICK_MESSAGES = [
  'A disciplina me trouxe até aqui. O foco me levará adiante! 🚀',
  'Cada dia mais forte, mais focado, mais eu! 💪',
  'Sem atalhos, só constância. #FlexoraMind 🌱',
  'O resultado é consequência da rotina. 🎯',
];

// ── Helpers ─────────────────────────────────────────────────────────────────
function computeStreak(days: Record<string, DayData>): number {
  const sorted = Object.keys(days).sort().reverse();
  let streak = 0;
  for (const k of sorted) {
    if (days[k]?.completed) streak++;
    else break;
  }
  return streak;
}

function hexToRgba(hex: string, alpha: number): string {
  if (hex.startsWith('rgba')) {
    const m = hex.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (m) return `rgba(${m[1]},${m[2]},${m[3]},${alpha})`;
  }
  const c = hex.replace('#', '');
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

function solidHex(color: string): string {
  if (color.startsWith('rgba')) {
    const m = color.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (m) {
      const toHex = (n: number) => n.toString(16).padStart(2, '0');
      return `#${toHex(+m[1])}${toHex(+m[2])}${toHex(+m[3])}`;
    }
  }
  return color;
}

// ── Component ───────────────────────────────────────────────────────────────
export function Compartilhar() {
  const { state } = useAppContext();
  const { playSound } = useSoundContext();
  const [msg, setMsg] = useState('Estou transformando minha vida! 🌱');
  const activeThemeId = state.customization?.themeId || 'default';
  const [selectedTheme, setSelectedTheme] = useState<keyof typeof THEMES>(
    activeThemeId in THEMES ? activeThemeId as keyof typeof THEMES : 'default'
  );
  const [format, setFormat] = useState<CardFormat>('story');
  const [cardMode, setCardMode] = useState<CardMode>('dark');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bgImgRef = useRef<HTMLImageElement | null>(null);

  // ── Derived stats ────────────────────────────────────────────────────
  const stats = useMemo(() => {
    const today = new Date();
    const daysInMonth = new Date(today.getFullYear(), today.getMonth() + 1, 0).getDate();
    const startDate = new Date(state.startDate + 'T00:00:00');
    const diffTime = Math.abs(today.getTime() - startDate.getTime());
    const currentDay = Math.min(daysInMonth, Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1);
    const overallCompleted = (Object.values(state.days) as DayData[]).filter(d => d.completed).length;
    const overallPct = Math.round((overallCompleted / daysInMonth) * 100);
    const streak = computeStreak(state.days);
    const lIdx = (() => { for (let i = LEVELS.length - 1; i >= 0; i--) if (state.xp >= LEVELS[i].min) return i; return 0; })();
    const lv = LEVELS[lIdx];
    const workoutCount = state.workoutHistory?.length ?? 0;
    const diaryCount = Object.keys(state.diary || {}).length;
    return { currentDay, daysInMonth, overallCompleted, overallPct, streak, lIdx, lv, workoutCount, diaryCount };
  }, [state]);

  // ── Load theme bg image ──────────────────────────────────────────────
  useEffect(() => {
    const theme = THEMES[selectedTheme] as any;
    const imgSrc = cardMode === 'dark'
      ? (theme.bgImageDark || theme.bgImage)
      : (theme.bgImageLight || theme.bgImage);

    if (imgSrc) {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => { bgImgRef.current = img; };
      img.onerror = () => { bgImgRef.current = null; };
      img.src = imgSrc;
    } else {
      bgImgRef.current = null;
    }
  }, [selectedTheme, cardMode]);

  // ── Render canvas ────────────────────────────────────────────────────
  const renderCard = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isStory = format === 'story';
    const W = 1080;
    const H = isStory ? 1920 : 1080;
    canvas.width = W; canvas.height = H;

    const theme = THEMES[selectedTheme];
    const colors = cardMode === 'dark' ? theme.dark : theme.light;
    const ac = colors.primary;
    const ac2 = colors.secondary;
    const tx = colors.text;
    const bg = solidHex(colors.bg);
    const cardBg = solidHex(colors.card);
    const sub = hexToRgba(tx, 0.55);
    const bd = hexToRgba(ac, 0.12);

    // ── Background gradient
    const g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, bg); g.addColorStop(1, cardBg);
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);

    // ── Background image
    if (bgImgRef.current) {
      ctx.globalAlpha = 0.2;
      const img = bgImgRef.current;
      const scale = Math.max(W / img.width, H / img.height);
      const iw = img.width * scale, ih = img.height * scale;
      ctx.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih);
      ctx.globalAlpha = 1;
    }

    // ── Soft glow circles
    ctx.fillStyle = bd;
    ctx.beginPath(); ctx.arc(W * 0.85, H * 0.08, 350, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(W * 0.15, H * 0.92, 280, 0, Math.PI * 2); ctx.fill();

    // ── Secondary accent glow
    ctx.fillStyle = hexToRgba(ac2, 0.06);
    ctx.beginPath(); ctx.arc(W * 0.25, H * 0.18, 180, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(W * 0.75, H * 0.82, 220, 0, Math.PI * 2); ctx.fill();

    // ── Subtle grid
    ctx.strokeStyle = hexToRgba(ac, 0.03);
    ctx.lineWidth = 1;
    for (let x = 0; x < W; x += 60) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, H); ctx.stroke(); }
    for (let y = 0; y < H; y += 60) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke(); }

    ctx.textAlign = 'center';

    if (isStory) {
      // ════════════════════════════════════════════════════════════════
      // STORY FORMAT (1080×1920)
      // ════════════════════════════════════════════════════════════════

      // ── Header badge
      ctx.font = '700 28px "DM Sans", system-ui, sans-serif';
      ctx.fillStyle = ac;
      ctx.letterSpacing = '12px';
      ctx.fillText('FLEXORAMIND', W / 2, 120);
      ctx.letterSpacing = '0px';

      // ── Accent line
      const lineGrd = ctx.createLinearGradient(W / 2 - 30, 0, W / 2 + 30, 0);
      lineGrd.addColorStop(0, ac); lineGrd.addColorStop(1, ac2);
      ctx.fillStyle = lineGrd;
      ctx.fillRect(W / 2 - 30, 145, 60, 3);

      // ── Day pill
      const pillText = `DIA ${stats.currentDay} DE ${stats.daysInMonth}`;
      ctx.font = '800 32px "DM Sans", system-ui, sans-serif';
      const pillW = ctx.measureText(pillText).width + 60;
      const pillH = 64, pillX = W / 2 - pillW / 2, pillY = 180;
      ctx.fillStyle = hexToRgba(ac, 0.1);
      ctx.beginPath(); ctx.roundRect(pillX, pillY, pillW, pillH, 32); ctx.fill();
      ctx.strokeStyle = hexToRgba(ac, 0.18);
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.roundRect(pillX, pillY, pillW, pillH, 32); ctx.stroke();
      ctx.fillStyle = ac;
      ctx.fillText(pillText, W / 2, pillY + 43);

      // ── Main progress ring
      const cx = W / 2, cy = 620, r = 260;
      ctx.strokeStyle = hexToRgba(ac, 0.07);
      ctx.lineWidth = 36; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      const ringGrd = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      ringGrd.addColorStop(0, ac); ringGrd.addColorStop(1, ac2);
      ctx.strokeStyle = ringGrd;
      ctx.lineWidth = 36; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (2 * Math.PI * stats.overallPct / 100)); ctx.stroke();
      // Percent
      ctx.font = '900 180px "DM Sans", system-ui, sans-serif';
      ctx.fillStyle = tx;
      ctx.fillText(`${stats.overallPct}%`, cx, cy + 55);
      ctx.font = '600 36px "DM Sans", system-ui, sans-serif';
      ctx.fillStyle = sub;
      ctx.letterSpacing = '6px';
      ctx.fillText('CONCLUÍDO', cx, cy + 120);
      ctx.letterSpacing = '0px';

      // ── Stats row
      const statItems = [
        { v: `${stats.streak}`, l: 'STREAK' },
        { v: `${state.xp}`, l: 'XP' },
        { v: `${stats.lIdx + 1}`, l: 'NÍVEL' },
        { v: `${stats.workoutCount}`, l: 'TREINOS' },
      ];
      const statCardW = 210, statCardH = 150, statGap = 24;
      const totalStatsW = statItems.length * statCardW + (statItems.length - 1) * statGap;
      const statStartX = W / 2 - totalStatsW / 2;
      const statY = 1020;

      statItems.forEach((s, i) => {
        const sx = statStartX + i * (statCardW + statGap);
        ctx.fillStyle = hexToRgba(ac, 0.06);
        ctx.beginPath(); ctx.roundRect(sx, statY, statCardW, statCardH, 24); ctx.fill();
        ctx.strokeStyle = hexToRgba(ac, 0.1);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(sx, statY, statCardW, statCardH, 24); ctx.stroke();
        ctx.font = '800 52px "DM Sans", system-ui, sans-serif';
        ctx.fillStyle = tx;
        ctx.fillText(s.v, sx + statCardW / 2, statY + 72);
        ctx.font = '700 18px "DM Sans", system-ui, sans-serif';
        ctx.fillStyle = sub;
        ctx.letterSpacing = '3px';
        ctx.fillText(s.l, sx + statCardW / 2, statY + 115);
        ctx.letterSpacing = '0px';
      });

      // ── Level badge
      ctx.font = '700 40px "DM Sans", system-ui, sans-serif';
      const lvText = stats.lv.name.toUpperCase();
      const lvW = ctx.measureText(lvText).width + 48;
      ctx.fillStyle = hexToRgba(ac, 0.06);
      ctx.beginPath(); ctx.roundRect(W / 2 - lvW / 2, 1220, lvW, 56, 28); ctx.fill();
      ctx.fillStyle = ac;
      ctx.font = '800 28px "DM Sans", system-ui, sans-serif';
      ctx.letterSpacing = '4px';
      ctx.fillText(lvText, W / 2, 1256);
      ctx.letterSpacing = '0px';

      // ── Message
      ctx.font = '500 44px "DM Sans", system-ui, sans-serif';
      ctx.fillStyle = hexToRgba(tx, 0.8);
      const words = (`"${msg}"`).split(' ');
      let line = '', y = 1400;
      words.forEach(w => {
        const test = line + w + ' ';
        if (ctx.measureText(test).width > W - 160) {
          ctx.fillText(line.trim(), W / 2, y);
          line = w + ' '; y += 64;
        } else line = test;
      });
      if (line.trim()) ctx.fillText(line.trim(), W / 2, y);

      // ── Footer
      ctx.font = '700 24px "DM Sans", system-ui, sans-serif';
      ctx.fillStyle = hexToRgba(ac, 0.4);
      ctx.letterSpacing = '6px';
      ctx.fillText('FLEXORAMIND.APP', W / 2, H - 80);
      ctx.letterSpacing = '0px';

    } else {
      // ════════════════════════════════════════════════════════════════
      // SQUARE FORMAT (1080×1080)
      // ════════════════════════════════════════════════════════════════

      const cx = 340, cy = 400, r = 180;
      ctx.font = '700 24px "DM Sans", system-ui, sans-serif';
      ctx.fillStyle = ac;
      ctx.letterSpacing = '10px';
      ctx.fillText('FLEXORAMIND', cx, 100);
      ctx.letterSpacing = '0px';

      const lineGrd = ctx.createLinearGradient(cx - 25, 0, cx + 25, 0);
      lineGrd.addColorStop(0, ac); lineGrd.addColorStop(1, ac2);
      ctx.fillStyle = lineGrd;
      ctx.fillRect(cx - 25, 118, 50, 2);

      ctx.font = '800 26px "DM Sans", system-ui, sans-serif';
      ctx.fillStyle = ac;
      ctx.fillText(`DIA ${stats.currentDay}/${stats.daysInMonth}`, cx, 165);

      ctx.strokeStyle = hexToRgba(ac, 0.07);
      ctx.lineWidth = 28; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
      const ringGrd = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
      ringGrd.addColorStop(0, ac); ringGrd.addColorStop(1, ac2);
      ctx.strokeStyle = ringGrd;
      ctx.beginPath(); ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + (2 * Math.PI * stats.overallPct / 100)); ctx.stroke();

      ctx.font = '900 120px "DM Sans", system-ui, sans-serif';
      ctx.fillStyle = tx;
      ctx.fillText(`${stats.overallPct}%`, cx, cy + 35);
      ctx.font = '600 24px "DM Sans", system-ui, sans-serif';
      ctx.fillStyle = sub;
      ctx.letterSpacing = '4px';
      ctx.fillText('CONCLUÍDO', cx, cy + 80);
      ctx.letterSpacing = '0px';

      ctx.font = '800 24px "DM Sans", system-ui, sans-serif';
      ctx.fillStyle = ac;
      ctx.letterSpacing = '3px';
      ctx.fillText(stats.lv.name.toUpperCase(), cx, 650);
      ctx.letterSpacing = '0px';

      // ── Right: stats + message
      const rightX = 790;
      const statItemsSq = [
        { v: `${stats.streak}`, l: 'STREAK' },
        { v: `${state.xp}`, l: 'XP' },
        { v: `${stats.lIdx + 1}`, l: 'NÍVEL' },
        { v: `${stats.workoutCount}`, l: 'TREINOS' },
      ];
      const sqCardW = 180, sqCardH = 120, sqGap = 20, cols = 2;
      statItemsSq.forEach((s, i) => {
        const col = i % cols, row = Math.floor(i / cols);
        const sx = rightX - cols * (sqCardW + sqGap) / 2 + col * (sqCardW + sqGap);
        const sy = 100 + row * (sqCardH + sqGap);
        ctx.fillStyle = hexToRgba(ac, 0.06);
        ctx.beginPath(); ctx.roundRect(sx, sy, sqCardW, sqCardH, 20); ctx.fill();
        ctx.strokeStyle = hexToRgba(ac, 0.1);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.roundRect(sx, sy, sqCardW, sqCardH, 20); ctx.stroke();
        ctx.font = '800 40px "DM Sans", system-ui, sans-serif';
        ctx.fillStyle = tx;
        ctx.fillText(s.v, sx + sqCardW / 2, sy + 55);
        ctx.font = '700 14px "DM Sans", system-ui, sans-serif';
        ctx.fillStyle = sub;
        ctx.letterSpacing = '3px';
        ctx.fillText(s.l, sx + sqCardW / 2, sy + 90);
        ctx.letterSpacing = '0px';
      });

      ctx.font = '500 34px "DM Sans", system-ui, sans-serif';
      ctx.fillStyle = hexToRgba(tx, 0.8);
      ctx.textAlign = 'center';
      const wordsQ = (`"${msg}"`).split(' ');
      let lineQ = '', yQ = 440;
      wordsQ.forEach(w => {
        const test = lineQ + w + ' ';
        if (ctx.measureText(test).width > 380) {
          ctx.fillText(lineQ.trim(), rightX, yQ);
          lineQ = w + ' '; yQ += 50;
        } else lineQ = test;
      });
      if (lineQ.trim()) ctx.fillText(lineQ.trim(), rightX, yQ);

      ctx.font = '700 20px "DM Sans", system-ui, sans-serif';
      ctx.fillStyle = hexToRgba(ac, 0.35);
      ctx.letterSpacing = '6px';
      ctx.textAlign = 'center';
      ctx.fillText('FLEXORAMIND.APP', W / 2, H - 60);
      ctx.letterSpacing = '0px';
    }
  }, [msg, selectedTheme, cardMode, format, state, stats]);

  useEffect(() => {
    document.fonts.ready.then(() => renderCard());
  }, [renderCard]);

  const download = useCallback(() => {
    const link = document.createElement('a');
    link.download = `flexoramind-dia${stats.currentDay}.png`;
    link.href = canvasRef.current?.toDataURL('image/png') || '';
    link.click();
  }, [stats.currentDay]);

  const share = useCallback(async () => {
    if (!canvasRef.current) return;
    try {
      const blob = await new Promise<Blob | null>(res => canvasRef.current?.toBlob(res));
      if (!blob) return;
      const file = new File([blob], `flexoramind-dia${stats.currentDay}.png`, { type: 'image/png' });
      if (navigator.share) {
        await navigator.share({ files: [file], title: 'Meu Progresso - FlexoraMind', text: msg });
      } else {
        download();
      }
    } catch { download(); }
  }, [stats.currentDay, msg, download]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35, ease: 'easeOut' }}
      className="app-page-spacing app-page-stack"
    >
      <PageHero
        eyebrow="Compartilhar"
        title="Card de progresso"
        description="Monte uma imagem com sua evolução, escolha o formato e publique seu momento da jornada."
        icon={Share2}
        metrics={[
          { icon: Flame, label: 'Sequência', value: `${stats.streak}d`, helper: `${stats.overallPct}% concluído` },
          { icon: Zap, label: 'XP', value: state.xp, helper: stats.lv.name },
          { icon: Dumbbell, label: 'Treinos', value: stats.workoutCount, helper: 'registrados' },
          { icon: BookOpen, label: 'Diário', value: stats.diaryCount, helper: 'entradas' },
        ]}
      />
      {/* ── Hero ──────────────────────────────────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-start">
        {/* ── Preview Panel ───────────────────────────────────────────── */}
        <div className="col-span-1 lg:col-span-5 flex flex-col items-center order-1 lg:order-none">
          <div className="w-full max-w-[380px] relative">
            <div className="absolute inset-0 bg-gd/8 blur-[50px] rounded-full scale-90" />
            <div className={cn(glassCardClass, "p-4 relative z-10")}>
              {/* Top bar */}
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="text-[9px] font-black tracking-[3px] uppercase text-gr flex items-center gap-1.5">
                  <Sparkles size={11} className="text-gd" /> Preview
                </span>

                <div className="flex items-center gap-2">
                  {/* Dark/Light card toggle */}
                  <button
                    onClick={() => { playSound('UI'); setCardMode(m => m === 'dark' ? 'light' : 'dark'); }}
                    className="flex items-center gap-1 px-2 py-1 rounded-lg bg-black/4 dark:bg-white/5 text-[9px] font-bold text-gr hover:text-gd transition-all"
                    title={cardMode === 'dark' ? 'Modo escuro' : 'Modo claro'}
                  >
                    {cardMode === 'dark' ? <Moon size={10} /> : <Sun size={10} />}
                    {cardMode === 'dark' ? 'Escuro' : 'Claro'}
                  </button>

                  {/* Format toggle */}
                  <div className="flex items-center gap-0.5 p-0.5 rounded-lg bg-black/4 dark:bg-white/5">
                    <button
                      onClick={() => { playSound('UI'); setFormat('story'); }}
                      className={cn(
                        "flex items-center gap-1 px-2 py-1 rounded-md text-[9px] font-bold transition-all",
                        format === 'story' ? "bg-gd text-white shadow-sm" : "text-gr hover:text-dk"
                      )}
                    >
                      <RectangleVertical size={10} /> Story
                    </button>
                    <button
                      onClick={() => { playSound('UI'); setFormat('square'); }}
                      className={cn(
                        "flex items-center gap-1 px-2 py-1 rounded-md text-[9px] font-bold transition-all",
                        format === 'square' ? "bg-gd text-white shadow-sm" : "text-gr hover:text-dk"
                      )}
                    >
                      <Square size={10} /> Feed
                    </button>
                  </div>
                </div>
              </div>

              <div className={cn(
                "w-full rounded-2xl overflow-hidden shadow-inner bg-sb relative",
                format === 'story' ? "aspect-[9/16]" : "aspect-square"
              )}>
                <canvas ref={canvasRef} className="w-full h-full object-contain" />
              </div>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex w-full max-w-[380px] gap-2.5 mt-5">
            <button
              onClick={() => { playSound('SUCCESS'); download(); }}
              className="flex-1 bg-cd border border-gl/20 hover:border-gd text-dk dark:text-white font-bold py-3.5 rounded-2xl transition-all flex items-center justify-center gap-2 text-sm active:scale-95"
            >
              <Download size={18} className="text-gm" /> Baixar
            </button>
            <button
              onClick={() => { playSound('UI'); share(); }}
              className="flex-[1.6] bg-linear-to-r from-gd to-gm text-white font-black py-3.5 rounded-2xl shadow-lg shadow-gd/20 transition-all flex items-center justify-center gap-2 text-sm active:scale-95 hover:-translate-y-0.5"
            >
              <Share2 size={18} /> Compartilhar
            </button>
          </div>
        </div>

        {/* ── Settings Panel ──────────────────────────────────────────── */}
        <div className="col-span-1 lg:col-span-7 space-y-5 order-2 lg:order-none">
          {/* Message */}
          <div className={cn(glassCardClass, "p-5 md:p-7 space-y-4 relative overflow-hidden")}>
            <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-gd/30 to-transparent" />
            <div className="pointer-events-none absolute inset-0 bg-linear-to-br from-gd/6 via-transparent to-transparent" />
            <div className="relative z-10 space-y-4">
              <label className="text-[10px] font-black text-dk dark:text-white uppercase tracking-[3px] flex items-center gap-2">
                <Type size={13} className="text-gd" /> Sua Mensagem
              </label>
              <textarea
                rows={3}
                className="w-full p-4 border border-gl/20 rounded-2xl text-sm text-dk dark:text-white bg-cr dark:bg-dk/50 focus:border-gd outline-none transition-all resize-none leading-relaxed font-medium placeholder:text-gr/40"
                value={msg}
                onChange={e => setMsg(e.target.value)}
                maxLength={120}
                placeholder="Escreva algo para inspirar..."
              />
              <div className="flex items-center justify-between">
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_MESSAGES.map((qm, i) => (
                    <button
                      key={i}
                      onClick={() => { playSound('UI'); setMsg(qm); }}
                      className="text-[9px] font-bold text-gr hover:text-gd px-2.5 py-1 rounded-lg bg-black/3 dark:bg-white/5 hover:bg-gd/10 transition-all"
                    >
                      <Zap size={8} className="inline mr-0.5 -mt-0.5" /> {i + 1}
                    </button>
                  ))}
                </div>
                <span className="text-[9px] text-gr font-medium">{msg.length}/120</span>
              </div>
            </div>
          </div>

          {/* Theme selector */}
          <div className={cn(glassCardClass, "p-5 md:p-7 space-y-4")}>
            <label className="text-[10px] font-black text-dk dark:text-white uppercase tracking-[3px] flex items-center gap-2">
              <Sparkles size={13} className="text-gd" /> Tema do Card
            </label>
            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5 max-h-[340px] overflow-y-auto pr-1 scrollbar-thin">
              {THEME_KEYS.map(id => {
                const t = THEMES[id];
                const colors = cardMode === 'dark' ? t.dark : t.light;
                const isActive = selectedTheme === id;
                return (
                  <button
                    key={id}
                    onClick={() => { playSound('UI'); setSelectedTheme(id); }}
                    className={cn(
                      "group relative flex flex-col items-center gap-2 p-2.5 rounded-2xl border-2 transition-all duration-200 active:scale-95",
                      isActive
                        ? "border-gd bg-gd/8 shadow-md"
                        : "border-transparent hover:border-gl/30 bg-black/2 dark:bg-white/3"
                    )}
                  >
                    <div
                      className="w-full aspect-[3/2] rounded-xl shadow-inner overflow-hidden relative"
                      style={{ background: `linear-gradient(135deg, ${solidHex(colors.bg)}, ${solidHex(colors.card)})` }}
                    >
                      {/* Accent dots */}
                      <div
                        className="absolute bottom-1.5 right-1.5 w-3 h-3 rounded-full shadow-sm"
                        style={{ backgroundColor: colors.primary }}
                      />
                      <div
                        className="absolute bottom-1.5 right-5 w-2 h-2 rounded-full shadow-sm opacity-60"
                        style={{ backgroundColor: colors.secondary }}
                      />
                      {isActive && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/15">
                          <div className="w-5 h-5 bg-white rounded-full flex items-center justify-center shadow-lg">
                            <Check size={10} className="text-gd" strokeWidth={3} />
                          </div>
                        </div>
                      )}
                    </div>
                    <span className={cn(
                      "text-[8px] font-black uppercase tracking-wider transition-colors truncate w-full text-center",
                      isActive ? "text-gd" : "text-gr"
                    )}>
                      {t.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Stats preview */}
          <div className={cn(glassCardClass, "p-5 md:p-7 bg-linear-to-r from-gd/6 to-transparent")}>
            <label className="text-[10px] font-black text-dk dark:text-white uppercase tracking-[3px] flex items-center gap-2 mb-4">
              <Flame size={13} className="text-gd" /> Estatísticas no cartão
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {[
                { icon: Flame, label: 'Sequência', value: `${stats.streak} dias` },
                { icon: Zap, label: 'XP Total', value: `${state.xp}` },
                { icon: Dumbbell, label: 'Treinos', value: `${stats.workoutCount}` },
                { icon: BookOpen, label: 'Diário', value: `${stats.diaryCount} entradas` },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2.5 p-3 rounded-xl bg-black/3 dark:bg-white/4">
                  <item.icon size={14} className="text-gd shrink-0" />
                  <div className="min-w-0">
                    <p className="text-[9px] text-gr font-bold uppercase tracking-wider">{item.label}</p>
                    <p className="text-xs font-black text-dk dark:text-white truncate">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
