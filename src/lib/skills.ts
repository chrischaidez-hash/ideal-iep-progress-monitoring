export type WalkthroughStep = {
  title: string;
  visual: string;
  narration: string;
};

export type SkillGuide = {
  remember: string;
  steps: WalkthroughStep[];
};

const GUIDES: Record<string, SkillGuide> = {
  "PM-01": {
    remember: "The central idea is what the whole text is mostly about. Details support that idea; they are not the idea itself.",
    steps: [
      { title: "Read for the whole text", visual: "Whole passage → one big idea", narration: "Read the passage and ask what the entire text is mostly about, not just one detail." },
      { title: "Collect repeated ideas", visual: "Detail + detail + detail", narration: "Notice ideas that keep coming back. Those repeated details point to the central idea." },
      { title: "Drop the too-small choices", visual: "Too narrow ✕", narration: "A true detail can still be wrong if it covers only one sentence." },
      { title: "Check development", visual: "Beginning → middle → end", narration: "See how the author builds the idea from the start of the text to the end." },
      { title: "Say it in one sentence", visual: "Central idea sentence", narration: "State the central idea in one sentence that covers the whole passage." },
    ],
  },
  "PM-02": {
    remember: "WH questions ask for a person, thing, time, place, or reason. Go back to the text and find the exact evidence.",
    steps: [
      { title: "Name the WH word", visual: "Who What When Where Why", narration: "Decide whether the question asks who, what, when, where, or why." },
      { title: "Hunt in the text", visual: "Question → text clue", narration: "Reread the part of the passage that matches that question word." },
      { title: "Use the author's words", visual: "Evidence quote", narration: "Answer with information from the text, not a guess." },
      { title: "Match the question", visual: "Why → because", narration: "A why answer needs a reason. A when answer needs a time." },
    ],
  },
  "PM-03": {
    remember: "Explicit evidence is stated directly. Implicit evidence is a clue you infer from what the text suggests.",
    steps: [
      { title: "Read the claim", visual: "Claim", narration: "Read the question and name the claim you need to support." },
      { title: "Look for stated facts", visual: "Explicit = said outright", narration: "If the author says it directly, that is explicit evidence." },
      { title: "Look for clues", visual: "Clue + clue = inference", narration: "If you have to put clues together, that is implicit evidence." },
      { title: "Cite the line", visual: "Quote or paraphrase", narration: "Point to the words or details that prove the answer." },
    ],
  },
  "PM-04": {
    remember: "Context clues are nearby words that hint at a meaning: definition, synonym, antonym, or example.",
    steps: [
      { title: "Find the unknown word", visual: "Unknown word", narration: "Locate the word and read the sentence around it." },
      { title: "Look beside it", visual: "Before and after clues", narration: "Check the words before and after for a definition, example, or contrast." },
      { title: "Substitute a meaning", visual: "Try a meaning in the blank", narration: "Put your guessed meaning back into the sentence and see if it fits." },
      { title: "Confirm with the passage", visual: "Meaning fits the text", narration: "Keep the meaning that matches the whole passage, not just one familiar definition." },
    ],
  },
  "PM-05": {
    remember: "Character traits come from actions, words, and thoughts. Theme is the life lesson the plot develops.",
    steps: [
      { title: "Watch what the character does", visual: "Action → trait", narration: "Use actions and dialogue as evidence for a character trait." },
      { title: "Track change", visual: "Start → event → change", narration: "Notice how events change the character from the beginning to the end." },
      { title: "Name the plot problem", visual: "Problem and resolution", narration: "Identify the main problem and how it is resolved." },
      { title: "State the theme", visual: "Theme = message", narration: "Theme is a complete message about life, not just a one-word topic." },
    ],
  },
  "PM-06": {
    remember: "Literal answers are stated in the text. Inferential answers combine text clues with what you already know.",
    steps: [
      { title: "Decide literal or inferential", visual: "Stated vs implied", narration: "Ask whether the answer is written directly or must be figured out." },
      { title: "Find the sentence", visual: "Text line", narration: "For a literal question, point to the sentence that says the answer." },
      { title: "Combine clues", visual: "Clue + clue", narration: "For an inference, put two or more clues together." },
      { title: "Check it against the text", visual: "Inference must fit", narration: "An inference still has to match the passage." },
    ],
  },
  "PM-07": {
    remember: "The main idea is what the paragraph is mostly about. Key details tell more about that idea.",
    steps: [
      { title: "Read the paragraph", visual: "Paragraph", narration: "Read the whole paragraph before choosing a main idea." },
      { title: "Ask what it is mostly about", visual: "Mostly about...", narration: "The main idea covers the whole paragraph." },
      { title: "Circle key details", visual: "Detail, detail, detail", narration: "Key details support the main idea and are smaller than the main idea." },
      { title: "Reject extra details", visual: "Interesting but not key", narration: "A detail can be true and still not be a key detail." },
    ],
  },
  "PM-08": {
    remember: "A 5-sentence paragraph has a topic sentence, three supporting sentences, and a closing sentence.",
    steps: [
      { title: "Topic sentence", visual: "1 Topic", narration: "Start with one sentence that names the topic and your main point." },
      { title: "Three details", visual: "2 3 4 Details", narration: "Write three sentences that each add a different supporting detail." },
      { title: "Closing sentence", visual: "5 Close", narration: "End by restating the point without copying the first sentence." },
      { title: "Check completeness", visual: "5 complete sentences", narration: "Each sentence needs a capital letter, an ending mark, and a complete thought." },
    ],
  },
  "PM-09": {
    remember: "Edit one skill at a time: capitals, punctuation, grammar, then spelling.",
    steps: [
      { title: "Read the sentence aloud", visual: "Read slowly", narration: "Read the sentence and listen for a missing capital or ending mark." },
      { title: "Check capitals", visual: "Start and names", narration: "Sentences and proper nouns begin with capital letters." },
      { title: "Check punctuation", visual: ". ? ! ,", narration: "Use the ending mark that matches the sentence type." },
      { title: "Check grammar", visual: "Subject + verb", narration: "Make sure the subject and verb agree and the sentence is complete." },
    ],
  },
  "PM-10": {
    remember: "Choose the operation from the action in the story: join or add, separate or subtract, equal groups or multiply, share or divide.",
    steps: [
      { title: "Underline the numbers", visual: "Numbers in the story", narration: "Find the numbers and what each number counts." },
      { title: "Name the action", visual: "Join, separate, groups, share", narration: "Decide whether the story is putting together, taking apart, making equal groups, or sharing." },
      { title: "Write the equation", visual: "a ? b = c", narration: "Write an equation that matches the action." },
      { title: "Solve and label", visual: "Answer + unit", narration: "Compute the answer and label what the number counts." },
    ],
  },
  "PM-11": {
    remember: "Multi-quantity problems often need more than one step. Find each quantity, then combine them in the order the story requires.",
    steps: [
      { title: "List each quantity", visual: "Rate, time, total", narration: "Write down each quantity, such as rate, hours, or cost." },
      { title: "Find the hidden amount", visual: "Step 1", narration: "Compute the first needed amount before the final question." },
      { title: "Use that amount", visual: "Step 2", narration: "Use the first result in the next operation." },
      { title: "Answer the question asked", visual: "Final question", narration: "Make sure the final number answers the exact question." },
    ],
  },
  "PM-12": {
    remember: "Integers can be positive or negative. A number line shows direction: right for greater, left for less.",
    steps: [
      { title: "Mark the starting integer", visual: "Number line start", narration: "Place the first integer on a number line." },
      { title: "Follow the sign", visual: "Positive right, negative left", narration: "Move right to add a positive or subtract a negative. Move left for the opposite." },
      { title: "Keep the direction", visual: "Arrow", narration: "Count the size of the move in the correct direction." },
      { title: "Read the ending integer", visual: "End point", narration: "The landing point is the answer, including its sign." },
    ],
  },
  "PM-13": {
    remember: "Add or subtract fractions only with like denominators. If denominators differ, rename with equivalent fractions first.",
    steps: [
      { title: "Compare denominators", visual: "Same or different bottom", narration: "Check whether the denominators are the same." },
      { title: "Rename if needed", visual: "Equivalent fractions", narration: "If they differ, rewrite both fractions with a common denominator." },
      { title: "Operate on numerators", visual: "Add or subtract tops", narration: "Add or subtract the numerators and keep the denominator." },
      { title: "Simplify", visual: "Lowest terms", narration: "Simplify the fraction if a common factor remains." },
    ],
  },
  "PM-14": {
    remember: "Skip-counting means adding the same number each time: 2s, 5s, or 10s. Sequencing means putting numbers in order.",
    steps: [
      { title: "Find the jump", visual: "+2, +5, or +10", narration: "Subtract a number from the next number to find the skip-count rule." },
      { title: "Repeat the jump", visual: "Same jump each time", narration: "Apply the same jump to find the missing number." },
      { title: "Check the pattern", visual: "Does every step match?", narration: "Confirm that every step uses the same rule." },
      { title: "Write the sequence", visual: "In order", narration: "Write the numbers in order from least to greatest when the task asks for sequencing." },
    ],
  },
  "PM-15": {
    remember: "A safe refusal is calm, clear, and followed by a safer choice or help from a trusted adult.",
    steps: [
      { title: "Notice the pressure", visual: "Unsafe or unkind invite", narration: "Recognize when a peer is pushing an unsafe or off-task action." },
      { title: "Use a clear no", visual: "No, thank you", narration: "Refuse with a short, respectful statement." },
      { title: "Offer a safer choice", visual: "Different activity", narration: "Suggest a safer activity or walk away." },
      { title: "Get help if needed", visual: "Trusted adult", narration: "If the pressure continues, get help from a trusted adult." },
    ],
  },
};

export function skillGuide(packId: string, skillTarget: string, domainGroup: string): SkillGuide {
  return (
    GUIDES[packId] ?? {
      remember: `Stay with the ${domainGroup} skill: ${skillTarget || "use the evidence in the prompt and check your answer against the goal."}`,
      steps: [
        { title: "Read the prompt", visual: "Question", narration: "Read the whole question before answering." },
        { title: "Use the skill rule", visual: skillTarget || "Skill rule", narration: `Apply the skill: ${skillTarget || "the goal for this assignment"}.` },
        { title: "Check the evidence", visual: "Evidence", narration: "Match your answer to the passage, numbers, or rubric." },
        { title: "Answer completely", visual: "Final answer", narration: "Give a complete answer that fits the question." },
      ],
    }
  );
}

export function gradeMatches(band: string, grade: string): boolean {
  if (!grade || grade === "All") return true;
  const target = grade === "K" ? 0 : Number(grade);
  if (!Number.isFinite(target)) return true;
  const tokens = band.toUpperCase().replace(/GRADES?/g, "").split(/[^K0-9]+/).filter(Boolean);
  const values = tokens.map((token) => (token === "K" ? 0 : Number(token))).filter((value) => Number.isFinite(value));
  if (values.length === 0) return true;
  const min = Math.min(...values);
  const max = Math.max(...values);
  return target >= min && target <= max;
}

export function youtubeId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([A-Za-z0-9_-]{6,})/);
  return match?.[1] ?? null;
}

export function safeVideoUrl(value: string): string {
  const url = value.trim();
  if (!url) return "";
  try {
    const parsed = new URL(url);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return "";
    return parsed.toString();
  } catch {
    return "";
  }
}
