import { useState } from "react";
import type { ChooseQuestion } from "@/engine";
import type { AnswerProps } from "./GapView.tsx";
import { Options } from "./Options.tsx";
import { Prompt } from "./Prompt.tsx";
import { Blank, Sentence } from "./Sentence.tsx";

export function ChooseView({ question, onAnswer }: AnswerProps<ChooseQuestion>) {
  const { item, options, answer } = question;
  const [picked, setPicked] = useState<string | null>(null);
  const state = picked === null ? null : picked === answer ? "right" : "wrong";

  return (
    <div>
      {item.topic === "pos" ? (
        <p className="text-center text-2xl font-extrabold sm:text-3xl">
          Który wyraz to <span className="text-primary">{item.answer}</span>?
        </p>
      ) : (
        <Prompt>
          {item.sentence ? "Co pasuje do zdania?" : "Który wyraz jest napisany dobrze?"}
        </Prompt>
      )}
      {item.topic !== "pos" && item.sentence && (
        <Sentence text={item.sentence}>
          <Blank value={picked ?? "…"} state={state} />
        </Sentence>
      )}
      <Options
        options={options}
        answer={answer}
        picked={picked}
        onPick={(option) => {
          setPicked(option);
          onAnswer(option === answer);
        }}
      />
    </div>
  );
}
