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
  { value: "loyal_customers", label: "Clientes fieles" },
  { value: "best_selling_products", label: "Productos mas vendidos" },
  { value: "most_returned_products", label: "Productos mas devueltos" },
  { value: "sales_by_month", label: "Ventas por mes" },
  { value: "orders_by_status", label: "Pedidos por estado" },
  { value: "payments_by_status", label: "Pagos por estado" },
  { value: "shippings_by_status", label: "Envios por estado" },
  { value: "returns_by_status", label: "Devoluciones por estado" },
  { value: "refunds_by_status", label: "Reembolsos por estado" },
  { value: "shipping_incidents", label: "Incidencias logisticas" },
  { value: "low_stock_products", label: "Productos con bajo stock" }
];

export const shippingStatus = [
  "SIN_GUIA",
  "GUIA_GENERADA",
  "RECOGIDO_POR_OPERADOR",
  "EN_TRANSITO",
  "EN_ADUANA",
  "RETENIDO",
  "EN_REPARTO",
  "ENTREGADO",
  "NO_ENTREGADO",
  "DEVUELTO"
].map((value) => ({ value, label: value }));

export const incidentTypes = [
  "PAQUETE_RETENIDO",
  "DIRECCION_INCORRECTA",
  "DEMORA_OPERADOR",
  "PRODUCTO_DANADO",
  "CLIENTE_AUSENTE",
  "PEDIDO_DEVUELTO"
].map((value) => ({ value, label: value }));

export const returnStatus = [
  "SOLICITADA",
  "EN_REVISION",
  "APROBADA",
  "RECHAZADA",
  "PRODUCTO_RECIBIDO",
  "REEMBOLSADA",
  "CERRADA"
].map((value) => ({ value, label: value }));

export const refundStatus = [
  "PENDIENTE",
  "APROBADO",
  "RECHAZADO",
  "PROCESADO"
].map((value) => ({ value, label: value }));
