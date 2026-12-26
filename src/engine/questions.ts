import {
  hasVoice,
  topicById,
  type Grade,
  type Group,
  type Item,
  type TopicId,
} from "../content/index.ts";
import { selectionWeight, type WordStat } from "./mastery.ts";
import { pick, shuffle, type Rng } from "./rng.ts";

export const KINDS = ["gap", "choose", "sort", "listen"] as const;
export type Kind = (typeof KINDS)[number];

/** Tap the tile that fills the gap (or names the part of speech). */
export interface GapQuestion {
  kind: "gap";
  item: Item;
  options: readonly string[];
  answer: string;
}

/** Tap the word that is written correctly (or is the part of speech asked for). */
export interface ChooseQuestion {
  kind: "choose";
  item: Item;
  options: readonly string[];
  answer: string;
}

/** Put every word into its basket. Each word is an answer of its own. */
export interface SortQuestion {
  kind: "sort";
  topic: TopicId;
  groups: readonly Group[];
  items: readonly Item[];
}

/** Hear a word and build it from letter tiles. */
export interface ListenQuestion {
  kind: "listen";
  item: Item;
  tiles: readonly string[];
  /** How many tiles the word takes. The rest are wrong letters. */
  length: number;
  answer: string;
}

export type Question = GapQuestion | ChooseQuestion | SortQuestion | ListenQuestion;

export interface PickContext {
  pool: readonly Item[];
  grade: Grade;
  stats: ReadonlyMap<string, WordStat>;
  now: number;
  rng: Rng;
}

const MAX_TILES = 10;
const BOARD_SIZE = 5;
export const JOINED = ["razem", "osobno"] as const;

/** The word as tiles: single letters, and the digraph in question as one tile. */
function lettersOf(item: Item): string[] {
  if (!item.gap) return [];
  const { before, answer, after } = item.gap;
  return [...before, answer, ...after];
}

/** Without a sentence to hear, a word with a homophone cannot be spelled. */
export function canBeSpelledByEar(item: Item): boolean {
  return (
    item.topic !== "caps" &&
    item.gap !== null &&
    !item.context &&
    !item.word.includes(" ") &&
    lettersOf(item).length <= MAX_TILES
  );
}

export function supports(item: Item, kind: Kind): boolean {
  switch (kind) {
    case "gap":
      return item.gap !== null || item.topic === "nie" || item.topic === "pos";
    case "choose":
      return true;
    case "sort":
      return item.group !== null;
    case "listen":
      return hasVoice(item.word) && canBeSpelledByEar(item);
  }
}

/** The topics of this pool that can fill at least two baskets. */
function sortableTopics(pool: readonly Item[]): TopicId[] {
  const groups = new Map<TopicId, Set<string>>();
  for (const item of pool) {
    if (item.group === null) continue;
    groups.set(item.topic, (groups.get(item.topic) ?? new Set()).add(item.group));
  }
  return [...groups].filter(([, found]) => found.size >= 2).map(([topic]) => topic);
}

export function availableKinds(pool: readonly Item[]): Kind[] {
  return KINDS.filter((kind) => {
    if (kind === "sort") return sortableTopics(pool).length > 0;
    return pool.some((item) => supports(item, kind));
  });
}

/** Words of the child's own grade come first; the earlier ones are revision. */
const EARLIER_GRADE = 0.35;

function weightedPick(ctx: PickContext, items: readonly Item[]): Item | null {
  const weights = items.map(
    (item) =>
      selectionWeight(ctx.stats.get(item.id), ctx.now) *
      (item.grade === ctx.grade ? 1 : EARLIER_GRADE),
  );
  let ticket = ctx.rng() * weights.reduce((sum, weight) => sum + weight, 0);
  for (const [index, item] of items.entries()) {
    ticket -= weights[index] as number;
    if (ticket <= 0) return item;
  }
  return items.at(-1) ?? null;
}

/** For one item, in one of the kinds it supports. Sorting needs a board instead. */
export function questionFor(
  item: Item,
  kind: Exclude<Kind, "sort">,
  ctx: Pick<PickContext, "pool" | "rng">,
): Question {
  if (kind === "listen" && item.gap) {
    const letters = lettersOf(item);
    return {
      kind,
      item,
      tiles: shuffle(ctx.rng, [...letters, ...item.gap.wrong]),
      length: letters.length,
      answer: item.word,
    };
  }

  if (kind === "gap") {
    if (item.topic === "nie")
      return {
        kind,
        item,
        options: JOINED,
        answer: item.word.startsWith("nie ") ? "osobno" : "razem",
      };
    if (item.topic === "pos")
      // Always in the same order: three long names are easier to find.
      return {
        kind,
        item,
        options: topicById("pos").groups.map((group) => group.label),
        answer: item.answer,
      };
    if (item.gap)
      return {
        kind,
        item,
        options: shuffle(ctx.rng, [item.gap.answer, ...item.gap.wrong]),
        answer: item.gap.answer,
      };
  }

  if (item.topic === "pos") {
    // "Which one is a verb?" next to one word of each other part of speech.
    const others = item.wrong.map((pos) => {
      const same = ctx.pool.filter((other) => other.topic === "pos" && other.answer === pos);
      return pick(ctx.rng, same).word;
    });
    return {
      kind: "choose",
      item,
      options: shuffle(ctx.rng, [item.word, ...others]),
      answer: item.word,
    };
  }
  return {
    kind: "choose",
    item,
    options: shuffle(ctx.rng, [item.answer, ...item.wrong]),
    answer: item.answer,
  };
}

function board(ctx: PickContext, used: ReadonlySet<string>): SortQuestion | null {
  const topics = sortableTopics(ctx.pool);
  if (topics.length === 0) return null;
  const topic = topicById(pick(ctx.rng, topics));
  const all = ctx.pool.filter((item) => item.topic === topic.id && item.group !== null);
  const chosen: Item[] = [];
  const take = (candidates: readonly Item[]) => {
    const free = candidates.filter((item) => !chosen.includes(item));
    const fresh = free.filter((item) => !used.has(item.id));
    const item = weightedPick(ctx, fresh.length > 0 ? fresh : free);
    if (item) chosen.push(item);
  };
  // One for every basket, so that no board is "all of them go left".
  for (const group of topic.groups) take(all.filter((item) => item.group === group.id));
  while (chosen.length < Math.min(BOARD_SIZE, all.length)) take(all);
  return {
    kind: "sort",
    topic: topic.id,
    groups: topic.groups,
    items: shuffle(ctx.rng, chosen),
  };
}

export function itemsOf(question: Question): readonly Item[] {
  return question.kind === "sort" ? question.items : [question.item];
}

/** One question of this kind about a word not used in the round yet. */
export function nextQuestion(
  ctx: PickContext,
  kind: Kind,
  used: ReadonlySet<string>,
): Question | null {
  if (kind === "sort") return board(ctx, used);
  const all = ctx.pool.filter((item) => supports(item, kind));
  const fresh = all.filter((item) => !used.has(item.id));
  const item = weightedPick(ctx, fresh.length > 0 ? fresh : all);
  return item ? questionFor(item, kind, ctx) : null;
}
