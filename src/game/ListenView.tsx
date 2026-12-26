import { useEffect, useState } from "react";
import { Delete, Volume2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ListenQuestion } from "@/engine";
import { kid } from "@/i18n/texts";
import { cn } from "@/lib/utils";
import type { AnswerProps } from "./GapView.tsx";
import { Prompt } from "./Prompt.tsx";

export function ListenView({
  question,
  speak,
  onAnswer,
  onSkip,
}: AnswerProps<ListenQuestion> & {
  speak: ((word: string) => void) | null;
  onSkip: () => void;
}) {
  const { answer, tiles, length } = question;
  /** Positions of the used tiles, in order: a word may need the same letter twice. */
  const [used, setUsed] = useState<readonly number[]>([]);
  const [checked, setChecked] = useState(false);
  const built = used.map((index) => tiles[index]).join("");

  useEffect(() => {
    speak?.(answer);
  }, [speak, answer]);

  return (
    <div className="flex flex-col items-center">
      <Prompt>Posłuchaj i ułóż wyraz z liter</Prompt>
      <Button
        size="lg"
        className="h-20 rounded-full px-8 text-lg"
        disabled={!speak}
        onClick={() => speak?.(answer)}
      >
        <Volume2 className="size-8" />
        {kid.hear}
      </Button>

      <p
        aria-live="polite"
        aria-label={built || "luka"}
        className="mt-6 flex min-h-14 flex-wrap justify-center gap-1.5"
      >
        {Array.from({ length }, (_, slot) => {
          const tile = used[slot];
          return (
            <span
              key={slot}
              className={cn(
                "grid h-13 min-w-9 place-items-center border-b-4 px-1 text-3xl font-extrabold sm:min-w-11",
                !checked
                  ? "border-primary/50"
                  : built === answer
                    ? "border-correct text-correct"
                    : "border-wrong text-wrong",
              )}
            >
              {tile === undefined ? "" : tiles[tile]}
            </span>
          );
        })}
      </p>

      <ul className="mt-5 flex max-w-xl flex-wrap justify-center gap-2">
        {tiles.map((tile, index) => (
          <li key={index}>
            <button
              type="button"
              disabled={checked || used.includes(index) || used.length >= length}
              onClick={() => setUsed([...used, index])}
              className="h-14 min-w-14 rounded-2xl border-2 border-b-4 border-border bg-card px-3 text-2xl font-extrabold transition-transform active:scale-95 disabled:opacity-30"
            >
              {tile}
            </button>
          </li>
        ))}
      </ul>

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button
          variant="outline"
          size="lg"
          aria-label={kid.undo}
          disabled={checked || used.length === 0}
          onClick={() => setUsed(used.slice(0, -1))}
        >
          <Delete className="size-6" />
        </Button>
        <Button
          size="lg"
          disabled={checked || used.length < length}
          onClick={() => {
            setChecked(true);
            onAnswer(built === answer);
          }}
        >
          {kid.check}
        </Button>
      </div>
      <Button
        variant="ghost"
        className="mt-2 text-muted-foreground"
        disabled={checked}
        onClick={onSkip}
      >
        {kid.cannotHear}
      </Button>
    </div>
  );
}
