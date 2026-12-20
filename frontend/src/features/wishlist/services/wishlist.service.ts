import { apiClient } from "../../../lib/apiClient";
import type {
  AddWishlistItemResponse,
  WishlistProduct,
  WishlistResponse,
} from "../types/wishlist.types";

export const wishlistService = {
  getWishlist: async (): Promise<WishlistProduct[]> => {
    const response = await apiClient.get<WishlistResponse<WishlistProduct[]>>("/wishlist");
    return response.data.data;
  },

  addItem: async (productId: string): Promise<WishlistResponse<AddWishlistItemResponse>> => {
    const response = await apiClient.post<WishlistResponse<AddWishlistItemResponse>>(
      "/wishlist",
      { productId },
    );
    return response.data;
  },

  removeItem: async (productId: string): Promise<WishlistResponse<string[]>> => {
    const response = await apiClient.delete<WishlistResponse<string[]>>(
      `/wishlist/${productId}`,
    );
    return response.data;
  },

  clearWishlist: async (): Promise<WishlistResponse<string[]>> => {
    const response = await apiClient.delete<WishlistResponse<string[]>>("/wishlist");
    return response.data;
  },
};
