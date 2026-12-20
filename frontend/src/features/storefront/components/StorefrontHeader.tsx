import { useEffect, useState } from "react";
import {
  Heart,
  LogOut,
  Menu,
  ShoppingBag,
  UserRound,
  X,
} from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { useLogoutMutation } from "../../auth/hooks/useAuthMutations";
import { useAuthStore } from "../../auth/stores/auth.store";
import { useCurrentUser } from "../../user/hooks/useCurrentUser";
import { useWishlist } from "../../wishlist/hooks/useWishlist";
import {
  getGuestCartCount,
  subscribeToGuestCart,
} from "../utils/guestCart";

const navigation = [
  { label: "Home", href: "#top" },
  { label: "Shop", href: "#shop" },
  { label: "About", href: "#about" },
  { label: "Contact", href: "#contact" },
];

interface StorefrontHeaderProps {
  activePage?: "home" | "shop" | "account" | "wishlist";
}

export function StorefrontHeader({ activePage = "home" }: StorefrontHeaderProps) {
  const navigate = useNavigate();
  const storedUser = useAuthStore((state) => state.user);
  const oauthAuthenticated = useAuthStore((state) => state.oauthAuthenticated);
  const setUser = useAuthStore((state) => state.setUser);
  const currentUserQuery = useCurrentUser(!storedUser && !oauthAuthenticated);
  const user = storedUser ?? currentUserQuery.data ?? null;
  const wishlistQuery = useWishlist(user?.id);
  const wishlistCount = wishlistQuery.data?.length ?? 0;
  const logoutMutation = useLogoutMutation();
  const isAuthenticated = Boolean(user || oauthAuthenticated);
  const [cartCount, setCartCount] = useState(getGuestCartCount);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => subscribeToGuestCart(() => setCartCount(getGuestCartCount())), []);

  useEffect(() => {
    if (currentUserQuery.data) setUser(currentUserQuery.data);
  }, [currentUserQuery.data, setUser]);

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      navigate("/login");
    } catch {
      if (!useAuthStore.getState().user && !useAuthStore.getState().oauthAuthenticated) {
        navigate("/login");
      }
    }
  };

  const navigationHref = (href: string) =>
    activePage === "home" ? href : `/${href}`;

  return (
    <header className="veyora-header">
      <div className="veyora-header__main">
        <Link className="veyora-wordmark" to="/" aria-label="veyora home">
          veyora<span>.</span>
        </Link>

        <nav className="veyora-nav veyora-nav--desktop" aria-label="Main navigation">
          {navigation.map((item, index) => (
            <a
              key={item.label}
              className={
                (activePage === "home" && index === 0) || (activePage === "shop" && index === 1)
                  ? "is-active"
                  : undefined
              }
              href={navigationHref(item.href)}
              aria-current={
                (activePage === "home" && index === 0) || (activePage === "shop" && index === 1)
                  ? "page"
                  : undefined
              }
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="veyora-header__actions">
          <details className="veyora-account-menu">
            <summary
              className={`veyora-icon-button${activePage === "account" ? " is-active" : ""}`}
              aria-label="User account"
              aria-current={activePage === "account" ? "page" : undefined}
            >
              <UserRound size={19} aria-hidden="true" />
            </summary>
            <div className="veyora-account-menu__panel">
              {isAuthenticated ? (
                <>
                  <p className="veyora-account-menu__greeting">
                    {user ? `Welcome, ${user.name}` : "You’re signed in"}
                  </p>
                  <Link className="veyora-account-menu__link" to="/account">
                    My account
                  </Link>
                  <button
                    className="veyora-account-menu__link"
                    type="button"
                    disabled={logoutMutation.isPending}
                    onClick={handleLogout}
                  >
                    <LogOut size={15} aria-hidden="true" />
                    {logoutMutation.isPending ? "Signing out…" : "Sign out"}
                  </button>
                </>
              ) : currentUserQuery.isPending ? (
                <p className="veyora-account-menu__greeting">Checking your account…</p>
              ) : (
                <>
                  <p className="veyora-account-menu__greeting">Welcome to veyora.</p>
                  <Link className="veyora-account-menu__link" to="/login">Sign in</Link>
                  <Link className="veyora-account-menu__link veyora-account-menu__link--primary" to="/signup">
                    Create account
                  </Link>
                </>
              )}
            </div>
          </details>

          {isAuthenticated ? (
            <Link
              className={`veyora-icon-button${activePage === "wishlist" ? " is-active" : ""}`}
              to="/wishlist"
              aria-label={`Wishlist${wishlistCount ? `, ${wishlistCount} items` : ""}`}
              aria-current={activePage === "wishlist" ? "page" : undefined}
              title="Wishlist"
            >
              <Heart size={19} aria-hidden="true" />
              {wishlistCount > 0 ? <span className="veyora-cart-count">{wishlistCount}</span> : null}
            </Link>
          ) : (
            <Link className="veyora-icon-button" to="/login" aria-label="Sign in to use your wishlist">
              <Heart size={19} aria-hidden="true" />
            </Link>
          )}

          <button
            className="veyora-icon-button"
            type="button"
            aria-label={`Shopping bag, ${cartCount} items. Checkout page coming soon.`}
            title={`${cartCount} items in your bag`}
            onClick={() => toast.info(cartCount ? `${cartCount} item${cartCount === 1 ? "" : "s"} in your bag. The shopping bag page is next.` : "Your bag is empty.")}
          >
            <ShoppingBag size={19} aria-hidden="true" />
            {cartCount > 0 ? <span className="veyora-cart-count">{cartCount}</span> : null}
          </button>

          <button
            className="veyora-icon-button veyora-menu-toggle"
            type="button"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            aria-expanded={mobileMenuOpen}
            aria-controls="veyora-mobile-navigation"
            onClick={() => setMobileMenuOpen((open) => !open)}
          >
            {mobileMenuOpen ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen ? (
        <nav
          className="veyora-nav veyora-nav--mobile"
          id="veyora-mobile-navigation"
          aria-label="Main navigation"
        >
          {navigation.map((item, index) => (
            <a
              key={item.label}
              className={
                (activePage === "home" && index === 0) || (activePage === "shop" && index === 1)
                  ? "is-active"
                  : undefined
              }
              href={navigationHref(item.href)}
              aria-current={
                (activePage === "home" && index === 0) || (activePage === "shop" && index === 1)
                  ? "page"
                  : undefined
              }
              onClick={() => setMobileMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </nav>
      ) : null}
    </header>
  );
}
