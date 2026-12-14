import type { CardColor, CardModel } from "../types/card";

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
