"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/client";

type Student = { id: string; display_code: string };
type Goal = {
  id: string;
  studentId: string;
  studentCode: string;
  title: string;
  direction: string;
  measurement: string;
  baseline: number | null;
  collectedBaseline: number | null;
  targetValue: number;
  targetComparator: string;
  unit: string;
  latestValue: number | null;
};
type Template = { id: string; title: string; direction: string; measurement: string; operationalDefinition: string; targetValue: number; targetComparator: string; unit: string };

export default function BehaviorPage() {
  const [students, setStudents] = useState<Student[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [studentId, setStudentId] = useState("");
  const [title, setTitle] = useState("");
  const [direction, setDirection] = useState("decrease");
  const [measurement, setMeasurement] = useState("frequency");
  const [definition, setDefinition] = useState("");
  const [baseline, setBaseline] = useState("");
  const [target, setTarget] = useState("2");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load(nextStudent = studentId) {
    const query = nextStudent ? `?studentId=${nextStudent}` : "";
    const data = await api<{ students: Student[]; goals: Goal[]; templates: Template[] }>(`/api/behavior${query}`);
    setStudents(data.students);
    setGoals(data.goals);
    setTemplates(data.templates);
    if (!nextStudent && data.students[0]) setStudentId(data.students.find((student) => student.display_code === "Demo-B")?.id ?? data.students[0].id);
  }

  useEffect(() => {
    load().catch((err: Error) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!studentId) return;
    load(studentId).catch((err: Error) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [studentId]);

  async function assignTemplate(templateId: string) {
    if (!studentId) return;
    await api("/api/behavior", { method: "POST", body: JSON.stringify({ studentId, templateId }) });
    setMessage("Behavior goal assigned from the template.");
    await load(studentId);
  }

  async function createGoal(event: React.FormEvent) {
    event.preventDefault();
    await api("/api/behavior", {
      method: "POST",
      body: JSON.stringify({
        studentId,
        title,
        direction,
        measurement,
        operationalDefinition: definition,
        baseline: baseline === "" ? null : Number(baseline),
        targetValue: Number(target),
      }),
    });
    setTitle("");
    setMessage("Behavior goal saved.");
    await load(studentId);
  }

  return (
    <div>
      <section className="hero">
        <h1>Behavior Tracker</h1>
        <p className="lede">Set target or replacement behavior goals, collect baseline, and log classroom data without leaving the IEP site.</p>
        <p className="privacy">Use the same de-identified student codes as academic goals.</p>
      </section>

      <div className="filters">
        <label className="field">Student
          <select value={studentId} onChange={(event) => setStudentId(event.target.value)}>
            {students.map((student) => <option key={student.id} value={student.id}>{student.display_code}</option>)}
          </select>
        </label>
      </div>
      {error && <p className="result-bad">{error}</p>}
      {message && <p className="result-ok">{message}</p>}

      <section className="panel">
        <h2>Ready-to-use behavior goal templates</h2>
        <div className="grid">
          {templates.map((template) => (
            <article className="card" key={template.id}>
              <h3>{template.title}</h3>
              <p>{template.operationalDefinition}</p>
              <p>{template.direction === "decrease" ? "Decrease" : "Increase"} · {template.measurement} · target {template.targetComparator === "lte" ? "≤" : "≥"} {template.targetValue} {template.unit}</p>
              <button className="btn" type="button" onClick={() => assignTemplate(template.id).catch((err: Error) => setError(err.message))}>Assign in one click</button>
            </article>
          ))}
        </div>
      </section>

      <form className="panel" style={{ marginTop: 16 }} onSubmit={(event) => createGoal(event).catch((err: Error) => setError(err.message))}>
        <h2>Custom behavior goal</h2>
        <div className="filters">
          <label className="field">Title<input value={title} onChange={(event) => setTitle(event.target.value)} required /></label>
          <label className="field">Direction
            <select value={direction} onChange={(event) => setDirection(event.target.value)}>
              <option value="decrease">Target behavior to decrease</option>
              <option value="increase">Replacement behavior to increase</option>
            </select>
          </label>
          <label className="field">Measurement
            <select value={measurement} onChange={(event) => setMeasurement(event.target.value)}>
              <option value="frequency">Frequency / Count</option>
              <option value="duration">Duration</option>
              <option value="interval">Interval / Time Sampling</option>
              <option value="opportunities">Daily Point Sheet / % of Opportunities</option>
            </select>
          </label>
          <label className="field">Baseline estimate<input type="number" value={baseline} onChange={(event) => setBaseline(event.target.value)} /></label>
          <label className="field">Target<input type="number" value={target} onChange={(event) => setTarget(event.target.value)} required /></label>
        </div>
        <label className="field">Operational definition<textarea value={definition} onChange={(event) => setDefinition(event.target.value)} /></label>
        <button className="btn" type="submit">Save behavior goal</button>
      </form>

      <section style={{ marginTop: 16 }}>
        <h2>Goals for this student</h2>
        <div className="grid">
          {goals.map((goal) => (
            <article className="card" key={goal.id}>
              <div className="meta">
                <span className="chip">{goal.studentCode}</span>
                <span className="chip">{goal.measurement}</span>
              </div>
              <h3>{goal.title}</h3>
              <p>Collected baseline: {goal.collectedBaseline ?? "Not yet collected"} · Target {goal.targetComparator === "lte" ? "≤" : "≥"} {goal.targetValue} {goal.unit}</p>
              <p>Latest: {goal.latestValue ?? "—"}</p>
              <Link className="btn" href={`/behavior/${goal.id}`}>Open live session and graph</Link>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
