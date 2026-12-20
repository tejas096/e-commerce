import { useQuery } from "@tanstack/react-query";
import { productService } from "../services/product.service";
import type { ProductDetails } from "../types/product.types";

export function useProductDetails(id: string | undefined, initialData?: ProductDetails) {
  return useQuery({
    queryKey: ["product", id],
    queryFn: () => productService.getDetails(id!),
    enabled: Boolean(id),
    retry: false,
    initialData,
    staleTime: 5 * 60 * 1000,
  });
}
