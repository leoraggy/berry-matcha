import { getCachedRequest, invalidateCachedRequests } from "./requestCache";

const CART_API_URL = "/api/cart";

const request = async (url, options = {}) => {
  const response = await fetch(url, {
    ...options,
    credentials: "include",
  });
  const data = await response.json();

  if (!response.ok) {
    throw new Error(
      data.error ||
        data.message ||
        `Request failed with status ${response.status}`,
    );
  }

  return data;
};

export const getCart = () =>
  getCachedRequest("cart:current", () => request(CART_API_URL), 10_000);

export const addCartItem = async (item) => {
  const result = await request(`${CART_API_URL}/items`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(item),
  });
  invalidateCachedRequests("cart:");
  return result;
};

export const removeCartItem = async (cartItemId) => {
  const result = await request(
    `${CART_API_URL}/items/${encodeURIComponent(cartItemId)}`,
    {
      method: "DELETE",
    },
  );
  invalidateCachedRequests("cart:");
  return result;
};

export const updateCartItemQuantity = async (cartItemId, quantity) => {
  const result = await request(
    `${CART_API_URL}/items/${encodeURIComponent(cartItemId)}`,
    {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ quantity }),
    },
  );
  invalidateCachedRequests("cart:");
  return result;
};
