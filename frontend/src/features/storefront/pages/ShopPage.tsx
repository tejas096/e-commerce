import { useEffect, useMemo, useState } from "react";
import { PackageOpen, RefreshCw, Search, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { ProductCard } from "../components/ProductCard";
import { StorefrontFooter } from "../components/StorefrontFooter";
import { StorefrontHeader } from "../components/StorefrontHeader";
import { productService } from "../services/product.service";
import type { Product } from "../types/product.types";
import "./HomePage.css";
import "./ShopPage.css";

type SortOption = "newest" | "price-low" | "price-high" | "name";

function sortProducts(products: Product[], sort: SortOption) {
  const sortedProducts = [...products];
  if (sort === "price-low") return sortedProducts.sort((a, b) => a.price - b.price);
  if (sort === "price-high") return sortedProducts.sort((a, b) => b.price - a.price);
  if (sort === "name") return sortedProducts.sort((a, b) => a.name.localeCompare(b.name));
  return sortedProducts.sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
}

export function ShopPage() {
  const [search, setSearch] = useState("");
  const [sizeFilter, setSizeFilter] = useState("");
  const [colorFilter, setColorFilter] = useState("");
  const [sort, setSort] = useState<SortOption>("newest");
  const productsQuery = useQuery({
    queryKey: ["products", "all"],
    queryFn: productService.getAll,
    retry: false,
    staleTime: 2 * 60 * 1000,
  });

  useEffect(() => {
    document.title = "Shop — veyora.";
  }, []);

  const products = productsQuery.data ?? [];
  const sizes = useMemo(
    () => [...new Set(products.flatMap((product) => product.sizes))].sort(),
    [products],
  );
  const colors = useMemo(
    () => [...new Set(products.flatMap((product) => product.colors))].sort((a, b) => a.localeCompare(b)),
    [products],
  );
  const filteredProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLocaleLowerCase();
    const filtered = products.filter((product) => {
      const matchesSearch =
        !normalizedSearch ||
        product.name.toLocaleLowerCase().includes(normalizedSearch) ||
        product.slug.toLocaleLowerCase().includes(normalizedSearch);
      const matchesSize = !sizeFilter || product.sizes.includes(sizeFilter);
      const matchesColor = !colorFilter || product.colors.includes(colorFilter);
      return matchesSearch && matchesSize && matchesColor;
    });
    return sortProducts(filtered, sort);
  }, [colorFilter, products, search, sizeFilter, sort]);

  const hasActiveFilters = Boolean(search || sizeFilter || colorFilter);
  const clearFilters = () => {
    setSearch("");
    setSizeFilter("");
    setColorFilter("");
    setSort("newest");
  };

  return (
    <div className="veyora-homepage veyora-shop-page">
      <StorefrontHeader activePage="shop" />
      <main>
        <section className="veyora-shop-intro" aria-labelledby="shop-title">
          <nav className="veyora-shop-breadcrumb" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">Shop</span>
          </nav>
          <p className="veyora-eyebrow">The Veyora collection</p>
          <h1 id="shop-title">Shop all</h1>
          <p className="veyora-shop-intro__copy">Explore contemporary kurtis and everyday silhouettes from Veyora.</p>
        </section>

        <section className="veyora-shop-catalog" aria-label="Shop products" aria-busy={productsQuery.isPending}>
          <div className="veyora-shop-controls">
            <label className="veyora-shop-search">
              <Search size={17} aria-hidden="true" />
              <span className="veyora-shop-sr-only">Search products</span>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search the collection"
              />
              {search ? (
                <button type="button" aria-label="Clear search" onClick={() => setSearch("")}>
                  <X size={15} aria-hidden="true" />
                </button>
              ) : null}
            </label>

            <div className="veyora-shop-filters">
              <label>
                <span>Size</span>
                <select value={sizeFilter} onChange={(event) => setSizeFilter(event.target.value)}>
                  <option value="">All sizes</option>
                  {sizes.map((size) => <option key={size} value={size}>{size}</option>)}
                </select>
              </label>
              <label>
                <span>Colour</span>
                <select value={colorFilter} onChange={(event) => setColorFilter(event.target.value)}>
                  <option value="">All colours</option>
                  {colors.map((color) => <option key={color} value={color}>{color}</option>)}
                </select>
              </label>
              <label>
                <span>Sort by</span>
                <select value={sort} onChange={(event) => setSort(event.target.value as SortOption)}>
                  <option value="newest">Newest</option>
                  <option value="price-low">Price: low to high</option>
                  <option value="price-high">Price: high to low</option>
                  <option value="name">Name</option>
                </select>
              </label>
            </div>
          </div>

          <div className="veyora-shop-results-heading">
            <p aria-live="polite">
              {productsQuery.isPending
                ? "Loading products"
                : `${filteredProducts.length} ${filteredProducts.length === 1 ? "piece" : "pieces"}`}
            </p>
            {hasActiveFilters ? (
              <button className="veyora-shop-clear-filters" type="button" onClick={clearFilters}>Clear filters</button>
            ) : null}
          </div>

          {productsQuery.isPending ? (
            <div className="veyora-product-grid" aria-label="Loading products">
              {Array.from({ length: 8 }, (_, index) => (
                <div className="veyora-product-skeleton" key={index} aria-hidden="true">
                  <div className="veyora-product-skeleton__image" />
                  <div className="veyora-product-skeleton__line" />
                  <div className="veyora-product-skeleton__line veyora-product-skeleton__line--short" />
                </div>
              ))}
            </div>
          ) : productsQuery.isError ? (
            <div className="veyora-shop-state" role="alert">
              <PackageOpen size={25} aria-hidden="true" />
              <h2>We couldn’t load the collection</h2>
              <p>Please check your connection and try again.</p>
              <button type="button" onClick={() => void productsQuery.refetch()}>
                <RefreshCw size={15} aria-hidden="true" /> Try again
              </button>
            </div>
          ) : products.length === 0 ? (
            <div className="veyora-shop-state" role="status">
              <PackageOpen size={25} aria-hidden="true" />
              <h2>The collection is taking shape</h2>
              <p>There are no products to show right now.</p>
              <Link to="/">Back to Veyora home</Link>
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="veyora-shop-state" role="status">
              <Search size={24} aria-hidden="true" />
              <h2>No pieces match those filters</h2>
              <p>Try a different search or clear the filters.</p>
              <button type="button" onClick={clearFilters}>Clear filters</button>
            </div>
          ) : (
            <div className="veyora-product-grid">
              {filteredProducts.map((product) => <ProductCard key={product.id} product={product} />)}
            </div>
          )}
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}
