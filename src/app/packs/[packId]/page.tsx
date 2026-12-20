"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { api } from "@/lib/client";

type PackDetail = {
  packId: string;
  shortTitle: string;
  domainGroup: string;
  gradeBand: string;
  criteria: string;
  accommodations: string;
  deidentifiedGoal: string;
  skillTarget: string;
  probes: { number: number; title: string; stimulusLabel: string; itemCount: number }[];
};
type Student = { id: string; display_code: string };

function PackPageInner() {
  const params = useParams<{ packId: string }>();
  const search = useSearchParams();
  const router = useRouter();
  const [pack, setPack] = useState<PackDetail | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [studentId, setStudentId] = useState(search.get("studentId") ?? "");
  const [phase, setPhase] = useState("baseline");
  const [questionCount, setQuestionCount] = useState(10);
  const [feedbackMode, setFeedbackMode] = useState("review");
  const [error, setError] = useState("");

  useEffect(() => {
    const query = studentId ? `?studentId=${studentId}` : "";
    api<{ pack: PackDetail; students: Student[] }>(`/api/packs/${params.packId}${query}`)
      .then((data) => {
        setPack(data.pack);
        setStudents(data.students);
      })
      .catch((err: Error) => setError(err.message));
  }, [params.packId, studentId]);

  async function start(nextPhase: string, mode: string) {
    if (!studentId || !pack) return;
    const result = await api<{ sessionId: string }>("/api/sessions", {
      method: "POST",
      body: JSON.stringify({ studentId, packId: pack.packId, phase: nextPhase, feedbackMode: mode, questionCount }),
    });
    router.push(`/assess/session/${result.sessionId}`);
  }

  if (error) return <p className="result-bad">{error}</p>;
  if (!pack) return <p>Loading skill…</p>;

  return (
    <div>
      <section className="hero">
        <div className="meta">
          <span className="chip">{pack.packId}</span>
          <span className="chip">{pack.domainGroup}</span>
          <span className="chip">Grades {pack.gradeBand}</span>
        </div>
        <h1>{pack.shortTitle}</h1>
        <p className="lede">{pack.skillTarget}</p>
        <p><strong>Mastery criteria:</strong> {pack.criteria}</p>
        <p><strong>De-identified IEP goal:</strong> {pack.deidentifiedGoal}</p>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <div className="filters">
          <label className="field">Student
            <select value={studentId} onChange={(event) => setStudentId(event.target.value)}>
              <option value="">Select a student code</option>
              {students.map((student) => <option key={student.id} value={student.id}>{student.display_code}</option>)}
            </select>
          </label>
          <label className="field">Phase
            <select value={phase} onChange={(event) => { setPhase(event.target.value); setFeedbackMode(event.target.value === "practice" ? "immediate" : "review"); }}>
              <option value="baseline">Baseline</option>
              <option value="progress">Progress Monitoring</option>
              <option value="practice">Practice</option>
            </select>
          </label>
          <label className="field">Feedback mode
            <select value={feedbackMode} onChange={(event) => setFeedbackMode(event.target.value)}>
              <option value="review">End-of-Probe Review Mode</option>
              <option value="immediate">Immediate Feedback / Learning Mode</option>
            </select>
          </label>
        </div>
        <label className="field">Questions per assignment: {questionCount}
          <input type="range" min={5} max={20} value={questionCount} onChange={(event) => setQuestionCount(Number(event.target.value))} />
        </label>
        <div className="actions">
          {[5, 10, 15, 20].map((count) => <button key={count} className="btn secondary" type="button" onClick={() => setQuestionCount(count)}>{count}</button>)}
          <button className="btn" type="button" disabled={!studentId} onClick={() => start(phase, feedbackMode).catch((err: Error) => setError(err.message))}>Start assignment</button>
          <button className="btn secondary" type="button" disabled={!studentId} onClick={() => start("practice", "immediate").catch((err: Error) => setError(err.message))}>Start Practice</button>
          <Link className="btn secondary" href="/">Back to skills hub</Link>
        </div>
      </section>

      <section style={{ marginTop: 16 }}>
        <h2>Question pool</h2>
        <p className="lede">This skill has {pack.probes.length} parallel probes and about {pack.probes.reduce((sum, probe) => sum + probe.itemCount, 0)} questions. Assignments draw a balanced set from this pool.</p>
        <div className="probe-list">
          {pack.probes.map((probe) => (
            <div className="probe-row" key={probe.number}>
              <div>
                <strong>Pool probe #{probe.number}: {probe.title}</strong>
                <div className="lede">{probe.stimulusLabel} · {probe.itemCount} items</div>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

export default function PackPage() {
  return (
    <Suspense fallback={<p>Loading skill…</p>}>
      <PackPageInner />
    </Suspense>
  );
}
