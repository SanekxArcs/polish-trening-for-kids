import { beforeEach, describe, expect, it } from "vitest";
import { itemById, type Item } from "@/content";
import { dayKey } from "@/engine";
import { createBackup, readBackup, restoreBackup } from "./backup.ts";
import { db } from "./db.ts";
import { loadOverview, recordAnswer } from "./progress.ts";
import { cleanSettings } from "./settings.ts";

const NOW = new Date(2026, 8, 7, 17).getTime();
const item = itemById("ou:król") as Item;
const right = { item, isCorrect: true, delta: 10, combo: 1 };

beforeEach(async () => {
  await Promise.all([db.words.clear(), db.days.clear(), db.counters.clear()]);
});

describe("progress", () => {
  it("adds up answers that arrive at the same moment", async () => {
    await Promise.all([
      recordAnswer(right, NOW),
      recordAnswer({ ...right, delta: 20, combo: 2 }, NOW),
      recordAnswer({ ...right, isCorrect: false, delta: 0, combo: 0 }, NOW),
    ]);
    const overview = await loadOverview();
    expect(overview.points).toBe(30);
    expect(overview.bestCombo).toBe(2);
    expect(overview.correctByDay.get(dayKey(NOW))).toBe(2);
    expect(overview.stats.get(item.id)).toMatchObject({ attempts: 3, correct: 2 });
  });
});

describe("backup", () => {
  it("brings everything back on another device", async () => {
    await recordAnswer(right, NOW);
    const before = await loadOverview();
    const text = JSON.stringify(await createBackup(NOW));
    await db.words.clear();
    await recordAnswer({ ...right, delta: 99 }, NOW);

    const backup = readBackup(text);
    expect(backup).not.toBeNull();
    if (backup) await restoreBackup(backup);
    expect(await loadOverview()).toEqual(before);
  });

  it("refuses anything that is not a whole backup", async () => {
    await recordAnswer(right, NOW);
    const good = await createBackup(NOW);
    const bad = [
      "",
      "not json",
      "null",
      "{}",
      JSON.stringify({ ...good, kind: "chytayko.backup" }),
      JSON.stringify({ ...good, v: 2 }),
      JSON.stringify({ ...good, words: [{ id: "ou:król" }] }),
      JSON.stringify({ ...good, days: [{ ...good.days[0], correct: 5 }] }),
      JSON.stringify({ ...good, counters: [{ key: "points", value: "9" }] }),
    ];
    for (const text of bad) expect(readBackup(text), text).toBeNull();
  });
});

describe("settings", () => {
  it("keeps what it knows and drops the rest", () => {
    expect(cleanSettings({ grade: 4, topics: ["ou", "xx"], ukHints: true })).toMatchObject({
      grade: 4,
      topics: ["ou"],
      ukHints: true,
      sound: true,
    });
    expect(cleanSettings({ grade: 9, topics: [] })).toMatchObject({ grade: 3 });
    expect(cleanSettings({ topics: [] }).topics).toHaveLength(7);
  });
});
