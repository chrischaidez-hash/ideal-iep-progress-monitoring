import { ensureBehaviorDemo } from "@/lib/behavior";
import { badRequest, json, ownerKey, requireViewer } from "@/lib/session";
import { createStudent, listAssignments, listStudents } from "@/lib/store";
import { cleanCode, cleanText } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const owner = ownerKey(identity);
  await ensureBehaviorDemo(owner);
  const [students, assignments] = await Promise.all([listStudents(owner), listAssignments(owner)]);
  return json({
    students: students.map((student) => ({
      ...student,
      assignmentCount: assignments.filter((assignment) => assignment.student_id === student.id).length,
    })),
  });
}

export async function POST(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const body = (await request.json().catch(() => null)) as { displayCode?: string; notes?: string } | null;
  const displayCode = cleanCode(body?.displayCode);
  if (!displayCode) return badRequest("Enter initials, a nickname, or a student code (40 characters max).");
  const student = await createStudent(ownerKey(identity), displayCode, cleanText(body?.notes, 500));
  return json({ student }, 201);
}
