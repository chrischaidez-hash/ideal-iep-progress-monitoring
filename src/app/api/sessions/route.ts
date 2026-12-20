import { createProbeSession } from "@/lib/probeSessions";
import { badRequest, json, ownerKey, requireViewer } from "@/lib/session";
import { clampQuestionCount } from "@/lib/sessions";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const body = (await request.json().catch(() => null)) as {
    studentId?: string;
    packId?: string;
    questionCount?: number;
    phase?: string;
    feedbackMode?: string;
  } | null;
  if (!body?.studentId || !body.packId) return badRequest("Choose a student and a skill.");
  const result = await createProbeSession(ownerKey(identity), {
    studentId: body.studentId,
    packId: body.packId,
    questionCount: clampQuestionCount(body.questionCount ?? 6),
    phase: body.phase,
    feedbackMode: body.feedbackMode,
  });
  if ("error" in result) return json({ error: result.error }, result.status);
  return json(result, 201);
}
