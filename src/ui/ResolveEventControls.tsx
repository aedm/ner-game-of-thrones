import { useState } from "react";
import type { BetChoice, BettingEvent } from "../lib/types";

interface ResolveEventControlsProps {
  event: BettingEvent;
  onResolve: (outcome: BetChoice) => Promise<void>;
  onDelete: () => Promise<void>;
}

export function ResolveEventControls({
  event,
  onResolve,
  onDelete,
}: ResolveEventControlsProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(action: () => Promise<void>) {
    setPending(true);
    setError(null);
    try {
      await action();
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setPending(false);
    }
  }

  if (event.status === "resolved") return null;

  return (
    <div className="organizer-controls" data-testid="organizer-controls">
      <p className="controls-label">Szervezői vezérlés:</p>
      <button
        type="button"
        disabled={pending}
        onClick={() => run(() => onResolve("yes"))}
        data-testid="resolve-yes"
      >
        Teljesült (Igen)
      </button>
      <button
        type="button"
        disabled={pending}
        onClick={() => run(() => onResolve("no"))}
        data-testid="resolve-no"
      >
        Nem teljesült
      </button>
      <button
        type="button"
        className="danger"
        disabled={pending}
        onClick={() => run(onDelete)}
        data-testid="delete-event"
      >
        Törlés
      </button>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
