import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useEventBets, useMyBet } from "./useEventBets";
import { TestProvider } from "../test-utils";
import type { Bet } from "../lib/types";

const subscribeEventBetsMock = vi.fn();
const subscribeMyBetMock = vi.fn();

vi.mock("../lib/bets", () => ({
  subscribeEventBets: (...args: unknown[]) => subscribeEventBetsMock(...args),
  subscribeMyBet: (...args: unknown[]) => subscribeMyBetMock(...args),
}));

function bet(userId: string, choice: "yes" | "no"): Bet {
  return {
    eventId: "e1",
    userId,
    choice,
    createdAt: 0,
    awardedPoints: null,
  };
}

describe("useEventBets / useMyBet", () => {
  beforeEach(() => {
    subscribeEventBetsMock.mockReset();
    subscribeMyBetMock.mockReset();
  });

  it("emits bets for the event via useEventBets", async () => {
    let cb: ((bets: Bet[]) => void) | null = null;
    subscribeEventBetsMock.mockImplementation((_db, _eid, onChange) => {
      cb = onChange;
      return () => {};
    });
    const { result } = renderHook(() => useEventBets("e1"), {
      wrapper: TestProvider,
    });
    expect(result.current).toEqual([]);
    await act(async () => {
      cb?.([bet("u1", "yes"), bet("u2", "no")]);
    });
    await waitFor(() => expect(result.current).toHaveLength(2));
  });

  it("returns null bet when uid is null without subscribing", () => {
    const { result } = renderHook(() => useMyBet("e1", null), {
      wrapper: TestProvider,
    });
    expect(result.current).toBeNull();
    expect(subscribeMyBetMock).not.toHaveBeenCalled();
  });

  it("emits a bet when useMyBet subscription fires", async () => {
    let cb: ((bet: Bet | null) => void) | null = null;
    subscribeMyBetMock.mockImplementation((_db, _eid, _uid, onChange) => {
      cb = onChange;
      return () => {};
    });
    const { result } = renderHook(() => useMyBet("e1", "u1"), {
      wrapper: TestProvider,
    });
    await act(async () => {
      cb?.(bet("u1", "yes"));
    });
    await waitFor(() => expect(result.current?.choice).toBe("yes"));
  });
});
