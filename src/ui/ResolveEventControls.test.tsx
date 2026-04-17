import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ResolveEventControls } from "./ResolveEventControls";
import type { BettingEvent } from "../lib/types";

function makeEvent(overrides: Partial<BettingEvent> = {}): BettingEvent {
  return {
    id: "e1",
    title: "Title",
    description: "",
    createdAt: 0,
    createdBy: "admin",
    status: "open",
    outcome: null,
    resolvedAt: null,
    resolvedBy: null,
    ...overrides,
  };
}

describe("ResolveEventControls", () => {
  it("calls onResolve with 'yes' when teljesült clicked", async () => {
    const onResolve = vi.fn().mockResolvedValue(undefined);
    render(
      <ResolveEventControls
        event={makeEvent()}
        onResolve={onResolve}
        onDelete={vi.fn()}
      />
    );
    await userEvent.click(screen.getByTestId("resolve-yes"));
    expect(onResolve).toHaveBeenCalledWith("yes");
  });

  it("calls onResolve with 'no' when nem teljesült clicked", async () => {
    const onResolve = vi.fn().mockResolvedValue(undefined);
    render(
      <ResolveEventControls
        event={makeEvent()}
        onResolve={onResolve}
        onDelete={vi.fn()}
      />
    );
    await userEvent.click(screen.getByTestId("resolve-no"));
    expect(onResolve).toHaveBeenCalledWith("no");
  });

  it("calls onDelete when the delete button is clicked", async () => {
    const onDelete = vi.fn().mockResolvedValue(undefined);
    render(
      <ResolveEventControls
        event={makeEvent()}
        onResolve={vi.fn()}
        onDelete={onDelete}
      />
    );
    await userEvent.click(screen.getByTestId("delete-event"));
    expect(onDelete).toHaveBeenCalled();
  });

  it("does not render for resolved events", () => {
    const { container } = render(
      <ResolveEventControls
        event={makeEvent({ status: "resolved", outcome: "yes" })}
        onResolve={vi.fn()}
        onDelete={vi.fn()}
      />
    );
    expect(container).toBeEmptyDOMElement();
  });

  it("surfaces errors from the action handlers", async () => {
    const onResolve = vi.fn().mockRejectedValue(new Error("Nem enged a DB"));
    render(
      <ResolveEventControls
        event={makeEvent()}
        onResolve={onResolve}
        onDelete={vi.fn()}
      />
    );
    await userEvent.click(screen.getByTestId("resolve-yes"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Nem enged a DB");
  });
});
