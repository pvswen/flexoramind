import React from 'react';
import { cn } from '../lib/utils';
import { triggerHaptic, type HapticType } from '../utils/haptic';

export function SettingsToggle({
  value,
  onToggle,
  disabled,
}: {
  value: boolean;
  onToggle: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={value}
      aria-label={value ? 'Desativar' : 'Ativar'}
      disabled={disabled}
      onClick={() => {
        triggerHaptic('light');
        onToggle();
      }}
      className={cn(
        'relative h-6 w-12 shrink-0 rounded-full transition-all duration-200 ease-out active:scale-95',
        value ? 'bg-gd shadow-[0_4px_12px_rgba(58,134,255,0.35)]' : 'bg-gray-300 dark:bg-gray-600',
        disabled && 'cursor-not-allowed opacity-40',
      )}
    >
      <div
        className={cn(
          'absolute top-1 h-4 w-4 rounded-full bg-white shadow transition-transform duration-200 ease-out',
          value ? 'translate-x-7' : 'translate-x-1',
        )}
      />
    </button>
  );
}

export function SettingsRow({
  icon: Icon,
  iconBg = 'bg-black/5 dark:bg-white/5',
  iconColor = 'text-gr dark:text-white/40',
  label,
  description,
  children,
  onPress,
  danger = false,
  stacked = false,
}: {
  icon: React.ElementType;
  iconBg?: string;
  iconColor?: string;
  label: string;
  description?: string;
  children?: React.ReactNode;
  onPress?: () => void;
  danger?: boolean;
  stacked?: boolean;
}) {
  const content = (
    <div className={cn(stacked ? 'py-2' : 'flex min-h-[52px] items-center gap-3')}>
      <div className="flex min-h-[52px] w-full items-center gap-3">
        <div className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-xl', iconBg)}>
          <Icon size={16} className={iconColor} />
        </div>
        <div className="min-w-0 flex-1">
          <p className={cn('text-[13.5px] font-semibold leading-tight', danger ? 'text-red-500' : 'text-dk dark:text-white')}>
            {label}
          </p>
          {description ? (
            <p className="mt-0.5 text-[11px] leading-snug text-gr dark:text-white/45">
              {description}
            </p>
          ) : null}
        </div>
        {!stacked ? children : null}
      </div>
      {stacked && children ? <div className="mt-2 pl-12">{children}</div> : null}
    </div>
  );

  if (onPress) {
    return (
      <button
        type="button"
        onClick={() => {
          triggerHaptic('light');
          onPress();
        }}
        className={cn(
          'w-full border-b border-black/5 px-4 py-1.5 text-left transition-colors last:border-0 dark:border-white/5',
          'active:bg-black/5 dark:active:bg-white/5',
          danger && 'hover:bg-red-50 dark:hover:bg-red-500/5',
        )}
      >
        {content}
      </button>
    );
  }

  return (
    <div className="border-b border-black/5 px-4 py-1.5 last:border-0 dark:border-white/5">
      {content}
    </div>
  );
}

export type SegmentedOption<T extends string> = {
  value: T;
  label: React.ReactNode;
  title?: string;
  ariaLabel?: string;
  haptic?: HapticType;
};

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
  className,
  buttonClassName,
  haptics = true,
}: {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (value: T) => void;
  className?: string;
  buttonClassName?: string;
  haptics?: boolean;
}) {
  return (
    <div className={cn('flex w-full flex-wrap gap-1 rounded-xl border border-black/5 bg-cr p-1 dark:border-white/10 dark:bg-white/5', className)}>
      {options.map((option) => {
        const selected = value === option.value;
        return (
          <button
            key={option.value}
            type="button"
            title={option.title}
            aria-label={option.ariaLabel}
            onClick={() => {
              if (haptics) triggerHaptic(option.haptic || 'light');
              onChange(option.value);
            }}
            className={cn(
              'min-w-[66px] flex-1 rounded-lg px-2.5 py-1.5 text-[10px] font-bold transition-all duration-150 ease-out active:scale-[0.96]',
              selected
                ? 'bg-gd text-white shadow-md shadow-gd/25 -translate-y-px'
                : 'text-gr hover:bg-black/5 dark:hover:bg-white/10',
              buttonClassName,
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
