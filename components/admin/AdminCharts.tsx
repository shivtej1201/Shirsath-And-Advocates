import React from 'react';
import { SurfaceCard } from '@/components/common/SurfaceCard';

export interface DistributionBarItem {
  label: string;
  value: number;
  hint?: string;
  tone?: 'charcoal' | 'gold' | 'emerald' | 'amber' | 'slate';
}

const TONE_FILL: Record<NonNullable<DistributionBarItem['tone']>, string> = {
  charcoal: 'var(--color-charcoal)',
  gold: 'var(--color-gold)',
  emerald: '#2E6F4E',
  amber: '#A86214',
  slate: 'var(--color-muted)',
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
    <SurfaceCard as="section" aria-label={title}>
      <div className="mb-4">
        <h2 className="font-serif text-xl font-medium text-charcoal">{title}</h2>
        {subtitle ? <p className="mt-1 text-xs text-muted">{subtitle}</p> : null}
      </div>

      <div className="space-y-3">
        {items.map((item) => {
          const widthPct = Math.round((item.value / maxValue) * 100);
          const fill = TONE_FILL[item.tone ?? 'charcoal'];
          return (
            <div key={item.label} className="space-y-1">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="font-medium text-charcoal">{item.label}</span>
                <span className="tabular-nums text-muted">
                  {item.value.toLocaleString('en-IN')}
                  {item.hint ? ` · ${item.hint}` : ''}
                </span>
              </div>
              <svg
                viewBox="0 0 100 6"
                preserveAspectRatio="none"
                className="h-2 w-full bg-ivory-deep"
                role="img"
                aria-label={`${item.label}: ${item.value}`}
              >
                <rect
                  x="0"
                  y="0"
                  width={Math.max(2, widthPct)}
                  height="6"
                  fill={fill}
                />
              </svg>
            </div>
          );
        })}
      </div>
    </SurfaceCard>
  );
}
