import { getPack } from "@/lib/packs";
import { json, ownerKey, requireViewer } from "@/lib/session";
import { getSkillVideo } from "@/lib/store";
import { skillGuide } from "@/lib/skills";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ packId: string }> }) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const owner = ownerKey(identity);
  const { packId } = await context.params;
  const pack = await getPack(owner, packId);
  if (!pack) return json({ error: "Skill not found." }, 404);
  const probe = pack.probes[0];
  const sample = probe?.items.find((item) => item.type === "mc") ?? probe?.items[0];
  return json({
    packId: pack.packId,
    shortTitle: pack.shortTitle,
    domainGroup: pack.domainGroup,
    gradeBand: pack.gradeBand,
    skillTarget: pack.skillTarget,
    deidentifiedGoal: pack.deidentifiedGoal,
    criteria: pack.criteria,
    masteryPercent: pack.masteryPercent,
    poolSize: pack.probes.reduce((sum, item) => sum + item.items.length, 0),
    videoUrl: await getSkillVideo(owner, pack.packId),
    guide: skillGuide(pack.packId, pack.skillTarget, pack.domainGroup),
    sample: sample
      ? {
          type: sample.type,
          prompt: sample.prompt,
          options: sample.type === "mc" ? sample.options : undefined,
          stimulusLabel: probe.stimulusLabel,
          stimulus: probe.stimulus.slice(0, 420),
        }
      : null,
  });
}
