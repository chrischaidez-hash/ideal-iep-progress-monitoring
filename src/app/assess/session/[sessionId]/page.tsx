"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { FeedbackCard } from "@/components/FeedbackCard";
import { api } from "@/lib/client";
import type { FeedbackCard as Feedback } from "@/lib/feedback";
import type { WalkthroughStep } from "@/lib/skills";

type Item = {
  id: string;
  type: "mc" | "tf" | "fill" | "oe";
  prompt: string;
  options?: string[];
  scaffold?: string;
  blankCount?: number;
  probeNumber: number;
  probeTitle: string;
  stimulusLabel: string;
  stimulus: string;
  wordBank: string[];
};

type Payload = {
  session: { id: string; phase: string; questionCount: number; feedbackMode: string; submittedAttemptId: string | null };
  student: { id: string; displayCode: string };
  pack: { packId: string; shortTitle: string; accommodations: string; criteria: string; gradeBand: string };
  guide: { remember: string; steps: WalkthroughStep[] };
  videoUrl: string;
  items: Item[];
};

export default function SessionPage() {
  const params = useParams<{ sessionId: string }>();
  const router = useRouter();
  const [data, setData] = useState<Payload | null>(null);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [index, setIndex] = useState(0);
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const [correctFlash, setCorrectFlash] = useState(false);
  const [reviewQueue, setReviewQueue] = useState<Feedback[]>([]);
  const [attemptId, setAttemptId] = useState("");
  const [score, setScore] = useState("");
  const [readAloud, setReadAloud] = useState(false);
  const [wordBank, setWordBank] = useState(true);
  const [extendedTime, setExtendedTime] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<Payload>(`/api/sessions/${params.sessionId}`)
      .then((payload) => {
        setData(payload);
        if (payload.session.submittedAttemptId) setAttemptId(payload.session.submittedAttemptId);
      })
      .catch((err: Error) => setError(err.message));
  }, [params.sessionId]);

  useEffect(() => {
    document.body.classList.toggle("large-text", largeText);
    document.body.classList.toggle("high-contrast", highContrast);
    return () => {
      document.body.classList.remove("large-text", "high-contrast");
    };
  }, [largeText, highContrast]);

  const accommodationsUsed = useMemo(() => {
    const used = [];
    if (readAloud) used.push("read-aloud");
    if (wordBank) used.push("word bank");
    if (extendedTime) used.push("extended time");
    if (largeText) used.push("large text");
    if (highContrast) used.push("high contrast");
    return used.join(", ");
  }, [readAloud, wordBank, extendedTime, largeText, highContrast]);

  const immediate = data?.session.feedbackMode === "immediate";
  const item = data?.items[index];

  function speak(text: string) {
    if (!readAloud || typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
  }

  async function checkCurrent() {
    if (!data || !item) return;
    setSaving(true);
    try {
      const result = await api<{ correct: boolean; feedback: Feedback | null }>(`/api/sessions/${data.session.id}/check`, {
        method: "POST",
        body: JSON.stringify({ itemId: item.id, response: responses[item.id] ?? "" }),
      });
      if (result.correct) {
        setCorrectFlash(true);
        setFeedback(null);
      } else {
        setCorrectFlash(false);
        setFeedback(result.feedback);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not check the answer.");
    } finally {
      setSaving(false);
    }
  }

  async function finish() {
    if (!data) return;
    setSaving(true);
    try {
      const result = await api<{ attemptId: string; pointsEarned: number; pointsPossible: number; accuracy: number; missed: Feedback[] }>(
        `/api/sessions/${data.session.id}/submit`,
        { method: "POST", body: JSON.stringify({ responses, accommodationsUsed }) },
      );
      setAttemptId(result.attemptId);
      setScore(`${result.pointsEarned}/${result.pointsPossible} = ${result.accuracy}%`);
      if (!immediate && result.missed.length > 0) setReviewQueue(result.missed);
      else router.push(`/attempts/${result.attemptId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the assignment.");
    } finally {
      setSaving(false);
    }
  }

  function continueAfterFeedback() {
    setFeedback(null);
    setCorrectFlash(false);
    if (reviewQueue.length > 0) {
      const next = reviewQueue.slice(1);
      setReviewQueue(next);
      if (next.length === 0 && attemptId) router.push(`/attempts/${attemptId}`);
      return;
    }
    if (!data) return;
    if (index >= data.items.length - 1) finish();
    else setIndex((value) => value + 1);
  }

  if (error && !data) return <p className="result-bad">{error}</p>;
  if (!data) return <p>Loading assignment…</p>;

  if (reviewQueue[0]) {
    return (
      <div>
        <section className="hero">
          <h1>End-of-probe review</h1>
          <p>Score: {score}. Review each missed question before finishing.</p>
        </section>
        <FeedbackCard feedback={reviewQueue[0]} steps={data.guide.steps} videoUrl={data.videoUrl} skillTitle={data.pack.shortTitle} onContinue={continueAfterFeedback} />
      </div>
    );
  }

  const visibleItems = immediate ? (item ? [item] : []) : data.items;

  return (
    <div>
      <section className="hero">
        <div className="meta">
          <span className="chip">{data.student.displayCode}</span>
          <span className="chip">{data.pack.packId}</span>
          <span className="chip">{data.session.phase === "baseline" ? "Baseline" : data.session.phase === "practice" ? "Practice" : "Progress Monitoring"}</span>
          <span className="chip">{data.session.questionCount} questions</span>
          <span className="chip">{immediate ? "Immediate Feedback" : "End-of-Probe Review"}</span>
        </div>
        <h1>{data.pack.shortTitle}</h1>
        <p>{data.pack.criteria}</p>
        <div className="actions" style={{ marginTop: 12 }}>
          <label><input type="checkbox" checked={readAloud} onChange={(event) => setReadAloud(event.target.checked)} /> Read-aloud</label>
          <label><input type="checkbox" checked={wordBank} onChange={(event) => setWordBank(event.target.checked)} /> Word bank</label>
          <label><input type="checkbox" checked={extendedTime} onChange={(event) => setExtendedTime(event.target.checked)} /> Extended time</label>
          <label><input type="checkbox" checked={largeText} onChange={(event) => setLargeText(event.target.checked)} /> Larger text</label>
          <label><input type="checkbox" checked={highContrast} onChange={(event) => setHighContrast(event.target.checked)} /> High contrast</label>
        </div>
      </section>

      {visibleItems.map((entry, visibleIndex) => (
        <section className="card question" key={entry.id}>
          {(visibleIndex === 0 || visibleItems[visibleIndex - 1]?.probeNumber !== entry.probeNumber) && (
            <div className="stimulus">
              <strong>{entry.stimulusLabel}</strong>
              <div>{entry.stimulus}</div>
            </div>
          )}
          <div className="actions">
            <strong>Question {immediate ? index + 1 : visibleIndex + 1} of {data.items.length}. {labelFor(entry.type)}</strong>
            {readAloud && <button className="btn secondary" type="button" onClick={() => speak(entry.prompt)}>Read question</button>}
          </div>
          <p>{entry.prompt}</p>
          {entry.type === "mc" && (
            <div className="choices" role="radiogroup" aria-label={entry.prompt}>
              {entry.options?.map((option, optionIndex) => (
                <label key={option} className={`choice ${responses[entry.id] === String(optionIndex) ? "selected" : ""}`}>
                  <input type="radio" name={entry.id} checked={responses[entry.id] === String(optionIndex)} onChange={() => setResponses((current) => ({ ...current, [entry.id]: String(optionIndex) }))} />
                  <span>{String.fromCharCode(65 + optionIndex)}. {option}</span>
                </label>
              ))}
            </div>
          )}
          {entry.type === "tf" && (
            <div className="tf-row">
              {["True", "False"].map((label) => (
                <button key={label} type="button" className={`tf-btn ${responses[entry.id] === label ? "selected" : ""}`} onClick={() => setResponses((current) => ({ ...current, [entry.id]: label }))}>{label}</button>
              ))}
            </div>
          )}
          {entry.type === "fill" && (
            <div>
              {wordBank && entry.wordBank.length > 0 && <div className="bank">{entry.wordBank.map((word) => <button key={word} type="button" onClick={() => setResponses((current) => ({ ...current, [entry.id]: word }))}>{word}</button>)}</div>}
              <input aria-label={entry.prompt} value={responses[entry.id] ?? ""} onChange={(event) => setResponses((current) => ({ ...current, [entry.id]: event.target.value }))} />
            </div>
          )}
          {entry.type === "oe" && (
            <div>
              {entry.scaffold && <p className="lede">Writing scaffold: {entry.scaffold}</p>}
              <textarea value={responses[entry.id] ?? ""} onChange={(event) => setResponses((current) => ({ ...current, [entry.id]: event.target.value }))} />
            </div>
          )}
        </section>
      ))}

      {correctFlash && <p className="result-ok">Correct!</p>}
      {feedback && <FeedbackCard feedback={feedback} steps={data.guide.steps} videoUrl={data.videoUrl} skillTitle={data.pack.shortTitle} onContinue={continueAfterFeedback} />}
      {error && <p className="result-bad">{error}</p>}

      {!feedback && (
        <div className="actions" style={{ marginTop: 16 }}>
          {immediate ? (
            correctFlash ? (
              <button className="btn" type="button" onClick={continueAfterFeedback}>{index >= data.items.length - 1 ? "Finish practice" : "Next question"}</button>
            ) : (
              <button className="btn" type="button" disabled={saving} onClick={checkCurrent}>Submit answer</button>
            )
          ) : (
            <button className="btn" type="button" disabled={saving} onClick={finish}>{saving ? "Scoring…" : "Submit and score"}</button>
          )}
          <Link className="btn secondary" href="/">Back to skills hub</Link>
        </div>
      )}
    </div>
  );
}

function labelFor(type: Item["type"]) {
  if (type === "mc") return "Multiple Choice";
  if (type === "tf") return "True / False";
  if (type === "fill") return "Fill-in-the-Blank";
  return "Open-Ended Response";
}
