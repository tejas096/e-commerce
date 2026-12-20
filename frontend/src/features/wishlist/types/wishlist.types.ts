export interface WishlistProduct {
  id: string;
  name: string;
  slug: string;
  price: number;
  compareAtPrice: number | null;
  images: string[];
  stock: number;
  sizes: string[];
  colors: string[];
  averageRating: number;
  totalReviews: number;
}

export interface WishlistResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export interface AddWishlistItemResponse {
  productId: string;
}
