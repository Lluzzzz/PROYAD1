import api from "./api";

export const analytics = {
  summary: () => api.get("analytics/summary/").then(r => r.data),
  loyalCustomers: () => api.get("analytics/loyal-customers/").then(r => r.data),
  bestSellingProducts: () => api.get("analytics/best-selling-products/").then(r => r.data),
  mostReturnedProducts: () => api.get("analytics/most-returned-products/").then(r => r.data),
  salesByMonth: () => api.get("analytics/sales-by-month/").then(r => r.data),
  ordersByStatus: () => api.get("analytics/orders-by-status/").then(r => r.data),
  paymentsByStatus: () => api.get("analytics/payments-by-status/").then(r => r.data),
  shippingsByStatus: () => api.get("analytics/shippings-by-status/").then(r => r.data),
  returnsByStatus: () => api.get("analytics/returns-by-status/").then(r => r.data),
  refundsByStatus: () => api.get("analytics/refunds-by-status/").then(r => r.data),
  shippingIncidentsByType: () => api.get("analytics/shipping-incidents-by-type/").then(r => r.data),
  lowStockProducts: () => api.get("analytics/low-stock-products/").then(r => r.data)
};
