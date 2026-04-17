import {
  addDoc,
  collection,
  doc,
  getDocs,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  writeBatch,
  type Firestore,
  type Unsubscribe,
} from "firebase/firestore";
import { pointsForBet, validateEventInput } from "./scoring";
import type { BetChoice, BettingEvent } from "./types";

type FirestoreTimestamp = { toMillis?: () => number } | number | null | undefined;

function toMillis(value: FirestoreTimestamp): number {
  if (typeof value === "number") return value;
  if (value && typeof value === "object" && typeof value.toMillis === "function") {
    return value.toMillis();
  }
  return 0;
}

function toMillisOrNull(value: FirestoreTimestamp): number | null {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") return value;
  if (typeof value === "object" && typeof value.toMillis === "function") {
    return value.toMillis();
  }
  return null;
}

export function mapEvent(
  id: string,
  data: Record<string, unknown>
): BettingEvent {
  const status = data.status === "resolved" ? "resolved" : "open";
  const outcome =
    data.outcome === "yes" || data.outcome === "no"
      ? (data.outcome as BetChoice)
      : null;
  return {
    id,
    title: (data.title as string) ?? "",
    description: (data.description as string) ?? "",
    createdAt: toMillis(data.createdAt as FirestoreTimestamp),
    createdBy: (data.createdBy as string) ?? "",
    status,
    outcome,
    resolvedAt: toMillisOrNull(data.resolvedAt as FirestoreTimestamp),
    resolvedBy: (data.resolvedBy as string) ?? null,
  };
}

export async function createEvent(
  db: Firestore,
  organizerUid: string,
  input: { title: string; description: string }
): Promise<string> {
  const validation = validateEventInput(input);
  if (!validation.ok) {
    throw new Error(validation.error);
  }
  const ref = await addDoc(collection(db, "events"), {
    title: input.title.trim(),
    description: input.description.trim(),
    createdAt: serverTimestamp(),
    createdBy: organizerUid,
    status: "open",
    outcome: null,
    resolvedAt: null,
    resolvedBy: null,
  });
  return ref.id;
}

export async function deleteOpenEvent(
  db: Firestore,
  eventId: string
): Promise<void> {
  const betsSnap = await getDocs(collection(db, "events", eventId, "bets"));
  const batch = writeBatch(db);
  betsSnap.docs.forEach((d) => batch.delete(d.ref));
  batch.delete(doc(db, "events", eventId));
  await batch.commit();
}

export function subscribeEvents(
  db: Firestore,
  onChange: (events: BettingEvent[]) => void
): Unsubscribe {
  const q = query(collection(db, "events"), orderBy("createdAt", "desc"));
  return onSnapshot(q, (snap) => {
    const events = snap.docs.map((d) => mapEvent(d.id, d.data()));
    onChange(events);
  });
}

export async function resolveEvent(
  db: Firestore,
  organizerUid: string,
  eventId: string,
  outcome: BetChoice
): Promise<{ awardedUsers: number }> {
  const betsSnap = await getDocs(collection(db, "events", eventId, "bets"));
  const batch = writeBatch(db);
  let awardedUsers = 0;
  betsSnap.docs.forEach((d) => {
    const data = d.data() as { choice: BetChoice };
    const points = pointsForBet(data.choice, outcome);
    batch.update(d.ref, { awardedPoints: points });
    if (points > 0) {
      awardedUsers += 1;
      const userRef = doc(db, "users", d.id);
      batch.set(
        userRef,
        { score: increment(points) },
        { merge: true }
      );
    }
  });
  batch.update(doc(db, "events", eventId), {
    status: "resolved",
    outcome,
    resolvedAt: serverTimestamp(),
    resolvedBy: organizerUid,
  });
  await batch.commit();
  return { awardedUsers };
}
