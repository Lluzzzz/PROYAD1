import api from "./api";
import { createCrudService } from "./crudService";

export const userService = createCrudService("users/");
export const addressService = createCrudService("addresses/");
export const cartService = createCrudService("cart/");
export const cartItemService = createCrudService("cart-items/");
export const orderService = createCrudService("orders/");
export const paymentService = createCrudService("payments/");
export const shippingService = createCrudService("shippings/");
export const shippingIncidentService = createCrudService("shipping-incidents/");
export const invoiceService = createCrudService("invoices/");
export const returnService = createCrudService("returns/");
export const refundService = createCrudService("refunds/");
export const notificationService = createCrudService("notifications/");
export const auditService = createCrudService("audits/");

export async function checkout(data) {
  const response = await api.post("checkout/", data);
  return response.data;
}

export async function downloadInvoice(id) {
  const response = await api.get(`invoices/${id}/download/`, { responseType: "blob" });
  return response.data;
}

export async function downloadReport(format, type) {
  const response = await api.get(`reports/${format}/?type=${type}`, { responseType: "blob" });
  return response.data;
}
