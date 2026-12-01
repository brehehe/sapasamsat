import React from 'react';
import { cn } from '@/lib/utils';

// 1. MINI TREND LINE & AREA CHART
export interface TrendPoint {
  label: string;
  value: number;
}

export interface TrendLineChartProps {
  data: TrendPoint[];
  secondaryData?: TrendPoint[];
  primaryColor?: string;
  secondaryColor?: string;
  height?: number;
  className?: string;
}

export function TrendLineChart({
  data,
  secondaryData,
  primaryColor = '#0284C7',
  secondaryColor = '#10B981',
  height = 130,
  className,
}: TrendLineChartProps) {
  if (data.length === 0) return null;

  const maxVal = Math.max(
    ...data.map((d) => d.value),
    ...(secondaryData ? secondaryData.map((d) => d.value) : [0]),
    1
  );

  const width = 300;
  const paddingX = 40;
  const paddingY = 20;
  const chartWidth = width - paddingX * 2;
  const chartHeight = height - paddingY * 2;

  const getPoints = (points: TrendPoint[]) => {
    return points
      .map((p, idx) => {
        const x = paddingX + (idx / (points.length - 1)) * chartWidth;
        const y = paddingY + chartHeight - (p.value / maxVal) * chartHeight;
        return { x, y, label: p.label, value: p.value };
      });
  };

  const primaryCoords = getPoints(data);
  const secondaryCoords = secondaryData ? getPoints(secondaryData) : [];

  const pointsString = primaryCoords.map((c) => `${c.x},${c.y}`).join(' ');
  const areaString = `${primaryCoords[0].x},${paddingY + chartHeight} ${pointsString} ${
    primaryCoords[primaryCoords.length - 1].x
  },${paddingY + chartHeight}`;

  return (
    <div className={cn('w-full', className)}>
      <svg viewBox={`0 0 ${width} ${height + 20}`} className="w-full h-auto overflow-visible select-none">
        {/* Horizontal gridlines */}
        {[0, 0.33, 0.66, 1].map((pct, idx) => {
          const y = paddingY + chartHeight * (1 - pct);
          return (
            <line
              key={idx}
              x1={paddingX - 15}
              y1={y}
              x2={width - paddingX + 15}
              y2={y}
              stroke="#F1F5F9"
              strokeWidth="1"
            />
          );
        })}

        {/* Primary Area Fill */}
        <polygon fill={primaryColor} fillOpacity="0.08" points={areaString} />

        {/* Primary Line */}
        <polyline fill="none" stroke={primaryColor} strokeWidth="2.5" points={pointsString} />
        {primaryCoords.map((c, i) => (
          <circle key={i} cx={c.x} cy={c.y} r="3.5" fill={primaryColor} />
        ))}

        {/* Optional Secondary Line */}
        {secondaryCoords.length > 0 && (
          <>
            <polyline
              fill="none"
              stroke={secondaryColor}
              strokeWidth="2.5"
              points={secondaryCoords.map((c) => `${c.x},${c.y}`).join(' ')}
            />
            {secondaryCoords.map((c, i) => (
              <circle key={i} cx={c.x} cy={c.y} r="3.5" fill={secondaryColor} />
            ))}
          </>
        )}

        {/* X Axis Labels */}
        {primaryCoords.map((c, i) => (
          <text
            key={i}
            x={c.x}
            y={height + 14}
            fontSize="8"
            fill="#64748B"
            fontWeight="600"
            textAnchor="middle"
          >
            {c.label}
          </text>
        ))}
      </svg>
    </div>
  );
}

// 2. DONUT CHART
export interface DonutSegment {
  label: string;
  value: number; // percentage (0 - 100)
  color: string;
}

export interface DonutChartProps {
  segments: DonutSegment[];
  centerLabel?: string;
  centerSublabel?: string;
  size?: number;
  strokeWidth?: number;
  className?: string;
}

export function DonutChart({
  segments,
  centerLabel,
  centerSublabel,
  size = 80,
  strokeWidth = 6,
  className,
}: DonutChartProps) {
  let accumulatedPercent = 0;

  return (
    <div
      style={{ width: size, height: size }}
      className={cn('relative shrink-0 flex items-center justify-center select-none', className)}
    >
      <svg viewBox="0 0 36 36" className="w-full h-full -rotate-90">
        {segments.map((seg, idx) => {
          const dash = `${seg.value} ${100 - seg.value}`;
          const offset = -accumulatedPercent;
          accumulatedPercent += seg.value;

          return (
            <circle
              key={idx}
              cx="18"
              cy="18"
              r="14"
              fill="transparent"
              stroke={seg.color}
              strokeWidth={strokeWidth}
              strokeDasharray={dash}
              strokeDashoffset={offset}
            />
          );
        })}
      </svg>
      {(centerLabel || centerSublabel) && (
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
          {centerLabel && <span className="text-xs font-black text-[#002244] leading-none">{centerLabel}</span>}
          {centerSublabel && <span className="text-[8.5px] text-zinc-500 font-bold mt-0.5">{centerSublabel}</span>}
        </div>
      )}
    </div>
  );
}

// 3. HALF GAUGE SATISFACTION (IKM)
export interface HalfGaugeProps {
  score: number; // e.g. 95.2
  maxScore?: number; // e.g. 100
  label?: string;
  statusText?: string;
  className?: string;
}

export function HalfGauge({
  score,
  label = 'IKM',
  statusText = 'Sangat Baik',
  className,
}: HalfGaugeProps) {
  return (
    <div className={cn('text-center shrink-0 w-20 select-none', className)}>
      <div className="relative w-16 h-8 mx-auto overflow-hidden">
        <div className="w-16 h-16 rounded-full border-[6px] border-emerald-500 border-b-transparent border-l-transparent -rotate-45" />
      </div>
      <span className="text-[9px] text-zinc-400 block -mt-0.5 font-bold uppercase">{label}</span>
      <span className="text-lg font-black text-[#002244] leading-none">{score}</span>
      {statusText && (
        <span className="text-[9.5px] font-bold text-emerald-700 block mt-0.5">({statusText})</span>
      )}
    </div>
  );
}

// 4. PROGRESS BAR
export interface ProgressBarProps {
  value: number; // 0 to 100
  color?: 'blue' | 'emerald' | 'amber' | 'red' | 'purple';
  label?: string;
  showPercent?: boolean;
  className?: string;
}

export function ProgressBar({
  value,
  color = 'blue',
  label,
  showPercent = true,
  className,
}: ProgressBarProps) {
  const colorStyles: Record<string, string> = {
    blue: 'bg-[#0074CC]',
    emerald: 'bg-emerald-600',
    amber: 'bg-amber-500',
    red: 'bg-red-500',
    purple: 'bg-purple-600',
  };

  const clamped = Math.min(Math.max(value, 0), 100);

  return (
    <div className={cn('w-full space-y-1', className)}>
      {(label || showPercent) && (
        <div className="flex items-center justify-between text-[11px] font-bold">
          {label && <span className="text-zinc-700">{label}</span>}
          {showPercent && <span className="text-zinc-500">{clamped}%</span>}
        </div>
      )}
      <div className="w-full h-2 rounded-full bg-zinc-100 overflow-hidden">
        <div
          className={cn('h-full rounded-full transition-all duration-500', colorStyles[color])}
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  );
}
