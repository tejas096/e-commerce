import { apiClient } from "../../../lib/apiClient";
import type { Product, ProductListResponse } from "../../storefront/types/product.types";

interface ProductMutationResponse {
  success: boolean;
  message: string;
  data: Product;
}

const ADMIN_PRODUCT_LIMIT = 50;

export const adminProductsService = {
  getProducts: async (): Promise<Product[]> => {
    const response = await apiClient.get<ProductListResponse>("/products", {
      params: { type: "all", limit: ADMIN_PRODUCT_LIMIT },
    });
    return response.data.data;
  },

  createProduct: async (formData: FormData): Promise<ProductMutationResponse> => {
    const response = await apiClient.post<ProductMutationResponse>("/products", formData);
    return response.data;
  },

  updateProduct: async (
    id: string,
    payload: Record<string, unknown> | FormData,
  ): Promise<ProductMutationResponse> => {
    const response = await apiClient.put<ProductMutationResponse>(`/products/${id}`, payload);
    return response.data;
  },
};
