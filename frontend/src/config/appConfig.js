export const API_BASE_URL = "http://127.0.0.1:8000/api/";

export const roleHomeMap = {
  ADMIN: "/admin",
  CLIENTE: "/client",
  LOGISTICA: "/logistics",
  ALMACEN: "/warehouse"
};

export const roleLabelMap = {
  ADMIN: "Administrador",
  CLIENTE: "Cliente",
  LOGISTICA: "Logistica",
  ALMACEN: "Almacen"
};

export const reportOptions = [
  { value: "summary", label: "Resumen general" },
  { value: "sales_by_country", label: "Ventas por pais" },
  { value: "sales_by_currency", label: "Ventas por moneda" },
  { value: "sales_by_product", label: "Ventas por producto" },
  { value: "orders_by_status", label: "Pedidos por estado" },
  { value: "payments_by_method", label: "Pagos por metodo" },
  { value: "shippings_by_status", label: "Envios por estado" },
  { value: "low_stock_products", label: "Productos con bajo stock" }
];

export const shippingStatus = [
  "SIN_GUIA",
  "PREPARADO",
  "DESPACHADO",
  "EN_TRANSITO",
  "RETENIDO",
  "ENTREGADO",
  "DEVUELTO"
].map((value) => ({ value, label: value }));
