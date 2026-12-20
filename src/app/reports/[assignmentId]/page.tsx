"use client";

import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ProgressChart, type ChartPoint } from "@/components/ProgressChart";
import { api, formatDate } from "@/lib/client";

type ProgressPayload = {
  student: { displayCode: string };
  pack: { packId: string; shortTitle: string; criteria: string; gradeBand: string; domainGroup: string; probeCount: number };
  masteryPercent: number;
  goalStatement: string;
  status: string;
  average: number | null;
  baselineScore: number | null;
  baselineTrials: ChartPoint[];
  trials: Array<ChartPoint & { attemptId: string }>;
};

export default function ReportPage() {
  const params = useParams<{ assignmentId: string }>();
  const [data, setData] = useState<ProgressPayload | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<ProgressPayload>(`/api/assignments/${params.assignmentId}`)
      .then(setData)
      .catch((err: Error) => setError(err.message));
  }, [params.assignmentId]);

  if (error) return <p className="result-bad">{error}</p>;
  if (!data) return <p>Loading report…</p>;

  return (
    <div>
      <div className="print-header always">
        <img src="/ideal-academy-logo.svg" alt="IDEAL Academy logo" />
        <div>
          <strong>IDEAL Academy</strong>
          <div>K12 Special Education Services</div>
        </div>
      </div>
      <section className="hero">
        <h1>IEP Progress Report</h1>
        <p>Student code: {data.student.displayCode}</p>
        <p>{data.pack.packId} · {data.pack.shortTitle} · {data.pack.domainGroup} · Grades {data.pack.gradeBand}</p>
        <p><strong>De-identified goal:</strong> {data.goalStatement}</p>
        <p><strong>Mastery criteria:</strong> {data.pack.criteria}</p>
        <p>Baseline: {data.baselineScore == null ? "Not yet collected" : `${data.baselineScore}%`} · Status: {data.status} · Average accuracy: {data.average ?? "—"}% · Goal line: {data.masteryPercent}%</p>
        <div className="actions no-print">
          <button className="btn" type="button" onClick={() => window.print()}>Print report</button>
          <a className="btn secondary" href={`/api/assignments/${params.assignmentId}/csv`}>Export CSV</a>
        </div>
      </section>
      <section className="panel" style={{ marginTop: 16 }}>
        <ProgressChart points={data.trials} baselinePoints={data.baselineTrials ?? []} masteryPercent={data.masteryPercent} baselineScore={data.baselineScore} />
      </section>
      <section className="panel" style={{ marginTop: 16 }}>
        <table className="data">
          <thead>
            <tr>
              <th>Probe</th>
              <th>Date</th>
              <th>Accuracy</th>
              <th>Accommodations</th>
              <th>Teacher notes</th>
            </tr>
          </thead>
          <tbody>
            {[...(data.baselineTrials ?? []), ...data.trials].map((trial, index) => (
              <tr key={index}>
                <td>{trial.phase === "baseline" ? "Baseline" : `#${trial.probeNumber}`}</td>
                <td>{formatDate(trial.administeredAt)}</td>
                <td>{trial.pointsEarned}/{trial.pointsPossible} = {trial.accuracy}%</td>
                <td>{trial.accommodationsUsed || ""}</td>
                <td>{trial.teacherNotes || ""}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
      <p style={{ marginTop: 18 }}>© 2026 K12 Special Education Services</p>
    </div>
  );
}
