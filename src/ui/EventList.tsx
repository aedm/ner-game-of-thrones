import type { ReactNode } from "react";
import type { BettingEvent } from "../lib/types";

interface EventListProps {
  events: BettingEvent[];
  loading: boolean;
  renderEvent: (event: BettingEvent) => ReactNode;
}

export function EventList({ events, loading, renderEvent }: EventListProps) {
  const open = events.filter((e) => e.status === "open");
  const resolved = events.filter((e) => e.status === "resolved");

  if (loading) {
    return <p className="muted">Események betöltése...</p>;
  }

  if (events.length === 0) {
    return (
      <p className="muted" data-testid="no-events">
        Még nincsenek események. A szervező hamarosan kiír párat.
      </p>
    );
  }

  return (
    <div className="event-list">
      <section aria-label="Nyitott események">
        <h2>Nyitott események ({open.length})</h2>
        {open.length === 0 ? (
          <p className="muted">Jelenleg nincs nyitott esemény.</p>
        ) : (
          <div className="event-grid">{open.map(renderEvent)}</div>
        )}
      </section>
      <section aria-label="Lezárt események">
        <h2>Lezárt események ({resolved.length})</h2>
        {resolved.length === 0 ? (
          <p className="muted">Még nincs lezárt esemény.</p>
        ) : (
          <div className="event-grid">{resolved.map(renderEvent)}</div>
        )}
      </section>
    </div>
  );
}
