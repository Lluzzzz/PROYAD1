import { useEffect, useState } from "react";
import { analytics } from "../services/analyticsService";
import DataTable from "../components/DataTable";
import { listData, errorMessage } from "../services/api";

const loaders = {
  loyalCustomers: ["Clientes fieles", analytics.loyalCustomers],
  bestSellingProducts: ["Productos mas vendidos", analytics.bestSellingProducts],
  mostReturnedProducts: ["Productos mas devueltos", analytics.mostReturnedProducts],
  salesByMonth: ["Ventas por mes", analytics.salesByMonth],
  ordersByStatus: ["Pedidos por estado", analytics.ordersByStatus],
  paymentsByStatus: ["Pagos por estado", analytics.paymentsByStatus],
  shippingsByStatus: ["Envios por estado", analytics.shippingsByStatus],
  returnsByStatus: ["Devoluciones por estado", analytics.returnsByStatus],
  refundsByStatus: ["Reembolsos por estado", analytics.refundsByStatus],
  shippingIncidentsByType: ["Incidencias logisticas", analytics.shippingIncidentsByType],
  lowStockProducts: ["Stock bajo", analytics.lowStockProducts]
};
export default function AnalyticsPage() {
  const [section, setSection] = useState("loyalCustomers");
  const [rows, setRows] = useState([]);
  const [error, setError] = useState("");
  useEffect(() => { loaders[section][1]().then(d => { setRows(listData(d)); setError(""); }).catch(e => setError(errorMessage(e))); }, [section]);
  const columns = rows[0] ? Object.keys(rows[0]) : ["id", "nombre", "total"];
  return <section className="page"><h1>Estadisticas</h1><div className="tabs">{Object.entries(loaders).map(([key, [label]]) => <button key={key} className={section===key?"active":""} onClick={()=>setSection(key)}>{label}</button>)}</div>{error && <div className="alert">{error}</div>}<DataTable rows={rows} columns={columns}/></section>;
}
