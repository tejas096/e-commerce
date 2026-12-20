import { Link } from "react-router-dom";

const homeLinks = [
  { label: "Latest Arrivals", href: "/#latest-arrivals" },
  { label: "Trending", href: "/#trending" },
  { label: "Top Sales", href: "/#top-sales" },
];

const exploreLinks = [
  { label: "Home", href: "/#top" },
  { label: "About", href: "/#about" },
  { label: "Contact", href: "/#contact" },
];

export function StorefrontFooter() {
  return (
    <footer className="veyora-footer">
      <div className="veyora-footer__brand">
        <Link className="veyora-wordmark" to="/" aria-label="veyora home">
          veyora<span>.</span>
        </Link>
        <p>Contemporary Indian kurtis shaped in breathable weaves and quiet silhouettes.</p>
      </div>
      <div className="veyora-footer__column">
        <h2 className="veyora-footer__heading">Shop</h2>
        {homeLinks.map((item) => (
          <a key={item.label} href={item.href}>{item.label}</a>
        ))}
      </div>
      <div className="veyora-footer__column">
        <h2 className="veyora-footer__heading">Explore</h2>
        {exploreLinks.map((item) => (
          <a key={item.label} href={item.href}>{item.label}</a>
        ))}
      </div>
      <div className="veyora-footer__column">
        <h2 className="veyora-footer__heading">Connect</h2>
        <p>Instagram and support details will be added here.</p>
      </div>
      <div className="veyora-footer__bottom">
        <p>© {new Date().getFullYear()} veyora. All rights reserved.</p>
        <p>Made for everyday dressing.</p>
      </div>
    </footer>
  );
}
