import { apiClient } from "../../../lib/apiClient";
import axios from "axios";
import type {
  Product,
  ProductDetails,
  ProductDetailResponse,
  ProductCollectionType,
  ProductListResponse,
} from "../types/product.types";

const HOMEPAGE_PRODUCT_LIMIT = 4;
const SHOP_PRODUCT_LIMIT = 50;

/** Read-only storefront requests for the product collections shown on Home. */
export const productService = {
  getCollection: async (
    type: ProductCollectionType,
  ): Promise<Product[]> => {
    const response = await apiClient.get<ProductListResponse>("/products", {
      params: { type, limit: HOMEPAGE_PRODUCT_LIMIT },
    });

    return response.data.data;
  },

  getAll: async (): Promise<Product[]> => {
    const response = await apiClient.get<ProductListResponse>("/products", {
      params: { type: "all", limit: SHOP_PRODUCT_LIMIT },
    });
    return response.data.data;
  },

  getDetails: async (id: string): Promise<ProductDetails | null> => {
    try {
      const response = await apiClient.get<ProductDetailResponse>(`/products/${id}`);
      if (response.data.data) return response.data.data;
    } catch (error) {
      // The checked-in backend currently returns 404 for an existing product here.
      // Fall back to its public product listing so the storefront can still open it.
      if (!axios.isAxiosError(error) || error.response?.status !== 404) throw error;
    }

    const response = await apiClient.get<ProductListResponse>("/products", {
      params: { type: "all", limit: 50 },
    });
    return response.data.data.find((product) => product.id === id) ?? null;
  },
};
