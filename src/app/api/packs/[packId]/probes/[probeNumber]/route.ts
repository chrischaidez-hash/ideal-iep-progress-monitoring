import { getPack, getProbe, toPublicProbe } from "@/lib/packs";
import { json, ownerKey, requireViewer } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ packId: string; probeNumber: string }> },
) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const owner = ownerKey(identity);
  const { packId, probeNumber } = await context.params;
  const pack = await getPack(owner, packId);
  if (!pack) return json({ error: "Pack not found." }, 404);
  const probe = getProbe(pack, Number(probeNumber));
  if (!probe) return json({ error: "Probe not found." }, 404);
  return json({
    pack: {
      packId: pack.packId,
      shortTitle: pack.shortTitle,
      domainGroup: pack.domainGroup,
      gradeBand: pack.gradeBand,
      accommodations: pack.accommodations,
      criteria: pack.criteria,
    },
    probe: toPublicProbe(probe),
  });
}
