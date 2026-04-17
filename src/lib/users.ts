import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type Firestore,
  type Unsubscribe,
} from "firebase/firestore";
import type { UserProfile } from "./types";

type FirestoreTimestamp = { toMillis?: () => number } | number | null | undefined;

function toMillis(value: FirestoreTimestamp): number {
  if (typeof value === "number") return value;
  if (value && typeof value === "object" && typeof value.toMillis === "function") {
    return value.toMillis();
  }
  return 0;
}

export function mapUser(
  uid: string,
  data: Record<string, unknown>
): UserProfile {
  return {
    uid,
    displayName: (data.displayName as string) ?? "",
    email: (data.email as string) ?? "",
    photoURL: (data.photoURL as string | null) ?? null,
    score: typeof data.score === "number" ? data.score : 0,
    totalBets: typeof data.totalBets === "number" ? data.totalBets : 0,
    createdAt: toMillis(data.createdAt as FirestoreTimestamp),
  };
}

export async function ensureUserProfile(
  db: Firestore,
  user: {
    uid: string;
    displayName: string | null;
    email: string | null;
    photoURL: string | null;
  }
): Promise<void> {
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (snap.exists()) {
    await setDoc(
      ref,
      {
        displayName: user.displayName ?? snap.data().displayName ?? "",
        email: user.email ?? snap.data().email ?? "",
        photoURL: user.photoURL ?? snap.data().photoURL ?? null,
      },
      { merge: true }
    );
    return;
  }
  await setDoc(ref, {
    displayName: user.displayName ?? "",
    email: user.email ?? "",
    photoURL: user.photoURL ?? null,
    score: 0,
    totalBets: 0,
    createdAt: serverTimestamp(),
  });
}

export function subscribeLeaderboard(
  db: Firestore,
  onChange: (users: UserProfile[]) => void
): Unsubscribe {
  const q = query(collection(db, "users"), orderBy("score", "desc"));
  return onSnapshot(q, (snap) => {
    const users = snap.docs.map((d) => mapUser(d.id, d.data()));
    onChange(users);
  });
}

export function subscribeUser(
  db: Firestore,
  uid: string,
  onChange: (user: UserProfile | null) => void
): Unsubscribe {
  return onSnapshot(doc(db, "users", uid), (snap) => {
    if (!snap.exists()) {
      onChange(null);
      return;
    }
    onChange(mapUser(snap.id, snap.data()));
  });
}
