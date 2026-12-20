import { getProbe, toPublicProbe } from "@/lib/packs";
import { json, ownerKey, requirePack, requireViewer } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(
  request: Request,
  context: { params: Promise<{ packId: string; probeNumber: string }> },
) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const owner = ownerKey(viewer);
  const { packId, probeNumber } = await context.params;
  const pack = await requirePack(viewer, owner, packId);
  if (pack instanceof Response) return pack;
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
