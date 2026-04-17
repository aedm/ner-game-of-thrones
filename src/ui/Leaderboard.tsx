import type { LeaderboardEntry } from "../lib/types";

interface LeaderboardProps {
  entries: LeaderboardEntry[];
  currentUid: string | null;
  loading: boolean;
}

export function Leaderboard({
  entries,
  currentUid,
  loading,
}: LeaderboardProps) {
  return (
    <aside className="leaderboard" aria-label="Ranglista">
      <h2>Ranglista</h2>
      {loading && <p className="muted">Betöltés...</p>}
      {!loading && entries.length === 0 && (
        <p className="muted">Még senki nem szerzett pontot.</p>
      )}
      {!loading && entries.length > 0 && (
        <ol className="leaderboard-list">
          {entries.map((entry) => (
            <li
              key={entry.uid}
              className={entry.uid === currentUid ? "me" : ""}
              data-testid={`leaderboard-row-${entry.uid}`}
            >
              <span className="rank">#{entry.rank}</span>
              {entry.photoURL && (
                <img src={entry.photoURL} alt="" width={24} height={24} />
              )}
              <span className="name">{entry.displayName || "Névtelen"}</span>
              <span className="score">{entry.score} pont</span>
              <span className="bets muted">({entry.totalBets} tipp)</span>
            </li>
          ))}
        </ol>
      )}
    </aside>
  );
}
