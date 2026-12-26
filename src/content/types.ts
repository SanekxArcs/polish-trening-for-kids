export const TOPIC_IDS = ["ou", "rzz", "chh", "ae", "nie", "caps", "pos"] as const;
export type TopicId = (typeof TOPIC_IDS)[number];

/** The four topics where one letter (or digraph) of the word is in question. */
export type LetterTopicId = Extract<TopicId, "ou" | "rzz" | "chh" | "ae">;

export const GRADES = [2, 3, 4] as const;
export type Grade = (typeof GRADES)[number];

export interface Rule {
  id: string;
  topic: TopicId;
  /** The first school grade that sees this rule. */
  grade: Grade;
  title: string;
  text: string;
  /** The same rule in Ukrainian, shown only when a parent switches it on. */
  uk: string;
  examples: readonly string[];
}

/** One basket of the sorting exercise. */
export interface Group {
  id: string;
  label: string;
}

export interface Topic {
  id: TopicId;
  title: string;
  /** Two or three characters for the topic badge. */
  badge: string;
  subtitle: string;
  groups: readonly Group[];
}

/** The place in a word where letters are missing, with every tile offered. */
export interface Gap {
  before: string;
  after: string;
  answer: string;
  wrong: readonly string[];
}

export interface Item {
  /** `topic:word`. Progress is stored under it, so renaming a word resets it. */
  id: string;
  topic: TopicId;
  grade: Grade;
  rule: string;
  /** The word as it is shown: the correct spelling, or the word to classify. */
  word: string;
  /** The one right answer, and every wrong one. */
  answer: string;
  wrong: readonly string[];
  /** Why this very word is spelled so, in a few words. */
  note: string;
  /** A sentence with `{}` where the word goes. */
  sentence: string | null;
  gap: Gap | null;
  /** The basket this item belongs to, or null when it cannot be sorted. */
  group: string | null;
  /** The word alone does not decide the answer; only the sentence does. */
  context: boolean;
}
