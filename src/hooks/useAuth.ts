import { useEffect, useState } from "react";
import type { User } from "firebase/auth";
import { subscribeAuth } from "../lib/auth";
import { useFirebase } from "../lib/context";
import { ensureUserProfile } from "../lib/users";

export interface AuthState {
  user: User | null;
  loading: boolean;
}

export function useAuth(): AuthState {
  const { auth, db } = useFirebase();
  const [state, setState] = useState<AuthState>({ user: null, loading: true });

  useEffect(() => {
    return subscribeAuth(auth, (user) => {
      setState({ user, loading: false });
      if (user) {
        ensureUserProfile(db, {
          uid: user.uid,
          displayName: user.displayName,
          email: user.email,
          photoURL: user.photoURL,
        }).catch((err) => {
          console.error("Failed to ensure user profile", err);
        });
      }
    });
  }, [auth, db]);

  return state;
}
