import PublicNav from "../components/PublicNav";
import PublicFooter from "../components/PublicFooter";
import LocationBar from "../components/LocationBar";
import PublicMenu from "../components/PublicMenu";
import { MENU_CATEGORIES, MENU_DEALS, EXTRA_TOPPINGS } from "../lib/menuData";
import { SITE } from "../lib/publicSite";

/* The homepage IS the public menu (merged 2026-11-30 at the owner's
   direction): hero + location + deals + every category with photos
   and sizes + toppings + search, all on /. The old /menu route
   permanently redirects here. Menu data is the bundled shared module
   (lib/menuData.js) — the same module the POS seeds from. */

export const metadata = {
  metadataBase: new URL("https://zatoor-fastfood.vercel.app"),
  title:
    "Zatoor Fast Food — Menu | Pizzas, Shawarma, Wraps, Burgers & Deals in Rajgarh, Lahore",
  description:
    "Zatoor Fast Food, Sham Nagar Rajgarh Lahore — full menu: pizzas in Small/Medium/Large, shawarma, wraps, burgers, loaded fries and family deals. Free delivery within 2 km — order on WhatsApp.",
  robots: { index: true, follow: true },
  openGraph: {
    title: "Zatoor Fast Food — Menu | Rajgarh, Lahore",
    description:
      "Pizzas, shawarma, wraps, burgers & family deals. Free delivery within 2 km. Order on WhatsApp.",
    type: "website",
    images: ["/images/hero.jpg"],
  },
};

export default function Home() {
  return (
    <div className="pub-page">
      <PublicNav />

      {/* HERO */}
      <section className="pub-hero">
        <div className="pub-wrap pub-hero-grid">
          <div className="pub-hero-copy">
            <span className="pub-badge">
              {SITE.area} · Free delivery within 2 km
            </span>
            <h1>
              FRESH, HOT &<br />
              <span className="pub-hero-accent">FULL OF FLAVOUR.</span>
            </h1>
            <p className="pub-hero-sub">
              Pizzas in every size, shawarma, wraps, zinger burgers, loaded
              fries and family deals — made fresh at {SITE.name} and
              delivered hot to your door. The full menu is right below.
            </p>
            <div className="pub-cta-row">
              <a
                className="pub-btn pub-btn-whatsapp pub-btn-lg"
                href={`https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(
                  `Hi ${SITE.name}! I want to place an order`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Order on WhatsApp
              </a>
              <a href="#deals" className="pub-btn pub-btn-outline pub-btn-lg">
                Browse the Menu ↓
              </a>
            </div>
            <div className="pub-hero-meta">
              <span>📞 {SITE.phoneDisplay}</span>
              <span>🚚 Free delivery within 2 km</span>
              <span>💵 Cash on delivery</span>
            </div>
          </div>
          <div className="pub-hero-media">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/images/hero.jpg"
              alt="Fresh pizzas, shawarma and burgers at Zatoor Fast Food"
            />
          </div>
        </div>
      </section>

      <div className="pub-wrap">
        <LocationBar />
      </div>

      {/* FULL MENU */}
      <div className="pub-wrap pub-menu-body">
        <PublicMenu
          categories={MENU_CATEGORIES}
          deals={MENU_DEALS}
          toppings={EXTRA_TOPPINGS}
        />
      </div>

      {/* CTA */}
      <section className="pub-cta">
        <div className="pub-wrap pub-cta-inner">
          <h2>Hungry Yet?</h2>
          <p>Tap once — we&apos;ll bring the flavour.</p>
          <div className="pub-cta-row" style={{ justifyContent: "center" }}>
            <a
              className="pub-btn pub-btn-whatsapp pub-btn-lg"
              href={`https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(
                `Hi ${SITE.name}! I want to place an order`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Order on WhatsApp
            </a>
            <a href="#deals" className="pub-btn pub-btn-outline pub-btn-lg">
              Back to the Menu
            </a>
          </div>
        </div>
      </section>

      <PublicFooter />
      <a
        className="pub-fab"
        href={`https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(
          `Hi ${SITE.name}! I want to place an order`
        )}`}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Order on WhatsApp"
      >
        💬
      </a>
    </div>
  );
}
