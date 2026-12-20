/** Fields returned by GET /api/products for storefront product cards. */
export interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription: string | null;
  price: number;
  compareAtPrice: number | null;
  stock: number;
  sizes: string[];
  colors: string[];
  images: string[];
  averageRating: number;
  totalReviews: number;
  createdAt: string;
}

export type ProductCollectionType =
  | "new-arrivals"
  | "trending"
  | "top-sales";

export interface ProductListResponse {
  success: boolean;
  message: string;
  data: Product[];
}

/** Extra fields documented for GET /api/products/:id. */
export interface ProductDetails extends Product {
  description?: string | null;
  specifications?: Record<string, unknown> | null;
  updatedAt?: string;
}

export interface ProductDetailResponse {
  success: boolean;
  message: string;
  data: ProductDetails | null;
}
