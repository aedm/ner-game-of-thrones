import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import type { User } from "firebase/auth";
import { Header } from "./Header";

function fakeUser(overrides: Partial<User> = {}): User {
  return {
    uid: "u1",
    displayName: "Ned Stark",
    email: "ned@winterfell.example",
    photoURL: "https://example.com/ned.png",
    ...overrides,
  } as User;
}

describe("Header", () => {
  it("shows a sign-in button when no user is present", async () => {
    const onSignIn = vi.fn();
    render(
      <Header
        user={null}
        isOrganizer={false}
        onSignIn={onSignIn}
        onSignOut={vi.fn()}
      />
    );
    const button = screen.getByRole("button", {
      name: /Belépés Google-fiókkal/,
    });
    await userEvent.click(button);
    expect(onSignIn).toHaveBeenCalledTimes(1);
  });

  it("renders the user's name when signed in", () => {
    render(
      <Header
        user={fakeUser()}
        isOrganizer={false}
        onSignIn={vi.fn()}
        onSignOut={vi.fn()}
      />
    );
    expect(screen.getByTestId("user-name")).toHaveTextContent("Ned Stark");
    expect(screen.queryByTestId("organizer-badge")).toBeNull();
  });

  it("shows the organizer badge for organizers", () => {
    render(
      <Header
        user={fakeUser()}
        isOrganizer={true}
        onSignIn={vi.fn()}
        onSignOut={vi.fn()}
      />
    );
    expect(screen.getByTestId("organizer-badge")).toBeInTheDocument();
  });

  it("calls onSignOut when the sign-out button is clicked", async () => {
    const onSignOut = vi.fn();
    render(
      <Header
        user={fakeUser()}
        isOrganizer={false}
        onSignIn={vi.fn()}
        onSignOut={onSignOut}
      />
    );
    await userEvent.click(screen.getByRole("button", { name: /Kilépés/ }));
    expect(onSignOut).toHaveBeenCalledTimes(1);
  });

  it("falls back to email when displayName is missing", () => {
    render(
      <Header
        user={fakeUser({ displayName: null })}
        isOrganizer={false}
        onSignIn={vi.fn()}
        onSignOut={vi.fn()}
      />
    );
    expect(screen.getByTestId("user-name")).toHaveTextContent(
      "ned@winterfell.example"
    );
  });
});
