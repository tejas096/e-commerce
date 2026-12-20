import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../../auth/stores/auth.store";
import { useAddWishlistItem, useRemoveWishlistItem, useWishlist } from "../hooks/useWishlist";

interface WishlistHeartButtonProps {
  productId: string;
  productName: string;
  className?: string;
}

export function WishlistHeartButton({
  productId,
  productName,
  className = "",
}: WishlistHeartButtonProps) {
  const user = useAuthStore((state) => state.user);
  const oauthAuthenticated = useAuthStore((state) => state.oauthAuthenticated);
  const isAuthenticated = Boolean(user || oauthAuthenticated);
  const wishlistQuery = useWishlist(user?.id);
  const addItem = useAddWishlistItem();
  const removeItem = useRemoveWishlistItem();
  const isWishlisted = wishlistQuery.data?.some((product) => product.id === productId) ?? false;
  const isPending = wishlistQuery.isPending || addItem.isPending || removeItem.isPending;

  if (!isAuthenticated) {
    return (
      <Link
        className={className}
        to="/login"
        aria-label={`Sign in to save ${productName} to your wishlist`}
        title="Sign in to save to your wishlist"
      >
        <Heart size={18} aria-hidden="true" />
      </Link>
    );
  }

  return (
    <button
      className={`${className}${isWishlisted ? " is-wishlisted" : ""}`}
      type="button"
      aria-label={isWishlisted ? `Remove ${productName} from wishlist` : `Save ${productName} to wishlist`}
      aria-pressed={isWishlisted}
      title={isWishlisted ? "Remove from wishlist" : "Save to wishlist"}
      disabled={isPending}
      onClick={() => {
        if (isWishlisted) removeItem.mutate(productId);
        else addItem.mutate(productId);
      }}
    >
      <Heart size={18} fill={isWishlisted ? "currentColor" : "none"} aria-hidden="true" />
    </button>
  );
}
