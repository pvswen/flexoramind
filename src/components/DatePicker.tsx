import React, { useState, useRef, useEffect } from 'react';
import { format, addMonths, subMonths, addYears, subYears, startOfMonth, endOfMonth, startOfWeek, endOfWeek, isSameMonth, isSameDay, addDays, parseISO, isValid, isAfter, startOfDay } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { ChevronLeft, ChevronRight, Calendar as CalendarIcon } from 'lucide-react';
import { cn } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';

interface DatePickerProps {
  value: string;
  onChange: (date: string) => void;
  className?: string;
  placeholder?: string;
}

type ViewState = 'days' | 'months' | 'years';

export function DatePicker({ value, onChange, className, placeholder = 'Selecione uma data' }: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [view, setView] = useState<ViewState>('days');
  const [tempSelectedDate, setTempSelectedDate] = useState<Date | null>(null);
  
  const parsedValue = value ? parseISO(value) : null;
  const initialDate = parsedValue && isValid(parsedValue) ? parsedValue : new Date();
  
  const [currentDate, setCurrentDate] = useState(initialDate);
  const [yearPage, setYearPage] = useState(Math.floor(initialDate.getFullYear() / 20) * 20);
  
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleOpen = () => {
    const dateToUse = parsedValue && isValid(parsedValue) ? parsedValue : new Date();
    setTempSelectedDate(parsedValue && isValid(parsedValue) ? parsedValue : null);
    setCurrentDate(dateToUse);
    setYearPage(Math.floor(dateToUse.getFullYear() / 20) * 20);
    setView('days');
    setIsOpen(true);
  };

  const handleDateSelect = (day: Date) => {
    setTempSelectedDate(day);
  };

  const handleConfirm = () => {
    if (tempSelectedDate) {
      onChange(format(tempSelectedDate, 'yyyy-MM-dd'));
    }
    setIsOpen(false);
  };

  const renderHeader = () => {
    return (
      <div className="flex justify-between items-center mb-4 px-2">
        <motion.button
          type="button"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            if (view === 'days') setCurrentDate(subMonths(currentDate, 1));
            else if (view === 'months') setCurrentDate(subYears(currentDate, 1));
            else setYearPage(yearPage - 20);
          }}
          className="p-1.5 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors text-gray-500 dark:text-white/70 hover:text-dk dark:hover:text-white"
        >
          <ChevronLeft size={18} />
        </motion.button>
        
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => {
            if (view === 'days') setView('months');
            else if (view === 'months') {
              setYearPage(Math.floor(currentDate.getFullYear() / 20) * 20);
              setView('years');
            }
          }}
          className="font-bold text-sm text-dk dark:text-white bg-cd/50 dark:bg-white/10 border border-dk/10 dark:border-white/10 px-4 py-2 rounded-xl shadow-sm hover:bg-cd dark:hover:bg-white/20 transition-all flex items-center gap-2"
        >
          {view === 'days' && format(currentDate, 'MMMM yyyy', { locale: ptBR })}
          {view === 'months' && format(currentDate, 'yyyy')}
          {view === 'years' && `${yearPage} - ${yearPage + 19}`}
        </motion.button>

        <motion.button
          type="button"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => {
            if (view === 'days') setCurrentDate(addMonths(currentDate, 1));
            else if (view === 'months') setCurrentDate(addYears(currentDate, 1));
            else setYearPage(yearPage + 20);
          }}
          className="p-1.5 hover:bg-gray-100 dark:hover:bg-white/10 rounded-lg transition-colors text-gray-500 dark:text-white/70 hover:text-dk dark:hover:text-white"
        >
          <ChevronRight size={18} />
        </motion.button>
      </div>
    );
  };

  const renderDays = () => {
    const monthStart = startOfMonth(currentDate);
    const monthEnd = endOfMonth(monthStart);
    const startDate = startOfWeek(monthStart);
    const endDate = endOfWeek(monthEnd);

    const dateFormat = "d";
    const rows = [];
    let days = [];
    let day = startDate;
    let formattedDate = "";

    const weekDays = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

    while (day <= endDate) {
      for (let i = 0; i < 7; i++) {
        formattedDate = format(day, dateFormat);
        const cloneDay = day;
        const isSelected = tempSelectedDate && isSameDay(day, tempSelectedDate);
        const isCurrentMonth = isSameMonth(day, monthStart);
        const isToday = isSameDay(day, new Date());
        const isFutureDate = isAfter(startOfDay(day), startOfDay(new Date()));

        days.push(
          <motion.button
            type="button"
            key={day.toString()}
            whileHover={!isFutureDate ? { scale: 1.1 } : {}}
            whileTap={!isFutureDate ? { scale: 0.9 } : {}}
            onClick={() => !isFutureDate && handleDateSelect(cloneDay)}
            disabled={isFutureDate}
            className={cn(
              "aspect-square flex items-center justify-center text-xs font-medium rounded-full transition-all",
              !isCurrentMonth ? "text-gray-300 dark:text-white/20" : "text-gray-700 dark:text-white/80",
              !isFutureDate && !isSelected && "hover:bg-gray-100 dark:hover:bg-white/10",
              isSelected && "bg-gl text-dk font-bold hover:bg-gl",
              isToday && !isSelected && "border border-gl text-gl",
              isFutureDate && "opacity-30 cursor-not-allowed"
            )}
          >
            {formattedDate}
          </motion.button>
        );
        day = addDays(day, 1);
      }
      rows.push(
        <div className="grid grid-cols-7 gap-1 mb-1" key={day.toString()}>
          {days}
        </div>
      );
      days = [];
    }

    return (
      <div>
        <div className="grid grid-cols-7 gap-1 mb-2">
          {weekDays.map((d, i) => (
            <div key={i} className="text-center text-[10px] font-bold text-gray-400 dark:text-white/40 uppercase">
              {d}
            </div>
          ))}
        </div>
        {rows}
      </div>
    );
  };

  const renderMonths = () => {
    const months = [];
    for (let i = 0; i < 12; i++) {
      const monthDate = new Date(currentDate.getFullYear(), i, 1);
      const isSelected = tempSelectedDate && tempSelectedDate.getMonth() === i && tempSelectedDate.getFullYear() === currentDate.getFullYear();
      const isFutureMonth = isAfter(startOfMonth(monthDate), startOfMonth(new Date()));
      
      months.push(
        <motion.button
          type="button"
          key={i}
          whileHover={!isFutureMonth ? { scale: 1.05 } : {}}
          whileTap={!isFutureMonth ? { scale: 0.95 } : {}}
          onClick={() => {
            if (!isFutureMonth) {
              setCurrentDate(monthDate);
              
              // Update temp selection if it exists to keep the same day in the new month
              if (tempSelectedDate) {
                const newTempDate = new Date(tempSelectedDate);
                newTempDate.setMonth(i);
                newTempDate.setFullYear(currentDate.getFullYear());
                // Handle edge cases like 31st of a month with 30 days
                if (newTempDate.getMonth() !== i) {
                  newTempDate.setDate(0);
                }
                if (!isAfter(startOfDay(newTempDate), startOfDay(new Date()))) {
                  setTempSelectedDate(newTempDate);
                }
              }
              
              setView('days');
            }
          }}
          disabled={isFutureMonth}
          className={cn(
            "py-3 text-xs font-medium rounded-xl transition-all capitalize",
            isSelected ? "bg-gl text-dk font-bold" : "text-dk dark:text-white/80",
            !isFutureMonth && !isSelected && "hover:bg-cd dark:hover:bg-white/10",
            isFutureMonth && "opacity-30 cursor-not-allowed"
          )}
        >
          {format(monthDate, 'MMM', { locale: ptBR })}
        </motion.button>
      );
    }

    return (
      <div className="grid grid-cols-3 gap-2">
        {months}
      </div>
    );
  };

  const renderYears = () => {
    const years = [];
    for (let i = 0; i < 20; i++) {
      const year = yearPage + i;
      const isSelected = tempSelectedDate && tempSelectedDate.getFullYear() === year;
      const isFutureYear = year > new Date().getFullYear();
      
      years.push(
        <motion.button
          type="button"
          key={year}
          whileHover={!isFutureYear ? { scale: 1.05 } : {}}
          whileTap={!isFutureYear ? { scale: 0.95 } : {}}
          onClick={() => {
            if (!isFutureYear) {
              const newDate = new Date(year, currentDate.getMonth(), 1);
              setCurrentDate(newDate);
              
              // Update temp selection if it exists to keep the same day/month in the new year
              if (tempSelectedDate) {
                const newTempDate = new Date(tempSelectedDate);
                newTempDate.setFullYear(year);
                // Handle edge cases like Feb 29
                if (newTempDate.getFullYear() !== year) {
                  newTempDate.setDate(0);
                }
                if (!isAfter(startOfDay(newTempDate), startOfDay(new Date()))) {
                  setTempSelectedDate(newTempDate);
                }
              }
              
              setView('months');
            }
          }}
          disabled={isFutureYear}
          className={cn(
            "py-3 text-xs font-medium rounded-xl transition-all",
            isSelected ? "bg-gl text-dk font-bold" : "text-dk dark:text-white/80",
            !isFutureYear && !isSelected && "hover:bg-cd dark:hover:bg-white/10",
            isFutureYear && "opacity-30 cursor-not-allowed"
          )}
        >
          {year}
        </motion.button>
      );
    }

    return (
      <div className="grid grid-cols-4 gap-2">
        {years}
      </div>
    );
  };

  return (
    <div className="relative w-full" ref={containerRef}>
      <button
        type="button"
        onClick={isOpen ? () => setIsOpen(false) : handleOpen}
        className={cn(
          "w-full flex items-center justify-between p-4 rounded-full transition-all font-medium text-left",
          isOpen ? "bg-cd/50 dark:bg-white/10 border-gl" : "bg-transparent dark:bg-white/5 border-cd dark:border-white/10",
          "border outline-none",
          className
        )}
      >
        <span className={cn("truncate", !value && "text-grl dark:text-white/40")}>
          {parsedValue && isValid(parsedValue) ? format(parsedValue, 'dd/MM/yyyy') : placeholder}
        </span>
        <CalendarIcon size={18} className={isOpen ? "text-gl" : "text-grl dark:text-white/40"} />
      </button>

      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/40 backdrop-blur-md"
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ duration: 0.15 }}
              className="relative w-full max-w-sm p-5 bg-cr/95 dark:bg-sb/95 backdrop-blur-2xl border border-gl/20 dark:border-gl/10 rounded-3xl shadow-2xl flex flex-col"
            >
              {renderHeader()}
              <div className="min-h-[220px]">
                {view === 'days' && renderDays()}
                {view === 'months' && renderMonths()}
                {view === 'years' && renderYears()}
              </div>
              
              <div className="mt-4 pt-4 border-t border-black/5 dark:border-white/5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  className="px-4 py-2 text-sm font-medium text-gr dark:text-white/60 hover:text-dk dark:hover:text-white transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={handleConfirm}
                  disabled={!tempSelectedDate}
                  className="px-6 py-2 bg-gl text-dk text-sm font-bold rounded-xl hover:bg-gl/80 transition-all shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Concluído
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
