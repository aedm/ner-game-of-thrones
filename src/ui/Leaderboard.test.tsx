import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Leaderboard } from "./Leaderboard";
import type { LeaderboardEntry } from "../lib/types";

function makeEntry(overrides: Partial<LeaderboardEntry>): LeaderboardEntry {
  return {
    uid: "u1",
    displayName: "Tyrion",
    photoURL: null,
    score: 0,
    totalBets: 0,
    rank: 1,
    ...overrides,
  };
}

describe("Leaderboard", () => {
  it("shows a loading indicator while loading", () => {
    render(<Leaderboard entries={[]} currentUid={null} loading={true} />);
    expect(screen.getByText(/Betöltés/)).toBeInTheDocument();
  });

  it("shows an empty-state when no entries", () => {
    render(<Leaderboard entries={[]} currentUid={null} loading={false} />);
    expect(screen.getByText(/senki nem szerzett pontot/)).toBeInTheDocument();
  });

  it("renders entries ordered as given", () => {
    const entries = [
      makeEntry({ uid: "a", displayName: "Arya", score: 5, rank: 1 }),
      makeEntry({ uid: "b", displayName: "Bran", score: 3, rank: 2 }),
    ];
    render(
      <Leaderboard entries={entries} currentUid={null} loading={false} />
    );
    expect(screen.getByTestId("leaderboard-row-a")).toBeInTheDocument();
    expect(screen.getByTestId("leaderboard-row-b")).toBeInTheDocument();
  });

  it("highlights the current user's row", () => {
    const entries = [
      makeEntry({ uid: "me", displayName: "Me", score: 1, rank: 1 }),
    ];
    render(
      <Leaderboard entries={entries} currentUid="me" loading={false} />
    );
    expect(screen.getByTestId("leaderboard-row-me")).toHaveClass("me");
  });

  it("shows 'Névtelen' when displayName is empty", () => {
    const entries = [makeEntry({ uid: "x", displayName: "" })];
    render(<Leaderboard entries={entries} currentUid={null} loading={false} />);
    expect(screen.getByText("Névtelen")).toBeInTheDocument();
  });
});
