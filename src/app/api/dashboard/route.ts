import { behaviorGoalSummaries, ensureBehaviorDemo } from "@/lib/behavior";
import { entitledPackIds } from "@/lib/entitlements";
import { json, ownerKey, requireViewer } from "@/lib/session";
import { dashboardRows, listStudents } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const owner = ownerKey(viewer);
  await ensureBehaviorDemo(owner);
  const allowed = await entitledPackIds(viewer);
  const [rows, students, behavior] = await Promise.all([
    dashboardRows(owner, allowed),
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
