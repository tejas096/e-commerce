import { useEffect, useMemo, useState } from "react";
import { isAxiosError } from "axios";
import { Link, useNavigate } from "react-router-dom";
import { AlertCircle, RefreshCw, Search, Store, Users, UserRound } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { toast } from "sonner";
import { useLogoutMutation } from "../../auth/hooks/useAuthMutations";
import { useAuthStore } from "../../auth/stores/auth.store";
import { userService } from "../../user/services/user.service";
import type { AdminCustomer } from "../../user/types/user.types";
import "./AdminProductsPage.css";
import "./AdminUsersPage.css";

export function AdminUsersPage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logoutMutation = useLogoutMutation();
  const [search, setSearch] = useState("");
  const usersQuery = useQuery({
    queryKey: ["admin", "users"],
    queryFn: userService.getAllUsers,
    retry: false,
  });

  useEffect(() => {
    document.title = "Customers — Veyora Admin";
  }, []);

  const users = usersQuery.data ?? [];
  const filteredUsers = useMemo(() => {
    const term = search.trim().toLocaleLowerCase();
    if (!term) return users;
    return users.filter((customer) =>
      [customer.name, customer.email, customer.mobileNumber ?? ""]
        .some((value) => value.toLocaleLowerCase().includes(term)),
    );
  }, [search, users]);

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      navigate("/login");
    } catch {
      toast.error("Could not sign out. Please try again.");
    }
  };

  const status = isAxiosError(usersQuery.error)
    ? usersQuery.error.response?.status
    : undefined;

  return (
    <div className="veyora-admin-page veyora-admin-users-page">
      <header className="veyora-admin-header">
        <div className="veyora-admin-header__inner">
          <div className="veyora-admin-brand-wrap">
            <Link className="veyora-admin-wordmark" to="/" aria-label="veyora home">veyora<span>.</span></Link>
            <span className="veyora-admin-divider" aria-hidden="true" />
            <span className="veyora-admin-label">Admin</span>
          </div>
          <nav className="veyora-admin-nav" aria-label="Admin navigation">
            <Link to="/admin/products">Products</Link>
            <span aria-current="page">Customers</span>
          </nav>
          <div className="veyora-admin-header__actions">
            <span className="veyora-admin-user">{user?.name ?? "Administrator"}</span>
            <Link className="veyora-admin-store-link" to="/" title="Return to storefront">
              <Store size={16} aria-hidden="true" /><span>Storefront</span>
            </Link>
            <button className="veyora-admin-signout" type="button" disabled={logoutMutation.isPending} onClick={() => void handleLogout()}>
              {logoutMutation.isPending ? "Signing out…" : "Sign out"}
            </button>
          </div>
        </div>
      </header>

      <main className="veyora-admin-main">
        <Link className="veyora-admin-back" to="/admin/products">← Back to products</Link>
        <div className="veyora-admin-page-heading">
          <div>
            <p className="veyora-admin-eyebrow">Customer directory</p>
            <h1>Customers</h1>
            <p className="veyora-admin-subtitle">View registered customer contact details and their cart activity.</p>
          </div>
        </div>

        <section className="veyora-admin-list" aria-label="Registered customers" aria-busy={usersQuery.isPending}>
          <div className="veyora-admin-list__toolbar">
            <label className="veyora-admin-search">
              <Search size={17} aria-hidden="true" />
              <span className="veyora-admin-sr-only">Search customers</span>
              <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search name, email, or phone" />
            </label>
            {!usersQuery.isPending && !usersQuery.isError ? (
              <p className="veyora-admin-results-count">{filteredUsers.length} {filteredUsers.length === 1 ? "customer" : "customers"}</p>
            ) : null}
          </div>

          {usersQuery.isPending ? (
            <div className="veyora-admin-users-loading" role="status" aria-label="Loading customers">
              <span /><span /><span /><span />
            </div>
          ) : usersQuery.isError ? (
            <div className="veyora-admin-state" role="alert">
              <AlertCircle size={27} aria-hidden="true" />
              <h2>{status === 401 || status === 403 ? "Admin access could not be verified" : "Customers couldn’t be loaded"}</h2>
              <p>{status === 401 || status === 403 ? "Sign in with an administrator account to view customers." : "Check the connection and try again."}</p>
              <button className="veyora-admin-secondary-button" type="button" onClick={() => void usersQuery.refetch()}>
                <RefreshCw size={15} aria-hidden="true" /> Try again
              </button>
            </div>
          ) : users.length === 0 ? (
            <div className="veyora-admin-state" role="status">
              <Users size={27} aria-hidden="true" />
              <h2>No customers yet</h2>
              <p>Registered customer accounts will appear here.</p>
            </div>
          ) : filteredUsers.length === 0 ? (
            <div className="veyora-admin-state" role="status">
              <Search size={25} aria-hidden="true" />
              <h2>No matching customers</h2>
              <p>Try another search term.</p>
              <button className="veyora-admin-secondary-button" type="button" onClick={() => setSearch("")}>Clear search</button>
            </div>
          ) : (
            <>
              <div className="veyora-admin-table-wrap">
                <table className="veyora-admin-table veyora-admin-users-table">
                  <thead><tr><th scope="col">Customer</th><th scope="col">Email</th><th scope="col">Mobile number</th><th scope="col">Cart records</th></tr></thead>
                  <tbody>{filteredUsers.map((customer) => <CustomerRow key={`${customer.email}`} customer={customer} />)}</tbody>
                </table>
              </div>
              <div className="veyora-admin-mobile-products veyora-admin-mobile-customers">
                {filteredUsers.map((customer) => <CustomerCard key={customer.email} customer={customer} />)}
              </div>
            </>
          )}
        </section>
        <p className="veyora-admin-api-note">The backend returns customer accounts only, with no pagination. Cart records count saved cart entries, not the total item quantity.</p>
      </main>
    </div>
  );
}

function CustomerIdentity({ customer }: { customer: AdminCustomer }) {
  return (
    <div className="veyora-admin-customer-identity">
      <span aria-hidden="true"><UserRound size={17} /></span>
      <strong>{customer.name}</strong>
    </div>
  );
}

function CustomerRow({ customer }: { customer: AdminCustomer }) {
  return (
    <tr>
      <td><CustomerIdentity customer={customer} /></td>
      <td><a className="veyora-admin-customer-link" href={`mailto:${customer.email}`}>{customer.email}</a></td>
      <td>{customer.mobileNumber ? <a className="veyora-admin-customer-link" href={`tel:${customer.mobileNumber}`}>{customer.mobileNumber}</a> : <span className="veyora-admin-muted">Not provided</span>}</td>
      <td><span className="veyora-admin-cart-count">{customer.cartItemsCount}</span></td>
    </tr>
  );
}

function CustomerCard({ customer }: { customer: AdminCustomer }) {
  return (
    <article className="veyora-admin-customer-card">
      <CustomerIdentity customer={customer} />
      <dl>
        <div><dt>Email</dt><dd><a className="veyora-admin-customer-link" href={`mailto:${customer.email}`}>{customer.email}</a></dd></div>
        <div><dt>Mobile</dt><dd>{customer.mobileNumber ? <a className="veyora-admin-customer-link" href={`tel:${customer.mobileNumber}`}>{customer.mobileNumber}</a> : "Not provided"}</dd></div>
        <div><dt>Cart records</dt><dd>{customer.cartItemsCount}</dd></div>
      </dl>
    </article>
  );
}
