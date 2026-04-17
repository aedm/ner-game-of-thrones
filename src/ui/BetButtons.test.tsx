import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { BetButtons } from "./BetButtons";
import type { Bet } from "../lib/types";

function makeBet(choice: "yes" | "no"): Bet {
  return {
    eventId: "e1",
    userId: "u1",
    choice,
    createdAt: 0,
    awardedPoints: null,
  };
}

describe("BetButtons", () => {
  it("renders yes/no buttons when no bet yet", () => {
    render(<BetButtons myBet={null} disabled={false} onBet={vi.fn()} />);
    expect(screen.getByTestId("bet-yes")).toBeEnabled();
    expect(screen.getByTestId("bet-no")).toBeEnabled();
  });

  it("calls onBet with the clicked choice", async () => {
    const onBet = vi.fn().mockResolvedValue(undefined);
    render(<BetButtons myBet={null} disabled={false} onBet={onBet} />);
    await userEvent.click(screen.getByTestId("bet-yes"));
    expect(onBet).toHaveBeenCalledWith("yes");
    await userEvent.click(screen.getByTestId("bet-no"));
    expect(onBet).toHaveBeenCalledWith("no");
  });

  it("shows the existing bet and hides buttons", () => {
    render(
      <BetButtons myBet={makeBet("yes")} disabled={false} onBet={vi.fn()} />
    );
    expect(screen.queryByTestId("bet-yes")).toBeNull();
    expect(screen.getByText(/Igen/)).toBeInTheDocument();
  });

  it("disables buttons when disabled prop is true", () => {
    render(<BetButtons myBet={null} disabled={true} onBet={vi.fn()} />);
    expect(screen.getByTestId("bet-yes")).toBeDisabled();
    expect(screen.getByTestId("bet-no")).toBeDisabled();
  });

  it("shows an error message when onBet throws", async () => {
    const onBet = vi.fn().mockRejectedValue(new Error("Nem szabad!"));
    render(<BetButtons myBet={null} disabled={false} onBet={onBet} />);
    await userEvent.click(screen.getByTestId("bet-yes"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Nem szabad!");
  });
});
