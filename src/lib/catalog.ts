import catalog from "../../data/tpt_catalog_250.json";
import type { FillItem, McItem, OeItem, Pack, Probe, ProbeItem, TfItem } from "./types";

function domainGroupFor(domain: string): string {
  const value = domain.toLowerCase();
  if (value.includes("sel") || value.includes("social")) return "SEL";
  if (value.includes("writ")) return "Writing";
  if (value.includes("math")) return "Math";
  if (value.includes("read") || value.includes("vocab") || value.includes("ela")) return "Reading & ELA";
  return domain;
}

type CatalogItem = {
  pack_id: string;
  tpt_id: string;
  tpt_url: string;
  title: string;
  category: "iep" | "foundational" | string;
  wave?: number;
  subject?: string;
  domain?: string;
  grade_band?: string;
  goal_statement?: string;
  skill_focus?: string;
  group?: string;
  standards?: string[] | string;
  probes?: CatalogProbe[];
  digital_tracking?: Pack;
  tracking_template?: TrackingTemplate;
};

type CatalogProbe = {
  id: string;
  packId: string;
  number: number;
  title: string;
  directions: string;
  stimulusLabel: string;
  stimulus: string;
  wordBank?: string[];
  items: ProbeItem[];
};

type TrackingTemplate = {
  suggested_mastery?: string;
  sections: Array<{
    section: string;
    type: string;
    label: string;
    items: Array<{
      number: number;
      type: string;
      prompt: string;
      answer?: string;
      answerIndex?: number;
      answerBool?: boolean;
      options?: string[];
      directions?: string;
      section_heading?: string;
      word_bank?: string[];
    }>;
  }>;
};

type CatalogFile = { items: CatalogItem[] };

const catalogFile = catalog as CatalogFile;

let cachedPacks: Pack[] | null = null;
let cachedByPackId: Map<string, Pack> | null = null;
let cachedByTptId: Map<string, Pack> | null = null;

export function catalogItems(): CatalogItem[] {
  return catalogFile.items;
}

export function builtinCatalogPacks(): Pack[] {
  if (!cachedPacks) {
    cachedPacks = catalogFile.items.map(toPack);
    cachedByPackId = new Map(cachedPacks.map((pack) => [pack.packId, pack]));
    cachedByTptId = new Map(cachedPacks.map((pack) => [pack.tptId ?? "", pack]));
  }
  return cachedPacks;
}

export function catalogPackById(packId: string): Pack | null {
  builtinCatalogPacks();
  return cachedByPackId?.get(packId) ?? null;
}

export function catalogPackByTptId(tptId: string): Pack | null {
  builtinCatalogPacks();
  return cachedByTptId?.get(String(tptId)) ?? null;
}

export function productMapRows(): Array<{ tptProductId: string; packId: string; title: string; category: string }> {
  return catalogFile.items.map((item) => ({
    tptProductId: String(item.tpt_id),
    packId: item.pack_id,
    title: item.title,
    category: item.category,
  }));
}

function toPack(item: CatalogItem): Pack {
  if (item.category === "iep" || item.pack_id.startsWith("PM-")) return iepPack(item);
  return foundationalPack(item);
}

function iepPack(item: CatalogItem): Pack {
  const tracking = item.digital_tracking;
  const probes = (tracking?.probes ?? item.probes ?? []) as Probe[];
  return {
    packId: item.pack_id,
    shortTitle: tracking?.shortTitle || item.skill_focus || item.title,
    tptTitle: tracking?.tptTitle || item.title,
    domain: tracking?.domain || item.domain || item.subject || "IEP",
    domainGroup: tracking?.domainGroup || domainGroupFor(item.domain || item.subject || ""),
    gradeBand: tracking?.gradeBand || item.grade_band || "K-12",
    criteria: tracking?.criteria || "80% accuracy across 4 of 5 trials",
    masteryPercent: tracking?.masteryPercent ?? 80,
    masteryNeed: tracking?.masteryNeed ?? 4,
    masteryOf: tracking?.masteryOf ?? 5,
    accommodations: tracking?.accommodations || "",
    deidentifiedGoal: tracking?.deidentifiedGoal || item.goal_statement || "",
    skillTarget: tracking?.skillTarget || item.skill_focus || item.title,
    description: tracking?.description || item.title,
    subjects: tracking?.subjects || [item.subject || "Special Education"],
    keywords: tracking?.keywords || `${item.pack_id} ${item.title}`,
    wave: tracking?.wave ?? item.wave ?? 1,
    source: "builtin",
    probes,
    tptId: String(item.tpt_id),
    tptUrl: item.tpt_url,
    category: "iep",
  };
}

function foundationalPack(item: CatalogItem): Pack {
  const template = item.tracking_template;
  const sections = template?.sections ?? [];
  const probes: Probe[] = sections.map((section, index) => {
    const wordBank = [...new Set(section.items.flatMap((entry) => entry.word_bank ?? []))];
    return {
      id: `${item.pack_id}-${String(index + 1).padStart(2, "0")}`,
      packId: item.pack_id,
      number: index + 1,
      title: section.label || section.section,
      directions: section.items.find((entry) => entry.directions)?.directions || `Complete the ${section.label} questions.`,
      stimulusLabel: section.section || section.label,
      stimulus: item.skill_focus || item.title,
      wordBank,
      items: section.items.map((entry) => toProbeItem(entry, section.type)),
    };
  });
  const mastery = masteryFrom(template?.suggested_mastery);
  const standards = Array.isArray(item.standards) ? item.standards.join(", ") : item.standards || "";
  return {
    packId: item.pack_id,
    shortTitle: item.skill_focus || item.title,
    tptTitle: item.title,
    domain: item.subject || "Foundational Skills",
    domainGroup: domainGroupFor(item.subject || ""),
    gradeBand: item.grade_band || "K-12",
    criteria: template?.suggested_mastery || "80% accuracy",
    masteryPercent: mastery,
    masteryNeed: 4,
    masteryOf: 5,
    accommodations: "Read directions aloud, word bank, extra time",
    deidentifiedGoal: `By ___/___/20___, _______________ will demonstrate ${item.skill_focus || item.title} with at least ${mastery}% accuracy.`,
    skillTarget: item.skill_focus || item.title,
    description: `${item.group || "Foundational Skills"} · ${item.title}${standards ? ` · ${standards}` : ""}`,
    subjects: [item.subject || "Foundational Skills", "Special Education"],
    keywords: `${item.pack_id} ${item.tpt_id} ${item.title} ${item.skill_focus || ""} ${item.group || ""}`,
    wave: 0,
    source: "builtin",
    probes,
    tptId: String(item.tpt_id),
    tptUrl: item.tpt_url,
    category: "foundational",
    group: item.group,
  };
}

function toProbeItem(
  entry: TrackingTemplate["sections"][number]["items"][number],
  sectionType: string,
): ProbeItem {
  const type = entry.type || sectionType;
  const id = `${type}${entry.number}`;
  if (type === "mc") {
    const options = entry.options ?? [];
    const answerIndex = Number.isInteger(entry.answerIndex) ? Number(entry.answerIndex) : Math.max(0, options.indexOf(entry.answer || ""));
    const item: McItem = { id, type: "mc", prompt: entry.prompt, options, answerIndex, points: 1 };
    return item;
  }
  if (type === "tf") {
    const item: TfItem = {
      id,
      type: "tf",
      prompt: entry.prompt,
      answerBool: typeof entry.answerBool === "boolean" ? entry.answerBool : String(entry.answer || "").toLowerCase() === "true",
      points: 1,
    };
    return item;
  }
  if (type === "oe") {
    const item: OeItem = {
      id,
      type: "oe",
      prompt: entry.prompt,
      scaffold: "",
      rubric: entry.answer || "1 pt: Complete response that matches the skill.",
      points: 1,
    };
    return item;
  }
  const blanks = Math.max(1, (entry.prompt.match(/_{2,}/g) ?? []).length);
  const item: FillItem = {
    id,
    type: "fill",
    prompt: entry.prompt,
    answer: entry.answer || "",
    acceptedAnswers: entry.answer ? [entry.answer] : [],
    blankCount: blanks,
    points: 1,
  };
  return item;
}

function masteryFrom(value: string | undefined): number {
  const match = String(value || "").match(/(\d+)\s*%/);
  return match ? Number(match[1]) : 80;
}
