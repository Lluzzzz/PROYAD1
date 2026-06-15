import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage.jsx";
import DashboardPage from "./pages/DashboardPage.jsx";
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
import ReturnPage from "./pages/ReturnPage.jsx";
import RefundPage from "./pages/RefundPage.jsx";
import InvoicePage from "./pages/InvoicePage.jsx";
import ReportPage from "./pages/ReportPage.jsx";
import AuditPage from "./pages/AuditPage.jsx";
import NotificationPage from "./pages/NotificationPage.jsx";
import { UserPage, CountryPage, CategoryPage, CurrencyPage, LanguagePage, ProductAdminPage, ProductTranslationPage, TaxRulePage, ShippingRulePage, ExchangeRateHistoryPage } from "./pages/AdminPages.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />

      <Route path="/admin" element={<ProtectedRoute><RoleRoute roles={["ADMIN"]}><MainLayout><DashboardPage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/client" element={<ProtectedRoute><RoleRoute roles={["CLIENTE"]}><MainLayout><DashboardPage mode="client" /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/logistics" element={<ProtectedRoute><RoleRoute roles={["LOGISTICA"]}><MainLayout><DashboardPage mode="logistics" /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/warehouse" element={<ProtectedRoute><RoleRoute roles={["ALMACEN"]}><MainLayout><DashboardPage mode="warehouse" /></MainLayout></RoleRoute></ProtectedRoute>} />

      <Route path="/users" element={<ProtectedRoute><RoleRoute roles={["ADMIN"]}><MainLayout><UserPage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/countries" element={<ProtectedRoute><RoleRoute roles={["ADMIN"]}><MainLayout><CountryPage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/categories" element={<ProtectedRoute><RoleRoute roles={["ADMIN"]}><MainLayout><CategoryPage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/currencies" element={<ProtectedRoute><RoleRoute roles={["ADMIN"]}><MainLayout><CurrencyPage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/languages" element={<ProtectedRoute><RoleRoute roles={["ADMIN"]}><MainLayout><LanguagePage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/admin-products" element={<ProtectedRoute><RoleRoute roles={["ADMIN", "ALMACEN"]}><MainLayout><ProductAdminPage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/translations" element={<ProtectedRoute><RoleRoute roles={["ADMIN"]}><MainLayout><ProductTranslationPage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/tax-rules" element={<ProtectedRoute><RoleRoute roles={["ADMIN"]}><MainLayout><TaxRulePage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/shipping-rules" element={<ProtectedRoute><RoleRoute roles={["ADMIN"]}><MainLayout><ShippingRulePage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/exchange-rates" element={<ProtectedRoute><RoleRoute roles={["ADMIN"]}><MainLayout><ExchangeRateHistoryPage /></MainLayout></RoleRoute></ProtectedRoute>} />

      <Route path="/products" element={<ProtectedRoute><MainLayout><ProductCatalogPage /></MainLayout></ProtectedRoute>} />
      <Route path="/cart" element={<ProtectedRoute><RoleRoute roles={["CLIENTE"]}><MainLayout><CartPage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/addresses" element={<ProtectedRoute><RoleRoute roles={["ADMIN", "CLIENTE"]}><MainLayout><AddressPage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/orders" element={<ProtectedRoute><RoleRoute roles={["ADMIN", "CLIENTE", "LOGISTICA", "ALMACEN"]}><MainLayout><OrderPage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/payments" element={<ProtectedRoute><RoleRoute roles={["ADMIN", "CLIENTE"]}><MainLayout><PaymentPage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/shippings" element={<ProtectedRoute><RoleRoute roles={["ADMIN", "CLIENTE", "LOGISTICA"]}><MainLayout><ShippingPage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/shipping-incidents" element={<ProtectedRoute><RoleRoute roles={["ADMIN", "LOGISTICA"]}><MainLayout><ShippingIncidentPage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/returns" element={<ProtectedRoute><RoleRoute roles={["ADMIN", "CLIENTE"]}><MainLayout><ReturnPage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/refunds" element={<ProtectedRoute><RoleRoute roles={["ADMIN"]}><MainLayout><RefundPage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/invoices" element={<ProtectedRoute><RoleRoute roles={["ADMIN", "CLIENTE"]}><MainLayout><InvoicePage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/reports" element={<ProtectedRoute><RoleRoute roles={["ADMIN"]}><MainLayout><ReportPage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/audits" element={<ProtectedRoute><RoleRoute roles={["ADMIN"]}><MainLayout><AuditPage /></MainLayout></RoleRoute></ProtectedRoute>} />
      <Route path="/notifications" element={<ProtectedRoute><MainLayout><NotificationPage /></MainLayout></ProtectedRoute>} />

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
