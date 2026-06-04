import { Link } from "react-router-dom";
import { CreditCard, MapPin, Package, Receipt, Truck } from "lucide-react";
import PageHeader from "../components/PageHeader.jsx";

function ClientDashboardPage() {
  const cards = [
    { to: "/products", label: "Ver catalogo", text: "Explora productos disponibles", icon: <Package /> },
    { to: "/addresses", label: "Mis direcciones", text: "Registra datos de entrega", icon: <MapPin /> },
    { to: "/orders", label: "Mis pedidos", text: "Revisa compras y estados", icon: <Receipt /> },
    { to: "/payments", label: "Mis pagos", text: "Consulta transacciones", icon: <CreditCard /> },
    { to: "/shippings", label: "Mis envios", text: "Sigue tus paquetes", icon: <Truck /> }
  ];

  return (
    <section>
      <PageHeader title="Panel de cliente" subtitle="Gestion de compras internacionales" />
      <div className="action-grid">
        {cards.map((card) => (
          <Link to={card.to} key={card.to} className="action-card">
            <div>{card.icon}</div>
            <h3>{card.label}</h3>
            <p>{card.text}</p>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default ClientDashboardPage;
