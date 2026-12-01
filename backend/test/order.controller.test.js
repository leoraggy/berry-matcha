import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  createOrder,
  getAllOrders,
  getCalendarOrders,
} from "../src/controller/order.controller.js";

const mocks = vi.hoisted(() => ({
  find: vi.fn(),
  constructor: vi.fn(),
}));

vi.mock("../src/model/order.model.js", () => ({
  default: class Order {
    constructor(data) {
      return mocks.constructor(data);
    }

    static find(...args) {
      return mocks.find(...args);
    }
  },
}));

const response = () => ({
  status: vi.fn().mockReturnThis(),
  json: vi.fn().mockReturnThis(),
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("order controller", () => {
  it("returns orders successfully", async () => {
    const orders = [{ name: "Customer" }];
    mocks.find.mockResolvedValue(orders);
    const res = response();

    await getAllOrders(null, res);

    expect(res.json).toHaveBeenCalledWith(orders);
  });

  it("returns pickup events in calendar format", async () => {
    const orders = [
      {
        _id: "order-1",
        name: "Customer",
        pickupDate: new Date("2026-01-02T00:00:00.000Z"),
        pickupTime: "09:00",
        location: "Ellensburg",
        drinks: [{ quantity: 2, name: "Matcha" }],
        status: "paid",
      },
    ];
    const query = {
      sort: vi.fn().mockReturnThis(),
      lean: vi.fn().mockResolvedValue(orders),
    };
    mocks.find.mockReturnValue(query);
    const res = response();

    await getCalendarOrders(null, res);

    const [events] = res.json.mock.calls[0];
    expect(mocks.find).toHaveBeenCalledWith(
      {},
      {
        name: 1,
        pickupDate: 1,
        pickupTime: 1,
        location: 1,
        drinks: 1,
        status: 1,
      },
    );
    expect(query.sort).toHaveBeenCalledWith({ pickupDate: 1 });
    expect(events).toEqual([
      {
        start: new Date("2026-01-02T17:00:00.000Z"),
        end: new Date("2026-01-02T17:30:00.000Z"),
        title: "Customer - Ellensburg (9:00)",
        orderId: "order-1",
        status: "paid",
        drinkSummary: "2x Matcha",
      },
    ]);
  });

  it("reports a null create body as a model validation error", async () => {
    const error = new Error("Order data is required.");
    mocks.constructor.mockImplementation(() => ({
      save: vi.fn().mockRejectedValue(error),
    }));
    const res = response();

    await createOrder({ body: null }, res);

    expect(mocks.constructor).toHaveBeenCalledWith(null);
    expect(res.status).toHaveBeenCalledWith(404);
    expect(res.json).toHaveBeenCalledWith({ message: error.message });
  });
});
