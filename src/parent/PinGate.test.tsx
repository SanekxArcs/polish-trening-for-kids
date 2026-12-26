// @vitest-environment jsdom
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it } from "vitest";

import { parentText } from "@/i18n/texts";
import { forgetSettings, saveSettings } from "@/data/settings";
import { hasPin, lock, setPin } from "./pin.ts";
import { PinGate } from "./PinGate.tsx";

const t = parentText("pl");

function show() {
  render(
    <MemoryRouter>
      <PinGate>
        <p>for parents</p>
      </PinGate>
    </MemoryRouter>,
  );
}

async function answerSum(offset = 0) {
  const [, a, b] = /(\d+) × (\d+)/.exec(document.body.textContent ?? "") ?? [];
  await userEvent.type(screen.getByRole("textbox"), String(Number(a) * Number(b) + offset));
  await userEvent.click(screen.getByRole("button", { name: t("continueOn") }));
}

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
  forgetSettings();
  saveSettings({ parentLang: "pl" });
});

describe("PinGate", () => {
  /** Whoever tapped the gear first used to get to choose the PIN. */
  it("does not let a child be the first to choose a PIN", async () => {
    show();
    expect(screen.queryByText("for parents")).toBeNull();
    expect(screen.queryByLabelText(t("pinCreate"))).toBeNull();

    await answerSum(1);
    expect(screen.getByRole("alert")).toHaveTextContent(t("adultWrong"));
    expect(screen.queryByLabelText(t("pinCreate"))).toBeNull();
  });

  it("asks a grown-up to set a PIN, and offers no way round it", async () => {
    show();
    await answerSum();
    expect(screen.queryByText("for parents")).toBeNull();
    await userEvent.type(screen.getByLabelText(t("pinCreate")), "4321{Enter}");
    expect(await screen.findByText("for parents")).toBeInTheDocument();
    expect(hasPin()).toBe(true);
  });

  it("opens for the right PIN only", async () => {
    await setPin("1234");
    lock();
    show();
    await userEvent.type(screen.getByLabelText(t("pinPrompt")), "9999{Enter}");
    expect(await screen.findByRole("alert")).toHaveTextContent(t("pinWrong"));
    await userEvent.type(screen.getByLabelText(t("pinPrompt")), "1234{Enter}");
    expect(await screen.findByText("for parents")).toBeInTheDocument();
  });

  it("lets a grown-up replace a forgotten PIN", async () => {
    await setPin("1234");
    lock();
    show();
    await userEvent.click(screen.getByRole("button", { name: t("pinForgot") }));
    await answerSum();
    await userEvent.type(screen.getByLabelText(t("pinCreate")), "5678{Enter}");
    expect(await screen.findByText("for parents")).toBeInTheDocument();
    expect(hasPin()).toBe(true);
  });
});
