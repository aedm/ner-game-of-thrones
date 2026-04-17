import { describe, expect, it } from "vitest";
import { mapEvent } from "./events";
import { mapBet } from "./bets";
import { mapUser } from "./users";

describe("mapEvent", () => {
  it("maps a full open event", () => {
    const ts = { toMillis: () => 123 };
    const event = mapEvent("e1", {
      title: "T",
      description: "D",
      createdAt: ts,
      createdBy: "org",
      status: "open",
      outcome: null,
      resolvedAt: null,
      resolvedBy: null,
    });
    expect(event).toEqual({
      id: "e1",
      title: "T",
      description: "D",
      createdAt: 123,
      createdBy: "org",
      status: "open",
      outcome: null,
      resolvedAt: null,
      resolvedBy: null,
    });
  });

  it("normalises an unknown status to 'open'", () => {
    const event = mapEvent("e", { status: "garbage" });
    expect(event.status).toBe("open");
  });

  it("keeps the resolved outcome when present", () => {
    const event = mapEvent("e", {
      status: "resolved",
      outcome: "yes",
      resolvedAt: { toMillis: () => 999 },
      resolvedBy: "o",
    });
    expect(event.status).toBe("resolved");
    expect(event.outcome).toBe("yes");
    expect(event.resolvedAt).toBe(999);
  });

  it("defaults missing fields", () => {
    const event = mapEvent("e", {});
    expect(event).toMatchObject({
      title: "",
      description: "",
      createdAt: 0,
      createdBy: "",
      status: "open",
      outcome: null,
    });
  });
});

describe("mapBet", () => {
  it("returns a valid bet with parsed timestamp", () => {
    const bet = mapBet("e1", "u1", {
      choice: "yes",
      createdAt: { toMillis: () => 10 },
      awardedPoints: 1,
    });
    expect(bet).toEqual({
      eventId: "e1",
      userId: "u1",
      choice: "yes",
      createdAt: 10,
      awardedPoints: 1,
    });
  });

  it("falls back to 'no' for unknown choice values", () => {
    const bet = mapBet("e1", "u1", { choice: "maybe" });
    expect(bet.choice).toBe("no");
  });

  it("uses null awardedPoints when not a number", () => {
    const bet = mapBet("e1", "u1", { choice: "yes", awardedPoints: null });
    expect(bet.awardedPoints).toBeNull();
  });
});

describe("mapUser", () => {
  it("maps a full user profile", () => {
    const user = mapUser("u1", {
      displayName: "Cersei",
      email: "c@e.com",
      photoURL: "http://p/c.png",
      score: 5,
      totalBets: 2,
      createdAt: 1000,
    });
    expect(user).toEqual({
      uid: "u1",
      displayName: "Cersei",
      email: "c@e.com",
      photoURL: "http://p/c.png",
      score: 5,
      totalBets: 2,
      createdAt: 1000,
    });
  });

  it("defaults to zero values when fields are missing", () => {
    const user = mapUser("u1", {});
    expect(user).toEqual({
      uid: "u1",
      displayName: "",
      email: "",
      photoURL: null,
      score: 0,
      totalBets: 0,
      createdAt: 0,
    });
  });
});
