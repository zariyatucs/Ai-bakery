import { createBrowserRouter } from "react-router";
import { RootLayout } from "./components/layouts/RootLayout";
import { HomePage } from "./pages/HomePage";
import { MenuPage } from "./pages/MenuPage";
import { ProductPage } from "./pages/ProductPage";
import { CheckoutPage } from "./pages/CheckoutPage";
import { OrderConfirmationPage } from "./pages/OrderConfirmationPage";
import { OrderSuccessPage } from "./pages/OrderSuccessPage";
import { CustomerAuthPage } from "./pages/CustomerAuthPage";
import { CustomerDashboardPage } from "./pages/CustomerDashboardPage";
import { SetupPage } from "./pages/SetupPage";
import { AdminLoginPage } from "./pages/admin/AdminLoginPage";
import { AdminDashboardPage } from "./pages/admin/AdminDashboardPage";
import { AdminProductsPage } from "./pages/admin/AdminProductsPage";
import { AdminOrdersPage } from "./pages/admin/AdminOrdersPage";
import { AdminUsersPage } from "./pages/admin/AdminUsersPage";
import { AdminPaymentsPage } from "./pages/admin/AdminPaymentsPage";
import { AdminAnnouncementsPage } from "./pages/admin/AdminAnnouncementsPage";
import { DeliveryLoginPage } from "./pages/delivery/DeliveryLoginPage";
import { DeliveryDashboardPage } from "./pages/delivery/DeliveryDashboardPage";
import { NotFoundPage } from "./pages/NotFoundPage";
import { ProtectedRoute } from "./components/ProtectedRoute";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: RootLayout,
    children: [
      { index: true, Component: HomePage },
      { path: "menu", Component: MenuPage },
      { path: "product/:id", Component: ProductPage },
      { path: "checkout", Component: CheckoutPage },
      { path: "order-confirmation", Component: OrderConfirmationPage },
      { path: "order-success/:orderId", Component: OrderSuccessPage },
      { path: "setup", Component: SetupPage },
      
      // Customer routes
      { path: "customer-auth", Component: CustomerAuthPage },
      { path: "customer-dashboard", Component: CustomerDashboardPage },
      
      // Admin routes
      { path: "admin/login", Component: AdminLoginPage },
      { path: "admin/dashboard", Component: AdminDashboardPage },
      { path: "admin/products", Component: AdminProductsPage },
      { path: "admin/orders", Component: AdminOrdersPage },
      { path: "admin/users", Component: AdminUsersPage },
      { path: "admin/payments", Component: AdminPaymentsPage },
      { path: "admin/announcements", Component: AdminAnnouncementsPage },
      
      // Delivery routes
      { path: "delivery/login", Component: DeliveryLoginPage },
      { path: "delivery/dashboard", Component: DeliveryDashboardPage },
      
      { path: "*", Component: NotFoundPage },
    ],
  },
]);