import { useEffect, useState } from "react";
import { isAxiosError } from "axios";
import { Link } from "react-router-dom";
import { AlertCircle, Heart, RefreshCw, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { useAuthStore } from "../../auth/stores/auth.store";
import { StorefrontFooter } from "../../storefront/components/StorefrontFooter";
import { StorefrontHeader } from "../../storefront/components/StorefrontHeader";
import { useCurrentUser } from "../../user/hooks/useCurrentUser";
import { addGuestCartItem } from "../../storefront/utils/guestCart";
import { useClearWishlist, useWishlist } from "../hooks/useWishlist";
import type { WishlistProduct } from "../types/wishlist.types";
import { WishlistHeartButton } from "../components/WishlistHeartButton";
import "../../storefront/pages/HomePage.css";
import "./WishlistPage.css";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

function getErrorStatus(error: unknown): number | undefined {
  return isAxiosError(error) ? error.response?.status : undefined;
}

export function WishlistPage() {
  const storedUser = useAuthStore((state) => state.user);
  const oauthAuthenticated = useAuthStore((state) => state.oauthAuthenticated);
  const setUser = useAuthStore((state) => state.setUser);
  const clearSession = useAuthStore((state) => state.clearSession);
  const currentUserQuery = useCurrentUser(!storedUser && !oauthAuthenticated);
  const user = storedUser ?? currentUserQuery.data ?? null;
  const wishlistQuery = useWishlist(user?.id);
  const clearWishlist = useClearWishlist();
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    document.title = "My Wishlist — veyora.";
  }, []);

  useEffect(() => {
    if (currentUserQuery.data) setUser(currentUserQuery.data);
  }, [currentUserQuery.data, setUser]);

  useEffect(() => {
    if (getErrorStatus(currentUserQuery.error) === 401) clearSession();
  }, [clearSession, currentUserQuery.error]);

  const isSignedOut =
    getErrorStatus(currentUserQuery.error) === 401 ||
    getErrorStatus(currentUserQuery.error) === 403;
  const isSessionCheckError = Boolean(!user && currentUserQuery.isError && !isSignedOut);
  const products = wishlistQuery.data ?? [];
  const isLoading = (!user && currentUserQuery.isPending) || Boolean(user && wishlistQuery.isPending);
  const isWishlistError = Boolean(user && wishlistQuery.isError);

  return (
    <div className="veyora-homepage veyora-wishlist-page">
      <StorefrontHeader activePage="wishlist" />
      <main className="veyora-wishlist-main">
        <div className="veyora-wishlist-content">
          <nav className="veyora-wishlist-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Wishlist</span>
          </nav>

          <div className="veyora-wishlist-heading">
            <div>
              <p className="veyora-eyebrow">Saved for later</p>
              <h1>My Wishlist</h1>
              {!isLoading && !isSignedOut && !isWishlistError ? (
                <p>{products.length} {products.length === 1 ? "item" : "items"}</p>
              ) : null}
            </div>
            {!isLoading && products.length > 0 && !isWishlistError ? (
              <button
                className="veyora-wishlist-clear"
                type="button"
                onClick={() => setConfirmClear(true)}
              >
                <Trash2 size={15} aria-hidden="true" />
                Clear wishlist
              </button>
            ) : null}
          </div>

          {isLoading ? (
            <WishlistSkeleton />
          ) : isSignedOut ? (
            <section className="veyora-wishlist-state" role="status">
              <span className="veyora-wishlist-state__icon"><Heart size={21} aria-hidden="true" /></span>
              <h2>Sign in to see your wishlist</h2>
              <p>Your saved pieces will be here when you sign in.</p>
              <div className="veyora-wishlist-state__actions">
                <Link className="veyora-wishlist-button" to="/login">Sign in</Link>
                <Link className="veyora-wishlist-button veyora-wishlist-button--secondary" to="/signup">Create account</Link>
              </div>
            </section>
          ) : isWishlistError || isSessionCheckError ? (
            <section className="veyora-wishlist-state" role="alert">
              <span className="veyora-wishlist-state__icon"><AlertCircle size={21} aria-hidden="true" /></span>
              <h2>We couldn’t load your wishlist</h2>
              <p>Please try again in a moment.</p>
              <button className="veyora-wishlist-button" type="button" onClick={() => void (isSessionCheckError ? currentUserQuery.refetch() : wishlistQuery.refetch())}>
                <RefreshCw size={15} aria-hidden="true" />
                Try again
              </button>
            </section>
          ) : products.length === 0 ? (
            <section className="veyora-wishlist-empty" role="status">
              <span className="veyora-wishlist-empty__icon"><Heart size={25} aria-hidden="true" /></span>
              <h2>Your wishlist is empty</h2>
              <p>Save the pieces you love and find them here later.</p>
              <Link className="veyora-wishlist-button" to="/#shop">Browse products</Link>
            </section>
          ) : (
            <section className="veyora-wishlist-grid" aria-label="Saved wishlist products">
              {products.map((product) => (
                <WishlistProductCard key={product.id} product={product} />
              ))}
            </section>
          )}
        </div>
      </main>
      <StorefrontFooter />

      {confirmClear ? (
        <div className="veyora-wishlist-dialog-backdrop" onMouseDown={(event) => {
          if (event.target === event.currentTarget && !clearWishlist.isPending) setConfirmClear(false);
        }}>
          <section className="veyora-wishlist-dialog" role="dialog" aria-modal="true" aria-labelledby="clear-wishlist-title">
            <span className="veyora-wishlist-state__icon"><Trash2 size={20} aria-hidden="true" /></span>
            <h2 id="clear-wishlist-title">Clear your wishlist?</h2>
            <p>This removes all {products.length} saved {products.length === 1 ? "item" : "items"}.</p>
            <div className="veyora-wishlist-dialog__actions">
              <button
                className="veyora-wishlist-button veyora-wishlist-button--secondary"
                type="button"
                disabled={clearWishlist.isPending}
                onClick={() => setConfirmClear(false)}
              >
                Keep wishlist
              </button>
              <button
                className="veyora-wishlist-button"
                type="button"
                disabled={clearWishlist.isPending}
                onClick={() => clearWishlist.mutate(undefined, { onSuccess: () => setConfirmClear(false) })}
              >
                {clearWishlist.isPending ? "Clearing…" : "Clear wishlist"}
              </button>
            </div>
          </section>
        </div>
      ) : null}
    </div>
  );
}

function WishlistProductCard({ product }: { product: WishlistProduct }) {
  const handleAddToBag = () => {
    addGuestCartItem(product);
    toast.success(`${product.name} added to your bag.`);
  };

  return (
    <article className="veyora-wishlist-card">
      <div className="veyora-wishlist-card__image-wrap">
        <Link to={`/products/${product.id}`} className="veyora-wishlist-card__image-link" aria-label={`View ${product.name}`}>
          {product.images[0] ? (
            <img src={product.images[0]} alt={product.name} loading="lazy" />
          ) : (
            <span className="veyora-wishlist-card__image-placeholder">Product image unavailable</span>
          )}
        </Link>
        {product.stock < 1 ? <span className="veyora-wishlist-card__stock">Out of stock</span> : null}
        <WishlistHeartButton
          className="veyora-wishlist-card__remove"
          productId={product.id}
          productName={product.name}
        />
      </div>
      <div className="veyora-wishlist-card__details">
        <Link className="veyora-wishlist-card__name" to={`/products/${product.id}`}>{product.name}</Link>
        <div className="veyora-wishlist-card__meta">
          <div className="veyora-wishlist-card__prices">
            <span>{priceFormatter.format(product.price)}</span>
            {product.compareAtPrice != null && product.compareAtPrice > product.price ? (
              <span className="veyora-wishlist-card__compare">{priceFormatter.format(product.compareAtPrice)}</span>
            ) : null}
          </div>
          {product.totalReviews > 0 && product.averageRating > 0 ? (
            <span className="veyora-wishlist-card__rating" aria-label={`${product.averageRating.toFixed(1)} out of 5 from ${product.totalReviews} reviews`}>
              <span aria-hidden="true">★</span> {product.averageRating.toFixed(1)}
            </span>
          ) : null}
        </div>
        <button
          className="veyora-wishlist-card__add"
          type="button"
          disabled={product.stock < 1}
          onClick={handleAddToBag}
        >
          {product.stock > 0 ? "Add to bag" : "Out of stock"}
        </button>
      </div>
    </article>
  );
}

function WishlistSkeleton() {
  return (
    <div className="veyora-wishlist-grid" aria-label="Loading wishlist" aria-busy="true">
      {Array.from({ length: 4 }, (_, index) => (
        <div className="veyora-wishlist-skeleton" key={index} aria-hidden="true">
          <div className="veyora-wishlist-skeleton__image" />
          <div className="veyora-wishlist-skeleton__line" />
          <div className="veyora-wishlist-skeleton__line veyora-wishlist-skeleton__line--short" />
          <div className="veyora-wishlist-skeleton__button" />
        </div>
      ))}
    </div>
  );
}
