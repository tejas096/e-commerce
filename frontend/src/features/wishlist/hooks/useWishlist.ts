import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { parseApiError } from "../../../lib/apiClient";
import { wishlistService } from "../services/wishlist.service";
import type { WishlistResponse } from "../types/wishlist.types";

type WishlistMutationResponse = WishlistResponse<unknown>;

export function useWishlist(userId: string | undefined) {
  return useQuery({
    queryKey: ["wishlist", userId],
    queryFn: wishlistService.getWishlist,
    enabled: Boolean(userId),
    retry: false,
    staleTime: 5 * 60 * 1000,
  });
}

function useWishlistMutation<TVariables>(
  mutationFn: (variables: TVariables) => Promise<WishlistMutationResponse>,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: async (response) => {
      toast.success(response.message);
      await queryClient.invalidateQueries({ queryKey: ["wishlist"] });
    },
    onError: (error) => toast.error(parseApiError(error).message),
  });
}

export function useAddWishlistItem() {
  return useWishlistMutation((productId: string) => wishlistService.addItem(productId));
}

export function useRemoveWishlistItem() {
  return useWishlistMutation((productId: string) => wishlistService.removeItem(productId));
}

export function useClearWishlist() {
  return useWishlistMutation(() => wishlistService.clearWishlist());
}
