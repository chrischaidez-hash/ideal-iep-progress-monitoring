import {
  abcSummary,
  formatBehaviorValue,
  getBehaviorGoal,
  listAbc,
  listBehaviorLogs,
  meetsTarget,
} from "@/lib/behavior";
import { json, ownerKey, requireViewer } from "@/lib/session";
import { getStudent } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const owner = ownerKey(identity);
  const { id } = await context.params;
  const goal = await getBehaviorGoal(owner, id);
  if (!goal) return json({ error: "Behavior goal not found." }, 404);
  const student = await getStudent(owner, goal.student_id);
  if (!student) return json({ error: "Student not found." }, 404);
  const [logs, abc] = await Promise.all([listBehaviorLogs(owner, goal.id), listAbc(owner, student.id, goal.id)]);
  const baselineLogs = logs.filter((log) => log.phase === "baseline");
  const collectedBaseline =
    baselineLogs.length === 0
      ? null
      : Math.round((baselineLogs.reduce((sum, log) => sum + Number(log.value), 0) / baselineLogs.length) * 10) / 10;
  return json({
    student: { id: student.id, displayCode: student.display_code },
    goal: {
      id: goal.id,
      title: goal.title,
      kind: goal.kind,
      direction: goal.direction,
      measurement: goal.measurement,
      operationalDefinition: goal.operational_definition,
      baseline: collectedBaseline ?? (goal.baseline == null ? null : Number(goal.baseline)),
      collectedBaseline,
      plannedBaseline: goal.baseline == null ? null : Number(goal.baseline),
      baselineCount: baselineLogs.length,
      targetValue: Number(goal.target_value),
      targetComparator: goal.target_comparator,
      unit: goal.unit,
      intervalCount: goal.interval_count,
      opportunityCount: goal.opportunity_count,
    },
    logs: logs.map((log) => ({
      id: log.id,
      loggedAt: log.logged_at,
      sessionLabel: log.session_label,
      phase: log.phase === "baseline" ? "baseline" : "progress",
      value: Number(log.value),
      displayValue: formatBehaviorValue(Number(log.value), goal.measurement, goal.unit),
      met: meetsTarget(Number(log.value), goal),
      notes: log.notes,
      rawCount: log.raw_count,
      durationSeconds: log.duration_seconds,
      intervalsObserved: log.intervals_observed,
      intervalsSuccess: log.intervals_success,
      opportunitiesMet: log.opportunities_met,
      opportunitiesTotal: log.opportunities_total,
    })),
    abc,
    abcSummary: abcSummary(abc),
  });
}
