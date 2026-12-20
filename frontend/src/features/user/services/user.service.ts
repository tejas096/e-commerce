import { apiClient } from "../../../lib/apiClient";
import type { ApiSuccessResponse, SafeUser } from "../../auth/types/auth.types";

/** The backend mounts the current-user route at GET /api/user. */
export const userService = {
  getCurrentUser: async (): Promise<SafeUser> => {
    const response = await apiClient.get<ApiSuccessResponse<SafeUser>>("/user");
    if (!response.data.data) {
      throw new Error("The user profile was missing from the server response.");
    }
    return response.data.data;
  },
};
