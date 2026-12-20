import { packSummary } from "@/lib/packs";
import { badRequest, json, ownerKey, requirePack, requireViewer } from "@/lib/session";
import { listAssignments, listAttempts, latestByProbe, listStudents } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ packId: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const owner = ownerKey(viewer);
  const { packId } = await context.params;
  const pack = await requirePack(viewer, owner, packId);
  if (pack instanceof Response) return pack;

  const studentId = new URL(request.url).searchParams.get("studentId") ?? "";
  const students = await listStudents(owner);
  const assignments = await listAssignments(owner);
  const packAssignments = assignments.filter((assignment) => assignment.pack_id === pack.packId);
  let completed: number[] = [];
  let assignmentId: string | null = null;
  if (studentId) {
    const assignment = packAssignments.find((item) => item.student_id === studentId);
    if (assignment) {
      assignmentId = assignment.id;
      const attempts = await listAttempts(owner, assignment.id);
      completed = latestByProbe(attempts).map((attempt) => attempt.probe_number);
    }
  }

  return json({
    pack: {
      ...packSummary(pack),
      probes: pack.probes.map((probe) => ({
        number: probe.number,
        title: probe.title,
        stimulusLabel: probe.stimulusLabel,
        itemCount: probe.items.length,
        completed: completed.includes(probe.number),
      })),
    },
    students,
    assignedStudentIds: packAssignments.map((assignment) => assignment.student_id),
    assignmentId,
  });
}

export async function POST() {
  return badRequest("Use /api/packs/custom to create a pack.");
}
