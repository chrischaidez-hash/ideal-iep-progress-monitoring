import type { MasteryStatus } from "./types";

export type ScorePoint = {
  probeNumber: number;
  accuracy: number;
  administeredAt: string;
};

export function masteryStatus(
  points: ScorePoint[],
  masteryPercent: number,
  need: number,
  of: number,
): MasteryStatus {
  if (points.length === 0) return "Not started";
  const ordered = [...points].sort(
    (a, b) => a.probeNumber - b.probeNumber || a.administeredAt.localeCompare(b.administeredAt),
  );
  const window = ordered.slice(-of);
  const hits = window.filter((point) => point.accuracy + 1e-9 >= masteryPercent).length;
  if (ordered.length >= of && hits >= need) return "Mastered";

  const recent = ordered.slice(-Math.min(3, ordered.length));
  const average = recent.reduce((sum, point) => sum + point.accuracy, 0) / recent.length;
  const projected = projectedAccuracy(ordered);
  if (average + 1e-9 >= masteryPercent || (projected !== null && projected + 1e-9 >= masteryPercent)) {
    return "On Track";
  }
  if (ordered.length >= 2 && slope(ordered) > 0 && average >= masteryPercent - 15) {
    return "On Track";
  }
  return "Needs Intervention";
}

export function slope(points: ScorePoint[]): number {
  if (points.length < 2) return 0;
  const n = points.length;
  const xs = points.map((point) => point.probeNumber);
  const ys = points.map((point) => point.accuracy);
  const xMean = xs.reduce((a, b) => a + b, 0) / n;
  const yMean = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i += 1) {
    num += (xs[i] - xMean) * (ys[i] - yMean);
    den += (xs[i] - xMean) ** 2;
  }
  return den === 0 ? 0 : num / den;
}

export function projectedAccuracy(points: ScorePoint[]): number | null {
  if (points.length === 0) return null;
  if (points.length === 1) return points[0].accuracy;
  const m = slope(points);
  const last = points[points.length - 1];
  const intercept = last.accuracy - m * last.probeNumber;
  return Math.max(0, Math.min(100, m * 10 + intercept));
}

export function aimlineValue(baseline: number, masteryPercent: number, sessionNumber: number, sessionCount = 10): number {
  if (sessionNumber <= 1) return baseline;
  const span = Math.max(1, sessionCount - 1);
  const t = (Math.min(sessionCount, Math.max(1, sessionNumber)) - 1) / span;
  return baseline + (masteryPercent - baseline) * t;
}

export function averageScore(values: number[]): number | null {
  if (values.length === 0) return null;
  return Math.round((values.reduce((sum, value) => sum + value, 0) / values.length) * 10) / 10;
}
