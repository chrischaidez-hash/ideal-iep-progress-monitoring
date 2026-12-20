import type { FillItem, ItemResult, OeItem, Probe, ProbeItem } from "./types";

const STOP = new Set([
  "the", "and", "for", "that", "with", "this", "from", "your", "their", "have", "has", "was", "were",
  "are", "will", "into", "about", "than", "then", "them", "they", "what", "when", "where", "which",
  "who", "why", "how", "pt", "pts", "point", "points", "states", "state", "explains", "explain",
  "cites", "cite", "names", "name", "identifies", "identify", "correctly", "complete", "sentence",
  "response", "answer", "student", "using", "used", "uses", "text", "passage",
]);

export function gradeProbe(probe: Probe, responses: Record<string, string>): {
  results: ItemResult[];
  pointsEarned: number;
  pointsPossible: number;
  accuracy: number;
  openEndedSuggested: number;
} {
  const results = probe.items.map((item) => gradeItem(item, responses[item.id] ?? ""));
  const pointsPossible = results.reduce((sum, item) => sum + item.pointsPossible, 0);
  const pointsEarned = results.reduce((sum, item) => sum + item.pointsEarned, 0);
  const openEnded = results.filter((item) => item.type === "oe");
  const openEndedSuggested = openEnded.reduce((sum, item) => sum + item.pointsEarned, 0);
  return {
    results,
    pointsEarned,
    pointsPossible,
    accuracy: pointsPossible === 0 ? 0 : round1((pointsEarned / pointsPossible) * 100),
    openEndedSuggested,
  };
}

export function rescoreWithOpenEnded(
  results: ItemResult[],
  openEndedScore: number,
  itemId?: string,
): { results: ItemResult[]; pointsEarned: number; pointsPossible: number; accuracy: number } {
  const next = results.map((item) =>
    item.type === "oe" && (!itemId || item.id === itemId)
      ? {
          ...item,
          pointsEarned: clampScore(openEndedScore),
          correct: clampScore(openEndedScore) >= 1,
          feedback:
            clampScore(openEndedScore) >= 1
              ? "Teacher score: full credit."
              : clampScore(openEndedScore) > 0
                ? "Teacher score: partial credit."
                : "Teacher score: no credit.",
        }
      : item,
  );
  const pointsPossible = next.reduce((sum, item) => sum + item.pointsPossible, 0);
  const pointsEarned = next.reduce((sum, item) => sum + item.pointsEarned, 0);
  return {
    results: next,
    pointsEarned,
    pointsPossible,
    accuracy: pointsPossible === 0 ? 0 : round1((pointsEarned / pointsPossible) * 100),
  };
}

function gradeItem(item: ProbeItem, raw: string): ItemResult {
  const response = raw.trim();
  if (item.type === "mc") {
    const chosen = Number(response);
    const chosenText = Number.isInteger(chosen) ? item.options[chosen] ?? response : response;
    const correct = chosenText === (item.options[item.answerIndex] ?? "") || (Number.isInteger(chosen) && chosen === item.answerIndex);
    return {
      id: item.id,
      type: item.type,
      prompt: item.prompt,
      response: chosenText,
      correct,
      pointsEarned: correct ? item.points : 0,
      pointsPossible: item.points,
      expected: item.options[item.answerIndex] ?? "",
      feedback: correct ? "Correct." : "Not yet correct.",
    };
  }
  if (item.type === "tf") {
    const normalized = response.toLowerCase();
    const value = normalized === "true" || normalized === "t" || normalized === "yes" ? true : normalized === "false" || normalized === "f" || normalized === "no" ? false : null;
    const correct = value !== null && value === item.answerBool;
    return {
      id: item.id,
      type: item.type,
      prompt: item.prompt,
      response,
      correct,
      pointsEarned: correct ? item.points : 0,
      pointsPossible: item.points,
      expected: item.answerBool ? "True" : "False",
      feedback: correct ? "Correct." : "Not yet correct.",
    };
  }
  if (item.type === "fill") {
    const correct = fillMatches(response, item);
    return {
      id: item.id,
      type: item.type,
      prompt: item.prompt,
      response,
      correct,
      pointsEarned: correct ? item.points : 0,
      pointsPossible: item.points,
      expected: item.answer,
      feedback: correct ? "Correct." : "Not yet correct.",
    };
  }
  const scored = scoreOpenEnded(response, item);
  return {
    id: item.id,
    type: item.type,
    prompt: item.prompt,
    response,
    correct: scored.score >= 1,
    pointsEarned: scored.score,
    pointsPossible: item.points,
    expected: item.rubric,
    feedback: scored.feedback,
    matchedCriteria: scored.matched,
    missedCriteria: scored.missed,
  };
}

export function fillMatches(response: string, item: FillItem): boolean {
  if (!response.trim()) return false;
  const candidates = [item.answer, ...(item.acceptedAnswers ?? [])];
  return candidates.some((candidate) => answersEquivalent(response, candidate, item.prompt));
}

function answersEquivalent(response: string, expected: string, prompt: string): boolean {
  const left = normalizeText(response);
  const right = normalizeText(expected);
  if (!left || !right) return false;
  if (left === right) return true;

  const expectedParts = expected.split("/").map((part) => normalizeText(part)).filter(Boolean);
  if (expected.includes("/") && expectedParts.length > 1 && !looksNumeric(expected)) {
    return expectedParts.every((part) => containsPhrase(left, part));
  }

  if (containsPhrase(left, right) && right.length >= 3) return true;

  const leftNum = parseQuantity(response);
  const rightNum = parseQuantity(expected);
  if (leftNum !== null && rightNum !== null && Math.abs(leftNum - rightNum) < 0.02) return true;

  const leftValue = evaluateExpression(response);
  const rightValue = evaluateExpression(expected);
  if (leftValue !== null && rightValue !== null && Math.abs(leftValue - rightValue) < 0.02) {
    const asksForEquation = /equation|matching equation|intermediate/i.test(prompt);
    if (asksForEquation || /[+\-*/x×÷=]/.test(expected)) return true;
  }

  if (rightNum !== null && leftValue !== null && Math.abs(leftValue - rightNum) < 0.02) return true;
  if (leftNum !== null && rightValue !== null && Math.abs(leftNum - rightValue) < 0.02) {
    return /intermediate|value|answer|step/i.test(prompt);
  }

  const leftEq = normalizeEquation(response);
  const rightEq = normalizeEquation(expected);
  if (leftEq && rightEq && (leftEq === rightEq || swappedEquation(leftEq) === rightEq)) return true;

  return false;
}

function scoreOpenEnded(response: string, item: OeItem): {
  score: number;
  matched: string[];
  missed: string[];
  feedback: string;
} {
  const text = response.trim();
  if (text.length < 3) {
    return { score: 0, matched: [], missed: ["A written response"], feedback: "No scorable response yet." };
  }

  const sequence = item.rubric.match(/-?\d+(?:\s*,\s*-?\d+){2,}/);
  if (sequence) {
    const expected = sequence[0].split(/\s*,\s*/);
    const got = text.match(/-?\d+/g) ?? [];
    const matched = expected.every((value, index) => got[index] === value);
    return {
      score: matched ? 1 : got.length >= 2 ? 0.5 : 0,
      matched: matched ? [`Ordered sequence ${expected.join(", ")}`] : [],
      missed: matched ? [] : [`Ordered sequence ${expected.join(", ")}`],
      feedback: matched ? "The ordered numbers match the rubric." : "Suggested score is based on the ordered-number rubric.",
    };
  }

  if (/any valid 5-number sequence/i.test(item.rubric)) {
    const nums = (text.match(/-?\d+/g) ?? []).map(Number);
    const rule = arithmeticRule(nums);
    return {
      score: rule ? 1 : nums.length >= 3 ? 0.5 : 0,
      matched: rule ? [`Skip-counting rule ${rule}`] : [],
      missed: rule ? [] : ["A 5-number pattern counting by 2s, 5s, or 10s"],
      feedback: rule ? `Detected a consistent ${rule} pattern.` : "Suggested score looks for a consistent skip-counting pattern.",
    };
  }

  if (/5 complete sentences/i.test(item.rubric)) {
    const sentences = text.split(/[.!?]+/).map((part) => part.trim()).filter((part) => part.split(/\s+/).length >= 3);
    const score = sentences.length >= 5 ? 1 : sentences.length >= 3 ? 0.5 : 0;
    return {
      score,
      matched: sentences.length ? [`${sentences.length} complete sentences`] : [],
      missed: sentences.length >= 5 ? [] : ["Five complete sentences: topic, three details, and a closing"],
      feedback: "Suggested score counts complete sentences. Review the paragraph against the model in the rubric.",
    };
  }

  const concepts = extractConcepts(`${item.rubric} ${item.prompt}`);
  const matched = concepts.filter((concept) => conceptHit(text, concept));
  const missed = concepts.filter((concept) => !matched.includes(concept));
  const ratio = concepts.length === 0 ? 0 : matched.length / concepts.length;
  const words = text.split(/\s+/).filter(Boolean).length;
  let score = 0;
  if (ratio >= 0.5 || matched.length >= 3) score = 1;
  else if (ratio >= 0.25 || matched.length >= 1 || words >= 18) score = 0.5;
  return {
    score,
    matched,
    missed: missed.slice(0, 6),
    feedback:
      score >= 1
        ? "Suggested full credit from rubric concepts. Teacher review can confirm or adjust."
        : score > 0
          ? "Suggested partial credit. Review the response against the rubric."
          : "Suggested score found few rubric concepts. Review before recording the final score.",
  };
}

function extractConcepts(rubric: string): string[] {
  const found = new Set<string>();
  for (const match of rubric.matchAll(/\(([^)]+)\)/g)) {
    for (const piece of match[1].split(/\/|,| or | and /i)) {
      const cleaned = piece.replace(/^e\.g\.,?\s*/i, "").trim();
      if (cleaned.length >= 3 && cleaned.length <= 48) found.add(cleaned);
    }
  }
  for (const match of rubric.matchAll(/'([^']+)'|"([^"]+)"/g)) {
    const cleaned = (match[1] || match[2] || "").trim();
    if (cleaned.length >= 2) found.add(cleaned);
  }
  for (const match of rubric.matchAll(/-?\d+(?:\.\d+)?(?:\s*\/\s*\d+)?/g)) {
    if (match[0] !== "1" || !/1\s*pt/i.test(rubric)) found.add(match[0]);
  }
  const words = rubric
    .toLowerCase()
    .replace(/[^a-z0-9\s/-]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length >= 5 && !STOP.has(word));
  for (const word of words.slice(0, 8)) found.add(word);
  return [...found].slice(0, 12);
}

function conceptHit(response: string, concept: string): boolean {
  const hay = normalizeText(response);
  const needle = normalizeText(concept);
  if (!needle) return false;
  if (containsPhrase(hay, needle)) return true;
  const quantity = parseQuantity(concept);
  if (quantity !== null) {
    const values = response.match(/-?\d+(?:\.\d+)?(?:\s*\/\s*\d+)?/g) ?? [];
    return values.some((value) => {
      const parsed = parseQuantity(value);
      return parsed !== null && Math.abs(parsed - quantity) < 0.02;
    });
  }
  const tokens = needle.split(" ").filter((token) => token.length >= 4);
  return tokens.length > 0 && tokens.every((token) => hay.includes(token));
}

function arithmeticRule(nums: number[]): string | null {
  if (nums.length < 5) return null;
  const slice = nums.slice(0, 5);
  const delta = slice[1] - slice[0];
  if (![2, 5, 10].includes(delta)) return null;
  for (let i = 2; i < slice.length; i += 1) {
    if (slice[i] - slice[i - 1] !== delta) return null;
  }
  return `+${delta}`;
}

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[’']/g, "")
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9+\-./\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function containsPhrase(haystack: string, phrase: string): boolean {
  if (!phrase) return false;
  if (haystack === phrase) return true;
  const escaped = phrase.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(?:^|\\s)${escaped}(?:\\s|$)`).test(haystack);
}

function looksNumeric(value: string): boolean {
  return parseQuantity(value) !== null || /^[\d\s./$+-]+$/.test(value.trim());
}

function parseQuantity(value: string): number | null {
  let text = value.toLowerCase().trim();
  text = text.replace(/\$/g, "").replace(/,/g, "");
  text = text.replace(/°/g, " ");
  text = text.replace(
    /\b(miles?|liters?|yards?|cups?|hours?|hrs?|sq|yd|bags?|batches|feet|foot|ft|meters?|points?|books?|bottles?|cupcakes?|per|floor)\b/g,
    " ",
  );
  text = text.replace(/\s+/g, " ").trim();
  const mixed = text.match(/^(-?\d+)\s+(\d+)\s*\/\s*(\d+)$/);
  if (mixed) {
    const whole = Number(mixed[1]);
    const frac = Number(mixed[2]) / Number(mixed[3]);
    return whole < 0 ? whole - frac : whole + frac;
  }
  const fraction = text.match(/^(-?\d+)\s*\/\s*(\d+)$/);
  if (fraction && Number(fraction[2]) !== 0) return Number(fraction[1]) / Number(fraction[2]);
  if (/^-?\d+(?:\.\d+)?$/.test(text)) return Number(text);
  return null;
}

function normalizeEquation(value: string): string {
  return value
    .toLowerCase()
    .replace(/\$/g, "")
    .replace(/[×x]/g, "*")
    .replace(/÷/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/\s+/g, "");
}

function swappedEquation(value: string): string {
  const parts = value.split("=");
  if (parts.length !== 2) return value;
  return `${parts[1]}=${parts[0]}`;
}

function evaluateExpression(value: string): number | null {
  const direct = parseQuantity(value);
  if (direct !== null) return direct;
  let expr = value.toLowerCase();
  if (expr.includes("=")) {
    const sides = expr.split("=");
    expr = sides[sides.length - 1] ?? expr;
    const right = parseQuantity(sides[sides.length - 1] ?? "");
    if (right !== null && sides.length === 2) {
      const left = evaluateArithmetic(sides[0] ?? "");
      if (left !== null) return left;
    }
  }
  return evaluateArithmetic(expr);
}

function evaluateArithmetic(value: string): number | null {
  const cleaned = value
    .replace(/\$/g, "")
    .replace(/[×x]/g, "*")
    .replace(/÷/g, "/")
    .replace(/[−–]/g, "-")
    .replace(/[^0-9+\-*/().\s]/g, " ")
    .trim();
  if (!cleaned || !/[+\-*/]/.test(cleaned)) return parseQuantity(cleaned);
  try {
    const parser = new Parser(cleaned);
    const result = parser.parse();
    return Number.isFinite(result) ? result : null;
  } catch {
    return null;
  }
}

class Parser {
  private index = 0;
  constructor(private readonly input: string) {}

  parse(): number {
    const value = this.expression();
    this.skip();
    if (this.index !== this.input.length) throw new Error("trailing");
    return value;
  }

  private expression(): number {
    let value = this.term();
    while (true) {
      this.skip();
      const op = this.input[this.index];
      if (op !== "+" && op !== "-") break;
      this.index += 1;
      const right = this.term();
      value = op === "+" ? value + right : value - right;
    }
    return value;
  }

  private term(): number {
    let value = this.factor();
    while (true) {
      this.skip();
      const op = this.input[this.index];
      if (op !== "*" && op !== "/") break;
      this.index += 1;
      const right = this.factor();
      value = op === "*" ? value * right : value / right;
    }
    return value;
  }

  private factor(): number {
    this.skip();
    if (this.input[this.index] === "+") {
      this.index += 1;
      return this.factor();
    }
    if (this.input[this.index] === "-") {
      this.index += 1;
      return -this.factor();
    }
    if (this.input[this.index] === "(") {
      this.index += 1;
      const value = this.expression();
      this.skip();
      if (this.input[this.index] !== ")") throw new Error("paren");
      this.index += 1;
      return value;
    }
    const start = this.index;
    while (/[0-9.]/.test(this.input[this.index] ?? "")) this.index += 1;
    if (start === this.index) throw new Error("number");
    return Number(this.input.slice(start, this.index));
  }

  private skip() {
    while (this.input[this.index] === " ") this.index += 1;
  }
}

function clampScore(value: number): number {
  if (value >= 1) return 1;
  if (value >= 0.5) return 0.5;
  return 0;
}

function round1(value: number): number {
  return Math.round(value * 10) / 10;
}
