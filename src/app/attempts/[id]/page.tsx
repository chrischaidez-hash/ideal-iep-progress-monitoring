"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, formatDate } from "@/lib/client";

type Result = {
  id: string;
  type: string;
  prompt: string;
  response: string;
  correct: boolean | null;
  pointsEarned: number;
  pointsPossible: number;
  expected: string;
  feedback: string;
  matchedCriteria?: string[];
  missedCriteria?: string[];
};

type Attempt = {
  id: string;
  assignmentId: string;
  studentId: string;
  packId: string;
  probeNumber: number;
  administeredAt: string;
  results: Result[];
  openEndedSuggested: number;
  openEndedScore: number;
  teacherNotes: string;
  accommodationsUsed: string;
  pointsEarned: number;
  pointsPossible: number;
  accuracy: number;
  reviewed: boolean;
  phase: string;
  questionCount: number;
};

export default function AttemptPage() {
  const params = useParams<{ id: string }>();
  const [attempt, setAttempt] = useState<Attempt | null>(null);
  const [notes, setNotes] = useState("");
  const [accommodations, setAccommodations] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const data = await api<{ attempt: Attempt }>(`/api/attempts/${params.id}`);
    setAttempt(data.attempt);
    setNotes(data.attempt.teacherNotes);
    setAccommodations(data.attempt.accommodationsUsed);
  }

  useEffect(() => {
    load().catch((err: Error) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.id]);

  async function review(score?: number, itemId?: string) {
    if (!attempt) return;
    const data = await api<{ attempt: Attempt }>(`/api/attempts/${attempt.id}`, {
      method: "PATCH",
      body: JSON.stringify({
        openEndedScore: score,
        openEndedItemId: itemId,
        teacherNotes: notes,
        accommodationsUsed: accommodations,
      }),
    });
    setAttempt(data.attempt);
    setMessage("Review saved. The progress graph uses this score.");
  }

  if (error) return <p className="result-bad">{error}</p>;
  if (!attempt) return <p>Loading score…</p>;

  const openEndedItems = attempt.results.filter((item) => item.type === "oe");

  return (
    <div>
      <section className="hero">
        <h1>{attempt.phase === "baseline" ? "Baseline" : attempt.phase === "practice" ? "Practice" : "Progress"} score</h1>
        <p className="lede">{attempt.packId} · {attempt.questionCount} questions · {formatDate(attempt.administeredAt)}</p>
        <div className="score-banner">
          <strong>{attempt.pointsEarned}/{attempt.pointsPossible} = {attempt.accuracy}%</strong>
          <span>{attempt.reviewed ? "Teacher reviewed" : "Auto-scored, ready for review"}</span>
        </div>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Item feedback</h2>
        {attempt.results.map((item) => (
          <article className="question" key={item.id}>
            <p><strong>{item.prompt}</strong></p>
            <p>Response: {item.response || "—"}</p>
            <p className={item.pointsEarned >= item.pointsPossible ? "result-ok" : "result-bad"}>
              {item.pointsEarned}/{item.pointsPossible} · {item.feedback}
            </p>
            {item.type !== "oe" && <p>Answer key: {item.expected}</p>}
            {item.type === "oe" && (
              <div>
                <p>Rubric: {item.expected}</p>
                {item.matchedCriteria && item.matchedCriteria.length > 0 && <p>Matched: {item.matchedCriteria.join("; ")}</p>}
                {item.missedCriteria && item.missedCriteria.length > 0 && <p>Still to check: {item.missedCriteria.join("; ")}</p>}
              </div>
            )}
          </article>
        ))}
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Open-ended review</h2>
        {openEndedItems.map((item) => (
          <article className="question" key={item.id}>
            <p>{item.prompt}</p>
            <p className="lede">{item.response || "No response"}</p>
            <p>Current score: {item.pointsEarned} of {item.pointsPossible}</p>
            <div className="actions">
              <button className="btn secondary" type="button" onClick={() => review(0, item.id).catch((err: Error) => setError(err.message))}>Score 0</button>
              <button className="btn secondary" type="button" onClick={() => review(0.5, item.id).catch((err: Error) => setError(err.message))}>Score 0.5</button>
              <button className="btn" type="button" onClick={() => review(1, item.id).catch((err: Error) => setError(err.message))}>Score 1</button>
            </div>
          </article>
        ))}
        <label className="field" style={{ marginTop: 12 }}>Accommodations used
          <input value={accommodations} onChange={(event) => setAccommodations(event.target.value)} />
        </label>
        <label className="field" style={{ marginTop: 12 }}>Teacher observation notes
          <textarea value={notes} onChange={(event) => setNotes(event.target.value)} />
        </label>
        <button className="btn" type="button" onClick={() => review().catch((err: Error) => setError(err.message))}>Save notes</button>
        {message && <p className="result-ok">{message}</p>}
      </section>

      <div className="actions" style={{ marginTop: 16 }}>
        <Link className="btn" href={`/progress/${attempt.assignmentId}`}>Open progress graph</Link>
        <Link className="btn secondary" href={`/packs/${attempt.packId}?studentId=${attempt.studentId}`}>Back to pack</Link>
      </div>
    </div>
  );
}
