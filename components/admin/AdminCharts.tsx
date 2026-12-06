import React from 'react';

export interface DistributionBarItem {
  label: string;
  value: number;
  hint?: string;
  tone?: 'charcoal' | 'gold' | 'emerald' | 'amber' | 'slate';
}

const TONE_FILL: Record<NonNullable<DistributionBarItem['tone']>, string> = {
  charcoal: '#171717',
  gold: '#B08D57',
  emerald: '#2E6F4E',
  amber: '#A86214',
  slate: '#6F6A62',
};

/**
 * Pure CSP-safe inline SVG horizontal bar visualization with no external scripts or canvas dependencies.
 */
export function HorizontalDistributionChart({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle?: string;
  items: DistributionBarItem[];
}) {
  const maxValue = Math.max(1, ...items.map((item) => item.value));

  return (
    <section
      aria-label={title}
      className="rounded-lg border border-[#171717]/12 bg-white p-5 shadow-xs"
    >
      <div className="mb-4">
        <h2 className="font-serif text-xl font-medium text-[#171717]">{title}</h2>
        {subtitle ? <p className="mt-1 text-xs text-[#6F6A62]">{subtitle}</p> : null}
      </div>

      <div className="space-y-3">
        {items.map((item) => {
          const widthPct = Math.round((item.value / maxValue) * 100);
          const fill = TONE_FILL[item.tone ?? 'charcoal'];
          return (
            <div key={item.label} className="space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-[#171717]">{item.label}</span>
                <span className="tabular-nums text-[#6F6A62]">
                  {item.value.toLocaleString('en-IN')}
                  {item.hint ? ` · ${item.hint}` : ''}
                </span>
              </div>
              <svg
                viewBox="0 0 100 6"
                preserveAspectRatio="none"
                className="h-2 w-full rounded-full bg-[#F2EADF]"
                role="img"
                aria-label={`${item.label}: ${item.value}`}
              >
                <rect
                  x="0"
                  y="0"
                  width={Math.max(2, widthPct)}
                  height="6"
                  rx="3"
                  fill={fill}
                />
              </svg>
            </div>
          );
        })}
      </div>
    </section>
  );
}
