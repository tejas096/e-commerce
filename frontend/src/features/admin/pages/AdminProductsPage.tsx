import { useEffect, useMemo, useState } from "react";
import { isAxiosError } from "axios";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, PackageSearch, RefreshCw, Search, Shirt, Store } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useLogoutMutation } from "../../auth/hooks/useAuthMutations";
import { useAuthStore } from "../../auth/stores/auth.store";
import type { Product } from "../../storefront/types/product.types";
import { adminProductsService } from "../services/adminProducts.service";
import "./AdminProductsPage.css";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

type StockFilter = "all" | "in-stock" | "low-stock" | "out-of-stock";

function getStockLabel(stock: number) {
  if (stock < 1) return "Out of stock";
  if (stock <= 5) return "Low stock";
  return "In stock";
}

function matchesStockFilter(product: Product, filter: StockFilter) {
  if (filter === "in-stock") return product.stock > 5;
  if (filter === "low-stock") return product.stock > 0 && product.stock <= 5;
  if (filter === "out-of-stock") return product.stock < 1;
  return true;
}

export function AdminProductsPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogoutMutation();
  const [search, setSearch] = useState("");
  const [stockFilter, setStockFilter] = useState<StockFilter>("all");
  const [imageErrors, setImageErrors] = useState<string[]>([]);
  const productsQuery = useQuery({
    queryKey: ["admin", "products"],
    queryFn: adminProductsService.getProducts,
    retry: false,
  });

  useEffect(() => {
    document.title = "Products — Veyora Admin";
  }, []);

  const products = productsQuery.data ?? [];
  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    return products.filter((product) => {
      const matchesSearch =
        !normalizedSearch ||
        product.name.toLocaleLowerCase().includes(normalizedSearch) ||
        product.slug.toLocaleLowerCase().includes(normalizedSearch);
      return matchesSearch && matchesStockFilter(product, stockFilter);
    });
  }, [products, search, stockFilter]);

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      navigate("/login");
    } catch {
      toast.error("Could not sign out. Please try again.");
    }
  };

  const unavailableAction = () => toast.info("Product deletion is temporarily unavailable.");

  const hasError = productsQuery.isError;
  const status = isAxiosError(productsQuery.error)
    ? productsQuery.error.response?.status
    : undefined;

  return (
    <div className="veyora-admin-page">
      <header className="veyora-admin-header">
        <div className="veyora-admin-header__inner">
          <div className="veyora-admin-brand-wrap">
            <Link className="veyora-admin-wordmark" to="/" aria-label="veyora home">veyora<span>.</span></Link>
            <span className="veyora-admin-divider" aria-hidden="true" />
            <span className="veyora-admin-label">Admin</span>
          </div>

          <nav className="veyora-admin-nav" aria-label="Admin navigation">
            <span aria-current="page">Products</span>
            <Link to="/admin/users">Customers</Link>
          </nav>

          <div className="veyora-admin-header__actions">
            <span className="veyora-admin-user">{user?.name ?? "Administrator"}</span>
            <Link className="veyora-admin-store-link" to="/" title="Return to storefront">
              <Store size={16} aria-hidden="true" />
              <span>Storefront</span>
            </Link>
            <button
              className="veyora-admin-signout"
              type="button"
              disabled={logoutMutation.isPending}
              onClick={() => void handleLogout()}
            >
              {logoutMutation.isPending ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
      </header>

      <main className="veyora-admin-main">
        <Link className="veyora-admin-back" to="/">
          <ArrowLeft size={15} aria-hidden="true" /> Back to storefront
        </Link>

        <div className="veyora-admin-page-heading">
          <div>
            <p className="veyora-admin-eyebrow">Catalogue management</p>
            <h1>Products</h1>
            <p className="veyora-admin-subtitle">Review product details and stock across your catalogue.</p>
          </div>
          <div className="veyora-admin-heading-actions">
            <Link className="veyora-admin-secondary-button" to="/admin/users">Customers</Link>
            <Link className="veyora-admin-primary-button" to="/admin/products/new">
              <span aria-hidden="true">+</span> Add product
            </Link>
          </div>
        </div>

        <section className="veyora-admin-list" aria-label="Product list">
          <div className="veyora-admin-list__toolbar">
            <label className="veyora-admin-search">
              <Search size={17} aria-hidden="true" />
              <span className="veyora-admin-sr-only">Search products</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search products"
              />
            </label>
            <label className="veyora-admin-filter">
              <span>Stock</span>
              <select value={stockFilter} onChange={(event) => setStockFilter(event.target.value as StockFilter)}>
                <option value="all">All stock</option>
                <option value="in-stock">In stock</option>
                <option value="low-stock">Low stock</option>
                <option value="out-of-stock">Out of stock</option>
              </select>
            </label>
            {!productsQuery.isPending && !hasError ? (
              <p className="veyora-admin-results-count">
                {filteredProducts.length} {filteredProducts.length === 1 ? "product" : "products"}
                {products.length === 50 ? " · latest 50 loaded" : ""}
              </p>
            ) : null}
          </div>

          {productsQuery.isPending ? (
            <ProductListSkeleton />
          ) : hasError ? (
            <div className="veyora-admin-state" role="alert">
              <PackageSearch size={27} aria-hidden="true" />
              <h2>{status === 401 || status === 403 ? "Admin access could not be verified" : "Products couldn’t be loaded"}</h2>
              <p>{status === 401 || status === 403 ? "Sign in with an administrator account to manage products." : "Check the connection and try again."}</p>
              <button className="veyora-admin-secondary-button" type="button" onClick={() => void productsQuery.refetch()}>
                <RefreshCw size={15} aria-hidden="true" /> Try again
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="veyora-admin-state" role="status">
              <PackageSearch size={27} aria-hidden="true" />
              <h2>No products yet</h2>
              <p>Products added to the catalogue will appear here.</p>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="veyora-admin-state" role="status">
              <Search size={25} aria-hidden="true" />
              <h2>No matching products</h2>
              <p>Try another search term or stock filter.</p>
              <button className="veyora-admin-secondary-button" type="button" onClick={() => { setSearch(""); setStockFilter("all"); }}>
                Clear filters
              </button>
            </div>
          ) : (
            <>
              <div className="veyora-admin-table-wrap">
                <table className="veyora-admin-table">
                  <thead>
                    <tr>
                      <th scope="col">Product</th>
                      <th scope="col">Price</th>
                      <th scope="col">Stock</th>
                      <th scope="col">Sizes</th>
                      <th scope="col">Colours</th>
                      <th scope="col" className="veyora-admin-table__actions-heading">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredProducts.map((product) => (
                      <ProductTableRow
                        key={product.id}
                        product={product}
                        imageUnavailable={imageErrors.includes(product.id)}
                        onImageError={() => setImageErrors((current) => current.includes(product.id) ? current : [...current, product.id])}
                        onUnavailableAction={unavailableAction}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="veyora-admin-mobile-products">
                {filteredProducts.map((product) => (
                  <ProductMobileCard
                    key={product.id}
                    product={product}
                    imageUnavailable={imageErrors.includes(product.id)}
                    onImageError={() => setImageErrors((current) => current.includes(product.id) ? current : [...current, product.id])}
                    onUnavailableAction={unavailableAction}
                  />
                ))}
              </div>
            </>
          )}
        </section>
        <p className="veyora-admin-api-note">The product list uses the backend’s current maximum of 50 results and has no pagination endpoint.</p>
      </main>
    </div>
  );
}

interface ProductRowProps {
  product: Product;
  imageUnavailable: boolean;
  onImageError: () => void;
  onUnavailableAction: () => void;
}

function ProductIdentity({ product, imageUnavailable, onImageError }: Omit<ProductRowProps, "onUnavailableAction">) {
  return (
    <div className="veyora-admin-product-identity">
      <div className="veyora-admin-product-image">
        {product.images[0] && !imageUnavailable ? (
          <img src={product.images[0]} alt="" loading="lazy" onError={onImageError} />
        ) : <Shirt size={20} strokeWidth={1.4} aria-hidden="true" />}
      </div>
      <div className="veyora-admin-product-copy">
        <span className="veyora-admin-product-name">{product.name}</span>
        <span className="veyora-admin-product-slug">{product.slug}</span>
      </div>
    </div>
  );
}

function StockBadge({ stock }: { stock: number }) {
  const status = stock < 1 ? "out" : stock <= 5 ? "low" : "available";
  return (
    <span className={`veyora-admin-stock veyora-admin-stock--${status}`}>
      <span aria-hidden="true" /> {stock} · {getStockLabel(stock)}
    </span>
  );
}

function ProductTableRow(props: ProductRowProps) {
  const { product, imageUnavailable, onImageError, onUnavailableAction } = props;
  return (
    <tr>
      <td><ProductIdentity product={product} imageUnavailable={imageUnavailable} onImageError={onImageError} /></td>
      <td className="veyora-admin-price">{priceFormatter.format(product.price)}</td>
      <td><StockBadge stock={product.stock} /></td>
      <td className="veyora-admin-muted">{product.sizes.join(", ") || "—"}</td>
      <td className="veyora-admin-muted">{product.colors.join(", ") || "—"}</td>
      <td className="veyora-admin-row-actions">
        <Link to={`/admin/products/${product.id}/edit`} state={{ product }}>Edit</Link>
        <button type="button" onClick={onUnavailableAction}>Delete</button>
      </td>
    </tr>
  );
}

function ProductMobileCard(props: ProductRowProps) {
  const { product, imageUnavailable, onImageError, onUnavailableAction } = props;
  return (
    <article className="veyora-admin-mobile-card">
      <div className="veyora-admin-mobile-card__top">
        <ProductIdentity product={product} imageUnavailable={imageUnavailable} onImageError={onImageError} />
        <span className="veyora-admin-price">{priceFormatter.format(product.price)}</span>
      </div>
      <div className="veyora-admin-mobile-card__stock"><StockBadge stock={product.stock} /></div>
      <dl className="veyora-admin-mobile-card__attributes">
        <div><dt>Sizes</dt><dd>{product.sizes.join(", ") || "—"}</dd></div>
        <div><dt>Colours</dt><dd>{product.colors.join(", ") || "—"}</dd></div>
      </dl>
      <div className="veyora-admin-mobile-card__actions">
        <Link to={`/admin/products/${product.id}/edit`} state={{ product }}>Edit</Link>
        <button type="button" onClick={onUnavailableAction}>Delete</button>
      </div>
    </article>
  );
}

function ProductListSkeleton() {
  return (
    <div className="veyora-admin-skeleton-list" role="status" aria-label="Loading products" aria-busy="true">
      {Array.from({ length: 5 }, (_, index) => <div className="veyora-admin-skeleton-row" key={index} />)}
    </div>
  );
}
