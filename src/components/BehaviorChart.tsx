"use client";

import { useMemo, useState } from "react";

export type BehaviorPoint = {
  loggedAt: string;
  sessionLabel: string;
  value: number;
  displayValue: string;
  notes: string;
  phase?: string;
};

export function BehaviorChart({
  points,
  targetValue,
  comparator,
  unitLabel,
  baselineScore,
}: {
  points: BehaviorPoint[];
  targetValue: number;
  comparator: string;
  unitLabel: string;
  baselineScore?: number | null;
}) {
  const [hover, setHover] = useState<BehaviorPoint | null>(null);
  const width = 720;
  const height = 340;
  const pad = { l: 52, r: 18, t: 22, b: 48 };
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const ordered = useMemo(() => [...points], [points]);
  const baselineCount = ordered.filter((point) => point.phase === "baseline").length;
  const maxValue = Math.max(targetValue, baselineScore ?? 0, ...ordered.map((point) => point.value), 1) * 1.15;
  const x = (index: number) => pad.l + (ordered.length <= 1 ? innerW / 2 : (index / (ordered.length - 1)) * innerW);
  const y = (value: number) => pad.t + ((maxValue - value) / maxValue) * innerH;
  const path = ordered.map((point, index) => `${index === 0 ? "M" : "L"} ${x(index)} ${y(point.value)}`).join(" ");
  const dividerX = baselineCount > 0 && baselineCount < ordered.length ? (x(baselineCount - 1) + x(baselineCount)) / 2 : null;
  const aimStart = baselineScore ?? ordered[0]?.value ?? null;

  const trend = useMemo(() => {
    const progress = ordered.filter((point) => point.phase !== "baseline");
    if (progress.length < 2) return null;
    const n = progress.length;
    const xMean = (n - 1) / 2;
    const yMean = progress.reduce((sum, point) => sum + point.value, 0) / n;
    let num = 0;
    let den = 0;
    progress.forEach((point, index) => {
      num += (index - xMean) * (point.value - yMean);
      den += (index - xMean) ** 2;
    });
    const slope = den === 0 ? 0 : num / den;
    const intercept = yMean - slope * xMean;
    return { y1: intercept, y2: slope * (n - 1) + intercept };
  }, [ordered]);

  const ticks = [0, 0.25, 0.5, 0.75, 1].map((part) => Math.round(maxValue * part * 10) / 10);

  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="Behavior progress graph" width="100%">
        {ticks.map((tick) => (
          <g key={tick}>
            <line x1={pad.l} x2={width - pad.r} y1={y(tick)} y2={y(tick)} stroke="#eadfcd" />
            <text x={pad.l - 8} y={y(tick) + 4} textAnchor="end" fontSize="12" fill="#5c6758">{tick}</text>
          </g>
        ))}
        {ordered.map((point, index) => (
          <text key={point.loggedAt + index} x={x(index)} y={height - 18} textAnchor="middle" fontSize="11" fill="#5c6758">
            {point.phase === "baseline" ? "B" : new Date(point.loggedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })}
          </text>
        ))}
        {dividerX && <line x1={dividerX} x2={dividerX} y1={pad.t} y2={height - pad.b} stroke="#1b365d" strokeDasharray="4 4" />}
        <line x1={pad.l} x2={width - pad.r} y1={y(targetValue)} y2={y(targetValue)} stroke="#a67c2d" strokeDasharray="7 5" strokeWidth="2" />
        <text x={pad.l + 6} y={Math.max(pad.t + 12, y(targetValue) - 6)} textAnchor="start" fontSize="12" fill="#a67c2d">
          Target {comparator === "lte" ? "≤" : "≥"} {targetValue} {unitLabel}
        </text>
        {aimStart != null && ordered.length > 0 && (
          <line x1={x(0)} y1={y(aimStart)} x2={x(ordered.length - 1)} y2={y(targetValue)} stroke="#7a8aa0" strokeDasharray="3 4" strokeWidth="2" />
        )}
        {trend && ordered.length > 1 && (
          <line x1={x(Math.max(0, baselineCount))} y1={y(Math.max(0, trend.y1))} x2={x(ordered.length - 1)} y2={y(Math.max(0, trend.y2))} stroke="#1b365d" strokeWidth="2" />
        )}
        {path && <path d={path} fill="none" stroke="#1f7a4d" strokeWidth="3" />}
        {ordered.map((point, index) => (
          <circle
            key={point.loggedAt + index}
            cx={x(index)}
            cy={y(point.value)}
            r={hover === point ? 7 : 5}
            fill={point.phase === "baseline" ? "#a67c2d" : "#1b365d"}
            onMouseEnter={() => setHover(point)}
            onMouseLeave={() => setHover(null)}
          />
        ))}
      </svg>
      {hover && (
        <div className="tooltip" style={{ left: 16, top: 16 }}>
          <div>{hover.phase === "baseline" ? "Baseline" : "Progress"} · {new Date(hover.loggedAt).toLocaleString()} · {hover.sessionLabel}</div>
          <div>{hover.displayValue}</div>
          {hover.notes && <div>{hover.notes}</div>}
        </div>
      )}
    </div>
  );
}
