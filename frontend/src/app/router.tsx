import { Navigate, Route, Routes } from "react-router-dom";
import { ForgotPasswordPage } from "../features/auth/pages/ForgotPasswordPage";
import { LoginPage } from "../features/auth/pages/LoginPage";
import { OAuthSuccessPage } from "../features/auth/pages/OAuthSuccessPage";
import { ResetPasswordPage } from "../features/auth/pages/ResetPasswordPage";
import { SignupPage } from "../features/auth/pages/SignupPage";
import { HomePage } from "../features/storefront/pages/HomePage";
import { AccountPage } from "../features/user/pages/AccountPage";
import { ProductDetailPage } from "../features/storefront/pages/ProductDetailPage";
import { WishlistPage } from "../features/wishlist/pages/WishlistPage";
import { AdminRoute } from "../features/admin/routes/AdminRoute";
import { AdminProductsPage } from "../features/admin/pages/AdminProductsPage";
import { ProductFormPage } from "../features/admin/pages/ProductFormPage";
import { ShopPage } from "../features/storefront/pages/ShopPage";
import { AboutPage } from "../features/storefront/pages/AboutPage";
import { ContactPage } from "../features/storefront/pages/ContactPage";
import { AdminUsersPage } from "../features/admin/pages/AdminUsersPage";

/**
 * Application route map covering storefront root, auth pages, and Google OAuth redirect.
 */
export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/shop" element={<ShopPage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/account" element={<AccountPage />} />
      <Route path="/products/:id" element={<ProductDetailPage />} />
      <Route path="/wishlist" element={<WishlistPage />} />
      <Route element={<AdminRoute />}>
        <Route path="/admin/products" element={<AdminProductsPage />} />
        <Route path="/admin/users" element={<AdminUsersPage />} />
        <Route path="/admin/products/new" element={<ProductFormPage />} />
        <Route path="/admin/products/:id/edit" element={<ProductFormPage />} />
      </Route>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/outh-success" element={<OAuthSuccessPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
