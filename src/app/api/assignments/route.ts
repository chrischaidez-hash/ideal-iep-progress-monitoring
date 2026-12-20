import { getPack } from "@/lib/packs";
import { badRequest, json, ownerKey, requireViewer } from "@/lib/session";
import { createAssignment, getStudent } from "@/lib/store";
import { cleanText } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const owner = ownerKey(identity);
  const body = (await request.json().catch(() => null)) as {
    studentId?: string;
    packId?: string;
    masteryPercent?: number;
    goalStatement?: string;
    questionCount?: number;
    feedbackMode?: string;
  } | null;
  if (!body?.studentId || !body.packId) return badRequest("Choose a student and a pack.");
  const student = await getStudent(owner, body.studentId);
  if (!student) return json({ error: "Student not found." }, 404);
  const pack = await getPack(owner, body.packId);
  if (!pack) return json({ error: "Pack not found." }, 404);
  const mastery =
    typeof body.masteryPercent === "number" && body.masteryPercent >= 1 && body.masteryPercent <= 100
      ? body.masteryPercent
      : null;
  const assignment = await createAssignment(
    owner,
    student.id,
    pack.packId,
    mastery,
    cleanText(body.goalStatement, 1200) || null,
    body.questionCount,
    body.feedbackMode,
  );
  return json({ assignment }, 201);
}
