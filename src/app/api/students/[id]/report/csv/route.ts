import { behaviorGoalSummaries, formatBehaviorValue, getBehaviorGoal, listAbc, listBehaviorLogs } from "@/lib/behavior";
import { entitledPackIds } from "@/lib/entitlements";
import { getPack } from "@/lib/packs";
import { ownerKey, requireViewer } from "@/lib/session";
import { assignmentProgress, getStudent, listAssignments } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const owner = ownerKey(viewer);
  const { id } = await context.params;
  const student = await getStudent(owner, id);
  if (!student) return new Response("Not found", { status: 404 });
  const scope = new URL(request.url).searchParams.get("scope") || "both";
  const allowed = await entitledPackIds(viewer);
  const lines = ["section,student_code,goal,phase,date,measure,value,question_count,baseline,notes"];

  if (scope !== "behavior") {
    const assignments = (await listAssignments(owner, id)).filter(
      (assignment) => allowed === "all" || allowed.has(assignment.pack_id),
    );
    for (const assignment of assignments) {
      const pack = await getPack(owner, assignment.pack_id);
      if (!pack) continue;
      const progress = await assignmentProgress(owner, assignment, pack);
      for (const attempt of [...progress.baselineAttempts, ...progress.progressAttempts]) {
        lines.push(
          ["academic", csv(student.display_code), csv(`${pack.packId} ${pack.shortTitle}`), csv(attempt.phase === "baseline" ? "Baseline" : "Progress Monitoring"), csv(String(attempt.administered_at)), csv(`${Number(attempt.points_earned)}/${Number(attempt.points_possible)}`), Number(attempt.accuracy), attempt.question_count ?? attempt.item_results.length, progress.baselineScore ?? "", csv(attempt.teacher_notes)].join(","),
        );
      }
    }
  }

  if (scope !== "academic") {
    const goals = await behaviorGoalSummaries(owner, id);
    for (const summary of goals) {
      const goal = await getBehaviorGoal(owner, summary.id);
      if (!goal) continue;
      const logs = await listBehaviorLogs(owner, goal.id);
      for (const log of logs) {
        lines.push(
          ["behavior", csv(student.display_code), csv(goal.title), csv(log.phase === "baseline" ? "Baseline" : "Progress Monitoring"), csv(String(log.logged_at)), csv(goal.measurement), csv(formatBehaviorValue(Number(log.value), goal.measurement, goal.unit)), "", summary.collectedBaseline ?? summary.baseline ?? "", csv(log.notes)].join(","),
        );
      }
      const abc = await listAbc(owner, id, goal.id);
      for (const entry of abc) {
        lines.push(
          ["abc", csv(student.display_code), csv(goal.title), csv("ABC"), csv(String(entry.logged_at)), csv(entry.hypothesized_function), csv(`${entry.antecedent} / ${entry.consequence}`), "", "", csv(entry.notes)].join(","),
        );
      }
    }
  }

  return new Response(lines.join("\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${student.display_code}-iep-report.csv"`,
      "cache-control": "private, no-store",
    },
  });
}

function csv(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}
