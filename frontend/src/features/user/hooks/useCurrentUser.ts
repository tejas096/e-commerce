import { useQuery } from "@tanstack/react-query";
import { userService } from "../services/user.service";

export function useCurrentUser(enabled = true) {
  return useQuery({
    queryKey: ["user", "current"],
    queryFn: userService.getCurrentUser,
    retry: false,
    staleTime: 5 * 60 * 1000,
    enabled,
  });
}
