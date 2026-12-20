import { badRequest, json, ownerKey, requirePack, requireViewer } from "@/lib/session";
import { assignmentProgress, deleteAssignment, getAssignment, getStudent } from "@/lib/store";
import { sql } from "@/lib/db";
import { cleanText } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const owner = ownerKey(viewer);
  const { id } = await context.params;
  const assignment = await getAssignment(owner, id);
  if (!assignment) return json({ error: "Assignment not found." }, 404);
  const pack = await requirePack(viewer, owner, assignment.pack_id);
  if (pack instanceof Response) return pack;
  const student = await getStudent(owner, assignment.student_id);
  if (!student) return json({ error: "Assignment is incomplete." }, 404);
  const progress = await assignmentProgress(owner, assignment, pack);
  return json({
    student: { id: student.id, displayCode: student.display_code },
    pack: {
      packId: pack.packId,
      shortTitle: pack.shortTitle,
      domainGroup: pack.domainGroup,
      gradeBand: pack.gradeBand,
      criteria: pack.criteria,
      masteryNeed: pack.masteryNeed,
      masteryOf: pack.masteryOf,
      accommodations: pack.accommodations,
      probeCount: pack.probes.length,
    },
    masteryPercent: progress.masteryPercent,
    goalStatement: progress.goalStatement,
    status: progress.status,
    average: progress.average,
    nextProbe: progress.nextProbe,
    questionCount: progress.questionCount,
    feedbackMode: assignment.feedback_mode === "immediate" ? "immediate" : "review",
    baselineScore: progress.baselineScore,
    baselineCount: progress.baselineCount,
    points: progress.points,
    baselineTrials: progress.baselineAttempts.map((attempt, index) => trialPayload(attempt, index + 1)),
    trials: progress.progressAttempts.map((attempt, index) => trialPayload(attempt, index + 1)),
  });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const owner = ownerKey(viewer);
  const { id } = await context.params;
  const assignment = await getAssignment(owner, id);
  if (!assignment) return json({ error: "Assignment not found." }, 404);
  const pack = await requirePack(viewer, owner, assignment.pack_id);
  if (pack instanceof Response) return pack;
  const body = (await request.json().catch(() => null)) as { masteryPercent?: number; goalStatement?: string; questionCount?: number; feedbackMode?: string } | null;
  if (body?.masteryPercent !== undefined) {
    const mastery = Number(body.masteryPercent);
    if (!Number.isFinite(mastery) || mastery < 1 || mastery > 100) return badRequest("Mastery percent must be between 1 and 100.");
    await sql(
      "update assignments set mastery_percent = $3, goal_statement = coalesce($4, goal_statement) where owner_key = $1 and id = $2",
      [owner, id, mastery, body.goalStatement === undefined ? null : cleanText(body.goalStatement, 1200)],
    );
  }
  if (body?.questionCount !== undefined || body?.feedbackMode !== undefined) {
    const { clampQuestionCount } = await import("@/lib/sessions");
    await sql(
      "update assignments set question_count = coalesce($3, question_count), feedback_mode = coalesce($4, feedback_mode) where owner_key = $1 and id = $2",
      [
        owner,
        id,
        body.questionCount === undefined ? null : clampQuestionCount(body.questionCount),
        body.feedbackMode === undefined ? null : body.feedbackMode === "immediate" ? "immediate" : "review",
      ],
    );
  }
  return json({ ok: true });
}

export async function DELETE(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const { id } = await context.params;
  const assignment = await getAssignment(ownerKey(viewer), id);
  if (!assignment) return json({ error: "Assignment not found." }, 404);
  const pack = await requirePack(viewer, ownerKey(viewer), assignment.pack_id);
  if (pack instanceof Response) return pack;
  const ok = await deleteAssignment(ownerKey(viewer), id);
  if (!ok) return json({ error: "Assignment not found." }, 404);
  return json({ ok: true });
}

function trialPayload(attempt: { id: string; probe_number: number; session_number: number | null; administered_at: string; accuracy: string | number; points_earned: string | number; points_possible: string | number; accommodations_used: string; teacher_notes: string; reviewed: boolean; item_results: { type: string; pointsEarned: number; pointsPossible: number }[]; phase: string | null; question_count: number | null }, index: number) {
  return {
    attemptId: attempt.id,
    probeNumber: index,
    sessionNumber: attempt.session_number ?? attempt.probe_number,
    administeredAt: attempt.administered_at,
    accuracy: Number(attempt.accuracy),
    pointsEarned: Number(attempt.points_earned),
    pointsPossible: Number(attempt.points_possible),
    accommodationsUsed: attempt.accommodations_used,
    teacherNotes: attempt.teacher_notes,
    reviewed: attempt.reviewed,
    phase: attempt.phase === "baseline" ? "baseline" : "progress",
    questionCount: attempt.question_count ?? attempt.item_results.length,
    breakdown: breakdown(attempt.item_results),
  };
}

function breakdown(results: { type: string; pointsEarned: number; pointsPossible: number }[]) {
  const groups = { mc: [0, 0], tf: [0, 0], fill: [0, 0], oe: [0, 0] } as Record<string, [number, number]>;
  for (const result of results) {
    const bucket = groups[result.type];
    if (!bucket) continue;
    bucket[0] += Number(result.pointsEarned);
    bucket[1] += Number(result.pointsPossible);
  }
  return {
    mc: groups.mc,
    tf: groups.tf,
    fill: groups.fill,
    oe: groups.oe,
  };
}
