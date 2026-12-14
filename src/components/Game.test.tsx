import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { makeDeck } from "../test/fixtures";
import { createDeck } from "../utils/deck";
import { Game } from "./Game";

vi.mock("../utils/deck", () => ({
  createDeck: vi.fn(),
}));

const MATCH_DELAY_MS = 500;
const MISMATCH_DELAY_MS = 1000;

const setup = () => {
  const { container } = render(<Game />);
  const info = container.querySelector(".info") as HTMLElement;
  // Buttons are rendered in deck order, so index === fixture id.
  const cards = () => screen.getAllByRole("button", { name: /card/i });
  const newGameButton = () => screen.getByRole("button", { name: "New game" });
  return { info, cards, newGameButton };
};

const wait = (ms: number) => act(() => vi.advanceTimersByTime(ms));

describe("Game", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.mocked(createDeck).mockImplementation(makeDeck);
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.mocked(createDeck).mockReset();
  });

  it("starts with score 0 and no pairs found", () => {
    const { info, cards } = setup();

    expect(info).toHaveTextContent(/Score:\s*0\b/);
    expect(info).toHaveTextContent("Pairs: 0/8");
    expect(cards()).toHaveLength(16);
    for (const card of cards()) {
      expect(card).toHaveAccessibleName("Face-down card");
    }
  });

  it("shows the color of a flipped card", () => {
    const { cards } = setup();

    fireEvent.click(cards()[0]);

    expect(cards()[0]).toHaveAccessibleName("red card");
    expect(cards()[0]).toHaveClass("selected");
  });

  it("scores a point for a matching pair", () => {
    const { info, cards } = setup();

    fireEvent.click(cards()[0]);
    fireEvent.click(cards()[1]);
    wait(MATCH_DELAY_MS);

    expect(info).toHaveTextContent(/Score:\s*1\b/);
    expect(info).toHaveTextContent("Pairs: 1/8");
    expect(cards()[0]).toHaveAccessibleName("Matched card");
    expect(cards()[0]).toBeDisabled();
    expect(cards()[1]).toBeDisabled();
    expect(cards()[2]).toBeEnabled();
  });

  it("loses a point and flips back on a mismatch", () => {
    const { info, cards } = setup();

    fireEvent.click(cards()[1]);
    fireEvent.click(cards()[2]);
    expect(cards()[2]).toHaveAccessibleName("green card");

    wait(MISMATCH_DELAY_MS - 1);
    expect(cards()[1]).toHaveAccessibleName("red card");

    wait(1);
    expect(info).toHaveTextContent(/Score:\s*-1\b/);
    expect(info).toHaveTextContent("Pairs: 0/8");
    expect(cards()[1]).toHaveAccessibleName("Face-down card");
    expect(cards()[2]).toHaveAccessibleName("Face-down card");
  });

  it("locks the board while a pair is being resolved", () => {
    const { cards, newGameButton } = setup();

    fireEvent.click(cards()[1]);
    fireEvent.click(cards()[2]);

    for (const card of cards()) {
      expect(card).toBeDisabled();
    }
    expect(newGameButton()).toBeDisabled();

    fireEvent.click(cards()[5]);
    expect(cards()[5]).toHaveAccessibleName("Face-down card");

    wait(MISMATCH_DELAY_MS);
    expect(cards()[5]).toBeEnabled();
    expect(newGameButton()).toBeEnabled();
  });

  it("does not count clicking the same card twice as a pair", () => {
    const { info, cards } = setup();

    fireEvent.click(cards()[0]);
    fireEvent.click(cards()[0]);
    wait(MISMATCH_DELAY_MS);

    expect(info).toHaveTextContent(/Score:\s*0\b/);
    expect(cards()[0]).toHaveAccessibleName("red card");
    expect(cards()[1]).toBeEnabled();
  });

  it("starts over when clicking New game", () => {
    const { info, cards, newGameButton } = setup();

    fireEvent.click(cards()[0]);
    fireEvent.click(cards()[1]);
    wait(MATCH_DELAY_MS);
    expect(info).toHaveTextContent(/Score:\s*1\b/);

    fireEvent.click(newGameButton());

    expect(createDeck).toHaveBeenCalledTimes(2);
    expect(info).toHaveTextContent(/Score:\s*0\b/);
    expect(info).toHaveTextContent("Pairs: 0/8");
    for (const card of cards()) {
      expect(card).toHaveAccessibleName("Face-down card");
    }
  });

  it("shows a game over message when all pairs are found", () => {
    const { cards } = setup();

    // One miss first, then all 8 pairs: final score 8 - 1 = 7.
    fireEvent.click(cards()[1]);
    fireEvent.click(cards()[2]);
    wait(MISMATCH_DELAY_MS);

    for (let i = 0; i < 16; i += 2) {
      expect(screen.queryByText(/Well done!/)).not.toBeInTheDocument();
      fireEvent.click(cards()[i]);
      fireEvent.click(cards()[i + 1]);
      wait(MATCH_DELAY_MS);
    }

    expect(screen.getByText(/Well done!/).parentElement).toHaveTextContent(
      "Well done! You found all pairs. Final score: 7",
    );
    expect(screen.getByText("Pairs:").parentElement).toHaveTextContent(
      "Pairs: 8/8",
    );
  });
});
