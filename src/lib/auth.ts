import {
  getRedirectResult,
  onAuthStateChanged,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type Auth,
  type GoogleAuthProvider,
  type User,
} from "firebase/auth";

/**
 * On desktop we prefer a popup (snappy), on mobile (or when popups are
 * blocked) we fall back to a full-page redirect. Redirect flows complete
 * after the browser comes back, handled by {@link consumePendingRedirect}.
 */
export async function signInWithGoogle(
  auth: Auth,
  provider: GoogleAuthProvider
): Promise<User | null> {
  if (shouldUseRedirect()) {
    await signInWithRedirect(auth, provider);
    return null;
  }
  try {
    const credential = await signInWithPopup(auth, provider);
    return credential.user;
  } catch (err) {
    if (isPopupBlocked(err)) {
      await signInWithRedirect(auth, provider);
      return null;
    }
    throw err;
  }
}

export async function consumePendingRedirect(auth: Auth): Promise<User | null> {
  const result = await getRedirectResult(auth);
  return result?.user ?? null;
}

export async function signOutUser(auth: Auth): Promise<void> {
  await signOut(auth);
}

export function subscribeAuth(
  auth: Auth,
  onChange: (user: User | null) => void
): () => void {
  return onAuthStateChanged(auth, onChange);
}

function shouldUseRedirect(): boolean {
  if (typeof navigator === "undefined") return false;
  // Mobile browsers are unreliable with popup; Firebase also recommends
  // redirect on webview/embedded contexts.
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

function isPopupBlocked(err: unknown): boolean {
  if (!err || typeof err !== "object") return false;
  const code = (err as { code?: string }).code;
  return (
    code === "auth/popup-blocked" ||
    code === "auth/popup-closed-by-user" ||
    code === "auth/cancelled-popup-request" ||
    code === "auth/operation-not-supported-in-this-environment"
  );
}
