"use client";

import Link from "next/link";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useMemo, useState } from "react";
import { api } from "@/lib/client";

type PublicItem = {
  id: string;
  type: "mc" | "tf" | "fill" | "oe";
  prompt: string;
  options?: string[];
  scaffold?: string;
  blankCount?: number;
  points: number;
};

type ProbePayload = {
  pack: { packId: string; shortTitle: string; accommodations: string; criteria: string; gradeBand: string };
  probe: {
    number: number;
    title: string;
    directions: string;
    stimulusLabel: string;
    stimulus: string;
    wordBank: string[];
    items: PublicItem[];
  };
};

function AssessInner() {
  const params = useParams<{ packId: string; probeNumber: string }>();
  const search = useSearchParams();
  const router = useRouter();
  const studentId = search.get("studentId") ?? "";
  const [data, setData] = useState<ProbePayload | null>(null);
  const [responses, setResponses] = useState<Record<string, string>>({});
  const [blanks, setBlanks] = useState<Record<string, string[]>>({});
  const [focusFill, setFocusFill] = useState<string>("");
  const [readAloud, setReadAloud] = useState(false);
  const [wordBank, setWordBank] = useState(true);
  const [extendedTime, setExtendedTime] = useState(false);
  const [largeText, setLargeText] = useState(false);
  const [highContrast, setHighContrast] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<ProbePayload>(`/api/packs/${params.packId}/probes/${params.probeNumber}`)
      .then(setData)
      .catch((err: Error) => setError(err.message));
  }, [params.packId, params.probeNumber]);

  useEffect(() => {
    document.body.classList.toggle("large-text", largeText);
    document.body.classList.toggle("high-contrast", highContrast);
    return () => {
      document.body.classList.remove("large-text", "high-contrast");
    };
  }, [largeText, highContrast]);

  useEffect(() => {
    if (extendedTime) return;
    const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timer);
  }, [extendedTime]);

  const accommodationsUsed = useMemo(() => {
    const used = [];
    if (readAloud) used.push("read-aloud");
    if (wordBank) used.push("word bank");
    if (extendedTime) used.push("extended time");
    if (largeText) used.push("large text");
    if (highContrast) used.push("high contrast");
    return used.join(", ");
  }, [readAloud, wordBank, extendedTime, largeText, highContrast]);

  function speak(text: string) {
    if (!readAloud || typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
  }

  function setFill(item: PublicItem, index: number, value: string) {
    const count = item.blankCount && item.blankCount > 1 ? item.blankCount : 1;
    const next = [...(blanks[item.id] ?? Array.from({ length: count }, () => ""))];
    next[index] = value;
    setBlanks((current) => ({ ...current, [item.id]: next }));
    setResponses((current) => ({ ...current, [item.id]: next.filter(Boolean).join(" / ") || next.join(" ") }));
  }

  function insertBank(word: string) {
    if (!focusFill) return;
    const item = data?.probe.items.find((entry) => entry.id === focusFill);
    if (!item) return;
    const count = item.blankCount && item.blankCount > 1 ? item.blankCount : 1;
    const current = blanks[item.id] ?? Array.from({ length: count }, () => "");
    const empty = current.findIndex((part) => !part);
    setFill(item, empty === -1 ? 0 : empty, word);
  }

  async function submit() {
    if (!studentId) {
      setError("Select a student before submitting.");
      return;
    }
    setSaving(true);
    try {
      const result = await api<{ attemptId: string }>("/api/attempts", {
        method: "POST",
        body: JSON.stringify({
          studentId,
          packId: params.packId,
          probeNumber: Number(params.probeNumber),
          responses,
          accommodationsUsed,
        }),
      });
      router.push(`/attempts/${result.attemptId}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the probe.");
      setSaving(false);
    }
  }

  if (error && !data) return <p className="result-bad">{error}</p>;
  if (!data) return <p>Loading probe…</p>;

  return (
    <div>
      <section className="hero">
        <div className="meta">
          <span className="chip">{data.pack.packId}</span>
          <span className="chip">Probe #{data.probe.number}</span>
          <span className="chip">Grades {data.pack.gradeBand}</span>
        </div>
        <h1>{data.probe.title}</h1>
        <p className="lede">{data.pack.shortTitle}</p>
        <p>{data.probe.directions}</p>
        <div className="actions" style={{ marginTop: 12 }}>
          <label><input type="checkbox" checked={readAloud} onChange={(event) => setReadAloud(event.target.checked)} /> Read-aloud</label>
          <label><input type="checkbox" checked={wordBank} onChange={(event) => setWordBank(event.target.checked)} /> Word bank</label>
          <label><input type="checkbox" checked={extendedTime} onChange={(event) => setExtendedTime(event.target.checked)} /> Extended time</label>
          <label><input type="checkbox" checked={largeText} onChange={(event) => setLargeText(event.target.checked)} /> Larger text</label>
          <label><input type="checkbox" checked={highContrast} onChange={(event) => setHighContrast(event.target.checked)} /> High contrast</label>
          {!extendedTime && <span className="chip">Elapsed {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}</span>}
          {extendedTime && <span className="chip">Extended time: no time limit</span>}
        </div>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <div className="actions">
          <h2 style={{ margin: 0 }}>{data.probe.stimulusLabel}</h2>
          {readAloud && <button className="btn secondary" type="button" onClick={() => speak(`${data.probe.directions} ${data.probe.stimulus}`)}>Read passage aloud</button>}
        </div>
        <div className="stimulus">{data.probe.stimulus}</div>
      </section>

      {data.probe.items.map((item, index) => (
        <section className="card question" key={item.id}>
          <div className="actions">
            <strong>Part {String.fromCharCode(65 + index)}. {labelFor(item.type)}</strong>
            {readAloud && <button className="btn secondary" type="button" onClick={() => speak(item.prompt)}>Read question</button>}
          </div>
          <p>{item.prompt}</p>

          {item.type === "mc" && (
            <div className="choices" role="radiogroup" aria-label={item.prompt}>
              {item.options?.map((option, optionIndex) => (
                <label
                  key={option}
                  className={`choice ${responses[item.id] === String(optionIndex) ? "selected" : ""}`}
                >
                  <input
                    type="radio"
                    name={item.id}
                    checked={responses[item.id] === String(optionIndex)}
                    onChange={() => setResponses((current) => ({ ...current, [item.id]: String(optionIndex) }))}
                  />
                  <span>{String.fromCharCode(65 + optionIndex)}. {option}</span>
                </label>
              ))}
            </div>
          )}

          {item.type === "tf" && (
            <div className="tf-row">
              {["True", "False"].map((label) => (
                <button
                  key={label}
                  type="button"
                  className={`tf-btn ${responses[item.id] === label ? "selected" : ""}`}
                  aria-pressed={responses[item.id] === label}
                  onClick={() => setResponses((current) => ({ ...current, [item.id]: label }))}
                >
                  {label}
                </button>
              ))}
            </div>
          )}

          {item.type === "fill" && (
            <div>
              {wordBank && data.probe.wordBank.length > 0 && (
                <div className="bank" aria-label="Word bank">
                  {data.probe.wordBank.map((word) => (
                    <button key={word} type="button" onClick={() => insertBank(word)}>{word}</button>
                  ))}
                </div>
              )}
              <FillPrompt item={item} values={blanks[item.id]} onFocus={() => setFocusFill(item.id)} onChange={(blankIndex, value) => setFill(item, blankIndex, value)} />
            </div>
          )}

          {item.type === "oe" && (
            <div>
              {item.scaffold && <p className="lede">Writing scaffold: {item.scaffold}</p>}
              <textarea
                value={responses[item.id] ?? ""}
                placeholder={item.scaffold || "Write your response."}
                onChange={(event) => setResponses((current) => ({ ...current, [item.id]: event.target.value }))}
              />
              {item.scaffold && (
                <button
                  className="btn secondary"
                  type="button"
                  onClick={() => setResponses((current) => ({ ...current, [item.id]: current[item.id] || item.scaffold || "" }))}
                >
                  Insert scaffold
                </button>
              )}
            </div>
          )}
        </section>
      ))}

      {error && <p className="result-bad">{error}</p>}
      <div className="actions" style={{ marginTop: 16 }}>
        <button className="btn" type="button" onClick={submit} disabled={saving}>{saving ? "Scoring…" : "Submit and score"}</button>
        <Link className="btn secondary" href={`/packs/${params.packId}?studentId=${studentId}`}>Back to pack</Link>
      </div>
    </div>
  );
}

function FillPrompt({
  item,
  values,
  onFocus,
  onChange,
}: {
  item: PublicItem;
  values?: string[];
  onFocus: () => void;
  onChange: (index: number, value: string) => void;
}) {
  const parts = item.prompt.split(/_{3,}/);
  if (parts.length === 1) {
    return (
      <input
        aria-label={item.prompt}
        value={values?.[0] ?? ""}
        onFocus={onFocus}
        onChange={(event) => onChange(0, event.target.value)}
      />
    );
  }
  return (
    <div className="blank-line">
      {parts.map((part, index) => (
        <span key={`${item.id}-${index}`}>
          {part}
          {index < parts.length - 1 && (
            <input
              aria-label={`Blank ${index + 1}`}
              value={values?.[index] ?? ""}
              onFocus={onFocus}
              onChange={(event) => onChange(index, event.target.value)}
            />
          )}
        </span>
      ))}
    </div>
  );
}

function labelFor(type: PublicItem["type"]) {
  if (type === "mc") return "Multiple Choice";
  if (type === "tf") return "True / False";
  if (type === "fill") return "Fill-in-the-Blank";
  return "Open-Ended Response";
}

export default function AssessPage() {
  return (
    <Suspense fallback={<p>Loading probe…</p>}>
      <AssessInner />
    </Suspense>
  );
}
