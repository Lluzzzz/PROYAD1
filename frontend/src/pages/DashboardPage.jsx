import { useEffect, useState } from "react";
import { BarChart3, Bell, Boxes, CreditCard, FileText, Package, Receipt, RotateCcw, Shield, ShoppingCart, Truck, Users } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import { analyticsService } from "../services/analyticsService";
import { getDashboardStats } from "../services/dashboardService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { formatMoney } from "../utils/formatters";

function DashboardPage({ mode = "admin" }) {
  const { notify } = useToast();
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(false);

  async function load() {
    try {
      setLoading(true);
      try {
        setStats(await analyticsService.summary());
      } catch {
        setStats(await getDashboardStats());
      }
    } catch (error) {
      notify("error", getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  if (mode !== "admin") {
    const title = mode === "warehouse" ? "Panel de almacen" : mode === "logistics" ? "Panel de logistica" : "Panel de cliente";
    const subtitle = mode === "warehouse" ? "Preparacion de pedidos y control de stock" : mode === "logistics" ? "Seguimiento de envios e incidencias" : "Catalogo, carrito, pedidos, pagos, envios y facturas";
    return (
      <section>
        <PageHeader title={title} subtitle={subtitle} />
        <div className="info-panel">
          <h3>Bienvenido a Global Commerce Hub</h3>
          <p>Usa el menu lateral para acceder a las funciones disponibles para tu rol.</p>
        </div>
      </section>
    );
  }

  return (
    <section>
      <PageHeader title="Panel administrativo" subtitle="Resumen general del comercio internacional" />
      {loading ? <div className="loading-card">Cargando datos...</div> : (
        <div className="stats-grid">
          <StatCard title="Usuarios" value={stats.total_usuarios} icon={<Users />} />
          <StatCard title="Clientes" value={stats.total_clientes} icon={<Users />} />
          <StatCard title="Productos" value={stats.total_productos} icon={<Package />} />
          <StatCard title="Stock bajo" value={stats.productos_stock_bajo} icon={<Boxes />} />
          <StatCard title="Pedidos" value={stats.total_pedidos} icon={<Receipt />} />
          <StatCard title="Ventas" value={formatMoney(stats.total_ventas)} icon={<BarChart3 />} />
          <StatCard title="Pagos" value={stats.total_pagos} icon={<CreditCard />} />
          <StatCard title="Pagos aprobados" value={stats.pagos_aprobados} icon={<CreditCard />} />
          <StatCard title="Envios" value={stats.total_envios} icon={<Truck />} />
          <StatCard title="Envios entregados" value={stats.envios_entregados} icon={<Truck />} />
          <StatCard title="Facturas" value={stats.total_facturas} icon={<FileText />} />
          <StatCard title="Devoluciones" value={stats.total_devoluciones} icon={<RotateCcw />} />
          <StatCard title="Reembolsos" value={stats.total_reembolsos} icon={<ShoppingCart />} />
          <StatCard title="Monto reembolsado" value={formatMoney(stats.monto_reembolsado)} icon={<RotateCcw />} />
          <StatCard title="Notificaciones" value={stats.notificaciones_no_leidas} icon={<Bell />} />
          <StatCard title="Auditoria" value={stats.total_auditorias} icon={<Shield />} />
        </div>
      )}
    </section>
  );
}

export default DashboardPage;
