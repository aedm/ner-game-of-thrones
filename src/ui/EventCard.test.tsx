import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { EventCard } from "./EventCard";
import type { Bet, BettingEvent } from "../lib/types";

function makeEvent(overrides: Partial<BettingEvent> = {}): BettingEvent {
  return {
    id: "e1",
    title: "Lesz-e sárkány?",
    description: "A kérdés súlyos.",
    createdAt: 0,
    createdBy: "admin",
    status: "open",
    outcome: null,
    resolvedAt: null,
    resolvedBy: null,
    ...overrides,
  };
}

function makeBet(overrides: Partial<Bet> = {}): Bet {
  return {
    eventId: "e1",
    userId: "u1",
    choice: "yes",
    createdAt: 0,
    awardedPoints: null,
    ...overrides,
  };
}

const baseProps = {
  myBet: null,
  bets: [] as Bet[],
  isOrganizer: false,
  isSignedIn: true,
  onBet: vi.fn(),
  onResolve: vi.fn(),
  onDelete: vi.fn(),
};

describe("EventCard", () => {
  it("renders title and description", () => {
    render(<EventCard {...baseProps} event={makeEvent()} />);
    expect(screen.getByText("Lesz-e sárkány?")).toBeInTheDocument();
    expect(screen.getByText("A kérdés súlyos.")).toBeInTheDocument();
  });

  it("shows yes/no split counts", () => {
    const bets = [
      makeBet({ userId: "u1", choice: "yes" }),
      makeBet({ userId: "u2", choice: "yes" }),
      makeBet({ userId: "u3", choice: "no" }),
    ];
    render(<EventCard {...baseProps} event={makeEvent()} bets={bets} />);
    const stats = screen.getAllByRole("definition");
    expect(stats[0]).toHaveTextContent("2");
    expect(stats[1]).toHaveTextContent("1");
  });

  it("hides bet buttons when not signed in", () => {
    render(
      <EventCard {...baseProps} event={makeEvent()} isSignedIn={false} />
    );
    expect(screen.queryByTestId("bet-yes")).toBeNull();
  });

  it("shows organizer controls for organizers on open events", () => {
    render(
      <EventCard {...baseProps} event={makeEvent()} isOrganizer={true} />
    );
    expect(screen.getByTestId("organizer-controls")).toBeInTheDocument();
  });

  it("forwards bet clicks to onBet", async () => {
    const onBet = vi.fn().mockResolvedValue(undefined);
    render(
      <EventCard {...baseProps} event={makeEvent()} onBet={onBet} />
    );
    await userEvent.click(screen.getByTestId("bet-yes"));
    expect(onBet).toHaveBeenCalledWith("yes");
  });

  it("shows the outcome badge for resolved events", () => {
    const resolved = makeEvent({ status: "resolved", outcome: "yes" });
    render(<EventCard {...baseProps} event={resolved} />);
    expect(screen.getByTestId("event-outcome")).toHaveTextContent("Teljesült");
  });

  it("marks the player's correct bet as a win", () => {
    const resolved = makeEvent({ status: "resolved", outcome: "yes" });
    render(
      <EventCard
        {...baseProps}
        event={resolved}
        myBet={makeBet({ choice: "yes", awardedPoints: 1 })}
      />
    );
    expect(screen.getByTestId("my-result")).toHaveTextContent("+1 pont!");
  });

  it("marks the player's losing bet", () => {
    const resolved = makeEvent({ status: "resolved", outcome: "no" });
    render(
      <EventCard
        {...baseProps}
        event={resolved}
        myBet={makeBet({ choice: "yes", awardedPoints: 0 })}
      />
    );
    expect(screen.getByTestId("my-result")).toHaveTextContent("nem jött be");
  });

  it("says the player did not bet when they have no bet on a resolved event", () => {
    const resolved = makeEvent({ status: "resolved", outcome: "no" });
    render(<EventCard {...baseProps} event={resolved} />);
    expect(screen.getByText(/Nem fogadtál/)).toBeInTheDocument();
  });
});
