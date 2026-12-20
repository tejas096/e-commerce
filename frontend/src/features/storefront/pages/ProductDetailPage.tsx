import { useEffect, useState } from "react";
import { Link, useLocation, useParams } from "react-router-dom";
import {
  AlertCircle,
  ChevronRight,
  RefreshCw,
  Shirt,
  ShoppingBag,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { StorefrontFooter } from "../components/StorefrontFooter";
import { StorefrontHeader } from "../components/StorefrontHeader";
import { useProductDetails } from "../hooks/useProductDetails";
import type { ProductDetails } from "../types/product.types";
import { addGuestCartItem } from "../utils/guestCart";
import { WishlistHeartButton } from "../../wishlist/components/WishlistHeartButton";
import "./HomePage.css";
import "./ProductDetailPage.css";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const initialData = (location.state as { product?: ProductDetails } | null)?.product;
  const query = useProductDetails(id, initialData);
  const product = query.data;
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState("");
  const [selectedSize, setSelectedSize] = useState("");
  const [imageUnavailable, setImageUnavailable] = useState(false);

  useEffect(() => {
    if (!product) return;
    document.title = `${product.name} — veyora.`;
    setSelectedImageIndex(0);
    setSelectedColor(product.colors[0] ?? "");
    setSelectedSize(product.sizes[0] ?? "");
    setImageUnavailable(false);
  }, [product]);

  const handleAddToBag = () => {
    if (!product || product.stock < 1) return;
    addGuestCartItem(product, {
      color: selectedColor || undefined,
      size: selectedSize || undefined,
    });
    toast.success(`${product.name} added to your bag.`);
  };

  const imageUrl = product?.images[selectedImageIndex];
  const specifications = product?.specifications
    ? Object.entries(product.specifications).filter(([, value]) => value != null && value !== "")
    : [];

  return (
    <div className="veyora-homepage veyora-product-detail-page">
      <StorefrontHeader activePage="shop" />
      <main className="veyora-product-detail-main">
        <div className="veyora-product-detail-content">
          <nav className="veyora-product-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} aria-hidden="true" />
            <Link to="/#shop">Shop</Link>
            {product ? <><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">{product.name}</span></> : null}
          </nav>

          {query.isPending ? (
            <ProductDetailSkeleton />
          ) : query.isError && !product ? (
            <section className="veyora-product-state" role="alert">
              <span className="veyora-product-state__icon"><AlertCircle size={22} aria-hidden="true" /></span>
              <h1>We couldn’t load this product</h1>
              <p>Check your connection and try again.</p>
              <button className="veyora-product-retry" type="button" onClick={() => void query.refetch()}>
                <RefreshCw size={16} aria-hidden="true" /> Try again
              </button>
            </section>
          ) : !product ? (
            <section className="veyora-product-state" role="status">
              <span className="veyora-product-state__icon"><Shirt size={22} aria-hidden="true" /></span>
              <h1>Product not found</h1>
              <p>This product may no longer be available.</p>
              <Link className="veyora-product-retry" to="/#shop">Back to shop</Link>
            </section>
          ) : (
            <section className="veyora-product-detail" aria-label="Product details">
              <div className="veyora-product-gallery">
                <div className="veyora-product-gallery__main">
                  {imageUrl && !imageUnavailable ? (
                    <img
                      src={imageUrl}
                      alt={product.name}
                      fetchPriority="high"
                      onError={() => setImageUnavailable(true)}
                    />
                  ) : (
                    <div className="veyora-product-gallery__placeholder">
                      <Shirt size={42} strokeWidth={1.25} aria-hidden="true" />
                      <span>Product image unavailable</span>
                    </div>
                  )}
                </div>
                {product.images.length > 1 ? (
                  <div className="veyora-product-gallery__thumbs" aria-label="Product images">
                    {product.images.map((image, index) => (
                      <button
                        className={`veyora-product-gallery__thumb${index === selectedImageIndex ? " is-selected" : ""}`}
                        type="button"
                        key={`${image}-${index}`}
                        aria-label={`Show product image ${index + 1}`}
                        aria-pressed={index === selectedImageIndex}
                        onClick={() => { setSelectedImageIndex(index); setImageUnavailable(false); }}
                      >
                        <img src={image} alt="" loading="lazy" />
                      </button>
                    ))}
                  </div>
                ) : null}
              </div>

              <div className="veyora-product-info">
                <div className="veyora-product-info__top">
                  <h1>{product.name}</h1>
                  {product.totalReviews > 0 && product.averageRating > 0 ? (
                    <p className="veyora-product-rating" aria-label={`${product.averageRating.toFixed(1)} out of 5 from ${product.totalReviews} reviews`}>
                      <Star size={15} fill="currentColor" aria-hidden="true" />
                      <span>{product.averageRating.toFixed(1)}</span>
                      <span>({product.totalReviews} reviews)</span>
                    </p>
                  ) : null}
                  <div className="veyora-product-price-row">
                    <span className="veyora-product-price">{priceFormatter.format(product.price)}</span>
                    {product.compareAtPrice && product.compareAtPrice > product.price ? (
                      <span className="veyora-product-compare-price">{priceFormatter.format(product.compareAtPrice)}</span>
                    ) : null}
                  </div>
                  {product.shortDescription ? <p className="veyora-product-short-description">{product.shortDescription}</p> : null}
                  <p className={`veyora-product-stock${product.stock < 1 ? " is-unavailable" : ""}`}>
                    <span aria-hidden="true" />
                    {product.stock > 0 ? "In stock" : "Out of stock"}
                  </p>
                </div>

                {product.colors.length > 0 ? (
                  <fieldset className="veyora-product-options">
                    <legend>Colour <span>{selectedColor}</span></legend>
                    <div className="veyora-product-option-list">
                      {product.colors.map((color) => (
                        <button
                          type="button"
                          className={`veyora-product-option${selectedColor === color ? " is-selected" : ""}`}
                          aria-pressed={selectedColor === color}
                          key={color}
                          onClick={() => setSelectedColor(color)}
                        >
                          {color}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                ) : null}

                {product.sizes.length > 0 ? (
                  <fieldset className="veyora-product-options">
                    <legend>Size <span>{selectedSize}</span></legend>
                    <div className="veyora-product-size-list">
                      {product.sizes.map((size) => (
                        <button
                          type="button"
                          className={`veyora-product-size${selectedSize === size ? " is-selected" : ""}`}
                          aria-pressed={selectedSize === size}
                          key={size}
                          onClick={() => setSelectedSize(size)}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </fieldset>
                ) : null}

                <div className="veyora-product-actions">
                  <button
                    className="veyora-product-add-button"
                    type="button"
                    disabled={product.stock < 1}
                    onClick={handleAddToBag}
                  >
                    <ShoppingBag size={18} aria-hidden="true" />
                    {product.stock > 0 ? "Add to bag" : "Out of stock"}
                  </button>
                  <WishlistHeartButton
                    className="veyora-product-wishlist"
                    productId={product.id}
                    productName={product.name}
                  />
                </div>

                {product.description || specifications.length > 0 ? (
                  <div className="veyora-product-extras">
                    {product.description ? (
                      <details>
                        <summary>Description <ChevronRight size={16} aria-hidden="true" /></summary>
                        <p>{product.description}</p>
                      </details>
                    ) : null}
                    {specifications.length > 0 ? (
                      <details>
                        <summary>Specifications <ChevronRight size={16} aria-hidden="true" /></summary>
                        <dl>
                          {specifications.map(([label, value]) => (
                            <div key={label}>
                              <dt>{label}</dt>
                              <dd>{typeof value === "string" || typeof value === "number" ? value : JSON.stringify(value)}</dd>
                            </div>
                          ))}
                        </dl>
                      </details>
                    ) : null}
                  </div>
                ) : null}
              </div>
            </section>
          )}
        </div>
      </main>
      <StorefrontFooter />
    </div>
  );
}

function ProductDetailSkeleton() {
  return (
    <section className="veyora-product-detail veyora-product-detail--loading" aria-label="Loading product details" aria-busy="true">
      <div className="veyora-product-gallery">
        <div className="veyora-detail-skeleton veyora-detail-skeleton--image" />
        <div className="veyora-product-gallery__thumbs">
          {[1, 2, 3, 4].map((item) => <div className="veyora-detail-skeleton veyora-detail-skeleton--thumb" key={item} />)}
        </div>
      </div>
      <div className="veyora-detail-skeleton-info">
        <div className="veyora-detail-skeleton veyora-detail-skeleton--title" />
        <div className="veyora-detail-skeleton veyora-detail-skeleton--rating" />
        <div className="veyora-detail-skeleton veyora-detail-skeleton--price" />
        <div className="veyora-detail-skeleton veyora-detail-skeleton--copy" />
        <div className="veyora-detail-skeleton veyora-detail-skeleton--choice" />
        <div className="veyora-detail-skeleton veyora-detail-skeleton--button" />
      </div>
    </section>
  );
}
