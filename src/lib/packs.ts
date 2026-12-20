import wave2 from "../../data/wave2-queue.json";
import { builtinCatalogPacks, catalogPackById } from "./catalog";
import { sql } from "./db";
import type { Pack, Probe, PublicProbe } from "./types";

export function wave2Queue(): string[] {
  return wave2 as string[];
}

export function builtinPackList(): Pack[] {
  return builtinCatalogPacks();
}

export async function listPacks(owner: string): Promise<Pack[]> {
  const custom = await sql<{ payload: Pack }>(
    "select payload from custom_packs where owner_key = $1 order by created_at asc",
    [owner],
  );
  return [...builtinCatalogPacks(), ...custom.map((row) => row.payload)];
}

export async function getPack(owner: string, packId: string): Promise<Pack | null> {
  const builtin = catalogPackById(packId);
  if (builtin) return builtin;
  const rows = await sql<{ payload: Pack }>(
    "select payload from custom_packs where owner_key = $1 and pack_id = $2",
    [owner, packId],
  );
  return rows[0]?.payload ?? null;
}

export function getProbe(pack: Pack, probeNumber: number): Probe | null {
  return pack.probes.find((probe) => probe.number === probeNumber) ?? null;
}

export function toPublicProbe(probe: Probe): PublicProbe {
  return {
    ...probe,
    items: probe.items.map((item) => {
      if (item.type === "mc") {
        return { id: item.id, type: item.type, prompt: item.prompt, options: item.options, points: item.points };
      }
      if (item.type === "oe") {
        return {
          id: item.id,
          type: item.type,
          prompt: item.prompt,
          scaffold: item.scaffold,
          points: item.points,
        };
      }
      if (item.type === "fill") {
        return {
          id: item.id,
          type: item.type,
          prompt: item.prompt,
          blankCount: item.blankCount,
          points: item.points,
        };
      }
      return { id: item.id, type: item.type, prompt: item.prompt, points: item.points };
    }),
  };
}

export function packSummary(pack: Pack) {
  return {
    packId: pack.packId,
    shortTitle: pack.shortTitle,
    tptTitle: pack.tptTitle,
    domain: pack.domain,
    domainGroup: pack.domainGroup,
    gradeBand: pack.gradeBand,
    criteria: pack.criteria,
    masteryPercent: pack.masteryPercent,
    masteryNeed: pack.masteryNeed,
    masteryOf: pack.masteryOf,
    accommodations: pack.accommodations,
    deidentifiedGoal: pack.deidentifiedGoal,
    skillTarget: pack.skillTarget,
    description: pack.description,
    subjects: pack.subjects,
    keywords: pack.keywords,
    wave: pack.wave,
    source: pack.source,
    probeCount: pack.probes.length,
    tptId: pack.tptId,
    tptUrl: pack.tptUrl,
    category: pack.category ?? (pack.source === "custom" ? "custom" : "iep"),
    group: pack.group,
  };
}

export function domainGroupFor(domain: string): string {
  const value = domain.toLowerCase();
  if (value.includes("sel") || value.includes("social")) return "SEL";
  if (value.includes("writ")) return "Writing";
  if (value.includes("math")) return "Math";
  if (value.includes("read") || value.includes("vocab") || value.includes("ela")) return "Reading & ELA";
  return domain;
}
