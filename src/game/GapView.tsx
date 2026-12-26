import { useState } from "react";
import type { GapQuestion } from "@/engine";
import { Options } from "./Options.tsx";
import { Prompt } from "./Prompt.tsx";
import { Blank, Sentence } from "./Sentence.tsx";

export interface AnswerProps<Q> {
  question: Q;
  onAnswer: (isCorrect: boolean) => void;
}

export function GapView({ question, onAnswer }: AnswerProps<GapQuestion>) {
  const { item, options, answer } = question;
  const [picked, setPicked] = useState<string | null>(null);
  const state = picked === null ? null : picked === answer ? "right" : "wrong";

  const pick = (option: string) => {
    setPicked(option);
    onAnswer(option === answer);
  };

  if (item.topic === "pos" && item.sentence)
    return (
      <div>
        <Prompt>Jaka to część mowy?</Prompt>
        <Sentence text={item.sentence}>
          <mark className="rounded-lg bg-combo/20 px-1.5 py-0.5 text-foreground underline decoration-combo decoration-4 underline-offset-4">
            {item.word}
          </mark>
        </Sentence>
        <Options options={options} answer={answer} picked={picked} onPick={pick} />
      </div>
    );

  if (item.topic === "nie" && item.sentence)
    return (
      <div>
        <Prompt>Razem czy osobno?</Prompt>
        <Sentence text={item.sentence}>
          <span className="whitespace-nowrap text-primary">
            nie
            <Blank value={picked === null ? "?" : picked === "razem" ? "" : "_"} state={state} />
            {item.word.replace(/^nie ?/, "")}
          </span>
        </Sentence>
        <Options options={options} answer={answer} picked={picked} onPick={pick} />
      </div>
    );

  if (!item.gap) return null;
  const word = (
    <span className="whitespace-nowrap">
      {item.gap.before}
      <Blank value={picked} state={state} />
      {item.gap.after}
    </span>
  );
  return (
    <div>
      <Prompt>Uzupełnij lukę</Prompt>
      {item.sentence ? (
        <Sentence text={item.sentence}>{word}</Sentence>
      ) : (
        <p className="text-center text-4xl font-extrabold sm:text-6xl">{word}</p>
      )}
      <Options options={options} answer={answer} picked={picked} onPick={pick} big />
    </div>
  );
}
