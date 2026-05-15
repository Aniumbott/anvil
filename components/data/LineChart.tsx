import React from 'react';
import { View } from 'react-native';
import Svg, { Line, Polyline, Rect, Text as SvgText } from 'react-native-svg';
import { Caption, NumMono } from '@/components/ui/Text';
import { useColors } from '@/design/theme';

export type LineChartPoint = {
  /** X-axis value (we treat as continuous). */
  x: number;
  /** Y-axis value. */
  y: number;
  /** Optional label for the tooltip dot (e.g. date). */
  label?: string;
};

export type LineChartProps = {
  data: LineChartPoint[];
  /** Display width in dp (Svg width). Default 320. */
  width?: number;
  /** Display height in dp. Default 160. */
  height?: number;
  /** Y-axis bottom override (defaults to min(data.y) * 0.95 or 0). */
  yMin?: number;
  /** Y-axis top override (defaults to max(data.y) * 1.05). */
  yMax?: number;
  /** Whether to draw the four-tick Y axis (subtle grid). Default true. */
  axes?: boolean;
  /** Label for the Y axis (e.g. "kg"). */
  yLabel?: string;
};

/**
 * Brutalist line chart.
 *
 * - Hard 2px stroke on the data line. No anti-aliased smoothing — the chart
 *   is a polyline through hard points.
 * - 1px hairline horizontal grid at 4 Y positions (min/25%/75%/max).
 * - First & last data points get small filled squares for emphasis.
 * - No tooltips — interactive crosshairs would need gesture handlers and
 *   aren't worth the complexity until users ask.
 *
 * Empty-data renders an outlined frame so the layout doesn't jump.
 */
export function LineChart({
  data,
  width = 320,
  height = 160,
  yMin,
  yMax,
  axes = true,
  yLabel,
}: LineChartProps) {
  const colors = useColors();
  const padX = 12;
  const padY = 12;
  const innerW = width - padX * 2;
  const innerH = height - padY * 2;

  if (data.length === 0) {
    return (
      <View>
        <Svg width={width} height={height}>
          <Rect
            x={0.5}
            y={0.5}
            width={width - 1}
            height={height - 1}
            stroke={colors.fg}
            strokeWidth={2}
            fill={colors.surface}
          />
        </Svg>
        <Caption className="mt-2 text-muted-fg dark:text-d-muted-fg">No data yet.</Caption>
      </View>
    );
  }

  const ys = data.map((p) => p.y);
  const lo = yMin ?? Math.min(...ys) * 0.95;
  const hi = yMax ?? Math.max(...ys) * 1.05;
  const yRange = Math.max(0.0001, hi - lo);

  const xs = data.map((p) => p.x);
  const xLo = Math.min(...xs);
  const xHi = Math.max(...xs);
  const xRange = Math.max(0.0001, xHi - xLo);

  const toX = (x: number) => padX + ((x - xLo) / xRange) * innerW;
  const toY = (y: number) => padY + (1 - (y - lo) / yRange) * innerH;

  const points = data.map((p) => `${toX(p.x)},${toY(p.y)}`).join(' ');

  // 4 grid lines
  const gridLines = axes ? [0.25, 0.5, 0.75, 1.0] : [];

  const first = data[0]!;
  const last = data[data.length - 1]!;

  return (
    <View>
      <Svg width={width} height={height}>
        {/* Frame */}
        <Rect
          x={0.5}
          y={0.5}
          width={width - 1}
          height={height - 1}
          stroke={colors.fg}
          strokeWidth={2}
          fill={colors.surface}
        />
        {/* Grid */}
        {gridLines.map((g, i) => (
          <Line
            key={`g-${i}`}
            x1={padX}
            y1={padY + g * innerH}
            x2={width - padX}
            y2={padY + g * innerH}
            stroke={colors.fg}
            strokeOpacity={0.15}
            strokeWidth={1}
          />
        ))}
        {/* Line */}
        <Polyline
          points={points}
          fill="none"
          stroke={colors.fg}
          strokeWidth={2}
          strokeLinejoin="miter"
          strokeLinecap="square"
        />
        {/* End-points emphasis (filled squares) */}
        <Rect
          x={toX(first.x) - 3}
          y={toY(first.y) - 3}
          width={6}
          height={6}
          fill={colors.fg}
        />
        <Rect
          x={toX(last.x) - 4}
          y={toY(last.y) - 4}
          width={8}
          height={8}
          fill={colors.accent}
          stroke={colors.fg}
          strokeWidth={2}
        />
        {/* Y-axis labels (min/max) */}
        {axes && (
          <>
            <SvgText
              x={padX + 4}
              y={padY + 12}
              fill={colors.fg}
              opacity={0.6}
              fontSize={10}
              fontFamily="JetBrainsMono_500Medium"
            >
              {formatTick(hi)}
              {yLabel ? ` ${yLabel}` : ''}
            </SvgText>
            <SvgText
              x={padX + 4}
              y={height - padY - 4}
              fill={colors.fg}
              opacity={0.6}
              fontSize={10}
              fontFamily="JetBrainsMono_500Medium"
            >
              {formatTick(lo)}
            </SvgText>
          </>
        )}
      </Svg>
      <View className="flex-row items-center justify-between mt-2">
        <Caption>{first.label ?? ''}</Caption>
        <NumMono className="text-muted-fg dark:text-d-muted-fg">
          {formatTick(last.y)}
          {yLabel ? ` ${yLabel}` : ''}
        </NumMono>
        <Caption>{last.label ?? ''}</Caption>
      </View>
    </View>
  );
}

function formatTick(v: number): string {
  if (Math.abs(v) >= 1000) return `${(v / 1000).toFixed(1)}k`;
  if (Number.isInteger(v)) return String(v);
  return v.toFixed(1);
}
