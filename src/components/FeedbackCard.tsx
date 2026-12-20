"use client";

import { WalkthroughPlayer } from "@/components/WalkthroughPlayer";
import type { FeedbackCard as Feedback } from "@/lib/feedback";
import type { WalkthroughStep } from "@/lib/skills";

export function FeedbackCard({
  feedback,
  steps,
  videoUrl,
  skillTitle,
  onContinue,
}: {
  feedback: Feedback;
  steps: WalkthroughStep[];
  videoUrl?: string;
  skillTitle: string;
  onContinue: () => void;
}) {
  return (
    <section className="feedback-card" aria-live="polite">
      <p className="result-bad">Sorry, that answer needs another look.</p>
      <div className="feedback-block">
        <h3>Review</h3>
        <p><strong>Question:</strong> {feedback.prompt}</p>
        <p><strong>You answered:</strong> {feedback.studentAnswer}</p>
        <p><strong>Correct answer:</strong> {feedback.correctAnswer}</p>
      </div>
      <div className="feedback-block">
        <h3>Remember</h3>
        <p>{feedback.remember}</p>
      </div>
      <div className="feedback-block">
        <h3>Solve</h3>
        <ol>
          {feedback.solve.map((step) => <li key={step}>{step}</li>)}
        </ol>
        {feedback.modelExample && <p><strong>Worked model:</strong> {feedback.modelExample}</p>}
      </div>
      <WalkthroughPlayer title={skillTitle} steps={steps} videoUrl={videoUrl} />
      <button className="btn gold" type="button" onClick={onContinue}>Got it — Continue</button>
    </section>
  );
}
