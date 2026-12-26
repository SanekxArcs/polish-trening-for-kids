import { useCallback, useMemo, useReducer, useRef } from "react";
import type { Grade, Item } from "@/content";
import { recordAnswer } from "@/data/progress";
import {
  applyAnswer,
  createRound,
  defaultRng,
  INITIAL_SCORE,
  MAX_EXTRA,
  roundLength,
  scheduleRetries,
  updateStat,
  type Kind,
  type PickContext,
  type Question,
  type ScoreState,
  type WordStat,
} from "@/engine";

export interface RoundSetup {
  pool: readonly Item[];
  grade: Grade;
  kinds: readonly Kind[];
  stats: Map<string, WordStat>;
}

interface RoundState {
  questions: readonly Question[];
  index: number;
  score: ScoreState;
  /** Words missed at least once, in the order they were missed. */
  missed: readonly Item[];
  retries: ReadonlyMap<string, number>;
}

export interface Judged {
  isCorrect: boolean;
  delta: number;
  tierUp: boolean;
}

type Action =
  | { type: "answered"; score: ScoreState; missed: Item | null }
  | { type: "next"; questions: readonly Question[]; retried: readonly Item[] };

function reducer(state: RoundState, action: Action): RoundState {
  if (action.type === "answered") {
    const { missed } = action;
    return {
      ...state,
      score: action.score,
      missed: missed && !state.missed.includes(missed) ? [...state.missed, missed] : state.missed,
    };
  }
  const retries = new Map(state.retries);
  for (const item of action.retried) retries.set(item.id, (retries.get(item.id) ?? 0) + 1);
  return { ...state, questions: action.questions, index: state.index + 1, retries };
}

/**
 * One round. Every answer is told to the kid-mode app and saved the moment it
 * is given; the words missed in a question come back a few questions later.
 */
export function useRound(setup: RoundSetup) {
  const context = useCallback(
    (): PickContext => ({
      pool: setup.pool,
      grade: setup.grade,
      stats: setup.stats,
      now: Date.now(),
      rng: defaultRng,
    }),
    [setup],
  );

  const [state, dispatch] = useReducer(reducer, null, () => ({
    questions: createRound(context(), setup.kinds),
    index: 0,
    score: INITIAL_SCORE,
    missed: [],
    retries: new Map<string, number>(),
  }));

  // Several answers on one sorting board can land before React renders again.
  const live = useRef({ score: state.score, missedNow: [] as Item[] });

  const answer = useCallback(
    (item: Item, isCorrect: boolean, kind: Kind): Judged => {
      window.KidMode?.answer(isCorrect);
      const change = applyAnswer(live.current.score, isCorrect, kind);
      live.current.score = change.state;
      if (!isCorrect) live.current.missedNow.push(item);

      setup.stats.set(
        item.id,
        updateStat(setup.stats.get(item.id), item.id, isCorrect, Date.now()),
      );
      recordAnswer({ item, isCorrect, delta: change.delta, combo: change.state.combo }).catch(
        (error: unknown) => {
          // Storage refused: the child still gets to finish the round.
          console.error("[polish-master] answer not saved", error);
        },
      );
      dispatch({ type: "answered", score: change.state, missed: isCorrect ? null : item });
      return { isCorrect, delta: change.delta, tierUp: change.tierUp };
    },
    [setup],
  );

  const next = useCallback(() => {
    const retried = live.current.missedNow;
    live.current.missedNow = [];
    dispatch({
      type: "next",
      questions: scheduleRetries(
        state.questions,
        state.index,
        retried,
        state.retries,
        context(),
        roundLength(setup.kinds) + MAX_EXTRA,
      ),
      retried,
    });
  }, [context, setup.kinds, state.questions, state.index, state.retries]);

  return useMemo(
    () => ({ ...state, question: state.questions[state.index] ?? null, answer, next }),
    [state, answer, next],
  );
}

export type Round = ReturnType<typeof useRound>;
