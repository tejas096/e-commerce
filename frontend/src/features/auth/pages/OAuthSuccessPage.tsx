import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthLayout } from "../../../components/layout/AuthLayout";
import { AlertBanner } from "../../../components/ui/AlertBanner";
import { Button } from "../../../components/ui/Button";
import { useLogoutMutation } from "../hooks/useAuthMutations";
import { useAuthStore } from "../stores/auth.store";

/**
 * Landing route for `backend/src/controllers/auth.ts` Google OAuth callback redirect (`/outh-success`).
 */
export function OAuthSuccessPage() {
  const navigate = useNavigate();
  const setOAuthAuthenticated = useAuthStore(
    (state) => state.setOAuthAuthenticated,
  );
  const logoutMutation = useLogoutMutation();

  useEffect(() => {
    document.title = "Google Sign-In Complete — veyora.";
    setOAuthAuthenticated(true);
  }, [setOAuthAuthenticated]);

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      navigate("/login");
    } catch {
      if (!useAuthStore.getState().oauthAuthenticated) {
        navigate("/login");
      }
    }
  };

  return (
    <AuthLayout>
      <div className="flex flex-col gap-6">
        <div>
          <h1 className="font-headline text-headline-md md:text-headline-lg text-on-surface mb-1">
            Signed In with Google
          </h1>
          <p className="font-body text-body-md text-on-surface-secondary">
            Your Google authentication redirect completed and your session
            cookie has been issued.
          </p>
        </div>

        <AlertBanner variant="success" title="Session cookie active">
          You can return to the storefront or sign out to clear the auth
          cookie.
        </AlertBanner>

        <div className="flex flex-col gap-2">
          <Button onClick={() => navigate("/")}>Continue to Store</Button>
          <Button
            variant="secondary"
            isLoading={logoutMutation.isPending}
            onClick={handleLogout}
          >
            {logoutMutation.isPending ? "Signing out..." : "Sign Out"}
          </Button>
        </div>

        <div className="pt-4 border-t border-border-default text-center">
          <Link
            to="/login"
            className="font-body text-body-sm text-on-surface-secondary hover:text-on-surface underline underline-offset-4"
          >
            Use a different account
          </Link>
        </div>
      </div>
    </AuthLayout>
  );
}
