import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { LoginView } from "./LoginView";

describe("LoginView", () => {
  it("renders the sign-in CTA", () => {
    render(<LoginView onSignIn={vi.fn()} />);
    expect(
      screen.getByRole("heading", { name: /Üdv a fogadási játékban!/ })
    ).toBeInTheDocument();
  });

  it("invokes onSignIn when the button is clicked", async () => {
    const onSignIn = vi.fn();
    render(<LoginView onSignIn={onSignIn} />);
    await userEvent.click(
      screen.getByRole("button", { name: /Belépés Google-fiókkal/ })
    );
    expect(onSignIn).toHaveBeenCalledTimes(1);
  });
});
