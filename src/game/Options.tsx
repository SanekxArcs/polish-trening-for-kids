import { cn } from "@/lib/utils";

/** Answer tiles. After a tap the right one turns green, and a wrong pick red. */
export function Options({
  options,
  answer,
  picked,
  onPick,
  big = false,
}: {
  options: readonly string[];
  answer: string;
  picked: string | null;
  onPick: (option: string) => void;
  /** Single letters, which look lost on a tile at the size of a word. */
  big?: boolean;
}) {
  const long = options.some((option) => option.length > 9);
  return (
    <ul
      className={cn(
        "mx-auto mt-8 grid w-full max-w-2xl gap-3 sm:gap-4",
        // Long words get a row each on a phone and share one on a tablet.
        long
          ? "grid-cols-1 sm:grid-cols-[repeat(auto-fit,minmax(12rem,1fr))]"
          : "auto-cols-fr grid-flow-col",
      )}
    >
      {options.map((option) => (
        <li key={option}>
          <button
            type="button"
            disabled={picked !== null}
            onClick={() => onPick(option)}
            className={cn(
              "min-h-20 w-full rounded-3xl border-2 border-b-4 border-border bg-card px-3 py-3 leading-tight font-extrabold transition-transform active:scale-[0.97]",
              big ? "text-4xl" : "text-xl sm:text-2xl",
              picked !== null &&
                option === answer &&
                "border-correct bg-correct text-correct-foreground",
              picked === option &&
                option !== answer &&
                "animate-shake border-wrong bg-wrong text-wrong-foreground",
              picked !== null && picked !== option && option !== answer && "opacity-50",
            )}
          >
            {option}
          </button>
        </li>
      ))}
    </ul>
  );
}
