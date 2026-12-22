/** Shape returned by the backend's admin-only GET /api/user/allUsers route. */
export interface AdminCustomer {
  name: string;
  email: string;
  mobileNumber: string | null;
  cartItemsCount: number;
}
