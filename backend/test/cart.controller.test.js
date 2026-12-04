import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  addCartItem,
  getCart,
  updateCartItemQuantity,
} from "../src/controller/cart.controller.js";

const mocks = vi.hoisted(() => ({
  drinkFind: vi.fn(),
  toppingFind: vi.fn(),
}));

vi.mock("../src/model/drink.model.js", () => ({
  default: { find: mocks.drinkFind },
}));

vi.mock("../src/model/topping.model.js", () => ({
  default: { find: mocks.toppingFind },
}));

const response = () => ({
  status: vi.fn().mockReturnThis(),
  json: vi.fn().mockReturnThis(),
});

const session = () => ({
  cart: [],
  save: vi.fn((callback) => callback(null)),
});

beforeEach(() => {
  vi.clearAllMocks();
});

describe("cart controller", () => {
  it("returns an empty cart successfully", async () => {
    const res = response();

    await getCart({ session: session() }, res, vi.fn());

    expect(res.json).toHaveBeenCalledWith({
      items: [],
      totalQuantity: 0,
      totalPrice: 0,
    });
  });

  it("rejects a null cart item body", async () => {
    const res = response();

    await addCartItem({ body: null, session: session() }, res, vi.fn());

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({ error: "Invalid cart item." });
  });

  it("updates one cart item's quantity", async () => {
    const cartSession = session();
    cartSession.cart = [
      {
        cartItemId: "cart-item-1",
        drinkId: "507f1f77bcf86cd799439011",
        quantity: 2,
        sugar: "Full",
        ice: "Normal",
        toppingIds: [],
      },
    ];
    mocks.drinkFind.mockResolvedValue([]);
    mocks.toppingFind.mockResolvedValue([]);
    const res = response();

    await updateCartItemQuantity(
      {
        body: { quantity: 1 },
        params: { cartItemId: "cart-item-1" },
        session: cartSession,
      },
      res,
      vi.fn(),
    );

    expect(cartSession.cart[0].quantity).toBe(1);
    expect(cartSession.save).toHaveBeenCalledOnce();
    expect(res.json).toHaveBeenCalledWith(
      expect.objectContaining({ totalQuantity: 1 }),
    );
  });

  it("rejects quantity updates that exceed the cart limit", async () => {
    const cartSession = session();
    cartSession.cart = [
      { cartItemId: "cart-item-1", quantity: 2 },
      { cartItemId: "cart-item-2", quantity: 3 },
    ];
    const res = response();

    await updateCartItemQuantity(
      {
        body: { quantity: 3 },
        params: { cartItemId: "cart-item-1" },
        session: cartSession,
      },
      res,
      vi.fn(),
    );

    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith({
      error: "Cart cannot contain more than 5 drinks.",
    });
    expect(cartSession.cart[0].quantity).toBe(2);
    expect(cartSession.save).not.toHaveBeenCalled();
  });
});
