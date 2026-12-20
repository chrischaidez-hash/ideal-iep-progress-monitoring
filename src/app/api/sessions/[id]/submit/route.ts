import { getProbeSession, submitProbeSession } from "@/lib/probeSessions";
import { json, ownerKey, requirePack, requireViewer } from "@/lib/session";
import { cleanText } from "@/lib/validate";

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
  const body = (await request.json().catch(() => null)) as {
    responses?: Record<string, string>;
    accommodationsUsed?: string;
  } | null;
  const result = await submitProbeSession(owner, session, body?.responses ?? {}, cleanText(body?.accommodationsUsed, 400));
  if ("error" in result) return json({ error: result.error, attemptId: result.attemptId }, result.status);
  return json(result, 201);
}
