import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EventList } from "./EventList";
import type { BettingEvent } from "../lib/types";

function makeEvent(overrides: Partial<BettingEvent>): BettingEvent {
  return {
    id: overrides.id ?? "e",
    title: overrides.title ?? "Title",
    description: "",
    createdAt: 0,
    createdBy: "admin",
    status: overrides.status ?? "open",
    outcome: overrides.outcome ?? null,
    resolvedAt: null,
    resolvedBy: null,
  };
}

describe("EventList", () => {
  it("shows loading state", () => {
    render(
      <EventList events={[]} loading={true} renderEvent={() => null} />
    );
    expect(screen.getByText(/betöltése/i)).toBeInTheDocument();
  });

  it("shows empty state when there are no events", () => {
    render(
      <EventList events={[]} loading={false} renderEvent={() => null} />
    );
    expect(screen.getByTestId("no-events")).toBeInTheDocument();
  });

  it("splits events into open and resolved sections", () => {
    const events = [
      makeEvent({ id: "o1", status: "open", title: "Nyitott 1" }),
      makeEvent({ id: "r1", status: "resolved", title: "Lezárt 1" }),
    ];
    render(
      <EventList
        events={events}
        loading={false}
        renderEvent={(e) => <div key={e.id}>{e.title}</div>}
      />
    );
    expect(screen.getByText(/Nyitott események \(1\)/)).toBeInTheDocument();
    expect(screen.getByText(/Lezárt események \(1\)/)).toBeInTheDocument();
    expect(screen.getByText("Nyitott 1")).toBeInTheDocument();
    expect(screen.getByText("Lezárt 1")).toBeInTheDocument();
  });

  it("handles sections with no events gracefully", () => {
    const events = [makeEvent({ id: "r1", status: "resolved", title: "R" })];
    render(
      <EventList
        events={events}
        loading={false}
        renderEvent={(e) => <div key={e.id}>{e.title}</div>}
      />
    );
    expect(screen.getByText(/Jelenleg nincs nyitott/)).toBeInTheDocument();
  });
});
