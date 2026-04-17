import { act, renderHook, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { User } from "firebase/auth";
import { useAuth } from "./useAuth";
import { TestProvider } from "../test-utils";

const subscribeAuthMock = vi.fn();
const ensureUserProfileMock = vi.fn();

vi.mock("../lib/auth", () => ({
  subscribeAuth: (...args: unknown[]) => subscribeAuthMock(...args),
}));

vi.mock("../lib/users", () => ({
  ensureUserProfile: (...args: unknown[]) => ensureUserProfileMock(...args),
}));

describe("useAuth", () => {
  beforeEach(() => {
    subscribeAuthMock.mockReset();
    ensureUserProfileMock.mockReset();
    ensureUserProfileMock.mockResolvedValue(undefined);
  });

  it("reports loading then the resolved user", async () => {
    let onChange: ((user: User | null) => void) | null = null;
    subscribeAuthMock.mockImplementation((_auth, cb) => {
      onChange = cb;
      return () => {};
    });

    const { result } = renderHook(() => useAuth(), { wrapper: TestProvider });
    expect(result.current).toEqual({ user: null, loading: true });

    const user = { uid: "u1", displayName: "A", email: "a@b", photoURL: null } as User;
    await act(async () => {
      onChange?.(user);
    });
    await waitFor(() =>
      expect(result.current).toEqual({ user, loading: false })
    );
    expect(ensureUserProfileMock).toHaveBeenCalledWith(expect.anything(), {
      uid: "u1",
      displayName: "A",
      email: "a@b",
      photoURL: null,
    });
  });

  it("treats a null user as signed-out but still not loading", async () => {
    let onChange: ((user: User | null) => void) | null = null;
    subscribeAuthMock.mockImplementation((_auth, cb) => {
      onChange = cb;
      return () => {};
    });

    const { result } = renderHook(() => useAuth(), { wrapper: TestProvider });
    await act(async () => {
      onChange?.(null);
    });
    await waitFor(() =>
      expect(result.current).toEqual({ user: null, loading: false })
    );
    expect(ensureUserProfileMock).not.toHaveBeenCalled();
  });

  it("unsubscribes on unmount", () => {
    const unsub = vi.fn();
    subscribeAuthMock.mockReturnValue(unsub);
    const { unmount } = renderHook(() => useAuth(), { wrapper: TestProvider });
    unmount();
    expect(unsub).toHaveBeenCalled();
  });
});
