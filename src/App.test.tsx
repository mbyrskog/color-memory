import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";

describe("App", () => {
  it("renders the title and a game board", () => {
    render(<App />);

    expect(
      screen.getByRole("heading", { name: "Color Memory" }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /card/i })).toHaveLength(16);
    expect(
      screen.getByRole("button", { name: "New game" }),
    ).toBeInTheDocument();
  });
});
