import api from "./api";

async function get(path) {
  const response = await api.get(path);
  return response.data;
}

export const analyticsService = {
  summary: () => get("analytics/summary/"),
  loyalCustomers: () => get("analytics/loyal-customers/"),
  bestSellingProducts: () => get("analytics/best-selling-products/"),
  mostReturnedProducts: () => get("analytics/most-returned-products/"),
  salesByMonth: () => get("analytics/sales-by-month/"),
  ordersByStatus: () => get("analytics/orders-by-status/"),
  paymentsByStatus: () => get("analytics/payments-by-status/"),
  shippingsByStatus: () => get("analytics/shippings-by-status/"),
  returnsByStatus: () => get("analytics/returns-by-status/"),
  refundsByStatus: () => get("analytics/refunds-by-status/"),
  shippingIncidentsByType: () => get("analytics/shipping-incidents-by-type/"),
  lowStockProducts: () => get("analytics/low-stock-products/")
};
