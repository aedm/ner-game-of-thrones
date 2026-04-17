import { describe, expect, it, vi } from "vitest";
import type { Auth, GoogleAuthProvider, User } from "firebase/auth";

const signInWithPopupMock = vi.fn();
const signOutMock = vi.fn();
const onAuthStateChangedMock = vi.fn();

vi.mock("firebase/auth", () => ({
  signInWithPopup: (...args: unknown[]) => signInWithPopupMock(...args),
  signOut: (...args: unknown[]) => signOutMock(...args),
  onAuthStateChanged: (...args: unknown[]) => onAuthStateChangedMock(...args),
}));

const { signInWithGoogle, signOutUser, subscribeAuth } = await import(
  "./auth"
);

describe("auth helpers", () => {
  it("signInWithGoogle returns the logged-in user", async () => {
    const user = { uid: "u1" } as User;
    signInWithPopupMock.mockResolvedValueOnce({ user });
    const auth = {} as Auth;
    const provider = {} as GoogleAuthProvider;
    const result = await signInWithGoogle(auth, provider);
    expect(result).toBe(user);
    expect(signInWithPopupMock).toHaveBeenCalledWith(auth, provider);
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
