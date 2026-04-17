import { placeBet } from "../lib/bets";
import { deleteOpenEvent, resolveEvent } from "../lib/events";
import { useFirebase } from "../lib/context";
import { useEventBets, useMyBet } from "../hooks/useEventBets";
import type { BetChoice, BettingEvent } from "../lib/types";
import { EventCard } from "./EventCard";

interface ConnectedEventCardProps {
  event: BettingEvent;
  uid: string | null;
  isOrganizer: boolean;
}

export function ConnectedEventCard({
  event,
  uid,
  isOrganizer,
}: ConnectedEventCardProps) {
  const { db } = useFirebase();
  const myBet = useMyBet(event.id, uid);
  const bets = useEventBets(event.id);

  async function handleBet(choice: BetChoice) {
    if (!uid) throw new Error("Be kell jelentkezned a fogadáshoz.");
    await placeBet(db, uid, event.id, choice);
  }

  async function handleResolve(outcome: BetChoice) {
    if (!uid) throw new Error("Be kell jelentkezned.");
    await resolveEvent(db, uid, event.id, outcome);
  }

  async function handleDelete() {
    await deleteOpenEvent(db, event.id);
  }

  return (
    <EventCard
      event={event}
      myBet={myBet}
      bets={bets}
      isOrganizer={isOrganizer}
      isSignedIn={uid !== null}
      onBet={handleBet}
      onResolve={handleResolve}
      onDelete={handleDelete}
    />
  );
}
