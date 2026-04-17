import type { User } from "firebase/auth";

interface HeaderProps {
  user: User | null;
  isOrganizer: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
}

export function Header({ user, isOrganizer, onSignIn, onSignOut }: HeaderProps) {
  return (
    <header className="app-header">
      <div className="brand">
        <h1>NER Game of Thrones</h1>
        <p className="tagline">Fogadások, amik bejönnek. Vagy nem.</p>
      </div>
      <div className="auth-box">
        {user ? (
          <>
            {user.photoURL && (
              <img
                className="avatar"
                src={user.photoURL}
                alt=""
                width={32}
                height={32}
              />
            )}
            <span className="user-name" data-testid="user-name">
              {user.displayName ?? user.email}
            </span>
            {isOrganizer && (
              <span className="badge badge-organizer" data-testid="organizer-badge">
                Szervező
              </span>
            )}
            <button type="button" onClick={onSignOut}>
              Kilépés
            </button>
          </>
        ) : (
          <button type="button" onClick={onSignIn}>
            Belépés Google-fiókkal
          </button>
        )}
      </div>
    </header>
  );
}
