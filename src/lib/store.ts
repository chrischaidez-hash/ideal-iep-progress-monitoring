import { randomUUID } from "node:crypto";
import { sql } from "./db";
import { getPack, listPacks } from "./packs";
import { averageScore, masteryStatus, type ScorePoint } from "./mastery";
import { clampQuestionCount } from "./sessions";
import type { ItemResult, MasteryStatus, Pack } from "./types";

export type StudentRow = {
  id: string;
  display_code: string;
  notes: string;
  created_at: string;
};

export type AssignmentRow = {
  id: string;
  student_id: string;
  pack_id: string;
  mastery_percent: string | number | null;
  goal_statement: string | null;
  question_count: number | null;
  feedback_mode: string | null;
  created_at: string;
};

export type AttemptRow = {
  id: string;
  assignment_id: string;
  student_id: string;
  pack_id: string;
  probe_number: number;
  administered_at: string;
  responses: Record<string, string>;
  item_results: ItemResult[];
  open_ended_suggested: string | number;
  open_ended_score: string | number;
  open_ended_override: string | number | null;
  teacher_notes: string;
  accommodations_used: string;
  points_earned: string | number;
  points_possible: string | number;
  accuracy: string | number;
  reviewed: boolean;
  phase: string | null;
  question_count: number | null;
  session_number: number | null;
  item_ids: string[] | null;
};

export async function listStudents(owner: string): Promise<StudentRow[]> {
  return sql<StudentRow>(
    "select id, display_code, notes, created_at from students where owner_key = $1 order by display_code asc",
    [owner],
  );
}

export async function getStudent(owner: string, id: string): Promise<StudentRow | null> {
  const rows = await sql<StudentRow>(
    "select id, display_code, notes, created_at from students where owner_key = $1 and id = $2",
    [owner, id],
  );
  return rows[0] ?? null;
}

export async function createStudent(owner: string, displayCode: string, notes: string): Promise<StudentRow> {
  const id = randomUUID();
  const rows = await sql<StudentRow>(
    "insert into students (id, owner_key, display_code, notes) values ($1, $2, $3, $4) returning id, display_code, notes, created_at",
    [id, owner, displayCode, notes],
  );
  return rows[0];
}

export async function updateStudent(owner: string, id: string, displayCode: string, notes: string): Promise<StudentRow | null> {
  const rows = await sql<StudentRow>(
    "update students set display_code = $3, notes = $4 where owner_key = $1 and id = $2 returning id, display_code, notes, created_at",
    [owner, id, displayCode, notes],
  );
  return rows[0] ?? null;
}

export async function deleteStudent(owner: string, id: string): Promise<boolean> {
  const rows = await sql<{ id: string }>(
    "delete from students where owner_key = $1 and id = $2 returning id",
    [owner, id],
  );
  return rows.length > 0;
}

export async function listAssignments(owner: string, studentId?: string): Promise<AssignmentRow[]> {
  if (studentId) {
    return sql<AssignmentRow>(
      "select id, student_id, pack_id, mastery_percent, goal_statement, question_count, feedback_mode, created_at from assignments where owner_key = $1 and student_id = $2 order by created_at asc",
      [owner, studentId],
    );
  }
  return sql<AssignmentRow>(
    "select id, student_id, pack_id, mastery_percent, goal_statement, question_count, feedback_mode, created_at from assignments where owner_key = $1 order by created_at asc",
    [owner],
  );
}

export async function getAssignment(owner: string, id: string): Promise<AssignmentRow | null> {
  const rows = await sql<AssignmentRow>(
    "select id, student_id, pack_id, mastery_percent, goal_statement, question_count, feedback_mode, created_at from assignments where owner_key = $1 and id = $2",
    [owner, id],
  );
  return rows[0] ?? null;
}

export async function createAssignment(
  owner: string,
  studentId: string,
  packId: string,
  masteryPercent: number | null,
  goalStatement: string | null,
  questionCount?: number | null,
  feedbackMode?: string | null,
): Promise<AssignmentRow> {
  const count = clampQuestionCount(questionCount ?? 6);
  const mode = feedbackMode === "immediate" ? "immediate" : "review";
  const existing = await sql<AssignmentRow>(
    "select id, student_id, pack_id, mastery_percent, goal_statement, question_count, feedback_mode, created_at from assignments where owner_key = $1 and student_id = $2 and pack_id = $3",
    [owner, studentId, packId],
  );
  if (existing[0]) {
    if (questionCount != null || feedbackMode != null) {
      const updated = await sql<AssignmentRow>(
        "update assignments set question_count = $3, feedback_mode = $4 where owner_key = $1 and id = $2 returning id, student_id, pack_id, mastery_percent, goal_statement, question_count, feedback_mode, created_at",
        [owner, existing[0].id, questionCount == null ? existing[0].question_count ?? count : count, feedbackMode == null ? existing[0].feedback_mode ?? mode : mode],
      );
      return updated[0] ?? existing[0];
    }
    return existing[0];
  }
  const id = randomUUID();
  const rows = await sql<AssignmentRow>(
    "insert into assignments (id, owner_key, student_id, pack_id, mastery_percent, goal_statement, question_count, feedback_mode) values ($1, $2, $3, $4, $5, $6, $7, $8) returning id, student_id, pack_id, mastery_percent, goal_statement, question_count, feedback_mode, created_at",
    [id, owner, studentId, packId, masteryPercent, goalStatement, count, mode],
  );
  return rows[0];
}

export async function deleteAssignment(owner: string, id: string): Promise<boolean> {
  const rows = await sql<{ id: string }>(
    "delete from assignments where owner_key = $1 and id = $2 returning id",
    [owner, id],
  );
  return rows.length > 0;
}

export async function listAttempts(owner: string, assignmentId?: string): Promise<AttemptRow[]> {
  if (assignmentId) {
    return sql<AttemptRow>(
      "select * from attempts where owner_key = $1 and assignment_id = $2 order by administered_at asc",
      [owner, assignmentId],
    );
  }
  return sql<AttemptRow>("select * from attempts where owner_key = $1 order by administered_at asc", [owner]);
}

export async function getAttempt(owner: string, id: string): Promise<AttemptRow | null> {
  const rows = await sql<AttemptRow>("select * from attempts where owner_key = $1 and id = $2", [owner, id]);
  return rows[0] ?? null;
}

export function latestByProbe(attempts: AttemptRow[]): AttemptRow[] {
  const map = new Map<number, AttemptRow>();
  for (const attempt of attempts) {
    const key = sessionNumber(attempt);
    const current = map.get(key);
    if (!current || new Date(attempt.administered_at) >= new Date(current.administered_at)) {
      map.set(key, attempt);
    }
  }
  return [...map.values()].sort((a, b) => sessionNumber(a) - sessionNumber(b) || String(a.administered_at).localeCompare(String(b.administered_at)));
}

export function sessionNumber(attempt: AttemptRow): number {
  return attempt.session_number ?? attempt.probe_number;
}

export function attemptPhase(attempt: AttemptRow): "baseline" | "progress" | "practice" {
  if (attempt.phase === "baseline") return "baseline";
  if (attempt.phase === "practice") return "practice";
  return "progress";
}

export function scorePoints(attempts: AttemptRow[]): ScorePoint[] {
  return latestByProbe(attempts.filter((attempt) => attemptPhase(attempt) === "progress")).map((attempt, index) => ({
    probeNumber: index + 1,
    accuracy: Number(attempt.accuracy),
    administeredAt: String(attempt.administered_at),
  }));
}

export function nextProbeNumber(attempts: AttemptRow[], probeCount: number): number | null {
  const progressCount = attempts.filter((attempt) => attemptPhase(attempt) === "progress").length;
  if (progressCount >= Math.max(probeCount, 10)) return null;
  return progressCount + 1;
}

export function recentItemIds(attempts: AttemptRow[], limit = 3): string[] {
  return attempts
    .slice()
    .sort((a, b) => String(b.administered_at).localeCompare(String(a.administered_at)))
    .slice(0, limit)
    .flatMap((attempt) => (Array.isArray(attempt.item_ids) ? attempt.item_ids : []));
}

export async function assignmentProgress(owner: string, assignment: AssignmentRow, pack: Pack) {
  const attempts = await listAttempts(owner, assignment.id);
  const ordered = [...attempts].sort((a, b) => String(a.administered_at).localeCompare(String(b.administered_at)));
  const baselineAttempts = ordered.filter((attempt) => attemptPhase(attempt) === "baseline");
  const progressAttempts = ordered.filter((attempt) => attemptPhase(attempt) === "progress");
  const practiceAttempts = ordered.filter((attempt) => attemptPhase(attempt) === "practice");
  const latest = progressAttempts;
  const mastery = assignment.mastery_percent == null ? pack.masteryPercent : Number(assignment.mastery_percent);
  const points = scorePoints(attempts);
  const status = masteryStatus(points, mastery, pack.masteryNeed, pack.masteryOf);
  const average = averageScore(points.map((point) => point.accuracy));
  const baselineScore = averageScore(baselineAttempts.map((attempt) => Number(attempt.accuracy)));
  return {
    assignment,
    pack,
    masteryPercent: mastery,
    goalStatement: assignment.goal_statement || pack.deidentifiedGoal,
    questionCount: clampQuestionCount(assignment.question_count ?? 6),
    attempts: ordered,
    latest,
    baselineAttempts,
    progressAttempts,
    practiceAttempts,
    points,
    status,
    average,
    baselineScore,
    baselineCount: baselineAttempts.length,
    nextProbe: nextProbeNumber(attempts, pack.probes.length),
    completedCount: progressAttempts.length,
  };
}

export async function dashboardRows(owner: string, allowedPackIds?: Set<string> | "all") {
  const [students, assignments, packs] = await Promise.all([
    listStudents(owner),
    listAssignments(owner),
    listPacks(owner),
  ]);
  const packMap = new Map(packs.map((pack) => [pack.packId, pack]));
  const studentMap = new Map(students.map((student) => [student.id, student]));
  const rows = [];
  for (const assignment of assignments) {
    if (allowedPackIds && allowedPackIds !== "all" && !allowedPackIds.has(assignment.pack_id)) continue;
    const pack = packMap.get(assignment.pack_id) ?? (await getPack(owner, assignment.pack_id));
    const student = studentMap.get(assignment.student_id);
    if (!pack || !student) continue;
    const progress = await assignmentProgress(owner, assignment, pack);
    rows.push({
      assignmentId: assignment.id,
      studentId: student.id,
      studentCode: student.display_code,
      packId: pack.packId,
      packTitle: pack.shortTitle,
      domainGroup: pack.domainGroup,
      gradeBand: pack.gradeBand,
      status: progress.status as MasteryStatus,
      average: progress.average,
      masteryPercent: progress.masteryPercent,
      nextProbe: progress.nextProbe,
      completedCount: progress.completedCount,
      probeCount: pack.probes.length,
      questionCount: progress.questionCount,
      baselineScore: progress.baselineScore,
      baselineCount: progress.baselineCount,
    });
  }
  return rows;
}

export async function getSkillVideo(owner: string, packId: string): Promise<string> {
  const rows = await sql<{ video_url: string }>(
    "select video_url from skill_settings where owner_key = $1 and pack_id = $2",
    [owner, packId],
  );
  return rows[0]?.video_url ?? "";
}

export async function saveSkillVideo(owner: string, packId: string, videoUrl: string): Promise<void> {
  await sql(
    `insert into skill_settings (owner_key, pack_id, video_url, updated_at)
     values ($1, $2, $3, now())
     on conflict (owner_key, pack_id) do update set video_url = excluded.video_url, updated_at = now()`,
    [owner, packId, videoUrl],
  );
}

export async function saveCustomPack(owner: string, pack: Pack): Promise<void> {
  await sql(
    `insert into custom_packs (owner_key, pack_id, payload, updated_at)
     values ($1, $2, $3::jsonb, now())
     on conflict (owner_key, pack_id) do update set payload = excluded.payload, updated_at = now()`,
    [owner, pack.packId, JSON.stringify(pack)],
  );
}
