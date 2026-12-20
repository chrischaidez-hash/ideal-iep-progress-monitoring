import { randomUUID } from "node:crypto";
import { sql } from "./db";
import { createStudent, getStudent, listStudents } from "./store";

export type Measurement = "frequency" | "duration" | "interval" | "opportunities";
export type Direction = "increase" | "decrease";

export type BehaviorTemplate = {
  id: string;
  title: string;
  kind: "target" | "replacement";
  direction: Direction;
  measurement: Measurement;
  operationalDefinition: string;
  baseline: number;
  targetValue: number;
  targetComparator: "lte" | "gte";
  unit: string;
  intervalCount?: number;
  opportunityCount?: number;
};

export const BEHAVIOR_TEMPLATES: BehaviorTemplate[] = [
  {
    id: "on-task",
    title: "On-Task / Assignment Completion",
    kind: "replacement",
    direction: "increase",
    measurement: "interval",
    operationalDefinition:
      "During each interval, the student is oriented to the assigned task, using materials, and working or requesting help appropriately.",
    baseline: 45,
    targetValue: 80,
    targetComparator: "gte",
    unit: "% on-task",
    intervalCount: 10,
  },
  {
    id: "break-request",
    title: "Appropriate Break Request",
    kind: "replacement",
    direction: "increase",
    measurement: "opportunities",
    operationalDefinition:
      "When the student needs a break, they request it with an agreed signal, words, or card before leaving the task.",
    baseline: 40,
    targetValue: 80,
    targetComparator: "gte",
    unit: "% of opportunities",
    opportunityCount: 5,
  },
  {
    id: "work-refusal",
    title: "Work Refusal Frequency",
    kind: "target",
    direction: "decrease",
    measurement: "frequency",
    operationalDefinition:
      "Any instance of refusing a presented task by saying no, pushing materials away, or putting their head down for more than 10 seconds.",
    baseline: 6,
    targetValue: 2,
    targetComparator: "lte",
    unit: "incidents/session",
  },
  {
    id: "transition",
    title: "Transition Compliance Duration",
    kind: "target",
    direction: "decrease",
    measurement: "duration",
    operationalDefinition:
      "Seconds from the transition cue until the student begins the next expected activity in the designated location.",
    baseline: 240,
    targetValue: 120,
    targetComparator: "lte",
    unit: "seconds",
  },
  {
    id: "positive-refusal",
    title: "Peer Interaction / Positive Refusal",
    kind: "replacement",
    direction: "increase",
    measurement: "opportunities",
    operationalDefinition:
      "When a peer pressures or invites an unsafe or off-task action, the student declines respectfully and continues the expected activity or seeks help.",
    baseline: 35,
    targetValue: 80,
    targetComparator: "gte",
    unit: "% of opportunities",
    opportunityCount: 5,
  },
];

export type BehaviorGoalRow = {
  id: string;
  student_id: string;
  title: string;
  kind: string;
  direction: string;
  measurement: Measurement;
  operational_definition: string;
  baseline: string | number | null;
  target_value: string | number;
  target_comparator: string;
  unit: string;
  interval_count: number | null;
  opportunity_count: number | null;
  template_id: string | null;
  created_at: string;
};

export type BehaviorLogRow = {
  id: string;
  goal_id: string;
  student_id: string;
  logged_at: string;
  session_label: string;
  value: string | number;
  raw_count: number | null;
  duration_seconds: number | null;
  intervals_observed: number | null;
  intervals_success: number | null;
  opportunities_met: number | null;
  opportunities_total: number | null;
  notes: string;
  phase: string | null;
};

export type AbcRow = {
  id: string;
  student_id: string;
  goal_id: string | null;
  log_id: string | null;
  logged_at: string;
  setting: string;
  antecedent: string;
  behavior_text: string;
  consequence: string;
  intensity: string;
  hypothesized_function: string;
  notes: string;
};

export function meetsTarget(value: number, goal: Pick<BehaviorGoalRow, "target_value" | "target_comparator">): boolean {
  const target = Number(goal.target_value);
  return goal.target_comparator === "lte" ? value <= target : value >= target;
}

export function formatBehaviorValue(value: number, measurement: string, unit: string): string {
  if (measurement === "duration") {
    const seconds = Math.max(0, Math.round(value));
    const minutes = Math.floor(seconds / 60);
    const rest = seconds % 60;
    return `${minutes}:${String(rest).padStart(2, "0")}`;
  }
  if (measurement === "interval" || measurement === "opportunities") return `${Math.round(value * 10) / 10}%`;
  return `${Math.round(value * 10) / 10} ${unit}`.trim();
}

export async function listBehaviorGoals(owner: string, studentId?: string): Promise<BehaviorGoalRow[]> {
  if (studentId) {
    return sql<BehaviorGoalRow>(
      "select * from behavior_goals where owner_key = $1 and student_id = $2 order by created_at asc",
      [owner, studentId],
    );
  }
  return sql<BehaviorGoalRow>("select * from behavior_goals where owner_key = $1 order by created_at asc", [owner]);
}

export async function getBehaviorGoal(owner: string, id: string): Promise<BehaviorGoalRow | null> {
  const rows = await sql<BehaviorGoalRow>("select * from behavior_goals where owner_key = $1 and id = $2", [owner, id]);
  return rows[0] ?? null;
}

export async function listBehaviorLogs(owner: string, goalId: string): Promise<BehaviorLogRow[]> {
  return sql<BehaviorLogRow>(
    "select * from behavior_logs where owner_key = $1 and goal_id = $2 order by logged_at asc",
    [owner, goalId],
  );
}

export async function listAbc(owner: string, studentId: string, goalId?: string): Promise<AbcRow[]> {
  if (goalId) {
    return sql<AbcRow>(
      "select * from abc_entries where owner_key = $1 and student_id = $2 and goal_id = $3 order by logged_at desc",
      [owner, studentId, goalId],
    );
  }
  return sql<AbcRow>(
    "select * from abc_entries where owner_key = $1 and student_id = $2 order by logged_at desc",
    [owner, studentId],
  );
}

export function abcSummary(entries: AbcRow[]) {
  const count = (key: keyof AbcRow) => {
    const map = new Map<string, number>();
    for (const entry of entries) {
      const value = String(entry[key] || "").trim();
      if (!value) continue;
      map.set(value, (map.get(value) ?? 0) + 1);
    }
    return [...map.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([label, total]) => ({ label, total }));
  };
  return {
    total: entries.length,
    settings: count("setting"),
    antecedents: count("antecedent"),
    consequences: count("consequence"),
    functions: count("hypothesized_function"),
    intensities: count("intensity"),
  };
}

export async function createBehaviorGoal(
  owner: string,
  input: {
    studentId: string;
    title: string;
    kind: string;
    direction: Direction;
    measurement: Measurement;
    operationalDefinition: string;
    baseline: number | null;
    targetValue: number;
    unit: string;
    intervalCount?: number | null;
    opportunityCount?: number | null;
    templateId?: string | null;
  },
): Promise<BehaviorGoalRow> {
  const id = randomUUID();
  const comparator = input.direction === "decrease" ? "lte" : "gte";
  const rows = await sql<BehaviorGoalRow>(
    `insert into behavior_goals (
      id, owner_key, student_id, title, kind, direction, measurement, operational_definition,
      baseline, target_value, target_comparator, unit, interval_count, opportunity_count, template_id
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
    returning *`,
    [
      id,
      owner,
      input.studentId,
      input.title,
      input.kind,
      input.direction,
      input.measurement,
      input.operationalDefinition,
      input.baseline,
      input.targetValue,
      comparator,
      input.unit,
      input.intervalCount ?? null,
      input.opportunityCount ?? null,
      input.templateId ?? null,
    ],
  );
  return rows[0];
}

export async function createBehaviorLog(
  owner: string,
  input: {
    goal: BehaviorGoalRow;
    value: number;
    sessionLabel: string;
    notes: string;
    rawCount?: number | null;
    durationSeconds?: number | null;
    intervalsObserved?: number | null;
    intervalsSuccess?: number | null;
    opportunitiesMet?: number | null;
    opportunitiesTotal?: number | null;
    loggedAt?: string;
    phase?: "baseline" | "progress";
  },
): Promise<BehaviorLogRow> {
  const id = randomUUID();
  const rows = await sql<BehaviorLogRow>(
    `insert into behavior_logs (
      id, owner_key, goal_id, student_id, logged_at, session_label, value, raw_count, duration_seconds,
      intervals_observed, intervals_success, opportunities_met, opportunities_total, notes, phase
    ) values ($1,$2,$3,$4,coalesce($5::timestamptz, now()),$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
    returning *`,
    [
      id,
      owner,
      input.goal.id,
      input.goal.student_id,
      input.loggedAt ?? null,
      input.sessionLabel,
      input.value,
      input.rawCount ?? null,
      input.durationSeconds ?? null,
      input.intervalsObserved ?? null,
      input.intervalsSuccess ?? null,
      input.opportunitiesMet ?? null,
      input.opportunitiesTotal ?? null,
      input.notes,
      input.phase === "baseline" ? "baseline" : "progress",
    ],
  );
  return rows[0];
}

export async function createAbc(
  owner: string,
  input: {
    studentId: string;
    goalId?: string | null;
    logId?: string | null;
    setting: string;
    antecedent: string;
    behaviorText: string;
    consequence: string;
    intensity: string;
    hypothesizedFunction: string;
    notes: string;
    loggedAt?: string;
  },
): Promise<AbcRow> {
  const id = randomUUID();
  const rows = await sql<AbcRow>(
    `insert into abc_entries (
      id, owner_key, student_id, goal_id, log_id, logged_at, setting, antecedent, behavior_text,
      consequence, intensity, hypothesized_function, notes
    ) values ($1,$2,$3,$4,$5,coalesce($6::timestamptz, now()),$7,$8,$9,$10,$11,$12,$13)
    returning *`,
    [
      id,
      owner,
      input.studentId,
      input.goalId ?? null,
      input.logId ?? null,
      input.loggedAt ?? null,
      input.setting,
      input.antecedent,
      input.behaviorText,
      input.consequence,
      input.intensity,
      input.hypothesizedFunction,
      input.notes,
    ],
  );
  return rows[0];
}

export async function ensureBehaviorDemo(owner: string): Promise<void> {
  const flags = await sql<{ behavior_demo_seeded: boolean }>(
    "select behavior_demo_seeded from owner_flags where owner_key = $1",
    [owner],
  );
  if (flags[0]?.behavior_demo_seeded) return;

  const existing = await listStudents(owner);
  let student = existing.find((row) => row.display_code === "Demo-B") ?? null;
  if (!student) {
    student = await createStudent(owner, "Demo-B", "Sample behavior student. Safe to delete.");
  }

  const refusalTemplate = BEHAVIOR_TEMPLATES.find((item) => item.id === "work-refusal")!;
  const onTaskTemplate = BEHAVIOR_TEMPLATES.find((item) => item.id === "on-task")!;
  const refusal = await createBehaviorGoal(owner, {
    studentId: student.id,
    title: refusalTemplate.title,
    kind: refusalTemplate.kind,
    direction: refusalTemplate.direction,
    measurement: refusalTemplate.measurement,
    operationalDefinition: refusalTemplate.operationalDefinition,
    baseline: refusalTemplate.baseline,
    targetValue: refusalTemplate.targetValue,
    unit: refusalTemplate.unit,
    templateId: refusalTemplate.id,
  });
  const onTask = await createBehaviorGoal(owner, {
    studentId: student.id,
    title: onTaskTemplate.title,
    kind: onTaskTemplate.kind,
    direction: onTaskTemplate.direction,
    measurement: onTaskTemplate.measurement,
    operationalDefinition: onTaskTemplate.operationalDefinition,
    baseline: onTaskTemplate.baseline,
    targetValue: onTaskTemplate.targetValue,
    unit: onTaskTemplate.unit,
    intervalCount: onTaskTemplate.intervalCount,
    templateId: onTaskTemplate.id,
  });

  const refusalSeries = [
    { daysAgo: 16, count: 7, antecedent: "Task demand", consequence: "Task removed", fn: "Escape/Avoidance", intensity: "High", phase: "baseline" as const },
    { daysAgo: 15, count: 6, antecedent: "Task demand", consequence: "Redirect", fn: "Escape/Avoidance", intensity: "High", phase: "baseline" as const },
    { daysAgo: 12, count: 6, antecedent: "Task demand", consequence: "Task removed", fn: "Escape/Avoidance", intensity: "High", phase: "progress" as const },
    { daysAgo: 9, count: 5, antecedent: "Task demand", consequence: "Redirect", fn: "Escape/Avoidance", intensity: "Moderate", phase: "progress" as const },
    { daysAgo: 7, count: 4, antecedent: "Transition", consequence: "Redirect", fn: "Escape/Avoidance", intensity: "Moderate", phase: "progress" as const },
    { daysAgo: 4, count: 3, antecedent: "Task demand", consequence: "Break offered", fn: "Escape/Avoidance", intensity: "Low", phase: "progress" as const },
    { daysAgo: 1, count: 2, antecedent: "Adult direction", consequence: "Praise", fn: "Escape/Avoidance", intensity: "Low", phase: "progress" as const },
  ];
  for (const point of refusalSeries) {
    const loggedAt = daysAgoIso(point.daysAgo);
    const log = await createBehaviorLog(owner, {
      goal: refusal,
      value: point.count,
      rawCount: point.count,
      sessionLabel: point.phase === "baseline" ? "Baseline session" : "Reading block",
      notes: point.phase === "baseline" ? "Sample baseline log" : "Sample session log",
      loggedAt,
      phase: point.phase,
    });
    await createAbc(owner, {
      studentId: student.id,
      goalId: refusal.id,
      logId: log.id,
      setting: "Classroom",
      antecedent: point.antecedent,
      behaviorText: "Work refusal",
      consequence: point.consequence,
      intensity: point.intensity,
      hypothesizedFunction: point.fn,
      notes: "Sample ABC entry",
      loggedAt,
    });
  }

  const onTaskSeries = [
    { daysAgo: 16, success: 4, phase: "baseline" as const },
    { daysAgo: 15, success: 5, phase: "baseline" as const },
    { daysAgo: 11, success: 5, phase: "progress" as const },
    { daysAgo: 8, success: 6, phase: "progress" as const },
    { daysAgo: 6, success: 7, phase: "progress" as const },
    { daysAgo: 3, success: 8, phase: "progress" as const },
    { daysAgo: 1, success: 8, phase: "progress" as const },
  ];
  for (const point of onTaskSeries) {
    await createBehaviorLog(owner, {
      goal: onTask,
      value: point.success * 10,
      intervalsObserved: 10,
      intervalsSuccess: point.success,
      sessionLabel: point.phase === "baseline" ? "Baseline interval" : "Independent work",
      notes: point.phase === "baseline" ? "Sample baseline interval" : "Sample interval session",
      loggedAt: daysAgoIso(point.daysAgo),
      phase: point.phase,
    });
  }

  await sql(
    `insert into owner_flags (owner_key, behavior_demo_seeded) values ($1, true)
     on conflict (owner_key) do update set behavior_demo_seeded = true`,
    [owner],
  );
}

export async function behaviorGoalSummaries(owner: string, studentId?: string) {
  const goals = await listBehaviorGoals(owner, studentId);
  const students = await listStudents(owner);
  const studentMap = new Map(students.map((student) => [student.id, student.display_code]));
  const summaries = [];
  for (const goal of goals) {
    const logs = await listBehaviorLogs(owner, goal.id);
    const baselineLogs = logs.filter((log) => log.phase === "baseline");
    const progressLogs = logs.filter((log) => log.phase !== "baseline");
    const latest = progressLogs[progressLogs.length - 1] ?? logs[logs.length - 1];
    const collectedBaseline =
      baselineLogs.length === 0
        ? null
        : Math.round((baselineLogs.reduce((sum, log) => sum + Number(log.value), 0) / baselineLogs.length) * 10) / 10;
    summaries.push({
      id: goal.id,
      studentId: goal.student_id,
      studentCode: studentMap.get(goal.student_id) ?? "Student",
      title: goal.title,
      kind: goal.kind,
      direction: goal.direction,
      measurement: goal.measurement,
      unit: goal.unit,
      targetValue: Number(goal.target_value),
      targetComparator: goal.target_comparator,
      baseline: collectedBaseline ?? (goal.baseline == null ? null : Number(goal.baseline)),
      collectedBaseline,
      plannedBaseline: goal.baseline == null ? null : Number(goal.baseline),
      baselineCount: baselineLogs.length,
      logCount: progressLogs.length,
      latestValue: latest ? Number(latest.value) : null,
      latestMet: latest ? meetsTarget(Number(latest.value), goal) : null,
      operationalDefinition: goal.operational_definition,
    });
  }
  return summaries;
}

function daysAgoIso(daysAgo: number): string {
  const date = new Date();
  date.setUTCDate(date.getUTCDate() - daysAgo);
  date.setUTCHours(15, 0, 0, 0);
  return date.toISOString();
}

export async function requireOwnedStudent(owner: string, studentId: string) {
  return getStudent(owner, studentId);
}
