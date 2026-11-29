import PublicNav from "../../components/PublicNav";
import PublicFooter from "../../components/PublicFooter";
import LocationBar from "../../components/LocationBar";
import AddToCartButton from "../../components/AddToCartButton";
import { MENU_CATEGORIES, MENU_DEALS, EXTRA_TOPPINGS } from "../../lib/menuData";
import { SITE } from "../../lib/publicSite";
import { formatRs } from "../../lib/format";

export const metadata = {
  metadataBase: new URL("https://zatoor-fastfood.vercel.app"),
  title: "Menu — Zatoor Fast Food | Pizzas, Shawarma, Wraps, Burgers & Deals in Lahore",
  description:
    "Full menu of Zatoor Fast Food, Sham Nagar Rajgarh Lahore: pizzas in Small/Medium/Large, shawarma, wraps, burgers, loaded fries, pastas, rolls and family deals. Order on WhatsApp — free delivery within 2 km.",
  robots: { index: true, follow: true },
  openGraph: {
    title: "Menu — Zatoor Fast Food",
    description:
      "Pizzas, shawarma, wraps, burgers & family deals. Order on WhatsApp.",
    type: "website",
    images: ["/images/pizza.jpg"],
  },
};

function priceText(item) {
  if (item.sizes && item.sizes.length) {
    return item.sizes
      .map((s) => `${s.name} ${formatRs(s.pricePaisa)}`)
      .join(" · ");
  }
  return formatRs(item.pricePaisa);
}

export default function PublicMenuPage() {
  return (
    <div className="pub-page">
      <PublicNav />

      <section className="pub-hero pub-hero-small">
        <div className="pub-wrap pub-hero-inner">
          <div className="pub-kicker" style={{ color: "#f5a301" }}>
            The full menu
          </div>
          <h1 style={{ fontSize: 44 }}>Eat the Whole Thing</h1>
          <p className="pub-hero-sub">
            Everything we make, priced honestly. Add items to your cart and
            place the full order on WhatsApp — we start cooking as soon as
            we see it.
          </p>
          <div className="pub-chip-row">
            <a href="#deals" className="pub-chip">
              🎁 Deals
            </a>
            {MENU_CATEGORIES.map((c) => (
              <a key={c.id} href={`#${c.id}`} className="pub-chip">
                {c.title}
              </a>
            ))}
          </div>
        </div>
      </section>

      <div className="pub-wrap">
        <LocationBar />
      </div>

      <div className="pub-wrap pub-menu-body">
        {/* DEALS */}
        <section id="deals" className="pub-menu-section">
          <div className="pub-menu-head">
            <div>
              <div className="pub-kicker">{MENU_DEALS.length} deals</div>
              <h2>Deals</h2>
            </div>
          </div>
          <div className="pub-grid">
            {MENU_DEALS.map((deal) => (
              <div key={deal.id} className="pub-deal-card">
                {deal.badge ? (
                  <span className="pub-deal-badge">{deal.badge}</span>
                ) : deal.popular ? (
                  <span className="pub-deal-badge">Popular</span>
                ) : null}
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
        </section>

        {/* CATEGORIES */}
        {MENU_CATEGORIES.map((cat) => (
          <section key={cat.id} id={cat.id} className="pub-menu-section">
            <div className="pub-menu-head">
              <div>
                <div className="pub-kicker">
                  {cat.items.length} item{cat.items.length !== 1 ? "s" : ""}
                </div>
                <h2>{cat.title}</h2>
              </div>
              <a
                className="pub-btn pub-btn-whatsapp"
                href={`https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(
                  `Hi ${SITE.name}! I want to order: ${cat.title}`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Order {cat.title}
              </a>
            </div>
            <ul className="pub-item-grid">
              {cat.items.map((item) => (
                <li key={item.name} className="pub-menu-item">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={item.image} alt={item.name} className="pub-menu-thumb" />
                  ) : null}
                  <div className="pub-menu-item-body">
                    <div>
                      <h3>{item.name}</h3>
                      {item.desc ? <p>{item.desc}</p> : null}
                    </div>
                    <div className="pub-menu-item-foot">
                      <span className="pub-price">{priceText(item)}</span>
                      <AddToCartButton
                        name={item.name}
                        pricePaisa={item.pricePaisa}
                        sizes={item.sizes}
                        image={item.image}
                      />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}

        {/* EXTRA TOPPINGS */}
        <section className="pub-menu-section">
          <div className="pub-toppings">
            <div className="pub-deal-name" style={{ color: "#e8590c" }}>
              Extra Toppings
            </div>
            <p className="pub-deal-desc">Add-ons per size (Small / Medium / Large / Extra Large)</p>
            <table className="pub-toppings-tbl">
              <thead>
                <tr>
                  <th>Topping</th>
                  <th>S</th>
                  <th>M</th>
                  <th>L</th>
                  <th>XL</th>
                </tr>
              </thead>
              <tbody>
                {EXTRA_TOPPINGS.map((t) => (
                  <tr key={t.name}>
                    <td>{t.name}</td>
                    <td>{t.prices.Small}</td>
                    <td>{t.prices.Medium}</td>
                    <td>{t.prices.Large}</td>
                    <td>{t.prices["Extra Large"]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>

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
