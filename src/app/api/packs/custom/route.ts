import { getPack } from "@/lib/packs";
import { badRequest, json, ownerKey, requireOwner } from "@/lib/session";
import { saveCustomPack } from "@/lib/store";
import { parsePackPayload } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const viewer = await requireOwner(request);
  if (viewer instanceof Response) return viewer;
  const owner = ownerKey(viewer);
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return badRequest("Send a JSON pack.");
  }
  try {
    const pack = parsePackPayload(body, "custom");
    const existingBuiltin = await getPack(owner, pack.packId);
    if (existingBuiltin?.source === "builtin") return badRequest("That pack id is reserved.");
    await saveCustomPack(owner, pack);
    return json({ packId: pack.packId, probeCount: pack.probes.length }, 201);
  } catch (error) {
    return badRequest(error instanceof Error ? error.message : "Could not save the pack.");
  }
}
