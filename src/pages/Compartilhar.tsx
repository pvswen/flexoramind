import { useAppContext, DayData } from '../context/AppContext';
import { LEVELS, THEMES } from '../constants';
import { cn, glassCardClass } from '../lib/utils';
import { PageHero } from '../components/PageHero';
import { useSoundContext } from '../context/SoundContext';
import { useBilling } from '../billing/BillingContext';
import { triggerHaptic } from '../utils/haptic';
import { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import { motion } from 'motion/react';
import { Download, Share2, Sparkles, Flame, Zap, RectangleVertical, Square, Type, Check, Dumbbell, BookOpen, Sun, Moon, Lock } from 'lucide-react';

// ── Types ───────────────────────────────────────────────────────────────────
type CardFormat = 'story' | 'square';
type CardMode = 'dark' | 'light';

const THEME_KEYS = Object.keys(THEMES) as (keyof typeof THEMES)[];
const FREE_SHARE_THEME_IDS = new Set(['default', 'zen', 'vidro', 'frutiger-aero']);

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

const CANVAS_FONT = '"Inter", "DM Sans", system-ui, sans-serif';

function setCanvasFont(ctx: CanvasRenderingContext2D, weight: number | string, size: number) {
  ctx.font = `${weight} ${size}px ${CANVAS_FONT}`;
}

function setCanvasTracking(ctx: CanvasRenderingContext2D, value: string) {
  (ctx as CanvasRenderingContext2D & { letterSpacing?: string }).letterSpacing = value;
}

function drawRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient,
  stroke?: string,
  lineWidth = 1,
) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fillStyle = fill;
  ctx.fill();

  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.stroke();
  }
}

function drawElevatedRoundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill: string | CanvasGradient,
  stroke?: string,
  lineWidth = 1,
  shadowColor = 'rgba(15,23,42,0.18)',
  shadowBlur = 24,
) {
  ctx.save();
  ctx.shadowColor = shadowColor;
  ctx.shadowBlur = shadowBlur;
  ctx.shadowOffsetY = Math.max(6, shadowBlur * 0.35);
  drawRoundRect(ctx, x, y, w, h, r, fill, stroke, lineWidth);
  ctx.restore();
}

function drawInnerStroke(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  color: string,
) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 1, y + 1, w - 2, h - 2, Math.max(0, r - 1));
  ctx.stroke();
  ctx.restore();
}

function trimToWidth(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  if (ctx.measureText(text).width <= maxWidth) return text;

  let trimmed = text;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}...`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }

  return `${trimmed.trimEnd()}...`;
}

function drawWrappedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  maxWidth: number,
  lineHeight: number,
  maxLines: number,
  align: CanvasTextAlign = 'left',
) {
  const previousAlign = ctx.textAlign;
  ctx.textAlign = align;

  const drawX = align === 'center' ? x + maxWidth / 2 : align === 'right' ? x + maxWidth : x;
  const words = text.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  const lines: string[] = [];
  let line = '';

  words.forEach((word) => {
    const test = line ? `${line} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  });
  if (line) lines.push(line);

  const visibleLines = lines.slice(0, maxLines);
  if (lines.length > maxLines && visibleLines.length) {
    visibleLines[visibleLines.length - 1] = trimToWidth(ctx, visibleLines[visibleLines.length - 1], maxWidth);
  }

  visibleLines.forEach((visibleLine, index) => {
    ctx.fillText(visibleLine, drawX, y + index * lineHeight);
  });

  ctx.textAlign = previousAlign;
  return y + visibleLines.length * lineHeight;
}

function drawCoverImage(ctx: CanvasRenderingContext2D, img: HTMLImageElement, W: number, H: number, alpha: number) {
  const scale = Math.max(W / img.width, H / img.height);
  const iw = img.width * scale;
  const ih = img.height * scale;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih);
  ctx.restore();
}

function drawDiagonalBand(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  angle: number,
  fill: string | CanvasGradient,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.fillStyle = fill;
  ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.restore();
}

function drawProgressRing(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  pct: number,
  primary: string,
  secondary: string,
  track: string,
  width: number,
) {
  const progress = Math.max(0, Math.min(100, pct)) / 100;

  ctx.lineCap = 'round';
  ctx.lineWidth = width;
  ctx.strokeStyle = track;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();

  const ring = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  ring.addColorStop(0, primary);
  ring.addColorStop(1, secondary);
  if (progress > 0) {
    ctx.strokeStyle = ring;
    ctx.beginPath();
    ctx.arc(cx, cy, r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * progress);
    ctx.stroke();
  }
  ctx.lineCap = 'butt';
}

function drawMetricTile(
  ctx: CanvasRenderingContext2D,
  item: { value: string; label: string },
  x: number,
  y: number,
  w: number,
  h: number,
  colors: { accent: string; text: string; muted: string; surface: string; border: string },
) {
  const fill = ctx.createLinearGradient(x, y, x + w, y + h);
  fill.addColorStop(0, colors.surface);
  fill.addColorStop(1, hexToRgba(colors.accent, 0.08));

  drawElevatedRoundRect(ctx, x, y, w, h, 28, fill, colors.border, 1, 'rgba(0,0,0,0.11)', 14);
  drawInnerStroke(ctx, x, y, w, h, 28, hexToRgba(colors.text, 0.08));
  drawRoundRect(ctx, x + 20, y + 22, 4, h - 44, 3, hexToRgba(colors.accent, 0.86));

  ctx.textAlign = 'left';
  setCanvasTracking(ctx, '3px');
  setCanvasFont(ctx, 800, 18);
  ctx.fillStyle = colors.muted;
  ctx.fillText(item.label, x + 44, y + 46);
  setCanvasTracking(ctx, '0px');

  let size = 56;
  do {
    setCanvasFont(ctx, 900, size);
    size -= 2;
  } while (ctx.measureText(item.value).width > w - 66 && size > 32);

  ctx.fillStyle = colors.text;
  ctx.fillText(item.value, x + 44, y + h - 32);
}

function drawSoftCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  color: string,
  alpha: number,
) {
  const glow = ctx.createRadialGradient(x, y, 0, x, y, radius);
  glow.addColorStop(0, hexToRgba(color, alpha));
  glow.addColorStop(1, hexToRgba(color, 0));
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function drawAppLogo(ctx: CanvasRenderingContext2D, x: number, y: number, size: number) {
  const r = size / 2;
  const cx = x + r;
  const cy = y + r;

  ctx.save();
  ctx.shadowColor = 'rgba(0,0,0,0.18)';
  ctx.shadowBlur = size * 0.16;
  ctx.shadowOffsetY = size * 0.07;

  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.clip();

  const left = ctx.createLinearGradient(x, y, cx, y + size);
  left.addColorStop(0, '#45E6D6');
  left.addColorStop(0.54, '#2EC4B6');
  left.addColorStop(1, '#1A9E92');
  ctx.fillStyle = left;
  ctx.fillRect(x, y, r, size);

  const right = ctx.createLinearGradient(cx, y, x + size, y + size);
  right.addColorStop(0, '#5BA0FF');
  right.addColorStop(0.54, '#3A86FF');
  right.addColorStop(1, '#2A6ED9');
  ctx.fillStyle = right;
  ctx.fillRect(cx, y, r, size);

  const shade = ctx.createRadialGradient(cx, y + r * 0.3, r * 0.2, cx, cy, r);
  shade.addColorStop(0.7, 'rgba(0,0,0,0)');
  shade.addColorStop(1, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = shade;
  ctx.fillRect(x, y, size, size);

  ctx.strokeStyle = 'rgba(255,255,255,0.72)';
  ctx.lineWidth = Math.max(1.2, size * 0.018);
  ctx.beginPath();
  ctx.moveTo(cx, y + size * 0.08);
  ctx.lineTo(cx, y + size * 0.92);
  ctx.stroke();

  ctx.shadowColor = 'transparent';
  ctx.fillStyle = '#ffffff';

  const barY = cy;
  const barX = x + size * 0.15;
  const barW = size * 0.31;
  const barH = size * 0.04;
  drawRoundRect(ctx, barX, barY - barH / 2, barW, barH, barH / 2, '#ffffff');
  drawRoundRect(ctx, x + size * 0.12, y + size * 0.34, size * 0.055, size * 0.32, size * 0.014, '#ffffff');
  drawRoundRect(ctx, x + size * 0.43, y + size * 0.34, size * 0.055, size * 0.32, size * 0.014, '#ffffff');
  drawRoundRect(ctx, x + size * 0.08, y + size * 0.39, size * 0.038, size * 0.22, size * 0.01, '#ffffff');
  drawRoundRect(ctx, x + size * 0.49, y + size * 0.39, size * 0.038, size * 0.22, size * 0.01, '#ffffff');

  ctx.beginPath();
  ctx.moveTo(x + size * 0.72, y + size * 0.68);
  ctx.bezierCurveTo(x + size * 0.87, y + size * 0.62, x + size * 0.9, y + size * 0.49, x + size * 0.82, y + size * 0.36);
  ctx.bezierCurveTo(x + size * 0.76, y + size * 0.26, x + size * 0.62, y + size * 0.3, x + size * 0.58, y + size * 0.42);
  ctx.bezierCurveTo(x + size * 0.53, y + size * 0.56, x + size * 0.62, y + size * 0.65, x + size * 0.72, y + size * 0.68);
  ctx.fill();

  ctx.strokeStyle = 'rgba(58,134,255,0.18)';
  ctx.lineWidth = Math.max(1, size * 0.014);
  ctx.beginPath();
  ctx.moveTo(x + size * 0.72, y + size * 0.66);
  ctx.lineTo(x + size * 0.72, y + size * 0.36);
  ctx.stroke();

  ctx.restore();
}

// ── Component ───────────────────────────────────────────────────────────────
export function Compartilhar() {
  const { state } = useAppContext();
  const { playSound } = useSoundContext();
  const { entitlements, openUpgrade } = useBilling();
  const canRemoveWatermark = entitlements.removeShareWatermark;
  const [msg, setMsg] = useState('Estou transformando minha vida! 🌱');
  const activeThemeId = state.customization?.themeId || 'default';
  const [selectedTheme, setSelectedTheme] = useState<keyof typeof THEMES>(
    activeThemeId in THEMES ? activeThemeId as keyof typeof THEMES : 'default'
  );
  const [format, setFormat] = useState<CardFormat>('story');
  const [cardMode, setCardMode] = useState<CardMode>('dark');
  const [removeBranding, setRemoveBranding] = useState(false);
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
    if (!entitlements.premiumShareTemplates && !FREE_SHARE_THEME_IDS.has(selectedTheme as string)) {
      setSelectedTheme('default');
    }
  }, [entitlements.premiumShareTemplates, selectedTheme]);

  useEffect(() => {
    if (!canRemoveWatermark && removeBranding) {
      setRemoveBranding(false);
    }
  }, [canRemoveWatermark, removeBranding]);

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
      canvas.width = W;
      canvas.height = H;

      const theme = THEMES[selectedTheme];
      const colors = cardMode === 'dark' ? theme.dark : theme.light;
      const ac = colors.primary;
      const ac2 = colors.secondary;
      const accent = colors.accent;
      const tx = colors.text;
      const bg = solidHex(colors.bg);
      const cardBg = solidHex(colors.card);
      const muted = hexToRgba(tx, cardMode === 'dark' ? 0.64 : 0.58);
      const quiet = hexToRgba(tx, cardMode === 'dark' ? 0.32 : 0.26);
      const surface = hexToRgba(cardBg, cardMode === 'dark' ? 0.72 : 0.92);
      const surfaceSoft = hexToRgba(cardBg, cardMode === 'dark' ? 0.46 : 0.68);
      const border = hexToRgba(ac, cardMode === 'dark' ? 0.26 : 0.18);
      const track = hexToRgba(ac, cardMode === 'dark' ? 0.2 : 0.12);
      const panelShadow = cardMode === 'dark' ? 'rgba(0,0,0,0.28)' : 'rgba(20,31,50,0.14)';
      const fineBorder = hexToRgba(tx, cardMode === 'dark' ? 0.1 : 0.12);
      const innerStroke = hexToRgba(tx, cardMode === 'dark' ? 0.08 : 0.16);
      const panelFill = (x: number, y: number, w: number, h: number, alphaBoost = 0) => {
        const fill = ctx.createLinearGradient(x, y, x + w, y + h);
        fill.addColorStop(0, hexToRgba(cardBg, cardMode === 'dark' ? 0.86 + alphaBoost : 0.96));
        fill.addColorStop(0.52, hexToRgba(cardBg, cardMode === 'dark' ? 0.72 + alphaBoost : 0.9));
        fill.addColorStop(1, hexToRgba(bg, cardMode === 'dark' ? 0.54 + alphaBoost : 0.72));
        return fill;
      };

      const bgGradient = ctx.createLinearGradient(0, 0, W, H);
      bgGradient.addColorStop(0, bg);
      bgGradient.addColorStop(0.58, hexToRgba(cardBg, cardMode === 'dark' ? 0.95 : 0.98));
      bgGradient.addColorStop(1, bg);
      ctx.fillStyle = bgGradient;
      ctx.fillRect(0, 0, W, H);

      if (bgImgRef.current) drawCoverImage(ctx, bgImgRef.current, W, H, cardMode === 'dark' ? 0.1 : 0.07);

      drawSoftCircle(ctx, W * 0.08, H * 0.13, isStory ? 520 : 360, ac, cardMode === 'dark' ? 0.13 : 0.08);
      drawSoftCircle(ctx, W * 0.92, H * 0.7, isStory ? 620 : 420, ac2, cardMode === 'dark' ? 0.12 : 0.08);
      drawSoftCircle(ctx, W * 0.68, H * 0.24, isStory ? 400 : 260, accent, cardMode === 'dark' ? 0.08 : 0.06);

      const bandA = ctx.createLinearGradient(0, 0, W, 0);
      bandA.addColorStop(0, hexToRgba(ac, 0));
      bandA.addColorStop(0.42, hexToRgba(ac, cardMode === 'dark' ? 0.16 : 0.1));
      bandA.addColorStop(1, hexToRgba(ac2, cardMode === 'dark' ? 0.18 : 0.12));
      drawDiagonalBand(ctx, W * 0.72, H * 0.14, W * 1.2, isStory ? 190 : 148, -0.22, bandA);

      const bandB = ctx.createLinearGradient(0, 0, W, 0);
      bandB.addColorStop(0, hexToRgba(accent, cardMode === 'dark' ? 0.14 : 0.1));
      bandB.addColorStop(1, hexToRgba(ac2, 0));
      drawDiagonalBand(ctx, W * 0.22, H * 0.86, W * 1.04, isStory ? 180 : 130, -0.22, bandB);

      const vignette = ctx.createRadialGradient(W * 0.5, H * 0.42, 0, W * 0.5, H * 0.42, H * 0.72);
      vignette.addColorStop(0, 'rgba(255,255,255,0)');
      vignette.addColorStop(1, cardMode === 'dark' ? 'rgba(0,0,0,0.22)' : 'rgba(255,255,255,0.38)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, W, H);

      ctx.strokeStyle = hexToRgba(tx, cardMode === 'dark' ? 0.018 : 0.026);
      ctx.lineWidth = 1;
      for (let x = 0; x <= W; x += 96) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 0; y <= H; y += 96) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      const metrics = [
        { value: `${stats.streak}d`, label: 'SEQUÊNCIA' },
        { value: `${state.xp}`, label: 'XP TOTAL' },
        { value: `${stats.lIdx + 1}`, label: 'NÍVEL' },
        { value: `${stats.workoutCount}`, label: 'TREINOS' },
      ];

      const drawHeader = (margin: number, y: number, compact = false) => {
        const logoSize = compact ? 70 : 76;
        const headerW = compact ? 408 : 454;
        const headerH = compact ? 84 : 92;
        const headerFill = ctx.createLinearGradient(margin, y, margin + headerW, y + headerH);
        headerFill.addColorStop(0, hexToRgba(cardBg, cardMode === 'dark' ? 0.62 : 0.72));
        headerFill.addColorStop(1, hexToRgba(bg, cardMode === 'dark' ? 0.36 : 0.62));
        drawElevatedRoundRect(ctx, margin, y, headerW, headerH, headerH / 2, headerFill, fineBorder, 1.1, panelShadow, 18);
        drawAppLogo(ctx, margin + 10, y + (headerH - logoSize) / 2, logoSize);
        ctx.textAlign = 'left';
        setCanvasTracking(ctx, '0px');
        setCanvasFont(ctx, 900, compact ? 27 : 30);
        ctx.fillStyle = tx;
        ctx.fillText('FlexoraMind', margin + logoSize + 28, y + (compact ? 39 : 43));
        setCanvasFont(ctx, 800, compact ? 15 : 16);
        setCanvasTracking(ctx, '2px');
        ctx.fillStyle = muted;
        ctx.fillText('JORNADA PESSOAL', margin + logoSize + 30, y + (compact ? 64 : 70));
        setCanvasTracking(ctx, '0px');
      };

      const drawProgressBar = (x: number, y: number, w: number, h: number) => {
        drawRoundRect(ctx, x, y, w, h, h / 2, track);
        const clampedPct = Math.max(0, Math.min(100, stats.overallPct));
        const fillW = Math.max(h, (w * clampedPct) / 100);
        const fill = ctx.createLinearGradient(x, y, x + w, y);
        fill.addColorStop(0, ac);
        fill.addColorStop(1, ac2);
        if (clampedPct > 0) {
          drawRoundRect(ctx, x, y, fillW, h, h / 2, fill);
        }
      };

      const tileColors = { accent: ac, text: tx, muted, surface: surfaceSoft, border };
      ctx.textBaseline = 'alphabetic';

      if (isStory) {
        const m = 72;
        const contentW = W - m * 2;
        const pad = 48;
        drawHeader(m, 76);

        // Title
        setCanvasFont(ctx, 900, 68);
        ctx.fillStyle = tx;
        ctx.save();
        ctx.shadowColor = cardMode === 'dark' ? 'rgba(0,0,0,0.26)' : 'rgba(15,23,42,0.1)';
        ctx.shadowBlur = 10;
        ctx.shadowOffsetY = 4;
        drawWrappedText(ctx, 'Minha Evolução', m + 24, 306, contentW - 96, 76, 2, 'left');
        ctx.restore();

        // Subtitle with user name
        const userName = state.name || 'Guerreiro';
        setCanvasFont(ctx, 600, 30);
        ctx.fillStyle = muted;
        drawWrappedText(ctx, `Jornada de ${userName} — constância que transforma.`, m + 24, 396, contentW - 96, 38, 2, 'left');

        // ── Progress Panel
        const panelY = 470;
        const panelH = 540;
        drawElevatedRoundRect(ctx, m, panelY, contentW, panelH, 46, panelFill(m, panelY, contentW, panelH), fineBorder, 1, panelShadow, 28);
        drawInnerStroke(ctx, m, panelY, contentW, panelH, 46, innerStroke);

        // Accent line
        const pLine = ctx.createLinearGradient(m + pad, panelY, m + pad + 200, panelY);
        pLine.addColorStop(0, ac);
        pLine.addColorStop(1, hexToRgba(ac2, 0.4));
        drawRoundRect(ctx, m + pad, panelY + pad - 4, 200, 4, 2, pLine);

        setCanvasTracking(ctx, '4px');
        setCanvasFont(ctx, 900, 21);
        ctx.fillStyle = ac;
        ctx.fillText('PROGRESSO DO CICLO', m + pad, panelY + 82);
        setCanvasTracking(ctx, '0px');

        setCanvasFont(ctx, 900, 160);
        ctx.fillStyle = tx;
        ctx.fillText(`${stats.overallPct}%`, m + pad, panelY + 246);

        setCanvasFont(ctx, 700, 30);
        ctx.fillStyle = muted;
        ctx.fillText(`${stats.overallCompleted} de ${stats.daysInMonth} dias concluídos`, m + pad + 4, panelY + 298);

        // Ring
        const ringCx = m + contentW - 220;
        const ringCy = panelY + 218;
        const ringR = 110;
        drawSoftCircle(ctx, ringCx, ringCy, ringR * 0.78, ac2, cardMode === 'dark' ? 0.08 : 0.06);
        drawProgressRing(ctx, ringCx, ringCy, ringR, stats.overallPct, ac, ac2, track, 22);
        setCanvasFont(ctx, 900, 40);
        ctx.fillStyle = tx;
        ctx.textAlign = 'center';
        ctx.fillText(`${stats.overallPct}%`, ringCx, ringCy + 14);
        setCanvasFont(ctx, 700, 16);
        ctx.fillStyle = quiet;
        setCanvasTracking(ctx, '3px');
        ctx.fillText('TOTAL', ringCx, ringCy + 46);
        setCanvasTracking(ctx, '0px');

        drawProgressBar(m + pad, panelY + 366, contentW - pad * 2, 18);

        // Level badge
        const lvY = panelY + 414;
        const lvW = contentW - pad * 2;
        const levelFill = ctx.createLinearGradient(m + pad, lvY, m + pad + lvW, lvY + 68);
        levelFill.addColorStop(0, hexToRgba(ac, cardMode === 'dark' ? 0.18 : 0.1));
        levelFill.addColorStop(1, hexToRgba(ac2, cardMode === 'dark' ? 0.12 : 0.08));
        drawRoundRect(ctx, m + pad, lvY, lvW, 68, 26, levelFill, border, 1);
        drawInnerStroke(ctx, m + pad, lvY, lvW, 68, 26, innerStroke);
        ctx.textAlign = 'left';
        setCanvasFont(ctx, 800, 27);
        ctx.fillStyle = ac;
        ctx.fillText(`Nível ${stats.lIdx + 1}`, m + pad + 28, lvY + 44);
        setCanvasFont(ctx, 700, 27);
        ctx.fillStyle = tx;
        ctx.fillText(trimToWidth(ctx, stats.lv.name, lvW - 200), m + pad + 160, lvY + 44);

        // ── Metric Tiles
        setCanvasTracking(ctx, '4px');
        setCanvasFont(ctx, 900, 19);
        ctx.fillStyle = ac;
        ctx.textAlign = 'left';
        ctx.fillText('SEUS NÚMEROS', m + 24, 1048);
        setCanvasTracking(ctx, '0px');

        const tileY = 1074;
        const tileGap = 24;
        const tileW = (contentW - tileGap) / 2;
        const tileH = 144;
        metrics.forEach((item, index) => {
          const col = index % 2;
          const row = Math.floor(index / 2);
          drawMetricTile(ctx, item, m + col * (tileW + tileGap), tileY + row * (tileH + tileGap), tileW, tileH, tileColors);
        });

        // ── Quote Panel
        const quoteY = 1438;
        const quoteH = 270;
        drawElevatedRoundRect(ctx, m, quoteY, contentW, quoteH, 42, panelFill(m, quoteY, contentW, quoteH), fineBorder, 1, panelShadow, 22);
        drawInnerStroke(ctx, m, quoteY, contentW, quoteH, 42, innerStroke);

        const qLine = ctx.createLinearGradient(m + pad, quoteY, m + pad + 160, quoteY);
        qLine.addColorStop(0, ac);
        qLine.addColorStop(1, hexToRgba(ac2, 0.4));
        drawRoundRect(ctx, m + pad, quoteY + pad - 6, 160, 4, 2, qLine);

        setCanvasFont(ctx, 900, 94);
        ctx.fillStyle = hexToRgba(ac, cardMode === 'dark' ? 0.1 : 0.08);
        ctx.textAlign = 'right';
        ctx.fillText('\u201D', m + contentW - 42, quoteY + 108);
        setCanvasTracking(ctx, '4px');
        setCanvasFont(ctx, 900, 18);
        ctx.fillStyle = ac;
        ctx.textAlign = 'left';
        ctx.fillText('MENSAGEM', m + pad, quoteY + 76);
        setCanvasTracking(ctx, '0px');
        setCanvasFont(ctx, 700, 38);
        ctx.fillStyle = tx;
        drawWrappedText(ctx, `\u201C${msg}\u201D`, m + pad, quoteY + 128, contentW - pad * 2, 50, 3, 'left');

        // ── Footer
        if (!removeBranding || !canRemoveWatermark) {
          const footY = H - 148;
          drawElevatedRoundRect(ctx, m, footY, contentW, 82, 28, panelFill(m, footY, contentW, 82, -0.08), fineBorder, 1, panelShadow, 12);
          drawAppLogo(ctx, m + 18, footY + 10, 62);
          ctx.textAlign = 'left';
          setCanvasFont(ctx, 900, 23);
          ctx.fillStyle = tx;
          ctx.fillText('FlexoraMind', m + 92, footY + 36);
          setCanvasFont(ctx, 700, 16);
          ctx.fillStyle = muted;
          ctx.fillText('progresso, corpo e mente', m + 94, footY + 58);
          ctx.textAlign = 'right';
          setCanvasTracking(ctx, '4px');
          setCanvasFont(ctx, 900, 18);
          ctx.fillStyle = ac;
          ctx.fillText('FLEXORAMIND.APP', W - m - 32, footY + 48);
          setCanvasTracking(ctx, '0px');
        }
      } else {
        const m = 64;
        const contentW = W - m * 2;
        const pad = 44;
        drawHeader(m, 56, true);

        // Progress panel
        const panelY = 156;
        const panelH = 488;
        drawElevatedRoundRect(ctx, m, panelY, contentW, panelH, 44, panelFill(m, panelY, contentW, panelH), fineBorder, 1.1, panelShadow, 26);
        drawInnerStroke(ctx, m, panelY, contentW, panelH, 44, innerStroke);

        // Accent line
        const sqPLine = ctx.createLinearGradient(m + pad, panelY, m + pad + 180, panelY);
        sqPLine.addColorStop(0, ac);
        sqPLine.addColorStop(1, hexToRgba(ac2, 0.4));
        drawRoundRect(ctx, m + pad, panelY + pad - 4, 180, 4, 2, sqPLine);

        ctx.textAlign = 'left';
        setCanvasTracking(ctx, '4px');
        setCanvasFont(ctx, 900, 19);
        ctx.fillStyle = ac;
        ctx.fillText('PROGRESSO DO CICLO', m + pad, panelY + 72);
        setCanvasTracking(ctx, '0px');

        setCanvasFont(ctx, 900, 130);
        ctx.fillStyle = tx;
        ctx.fillText(`${stats.overallPct}%`, m + pad, panelY + 210);

        setCanvasFont(ctx, 700, 27);
        ctx.fillStyle = muted;
        ctx.fillText(`${stats.overallCompleted} de ${stats.daysInMonth} dias concluídos`, m + pad + 4, panelY + 258);

        // Ring
        const sqRingCx = m + contentW - 190;
        const sqRingCy = panelY + 230;
        drawSoftCircle(ctx, sqRingCx, sqRingCy, 96, ac2, cardMode === 'dark' ? 0.06 : 0.05);
        drawProgressRing(ctx, sqRingCx, sqRingCy, 124, stats.overallPct, ac, ac2, track, 24);
        ctx.textAlign = 'center';
        setCanvasFont(ctx, 900, 42);
        ctx.fillStyle = tx;
        ctx.fillText(`${stats.overallPct}%`, sqRingCx, sqRingCy + 14);
        setCanvasFont(ctx, 700, 15);
        ctx.fillStyle = quiet;
        setCanvasTracking(ctx, '3px');
        ctx.fillText('TOTAL', sqRingCx, sqRingCy + 46);
        setCanvasTracking(ctx, '0px');

        // Progress bar (wider — stops before ring column)
        const sqBarW = sqRingCx - 124 - (m + pad) - 16;
        drawProgressBar(m + pad, panelY + 310, sqBarW, 18);

        // Level badge (same width as bar)
        const sqLvY = panelY + 358;
        const sqLvFill = ctx.createLinearGradient(m + pad, sqLvY, m + pad + sqBarW, sqLvY + 62);
        sqLvFill.addColorStop(0, hexToRgba(ac, cardMode === 'dark' ? 0.18 : 0.1));
        sqLvFill.addColorStop(1, hexToRgba(ac2, cardMode === 'dark' ? 0.12 : 0.08));
        drawRoundRect(ctx, m + pad, sqLvY, sqBarW, 62, 24, sqLvFill, border, 1.1);
        drawInnerStroke(ctx, m + pad, sqLvY, sqBarW, 62, 24, innerStroke);
        ctx.textAlign = 'left';
        setCanvasFont(ctx, 800, 23);
        ctx.fillStyle = ac;
        ctx.fillText(`Nível ${stats.lIdx + 1}`, m + pad + 24, sqLvY + 40);
        setCanvasFont(ctx, 700, 23);
        ctx.fillStyle = tx;
        ctx.fillText(trimToWidth(ctx, stats.lv.name, sqBarW - 180), m + pad + 148, sqLvY + 40);

        // User name context
        setCanvasFont(ctx, 600, 20);
        ctx.fillStyle = muted;
        const sqUserName = state.name || 'Guerreiro';
        ctx.fillText(`Jornada de ${sqUserName}`, m + pad, panelY + panelH - 26);

        // Metric tiles
        const tileGap = 16;
        const tileW = (contentW - tileGap * 3) / 4;
        const sqTileY = panelY + panelH + 22;
        metrics.forEach((item, index) => {
          drawMetricTile(ctx, item, m + index * (tileW + tileGap), sqTileY, tileW, 128, tileColors);
        });

        // Quote panel
        const sqQuoteY = sqTileY + 128 + 20;
        const sqQuoteH = 142;
        drawElevatedRoundRect(ctx, m, sqQuoteY, contentW, sqQuoteH, 34, panelFill(m, sqQuoteY, contentW, sqQuoteH), fineBorder, 1.1, panelShadow, 18);
        drawInnerStroke(ctx, m, sqQuoteY, contentW, sqQuoteH, 34, innerStroke);

        setCanvasFont(ctx, 900, 52);
        ctx.fillStyle = hexToRgba(ac, cardMode === 'dark' ? 0.1 : 0.08);
        ctx.textAlign = 'right';
        ctx.fillText('\u201D', m + contentW - 32, sqQuoteY + 62);

        ctx.textAlign = 'left';
        setCanvasFont(ctx, 700, 29);
        ctx.fillStyle = tx;
        drawWrappedText(ctx, `\u201C${msg}\u201D`, m + pad, sqQuoteY + 52, contentW - pad * 2 - 28, 40, 2, 'left');

        // Footer branding
        if (!removeBranding || !canRemoveWatermark) {
          const sqFootY = sqQuoteY + sqQuoteH + 18;
          drawAppLogo(ctx, W / 2 - 100, sqFootY, 42);
          ctx.textAlign = 'left';
          setCanvasTracking(ctx, '5px');
          setCanvasFont(ctx, 900, 18);
          ctx.fillStyle = ac;
          ctx.fillText('FLEXORAMIND.APP', W / 2 - 46, sqFootY + 28);
          setCanvasTracking(ctx, '0px');
        }
      }

  }, [msg, selectedTheme, cardMode, format, state, stats, removeBranding, canRemoveWatermark]);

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
        {/* ── Image Panel ─────────────────────────────────────────────── */}
        <div className="col-span-1 lg:col-span-5 flex flex-col items-center order-1 lg:order-none">
          <div className="w-full max-w-[380px] relative">
            <div className="absolute inset-0 bg-gd/8 blur-[50px] rounded-full scale-90" />
            <div className={cn(glassCardClass, "p-4 relative z-10")}>
              {/* Top bar */}
              <div className="flex items-center justify-between mb-3 px-1">
                <span className="text-[9px] font-black tracking-[3px] uppercase text-gr flex items-center gap-1.5">
                  <Sparkles size={11} className="text-gd" /> Imagem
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
              onClick={() => { triggerHaptic('medium'); playSound('SUCCESS'); download(); }}
              className="flex-1 bg-cd border border-gl/20 hover:border-gd text-dk dark:text-white font-bold py-3.5 rounded-2xl transition-all flex items-center justify-center gap-2 text-sm active:scale-95 select-none"
            >
              <Download size={18} className="text-gm" /> Baixar
            </button>
            <button
              onClick={() => { triggerHaptic('success'); playSound('UI'); share(); }}
              className="flex-[1.6] bg-linear-to-r from-gd to-gm text-white font-black py-3.5 rounded-2xl shadow-lg shadow-gd/20 transition-all flex items-center justify-center gap-2 text-sm active:scale-95 hover:-translate-y-0.5 select-none"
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
                const isPremiumTemplate = !FREE_SHARE_THEME_IDS.has(id as string);
                const lockedTemplate = isPremiumTemplate && !entitlements.premiumShareTemplates;
                return (
                  <button
                    key={id}
                    onClick={() => {
                      playSound('UI');
                      if (lockedTemplate) {
                        openUpgrade('premium_share_templates', 'compartilhar');
                        return;
                      }
                      setSelectedTheme(id);
                    }}
                    className={cn(
                      "group relative flex flex-col items-center gap-2 p-2.5 rounded-2xl border-2 transition-all duration-200 active:scale-95",
                      isActive
                        ? "border-gd bg-gd/8 shadow-md"
                        : "border-transparent hover:border-gl/30 bg-black/2 dark:bg-white/3",
                      lockedTemplate && "opacity-65"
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
                      {lockedTemplate && (
                        <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                          <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center shadow-lg">
                            <Lock size={11} className="text-gd" strokeWidth={3} />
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

          <div className={cn(glassCardClass, "p-5 md:p-7 space-y-4")}>
            <label className="text-[10px] font-black text-dk dark:text-white uppercase tracking-[3px] flex items-center gap-2">
              <Lock size={13} className="text-gd" /> Marca do app
            </label>
            <button
              type="button"
              onClick={() => {
                playSound('UI');
                if (!canRemoveWatermark) {
                  openUpgrade('remove_share_watermark', 'compartilhar');
                  return;
                }
                setRemoveBranding(value => !value);
              }}
              className={cn(
                "w-full flex items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-all",
                removeBranding && canRemoveWatermark
                  ? "border-gd/40 bg-gd/10 text-gd"
                  : "border-gl/15 bg-black/3 dark:bg-white/4 text-gr dark:text-white/65"
              )}
            >
              <span className="text-xs font-black">
                {removeBranding && canRemoveWatermark ? 'Marca removida nos cards' : 'Manter marca FlexoraMind'}
              </span>
              {!canRemoveWatermark ? <Lock size={15} /> : <Check size={15} />}
            </button>
          </div>

          {/* Stats shown on card */}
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
