import {
  BEHAVIOR_TEMPLATES,
  behaviorGoalSummaries,
  createBehaviorGoal,
  ensureBehaviorDemo,
  type Direction,
  type Measurement,
} from "@/lib/behavior";
import { badRequest, json, ownerKey, requireViewer } from "@/lib/session";
import { getStudent, listStudents } from "@/lib/store";
import { cleanText } from "@/lib/validate";

export const dynamic = "force-dynamic";

const MEASUREMENTS = new Set(["frequency", "duration", "interval", "opportunities"]);

export async function GET(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const owner = ownerKey(identity);
  await ensureBehaviorDemo(owner);
  const studentId = new URL(request.url).searchParams.get("studentId") ?? undefined;
  const [students, goals] = await Promise.all([listStudents(owner), behaviorGoalSummaries(owner, studentId || undefined)]);
  return json({ students, goals, templates: BEHAVIOR_TEMPLATES });
}

export async function POST(request: Request) {
  const identity = await requireViewer(request);
  if (identity instanceof Response) return identity;
  const owner = ownerKey(identity);
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return badRequest("Send a behavior goal.");
  const studentId = cleanText(body.studentId, 80);
  const student = await getStudent(owner, studentId);
  if (!student) return json({ error: "Student not found." }, 404);

  const templateId = cleanText(body.templateId, 40);
  const template = BEHAVIOR_TEMPLATES.find((item) => item.id === templateId);
  const measurement = (template?.measurement ?? cleanText(body.measurement, 20)) as Measurement;
  const direction = (template?.direction ?? cleanText(body.direction, 20)) as Direction;
  if (!MEASUREMENTS.has(measurement)) return badRequest("Choose frequency, duration, interval, or opportunities.");
  if (direction !== "increase" && direction !== "decrease") return badRequest("Direction must be increase or decrease.");

  const title = template?.title ?? cleanText(body.title, 120);
  if (!title) return badRequest("Enter a behavior goal title.");
  const targetValue = Number(template?.targetValue ?? body.targetValue);
  if (!Number.isFinite(targetValue)) return badRequest("Enter a numeric target.");

  const goal = await createBehaviorGoal(owner, {
    studentId: student.id,
    title,
    kind: template?.kind ?? (direction === "decrease" ? "target" : "replacement"),
    direction,
    measurement,
    operationalDefinition: template?.operationalDefinition ?? cleanText(body.operationalDefinition, 800),
    baseline: template?.baseline ?? (body.baseline === "" || body.baseline == null ? null : Number(body.baseline)),
    targetValue,
    unit: template?.unit ?? (cleanText(body.unit, 40) || defaultUnit(measurement)),
    intervalCount: template?.intervalCount ?? (measurement === "interval" ? Number(body.intervalCount) || 10 : null),
    opportunityCount: template?.opportunityCount ?? (measurement === "opportunities" ? Number(body.opportunityCount) || 5 : null),
    templateId: template?.id ?? null,
  });
  return json({ goal }, 201);
}

function defaultUnit(measurement: Measurement): string {
  if (measurement === "duration") return "seconds";
  if (measurement === "interval") return "% on-task";
  if (measurement === "opportunities") return "% of opportunities";
  return "incidents/session";
}
