import { Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ruleById, type Item } from "@/content";
import { kid } from "@/i18n/texts";

export interface PanelFeedback {
  item: Item;
  isCorrect: boolean;
  delta: number;
}

/** What the child sees after an answer: praise, or the right word and its rule. */
export function FeedbackPanel({
  feedback,
  ukHints,
  onNext,
}: {
  feedback: PanelFeedback | null;
  ukHints: boolean;
  onNext: () => void;
}) {
  return (
    // The height is kept free, so the tiles do not jump when praise appears.
    <div aria-live="assertive" className="sticky bottom-0 min-h-20 pb-3">
      {feedback?.isCorrect && (
        <p className="mx-auto flex w-fit animate-pop items-center gap-2 rounded-full bg-correct px-6 py-3 text-xl font-extrabold text-correct-foreground">
          <Check className="size-6" strokeWidth={3} aria-hidden />
          {kid.right} +{feedback.delta}
        </p>
      )}
      {feedback && !feedback.isCorrect && (
        <Mistake item={feedback.item} ukHints={ukHints} onNext={onNext} />
      )}
    </div>
  );
}

function Mistake({ item, ukHints, onNext }: { item: Item; ukHints: boolean; onNext: () => void }) {
  const rule = ruleById(item.rule);
  const right = item.topic === "pos" ? `${item.word} to ${item.answer}` : item.answer;
  return (
    <div className="flex animate-rise flex-col gap-3 rounded-3xl border-2 border-combo/40 bg-card p-4 shadow-lg sm:flex-row sm:items-center sm:gap-5 sm:p-5">
      <div className="flex-1">
        <p className="text-xl font-extrabold">
          <span className="text-muted-foreground">{kid.wrongTitle}</span>{" "}
          <span className="text-correct">{right}</span>
        </p>
        <p className="font-bold">{item.note}</p>
        <p className="mt-1 text-sm sm:text-base">{rule.text}</p>
        {ukHints && (
          <p lang="uk" className="mt-1 text-sm text-muted-foreground">
            {rule.uk}
          </p>
        )}
      </div>
      <Button size="lg" className="text-lg" onClick={onNext} autoFocus>
        {kid.next}
      </Button>
    </div>
  );
}
