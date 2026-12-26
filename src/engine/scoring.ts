import type { Kind } from "./questions.ts";

export interface ScoreState {
  points: number;
  /** Right answers in a row. */
  combo: number;
  bestCombo: number;
  correct: number;
  wrong: number;
}

export const INITIAL_SCORE: ScoreState = {
  points: 0,
  combo: 0,
  bestCombo: 0,
  correct: 0,
  wrong: 0,
};

/**
 * Spelling a whole word from what was heard is the hardest, so it pays most. A
 * sorting board is five answers in a row, so each of them pays half.
 */
export const BASE_POINTS: Record<Kind, number> = { gap: 10, choose: 10, sort: 5, listen: 20 };

/** Checked high to low. A round is ten questions, so the top tier is in reach. */
const COMBO_TIERS = [
  { from: 10, multiplier: 4 },
  { from: 6, multiplier: 3 },
  { from: 3, multiplier: 2 },
] as const;

export function comboMultiplier(combo: number): number {
  return COMBO_TIERS.find((tier) => combo >= tier.from)?.multiplier ?? 1;
}

export interface ScoreChange {
  state: ScoreState;
  delta: number;
  /** The multiplier just went up: the moment worth celebrating. */
  tierUp: boolean;
}

/** A mistake ends the combo and costs nothing else: points only ever go up. */
export function applyAnswer(state: ScoreState, isCorrect: boolean, kind: Kind): ScoreChange {
  if (!isCorrect)
    return { state: { ...state, combo: 0, wrong: state.wrong + 1 }, delta: 0, tierUp: false };

  const combo = state.combo + 1;
  const multiplier = comboMultiplier(combo);
  const delta = BASE_POINTS[kind] * multiplier;
  return {
    state: {
      points: state.points + delta,
      combo,
      bestCombo: Math.max(state.bestCombo, combo),
      correct: state.correct + 1,
      wrong: state.wrong,
    },
    delta,
    tierUp: multiplier > comboMultiplier(state.combo),
  };
}
