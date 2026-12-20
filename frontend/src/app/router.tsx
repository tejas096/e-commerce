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

/**
 * Application route map covering storefront root, auth pages, and Google OAuth redirect.
 */
export function AppRouter() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/account" element={<AccountPage />} />
      <Route path="/products/:id" element={<ProductDetailPage />} />
      <Route path="/wishlist" element={<WishlistPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/forgot-password" element={<ForgotPasswordPage />} />
      <Route path="/reset-password" element={<ResetPasswordPage />} />
      <Route path="/outh-success" element={<OAuthSuccessPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
