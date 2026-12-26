import { useCallback, useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import * as m from "motion/react-m";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import type { Item } from "@/content";
import { comboMultiplier } from "@/engine";
import { Bar } from "@/home/Bar";
import { kid } from "@/i18n/texts";
import { celebrateCombo } from "@/lib/celebrate";
import { playSound } from "@/lib/sound";
import { ChooseView } from "./ChooseView.tsx";
import { FeedbackPanel } from "./FeedbackPanel.tsx";
import { GapView } from "./GapView.tsx";
import { ListenView } from "./ListenView.tsx";
import { RoundSummary } from "./RoundSummary.tsx";
import { SortView } from "./SortView.tsx";
import { useRound, type Judged, type RoundSetup } from "./useRound.ts";

/** How long a right answer stays on the screen before the next question. */
const RIGHT_MS = 1100;

interface Feedback extends Judged {
  item: Item;
  /** The question is finished, not only one word of a sorting board. */
  last: boolean;
}

export interface GameScreenProps {
  setup: RoundSetup;
  pointsBefore: number;
  speak: ((word: string) => void) | null;
  sound: boolean;
  ukHints: boolean;
  onAgain: () => void;
}

export function GameScreen({
  setup,
  pointsBefore,
  speak,
  sound,
  ukHints,
  onAgain,
}: GameScreenProps) {
  const round = useRound(setup);
  const { question, score, answer, next } = round;
  const [feedback, setFeedback] = useState<Feedback | null>(null);
  const timer = useRef<number | undefined>(undefined);

  const goOn = useCallback(
    (last: boolean) => {
      window.clearTimeout(timer.current);
      setFeedback(null);
      if (last) next();
    },
    [next],
  );

  useEffect(() => {
    if (!feedback?.isCorrect) return;
    // A right answer needs no tap; a mistake waits until the child has read it.
    timer.current = window.setTimeout(() => goOn(feedback.last), RIGHT_MS);
    return () => window.clearTimeout(timer.current);
  }, [feedback, goOn]);

  const give = (item: Item, isCorrect: boolean, last = true) => {
    if (!question) return;
    const judged = answer(item, isCorrect, question.kind);
    setFeedback({ ...judged, item, last });
    playSound(judged.tierUp ? "comboUp" : isCorrect ? "correct" : "wrong", sound);
    if (judged.tierUp) celebrateCombo();
  };

  if (!question)
    return (
      <RoundSummary
        score={score}
        missed={round.missed}
        pointsBefore={pointsBefore}
        sound={sound}
        onAgain={onAgain}
      />
    );

  const locked = feedback !== null && (feedback.last || !feedback.isCorrect);
  const multiplier = comboMultiplier(score.combo);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-3xl flex-col px-4 pt-3 sm:px-6">
      <header className="flex items-center gap-3">
        <Button asChild variant="ghost" size="icon-sm" aria-label={kid.close}>
          <Link to="/">
            <X className="size-6" />
          </Link>
        </Button>
        <Bar
          value={round.index / round.questions.length}
          label={kid.score}
          className="h-4 flex-1 bg-secondary"
        />
        <p className="min-w-14 text-right text-xl font-black tabular-nums" aria-label={kid.points}>
          {score.points}
        </p>
      </header>

      <p className="mt-2 flex h-9 items-center justify-center" aria-live="polite">
        {score.combo >= 2 && (
          <m.span
            key={score.combo}
            initial={{ scale: 1.25 }}
            animate={{ scale: 1 }}
            transition={{ duration: 0.2 }}
            className="rounded-full bg-combo px-4 py-1 font-extrabold text-combo-foreground"
          >
            {kid.combo} {score.combo}
            {multiplier > 1 && ` · ×${multiplier}`}
          </m.span>
        )}
      </p>

      {/* Keyed, so every question starts fresh with nothing picked. */}
      <section key={round.index} className="flex flex-1 animate-rise flex-col justify-center py-4">
        {question.kind === "gap" && (
          <GapView question={question} onAnswer={(right) => give(question.item, right)} />
        )}
        {question.kind === "choose" && (
          <ChooseView question={question} onAnswer={(right) => give(question.item, right)} />
        )}
        {question.kind === "sort" && (
          <SortView question={question} locked={locked} onAnswer={give} />
        )}
        {question.kind === "listen" && (
          <ListenView
            question={question}
            speak={speak}
            onAnswer={(right) => give(question.item, right)}
            // Not an answer, so it is neither counted nor reported.
            onSkip={next}
          />
        )}
      </section>

      <FeedbackPanel
        feedback={feedback}
        ukHints={ukHints}
        onNext={() => feedback && goOn(feedback.last)}
      />
    </main>
  );
}
