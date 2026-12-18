import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { TouchFeedback } from "./TouchFeedback";

function touch(target: Element, type: "pointerdown" | "pointerup" | "pointercancel") {
  const event = Object.assign(new Event(type, { bubbles: true }), {
    pointerType: "touch", isPrimary: true, button: 0, pointerId: 1,
  });
  fireEvent(target, event);
}

it("shows feedback on touch-down and clears it on release or scroll cancellation", () => {
  const { unmount } = render(<>
    <TouchFeedback />
    <button type="button"><span>Choose an organ</span></button>
    <button type="button" disabled>Loading</button>
  </>);
  const label = screen.getByText("Choose an organ");
  const control = screen.getByRole("button", { name: "Choose an organ" });

  touch(label, "pointerdown");
  expect(control).toHaveAttribute("data-touch-pressed");
  touch(label, "pointerup");
  expect(control).not.toHaveAttribute("data-touch-pressed");

  touch(label, "pointerdown");
  touch(label, "pointercancel");
  expect(control).not.toHaveAttribute("data-touch-pressed");

  const disabled = screen.getByRole("button", { name: "Loading" });
  touch(disabled, "pointerdown");
  expect(disabled).not.toHaveAttribute("data-touch-pressed");
  unmount();
});
