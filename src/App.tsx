import { useEffect, useState } from "react";
import {
  consumePendingRedirect,
  signInWithGoogle,
  signOutUser,
} from "./lib/auth";
import { useFirebase } from "./lib/context";
import { useAuth } from "./hooks/useAuth";
import { useEvents } from "./hooks/useEvents";
import { useIsOrganizer } from "./hooks/useIsOrganizer";
import { useLeaderboard } from "./hooks/useLeaderboard";
import { createEvent } from "./lib/events";
import { ConnectedEventCard } from "./ui/ConnectedEventCard";
import { CreateEventForm } from "./ui/CreateEventForm";
import { EventList } from "./ui/EventList";
import { Header } from "./ui/Header";
import { Leaderboard } from "./ui/Leaderboard";
import { LoginView } from "./ui/LoginView";

export function App() {
  const { auth, db, googleProvider } = useFirebase();
  const { user, loading: authLoading } = useAuth();
  const isOrganizer = useIsOrganizer(user?.uid ?? null);
  const { events, loading: eventsLoading } = useEvents();
  const { entries, loading: leaderboardLoading } = useLeaderboard();
  const [signInError, setSignInError] = useState<string | null>(null);
  const [redirectStatus, setRedirectStatus] = useState<string>("checking");
  const [initialUrl] = useState(() =>
    typeof window === "undefined"
      ? ""
      : `${window.location.pathname}${window.location.search}${window.location.hash}`
  );

  useEffect(() => {
    consumePendingRedirect(auth)
      .then((u) => {
        setRedirectStatus(u ? `signed-in:${u.uid}` : "no-pending-redirect");
      })
      .catch((err) => {
        setRedirectStatus(`error:${formatAuthError(err)}`);
        setSignInError(formatAuthError(err));
      });
  }, [auth]);

  const handleSignIn = async () => {
    setSignInError(null);
    try {
      await signInWithGoogle(auth, googleProvider);
    } catch (err) {
      setSignInError(formatAuthError(err));
    }
  };
  const handleSignOut = () => signOutUser(auth);

  if (authLoading) {
    return (
      <div className="app-shell">
        <p className="muted">Betöltés...</p>
      </div>
    );
  }

  return (
    <div className="app-shell">
      <Header
        user={user}
        isOrganizer={isOrganizer}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />
      {signInError && (
        <p className="error" role="alert" data-testid="sign-in-error">
          Bejelentkezési hiba: {signInError}
        </p>
      )}
      <pre
        className="muted"
        data-testid="auth-debug"
        style={{
          fontSize: "0.7rem",
          whiteSpace: "pre-wrap",
          wordBreak: "break-all",
        }}
      >
        auth: {user ? `signed-in (${user.uid})` : "signed-out"}{"\n"}
        redirect: {redirectStatus}{"\n"}
        currentUser: {auth.currentUser?.uid ?? "(none)"}{"\n"}
        landed at: {initialUrl || "(n/a)"}{"\n"}
        authDomain: {auth.app.options.authDomain}
      </pre>
      {!user ? (
        <main>
          <LoginView onSignIn={handleSignIn} />
        </main>
      ) : (
        <main className="main-grid">
          <div className="content">
            {isOrganizer && (
              <CreateEventForm
                onCreate={async (input) => {
                  await createEvent(db, user.uid, input);
                }}
              />
            )}
            <EventList
              events={events}
              loading={eventsLoading}
              renderEvent={(event) => (
                <ConnectedEventCard
                  key={event.id}
                  event={event}
                  uid={user.uid}
                  isOrganizer={isOrganizer}
                />
              )}
            />
          </div>
          <Leaderboard
            entries={entries}
            currentUid={user.uid}
            loading={leaderboardLoading}
          />
        </main>
      )}
      <footer className="app-footer">
        <p className="muted">
          Csak egy tipp: a szervező dönti el, hogy egy esemény teljesült-e.
        </p>
      </footer>
    </div>
  );
}

function formatAuthError(err: unknown): string {
  if (!err) return "Ismeretlen hiba.";
  if (typeof err === "object" && err !== null) {
    const e = err as { code?: string; message?: string };
    if (e.code === "auth/operation-not-allowed") {
      return "A Google-bejelentkezés nincs engedélyezve a Firebase projekten.";
    }
    if (e.code === "auth/unauthorized-domain") {
      return "Ez a domain nincs engedélyezve a Firebase Auth beállításaiban.";
    }
    if (e.code === "auth/popup-blocked") {
      return "A böngésző blokkolta a bejelentkezési popupot.";
    }
    if (e.message) return `${e.message}${e.code ? ` (${e.code})` : ""}`;
  }
  return String(err);
}
