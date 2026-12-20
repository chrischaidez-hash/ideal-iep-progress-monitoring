"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api, statusClass } from "@/lib/client";

type Row = {
  assignmentId: string;
  studentId: string;
  studentCode: string;
  packId: string;
  packTitle: string;
  status: string;
  average: number | null;
  masteryPercent: number;
  baselineScore: number | null;
  completedCount: number;
};
type Behavior = {
  id: string;
  studentId: string;
  studentCode: string;
  title: string;
  collectedBaseline: number | null;
  latestValue: number | null;
  targetValue: number;
  targetComparator: string;
  unit: string;
};

export default function DashboardPage() {
  const [rows, setRows] = useState<Row[]>([]);
  const [behavior, setBehavior] = useState<Behavior[]>([]);
  const [counts, setCounts] = useState({ mastered: 0, onTrack: 0, needsIntervention: 0, notStarted: 0 });
  const [error, setError] = useState("");

  useEffect(() => {
    api<{ rows: Row[]; counts: typeof counts; behavior: Behavior[] }>("/api/dashboard")
      .then((data) => {
        setRows(data.rows);
        setCounts(data.counts);
        setBehavior(data.behavior ?? []);
      })
      .catch((err: Error) => setError(err.message));
  }, []);

  return (
    <div>
      <section className="hero">
        <h1>Summary Dashboard</h1>
        <p className="lede">Academic mastery, collected baselines, and behavior goals for every student on this roster.</p>
      </section>
      <div className="grid" style={{ marginTop: 16 }}>
        <article className="card"><h2>{counts.mastered}</h2><p>Mastered</p></article>
        <article className="card"><h2>{counts.onTrack}</h2><p>On Track</p></article>
        <article className="card"><h2>{counts.needsIntervention}</h2><p>Needs Intervention</p></article>
        <article className="card"><h2>{counts.notStarted}</h2><p>Not started</p></article>
      </div>
      {error && <p className="result-bad">{error}</p>}
      <section className="panel" style={{ marginTop: 16, overflowX: "auto" }}>
        <h2>Academic IEP goals</h2>
        <table className="data">
          <thead>
            <tr><th>Student</th><th>Skill</th><th>Baseline</th><th>Status</th><th>Average</th><th></th></tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.assignmentId}>
                <td><Link href={`/students/${row.studentId}`}>{row.studentCode}</Link></td>
                <td>{row.packId} · {row.packTitle}</td>
                <td>{row.baselineScore == null ? "Not collected" : `${row.baselineScore}%`}</td>
                <td><span className={statusClass(row.status)}>{row.status}</span></td>
                <td>{row.average == null ? "—" : `${row.average}%`}</td>
                <td><Link href={`/progress/${row.assignmentId}`}>Graph</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <section className="panel" style={{ marginTop: 16, overflowX: "auto" }}>
        <h2>Behavior goals</h2>
        <table className="data">
          <thead>
            <tr><th>Student</th><th>Goal</th><th>Baseline</th><th>Latest</th><th>Target</th><th></th></tr>
          </thead>
          <tbody>
            {behavior.map((goal) => (
              <tr key={goal.id}>
                <td><Link href={`/students/${goal.studentId}`}>{goal.studentCode}</Link></td>
                <td>{goal.title}</td>
                <td>{goal.collectedBaseline ?? "Not collected"}</td>
                <td>{goal.latestValue ?? "—"}</td>
                <td>{goal.targetComparator === "lte" ? "≤" : "≥"} {goal.targetValue} {goal.unit}</td>
                <td><Link href={`/behavior/${goal.id}`}>Open</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
