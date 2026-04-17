import { useEffect, useMemo, useState } from "react";
import { useFirebase } from "../lib/context";
import { buildLeaderboard } from "../lib/scoring";
import { subscribeLeaderboard } from "../lib/users";
import type { LeaderboardEntry, UserProfile } from "../lib/types";

export interface LeaderboardState {
  entries: LeaderboardEntry[];
  loading: boolean;
}

export function useLeaderboard(): LeaderboardState {
  const { db } = useFirebase();
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return subscribeLeaderboard(db, (next) => {
      setUsers(next);
      setLoading(false);
    });
  }, [db]);

  const entries = useMemo(() => buildLeaderboard(users), [users]);
  return { entries, loading };
}
