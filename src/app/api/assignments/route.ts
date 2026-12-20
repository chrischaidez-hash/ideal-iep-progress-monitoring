import { badRequest, json, ownerKey, requirePack, requireViewer } from "@/lib/session";
import { createAssignment, getStudent } from "@/lib/store";
import { cleanText } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const owner = ownerKey(viewer);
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
  const pack = await requirePack(viewer, owner, body.packId);
  if (pack instanceof Response) return pack;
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
