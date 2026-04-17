import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { useIsOrganizer } from "./useIsOrganizer";
import { TestProvider } from "../test-utils";

const subscribeIsOrganizerMock = vi.fn();

vi.mock("../lib/organizers", () => ({
  subscribeIsOrganizer: (...args: unknown[]) => subscribeIsOrganizerMock(...args),
}));

describe("useIsOrganizer", () => {
  beforeEach(() => {
    subscribeIsOrganizerMock.mockReset();
  });

  it("returns false when uid is null without subscribing", () => {
    const { result } = renderHook(() => useIsOrganizer(null), {
      wrapper: TestProvider,
    });
    expect(result.current).toBe(false);
    expect(subscribeIsOrganizerMock).not.toHaveBeenCalled();
  });

  it("flips to true when subscription reports organizer", async () => {
    let cb: ((v: boolean) => void) | null = null;
    subscribeIsOrganizerMock.mockImplementation((_db, _uid, onChange) => {
      cb = onChange;
      return () => {};
    });
    const { result } = renderHook(() => useIsOrganizer("u1"), {
      wrapper: TestProvider,
    });
    expect(result.current).toBe(false);
    await act(async () => {
      cb?.(true);
    });
    await waitFor(() => expect(result.current).toBe(true));
  });

  it("unsubscribes when uid changes", () => {
    const unsub = vi.fn();
    subscribeIsOrganizerMock.mockReturnValue(unsub);
    const { rerender, unmount } = renderHook(
      ({ uid }) => useIsOrganizer(uid),
      { wrapper: TestProvider, initialProps: { uid: "u1" as string | null } }
    );
    rerender({ uid: "u2" });
    expect(unsub).toHaveBeenCalled();
    unmount();
  });
});
