import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";

interface AuthLayoutProps {
  children: ReactNode;
}

/**
 * Shared responsive authentication shell matching the Atelier Storefront Stitch design
 * across mobile (full-bleed white) and desktop (centered card on secondary surface).
 */
export function AuthLayout({ children }: AuthLayoutProps) {
  return (
    <div className="bg-surface md:bg-surface-secondary text-on-surface font-body antialiased min-h-screen flex flex-col overflow-x-hidden">
      <header className="bg-surface border-b border-border-default">
        <div className="max-w-[1440px] mx-auto px-4 md:px-12 h-14 md:h-20 flex items-center justify-between">
          <Link
            to="/"
            className="inline-flex items-center gap-1 md:gap-2 text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm"
          >
              <span className="inline-flex items-center justify-center w-7 h-7 md:w-8 md:h-8 rounded bg-primary text-on-primary font-display text-title-sm">
              V
            </span>
            <span className="font-display text-title-md md:text-title-lg tracking-tight uppercase">
              veyora.
            </span>
          </Link>

          <Link
            to="/"
            className="inline-flex items-center gap-1 font-label text-label-md md:text-label-lg text-on-surface-secondary hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded-sm transition-colors duration-state-change"
          >
            <ArrowLeft className="w-4 h-4 md:w-[18px] md:h-[18px]" aria-hidden="true" />
            <span className="hidden md:inline">Back to Store</span>
            <span className="md:hidden">Store</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex flex-col md:items-center md:justify-center px-4 py-8 md:py-16">
        <div className="w-full md:max-w-md bg-surface md:border md:border-border-default md:rounded md:p-12 flex-1 md:flex-initial flex flex-col">
          {children}
        </div>
      </main>

      <footer className="hidden md:block py-6 px-12 text-center">
        <p className="font-body text-body-sm text-on-surface-secondary">
          © 2026 veyora. Secure customer authentication.
        </p>
      </footer>
    </div>
  );
}
