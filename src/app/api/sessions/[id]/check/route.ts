import { checkSessionItem, getProbeSession } from "@/lib/probeSessions";
import { badRequest, json, ownerKey, requireViewer } from "@/lib/session";

export const dynamic = "force-dynamic";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const owner = ownerKey(identity);
  const { id } = await context.params;
  const session = await getProbeSession(owner, id);
  if (!session) return json({ error: "Assignment session not found." }, 404);
  const body = (await request.json().catch(() => null)) as { itemId?: string; response?: string } | null;
  if (!body?.itemId) return badRequest("Choose a question to check.");
  const result = await checkSessionItem(owner, session, body.itemId, typeof body.response === "string" ? body.response : "");
  if ("error" in result) return json({ error: result.error }, result.status);
  return json(result);
}
