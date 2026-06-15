import { useEffect, useState } from "react";
import { BarChart3, Boxes, CreditCard, FileText, Package, RefreshCw, RotateCcw, ShoppingCart, Truck, Users } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import DataTable from "../components/DataTable.jsx";
import StatCard from "../components/StatCard.jsx";
import { analyticsService } from "../services/analyticsService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { formatDate, formatMoney, normalizeList } from "../utils/formatters";

const sections = [
  { key: "loyalCustomers", title: "Clientes fieles", loader: analyticsService.loyalCustomers, columns: [
    { key: "nombre", label: "Cliente" }, { key: "correo", label: "Correo" }, { key: "cantidad_pedidos", label: "Pedidos" }, { key: "total_gastado", label: "Total", render: (row) => formatMoney(row.total_gastado) }, { key: "ultima_compra", label: "Ultima compra", render: (row) => formatDate(row.ultima_compra) }
  ]},
  { key: "bestSellingProducts", title: "Productos mas vendidos", loader: analyticsService.bestSellingProducts, columns: [
    { key: "producto__sku", label: "SKU" }, { key: "producto__nombre", label: "Producto" }, { key: "cantidad_vendida", label: "Cantidad" }, { key: "total_vendido", label: "Total", render: (row) => formatMoney(row.total_vendido) }
  ]},
  { key: "mostReturnedProducts", title: "Productos mas devueltos", loader: analyticsService.mostReturnedProducts, columns: [
    { key: "detalle__producto__sku", label: "SKU" }, { key: "detalle__producto__nombre", label: "Producto" }, { key: "cantidad_devuelta", label: "Devueltos" }, { key: "total_estimado", label: "Monto", render: (row) => formatMoney(row.total_estimado) }
  ]},
  { key: "salesByMonth", title: "Ventas por mes", loader: analyticsService.salesByMonth, columns: [
    { key: "mes", label: "Mes", render: (row) => formatDate(row.mes) }, { key: "cantidad", label: "Pedidos" }, { key: "total", label: "Total", render: (row) => formatMoney(row.total) }
  ]},
  { key: "ordersByStatus", title: "Pedidos por estado", loader: analyticsService.ordersByStatus, columns: [
    { key: "estado", label: "Estado" }, { key: "cantidad", label: "Cantidad" }, { key: "total", label: "Total", render: (row) => formatMoney(row.total) }
  ]},
  { key: "paymentsByStatus", title: "Pagos por estado", loader: analyticsService.paymentsByStatus, columns: [
    { key: "estado", label: "Estado" }, { key: "cantidad", label: "Cantidad" }, { key: "total", label: "Total", render: (row) => formatMoney(row.total) }
  ]},
  { key: "shippingsByStatus", title: "Envios por estado", loader: analyticsService.shippingsByStatus, columns: [
    { key: "estado", label: "Estado" }, { key: "cantidad", label: "Cantidad" }
  ]},
  { key: "returnsByStatus", title: "Devoluciones por estado", loader: analyticsService.returnsByStatus, columns: [
    { key: "estado", label: "Estado" }, { key: "cantidad", label: "Cantidad" }, { key: "total_estimado", label: "Monto", render: (row) => formatMoney(row.total_estimado) }
  ]},
  { key: "refundsByStatus", title: "Reembolsos por estado", loader: analyticsService.refundsByStatus, columns: [
    { key: "estado", label: "Estado" }, { key: "cantidad", label: "Cantidad" }, { key: "total", label: "Total", render: (row) => formatMoney(row.total) }
  ]},
  { key: "shippingIncidentsByType", title: "Incidencias logisticas", loader: analyticsService.shippingIncidentsByType, columns: [
    { key: "tipo", label: "Tipo" }, { key: "resuelta", label: "Resuelta", render: (row) => row.resuelta ? "Si" : "No" }, { key: "cantidad", label: "Cantidad" }
  ]},
  { key: "lowStockProducts", title: "Productos con bajo stock", loader: analyticsService.lowStockProducts, columns: [
    { key: "sku", label: "SKU" }, { key: "nombre", label: "Producto" }, { key: "stock", label: "Stock" }, { key: "stock_minimo", label: "Minimo" }
  ]}
];

function AnalyticsPage() {
  const { notify } = useToast();
  const [summary, setSummary] = useState({});
  const [active, setActive] = useState(sections[0].key);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  async function loadSummary() {
    try {
      setSummary(await analyticsService.summary());
    } catch (error) {
      notify("error", getErrorMessage(error));
    }
  }

  async function loadSection(key = active) {
    const section = sections.find((item) => item.key === key);
    if (!section) return;
    try {
      setLoading(true);
      setRows(normalizeList(await section.loader()));
    } catch (error) {
      notify("error", getErrorMessage(error));
      setRows([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadSummary(); }, []);
  useEffect(() => { loadSection(active); }, [active]);

  const current = sections.find((item) => item.key === active) || sections[0];

  return (
    <section>
      <PageHeader title="Estadisticas" subtitle="Indicadores, ranking y analisis operativo" action={<button className="btn primary" onClick={() => { loadSummary(); loadSection(); }}><RefreshCw size={18} />Actualizar</button>} />
      <div className="stats-grid">
        <StatCard title="Clientes" value={summary.total_clientes} icon={<Users />} />
        <StatCard title="Usuarios" value={summary.total_usuarios} icon={<Users />} />
        <StatCard title="Productos" value={summary.total_productos} icon={<Package />} />
        <StatCard title="Pedidos" value={summary.total_pedidos} icon={<ShoppingCart />} />
        <StatCard title="Ventas" value={formatMoney(summary.total_ventas)} icon={<BarChart3 />} />
        <StatCard title="Pagos aprobados" value={summary.pagos_aprobados} icon={<CreditCard />} />
        <StatCard title="Envios" value={summary.total_envios} icon={<Truck />} />
        <StatCard title="Facturas" value={summary.total_facturas} icon={<FileText />} />
        <StatCard title="Devoluciones" value={summary.total_devoluciones} icon={<RotateCcw />} />
        <StatCard title="Reembolsos" value={summary.total_reembolsos} icon={<CreditCard />} />
        <StatCard title="Monto reembolsado" value={formatMoney(summary.monto_reembolsado)} icon={<RotateCcw />} />
        <StatCard title="Stock bajo" value={summary.productos_stock_bajo} icon={<Boxes />} />
      </div>
      <div className="tabs">
        {sections.map((item) => <button key={item.key} className={active === item.key ? "active" : ""} onClick={() => setActive(item.key)}>{item.title}</button>)}
      </div>
      {loading ? <div className="loading-card">Cargando datos...</div> : <DataTable columns={current.columns} rows={rows} />}
    </section>
  );
}

export default AnalyticsPage;
