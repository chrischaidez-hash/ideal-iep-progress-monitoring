"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/client";
import { gradeMatches } from "@/lib/skills";

type PackCard = {
  packId: string;
  shortTitle: string;
  domain: string;
  domainGroup: string;
  gradeBand: string;
  criteria: string;
  skillTarget: string;
  description: string;
  masteryPercent: number;
  probeCount: number;
  source: string;
};

type Student = { id: string; display_code: string };
type Preview = {
  packId: string;
  shortTitle: string;
  skillTarget: string;
  deidentifiedGoal: string;
  criteria: string;
  gradeBand: string;
  poolSize: number;
  sample: { type: string; prompt: string; options?: string[]; stimulusLabel: string; stimulus: string } | null;
};

const SUBJECTS = [
  { id: "Reading & ELA", label: "Reading & ELA" },
  { id: "Writing", label: "Writing" },
  { id: "Math", label: "Math" },
  { id: "SEL", label: "SEL / Life Skills" },
];
const GRADES = ["All", "K", "1", "2", "3", "4", "5", "6", "7", "8", "9", "10"];

export default function HubPage() {
  const router = useRouter();
  const [packs, setPacks] = useState<PackCard[]>([]);
  const [wave2, setWave2] = useState<string[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [subject, setSubject] = useState("Reading & ELA");
  const [grade, setGrade] = useState("All");
  const [query, setQuery] = useState("");
  const [studentId, setStudentId] = useState("");
  const [preview, setPreview] = useState<Preview | null>(null);
  const [assignPack, setAssignPack] = useState<PackCard | null>(null);
  const [phase, setPhase] = useState("baseline");
  const [questionCount, setQuestionCount] = useState(10);
  const [feedbackMode, setFeedbackMode] = useState("review");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<{ students: Student[] }>("/api/students").then((data) => setStudents(data.students)).catch(() => undefined);
    api<{ packs: PackCard[]; wave2: string[] }>("/api/packs")
      .then((data) => {
        setPacks(data.packs);
        setWave2(data.wave2);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  const shown = useMemo(() => {
    return packs.filter((pack) => {
      if (pack.domainGroup !== subject && !(subject === "SEL" && pack.domainGroup.toLowerCase().includes("sel"))) return false;
      if (!gradeMatches(pack.gradeBand, grade)) return false;
      if (!query.trim()) return true;
      const hay = `${pack.packId} ${pack.shortTitle} ${pack.skillTarget} ${pack.criteria}`.toLowerCase();
      return hay.includes(query.trim().toLowerCase());
    });
  }, [packs, subject, grade, query]);

  async function showPreview(packId: string) {
    const data = await api<Preview>(`/api/packs/${packId}/preview`);
    setPreview(data);
  }

  async function startSession(packId: string, nextPhase: string, mode: string, count: number) {
    if (!studentId) {
      setError("Choose a student code before assigning or starting practice.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      const result = await api<{ sessionId: string }>("/api/sessions", {
        method: "POST",
        body: JSON.stringify({
          studentId,
          packId,
          phase: nextPhase,
          feedbackMode: mode,
          questionCount: count,
        }),
      });
      router.push(`/assess/session/${result.sessionId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start the assignment.");
      setBusy(false);
    }
  }

  return (
    <div>
      <section className="hero">
        <h1>Academic Goals & Skills Hub</h1>
        <p className="lede">
          Browse IEP skills by subject and grade, preview a sample question, then assign baseline or progress monitoring — or start practice with immediate feedback.
        </p>
        <p className="privacy">Privacy reminder: use initials, a nickname, or a student code only. Do not store legal names, dates of birth, or school ID numbers.</p>
      </section>

      <div className="subject-tabs" role="tablist" aria-label="Subjects">
        {SUBJECTS.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={subject === item.id} className={subject === item.id ? "active" : ""} onClick={() => setSubject(item.id)}>
            {item.label}
          </button>
        ))}
      </div>

      <div className="grade-pills" aria-label="Grade filters">
        {GRADES.map((item) => (
          <button key={item} type="button" className={grade === item ? "active" : ""} onClick={() => setGrade(item)}>{item}</button>
        ))}
      </div>

      <div className="filters">
        <label className="field">Search skills
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="PM-01, fractions, central idea…" />
        </label>
        <label className="field">Student code
          <select value={studentId} onChange={(event) => setStudentId(event.target.value)}>
            <option value="">Select a student</option>
            {students.map((student) => <option key={student.id} value={student.id}>{student.display_code}</option>)}
          </select>
        </label>
        <Link className="btn secondary" href="/builder">Skill editor and pack builder</Link>
        <Link className="btn secondary" href="/students">Student roster</Link>
      </div>

      {error && <p className="result-bad">{error}</p>}

      <div className="skill-layout">
        <section className="panel">
          <h2>{SUBJECTS.find((item) => item.id === subject)?.label} skills</h2>
          <div className="skill-list">
            {shown.map((pack) => (
              <article
                className="skill-row"
                key={pack.packId}
                onMouseEnter={() => showPreview(pack.packId).catch(() => undefined)}
                onFocus={() => showPreview(pack.packId).catch(() => undefined)}
              >
                <button className="skill-code" type="button" onClick={() => showPreview(pack.packId).catch((err: Error) => setError(err.message))}>
                  {pack.packId}
                </button>
                <div>
                  <strong>{pack.shortTitle}</strong>
                  <div className="lede">{pack.skillTarget} · Grades {pack.gradeBand}</div>
                </div>
                <div className="actions">
                  <button className="btn" type="button" onClick={() => { setAssignPack(pack); setPhase("baseline"); setFeedbackMode("review"); }}>Assign to Student</button>
                  <button className="btn secondary" type="button" disabled={busy} onClick={() => startSession(pack.packId, "practice", "immediate", questionCount)}>Start Practice</button>
                </div>
              </article>
            ))}
            {shown.length === 0 && <p>No skills match this subject and grade filter.</p>}
          </div>
        </section>

        <aside className="panel skill-preview">
          <h2>Skill Preview</h2>
          {preview ? (
            <>
              <div className="meta">
                <span className="chip">{preview.packId}</span>
                <span className="chip">Grades {preview.gradeBand}</span>
                <span className="chip">{preview.poolSize} question pool</span>
              </div>
              <h3>{preview.shortTitle}</h3>
              <p><strong>IEP goal alignment:</strong> {preview.deidentifiedGoal}</p>
              <p><strong>Mastery criteria:</strong> {preview.criteria}</p>
              {preview.sample && (
                <div className="sample-question">
                  <p className="lede">{preview.sample.stimulusLabel}</p>
                  <p>{preview.sample.stimulus}</p>
                  <p><strong>Sample question:</strong> {preview.sample.prompt}</p>
                  {preview.sample.options && (
                    <ul>{preview.sample.options.map((option) => <li key={option}>{option}</li>)}</ul>
                  )}
                </div>
              )}
              <Link href={`/packs/${preview.packId}${studentId ? `?studentId=${studentId}` : ""}`}>Open full skill</Link>
            </>
          ) : (
            <p className="lede">Hover or select a skill code to preview a sample question, the IEP goal, and mastery criteria.</p>
          )}
        </aside>
      </div>

      {assignPack && (
        <section className="panel assign-panel" style={{ marginTop: 16 }}>
          <h2>Assign {assignPack.packId}: {assignPack.shortTitle}</h2>
          <div className="filters">
            <label className="field">Student
              <select value={studentId} onChange={(event) => setStudentId(event.target.value)}>
                <option value="">Select a student</option>
                {students.map((student) => <option key={student.id} value={student.id}>{student.display_code}</option>)}
              </select>
            </label>
            <label className="field">Collection phase
              <select value={phase} onChange={(event) => {
                const next = event.target.value;
                setPhase(next);
                setFeedbackMode(next === "practice" ? "immediate" : "review");
              }}>
                <option value="baseline">Baseline</option>
                <option value="progress">Progress Monitoring</option>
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
            {[5, 10, 15, 20].map((count) => (
              <button key={count} className={`btn secondary ${questionCount === count ? "gold" : ""}`} type="button" onClick={() => setQuestionCount(count)}>{count}</button>
            ))}
          </div>
          <p className="lede">Questions are drawn from this skill’s 60-item pool with a balanced mix of multiple choice, true/false, fill-in, and open-ended items. Recently used items are avoided when possible.</p>
          <div className="actions" style={{ marginTop: 12 }}>
            <button className="btn" type="button" disabled={busy} onClick={() => startSession(assignPack.packId, phase, feedbackMode, questionCount)}>Start assigned session</button>
            <button className="btn secondary" type="button" onClick={() => setAssignPack(null)}>Cancel</button>
          </div>
        </section>
      )}

      <section className="panel" style={{ marginTop: 22 }}>
        <h2>Queued Wave 2 categories</h2>
        <ul>{wave2.map((item) => <li key={item}>{item}</li>)}</ul>
      </section>
    </div>
  );
}
