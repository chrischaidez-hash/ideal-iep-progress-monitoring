import { randomUUID } from "node:crypto";
import { getPack, getProbe } from "@/lib/packs";
import { gradeProbe } from "@/lib/grade";
import { badRequest, json, ownerKey, requireViewer } from "@/lib/session";
import { createAssignment, getStudent } from "@/lib/store";
import { sql } from "@/lib/db";
import { cleanText } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const owner = ownerKey(identity);
  const body = (await request.json().catch(() => null)) as {
    studentId?: string;
    packId?: string;
    probeNumber?: number;
    responses?: Record<string, string>;
    accommodationsUsed?: string;
  } | null;
  if (!body?.studentId || !body.packId || !body.probeNumber) {
    return badRequest("Student, pack, and probe are required.");
  }
  const student = await getStudent(owner, body.studentId);
  if (!student) return json({ error: "Student not found." }, 404);
  const pack = await getPack(owner, body.packId);
  if (!pack) return json({ error: "Pack not found." }, 404);
  const probe = getProbe(pack, Number(body.probeNumber));
  if (!probe) return json({ error: "Probe not found." }, 404);

  const responses: Record<string, string> = {};
  for (const item of probe.items) {
    const value = body.responses?.[item.id];
    responses[item.id] = typeof value === "string" ? value.slice(0, 4000) : "";
  }

  const assignment = await createAssignment(owner, student.id, pack.packId, null, null);
  const graded = gradeProbe(probe, responses);
  const id = randomUUID();
  await sql(
    `insert into attempts (
      id, owner_key, assignment_id, student_id, pack_id, probe_number, responses, item_results,
      open_ended_suggested, open_ended_score, accommodations_used, points_earned, points_possible, accuracy
    ) values ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9,$10,$11,$12,$13,$14)`,
    [
      id,
      owner,
      assignment.id,
      student.id,
      pack.packId,
      probe.number,
      JSON.stringify(responses),
      JSON.stringify(graded.results),
      graded.openEndedSuggested,
      graded.openEndedSuggested,
      cleanText(body.accommodationsUsed, 400),
      graded.pointsEarned,
      graded.pointsPossible,
      graded.accuracy,
    ],
  );

  return json(
    {
      attemptId: id,
      assignmentId: assignment.id,
      studentCode: student.display_code,
      packId: pack.packId,
      probeNumber: probe.number,
      probeTitle: probe.title,
      pointsEarned: graded.pointsEarned,
      pointsPossible: graded.pointsPossible,
      accuracy: graded.accuracy,
      results: graded.results,
    },
    201,
  );
}
