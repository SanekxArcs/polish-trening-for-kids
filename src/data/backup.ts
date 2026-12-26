import { TOPIC_IDS } from "@/content";
import type { WordStat } from "@/engine";
import { db, type Counter, type DayTotal } from "./db.ts";
import { cleanSettings, getSettings, saveSettings, type Settings } from "./settings.ts";

/**
 * All progress on this device, in one file. There is no server with a second
 * copy, so this is the only protection against a lost or wiped tablet.
 *
 * The parent PIN is left out: the file ends up in a chat or a downloads folder.
 */
const KIND = "slowko.backup";
const VERSION = 1;

export interface Backup {
  kind: typeof KIND;
  v: typeof VERSION;
  createdAt: number;
  words: WordStat[];
  days: DayTotal[];
  counters: Counter[];
  settings: Settings;
}

export async function createBackup(now = Date.now()): Promise<Backup> {
  const [words, days, counters] = await Promise.all([
    db.words.toArray(),
    db.days.toArray(),
    db.counters.toArray(),
  ]);
  return { kind: KIND, v: VERSION, createdAt: now, words, days, counters, settings: getSettings() };
}

type Row = Record<string, unknown>;
const isRow = (value: unknown): value is Row => typeof value === "object" && value !== null;
const isCount = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value >= 0;
const isTally = (row: Row, total: string) =>
  isCount(row[total]) && isCount(row["correct"]) && row["correct"] <= (row[total] as number);

const isWord = (row: unknown) =>
  isRow(row) &&
  typeof row["id"] === "string" &&
  isTally(row, "attempts") &&
  isCount(row["strength"]) &&
  row["strength"] <= 1 &&
  isCount(row["lastSeenAt"]);

const isDay = (row: unknown) =>
  isRow(row) &&
  typeof row["date"] === "string" &&
  /^\d{4}-\d{2}-\d{2}$/.test(row["date"]) &&
  (TOPIC_IDS as readonly unknown[]).includes(row["topic"]) &&
  row["id"] === `${row["date"]}|${String(row["topic"])}` &&
  isTally(row, "answers");

const isCounter = (row: unknown) =>
  isRow(row) && (row["key"] === "points" || row["key"] === "bestCombo") && isCount(row["value"]);

/** Null for anything that is not a whole backup this version can read. */
export function readBackup(text: string): Backup | null {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRow(raw) || raw["kind"] !== KIND || raw["v"] !== VERSION) return null;
  if (!isCount(raw["createdAt"])) return null;
  const { words, days, counters } = raw;
  if (!Array.isArray(words) || !words.every(isWord)) return null;
  if (!Array.isArray(days) || !days.every(isDay)) return null;
  if (!Array.isArray(counters) || !counters.every(isCounter)) return null;
  return { ...(raw as unknown as Backup), settings: cleanSettings(raw["settings"]) };
}

/** Replaces what is here. One transaction, so a failure leaves the old progress whole. */
export async function restoreBackup(backup: Backup): Promise<void> {
  await db.transaction("rw", db.words, db.days, db.counters, async () => {
    await Promise.all([db.words.clear(), db.days.clear(), db.counters.clear()]);
    await db.words.bulkPut(backup.words);
    await db.days.bulkPut(backup.days);
    await db.counters.bulkPut(backup.counters);
  });
  saveSettings(backup.settings);
}
