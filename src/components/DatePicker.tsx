import React, { useState, useRef, useEffect, useCallback } from 'react';
import { format, parseISO, isValid } from 'date-fns';
import { Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { createPortal } from 'react-dom';
import { useAppContext } from '../context/AppContext';

interface DatePickerProps {
  value: string;
  onChange: (date: string) => void;
  className?: string;
  placeholder?: string;
}

const MONTHS = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
];

const DAYS_IN_MONTH = (month: number, year: number) =>
  new Date(year, month + 1, 0).getDate();

function getDaysArray(month: number, year: number) {
  return Array.from({ length: DAYS_IN_MONTH(month, year) }, (_, i) => i + 1);
}

function getYearsArray() {
  const currentYear = new Date().getFullYear();
  const result = [];
  for (let y = currentYear; y >= 1900; y--) result.push(y);
  return result;
}

// ── Drum-Roll Column ──────────────────────────────────────────────────────────
interface DrumColumnProps {
  items: (string | number)[];
  selectedIndex: number;
  onSelect: (index: number) => void;
  itemHeight?: number;
}

function DrumColumn({ items, selectedIndex, onSelect, itemHeight = 56 }: DrumColumnProps) {
  const listRef = useRef<HTMLDivElement>(null);
  const isDragging = useRef(false);
  const startY = useRef(0);
  const startScrollTop = useRef(0);
  const animFrame = useRef<number>(0);

  // Scroll so selected item is centred in the 3-item window
  useEffect(() => {
    const el = listRef.current;
    if (!el) return;
    const target = selectedIndex * itemHeight;
    el.scrollTo({ top: target, behavior: 'smooth' });
  }, [selectedIndex, itemHeight]);

  const snapToNearest = useCallback(() => {
    const el = listRef.current;
    if (!el) return;
    const idx = Math.round(el.scrollTop / itemHeight);
    const clamped = Math.max(0, Math.min(idx, items.length - 1));
    el.scrollTo({ top: clamped * itemHeight, behavior: 'smooth' });
    onSelect(clamped);
  }, [itemHeight, items.length, onSelect]);

  // Touch / Mouse drag
  const handlePointerDown = (e: React.PointerEvent) => {
    const el = listRef.current;
    if (!el) return;
    isDragging.current = true;
    startY.current = e.clientY;
    startScrollTop.current = el.scrollTop;
    el.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!isDragging.current) return;
    const el = listRef.current;
    if (!el) return;
    const delta = startY.current - e.clientY;
    el.scrollTop = startScrollTop.current + delta;
  };

  const handlePointerUp = () => {
    isDragging.current = false;
    cancelAnimationFrame(animFrame.current);
    snapToNearest();
  };

  const handleScroll = () => {
    cancelAnimationFrame(animFrame.current);
    animFrame.current = requestAnimationFrame(() => {
      // debounce snap after scroll stop
      clearTimeout((handleScroll as any)._t);
      (handleScroll as any)._t = setTimeout(snapToNearest, 120);
    });
  };

  const visibleHeight = itemHeight * 3;

  // Card background — matches Onboarding `bg-black/30 backdrop-blur-[40px]`
  const CARD_BG = 'rgba(0,0,0,0.30)';

  return (
    <div className="relative flex-1 select-none" style={{ height: visibleHeight }}>
      {/* Selection highlight bar — matches Onboarding input: bg-white/5 border-white/10 */}
      <div
        className="pointer-events-none absolute inset-x-0 z-10"
        style={{
          top: itemHeight,
          height: itemHeight,
          background: 'rgba(255,255,255,0.05)',
          borderTop: '1px solid rgba(255,255,255,0.10)',
          borderBottom: '1px solid rgba(255,255,255,0.10)',
          borderRadius: 14,
        }}
      />

      {/* Fade masks — match card background exactly so edges look seamless */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20" style={{
        height: itemHeight,
        background: `linear-gradient(to bottom, ${CARD_BG} 20%, transparent 100%)`,
      }} />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20" style={{
        height: itemHeight,
        background: `linear-gradient(to top, ${CARD_BG} 20%, transparent 100%)`,
      }} />

      <div
        ref={listRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onScroll={handleScroll}
        className="absolute inset-0 overflow-y-scroll no-scrollbar cursor-grab active:cursor-grabbing"
        style={{ scrollSnapType: 'y mandatory' }}
      >
        {/* Top padding so first item can centre */}
        <div style={{ height: itemHeight }} />
        {items.map((item, idx) => {
          const distance = Math.abs(idx - selectedIndex);
          const opacity = distance === 0 ? 1 : distance === 1 ? 0.45 : 0.15;
          const scale = distance === 0 ? 1 : distance === 1 ? 0.9 : 0.8;
          const isActive = distance === 0;
          return (
            <div
              key={idx}
              role="button"
              tabIndex={0}
              onClick={() => {
                onSelect(idx);
                const el = listRef.current;
                if (el) el.scrollTo({ top: idx * itemHeight, behavior: 'smooth' });
              }}
              style={{
                height: itemHeight,
                opacity,
                transform: `scale(${scale})`,
                transition: 'opacity 0.18s ease, transform 0.18s ease',
                scrollSnapAlign: 'center',
              }}
              className={cn(
                'flex items-center justify-center cursor-pointer tracking-wide',
                isActive
                  ? 'text-white font-bold text-[18px] letter-spacing-tight'
                  : 'text-white/70 font-medium text-[14px]'
              )}
            >
              {typeof item === 'number' && item < 10 ? `0${item}` : item}
            </div>
          );
        })}
        {/* Bottom padding so last item can centre */}
        <div style={{ height: itemHeight }} />
      </div>
    </div>
  );
}

// ── Main DatePicker ────────────────────────────────────────────────────────────
export function DatePicker({ value, onChange, className, placeholder = 'Selecionar data' }: DatePickerProps) {
  const { state } = useAppContext();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const parsedValue = value ? parseISO(value) : null;
  const validParsed = parsedValue && isValid(parsedValue) ? parsedValue : null;

  const today = new Date();
  const initDay   = validParsed ? validParsed.getDate() - 1 : today.getDate() - 1;
  const initMonth = validParsed ? validParsed.getMonth()     : 5; // June default for DOB
  const initYear  = validParsed ? today.getFullYear() - validParsed.getFullYear() : 18; // 18 years ago as default

  // We store indices into our arrays
  const [dayIdx,   setDayIdx]   = useState(initDay);
  const [monthIdx, setMonthIdx] = useState(initMonth);
  const [yearIdx,  setYearIdx]  = useState(initYear);

  const years = getYearsArray();
  const currentThemeId = state.customization?.themeId || 'default';
  const isSolidDefaultTheme = currentThemeId === 'default';

  // Recompute days when month/year changes
  const selectedYear  = years[yearIdx]  ?? today.getFullYear();
  const selectedMonth = monthIdx;    // 0-based
  const days = getDaysArray(selectedMonth, selectedYear);

  // Clamp dayIdx if the month has fewer days
  const safeDayIdx = Math.min(dayIdx, days.length - 1);

  const handleOpen = () => {
    if (validParsed) {
      const yIdx = years.indexOf(validParsed.getFullYear());
      setDayIdx(validParsed.getDate() - 1);
      setMonthIdx(validParsed.getMonth());
      setYearIdx(yIdx >= 0 ? yIdx : 18);
    } else {
      setDayIdx(today.getDate() - 1);
      setMonthIdx(5);
      setYearIdx(18);
    }
    setIsOpen(true);
  };

  const handleConfirm = () => {
    const d = days[safeDayIdx];
    const m = selectedMonth + 1;
    const y = selectedYear;
    const str = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    onChange(str);
    setIsOpen(false);
  };



  const displayLabel = validParsed ? format(validParsed, 'dd / MM / yyyy') : null;

  return (
    <div className="relative w-full" ref={containerRef}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={handleOpen}
        className={cn(
          'w-full flex items-center justify-between transition-all font-medium text-left',
          className
        )}
      >
        <span className={cn('truncate', !displayLabel && 'text-white/30')}>
          {displayLabel ?? placeholder}
        </span>
        <CalendarIcon size={18} className={isOpen ? 'text-gl' : 'text-white/30'} />
      </button>

      {/* Modal */}
      {typeof document !== 'undefined' ? createPortal(
        <AnimatePresence>
          {isOpen && (
            <div className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center sm:p-6" style={{ position: 'fixed', isolation: 'isolate' }}>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-md theme-overlay-backdrop"
            />

            {/* Card */}
            <motion.div
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 40 }}
              transition={{ type: 'spring', stiffness: 380, damping: 32 }}
              className="relative w-full max-w-md rounded-t-[2.5rem] sm:rounded-[2rem] overflow-hidden theme-frosted-surface"
              style={{
                background: isSolidDefaultTheme ? undefined : 'rgba(0,0,0,0.30)',
                backdropFilter: isSolidDefaultTheme ? 'none' : 'blur(40px)',
                WebkitBackdropFilter: isSolidDefaultTheme ? 'none' : 'blur(40px)',
                border: isSolidDefaultTheme ? undefined : '1px solid rgba(255,255,255,0.10)',
                boxShadow: isSolidDefaultTheme ? undefined : '0 32px 80px rgba(0,0,0,0.5)',
              }}
            >
              {/* Handle */}
              <div className="flex justify-center pt-3 pb-1 sm:hidden">
                <div className="w-10 h-1 rounded-full bg-white/20" />
              </div>

              {/* Title */}
              <div className="px-6 pt-4 pb-2 text-center">
                <p className="text-[11px] font-black uppercase tracking-[0.2em] text-white/40">
                  Data de Nascimento
                </p>
              </div>

              {/* Drums */}
              <div className="flex items-center px-4 pb-3 gap-2" style={{ height: 56 * 3 }}
              >
                {/* Day — narrow */}
                <div className="w-16 shrink-0 rounded-2xl overflow-hidden">
                  <DrumColumn
                    items={days}
                    selectedIndex={safeDayIdx}
                    onSelect={i => setDayIdx(i)}
                  />
                </div>

                {/* Separator */}
                <span
                  className="shrink-0 text-white/15 font-light pointer-events-none"
                  style={{ fontSize: 22, lineHeight: 1, alignSelf: 'center', marginBottom: 2 }}
                >·</span>

                {/* Month — wide */}
                <div className="flex-1 rounded-2xl overflow-hidden">
                  <DrumColumn
                    items={MONTHS}
                    selectedIndex={monthIdx}
                    onSelect={i => setMonthIdx(i)}
                  />
                </div>

                {/* Separator */}
                <span
                  className="shrink-0 text-white/15 font-light pointer-events-none"
                  style={{ fontSize: 22, lineHeight: 1, alignSelf: 'center', marginBottom: 2 }}
                >·</span>

                {/* Year — medium */}
                <div className="w-20 shrink-0 rounded-2xl overflow-hidden">
                  <DrumColumn
                    items={years}
                    selectedIndex={yearIdx}
                    onSelect={i => setYearIdx(i)}
                  />
                </div>
              </div>

              {/* Preview */}
              <div className="mx-6 mb-4 py-3 rounded-2xl text-center"
                style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.10)' }}>
                <p className="text-white/80 text-sm font-bold tracking-wide">
                  {String(days[safeDayIdx]).padStart(2, '0')} de {MONTHS[selectedMonth]} de {selectedYear}
                </p>
              </div>

              {/* Actions */}
              <div className="flex gap-3 px-6 pb-6">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="flex-1 py-3.5 rounded-full text-sm font-bold text-white transition-all hover:bg-white/20"
                  style={{ background: 'rgba(255,255,255,0.10)', border: '1px solid rgba(255,255,255,0.10)' }}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  className="flex-[2] py-3.5 rounded-full text-sm font-black text-dk transition-all"
                  style={{
                    background: 'linear-gradient(to bottom, #2EC4B6, #3A86FF)',
                    boxShadow: '0 4px 20px rgba(58,134,255,0.35)',
                  }}
                >
                  Confirmar
                </button>
              </div>
            </motion.div>
          </div>
        )}
        </AnimatePresence>,
        document.body
      ) : null}
    </div>
  );
}
