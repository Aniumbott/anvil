import React from 'react';
import { View } from 'react-native';
import Svg, { Rect } from 'react-native-svg';
import { Caption } from '@/components/ui/Text';
import { useColors } from '@/design/theme';

export type CalendarHeatmapProps = {
  /** Map of ISO yyyy-mm-dd → intensity (e.g. session count or volume kg). */
  data: Record<string, number>;
  /** How many weeks back to display (each column = 1 week). Default 12. */
  weeks?: number;
  /** Cell size in dp. */
  cellSize?: number;
  /** Cell gap in dp. */
  cellGap?: number;
};

/**
 * Brutalist 7×N grid heatmap. Each cell = one calendar day. Color intensity
 * scales linearly to the maximum value in the supplied range. Empty cells
 * use surface-2 so the grid shape is always visible.
 */
export function CalendarHeatmap({
  data,
  weeks = 12,
  cellSize = 14,
  cellGap = 3,
}: CalendarHeatmapProps) {
  const colors = useColors();

  // Find max value across the displayed range for normalization
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Build a grid: column index 0 = oldest week, weeks-1 = current week.
  // Day index: 0 = Mon ... 6 = Sun (for visual familiarity).
  // We pad the oldest column to align so today lands at column weeks-1 + currentDay.
  const dayKey = (d: Date) =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

  // Construct the date grid: start from (today − (weeks*7 − 1)) days
  const totalDays = weeks * 7;
  const start = new Date(today);
  start.setDate(today.getDate() - (totalDays - 1));

  const cells: Array<{ date: Date; value: number }> = [];
  for (let i = 0; i < totalDays; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    const key = dayKey(d);
    cells.push({ date: d, value: data[key] ?? 0 });
  }

  const max = cells.reduce((m, c) => Math.max(m, c.value), 0);

  const intensityColor = (v: number): string => {
    if (v <= 0) return colors.surface2;
    if (max <= 0) return colors.surface2;
    const t = v / max;
    if (t > 0.75) return colors.fg;
    if (t > 0.5) return colors.mutedFg;
    if (t > 0.25) return colors.accent;
    return colors.surface2;
  };

  const width = weeks * (cellSize + cellGap);
  const height = 7 * (cellSize + cellGap);

  // Render columns (weeks) left to right
  // Column index of a cell = floor(i / 7)? No — we want each column to be a vertical
  // week from Mon→Sun. So col = floor(daysFromStart / 7); row = (date.getDay()+6)%7
  return (
    <View>
      <Svg width={width} height={height}>
        {cells.map((c, i) => {
          const col = Math.floor(i / 7);
          const row = (c.date.getDay() + 6) % 7; // Mon=0..Sun=6
          const x = col * (cellSize + cellGap);
          const y = row * (cellSize + cellGap);
          return (
            <Rect
              key={i}
              x={x}
              y={y}
              width={cellSize}
              height={cellSize}
              fill={intensityColor(c.value)}
              stroke={colors.fg}
              strokeWidth={1}
            />
          );
        })}
      </Svg>
      <View className="flex-row items-center justify-between mt-2">
        <Caption>Less</Caption>
        <View className="flex-row items-center gap-1">
          <View
            style={{ width: cellSize, height: cellSize, backgroundColor: colors.surface2, borderWidth: 1, borderColor: colors.fg }}
          />
          <View
            style={{ width: cellSize, height: cellSize, backgroundColor: colors.accent, borderWidth: 1, borderColor: colors.fg }}
          />
          <View
            style={{ width: cellSize, height: cellSize, backgroundColor: colors.mutedFg, borderWidth: 1, borderColor: colors.fg }}
          />
          <View
            style={{ width: cellSize, height: cellSize, backgroundColor: colors.fg, borderWidth: 1, borderColor: colors.fg }}
          />
        </View>
        <Caption>More</Caption>
      </View>
    </View>
  );
}
