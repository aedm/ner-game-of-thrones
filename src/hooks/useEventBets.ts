import { useEffect, useState } from "react";
import { subscribeEventBets, subscribeMyBet } from "../lib/bets";
import { useFirebase } from "../lib/context";
import type { Bet } from "../lib/types";

export function useEventBets(eventId: string): Bet[] {
  const { db } = useFirebase();
  const [bets, setBets] = useState<Bet[]>([]);
  useEffect(() => subscribeEventBets(db, eventId, setBets), [db, eventId]);
  return bets;
}

export function useMyBet(eventId: string, uid: string | null): Bet | null {
  const { db } = useFirebase();
  const [bet, setBet] = useState<Bet | null>(null);
  useEffect(() => {
    if (!uid) {
      setBet(null);
      return;
    }
    return subscribeMyBet(db, eventId, uid, setBet);
  }, [db, eventId, uid]);
  return bet;
}
