import { createAbc, getBehaviorGoal } from "@/lib/behavior";
import { badRequest, json, ownerKey, requireViewer } from "@/lib/session";
import { getStudent } from "@/lib/store";
import { cleanText } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const owner = ownerKey(identity);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  const studentId = cleanText(body?.studentId, 80);
  const student = await getStudent(owner, studentId);
  if (!student) return json({ error: "Student not found." }, 404);
  const goalId = cleanText(body?.goalId, 80);
  if (goalId) {
    const goal = await getBehaviorGoal(owner, goalId);
    if (!goal || goal.student_id !== student.id) return json({ error: "Behavior goal not found." }, 404);
  }
  const behaviorText = cleanText(body?.behaviorText, 160);
  if (!behaviorText) return badRequest("Describe the behavior.");
  const entry = await createAbc(owner, {
    studentId: student.id,
    goalId: goalId || null,
    setting: cleanText(body?.setting, 80),
    antecedent: cleanText(body?.antecedent, 160),
    behaviorText,
    consequence: cleanText(body?.consequence, 160),
    intensity: cleanText(body?.intensity, 20),
    hypothesizedFunction: cleanText(body?.hypothesizedFunction, 40),
    notes: cleanText(body?.notes, 400),
  });
  return json({ entry }, 201);
}
