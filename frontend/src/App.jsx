import { Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/LoginPage.jsx";
import AdminDashboardPage from "./pages/AdminDashboardPage.jsx";
import ClientDashboardPage from "./pages/ClientDashboardPage.jsx";
import UserPage from "./pages/UserPage.jsx";
import CategoryPage from "./pages/CategoryPage.jsx";
import CurrencyPage from "./pages/CurrencyPage.jsx";
import LanguagePage from "./pages/LanguagePage.jsx";
import ProductPage from "./pages/ProductPage.jsx";
import AddressPage from "./pages/AddressPage.jsx";
import OrderPage from "./pages/OrderPage.jsx";
import PaymentPage from "./pages/PaymentPage.jsx";
import ShippingPage from "./pages/ShippingPage.jsx";
import InvoicePage from "./pages/InvoicePage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import MainLayout from "./layouts/MainLayout.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";
import RoleRoute from "./routes/RoleRoute.jsx";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/admin"
        element={
          <ProtectedRoute>
            <RoleRoute roles={["ADMIN"]}>
              <MainLayout>
                <AdminDashboardPage />
              </MainLayout>
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/client"
        element={
          <ProtectedRoute>
            <RoleRoute roles={["CLIENTE"]}>
              <MainLayout>
                <ClientDashboardPage />
              </MainLayout>
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/users"
        element={
          <ProtectedRoute>
            <RoleRoute roles={["ADMIN"]}>
              <MainLayout>
                <UserPage />
              </MainLayout>
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/categories"
        element={
          <ProtectedRoute>
            <RoleRoute roles={["ADMIN"]}>
              <MainLayout>
                <CategoryPage />
              </MainLayout>
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/currencies"
        element={
          <ProtectedRoute>
            <RoleRoute roles={["ADMIN"]}>
              <MainLayout>
                <CurrencyPage />
              </MainLayout>
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/languages"
        element={
          <ProtectedRoute>
            <RoleRoute roles={["ADMIN"]}>
              <MainLayout>
                <LanguagePage />
              </MainLayout>
            </RoleRoute>
          </ProtectedRoute>
        }
      />
      <Route
        path="/products"
        element={
          <ProtectedRoute>
            <MainLayout>
              <ProductPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/addresses"
        element={
          <ProtectedRoute>
            <MainLayout>
              <AddressPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <MainLayout>
              <OrderPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/payments"
        element={
          <ProtectedRoute>
            <MainLayout>
              <PaymentPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/shippings"
        element={
          <ProtectedRoute>
            <MainLayout>
              <ShippingPage />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route
        path="/invoices"
        element={
          <ProtectedRoute>
            <MainLayout>
              <InvoicePage />
            </MainLayout>
          </ProtectedRoute>
        }
      />
      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
