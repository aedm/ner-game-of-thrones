import type { Bet, BetChoice, BettingEvent } from "../lib/types";
import { countBetSplit } from "../lib/scoring";
import { BetButtons } from "./BetButtons";
import { ResolveEventControls } from "./ResolveEventControls";

interface EventCardProps {
  event: BettingEvent;
  myBet: Bet | null;
  bets: Bet[];
  isOrganizer: boolean;
  isSignedIn: boolean;
  onBet: (choice: BetChoice) => Promise<void>;
  onResolve: (outcome: BetChoice) => Promise<void>;
  onDelete: () => Promise<void>;
}

export function EventCard({
  event,
  myBet,
  bets,
  isOrganizer,
  isSignedIn,
  onBet,
  onResolve,
  onDelete,
}: EventCardProps) {
  const split = countBetSplit(bets);
  const resolved = event.status === "resolved";
  const myResult =
    resolved && myBet && event.outcome
      ? myBet.choice === event.outcome
      : null;

  return (
    <article
      className={`event-card${resolved ? " resolved" : ""}`}
      data-testid={`event-${event.id}`}
    >
      <header>
        <h3>{event.title}</h3>
        {resolved && event.outcome && (
          <span
            className={`badge outcome-${event.outcome}`}
            data-testid="event-outcome"
          >
            {event.outcome === "yes" ? "Teljesült" : "Nem teljesült"}
          </span>
        )}
      </header>
      {event.description && <p className="event-desc">{event.description}</p>}
      <dl className="bet-stats">
        <div>
          <dt>Igen</dt>
          <dd>{split.yes}</dd>
        </div>
        <div>
          <dt>Nem</dt>
          <dd>{split.no}</dd>
        </div>
      </dl>

      {!resolved && isSignedIn && (
        <BetButtons myBet={myBet} disabled={false} onBet={onBet} />
      )}
      {resolved && myBet && (
        <p className="my-result" data-testid="my-result">
          Tipped: <strong>{myBet.choice === "yes" ? "Igen" : "Nem"}</strong>
          {myResult === true && <span className="correct"> – +1 pont!</span>}
          {myResult === false && <span className="wrong"> – nem jött be.</span>}
        </p>
      )}
      {resolved && !myBet && (
        <p className="my-result muted">Nem fogadtál erre az eseményre.</p>
      )}

      {isOrganizer && (
        <ResolveEventControls
          event={event}
          onResolve={onResolve}
          onDelete={onDelete}
        />
      )}
    </article>
  );
}
