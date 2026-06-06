import api from "./api";
import { createCrudService } from "./crudService";

export const addressService = createCrudService("addresses/");
export const orderService = createCrudService("orders/");

export async function getMyCart() {
  const response = await api.get("cart/my-cart/");
  return response.data;
}

export async function setCartCurrency(moneda) {
  const response = await api.post("cart/set-currency/", { moneda });
  return response.data;
}

export async function addCartItem(producto, cantidad) {
  const response = await api.post("cart/add-item/", { producto, cantidad });
  return response.data;
}

export async function updateCartItem(item, cantidad) {
  const response = await api.post("cart/update-item/", { item, cantidad });
  return response.data;
}

export async function removeCartItem(item) {
  const response = await api.post("cart/remove-item/", { item });
  return response.data;
}

export async function clearCart() {
  const response = await api.post("cart/clear/");
  return response.data;
}

export async function checkout(payload) {
  const response = await api.post("orders/checkout/", payload);
  return response.data;
}
