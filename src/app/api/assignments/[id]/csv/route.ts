import { ownerKey, requirePack, requireViewer } from "@/lib/session";
import { assignmentProgress, getAssignment, getStudent } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const owner = ownerKey(viewer);
  const { id } = await context.params;
  const assignment = await getAssignment(owner, id);
  if (!assignment) return new Response("Not found", { status: 404 });
  const pack = await requirePack(viewer, owner, assignment.pack_id);
  if (pack instanceof Response) return pack;
  const student = await getStudent(owner, assignment.student_id);
  if (!student) return new Response("Not found", { status: 404 });
  const progress = await assignmentProgress(owner, assignment, pack);
  const header = [
    "student_code",
    "pack_id",
    "phase",
    "session_number",
    "question_count",
    "baseline_score",
    "administered_at",
    "accuracy",
    "points_earned",
    "points_possible",
    "mc",
    "tf",
    "fill",
    "open_ended",
    "accommodations",
    "teacher_notes",
  ];
  const lines = [header.join(",")];
  for (const attempt of [...progress.baselineAttempts, ...progress.progressAttempts]) {
    const results = attempt.item_results;
    const sum = (type: string) =>
      results.filter((item) => item.type === type).reduce((total, item) => total + Number(item.pointsEarned), 0);
    lines.push(
      [
        csv(student.display_code),
        csv(pack.packId),
        csv(attempt.phase === "baseline" ? "Baseline" : "Progress Monitoring"),
        attempt.session_number ?? attempt.probe_number,
        attempt.question_count ?? attempt.item_results.length,
        progress.baselineScore ?? "",
        csv(String(attempt.administered_at)),
        Number(attempt.accuracy),
        Number(attempt.points_earned),
        Number(attempt.points_possible),
        sum("mc"),
        sum("tf"),
        sum("fill"),
        sum("oe"),
        csv(attempt.accommodations_used),
        csv(attempt.teacher_notes),
      ].join(","),
    );
  }
  return new Response(lines.join("\n"), {
    headers: {
      "content-type": "text/csv; charset=utf-8",
      "content-disposition": `attachment; filename="${student.display_code}-${pack.packId}-progress.csv"`,
      "cache-control": "private, no-store",
    },
  });
}

function csv(value: string): string {
  return `"${value.replace(/"/g, '""')}"`;
}
