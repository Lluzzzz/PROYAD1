import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
import AnalyticsPage from "./pages/AnalyticsPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import MainLayout from "./layouts/MainLayout.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import RoleRoute from "./routes/RoleRoute.jsx";
import AddressPage from "./pages/AddressPage.jsx";
import ProductCatalogPage from "./pages/ProductCatalogPage.jsx";
import CartPage from "./pages/CartPage.jsx";
import OrderPage from "./pages/OrderPage.jsx";
import PaymentPage from "./pages/PaymentPage.jsx";
import ShippingPage from "./pages/ShippingPage.jsx";
import ShippingIncidentPage from "./pages/ShippingIncidentPage.jsx";
import InvoicePage from "./pages/InvoicePage.jsx";
import ReportPage from "./pages/ReportPage.jsx";
import AuditPage from "./pages/AuditPage.jsx";
import NotificationPage from "./pages/NotificationPage.jsx";
import ReturnsPage from "./pages/ReturnsPage.jsx";
import RefundsPage from "./pages/RefundsPage.jsx";
import { UserPage, CountryPage, CategoryPage, CurrencyPage, LanguagePage, ProductAdminPage, ProductTranslationPage, TaxRulePage, ShippingRulePage, ExchangeRateHistoryPage } from "./pages/AdminPages.jsx";

function AdminOnly({ children }) { return <ProtectedRoute><RoleRoute roles={["ADMIN"]}><MainLayout>{children}</MainLayout></RoleRoute></ProtectedRoute>; }
function ClientOnly({ children }) { return <ProtectedRoute><RoleRoute roles={["CLIENTE"]}><MainLayout>{children}</MainLayout></RoleRoute></ProtectedRoute>; }
function LogisticsOnly({ children }) { return <ProtectedRoute><RoleRoute roles={["ADMIN", "LOGISTICA"]}><MainLayout>{children}</MainLayout></RoleRoute></ProtectedRoute>; }
function AdminClient({ children }) { return <ProtectedRoute><RoleRoute roles={["ADMIN", "CLIENTE"]}><MainLayout>{children}</MainLayout></RoleRoute></ProtectedRoute>; }
function AdminWarehouse({ children }) { return <ProtectedRoute><RoleRoute roles={["ADMIN", "ALMACEN"]}><MainLayout>{children}</MainLayout></RoleRoute></ProtectedRoute>; }
function AnyRole({ children }) { return <ProtectedRoute><MainLayout>{children}</MainLayout></ProtectedRoute>; }

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/admin" element={<AdminOnly><DashboardPage /></AdminOnly>} />
      <Route path="/analytics" element={<AdminOnly><AnalyticsPage /></AdminOnly>} />
      <Route path="/client" element={<ClientOnly><DashboardPage mode="client" /></ClientOnly>} />
      <Route path="/logistics" element={<ProtectedRoute><RoleRoute roles={["LOGISTICA"]}><MainLayout><DashboardPage mode="logistics" /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/warehouse" element={<ProtectedRoute><RoleRoute roles={["ALMACEN"]}><MainLayout><DashboardPage mode="warehouse" /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/users" element={<AdminOnly><UserPage /></AdminOnly>} />
      <Route path="/countries" element={<AdminOnly><CountryPage /></AdminOnly>} />
      <Route path="/categories" element={<AdminOnly><CategoryPage /></AdminOnly>} />
      <Route path="/currencies" element={<AdminOnly><CurrencyPage /></AdminOnly>} />
      <Route path="/languages" element={<AdminOnly><LanguagePage /></AdminOnly>} />
      <Route path="/admin-products" element={<AdminWarehouse><ProductAdminPage /></AdminWarehouse>} />
      <Route path="/translations" element={<AdminOnly><ProductTranslationPage /></AdminOnly>} />
      <Route path="/tax-rules" element={<AdminOnly><TaxRulePage /></AdminOnly>} />
      <Route path="/shipping-rules" element={<AdminOnly><ShippingRulePage /></AdminOnly>} />
      <Route path="/exchange-rates" element={<AdminOnly><ExchangeRateHistoryPage /></AdminOnly>} />
      <Route path="/products" element={<AnyRole><ProductCatalogPage /></AnyRole>} />
      <Route path="/cart" element={<ClientOnly><CartPage /></ClientOnly>} />
      <Route path="/addresses" element={<AdminClient><AddressPage /></AdminClient>} />
      <Route path="/orders" element={<AnyRole><OrderPage /></AnyRole>} />
      <Route path="/payments" element={<AdminClient><PaymentPage /></AdminClient>} />
      <Route path="/shippings" element={<AnyRole><ShippingPage /></AnyRole>} />
      <Route path="/shipping-incidents" element={<LogisticsOnly><ShippingIncidentPage /></LogisticsOnly>} />
      <Route path="/invoices" element={<AdminClient><InvoicePage /></AdminClient>} />
      <Route path="/returns" element={<AdminClient><ReturnsPage /></AdminClient>} />
      <Route path="/refunds" element={<AdminOnly><RefundsPage /></AdminOnly>} />
      <Route path="/reports" element={<AdminOnly><ReportPage /></AdminOnly>} />
      <Route path="/audits" element={<AdminOnly><AuditPage /></AdminOnly>} />
      <Route path="/notifications" element={<AnyRole><NotificationPage /></AnyRole>} />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
