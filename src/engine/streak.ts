/** Right answers that make a day count. One round is about enough. */
export const DAILY_GOAL = 10;

const two = (value: number) => String(value).padStart(2, "0");

/** Local calendar day, not UTC: an evening in Poland is still the same day. */
export function dayKey(time: number): string {
  const date = new Date(time);
  return `${date.getFullYear()}-${two(date.getMonth() + 1)}-${two(date.getDate())}`;
}

function dayBefore(key: string): string {
  const [year, month, day] = key.split("-").map(Number) as [number, number, number];
  // Noon, so a clock change can never land on the wrong day.
  return dayKey(new Date(year, month - 1, day - 1, 12).getTime());
}

/**
 * Days in a row with the goal reached. Today not done yet does not break the
 * streak: it is only broken once a whole day has passed without practice.
 */
export function dayStreak(correctByDay: ReadonlyMap<string, number>, now: number): number {
  const done = (key: string) => (correctByDay.get(key) ?? 0) >= DAILY_GOAL;
  let key = dayKey(now);
  if (!done(key)) key = dayBefore(key);
  let days = 0;
  while (done(key)) {
    days += 1;
    key = dayBefore(key);
  }
  return days;
}
