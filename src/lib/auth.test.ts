import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Auth, GoogleAuthProvider, User } from "firebase/auth";

const signInWithPopupMock = vi.fn();
const signInWithRedirectMock = vi.fn();
const getRedirectResultMock = vi.fn();
const signOutMock = vi.fn();
const onAuthStateChangedMock = vi.fn();

vi.mock("firebase/auth", () => ({
  signInWithPopup: (...args: unknown[]) => signInWithPopupMock(...args),
  signInWithRedirect: (...args: unknown[]) => signInWithRedirectMock(...args),
  getRedirectResult: (...args: unknown[]) => getRedirectResultMock(...args),
  signOut: (...args: unknown[]) => signOutMock(...args),
  onAuthStateChanged: (...args: unknown[]) => onAuthStateChangedMock(...args),
}));

const { signInWithGoogle, consumePendingRedirect, signOutUser, subscribeAuth } =
  await import("./auth");

const originalUA = Object.getOwnPropertyDescriptor(navigator, "userAgent");

function setUserAgent(ua: string) {
  Object.defineProperty(navigator, "userAgent", {
    configurable: true,
    get: () => ua,
  });
}

function restoreUserAgent() {
  if (originalUA) {
    Object.defineProperty(navigator, "userAgent", originalUA);
  }
}

describe("auth helpers", () => {
  beforeEach(() => {
    signInWithPopupMock.mockReset();
    signInWithRedirectMock.mockReset();
    getRedirectResultMock.mockReset();
    signOutMock.mockReset();
    onAuthStateChangedMock.mockReset();
    setUserAgent("Mozilla/5.0 (desktop)");
  });

  it("signInWithGoogle uses popup flow on desktop", async () => {
    const user = { uid: "u1" } as User;
    signInWithPopupMock.mockResolvedValueOnce({ user });
    const auth = {} as Auth;
    const provider = {} as GoogleAuthProvider;
    const result = await signInWithGoogle(auth, provider);
    expect(result).toBe(user);
    expect(signInWithPopupMock).toHaveBeenCalledWith(auth, provider);
    expect(signInWithRedirectMock).not.toHaveBeenCalled();
    restoreUserAgent();
  });

  it("uses redirect flow on mobile browsers", async () => {
    setUserAgent("Mozilla/5.0 (iPhone; CPU iPhone OS)");
    signInWithRedirectMock.mockResolvedValueOnce(undefined);
    const result = await signInWithGoogle(
      {} as Auth,
      {} as GoogleAuthProvider
    );
    expect(result).toBeNull();
    expect(signInWithRedirectMock).toHaveBeenCalled();
    expect(signInWithPopupMock).not.toHaveBeenCalled();
    restoreUserAgent();
  });

  it("falls back to redirect when popup is blocked", async () => {
    signInWithPopupMock.mockRejectedValueOnce({ code: "auth/popup-blocked" });
    signInWithRedirectMock.mockResolvedValueOnce(undefined);
    const result = await signInWithGoogle(
      {} as Auth,
      {} as GoogleAuthProvider
    );
    expect(result).toBeNull();
    expect(signInWithRedirectMock).toHaveBeenCalled();
  });

  it("rethrows unexpected popup errors", async () => {
    signInWithPopupMock.mockRejectedValueOnce({
      code: "auth/invalid-credential",
      message: "nope",
    });
    await expect(
      signInWithGoogle({} as Auth, {} as GoogleAuthProvider)
    ).rejects.toMatchObject({ code: "auth/invalid-credential" });
  });

  it("consumePendingRedirect returns the user on success", async () => {
    const user = { uid: "u1" } as User;
    getRedirectResultMock.mockResolvedValueOnce({ user });
    const result = await consumePendingRedirect({} as Auth);
    expect(result).toBe(user);
  });

  it("consumePendingRedirect returns null when no redirect is pending", async () => {
    getRedirectResultMock.mockResolvedValueOnce(null);
    const result = await consumePendingRedirect({} as Auth);
    expect(result).toBeNull();
  });

  it("signOutUser delegates to firebase signOut", async () => {
    signOutMock.mockResolvedValueOnce(undefined);
    const auth = {} as Auth;
    await signOutUser(auth);
    expect(signOutMock).toHaveBeenCalledWith(auth);
  });

  it("subscribeAuth wires onAuthStateChanged and returns the unsubscribe", () => {
    const unsub = vi.fn();
    onAuthStateChangedMock.mockReturnValue(unsub);
    const auth = {} as Auth;
    const cb = vi.fn();
    const result = subscribeAuth(auth, cb);
    expect(onAuthStateChangedMock).toHaveBeenCalledWith(auth, cb);
    expect(result).toBe(unsub);
  });
});
