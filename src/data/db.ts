import Dexie, { type EntityTable } from "dexie";
import type { TopicId } from "@/content";
import type { WordStat } from "@/engine";

/** Answers to one topic on one day. Small enough to keep for years. */
export interface DayTotal {
  /** `2026-09-01|ou` */
  id: string;
  date: string;
  topic: TopicId;
  answers: number;
  correct: number;
}

/** Single numbers that have no table of their own. */
export interface Counter {
  key: "points" | "bestCombo";
  value: number;
}

export const db = new Dexie("polish-master") as Dexie & {
  words: EntityTable<WordStat, "id">;
  days: EntityTable<DayTotal, "id">;
  counters: EntityTable<Counter, "key">;
};

db.version(1).stores({ words: "id", days: "id, date", counters: "key" });
