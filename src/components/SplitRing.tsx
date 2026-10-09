import React from 'react';

export type BalanceItem = { label: string; value: number };

const clamp = (v: number) => (Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0);
const average = (items: BalanceItem[]) => (items.length ? items.reduce((s, i) => s + clamp(i.value), 0) / items.length : 0);

function arc(cx: number, cy: number, r: number, fraction: number, side: 'left' | 'right') {
  const f = clamp(fraction);
  if (f <= 0) return '';
  // Começa embaixo e sobe pela metade correspondente até o topo (f = 1).
  const deg = side === 'left' ? 90 + 180 * f : 90 - 180 * f;
  const rad = (deg * Math.PI) / 180;
  const x = cx + r * Math.cos(rad);
  const y = cy + r * Math.sin(rad);
  return `M${cx} ${cy + r}A${r} ${r} 0 0 ${side === 'left' ? 1 : 0} ${x.toFixed(2)} ${y.toFixed(2)}`;
}

/** Anel partido da identidade "Duas metades": esquerda = Corpo, direita = Mente. */
export function SplitRing({ corpo, mente, size = 132, children }: { corpo: number; mente: number; size?: number; children?: React.ReactNode }) {
  const stroke = 12;
  const r = size / 2 - stroke / 2 - 1;
  const c = size / 2;
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <path d={`M${c} ${c - r}A${r} ${r} 0 0 0 ${c} ${c + r}`} fill="none" stroke="var(--color-corpo)" strokeOpacity="0.18" strokeWidth={stroke} />
        <path d={`M${c} ${c - r}A${r} ${r} 0 0 1 ${c} ${c + r}`} fill="none" stroke="var(--color-mente)" strokeOpacity="0.18" strokeWidth={stroke} />
        <path d={arc(c, c, r, corpo, 'left')} fill="none" stroke="var(--color-corpo)" strokeWidth={stroke} strokeLinecap="round" />
        <path d={arc(c, c, r, mente, 'right')} fill="none" stroke="var(--color-mente)" strokeWidth={stroke} strokeLinecap="round" />
      </svg>
      {children ? <div className="absolute inset-0 flex flex-col items-center justify-center text-center">{children}</div> : null}
    </div>
  );
}

/** Resumo do dia: quanto de Corpo e de Mente já foi registrado hoje. */
export function DayBalance({ corpo, mente }: { corpo: BalanceItem[]; mente: BalanceItem[] }) {
  const corpoPct = Math.round(average(corpo) * 100);
  const mentePct = Math.round(average(mente) * 100);
  const column = (title: string, pct: number, items: BalanceItem[], color: string, textColor: string) => (
    <div className="min-w-0">
      <p className="text-sm font-semibold" style={{ color: textColor }}>{title} {pct}%</p>
      <ul className="mt-1 space-y-0.5">
        {items.map((item) => (
          <li key={item.label} className="flex items-center gap-1.5 text-[13px] text-gr dark:text-white/60">
            <span className="h-1.5 w-1.5 rounded-full" style={{ background: color, opacity: clamp(item.value) >= 1 ? 1 : 0.3 }} />
            {item.label}
          </li>
        ))}
      </ul>
    </div>
  );
  return (
    <div className="mt-5 flex items-center gap-5" aria-label={`Seu dia: Corpo ${corpoPct}%, Mente ${mentePct}%`}>
      <SplitRing corpo={corpoPct / 100} mente={mentePct / 100}>
        <span className="font-heading text-2xl font-bold text-dk dark:text-white leading-none">{Math.round((corpoPct + mentePct) / 2)}%</span>
        <span className="mt-1 text-xs text-gr dark:text-white/55">seu dia</span>
      </SplitRing>
      <div className="grid grid-cols-2 gap-4 min-w-0">
        {column('Corpo', corpoPct, corpo, 'var(--color-corpo)', 'var(--color-gm)')}
        {column('Mente', mentePct, mente, 'var(--color-mente)', 'var(--color-gd)')}
      </div>
    </div>
  );
}
