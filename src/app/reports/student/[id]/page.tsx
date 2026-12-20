"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { BehaviorChart } from "@/components/BehaviorChart";
import { ProgressChart, type ChartPoint } from "@/components/ProgressChart";
import { api, formatDate } from "@/lib/client";

type Report = {
  student: { displayCode: string };
  academic: Array<{
    packId: string;
    packTitle: string;
    goalStatement: string;
    criteria: string;
    masteryPercent: number;
    status: string;
    average: number | null;
    baselineScore: number | null;
    trials: Array<ChartPoint & { phase?: string }>;
    baselineTrials?: ChartPoint[];
  }>;
  behavior: Array<{
    title: string;
    operationalDefinition: string;
    collectedBaseline: number | null;
    baseline: number | null;
    targetValue: number;
    targetComparator: string;
    unit: string;
    logs: Array<{ loggedAt: string; sessionLabel: string; value: number; displayValue: string; notes: string; phase?: string }>;
    abcSummary: { total: number; antecedents: { label: string; total: number }[]; functions: { label: string; total: number }[] };
  }>;
};

function ReportInner() {
  const params = useParams<{ id: string }>();
  const search = useSearchParams();
  const scope = search.get("scope") || "both";
  const [data, setData] = useState<Report | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api<Report>(`/api/students/${params.id}/report?scope=${scope}`)
      .then(setData)
      .catch((err: Error) => setError(err.message));
  }, [params.id, scope]);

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
        <h1>IEP Meeting Report</h1>
        <p>Student code: {data.student.displayCode}</p>
        <p>Scope: {scope === "academic" ? "Academic Goals" : scope === "behavior" ? "Behavior Data" : "Academic Goals and Behavior Data"}</p>
        <div className="actions no-print">
          <button className="btn" type="button" onClick={() => window.print()}>Print report</button>
          <a className="btn secondary" href={`/api/students/${params.id}/report/csv?scope=${scope}`}>Export CSV</a>
        </div>
      </section>

      {data.academic.map((goal) => (
        <section className="panel" key={goal.packId} style={{ marginTop: 16 }}>
          <h2>{goal.packId} · {goal.packTitle}</h2>
          <p><strong>De-identified goal:</strong> {goal.goalStatement}</p>
          <p><strong>Mastery criteria:</strong> {goal.criteria}</p>
          <p>Baseline: {goal.baselineScore == null ? "Not yet collected" : `${goal.baselineScore}%`} · Status: {goal.status} · Average: {goal.average ?? "—"}%</p>
          <ProgressChart points={goal.trials} baselinePoints={goal.baselineTrials ?? []} masteryPercent={goal.masteryPercent} baselineScore={goal.baselineScore} />
          <table className="data">
            <thead><tr><th>Phase</th><th>Date</th><th>Score</th></tr></thead>
            <tbody>
              {[...(goal.baselineTrials ?? []), ...goal.trials].map((trial, index) => (
                <tr key={index}>
                  <td>{trial.phase === "baseline" ? "Baseline" : "Progress Monitoring"}</td>
                  <td>{formatDate(trial.administeredAt)}</td>
                  <td>{trial.pointsEarned}/{trial.pointsPossible} = {trial.accuracy}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}

      {data.behavior.map((goal) => (
        <section className="panel" key={goal.title} style={{ marginTop: 16 }}>
          <h2>{goal.title}</h2>
          <p>{goal.operationalDefinition}</p>
          <p>Baseline: {goal.collectedBaseline ?? goal.baseline ?? "Not yet collected"} · Target {goal.targetComparator === "lte" ? "≤" : "≥"} {goal.targetValue} {goal.unit}</p>
          <BehaviorChart points={goal.logs} targetValue={goal.targetValue} comparator={goal.targetComparator} unitLabel={goal.unit} baselineScore={goal.collectedBaseline} />
          <p>ABC entries: {goal.abcSummary.total}. Most common antecedent: {goal.abcSummary.antecedents[0]?.label ?? "—"}.</p>
        </section>
      ))}
      <p style={{ marginTop: 18 }}>© 2026 K12 Special Education Services</p>
    </div>
  );
}

export default function StudentReportPage() {
  return (
    <Suspense fallback={<p>Loading report…</p>}>
      <ReportInner />
    </Suspense>
  );
}
