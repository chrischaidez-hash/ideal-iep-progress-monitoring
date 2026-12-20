import { skillGuide } from "./skills";
import type { ItemResult, Pack, ProbeItem } from "./types";

export type FeedbackCard = {
  itemId: string;
  prompt: string;
  studentAnswer: string;
  correctAnswer: string;
  review: string;
  remember: string;
  solve: string[];
  modelExample?: string;
};

export function expectedAnswer(item: ProbeItem): string {
  if (item.type === "mc") return item.options[item.answerIndex] ?? "";
  if (item.type === "tf") return item.answerBool ? "True" : "False";
  if (item.type === "fill") return item.answer;
  return item.rubric;
}

export function buildFeedback(pack: Pack, item: ProbeItem, result: ItemResult): FeedbackCard {
  const guide = skillGuide(pack.packId, pack.skillTarget, pack.domainGroup);
  const correct = expectedAnswer(item);
  const student = result.response || "No answer";
  return {
    itemId: item.id,
    prompt: item.prompt,
    studentAnswer: student,
    correctAnswer: item.type === "oe" ? "See the worked model and rubric." : correct,
    review: `You answered: ${student}. ${item.type === "oe" ? "This response needs more of the rubric ideas." : `The correct answer is: ${correct}.`}`,
    remember: guide.remember,
    solve: solveSteps(pack, item, correct),
    modelExample: item.type === "oe" ? modelResponse(item) : undefined,
  };
}

function solveSteps(pack: Pack, item: ProbeItem, correct: string): string[] {
  const guide = skillGuide(pack.packId, pack.skillTarget, pack.domainGroup);
  if (item.type === "mc") {
    return [
      `Read the question: ${item.prompt}`,
      guide.steps[0]?.narration ?? "Use the skill rule for this goal.",
      `Compare each choice with the passage or problem. Eliminate choices that are too narrow, off-topic, or unsupported.`,
      `The choice that matches the skill is: ${correct}.`,
    ];
  }
  if (item.type === "tf") {
    return [
      `Restate the statement: ${item.prompt}`,
      "Check the statement against the passage, rule, or problem.",
      correct === "True" ? "The statement matches the evidence, so it is True." : "The statement does not match the evidence, so it is False.",
    ];
  }
  if (item.type === "fill") {
    return [
      `Decide what the blank is asking: ${item.prompt}`,
      guide.remember,
      `The answer that fits is: ${correct}.`,
    ];
  }
  return [
    `Read the prompt: ${item.prompt}`,
    item.scaffold ? `Use the scaffold: ${item.scaffold}` : "Plan the response before writing.",
    `Include the rubric ideas: ${item.rubric}`,
    "Write a complete response in your own words, then check it against the model.",
  ];
}

function modelResponse(item: Extract<ProbeItem, { type: "oe" }>): string {
  if (item.scaffold) return `${item.scaffold} ${item.rubric}`;
  return `A complete response includes: ${item.rubric}`;
}
