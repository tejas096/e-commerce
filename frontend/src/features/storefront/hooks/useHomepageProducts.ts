import { useQuery } from "@tanstack/react-query";
import { productService } from "../services/product.service";
import type { ProductCollectionType } from "../types/product.types";

/** Each homepage row has an independent cache, loading state, and retry action. */
export function useProductCollection(type: ProductCollectionType) {
  return useQuery({
    queryKey: ["products", type, 4],
    queryFn: () => productService.getCollection(type),
  });
}
