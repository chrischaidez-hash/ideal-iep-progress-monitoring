import { getProbeSession, publicSessionPayload } from "@/lib/probeSessions";
import { json, ownerKey, requirePack, requireViewer } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const owner = ownerKey(viewer);
  const { id } = await context.params;
  const session = await getProbeSession(owner, id);
  if (!session) return json({ error: "Assignment session not found." }, 404);
  const pack = await requirePack(viewer, owner, session.pack_id);
  if (pack instanceof Response) return pack;
  const payload = await publicSessionPayload(owner, session);
  if (!payload) return json({ error: "Assignment session is incomplete." }, 404);
  return json(payload);
}
