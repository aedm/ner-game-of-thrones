import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useLeaderboard } from "./useLeaderboard";
import { TestProvider } from "../test-utils";
import type { UserProfile } from "../lib/types";

const subscribeLeaderboardMock = vi.fn();

vi.mock("../lib/users", () => ({
  subscribeLeaderboard: (...args: unknown[]) => subscribeLeaderboardMock(...args),
}));

function user(uid: string, score: number, totalBets = 0): UserProfile {
  return {
    uid,
    displayName: uid.toUpperCase(),
    email: `${uid}@e`,
    photoURL: null,
    score,
    totalBets,
    createdAt: 0,
  };
}

describe("useLeaderboard", () => {
  beforeEach(() => {
    subscribeLeaderboardMock.mockReset();
  });

  it("builds a sorted leaderboard from the users snapshot", async () => {
    let cb: ((users: UserProfile[]) => void) | null = null;
    subscribeLeaderboardMock.mockImplementation((_db, onChange) => {
      cb = onChange;
      return () => {};
    });
    const { result } = renderHook(() => useLeaderboard(), {
      wrapper: TestProvider,
    });
    await act(async () => {
      cb?.([user("a", 1), user("b", 5), user("c", 3)]);
    });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.entries.map((e) => e.uid)).toEqual(["b", "c", "a"]);
    expect(result.current.entries[0].rank).toBe(1);
  });

  it("unsubscribes on unmount", () => {
    const unsub = vi.fn();
    subscribeLeaderboardMock.mockReturnValue(unsub);
    const { unmount } = renderHook(() => useLeaderboard(), {
      wrapper: TestProvider,
    });
    unmount();
    expect(unsub).toHaveBeenCalled();
  });
});
