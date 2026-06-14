import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { BarChart3, Bell, Boxes, FileText, Globe2, Languages, LogOut, Package, Receipt, RefreshCcw, Shield, ShoppingCart, Truck, Users, Wallet, RotateCcw, DollarSign, MapPin, Tags, Percent, LineChart, MessageSquare } from "lucide-react";
import { getRole, getUser, logout } from "../services/authService";
import { useI18n } from "../i18n/useI18n";

const icons = { panel: BarChart3, analytics: LineChart, users: Users, countries: Globe2, categories: Tags, currencies: Wallet, languages: Languages, products: Package, catalog: Boxes, cart: ShoppingCart, addresses: MapPin, orders: Receipt, payments: DollarSign, shippings: Truck, incidents: Shield, invoices: FileText, returns: RotateCcw, refunds: RefreshCcw, reports: FileText, audits: Shield, notifications: Bell, tax: Percent, exchange: LineChart, translations: MessageSquare };
const allItems = [
  ["/admin", "panel", ["ADMIN"]], ["/analytics", "analytics", ["ADMIN"]], ["/users", "users", ["ADMIN"]], ["/countries", "countries", ["ADMIN"]], ["/categories", "categories", ["ADMIN"]], ["/currencies", "currencies", ["ADMIN"]], ["/languages", "languages", ["ADMIN"]], ["/products", "products", ["ADMIN", "ALMACEN"]], ["/catalog", "catalog", ["ADMIN", "CLIENTE"]], ["/tax-rules", "tax", ["ADMIN"]], ["/shipping-rules", "shippings", ["ADMIN"]], ["/exchange-rates", "exchange", ["ADMIN"]], ["/translations", "translations", ["ADMIN"]], ["/cart", "cart", ["CLIENTE"]], ["/addresses", "addresses", ["CLIENTE"]], ["/orders", "orders", ["ADMIN", "CLIENTE", "ALMACEN"]], ["/payments", "payments", ["ADMIN", "CLIENTE"]], ["/shippings", "shippings", ["ADMIN", "CLIENTE", "LOGISTICA"]], ["/incidents", "incidents", ["ADMIN", "LOGISTICA"]], ["/invoices", "invoices", ["ADMIN", "CLIENTE"]], ["/returns", "returns", ["ADMIN", "CLIENTE"]], ["/refunds", "refunds", ["ADMIN"]], ["/reports", "reports", ["ADMIN"]], ["/audits", "audits", ["ADMIN"]], ["/notifications", "notifications", ["ADMIN", "CLIENTE", "ALMACEN", "LOGISTICA"]]
];

export default function AppLayout() {
  const user = getUser();
  const role = getRole(user);
  const nav = useNavigate();
  const { lang, setLang, t } = useI18n();
  const items = allItems.filter(([, , roles]) => roles.includes(role));
  const exit = () => { logout(); nav("/login"); };
  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand"><div className="logo">G</div><div><h2>Global Commerce</h2><p>International Hub</p></div></div>
        <nav>{items.map(([path, key]) => { const Icon = icons[key] || BarChart3; return <NavLink key={path} to={path}><Icon size={20}/><span>{t(key)}</span></NavLink>; })}</nav>
        <div className="userCard"><div className="avatar">{(user?.nombre || user?.correo || "U")[0]}</div><div><h3>{user?.nombre || "Usuario"}</h3><p>{role}</p></div></div>
        <button className="logout" onClick={exit}><LogOut size={18}/>{t("logout")}</button>
      </aside>
      <main className="main">
        <header className="topbar"><div><h2>{user?.nombre || "Usuario"}</h2><p>{user?.correo}</p></div><select value={lang} onChange={(e) => setLang(e.target.value)}><option>ES</option><option>EN</option><option>PT</option><option>FR</option></select></header>
        <Outlet />
      </main>
    </div>
  );
}
