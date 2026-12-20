"use client";

import { useEffect, useMemo, useState } from "react";
import { youtubeId, type WalkthroughStep } from "@/lib/skills";

export function WalkthroughPlayer({
  title,
  steps,
  videoUrl,
}: {
  title: string;
  steps: WalkthroughStep[];
  videoUrl?: string;
}) {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [narrate, setNarrate] = useState(true);
  const [useExternal, setUseExternal] = useState(Boolean(videoUrl));
  const step = steps[index] ?? steps[0];
  const embed = videoUrl ? youtubeId(videoUrl) : null;

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setIndex((current) => {
        if (current >= steps.length - 1) {
          setPlaying(false);
          return current;
        }
        return current + 1;
      });
    }, 4200);
    return () => window.clearTimeout(timer);
  }, [playing, index, steps.length]);

  useEffect(() => {
    if (!narrate || !playing || !step || typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(`${step.title}. ${step.narration}`);
    utterance.rate = 0.95;
    window.speechSynthesis.speak(utterance);
    return () => window.speechSynthesis.cancel();
  }, [narrate, playing, step]);

  const progress = useMemo(() => ((index + 1) / Math.max(steps.length, 1)) * 100, [index, steps.length]);

  return (
    <section className="walkthrough" aria-label={`${title} walkthrough`}>
      <div className="actions">
        <strong>Watch & Learn</strong>
        {videoUrl && (
          <button className="btn secondary" type="button" onClick={() => setUseExternal((value) => !value)}>
            {useExternal ? "Use built-in walkthrough" : "Open attached video"}
          </button>
        )}
      </div>
      {useExternal && videoUrl ? (
        <div className="video-frame">
          {embed ? (
            <iframe title={`${title} tutorial video`} src={`https://www.youtube.com/embed/${embed}`} allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />
          ) : videoUrl.match(/\.(mp4|webm|ogg)(\?|$)/i) ? (
            <video controls src={videoUrl} />
          ) : (
            <p>
              This attached video may be blocked on some school networks.{" "}
              <a href={videoUrl} target="_blank" rel="noreferrer">Open the tutorial link</a>
              {" "}or switch back to the built-in narrated walkthrough.
            </p>
          )}
        </div>
      ) : (
        <>
          <div className="walkthrough-stage">
            <div className="walkthrough-visual">{step?.visual}</div>
            <h3>{step?.title}</h3>
            <p>{step?.narration}</p>
            <p className="lede">Step {index + 1} of {steps.length}</p>
          </div>
          <input
            aria-label="Walkthrough progress"
            type="range"
            min={0}
            max={Math.max(steps.length - 1, 0)}
            value={index}
            onChange={(event) => {
              setPlaying(false);
              setIndex(Number(event.target.value));
            }}
          />
          <div className="progress-track" aria-hidden="true"><span style={{ width: `${progress}%` }} /></div>
          <div className="actions">
            <button className="btn" type="button" onClick={() => setPlaying((value) => !value)}>{playing ? "Pause" : "Play"}</button>
            <button className="btn secondary" type="button" onClick={() => setIndex((value) => Math.max(0, value - 1))}>Back</button>
            <button className="btn secondary" type="button" onClick={() => setIndex((value) => Math.min(steps.length - 1, value + 1))}>Next step</button>
            <label className="check"><input type="checkbox" checked={narrate} onChange={(event) => setNarrate(event.target.checked)} /> Read-aloud narration</label>
          </div>
        </>
      )}
    </section>
  );
}
