import type { Item } from "../content/index.ts";
import {
  itemsOf,
  nextQuestion,
  questionFor,
  supports,
  type Kind,
  type PickContext,
  type Question,
} from "./questions.ts";
import { shuffle } from "./rng.ts";

export const ROUND_LENGTH = 10;
/** A sorting board is five answers, so a round of nothing else is shorter. */
export const SORT_ROUND_LENGTH = 3;
/** Boards in a mixed round, so that it does not turn into a round of sorting. */
const MAX_BOARDS = 2;

/** Questions between a mistake and the same word again. */
export const RETRY_AFTER = 3;
const MAX_RETRIES = 2;
/** How much longer mistakes can make a round. A child who guesses still gets to the end. */
export const MAX_EXTRA = 8;

export function roundLength(kinds: readonly Kind[]): number {
  return kinds.length === 1 && kinds[0] === "sort" ? SORT_ROUND_LENGTH : ROUND_LENGTH;
}

export function createRound(ctx: PickContext, kinds: readonly Kind[]): Question[] {
  const length = roundLength(kinds);
  const used = new Set<string>();
  const round: Question[] = [];
  let bag: Kind[] = [];
  let boards = 0;

  while (round.length < length) {
    // A shuffled bag rather than a dice roll: every kind comes up, none in a row.
    if (bag.length === 0) bag = shuffle(ctx.rng, kinds);
    let kind = bag.pop();
    if (kind === undefined) break;
    if (kind === "sort" && kinds.length > 1 && boards >= MAX_BOARDS) kind = "choose";
    const question = nextQuestion(ctx, kind, used);
    if (!question) break;
    if (kind === "sort") boards += 1;
    for (const item of itemsOf(question)) used.add(item.id);
    round.push(question);
  }
  return round;
}

/**
 * The round after a mistake at `index`: the same words again a few questions
 * later, asked in a different way where the word allows it.
 *
 * Near the end there are not enough questions left to put in between, so new
 * ones are added first. Asking at once would only test the last three seconds.
 * The round never grows past `maxLength`: words left over are weak words now,
 * so the next rounds bring them back.
 */
export function scheduleRetries(
  round: readonly Question[],
  index: number,
  missed: readonly Item[],
  retries: ReadonlyMap<string, number>,
  ctx: PickContext,
  maxLength: number,
): Question[] {
  const fillers = Math.max(0, index + RETRY_AFTER - round.length);
  const room = Math.max(0, maxLength - round.length - fillers);
  const due = missed.filter((item) => (retries.get(item.id) ?? 0) < MAX_RETRIES).slice(0, room);
  if (due.length === 0) return [...round];

  const next = [...round];
  const used = new Set(next.flatMap((question) => itemsOf(question).map((item) => item.id)));
  while (next.length < index + RETRY_AFTER) {
    const filler = nextQuestion(ctx, "choose", used);
    if (!filler) break;
    for (const item of itemsOf(filler)) used.add(item.id);
    next.push(filler);
  }

  const asked = round[index]?.kind;
  const again = due.map((item) => {
    const kind = asked !== "gap" && supports(item, "gap") ? "gap" : "choose";
    return questionFor(item, kind, ctx);
  });
  next.splice(Math.min(next.length, index + RETRY_AFTER), 0, ...again);
  return next;
}
