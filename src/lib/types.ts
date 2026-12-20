export type DomainGroup = "Reading & ELA" | "Writing" | "Math" | "SEL" | string;

export type McItem = {
  id: string;
  type: "mc";
  prompt: string;
  options: string[];
  answerIndex: number;
  points: number;
};

export type TfItem = {
  id: string;
  type: "tf";
  prompt: string;
  answerBool: boolean;
  points: number;
};

export type FillItem = {
  id: string;
  type: "fill";
  prompt: string;
  answer: string;
  acceptedAnswers: string[];
  blankCount: number;
  points: number;
};

export type OeItem = {
  id: string;
  type: "oe";
  prompt: string;
  scaffold: string;
  rubric: string;
  points: number;
};

export type ProbeItem = McItem | TfItem | FillItem | OeItem;

export type Probe = {
  id: string;
  packId: string;
  number: number;
  title: string;
  directions: string;
  stimulusLabel: string;
  stimulus: string;
  wordBank: string[];
  items: ProbeItem[];
};

export type Pack = {
  packId: string;
  shortTitle: string;
  tptTitle: string;
  domain: string;
  domainGroup: DomainGroup;
  gradeBand: string;
  criteria: string;
  masteryPercent: number;
  masteryNeed: number;
  masteryOf: number;
  accommodations: string;
  deidentifiedGoal: string;
  skillTarget: string;
  description: string;
  subjects: string[];
  keywords: string;
  wave: number;
  source: "builtin" | "custom";
  probes: Probe[];
  tptId?: string;
  tptUrl?: string;
  category?: "iep" | "foundational" | "custom";
  group?: string;
};

export type PublicItem = {
  id: string;
  type: ProbeItem["type"];
  prompt: string;
  options?: string[];
  scaffold?: string;
  blankCount?: number;
  points: number;
};

export type PublicProbe = Omit<Probe, "items"> & { items: PublicItem[] };

export type ItemResult = {
  id: string;
  type: ProbeItem["type"];
  prompt: string;
  response: string;
  correct: boolean | null;
  pointsEarned: number;
  pointsPossible: number;
  expected: string;
  feedback: string;
  matchedCriteria?: string[];
  missedCriteria?: string[];
};

export type MasteryStatus = "Not started" | "Mastered" | "On Track" | "Needs Intervention";
