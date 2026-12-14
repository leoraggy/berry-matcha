import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  sendMail: vi.fn(),
  createTransport: vi.fn(),
}));

vi.mock("nodemailer", () => ({
  default: {
    createTransport: mocks.createTransport,
  },
}));

import { sendOrderEmail } from "../src/config/nodemail.js";

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv("SMTP_HOST", "smtp.example.com");
  vi.stubEnv("SMTP_PORT", "587");
  vi.stubEnv("SMTP_USER", "owner@example.com");
  vi.stubEnv("SMTP_PASS", "password");
  mocks.createTransport.mockReturnValue({ sendMail: mocks.sendMail });
  mocks.sendMail.mockResolvedValue({});
});

describe("sendOrderEmail", () => {
  it("sends a blind copy to the SMTP account", async () => {
    const order = {
      _id: "order-1",
      email: "customer@example.com",
      name: "Customer",
      location: "Main Street",
      locationAddress: "1 Main Street",
      totalPrice: 6,
      pickupDate: new Date("2026-12-13T00:00:00.000Z"),
      pickupTime: "14:30",
      drinks: [],
    };

    await sendOrderEmail(order);

    expect(mocks.sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: "customer@example.com",
        bcc: "owner@example.com",
      }),
    );
  });

  it("does not add the owner as a duplicate recipient", async () => {
    const order = {
      _id: "order-1",
      email: "OWNER@example.com",
      name: "Owner",
      location: "Main Street",
      locationAddress: "1 Main Street",
      totalPrice: 6,
      pickupDate: new Date("2026-12-13T00:00:00.000Z"),
      pickupTime: "14:30",
      drinks: [],
    };

    await sendOrderEmail(order);

    const [message] = mocks.sendMail.mock.calls[0];
    expect(message).not.toHaveProperty("bcc");
  });
});
