import { useEffect } from "react";
import { Clock3, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { StorefrontFooter } from "../components/StorefrontFooter";
import { StorefrontHeader } from "../components/StorefrontHeader";
import "./HomePage.css";
import "./InfoPages.css";

export function ContactPage() {
  useEffect(() => { document.title = "Contact us — veyora."; }, []);

  return (
    <div className="veyora-homepage veyora-info-page">
      <StorefrontHeader activePage="contact" />
      <main>
        <section className="veyora-contact-intro">
          <p className="veyora-eyebrow">We’re here to help</p>
          <h1 id="contact-title">Let’s talk.</h1>
          <p>Need help with an order, a size, or choosing your next favourite? Our small team would love to hear from you.</p>
        </section>
        <section className="veyora-contact-layout" aria-labelledby="contact-title">
          <div className="veyora-contact-cards">
            <a className="veyora-contact-card" href="mailto:hello@veyora.in"><span className="veyora-contact-card__icon"><Mail size={19} aria-hidden="true" /></span><span className="veyora-contact-card__label">Email us</span><strong>hello@veyora.in</strong><small>For orders, fit and general questions</small></a>
            <a className="veyora-contact-card" href="tel:+918045678901"><span className="veyora-contact-card__icon"><Phone size={19} aria-hidden="true" /></span><span className="veyora-contact-card__label">Call our team</span><strong>+91 80 4567 8901</strong><small>Monday–Saturday, 10:00 am–6:00 pm IST</small></a>
            {/* <a className="veyora-contact-card" href="https://instagram.com/veyora.studio" target="_blank" rel="noreferrer"><span className="veyora-contact-card__icon"><Instagram size={19} aria-hidden="true" /></span><span className="veyora-contact-card__label">Follow along</span><strong>@veyora.studio</strong><small>New arrivals, styling and studio notes</small></a> */}
          </div>
          <aside className="veyora-contact-note">
            <p className="veyora-eyebrow">A note from our team</p>
            <h2>Thoughtful help, from real people.</h2>
            <p>We usually reply to email within one business day. For an order question, include your order number so we can help faster.</p>
            <div><Clock3 size={17} aria-hidden="true" /><span>Support hours<br /><strong>Mon–Sat · 10 am–6 pm IST</strong></span></div>
            <div><MapPin size={17} aria-hidden="true" /><span>Studio<br /><strong>Indiranagar, Bengaluru, Karnataka</strong></span></div>
          </aside>
        </section>
        <section className="veyora-contact-bottom"><MessageCircle size={19} aria-hidden="true" /><p>Looking for something special? <Link to="/shop">Browse the collection</Link>, or email us and we’ll point you in the right direction.</p></section>
      </main>
      <StorefrontFooter />
    </div>
  );
}
