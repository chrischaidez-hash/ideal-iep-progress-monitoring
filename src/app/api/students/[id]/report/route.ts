import { abcSummary, behaviorGoalSummaries, formatBehaviorValue, listAbc, listBehaviorLogs, getBehaviorGoal } from "@/lib/behavior";
import { entitledPackIds } from "@/lib/entitlements";
import { getPack } from "@/lib/packs";
import { json, ownerKey, requireViewer } from "@/lib/session";
import { assignmentProgress, getStudent, listAssignments } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const owner = ownerKey(viewer);
  const { id } = await context.params;
  const student = await getStudent(owner, id);
  if (!student) return json({ error: "Student not found." }, 404);
  const scope = new URL(request.url).searchParams.get("scope") || "both";
  const allowed = await entitledPackIds(viewer);

  const academic = [];
  if (scope !== "behavior") {
    const assignments = (await listAssignments(owner, id)).filter(
      (assignment) => allowed === "all" || allowed.has(assignment.pack_id),
    );
    for (const assignment of assignments) {
      const pack = await getPack(owner, assignment.pack_id);
      if (!pack) continue;
      const progress = await assignmentProgress(owner, assignment, pack);
      academic.push({
        assignmentId: assignment.id,
        packId: pack.packId,
        packTitle: pack.shortTitle,
        goalStatement: progress.goalStatement,
        criteria: pack.criteria,
        masteryPercent: progress.masteryPercent,
        status: progress.status,
        average: progress.average,
        baselineScore: progress.baselineScore,
        baselineCount: progress.baselineCount,
        questionCount: progress.questionCount,
        baselineTrials: progress.baselineAttempts.map((attempt, index) => reportTrial(attempt, index + 1, "baseline")),
        trials: progress.progressAttempts.map((attempt, index) => reportTrial(attempt, index + 1, "progress")),
      });
    }
  }

  const behavior = [];
  if (scope !== "academic") {
    const goals = await behaviorGoalSummaries(owner, id);
    for (const summary of goals) {
      const goal = await getBehaviorGoal(owner, summary.id);
      if (!goal) continue;
      const [logs, abc] = await Promise.all([listBehaviorLogs(owner, goal.id), listAbc(owner, id, goal.id)]);
      behavior.push({
        ...summary,
        operationalDefinition: goal.operational_definition,
        logs: logs.map((log) => ({
          loggedAt: log.logged_at,
          sessionLabel: log.session_label,
          value: Number(log.value),
          displayValue: formatBehaviorValue(Number(log.value), goal.measurement, goal.unit),
          notes: log.notes,
          phase: log.phase === "baseline" ? "baseline" : "progress",
        })),
        abcSummary: abcSummary(abc),
      });
    }
  }

  return json({
    student: { id: student.id, displayCode: student.display_code },
    scope,
    academic,
    behavior,
  });
}

function reportTrial(attempt: { administered_at: string; accuracy: string | number; points_earned: string | number; points_possible: string | number; accommodations_used: string; teacher_notes: string; item_results: { type: string; pointsEarned: number; pointsPossible: number }[]; question_count: number | null }, index: number, phase: string) {
  return {
    probeNumber: index,
    administeredAt: attempt.administered_at,
    accuracy: Number(attempt.accuracy),
    pointsEarned: Number(attempt.points_earned),
    pointsPossible: Number(attempt.points_possible),
    accommodationsUsed: attempt.accommodations_used,
    teacherNotes: attempt.teacher_notes,
    phase,
    questionCount: attempt.question_count ?? attempt.item_results.length,
    breakdown: {
      mc: sumType(attempt.item_results, "mc"),
      tf: sumType(attempt.item_results, "tf"),
      fill: sumType(attempt.item_results, "fill"),
      oe: sumType(attempt.item_results, "oe"),
    },
  };
}

function sumType(results: { type: string; pointsEarned: number; pointsPossible: number }[], type: string): [number, number] {
  return results
    .filter((item) => item.type === type)
    .reduce<[number, number]>((total, item) => [total[0] + Number(item.pointsEarned), total[1] + Number(item.pointsPossible)], [0, 0]);
}
