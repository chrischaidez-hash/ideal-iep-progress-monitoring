"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BehaviorChart, type BehaviorPoint } from "@/components/BehaviorChart";
import { api } from "@/lib/client";

type Payload = {
  student: { id: string; displayCode: string };
  goal: {
    id: string;
    title: string;
    direction: string;
    measurement: string;
    operationalDefinition: string;
    baseline: number | null;
    collectedBaseline: number | null;
    targetValue: number;
    targetComparator: string;
    unit: string;
    intervalCount: number | null;
    opportunityCount: number | null;
  };
  logs: Array<BehaviorPoint & { id: string; met: boolean }>;
  abcSummary: {
    total: number;
    settings: { label: string; total: number }[];
    antecedents: { label: string; total: number }[];
    consequences: { label: string; total: number }[];
    functions: { label: string; total: number }[];
  };
};

const SETTINGS = ["Classroom", "Small group", "Hallway", "Cafeteria", "Specials"];
const ANTECEDENTS = ["Task demand", "Transition", "Adult direction", "Peer conflict", "Unstructured time"];
const CONSEQUENCES = ["Redirect", "Task removed", "Break offered", "Praise", "Peer attention"];
const FUNCTIONS = ["Escape/Avoidance", "Attention", "Tangible", "Sensory"];

export default function BehaviorGoalPage() {
  const params = useParams<{ goalId: string }>();
  const [data, setData] = useState<Payload | null>(null);
  const [phase, setPhase] = useState("progress");
  const [count, setCount] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [running, setRunning] = useState(false);
  const [minutesInput, setMinutesInput] = useState("0");
  const [secondsInput, setSecondsInput] = useState("0");
  const [intervals, setIntervals] = useState<boolean[]>([]);
  const [met, setMet] = useState(0);
  const [total, setTotal] = useState(5);
  const [includeAbc, setIncludeAbc] = useState(true);
  const [setting, setSetting] = useState("Classroom");
  const [antecedent, setAntecedent] = useState("Task demand");
  const [consequence, setConsequence] = useState("Redirect");
  const [intensity, setIntensity] = useState("Moderate");
  const [fn, setFn] = useState("Escape/Avoidance");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  async function load() {
    const payload = await api<Payload>(`/api/behavior/goals/${params.goalId}`);
    setData(payload);
    setIntervals(Array.from({ length: payload.goal.intervalCount ?? 10 }, () => false));
    setTotal(payload.goal.opportunityCount ?? 5);
    if (!payload.goal.collectedBaseline) setPhase("baseline");
  }

  useEffect(() => {
    load().catch((err: Error) => setError(err.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.goalId]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const successCount = useMemo(() => intervals.filter(Boolean).length, [intervals]);

  async function saveLog() {
    if (!data) return;
    const body: Record<string, unknown> = {
      goalId: data.goal.id,
      phase,
      sessionLabel: phase === "baseline" ? "Baseline session" : "Classroom session",
      notes,
    };
    if (data.goal.measurement === "frequency") body.count = count;
    if (data.goal.measurement === "duration") {
      body.durationSeconds = running || seconds > 0 ? seconds : Number(minutesInput) * 60 + Number(secondsInput);
    }
    if (data.goal.measurement === "interval") {
      body.intervalsObserved = intervals.length;
      body.intervalsSuccess = successCount;
    }
    if (data.goal.measurement === "opportunities") {
      body.opportunitiesMet = met;
      body.opportunitiesTotal = total;
    }
    if (includeAbc) {
      body.abc = {
        setting,
        antecedent,
        behaviorText: data.goal.title,
        consequence,
        intensity,
        hypothesizedFunction: fn,
        notes,
      };
    }
    await api("/api/behavior/logs", { method: "POST", body: JSON.stringify(body) });
    setMessage("Behavior log saved.");
    setCount(0);
    setSeconds(0);
    setRunning(false);
    await load();
  }

  if (error && !data) return <p className="result-bad">{error}</p>;
  if (!data) return <p>Loading behavior goal…</p>;

  return (
    <div>
      <section className="hero">
        <div className="meta">
          <span className="chip">{data.student.displayCode}</span>
          <span className="chip">{data.goal.measurement}</span>
          <span className="chip">{data.goal.direction}</span>
        </div>
        <h1>{data.goal.title}</h1>
        <p>{data.goal.operationalDefinition}</p>
        <p>Collected baseline: {data.goal.collectedBaseline ?? "Not yet collected"} · Target {data.goal.targetComparator === "lte" ? "at or below" : "at or above"} {data.goal.targetValue} {data.goal.unit}</p>
        <Link className="btn secondary" href={`/students/${data.student.id}`}>Back to student profile</Link>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Quick-Log Bar / Live Session Mode</h2>
        <div className="tabs">
          <button type="button" className={phase === "baseline" ? "active" : ""} onClick={() => setPhase("baseline")}>Baseline</button>
          <button type="button" className={phase === "progress" ? "active" : ""} onClick={() => setPhase("progress")}>Progress Monitoring</button>
        </div>

        {data.goal.measurement === "frequency" && (
          <div className="clicker">
            <button className="btn secondary" type="button" onClick={() => setCount((value) => Math.max(0, value - 1))}>-1</button>
            <div className="count">{count}</div>
            <button className="btn" type="button" onClick={() => setCount((value) => value + 1)}>+1</button>
          </div>
        )}

        {data.goal.measurement === "duration" && (
          <div>
            <div className="timer">{Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</div>
            <div className="actions">
              <button className="btn" type="button" onClick={() => setRunning(true)}>Start</button>
              <button className="btn secondary" type="button" onClick={() => setRunning(false)}>Stop</button>
              <button className="btn secondary" type="button" onClick={() => { setRunning(false); setSeconds(0); }}>Reset</button>
            </div>
            <div className="filters">
              <label className="field">Minutes<input type="number" min={0} value={minutesInput} onChange={(event) => setMinutesInput(event.target.value)} /></label>
              <label className="field">Seconds<input type="number" min={0} max={59} value={secondsInput} onChange={(event) => setSecondsInput(event.target.value)} /></label>
            </div>
          </div>
        )}

        {data.goal.measurement === "interval" && (
          <div>
            <p>{successCount} of {intervals.length} intervals on-task ({intervals.length ? Math.round((successCount / intervals.length) * 100) : 0}%)</p>
            <div className="interval-grid">
              {intervals.map((on, index) => (
                <button key={index} type="button" className={on ? "on" : ""} onClick={() => setIntervals((current) => current.map((value, itemIndex) => itemIndex === index ? !value : value))}>
                  {index + 1}{on ? " +" : " −"}
                </button>
              ))}
            </div>
          </div>
        )}

        {data.goal.measurement === "opportunities" && (
          <div className="filters">
            <label className="field">Successful opportunities<input type="number" min={0} value={met} onChange={(event) => setMet(Number(event.target.value))} /></label>
            <label className="field">Total opportunities<input type="number" min={1} value={total} onChange={(event) => setTotal(Number(event.target.value))} /></label>
            <p>{total ? Math.round((met / total) * 100) : 0}% of opportunities</p>
          </div>
        )}

        <label className="check"><input type="checkbox" checked={includeAbc} onChange={(event) => setIncludeAbc(event.target.checked)} /> Attach ABC entry</label>
        {includeAbc && (
          <div>
            <ChipRow label="Setting / Activity" options={SETTINGS} value={setting} onChange={setSetting} />
            <ChipRow label="Antecedent" options={ANTECEDENTS} value={antecedent} onChange={setAntecedent} />
            <ChipRow label="Consequence" options={CONSEQUENCES} value={consequence} onChange={setConsequence} />
            <ChipRow label="Intensity" options={["Low", "Moderate", "High"]} value={intensity} onChange={setIntensity} />
            <ChipRow label="Hypothesized function" options={FUNCTIONS} value={fn} onChange={setFn} />
          </div>
        )}
        <label className="field">Notes<textarea value={notes} onChange={(event) => setNotes(event.target.value)} /></label>
        <button className="btn" type="button" onClick={() => saveLog().catch((err: Error) => setError(err.message))}>Save session log</button>
        {message && <p className="result-ok">{message}</p>}
        {error && <p className="result-bad">{error}</p>}
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Behavior Progress Graph</h2>
        <BehaviorChart points={data.logs} targetValue={data.goal.targetValue} comparator={data.goal.targetComparator} unitLabel={data.goal.unit} baselineScore={data.goal.collectedBaseline} />
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>ABC Pattern Summary</h2>
        <p>{data.abcSummary.total} ABC entries</p>
        <SummaryList title="Antecedents" rows={data.abcSummary.antecedents} />
        <SummaryList title="Consequences" rows={data.abcSummary.consequences} />
        <SummaryList title="Settings" rows={data.abcSummary.settings} />
        <SummaryList title="Hypothesized functions" rows={data.abcSummary.functions} />
      </section>
    </div>
  );
}

function ChipRow({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <strong>{label}</strong>
      <div className="chips">
        {options.map((option) => (
          <button key={option} type="button" className={value === option ? "selected" : ""} onClick={() => onChange(option)}>{option}</button>
        ))}
      </div>
      <input value={value} onChange={(event) => onChange(event.target.value)} aria-label={`${label} custom text`} />
    </div>
  );
}

function SummaryList({ title, rows }: { title: string; rows: { label: string; total: number }[] }) {
  return (
    <div>
      <h3>{title}</h3>
      {rows.length === 0 ? <p>No entries yet.</p> : <ul>{rows.map((row) => <li key={row.label}>{row.label}: {row.total}</li>)}</ul>}
    </div>
  );
}
