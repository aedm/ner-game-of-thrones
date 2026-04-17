import { describe, expect, it } from "vitest";
import {
  buildLeaderboard,
  countBetSplit,
  POINTS_PER_CORRECT_BET,
  pointsForBet,
  validateEventInput,
} from "./scoring";
import type { Bet, UserProfile } from "./types";

function makeUser(overrides: Partial<UserProfile>): UserProfile {
  return {
    uid: overrides.uid ?? "u",
    displayName: overrides.displayName ?? "U",
    email: overrides.email ?? "u@example.com",
    photoURL: overrides.photoURL ?? null,
    score: overrides.score ?? 0,
    totalBets: overrides.totalBets ?? 0,
    createdAt: overrides.createdAt ?? 0,
  };
}

function makeBet(overrides: Partial<Bet>): Bet {
  return {
    eventId: overrides.eventId ?? "e1",
    userId: overrides.userId ?? "u1",
    choice: overrides.choice ?? "yes",
    createdAt: overrides.createdAt ?? 0,
    awardedPoints: overrides.awardedPoints ?? null,
  };
}

describe("pointsForBet", () => {
  it("awards points for a correct bet", () => {
    expect(pointsForBet("yes", "yes")).toBe(POINTS_PER_CORRECT_BET);
    expect(pointsForBet("no", "no")).toBe(POINTS_PER_CORRECT_BET);
  });

  it("gives zero points for incorrect bets", () => {
    expect(pointsForBet("yes", "no")).toBe(0);
    expect(pointsForBet("no", "yes")).toBe(0);
  });
});

describe("countBetSplit", () => {
  it("returns zeros for an empty list", () => {
    expect(countBetSplit([])).toEqual({ yes: 0, no: 0 });
  });

  it("counts yes and no bets separately", () => {
    const bets = [
      makeBet({ choice: "yes" }),
      makeBet({ choice: "yes" }),
      makeBet({ choice: "no" }),
    ];
    expect(countBetSplit(bets)).toEqual({ yes: 2, no: 1 });
  });
});

describe("validateEventInput", () => {
  it("accepts valid input", () => {
    const res = validateEventInput({ title: "Trónviszály", description: "" });
    expect(res).toEqual({ ok: true });
  });

  it("rejects empty titles", () => {
    const res = validateEventInput({ title: "   ", description: "" });
    expect(res).toEqual({ ok: false, error: expect.stringContaining("cím") });
  });

  it("rejects overly long titles", () => {
    const res = validateEventInput({
      title: "a".repeat(141),
      description: "",
    });
    expect(res.ok).toBe(false);
  });

  it("rejects overly long descriptions", () => {
    const res = validateEventInput({
      title: "ok",
      description: "x".repeat(1001),
    });
    expect(res.ok).toBe(false);
  });

  it("trims whitespace before validating title length", () => {
    const res = validateEventInput({
      title: "  ok  ",
      description: "   ",
    });
    expect(res.ok).toBe(true);
  });
});

describe("buildLeaderboard", () => {
  it("sorts users by score desc, then bets desc, then name asc", () => {
    const users = [
      makeUser({ uid: "c", displayName: "Cersei", score: 5, totalBets: 3 }),
      makeUser({ uid: "a", displayName: "Arya", score: 10, totalBets: 5 }),
      makeUser({ uid: "b", displayName: "Bran", score: 5, totalBets: 4 }),
      makeUser({ uid: "d", displayName: "Daenerys", score: 5, totalBets: 3 }),
    ];
    const board = buildLeaderboard(users);
    expect(board.map((e) => e.uid)).toEqual(["a", "b", "c", "d"]);
  });

  it("assigns tied ranks when score and bets match", () => {
    const users = [
      makeUser({ uid: "a", displayName: "Alpha", score: 3, totalBets: 2 }),
      makeUser({ uid: "b", displayName: "Beta", score: 3, totalBets: 2 }),
      makeUser({ uid: "c", displayName: "Gamma", score: 1, totalBets: 1 }),
    ];
    const board = buildLeaderboard(users);
    expect(board[0].rank).toBe(1);
    expect(board[1].rank).toBe(1);
    expect(board[2].rank).toBe(3);
  });

  it("returns an empty array for empty input", () => {
    expect(buildLeaderboard([])).toEqual([]);
  });

  it("does not mutate the source array", () => {
    const users = [
      makeUser({ uid: "a", score: 1 }),
      makeUser({ uid: "b", score: 2 }),
    ];
    const snapshot = [...users];
    buildLeaderboard(users);
    expect(users).toEqual(snapshot);
  });
});
