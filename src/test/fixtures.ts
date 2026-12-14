import type { CardColor, CardModel } from "../types/card";

// Pairs sit next to each other: ids 0+1, 2+3, ... share a color.
// Ids 1 and 2 are always different colors (red vs green).
const COLORS: CardColor[] = [
  "red",
  "red",
  "green",
  "green",
  "blue",
  "blue",
  "red",
  "red",
  "green",
  "green",
  "blue",
  "blue",
  "red",
  "red",
  "green",
  "green",
];

export const makeDeck = (): CardModel[] =>
  COLORS.map((color, i) => ({
    id: String(i),
    color,
    isFaceUp: false,
    isMatched: false,
  }));
