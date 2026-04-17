import {
  collection,
  doc,
  getDoc,
  increment,
  onSnapshot,
  serverTimestamp,
  writeBatch,
  type Firestore,
  type Unsubscribe,
} from "firebase/firestore";
import type { Bet, BetChoice } from "./types";

type FirestoreTimestamp = { toMillis?: () => number } | number | null | undefined;

function toMillis(value: FirestoreTimestamp): number {
  if (typeof value === "number") return value;
  if (value && typeof value === "object" && typeof value.toMillis === "function") {
    return value.toMillis();
  }
  return 0;
}

export function mapBet(
  eventId: string,
  userId: string,
  data: Record<string, unknown>
): Bet {
  const choice = data.choice === "yes" || data.choice === "no" ? data.choice : "no";
  return {
    eventId,
    userId,
    choice: choice as BetChoice,
    createdAt: toMillis(data.createdAt as FirestoreTimestamp),
    awardedPoints:
      typeof data.awardedPoints === "number" ? data.awardedPoints : null,
  };
}

export async function placeBet(
  db: Firestore,
  userId: string,
  eventId: string,
  choice: BetChoice
): Promise<void> {
  const eventRef = doc(db, "events", eventId);
  const eventSnap = await getDoc(eventRef);
  if (!eventSnap.exists()) {
    throw new Error("Az esemény nem létezik.");
  }
  if (eventSnap.data().status !== "open") {
    throw new Error("Ez az esemény már lezárult, nem lehet fogadni rá.");
  }
  const betRef = doc(db, "events", eventId, "bets", userId);
  const existing = await getDoc(betRef);
  if (existing.exists()) {
    throw new Error("Már fogadtál erre az eseményre.");
  }
  const batch = writeBatch(db);
  batch.set(betRef, {
    choice,
    createdAt: serverTimestamp(),
    awardedPoints: null,
  });
  batch.set(
    doc(db, "users", userId),
    { totalBets: increment(1) },
    { merge: true }
  );
  await batch.commit();
}

export function subscribeEventBets(
  db: Firestore,
  eventId: string,
  onChange: (bets: Bet[]) => void
): Unsubscribe {
  return onSnapshot(collection(db, "events", eventId, "bets"), (snap) => {
    const bets = snap.docs.map((d) => mapBet(eventId, d.id, d.data()));
    onChange(bets);
  });
}

export function subscribeMyBet(
  db: Firestore,
  eventId: string,
  userId: string,
  onChange: (bet: Bet | null) => void
): Unsubscribe {
  return onSnapshot(
    doc(db, "events", eventId, "bets", userId),
    (snap) => {
      if (!snap.exists()) {
        onChange(null);
        return;
      }
      onChange(mapBet(eventId, snap.id, snap.data()));
    }
  );
}
