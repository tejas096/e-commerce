import { useEffect } from "react";
import { ArrowRight, Leaf, Scissors, Sun } from "lucide-react";
import { Link } from "react-router-dom";
import { StorefrontFooter } from "../components/StorefrontFooter";
import { StorefrontHeader } from "../components/StorefrontHeader";
import "./HomePage.css";
import "./InfoPages.css";

const ABOUT_IMAGE = "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1600&q=85";

export function AboutPage() {
  useEffect(() => { document.title = "Our story — veyora."; }, []);

  return (
    <div className="veyora-homepage veyora-info-page">
      <StorefrontHeader activePage="about" />
      <main>
        <section className="veyora-info-hero veyora-info-hero--about" aria-labelledby="about-title">
          <div className="veyora-info-hero__copy">
            <p className="veyora-eyebrow">A little about us</p>
            <h1 id="about-title">Everyday Indian wear, with room to breathe.</h1>
            <p>Veyora is an independent contemporary label from Bengaluru, making the pieces we want to reach for again and again.</p>
            <Link className="veyora-button" to="/shop">Discover the collection <ArrowRight size={16} aria-hidden="true" /></Link>
          </div>
          <div className="veyora-info-hero__image-wrap"><img src={ABOUT_IMAGE} alt="Details of a softly draped Indian kurti in a natural fabric" /></div>
        </section>

        <section className="veyora-story" aria-labelledby="story-title">
          <p className="veyora-eyebrow">Our point of view</p>
          <h2 id="story-title">Good clothes should make the day feel easier.</h2>
          <p>Veyora began with a simple thought: getting dressed should feel as good as getting on with your day. We look to the colour, craft and ease of Indian dressing, then bring it into clean, modern silhouettes that work across the moments in between.</p>
          <p>Each collection is built around wearable colour, considered details and fabrics chosen for comfort. We keep the design quiet so the person wearing it can be entirely themselves.</p>
        </section>

        <section className="veyora-values" aria-label="What guides our collections">
          <article><span>01</span><Leaf size={20} aria-hidden="true" /><h2>Comfort comes first</h2><p>Breathable cottons and soft textures selected for the rhythm of everyday life.</p></article>
          <article><span>02</span><Scissors size={20} aria-hidden="true" /><h2>Considered details</h2><p>Thoughtful finishing, balanced proportions and just enough personality.</p></article>
          <article><span>03</span><Sun size={20} aria-hidden="true" /><h2>Easy to make your own</h2><p>Versatile kurtis that welcome your favourite layers, jewellery and shoes.</p></article>
        </section>

        <section className="veyora-about-cta">
          <div><p className="veyora-eyebrow">Meet your next favourite</p><h2>Find a piece for your everyday.</h2></div>
          <Link className="veyora-button" to="/shop">Shop Veyora <ArrowRight size={16} aria-hidden="true" /></Link>
        </section>
      </main>
      <StorefrontFooter />
    </div>
  );
}
