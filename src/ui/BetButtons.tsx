import { useState } from "react";
import type { Bet, BetChoice } from "../lib/types";

interface BetButtonsProps {
  myBet: Bet | null;
  disabled: boolean;
  onBet: (choice: BetChoice) => Promise<void>;
}

export function BetButtons({ myBet, disabled, onBet }: BetButtonsProps) {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleClick(choice: BetChoice) {
    setError(null);
    setPending(true);
    try {
      await onBet(choice);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setPending(false);
    }
  }

  if (myBet) {
    return (
      <div className="bet-box" data-testid="bet-box">
        <p className="bet-choice">
          Tipped: <strong>{myBet.choice === "yes" ? "Igen" : "Nem"}</strong>
        </p>
      </div>
    );
  }

  return (
    <div className="bet-box" data-testid="bet-box">
      <div className="bet-buttons">
        <button
          type="button"
          className="primary"
          disabled={disabled || pending}
          onClick={() => handleClick("yes")}
          data-testid="bet-yes"
        >
          Igen
        </button>
        <button
          type="button"
          className="secondary"
          disabled={disabled || pending}
          onClick={() => handleClick("no")}
          data-testid="bet-no"
        >
          Nem
        </button>
      </div>
      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
