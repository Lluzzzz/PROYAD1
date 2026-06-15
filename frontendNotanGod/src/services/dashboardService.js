import api from "./api";
import { createCrudService } from "./crudService";

export const auditService = createCrudService("audits/");
export const notificationService = createCrudService("notifications/");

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

export async function getDashboardStats() {
  return requestFallback([
    async () => (await api.get("analytics/summary/")).data,
    async () => (await api.get("dashboard/stats/")).data
  ]);
}

export async function markAllNotificationsRead() {
  return requestFallback([
    async () => (await api.post("notifications/mark-all-read/")).data,
    async () => ({ detail: "No disponible" })
  ]);
}
