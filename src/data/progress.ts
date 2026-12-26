import type { Item } from "@/content";
import { dayKey, updateStat, type WordStat } from "@/engine";
import { db } from "./db.ts";

export interface Answer {
  item: Item;
  isCorrect: boolean;
  /** Points this answer earned, and the combo it reached. */
  delta: number;
  combo: number;
}

/**
 * Saves one answer, all of it or none: the word, the day and the points cannot
 * drift apart. Saved at once, because on a tablet with a time limit the app may
 * be closed in the middle of a round.
 */
export async function recordAnswer(answer: Answer, now = Date.now()): Promise<void> {
  const { item, isCorrect, delta, combo } = answer;
  await db.transaction("rw", db.words, db.days, db.counters, async () => {
    await db.words.put(updateStat(await db.words.get(item.id), item.id, isCorrect, now));

    const date = dayKey(now);
    const id = `${date}|${item.topic}`;
    const day = await db.days.get(id);
    await db.days.put({
      id,
      date,
      topic: item.topic,
      answers: (day?.answers ?? 0) + 1,
      correct: (day?.correct ?? 0) + (isCorrect ? 1 : 0),
    });

    const points = (await db.counters.get("points"))?.value ?? 0;
    await db.counters.put({ key: "points", value: points + delta });
    const best = (await db.counters.get("bestCombo"))?.value ?? 0;
    if (combo > best) await db.counters.put({ key: "bestCombo", value: combo });
  });
}

export async function loadStats(): Promise<Map<string, WordStat>> {
  return new Map((await db.words.toArray()).map((stat) => [stat.id, stat]));
}

export interface Overview {
  points: number;
  bestCombo: number;
  stats: Map<string, WordStat>;
  correctByDay: Map<string, number>;
}

export async function loadOverview(): Promise<Overview> {
  const [stats, days, counters] = await Promise.all([
    loadStats(),
    db.days.toArray(),
    db.counters.toArray(),
  ]);
  const correctByDay = new Map<string, number>();
  for (const day of days)
    correctByDay.set(day.date, (correctByDay.get(day.date) ?? 0) + day.correct);
  const counter = (key: string) => counters.find((entry) => entry.key === key)?.value ?? 0;
  return { points: counter("points"), bestCombo: counter("bestCombo"), stats, correctByDay };
}
