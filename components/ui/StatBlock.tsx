import React from 'react';
import { View } from 'react-native';
import { Caption, NumXL, NumMono, BodySm } from './Text';
import { Badge } from './Badge';
import { cn } from '@/lib/utils';

export type StatBlockProps = {
  /** Tiny eyebrow caption above the number, e.g. "TARGET VOLUME · TODAY" */
  label: string;
  /** Primary numeric — rendered very large. Pass formatted string (e.g. "1,847"). */
  value: string;
  /** Optional unit string rendered inline next to the number, e.g. "kg" */
  unit?: string;
  /** Optional comparison tag, e.g. "+12% wk" — shown as a Badge below */
  delta?: string;
  /** Optional sentence next to delta describing the comparison */
  context?: string;
  /** Override the number font-size for screens where 80pt is too tall */
  size?: 'xl' | 'l';
  className?: string;
};

/**
 * Brutalist hero stat block.
 *
 *   TARGET VOLUME · TODAY
 *
 *   1,847  kg
 *   [+12% wk]  vs last week
 *
 * Reused across Train (today's volume), Body (bodyweight), History (week
 * totals), and Coach recap cards. Number always takes its own row to avoid
 * overflow when paired with deltas.
 */
export function StatBlock({
  label,
  value,
  unit,
  delta,
  context,
  size = 'xl',
  className,
}: StatBlockProps) {
  return (
    <View className={cn('w-full', className)}>
      <Caption className="mb-2">{label}</Caption>
      <View className="flex-row items-baseline">
        <NumXL
          className={cn(
            size === 'xl' && 'text-[80px] leading-[72px]',
            size === 'l' && 'text-[56px] leading-[50px]',
          )}
        >
          {value}
        </NumXL>
        {unit ? <NumMono className="ml-3 mb-1">{unit}</NumMono> : null}
      </View>
      {(delta || context) && (
        <View className="flex-row items-center mt-2 gap-2 flex-wrap">
          {delta ? <Badge>{delta}</Badge> : null}
          {context ? <BodySm>{context}</BodySm> : null}
        </View>
      )}
    </View>
  );
}
