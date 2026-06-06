import { useEffect, useState } from "react";
import { Bell, Boxes, CreditCard, FileText, Globe2, Package, Receipt, Shield, ShoppingCart, Truck, Users } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import { getDashboardStats } from "../services/dashboardService";
import { getErrorMessage } from "../services/errorService";
import { useToast } from "../context/ToastContext.jsx";
import { getCurrentRole } from "../services/authService";

function DashboardPage({ mode }) {
  const { notify } = useToast();
  const rol = getCurrentRole();
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(rol === "ADMIN");

  async function load() {
    if (rol !== "ADMIN") return;
    try {
      setLoading(true);
      const data = await getDashboardStats();
      setStats(data);
    } catch (error) {
      notify("error", getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  if (rol !== "ADMIN") {
    const title = mode === "warehouse" ? "Panel de almacen" : mode === "logistics" ? "Panel de logistica" : "Panel de cliente";
    const subtitle = mode === "warehouse" ? "Preparacion de pedidos y control de stock" : mode === "logistics" ? "Seguimiento de envios y entregas" : "Catalogo, carrito, pedidos, pagos, envios y facturas";
    return (
      <section>
        <PageHeader title={title} subtitle={subtitle} />
        <div className="info-panel">
          <h3>Bienvenido</h3>
          <p>Usa el menu lateral para acceder a las funciones disponibles para tu rol.</p>
        </div>
      </section>
    );
  }

  return (
    <section>
      <PageHeader title="Panel administrativo" subtitle="Resumen general del comercio internacional" />
      {loading ? (
        <div className="loading-card">Cargando datos...</div>
      ) : (
        <div className="stats-grid">
          <StatCard title="Usuarios" value={stats.total_usuarios} icon={<Users />} />
          <StatCard title="Clientes" value={stats.total_clientes} icon={<Users />} />
          <StatCard title="Paises" value={stats.total_paises} icon={<Globe2 />} />
          <StatCard title="Productos" value={stats.total_productos} icon={<Package />} />
          <StatCard title="Stock bajo" value={stats.productos_stock_bajo} icon={<Boxes />} />
          <StatCard title="Carritos" value={stats.total_carritos} icon={<ShoppingCart />} />
          <StatCard title="Pedidos" value={stats.total_pedidos} icon={<Receipt />} />
          <StatCard title="Pagados" value={stats.pedidos_pagados} icon={<Receipt />} />
          <StatCard title="Pagos aprobados" value={stats.pagos_aprobados} icon={<CreditCard />} />
          <StatCard title="Envios" value={stats.total_envios} icon={<Truck />} />
          <StatCard title="Facturas" value={stats.total_facturas} icon={<FileText />} />
          <StatCard title="Notificaciones" value={stats.notificaciones_no_leidas} icon={<Bell />} />
          <StatCard title="Auditorias" value={stats.total_auditorias} icon={<Shield />} />
        </div>
      )}
    </section>
  );
}

export default DashboardPage;
