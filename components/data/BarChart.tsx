import React from 'react';
import { View } from 'react-native';
import { NumMono, Label, Caption } from '@/components/ui/Text';
import { cn } from '@/lib/utils';
import { useColors } from '@/design/theme';

export type BarChartBar = {
  label: string;
  value: number;
  /** Optional caption shown to the right of the value. */
  meta?: string;
};

export type BarChartProps = {
  bars: BarChartBar[];
  /** Set a fixed max to prevent rescale when bars change; otherwise derived. */
  max?: number;
  /** Compact mode: smaller label + shorter bars. */
  compact?: boolean;
  className?: string;
};

/**
 * Brutalist horizontal bar chart. Each row is:
 *   [label]               [value]
 *   ▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▮▯▯▯▯
 *
 * Bars are filled ink; remainder is surface-2. Hard edges, no gradients.
 */
export function BarChart({ bars, max: maxOverride, compact, className }: BarChartProps) {
  const colors = useColors();
  const max = maxOverride ?? bars.reduce((m, b) => Math.max(m, b.value), 0);
  const rowHeight = compact ? 8 : 12;

  return (
    <View className={cn('w-full', className)}>
      {bars.map((b, i) => {
        const pct = max > 0 ? Math.max(0, Math.min(1, b.value / max)) : 0;
        return (
          <View key={`${b.label}-${i}`} className="mb-3">
            <View className="flex-row items-baseline justify-between mb-1">
              <Label>{b.label}</Label>
              <View className="flex-row items-baseline gap-2">
                {b.meta ? <Caption className="text-muted-fg dark:text-d-muted-fg">{b.meta}</Caption> : null}
                <NumMono>{formatBarValue(b.value)}</NumMono>
              </View>
            </View>
            <View
              className="border-2 border-fg dark:border-d-fg"
              style={{ height: rowHeight, backgroundColor: colors.surface2 }}
            >
              <View
                style={{
                  width: `${pct * 100}%`,
                  height: '100%',
                  backgroundColor: colors.fg,
                }}
              />
            </View>
          </View>
        );
      })}
    </View>
  );
}

function formatBarValue(v: number): string {
  if (Math.abs(v) >= 10000) return `${(v / 1000).toFixed(1)}k`;
  if (Number.isInteger(v)) return String(v);
  return v.toFixed(1);
}
