import { useEffect, useState } from "react";
import { Boxes, CreditCard, FileText, Globe2, Languages, Package, Receipt, Truck, Users } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import { getDashboardStats } from "../services/dashboardService";
import { getErrorMessage } from "../services/errorService";
import { useNotification } from "../context/NotificationContext";

function AdminDashboardPage() {
  const { notify } = useNotification();
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);

  async function loadStats() {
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
    loadStats();
  }, []);

  return (
    <section>
      <PageHeader title="Panel administrativo" subtitle="Resumen general de la plataforma internacional" />
      {loading ? (
        <div className="loading-card">Cargando informacion...</div>
      ) : (
        <div className="stats-grid">
          <StatCard title="Usuarios" value={stats.total_usuarios} icon={<Users />} />
          <StatCard title="Clientes" value={stats.total_clientes} icon={<Users />} />
          <StatCard title="Categorias" value={stats.total_categorias} icon={<Boxes />} />
          <StatCard title="Productos" value={stats.total_productos} icon={<Package />} />
          <StatCard title="Monedas" value={stats.total_monedas} icon={<Globe2 />} />
          <StatCard title="Idiomas" value={stats.total_idiomas} icon={<Languages />} />
          <StatCard title="Pedidos" value={stats.total_pedidos} icon={<Receipt />} />
          <StatCard title="Pedidos pagados" value={stats.pedidos_pagados} icon={<Receipt />} />
          <StatCard title="Pagos aprobados" value={stats.pagos_aprobados} icon={<CreditCard />} />
          <StatCard title="Envios entregados" value={stats.envios_entregados} icon={<Truck />} />
          <StatCard title="Facturas" value={stats.total_facturas} icon={<FileText />} />
          <StatCard title="Facturas emitidas" value={stats.facturas_emitidas} icon={<FileText />} />
        </div>
      )}
    </section>
  );
}

export default AdminDashboardPage;
