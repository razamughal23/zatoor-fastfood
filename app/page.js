import Link from "next/link";
import PublicNav from "../components/PublicNav";
import PublicFooter from "../components/PublicFooter";
import LocationBar from "../components/LocationBar";
import AddToCartButton from "../components/AddToCartButton";
import { MENU_CATEGORIES, MENU_DEALS } from "../lib/menuData";
import { SITE } from "../lib/publicSite";
import { formatRs } from "../lib/format";

export const metadata = {
  metadataBase: new URL("https://zatoor-fastfood.vercel.app"),
  title: "Zatoor Fast Food — Pizzas, Shawarma, Wraps & Burgers in Rajgarh, Lahore",
  description:
    "Zatoor Fast Food, Sham Nagar Rajgarh Lahore: pizzas in all sizes, shawarma, wraps, burgers, loaded fries and family deals. Free delivery within 2 km — order on WhatsApp.",
  robots: { index: true, follow: true },
  openGraph: {
    title: "Zatoor Fast Food — Rajgarh, Lahore",
    description:
      "Pizzas, shawarma, wraps, burgers & deals. Free delivery within 2 km. Order on WhatsApp.",
    type: "website",
    images: ["/images/hero.jpg"],
  },
};

const HIGHLIGHT_IMAGES = {
  pizzas: "/images/pizza.jpg",
  shawarma: "/images/shawarma.jpg",
  wraps: "/images/wrap.jpg",
  burgers: "/images/burger.jpg",
  potato: "/images/fries.jpg",
};

export default function Home() {
  const highlights = MENU_CATEGORIES.filter((c) => HIGHLIGHT_IMAGES[c.id]);
  return (
    <div className="pub-page">
      <PublicNav />

      {/* HERO */}
      <section className="pub-hero">
        <div className="pub-wrap pub-hero-inner">
          <span className="pub-badge">{SITE.area} · Free delivery within 2 km</span>
          <h1>
            FRESH, HOT &<br />
            <span className="pub-hero-accent">FULL OF FLAVOUR.</span>
          </h1>
          <p className="pub-hero-sub">
            Pizzas in every size, shawarma, wraps, zinger burgers, loaded
            fries and family deals — made fresh at {SITE.name} and delivered
            hot to your door.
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
            <Link href="/menu" className="pub-btn pub-btn-outline pub-btn-lg">
              View Full Menu →
            </Link>
          </div>
          <div className="pub-hero-meta">
            <span>📞 {SITE.phoneDisplay}</span>
            <span>🚚 Free delivery within 2 km</span>
            <span>💵 Cash on delivery</span>
          </div>
        </div>
      </section>

      <div className="pub-wrap">
        <LocationBar />
      </div>

      {/* DEALS OF THE DAY */}
      <section className="pub-section pub-section-dark">
        <div className="pub-wrap">
          <div className="pub-kicker">🔥 Limited time</div>
          <h2 className="pub-h2">Deals of the Day</h2>
          <p className="pub-section-sub">
            Unbeatable combos — add to cart and order on WhatsApp.
          </p>
          <div className="pub-grid">
            {MENU_DEALS.map((deal, idx) => (
              <div key={deal.id} className="pub-deal-card">
                {deal.badge ? (
                  <span className="pub-deal-badge">{deal.badge}</span>
                ) : deal.popular ? (
                  <span className="pub-deal-badge">Popular</span>
                ) : null}
                <div className="pub-deal-num">{String(idx + 1).padStart(2, "0")}</div>
                <div className="pub-deal-name">{deal.name}</div>
                <p className="pub-deal-desc">{deal.description}</p>
                <div className="pub-deal-foot">
                  <span className="pub-deal-price">{formatRs(deal.pricePaisa)}</span>
                  <AddToCartButton
                    name={deal.name}
                    pricePaisa={deal.pricePaisa}
                    image={null}
                    lineKey={`deal:${deal.id}`}
                  />
                </div>
              </div>
            ))}
          </div>
          <p style={{ marginTop: 16 }}>
            <Link href="/menu#deals" className="pub-link-light">
              All deals on the menu →
            </Link>
          </p>
        </div>
      </section>

      {/* WHAT'S COOKING */}
      <section className="pub-section">
        <div className="pub-wrap">
          <div className="pub-kicker">Fresh from the grill</div>
          <h2 className="pub-h2">What&apos;s Cooking</h2>
          <div className="pub-grid">
            {highlights.map((c) => (
              <Link key={c.id} href={`/menu#${c.id}`} className="pub-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={HIGHLIGHT_IMAGES[c.id]} alt={c.title} className="pub-card-img" />
                <div className="pub-card-body">
                  <div className="pub-card-title">{c.title}</div>
                  <p>
                    {c.items.length} items — starting at{" "}
                    {formatRs(Math.min(...c.items.map((i) => i.pricePaisa)))}
                  </p>
                </div>
              </Link>
            ))}
            <Link href="/menu#deals" className="pub-card">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/pizza.jpg" alt="Deals" className="pub-card-img" />
              <div className="pub-card-body">
                <div className="pub-card-title">Value Deals</div>
                <p>
                  {MENU_DEALS.length} family deals — starting at{" "}
                  {formatRs(Math.min(...MENU_DEALS.map((d) => d.pricePaisa)))}
                </p>
              </div>
            </Link>
          </div>
        </div>
      </section>

      {/* HOT DEALS strip */}
      <section className="pub-section pub-section-dark">
        <div className="pub-wrap">
          <div className="pub-kicker">Save more, eat more</div>
          <h2 className="pub-h2">Hot Deals</h2>
          <div className="pub-grid">
            {MENU_DEALS.map((d) => (
              <div key={d.id} className="pub-deal-card pub-deal-mini">
                <div className="pub-deal-foot" style={{ marginTop: 0 }}>
                  <span className="pub-deal-name" style={{ fontSize: 19 }}>
                    {d.name.toUpperCase()}
                  </span>
                  <span className="pub-deal-price" style={{ fontSize: 19 }}>
                    {formatRs(d.pricePaisa)}
                  </span>
                </div>
                <p className="pub-deal-desc">{d.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="pub-cta">
        <div className="pub-wrap pub-cta-inner">
          <h2>Hungry Yet?</h2>
          <p>Tap once — we&apos;ll bring the flavour.</p>
          <div className="pub-cta-row" style={{ justifyContent: "center" }}>
            <a
              className="pub-btn pub-btn-light pub-btn-lg"
              href={`https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(
                `Hi ${SITE.name}! I want to place an order`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              Order on WhatsApp
            </a>
            <Link href="/menu" className="pub-btn pub-btn-outline pub-btn-lg">
              Browse Menu
            </Link>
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
