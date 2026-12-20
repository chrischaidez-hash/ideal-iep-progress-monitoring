"use client";

import { useMemo, useState } from "react";

export type ChartPoint = {
  attemptId?: string;
  probeNumber: number;
  accuracy: number;
  administeredAt: string;
  pointsEarned: number;
  pointsPossible: number;
  accommodationsUsed: string;
  teacherNotes: string;
  phase?: string;
  questionCount?: number;
  breakdown: { mc: [number, number]; tf: [number, number]; fill: [number, number]; oe: [number, number] };
};

export function ProgressChart({
  points,
  baselinePoints = [],
  masteryPercent,
  baselineScore,
}: {
  points: ChartPoint[];
  baselinePoints?: ChartPoint[];
  masteryPercent: number;
  baselineScore?: number | null;
}) {
  const [hover, setHover] = useState<ChartPoint | null>(null);
  const width = 720;
  const height = 340;
  const pad = { l: 48, r: 18, t: 18, b: 42 };
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const series = useMemo(
    () => [
      ...baselinePoints.map((point, index) => ({ ...point, plot: index + 1, phase: "baseline" })),
      ...points.map((point, index) => ({ ...point, plot: baselinePoints.length + index + 1, phase: "progress" })),
    ],
    [baselinePoints, points],
  );
  const span = Math.max(series.length, 10);
  const x = (plot: number) => pad.l + ((plot - 1) / Math.max(span - 1, 1)) * innerW;
  const y = (accuracy: number) => pad.t + ((100 - accuracy) / 100) * innerH;
  const baselineSeries = series.filter((point) => point.phase === "baseline");
  const progressSeries = series.filter((point) => point.phase !== "baseline");
  const pathFor = (rows: typeof series) => rows.map((point, index) => `${index === 0 ? "M" : "L"} ${x(point.plot)} ${y(point.accuracy)}`).join(" ");
  const baselinePath = pathFor(baselineSeries);
  const progressPath = pathFor(progressSeries);
  const dividerX = baselinePoints.length > 0 && points.length > 0 ? (x(baselinePoints.length) + x(baselinePoints.length + 1)) / 2 : null;
  const aimStart = baselineScore ?? series[0]?.accuracy ?? null;

  const trend = useMemo(() => {
    if (points.length < 2) return null;
    const n = points.length;
    const xMean = (n + 1) / 2;
    const yMean = points.reduce((sum, point) => sum + point.accuracy, 0) / n;
    let num = 0;
    let den = 0;
    points.forEach((point, index) => {
      num += (index + 1 - xMean) * (point.accuracy - yMean);
      den += (index + 1 - xMean) ** 2;
    });
    const slope = den === 0 ? 0 : num / den;
    const intercept = yMean - slope * xMean;
    return {
      y1: Math.max(0, Math.min(100, slope * 1 + intercept)),
      y2: Math.max(0, Math.min(100, slope * Math.max(n, 10) + intercept)),
    };
  }, [points]);

  return (
    <div className="chart-wrap">
      <svg viewBox={`0 0 ${width} ${height}`} role="img" aria-label="IEP progress monitoring line graph" width="100%">
        {[0, 20, 40, 60, 80, 100].map((tick) => (
          <g key={tick}>
            <line x1={pad.l} x2={width - pad.r} y1={y(tick)} y2={y(tick)} stroke="#eadfcd" />
            <text x={pad.l - 8} y={y(tick) + 4} textAnchor="end" fontSize="12" fill="#5c6758">{tick}</text>
          </g>
        ))}
        {series.map((point) => (
          <text key={`${point.phase}-${point.probeNumber}`} x={x(point.plot)} y={height - 16} textAnchor="middle" fontSize="11" fill="#5c6758">
            {point.phase === "baseline" ? `B${point.probeNumber}` : point.probeNumber}
          </text>
        ))}
        <text x={width / 2} y={height - 2} textAnchor="middle" fontSize="12" fill="#1b365d">Baseline, then progress monitoring sessions</text>
        {dividerX && (
          <g>
            <line x1={dividerX} x2={dividerX} y1={pad.t} y2={height - pad.b} stroke="#1b365d" strokeDasharray="4 4" />
            <text x={dividerX + 6} y={pad.t + 12} fontSize="11" fill="#1b365d">Intervention</text>
          </g>
        )}
        <line x1={pad.l} x2={width - pad.r} y1={y(masteryPercent)} y2={y(masteryPercent)} stroke="#a67c2d" strokeDasharray="7 5" strokeWidth="2" />
        <text x={pad.l + 6} y={Math.max(pad.t + 12, y(masteryPercent) - 6)} textAnchor="start" fontSize="12" fill="#a67c2d">Mastery goal {masteryPercent}%</text>
        {aimStart != null && (
          <line x1={x(1)} y1={y(aimStart)} x2={x(span)} y2={y(masteryPercent)} stroke="#7a8aa0" strokeDasharray="3 4" strokeWidth="2" />
        )}
        {trend && points.length > 1 && (
          <line
            x1={x(baselinePoints.length + 1)}
            y1={y(trend.y1)}
            x2={x(baselinePoints.length + Math.max(points.length, 10))}
            y2={y(trend.y2)}
            stroke="#1b365d"
            strokeWidth="2"
          />
        )}
        {baselinePath && <path d={baselinePath} fill="none" stroke="#a67c2d" strokeWidth="3" />}
        {progressPath && <path d={progressPath} fill="none" stroke="#1f7a4d" strokeWidth="3" />}
        {series.map((point) => (
          <circle
            key={`${point.phase}-${point.attemptId ?? point.probeNumber}`}
            cx={x(point.plot)}
            cy={y(point.accuracy)}
            r={hover === point ? 7 : 5}
            fill={point.phase === "baseline" ? "#a67c2d" : point.accuracy >= masteryPercent ? "#1f7a4d" : "#9d2b2b"}
            onMouseEnter={() => setHover(point)}
            onMouseLeave={() => setHover(null)}
          />
        ))}
      </svg>
      <div className="meta" style={{ marginTop: 8 }}>
        <span className="chip">Gold points: baseline</span>
        <span className="chip">Green line: progress scores</span>
        <span className="chip">Dashed divider: baseline to intervention</span>
        <span className="chip">Gray dashed: aimline from baseline to goal</span>
      </div>
      {hover && (
        <div className="tooltip" style={{ left: 16, top: 16 }}>
          <div>{hover.phase === "baseline" ? "Baseline" : "Progress"} · {new Date(hover.administeredAt).toLocaleDateString()}</div>
          <div>{hover.pointsEarned}/{hover.pointsPossible} = {hover.accuracy}%{hover.questionCount ? ` · ${hover.questionCount} questions` : ""}</div>
          <div>MC {hover.breakdown.mc[0]}/{hover.breakdown.mc[1]} · T/F {hover.breakdown.tf[0]}/{hover.breakdown.tf[1]}</div>
          <div>Fill-in {hover.breakdown.fill[0]}/{hover.breakdown.fill[1]} · Open-ended {hover.breakdown.oe[0]}/{hover.breakdown.oe[1]}</div>
          {hover.accommodationsUsed && <div>Accommodations: {hover.accommodationsUsed}</div>}
          {hover.teacherNotes && <div>Notes: {hover.teacherNotes}</div>}
        </div>
      )}
    </div>
  );
}
