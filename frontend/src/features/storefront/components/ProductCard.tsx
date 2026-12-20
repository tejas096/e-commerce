import { useState } from "react";
import { ShoppingBag, Shirt } from "lucide-react";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import type { Product } from "../types/product.types";
import { addGuestCartItem } from "../utils/guestCart";
import { WishlistHeartButton } from "../../wishlist/components/WishlistHeartButton";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const [imageUnavailable, setImageUnavailable] = useState(
    product.images.length === 0,
  );

  const handleAddToBag = () => {
    addGuestCartItem(product);
    toast.success(`${product.name} added to your bag.`);
  };

  return (
    <article className="veyora-product-card">
      <div className="veyora-product-card__image-wrap">
        <Link
          className="veyora-product-card__image-link"
          to={`/products/${product.id}`}
          state={{ product }}
          aria-label={`View ${product.name}`}
        >
          {!imageUnavailable ? (
            <img
              className="veyora-product-card__image"
              src={product.images[0]}
              alt={product.name}
              loading="lazy"
              onError={() => setImageUnavailable(true)}
            />
          ) : (
            <div className="veyora-product-card__image-fallback">
              <Shirt size={30} strokeWidth={1.25} aria-hidden="true" />
              <span>Portrait image (3:4)</span>
            </div>
          )}
        </Link>

        {product.stock === 0 ? (
          <span className="veyora-product-card__badge">Out of stock</span>
        ) : null}
        <WishlistHeartButton
          className="veyora-product-card__wishlist"
          productId={product.id}
          productName={product.name}
        />
      </div>

      <div className="veyora-product-card__details">
        <h3 className="veyora-product-card__name" title={product.name}>
          <Link className="veyora-product-card__name-link" to={`/products/${product.id}`} state={{ product }}>
            {product.name}
          </Link>
        </h3>
        <div className="veyora-product-card__meta">
          <div className="veyora-product-card__prices">
            <span className="veyora-product-card__price">
              {priceFormatter.format(product.price)}
            </span>
            {product.compareAtPrice && product.compareAtPrice > product.price ? (
              <span className="veyora-product-card__compare-price">
                {priceFormatter.format(product.compareAtPrice)}
              </span>
            ) : null}
          </div>

          {product.totalReviews > 0 && product.averageRating > 0 ? (
            <span
              className="veyora-product-card__rating"
              aria-label={`${product.averageRating.toFixed(1)} out of 5, ${product.totalReviews} reviews`}
            >
              <span aria-hidden="true">★</span>
              {product.averageRating.toFixed(1)}
            </span>
          ) : null}
        </div>
        <button
          className="veyora-product-card__add"
          type="button"
          disabled={product.stock === 0}
          onClick={handleAddToBag}
        >
          <ShoppingBag size={15} aria-hidden="true" />
          {product.stock === 0 ? "Unavailable" : "Add to bag"}
        </button>
      </div>
    </article>
  );
}
