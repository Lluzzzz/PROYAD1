import api from "./api";
import { createCrudService } from "./crudService";

export const addressService = createCrudService("addresses/");
export const cartItemService = createCrudService("cart-items/");

export const orderService = {
  ...createCrudService("orders/"),

  async action(id, action) {
    const response = await api.post(`orders/${id}/${action}/`);
    return response.data;
  },

  async prepare(id) {
    const response = await api.post(`orders/${id}/prepare/`);
    return response.data;
  },

  async dispatch(id) {
    const response = await api.post(`orders/${id}/dispatch/`);
    return response.data;
  },

  async deliver(id) {
    const response = await api.post(`orders/${id}/deliver/`);
    return response.data;
  },

  async cancel(id) {
    const response = await api.post(`orders/${id}/cancel/`);
    return response.data;
  }
};

export async function getMyCart() {
  const response = await api.get("cart/");
  return response.data;
}

export async function addCartItem(producto, cantidad) {
  const response = await api.post("cart-items/", { producto, cantidad });
  return response.data;
}

export async function updateCartItem(item, cantidad) {
  const response = await api.patch(`cart-items/${item}/`, { cantidad });
  return response.data;
}

export async function removeCartItem(item) {
  const response = await api.delete(`cart-items/${item}/`);
  return response.data;
}

export async function clearCart(items = []) {
  await Promise.all(items.map((item) => api.delete(`cart-items/${item.id}/`)));
  return { detail: "Carrito vaciado" };
}

export async function checkout(payload) {
  const response = await api.post("checkout/", payload);
  return response.data;
}

export async function setCartCurrency() {
  return { detail: "Moneda seleccionada" };
}