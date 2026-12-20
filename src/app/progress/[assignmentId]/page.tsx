"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ProgressChart, type ChartPoint } from "@/components/ProgressChart";
import { api, formatDate, statusClass } from "@/lib/client";

type ProgressPayload = {
  student: { id: string; displayCode: string };
  pack: { packId: string; shortTitle: string; criteria: string; probeCount: number };
  masteryPercent: number;
  goalStatement: string;
  status: string;
  average: number | null;
  nextProbe: number | null;
  baselineScore: number | null;
  baselineCount: number;
  questionCount: number;
  baselineTrials: Array<ChartPoint & { attemptId: string }>;
  trials: Array<ChartPoint & { attemptId: string; reviewed: boolean }>;
};

export default function ProgressPage() {
  const params = useParams<{ assignmentId: string }>();
  const [data, setData] = useState<ProgressPayload | null>(null);
  const [mastery, setMastery] = useState(80);
  const [error, setError] = useState("");

  async function load() {
    const payload = await api<ProgressPayload>(`/api/assignments/${params.assignmentId}`);
    setData(payload);
    setMastery(payload.masteryPercent);
  }

  useEffect(() => {
    load().catch((err: Error) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.assignmentId]);

  async function saveMastery() {
    await api(`/api/assignments/${params.assignmentId}`, {
      method: "PATCH",
      body: JSON.stringify({ masteryPercent: mastery }),
    });
    await load();
  }

  if (error) return <p className="result-bad">{error}</p>;
  if (!data) return <p>Loading graph…</p>;

  return (
    <div>
      <section className="hero">
        <div className="meta">
          <span className="chip">{data.student.displayCode}</span>
          <span className="chip">{data.pack.packId}</span>
          <span className={statusClass(data.status)}>{data.status}</span>
        </div>
        <h1>{data.pack.shortTitle}</h1>
        <p>{data.goalStatement}</p>
        <p><strong>Criteria:</strong> {data.pack.criteria}</p>
        <p>Baseline: {data.baselineScore == null ? "Not yet collected" : `${data.baselineScore}%`} from {data.baselineCount} baseline probe{data.baselineCount === 1 ? "" : "s"} · Average accuracy: {data.average ?? "—"}% · {data.questionCount} questions per assignment</p>
        <div className="filters">
          <label className="field">Mastery goal line
            <input type="number" min={1} max={100} value={mastery} onChange={(event) => setMastery(Number(event.target.value))} />
          </label>
          <button className="btn secondary" type="button" onClick={() => saveMastery().catch((err: Error) => setError(err.message))}>Update goal line</button>
          <Link className="btn" href={`/reports/${params.assignmentId}`}>Print IEP report</Link>
          <a className="btn secondary" href={`/api/assignments/${params.assignmentId}/csv`}>Export CSV</a>
        </div>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>IEP Progress Monitoring Graph</h2>
        <ProgressChart points={data.trials} baselinePoints={data.baselineTrials ?? []} masteryPercent={data.masteryPercent} baselineScore={data.baselineScore} />
      </section>

      <section className="panel" style={{ marginTop: 16, overflowX: "auto" }}>
        <h2>Baseline and progress data table</h2>
        <table className="data">
          <thead>
            <tr>
              <th>Phase</th>
              <th>Session</th>
              <th>Date</th>
              <th>Score</th>
              <th>Accuracy</th>
              <th>Notes</th>
            </tr>
          </thead>
          <tbody>
            {[...(data.baselineTrials ?? []).map((trial) => ({ ...trial, phaseLabel: "Baseline" })), ...data.trials.map((trial) => ({ ...trial, phaseLabel: "Progress Monitoring" }))].map((trial) => (
              <tr key={trial.attemptId}>
                <td>{trial.phaseLabel}</td>
                <td>#{trial.probeNumber}</td>
                <td>{formatDate(trial.administeredAt)}</td>
                <td>{trial.pointsEarned}/{trial.pointsPossible}</td>
                <td>{trial.accuracy}%</td>
                <td><Link href={`/attempts/${trial.attemptId}`}>{trial.teacherNotes || "Review"}</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
