import type { ReactNode } from "react";

/** A sentence with something in the place of its `{}`. */
export function Sentence({ text, children }: { text: string; children: ReactNode }) {
  const [before = "", after = ""] = text.split("{}");
  // Quotes and full stops stay on the line of the word they touch.
  const open = /\S*$/.exec(before)?.[0] ?? "";
  const close = /^\S*/.exec(after)?.[0] ?? "";
  return (
    <p className="text-center text-2xl leading-relaxed font-bold sm:text-3xl sm:leading-relaxed">
      {before.slice(0, before.length - open.length)}
      <span className="whitespace-nowrap">
        {open}
        {children}
        {close}
      </span>
      {after.slice(close.length)}
    </p>
  );
}

/** The empty place, or what the child put there. */
export function Blank({ value, state }: { value: string | null; state: "right" | "wrong" | null }) {
  const colour =
    state === "right"
      ? "border-correct bg-correct/15 text-correct"
      : state === "wrong"
        ? "border-wrong bg-wrong/10 text-wrong"
        : "border-primary/50 bg-card";
  return (
    <span
      className={`mx-1 inline-grid min-w-[1.6em] place-items-center rounded-xl border-2 border-dashed px-2 align-baseline whitespace-normal leading-snug ${colour}`}
    >
      {value ?? <span aria-label="luka">&nbsp;</span>}
    </span>
  );
}
