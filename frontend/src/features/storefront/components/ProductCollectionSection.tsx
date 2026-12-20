import { RefreshCw } from "lucide-react";
import { useProductCollection } from "../hooks/useHomepageProducts";
import type { ProductCollectionType } from "../types/product.types";
import { ProductCard } from "./ProductCard";

interface ProductCollectionSectionProps {
  id: string;
  title: string;
  description: string;
  collection: ProductCollectionType;
}

export function ProductCollectionSection({
  id,
  title,
  description,
  collection,
}: ProductCollectionSectionProps) {
  const { data: products, isPending, isError, refetch } =
    useProductCollection(collection);

  return (
    <section
      id={id}
      className="veyora-collection"
      aria-labelledby={`${id}-title`}
      aria-busy={isPending}
    >
      <div className="veyora-collection__heading">
        <div>
          <h2 id={`${id}-title`} className="veyora-section-title">
            {title}
          </h2>
          <p className="veyora-collection__description">{description}</p>
        </div>
      </div>

      {isPending ? (
        <div className="veyora-product-grid" aria-label={`Loading ${title}`}>
          {Array.from({ length: 4 }, (_, index) => (
            <div className="veyora-product-skeleton" key={index} aria-hidden="true">
              <div className="veyora-product-skeleton__image" />
              <div className="veyora-product-skeleton__line" />
              <div className="veyora-product-skeleton__line veyora-product-skeleton__line--short" />
            </div>
          ))}
        </div>
      ) : isError ? (
        <div className="veyora-collection-state" role="alert">
          <p>We couldn’t load this collection.</p>
          <button
            className="veyora-retry-button"
            type="button"
            onClick={() => void refetch()}
          >
            <RefreshCw size={15} aria-hidden="true" />
            Try again
          </button>
        </div>
      ) : products?.length ? (
        <div className="veyora-product-grid">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="veyora-collection-state" role="status">
          <p>This collection is waiting for its first products.</p>
        </div>
      )}
    </section>
  );
}
