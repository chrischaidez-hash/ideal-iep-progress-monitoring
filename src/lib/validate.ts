import { domainGroupFor } from "./packs";
import type { Pack, Probe, ProbeItem } from "./types";

const MAX_PROBES = 12;

export function cleanCode(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const code = value.trim().replace(/\s+/g, " ");
  if (code.length < 1 || code.length > 40) return null;
  return code;
}

export function cleanText(value: unknown, max: number): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

export function parsePackPayload(input: unknown, source: "custom"): Pack {
  if (!input || typeof input !== "object") throw new Error("Pack JSON must be an object.");
  const raw = input as Record<string, unknown>;
  const packId = cleanText(raw.packId ?? raw.pack_id, 40);
  const shortTitle = cleanText(raw.shortTitle ?? raw.short_title ?? raw.title, 120);
  const domain = cleanText(raw.domain, 80) || "Custom";
  const gradeBand = cleanText(raw.gradeBand ?? raw.grade_band, 20) || "K-12";
  const criteria = cleanText(raw.criteria, 200) || "80% accuracy across 4 of 5 trials";
  const goal = cleanText(raw.deidentifiedGoal ?? raw.deidentified_goal, 1200);
  if (!packId || !/^[A-Za-z0-9._-]{2,40}$/.test(packId)) {
    throw new Error("Pack id must be 2-40 letters, numbers, dots, dashes, or underscores.");
  }
  if (packId.startsWith("PM-")) throw new Error("Custom pack ids cannot reuse the built-in PM- ids.");
  if (!shortTitle) throw new Error("Pack title is required.");
  if (!goal) throw new Error("A de-identified goal statement is required.");
  const probesRaw = raw.probes;
  if (!Array.isArray(probesRaw) || probesRaw.length < 1 || probesRaw.length > MAX_PROBES) {
    throw new Error("A pack needs between 1 and 12 probes.");
  }
  const probes = probesRaw.map((probe, index) => parseProbe(packId, index + 1, probe));
  const masteryPercent = Number(raw.masteryPercent ?? raw.mastery_percent ?? percentFrom(criteria));
  const window = windowFrom(criteria);
  return {
    packId,
    shortTitle,
    tptTitle: cleanText(raw.tptTitle ?? raw.tpt_title, 180) || shortTitle,
    domain,
    domainGroup: cleanText(raw.domainGroup ?? raw.domain_group, 40) || domainGroupFor(domain),
    gradeBand,
    criteria,
    masteryPercent: Number.isFinite(masteryPercent) ? Math.min(100, Math.max(1, masteryPercent)) : 80,
    masteryNeed: Number(raw.masteryNeed ?? window.need),
    masteryOf: Number(raw.masteryOf ?? window.of),
    accommodations: cleanText(raw.accommodations, 400),
    deidentifiedGoal: goal,
    skillTarget: cleanText(raw.skillTarget ?? raw.skill_target, 200) || shortTitle,
    description: cleanText(raw.description, 600),
    subjects: Array.isArray(raw.subjects) ? raw.subjects.map((item) => cleanText(item, 40)).filter(Boolean).slice(0, 8) : [],
    keywords: cleanText(raw.keywords, 400),
    wave: Number(raw.wave) === 2 ? 2 : 2,
    source,
    probes,
  };
}

function parseProbe(packId: string, number: number, input: unknown): Probe {
  if (!input || typeof input !== "object") throw new Error(`Probe ${number} is invalid.`);
  const raw = input as Record<string, unknown>;
  const items = Array.isArray(raw.items) ? raw.items.map((item, index) => parseItem(item, index)) : itemsFromLegacy(raw);
  const types = new Set(items.map((item) => item.type));
  for (const needed of ["mc", "tf", "fill", "oe"] as const) {
    if (!types.has(needed)) throw new Error(`Probe ${number} must include a ${needed} item.`);
  }
  return {
    id: `${packId}-${String(number).padStart(2, "0")}`,
    packId,
    number,
    title: cleanText(raw.title, 120) || `Probe ${number}`,
    directions: cleanText(raw.directions, 500),
    stimulusLabel: cleanText(raw.stimulusLabel ?? raw.stimulus_label, 80) || "Stimulus",
    stimulus: cleanText(raw.stimulus, 4000),
    wordBank: Array.isArray(raw.wordBank ?? raw.word_bank)
      ? ((raw.wordBank ?? raw.word_bank) as unknown[]).map((item) => cleanText(item, 60)).filter(Boolean).slice(0, 12)
      : [],
    items,
  };
}

function parseItem(input: unknown, index: number): ProbeItem {
  if (!input || typeof input !== "object") throw new Error(`Item ${index + 1} is invalid.`);
  const raw = input as Record<string, unknown>;
  const type = raw.type;
  const prompt = cleanText(raw.prompt ?? raw.q, 800);
  if (!prompt) throw new Error(`Item ${index + 1} needs a prompt.`);
  if (type === "mc") {
    const options = Array.isArray(raw.options) ? raw.options.map((item) => cleanText(item, 300)).filter(Boolean) : [];
    const answerIndex = Number(raw.answerIndex ?? raw.ans);
    if (options.length < 2 || !Number.isInteger(answerIndex) || answerIndex < 0 || answerIndex >= options.length) {
      throw new Error("Multiple-choice items need options and a valid answer index.");
    }
    return { id: cleanText(raw.id, 20) || `mc${index + 1}`, type: "mc", prompt, options, answerIndex, points: 1 };
  }
  if (type === "tf") {
    const answerBool = raw.answerBool ?? raw.ans;
    if (typeof answerBool !== "boolean") throw new Error("True/False items need a boolean answer.");
    return { id: cleanText(raw.id, 20) || `tf${index + 1}`, type: "tf", prompt, answerBool, points: 1 };
  }
  if (type === "fill") {
    const answer = cleanText(raw.answer ?? raw.ans, 200);
    if (!answer) throw new Error("Fill-in items need an answer.");
    return {
      id: cleanText(raw.id, 20) || `fill${index + 1}`,
      type: "fill",
      prompt,
      answer,
      acceptedAnswers: Array.isArray(raw.acceptedAnswers) ? raw.acceptedAnswers.map((item) => cleanText(item, 200)).filter(Boolean) : [answer],
      blankCount: Number(raw.blankCount) > 1 ? 2 : 1,
      points: 1,
    };
  }
  if (type === "oe") {
    const rubric = cleanText(raw.rubric, 800);
    if (!rubric) throw new Error("Open-ended items need a rubric.");
    return {
      id: cleanText(raw.id, 20) || `oe${index + 1}`,
      type: "oe",
      prompt,
      scaffold: cleanText(raw.scaffold, 300),
      rubric,
      points: 1,
    };
  }
  throw new Error(`Item ${index + 1} has an unknown type.`);
}

function itemsFromLegacy(raw: Record<string, unknown>): ProbeItem[] {
  const items: ProbeItem[] = [];
  if (raw.mc) items.push(parseItem({ ...(raw.mc as object), type: "mc", prompt: (raw.mc as { q?: string }).q }, 0));
  if (Array.isArray(raw.tf)) {
    raw.tf.forEach((tf, index) => {
      const row = tf as { stmt?: string; ans?: boolean };
      items.push(parseItem({ type: "tf", prompt: row.stmt, answerBool: row.ans }, index + 1));
    });
  }
  if (Array.isArray(raw.fill)) {
    raw.fill.forEach((fill, index) => {
      const row = fill as { prompt?: string; ans?: string };
      items.push(parseItem({ type: "fill", prompt: row.prompt, answer: row.ans }, index + 3));
    });
  }
  if (raw.open_ended || raw.openEnded) {
    const oe = (raw.open_ended ?? raw.openEnded) as { q?: string; scaffold?: string; rubric?: string };
    items.push(parseItem({ type: "oe", prompt: oe.q, scaffold: oe.scaffold, rubric: oe.rubric }, 6));
  }
  return items;
}

function percentFrom(criteria: string): number {
  const match = criteria.match(/(\d+)\s*%/);
  return match ? Number(match[1]) : 80;
}

function windowFrom(criteria: string): { need: number; of: number } {
  const match = criteria.match(/(\d+)\s*(?:of|out of)\s*(\d+)/i);
  if (!match) return { need: 4, of: 5 };
  return { need: Number(match[1]), of: Number(match[2]) };
}
