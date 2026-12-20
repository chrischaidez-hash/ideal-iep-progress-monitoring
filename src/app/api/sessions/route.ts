import { createProbeSession } from "@/lib/probeSessions";
import { badRequest, json, ownerKey, requirePack, requireViewer } from "@/lib/session";
import { clampQuestionCount } from "@/lib/sessions";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const body = (await request.json().catch(() => null)) as {
    studentId?: string;
    packId?: string;
    questionCount?: number;
    phase?: string;
    feedbackMode?: string;
  } | null;
  if (!body?.studentId || !body.packId) return badRequest("Choose a student and a skill.");
  const pack = await requirePack(viewer, ownerKey(viewer), body.packId);
  if (pack instanceof Response) return pack;
  const result = await createProbeSession(ownerKey(viewer), {
    studentId: body.studentId,
    packId: body.packId,
    questionCount: clampQuestionCount(body.questionCount ?? 6),
    phase: body.phase,
    feedbackMode: body.feedbackMode,
  });
  if ("error" in result) return json({ error: result.error }, result.status);
  return json(result, 201);
}
