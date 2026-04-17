import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useEvents } from "./useEvents";
import { TestProvider } from "../test-utils";
import type { BettingEvent } from "../lib/types";

const subscribeEventsMock = vi.fn();

vi.mock("../lib/events", () => ({
  subscribeEvents: (...args: unknown[]) => subscribeEventsMock(...args),
}));

function makeEvent(id: string): BettingEvent {
  return {
    id,
    title: id,
    description: "",
    createdAt: 0,
    createdBy: "admin",
    status: "open",
    outcome: null,
    resolvedAt: null,
    resolvedBy: null,
  };
}

describe("useEvents", () => {
  beforeEach(() => {
    subscribeEventsMock.mockReset();
  });

  it("starts in loading state and flips to loaded with events", async () => {
    let cb: ((events: BettingEvent[]) => void) | null = null;
    subscribeEventsMock.mockImplementation((_db, onChange) => {
      cb = onChange;
      return () => {};
    });
    const { result } = renderHook(() => useEvents(), { wrapper: TestProvider });
    expect(result.current).toEqual({ events: [], loading: true });

    await act(async () => {
      cb?.([makeEvent("a"), makeEvent("b")]);
    });
    await waitFor(() => expect(result.current.loading).toBe(false));
    expect(result.current.events).toHaveLength(2);
  });

  it("unsubscribes on unmount", () => {
    const unsub = vi.fn();
    subscribeEventsMock.mockReturnValue(unsub);
    const { unmount } = renderHook(() => useEvents(), { wrapper: TestProvider });
    unmount();
    expect(unsub).toHaveBeenCalled();
  });
});
