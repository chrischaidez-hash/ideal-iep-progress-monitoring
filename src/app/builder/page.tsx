"use client";

import { useState } from "react";
import { api } from "@/lib/client";

const SAMPLE = `{
  "packId": "W2-CUSTOM-01",
  "shortTitle": "Custom skill pack",
  "domain": "Math",
  "gradeBand": "6-8",
  "criteria": "80% accuracy across 4 of 5 trials",
  "deidentifiedGoal": "By ___/___/20___, _______________ will demonstrate the target skill with at least 80% accuracy.",
  "probes": [
    {
      "title": "Probe 1",
      "stimulus": "Sample problem set or passage.",
      "mc": { "q": "Sample multiple-choice question?", "options": ["Correct choice", "Distractor"], "ans": 0 },
      "tf": [{ "stmt": "Sample true statement.", "ans": true }],
      "fill": [{ "prompt": "The answer is ______________.", "ans": "sample" }],
      "open_ended": { "q": "Explain your thinking.", "scaffold": "I think...", "rubric": "1 pt: Names the sample idea." }
    }
  ]
}`;

export default function BuilderPage() {
  const [jsonText, setJsonText] = useState(SAMPLE);
  const [packId, setPackId] = useState("CUSTOM-01");
  const [title, setTitle] = useState("");
  const [domain, setDomain] = useState("Reading Comprehension");
  const [grade, setGrade] = useState("3-6");
  const [goal, setGoal] = useState("By ___/___/20___, _______________ will demonstrate the target skill with at least 80% accuracy.");
  const [criteria, setCriteria] = useState("80% accuracy across 4 of 5 trials");
  const [stimulus, setStimulus] = useState("");
  const [mcq, setMcq] = useState("");
  const [options, setOptions] = useState("Correct answer\nDistractor A\nDistractor B\nDistractor C");
  const [tf, setTf] = useState("Sample statement.");
  const [tfAnswer, setTfAnswer] = useState("true");
  const [fillPrompt, setFillPrompt] = useState("The key word is ______________.");
  const [fillAnswer, setFillAnswer] = useState("");
  const [oe, setOe] = useState("");
  const [rubric, setRubric] = useState("1 pt: Includes the target idea.");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [skillId, setSkillId] = useState("PM-01");
  const [videoUrl, setVideoUrl] = useState("");

  async function importJson() {
    setError("");
    try {
      const payload = JSON.parse(jsonText) as unknown;
      const result = await api<{ packId: string; probeCount: number }>("/api/packs/custom", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      setMessage(`Imported ${result.packId} with ${result.probeCount} probe${result.probeCount === 1 ? "" : "s"}.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Import failed.");
    }
  }

  async function buildPack(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    const optionList = options.split("\n").map((item) => item.trim()).filter(Boolean);
    const payload = {
      packId,
      shortTitle: title,
      domain,
      gradeBand: grade,
      criteria,
      deidentifiedGoal: goal,
      probes: [
        {
          title: title || "Probe 1",
          stimulus,
          items: [
            { type: "mc", prompt: mcq, options: optionList, answerIndex: 0 },
            { type: "tf", prompt: tf, answerBool: tfAnswer === "true" },
            { type: "fill", prompt: fillPrompt, answer: fillAnswer },
            { type: "oe", prompt: oe, scaffold: "Start with...", rubric },
          ],
        },
      ],
    };
    try {
      const result = await api<{ packId: string }>("/api/packs/custom", { method: "POST", body: JSON.stringify(payload) });
      setMessage(`Saved ${result.packId}. Open it from the Progress Monitoring Hub.`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save the pack.");
    }
  }

  return (
    <div>
      <section className="hero">
        <h1>Pack Builder and JSON Import</h1>
        <p className="lede">Add a custom pack or a future Wave 2 pack. Built-in PM-01 through PM-15 stay unchanged.</p>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Skill editor: tutorial video</h2>
        <p className="lede">Attach an optional YouTube, Khan Academy, or teacher video link. If the link is blank or blocked, students still get the built-in narrated walkthrough.</p>
        <div className="filters">
          <label className="field">Skill code
            <input value={skillId} onChange={(event) => setSkillId(event.target.value)} />
          </label>
          <label className="field">Video URL
            <input value={videoUrl} onChange={(event) => setVideoUrl(event.target.value)} placeholder="https://" />
          </label>
          <button className="btn" type="button" onClick={() => api(`/api/packs/${skillId}/media`, { method: "PUT", body: JSON.stringify({ videoUrl }) }).then(() => setMessage(`Saved video link for ${skillId}.`)).catch((err: Error) => setError(err.message))}>Save video link</button>
        </div>
      </section>

      <section className="panel" style={{ marginTop: 16 }}>
        <h2>Import JSON</h2>
        <textarea value={jsonText} onChange={(event) => setJsonText(event.target.value)} style={{ minHeight: 240, fontFamily: "ui-monospace, monospace" }} />
        <button className="btn" type="button" onClick={importJson}>Import pack</button>
      </section>

      <form className="panel" style={{ marginTop: 16 }} onSubmit={buildPack}>
        <h2>Simple pack builder</h2>
        <div className="filters">
          <label className="field">Pack id<input value={packId} onChange={(event) => setPackId(event.target.value)} /></label>
          <label className="field">Title<input value={title} onChange={(event) => setTitle(event.target.value)} required /></label>
          <label className="field">Domain<input value={domain} onChange={(event) => setDomain(event.target.value)} /></label>
          <label className="field">Grade band<input value={grade} onChange={(event) => setGrade(event.target.value)} /></label>
        </div>
        <label className="field">De-identified goal<textarea value={goal} onChange={(event) => setGoal(event.target.value)} /></label>
        <label className="field">Mastery criteria<input value={criteria} onChange={(event) => setCriteria(event.target.value)} /></label>
        <label className="field">Stimulus<textarea value={stimulus} onChange={(event) => setStimulus(event.target.value)} /></label>
        <label className="field">Multiple choice question<input value={mcq} onChange={(event) => setMcq(event.target.value)} required /></label>
        <label className="field">Options, one per line. The first option is scored as correct.<textarea value={options} onChange={(event) => setOptions(event.target.value)} /></label>
        <label className="field">True/False statement<input value={tf} onChange={(event) => setTf(event.target.value)} /></label>
        <label className="field">True/False answer
          <select value={tfAnswer} onChange={(event) => setTfAnswer(event.target.value)}>
            <option value="true">True</option>
            <option value="false">False</option>
          </select>
        </label>
        <label className="field">Fill-in prompt<input value={fillPrompt} onChange={(event) => setFillPrompt(event.target.value)} /></label>
        <label className="field">Fill-in answer<input value={fillAnswer} onChange={(event) => setFillAnswer(event.target.value)} required /></label>
        <label className="field">Open-ended question<textarea value={oe} onChange={(event) => setOe(event.target.value)} required /></label>
        <label className="field">Open-ended rubric<textarea value={rubric} onChange={(event) => setRubric(event.target.value)} /></label>
        <button className="btn" type="submit">Save custom pack</button>
      </form>
      {message && <p className="result-ok">{message}</p>}
      {error && <p className="result-bad">{error}</p>}
    </div>
  );
}
