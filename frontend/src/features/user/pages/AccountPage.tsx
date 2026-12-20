import { useEffect } from "react";
import { isAxiosError } from "axios";
import { Link } from "react-router-dom";
import { AlertCircle, Check, LoaderCircle, RefreshCw, UserRound } from "lucide-react";
import { StorefrontFooter } from "../../storefront/components/StorefrontFooter";
import { StorefrontHeader } from "../../storefront/components/StorefrontHeader";
import { useCurrentUser } from "../hooks/useCurrentUser";
import { useAuthStore } from "../../auth/stores/auth.store";
import "../../storefront/pages/HomePage.css";
import "./AccountPage.css";

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

function getErrorStatus(error: unknown): number | undefined {
  return isAxiosError(error) ? error.response?.status : undefined;
}

export function AccountPage() {
  const { data: user, error, isPending, isError, refetch, isFetching } = useCurrentUser();
  const setUser = useAuthStore((state) => state.setUser);
  const clearSession = useAuthStore((state) => state.clearSession);

  useEffect(() => {
    document.title = "My Account — veyora.";
  }, []);

  useEffect(() => {
    if (user) setUser(user);
  }, [setUser, user]);

  useEffect(() => {
    if (getErrorStatus(error) === 401) clearSession();
  }, [clearSession, error]);

  const signedOut = getErrorStatus(error) === 401 || getErrorStatus(error) === 403;

  return (
    <div className="veyora-homepage veyora-account-page">
      <StorefrontHeader activePage="account" />
      <main className="veyora-account-main">
        <div className="veyora-account-content">
          <div className="veyora-account-heading">
            <div>
              <p className="veyora-eyebrow">Your profile</p>
              <h1>My Account</h1>
              <p>View your Veyora account details.</p>
            </div>
          </div>

          {isPending ? (
            <section className="veyora-account-loading" aria-label="Loading your account" aria-busy="true">
              <div className="veyora-account-loading__summary">
                <div className="veyora-account-skeleton veyora-account-skeleton--avatar" />
                <div className="veyora-account-loading__text">
                  <div className="veyora-account-skeleton veyora-account-skeleton--name" />
                  <div className="veyora-account-skeleton veyora-account-skeleton--subline" />
                </div>
              </div>
              <div className="veyora-account-loading__details">
                <div className="veyora-account-skeleton veyora-account-skeleton--heading" />
                {[1, 2, 3, 4].map((row) => (
                  <div className="veyora-account-loading__row" key={row}>
                    <div className="veyora-account-skeleton veyora-account-skeleton--label" />
                    <div className="veyora-account-skeleton veyora-account-skeleton--value" />
                  </div>
                ))}
              </div>
            </section>
          ) : signedOut ? (
            <section className="veyora-account-state" role="status">
              <span className="veyora-account-state__icon"><UserRound size={21} aria-hidden="true" /></span>
              <h2>Sign in to view your account</h2>
              <p>Sign in or create an account to see your profile details.</p>
              <div className="veyora-account-state__actions">
                <Link className="veyora-account-button" to="/login">Sign in</Link>
                <Link className="veyora-account-button veyora-account-button--secondary" to="/signup">Create account</Link>
              </div>
            </section>
          ) : isError ? (
            <section className="veyora-account-state" role="alert">
              <span className="veyora-account-state__icon"><AlertCircle size={21} aria-hidden="true" /></span>
              <h2>We couldn’t load your account</h2>
              <p>Please check your connection and try again.</p>
              <button
                className="veyora-account-button"
                type="button"
                disabled={isFetching}
                onClick={() => void refetch()}
              >
                {isFetching ? <LoaderCircle size={16} className="veyora-account-spin" aria-hidden="true" /> : <RefreshCw size={16} aria-hidden="true" />}
                Try again
              </button>
            </section>
          ) : user ? (
            <div className="veyora-account-sections">
              <section className="veyora-account-summary" aria-labelledby="veyora-account-summary-title">
                <div className="veyora-account-avatar">
                  {user.image ? (
                    <img src={user.image} alt="" onError={(event) => { event.currentTarget.style.display = "none"; }} />
                  ) : (
                    <UserRound size={31} strokeWidth={1.5} aria-hidden="true" />
                  )}
                </div>
                <div className="veyora-account-summary__details">
                  <h2 id="veyora-account-summary-title">{user.name}</h2>
                  <span className="veyora-account-role">{user.role === "ADMIN" ? "Administrator" : "Customer account"}</span>
                  <p>Member since {dateFormatter.format(new Date(user.createdAt))}</p>
                </div>
              </section>

              <section className="veyora-account-information" aria-labelledby="veyora-account-information-title">
                <div className="veyora-account-information__heading">
                  <h2 id="veyora-account-information-title">Personal information</h2>
                </div>
                <dl>
                  <div className="veyora-account-field">
                    <dt>Name</dt>
                    <dd>{user.name}</dd>
                  </div>
                  <div className="veyora-account-field">
                    <dt>Email address</dt>
                    <dd className="veyora-account-field__value-with-status">
                      <span>{user.email}</span>
                      <span className={`veyora-account-status${user.isEmailVerified ? " is-verified" : ""}`}>
                        {user.isEmailVerified ? <Check size={13} aria-hidden="true" /> : null}
                        {user.isEmailVerified ? "Verified" : "Not verified"}
                      </span>
                    </dd>
                  </div>
                  <div className="veyora-account-field">
                    <dt>Mobile number</dt>
                    <dd className="veyora-account-field__value-with-status">
                      <span className={user.mobileNumber ? "" : "is-empty"}>{user.mobileNumber || "Not added"}</span>
                      <span className={`veyora-account-status${user.isMobileVerified ? " is-verified" : ""}`}>
                        {user.isMobileVerified ? <Check size={13} aria-hidden="true" /> : null}
                        {user.isMobileVerified ? "Verified" : "Not verified"}
                      </span>
                    </dd>
                  </div>
                  <div className="veyora-account-field">
                    <dt>Account created</dt>
                    <dd>{dateFormatter.format(new Date(user.createdAt))}</dd>
                  </div>
                </dl>
              </section>
            </div>
          ) : null}
        </div>
      </main>
      <StorefrontFooter />
    </div>
  );
}
