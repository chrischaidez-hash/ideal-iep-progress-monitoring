import { getProbeSession, publicSessionPayload } from "@/lib/probeSessions";
import { json, ownerKey, requireViewer } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const owner = ownerKey(identity);
  const { id } = await context.params;
  const session = await getProbeSession(owner, id);
  if (!session) return json({ error: "Assignment session not found." }, 404);
  const payload = await publicSessionPayload(owner, session);
  if (!payload) return json({ error: "Assignment session is incomplete." }, 404);
  return json(payload);
}
