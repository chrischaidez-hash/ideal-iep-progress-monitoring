import { getPack, packSummary } from "@/lib/packs";
import { badRequest, json, ownerKey, requireViewer } from "@/lib/session";
import { listAssignments, listAttempts, latestByProbe, listStudents } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ packId: string }> }) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const owner = ownerKey(identity);
  const { packId } = await context.params;
  const pack = await getPack(owner, packId);
  if (!pack) return json({ error: "Pack not found." }, 404);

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
