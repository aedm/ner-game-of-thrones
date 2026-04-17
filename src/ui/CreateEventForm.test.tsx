import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { CreateEventForm } from "./CreateEventForm";

describe("CreateEventForm", () => {
  it("submits a trimmed title and description", async () => {
    const onCreate = vi.fn().mockResolvedValue(undefined);
    render(<CreateEventForm onCreate={onCreate} />);
    await userEvent.type(
      screen.getByTestId("event-title-input"),
      "  Lesz újabb esküvő?  "
    );
    await userEvent.type(
      screen.getByTestId("event-description-input"),
      "Részletek..."
    );
    await userEvent.click(screen.getByTestId("create-event-submit"));
    expect(onCreate).toHaveBeenCalledWith({
      title: "  Lesz újabb esküvő?  ",
      description: "Részletek...",
    });
  });

  it("shows a validation error for whitespace-only titles", async () => {
    const onCreate = vi.fn();
    render(<CreateEventForm onCreate={onCreate} />);
    await userEvent.type(screen.getByTestId("event-title-input"), "   ");
    await userEvent.click(screen.getByTestId("create-event-submit"));
    expect(await screen.findByRole("alert")).toHaveTextContent(/cím/);
    expect(onCreate).not.toHaveBeenCalled();
  });

  it("clears the fields after a successful submit", async () => {
    const onCreate = vi.fn().mockResolvedValue(undefined);
    render(<CreateEventForm onCreate={onCreate} />);
    await userEvent.type(screen.getByTestId("event-title-input"), "Újabb csata?");
    await userEvent.click(screen.getByTestId("create-event-submit"));
    expect(screen.getByTestId("event-title-input")).toHaveValue("");
  });

  it("surfaces errors from onCreate", async () => {
    const onCreate = vi.fn().mockRejectedValue(new Error("Hálózati hiba"));
    render(<CreateEventForm onCreate={onCreate} />);
    await userEvent.type(screen.getByTestId("event-title-input"), "Cím");
    await userEvent.click(screen.getByTestId("create-event-submit"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Hálózati hiba");
  });
});
