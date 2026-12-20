import { useEffect } from "react";
import { ArrowDown, Camera, Globe, Mail } from "lucide-react";
import { ProductCollectionSection } from "../components/ProductCollectionSection";
import { StorefrontFooter } from "../components/StorefrontFooter";
import { StorefrontHeader } from "../components/StorefrontHeader";
import "./HomePage.css";

const HERO_IMAGE =
  "https://lh3.googleusercontent.com/aida/ALJJyrC7ex2d3rVlYOq4o7uAEiJPebj2uDretc84W0eM51MWxTRHO7CX2YT95ihlHpJSghQB4ieApA18chSsOtSdZl5FdW6vNVa_kupHaVeLc6P3b0nk26Tk9NQNDuneLK7ddYmYP8jNMY84IV1NRz8-5ovi3Gsw5f3G_4C6V7qMQZE67hdvM5ayOWidWfibKqGwcQ83X3Uw1F-QzB0uDDx9oO8LkqaSAnl-at46wKYknb-3Rhk_Y9l_uhhykM7gQH8";

// Add the real href values here when Veyora's contact channels are ready.
interface ContactChannel {
  label: string;
  description: string;
  href: string | null;
  Icon: typeof Camera;
}

const contactChannels: ContactChannel[] = [
  { label: "Instagram", description: "Follow Veyora", href: null, Icon: Camera },
  { label: "Email", description: "Send us an email", href: null, Icon: Mail },
  { label: "Other channels", description: "More ways to connect", href: null, Icon: Globe },
];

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

        <section className="veyora-about" id="about" aria-labelledby="about-title">
          <div className="veyora-about__intro">
            <h2 className="veyora-section-title" id="about-title">About veyora.</h2>
            <p>
              Rooted in contemporary Indian dressing, veyora. focuses on breathable
              natural weaves, measured proportions, and quiet everyday silhouettes.
            </p>
          </div>
          <div className="veyora-about__principles">
            <article>
              <span className="veyora-about__number" aria-hidden="true">01</span>
              <h3>Breathable weaves</h3>
              <p>Cotton, linen, and mulmul textiles chosen for warm climates.</p>
            </article>
            <article>
              <span className="veyora-about__number" aria-hidden="true">02</span>
              <h3>Quiet silhouettes</h3>
              <p>Clean necklines and relaxed tailoring for everyday wear.</p>
            </article>
            <article>
              <span className="veyora-about__number" aria-hidden="true">03</span>
              <h3>Restrained palette</h3>
              <p>Earth-led shades that sit easily alongside the pieces you own.</p>
            </article>
          </div>
        </section>

        <section className="veyora-contact" id="contact" aria-labelledby="contact-title">
          <div className="veyora-contact__intro">
            <p className="veyora-eyebrow">Stay connected</p>
            <h2 className="veyora-section-title" id="contact-title">Contact</h2>
            <p>Questions about sizing, orders, or new arrivals? Find the right way to reach us below.</p>
          </div>
          <div className="veyora-contact__channels">
            {contactChannels.map(({ label, description, href, Icon }) => {
              const content = (
                <>
                  <span className="veyora-contact__icon"><Icon size={19} aria-hidden="true" /></span>
                  <span className="veyora-contact__label">{label}</span>
                  <span className="veyora-contact__description">{description}</span>
                  <span className="veyora-contact__status">
                    {href ? "Open link" : "Link coming soon"}
                  </span>
                </>
              );

              return href ? (
                <a
                  className="veyora-contact__channel"
                  href={href}
                  key={label}
                  target={href.startsWith("http") ? "_blank" : undefined}
                  rel={href.startsWith("http") ? "noreferrer" : undefined}
                >
                  {content}
                </a>
              ) : (
                <div className="veyora-contact__channel is-unavailable" key={label}>
                  {content}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <StorefrontFooter />
    </div>
  );
}
