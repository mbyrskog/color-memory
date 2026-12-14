import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { CardModel } from "../types/card";
import { Card } from "./Card";

const makeCard = (overrides: Partial<CardModel> = {}): CardModel => ({
  id: "abc",
  color: "red",
  isFaceUp: false,
  isMatched: false,
  ...overrides,
});

const renderCard = (
  card: CardModel,
  { disabled = false, isSelected = false, onClick = vi.fn() } = {},
) => {
  render(
    <Card
      card={card}
      disabled={disabled}
      isSelected={isSelected}
      onClick={onClick}
    />,
  );
  return screen.getByRole("button");
};

describe("Card", () => {
  it("hides the color when face down", () => {
    const button = renderCard(makeCard());
    expect(button).toHaveAccessibleName("Face-down card");
    expect(button.style.backgroundColor).toBe("");
  });

  it("shows the color when face up", () => {
    const button = renderCard(makeCard({ isFaceUp: true, color: "blue" }));
    expect(button).toHaveAccessibleName("blue card");
    expect(button.style.backgroundColor).toBe("blue");
  });

  it("is disabled and colorless when matched", () => {
    const button = renderCard(makeCard({ isFaceUp: true, isMatched: true }));
    expect(button).toHaveAccessibleName("Matched card");
    expect(button).toBeDisabled();
    expect(button).toHaveClass("matched");
    expect(button.style.backgroundColor).toBe("");
  });

  it("gets the selected class when selected", () => {
    const button = renderCard(makeCard(), { isSelected: true });
    expect(button).toHaveClass("card", "selected");
  });

  it("is disabled when the disabled prop is set", () => {
    const button = renderCard(makeCard(), { disabled: true });
    expect(button).toBeDisabled();
  });

  it("calls onClick with the card id", async () => {
    const onClick = vi.fn();
    const button = renderCard(makeCard({ id: "xyz" }), { onClick });

    await userEvent.click(button);

    expect(onClick).toHaveBeenCalledExactlyOnceWith("xyz");
  });
});
