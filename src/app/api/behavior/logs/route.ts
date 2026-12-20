import { createAbc, createBehaviorLog, getBehaviorGoal } from "@/lib/behavior";
import { badRequest, json, ownerKey, requireViewer } from "@/lib/session";
import { cleanText } from "@/lib/validate";

export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const owner = ownerKey(identity);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body?.goalId) return badRequest("Choose a behavior goal.");
  const goal = await getBehaviorGoal(owner, String(body.goalId));
  if (!goal) return json({ error: "Behavior goal not found." }, 404);

  const computed = computeValue(goal.measurement, body);
  if (computed.error || computed.value == null) return badRequest(computed.error || "Enter a valid behavior value.");

  const log = await createBehaviorLog(owner, {
    goal,
    value: computed.value,
    sessionLabel: cleanText(body.sessionLabel, 80) || "Session",
    notes: cleanText(body.notes, 500),
    rawCount: computed.rawCount,
    durationSeconds: computed.durationSeconds,
    intervalsObserved: computed.intervalsObserved,
    intervalsSuccess: computed.intervalsSuccess,
    opportunitiesMet: computed.opportunitiesMet,
    opportunitiesTotal: computed.opportunitiesTotal,
    phase: body.phase === "baseline" ? "baseline" : "progress",
  });

  let abc = null;
  if (body.abc && typeof body.abc === "object") {
    const entry = body.abc as Record<string, unknown>;
    abc = await createAbc(owner, {
      studentId: goal.student_id,
      goalId: goal.id,
      logId: log.id,
      setting: cleanText(entry.setting, 80),
      antecedent: cleanText(entry.antecedent, 160),
      behaviorText: cleanText(entry.behaviorText, 160) || goal.title,
      consequence: cleanText(entry.consequence, 160),
      intensity: cleanText(entry.intensity, 20),
      hypothesizedFunction: cleanText(entry.hypothesizedFunction, 40),
      notes: cleanText(entry.notes, 400),
    });
  }

  return json({ log, abc }, 201);
}

function computeValue(measurement: string, body: Record<string, unknown>) {
  if (measurement === "frequency") {
    const count = Number(body.count);
    if (!Number.isFinite(count) || count < 0 || count > 500) return { error: "Enter a frequency from 0 to 500." };
    return { value: count, rawCount: Math.round(count) };
  }
  if (measurement === "duration") {
    const seconds = Number(body.durationSeconds);
    if (!Number.isFinite(seconds) || seconds < 0 || seconds > 14400) return { error: "Enter a duration up to 4 hours." };
    return { value: Math.round(seconds), durationSeconds: Math.round(seconds) };
  }
  if (measurement === "interval") {
    const observed = Number(body.intervalsObserved);
    const success = Number(body.intervalsSuccess);
    if (!Number.isInteger(observed) || observed < 1 || observed > 60) return { error: "Interval sessions need 1 to 60 intervals." };
    if (!Number.isInteger(success) || success < 0 || success > observed) return { error: "On-task intervals cannot exceed intervals observed." };
    return { value: Math.round((success / observed) * 1000) / 10, intervalsObserved: observed, intervalsSuccess: success };
  }
  const total = Number(body.opportunitiesTotal);
  const met = Number(body.opportunitiesMet);
  if (!Number.isInteger(total) || total < 1 || total > 50) return { error: "Enter 1 to 50 opportunities." };
  if (!Number.isInteger(met) || met < 0 || met > total) return { error: "Successful opportunities cannot exceed the total." };
  return { value: Math.round((met / total) * 1000) / 10, opportunitiesMet: met, opportunitiesTotal: total };
}
