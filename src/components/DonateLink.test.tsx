import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { DonateLink } from "./DonateLink";

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
});

it("opens a one-time PayPal donation with a donor-chosen amount", () => {
  vi.stubEnv("NEXT_PUBLIC_PAYPAL_DONATION_RECIPIENT", "donations@example.test");
  render(<DonateLink locale="fr" />);

  const link = screen.getByRole("link", { name: /Faire un don via PayPal/ });
  const url = new URL(link.getAttribute("href")!);
  expect(url.origin + url.pathname).toBe("https://www.paypal.com/donate/");
  expect(url.searchParams.get("business")).toBe("donations@example.test");
  expect(url.searchParams.get("currency_code")).toBe("EUR");
  expect(url.searchParams.get("no_recurring")).toBe("1");
  expect(url.searchParams.has("amount")).toBe(false);
  expect(link).toHaveAttribute("target", "_blank");
  expect(link).toHaveAttribute("rel", "noopener noreferrer");
});

it("omits the link without a configured recipient", () => {
  vi.stubEnv("NEXT_PUBLIC_PAYPAL_DONATION_RECIPIENT", "");
  render(<DonateLink locale="en" />);
  expect(screen.queryByRole("link")).toBeNull();
});
