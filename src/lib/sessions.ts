import type { Pack, Probe, ProbeItem, PublicItem } from "./types";

export type QuestionType = ProbeItem["type"];

export type PooledItem = {
  publicId: string;
  probeNumber: number;
  probeTitle: string;
  stimulusLabel: string;
  stimulus: string;
  wordBank: string[];
  directions: string;
  item: ProbeItem;
};

export function clampQuestionCount(value: unknown, fallback = 6): number {
  const count = Number(value);
  if (!Number.isFinite(count)) return fallback;
  return Math.min(20, Math.max(5, Math.round(count)));
}

export function publicItemId(probeNumber: number, itemId: string): string {
  return `${probeNumber}:${itemId}`;
}

export function poolItems(pack: Pack): PooledItem[] {
  return pack.probes.flatMap((probe) =>
    probe.items.map((item) => ({
      publicId: publicItemId(probe.number, item.id),
      probeNumber: probe.number,
      probeTitle: probe.title,
      stimulusLabel: probe.stimulusLabel,
      stimulus: probe.stimulus,
      wordBank: probe.wordBank,
      directions: probe.directions,
      item,
    })),
  );
}

export function balancedTypeCounts(questionCount: number): Record<QuestionType, number> {
  const count = clampQuestionCount(questionCount);
  const counts: Record<QuestionType, number> = { mc: 1, tf: 1, fill: 1, oe: 1 };
  let remaining = count - 4;
  const weights: Record<QuestionType, number> = { mc: 1, tf: 2, fill: 2, oe: 1 };
  const weightSum = 6;
  const extras = (Object.keys(weights) as QuestionType[]).map((type) => {
    const exact = (remaining * weights[type]) / weightSum;
    return { type, whole: Math.floor(exact), frac: exact - Math.floor(exact) };
  });
  for (const extra of extras) counts[extra.type] += extra.whole;
  remaining -= extras.reduce((sum, extra) => sum + extra.whole, 0);
  extras.sort((a, b) => b.frac - a.frac || weights[b.type] - weights[a.type]);
  for (const extra of extras) {
    if (remaining <= 0) break;
    counts[extra.type] += 1;
    remaining -= 1;
  }
  return counts;
}

export function selectSessionItems(pack: Pack, questionCount: number, recentIds: string[]): PooledItem[] {
  const count = clampQuestionCount(questionCount);
  const pool = poolItems(pack);
  const recent = new Set(recentIds);
  const targets = balancedTypeCounts(count);
  const selected: PooledItem[] = [];
  const used = new Set<string>();

  for (const type of ["mc", "tf", "fill", "oe"] as QuestionType[]) {
    const candidates = pool.filter((entry) => entry.item.type === type);
    const fresh = shuffle(candidates.filter((entry) => !recent.has(entry.publicId)));
    const reused = shuffle(candidates.filter((entry) => recent.has(entry.publicId)));
    for (const entry of [...fresh, ...reused]) {
      if (selected.filter((item) => item.item.type === type).length >= targets[type]) break;
      if (used.has(entry.publicId)) continue;
      selected.push(entry);
      used.add(entry.publicId);
    }
  }

  if (selected.length < count) {
    const leftovers = shuffle(pool.filter((entry) => !used.has(entry.publicId)));
    const fresh = leftovers.filter((entry) => !recent.has(entry.publicId));
    const reused = leftovers.filter((entry) => recent.has(entry.publicId));
    for (const entry of [...fresh, ...reused]) {
      if (selected.length >= count) break;
      selected.push(entry);
      used.add(entry.publicId);
    }
  }

  return selected
    .slice(0, Math.min(count, pool.length))
    .sort((a, b) => a.probeNumber - b.probeNumber || typeOrder(a.item.type) - typeOrder(b.item.type));
}

export function resolveSessionItems(pack: Pack, itemIds: string[]): PooledItem[] {
  const pool = new Map(poolItems(pack).map((entry) => [entry.publicId, entry]));
  return itemIds.map((id) => pool.get(id)).filter((entry): entry is PooledItem => Boolean(entry));
}

export function sessionProbe(pack: Pack, items: PooledItem[], phase: string, questionCount: number): Probe {
  return {
    id: `${pack.packId}-session`,
    packId: pack.packId,
    number: 0,
    title: phase === "baseline" ? "Baseline probe" : "Progress monitoring probe",
    directions: "Read each passage or prompt, then answer the questions that follow. Your teacher chose the length of this assignment.",
    stimulusLabel: "Assignment items",
    stimulus: "",
    wordBank: [...new Set(items.flatMap((entry) => entry.wordBank))],
    items: items.map((entry) => ({ ...entry.item, id: entry.publicId })),
  };
}

export function toPublicSessionItem(entry: PooledItem): PublicItem & {
  probeNumber: number;
  probeTitle: string;
  stimulusLabel: string;
  stimulus: string;
  wordBank: string[];
} {
  const item = entry.item;
  const base = {
    id: entry.publicId,
    type: item.type,
    prompt: item.prompt,
    points: item.points,
    probeNumber: entry.probeNumber,
    probeTitle: entry.probeTitle,
    stimulusLabel: entry.stimulusLabel,
    stimulus: entry.stimulus,
    wordBank: entry.wordBank,
  };
  if (item.type === "mc") return { ...base, options: item.options };
  if (item.type === "oe") return { ...base, scaffold: item.scaffold };
  if (item.type === "fill") return { ...base, blankCount: item.blankCount };
  return base;
}

function typeOrder(type: QuestionType): number {
  return { mc: 0, tf: 1, fill: 2, oe: 3 }[type];
}

function shuffle<T>(items: T[]): T[] {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}
