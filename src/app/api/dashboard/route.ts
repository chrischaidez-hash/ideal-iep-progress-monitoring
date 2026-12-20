import { behaviorGoalSummaries, ensureBehaviorDemo } from "@/lib/behavior";
import { json, ownerKey, requireViewer } from "@/lib/session";
import { dashboardRows, listStudents } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const owner = ownerKey(identity);
  await ensureBehaviorDemo(owner);
  const [rows, students, behavior] = await Promise.all([
    dashboardRows(owner),
    listStudents(owner),
    behaviorGoalSummaries(owner),
  ]);
  const counts = {
    mastered: rows.filter((row) => row.status === "Mastered").length,
    onTrack: rows.filter((row) => row.status === "On Track").length,
    needsIntervention: rows.filter((row) => row.status === "Needs Intervention").length,
    notStarted: rows.filter((row) => row.status === "Not started").length,
  };
  return json({ rows, students: students.length, counts, behavior });
}
