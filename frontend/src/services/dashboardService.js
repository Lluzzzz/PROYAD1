import api from "./api";
import { createCrudService } from "./crudService";

export const auditService = createCrudService("audits/");
export const notificationService = createCrudService("notifications/");

export async function getDashboardStats() {
  const response = await api.get("dashboard/stats/");
  return response.data;
}

export async function markAllNotificationsRead() {
  const response = await api.post("notifications/mark-all-read/");
  return response.data;
}
