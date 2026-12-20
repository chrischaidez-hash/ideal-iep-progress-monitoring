import { behaviorGoalSummaries, ensureBehaviorDemo } from "@/lib/behavior";
import { entitledPackIds } from "@/lib/entitlements";
import { getPack } from "@/lib/packs";
import { badRequest, json, ownerKey, requireViewer } from "@/lib/session";
import {
  assignmentProgress,
  deleteStudent,
  getStudent,
  listAssignments,
  updateStudent,
} from "@/lib/store";
import { cleanCode, cleanText } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const owner = ownerKey(viewer);
  const { id } = await context.params;
  const student = await getStudent(owner, id);
  if (!student) return json({ error: "Student not found." }, 404);
  await ensureBehaviorDemo(owner);
  const allowed = await entitledPackIds(viewer);
  const assignments = (await listAssignments(owner, id)).filter(
    (assignment) => allowed === "all" || allowed.has(assignment.pack_id),
  );
  const behaviorGoals = await behaviorGoalSummaries(owner, id);
  const goals = [];
  for (const assignment of assignments) {
    const pack = await getPack(owner, assignment.pack_id);
    if (!pack) continue;
    const progress = await assignmentProgress(owner, assignment, pack);
    goals.push({
      assignmentId: assignment.id,
      packId: pack.packId,
      packTitle: pack.shortTitle,
      domainGroup: pack.domainGroup,
      gradeBand: pack.gradeBand,
      criteria: pack.criteria,
      masteryPercent: progress.masteryPercent,
      goalStatement: progress.goalStatement,
      status: progress.status,
      average: progress.average,
      nextProbe: progress.nextProbe,
      completedCount: progress.completedCount,
      probeCount: pack.probes.length,
      questionCount: progress.questionCount,
      baselineScore: progress.baselineScore,
      baselineCount: progress.baselineCount,
      completedProbes: progress.latest.map((attempt) => attempt.probe_number),
    });
  }
  return json({ student, goals, behaviorGoals });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const { id } = await context.params;
  const body = (await request.json().catch(() => null)) as { displayCode?: string; notes?: string } | null;
  const displayCode = cleanCode(body?.displayCode);
  if (!displayCode) return badRequest("Enter initials, a nickname, or a student code.");
  const student = await updateStudent(ownerKey(viewer), id, displayCode, cleanText(body?.notes, 500));
  if (!student) return json({ error: "Student not found." }, 404);
  return json({ student });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const { id } = await context.params;
  const ok = await deleteStudent(ownerKey(viewer), id);
  if (!ok) return json({ error: "Student not found." }, 404);
  return json({ ok: true });
}
