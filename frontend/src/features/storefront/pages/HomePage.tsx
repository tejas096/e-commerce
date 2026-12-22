import { useEffect } from "react";
import { ArrowDown, Leaf, Shirt, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { ProductCollectionSection } from "../components/ProductCollectionSection";
import { StorefrontFooter } from "../components/StorefrontFooter";
import { StorefrontHeader } from "../components/StorefrontHeader";
import "./HomePage.css";

const HERO_IMAGE =
  "https://lh3.googleusercontent.com/aida/ALJJyrC7ex2d3rVlYOq4o7uAEiJPebj2uDretc84W0eM51MWxTRHO7CX2YT95ihlHpJSghQB4ieApA18chSsOtSdZl5FdW6vNVa_kupHaVeLc6P3b0nk26Tk9NQNDuneLK7ddYmYP8jNMY84IV1NRz8-5ovi3Gsw5f3G_4C6V7qMQZE67hdvM5ayOWidWfibKqGwcQ83X3Uw1F-QzB0uDDx9oO8LkqaSAnl-at46wKYknb-3Rhk_Y9l_uhhykM7gQH8";

export function HomePage() {
  useEffect(() => {
    document.title = "veyora. — Contemporary Indian Kurtis";
  }, []);

  return (
    <div className="veyora-homepage" id="top">
      <StorefrontHeader activePage="home" />

      <main>
        <section className="veyora-hero" aria-labelledby="hero-title">
          <img
            className="veyora-hero__image"
            src={HERO_IMAGE}
            alt="Indian woman wearing a contemporary kurti in soft natural light"
            fetchPriority="high"
          />
          <div className="veyora-hero__scrim" aria-hidden="true" />
          <div className="veyora-hero__content">
            <p className="veyora-eyebrow">A considered take on everyday dressing</p>
            <h1 id="hero-title">Quiet silhouettes in breathable weaves</h1>
            <p className="veyora-hero__copy">
              Contemporary Indian kurtis, made for ease through every part of your day.
            </p>
            <a className="veyora-button" href="#latest-arrivals">
              Shop the collection
              <ArrowDown size={17} aria-hidden="true" />
            </a>
          </div>
        </section>

        <div className="veyora-shop" id="shop">
          <ProductCollectionSection
            id="latest-arrivals"
            title="Latest Arrivals"
            description="Newly introduced silhouettes from the current season."
            collection="new-arrivals"
          />
          <ProductCollectionSection
            id="trending"
            title="Trending"
            description="Pieces finding their way into everyday wardrobes."
            collection="trending"
          />
          <ProductCollectionSection
            id="top-sales"
            title="Top Sales"
            description="The most requested pieces in the collection."
            collection="top-sales"
          />
        </div>

        <section className="veyora-home-promise" aria-label="The Veyora approach">
          <div className="veyora-home-promise__intro">
            <p className="veyora-eyebrow">The Veyora edit</p>
            <h2>Pieces that feel like you, every day.</h2>
            <Link to="/shop">Explore the collection <span aria-hidden="true">→</span></Link>
          </div>
          <div className="veyora-home-promise__points">
            <article><Leaf size={20} aria-hidden="true" /><h3>Easy fabrics</h3><p>Comfort-led textures for long, full days.</p></article>
            <article><Shirt size={20} aria-hidden="true" /><h3>Thoughtful fits</h3><p>Relaxed shapes with room to move.</p></article>
            <article><Sparkles size={20} aria-hidden="true" /><h3>Made to repeat</h3><p>Versatile favourites, season after season.</p></article>
          </div>
        </section>
      </main>

      <StorefrontFooter />
    </div>
  );
}
