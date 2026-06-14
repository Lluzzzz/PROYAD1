import { Navigate, Route, Routes } from "react-router-dom";
import AppLayout from "./layouts/AppLayout";
import LoginPage from "./pages/LoginPage";
import GenericPage from "./pages/GenericPages";
import PanelPage from "./pages/PanelPage";
import AnalyticsPage from "./pages/AnalyticsPage";
import CatalogPage from "./pages/CatalogPage";
import CartPage from "./pages/CartPage";
import ReportsPage from "./pages/ReportsPage";
import InvoicesPage from "./pages/InvoicesPage";
import ShippingPage from "./pages/ShippingPage";
import ReturnsPage from "./pages/ReturnsPage";
import RefundsPage from "./pages/RefundsPage";
import { AddressesPage, AuditsPage, NotificationsPage, OrdersPage, PaymentsPage } from "./pages/SimplePages";
import ErrorBoundary from "./components/ErrorBoundary";
import { getRole, getUser } from "./services/authService";

function PrivateRoute({ children, roles }) {
  const user = getUser();
  const role = getRole(user);
  if (!localStorage.getItem("token")) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(role)) return <Navigate to={role === "CLIENTE" ? "/catalog" : "/admin"} replace />;
  return children;
}

export default function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<PrivateRoute><AppLayout /></PrivateRoute>}>
          <Route index element={<Navigate to="/admin" replace />} />
          <Route path="admin" element={<PanelPage />} />
          <Route path="analytics" element={<PrivateRoute roles={["ADMIN"]}><AnalyticsPage /></PrivateRoute>} />
          <Route path="users" element={<PrivateRoute roles={["ADMIN"]}><GenericPage type="users" /></PrivateRoute>} />
          <Route path="countries" element={<PrivateRoute roles={["ADMIN"]}><GenericPage type="countries" /></PrivateRoute>} />
          <Route path="categories" element={<PrivateRoute roles={["ADMIN"]}><GenericPage type="categories" /></PrivateRoute>} />
          <Route path="currencies" element={<PrivateRoute roles={["ADMIN"]}><GenericPage type="currencies" /></PrivateRoute>} />
          <Route path="languages" element={<PrivateRoute roles={["ADMIN"]}><GenericPage type="languages" /></PrivateRoute>} />
          <Route path="products" element={<PrivateRoute roles={["ADMIN","ALMACEN"]}><GenericPage type="products" /></PrivateRoute>} />
          <Route path="tax-rules" element={<PrivateRoute roles={["ADMIN"]}><GenericPage type="taxRules" /></PrivateRoute>} />
          <Route path="shipping-rules" element={<PrivateRoute roles={["ADMIN"]}><GenericPage type="shippingRules" /></PrivateRoute>} />
          <Route path="exchange-rates" element={<PrivateRoute roles={["ADMIN"]}><GenericPage type="exchangeRates" /></PrivateRoute>} />
          <Route path="translations" element={<PrivateRoute roles={["ADMIN"]}><GenericPage type="translations" /></PrivateRoute>} />
          <Route path="catalog" element={<CatalogPage />} />
          <Route path="cart" element={<PrivateRoute roles={["CLIENTE"]}><CartPage /></PrivateRoute>} />
          <Route path="addresses" element={<PrivateRoute roles={["CLIENTE"]}><AddressesPage /></PrivateRoute>} />
          <Route path="orders" element={<OrdersPage />} />
          <Route path="payments" element={<PaymentsPage />} />
          <Route path="shippings" element={<ShippingPage />} />
          <Route path="incidents" element={<ShippingPage incidentsOnly />} />
          <Route path="invoices" element={<InvoicesPage />} />
          <Route path="returns" element={<ReturnsPage />} />
          <Route path="refunds" element={<PrivateRoute roles={["ADMIN"]}><RefundsPage /></PrivateRoute>} />
          <Route path="reports" element={<PrivateRoute roles={["ADMIN"]}><ReportsPage /></PrivateRoute>} />
          <Route path="audits" element={<PrivateRoute roles={["ADMIN"]}><AuditsPage /></PrivateRoute>} />
          <Route path="notifications" element={<NotificationsPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ErrorBoundary>
  );
}
