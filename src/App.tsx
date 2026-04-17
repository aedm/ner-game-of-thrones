import { signInWithGoogle, signOutUser } from "./lib/auth";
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

  const handleSignIn = () =>
    signInWithGoogle(auth, googleProvider).catch((err) => {
      console.error("Sign-in failed", err);
    });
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
