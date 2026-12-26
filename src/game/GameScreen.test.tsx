// @vitest-environment jsdom
import { act, fireEvent, render, screen } from "@testing-library/react";
import { domAnimation, LazyMotion } from "motion/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ITEMS, itemById, ruleById, type Item } from "@/content";
import { availableKinds, type Kind } from "@/engine";
import { kid } from "@/i18n/texts";
import { GameScreen } from "./GameScreen.tsx";

const answered = vi.fn();
const speak = vi.fn();

beforeEach(() => {
  vi.useFakeTimers();
  window.KidMode = { answer: answered, done: vi.fn() };
});

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
  delete window.KidMode;
});

function play(kinds: Kind[], pool: readonly Item[] = ITEMS, ukHints = false) {
  render(
    <MemoryRouter>
      <LazyMotion features={domAnimation}>
        <GameScreen
          setup={{ pool, grade: 4, kinds, stats: new Map() }}
          pointsBefore={0}
          speak={speak}
          sound={false}
          ukHints={ukHints}
          onAgain={() => {}}
        />
      </LazyMotion>
    </MemoryRouter>,
  );
}

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe("GameScreen", () => {
  const krol = [itemById("ou:król") as Item];

  it("tells the kid-mode app about every answer, once", () => {
    play(["gap"], krol);
    fireEvent.click(button("ó"));
    fireEvent.click(button("ó"));
    expect(answered.mock.calls).toEqual([[true]]);
    expect(screen.getByText(/Dobrze!/)).toBeInTheDocument();
  });

  it("goes on by itself after a right answer", () => {
    play(["gap"], krol);
    fireEvent.click(button("ó"));
    wait(1200);
    expect(button("ó")).toBeEnabled();
  });

  it("shows the right word and its rule after a mistake, and waits", () => {
    play(["gap"], krol, true);
    fireEvent.click(button("u"));
    expect(answered.mock.calls).toEqual([[false]]);
    const rule = ruleById("ou-pamiec");
    expect(screen.getByText("król")).toBeInTheDocument();
    expect(screen.getByText(rule.text)).toBeInTheDocument();
    expect(screen.getByText(rule.uk)).toBeInTheDocument();
    wait(60_000);
    expect(screen.getByText(rule.text)).toBeInTheDocument();
    fireEvent.click(button(kid.next));
    expect(screen.queryByText(rule.text)).toBeNull();
  });

  it("works in a normal browser, where there is no kid-mode app", () => {
    delete window.KidMode;
    play(["gap"], krol);
    fireEvent.click(button("ó"));
    expect(screen.getByText(/Dobrze!/)).toBeInTheDocument();
  });

  it("counts every word of a sorting board as an answer", () => {
    const pool = ITEMS.filter((item) => item.topic === "pos" && item.grade === 2);
    play(["sort"], pool);
    for (let i = 0; i < 5; i++) {
      const word = screen.getByRole("button", { pressed: true }).textContent;
      const item = itemById(`pos:${word}`) as Item;
      fireEvent.click(button(new RegExp(`^${item.group}`)));
    }
    expect(answered.mock.calls).toEqual([[true], [true], [true], [true], [true]]);
  });

  it("spells a heard word, and does not report a skipped one", () => {
    play(["listen"], krol);
    expect(speak).toHaveBeenCalledWith("król");
    fireEvent.click(button(kid.cannotHear));
    expect(answered).not.toHaveBeenCalled();
    for (const letter of ["k", "r", "ó", "l"]) fireEvent.click(button(letter));
    fireEvent.click(button(kid.check));
    expect(answered.mock.calls).toEqual([[true]]);
  });

  it("ends with a summary and the words to repeat", () => {
    play(["gap"], krol);
    fireEvent.click(button("u"));
    fireEvent.click(button(kid.next));
    for (let i = 0; i < 30 && !screen.queryByText(kid.toRepeat); i++) {
      const tile = screen.queryByRole("button", { name: "ó" });
      if (tile) fireEvent.click(tile);
      else fireEvent.click(button("król"));
      wait(1200);
    }
    expect(screen.getByText(kid.toRepeat)).toBeInTheDocument();
    expect(screen.getByText("król")).toBeInTheDocument();
  });

  it("offers every kind for the whole content", () => {
    expect(availableKinds(ITEMS, true)).toHaveLength(4);
  });
});
