"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { api, statusClass } from "@/lib/client";

type Goal = {
  assignmentId: string;
  packId: string;
  packTitle: string;
  criteria: string;
  status: string;
  average: number | null;
  baselineScore: number | null;
  baselineCount: number;
  questionCount: number;
  completedCount: number;
};
type BehaviorGoal = {
  id: string;
  title: string;
  measurement: string;
  collectedBaseline: number | null;
  baseline: number | null;
  targetValue: number;
  targetComparator: string;
  unit: string;
  latestValue: number | null;
};

export default function StudentProfilePage() {
  const params = useParams<{ id: string }>();
  const [code, setCode] = useState("");
  const [goals, setGoals] = useState<Goal[]>([]);
  const [behaviorGoals, setBehaviorGoals] = useState<BehaviorGoal[]>([]);
  const [tab, setTab] = useState<"both" | "academic" | "behavior">("both");
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ student: { display_code: string }; goals: Goal[]; behaviorGoals: BehaviorGoal[] }>(`/api/students/${params.id}`)
      .then((data) => {
        setCode(data.student.display_code);
        setGoals(data.goals);
        setBehaviorGoals(data.behaviorGoals ?? []);
      })
      .catch((err: Error) => setError(err.message));
  }, [params.id]);

  if (error) return <p className="result-bad">{error}</p>;

  return (
    <div>
      <section className="hero">
        <h1>{code || "Student"}</h1>
        <p className="lede">Unified academic IEP goals and behavior data on the same privacy-first roster.</p>
        <div className="actions">
          <Link className="btn" href={`/reports/student/${params.id}`}>Combined IEP report</Link>
          <Link className="btn secondary" href="/">Assign an academic skill</Link>
          <Link className="btn secondary" href="/behavior">Open behavior tracker</Link>
        </div>
      </section>
      <div className="tabs">
        <button type="button" className={tab === "both" ? "active" : ""} onClick={() => setTab("both")}>Both</button>
        <button type="button" className={tab === "academic" ? "active" : ""} onClick={() => setTab("academic")}>Academic IEP Goals</button>
        <button type="button" className={tab === "behavior" ? "active" : ""} onClick={() => setTab("behavior")}>Behavior Data</button>
      </div>
      <div className={tab === "both" ? "split" : ""}>
        {tab !== "behavior" && (
          <section className="panel">
            <h2>Academic IEP Goals</h2>
            {goals.length === 0 && <p>No academic goals assigned yet.</p>}
            {goals.map((goal) => (
              <article className="card" key={goal.assignmentId} style={{ marginBottom: 12 }}>
                <div className="meta">
                  <span className="chip">{goal.packId}</span>
                  <span className={statusClass(goal.status)}>{goal.status}</span>
                </div>
                <h3>{goal.packTitle}</h3>
                <p>{goal.criteria}</p>
                <p>Baseline: {goal.baselineScore == null ? "Not yet collected" : `${goal.baselineScore}%`} ({goal.baselineCount} baseline probe{goal.baselineCount === 1 ? "" : "s"})</p>
                <p>{goal.completedCount} progress sessions · {goal.questionCount} questions · average {goal.average ?? "—"}%</p>
                <Link className="btn" href={`/progress/${goal.assignmentId}`}>Progress graph</Link>
              </article>
            ))}
          </section>
        )}
        {tab !== "academic" && (
          <section className="panel">
            <h2>Behavior Data</h2>
            {behaviorGoals.length === 0 && <p>No behavior goals assigned yet.</p>}
            {behaviorGoals.map((goal) => (
              <article className="card" key={goal.id} style={{ marginBottom: 12 }}>
                <div className="meta"><span className="chip">{goal.measurement}</span></div>
                <h3>{goal.title}</h3>
                <p>Baseline: {goal.collectedBaseline ?? goal.baseline ?? "Not yet collected"} · Target {goal.targetComparator === "lte" ? "≤" : "≥"} {goal.targetValue} {goal.unit}</p>
                <p>Latest: {goal.latestValue ?? "—"}</p>
                <Link className="btn" href={`/behavior/${goal.id}`}>Log and graph</Link>
              </article>
            ))}
          </section>
        )}
      </div>
    </div>
  );
}
