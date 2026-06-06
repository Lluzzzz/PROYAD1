import api from "./api";
import { createCrudService } from "./crudService";

export const invoiceService = createCrudService("invoices/");

export async function emitInvoice(pedido) {
  const response = await api.post("invoices/emit/", { pedido });
  return response.data;
}

export async function downloadInvoice(id) {
  const response = await api.get(`invoices/${id}/download/`, { responseType: "blob" });
  return response.data;
}
