import { rescoreWithOpenEnded } from "@/lib/grade";
import { badRequest, json, ownerKey, requirePack, requireViewer } from "@/lib/session";
import { getAttempt } from "@/lib/store";
import { sql } from "@/lib/db";
import { cleanText } from "@/lib/validate";
import type { ItemResult } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const { id } = await context.params;
  const attempt = await getAttempt(ownerKey(viewer), id);
  if (!attempt) return json({ error: "Attempt not found." }, 404);
  const pack = await requirePack(viewer, ownerKey(viewer), attempt.pack_id);
  if (pack instanceof Response) return pack;
  return json({ attempt: serialize(attempt) });
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  const viewer = await requireViewer(request);
  if (viewer instanceof Response) return viewer;
  const owner = ownerKey(viewer);
  const { id } = await context.params;
  const attempt = await getAttempt(owner, id);
  if (!attempt) return json({ error: "Attempt not found." }, 404);
  const pack = await requirePack(viewer, owner, attempt.pack_id);
  if (pack instanceof Response) return pack;
  const body = (await request.json().catch(() => null)) as {
    openEndedScore?: number;
    openEndedItemId?: string;
    teacherNotes?: string;
    accommodationsUsed?: string;
  } | null;
  if (!body) return badRequest("Send a review update.");

  let results = attempt.item_results as ItemResult[];
  let pointsEarned = Number(attempt.points_earned);
  let pointsPossible = Number(attempt.points_possible);
  let accuracy = Number(attempt.accuracy);
  let openEndedScore = Number(attempt.open_ended_score);
  let override = attempt.open_ended_override == null ? null : Number(attempt.open_ended_override);

  if (body.openEndedScore !== undefined) {
    const score = Number(body.openEndedScore);
    if (![0, 0.5, 1].includes(score)) return badRequest("Open-ended score must be 0, 0.5, or 1.");
    const rescored = rescoreWithOpenEnded(results, score, body.openEndedItemId);
    results = rescored.results;
    pointsEarned = rescored.pointsEarned;
    pointsPossible = rescored.pointsPossible;
    accuracy = rescored.accuracy;
    openEndedScore = score;
    override = score;
  }

  const notes = body.teacherNotes === undefined ? attempt.teacher_notes : cleanText(body.teacherNotes, 1000);
  const accommodations =
    body.accommodationsUsed === undefined ? attempt.accommodations_used : cleanText(body.accommodationsUsed, 400);

  await sql(
    `update attempts set
      item_results = $3::jsonb,
      open_ended_score = $4,
      open_ended_override = $5,
      teacher_notes = $6,
      accommodations_used = $7,
      points_earned = $8,
      points_possible = $9,
      accuracy = $10,
      reviewed = true
     where owner_key = $1 and id = $2`,
    [
      owner,
      id,
      JSON.stringify(results),
      openEndedScore,
      override,
      notes,
      accommodations,
      pointsEarned,
      pointsPossible,
      accuracy,
    ],
  );
  const updated = await getAttempt(owner, id);
  return json({ attempt: updated ? serialize(updated) : null });
}

function serialize(attempt: NonNullable<Awaited<ReturnType<typeof getAttempt>>>) {
  return {
    id: attempt.id,
    assignmentId: attempt.assignment_id,
    studentId: attempt.student_id,
    packId: attempt.pack_id,
    probeNumber: attempt.probe_number,
    administeredAt: attempt.administered_at,
    responses: attempt.responses,
    results: attempt.item_results,
    openEndedSuggested: Number(attempt.open_ended_suggested),
    openEndedScore: Number(attempt.open_ended_score),
    openEndedOverride: attempt.open_ended_override == null ? null : Number(attempt.open_ended_override),
    teacherNotes: attempt.teacher_notes,
    accommodationsUsed: attempt.accommodations_used,
    pointsEarned: Number(attempt.points_earned),
    pointsPossible: Number(attempt.points_possible),
    accuracy: Number(attempt.accuracy),
    reviewed: attempt.reviewed,
    phase: attempt.phase === "baseline" ? "baseline" : attempt.phase === "practice" ? "practice" : "progress",
    questionCount: attempt.question_count ?? attempt.item_results.length,
    sessionNumber: attempt.session_number ?? attempt.probe_number,
  };
}
