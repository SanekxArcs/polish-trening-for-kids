/** What the app knows about one word. Ported from the maths app's fact mastery. */
export interface WordStat {
  id: string;
  attempts: number;
  correct: number;
  /** 0..1 as measured at `lastSeenAt`; decays from there. See `strengthNow`. */
  strength: number;
  lastSeenAt: number;
}

/** Knowledge fades: a word drilled once in March must come back by September. */
export const HALF_LIFE_DAYS = 21;
const DAY_MS = 86_400_000;

const GAIN = 0.25;
const MISS_FACTOR = 0.4;

export function strengthNow(stat: WordStat, now: number): number {
  if (stat.attempts === 0) return 0;
  const days = Math.max(0, (now - stat.lastSeenAt) / DAY_MS);
  return stat.strength * 0.5 ** (days / HALF_LIFE_DAYS);
}

/**
 * Gains shrink as strength grows, so no word is ever "finished". A mistake
 * costs more than one right answer earns, because half of all right answers
 * between two tiles are luck.
 */
export function updateStat(
  stat: WordStat | undefined,
  id: string,
  isCorrect: boolean,
  now: number,
): WordStat {
  const base = stat ? strengthNow(stat, now) : 0;
  return {
    id,
    attempts: (stat?.attempts ?? 0) + 1,
    correct: (stat?.correct ?? 0) + (isCorrect ? 1 : 0),
    strength: isCorrect ? base + GAIN * (1 - base) : base * MISS_FACTOR,
    lastSeenAt: now,
  };
}

const UNSEEN_WEIGHT = 1;
/** Never zero: a known word still comes round now and then. */
const WEIGHT_FLOOR = 0.03;
/** A word already missed outranks one never asked. */
const MISSED_PRIORITY = 3;

export function selectionWeight(stat: WordStat | undefined, now: number): number {
  if (!stat || stat.attempts === 0) return UNSEEN_WEIGHT;
  const gap = 1 - strengthNow(stat, now);
  const missed = stat.correct < stat.attempts;
  return gap * gap * (missed ? MISSED_PRIORITY : UNSEEN_WEIGHT) + WEIGHT_FLOOR;
}
