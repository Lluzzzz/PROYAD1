import api from "./api";
import { createCrudService } from "./crudService";

export const addressService = createCrudService("addresses/");
export const orderService = createCrudService("orders/");

function normalizeCart(data) {
  if (Array.isArray(data)) return data[0] || { items: [] };
  if (Array.isArray(data?.results)) return data.results[0] || { items: [] };
  return data || { items: [] };
}

async function requestFallback(requests) {
  let lastError;
  for (const request of requests) {
    try {
      return await request();
    } catch (error) {
      lastError = error;
      const status = error?.response?.status;
      if (status !== 404 && status !== 405) throw error;
    }
  }
  throw lastError;
}

export async function getMyCart() {
  const data = await requestFallback([
    async () => (await api.get("cart/")).data,
    async () => (await api.get("cart/my-cart/")).data
  ]);
  return normalizeCart(data);
}

export async function setCartCurrency(moneda) {
  return requestFallback([
    async () => (await api.post("cart/set-currency/", { moneda })).data,
    async () => ({ moneda })
  ]);
}

export async function addCartItem(producto, cantidad) {
  return requestFallback([
    async () => (await api.post("cart-items/", { producto, cantidad })).data,
    async () => (await api.post("cart/add-item/", { producto, cantidad })).data
  ]);
}

export async function updateCartItem(item, cantidad) {
  return requestFallback([
    async () => (await api.patch(`cart-items/${item}/`, { cantidad })).data,
    async () => (await api.post("cart/update-item/", { item, cantidad })).data
  ]);
}

export async function removeCartItem(item) {
  return requestFallback([
    async () => (await api.delete(`cart-items/${item}/`)).data,
    async () => (await api.post("cart/remove-item/", { item })).data
  ]);
}

export async function clearCart(cartId) {
  return requestFallback([
    async () => cartId ? (await api.delete(`cart/${cartId}/`)).data : Promise.reject({ response: { status: 404 } }),
    async () => (await api.post("cart/clear/")).data
  ]);
}

export async function checkout(payload) {
  return requestFallback([
    async () => (await api.post("checkout/", payload)).data,
    async () => (await api.post("orders/checkout/", payload)).data
  ]);
}
