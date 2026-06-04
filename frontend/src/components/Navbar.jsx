import { Link, NavLink, useNavigate } from "react-router-dom";
import { BarChart3, Boxes, CreditCard, FileText, Globe2, Languages, LogOut, MapPin, Package, Receipt, Shield, Truck, Users } from "lucide-react";
import { getCurrentRole, getCurrentUser, logout } from "../services/authService";
import { roleLabelMap } from "../config/appConfig";

function Navbar() {
  const navigate = useNavigate();
  const user = getCurrentUser();
  const rol = getCurrentRole();

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  const adminLinks = [
    { to: "/admin", label: "Dashboard", icon: <BarChart3 size={18} /> },
    { to: "/users", label: "Usuarios", icon: <Users size={18} /> },
    { to: "/categories", label: "Categorias", icon: <Boxes size={18} /> },
    { to: "/currencies", label: "Monedas", icon: <Globe2 size={18} /> },
    { to: "/languages", label: "Idiomas", icon: <Languages size={18} /> },
    { to: "/products", label: "Productos", icon: <Package size={18} /> },
    { to: "/orders", label: "Pedidos", icon: <Receipt size={18} /> },
    { to: "/payments", label: "Pagos", icon: <CreditCard size={18} /> },
    { to: "/shippings", label: "Envios", icon: <Truck size={18} /> },
    { to: "/invoices", label: "Facturas", icon: <FileText size={18} /> }
  ];

  const clientLinks = [
    { to: "/client", label: "Inicio", icon: <BarChart3 size={18} /> },
    { to: "/products", label: "Catalogo", icon: <Package size={18} /> },
    { to: "/addresses", label: "Direcciones", icon: <MapPin size={18} /> },
    { to: "/orders", label: "Pedidos", icon: <Receipt size={18} /> },
    { to: "/payments", label: "Pagos", icon: <CreditCard size={18} /> },
    { to: "/shippings", label: "Envios", icon: <Truck size={18} /> },
    { to: "/invoices", label: "Facturas", icon: <FileText size={18} /> }
  ];

  const logisticLinks = [
    { to: "/shippings", label: "Envios", icon: <Truck size={18} /> },
    { to: "/orders", label: "Pedidos", icon: <Receipt size={18} /> }
  ];

  const links = rol === "ADMIN" ? adminLinks : rol === "LOGISTICA" ? logisticLinks : clientLinks;

  return (
    <aside className="sidebar">
      <Link to={rol === "ADMIN" ? "/admin" : rol === "LOGISTICA" ? "/shippings" : "/client"} className="brand">
        <div className="brand-icon">
          <Shield size={25} />
        </div>
        <div>
          <h1>Global Commerce</h1>
          <span>International Hub</span>
        </div>
      </Link>

      <nav className="nav-list">
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} className={({ isActive }) => (isActive ? "nav-item active" : "nav-item")}>
            {link.icon}
            <span>{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-card">
          <div className="user-avatar">{user?.nombre?.charAt(0)?.toUpperCase() || "U"}</div>
          <div>
            <strong>{user?.nombre || "Usuario"}</strong>
            <span>{roleLabelMap[rol] || rol}</span>
          </div>
        </div>
        <button className="logout-button" type="button" onClick={handleLogout}>
          <LogOut size={18} />
          Salir
        </button>
      </div>
    </aside>
  );
}

export default Navbar;
