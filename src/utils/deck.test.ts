import { describe, expect, it } from "vitest";
import { createDeck, shuffle } from "./deck";

describe("createDeck", () => {
  it("creates 16 cards", () => {
    expect(createDeck()).toHaveLength(16);
  });

  it("has 6 red, 6 green and 4 blue cards", () => {
    const counts = createDeck().reduce<Record<string, number>>((acc, card) => {
      acc[card.color] = (acc[card.color] ?? 0) + 1;
      return acc;
    }, {});

    expect(counts).toEqual({ red: 6, green: 6, blue: 4 });
  });

  it("starts with every card face down and unmatched", () => {
    for (const card of createDeck()) {
      expect(card.isFaceUp).toBe(false);
      expect(card.isMatched).toBe(false);
    }
  });

  it("gives every card a unique id", () => {
    const ids = createDeck().map((card) => card.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

describe("shuffle", () => {
  it("does not mutate the input", () => {
    const input = [1, 2, 3, 4, 5];
    shuffle(input);
    expect(input).toEqual([1, 2, 3, 4, 5]);
  });

  it("returns the same elements", () => {
    const input = [5, 3, 1, 4, 2, 2];
    const result = shuffle(input);
    expect(result).toHaveLength(input.length);
    expect([...result].sort()).toEqual([...input].sort());
  });
});
