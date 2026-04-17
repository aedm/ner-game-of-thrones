import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type GoogleAuthProvider,
  type User,
} from "firebase/auth";

export async function signInWithGoogle(
  auth: Auth,
  provider: GoogleAuthProvider
): Promise<User> {
  const credential = await signInWithPopup(auth, provider);
  return credential.user;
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
