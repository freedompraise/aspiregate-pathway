import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/exchangeRate", async () => {
  const actual = await vi.importActual<typeof import("@/lib/exchangeRate")>("@/lib/exchangeRate");
  return {
    ...actual,
    getUsdToNgnRate: () => Promise.resolve(1332.6841),
  };
});

vi.mock("@/lib/sanityClient", () => ({
  isSanityConfigured: () => false,
  sanityClient: { fetch: vi.fn() },
}));

import { TestVoucherOffers } from "./TestVoucherOffers";

function fillContact() {
  fireEvent.change(screen.getByLabelText(/full name/i), { target: { value: "Ada Lovelace" } });
  fireEvent.change(screen.getByLabelText(/^email$/i), { target: { value: "ada@example.com" } });
  fireEvent.change(screen.getByLabelText(/whatsapp number/i), { target: { value: "+2348012345678" } });
}

afterEach(() => {
  vi.restoreAllMocks();
  delete window.PaystackPop;
});

describe("TestVoucherOffers", () => {
  it("shows the dollar price and sends the naira amount only on WhatsApp", async () => {
    const openSpy = vi.spyOn(window, "open").mockImplementation(() => null);
    render(<TestVoucherOffers />);

    expect(screen.getAllByText("$157.50").length).toBeGreaterThan(0);
    expect(screen.queryByText(/₦/)).not.toBeInTheDocument();

    fireEvent.click(screen.getAllByRole("button", { name: /book this test/i })[0]);

    expect(await screen.findByRole("button", { name: "Pay $157.50" })).toBeInTheDocument();
    expect(screen.queryByText(/₦/)).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /having trouble paying/i }));

    expect(await screen.findByText("5601831405")).toBeInTheDocument();
    expect(screen.getByText("Pay $157.50 into this account")).toBeInTheDocument();
    expect(screen.queryByText(/₦/)).not.toBeInTheDocument();
    expect(screen.getByText("Fidelity Bank")).toBeInTheDocument();
    expect(screen.getByText("AspireGate Services LTD")).toBeInTheDocument();

    fillContact();
    fireEvent.change(screen.getByLabelText(/what went wrong/i), { target: { value: "My card was declined" } });
    fireEvent.click(screen.getByRole("button", { name: /send on whatsapp/i }));

    expect(openSpy).toHaveBeenCalled();
    const url = String(openSpy.mock.calls[0]?.[0]);
    const message = decodeURIComponent(url);
    expect(url).toContain("https://wa.me/2348121722035?text=");
    expect(message).toContain("Ada Lovelace");
    expect(message).toContain("5601831405");
    expect(message).toContain("₦216,195");
    expect(screen.getByRole("link", { name: /open whatsapp again/i })).toHaveAttribute("href", url);
  });

  it("starts payment on the server and opens Paystack with the access code", async () => {
    const resumeTransaction = vi.fn((_code: string, callbacks: { onSuccess?: (t: { reference: string }) => void }) =>
      callbacks.onSuccess?.({ reference: "AG-pte-core-ref" }),
    );
    window.PaystackPop = vi.fn(() => ({ resumeTransaction })) as unknown as typeof window.PaystackPop;
    const fetchSpy = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ accessCode: "acc_123", reference: "AG-pte-core-ref", amountNgn: 216195 }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    render(<TestVoucherOffers />);
    fireEvent.click(screen.getAllByRole("button", { name: /book this test/i })[0]);
    fillContact();
    fireEvent.click(await screen.findByRole("button", { name: "Pay $157.50" }));

    await waitFor(() => expect(resumeTransaction).toHaveBeenCalled());
    const checkoutCall = fetchSpy.mock.calls.find(([url]) => url === "/api/voucher-checkout");
    expect(JSON.parse(String(checkoutCall?.[1]?.body))).toMatchObject({
      testId: "pte-core",
      fullName: "Ada Lovelace",
      email: "ada@example.com",
    });
    expect(resumeTransaction.mock.calls[0][0]).toBe("acc_123");
    expect(await screen.findByText("AG-pte-core-ref")).toBeInTheDocument();
  });
});
