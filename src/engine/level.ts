export interface LevelInfo {
  level: number;
  /** Points earned inside this level, and how many it takes to leave it. */
  into: number;
  need: number;
}

const FIRST = 150;
const STEP = 50;

/** Levels follow from the points alone, so they can never be lost or drift apart. */
export function levelFor(points: number): LevelInfo {
  let level = 1;
  let into = Math.max(0, Math.floor(points));
  let need = FIRST;
  while (into >= need) {
    into -= need;
    level += 1;
    need += STEP;
  }
  return { level, into, need };
}
