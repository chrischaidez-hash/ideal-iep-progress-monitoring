import { checkSessionItem, getProbeSession } from "@/lib/probeSessions";
import { badRequest, json, ownerKey, requirePack, requireViewer } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const owner = ownerKey(viewer);
  const { id } = await context.params;
  const session = await getProbeSession(owner, id);
  if (!session) return json({ error: "Assignment session not found." }, 404);
  const pack = await requirePack(viewer, owner, session.pack_id);
  if (pack instanceof Response) return pack;
  const body = (await request.json().catch(() => null)) as { itemId?: string; response?: string } | null;
  if (!body?.itemId) return badRequest("Choose a question to check.");
  const result = await checkSessionItem(owner, session, body.itemId, typeof body.response === "string" ? body.response : "");
  if ("error" in result) return json({ error: result.error }, result.status);
  return json(result);
}
