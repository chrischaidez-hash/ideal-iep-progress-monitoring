import { randomUUID } from "node:crypto";
import { sql } from "./db";
import { buildFeedback } from "./feedback";
import { gradeProbe } from "./grade";
import { getPack } from "./packs";
import {
  clampQuestionCount,
  resolveSessionItems,
  selectSessionItems,
  sessionProbe,
  toPublicSessionItem,
} from "./sessions";
import { skillGuide } from "./skills";
import {
  createAssignment,
  getStudent,
  listAttempts,
  recentItemIds,
  type AssignmentRow,
} from "./store";
import { getSkillVideo } from "./store";

export type SessionRow = {
  id: string;
  student_id: string;
  pack_id: string;
  assignment_id: string | null;
  phase: string;
  question_count: number;
  item_ids: string[];
  feedback_mode: string;
  submitted_attempt_id: string | null;
};

export async function createProbeSession(
  owner: string,
  input: {
    studentId: string;
    packId: string;
    questionCount?: number;
    phase?: string;
    feedbackMode?: string;
  },
) {
  const student = await getStudent(owner, input.studentId);
  if (!student) return { error: "Student not found.", status: 404 as const };
  const pack = await getPack(owner, input.packId);
  if (!pack) return { error: "Pack not found.", status: 404 as const };
  const phase = input.phase === "baseline" || input.phase === "practice" ? input.phase : "progress";
  const feedbackMode =
    input.feedbackMode === "immediate" || input.feedbackMode === "review"
      ? input.feedbackMode
      : phase === "practice"
        ? "immediate"
        : "review";
  const questionCount = clampQuestionCount(input.questionCount ?? 6);
  const assignment = await createAssignment(owner, student.id, pack.packId, null, null, questionCount, feedbackMode);
  const attempts = await listAttempts(owner, assignment.id);
  const items = selectSessionItems(pack, questionCount, recentItemIds(attempts));
  const id = randomUUID();
  await sql(
    `insert into probe_sessions (
      id, owner_key, student_id, pack_id, assignment_id, phase, question_count, item_ids, feedback_mode
    ) values ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9)`,
    [id, owner, student.id, pack.packId, assignment.id, phase, items.length, JSON.stringify(items.map((item) => item.publicId)), feedbackMode],
  );
  return { sessionId: id, assignmentId: assignment.id };
}

export async function getProbeSession(owner: string, id: string): Promise<SessionRow | null> {
  const rows = await sql<SessionRow>("select * from probe_sessions where owner_key = $1 and id = $2", [owner, id]);
  const row = rows[0];
  if (!row) return null;
  const itemIds = Array.isArray(row.item_ids) ? row.item_ids : typeof row.item_ids === "string" ? (JSON.parse(row.item_ids) as string[]) : [];
  return { ...row, item_ids: itemIds };
}

export async function publicSessionPayload(owner: string, session: SessionRow) {
  const pack = await getPack(owner, session.pack_id);
  const student = await getStudent(owner, session.student_id);
  if (!pack || !student) return null;
  const items = resolveSessionItems(pack, session.item_ids);
  const videoUrl = await getSkillVideo(owner, pack.packId);
  return {
    session: {
      id: session.id,
      phase: session.phase,
      questionCount: session.question_count,
      feedbackMode: session.feedback_mode,
      submittedAttemptId: session.submitted_attempt_id,
    },
    student: { id: student.id, displayCode: student.display_code },
    pack: {
      packId: pack.packId,
      shortTitle: pack.shortTitle,
      domainGroup: pack.domainGroup,
      gradeBand: pack.gradeBand,
      accommodations: pack.accommodations,
      criteria: pack.criteria,
      skillTarget: pack.skillTarget,
      deidentifiedGoal: pack.deidentifiedGoal,
    },
    guide: skillGuide(pack.packId, pack.skillTarget, pack.domainGroup),
    videoUrl,
    items: items.map(toPublicSessionItem),
  };
}

export async function checkSessionItem(owner: string, session: SessionRow, itemId: string, response: string) {
  if (session.feedback_mode !== "immediate") return { error: "Immediate feedback is not enabled for this assignment.", status: 400 as const };
  const pack = await getPack(owner, session.pack_id);
  if (!pack) return { error: "Pack not found.", status: 404 as const };
  const items = resolveSessionItems(pack, session.item_ids);
  const entry = items.find((item) => item.publicId === itemId);
  if (!entry) return { error: "Question not found.", status: 404 as const };
  const probe = sessionProbe(pack, [entry], session.phase, 1);
  const graded = gradeProbe(probe, { [itemId]: response });
  const result = graded.results[0];
  const missed = result.pointsEarned < result.pointsPossible;
  return {
    correct: !missed,
    result,
    feedback: missed ? buildFeedback(pack, probe.items[0], result) : null,
  };
}

export async function submitProbeSession(
  owner: string,
  session: SessionRow,
  responses: Record<string, string>,
  accommodationsUsed: string,
) {
  if (session.submitted_attempt_id) return { error: "This assignment was already submitted.", status: 409 as const, attemptId: session.submitted_attempt_id };
  const pack = await getPack(owner, session.pack_id);
  if (!pack) return { error: "Pack not found.", status: 404 as const };
  const items = resolveSessionItems(pack, session.item_ids);
  const probe = sessionProbe(pack, items, session.phase, session.question_count);
  const cleaned: Record<string, string> = {};
  for (const item of probe.items) cleaned[item.id] = typeof responses[item.id] === "string" ? responses[item.id].slice(0, 4000) : "";
  const graded = gradeProbe(probe, cleaned);
  const prior = session.assignment_id ? await listAttempts(owner, session.assignment_id) : [];
  const sessionNumber = prior.length + 1;
  const attemptId = randomUUID();
  await sql(
    `insert into attempts (
      id, owner_key, assignment_id, student_id, pack_id, probe_number, responses, item_results,
      open_ended_suggested, open_ended_score, accommodations_used, points_earned, points_possible, accuracy,
      phase, question_count, session_number, item_ids
    ) values ($1,$2,$3,$4,$5,$6,$7::jsonb,$8::jsonb,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18::jsonb)`,
    [
      attemptId,
      owner,
      session.assignment_id,
      session.student_id,
      session.pack_id,
      sessionNumber,
      JSON.stringify(cleaned),
      JSON.stringify(graded.results),
      graded.openEndedSuggested,
      graded.openEndedSuggested,
      accommodationsUsed,
      graded.pointsEarned,
      graded.pointsPossible,
      graded.accuracy,
      session.phase,
      session.question_count,
      sessionNumber,
      JSON.stringify(session.item_ids),
    ],
  );
  await sql("update probe_sessions set submitted_attempt_id = $3 where owner_key = $1 and id = $2", [owner, session.id, attemptId]);
  const missed = graded.results
    .filter((result) => result.pointsEarned < result.pointsPossible)
    .map((result) => {
      const item = probe.items.find((entry) => entry.id === result.id)!;
      return buildFeedback(pack, item, result);
    });
  return {
    attemptId,
    assignmentId: session.assignment_id,
    pointsEarned: graded.pointsEarned,
    pointsPossible: graded.pointsPossible,
    accuracy: graded.accuracy,
    questionCount: session.question_count,
    phase: session.phase,
    missed,
  };
}

export type { AssignmentRow };
