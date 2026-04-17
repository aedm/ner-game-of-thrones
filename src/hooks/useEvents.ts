import { useEffect, useState } from "react";
import { subscribeEvents } from "../lib/events";
import { useFirebase } from "../lib/context";
import type { BettingEvent } from "../lib/types";

export interface EventsState {
  events: BettingEvent[];
  loading: boolean;
}

export function useEvents(): EventsState {
  const { db } = useFirebase();
  const [state, setState] = useState<EventsState>({
    events: [],
    loading: true,
  });

  useEffect(() => {
    return subscribeEvents(db, (events) => {
      setState({ events, loading: false });
    });
  }, [db]);

  return state;
}
