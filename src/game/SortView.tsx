import { useState } from "react";
import type { Item } from "@/content";
import type { SortQuestion } from "@/engine";
import { cn } from "@/lib/utils";
import { Prompt } from "./Prompt.tsx";

/** The word without giving the answer away. */
function puzzle(item: Item): string {
  if (item.topic === "nie") return `nie + ${item.word.replace(/^nie ?/, "")}`;
  if (item.topic === "caps") return item.word.toLocaleUpperCase("pl");
  if (item.gap) return `${item.gap.before}_${item.gap.after}`;
  return item.word;
}

export function SortView({
  question,
  locked,
  onAnswer,
}: {
  question: SortQuestion;
  locked: boolean;
  onAnswer: (item: Item, isCorrect: boolean, last: boolean) => void;
}) {
  const { items, groups } = question;
  /** Word id to whether it was put in the right basket. All end up in it. */
  const [placed, setPlaced] = useState<ReadonlyMap<string, boolean>>(new Map());
  const [chosen, setChosen] = useState<string | null>(null);

  const waiting = items.filter((item) => !placed.has(item.id));
  const current = waiting.find((item) => item.id === chosen) ?? waiting[0];

  const put = (group: string) => {
    if (!current || locked) return;
    const isCorrect = current.group === group;
    setPlaced(new Map(placed).set(current.id, isCorrect));
    setChosen(null);
    onAnswer(current, isCorrect, waiting.length === 1);
  };

  return (
    <div>
      <Prompt>Dotknij wyrazu, a potem koszyka</Prompt>
      <ul className="flex min-h-32 flex-wrap content-center justify-center gap-3">
        {waiting.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              aria-pressed={item === current}
              disabled={locked}
              onClick={() => setChosen(item.id)}
              className={cn(
                "min-h-14 rounded-2xl border-2 bg-card px-5 text-xl font-extrabold transition-transform",
                item === current ? "scale-105 border-primary text-primary" : "border-border",
              )}
            >
              {puzzle(item)}
            </button>
          </li>
        ))}
      </ul>

      <ul className={cn("mt-6 grid gap-3", groups.length === 3 ? "sm:grid-cols-3" : "grid-cols-2")}>
        {groups.map((group) => (
          <li key={group.id}>
            <button
              type="button"
              disabled={locked || !current}
              onClick={() => put(group.id)}
              className={cn(
                "flex h-full w-full flex-col items-center gap-2 rounded-3xl border-2 border-dashed border-primary/50 bg-secondary/60 p-3 transition-transform active:scale-[0.98]",
                groups.length === 3 ? "min-h-24 sm:min-h-44" : "min-h-44",
              )}
            >
              <span className="text-xl leading-tight font-black sm:text-2xl">{group.label}</span>
              <span className="flex flex-wrap justify-center gap-1.5">
                {items
                  .filter((item) => item.group === group.id && placed.has(item.id))
                  .map((item) => (
                    <span
                      key={item.id}
                      className={cn(
                        "animate-pop rounded-xl px-2.5 py-1 font-bold",
                        placed.get(item.id)
                          ? "bg-correct text-correct-foreground"
                          : "bg-wrong text-wrong-foreground",
                      )}
                    >
                      {item.word}
                    </span>
                  ))}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
