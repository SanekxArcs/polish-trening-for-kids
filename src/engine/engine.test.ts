import { describe, expect, it } from "vitest";
import { ITEMS, TOPICS, itemById, topicById, type Item } from "../content/index.ts";
import {
  KINDS,
  MAX_EXTRA,
  RETRY_AFTER,
  applyAnswer,
  availableKinds,
  comboMultiplier,
  createRound,
  dayKey,
  dayStreak,
  itemsOf,
  levelFor,
  nextQuestion,
  questionFor,
  roundLength,
  scheduleRetries,
  seededRng,
  selectionWeight,
  strengthNow,
  supports,
  updateStat,
  INITIAL_SCORE,
  type PickContext,
  type Question,
} from "./index.ts";

const NOW = new Date(2026, 5, 15, 18).getTime();
const DAY = 86_400_000;

const context = (seed: number, over: Partial<PickContext> = {}): PickContext => ({
  pool: ITEMS,
  grade: 4,
  stats: new Map(),
  now: NOW,
  rng: seededRng(seed),
  ...over,
});

const ids = (round: readonly Question[]) => round.flatMap((q) => itemsOf(q).map((i) => i.id));
const days = (...offsets: number[]) =>
  new Map(offsets.map((offset) => [dayKey(NOW - offset * DAY), 10]));

describe("questions", () => {
  it.each(ITEMS.map((item) => [item.id, item] as const))(
    "%s has one right option in every kind it supports",
    (_, item) => {
      for (const kind of ["gap", "choose", "listen"] as const) {
        if (!supports(item, kind)) continue;
        const question = questionFor(item, kind, { pool: ITEMS, rng: seededRng(1) });
        expect(question.kind).toBe(kind);
        if (question.kind === "sort") throw new Error("not a board");
        if (question.kind === "listen") {
          expect(question.answer).toBe(item.word);
          expect(question.tiles.length).toBeGreaterThan(question.length);
          const letters = [...question.tiles].toSorted().join("");
          for (const letter of item.word) expect(letters).toContain(letter);
        } else {
          expect(question.options.filter((option) => option === question.answer)).toHaveLength(1);
          expect(new Set(question.options).size).toBe(question.options.length);
        }
      }
    },
  );

  it("never lets a word with a homophone be asked by ear", () => {
    const heard = ITEMS.filter((item) => supports(item, "listen"));
    expect(heard.length).toBeGreaterThan(200);
    expect(heard.some((item) => item.context)).toBe(false);
  });

  it("asks for a part of speech next to one word of each other kind", () => {
    const verb = itemById("pos:czyta") as Item;
    for (let seed = 0; seed < 30; seed++) {
      const question = questionFor(verb, "choose", { pool: ITEMS, rng: seededRng(seed) });
      if (question.kind !== "choose") throw new Error("choose");
      const kinds = question.options.map((word) => itemById(`pos:${word}`)?.answer);
      expect(new Set(kinds).size).toBe(3);
    }
  });

  it("puts a word in every basket of every board", () => {
    for (const topic of TOPICS) {
      const pool = ITEMS.filter((item) => item.topic === topic.id);
      for (let seed = 0; seed < 20; seed++) {
        const question = nextQuestion(context(seed, { pool }), "sort", new Set());
        if (question?.kind !== "sort") throw new Error("sort");
        expect(question.items).toHaveLength(5);
        expect(new Set(question.items).size).toBe(5);
        expect(new Set(question.items.map((item) => item.group)).size).toBe(
          topicById(topic.id).groups.length,
        );
      }
    }
  });

  it("offers listening only for recorded words, and sorting only with two baskets", () => {
    expect(availableKinds(ITEMS)).toEqual([...KINDS]);
    const silent = ITEMS.map((item) => ({ ...item, word: `${item.word}x` }));
    expect(availableKinds(silent)).not.toContain("listen");
    const early = ITEMS.filter((item) => item.topic === "ae" && item.grade === 2);
    expect(availableKinds(early)).not.toContain("sort");
  });
});

describe("rounds", () => {
  it("asks no word twice and mixes the kinds", () => {
    for (let seed = 0; seed < 50; seed++) {
      const round = createRound(context(seed), KINDS);
      expect(round).toHaveLength(10);
      expect(new Set(ids(round)).size).toBe(ids(round).length);
      expect(round.filter((q) => q.kind === "sort").length).toBeLessThanOrEqual(2);
      expect(new Set(round.map((q) => q.kind)).size).toBe(4);
    }
  });

  it("keeps to the kind that was chosen", () => {
    for (const kind of KINDS) {
      const round = createRound(context(3), [kind]);
      expect(round.every((question) => question.kind === kind)).toBe(true);
    }
  });

  it("brings a missed word back a few questions later, even at the very end", () => {
    const ctx = context(7);
    const round = createRound(ctx, ["gap"]);
    for (const index of [0, 5, 9]) {
      const missed = itemsOf(round[index] as Question);
      const next = scheduleRetries(round, index, missed, new Map(), ctx, 99);
      const again = next.findIndex((q, i) => i > index && itemsOf(q).includes(missed[0] as Item));
      expect(again - index).toBe(RETRY_AFTER);
      expect(next[again]?.kind).toBe("choose");
    }
  });

  it("gives up on a word after two retries, so a round always ends", () => {
    const ctx = context(7);
    const round = createRound(ctx, ["choose"]);
    const missed = itemsOf(round[0] as Question);
    const retries = new Map([[(missed[0] as Item).id, 2]]);
    expect(scheduleRetries(round, 0, missed, retries, ctx, 99)).toEqual(round);
  });

  it("stops growing when every answer is wrong", () => {
    for (const kinds of [["choose"], ["sort"], ["gap", "choose", "sort"]] as const) {
      const ctx = context(5);
      const max = roundLength(kinds) + MAX_EXTRA;
      const retries = new Map<string, number>();
      let round = createRound(ctx, kinds);
      for (let i = 0; i < round.length; i++) {
        const missed = itemsOf(round[i] as Question);
        round = scheduleRetries(round, i, missed, retries, ctx, max);
        for (const item of missed) retries.set(item.id, (retries.get(item.id) ?? 0) + 1);
        expect(round.length).toBeLessThanOrEqual(max);
      }
    }
  });

  it("asks weak words more often than known ones", () => {
    const pool = ITEMS.filter((item) => item.topic === "chh").slice(0, 20);
    const [weak, known] = pool as [Item, Item];
    let good = updateStat(undefined, known.id, true, NOW);
    for (let i = 0; i < 8; i++) good = updateStat(good, known.id, true, NOW);
    const stats = new Map([
      [weak.id, updateStat(undefined, weak.id, false, NOW)],
      [known.id, good],
    ]);
    const count = { weak: 0, known: 0 };
    const ctx = context(11, { pool, stats, grade: 2 });
    for (let i = 0; i < 2000; i++) {
      const question = nextQuestion(ctx, "choose", new Set());
      if (question?.kind !== "choose") continue;
      if (question.item === weak) count.weak += 1;
      if (question.item === known) count.known += 1;
    }
    expect(count.weak).toBeGreaterThan(count.known * 10);
  });
});

describe("mastery", () => {
  it("fades by half in three weeks", () => {
    const stat = updateStat(undefined, "ou:król", true, NOW);
    expect(strengthNow(stat, NOW + 21 * DAY)).toBeCloseTo(stat.strength / 2);
  });

  it("weighs a missed word above a new one, and never drops a known one", () => {
    const missed = updateStat(undefined, "x", false, NOW);
    let known = missed;
    for (let i = 0; i < 40; i++) known = updateStat(known, "x", true, NOW);
    expect(selectionWeight(missed, NOW)).toBeGreaterThan(selectionWeight(undefined, NOW));
    expect(selectionWeight(known, NOW)).toBeGreaterThan(0);
    expect(selectionWeight(known, NOW)).toBeLessThan(0.1);
  });
});

describe("score", () => {
  it("multiplies from three, six and ten in a row, and never takes points away", () => {
    expect([2, 3, 6, 10].map(comboMultiplier)).toEqual([1, 2, 3, 4]);
    let state = INITIAL_SCORE;
    for (let i = 0; i < 3; i++) state = applyAnswer(state, true, "gap").state;
    expect(state.points).toBe(40);
    const missed = applyAnswer(state, false, "gap");
    expect(missed.state).toMatchObject({ points: 40, combo: 0, bestCombo: 3, wrong: 1 });
  });

  it("turns points into levels that take a little longer each time", () => {
    expect(levelFor(0)).toEqual({ level: 1, into: 0, need: 150 });
    expect(levelFor(149).level).toBe(1);
    expect(levelFor(150)).toEqual({ level: 2, into: 0, need: 200 });
    expect(levelFor(350).level).toBe(3);
  });
});

describe("day streak", () => {
  it("counts days in a row and waits for today", () => {
    expect(dayStreak(days(), NOW)).toBe(0);
    expect(dayStreak(days(0, 1, 2), NOW)).toBe(3);
    expect(dayStreak(days(1, 2), NOW)).toBe(2);
    expect(dayStreak(days(2, 3), NOW)).toBe(0);
  });

  it("needs ten right answers", () => {
    expect(dayStreak(new Map([[dayKey(NOW), 9]]), NOW)).toBe(0);
  });

  it("survives the clock change in autumn", () => {
    const monday = new Date(2026, 9, 26, 0, 30).getTime();
    const map = new Map(["2026-10-26", "2026-10-25", "2026-10-24"].map((key) => [key, 12]));
    expect(dayStreak(map, monday)).toBe(3);
  });
});
